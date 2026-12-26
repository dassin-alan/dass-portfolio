// Index only the public portfolio embedded by build.mjs.
const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·._-]/g,'')
export function catalog(places,projects,notes,extra,actions={}){
  const synonyms={p0:'双层晶格 转动晶格 材料研究所',p6:'模拟评测 AI 实验室 答题',p1:'山谷影院 电影 缆车 时间码 试剪',p3:'像素游戏厅 听歌 Android 播放器',p4:'实验室 排班',p5:'光谱 数学建模 时延',p7:'多智能体 工作流',bio:'个人介绍 自我介绍',now:'近况'}
  const items=[]
  function add(group,kind,id,e){
    const action=actions[id]||''
    items.push({group,kind,id,title:e.title,subtitle:action||e.meta||'参观建筑',heading:fold(e.title),action:fold(action),
      copy:fold([e.title,e.meta,e.headline,e.deck,e.category,e.slug,group,action,synonyms[id],...(e.blocks||[])].join(' '))})
  }
  places.forEach((p,i)=>add('地点','place',i,p))
  projects.forEach(e=>add('作品','entry',e.id,e))
  notes.forEach((e,i)=>add('手记','entry','n'+i,e))
  for(const [k,e] of Object.entries(extra))add('关于','entry',k,e)
  return query=>{
    const terms=query.trim().split(/\s+/u).map(fold).filter(Boolean)
    if(!terms.length)return []
    const rank=e=>terms.reduce((n,t)=>n+(e.heading===t?6:e.heading.startsWith(t)?3:e.heading.includes(t)?2:e.action.includes(t)?1:0),0)
    const target = {p0:[/晶格|筛选/,'p0'],p1:[/剪法|缆车/,'p1'],p6:[/改口|第二轮/,'p6-turn2'],p3:[/歌词/,'p3']}
    return items.filter(e=>terms.every(t=>e.copy.includes(t))).sort((a,b)=>rank(b)-rank(a)).map(e=>{
      const jump=target[e.id]
      return jump&&jump[0].test(query)?{...e,jump:jump[1]}:e
    })
  }
}
