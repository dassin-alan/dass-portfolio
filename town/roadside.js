import {T} from './art.js'
import {height} from './terrain.js'
import {resolveCircle} from './drive.js'

// Lightweight kinetic props. Positions are independent of draw rate. A burst
// reuses the same pieces until the player resets the scene.
export function roadside(scene,blocks){
  const items=[
    ['cone',-2.33,8.26],['cone',-2.61,9.19],['cone',15.76,-12.79],
    ['straw',-16.1,7.2],['straw',-15.78,8.4],['barrel',3.34,-8.88],['barrel',-2.92,-6.45],
    ['post',-8.65,10.95],['pot',14.25,11.26],['pot',-7.26,-2.61],
    ['apple',-5.4,14],['apple',5.34,14.95],['pine',6.55,5.9],['pine',-6.05,6.85]
  ].map(([kind,x,z])=>({kind,x,z,body:new T.Object3D()}))
  const bins=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,10),new T.ConeGeometry(1,1,10),new T.DodecahedronGeometry()]
    .map(geo=>{
      const pool=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),128)
      pool.instanceMatrix.setUsage(T.DynamicDrawUsage)
      pool.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),35)
      pool.receiveShadow=true
      scene.add(pool)
      return pool
    })
  const piece=new T.Object3D(),color=new T.Color()
  let dirty=true
  function point(g,i,tint,x,y,z,w,h,d,rz=0){
    const bin=bins[i],id=bin.count++
    piece.position.set(x,y,z);piece.scale.set(w,h,d);piece.rotation.set(0,0,rz);piece.updateMatrix()
    if(g)piece.matrix.premultiply(g.matrix)
    bin.setMatrixAt(id,piece.matrix);bin.setColorAt(id,color.setHex(tint))
  }
  function display(){
    if(!dirty)return
    dirty=false
    for(const bin of bins)bin.count=0
    for(const p of items){
      const {kind:k,body:g,time:t}=p
      g.position.set(p.u,height(p.u,p.v)+p.y,p.v)
      g.rotation.set(0,p.yaw,p.roll,'YXZ');g.updateMatrix()
      const box=(...args)=>point(g,0,...args)
      const cyl=(...args)=>point(g,1,...args)
      if(k==='cone'){
        box(0x282f42,0,-.32,0,.63,.1,.63)
        point(g,2,0xf45915,0,.034,0,.266,.71,.266)
        cyl(0xffeed5,0,.052,0,.151,.106,.151)
      }else if(k==='barrel'){
        cyl(0xb16c31,0,0,0,.39,.94,.39)
        for(const s of [-1,1])cyl(0x333d4e,0,.32*s,0,.406,.084,.406)
        box(0x7a4321,0,.476,0,.68,.01,.03)
      }else if(k==='post'){
        box(0x825535,0,-.21,0,.14,1.16,.14)
        box(0xcb3835,0,.52,0,.78,.56,.5)
        box(0xffefe0,0,.6,.25,.55,.068,.03)
        box(0xffce3d,.42,.52,0,.1,.5,.06,t?.72:0)
      }else if(k==='pot'){
        cyl(0xbd5029,0,0,0,.28,.5,.28);cyl(0xf48436,0,.22,0,.317,.1,.317)
        for(let j=-1;j<=1;j++)point(g,3,0x4a9837,j*.14,.38,0,.14,.23,.13,-j*.55)
      }else if(k==='straw'&&!t){
        box(0xeeb84b,0,0,0,1.24,.83,.76)
        for(const s of [-1,1])box(0xb27c38,s*.39,0,0,.058,.86,.79)
      }
      const count={straw:13,apple:7,pine:6,pot:9,post:4}[k]||0
      if(!t&&['straw','post'].includes(k))continue
      for(let i=0;i<count;i++){
        const a=i*2.4,start=k==='pot'?.74:k==='post'?1.51:k==='straw'?.48:k==='pine'?1.37+i*.19:1.77+i*.15
        const r=k==='apple'||k==='pine'?.74+.23*Math.sin(i):k==='pot'?.28:.08
        const fall=k==='post'?4.9:9.8,up=k==='post'?3.65:k==='pine'||k==='apple'?.46:2.67
        const end=(up+Math.sqrt(up*up+4*fall*(start-.08)))/(2*fall)
        const f=Math.min(end,t),dist=r+f*(.81+(i%5)*.53)
        const x=p.x+Math.cos(a)*dist,z=p.z+Math.sin(a)*dist
        const y=height(x,z)+start+up*f-fall*f*f
        if(k==='post')point(null,0,0xfff2ce,x,y,z,.36,.22,.035,a+2*f)
        else if(k==='straw')point(null,0,i%2?0xe6a437:0xffd17b,x,y,z,.48,.092,.134,a+f)
        else point(null,3,k==='pot'?(i%2?0xff4d7e:0xfbd745):k==='pine'?0x80451e:0xe03725,x,y,z,.107,k==='pine'?.167:k==='pot'?.065:.125,.106,a+f*3)
      }
    }
    for(const bin of bins){bin.instanceMatrix.needsUpdate=true;bin.instanceColor.needsUpdate=true}
  }
  function reset(){
    for(const p of items){
      const base={barrel:.47,cone:.37,pot:.25,straw:.42,post:.8}[p.kind]||0
      Object.assign(p,{u:p.x,v:p.z,base,y:base,vx:0,vz:0,vy:0,yaw:0,roll:0,time:0})
    }
    dirty=true;display()
  }
  reset()
  function move(car,dt,bump){
    for(const p of items){
      const k=p.kind,rolling=k==='barrel',fly=k==='cone'||rolling||k==='pot'
      if(!p.time){
        if(car.y>1||Math.hypot(car.x-p.x,car.z-p.z)>1.66||Math.hypot(car.vx,car.vz)<1.25)continue
        bump(k)
        if(fly){
          p.vx=car.vx*.66;p.vz=car.vz*.66;p.vy=car.quiet?0:rolling?1.8:3.5
          p.yaw=Math.atan2(-p.vz,p.vx)
        }
      }
      if(p.time>6||p.time>1.36&&(!fly||Math.hypot(p.vx,p.vz)<.025))continue
      dirty=true;p.time+=dt
      if(!fly)continue
      const b={x:p.u+p.vx*dt,z:p.v+p.vz*dt,y:0}
      resolveCircle(b,0,0,rolling?.42:.33,blocks,(x,z,d)=>{
        if(d<=0)return
        b.x+=x*d;b.z+=z*d
        const hit=Math.min(0,p.vx*x+p.vz*z)*1.39
        p.vx-=hit*x;p.vz-=hit*z
      })
      p.u=b.x;p.v=b.z
      if(rolling){
        p.vz+=dt*7*(height(p.u,p.v-.5)-height(p.u,p.v+.5))
        p.vx+=dt*7*(height(p.u-.5,p.v)-height(p.u+.5,p.v))
      }
      const drag=Math.exp(-dt*(rolling?1.38:3.7))
      p.vx*=drag;p.vz*=drag
      const base=rolling?.4:k==='pot'?.29:.31
      p.y=Math.max(base,p.y+p.vy*dt);p.vy-=dt*14
      if(p.y===base)p.vy=p.vy<-.84?-p.vy*.24:0
      p.roll=Math.min(Math.PI/2,p.time*5)
      if(rolling)p.yaw+=dt*Math.hypot(p.vx,p.vz)*2
    }
  }
  return {items,move,reset,display}
}
