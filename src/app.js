import {mountExhibits} from './exhibits.mjs'
import {mountNote,noteTools} from './note.mjs'
import {stamp} from './stamps.mjs'
import {readerHTML,mountReader} from './reader.mjs'
import {portfolio,projectRoutes,duration} from './folio.mjs'
import {catalog as makeIndex} from '../town/search.js'
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const {projects,notes,about,now}=library;
const {items,links}=portfolio(projects,notes)
const subjects=[...new Set(projects.map(p=>p.category))]
const find=makeIndex([],projects,notes,{})
const noteLabels=['材料研究','AI 评测','数学建模','影像创作','游戏开发'];
const noteOrder=[3,1,0,2,4];
const dates=['2026.12','2026.12','2026.11','2026.12','2026.10'];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const safeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(key,style,content)=>'<button type="button" class="'+style+'" data-key="'+key+'">'+content+'</button>';
const jump=icon('out');

function gallery(){
  $('#featured').innerHTML=projects.slice(0,3).map(p=>btn(p.id,'feature',
    '<div class="art"><canvas aria-hidden="true" data-art="'+p.id+'"></canvas></div>'+
    '<div class="byline">'+safeText(p.category)+' · '+duration(p)+'</div>'+
    '<h3>'+safeText(p.title)+jump+'</h3><p>'+safeText(p.headline)+'</p>')).join('')
  $$('canvas[data-art]').forEach(el=>drawCover(el,Number(el.dataset.art.slice(1))))
  $('.filter').innerHTML=['全部',...subjects].map((s,i)=>'<button data-filter="'+(i-1)+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('');
  $('.filter').onclick=e=>{
    const el=e.target.closest('[data-filter]');if(el)catalog(Number(el.dataset.filter));
  };
  $('#toggle-work').innerHTML='全部作品 · '+projects.length+icon('arrow')
  $('#toggle-work').onclick=()=>{
    const open=$('#more-work').hidden;
    $('#featured').hidden=open;$('#more-work').hidden=!open;
    $('#works-label').textContent=open?'全部作品':'精选作品';
    $('#toggle-work').setAttribute('aria-expanded',String(open));
    $('#toggle-work').innerHTML=open?'返回精选'+icon('prev'):'全部作品 · '+projects.length+icon('arrow');
    if(open)catalog(-1);
  };
  $('#journal').innerHTML=noteOrder.map(i=>btn('n'+i,'note-row','<span class="date">'+dates[i]+'</span><strong>'+safeText(notes[i].title)+'</strong><span class="subject">'+noteLabels[i]+'</span>'+jump)).join('');
  $('#bio-copy').innerHTML=about.map(x=>'<p>'+safeText(x)+'</p>').join('');
  $('#now').innerHTML='<h3><i></i>近况 <span>'+safeText(now[0])+'</span></h3><p>'+safeText(now[1])+'</p>'+btn('p6','text-link','看看我的评测工具'+icon('arrow'));
}
function catalog(group){
  $$('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.filter)===group)));
  $('#catalog').innerHTML=projects.filter(p=>group===-1||p.category===subjects[group]).map(p=>
    btn(p.id,'work-row',stamp(p.id)+'<strong>'+safeText(p.title)+'<small>'+safeText(p.headline)+'</small></strong><span>'+
      safeText(p.category)+' · '+duration(p)+'</span>'+jump)).join('')
}

// Render just the small, trusted Markdown subset used by the public drafts.
function block(source){
  const rich=s=>safeText(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  const lines=source.split('\n');
  if(source.startsWith('|')){
    const rows=lines.filter((_,i)=>i!==1).map((row,i)=>{
      const tag=i?'td':'th';
      return '<tr>'+row.split('|').slice(1,-1).map(v=>'<'+tag+'>'+rich(v.trim())+'</'+tag+'>').join('')+'</tr>';
    });
    return '<table><thead>'+rows[0]+'</thead><tbody>'+rows.slice(1).join('')+'</tbody></table>';
  }
  const list=/^\d+\. /.test(source)?'ol':source.startsWith('- ')?'ul':'';
  if(list)return '<'+list+'>'+lines.map(s=>'<li>'+rich(s.replace(/^(?:\d+\.|-) /,''))+'</li>').join('')+'</'+list+'>';
  return '<p>'+rich(source)+'</p>';
}
const viewer=$('#viewer'),search=$('#search');
let trail=[],fromSearch=false,origin=null,stopDemo=null;
const routes=projectRoutes(projects,(key,section)=>{openEntry(key,document.activeElement);if(section)viewer.querySelector('[data-dw-jump-sec="'+(section-1)+'"]')?.click()})
function readEntry({key,scroll,focus}){
  stopDemo?.();stopDemo=null
  const entry=items.get(key)
  const related=links(key)
  if(!related.length)related.push(['n'+noteOrder[(noteOrder.indexOf(Number(key.slice(1)))+1)%notes.length],'下一篇手记'])
  const below=related.map(([dest,label])=>btn(dest,'related','<span>'+label+'</span><strong>'+
    safeText(items.get(dest).title)+'</strong>'+icon('arrow'))).join('')
  const article=$('#article')
  viewer.toggleAttribute('data-reader',!!entry.slug)
  $('#reading-name').textContent=entry.slug?entry.title:'项目手记'
  article.innerHTML=(entry.slug?readerHTML(entry):
    '<h2 id="entry-title" tabindex="-1">'+safeText(entry.title)+'</h2><p class="meta">'+safeText(entry.meta)+'</p>'+noteTools(key)+entry.blocks.map(block).join('')+'<span data-note-end></span>')+below
  $('#back').hidden=trail.length===1&&!fromSearch
  if(!viewer.open)viewer.showModal()
  if(entry.slug)stopDemo=mountReader(article.querySelector('.dw-reader'),viewer,()=>{})
  else if(key.startsWith('n'))stopDemo=mountNote(key,article,viewer)
  const target=focus&&article.querySelector('[data-key="'+focus+'"]')
  ;(target||$('#entry-title')).focus({preventScroll:true})
  viewer.scrollTop=scroll
  routes.show(entry)
}
function openEntry(key,trigger){
  if(viewer.open){
    trail.at(-1).scroll=viewer.scrollTop
    trail.at(-1).focus=trigger?.dataset.key
  }else{
    fromSearch=search.open
    if(fromSearch)search.close()
    else origin=trigger
    trail=[]
  }
  trail.push({key,scroll:0})
  readEntry(trail.at(-1))
}
$('#back').onclick=()=>{
  if(trail.length>1){trail.pop();readEntry(trail.at(-1))}
  else if(fromSearch){viewer.close();openSearch(false)}
}
function closeDialog(dialog){
  dialog.close();
  if(origin?.isConnected)origin.focus({preventScroll:true});
}
viewer.addEventListener('close',()=>{if(!viewer.open){stopDemo?.();stopDemo=null;routes.show(null)}});
for(const d of [viewer,search]){
  d.querySelector('[data-close]').onclick=()=>closeDialog(d);
  d.addEventListener('cancel',e=>{e.preventDefault();closeDialog(d)});
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const b=d.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog(d);
  });
}
function findEntries(){
  const raw=$('#query').value.trim()
  const hits=raw?find(raw):[...projects.map(p=>p.id),...notes.map((_,i)=>'n'+i)].map(id=>({id}))
  $('#results').innerHTML=hits.length?hits.map(({id})=>
    btn(id,'list-row','<span>'+(id[0]==='n'?'手记':'作品')+'</span><strong>'+safeText(items.get(id).title)+'</strong>'+icon('arrow'))).join(''):'<p role="status">没有匹配的作品或手记，试试「材料」或「剪辑」。</p>'
  $('#results').scrollTop=0;
}
function sizeResults(){
  search.style.setProperty('--list-size',Math.max(105,Math.min(490,window.innerHeight*.82-110))+'px');
}
window.addEventListener('resize',sizeResults);
function openSearch(clear=true){
  sizeResults();
  if(viewer.open)return;
  closeMenu();
  if(clear){origin=$('#finder');$('#query').value=''}
  findEntries();search.showModal();$('#query').focus();
}
$('#finder').onclick=()=>openSearch();
$('#query').addEventListener('input',findEntries);
$('#query').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing)$('#results button')?.click();
  if(e.key==='ArrowDown'){e.preventDefault();$('#results button')?.focus()}
});
search.addEventListener('keydown',e=>{
  if(!e.target.matches('.list-row'))return;
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();
    (e.key==='ArrowUp'?e.target.previousElementSibling||$('#query'):e.target.nextElementSibling)?.focus();
  }
});
const menu=$('#menu'),nav=$('#nav');
function closeMenu(){
  nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
  menu.setAttribute('aria-label','展开导航');menu.querySelector('use').setAttribute('href','#bars');
}
menu.onclick=()=>{
  if(nav.classList.contains('open'))return closeMenu();
  nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','关闭导航');
  menu.querySelector('use').setAttribute('href','#cross');nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))closeMenu();
  const b=e.target.closest('[data-key]');if(b)openEntry(b.dataset.key,b);
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();if(!viewer.open&&!search.open)openSearch();
  }
  if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}
});
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
$('#theme').onclick=()=>{
  const dark=document.documentElement.dataset.theme!=='dark',name=dark?'切换到浅色模式':'切换到深色模式';
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme use').setAttribute('href',dark?'#sun':'#moon');
  $('#theme').setAttribute('aria-label',name);$('#theme').title=name;
  $('meta[name="theme-color"]').content=dark?'#0e1321':'#f9fafc';
  document.dispatchEvent(new Event('palette'));
};
function markLocation(){
  $('.mast').classList.toggle('scrolled',window.scrollY>42);
  const sections=$$('main>section');
  const active=sections.filter(s=>s.getBoundingClientRect().top<=100).at(-1)||sections[0];
  const atEnd=window.scrollY>0&&window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5;
  for(const a of $$('#nav a')){
    if(a.hash==='#'+(atEnd?'about':active.id))a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',markLocation,{passive:true});
landscape();
gallery();
markLocation();

routes.start()
mountExhibits(document.getElementById('exhibits'),library.exhibits)
