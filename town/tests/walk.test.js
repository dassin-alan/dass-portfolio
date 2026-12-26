import test from 'node:test'
import assert from 'node:assert/strict'
import {makeRoom} from '../rooms.js'
import {canStand,walk,nearest,floorHeight} from '../walk.js'

// Real scene graph and motion. Only the offscreen 2D texture drawing is stubbed.
const noop=()=>{},gradient=()=>({addColorStop:noop})
globalThis.document={createElement(){return {getContext(){
  return new Proxy({canvas:this,createRadialGradient:gradient,createLinearGradient:gradient},
    {get:(o,k)=>o[k]||noop})
}}}}

function start(floor){
  const [x,z]=floor.spawn
  return {x,y:floorHeight(floor,x,z),z,yaw:0}
}

for(let id=0;id<6;id++)test('walk from entrance to every exhibit in room '+id,()=>{
  const room=makeRoom(id),floor=room.floor
  try{
    const spawn=start(floor),expected=room.spots.map(s=>s.key).sort()
    assert.ok(canStand(floor,spawn.x,spawn.z))
    assert.equal(nearest(floor,spawn),'')
    for(const {x,z,key} of floor.solids)assert.ok(!canStand(floor,x,z),key)
    const visited=new Set(),found=new Set(),queue=[spawn]
    for(let i=0;i<queue.length;i++){
      const player=queue[i],key=nearest(floor,player)
      if(key)found.add(key)
      if(key==='summit')assert.equal(player.y,1.54)
      for(const [x,z] of [[0,1],[0,-1],[-1,0],[1,0]]){
        const p={...player}
        const d=walk(floor,p,x,z,.05)
        // Only queue complete grid steps, so collision sliding cannot skip a wall.
        if(d<.12999)continue
        assert.ok(canStand(floor,p.x,p.z))
        assert.ok(Math.abs(p.y-player.y)<.4)
        assert.ok(Math.abs(p.x)<floor.w/2&&Math.abs(p.z)<floor.d/2)
        const k=p.x.toFixed(2)+','+p.z.toFixed(2)
        if(!visited.has(k)){queue.push(p);visited.add(k)}
      }
    }
    assert.deepEqual([...found].sort(),expected)
  }finally{room.dispose()}
})

test('diagonal motion has the same speed, idle and extreme time steps stay bounded',()=>{
  const room=makeRoom(0),p=start(room.floor)
  try{
    assert.equal(walk(room.floor,p,0,0,.1),0)
    assert.ok(Math.abs(walk(room.floor,p,1,-1,.1)-.26)<1e-6)
    assert.ok(walk(room.floor,p,0,1,60)<=.261)
    for(let i=0;i<100;i++)walk(room.floor,p,0,1,.1)
    assert.ok(p.z>2.9&&p.z<=room.floor.d/2-.23)
  }finally{room.dispose()}
})
