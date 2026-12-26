import test from 'node:test'
import assert from 'node:assert/strict'
import {street} from '../streets.js'
import {spawn,step,interval,speed} from '../drive.js'
import {T} from '../art.js'
import {makeGround} from '../ground.js'
import {village} from '../village.js'
import {scenery} from '../bridges.js'
import {skyline} from '../sky.js'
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
import {almanac} from '../almanac.js'
import {circuit} from '../checks/endurance.js'

test('continuous steering follows outer roads through all weather',()=>{
  props.reset()
  const car=spawn(),driver=circuit()
  car.beginner=true
  const sky={},schedule=almanac({cycle:true,fronts:true,period:1,weather:0},sky,noop)
  for(let i=0;i<120*250;i++){
    schedule.sample(interval);car.rain=sky.rain
    move(car,driver.input(car))
    assert.ok(Number.isFinite(car.vx)&&Math.abs(car.x)<27&&Math.abs(car.z)<27)
  }
  console.log({laps:driver.laps,gate:driver.gate,position:[car.x,car.z],speed:speed(car)})
  assert.ok(driver.laps>=7)
})
test('stack has support, separates on impact and resets at two levels',()=>{
  props.reset()
  const [base,top]=props.crates.filter(p=>p.x===-7)
  const c=spawn(-4,12.26,-Math.PI/2)
  for(let i=0;i<320;i++)move(c,{})
  assert.equal(top.lift,1.17)
  for(let i=0;i<380;i++)move(c,{gas:i<175?1:0})
  assert.equal(top.lift,0)
  assert.ok(Math.abs(base.pivot.position.x+7)>.86)
  props.reset()
  assert.equal(top.pivot.position.y,1.17)
  assert.equal(base.pivot.position.y,0)
})
test('roadside responses are repeatable without leaked instances',()=>{
  const {items,move,reset,display}=props.loose
  const kinds=new Set(items.map(p=>p.kind))
  for(const kind of kinds){
    const p=items.find(b=>b.kind===kind)
    const c=spawn(p.x,p.z+1.4,0);c.vz=-6
    let hits=0
    for(let i=0;i<360;i++){move(c,interval,k=>{if(k===kind)hits++});display()}
    assert.ok(hits>=1&&p.time>0,kind)
    assert.ok([p.u,p.v,p.y,p.roll].every(Number.isFinite))
    reset();assert.ok(items.every(p=>!p.time&&p.x===p.u&&p.z===p.v))
  }
  assert.equal(kinds.size,7)
})
test('automatic periods and weather interpolate, pause and wrap separately',()=>{
  const prefs={period:1,weather:0,cycle:true,fronts:true},trip={}
  let commits=0
  const sky=almanac(prefs,trip,()=>commits++)
  sky.sample(54);assert.equal(trip.dusk,.5)
  trip.nightRun=true;sky.sample(12);assert.equal(commits,0)
  trip.nightRun=false;sky.sample(6);assert.equal(trip.period,2)
  sky.sample(15);assert.equal(trip.mist,.5)
  trip.quiet=true;sky.sample(30);assert.equal(commits,1)
  trip.quiet=false;sky.sample(5);assert.equal(trip.weather,1)
  for(let i=0;i<160;i++)sky.sample(1)
  assert.equal(trip.period,1);assert.equal(trip.weather,0)
  assert.equal(commits,6)
  prefs.cycle=false;sky.reset('period');sky.sample(59);sky.sample(5)
  assert.equal(trip.period,1)
})
test('v7 books, preferences and seen notes survive a portable round trip',()=>{
  const s=travel([],[])
  const old=s.restore(JSON.stringify({version:1,stars:[1],awards:[],books:[{marked:true,progress:.8}]}))
  assert.equal(old.cycle,false);assert.equal(old.fronts,false)
  assert.equal(readBookmark('p0').progress,.8)
  saveBookmark('n2',{marked:true,progress:.37,seen:true})
  const json=s.export({...old,cycle:true,fronts:true})
  s.clear();assert.equal(readBookmark('n2').seen,false)
  const data=s.restore(json)
  assert.equal(data.cycle,true);assert.equal(data.fronts,true)
  assert.deepEqual(readBookmark('n2'),{marked:true,progress:.37,seen:true})
  assert.equal(normalizeTrip({...data,fronts:1},[],[]).fronts,false)
})
