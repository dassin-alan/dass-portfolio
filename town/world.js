import {T,PI,tau,vec,mesh,group,ball,batch,lamp} from './art.js'
import {places,coins} from './places.js'
import {clamp} from './drive.js'
import {skyline} from './sky.js'
import {makeGround} from './ground.js'
import {village} from './village.js'
import {scenicCamera} from './camera.js'
import {lens} from './lens.js'
import {scenery} from './bridges.js'
import {trailEffects} from './feedback.js'
import {living} from './living.js'
import {wheelContacts} from './surface.js'
import {height} from './terrain.js'
import {molecule} from './details.js'
import {playground,ramp} from './playground.js'
import {street,projection} from './streets.js'
import {meadowLife} from './meadow.js'
import {vehicle} from './car.js'

function treasures(scene){
  const shape=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2?.274:.518
    shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
  }
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:.128,bevelEnabled:true,bevelThickness:.055,bevelSize:.055,bevelSegments:3})
  const side=new T.MeshPhongMaterial({color:0xfb8e14,emissive:0xdc4b00,emissiveIntensity:.25})
  const gold=new T.MeshPhongMaterial({color:0xffdf30,emissive:0xffbf00,emissiveIntensity:.66})
  return coins.map(([x,z])=>{
    const star=mesh(scene,geo,[gold,side],x,1.36,z)
    star.castShadow=star.receiveShadow=false
    for(let i=0;i<4;i++)ball(star,lamp,Math.sin(i*PI*.5+.8)*.61,Math.cos(i*PI*.5+.8)*.64,.04,.036,.077,.036).castShadow=false
    return star
  })
}
export function createWorld(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'})
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.12,248),blocks=[]
  const sky=skyline(scene),render=lens(renderer)
  const glows=makeGround(scene,blocks),portraits=village(scene,blocks,renderer)
  const scenic=scenicCamera(camera,canvas),bridges=scenery(scene,blocks)
  const life=living(scene),effects=trailEffects(scene)
  const props=street(scene,blocks),spin=molecule(scene),park=playground(scene),movie=projection(scene)
  const breeze=meadowLife(scene)
  const touring={film:0,paint:0,horn:0,period:1,rain:0,wind:.35,quiet:false,weather:0,dawn:0,dusk:0}
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  const car=vehicle(scene),stars=treasures(scene)
  let angle=0,pitch=0,zoom=1,lift=0,delay=0,low=location.hash==='#lite'||new URLSearchParams(location.search).has('lite'),dirty=true
  renderer.shadowMap.enabled=!low
  function resize(){
    dirty=true
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1
    renderer.setPixelRatio(Math.min(low?1:1.55,devicePixelRatio,Math.sqrt((low?900000:2150000)/(w*h))))
    renderer.setSize(w,h,false);camera.aspect=w/h
    camera.fov=clamp(51+Math.max(0,1.55-w/h)*14,49,68);camera.updateProjectionMatrix()
  }
  const sizes=new ResizeObserver(resize)
  resize();sizes.observe(canvas)
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    sizes.disconnect()
    renderer.dispose()
    renderer.forceContextLoss()
  })
  const project=v=>v.project(camera)
  const targets=places.map(p=>{
    const y=height(p.x,p.z)
    return new T.Box3(vec(p.x-p.w/2,y,p.z-p.d/2),vec(p.x+p.w/2,y+p.top-.62,p.z+p.d/2))
  })
  function pick(u,v,c){
    const rect=canvas.getBoundingClientRect()
    const aim=new T.Raycaster()
    aim.setFromCamera(new T.Vector2(2*(u-rect.left)/rect.width-1,1-2*(v-rect.top)/rect.height),camera)
    const y=height(c.x,c.z)+c.y
    const camper=new T.Box3(vec(c.x-1,y,c.z-1.6),vec(c.x+1,y+2.45,c.z+1.6))
    const point=aim.ray.intersectBox(camper,vec())
    let limit=point?point.distanceTo(camera.position):80,id=-1
    targets.forEach((box,i)=>{
      const hit=aim.ray.intersectBox(box,vec())
      if(!hit)return
      const d=hit.distanceTo(camera.position)
      if(d<limit){id=i;limit=d}
    })
    return id
  }
  function draw(c,input,dt,time,n,collected){
    dirty=false
    const narrow=camNarrow()
    delay=Math.max(0,delay-dt)
    if(!delay&&(input.gas||input.steer)){
      const drift=input.brake&&!touring.quiet?input.steer*.135:0
      const diff=c.yaw-angle-drift
      angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*5))
    }
    const ca=Math.cos(angle),sa=Math.sin(angle)
    const d=(narrow?15.8:12.3)*zoom
    let obstruction=0
    for(const b of blocks){
      if(b.bank)continue
      const x=b.x-c.x,z=b.z-c.z,back=-sa*x+ca*z
      if(back<=0||back>d+3||b.h<1.5||b.r<.13)continue
      const across=Math.abs(ca*x+sa*z)
      const w=b.w?Math.abs(ca)*b.w/2+Math.abs(sa)*b.d/2:b.r===3?2.64:1.28
      const half=b.w?Math.abs(sa)*b.w/2+Math.abs(ca)*b.d/2:b.r===3?2.2:1.05
      if(across>w+1.1)continue
      const height=b.h??(b.r===3?4.25:8.4)
      const angleNeeded=Math.atan2(height,Math.max(.1,back-half-.7))
      const weight=clamp((w+1.1-across)/1.26,0,1)*clamp(back*.89,0,1)*clamp((d+3-back)*.5,0,1)
      obstruction=Math.max(obstruction,weight*clamp(angleNeeded-.37,0,1.07))
    }
    lift+= (obstruction-lift)*(1-Math.exp(-dt*(obstruction>lift?11:4)))
    const elev=clamp((narrow?.452:.388)+pitch+lift,.26,1.5)
    const dist=d*(1.14+(touring.quiet?0:Math.min(.076,Math.hypot(c.vx,c.vz)*.005)))
    camera.position.set(c.x-sa*dist*Math.cos(elev),.84+dist*Math.sin(elev)+c.y*.25,c.z+ca*dist*Math.cos(elev))
    camera.rotation.order='YXZ';camera.rotation.set(-elev+(narrow?.164:.192),-angle,0)
    const ground=wheelContacts(c,(x,z)=>height(x,z)+ramp(x,z))
    camera.position.y+=ground.level
    const climb=Math.max(0,height(camera.position.x,camera.position.z)-ground.level)
    camera.position.y+=climb*.78
    camera.rotation.x-=Math.atan2(climb*.78,dist)
    scenic.apply(dt)
    effects(c,time,touring)
    touring.far=scenic.active
    life(c,dt,time,n,low,touring)
    breeze(time,n,low);bridges(time,n,low,c,touring);spin(time,touring.cleared,touring.result,n);park(c,time,dt,n);movie(touring.film);props.flutter(time)
    if(scene.userData.sunPeriod!==touring.period)renderer.shadowMap.needsUpdate=true
    sky(time,n,camera,touring);glows(n,time,c,touring,low);car(c,input,dt,time,n,ground,touring.paint,touring)
    stars.forEach((s,i)=>{s.visible=!collected.has(i);s.rotation.y=-angle+.77*Math.sin(time*1.92+i);s.position.y=height(s.position.x,s.position.z)+(i===0?2.26:1.3)+.19*Math.sin(time*2.2+i)})
    render(scene,camera,!low,n,scenic.active?8:dist)
  }
  function camNarrow(){return camera.aspect<1}
  return {blocks,draw,renderer,scenic,portraits,props,touring,pick,
    project(p){return project(vec(p.x,height(p.x,p.z)+p.top,p.z))},
    turn(dx,dy=0){dirty=true;if(scenic.active)return;angle+=dx;pitch=clamp(pitch+dy,-.16,.7);delay=2.9},
    magnify(v){dirty=true;if(scenic.active)return;zoom=clamp(zoom*v,.66,1.68)},
    reset(yaw){angle=yaw;pitch=0;zoom=1;delay=lift=0},
    quiet(value){scenic.quiet(value)},
    quality(value){low=value
      if(low)scene.traverse(o=>{
        if(o.isDirectionalLight&&o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}
      })
      renderer.shadowMap.enabled=!low;renderer.shadowMap.needsUpdate=true;resize()},
    invalidate(){dirty=true},get dirty(){return dirty},
    get angle(){return angle}
  }
}
