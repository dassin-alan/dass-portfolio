import {T,PI,group,box,cyl,mesh,batch,sign} from './art.js'
import {height} from './terrain.js'

const X=14.25,Z=-19.5,W=3.3,D=5
export function ramp(x,z){
  const u=Math.abs(x-X)/(W/2),v=(z-Z)/D
  if(u>=1||Math.abs(v)>=.5)return 0
  const k=Math.min(1,(1-u)*5)
  return .88*Math.cos(PI*v)**2*k*k*(3-2*k)
}
export function playground(scene){
  const root=group(scene,0,height(X,Z),0),fixed=group(root)
  const mint=new T.MeshBasicMaterial({color:0x64ffdc})
  const yellow=new T.MeshBasicMaterial({color:0xffcf47})
  const ink='#24375a',trim='#415677',geo=new T.PlaneGeometry(W,D,24,40)
  geo.rotateX(-PI/2)
  const a=geo.attributes.position
  for(let i=0;i<a.count;i++)a.setY(i,ramp(X+a.getX(i),Z+a.getZ(i))+.024)
  geo.computeVertexNormals()
  mesh(fixed,geo,ink,X,0,Z)
  for(const side of [-1,1]){
    for(let i=0;i<24;i++){
      const z=Z-D/2+(i+.5)*D/24,x=X+side*1.2
      const part=box(fixed,i%4<2?yellow:trim,x,ramp(x,z)+.044,z,.17,.036,.215)
      part.rotation.x=-Math.atan((ramp(x,z+.05)-ramp(x,z-.05))/.1)
    }
    for(let j=0;j<3;j++)for(let k=0;k<5;k++){
      const x=X+side*(k+.5)*.155,z=Z-1.74+j*.73-k*.097
      box(fixed,mint,x,ramp(x,z)+.055,z,.16,.055,.185)
    }
  }
  const bx=11.52,bz=-17.42
  cyl(fixed,ink,bx,.075,bz,.92,.15,.92)
  cyl(fixed,mint,bx,.16,bz,.83,.045,.83)
  cyl(fixed,trim,bx,.196,bz,.72,.04,.72)
  sign(fixed,'此处允许乱开',11.62,1,-21,2.16,.49,'#26395b','#ffdf67',95)
  box(fixed,ink,11.62,.5,-21.05,.12,1,.12)
  batch(fixed,false)
  const orb=group(root,bx,2.06,bz),ballGeo=new T.IcosahedronGeometry(1.15,3)
  const wire=new T.LineSegments(new T.WireframeGeometry(ballGeo),new T.LineBasicMaterial({color:0x19ffda}))
  const dots=new T.Points(ballGeo,new T.PointsMaterial({color:0xffcd3b,size:.112}))
  const halo=new T.Mesh(new T.TorusGeometry(1.38,.026,5,56),mint)
  halo.rotation.x=1.15;orb.add(wire,dots,halo)
  let dotted=false,inside=false
  const cols=19,rows=17,count=cols*rows
  const xyz=new Float32Array(count*3),vel=new Float32Array(count),links=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const p=j*cols+i
    xyz[p*3]=11.3+i*4.7/(cols-1)
    xyz[p*3+1]=.047
    xyz[p*3+2]=-15.5+j*4.3/(rows-1)
    if(i)links.push(p-1,p)
    if(j)links.push(p-cols,p)
  }
  const dynamic=data=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage))
    return g
  }
  const grid=dynamic(xyz)
  grid.setIndex(links)
  const waves=new T.LineSegments(grid,new T.LineBasicMaterial({color:0x46ffe3,transparent:true,opacity:.86,depthWrite:false}))
  waves.frustumCulled=false;root.add(waves)
  const swarm=new Float32Array(156*3),seeds=dynamic(swarm)
  const sparks=new T.Points(seeds,new T.PointsMaterial({color:0xffde65,size:.081,transparent:true,opacity:.88,depthWrite:false}))
  sparks.frustumCulled=false;root.add(sparks)
  let pull=0
  return (car,t,dt,night)=>{
    const d=Math.hypot(car.x-bx,car.z-bz)
    if(!inside&&d<5.3){inside=true;dotted=!dotted}
    if(d>6.3)inside=false
    dots.visible=dotted;wire.visible=!dotted
    orb.rotation.set(.23*Math.cos(t*.5),t*.66,.19)
    orb.position.y=2.12+.17*Math.sin(t*1.45)
    halo.rotation.z=t*.3
    const close=Math.hypot(car.x-13.65,car.z+13.3)
    pull+=(Math.max(0,1-close/7)-pull)*(1-Math.exp(-5*dt))
    sparks.material.opacity=.67+.25*night
    for(let i=0;i<swarm.length/3;i++){
      const k=i*3,u=i*2.39996+t*.83,r=1.3+Math.sin(i*8.13)*.77
      const x=13.65+r*Math.cos(u),z=-13.34+r*Math.sin(u)
      const y=.38+.74*(.5+.5*Math.sin(i+t*1.44))
      swarm[k]=x+(car.x+1.5*Math.cos(u+t)-x)*pull
      swarm[k+1]=y+pull*(.92+car.y+.48*Math.sin(u*2))
      swarm[k+2]=z+(car.z+1.8*Math.sin(u+t)-z)*pull
    }
    seeds.attributes.position.needsUpdate=true
    if(close>14)return
    const steps=Math.max(1,Math.ceil(dt*90)),h=dt/steps
    for(let i=0;i<count;i++){
      const k=i*3,dist=Math.hypot(xyz[k]-car.x,xyz[k+2]-car.z)
      const y=.047+.31*Math.exp(-3.8*(dist-1.38)**2)*Math.max(0,1-car.y)
      for(let j=0;j<steps;j++){
        vel[i]+=((y-xyz[k+1])*175-vel[i]*6.1)*h
        xyz[k+1]+=vel[i]*h
        if(xyz[k+1]<.025){xyz[k+1]=.025;vel[i]*=-.42}
      }
    }
    grid.attributes.position.needsUpdate=true
  }
}
