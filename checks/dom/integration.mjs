// Node simulation. Use the generated offline scripts. Stub the GPU, layout, timers and OS.
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {JSDOM, VirtualConsole} = createRequire(new URL('../../town/package.json',import.meta.url))('jsdom')
import {strict as assert} from 'node:assert'
import {loadLibrary} from '../../content.mjs'
const {projects}=JSON.parse(loadLibrary())
const inert=()=>{},grad=()=>({addColorStop:inert})
const stored=new Map()
function boot(name,hash='',mode='persistent'){
  const html=readFileSync(new URL('../../'+name,import.meta.url),'utf8')
  const errors=[],frames=new Map()
  let time=0,id=0
  const vc=new VirtualConsole()
  vc.on('jsdomError',e=>errors.push(e.detail||e));vc.on('error',e=>errors.push(e))
  const {window:w}=new JSDOM(html.replace(/<style>[\s\S]*?<\/style>/,'<style></style>'),{
    url:'https://simulation.invalid/'+name+hash,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc})
  const d=w.document,q=s=>d.querySelector(s)
  const store={getItem:k=>stored.get(k)??null,setItem(k,v){if(mode==='full')throw Error('quota');stored.set(k,v)},removeItem:k=>stored.delete(k)}
  Object.defineProperty(w,'localStorage',{get(){if(mode==='blocked')throw Error('denied');return store}})
  w.ResizeObserver=w.IntersectionObserver=class{observe(){}disconnect(){}}
  w.matchMedia=()=>({matches:false,addEventListener:inert,removeEventListener:inert})
  w.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
  w.cancelAnimationFrame=n=>frames.delete(n)
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))}
  w.HTMLElement.prototype.setPointerCapture=inert
  w.HTMLElement.prototype.scrollIntoView=inert
  w.HTMLElement.prototype.scrollTo=function({top}){this.scrollTop=top}
  w.HTMLElement.prototype.getBoundingClientRect=function(){
    const x=parseFloat(this.style.left)||0,y=parseFloat(this.style.top)||0
    return {left:x,top:y,x,y,width:126,height:126,right:x+126,bottom:y+126}}
  for(const [key,v] of Object.entries({clientWidth:1366,clientHeight:820,scrollHeight:5100,offsetHeight:56,offsetWidth:210}))
    Object.defineProperty(w.HTMLElement.prototype,key,{get:()=>name.includes('index.html')&&key==='clientWidth'?320:v})
  w.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,AA=='
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({canvas:this,createRadialGradient:grad,createLinearGradient:grad,measureText:()=>({width:32}),
    createImageData:(a,b)=>({data:new Uint8ClampedArray(4*a*b)}),getImageData:(x,y,a,b)=>({data:new Uint8ClampedArray(4*a*b)})},{get:(o,k)=>o[k]||inert})}
  w.GpuStub=class {
    constructor({canvas}){this.domElement=canvas;this.capabilities={maxSamples:4};this.shadowMap={}}
    render(scene,cam){if(cam.isPerspectiveCamera)w.camera=cam}
    setPixelRatio(){}setSize(width,height){Object.assign(this.domElement,{width,height})}
    setRenderTarget(){}dispose(){}forceContextLoss(){}
  }
  const check=()=>{if(errors.length)throw errors[0];if(q('#fail'))assert.ok(q('#fail').hidden,'visible failure pane')}
  for(const script of d.scripts){
    if(script.type==='application/json')continue
    const source=script.textContent.replace(/new [\w$]+\.WebGLRenderer\(/,'new window.GpuStub(')
    w.eval(source)
  }
  function advance(n=1,ms=40){
    for(let j=0;j<n;j++){
      time+=ms
      const fns=Array.from(frames.values())
      frames.clear();fns.forEach(fn=>fn(time));check()
    }
  }
  advance(2)
  function hit(s){
    const b=q(s)
    assert.ok(b&&!b.hidden&&!b.disabled,'button '+s)
    b.click();check()
  }
  return {w,d,q,advance,hit,check,close:()=>w.close()}
}
{
  const {q,hit,advance,close,w}=boot('town/checks/lab.html')
  hit('#ignition');advance(160)
  assert.ok(q('#feedback.right')&&q('#panel').open)
  assert.equal(q('#total').textContent,'1')
  hit('#lab-next');advance();hit('.room-shelf [data-spot=p0]')
  assert.equal(w.document.activeElement.dataset.demo,'p0')
  hit('[data-bookmark]')
  q('#panel').scrollTop=1530;q('#panel').dispatchEvent(new w.Event('scroll'))
  hit('#back');assert.equal(q('#panel').dataset.view,'room')
  hit('#close');advance()
  hit('#challenge');assert.equal(q('#panel').dataset.view,'room');hit('#close')
  hit('#help');hit('[data-pref=period][data-value="2"]');hit('[data-pref=weather][data-value="2"]')
  hit('[data-flag=floating]');hit('#close');advance();close()
  console.log('PASS simulated bridge -> star -> correct bay -> room -> MatPilot -> back to valley')
}
{
  const {q,hit,advance,close,w}=boot('site/world.html')
  assert.ok(q('#ignition').textContent.includes('继续旅行'))
  assert.equal(q('#total').textContent,'1')
  hit('#ignition');advance(30)
  hit('#help')
  for(const key of ['period','weather'])assert.equal(q('[data-pref='+key+'][aria-pressed=true]').dataset.value,'2')
  assert.ok(q('[data-flag=floating]').checked)
  hit('#close');hit('#browse');hit('.row[data-entry=p0]')
  assert.ok(!q('[data-resume]').hidden);hit('[data-resume]');assert.equal(q('#panel').scrollTop,1530)
  hit('#close')
  console.log('PASS persisted input preferences, stars, bookmarks, weather, reading position after synthetic reload')
  const c=q('#valley')
  const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,pointerType:'touch'})
  c.onpointerdown(point(1,150,620))
  assert.equal(q('#steering').style.left,'87px')
  c.onpointermove(point(1,150,520));advance(9)
  assert.ok(+q('#velocity').textContent>0)
  c.onpointercancel(point(1,150,520));assert.equal(q('#steering').style.left,'')
  assert.equal(q('#steering div').style.transform,'none')
  advance(60);hit('#help');hit('[data-camera]');advance(22)
  const distance=w.camera.position.z
  c.onpointerdown(point(6,144,667))
  assert.equal(q('#steering').style.left,'')
  c.onpointerup(point(6,144,667));c.onclick(point(6,144,667))
  assert.ok(w.document.body.classList.contains('clear-photo'))
  c.onpointerdown(point(7,144,667));c.onpointerup(point(7,144,667));c.onclick(point(7,144,667))
  assert.ok(!w.document.body.classList.contains('clear-photo'))
  c.onpointerdown(point(2,441,220));c.onpointerdown(point(3,625,220))
  c.onpointermove(point(3,850,220));c.onpointerup(point(3,850,220));c.onpointerup(point(2,441,220))
  advance(5);assert.ok(w.camera.position.z<distance-2)
  hit('#unframe')
  console.log('PASS synthetic touch pointers, floating joystick, cancellation, pinch camera displacement and photo exit')
  const keys=['bio now projects','p0 p5 p4','p1 n3 movie','turn2 p6 p7','n0 n1 n2 n3 n4 summit','p3 race ramp']
  let total=0
  for(const [i,list] of keys.entries()){
    hit('#radar');hit('.index [data-place="'+i+'"]');hit('[data-room]');advance()
    for(const k of list.split(' ')){
      hit('.room-shelf [data-spot='+k+']');total++
      if(['ramp','movie','summit'].includes(k)){assert.ok(!q('#panel').open);advance(4);continue}
      if(k==='projects')assert.ok(q('#catalog'))
      else if(k==='race')assert.equal(w.document.querySelectorAll('[data-course]').length,3)
      else if(k==='turn2')assert.equal(w.document.activeElement.dataset.demoExtra,'p6-turn2')
      else if(k.startsWith('p'))assert.equal(w.document.activeElement.dataset.demo,k)
      else assert.ok(q('article'))
      hit('#back');advance()
    }
    if(q('#panel').open)hit('#close')
  }
  hit('#browse');hit('[data-entry=bio]');hit('[data-entry=now]')
  assert.equal(q('[data-note-mark]'),null);hit('#close')
  console.log('PASS current activity is not a reading note')
  assert.equal(total,21)
  console.log('PASS all 21 interior destinations in generated code')
  hit('#browse');hit('.dw-item[data-entry=p1]')
  hit('[data-demo=p1] [data-dw-review]');advance(340,20)
  assert.equal(+q('[data-dw-time]').value,6)
  assert.ok(!q('#stamp'));hit('[data-dw-ver=b]');assert.ok(!q('#stamp'));hit('[data-dw-review]');advance(340,20)
  assert.ok(q('#stamp').textContent.includes('再看一遍'))
  hit('#close');hit('#collected')
  const data=JSON.parse(decodeURIComponent(q('#export-trip').href.split(',')[1]))
  assert.ok(data.books[0].marked&&data.awards.includes('film')&&data.awards.includes('check'))
  console.log('PASS only A does not award film, finishing B does, export contains stamps and books')
  close()
}
for(const mode of ['blocked','full']){
  const {q,hit,advance,close,w}=boot('site/world.html','#matpilot/3',mode)
  assert.equal(w.document.activeElement.id,'dw-sec-2')
  const c=q('#valley');c.dispatchEvent(new w.Event('webglcontextlost',{cancelable:true}))
  assert.ok(q('#reader-fallback').href.endsWith('index.html#matpilot/3'))
  c.dispatchEvent(new w.Event('webglcontextrestored'));advance()
  assert.ok(q('#panel').open&&!q('#reader-fallback'))
  hit('#close');hit('#ignition');hit('#collected')
  assert.ok(q('#inside').textContent.includes('仅保留本次进度'))
  assert.ok(decodeURIComponent(q('#export-trip').href).includes('start'))
  if(mode==='full'){
    const record=JSON.parse(decodeURIComponent(q('#export-trip').href.split(',')[1]))
    assert.equal(record.books[0].marked,true)
    assert.ok(record.books[0].progress>.2)
  }
  hit('[data-tab=restart]');hit('[data-reset=restart]');advance(5)
  assert.equal(q('#total').textContent,'0')
  assert.equal(q('#location').textContent,'山谷入口')
  hit('#collected')
  const restarted=JSON.parse(decodeURIComponent(q('#export-trip').href.split(',')[1]))
  assert.deepEqual(restarted.awards,['start'])
  close();console.log('PASS '+mode+' storage, chapter-aware recovery and in-memory progress')
}
for(const p of projects){
  const {q,w,close}=boot('site/index.html','#'+p.slug+'/2')
  assert.equal(q('dialog[open] .dw-reader').dataset.dwId,p.id)
  assert.equal(w.document.activeElement.id,'dw-sec-1');close();console.log('PASS section link',p.slug)
}
console.log('PASS all seven flat section links')

// End-to-end storage cases on the generated pages. No browser profile is used.
const exportedTrip=tab=>JSON.parse(decodeURIComponent(tab.q('#export-trip').href.split(',')[1]))
{
  stored.clear()
  const newer=boot('site/world.html')
  newer.hit('#ignition');newer.advance()
  const stale=boot('site/world.html')
  stale.hit('#ignition');stale.advance()
  newer.hit('#help')
  newer.hit('[data-pref=period][data-value="3"]')
  newer.hit('[data-flag=floating]')
  newer.hit('#close')
  newer.hit('#browse');newer.hit('.dw-item[data-entry=p0]');newer.hit('[data-bookmark]');newer.hit('#close')
  newer.hit('#collected')
  const saved=new Map(stored)
  const latest=exportedTrip(newer)
  assert.equal(latest.period,3);assert.equal(latest.floating,true);assert.ok(latest.books[0].marked)
  newer.close()
  stale.hit('#collected')
  assert.match(stale.q('#inside').textContent,/另一页已更新存档/)
  assert.deepEqual(stored,saved)
  const prior=exportedTrip(stale)
  assert.equal(prior.period,1);assert.equal(prior.floating,false);assert.equal(prior.books[0].marked,false)
  stale.hit('[data-tab=erase]');stale.hit('[data-reset=erase]');stale.advance(2)
  assert.deepEqual(stored,saved)
  stale.close()
  const reopened=boot('site/world.html')
  reopened.hit('#ignition');reopened.advance();reopened.hit('#collected')
  assert.deepEqual(exportedTrip(reopened),latest)
  reopened.close()
  console.log('PASS two generated towns, independent export, stale save and stale erase, re-open latest')
}
{
  const tab=boot('site/world.html','','blocked')
  tab.hit('#ignition');tab.advance();tab.hit('#collected')
  const upload=(text,size=text.length)=>tab.q('#import-trip').onchange({
    target:{files:[{size,text:async()=>text}]}
  })
  const base=exportedTrip(tab)
  let asked=0
  tab.w.confirm=()=>{asked++;return true}
  await upload('{}',32769)
  assert.equal(asked,0)
  assert.match(tab.q('#trip-info').textContent,/无法读取/)
  for(const invalid of ['{', '{"version":2,"stars":[],"awards":[]}']){
    await upload(invalid)
    assert.match(tab.q('#trip-info').textContent,/无法读取/)
    assert.ok(tab.q('#panel').open)
  }
  const portable=JSON.stringify({...base,stars:[2,2,5,12],weather:2,period:0,quality:'low',
    awards:['start','check','forged'],paint:1,visits:[3,4],
    books:[{marked:true,progress:.4}],notes:[{seen:true,marked:true,progress:1}]})
  tab.w.confirm=()=>false
  await upload(portable);tab.hit('#close');tab.hit('#collected')
  assert.deepEqual(exportedTrip(tab),base)
  tab.w.confirm=()=>true
  await upload(portable);tab.advance()
  assert.ok(!tab.q('#panel').open)
  assert.equal(tab.q('#total').textContent,'2')
  tab.hit('#collected')
  const updated=exportedTrip(tab)
  assert.deepEqual(updated.stars,[2,5]);assert.deepEqual(updated.awards,['start','check'])
  assert.equal(updated.paint,1);assert.equal(updated.period,0);assert.equal(updated.quality,'low')
  assert.equal(updated.weather,2);assert.equal(updated.books[0].progress,.4)
  assert.equal(updated.notes[0].seen,true);assert.equal(updated.notes[0].marked,true)
  tab.close()
  console.log('PASS simulated imports reject oversize, malformed, incompatible and cancelled input, then restore a valid trip without storage')
}
