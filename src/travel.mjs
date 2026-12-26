const key='dass.world.trip.v1'
const ids=['p0','p1','p3','p4','p5','p6','p7']
const noteIds=['n0','n1','n2','n3','n4']
const keys=[key,...[...ids,...noteIds].map(id=>key+'.'+id)]
const memory=new Map()
let storage=memory
try{
  if(typeof window!=='undefined'&&!new URLSearchParams(location.search).has('trial')){
    // Keep a fallback snapshot of just this site's entries. A browser can allow
    // reads but reject the first write (private mode, quota, disk full).
    const local=window.localStorage
    for(const k of keys)memory.set(k,local.getItem(k))
    storage=local
  }
}catch{}
export const persistent=()=>storage!==memory
// Each document owns a snapshot. Never silently replace a newer trip in
// another tab or revive a trip cleared since this one was opened.
let issue=''
export const storageNotice=()=>issue
function read(k){
  try{return JSON.parse(memory.get(k)||'null')}catch{return null}
}
function commit(changes,expected=memory.get(key)){
  // Retain the complete page-local result even on denied writes. A failed
  // import rolls back the keys it touched before it ran out of space.
  if(storage!==memory){
    const applied=[]
    try{
      if(storage.getItem(key)!==(expected??null)||
          changes.some(([k])=>storage.getItem(k)!==(memory.get(k)??null))){
        issue='另一页已更新存档。本页的修改仅在本次保留，请先导出，再刷新读取新存档。'
        storage=memory
      }else{
        for(const [k,v] of changes){
          const old=memory.get(k)??null
          // A trip save also verifies write permission for the journal status.
          if(v===old&&k!==key)continue
          if(v===null)storage.removeItem(k)
          else storage.setItem(k,v)
          applied.push([k,old,v])
        }
      }
    }catch{
      issue='当前仅保留本次进度，请导出备份。'
      for(const [k,old,v] of applied.reverse()){
        try{
          if(storage.getItem(k)!==v)throw Error()
          if(old===null)storage.removeItem(k)
          else storage.setItem(k,old)
        }catch{issue='本地存档未能完整恢复。请先导出本页进度，稍后再检查浏览器存储。'}
      }
      storage=memory
    }
  }
  for(const [k,v] of changes){
    if(v===null)memory.delete(k)
    else memory.set(k,v)
  }
}
const unique=(values,valid)=>[...new Set(Array.isArray(values)?values.filter(valid):[])]
const index=n=>i=>Number.isInteger(i)&&i>=0&&i<n
const limit=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max?v:0
export function normalizeTrip(data,awards,discoveries){
  if(data?.version!==1||!Array.isArray(data.stars)||!Array.isArray(data.awards))return null
  const won=unique(data.awards,k=>awards.includes(k))
  const records={}
  for(const k of ['lap','delivery','night'])if(limit(data.records?.[k],86400))records[k]=data.records[k]
  return {version:1,stars:unique(data.stars,index(6)),visits:unique(data.visits,index(6)),
    awards:won,finds:unique(data.finds,k=>discoveries.includes(k)),
    paint:index(4)(data.paint)&&won.length>=[0,2,5,9][data.paint]?data.paint:0,
    period:index(4)(data.period)?data.period:1,weather:index(3)(data.weather)?data.weather:0,
    quality:['auto','low','high'].includes(data.quality)?data.quality:'auto',
    volume:Number.isFinite(data.volume)?Math.max(0,Math.min(1,data.volume)):.7,
    cycle:data.cycle===true,fronts:data.fronts===true,quiet:data.quiet===true,floating:data.floating===true,records}
}
function bookmark(id,b){
  const record={marked:b?.marked===true,progress:limit(b?.progress,1)}
  if(noteIds.includes(id))record.seen=b?.seen===true
  return record
}
export const readBookmark=id=>bookmark(id,read(key+'.'+id))
export const saveBookmark=(id,b)=>{
  if(ids.includes(id)||noteIds.includes(id))commit([[key+'.'+id,JSON.stringify(bookmark(id,b))]])
  return issue
}
export function travel(awards,discoveries){
  const clean=data=>normalizeTrip(data,awards,discoveries)
  let expected=memory.get(key)
  function apply(changes){commit(changes,expected);expected=memory.get(key)}
  return {
    get(){expected=memory.get(key);return clean(read(key))},
    save(data){const valid=clean(data);if(valid)apply([[key,JSON.stringify(valid)]])},
    clear(){apply(keys.map(k=>[k,null]))},
    export(data){return JSON.stringify({...clean(data),books:ids.map(readBookmark),notes:noteIds.map(readBookmark)})},
    restore(json){
      const raw=JSON.parse(json),data=clean(raw)
      if(!data)throw Error('无法识别这份旅行记录')
      const changes=[[key,JSON.stringify(data)]]
      for(const [list,records] of [[ids,raw.books],[noteIds,raw.notes]]){
        if(Array.isArray(records))list.forEach((id,i)=>changes.push([key+'.'+id,JSON.stringify(bookmark(id,records[i]))]))
      }
      apply(changes)
      return data
    }
  }
}
