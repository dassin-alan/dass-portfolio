import {makeRoom} from './rooms.js'
import {walk,nearest} from './walk.js'
import {readBookmark} from '../src/travel.mjs'

const names=['山谷工作室','材料实验大厅','缆车剪辑室','任务分拣站','钟楼阅览室','山顶街机房']
const directions=['KeyW','ArrowUp','KeyS','ArrowDown','KeyA','ArrowLeft','KeyD','ArrowRight']
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
function element(tag,className,parent){
  const el=document.createElement(tag)
  el.className=className
  parent.append(el)
  return el
}

// State belongs to a single trail item. Only coordinates survive opening a reader.
export function interior(renderer,id,host,select,quiet,state={}){
  const room=makeRoom(id),overview=room.camera,floor=room.floor
  const span=overview.top-overview.bottom,cx=(overview.left+overview.right)/2,cy=(overview.top+overview.bottom)/2
  const walkCam=overview.clone()
  walkCam.position.set(0,19,10)
  walkCam.lookAt(0,0,0)
  const panel=host.closest('dialog'),header=panel.firstElementChild
  const heading=document.getElementById('heading')
  heading.textContent=names[id]
  const toggle=document.createElement('button')
  toggle.className='room-toggle'
  heading.after(toggle)
  const dock=element('div','room-dock',host)
  const stick=element('div','room-stick',dock)
  stick.setAttribute('aria-hidden','true')
  const knob=element('i','',stick)
  const prompt=element('div','room-prompt',dock)
  prompt.setAttribute('role','status')
  const hint=element('div','room-help',prompt)
  hint.innerHTML='<span>用 WASD、方向键或摇杆</span><span>推摇杆</span>靠近展品'
  const open=element('button','room-open',prompt)
  open.setAttribute('aria-keyshortcuts','E')
  const shelf=element('div','room-shelf',dock)
  const seen=new Set(room.spots.filter(({key})=>/^n\d+$/.test(key)&&readBookmark(key).seen).map(s=>s.key))
  room.markSeen?.(seen)
  const player=state.player??={x:floor.spawn[0],z:floor.spawn[1],y:0,yaw:0}
  let visitor,cam=overview,active='',near='',frame,last=-1,dirty=true,reduced=quiet(),bounds
  const dots=room.spots.map(({label,key},i)=>{
    const pin=element('button','room-pin',host),choice=element('button','',shelf)
    pin.textContent=i+1
    pin.tabIndex=-1
    element('b','',choice).textContent=i+1
    element('span','',choice).textContent=label
    for(const b of [pin,choice]){
      b.dataset.spot=key
      b.title=label+(seen.has(key)?' · 已读':'')
      b.setAttribute('aria-label',b.title)
      b.classList.toggle('seen',seen.has(key))
      b.onclick=()=>select(key)
      b.onpointerenter=b.onfocus=()=>{active=key;dirty=true}
      b.onpointerleave=b.onblur=()=>{active='';dirty=true}
    }
    return {pin,choice}
  })

  function findExhibit(){
    const key=state.walking?nearest(floor,player):''
    if(near===key&&!dirty)return
    near=key
    hint.hidden=!!near;open.hidden=!near
    open.dataset.near=near
    room.spots.forEach(({key,label},i)=>{
      const here=near===key
      if(here)open.textContent=label
      dots[i].pin.classList.toggle('near',here)
      dots[i].choice.classList.toggle('near',here)
    })
  }
  open.onclick=()=>{if(near)select(near)}

  // Use the original projection for the overview. In walk mode the camera looks
  // straight up the floor plan, with a short follow range on narrow screens.
  function project(){
    if(!bounds)return
    const {w,h,a,b}=bounds
    let scale=span/Math.max(1,Math.min((b-a)*1.065,w/1.17))
    let mx=cx,my=cy
    if(state.walking){
      const wide=floor.w+.84,high=floor.d*.89+2.15
      const zoom=reduced?1:1.26
      scale=Math.max(wide/w,high/Math.max(1,b-a))/zoom
      const dx=Math.max(0,(wide-w*scale)*.5),dy=Math.max(0,(high-(b-a)*scale)*.5)
      mx=clamp(player.x,-dx,dx)
      my=.68+clamp(-player.z*.78,-dy,dy)
    }
    const mid=my+((a+b-h)/2)*scale
    cam.left=mx-w*scale/2;cam.right=mx+w*scale/2
    cam.top=mid+h*scale/2;cam.bottom=mid-h*scale/2
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    const taken=[]
    room.spots.forEach(({position},i)=>{
      const v=position.clone().project(cam)
      let x=(v.x+1)*w*.5,y=(1-v.y)*h*.5
      const pin=dots[i].pin
      pin.hidden=state.walking&&(x<18||x>w-18||y<a+17||y>b-17)
      if(pin.hidden)return
      x=clamp(x,20,w-20)
      for(let j=0;j<6&&taken.some(([u,v])=>Math.hypot(u-x,v-y)<38);j++)y+=38
      taken.push([x,y])
      Object.assign(pin.style,{left:x+'px',top:y+'px'})
    })
  }

  function layout(){
    const w=panel.clientWidth,h=panel.clientHeight
    if(!w||!h)return
    const a=header.getBoundingClientRect().bottom
    const b=(state.walking?dock:shelf).getBoundingClientRect().top
    bounds={w,h,a,b}
    project();dirty=true
  }

  const held=new Set()
  let pointer=null,sx=0,sz=0,stride=0,previous=0
  function center(){
    const id=pointer
    pointer=null;sx=sz=0
    if(id!==null&&stick.hasPointerCapture?.(id))stick.releasePointerCapture(id)
    knob.style.transform='none'
  }
  function clear(){
    held.clear();center()
    previous=0;dirty=true
  }
  function mode(walking){
    clear()
    state.walking=walking
    active=''
    cam=walking?walkCam:overview
    host.dataset.mode=walking?'walk':'overview'
    toggle.setAttribute('aria-pressed',String(walking))
    toggle.textContent=walking?'返回总览':'室内漫游'
    if(walking)visitor??=room.makeVisitor()
    if(visitor)visitor.root.visible=walking
    findExhibit();layout()
  }
  toggle.onclick=()=>mode(!state.walking)

  const events=new AbortController()
  const {signal}=events
  window.addEventListener('blur',clear,{signal})
  document.addEventListener('visibilitychange',clear,{signal})
  window.addEventListener('keydown',e=>{
    if(!state.walking||!panel.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    if(!directions.includes(e.code)&&e.code!=='KeyE')return
    e.preventDefault();e.stopImmediatePropagation()
    if(e.code==='KeyE'){
      if(!e.repeat&&near)select(near)
    }else held.add(e.code)
  },{signal,capture:true})
  window.addEventListener('keyup',e=>held.delete(e.code),{signal})
  function moveStick(e){
    if(e.pointerId!==pointer)return
    const box=stick.getBoundingClientRect()
    const x=e.clientX-box.left-box.width/2,z=e.clientY-box.top-box.height/2
    const len=Math.hypot(x,z),reach=box.width*.31,r=Math.max(len,reach,1)
    sx=len<5?0:x/r;sz=len<5?0:z/r
    knob.style.transform='translate('+sx*reach+'px,'+sz*reach+'px)'
  }
  stick.onpointerdown=e=>{
    if(pointer!==null||!state.walking||e.button>0)return
    e.preventDefault()
    pointer=e.pointerId
    stick.setPointerCapture(pointer);moveStick(e)
  }
  stick.onpointermove=moveStick
  stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(pointer===e.pointerId)center()}
  const down=(a,b)=>+(held.has(a)||held.has(b))
  function update(t){
    frame=requestAnimationFrame(update)
    if(document.hidden)return
    const dt=previous?(t-previous)*.001:0
    previous=t
    if(reduced!==quiet()){reduced=quiet();layout()}
    let distance=0
    if(state.walking){
      distance=walk(floor,player,sx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
        sz+down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),dt)
      if(distance){
        stride+=distance*9
        findExhibit();project();dirty=true
      }
      visitor.pose(player,distance&&!reduced?Math.sin(stride):0)
    }
    if(!dirty&&(reduced||t-last<40))return
    room.update(reduced?0:t*.001,active||near)
    renderer.render(room.scene,cam)
    last=t;dirty=false
  }
  const observer=new ResizeObserver(layout)
  for(const el of [panel,header,dock,shelf])observer.observe(el)
  renderer.shadowMap.needsUpdate=true
  mode(!!state.walking);update(performance.now())
  return ()=>{
    cancelAnimationFrame(frame);events.abort();observer.disconnect()
    clear();toggle.remove();host.replaceChildren()
    room.dispose();renderer.shadowMap.needsUpdate=true
  }
}
