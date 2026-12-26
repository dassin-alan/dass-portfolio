import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,step,interval,speed,limit} from '../drive.js'
import {places,coins} from '../places.js'
const drive=(c,input,seconds,b=[])=>{for(let i=0;i<Math.round(seconds/interval);i++)step(c,input,b);return c}
test('W reaches the first star from spawn without tunneling through the roundabout',()=>{
  const c=spawn()
  let collected=false
  for(let i=0;i<480;i++){
    step(c,{gas:1,boost:true},[{x:0,z:2,r:3}])
    assert.ok(c.z>=6.54)
    if(Math.abs(coins[0][1]-c.z)<1.6)collected=true
  }
  assert.ok(collected)
})
test('forward and reverse respond in opposite directions',()=>{
  const a=drive(spawn(),{gas:1,steer:1},.56)
  const b=drive(spawn(),{gas:-1,steer:1},.56)
  assert.ok(a.z<19&&b.z>19&&a.yaw>0&&b.yaw<0)
})
test('brake reduces speed and releases lateral grip',()=>{
  const c=drive(spawn(),{gas:1},1.3),d={...c}
  drive(c,{steer:1,brake:true},.28);drive(d,{steer:1},.28)
  const slip=c=>Math.abs(c.vx*Math.cos(c.yaw)+c.vz*Math.sin(c.yaw))
  assert.ok(speed(c)<speed(d)&&slip(c)>slip(d))
})
test('jump apex, steering trick and clean landing',()=>{
  const c=spawn()
  step(c,{jump:true,steer:.65},[])
  drive(c,{},.37)
  assert.ok(c.y>1.4&&Math.abs(c.roll)>2.98)
  drive(c,{},.45)
  assert.deepEqual([c.y,c.vy,c.roll,c.pitch],[0,0,0,0])
})
test('building and boundary stay solid at top speed',()=>{
  for(const p of places){
    const c=drive(spawn(...p.gate),{gas:1,boost:true},2,[p])
    assert.ok(c.z>=p.z+p.d/2+1.544)
  }
  for(let i=0;i<24;i++){
    const c=drive(spawn(0,0,i*Math.PI/12),{gas:1,boost:true},6)
    assert.ok(Math.abs(c.x)<limit&&Math.abs(c.z)<limit)
  }
})
test('all portfolio items are reachable at destinations',()=>{
  const set=new Set(places.flatMap(p=>p.items))
  assert.deepEqual([...set].filter(k=>k.startsWith('p')).sort(),['p0','p1','p3','p4','p5','p6','p7'])
  for(let i=0;i<5;i++)assert.ok(set.has('n'+i))
  assert.ok(set.has('bio')&&set.has('now'))
})
