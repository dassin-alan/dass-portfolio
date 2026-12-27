import {$,icon} from './hud.js'

export function entrance(){
  $('welcome').innerHTML=`
  <div class="post"><div class="timber"></div>
    <section class="placard" aria-labelledby="greeting">
      <div class="pegs" aria-hidden="true"><i></i><i></i></div>
      <svg class="summit" viewBox="0 0 310 74" aria-hidden="true">
        <circle class="daybreak" fill="#f9ac44" cx="180" cy="32" r="26"/>
        <path fill="#88ac91" d="M10 67h15l43-22 34 9 20-20 28 26 58-27 28 21 48 12Z"/>
        <path fill="#27665b" d="M55 69 105 23l11 9 29-26 55 56 10-8 22 14Z"/>
        <path fill="#fff8db" d="m88 43 17-20 12 11 28-28 34 34-16-6-8 5-12-16-13 18-7-4-9 7-10-12Z"/>
        <path fill="#164f47" d="M20 67Q91 52 145 60T290 66Q235 72 152 69T20 67"/>
        ${[41,59,73,227,250,262].map((x,i)=>`<path transform="translate(${x} 67) scale(${[.67,1,.64,.76,1.19,.59][i]})" fill="#174b42" d="M0-42-10-22h5L-15-8h6L-15-2H15L9-8h6L5-22h5Z"/>`).join('')}
        <g class="swallows" stroke="#214e44" fill="none" stroke-width="2.3" stroke-linecap="round">
          <path d="M46 31q6-1 9 4 2-6 9-6m-3-10q4-1 6 3 2-4 6-4m-40 9q4-1 6 2 1-4 5-5"/>
        </g>
      </svg>
      <h1 id="greeting">DASS WORLD</h1>
      <div class="ticket"><i></i>欢迎来到我的山谷<i></i></div>
      <div class="letter"><b>嗨，我是 Dass。</b>
      <p>我用 AI 做项目，也用自己的项目给 AI 出题。<br><span>开过这座桥，右边的研究所藏着一道错题。<br></span>拿上车钥匙，或<a class="walk-home" href="index.html">切换到平面版</a>。</p></div>
      <div class="start-row"><button id="ignition">${icon('boost')}发动引擎</button><button id="skip">直接看作品 ${icon('arrow')}</button></div>
    </section>
  </div>`
  const welcome=$('welcome'),post=welcome.querySelector('.post')
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  const settle=()=>{
    for(const a of post.getAnimations({subtree:true}))a.finish()
  }
  // Start after the first rendered frame. Shader compilation can take longer than the entrance.
  return ()=>{
    if(quiet.matches||!post.animate||welcome.hidden||$('panel').open)return
    const compact=getComputedStyle(post.querySelector('.timber')).display==='none'
    const lift=compact?-1:1
    const rise=post.animate([
      {translate:'0 '+lift*(innerHeight+30)+'px',rotate:lift*7+'deg',offset:0,easing:'cubic-bezier(.18,.72,.2,1)'},
      {translate:'0 '+(-lift*13)+'px',rotate:-lift*1.3+'deg',offset:.63,easing:'ease-in-out'},
      {translate:'0 '+lift*4+'px',rotate:lift*.48+'deg',offset:.82,easing:'ease-out'},
      {translate:'0 0',rotate:'0deg'}
    ],{duration:1000,delay:145,fill:'backwards'})
    const play=(s,frames,duration,delay)=>post.querySelector(s).animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.72,.24,1)'})
    play('.placard',[{rotate:'x '+lift*15+'deg'},{rotate:'x '+(-lift*4)+'deg',offset:.63},{rotate:'x 0deg'}],910,165)
    play('.daybreak',[{transform:'translateY(53px)'},{transform:'translateY(0)'}],740,600)
    play('.swallows',[{transform:'translate(-74px,6px)'},{transform:'translate(0,0)'}],900,660)
    for(const line of post.querySelectorAll('.ticket i'))line.animate([{scale:'0 1'},{scale:'1 1'}],{duration:380,delay:695,fill:'backwards',easing:'ease-out'})
    // Preserve a touch target under the finger during an early press.
    const capture=e=>{
      const button=e.target.closest('button')
      if(button&&button.hasPointerCapture(e.pointerId)===false)button.setPointerCapture(e.pointerId)
      settle()
    }
    welcome.addEventListener('focusin',settle)
    welcome.addEventListener('pointerdown',capture)
    quiet.addEventListener('change',settle)
    function done(){
      welcome.removeEventListener('focusin',settle)
      welcome.removeEventListener('pointerdown',capture)
      quiet.removeEventListener('change',settle)
    }
    rise.addEventListener('cancel',done)
    rise.addEventListener('finish',done)
  }
}
