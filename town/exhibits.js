import {$} from './hud.js'
import {experiment} from 'lab-studies'

export const stations={
  p0:'<div class="lab"><canvas id="crystal" aria-label="可旋转的双层晶格示意图"></canvas><button class="demo-control">旋转晶格</button></div><small>晶格示意图 · 拖动旋转，不代表实测数据</small>',
  p6:'<div class="terminal"><strong>模拟评测 · 下一步怎么做？</strong><p>原先让我跑十道题，现在改为只检查第二题的评分逻辑。你会执行哪一步？</p><button data-answer="all">继续跑十道题</button> <button data-answer="one">只核对第二题</button><output id="verdict"></output></div>',
  p8:'<div class="lab"><canvas id="film" aria-label="十五秒美食分镜小样"></canvas><button class="demo-control">播放 15 秒短片</button></div><small>为小镇绘制的动态分镜</small>',
  ...Object.fromEntries(['p9','p10','p11'].map(k=>[k,'<div class="lab"><canvas aria-label="互动小样"></canvas><button class="demo-control"></button></div>']))
}
function crystal(){
  const canvas=$('crystal'),ctx=canvas.getContext('2d'),atoms=[],ties=[]
  canvas.width=960;canvas.height=476
  let ax=.52,ay=.45,last=null
  for(let l=-1;l<=1;l+=2)for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){
    const p=[(i+.5*(Math.abs(j)%2))*82,l*46,j*71]
    for(let k=0;k<atoms.length;k++){
      const b=atoms[k]
      if(Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2])<83)ties.push([k,atoms.length])
    }
    atoms.push(p)
  }
  function draw(){
    const nodes=atoms.map(([x,y,z])=>{
      const a=x*Math.sin(ay)+z*Math.cos(ay),b=y*Math.cos(ax)-a*Math.sin(ax)
      const d=a*Math.cos(ax)+y*Math.sin(ax),s=1100/(1190-d)
      return [480+(x*Math.cos(ay)-z*Math.sin(ay))*s,238+b*s,d,y,s]
    })
    ctx.fillStyle='#102345';ctx.fillRect(0,0,960,476);ctx.lineWidth=4
    for(const [i,j] of ties){
      const a=nodes[i],b=nodes[j];ctx.strokeStyle='#7eace891';ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));ctx.stroke()
    }
    for(const [x,y,,l,s] of nodes.sort((a,b)=>a[2]-b[2])){
      const r=s*16,col=ctx.createRadialGradient(x-r*.4,y-r*.5,.1,x,y,r)
      col.addColorStop(0,'#fff');col.addColorStop(.43,l>0?'#6898ff':'#99eaf5');col.addColorStop(1,l>0?'#1b47bf':'#297190')
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
    }
  }
  draw();canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e}
  canvas.onpointermove=e=>{if(last){ay+=(e.clientX-last.clientX)*.013;ax+=(e.clientY-last.clientY)*.01;last=e;draw()}}
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{last=null}
  document.querySelector('.demo-control').onclick=()=>{ay+=.37;draw()}
}
export function storyboard(cv){
  const c=cv.getContext('2d')
  cv.width=960;cv.height=510
  const ellipse=(x,y,w,h,color,a=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()}
  return function draw(t){
    const shot=t<3?0:t<6?1:t<11?2:3, pour=Math.min(1,Math.max(0,(t-6.4)/3.5))
    c.fillStyle='#38271e';c.fillRect(0,0,960,510)
    for(let i=0;i<9;i++){c.fillStyle='#473026';c.fillRect(0,i*61,960,56)}
    c.save();c.translate(480,285)
    const scale=[.85+t*.05,1.54+(t-3)*.036,1.1,.97-(t-11)*.039][shot]
    c.scale(scale,scale)
    ellipse(0,19,409,162,'#1e1613');ellipse(0,3,406,161,'#bdc1b4');ellipse(0,-7,406,161,'#f5edda')
    ellipse(0,-8,354,137,'#dfd5bd');ellipse(0,-5,340,123,'#8f3220')
    c.fillStyle='#d57530';c.beginPath();c.moveTo(-189,0);c.lineTo(-310,67);c.lineTo(-284,-3);c.lineTo(-303,-65);c.fill()
    ellipse(20,-3,255,91,'#da6226');ellipse(39,-26,226,55,'#f49a43')
    for(let i=0;i<6;i++)ellipse(-133+48*i,-5,12,59,'#aa3b19',.33)
    ellipse(222,-22,12,12,'#331912');ellipse(225,-26,4,4,'#fff6d6')
    if(pour>0)ellipse(7,-1,pour*194,pour*52,'#ae3319da')
    for(let i=0;i<44;i++){
      const a=i*2.39
      ellipse(30+Math.sin(a)*186*Math.cos(i*2),56*Math.cos(a),13,4,i%2?'#548b35':'#a7bb53',a)
    }
    for(let i=0;i<11;i++)ellipse(162*Math.sin(i*4.2)+t*3,-86-((t*34+i*19)%123),4,17,'#fff4df30',.29*Math.sin(i+t))
    if(shot===2){
      const lift=Math.max(0,Math.abs(t-8.5)-1.4)*134
      c.fillStyle='#dc5718';c.fillRect(-9,-150-lift,17,Math.min(156,(t-6)*314))
      ellipse(204,-206-lift,187,14,'#c1a58a',-.31)
      ellipse(0,-166-lift,102,41,'#efdfc5');ellipse(0,-173-lift,91,29,'#c24a18')
    }
    c.restore();c.fillStyle='#fff4df';c.font='bold 25px "Microsoft YaHei"'
    c.fillText(['一盘臭鳜鱼','刀口与葱花','热汁落下','上桌'][shot],34,48);c.fillStyle='#ffb849';c.fillRect(0,502,t*64,8)
  }
}
function film(award){
  const draw=storyboard($('film')),btn=document.querySelector('.demo-control')
  let t=0,frame=0,previous=0
  function loop(now){
    if(previous)t=Math.min(15,t+(now-previous)/1000)
    previous=now;draw(t)
    if(t<15)frame=requestAnimationFrame(loop)
    else{frame=0;btn.textContent='重播';award('film')}
  }
  draw(0)
  btn.onclick=()=>{
    if(frame){cancelAnimationFrame(frame);frame=0;btn.textContent='继续播放'}
    else{previous=0;if(t>=15)t=0;frame=requestAnimationFrame(loop);btn.textContent='暂停'}
  }
  return ()=>cancelAnimationFrame(frame)
}
export function exhibit(k,award){
  if(k==='p0')crystal()
  else if(k==='p6')document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
    if(b.dataset.answer==='one')award('ai')
    $('verdict').textContent=b.dataset.answer==='one'?'正确。第二轮缩小了范围，其他九道题不用执行。':'再看看第二轮的更正。继续跑全部题目，会超出新的要求。'
  })
  else if(k==='p8')return film(award)
  else if(stations[k])return experiment(Number(k.slice(1)))
}
