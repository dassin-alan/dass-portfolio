import {readBookmark,saveBookmark} from './travel.mjs'

export function noteTools(id){
  const {marked,progress,seen}=readBookmark(id)
  return '<div class="dw-reader-tools dw-notes"><button data-note-mark aria-pressed="'+marked+'">'+(marked?'已收藏':'收藏手记')+'</button>'+
    (progress>.025&&progress<.98?'<button data-note-resume>续读至 '+Math.round(progress*100)+'%</button>':'')+
    '<small data-note-state>'+(seen?'已读完':'')+'</small></div>'
}

export function mountNote(id,article,host,onFinish){
  const value=readBookmark(id),resume=article.querySelector('[data-note-resume]'),mark=article.querySelector('[data-note-mark]')
  const last=value.progress
  const persist=()=>{
    if(saveBookmark(id,value))mark.textContent=(value.marked?'已收藏':'收藏手记')+' · 仅本页'
  }
  const track=()=>{
    const max=host.scrollHeight-host.clientHeight
    if(max<=0||host.scrollTop<10)return
    value.progress=Math.min(1,host.scrollTop/max)
    persist()
  }
  let timer
  const delayed=()=>{clearTimeout(timer);timer=setTimeout(track,220)}
  if(resume)resume.onclick=()=>{host.scrollTop=Math.round(last*(host.scrollHeight-host.clientHeight))}
  mark.onclick=()=>{
    value.marked=!value.marked
    mark.textContent=value.marked?'已收藏':'收藏手记'
    mark.setAttribute('aria-pressed',String(value.marked))
    persist()
  }
  const observer=new IntersectionObserver(rows=>{
    if(!rows.some(r=>r.isIntersecting))return
    observer.disconnect()
    value.seen=true
    persist()
    article.querySelector('[data-note-state]').textContent='已读完'
    onFinish?.()
  },{root:host,threshold:.1})
  observer.observe(article.querySelector('[data-note-end]'))
  host.addEventListener('scroll',delayed)
  window.addEventListener('pagehide',track)
  return ()=>{
    clearTimeout(timer);track()
    observer.disconnect();host.removeEventListener('scroll',delayed)
    window.removeEventListener('pagehide',track)
  }
}
