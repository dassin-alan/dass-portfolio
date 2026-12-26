import {test} from 'node:test'
import assert from 'node:assert/strict'
import projects from '../../src/projects.json' with {type:'json'}
import {projectAtlas,atlasLength} from '../../src/atlas.mjs'
import {duration,portfolio,readRoute} from '../../src/folio.mjs'
import {readerHTML,mountReader} from '../../src/reader.mjs'

const {links}=portfolio(projects,[])
for (const [i,p] of projects.entries()) test(p.slug+' has a complete, navigable project diagram and timeline',()=>{
  const a=projectAtlas(p.id)
  const html=readerHTML(p)
  const chapters=p.blocks.filter(s=>s.startsWith('## '))
  for (const text of [a.work,a.scope,a.title,a.issue,a.fix,...a.flow.flat(2)]) {
    assert.ok(text && html.includes(text),text)
  }
  assert.match(html,/架构示意图/)
  assert.ok(a.flow.length>=3 && a.flow.some(row=>row.length===2))
  assert.equal(html.match(/class="dw-wires"/g)?.length,a.flow.length-1)
  assert.ok(a.phases.length>=3)
  for (const [chapter,label,description] of a.phases) {
    assert.equal(readRoute(projects,'#'+p.slug+'/'+chapter).section,chapter)
    assert.ok(html.includes('data-dw-atlas-jump="dw-sec-'+(chapter-1)+'"'))
    assert.ok(html.includes(label) && html.includes(description))
  }
  for (const [,id] of html.matchAll(/data-dw-atlas-jump="([^"]+)"/g)) {
    assert.equal(html.split('id="'+id+'"').length,2,'unique destination '+id)
  }
  assert.equal(html.match(/data-dw-jump-sec=/g)?.length,chapters.length)
  assert.equal(html.match(/class="dw-sec-head"/g)?.length,chapters.length)
  assert.ok(html.includes('data-demo="'+p.id+'"') && html.includes('data-bookmark') && html.includes('data-resume'))
  assert.doesNotMatch(html,/<iframe|<script|href="https?:|<form/i)
  assert.equal(duration(p),Math.ceil((p.blocks.join('').length+atlasLength(p.id))/410)+' 分钟')
  const dest=links(p.id)
  assert.ok(projects.some(other=>other.id===a.related))
  assert.ok(dest.some(([id,label])=>id===a.related && label.includes(a.topic)))
  assert.deepEqual(dest.at(-1),[projects[(i+1)%projects.length].id,'下一篇作品'])
  if(p.note)assert.equal(dest[0][0],p.note)
  assert.equal(new Set([p.id,...dest.map(([id])=>id)]).size,dest.length+1)
})

test('unknown projects and reordered catalogues do not gain spurious or duplicate links',()=>{
  assert.equal(projectAtlas('constructor'),null)
  assert.equal(atlasLength('unknown'),0)
  const {links}=portfolio(projects.toReversed(),[])
  for (const p of projects) {
    const ids=links(p.id).map(([id])=>id)
    assert.equal(new Set(ids).size,ids.length)
  }
})

test('reader jumps account for sticky header, move focus and release listeners on teardown',t=>{
  // Simulated DOM. No browser globals, storage, rendering or project services.
  const element=(top=0,dataset={})=>Object.assign(new EventTarget(),{
    dataset,style:{},setAttribute(){},removeAttribute(){},append(){},
    getBoundingClientRect:()=>({top,height:48}),
    focus(options){this.focused=options}
  })
  globalThis.window=new EventTarget()
  globalThis.document={createElement:()=>element()}
  globalThis.matchMedia=()=>({matches:true})
  t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.matchMedia})
  const root=element(0,{dwId:'p0',slug:'matpilot'})
  const dialog=element(12)
  const nodes={
    '.dw-try':element(), '[data-bookmark]':element(), '[data-resume]':element(),
    '#dw-sec-0':element(240), '#dw-architecture':element(540), '#dw-phases':element(1300)
  }
  const toc=element(0,{dwJumpSec:'0'})
  const jumps=['dw-architecture','dw-phases','dw-sec-0'].map(dwAtlasJump=>element(0,{dwAtlasJump}))
  root.querySelector=key=>nodes[key]||null
  root.querySelectorAll=key=>({
    '[data-dw-jump-sec]':[toc],'.dw-sec-head':[nodes['#dw-sec-0']],'[data-dw-atlas-jump]':jumps
  })[key]||[]
  dialog.querySelector=key=>key.includes('.viewer-bar')?element():null
  dialog.scrollTo=options=>{dialog.last=options}
  const cleanup=mountReader(root,dialog)
  for (const [button,top] of [[toc,240],[jumps[0],540],[jumps[1],1300],[jumps[2],240]]) {
    const target=nodes['#'+(button.dataset.dwAtlasJump||'dw-sec-0')]
    target.focused=null
    button.dispatchEvent(new Event('click'))
    assert.deepEqual(dialog.last,{top:top-12-48-16,behavior:'auto'})
    assert.deepEqual(target.focused,{preventScroll:true})
  }
  cleanup()
  dialog.last=null
  jumps[0].dispatchEvent(new Event('click'))
  assert.equal(dialog.last,null)
})
