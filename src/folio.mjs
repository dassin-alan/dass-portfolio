import {projectAtlas,atlasLength} from './atlas.mjs'

// Both shells reference published projects by ID, never by array position.
export function portfolio(projects,notes){
  const items=new Map(notes.map((note,i)=>['n'+i,note]))
  const related=new Map()
  for(const p of projects){
    items.set(p.id,p)
    if(p.note)related.set(p.note,p.id)
    related.set(p.id,p.note)
  }
  function links(key){
    const next=projects[(projects.findIndex(p=>p.id===key)+1)%projects.length]
    const list=[]
    if(related.get(key))list.push([related.get(key),key.startsWith('n')?'相关作品':'延伸手记'])
    if(key.startsWith('p')){
      const atlas=projectAtlas(key)
      if(atlas && items.has(atlas.related) && atlas.related!==next.id){
        list.push([atlas.related,'关联作品 · '+atlas.topic])
      }
      list.push([next.id,'下一篇作品'])
    }
    return list
  }
  return {items,links}
}

export const duration=p=>Math.max(1,Math.ceil((p.blocks.join('').length+atlasLength(p.id))/410))+' 分钟'

// Keep the readable URL on the current project. Closing the reader returns to
// the previous section (or the low-detail mode), including on file:// URLs.
export function readRoute(projects,hash){
  const [slug,part]=hash.slice(1).split('/')
  const project=projects.find(p=>p.slug===slug)
  const count=project?.blocks.filter(s=>s.startsWith('## ')).length||0
  return {project,section:/^[1-9]\d?$/.test(part)&&+part<=count?+part:0}
}
export function projectRoutes(projects,open){
  const current=()=>readRoute(projects,location.hash).project
  let base=current()?'':location.hash
  function sync(){
    const project=current()
    if(project)open(project.id,readRoute(projects,location.hash).section)
    else base=location.hash
  }
  addEventListener('hashchange',sync)
  return {
    start:sync,
    show(project){
      const next=project?.slug?(current()===project?location.hash:'#'+project.slug):base
      if(location.hash!==next)history.replaceState(history.state,'',location.href.split('#')[0]+next)
    }
  }
}
export function jumpToDemo(dialog,target){
  const demo=target?[...dialog.querySelectorAll('[data-demo],[data-demo-extra]')].find(el=>(el.dataset.demo||el.dataset.demoExtra)===target):dialog.querySelector('[data-demo]')
  if(!demo)return
  demo.tabIndex=-1
  demo.focus({preventScroll:true})
  const top=dialog.querySelector(':scope > header,:scope > .viewer-bar').offsetHeight
  dialog.scrollTop+=demo.getBoundingClientRect().top-dialog.getBoundingClientRect().top-top-14
}
