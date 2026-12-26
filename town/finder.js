import {$,icon} from './hud.js'

export const field=()=>`<div class="finder">${icon('search')}<input type="search" autocomplete="off" id="query" placeholder="搜作品、手记或地点" aria-label="搜索全部作品、手记和地点" role="combobox" aria-autocomplete="list" aria-controls="hits" aria-expanded="false"><kbd>Ctrl K</kbd></div><div id="results" hidden><div class="summary" role="status"></div><div role="listbox" id="hits" aria-label="搜索结果"></div></div>`

export function finder(current,find,safe){
  const input=$('query'),list=$('hits'),results=$('results')
  const hint=input.nextElementSibling
  if(/Mac|iPhone|iPad/.test(navigator.platform))hint.textContent='⌘ K'
  function select(index,reveal=false){
    const prev=list.children[current.active],next=list.children[index]
    if(prev)prev.setAttribute('aria-selected','false')
    if(!next){input.removeAttribute('aria-activedescendant');return}
    current.active=index
    next.setAttribute('aria-selected','true')
    input.setAttribute('aria-activedescendant',next.id)
    if(reveal)next.scrollIntoView({block:'nearest'})
  }
  function update(){
    current.query=input.value
    const searching=!!input.value.trim()
    results.hidden=!searching
    $('panel').classList.toggle('searching',searching)
    $('catalog').hidden=searching
    input.setAttribute('aria-expanded',String(searching))
    hint.hidden=searching
    const matches=find(input.value)
    results.firstChild.textContent=matches.length?'找到 '+matches.length+' 项  ·  ↑ ↓ 选择，回车打开':'没找到相关内容，试试「晶格」或「影院」'
    list.innerHTML=matches.map((v,i)=>`<button role="option" tabindex="-1" aria-selected="false" id="hit-${i}" data-${v.kind}="${v.id}" ${v.jump?'data-jump="'+v.jump+'"':''}><small>${v.group}</small><span>${safe(v.title)}<small>${safe(v.subtitle)}</small></span>${icon('arrow')}</button>`).join('')
    select(current.active||0)
  }
  input.value=current.query||''
  input.oninput=()=>{current.active=0;update();$('panel').scrollTop=0}
  input.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return
    const n=list.children.length
    if(e.key==='Escape'&&input.value){
      e.preventDefault();e.stopPropagation();input.value='';input.oninput()
    }else if(n&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
      e.preventDefault();select((current.active+(e.key==='ArrowUp'?-1:1)+n)%n,true)
    }else if(n&&e.key==='Enter'){
      e.preventDefault();list.children[current.active].click()
    }
  }
  list.onpointerover=e=>{
    const item=e.target.closest('button')
    if(item&&e.pointerType==='mouse')select(Number(item.id.slice(4)))
  }
  list.onclick=e=>{
    const item=e.target.closest('button')
    if(item)select(Number(item.id.slice(4)))
  }
  update()
}
