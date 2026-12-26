import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'
import {readFileSync} from 'node:fs'
import {loadLibrary} from '../../content.mjs'
const read=name=>readFileSync(new URL('../../site/'+name+'.html',import.meta.url),'utf8')
const world=read('world')
test('both deliverables contain no remote script, stylesheet or image dependencies',()=>{
  for(const page of [world,read('index')]){
    assert.doesNotMatch(page,/<(?:script|link|img)[^>]+(?:src|href)=["'](?:https?:)?\/\//i)
    assert.doesNotMatch(page,/url\(\s*["']?https?:/i)
  }
  assert.ok(!world.includes('dataset.outcome'))
})
const program=new Script(world.split('<script>')[1].split('</script>')[0],{filename:'world.html'})
const {projects}=JSON.parse(loadLibrary())
for(const p of projects)test('no WebGL and retry preserve '+p.slug+' and section',()=>{
  const elements={retry:{},fail:{hidden:true},'flat-fallback':{},valley:{
    style:{},addEventListener(){},removeEventListener(){},setAttribute(){},getContext(){return null}
  }}
  const doc={getElementById:k=>elements[k]}
  const hash='#'+p.slug+'/2',href='file:///preview/world.html?trial'+hash
  let next,errors=[]
  program.runInNewContext({document:doc,location:{hash,href,search:'?trial',assign(v){next=v}},URL,URLSearchParams,
    console:{log(){},warn(){},error(e){errors.push(String(e))}}})
  assert.ok(errors.some(s=>/WebGL/i.test(s)),errors.join(','))
  assert.equal(elements.fail.hidden,false)
  assert.equal(elements['flat-fallback'].href,'index.html'+hash)
  elements.retry.onclick()
  assert.equal(next.hash,hash)
  assert.equal(next.searchParams.get('lite'),'1')
})
