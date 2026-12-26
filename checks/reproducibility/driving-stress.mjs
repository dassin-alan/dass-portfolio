// Deterministic collision stress on the actual geometry and physics, no graphics context.
import assert from 'node:assert/strict'
import {T} from '../../town/art.js'
import {step,spawn,interval,limit} from '../../town/drive.js'
import {makeGround} from '../../town/ground.js'
import {skyline} from '../../town/sky.js'
import {village} from '../../town/village.js'
import {scenery} from '../../town/bridges.js'
import {street} from '../../town/streets.js'
import {places} from '../../town/places.js'
// Use the complete geometry and collision map. Only canvas painting and GPU calls are stubbed.
globalThis.location={hash:'',search:''}
const noop=()=>{},grad=()=>({addColorStop:noop})
globalThis.document={createElement(){return {getContext(){return new Proxy({
  canvas:this,createRadialGradient:grad,createLinearGradient:grad,measureText:()=>({width:32}),
  getImageData(){return {data:new Uint8Array(4*this.canvas.width*this.canvas.height)}}},
  {get:(o,k)=>o[k]||noop})}}}}
const scene=new T.Scene(),blocks=[]
const fakeRenderer={setSize:noop,render:noop,domElement:{toDataURL:()=>''}}
skyline(scene);makeGround(scene,blocks);village(scene,blocks,fakeRenderer);scenery(scene,blocks)
const props=street(scene,blocks)

const stats={blocks:blocks.length,steps:0,resets:0,gates:0,escapes:0,crateRuns:0,rampRuns:0,landings:0}
function reset(){
  props.reset()
  stats.resets++
  for(const p of props.crates){
    assert.equal(p.vx,0);assert.equal(p.vz,0);assert.equal(p.vy,0)
    assert.equal(p.pivot.position.x,p.x);assert.equal(p.pivot.position.z,p.z)
    assert.equal(p.shade.position.x,p.x);assert.equal(p.shade.position.z,p.z)
  }
  assert.equal(props.crates.filter(p=>p.lift===1.17).length,1)
  assert.ok(props.loose.items.every(o=>o.u===o.x&&o.v===o.z&&o.time===0))
}
function clear(x,z){
  if(!(Math.abs(x)<limit&&Math.abs(z)<limit))throw Error('out of bounds '+x+' '+z+' at '+stats.steps)
  for(const p of places){
    if(Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2)throw Error('inside '+p.title+' at '+stats.steps+' '+x+' '+z)
  }
}
function advance(car,input){
  const airborne=car.y>0
  step(car,input,blocks);props.move(car,interval,noop)
  stats.steps++
  if(airborne&&!car.y)stats.landings++
  if(!Number.isFinite(car.vx+car.vz+car.yaw+car.y+car.heave+car.roll))throw Error('vehicle transform')
  clear(car.x,car.z)
  for(const p of props.crates){
    const v=p.pivot.position
    clear(v.x,v.z)
    if(!Number.isFinite(v.y+p.vx+p.vz+p.vy))throw Error('crate transform')
  }
}
for(const place of places)for(const rain of [0,1])for(const boost of [false,true])for(const jumpAt of [-1,3,45]){
  reset()
  const c=spawn(...place.gate)
  c.rain=rain
  let hit=0
  for(let i=0;i<245;i++){
    advance(c,{gas:1,boost,jump:i===jumpAt})
    hit=Math.max(hit,c.hit)
  }
  assert.ok(hit>0,place.title+' impact')
  assert.ok(c.z>=place.z+place.d/2+1.54,place.title+' front bumper')
  stats.gates++
  const start=c.z
  for(let i=0;i<110;i++)advance(c,{gas:-1})
  assert.ok(c.z>start+.75,place.title+' reverse')
  stats.escapes++
}
let farthest=-Infinity
for(const rain of [0,1])for(const boost of [true,false])for(let k=0;k<9;k++){
  reset()
  const c=spawn(0,9.24+(k-4)*.06,Math.PI/2)
  c.rain=rain
  const box=props.crates.find(p=>p.x===5.1)
  for(let i=0;i<385;i++){
    advance(c,{gas:1,boost})
    farthest=Math.max(farthest,box.pivot.position.x)
  }
  stats.crateRuns++
}
assert.ok(farthest>6&&farthest<=6.311,'lab wall, x='+farthest)
for(const rain of [0,1])for(const vz of [4,6,8,10])for(const offset of [-.8,0,.8])for(const steer of [-.1,.1]){
  reset()
  const c=spawn(14.25+offset,-19.51,Math.PI)
  Object.assign(c,{rain,vz})
  let peak=0,ramp=false
  for(let i=0;i<180;i++){
    advance(c,{gas:i<12?1:0,steer})
    ramp||=c.fromRamp;peak=Math.max(peak,c.y)
  }
  assert.ok(ramp&&peak>1.35&&c.y===0&&!c.fromRamp&&!c.stunt&&c.roll===0)
  stats.rampRuns++
}
reset()
assert.equal(stats.gates,72)
assert.equal(stats.escapes,72)
assert.equal(stats.rampRuns,48)
assert.ok(stats.landings>=96)
console.log('PASS physics',JSON.stringify({...stats,farthest}))
