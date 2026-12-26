import {T,group,mesh,box,beam,ball,batch,sign,texture,shadow,rock} from './art.js'
import {roadside} from './roadside.js'
import {height} from './terrain.js'
import {storyboard} from './reel.js'
import {resolveCircle} from './drive.js'

export function projection(scene){
  const film=document.createElement('canvas'),paint=storyboard(film)
  paint(0)
  const map=texture(film.getContext('2d'))
  map.generateMipmaps=false;map.minFilter=T.LinearFilter
  const screen=mesh(scene,new T.PlaneGeometry(6.71,3.59),new T.MeshBasicMaterial({map}),-10.8,height(-10.8,-6.3)+3.26,-6.075)
  screen.castShadow=screen.receiveShadow=false
  let last=0
  return elapsed=>{
    if(last===elapsed||(elapsed!==15&&elapsed>=last&&elapsed-last<1/24))return
    last=elapsed;paint(elapsed);map.needsUpdate=true
  }
}
export function street(scene,blocks=[]){
  const props=[],stills=group(scene),loose=roadside(scene,blocks)
  function prop(x,z,word,angle=0){
    const pivot=group(scene,x,height(x,z),z)
    if(word){
      box(pivot,'#8f522b',0,1,0,.15,2,.17)
      box(pivot,'#542e1a',0,1.71,0,2.7,.96,.22)
      sign(pivot,word,0,1.71,.124,2.58,.82,'#167469','#fff6d9',83)
      box(pivot,'#eead5c',0,2.24,0,2.82,.12,.32)
    }else{
      box(pivot,'#e2a458',0,.58,0,1.12,1.15,1.12)
      for(const i of [-1,1]){
        for(const y of [.1,1.06])box(pivot,'#955b31',0,y,.56*i,1.22,.16,.11)
        for(const j of [-1,1])box(pivot,'#975325',i*.523,.58,j*.55,.14,1.16,.16)
        beam(pivot,'#be743c',[-.5,.16,.57*i],[.5,1,.57*i],.1)
      }
      if(x===19.4){
        box(pivot,'#fff9e3',0,1.161,0,.25,.02,1.15)
        for(const s of [-1,1])box(pivot,'#fff9e3',0,.58,.618*s,.25,1.17,.022)
      }else box(pivot,'#955b31',0,1.161,0,.22,.02,1.15)
    }
    batch(pivot,false)
    const shade=shadow(scene,word?2.5:1.94,1.67,x,z)
    props.push({pivot,shade,x,z,angle,word,vx:0,vz:0,spin:0,fall:0,down:false})
  }
  prop(-3.33,12.79,'← 我的小屋',.17)
  prop(3.48,10.96,'研究所 →',-.24)
  prop(-6.4,3.6,'山谷影院 ↑',.37)
  prop(7.4,.7,'AI 实验室 ↑',-.25)
  prop(-4,-10.34,'← 图书馆',.25)
  prop(9.65,-10.3,'游戏厅 →',-.32)
  for(const [x,z] of [[-7,12.26],[-7.63,13.53],[5.1,9.24],[16.41,-3.3],[-20.4,-3.4],[7.3,-15],[19.4,7.37]])prop(x,z)
  // One two-tier cargo load by the cottage. The upper crate can slide off
  // the lower one, be bounced onto another crate, or land on the ground.
  prop(-7,12.26)
  const top=props.pop()
  props.splice(props.length-1,0,top) // the marked delivery box remains last
  for(const [k,x] of [8.72,12.48].entries()){
    const g=group(stills,x,0,12.94)
    for(const s of [-1,1]){
      box(g,'#fff6c3',s*1.44,.047,0,.08,.045,3.33)
      box(g,'#fff6c3',0,.047,s*1.63,2.87,.045,.085)
    }
    sign(g,k?'再查查':'通过',0,.066,-1.13,2.27,.86,k?'#b34c23':'#137264','#fff5d0',96).rotation.x=-Math.PI/2
  }
  for(const x of [-12.26,-9.28]){
    for(const side of [-1,1])box(stills,'#fff4cc',x+side*1.16,.046,.46,.087,.05,2.83)
  }
  batch(stills)
  const leaves=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial(),44)
  const leaf=new T.Object3D()
  leaf.scale.set(.084,.012,.046)
  for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,new T.Color(['#ffa71b','#f76c2a','#dfca36'][i%3]))
  leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
  leaves.boundingSphere=new T.Sphere(new T.Vector3(0,2.5,13),12)
  leaves.receiveShadow=true
  scene.add(leaves)
  const crates=props.filter(p=>!p.word)
  function reset(){
    loose.reset()
    for(const p of props){
      p.vx=p.vz=p.fall=p.spin=p.vy=p.tilt=0;p.down=false;p.moving=false
      p.lift=p===top?1.17:0;p.shade.visible=!p.lift
      p.pivot.position.set(p.x,height(p.x,p.z),p.z);p.pivot.rotation.set(0,p.angle,0);p.shade.position.copy(p.pivot.position);p.shade.position.y+=.043
      p.pivot.position.y+=p.lift
    }
  }
  reset()
  function move(car,dt,bump){
    loose.move(car,dt,bump)
    for(const p of props){
      const pos=p.pivot.position,x=pos.x-car.x,z=pos.z-car.z,d=Math.hypot(x,z)||.001
      const v=(x*car.vx+z*car.vz)/d
      if(d<1.85&&v>.25&&car.y<p.lift+1.1&&car.y+.89>p.lift){
        if(!p.down&&p.word){p.down=true;bump('sign')}
        else if(!p.word&&p.vx*p.vx+p.vz*p.vz<.3)bump('crate')
        p.moving=true
        if(!p.word&&p!==crates.at(-1)&&!p.lift&&v>7&&!car.quiet)p.vy=5.85
        const push=Math.max(2,v*1.17)
        p.vx=x/d*push;p.vz=z/d*push;p.spin=(x*car.vz-z*car.vx)*.33
        car.vx*=.985;car.vz*=.985
      }
      if(p.lift>0)p.moving=true
      if(!p.moving)continue
      if(!p.word&&(p.lift||p.vy)){
        p.vy-=12*dt
        p.lift=Math.max(0,p.lift+p.vy*dt)
        if(!p.lift)p.vy=0
        p.tilt=Math.min(.42,p.lift*.44)*Math.min(1,Math.abs(p.vy)*.2)
      }
      pos.x+=p.vx*dt;pos.z+=p.vz*dt
      const friction=Math.exp(-dt*(p.word?4:2.65))
      p.vx*=friction;p.vz*=friction;p.spin*=friction
    }
    // Resolve pairs first, then keep the final positions out of the walls.
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<crates.length;i++)for(let j=0;j<i;j++){
        const p=crates[i],q=crates[j]
        if(!p.moving&&!q.moving)continue
        const a=p.pivot.position,b=q.pivot.position
        const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)
        if(d>=1.39)continue
        const upper=p.lift>q.lift?p:q,lower=upper===p?q:p
        if(upper.lift-lower.lift>=1.154){
          if(upper.vy<=0&&upper.lift-lower.lift<=1.17&&d<.86){
            upper.lift=lower.lift+1.17;upper.vy=upper.tilt=0
            upper.vx*=.93;upper.vz*=.93
          }
          continue
        }
        const x=d?dx/d:1,z=d?dz/d:0,depth=(1.39-d)*.5
        a.x+=depth*x;a.z+=depth*z;b.x-=depth*x;b.z-=depth*z
        const jolt=Math.min(0,(p.vx-q.vx)*x+(p.vz-q.vz)*z)*.68
        p.vx-=x*jolt;p.vz-=z*jolt;q.vx+=x*jolt;q.vz+=z*jolt
        p.moving=q.moving=true
      }
      for(const p of props)if(p.moving){
        const pos=p.pivot.position
        const body={x:pos.x,z:pos.z,y:0}
        resolveCircle(body,0,0,p.word?.32:.79,blocks,(x,z,d)=>{
          if(d<=0)return
          body.x+=x*d;body.z+=z*d
          const v=Math.min(0,p.vx*x+p.vz*z)
          p.vx-=1.24*v*x;p.vz-=1.24*v*z
        })
        pos.x=body.x;pos.z=body.z
      }
    }
    for(const p of props){
      if(!p.moving)continue
      const pos=p.pivot.position
      if(p.down)p.fall=Math.min(1.5,p.fall+dt*5)
      if(Math.hypot(p.vx,p.vz,p.spin)<.014&&(!p.down||p.fall>=1.5)){
        p.vx=p.vz=p.spin=0;p.moving=false
      }
      p.pivot.rotation.x=p.fall+p.tilt;p.pivot.rotation.y+=p.spin*dt
      const base=height(pos.x,pos.z)
      pos.y=base+.09*p.fall+p.lift
      p.shade.visible=p.lift<1
      p.shade.position.set(pos.x,base+.043,pos.z)
    }
  }
  function flutter(t){
    loose.display()
    for(let i=0;i<leaves.count;i++){
      const x=(i%2?5:-5)+3.3*Math.sin(i*5.3+t*.5),z=13+6*Math.cos(i*11)+Math.sin(t+i)
      leaf.position.set(x,5.2-((t*.63+i*3.72)%5.25),z)
      leaf.rotation.set(i+t*1.81,t*.59,i+t*1.46)
      leaf.updateMatrix()
      leaves.setMatrixAt(i,leaf.matrix)
    }
    leaves.instanceMatrix.needsUpdate=true
  }
  return {reset,move,flutter,crates,loose}
}
