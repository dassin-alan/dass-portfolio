import {height,bank,onBridge} from './terrain.js'
import {approachToLab} from './places.js'
import {clamp} from './drive.js'

// Keep surface boundaries in world units, independent of the canvas resolution.
export function surfaceAt(x,z){
  const edge=bank(x,z),ax=Math.abs(x)
  if(onBridge(x)&&edge<4.46)return 'wood'
  if(!onBridge(x)&&edge<4.08)return 'shore'
  if(x>19.6&&x<25.8&&z>8&&z<16.5)return 'mud'
  if(approachToLab(x,z)||ax<2.7&&z>0||Math.abs(z-2)<2.7&&ax<18||Math.abs(z+12.3)<2.7&&ax<18||
     Math.abs(ax-18)<2.7&&Math.abs(z)<20||Math.abs(Math.abs(z)-23.7)<2.7&&ax<14||
     Math.abs(Math.hypot(ax-11.5,Math.abs(z)-17.2)-6.5)<2.7&&ax>11.5&&Math.abs(z)>17.2||
     Math.hypot(x,z-2)<8.1||z<0&&z>-12.4&&ax<4||z< -15&&x>10&&x<16)return 'road'
  return 'grass'
}
const grip={road:12,grass:9,wood:11,mud:5.7,shore:6.2}
const drag={road:0,grass:.47,wood:.035,mud:.76,shore:1.05}
export function surfaceForces(c,s,a){
  const type=surfaceAt(c.x,c.z)
  c.surface=type
  const grade=height(c.x+s*.5,c.z-a*.5)-height(c.x-s*.5,c.z+a*.5)
  c.grade=clamp(grade,-.8,.8)
  return {grip:grip[type]*(1-.22*(c.rain||0)),drag:drag[type]}
}

export function suspension(c,dt,accel,lateral,landing){
  if(landing)c.heaveV-=Math.min(2.15,landing*.22)
  const bridge=c.surface==='wood'&&c.y===0?.011*Math.min(1,Math.hypot(c.vx,c.vz))*Math.sin((c.z-19.15)*16.4):0
  const targetPitch=clamp(accel*.004,-.082,.05)
  const targetLean=clamp(lateral*.006,-.104,.104)
  c.heaveV+=((bridge-c.heave)*200-c.heaveV*15)*dt
  c.heave+=c.heaveV*dt
  c.nodV+=((targetPitch-c.nod)*154-c.nodV*16)*dt
  c.nod+=c.nodV*dt
  c.leanV+=((targetLean-c.lean)*122-c.leanV*13)*dt
  c.lean+=c.leanV*dt
}
export function wheelContacts(c,level){
  const a=Math.cos(c.yaw),s=Math.sin(c.yaw),contacts=[]
  for(const x of [-.843,.843])for(const z of [-1.03,1.03])
    contacts.push(level(c.x+a*x-s*z,c.z+s*x+a*z))
  const [fl,rl,fr,rr]=contacts
  const cross=(fr+rr-fl-rl)/3.372,along=(rl+rr-fl-fr)/4.12
  const mid=(fl+rl+fr+rr)/4
  return {level:mid,along,cross,offsets:contacts.map((h,i)=>clamp(h-mid-(i<2?-.843:.843)*cross-(i%2?1.03:-1.03)*along,-.15,.15))}
}
