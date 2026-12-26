import {places,coins,roads} from './places.js'
import {mapRiver} from './terrain.js'
import {clamp} from './drive.js'
export const $=id=>document.getElementById(id)
const paths={
  overlook:'m2 9 10-6 10 6-10 6ZM2 13l10 6 10-6M2 17l10 6 10-6',
  search:'M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0Zm-2 6 6 6',
  home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z',
  atom:'M3 6C6-1 25 14 21 18S0 10 3 6ZM3 18C0 14 17 1 21 6S6 25 3 18ZM12 12h.1',
  film:'M3 4h18v16H3ZM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
  cpu:'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  game:'M8 6h8q4 0 5 6l1 5q-1 4-4 1l-2-2H8l-2 2q-3 3-4-1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1',
  close:'M5 5l14 14M19 5 5 19',
  help:'M9 9a3.1 3.1 0 1 1 4.4 2.8Q12 12.5 12 14m0 3h.01M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
  volume:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  moon:'M20.9 13.6A9 9 0 0 1 10.4 3.1a9 9 0 1 0 10.5 10.5Z',
  pin:'M12 22s8-7.2 8-12a8 8 0 1 0-16 0c0 4.8 8 12 8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  reset:'M3 10a9 9 0 1 1 1 6M3 4v6h6',up:'M5 14l7-7 7 7',jump:'M4 20h16M5 10l7-7 7 7m-7-7v13',
  star:'M12 2 15 8.4 22 9.5 17 14.5 18.2 21.4 12 18 5.8 21.4 7 14.5 2 9.5 9 8.4Z',
  screen:'M3 3h18v14H3Zm5 18h8m-4-4v4',boost:'M13 2 4 14h7l-1 8 10-13h-8Z'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
export const circle=(id,name,label)=>'<button class="disc" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(name)+'</button>'
export function setIcon(id,name,label){
  const b=$(id);b.innerHTML=icon(name);b.title=label;b.setAttribute('aria-label',label)
}
export function makeHud(portraits){
  $('ui').innerHTML=`
    <div class="branding">
      <span class="logo"><svg viewBox="0 0 64 56"><circle cx="46" cy="12" r="9" fill="#ff762e"/>
      <path fill="#2164df" d="M2 49 25 6l9 16-7 12-3-5-11 20ZM19 49l20-33 23 33H47l-8-13-7 13Z"/></svg></span>
      <div><h1>Dass World</h1><div class="location">${icon('pin')}<span id="location">山谷入口</span></div></div>
    </div>
    <nav aria-label="小镇工具">${circle('overview','overlook','俯瞰小镇 · V')}${circle('audio','mute','开启声音 · L')}${circle('day','moon','切换到夜晚 · N')}${circle('help','help','操作指南 · ?')}<button id="browse">${icon('search')}<span>快速浏览</span><small>作品</small></button></nav>
    <div id="labels">${places.map((p,i)=>`<button data-place="${i}" class="label" style="--color:${p.color}" hidden><i>${icon(p.icon)}</i>${p.title}</button>`).join('')}</div>
    <button id="radar" title="打开地图 · M" aria-label="打开小镇地图"><canvas width="360" height="360" id="mini"></canvas><span>N</span><em>${icon('map')}</em></button>
    <button id="collected" title="旅行手册 · 星星、成就和车漆" aria-label="打开旅行手册，查看星星、成就和车漆">${icon('star')} <strong id="total">0</strong> / 6</button>
    <div id="tips"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 驾驶</span></div>
    <div id="dock" role="group" aria-label="去小镇逛逛">${places.map((p,i)=>`<button style="--color:${p.color}" data-place="${i}" aria-label="查看${p.title}"><img alt="" draggable="false"><span>${['我的小屋','研究所','影院','AI 实验室','图书馆','游戏厅'][i]}</span></button>`).join('')}</div>
    <button id="run-status" hidden></button>
    <button id="first-turn" hidden>右转去研究所　↱</button>
    <div id="photo-tools" hidden><button id="capture">保存照片</button><button id="unframe">退出摄影</button></div>
    <button id="movie-state" class="action-note" hidden></button>
    <button id="challenge" class="action-note" hidden>两条引用都在，能通过吗？</button>
    <button id="enter" hidden></button><div id="toast" role="status"></div>
    <div class="speed"><div id="ticks"></div><div><b id="velocity">0</b><small>km/h</small></div></div>
    <div id="touch"><div id="steering" role="group" aria-label="转向与驾驶"><span>${icon('up')}${icon('up')}${icon('up')}${icon('up')}</span><div></div></div>
    <button id="home-car" aria-label="回到桥头并恢复场景" title="复位 · R">${icon('reset')}</button>
    <div id="pedals"><button data-control="ShiftLeft" aria-label="加速">${icon('boost')}</button><button data-control="Space" aria-label="跳跃">${icon('jump')}</button><button data-control="KeyB" aria-label="刹车">刹车</button></div></div>
  `
  const images=[...$('dock').querySelectorAll('img')]
  let next=0
  function thumbnail(){
    if(!document.hidden&&!$('panel').open){
      const img=images[next]
      img.src=portraits(next++)
    }
    if(next<images.length)requestAnimationFrame(thumbnail)
  }
  requestAnimationFrame(()=>requestAnimationFrame(thumbnail))
  for(let i=0;i<29;i++){
    const el=document.createElement('i');el.style.transform='rotate('+(-112+i*8)+'deg)';$('ticks').appendChild(el)
  }
}
const mapSize=60
export function drawMap(canvas,c,bag,large=false){
  const g=canvas.getContext('2d'),size=canvas.width
  g.save();g.scale(size/mapSize,size/mapSize);g.translate(30,30)
  g.fillStyle='#aed7df';g.fillRect(-30,-30,60,60)
  g.fillStyle='#aed182';g.beginPath();g.roundRect(-28,-28,56,56,7);g.fill()
  mapRiver(g)
  g.lineJoin='round';g.lineCap='round';g.strokeStyle='#fff8db';g.lineWidth=3.84;roads(g)
  g.beginPath();g.arc(0,2,5.27,0,Math.PI*2);g.stroke()
  g.fillStyle='#a1c465';g.beginPath();g.arc(0,2,3.12,0,Math.PI*2);g.fill()
  for(const p of places){
    g.fillStyle=p.color;g.lineWidth=.45;g.strokeStyle='white';g.beginPath();g.roundRect(p.x-2.52,p.z-1.9,5.04,3.8,.87);g.fill();g.stroke()
  }
  coins.forEach(([x,z],i)=>{
    if(bag.has(i))return
    g.fillStyle='#ffda30';g.strokeStyle='#ba7900';g.lineWidth=.32;g.beginPath()
    for(let i=0;i<10;i++){const r=i%2?.86:1.72;g.lineTo(x+r*Math.sin(i*Math.PI/5),z-r*Math.cos(i*Math.PI/5))}
    g.closePath();g.fill();g.stroke()
  })
  g.translate(c.x,c.z);g.rotate(c.yaw)
  g.fillStyle='#ff5418';g.strokeStyle='#fff';g.lineWidth=large?.55:.89
  g.beginPath();g.moveTo(0,-3.7);g.lineTo(2.65,2.7);g.lineTo(0,1.48);g.lineTo(-2.65,2.7);g.closePath();g.fill();g.stroke();g.restore()
}
export function hudUpdate(){
  const labels=[...document.querySelectorAll('.label')],ticks=[...$('ticks').children]
  let last=0,prev=-2,priorCar,compact=null,wasOverhead,parkedSince=0
  const reserved=['.branding','nav','#radar','#collected','.speed','#tips','#steering','#pedals','#home-car','#enter','#dock'].map(s=>document.querySelector(s))
  let zones=null,sizes
  const observer=new ResizeObserver(()=>{zones=null})
  for(const node of [...reserved,$('app')])observer.observe(node)
  function measure(){
    labels.forEach(node=>{node.hidden=false})
    sizes=labels.map(node=>({margin:node.offsetWidth/2+4,height:node.offsetHeight+6}))
    const canvas=$('app').getBoundingClientRect()
    return reserved.filter(node=>node.offsetWidth&&!node.inert).map(node=>{
      const rect=node.getBoundingClientRect()
      return {x:rect.left-canvas.left-6,y:rect.top-canvas.top-6,r:rect.right-canvas.left+6,b:rect.bottom-canvas.top+6}
    })
  }
  return (world,c,bag,speed,near,now,moved,overview)=>{
    if(overview||speed>.14||c.y||moved||priorCar!==c)parkedSince=0
    else parkedSince||=now
    $('touch').classList.toggle('stationary',!!parkedSince&&now-parkedSince>2700)
    if(overview)near=-1
    const driving=!overview
    $('tips').hidden=overview||near>=0||moved
    if(compact!==driving||overview!==wasOverhead){
      $('dock').classList.toggle('away',driving)
      $('dock').inert=driving
      compact=driving;wasOverhead=overview;last=0;zones=null
    }
    if(now-last>90||prev!==near||c!==priorCar){
      priorCar=c
      $('velocity').textContent=Math.round(speed*3.6)
      ticks.forEach((el,i)=>el.classList.toggle('on',i<speed*1.72+.2))
      $('location').textContent=overview?'小镇全景':near>=0?places[near].title:c.z>14?'山谷入口':c.z<-10?'山顶街区':Math.abs(c.x)>15?'湖畔公路':'松林广场'
      drawMap($('mini'),c,bag);last=now
    }
    if(near!==prev){
      $('enter').hidden=near<0
      if(near>=0)$('enter').innerHTML='<kbd>E</kbd> 进入'+places[near].title+icon('arrow')
      prev=near;zones=null
    }
    const used=[],w=$('app').clientWidth,h=$('app').clientHeight
    zones??=measure()
    const ordered=places.map((p,i)=>({v:world.project(p),i,d:Math.hypot(c.x-p.x,c.z-p.z)}))
    ordered.sort((a,b)=>overview?b.v.y-a.v.y:a.d-b.d)
    for(const {v,i,d} of ordered){
      const el=labels[i],{margin,height}=sizes[i]
      const x0=(1+v.x)*w*.5,y0=(1-v.y)*h*.5
      const center=clamp(w<620&&!overview?x0+(x0-w/2)*.44:x0,margin,w-margin)
      let x=center,y=0,show=false
      if((overview||d<(w<620?43:22))&&v.z<1&&v.z>0&&x0>0&&x0<w&&
        y0>(overview?0:h*.13)&&y0<h*.8&&(overview||used.length<3)){
        const anchor=Math.max(overview?height+8:Math.min(135,h*.21),y0)
        const overlaps=q=>q.x<x+margin&&q.r>x-margin&&q.y<y+6&&q.b>y-height
        const side=x0>w/2?1:-1
        const offsets=overview?[[0,0],[21,0],[-21,0],[39,0],[0,-25],[0,26],[0,-48],[0,50],[36,30],[-36,30]]:[[0,0],[-18,0],[-32,0]]
        for(const [dx,dy] of offsets){
          x=clamp(center+side*dx,margin,w-margin);y=anchor+dy
          if(y<height||y>h-8||zones.some(overlaps))continue
          if(used.some(q=>Math.abs(q.x-x)<margin+q.margin&&
            (Math.abs(q.y-y)<height+8||!overview&&d>q.d+4&&Math.abs(q.x-x)<w*.095)))continue
          show=true;break
        }
      }
      el.hidden=!show
      if(show){
        used.push({x,y,d,margin});el.style.left=x+'px';el.style.top=y+'px'
      }
    }
  }
}
