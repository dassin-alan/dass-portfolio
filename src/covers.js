// Original cover studies, not captures of the products. Draw once per canvas.
function drawCover(canvas,id){
  canvas.width=960;canvas.height=612;
  const c=canvas.getContext('2d',{willReadFrequently:true}),random=randomSource(2206+id);
  function stops(g,colors){colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
  function grad(x0,y0,x1,y1,...colors){return stops(c.createLinearGradient(x0,y0,x1,y1),colors)}
  function radial(x,y,r,...colors){return stops(c.createRadialGradient(x,y,0,x,y,r),colors)}
  function fill(color,x=0,y=0,w=960,h=612){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function ball(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function line(points,color,width=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function atoms(){
    fill(grad(0,0,860,680,'#060c1a','#101e39','#080c18','#16274e'));
    fill(radial(350,260,500,'#33599288','#15234500'));
    for(let i=0;i<100;i++){
      const x=random()*960,y=random()*612,r=3+random()*24;
      ball(x,y,r,radial(x,y,r,'#a6cbff27','#5271d400'));
    }
    const points=[],bonds=[];
    const project=(x,y)=>{
      const u=x*.913+y*.408, v=-x*.408+y*.913;
      const z=.8*v+75*Math.sin((u-40)/230)+13;
      const k=1350/(1350-z);
      return {x:487+u*k,y:301+(v*.734+66*Math.sin((u+150)/270))*k,z,k};
    };
    for(let row=-6;row<=6;row++)for(let col=-7;col<=7;col++)for(let side=0;side<2;side++){
      const x=155*(col*1.5+side)-35,y=155*(row+.5*(col%2))*Math.sqrt(3);
      const point=project(x,y);
      if(point.k>0&&point.k<2)points.push({...point,u:x,v:y,side});
    }
    for(let a of points)if(!a.side)for(let b of points)if(b.side&&Math.hypot(a.u-b.u,a.v-b.v)<156){
      bonds.push({a,b,z:(a.z+b.z)/2-88})
    }
    const items=points.concat(bonds).sort((a,b)=>a.z-b.z);
    for(const p of items){
      if(p.a){
        const {a,b}=p;
        if(Math.max(a.x,b.x)<-80||Math.min(a.x,b.x)>1040||Math.max(a.y,b.y)<-80||Math.min(a.y,b.y)>700)continue;
        const m=(a.k+b.k)*.5,dx=b.x-a.x,dy=b.y-a.y;
        const nx=-dy/Math.hypot(dx,dy)*10*m,ny=dx/Math.hypot(dx,dy)*10*m;
        let g=grad(a.x-nx,a.y-ny,a.x+nx,a.y+ny,'#405eaa','#bedaff','#567ac7','#182a69','#070e2b','#304d83');
        line([[a.x,a.y],[b.x,b.y]],g,m*15);
      } else {
        const {x,y,k,side}=p,r=k*(side?33:44);
        if(x<-r||x>960+r||y<-r||y>612+r)continue;
        const x1=x-r*.36,y1=y-r*.54;
        const g=side?radial(x1,y1,r*1.56,'#ffffff','#c3d9fc','#536b95','#14233e','#0b1c34','#6386c0')
          :radial(x1,y1,r*1.55,'#addfff','#398bff','#1853f4','#082ea7','#040d3d','#205dd4');
        ball(x,y,r,g);
        c.strokeStyle='#a7dbffbb';c.lineWidth=k*1.3;c.stroke();
        c.save();c.translate(x1,y1);c.rotate(-.6);
        c.scale(1,.45);ball(0,0,r*.37,radial(0,0,r*.37,'#ffffff','#e3f9ff90','#ffffff00'));c.restore();
        c.beginPath();c.arc(x,y,r*.915,.14,1.35);c.strokeStyle='#669fff99';c.lineWidth=2*k;c.stroke();
        ball(x+r*.62,y-r*.48,r*.068,'#b5e1ffcc');
      }
    }
    // Depth of field with a sharp diagonal focal plane.
    const focal=c.getImageData(0,0,960,612);
    c.filter='blur(8px)';c.drawImage(canvas,0,0);c.filter='none';
    const soft=c.getImageData(0,0,960,612);
    for(let i=0;i<focal.data.length;i+=4){
      const x=(i/4)%960,y=Math.floor(i/3840);
      const a=clamp((Math.abs(y-270+.23*(x-495))-91)/212);
      for(let j=0;j<3;j++)focal.data[i+j]+=(soft.data[i+j]-focal.data[i+j])*a;
    }
    c.putImageData(focal,0,0);
  }
  function bench(){
    fill(grad(110,40,835,670,'#f0f4ff','#cddafa','#99b3ef'));
    fill(radial(550,155,410,'#ffffffaa','#eff5ff00'));
    c.save();c.translate(503,480);c.scale(1,.3);
    ball(0,0,410,radial(0,0,410,'#1c3cc184','#1938c344','#2f47c600'));c.restore();
    for(let j=0;j<4;j++){
      const y=389-j*68,half=181;
      c.save();c.translate(482,y);c.scale(1,.537);c.rotate(-Math.PI/4);
      function face(color,top,rim,thickness=3){
        c.save();c.translate(-top,top);
        c.beginPath();c.roundRect(-half,-half,2*half,2*half,35);
        c.fillStyle=color;c.fill();c.lineWidth=thickness;c.strokeStyle=rim;c.stroke();
        c.restore();
      }
      const tone=j===3?['#638dffe6','#1c4be7','#2649ff','#2443ce']:['#8eacffcb','#416cfbb8','#1935e4bd','#0f32b7cc'];
      const sides=grad(-160,-160,160,160,'#507cff','#1133bf','#3552fb','#172edc','#416bff','#c5e8ff','#0023c0');
      for(let n=36;n>=1;n-=2)face(sides,n,'#163feb60',1);
      face(grad(-210,-175,200,185,...tone),0,'#d5efff',3);
      c.beginPath();c.roundRect(-half+13,-half+13,half*2-26,half*2-26,26);
      c.strokeStyle='#c9e8ff5a';c.lineWidth=2;c.stroke();
      c.lineCap='round';c.lineJoin='round';
      if(j===3){
        c.shadowColor='#051d9677';c.shadowBlur=14;c.shadowOffsetY=10;
        line([[-64,-63],[-69,37],[129,17]],'#fbfdff',29);
        c.shadowColor='transparent';
        for(let i=0;i<4;i++)ball([130,-130,130,-130][i],[130,130,-130,-130][i],5,'#e3eeffbd');
      }
      c.restore();
    }
  }
  function film(){
    const n=makeNoise(148);
    fill(grad(0,0,0,510,'#273865','#616395','#df8186','#ffac69','#ffe8a7'));
    const starX=564,starY=352;
    fill(radial(starX,starY,432,'#fff8b3','#ff993e91','#f9552900'));
    const img=c.getImageData(0,0,960,460),px=img.data;
    for(let y=0;y<455;y++)for(let x=0;x<960;x++){
      const i=(x+y*960)*4,xx=x+y*.9;
      const base=n(xx*.004,y*.009)*.57+n(xx*.014,y*.028)*.27+n(xx*.05,y*.097)*.12+n(xx*.12,y*.19)*.055;
      const h=base+.16*Math.sin((x+5*y)*.013)+.11-y*.00055;
      const a=clamp(h*7)*.85,rim=clamp(1-h*6);
      const dark=clamp(y/400);
      const col=[66+145*dark+98*rim,53+51*dark+58*rim,83+39*dark+19*rim];
      for(let z=0;z<3;z++)px[i+z]+=(col[z]-px[i+z])*a;
    }
    c.putImageData(img,0,0);ball(starX,starY,37,'#fffada');
    for(let j=0;j<3;j++){
      c.beginPath(); c.moveTo(0,612);
      for(let x=0;x<970;x+=2){
        const slope=Math.abs(x-550)*(.18-j*.035),jag=28*n(x*.012,j*11)+12*n(x*.035,j*9)+5*n(x*.095,j*7);
        c.lineTo(x,437+33*j-slope-jag);
      }
      c.lineTo(960,612);c.fillStyle=['#bf6873','#714867','#423756'][j];c.fill()
    }
    // The town follows the slope, with isolated pinpoints of window light.
    for(let i=0;i<126;i++){
      const x=random()*980-20,y=520-Math.abs(x-560)*.12+random()*48-random()*52;
      const color=random()>.5?'#29263e':'#35314b',bw=18+random()*40;
      fill(color,x,y,bw,200);fill(color,x+5,y-6,bw*.35,20);
      if(random()>.55)fill(color,x+9,y-23,1.5,25);
      for(let z=0;z<14;z++)if(random()>.61)fill('#ffbc76',x+3+Math.floor(random()*(bw-6)/7)*7,y+6+Math.floor(random()*9)*9,4,2.3);
    }
    const fg='#171928';
    function pole(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(.038);
      fill(fg,-7,0,14,660);fill(fg,-53,21,106,6);fill(fg,-42,62,84,5);fill(fg,6,84,26,56);
      for(let i of [-44,-22,22,44]){fill(fg,i-2,7,4,15);fill(fg,i-5,8,10,6)}
      for(let i of [-1,1])line([[i*44,25],[0,54],[i*37,63]],fg,2.5);
      c.restore()
    }
    pole(208,78,1.08);pole(670,350,.49);pole(799,406,.33);
    for(let i of [-43,-21,21,43]){
      c.strokeStyle=fg;c.lineWidth=1.65;c.beginPath();c.moveTo(-10,30+i*2.7);c.quadraticCurveTo(124,137+i*1.2,208+i,90);
      c.quadraticCurveTo(412,311-i*1.3,670+i*.47,355);
      c.quadraticCurveTo(760,404-i*.24,799+i*.28,410);
      c.quadraticCurveTo(893,454,972,426+i*.19);c.stroke();
    }
    c.beginPath();c.moveTo(-2,533);c.lineTo(205,501);c.lineTo(590,581);c.lineTo(960,489);c.lineTo(960,615);c.lineTo(-2,615);c.fillStyle=fg;c.fill();
    for(let i=0;i<78;i++){
      const x=random()*1060-50;
      ball(x,564-Math.abs(560-x)*.11+random()*49,random()*44,fg)
    }
    for(let i=0;i<4;i++){
      const x=720+random()*135,y=94+random()*80;
      line([[x-6,y-3],[x,y],[x+5,y-4]],fg,1.7);
    }
  }
  if(id===0)atoms();else if(id===6)bench();else film();
  const im=c.getImageData(0,0,960,612);
  for(let i=0;i<im.data.length;i+=4){
    const d=(random()-.5)*(id===1?19:9);
    for(let j=0;j<3;j++)im.data[i+j]+=d;
  }
  c.putImageData(im,0,0);
}
