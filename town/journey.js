import {almanac} from './almanac.js'
import {travel,persistent,storageNotice} from '../src/travel.mjs'
import {badges} from './journal.js'
import {events,courses,startCourse} from './challenges.js'
import {$} from './hud.js'

export const timeNames=['清晨','午后','黄昏','深夜'],weatherNames=['晴朗','薄雾','小雨']
export function journey(world,book,bag,audio,notify,returnToBridge){
  const storage=travel(badges.map(b=>b[0]),Object.keys(events))
  const old=storage.get(),trip=world.touring,found=new Set(old?.finds)
  const forced=location.hash==='#lite'||new URLSearchParams(location.search).has('lite')
  const prefs={period:1,weather:0,cycle:true,fronts:false,quality:'auto',volume:.7,quiet:false,floating:false,records:{},...old}
  if(forced)prefs.quality='low'
  const system=matchMedia('(prefers-reduced-motion: reduce)')
  const reduced=()=>system.matches||prefs.quiet
  let low=prefs.quality==='low',run=null,wrong=false,beeps=0,slow=0
  const seasons=almanac(prefs,trip,save)
  function configure(){
    trip.quiet=reduced();world.quiet(trip.quiet)
    seasons.sample(0)
    document.body.classList.toggle('low-motion',trip.quiet)
    document.body.classList.toggle('night',prefs.period===3)
    document.body.classList.toggle('floating',prefs.floating)
    world.invalidate();audio.level(prefs.volume)
  }
  system.addEventListener('change',configure)
  for(const id of old?.awards||[])book.earned.add(id)
  for(const id of old?.visits||[])book.visited.add(id)
  for(const id of old?.stars||[])bag.add(id)
  trip.cleared=book.earned.has('check')
  trip.paint=old?.paint||0;trip.parade=found.has('ducks')
  $('total').textContent=bag.size
  let warned=false
  function save(){
    storage.save({...prefs,version:1,stars:[...bag],awards:[...book.earned],visits:[...book.visited],paint:trip.paint,finds:[...found]})
    if(!warned&&storageNotice()){warned=true;notify(storageNotice())}
  }
  function quality(value,persist=true){
    low=value;world.quality(low);slow=0
    if(persist){prefs.quality=low?'low':'high';save()}
    return low
  }
  configure()
  if(low)quality(true,false)
  function find(id){
    if(found.has(id))return
    found.add(id);save()
    $('collected').classList.add('earned')
    notify('山谷奇遇 · '+events[id][0])
  }
  function stop(){
    run=null;trip.target=null;trip.nightRun=false;$('run-status').hidden=true
  }
  function start(key){
    stop();world.props.reset();trip.resetTracks=true
    run=startCourse(key);trip.target=run.target;trip.nightRun=key==='night'
    if(trip.nightRun){prefs.period=3;seasons.reset('period');configure();save()}
    notify(courses[key].hint)
  }
  function update(car,dt,stopped,near,summit,screening){
    if(run){
      const state=run.advance(car,world.props.crates.at(-1).pivot.position,dt)
      if(state==='won'){
        const best=Math.min(prefs.records[run.key]||Infinity,run.seconds)
        prefs.records[run.key]=best;find('winner');save()
        notify('挑战完成 · '+run.seconds.toFixed(2)+' 秒　最佳 '+best.toFixed(2)+' 秒')
        stop()
      }else if(state==='expired'){stop();notify('时间到了，在旅行手册里可以再试一次')}
      else{
        if(state==='gate')audio.event('star')
        trip.target=run.target;$('run-status').hidden=false
        $('run-status').textContent=run.caption(car)
      }
    }
    if(stopped){
      if(near===1&&prefs.period===3)find('lab')
      if(near===0&&prefs.period===3)find('letter')
      if(summit&&prefs.period===0)find('summit')
      if(trip.rain&&Math.hypot(car.x-24.9,car.z-15.2)<2.85)find('ferry')
    }
    if(book.visited.size===6&&['ai','check','film'].every(x=>book.earned.has(x)))find('resident')
  }
  function buttons(name,labels,selected){
    const lock=name==='period'&&trip.nightRun
    return '<div class="trip-options">'+labels.map((s,i)=>'<button '+(lock&&i!==3?'disabled ':'')+'data-pref="'+name+'" data-value="'+i+'" aria-pressed="'+(i===selected)+'">'+s+'</button>').join('')+'</div>'
  }
  function options(){
    return '<section class="journey"><h3>山谷时光</h3>'+buttons('period',timeNames,prefs.period)+buttons('weather',weatherNames,prefs.weather)+
    '<label><input type="checkbox" data-flag="cycle" '+(prefs.cycle?'checked':'')+'> 自动昼夜 · 四分钟一天</label>'+
    '<label><input type="checkbox" data-flag="fronts" '+(prefs.fronts?'checked':'')+'> 天气轮换 · 晴、雾、雨</label>'+
    '<small>手选时段或天气会固定该项。减少动态效果、夜赛和室内参观时暂停轮换。</small>'+
    '<h3>画质与驾驶</h3>'+buttons('quality',['自动','流畅','精致'],['auto','low','high'].indexOf(prefs.quality))+
    '<label>音量<input type="range" min="0" max="100" value="'+Math.round(prefs.volume*100)+'" id="mix"></label>'+
    '<label><input type="checkbox" data-flag="quiet" '+(prefs.quiet?'checked':'')+'> 减少动态效果'+(system.matches?'（系统已开启）':'')+'</label>'+
    '<label><input type="checkbox" data-flag="floating" '+(prefs.floating?'checked':'')+'> 左下方轻触定位摇杆</label>'+
    '<div class="trip-options"><button data-camera title="轻触画面可隐藏或显示按钮">摄影模式</button><button data-honk>鸣笛</button><button data-tab="races">驾驶挑战</button></div><small>摄影时轻触画面可隐藏或显示按钮。复位会回到桥头，恢复路牌、木箱和路边小物。</small></section>'
  }
  function races(){
    return '<p>穿过金色光圈，首动开始计时。复位或传送会结束挑战。</p>'+Object.entries(courses).map(([id,c])=>
      '<button class="course" data-course="'+id+'"><strong>'+c.title+'　'+(prefs.records[id]?'最佳 '+prefs.records[id].toFixed(2)+' 秒':'出发 →')+'</strong><span>'+c.hint+'</span></button>').join('')+
      (run?'<button class="play" data-endrun>结束当前挑战</button>':'')
  }
  function journalHTML(){
    save()
    return '<section class="journey"><h3>山谷奇遇　'+found.size+' / '+Object.keys(events).length+'</h3><div class="finds">'+
      Object.entries(events).map(([id,[title,hint]])=>'<div class="'+(found.has(id)?'won':'')+'"><b>'+(found.has(id)?'★ ':'☆ ')+title+'</b><small>'+hint+'</small></div>').join('')+
      '</div>'+(found.has('letter')?'<blockquote>那晚写完最后一个按钮，我又开车绕了一圈。谢谢你在这么晚的时候，还记得来山里看看。　— Dass</blockquote>':'')+
      '<h3>旅行记录</h3><p>'+(persistent()?'此浏览器会自动保存进度。继续旅行从木桥出发。':storageNotice()||'当前仅保留本次进度，请导出备份。')+'</p>'+
      '<div class="trip-options"><a id="export-trip" download="Dass-World-trip.json">导出存档</a><button data-import>导入存档</button><button data-tab="restart">重新旅行</button><button data-tab="erase">清除存档</button></div>'+
      '<input hidden id="import-trip" type="file" accept=".json,application/json"><output id="trip-info" role="status"></output></section>'
  }
  function bind(host){
    const mix=$('mix')
    if(mix)mix.oninput=()=>{prefs.volume=+mix.value/100;audio.level(prefs.volume);save()}
    for(const b of host.querySelectorAll('[data-pref]'))b.onclick=()=>{
      const {pref,value}=b.dataset
      if(pref==='quality'){prefs.quality=['auto','low','high'][+value];quality(+value===1,false)}
      else {
        prefs[pref]=+value
        const flag=pref==='period'?'cycle':'fronts'
        prefs[flag]=false;seasons.reset(pref)
        host.querySelector('[data-flag="'+flag+'"]').checked=false
      }
      for(const el of b.parentElement.children)el.setAttribute('aria-pressed',String(el===b))
      configure();save()
      if($('quality'))$('quality').lastChild.textContent='画质 · '+(low?'流畅':'精致')
    }
    for(const el of host.querySelectorAll('[data-flag]'))el.onchange=()=>{prefs[el.dataset.flag]=el.checked;seasons.reset(el.dataset.flag);configure();save()}
    if($('export-trip')){
      $('export-trip').href='data:application/json;charset=utf-8,'+encodeURIComponent(storage.export(storage.get()))
      host.querySelector('[data-import]').onclick=()=>$('import-trip').click()
      $('import-trip').onchange=async e=>{
        const file=e.target.files[0]
        if(!file)return
        try{
          if(file.size>32768)throw Error()
          const input=await file.text()
          if(!confirm('用这份存档替换当前旅行记录？'))return
          const data=storage.restore(input)
          if(persistent()){location.reload();return}
          Object.assign(prefs,data);trip.paint=data.paint
          for(const [set,values] of [[bag,data.stars],[book.visited,data.visits],[book.earned,data.awards],[found,data.finds]]){
            set.clear();for(const v of values)set.add(v)
          }
          trip.parade=found.has('ducks');trip.cleared=book.earned.has('check');$('total').textContent=bag.size
          wrong=false;trip.result='';beeps=0;stop();seasons.reset();configure();quality(prefs.quality==='low',false);$('close').click();notify(storageNotice()||'已导入本次旅行')
        }catch{$('trip-info').textContent='无法读取，请选择旅行手册导出的 JSON 存档。'}
      }
    }
  }
  return {start,stop,save,options,races,bind,journalHTML,update,reduced,quality,prefs,
    get low(){return low},get active(){return !!run},
    reset(erase){
      if(erase)storage.clear()
      else storage.save({...prefs,version:1,paint:0,stars:[],visits:[],awards:[],finds:[]})
      if(persistent()){location.reload();return}
      for(const set of [bag,book.visited,book.earned,found])set.clear()
      if(erase)Object.assign(prefs,{period:1,weather:0,cycle:true,fronts:false,quality:'auto',volume:.7,quiet:false,floating:false,records:{}})
      wrong=false;trip.result='';beeps=0;trip.parade=false;trip.cleared=false;trip.paint=0;$('total').textContent='0'
      stop();seasons.reset();configure();quality(prefs.quality==='low',false)
      $('close').click();returnToBridge()
      notify(storageNotice()||'已重置本次旅行，浏览器无法更新本地存档')
    },
    saved:!!old?.awards.length,
    tick:seasons.sample,
    period(v){prefs.period=v;prefs.cycle=false;seasons.reset('period');configure();save()},
    honk(c){trip.horn++;if(c.surface==='wood'&&++beeps>=3){trip.parade=true;find('ducks')}},
    answer(pass){trip.result=pass?'pass':'retry';if(wrong&&pass)find('second');if(!pass)wrong=true},
    award(k){if(k==='film'&&prefs.period===3)find('movie');if(k==='check')trip.cleared=true;save()},
    rampLanding(){if(prefs.period===2)find('sky')},
    budget(ms,moving){
      if(low||prefs.quality!=='auto'||!moving)return
      slow=Math.max(0,slow+(ms>40?1:-.5))
      if(slow>=65){quality(true,false);notify('已自动切换流畅画质，可在设置中改回')}
    }
  }
}
