import {mountExhibits} from '../src/exhibits.mjs'
import {interior} from './interiors.js'
import {mountNote,noteTools} from '../src/note.mjs'
import {readBookmark} from '../src/travel.mjs'
import {stamp} from '../src/stamps.mjs'
import {readerHTML,mountReader} from '../src/reader.mjs'
import {challenge,verdict} from './journal.js'
import {catalog} from './search.js'
import {finder,field} from './finder.js'
import {places,coins} from './places.js'
import {$,icon,drawMap} from './hud.js'
import {portfolio,projectRoutes,duration,jumpToDemo} from '../src/folio.mjs'

const {projects,notes,about,now}=PORTFOLIO
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const text=s=>safe(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
const extra={bio:{title:'你好，我是 Dass。',meta:'关于我',blocks:about},now:{title:'最近在做什么',meta:now[0],blocks:[now[1]]}}
const {items,links}=portfolio(projects,notes)
const isNote=k=>items.has(k)&&/^n\d+$/.test(k)
const entry=k=>extra[k]||items.get(k)
const row=(k,label='')=>{
  const e=entry(k),p=isNote(k)?places[4]:places.find(place=>place.items.includes(k))
  return '<button class="row" data-entry="'+k+'"><i style="--color:'+p.color+'">'+icon(p.icon)+'</i><span>'+(label?'<small>'+safe(label)+'</small>':'')+safe(e.title)+'<small>'+safe(e.headline||e.meta)+'</small></span>'+icon('arrow')+'</button>'
}
function block(s){
  const lines=s.split('\n')
  if(s.startsWith('|'))return '<table>'+lines.filter((_,i)=>i!==1).map((line,i)=>{
    const tag=i?'td':'th'
    return '<tr>'+line.split('|').slice(1,-1).map(v=>'<'+tag+'>'+text(v.trim())+'</'+tag+'>').join('')+'</tr>'
  }).join('')+'</table>'
  if(/^(?:- |\d+\. )/.test(s)){
    const tag=s.startsWith('-')?'ul':'ol'
    return '<'+tag+'>'+lines.map(l=>'<li>'+text(l.replace(/^(?:- |\d+\. )/,''))+'</li>').join('')+'</'+tag+'>'
  }
  return '<p>'+text(s)+'</p>'
}
const featured=[null,'p0','p1','p6',null,'p3']
const demoTarget={p0:'p0',p1:'p1',p6:'p6-turn2',p3:'p3'}
const demos=['','旋转晶格','对比两种剪法','试答改口题','','试试歌词同步']
const actions=Object.fromEntries(featured.map((k,i)=>[k,demos[i]]).filter(([k])=>k))
const find=catalog(places,projects,notes,extra,actions)
function directory(){
  const group=(label,list,offset)=>'<h3 class="dw-group">'+label+'</h3><div class="list">'+list.map((e,i)=>{
    return '<button class="dw-item" data-entry="'+e.id+'">'+stamp(e.id)+
      '<span><small>0'+(i+1+offset)+'　'+safe(e.category)+' · '+duration(e)+'</small><strong>'+safe(e.title)+'</strong>'+
      '<span>'+safe(e.headline)+'</span></span>'+icon('arrow')+'</button>'
  }).join('')+'</div>'
  return group('代表作',projects.slice(0,3),0)+group('更多专题',projects.slice(3),3)
}
const titles={room:'室内参观',races:'驾驶挑战',restart:'重新旅行',erase:'清除存档',making:'我是如何制作 Dass World 的',projects:'快速浏览',writing:'快速浏览',map:'小镇地图',help:'操作指南',stars:'旅行手册',proof:'这份回答能通过吗？'}
const buttons=[['projects','作品'],['writing','手记'],['map','地图']]
function tabs(tab){
  return '<div class="tabs">'+buttons.map(([key,label])=>'<button data-tab="'+key+'" aria-pressed="'+(key===tab)+'"><i aria-hidden="true"></i>'+label+'</button>').join('')+'<a href="index.html">平面版 '+icon('arrow')+'</a></div>'
}
export function panels(opts){
  const panel=$('panel'),inside=$('inside')
  const routes=projectRoutes(projects,(id,section)=>{
    open('entry',id)
    if(section)panel.querySelector('[data-dw-jump-sec="'+(section-1)+'"]')?.click()
  })
  const quiet=matchMedia('(prefers-reduced-motion:reduce)')
  let trail=[],stop,trigger,animation
  function reveal(previous,key,first){
    animation?.cancel()
    if(key==='room'||quiet.matches||opts.tour.reduced()||!panel.animate)return
    const a=buttons.findIndex(([name])=>previous===name)
    const b=buttons.findIndex(([name])=>key===name)
    if(!first&&a>=0&&b>=0&&a!==b){
      const marker=inside.querySelector('[aria-pressed=true]')
      const from=inside.querySelector('[data-tab="'+previous+'"]')
      marker.querySelector('i').animate([{transform:'translateX('+(from.offsetLeft-marker.offsetLeft)+'px)'},{transform:'none'}],{duration:255,easing:'cubic-bezier(.2,.8,.2,1)'})
      return
    }
    const place=key==='place',sheet=matchMedia('(max-width:760px),(orientation:portrait)').matches
    const box=panel.getBoundingClientRect(),start=trigger?.getBoundingClientRect()
    let dx=0,dy=18
    if(place&&sheet)dy=80
    else if(first&&start?.width){
      dx=(start.left+start.width/2-box.left-box.width/2)*.22
      dy=(start.top+start.height/2-box.top-box.height/2)*.24
    }else if(place)dx=65
    animation=panel.animate([{transform:`translate(${dx}px,${dy}px) scale(${first?.86:.97})`,opacity:0},{transform:'none',opacity:1}],{duration:place?395:260,easing:'cubic-bezier(.16,.86,.25,1)'})
  }
  $('close').innerHTML=icon('close');$('back').innerHTML=icon('back')
  function judge(correct){
    $('feedback').textContent=verdict(correct)
    $('feedback').classList.toggle('right',correct)
    opts.tour.answer(correct)
    if(correct)opts.award('check')
    $('lab-next').hidden=!correct
    $('feedback').scrollIntoView({block:'nearest'})
  }
  function render(){
    stop?.();stop=null
    const current=trail.at(-1),{key,id,scroll}=current
    const previous=panel.dataset.view,first=!panel.open
    panel.dataset.view=key
    const project=key==='entry'&&items.get(id)?.slug?items.get(id):null
    panel.toggleAttribute('data-reader',!!project)
    routes.show(project)
    panel.classList.remove('searching')
    $('heading').textContent=titles[key]||(key==='place'?places[id].title:entry(id).title)
    $('back').hidden=trail.length<2
    let html=''
    if(key==='projects'||key==='writing'){
      html=field()+'<div id="catalog">'+tabs(key)
      const bookmarks=[...projects,...notes.map((n,i)=>({id:'n'+i}))].filter(p=>readBookmark(p.id).marked)
      html+=key==='projects'?directory()+(bookmarks.length?'<h3 class="dw-group">我的收藏</h3>'+bookmarks.map(p=>row(p.id)).join(''):'')+row('bio')+'<button class="park" data-tab="making">幕后手记 · 我是如何制作 Dass World 的</button>':'<div class="list">'+notes.map((_,i)=>row('n'+i)).join('')+'</div>'
      html+='</div>'
    }else if(key==='map'){
      html=field()+'<div id="catalog">'+tabs(key)+'<div class="atlas"><div class="map-sheet"><canvas id="atlas" width="720" height="720" aria-label="山谷地图"></canvas>'+places.map((p,i)=>`<button class="badge" data-place="${i}" style="--color:${p.color};left:${50+p.x*5/3}%;top:${50+p.z*5/3}%" aria-label="查看${p.title}">${icon(p.icon)}</button>`).join('')+'</div><div class="index">'+places.map((p,i)=>
        `<div><button data-place="${i}"><i class="badge" style="--color:${p.color}">${icon(p.icon)}</i>${p.title}</button><button data-warp="${i}" aria-label="开到${p.title}门口">到门口 ${icon('arrow')}</button></div>`).join('')+'</div></div><p class="hint">点地图图标或地点名称看内容。选择「到门口」可以把车停到楼前。</p></div>'
    }else if(key==='place'){
      const p=places[id],pick=featured[id]
      html='<div class="place-banner" style="--color:'+p.color+'"><img alt="" src="'+opts.portraits(id)+'"><span>'+['我平时就在这里折腾一些东西。有些做完了，有些还开着十几个标签页。','六月，我想知道哪种材料能排第一。到了十二月，我开始在意报告里的一个数，到底属于谁。','缆车驶过山谷。把一句「等一下」挪后一秒，再看同一个镜头。','我给 AI 出过十道题。最有意思的部分，通常发生在我第二次开口的时候。','这里收着一些让我停下来的问题。有些后来解决了，有些还没有。','试着让歌词跟上节拍。想兜个风的话，出门右转还有一座跳台。'][id]+'</span></div>'
      html+='<button class="doorway" data-room="'+id+'">'+icon('home')+'进入'+['我的工作室','三座实验台','剪辑室','任务分拣站','钟楼阅览室','山顶街机房'][id]+icon('arrow')+'</button>'
      if(id===1)html+='<button class="drive-in" data-tab="proof">试试那道没拦住的题 '+icon('arrow')+'</button>'
      if(id===2)html+='<div class="screenings"><strong>今日放映 · 山谷缆车</strong><p>露天银幕　15 秒分镜，停车开场<br>剪辑室　A、B 版各 6 秒，逐帧试剪</p></div><button class="drive-in" data-warp="2">开进露天放映场 '+icon('film')+'</button>'
      if(id===4)html+='<button class="play" data-warp="6">到山顶观景台 '+icon('pin')+'</button>'
      if(id===5)html+='<button class="drive-in" data-tab="stars">车辆喷漆台 · 用足迹解锁新车漆 '+icon('star')+'</button>'
      if(id===5)html+='<button class="play proof" data-warp="7">去跳台 · 前进起跳 '+icon('jump')+'</button>'
      if(pick)html+='<button class="play" data-jump="'+demoTarget[pick]+'" data-entry="'+pick+'">'+demos[id]+icon('arrow')+'</button>'
      html+=p.items.map(k=>row(k)).join('')+'<div class="bar"><button data-warp="'+id+'">'+icon('pin')+'到门口</button><button data-tab="map">'+icon('map')+'小镇地图</button></div>'
    }else if(key==='room'){
      html='<div id="room-host"></div>'
    }else if(key==='proof'){
      html=challenge()+'<button hidden class="doorway" data-room="1" id="lab-next">核对成功 · 进入实验大厅 '+icon('arrow')+'</button>'+row('n0')+row('p0')
    }else if(key==='races'){
      html=opts.tour.races()
    }else if(key==='restart'||key==='erase'){
      html='<p>'+(key==='erase'?'清除本地旅行进度、挑战纪录、设置、收藏和阅读位置。':'清空星星、到访、足迹和奇遇，保留挑战纪录、设置及阅读进度。')+'此操作无法撤销。</p><button class="play" data-reset="'+key+'">确认'+titles[key]+'</button>'
    }else if(key==='making'){
      html='<article><p>从桥头看过去，小车、两栋房子和远山都要挤进同一块屏幕。我把欢迎牌放在桌面的左侧，给水车和桥面留出位置。手机上，牌子从上方落下来，车留在下半屏。</p><h3>一次从墙里消失的木箱</h3><p>在研究所西侧往前推箱子，车停在了墙边，箱子却滑进了楼里。原先箱子只认河岸。现在车轮和箱子都要查同一张障碍物清单。你可以再去试试。</p><h3>屋里的三张桌子</h3><p>晶格、信号和排程分别对应三件作品。它们是用 Three.js 几何体和手绘纹理搭成的模型。打开一间屋子时才创建室内布景，离开就释放独有的资源。</p><h3>为什么山谷的白天只有几分钟</h3><p>从小屋到山顶，沿途要过河、转弯，还可能在门口停下来读篇文章。我想让人开完两三圈就能遇到落日。现在每个时段占一分钟，最后十二秒里，天空和水面一起变色。进屋时，山谷的钟会停下。</p><h3>让一间剪辑室讲清楚一个项目</h3><p>同一段缆车分镜，改一个停顿，感觉就不同。点开剪辑室，两个版本都从头看一遍，试着把批注落在某一帧。再回到文章，看看制作工具为什么得把这些修改留在具体镜头上。</p><h3>把山谷装进两个文件</h3><p>网站使用本地字体、离线文章和模拟数据。关掉网络，依然能开车、做题和读完七篇文章。</p></article><button class="doorway" data-room="1">参观三座实验台</button>'
    }else if(key==='entry'){
      const e=entry(id)
      if(project)html=readerHTML(project)
      else html='<article><small>'+safe(e.meta)+'</small>'+(isNote(id)?noteTools(id):'')+e.blocks.map(block).join('')+'<span data-note-end></span></article>'
      if(id==='bio')html='<article><p>有时我在研究两种材料之间的差别，有时在给编程助手出题，有时又会花一个晚上，调整动画里一只手的朝向。</p><p>我喜欢把想法做到别人能亲手试一试。你现在开着的这辆车，也是其中之一。</p></article><div class="bar"><button data-entry="now">最近在做什么</button><button data-tab="writing">翻翻手记</button></div>'
      if(id==='p0')html+='<button class="play" data-park>开车去答题车位 '+icon('arrow')+'</button>'
      if(id==='bio')html+=row('p0','从第一篇代表作开始')
      else if(id==='now')html+=row('p6')
      else html+=links(id).map(([key,label])=>row(key,label)).join('')
    }else if(key==='help'){
      const meanings=[['W A S D / 方向键','前进、倒车、左右转向'],['Shift / B','加速 / 手刹漂移'],['空格','跳跃，转向时起跳可翻滚'],['E / 回车','进入附近的地点'],['V','俯瞰小镇 / 回到车旁'],['M / P','地图 / 快速浏览'],['Ctrl / ⌘ + K','搜索作品、手记和地点'],['R / Esc','车辆复位 / 镜头回正'],['C','进入或退出摄影模式'],['拖动 / 双指捏合或滚轮','环顾四周 / 缩放'],['Q / F','向左 / 向右转动镜头'],['N / L / H','切换昼夜 / 声音 / 鸣笛']]
      html=opts.tour.options()+'<p>停车后直接点建筑，或按 V 在全景里选择六栋小模型。点星星打开旅行手册，查看足迹和换色。打开地图可直达任意门口。手机上推左侧摇杆驾驶，用右侧按钮加速、跳跃和刹车。</p><div class="guide">'+meanings.map(([k,v])=>'<div><b>'+k+'</b><span>'+v+'</span></div>').join('')+'</div><div class="bar"><button id="quality">'+icon('screen')+'画质 · '+(opts.getLow()?'流畅':'精致')+'</button><button data-warp="-1">'+icon('reset')+'回到入口</button></div>'
    }else if(key==='stars'){
      const won=opts.bag.size===coins.length
      html='<div class="rewards">'+coins.map((_,i)=>'<i class="'+(opts.bag.has(i)?'found':'')+'">'+icon('star')+'</i>').join('')+'</div>'
      html+=won?'<canvas id="card" width="1200" height="800"></canvas><a id="save" download="Dass-World.png">保存纪念明信片 '+icon('arrow')+'</a>':'<p>沿路寻找六颗星星。收集齐后，找个喜欢的角度，再打开这里就能保存一张小镇明信片。</p><button class="play" data-tab="map">在地图上找星星 '+icon('map')+'</button>'
      if(won)html+='<button class="flip-card" id="flip-card">翻看背面</button>'
      html='<button class="doorway" data-tab="races">参加驾驶挑战 '+icon('arrow')+'</button>'+html+opts.book.render(opts.paint())+opts.tour.journalHTML()
    }
    inside.innerHTML=html
    if(key==='place')mountExhibits(inside,PORTFOLIO.exhibits,+id)
    if(key==='projects')mountExhibits(inside,PORTFOLIO.exhibits)
    if($('query'))finder(current,find,safe)
    if(first)panel.showModal()
    opts.onView(key,id)
    if(key==='help'||key==='stars')opts.tour.bind(inside)
    if(key==='room'){
      stop=interior(opts.world.renderer,id,$('room-host'),k=>{
        if(k==='projects')return open(k)
        if(k==='race')return open('races')
        const warp={ramp:7,summit:6,movie:2}[k]
        if(warp!=null){close();opts.warp(warp);return}
        if(k==='turn2')return open('entry','p6',false,'p6-turn2')
        open('entry',k,false,k.startsWith('p')?k:undefined)
      },opts.tour.reduced,current.roomWalk??={})
    }
    reveal(previous,key,first)
    if(key==='proof'&&id!=null)judge(id==='no')
    if($('atlas'))drawMap($('atlas'),opts.getCar(),opts.bag,true)
    if($('quality'))$('quality').onclick=()=>{
      const low=opts.quality()
      $('quality').innerHTML=icon('screen')+'画质 · '+(low?'流畅':'精致')
      for(const b of inside.querySelectorAll('[data-pref=quality]'))b.setAttribute('aria-pressed',String(+b.dataset.value===(low?1:2)))
    }
    if($('card')){
      const card=$('card'),c=card.getContext('2d'),image=opts.snap()
      c.fillStyle='#fff6de';c.fillRect(0,0,1200,800)
      const w=image.width,h=image.height,r=Math.max(1140/w,648/h)
      c.drawImage(image,(w-1140/r)/2,(h-648/r)/2,1140/r,648/r,30,30,1140,648)
      c.fillStyle='#253853';c.font='bold 55px Grotesk';c.fillText('Dass World',37,754)
      c.font='bold 34px sans-serif';c.fillStyle='#ea832d';c.fillText('★  ★  ★  ★  ★  ★',871,750)
      const front=card.toDataURL(),pixels=c.getImageData(0,0,1200,800)
      $('save').href=front
      let back=false
      $('flip-card').onclick=()=>{
        back=!back
        if(back){
          c.fillStyle='#fff3d4';c.fillRect(0,0,1200,800)
          c.fillStyle='#224944';c.font='bold 52px Grotesk';c.fillText('DASS WORLD',72,118)
          c.fillStyle='#283e43';c.font='35px Microsoft YaHei, sans-serif'
          ;['谢谢你来我的山谷。','这里有一些我做出来的东西，','也有一些我还在琢磨的事。','下次来的时候，山那边也许又多了一栋房子。'].forEach((s,i)=>c.fillText(s,76,265+89*i))
          c.fillStyle='#ad4b25';c.font='bold 44px Grotesk';c.fillText('— Dass',894,687)
        }else c.putImageData(pixels,0,0)
        $('save').href=back?card.toDataURL():front;$('save').download=back?'Dass-World-note.png':'Dass-World.png'
        $('flip-card').textContent=back?'翻回正面':'翻看背面'
      }
    }
    if(key==='entry'){
      if(project)stop=mountReader(inside.querySelector('.dw-reader'),panel,opts.award)
      if(isNote(id))stop=mountNote(id,inside.querySelector('article'),panel,()=>opts.award('read'))
    }
    $('heading').tabIndex=-1
    const saved=inside.querySelectorAll('button,a')[current.focus]
    const focus=current.query?$('query'):!current.link||saved?.dataset.entry===current.link?saved:inside.querySelector('[data-entry="'+current.link+'"]')
    const activeTab=!first&&buttons.some(([name])=>name===previous)&&inside.querySelector('.tabs [aria-pressed="true"]')
    ;(focus||activeTab||$('heading')).focus({preventScroll:true})
    panel.scrollTop=scroll||0
    if(current.jump){jumpToDemo(panel,current.jump);current.jump=false}
  }
  function open(key,id,replace=false,jump=false){
    if(!panel.open){trigger=document.activeElement;trail=[];opts.onOpen()}
    else{
      const current=trail.at(-1)
      current.scroll=panel.scrollTop
      current.focus=[...inside.querySelectorAll('button,a')].indexOf(document.activeElement)
      current.link=document.activeElement?.dataset.entry
    }
    if(replace)trail.pop()
    trail.push({key,id,jump});render()
  }
  function close(){
    animation?.cancel()
    $('reader-fallback')?.remove()
    stop?.();stop=null;routes.show(null);panel.close();inside.replaceChildren()
    opts.onClose();trigger?.focus({preventScroll:true})
  }
  addEventListener('keydown',e=>{
    if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.code==='KeyK'){
      e.preventDefault()
      if(!$('query'))open('projects')
      $('panel').scrollTop=0;$('query').focus();$('query').select()
    }
  })
  $('close').onclick=close
  $('back').onclick=()=>{if(trail.length>1){trail.pop();render()}}
  panel.oncancel=e=>{e.preventDefault();close()}
  panel.onclick=e=>{
    if(e.target===panel){
      const r=panel.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
      return
    }
    const b=e.target.closest('button')
    if(!b)return
    const {entry,place,tab,warp,verdict,paint,park}=b.dataset
    if(b.dataset.room!==undefined)return open('room',+b.dataset.room)
    if(b.hasAttribute('data-camera')){close();opts.frame(true);return}
    if(b.hasAttribute('data-honk')){close();opts.honk();return}
    if(b.dataset.course){close();opts.race(b.dataset.course);return}
    if(b.hasAttribute('data-endrun')){opts.tour.stop();close();return}
    if(b.dataset.reset){opts.tour.reset(b.dataset.reset==='erase');return}
    if(verdict)return judge(verdict==='no')
    if(park!==undefined){close();opts.warp(8);return}
    if(paint!==undefined&&+paint<opts.book.paintCount()){
      opts.paint(+paint)
      inside.querySelectorAll('[data-paint]').forEach(el=>el.setAttribute('aria-pressed',el===b))
      return
    }
    if(entry){
      b.focus({preventScroll:true})
      open('entry',entry,false,b.dataset.jump)
    }
    if(place!==undefined)open('place',+place)
    if(tab)open(tab,undefined,buttons.some(([k])=>k===tab)&&buttons.some(([k])=>trail.at(-1).key===k))
    if(warp!==undefined){close();opts.warp(+warp)}
  }
  return {open,openRoute:routes.start}
}
