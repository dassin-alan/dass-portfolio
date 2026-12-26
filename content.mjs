// The only public inputs. Both offline builds independently validate the same data.
import { readFileSync } from 'node:fs'
export const read = path => readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r\n/g,'\n').trim()
function sections(md) {
  return md.split(/^## /m).slice(1).map(section => {
    const [head, meta, ...content] = section.trim().split(/\n\n+/);
    return {title:head.replace(/^\d+　/,''),meta:meta.replaceAll('*',''),blocks:content.filter(s=>!s.startsWith('!['))};
  });
}

export function validate(projects,notes) {
  const ids=new Set(['p0','p1','p6','p7','p5','p4','p3'])
  const slugs=new Set(),linked=new Set()
  if(projects.length!==ids.size || notes.length!==5)throw Error('Unexpected portfolio size')
  for(const p of projects){
    if(!ids.delete(p.id)||!/^[a-z][a-z0-9-]+$/.test(p.slug)||slugs.has(p.slug))throw Error('Unknown or duplicate project '+p.id)
    slugs.add(p.slug)
    if(!p.title||!p.meta||!p.deck||!p.headline||!p.category||p.blocks.filter(s=>s.startsWith('## ')).length<4||
      p.blocks.filter(s=>!s.startsWith('## ')).join('').replace(/[\s>]/g,'').length<900)throw Error('Incomplete project '+p.id)
    if(p.note && (!/^n[0-4]$/.test(p.note)||linked.has(p.note)))throw Error('Invalid note '+p.note)
    if(p.note)linked.add(p.note)
  }
  if(linked.size!==4)throw Error('Missing related notes')
}
export function loadLibrary(){
  const projects=JSON.parse(read('src/projects.json'))
  const notes=sections(read('content/garden.md'))
  validate(projects,notes)
  const profile=read('content/about.md')
  const about=profile.split('## 关于我\n')[1].split('\n## ')[0].trim().split('\n\n')
  const now=profile.split('## 近况 · ')[1].split('\n\n').slice(0,2)
  const data=JSON.stringify({projects,notes,about,now})
  if(/file:|obsidian:|[A-Z]:[\\/]|工作日记[\\/]|^---|https?:|仅本地|OneDrive/i.test(data))throw Error('Check public inputs')
  return data.replace(/</g,'\\u003c')
}
