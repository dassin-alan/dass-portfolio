import {$} from './hud.js'
import {clamp} from './drive.js'

export function controls(world,actions){
  const held=new Set(),touches=new Map()
  let gas=0,steer=0,jump=false,drag=null,stick=null,pendingTap=false
  const panel=()=>!!document.querySelector('dialog[open]')
  const driving=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyB']
  function down(code){
    if(code==='Space'&&!held.has(code))jump=true
    held.add(code)
  }
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||panel())return
    if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,a'))return
    const k=e.code
    if(document.body.classList.contains('photograph')&&!['Escape','KeyC','KeyN','KeyQ','KeyF'].includes(k))return
    if(driving.includes(k)){
      e.preventDefault()
      if(e.target.closest('button'))e.target.blur()
      down(k)
    }
    else if(!e.repeat&&actions[k]){e.preventDefault();actions[k]()}
  })
  addEventListener('keyup',e=>held.delete(e.code))
  const stickEl=$('steering'),knob=stickEl.querySelector('div')
  function center(){
    stick=null;gas=steer=0;knob.style.transform='none'
    for(const p of ['left','bottom'])stickEl.style.removeProperty(p)
  }
  function clear(){
    center();touches.clear();held.clear();jump=false;drag=null;pendingTap=false
    document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))
  }
  document.addEventListener('visibilitychange',clear);window.addEventListener('blur',clear)
  function move(e){
    if(e.pointerId!==stick)return
    const rect=stickEl.getBoundingClientRect()
    const dx=e.clientX-rect.x-rect.width/2,dy=e.clientY-rect.y-rect.height/2
    const r=Math.max(Math.hypot(dx,dy),rect.width*.306)
    const axis=v=>Math.abs(v)<.13?0:clamp(v*1.35,-1,1)
    steer=axis(dx/r);gas=axis(-dy/r)
    if(!gas&&steer)gas=.52
    knob.style.transform='translate('+dx/r*37+'px,'+dy/r*37+'px)'
  }
  function positionStick(e){
    const r=stickEl.getBoundingClientRect()
    if(!r.width||document.body.classList.contains('photograph')||!document.body.classList.contains('floating')||e.pointerType!=='touch')return false
    stickEl.style.left=clamp(e.clientX-r.width/2,0,innerWidth-r.width)+'px'
    stickEl.style.bottom=clamp(innerHeight-e.clientY-r.height/2,0,innerHeight-r.height)+'px'
    return true
  }
  stickEl.onpointerdown=e=>{
    if(stick!==null)return
    positionStick(e);stick=e.pointerId;stickEl.setPointerCapture(stick);move(e)
  }
  stickEl.onpointermove=move
  stickEl.onlostpointercapture=stickEl.onpointercancel=stickEl.onpointerup=e=>{if(e.pointerId===stick)center()}
  for(const b of document.querySelectorAll('[data-control]')){
    const code=b.dataset.control
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('down');if(actions[code])actions[code]();else down(code)}
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{held.delete(code);b.classList.remove('down')}
    b.onclick=e=>{if(!e.detail){if(actions[code])actions[code]();else{down(code);setTimeout(()=>held.delete(code),180)}}}
  }
  const canvas=$('valley')
  function distance(){
    const [a,b]=touches.values()
    return Math.max(12,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  canvas.onpointerdown=e=>{
    pendingTap=false
    document.activeElement?.blur()
    canvas.setPointerCapture(e.pointerId)
    if(e.pointerType==='touch'){
      if(!touches.size&&stick===null&&e.clientX<innerWidth*.47&&e.clientY>innerHeight*.53&&positionStick(e)){
        stick=e.pointerId;move(e);return
      }
      touches.set(e.pointerId,e)
      if(touches.size>1){drag=null;return}
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false}
  }
  canvas.onpointermove=e=>{
    if(e.pointerId===stick)return move(e)
    if(touches.has(e.pointerId)){
      const span=touches.size===2?distance():0
      touches.set(e.pointerId,e)
      if(span){world.magnify(span/distance());return}
    }
    if(e.pointerId!==drag?.id)return
    if(!drag.moved&&Math.hypot(drag.startX-e.clientX,drag.startY-e.clientY)<6)return
    drag.moved=true
    world.turn((drag.x-e.clientX)*.006,(drag.y-e.clientY)*.005)
    drag.x=e.clientX;drag.y=e.clientY
  }
  canvas.onpointerup=e=>{
    touches.delete(e.pointerId)
    if(e.pointerId===stick)return center()
    if(e.pointerId!==drag?.id)return
    pendingTap=!drag.moved&&Math.hypot(drag.startX-e.clientX,drag.startY-e.clientY)<6
    drag=null
  }
  // Opening on pointerup lets the subsequent touch click dismiss the new dialog.
  canvas.onclick=e=>{
    if(!pendingTap)return
    pendingTap=false
    actions.pick(e.clientX,e.clientY)
  }
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    touches.delete(e.pointerId)
    if(e.pointerId===stick)center()
    if(e.pointerId===drag?.id)drag=null
  }
  canvas.onwheel=e=>{e.preventDefault();world.magnify(Math.exp(clamp(e.deltaY,-160,160)*.001)) }
  return {clear,read(){
    const pressed=(...codes)=>+codes.some(k=>held.has(k))
    return {gas:gas||pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown'),
      steer:steer||pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),
      brake:held.has('KeyB'),boost:!!pressed('ShiftLeft','ShiftRight'),jump}
  },consume(){jump=false}}
}
