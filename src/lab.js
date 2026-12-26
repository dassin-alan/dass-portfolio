// Three in-page studies paired with the experimental work entries.
function experiment(id){
  const el=document.querySelector('.lab canvas'),c=el.getContext('2d');
  const control=document.querySelector('.demo-control'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  el.width=1008;el.height=600;
  const random=randomSource(308),tau=2*Math.PI;
  let t=1,raf=0,prev=0,ptr=null,anim=!motion.matches,mode=0;
  const dots=Array.from({length:190},()=>[random()*1008,random()*600,0,0]);
  const cells=Array.from({length:30*18},()=>[0,0]);
  const phi=(1+Math.sqrt(5))/2;
  const raw=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]];
  let verts=[],links=[];
  if(id===10){
    const normal=a=>a.map(x=>x/Math.hypot(...a));
    const index=new Map();
    function vertex(p){
      const key=p.map(v=>Math.round(v*1e5)).join(',');
      if(!index.has(key)){index.set(key,verts.length);verts.push(p)}
      return index.get(key);
    }
    function divide(a,b,d,level){
      if(level===0){links.push([vertex(a),vertex(b),vertex(d)]);return}
      const mid=(a,b)=>normal(a.map((x,i)=>x+b[i]));
      const ab=mid(a,b),ad=mid(a,d),bd=mid(b,d);
      divide(a,ab,ad,level-1);divide(b,bd,ab,level-1);divide(d,ad,bd,level-1);divide(ad,ab,bd,level-1);
    }
    const touch=(a,b)=>Math.abs(Math.hypot(...a.map((x,i)=>x-b[i]))-2)<.001;
    raw.forEach((a,i)=>raw.slice(i+1).forEach((b,j)=>{
      if(touch(a,b))raw.slice(i+j+2).filter(d=>touch(a,d)&&touch(b,d)).forEach(d=>divide(normal(a),normal(b),normal(d),3));
    }));
  }
  function field(dt){
    c.lineWidth=1.1;
    dots.forEach((p,i)=>{
      const [x,y]=p;
      let ax=Math.cos(y*.012+t)*.2,ay=Math.sin(x*.012-t)*.2;
      if(ptr){const dx=ptr.x-x,dy=ptr.y-y,f=14/(dx*dx+dy*dy+660);ax+=dx*f;ay+=dy*f}
      p[2]=(p[2]+ax*dt)*.956;p[3]=(p[3]+ay*dt)*.956;
      p[0]=(x+p[2]*dt+1008)%1008;p[1]=(y+p[3]*dt+600)%600;
      for(let j=i+1;j<dots.length;j++){
        const q=dots[j],d=(x-q[0])**2+(y-q[1])**2;
        if(d>13000)continue;
        c.strokeStyle='rgba(113,163,255,'+(.74-d/18000)+')';
        c.beginPath();c.moveTo(x,y);c.lineTo(q[0],q[1]);c.stroke();
      }
      c.fillStyle=i%9?'#b9dfff':'#ff874a';c.beginPath();c.arc(x,y,3,0,tau);c.fill()
    });
  }
  function globe(){
    const a=t*.36+(ptr?ptr.x/151:0),sn=Math.sin(a),cs=Math.cos(a);
    const points=verts.map(([x,y,z])=>{
      const r=200+20*Math.cos(6*x+t)+26*Math.sin(5*y+2*z-t),d=(z*cs-x*sn)*r,s=1050/(1050-d);
      return [504+(x*cs+z*sn)*s*r,300+y*s*r,s];
    });
    c.lineWidth=1.3;
    if(!mode)for(const [u,v,q] of links){
      const p=points[u];
      c.strokeStyle='rgba(94,155,255,'+clamp((p[2]-.78)*1.32)+')';
      c.beginPath();c.moveTo(...p.slice(0,2));c.lineTo(...points[v].slice(0,2));c.lineTo(...points[q].slice(0,2));c.stroke()
    }
    for(const [x,y,r] of points){
      c.fillStyle=r>1?'#e9f4ff':'#5372cc';c.beginPath();c.arc(x,y,r*r*(mode?3.35:1.9),0,tau);c.fill()
    }
  }
  function grid(dt){
    c.lineWidth=4;c.lineCap='round';
    cells.forEach((p,i)=>{
      const x=(i%30+.5)*33.6,y=(Math.floor(i/30)+.5)*33.33;
      const near=ptr&&Math.hypot(x-ptr.x,y-ptr.y)<172;
      const target=near?Math.atan2(ptr.y-y,ptr.x-x):Math.sin(x*.01-y*.009+t*2)*1.12;
      p[1]+=((target-p[0])*.086-p[1]*.23)*dt;p[0]+=p[1]*dt;
      c.strokeStyle=near?'#ff8651':p[0]>.32?'#dfedff':'#628cff';
      const a=Math.cos(p[0])*9,b=Math.sin(p[0])*9;
      c.beginPath();c.moveTo(x-a,y-b);c.lineTo(x+a,y+b);c.stroke()
    });
  }
  function draw(dt){
    c.fillStyle='#101933';c.fillRect(0,0,1008,600);
    if(id===9)field(dt);else if(id===10)globe();else grid(dt)
  }
  function tick(ts){
    if(ts-prev>=32){
      const dt=clamp((ts-prev)/32,0,1.5);prev=ts;t+=dt*.028;draw(dt)
    }
    raf=requestAnimationFrame(tick)
  }
  function reset(){
    cancelAnimationFrame(raf);
    control.textContent=anim?'暂停':'播放';
    if(anim)raf=requestAnimationFrame(tick);
  }
  const prefer=()=>{anim=!motion.matches;reset()};
  motion.addEventListener('change',prefer);
  control.onclick=()=>{anim=!anim;reset()};
  el.onpointermove=e=>{
    const b=el.getBoundingClientRect();
    ptr={x:(e.clientX-b.left)/b.width*1008,y:(e.clientY-b.top)/b.height*600};
  };
  el.onpointerleave=()=>{ptr=null};
  if(id===10){
    const flip=document.createElement('button');flip.className='demo-control alt';flip.textContent='看点云';
    el.parentElement.appendChild(flip);
    flip.onclick=()=>{mode=1-mode;flip.textContent=mode?'看线框':'看点云';draw(0)};
  }
  if(id===11)for(let n=0;n<14;n++)draw(1);
  draw(1);reset();
  return ()=>{cancelAnimationFrame(raf);motion.removeEventListener('change',prefer)};
}
