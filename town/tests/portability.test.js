import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn,step} from '../drive.js'

// Fresh module instances stand for two pages sharing one synthetic origin.
const root='dass.world.trip.v1'
const data=new Map()
let writes=0,failAt=Infinity
globalThis.location={search:''}
globalThis.window={localStorage:{
  getItem:k=>data.get(k)??null,
  setItem(k,v){if(++writes===failAt)throw Error('quota');data.set(k,v)},
  removeItem:k=>data.delete(k)
}}
const a={version:1,stars:[1,3,5],awards:['start']}
const b={version:1,stars:[2],awards:['start','check']}
const tab=async name=>{
  const mod=await import('../../src/travel.mjs?test='+name)
  return {...mod,store:mod.travel(['start','check'],[])}
}
test('a stale tab cannot overwrite a newer trip or resurrect a cleared trip',async()=>{
  const active=await tab('active')
  active.store.save(a)
  const old=await tab('old')
  assert.deepEqual(old.store.get().stars,[1,3,5])
  active.store.save(b)
  old.store.save(a)
  assert.equal(old.persistent(),false)
  assert.match(old.storageNotice(),/另一页/)
  assert.deepEqual(JSON.parse(data.get(root)).stars,[2])
  assert.deepEqual(JSON.parse(old.store.export(old.store.get())).stars,[1,3,5])
  const prior=await tab('prior')
  active.store.clear()
  prior.store.save(b)
  assert.equal(data.has(root),false)
})
test('quota failure at every position rolls back the import and retains the complete in-memory copy',async()=>{
  const source=await tab('base')
  source.store.save(a)
  source.saveBookmark('p0',{marked:true,progress:.9})
  source.saveBookmark('n4',{marked:true,progress:.5,seen:true})
  const before=new Map(data)
  for(let at=1;at<=13;at++){
    const {store,persistent,readBookmark}=await tab('quota-'+at)
    failAt=writes+at
    store.restore(JSON.stringify({...b,books:[],notes:[]}))
    assert.equal(persistent(),false)
    assert.deepEqual(store.get().stars,[2])
    assert.equal(readBookmark('n4').marked,false)
    assert.deepEqual(data,before)
  }
  failAt=Infinity
})
test('a stale article cannot undo a bookmark change in another reader',async()=>{
  const x=await tab('x'),y=await tab('y')
  const saved=x.readBookmark('p0')
  y.saveBookmark('p0',{marked:false,progress:.8})
  x.saveBookmark('p0',{...saved,progress:.63})
  assert.equal(x.persistent(),false)
  assert.deepEqual((await tab('z')).readBookmark('p0'),{marked:false,progress:.8})
})
test('landing distinguishes a ramp from an ordinary turning jump',()=>{
  const land=(car,first)=>{
    for(let i=0;i<220;i++){
      const {stunt,fromRamp}=car
      step(car,i===0?first:{},[])
      if(stunt&&!car.stunt)return fromRamp
    }
    throw Error('no landing')
  }
  assert.equal(land(spawn(),{jump:true,steer:1}),false)
  const car=spawn(14.25,-19.51,Math.PI);car.vz=7.8
  assert.equal(land(car,{gas:1}),true)
  assert.equal(car.fromRamp,false)
})
