// Ink landscapes. A fixed set of ridgelines controls composition. The shading
// is sampled on displaced slices of each slope, then printed in two inks.
function randomSource(seed) {
  return () => { seed = Math.imul(seed,1664525) + 1013904223 | 0; return (seed>>>0)/4294967296; };
}
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
function makeNoise(seed) {
  const rnd=randomSource(seed),map=Float32Array.from({length:65536},()=>rnd()*2-1);
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),r=(j&255)<<8,s=((j+1)&255)<<8,a=i&255,b=(i+1)&255;
    let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
    return (1-g)*((1-f)*map[r+a]+f*map[r+b])+g*((1-f)*map[s+a]+f*map[s+b]);
  };
}
function landscape(){
  const canvas=document.getElementById('hills'), ctx=canvas.getContext('2d',{alpha:false});
  const hero=document.getElementById('home'),toggle=document.getElementById('motion'),change=document.getElementById('change');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,scale,scene=0,stack=[],dark,small,sky,frame=0,time=0,last=0;
  let running=!quiet.matches,inView=true,offset=0,goal=0,resizing;
  // Heights above the lower edge, from left to right.
  const ridges=[
    [[.22,.19,.15,.13,.155,.196,.26,.27,.364,.38,.52,.5,.60,.54,.57,.45,.53,.60,.61],
     [.14,.119,.1,.11,.097,.14,.19,.24,.22,.33,.37,.46,.45,.58,.69,.53,.42,.43,.48],
     [.11,.085,.06,.075,.092,.083,.11,.15,.196,.244,.254,.32,.42,.44,.36,.32,.22,.29,.34],
     [.055,.032,.024,.025,.035,.05,.063,.084,.13,.1,.12,.17,.23,.19,.18,.23,.29,.35,.41]],
    [[.21,.17,.11,.13,.13,.16,.19,.23,.34,.4,.44,.57,.46,.5,.45,.38,.51,.57,.66],
     [.15,.1,.07,.09,.1,.11,.17,.21,.22,.31,.34,.45,.52,.43,.37,.39,.47,.5,.57],
     [.1,.066,.044,.06,.06,.091,.12,.14,.17,.19,.28,.21,.28,.32,.38,.26,.17,.23,.29],
     [.04,.03,.017,.02,.039,.05,.051,.074,.096,.13,.14,.088,.065,.032,.029,.093,.135,.196,.19]],
    [[.19,.2,.16,.15,.12,.16,.23,.25,.33,.38,.41,.34,.37,.4,.39,.52,.44,.54,.6],
     [.16,.13,.11,.079,.087,.106,.17,.18,.21,.26,.22,.32,.39,.54,.49,.6,.54,.39,.34],
     [.08,.064,.076,.06,.07,.1,.09,.11,.138,.19,.23,.24,.32,.29,.34,.3,.28,.26,.27],
     [.03,.025,.018,.04,.03,.047,.05,.044,.05,.07,.105,.13,.14,.132,.144,.2,.26,.31,.37]]
  ];
  function profile(row,t) {
    const j=clamp(t)*(row.length-1),i=Math.floor(j),f=j-i;
    const a=row[Math.max(0,i-1)],b=row[i],c=row[Math.min(i+1,row.length-1)],d=row[Math.min(i+2,row.length-1)];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
  }
  function plate(row,id){
    const layer=document.createElement('canvas'),width=layer.width=Math.ceil(w*1.07),height=layer.height=h;
    const c=layer.getContext('2d'),im=c.createImageData(width,height),px=im.data;
    const rng=randomSource(1919+110*id+31*scene),noise=makeNoise(452+scene*202+id*9);
    const ink=dark?[[49,75,143],[66,107,232],[85,127,254],[145,180,255]][id]:[[109,149,255],[27,76,242],[26,68,233],[15,42,161]][id];
    const tint=dark?[[13,21,43],[14,26,62],[9,17,58],[6,12,41]][id]:[[238,244,255],[212,229,255],[161,196,255],[89,130,245]][id];
    const heights=new Float32Array(width+1);
    const rough=x=>noise(x*19,2)*.038+noise(x*36,8)*.025+noise(x*83,11)*.012+
      noise(x*167,9)*.007+noise(x*340,4)*.004+noise(x*700,10)*.0019;
    for(let i=0;i<=width;i++){
      const t=i/w-.035,x=small?.25+t*.8:t;
      heights[i]=(1-(profile(row,x)+rough(x)*clamp(.25+x))*(small?.58:1))*h;
    }
    const unit=w/(small?750:1440);
    for(let i=0;i<width;i++){
      const x=i/unit,top=heights[i],start=Math.floor(top+(rng()-.5)*2);
      for(let y=Math.max(0,start);y<height;y++){
        const dy=(y-top)/unit,depth=clamp(dy/(small?123:162));
        const vx=x-dy*(id%2===0?.58:-.38);
        const a=noise(vx*.012,y/unit*.009+27);
        const b=noise(vx*.035+a*1.3,dy*.006+27);
        const wx=vx+a*19+b*4;
        const ridge=noise(wx*.09,dy*.009+81);
        const etch=noise(wx*.24,dy*.043+97);
        let intensity=clamp([.18,.33,.45,.41][id]+.36*depth + a*.33 + b*.21 + ridge*.18+etch*.11);
        const dots=rng(),grain=rng();
        const cover=clamp((intensity*.75+.17)+(dots<intensity?.4:-.29)+.25*(grain-.5));
        const fade=clamp([.78,.98,1,.99][id]-.14*depth);
        const index=(y*width+i)*4;
        for(let q=0;q<3;q++)px[index+q]=tint[q]+(ink[q]-tint[q])*cover+(grain-.5)*20;
        px[index+3]=255*fade;
      }
    }
    c.putImageData(im,0,0);
    return layer;
  }
  function paint(){
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const sunX=(small?[.788,.58,.68]:[.658,.803,.633])[scene]*w,sunY=(small?[.581,.596,.605]:[.259,.32,.288])[scene]*h;
    const radius=scale*clamp((w/scale)*.033,small?24:33,65);
    const bg=ctx.createLinearGradient(0,sunY-radius,0,sunY+radius);
    bg.addColorStop(0,dark?'#fff5ce':'#ff592e');bg.addColorStop(1,dark?'#bbcffa':'#ff7842');
    ctx.fillStyle=bg;ctx.beginPath();ctx.arc(sunX,sunY,radius,0,Math.PI*2);ctx.fill();
    stack.forEach((layer,i)=>{
      const dx=offset*(i+1)*3+Math.sin(time*.19+i*1.4)*(i+1)*2.5;
      const pan=dx*scale*(small?.44:1);
      ctx.drawImage(layer,Math.round(clamp((w-layer.width)/2+pan,w-layer.width,0)),0);
    });
    // A small flock moves on three slightly different paths.
    const birds=[[0,0,6],[-22,12,4.1],[19,-10,4.4],[36,-6,3.3],[-49,10,2.6]];
    const narrow=!small && w/scale<=860;
    const flightX=w*(small?.32:narrow?[.613,.676,.70][scene]:[.569,.665,.65][scene]);
    const spread=scale*(small?.74:narrow?.61:1);
    ctx.strokeStyle=dark?'#c7d6ff':'#233f82';ctx.lineCap='round';
    birds.forEach(([dx,dy,r],i)=>{
      const x=flightX+spread*(dx+Math.sin(.13*time)*35-i*1.4+offset*6);
      const y=h*(small?.659:[.442,.31,.27][scene])+scale*(dy+4*Math.sin(time*.55+i));
      const d=r*scale*(small?.7:1),flap=(.24+.35*Math.sin(time*2.4+i*5))*d;
      ctx.lineWidth=Math.max(1,.26*d);
      ctx.beginPath();ctx.moveTo(x-d,y-flap-d*.28);ctx.quadraticCurveTo(x-d*.55,y-flap,x,y);
      ctx.quadraticCurveTo(x+d*.45,y-flap-d*.23,x+d*.95,y-flap);ctx.stroke();
    });
  }
  function rebuild(resizeOnly=false){
    const box=canvas.getBoundingClientRect();
    if(!box.width)return;
    const ratio=Math.min(Math.max(1,devicePixelRatio),2,2400/box.width,Math.sqrt(2300000/(box.width*box.height)));
    if(resizeOnly===true && w===Math.round(box.width*ratio) && h===Math.round(box.height*ratio))return;
    small=innerWidth<=690;scale=ratio;
    w=canvas.width=Math.round(box.width*scale);h=canvas.height=Math.round(box.height*scale);
    dark=document.documentElement.dataset.theme==='dark';
    sky=getComputedStyle(hero).backgroundColor;
    stack=ridges[scene].map(plate);paint();
  }
  function tick(now){
    if(!inView||!running||document.hidden)return;
    if(now-last>41){time+=Math.min((now-last)/1000,.08);last=now;offset+=(goal-offset)*.11;paint()}
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    const label=running?'暂停山景动画':'播放山景动画';
    toggle.title=label;toggle.setAttribute('aria-label',label);
    toggle.querySelector('use').setAttribute('href',running?'#pause':'#play');
    if(running&&inView&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  toggle.onclick=()=>{running=!running;refresh()};
  change.onclick=()=>{
    scene=(scene+1)%ridges.length;rebuild();
    document.getElementById('scene-status').textContent='已切换到'+['晴岚','峡谷','远峰'][scene];
  };
  hero.addEventListener('pointermove',e=>{goal=clamp(e.clientX/hero.clientWidth)*2-1});
  hero.addEventListener('pointerleave',()=>{goal=0});
  window.addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>rebuild(true),130)});
  quiet.addEventListener('change',()=>{running=!quiet.matches;refresh()});
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('palette',rebuild);
  rebuild();refresh();
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(hero);
}
