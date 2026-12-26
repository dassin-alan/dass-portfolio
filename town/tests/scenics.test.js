import test from 'node:test'
import assert from 'node:assert/strict'
import {T} from '../art.js'
import {buildWaterwheel,buildWindmill,buildDucks,buildButterflies,buildVignettes} from '../scenics.js'
import {spawn,step} from '../drive.js'
import {bank,onBridge,riverEdge} from '../terrain.js'

test('farm structures stop a vehicle and the new landings leave all three crossings open',()=>{
  const scene=new T.Scene(),blocks=[]
  buildWindmill(scene,blocks)
  buildWaterwheel(scene,blocks)
  const car=spawn(-22.8,-11)
  for(let i=0;i<350;i++)step(car,{gas:1},blocks)
  assert.ok(car.z>=-18.5+2.05+1.54&&car.z<-14)
  const wheel=spawn(-7.9,10,Math.PI)
  for(let i=0;i<240;i++)step(wheel,{gas:1},blocks)
  assert.ok(wheel.z>12&&wheel.z<13.3)
  buildVignettes(scene,blocks)
  riverEdge(blocks)
  for(const x of [-18,0,18]){
    const c=spawn(x,24.8)
    for(let i=0;i<220;i++)step(c,{gas:1,boost:true},blocks)
    assert.ok(c.z<14)
  }
})

test('ducks stay in open water over a complete cycle, away from the bridge and the paper boats',()=>{
  const scene=new T.Scene(),animate=buildDucks(scene)
  assert.equal(scene.children.length,3)
  for(let i=0;i<=300;i++){
    animate(i/20,0,false)
    for(const bird of scene.children){
      const {x,y,z}=bird.position
      assert.ok(!onBridge(x)&&x>3.8&&bank(x,z)<1.2&&bank(x,z)>.22)
      assert.ok(y<-.34&&y>-.4)
    }
  }
})

test('the same scenic clock freezes the wheel and sails, and lite mode hides spray and insects',()=>{
  const scene=new T.Scene(),blocks=[]
  const water=buildWaterwheel(scene,blocks),mill=buildWindmill(scene,blocks)
  const garden=new T.Scene(),flutter=buildButterflies(garden)
  function at(t,low=false,n=0){
    water(t,n,low);mill(t,n,low);flutter(t,n,low)
    scene.updateMatrixWorld()
    return scene.children.map(root=>{
      const matrices=[]
      root.traverse(child=>{if(child.isMesh)matrices.push(...child.matrixWorld.elements)})
      return matrices
    })
  }
  const initial=at(0),later=at(1)
  assert.deepEqual(at(1),later)
  for(let i=0;i<2;i++)assert.notDeepEqual(initial[i],later[i])
  assert.ok(garden.children.every(o=>o.visible))
  const draws=()=>{
    let count=0
    scene.traverseVisible(o=>{if(o.isMesh)count++})
    return count
  }
  const high=draws()
  at(1,true)
  assert.ok(draws()<high&&garden.children.every(o=>!o.visible))
  at(1,false,1)
  assert.ok(draws()===high&&garden.children.every(o=>!o.visible))
})
