import test from 'node:test'
import assert from 'node:assert/strict'
import {street} from '../streets.js'
import {spawn,step,interval,speed} from '../drive.js'
import {coins} from '../places.js'
import {T} from '../art.js'
import {makeGround} from '../ground.js'
import {village} from '../village.js'
import {scenery} from '../bridges.js'
import {skyline} from '../sky.js'
import {makeRoom} from '../rooms.js'
import {vehicle} from '../car.js'
import {labDriver} from '../checks/lab.js'
import {height} from '../terrain.js'
import {surfaceAt,wheelContacts} from '../surface.js'
import {courses,startCourse} from '../challenges.js'
import {travel,normalizeTrip,saveBookmark,readBookmark} from '../../src/travel.mjs'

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
function move(c,input){
  step(c,input,blocks)
  props.move(c,interval,noop)
}
test('bridge, steering, brake lights, jump and suspension draw with finite transforms',()=>{
  const c=spawn(),draw=vehicle(scene)
  const roadTypes=[[0,19],[18,3],[22,11],[7,16],[7,13],[-7,13]].map(([x,z])=>surfaceAt(x,z))
  assert.deepEqual(roadTypes,['wood','road','mud','shore','road','grass'])
  let peak=0,landed=0
  for(let i=0;i<340;i++){
    const input={gas:i<150?1:0,steer:i>60&&i<125?.25:0,jump:i===22,brake:i>=150}
    step(c,input,blocks)
    draw(c,input,interval,i*interval,.55,wheelContacts(c,height),0)
    peak=Math.max(peak,c.y)
    landed=Math.min(landed,c.heave)
  }
  assert.ok(peak>1.4&&landed<-.02&&Math.abs(c.heave)<.005&&speed(c)<.3)
  scene.updateMatrixWorld(true)
  scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name))
})
test('the first pickup leaves at least one second to react even with boost',()=>{
  for(const boost of [false,true]){
    const c=spawn();c.beginner=true
    let first=0,hit=0
    for(let i=1;i<600;i++){
      step(c,{gas:1,boost},blocks)
      if(!first&&Math.hypot(c.x-coins[0][0],c.z-coins[0][1])<1.63)first=i
      if(c.hit){hit=i;break}
    }
    console.log({boost,seconds:(hit-first)*interval})
    assert.ok(first>0&&(hit-first)*interval>=1)
  }
})
test('first drive over the bridge reaches the right answer without warping',()=>{
  props.reset()
  const drive=labDriver(),c=spawn()
  c.beginner=true
  let pickup=false,wood=false
  for(let i=0;i<900;i++){
    move(c,drive(c))
    wood||=c.surface==='wood'
    pickup||=Math.hypot(c.x-coins[0][0],c.z-coins[0][1])<1.63
    assert.ok(c.hit<.15)
  }
  assert.ok(wood&&pickup&&speed(c)<.55)
  assert.ok(Math.abs(c.x-12.48)<1.14&&Math.abs(c.z-12.94)<1.64)
})
test('MatPilot wall blocks a pushed crate and reset also restores its shadow',()=>{
  props.reset()
  const c=spawn(0,9.24,Math.PI/2),box=props.crates.find(p=>p.x===5.1)
  let farthest=0
  for(let i=0;i<360;i++){move(c,{gas:1});farthest=Math.max(farthest,box.pivot.position.x)}
  console.log({farthest})
  assert.ok(farthest>6&&farthest<=6.311)
  props.reset()
  assert.equal(box.pivot.position.x,5.1)
  assert.equal(box.shade.position.x,5.1)
  assert.equal(box.vx,0)
})
for(const key of Object.keys(courses))test('reachable driving challenge — '+key,()=>{
  props.reset()
  const run=startCourse(key),car=spawn(...courses[key].start),box=props.crates.at(-1)
  const via=key==='night'?[[18,1],[18,-10],[15,-12.3]]:[]
  let state
  run.advance(car,box.pivot.position,1)
  assert.equal(run.seconds,0)
  for(let i=0;i<120*85;i++){
    if(via.length&&Math.hypot(car.x-via[0][0],car.z-via[0][1])<1.25)via.shift()
    const [x,z]=via[0]||run.target
    const diff=Math.atan2(x-car.x,car.z-z)-car.yaw
    const turn=Math.atan2(Math.sin(diff),Math.cos(diff))
    const v=speed(car)
    move(car,{gas:v<4.45?1:0,steer:Math.max(-1,Math.min(1,turn*3.9)),brake:Math.abs(turn)>.71&&v>2.8})
    state=run.advance(car,box.pivot.position,interval)
    if(state==='won')break
  }
  console.log(key,run.seconds,run.target,car.x,car.z,box.pivot.position)
  assert.equal(state,'won')
})
test('night challenge expires and progress import is validated',()=>{
  assert.equal(startCourse('night').advance({...spawn(),vx:1},{},90.01),'expired')
  const store=travel(['start'],['letter'])
  const sample={version:1,stars:[1,1,9],awards:['start','bad'],visits:[-2,2],paint:3,period:4,records:{night:-3,lap:5}}
  store.save(sample);saveBookmark('p0',{marked:true,progress:.42})
  const json=store.export(store.get());store.clear()
  assert.equal(readBookmark('p0').marked,false)
  const back=store.restore(json)
  assert.deepEqual(back.stars,[1]);assert.deepEqual(back.visits,[2]);assert.equal(back.paint,0)
  assert.deepEqual(back.records,{lap:5});assert.deepEqual(readBookmark('p0'),{marked:true,progress:.42})
  assert.equal(normalizeTrip({version:2},[],[]),null)
  assert.throws(()=>store.restore('{}'));assert.deepEqual(store.get(),back)
})
test('six interior scenes have 21 working anchors and finite animated meshes',()=>{
  const keys=['bio now projects','p0 p5 p4','p1 n3 movie','turn2 p6 p7','n0 n1 n2 n3 n4 summit','p3 ramp race']
  for(const [id,expected] of keys.entries()){
    const room=makeRoom(id)
    assert.equal(room.spots.map(s=>s.key).join(' '),expected)
    for(const {key,position} of room.spots){
      assert.ok(position.toArray().every(Number.isFinite))
      room.update(8.4,key)
      room.scene.updateMatrixWorld()
      room.scene.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)))
    }
    room.dispose()
  }
})
