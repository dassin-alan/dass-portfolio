import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validate,loadLibrary} from '../../content.mjs'
import {portfolio} from '../../src/folio.mjs'
import {readerHTML} from '../../src/reader.mjs'
import {catalog} from '../search.js'
import {places} from '../places.js'

const flat=readFileSync(new URL('../../site/index.html',import.meta.url),'utf8')
const world=readFileSync(new URL('../../site/world.html',import.meta.url),'utf8')
const {projects,notes}=JSON.parse(loadLibrary())
const {links,items}=portfolio(projects,notes)
const find=catalog(places,projects,notes,{})

test('same public manuscripts in both builds and no retired projects',()=>{
  const embedded=JSON.parse(/const library=(\{.*?\});\r?\n/.exec(flat)[1])
  assert.deepEqual(embedded,JSON.parse(loadLibrary()))
  assert.equal(projects.length,7)
  assert.equal(notes.length,5)
  assert.deepEqual(projects.map(e=>e.id),['p0','p1','p6','p7','p5','p4','p3'])
  for(const page of [flat,world]){
    const plain=page
    for(const p of projects)for(const text of [p.title,p.headline,...p.blocks])assert.ok(plain.includes(text),p.slug+' is missing text')
    for(const old of ['噜噜和小恐龙','等一勺热汁','流场里的粒子','把一颗球拆成点','会回弹的网格']){
      assert.equal(plain.includes(old),false,old)
      assert.deepEqual(find(old),[])
    }
    assert.doesNotMatch(page,/<script[^>]*\bsrc=|<link[^>]*href="https?:|<iframe/i)
  }
})
test('complete chapters, identity and note integrity independent of order',()=>{
  assert.doesNotThrow(()=>validate(projects.slice().reverse(),notes))
  assert.throws(()=>validate(projects.slice(1),notes),/size/)
  for(const patch of [{id:'p1'},{slug:'aimanga'},{blocks:['short']},{note:'n8'}]){
    assert.throws(()=>validate([{...projects[0],...patch},...projects.slice(1)],notes))
  }
  for(const [i,p] of projects.entries()){
    assert.equal(places.filter(x=>x.items.includes(p.id)).length,1)
    const next=links(p.id).at(-1)[0]
    assert.equal(next,projects[(i+1)%7].id)
    if(p.note)assert.equal(links(p.note)[0][0],p.id)
    assert.ok(p.blocks.filter(s=>s.startsWith('## ')).length>=4)
    assert.ok(p.blocks.filter(s=>!s.startsWith('## ')).join('').replace(/[\s>]/g,'').length>=900)
  }
  for(const place of places)for(const id of place.items)assert.ok(items.has(id)||['bio','now'].includes(id),id)
  assert.equal(places.length,6)
  assert.deepEqual(places[4].items.toSorted(),['n0','n1','n2','n3','n4'])
})
test('every article embeds its own local controls, chapter navigation and safe text',()=>{
  for(const p of projects){
    const html=readerHTML(p)
    assert.ok(html.includes('data-demo="'+p.id+'"'),p.slug)
    assert.ok(html.includes('id="entry-title"'))
    assert.ok(html.includes(p.headline))
    assert.ok(html.includes(p.deck))
    assert.match(html,/<button\b/)
    assert.doesNotMatch(html,/<iframe|<script|href="https?:|<form/i)
    const unsafe=readerHTML({...p,blocks:p.blocks.concat('<iframe src="example"></iframe>')})
    assert.ok(unsafe.includes('&lt;iframe'))
  }
})
test('queries reach the correct projects by alias, topic and body and retain note hits',()=>{
  for(const [phrase,id] of [['带隙 结构',0],['剪辑 石阶',1],['AgentBench Studio',6],['Personal Bench',6],
    ['歌词 0.2',3],['操作员 维护',4],['无法识别 窗口',5],['模板 交接',7]]){
    assert.equal(find(phrase).find(hit=>hit.group==='作品')?.id,'p'+id,phrase)
  }
  for(const [i,n] of notes.entries())assert.ok(find(n.title).some(hit=>hit.id==='n'+i))
})
