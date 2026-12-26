// These are small, self-contained illustrations of the portfolio. No remote work is started.
const cases={
  p1:{
    name:'同一时间码，两种剪法',hint:'切换剪法，留意台词出现的位置。',
    choices:['先开口','先停半拍'],
    visual:`<div class="cut"><svg viewBox="0 0 500 174" aria-hidden="true">
      <rect width="500" height="174" fill="#ffce8d"/><circle cx="359" cy="72" r="42" fill="#fff4cc"/>
      <path d="M0 124 79 53 152 105 218 63 303 127 389 71 435 98 500 57V174H0" fill="#ce8055"/>
      <path d="M0 66 65 98 96 70 177 130 282 99 347 136 468 63 500 88V174H0" fill="#567677"/>
      <path d="M0 128 157 144 305 127 500 100V174H0" fill="#203f43"/>
      <path d="M0 37Q288 120 500 12" fill="none" stroke="#393849" stroke-width="2"/>
      <path d="M294 61v23" stroke="#393849" stroke-width="4"/>
      <rect x="260" y="77" width="68" height="46" rx="10" fill="#c34628"/>
      <rect x="257" y="75" width="74" height="9" rx="4" fill="#fff4cc"/>
      <path fill="#24374a" d="M266 87h16v19h-16zM286 87h16v19h-16zM306 87h16v19h-16z"/>
      <g fill="#132f36"><path d="M52 0 8 98h27L0 149h109l-34-51h18ZM461 25l-40 92h19l-25 43h85l-23-43h19Z"/></g>
    </svg><time>00:04.0</time><span>等一下。</span></div><div class="track"><b></b><i></i></div>`,
    paint(root,k){
      root.querySelector('.cut span').hidden=!!k
      root.querySelector('.track b').style.left=k?'55%':'45%'
      return k?'4.5 秒才开口。此刻缆车已经出发，画面里还有半秒安静。':'3.5 秒开始说话。停在第 4 秒，已经听见了“等一下”。'
    }
  },
  p2:{
    name:'桌边的两位住客',hint:'试试不同的招呼，看看它们怎么回应。',
    choices:['摸摸头','拍拍身体','哄恐龙睡觉'],
    visual:`<svg class="pets" viewBox="0 0 440 162" aria-hidden="true">
      <path d="M22 140H418" stroke="#98ad8d" stroke-width="2" stroke-linecap="round"/>
      <g stroke="#633c32" stroke-width="3" fill="#c78447" stroke-linejoin="round">
        <path d="M55 124Q44 72 111 76Q166 81 164 123L152 138H133L131 128H85L82 138H63Z"/>
        <path d="M101 105Q97 48 151 48Q175 47 188 75Q211 82 202 107Q197 125 138 119Q113 119 101 105"/>
        <path d="M113 65Q102 43 119 45Q130 45 130 59M155 53Q167 36 174 52L171 62"/>
        <path d="M157 104Q153 81 183 76Q214 76 207 104Q200 122 175 117Z" fill="#8a5138"/>
        <path d="M135 85l11 1m38 0 3 3m9-4 3-2" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g class="love" fill="#d34035"><path id="love" d="M120 20c-13-11-22 5 0 16 22-11 13-27 0-16"/><use href="#love" transform="translate(27 -9)"/></g>
      <g stroke="#20554f" stroke-width="3" stroke-linejoin="round">
        <path d="M312 63 322 38 338 64 360 44 362 77 381 71 375 101 394 97 386 120" fill="#ffad43"/>
        <path d="M402 115Q368 162 303 132L300 139H284V114Q247 110 252 86Q253 72 276 71Q285 46 315 53Q351 58 354 91Q368 126 402 115Z" fill="#52ad8b"/>
        <path d="M310 110q-18-4-14 5t16 3M341 122l-6 16h-16l-1-8" fill="#52ad8b"/>
        <path d="M266 86v-2M255 98h17" stroke-linecap="round"/>
        <circle class="awake" cx="306" cy="78" r="4" fill="#20554f"/>
        <path class="sleep" d="M299 80q5 5 12 0" fill="none" stroke-linecap="round"/>
      </g>
      <text class="sleep" x="280" y="45" font-size="23" font-weight="700" fill="#245675">z Z</text>
    </svg>`,
    paint(root,k){
      const pet=root.querySelector('.pets')
      pet.dataset.pose=['happy','shy','dream'][k]
      const hearts=pet.querySelector('.love')
      hearts.getAnimations().forEach(a=>a.cancel())
      if(k<2&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        hearts.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0',offset:.22},
          {opacity:1,translate:'0 -2px',offset:.74},{opacity:0,translate:'0 -10px'}],
          {duration:1500,fill:'forwards'})
      }
      return ['噜噜收到两颗心。摸头后的开心会持续约一秒半。','这次只冒出一颗心。试试改摸脑袋。','小恐龙睡着了。选前两个动作可以回到清醒的画面。'][k]
    }
  },
  p3:{
    name:'把进度拖到第 10 秒前后',hint:'示例歌词 · 每格 0.1 秒',
    range:[9,11,.1,9.7],unit:'秒',
    visual:'<div class="lyrics"><p>山风刚刚吹过木桥</p><p>第一班缆车出发了</p></div>',
    paint(root,v){
      const next=v>=9.8
      root.querySelector('.lyrics').classList.toggle('next',next)
      return next?'已选中第二句。它的时间戳是 10.0 秒，提前 0.2 秒就进入选行范围。':'还在第一句。再往前拖到 9.8 秒，观察高亮的位置。'
    }
  },
  p4:{
    name:'给一小时的实验找个空档',hint:'每个小格 15 分钟。选一个开始时间。',
    choices:['14:00','14:30','15:00'],
    visual:`<div class="plan"><div><span>14:00</span><span>15:00</span><span>16:00</span></div>
    <div><b>人员</b><i style="width:25%">占用</i></div><div><b>仪器</b><i style="left:37.5%;width:12.5%">修</i></div>
    <div><b>实验</b><i>60 分钟</i></div></div>`,
    paint(root,k){
      const bar=root.querySelector('.plan div:last-child i')
      bar.style.left=(k*25)+'%';bar.classList.toggle('ok',k===2)
      return ['冲突。操作员要到 14:30 才有空，仪器在 14:45 还会进入维护。','操作员回来了，但 14:45 到 15:00 仪器要维护。','可以安排。15:00 到 16:00，仪器和操作员都有完整的一小时。'][k]
    }
  },
  p5:{
    name:'让两条曲线的峰靠近',hint:'合成信号 · 灰色区间缺少观测',
    range:[0,4,.25,0],unit:'秒',
    visual:`<svg class="signals" viewBox="0 0 440 164" aria-label="蓝线为参照，橙线可以向左平移" role="img">
    <defs><clipPath id="window-plot"><rect x="15" y="8" width="410" height="143"/></clipPath></defs>
    <g clip-path="url(#window-plot)">
      <path stroke="#b3ced0" stroke-width="1.6" d="M0 40H440M0 88H440M0 136H440"/>
      <g fill="none" stroke-width="4" stroke-linecap="round">
        <path id="signal-a" stroke="#117890"/><path id="signal-b" stroke="#d44818"/>
      </g>
      <rect x="280" width="54" height="164" fill="#cfd9da"/>
      <path d="M280 0v164M334 0v164" stroke="#78959c" stroke-width="2" stroke-dasharray="4 4"/>
    </g></svg>`,
    paint(root,v){
      const path=(dt,offset)=>Array.from({length:111},(_,i)=>{
        const x=i*4,t=x-dt
        const y=127-94*Math.exp(-(((t-149)/36)**2))-30*Math.exp(-(((t-298)/41)**2))+6*Math.sin(t/20)+offset
        return (i?'L':'M')+x+' '+y.toFixed(2)
      }).join('')
      root.querySelector('#signal-a').setAttribute('d',path(0,0))
      root.querySelector('#signal-b').setAttribute('d',path((2-v)*31,9))
      return v===2?'两个峰在横轴上对齐了。灰色缺口还在，这一段仍然不能拿来比较。':'橙线向左移动 '+v+' 秒。试着对齐第一个峰，再看右侧的缺口。'
    }
  },
  p7:{
    name:'把欢迎牌交给下一位同伴',hint:'点选交接步骤，只在本页演示。',
    choices:['等待交稿','交回改动','查看交接单'],
    visual:`<div class="handoff"><div><b>木牌动画</b><span></span></div><div><b>手机验收</b><span></span></div></div>`,
    paint(root,k){
      const parts=root.querySelectorAll('.handoff span')
      parts[0].textContent=k?'已交稿':'制作中'
      parts[1].textContent=['等前置任务','可开始','核对中'][k]
      parts[1].parentElement.classList.toggle('available',!!k)
      root.querySelectorAll('button')[2].disabled=!k
      return ['上一位还没交回改动。手机验收要等到拿到可用页面才能开始。','已交回“木牌从上方落下”的手机方案。现在可以打开交接单。','请在竖屏打开小镇，检查木牌落稳后两个按钮是否可点，再开启减少动态效果复查。'][k]
    }
  }
}
export function example(id){
  const c=cases[id]
  if(!c)return ''
  let controls
  if(c.choices)controls='<div class="switches">'+c.choices.map(x=>'<button type="button" aria-pressed="false">'+x+'</button>').join('')+'</div>'
  else{
    const [min,max,step,value]=c.range
    controls='<div class="scrub"><input type="range" aria-label="'+c.name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><b></b></div>'
  }
  return '<figure class="mechanism" data-sample="'+id+'"><figcaption>'+c.name+'</figcaption>'+c.visual+controls+'<output aria-live="polite"></output></figure><small>互动示意 · '+c.hint+'</small>'
}
export function bindExample(id){
  const c=cases[id],root=document.querySelector('[data-sample]')
  if(!root||!c)return
  const choices=root.querySelectorAll('button'),range=root.querySelector('input')
  function update(v){
    if(range){
      const label=(id==='p3'?v.toFixed(1):v)+' '+c.unit
      root.querySelector('.scrub b').textContent=label
      range.setAttribute('aria-valuetext',label)
    }
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(v===i)))
    root.querySelector('output').textContent=c.paint(root,v)
  }
  if(range)range.oninput=()=>update(range.valueAsNumber)
  choices.forEach((el,i)=>el.onclick=()=>update(i))
  update(range?range.valueAsNumber:0)
}
