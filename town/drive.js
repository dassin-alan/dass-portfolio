import {surfaceForces,suspension} from './surface.js'
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const speed=c=>Math.hypot(c.vx,c.vz)
export const spawn=(x=0,z=19,yaw=0)=>({x,z,yaw,vx:0,vy:0,vz:0,y:0,roll:0,pitch:0,hit:0,stunt:0,fromRamp:false,heave:0,heaveV:0,nod:0,nodV:0,lean:0,leanV:0,grade:0,surface:"road"})
export const limit=26.8
export const interval=1/120
export function step(c,input,blocks,dt=interval){
  const {gas=0,steer=0,boost,brake,jump}=input
  let s=Math.sin(c.yaw),a=Math.cos(c.yaw)
  const oldForward=s*c.vx-a*c.vz,falling=c.vy
  c.hit=0
  if(c.y<=0){
    let f=s*c.vx-a*c.vz, l=a*c.vx+s*c.vz
    const {grip,drag}=surfaceForces(c,s,a)
    // Ease into the first corner. This assist ends on leaving the bridge approach.
    const easing=c.beginner&&c.z>8&&Math.abs(c.x)<2.75&&gas>0
    if(c.z<=8||Math.abs(c.x)>=2.75)c.beginner=false
    f+=gas*(gas*f<0?20:easing?(boost?9:6.7):boost?15:9)*dt
    f-=c.grade*4*dt*clamp(Math.abs(f),0,1)
    f*=Math.exp(-((brake?2.55:gas?.38:1.7)+drag)*dt)
    f=clamp(f,-5,easing?(boost?9:6.5):boost?17:10)
    l*=Math.exp(-(brake?1.6:grip)*dt)
    c.vx=f*s+l*a;c.vz=-f*a+l*s
    c.yaw+=steer*(brake?3.55:2.22)*clamp(f/2.4,-1,1)*dt
    if(jump){c.vy=7.6;c.stunt=Math.abs(steer)>.35?Math.sign(steer):0}
  }else c.yaw+=steer*.72*dt
  const prevZ=c.z
  c.x+=c.vx*dt;c.z+=c.vz*dt
  if(!c.y&&prevZ< -19.5&&c.z>=-19.5&&Math.abs(c.x-14.25)<1.5&&c.vz>3.5){
    c.fromRamp=true;c.vy=7.6;c.vz=Math.min(9,c.vz);c.stunt=1
  }
  c.y+=c.vy*dt-10*dt*dt;c.vy-=20*dt
  if(c.y<=0){c.y=c.vy=c.pitch=c.roll=c.stunt=0;c.fromRamp=false}
  else{
    const u=clamp((7.6-c.vy)/15.2,0,1)
    c.roll=-c.stunt*Math.PI*2*u*u*(3-2*u)
    c.pitch=.15*Math.sin(2*Math.PI*u)
  }
  const landed=falling<0&&!c.y?-falling:0
  // Three overlapping circles follow the wheelbase. Resolve only inward velocity.
  function push(nx,nz,d){
    if(d<=0)return
    c.x+=nx*d;c.z+=nz*d
    const v=nx*c.vx+nz*c.vz
    if(v<0){
      c.vx-=1.16*v*nx;c.vz-=1.16*v*nz
      c.hit=Math.max(c.hit,-v)
    }
  }
  s=Math.sin(c.yaw);a=Math.cos(c.yaw)
  for(let pass=0;pass<3;pass++)for(const dist of [-.72,.72,0])
    resolveCircle(c,s*dist,-a*dist,.825,blocks,push)
  const forward=s*c.vx-a*c.vz
  suspension(c,dt,(forward-oldForward)/dt,steer*forward*(brake?2:1.4),landed)
  if(c.hit>2)c.nodV-=Math.min(1,c.hit*.07)*Math.sign(oldForward)
}

// Both the vehicle's three contact circles and loose props use this narrow phase.
export function resolveCircle(c,ax,az,radius,blocks,push){
  for(const b of blocks){
    if(b.bank&&c.z<12)continue
    const dx=c.x+ax-b.x,dz=c.z+az-b.z
    if(Math.abs(dx)>7||Math.abs(dz)>7||!b.bank&&b.h<1.5&&c.y>b.h)continue
    if(b.r!=null){
      const d=Math.hypot(dx,dz)
      if(d<b.r+radius)push(d?dx/d:1,d?dz/d:0,radius+b.r-d)
    }else{
      const w=b.w/2,k=b.d/2
      if(Math.abs(dx)>=w+radius||Math.abs(dz)>=k+radius)continue
      const qx=dx-clamp(dx,-w,w),qz=dz-clamp(dz,-k,k),d=Math.hypot(qx,qz)
      if(d)push(qx/d,qz/d,radius-d)
      else if(w-Math.abs(dx)<k-Math.abs(dz))push(Math.sign(dx)||1,0,radius+w-Math.abs(dx))
      else push(0,Math.sign(dz)||1,radius+k-Math.abs(dz))
    }
  }
  push(-1,0,c.x+ax+radius-limit);push(1,0,-limit-c.x-ax+radius)
  push(0,-1,c.z+az+radius-limit);push(0,1,-limit-c.z-az+radius)
}
