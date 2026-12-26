import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../search.js'
import {places} from '../places.js'

const project={id:'p0',title:'2D-MatPilot',meta:'科研工具',blocks:['双层材料筛选']}
const article={title:'一次研究记录',meta:'材料手记',blocks:['模拟旋转晶格']}
const about={title:'关于我',meta:'Dass',blocks:['最近的工作']}
const find=catalog(places,[project],[article],{bio:about},{p0:'旋转晶格'})

test('queries handle mixed case, full-width input, separators and multiple terms',()=>{
  assert.equal(find(' ２ｄ MAT_PILOT  科研 ')[0].id,'p0')
  assert.deepEqual(find('  '),[])
  assert.deepEqual(find('材料 不在文中的词'),[])
})
test('action matches precede body-only matches',()=>{
  assert.deepEqual(find('晶格').map(r=>r.id),['p0','n0'])
  assert.equal(find('手记 晶格')[0].id,'n0')
  assert.equal(find('双层')[0].id,'p0')
})
test('all destinations and profile are searchable without mixing numeric ids',()=>{
  places.forEach((p,i)=>{
    const first=find(p.title)[0]
    assert.equal(first.kind,'place')
    assert.equal(first.id,i)
  })
  assert.equal(find('个人介绍')[0].id,'bio')
})
