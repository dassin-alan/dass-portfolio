import {T,PI,tau,rand,one,mesh,group,box,ball,beam,cone,cyl,sign,batch,soft,rock,glass,lamp,waterGlass} from './art.js'
import {miniatures} from './landmarks.js'
import {details} from './details.js'
import {height} from './terrain.js'
import {places} from './places.js'
const cream='#ffedcc',white='#fff9e6',dark='#313f52',wood='#924525',oak='#c07638',brick='#d94824',blue='#317bb6',red='#ee5c32',teal='#20898d'
function windowPane(g,x,y,z,w,h,frame=wood,bloom=false){
  box(g,frame,x,y,z,w+.19,h+.18,.13)
  box(g,glass,x,y,z+.08,w,h,.066)
  box(g,cream,x,y,z+.115,.07,h,.07)
  box(g,cream,x,y+h*.1,z+.115,w,.07,.07)
  box(g,frame,x,y-h*.5-.09,z+.09,w+.38,.13,.34)
  if(!bloom)return
  box(g,oak,x,y-h*.5-.14,z+.21,w+.28,.27,.36)
  for(let k=0;k<12;k++){
    const ax=x+rand(-w*.52,w*.52),ay=y-h*.5+rand(-.01,.13)
    ball(g,'#50832a',ax,ay,z+.24,.17,.14,.15)
    ball(g,one(['#ed3223','#ffca21','#ff978d']),ax,ay+.07,z+.34,.085)
  }
}
function door(g,x,z,color=wood){
  box(g,dark,x,1.19,z,1.52,2.38,.16)
  box(g,color,x,1.14,z+.1,1.28,2.25,.1)
  box(g,glass,x,1.65,z+.18,.86,.79,.07)
  for(let k=-1;k<=1;k++)box(g,dark,x+k*.4,.53,z+.16,.044,.96,.026)
  ball(g,'#ffce5c',x+.48,1.05,z+.21,.085)
  for(let k=0;k<2;k++)box(g,'#c7ad91',x,.075+k*.14,z+.48-k*.26,2.05-k*.15,.16,.68)
  for(const i of [-1,1]){
    box(g,dark,x+i*1.03,1.97,z+.14,.21,.56,.24)
    box(g,lamp,x+i*1.03,1.97,z+.19,.15,.38,.24)
  }
}
function peaked(g,w,d,y,h,col,trim){
  const tri=new T.Shape()
  tri.moveTo(-w*.5,0);tri.lineTo(w*.5,0);tri.lineTo(0,h);tri.closePath()
  mesh(g,new T.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}),cream,0,y,-d*.5)
  const a=Math.atan2(h,w*.5),length=Math.hypot(h,w*.5)+.68
  for(let s of [-1,1]){
    const plane=group(g,0,y+h,0)
    plane.rotation.z=-a*s
    box(plane,trim,s*length*.5,0,0,length,.35,d+1.26)
    box(plane,col,s*length*.5,.21,0,length,.17,d+1.17)
    const step=(d+1.17)/13
    for(let j=0;j<=13;j++)box(plane,trim,s*length*.5,.31,(d+1.17)*(j/13-.5),length,.054,.065)
    const tileColors=(col===red?['#c94829','#e1522b','#f16b38','#de4d25']:['#197676','#2b8a83','#297e80','#24888b'])
    for(let j=0;j<13;j++)for(let i=0;i<7;i++){
      const k=(j*17+i*7+i*j)%11
      box(plane,tileColors[k<5?1:k%4],s*length*(i+.5)/7,.304,(d+1.17)*((j+.5)/13-.5),length/7-.012,.043,step-.035).rotation.z=s*.043
    }
    for(const b of [-1,1])box(plane,white,s*length*.5,.025,b*(d*.5+.627),length,.19,.086)
  }
  box(g,col,0,y+h+.23,0,.32,.28,d+1.29)
}
function chalet(g){
  box(g,cream,0,2,0,7.2,4,5.2);box(g,'#b49f84',0,.28,0,7.38,.52,5.32)
  box(g,wood,0,3.35,0,7.26,1.36,5.27)
  for(let i=0;i<8;i++)box(g,i%2?'#ad6034':'#ba6839',0,2.75+i*.18,0,7.29,.16,5.3)
  peaked(g,7.3,5.28,4.06,2.82,red,brick)
  for(const s of [-1,1]){
    for(const z of [-2.5,2.54])box(g,wood,3.53*s,1.45,z,.22,2.9,.27)
    for(let k=-1;k<=1;k++){
      let side=group(g,3.63*s,0,k*1.55)
      side.rotation.y=s*PI/2;windowPane(side,0,1.6,0,.8,1.24)
    }
    windowPane(g,s*2.27,1.58,2.65,1.44,1.34,wood,true)
    for(const t of [-1,1])box(g,teal,s*2.27+t*1.02,1.58,2.69,.31,1.49,.16)
    windowPane(g,s*2.12,3.47,2.66,1.06,.99,cream)
    box(g,wood,s*.98,4.8,2.69,.13,1.52,.13)
    beam(g,wood,[s*2.89,4.08,2.71],[s*1.37,5.31,2.71],.079)
  }
  box(g,wood,0,4.07,2.66,7.23,.19,.16);windowPane(g,0,4.99,2.71,1.12,1.16,wood,true)
  windowPane(g,0,3.5,2.65,1.08,.91,white)
  box(g,wood,0,2.66,2.97,7.44,.18,1.09)
  for(let i=-12;i<=12;i++)box(g,oak,i*.288,3.05,3.43,.14,.74,.13)
  box(g,wood,0,3.44,3.43,7.28,.12,.18)
  door(g,0,2.63,teal)
  box(g,'#9c4a36',-2.03,5.75,-.66,.81,2.3,.81)
  box(g,cream,-2.03,6.92,-.66,.96,.24,.97)
  for(const fx of [-.18,.18])cyl(g,'#b85c38',-2.03+fx,7.14,-.66,.12,.24,.12)
  for(let j=0;j<5;j++)box(g,'#773322',-2.03,6.73-j*.25,-.66,.83,.042,.83)
  // Ridge weathervane arrow + copper rain gutters & downspouts
  cyl(g,dark,0,7.28,.4,.035,.72,.035)
  beam(g,'#d99b38',[-.48,7.58,.4],[.48,7.58,.4],.028)
  cone(g,'#d99b38',.54,7.58,.4,.09,.18,.09).rotation.z=-PI/2
  for(const s of [-1,1]){
    // Side window teal shutters
    for(const z of [-1.55,0,1.55])for(const t of [-1,1])box(g,teal,s*3.66,1.6,z+t*.52,.07,1.28,.22)
    // Corner copper downspouts
    cyl(g,'#a86442',s*3.58,1.95,2.58,.055,3.88,.055)
    cyl(g,'#a86442',s*3.58,1.95,-2.58,.055,3.88,.055)
  }
  // Rear gable window, cellar door & firewood rack tucked under the eaves
  const rearG=group(g);rearG.rotation.y=PI
  windowPane(rearG,0,4.95,2.66,1.02,.96,wood)
  windowPane(rearG,-2.1,1.6,2.65,1.08,1.16,wood)
  windowPane(rearG,2.1,1.6,2.65,1.08,1.16,wood)
  box(g,dark,0,.86,-2.65,1.22,1.56,.18)
  box(g,oak,0,.86,-2.72,1.06,1.42,.1)
  box(g,'#4b3428',-2.2,.08,-2.95,1.5,.16,.52)
  for(let r=0;r<3;r++)for(let k=0;k<5;k++)cyl(g,k%2?'#a96d3c':'#864e2a',-2.72+k*.25+(r%2)*.08,.24+r*.18,-2.96,.09,.44,.09).rotation.x=PI/2
  // Cozy doormat right at front door
  box(g,'#b36c3e',0,.17,3.16,.96,.04,.46)
  for(const s of [-1,1]){
    for(let j=0;j<=6;j++){
      const next=i=>[s*(.04+.557*i),4.14-.245*Math.sin(i*.54),3.41]
      if(j<6)beam(g,wood,next(j),next(j+1),.022)
      const [x,y,z]=next(j)
      if(j||s>0)ball(g,lamp,x,y-.085,z,.071,.093,.071)
    }
    for(let i=0;i<5;i++){
      const u=group(g,2.27*s+(i-2)*.34,2.32,3.23)
      const col=i%2?cream:'#20837a'
      box(u,col,0,0,0,.342,.062,.82).rotation.x=.32
      box(u,col,0,-.212,.383,.342,.16,.06)
      cyl(u,col,0,-.27,.385,.17,.06,.17).rotation.x=PI/2
    }
  }
  for(const x of [-1.65,1.65])for(const t of [-1,1])box(g,oak,x,1.4,3.26+t*.07,.15,2.57,.14)
  // A roadside letterbox.
  box(g,wood,1.62,.62,4.06,.14,1.23,.14)
  soft(g,red,1.62,1.32,4.06,.64,.47,.65)
  box(g,dark,1.62,1.34,4.388,.36,.041,.023)
}
function observatory(g){
  cyl(g,'#c4ced1',0,.42,0,3.32,.85,3.32)
  cyl(g,white,0,1.91,0,3.2,2.98,3.2)
  cyl(g,waterGlass,0,2.76,0,3.22,.88,3.22)
  for(let i=0;i<16;i++){
    const a=(i+.5)*PI/8
    box(g,cream,3.17*Math.sin(a),2.76,3.17*Math.cos(a),.13,.91,.14).rotation.y=a
  }
  for(let h of [2.25,3.4])cyl(g,blue,0,h,0,3.31,.17,3.31)
  cyl(g,dark,0,3.61,0,3.04,.22,3.04)
  mesh(g,new T.SphereGeometry(2.89,36,18,0,tau,0,PI/2),blue,0,3.7,0)
  const rib=new T.TorusGeometry(2.89,.035,6,28,PI)
  for(let i=0;i<10;i++){
    const r=mesh(g,rib,'#63adc9',0,3.7,0)
    r.rotation.y=i*PI/10
  }
  // Equatorial shutter seam rib & riveted cupola collar accents
  const slit=mesh(g,new T.TorusGeometry(2.94,.068,6,20,PI*.82),dark,0,3.7,0)
  slit.rotation.y=-.98+PI/2
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(g,dark,Math.sin(a)*3.29,1.05,Math.cos(a)*3.29,.34,.22,.16).rotation.y=a
    // Warm porthole lab windows on sides and rear (skip front doorway & rear annex)
    if(i!==0&&i!==1&&i!==4&&i!==7){
      const px=Math.sin(a)*3.22,pz=Math.cos(a)*3.22
      const ph=group(g,px,1.45,pz);ph.rotation.y=a
      cyl(ph,dark,0,0,0,.44,.12,.44).rotation.x=PI/2
      cyl(ph,lamp,0,0,.05,.32,.08,.32).rotation.x=PI/2
    }
  }
  // Rear instrument service annex with cooling pipe & gauge dial
  box(g,cream,0,1.15,-3.18,2.1,2.22,1.18)
  box(g,blue,0,2.32,-3.2,2.26,.16,1.32)
  cyl(g,dark,.65,1.2,-3.8,.22,.08,.22).rotation.x=PI/2
  cyl(g,white,.65,1.2,-3.84,.16,.05,.16).rotation.x=PI/2
  for(const sx of [-.62,-.36])cyl(g,'#8aa0ad',sx,1.65,-3.8,.055,1.25,.055)
  // Roofside copper anemometer mast on entrance canopy corner (clear of spinning molecule)
  cyl(g,dark,1.52,3.15,3.62,.038,.82,.038)
  for(let k=0;k<3;k++){
    const a=k*tau/3
    beam(g,'#d99b38',[1.52,3.52,3.62],[1.52+Math.cos(a)*.28,3.52,3.62+Math.sin(a)*.28],.018)
    ball(g,red,1.52+Math.cos(a)*.3,3.52,3.62+Math.sin(a)*.3,.05)
  }
  for(let j=0;j<32;j++){
    const a=j*PI/16
    const rail=k=>[Math.sin(k*PI/16)*3.26,3.94,Math.cos(k*PI/16)*3.26]
    beam(g,cream,rail(j),rail(j+1),.035)
    if(j%2===0)box(g,dark,Math.sin(a)*3.26,3.675,Math.cos(a)*3.26,.054,.57,.054)
    if(j%4===0)ball(g,lamp,...rail(j),.09)
  }
  const turret=group(g,0,3.79,0);turret.rotation.y=-.98
  const scope=group(turret,0,0,0);scope.rotation.x=PI/2-.71
  for(const [y,r,h,col] of [[2.85,.87,1.48,dark],[3.68,.68,1.83,white],[4.49,.8,.48,blue],[4.78,.84,.17,dark],[4.9,.68,.13,waterGlass],[3.92,.71,.18,'#eb892a']])cyl(scope,col,0,y,0,r,h,r)
  box(g,cream,0,1.24,2.85,3.35,2.48,1.23)
  door(g,0,3.43,blue)
  box(g,blue,0,2.63,3.22,3.74,.26,1.61)
  for(const s of [-1,1]){
    box(g,white,s*1.45,1.3,3.82,.19,2.57,.2)
    box(g,blue,s*1.45,.26,3.82,.28,.52,.28)
  }
  sign(g,'MAT PILOT',0,2.6,4.042,2.9,.48,'#155984')
}
function cinema(g){
  box(g,dark,0,3.24,0,7.44,4.26,.36)
  for(const s of [-1,1]){
    box(g,brick,3.55*s,2.8,0,.3,5.6,.51)
    beam(g,wood,[s*3.55,3.65,-.1],[s*3.55,.15,-2.35],.13)
    box(g,cream,0,3.26+s*1.93,.15,7.1,.15,.16)
  }
  box(g,red,0,5.52,0,7.76,.32,.87)
  // Art-deco stepped marquee crown fin + vertical side light bars
  box(g,cream,0,6.44,0,4.72,.14,.42)
  box(g,red,0,6.59,0,2.55,.18,.34)
  for(const s of [-1,1]){
    for(let k=0;k<5;k++)ball(g,lamp,s*3.55,1.75+k*.75,.32,.062)
  }
  sign(g,'D R I V E   I N',0,5.99,0,4.42,.8,'#ca3b31',cream)
  // Rear projection booth hut, steel X-bracing & service ladder up left pylon
  box(g,cream,0,1.25,-1.28,2.85,2.42,1.68)
  box(g,red,0,2.52,-1.3,3.12,.18,1.94)
  box(g,dark,-.65,1.52,-2.15,.58,.46,.08)
  box(g,lamp,-.65,1.52,-2.18,.4,.28,.06)
  box(g,teal,.75,.95,-2.14,.86,1.78,.1)
  ball(g,'#ffcf5c',1.02,.92,-2.21,.05)
  for(const s of [-1,1]){
    beam(g,dark,[s*3.52,3.4,-.2],[s*1.55,.35,-1.8],.065)
    beam(g,dark,[s*3.52,.4,-.2],[s*1.55,2.3,-1.8],.065)
  }
  // Vertical maintenance ladder climbing the outer left pillar
  for(const z of [-.14,.14])cyl(g,dark,-3.84,2.6,z,.028,4.6,.028)
  for(let r=0;r<11;r++)box(g,dark,-3.84,.65+r*.4,0,.04,.04,.3)
  // Vintage drive-in speaker posts tucked outside the screen sightline
  for(const s of [-1,1]){
    cyl(g,dark,s*4.18,.72,.92,.045,1.44,.045)
    box(g,'#8aa0ad',s*4.18,1.45,.92,.26,.34,.14)
    box(g,dark,s*4.18,1.47,.99,.18,.18,.04)
  }
  for(let i=-10;i<=10;i++)ball(g,lamp,i*.35,5.34,.52,.077)
  for(const s of [-1,1]){
    const reel=group(g,s*2.83,5.96,0);reel.rotation.x=PI/2
    cyl(reel,dark,0,0,0,.55,.3,.55)
    for(let i=0;i<6;i++)cyl(reel,white,Math.sin(i*PI/3)*.32,.16,Math.cos(i*PI/3)*.32,.104,.1,.104)
  }
  sign(g,'等一下 · 山谷缆车',0,.83,.11,4.5,.6,'#582728',cream,86)
  for(const s of [-1,1]){
    box(g,wood,3.7*s,1.8,2.36,.12,3.6,.12)
    for(let k=0;k<6;k++){
      const pos=j=>[3.7*s,4.5-j*.16-.24*Math.sin(j*.52),j*.39]
      beam(g,dark,pos(k),pos(k+1),.027)
      ball(g,lamp,...pos(k+1),.096)
    }
  }
}
function computer(g){
  for(let i=0;i<2;i++){
    const f=group(g,i?-.38:0,i*2.54,0)
    soft(f,white,0,1.32,0,7-i*.55,2.58,4.98)
    soft(f,glass,0,1.32,0,7.04-i*.55,1.45,5.02)
    for(let k=-2;k<=2;k++)box(f,teal,k*1.24,1.32,2.49,.11,1.45,.1)
    soft(f,teal,0,2.46,0,7.12-i*.55,.18,5.08)
  }
  door(g,0,2.59,teal)
  sign(g,'AI LAB',0,3.89,2.54,3.66,1.2,'#153953','#86ffff')
  const dish=group(g,-1,5.65,0);dish.rotation.z=-.68
  mesh(dish,new T.SphereGeometry(1.5,20,10,0,tau,PI*.62,PI*.38),cream,0,1,0)
  cyl(g,teal,-1,5.54,0,.25,1.1,.25);cyl(dish,dark,0,.14,0,.08,1.52,.08)
  ball(dish,red,0,.92,0,.17)
  // Roof HVAC units, tilted solar panels & fiber conduit linking dish
  box(g,'#cbd6da',1.48,5.32,-.95,1.55,.52,1.18)
  for(const ox of [1.1,1.86])cyl(g,dark,ox,5.6,-.95,.28,.06,.28)
  const solar=group(g,1.45,5.35,1.02);solar.rotation.x=.32
  box(solar,dark,0,0,0,1.9,.08,1.12)
  for(let i=-1;i<=1;i++)box(solar,'#256c96',i*.59,.05,0,.52,.04,1)
  for(let i=-2;i<=2;i++)box(solar,'#70a8bc',0,.072,i*.18,1.72,.008,.014)
  for(const sx of [-.68,.68])box(g,dark,1.45+sx,5.22,.82,.076,.38,.076)
  beam(g,teal,[-1,5.25,0],[.85,5.25,-.65],.065)
  cyl(g,lamp,-2.9,5.55,-1.6,.08,.18,.08)
  // Vertical anodized corner fins + glowing server-rack LED louvers on sides & rear
  for(const s of [-1,1]){
    box(g,teal,s*3.42,1.32,2.42,.16,2.52,.18)
    box(g,teal,s*3.42,1.32,-2.42,.16,2.52,.18)
    for(let row=0;row<4;row++)box(g,row%2?lamp:'#46ffe3',s*3.54,.72+row*.36,-.45,.04,.07,.88)
  }
  box(g,dark,0,1.12,-2.52,1.25,2.14,.14)
  box(g,teal,0,1.12,-2.58,1.04,1.98,.08)
  for(const ox of [-1.85,1.85])for(let row=0;row<4;row++)box(g,row%2?lamp:'#46ffe3',ox,.78+row*.34,-2.53,.72,.07,.04)
}
function library(g){
  box(g,cream,0,2.31,0,8.2,4.56,5.22)
  peaked(g,8.2,5.22,4.55,1.52,teal,'#22666d')
  for(const x of [-3,-1.7,1.7,3])for(const y of [1.45,3.47])windowPane(g,x,y,2.65,.8,1.25)
  const rear=group(g);rear.rotation.y=PI
  for(const x of [-3,-1.5,0,1.5,3])for(const y of [1.36,3.37])windowPane(rear,x,y,2.65,.88,1.32,teal)
  for(const s of [-1,1]){
    const side=group(g,s*4.12,0,0);side.rotation.y=s*PI/2
    for(const y of [1.36,3.37])for(const pos of [-1.48,0,1.48])windowPane(side,pos,y,0,.88,1.32,teal)
  }
  box(g,'#ebc997',0,3.68,1.2,2.78,7.39,3.39)
  box(g,cream,0,6.1,1.29,2.94,2.56,3.4)
  const spire=mesh(g,new T.ConeGeometry(2.78,2.87,4),'#284858',0,8.9,1.31)
  spire.rotation.y=PI/4
  box(g,teal,0,7.36,1.32,3.64,.23,3.76)
  for(const sx of [-1,1])for(const sz of [-1,1])
    beam(g,'#498386',[sx*1.96,7.47,1.31+sz*1.96],[0,10.335,1.31],.04)
  // The gable extends to z=3.28. Project the clock beyond it, including its lower rim.
  const clock=group(g,0,6.26,3.34)
  for(const [r,z,m,d] of [[1.05,-.17,dark,.45],[.96,.08,'#dfa652',.11],[.86,.15,white,.07]])
    cyl(clock,m,0,0,z,r,d,r).rotation.x=PI/2
  for(let i=0;i<12;i++)box(clock,dark,.73*Math.cos(i*PI/6),.73*Math.sin(i*PI/6),.2,i%3?.1:.17,.05,.036).rotation.z=i*PI/6
  beam(clock,dark,[0,0,.23],[-.4,.31,.23],.045)
  beam(clock,dark,[0,0,.24],[.57,.28,.24],.034)
  ball(clock,'#bb6933',0,0,.265,.083)
  // Golden steeple spire finial + dual stepped wing chimneys + corner quoins
  cyl(g,'#d99b38',0,10.35,1.31,.055,.86,.055)
  ball(g,'#f4b942',0,10.82,1.31,.11)
  for(const sx of [-2.85,2.85]){
    box(g,'#9c4a36',sx,5.48,-.75,.68,1.52,.68)
    box(g,cream,sx,6.28,-.75,.82,.16,.82)
    cyl(g,'#b85c38',sx,6.46,-.75,.11,.24,.11)
  }
  for(const sx of [-4.08,4.08])for(const sz of [-2.58,2.58])for(let q=0;q<6;q++){
    box(g,'#e5c997',sx,.45+q*.72,sz,.28,.34,.28)
  }
  // Rear terrace entry door & warm sconce lamp facing the north ridge
  box(g,dark,0,1.02,-2.66,1.34,1.98,.16)
  box(g,teal,0,.98,-2.72,1.12,1.84,.08)
  box(g,lamp,-.95,1.72,-2.74,.14,.28,.16);box(g,lamp,.95,1.72,-2.74,.14,.28,.16)
  sign(g,'LIBRARY',0,3.33,2.92,2.56,.59,'#227476');door(g,0,2.91)
}
function arcade(g){
  box(g,'#f5be4b',0,2.33,0,7,4.65,4.82)
  for(const s of [-1,1]){
    box(g,teal,s*3.35,2.34,0,.4,4.61,5.01)
    windowPane(g,s*2.11,1.55,2.44,1.34,1.65,dark)
  }
  const rear=group(g);rear.rotation.y=PI
  for(const x of [-2.3,2.3])windowPane(rear,x,1.9,2.44,1.48,1.85,dark)
  sign(rear,'PLAYGROUND',0,3.74,2.44,5,.85,'#243056','#ffe161')
  door(g,0,2.42,'#e04f26')
  box(g,dark,0,3.63,2.52,6.92,1.59,.53)
  for(let i=-7;i<=7;i++)for(const y of [2.95,4.32])ball(g,lamp,i*.435,y,2.81,.064)
  for(const s of [-1,1])for(let k=0;k<8;k++){
    box(g,k%2?'#ef4e27':cream,2.12*s+(k-3.5)*.272,2.55,2.91,.273,.13,1.03).rotation.x=.26
  }
  sign(g,'A R C A D E',0,3.66,2.801,6.38,1.2,'#243056','#ffe161')
  box(g,red,0,4.64,0,7.44,.24,5.2)
  // Roof AC unit, neon parapet band & pixel-coin antenna mast
  box(g,'#cad4d8',-2.2,5.05,-1.15,1.12,.58,.96)
  for(let i=-2;i<=2;i++)box(g,dark,-2.2,5.05+i*.083,-.658,.83,.04,.03)
  cyl(g,dark,-2.2,5.36,-1.15,.37,.06,.37)
  for(let i=0;i<3;i++)box(g,'#a7bbc1',-2.2,5.401,-1.15,.61,.032,.09).rotation.y=i*PI/3
  for(const sx of [-1,1])box(g,'#bb4227',3.59*sx,4.81,0,.2,.18,5.1)
  for(const sz of [-1,1])box(g,'#bb4227',0,4.81,2.48*sz,7.3,.18,.16)
  for(const x of [-1.03,1.03])box(g,dark,x,4.88,1.6,.18,.32,.22)
  box(g,dark,0,4.96,1.6,2.45,.14,.55)
  cyl(g,dark,2.45,5.38,-1.1,.05,1.25,.05)
  ball(g,lamp,2.45,6.08,-1.1,.15)
  for(const s of [-1,1]){
    // Side retro stripes & chunky 3D pixel heart relief
    box(g,red,s*3.52,2.95,0,.09,.28,4.65)
    box(g,cream,s*3.52,2.65,0,.09,.2,4.65)
    const heart=['01010','11111','11111','01110','00100']
    heart.forEach((row,ry)=>[...row].forEach((b,rx)=>{if(+b)box(g,'#ff4f5a',s*3.57,2.1-ry*.22,(rx-2)*.22,.08,.2,.2)}))
  }
  // Rear service alley door with mini striped awning & soda crate stack
  box(g,dark,0,1.02,-2.48,1.18,1.98,.16)
  box(g,red,0,.98,-2.54,.98,1.84,.08)
  for(let k=0;k<5;k++)box(g,k%2?cream:teal,(k-2)*.28,2.15,-2.72,.28,.08,.56).rotation.x=.22
  box(g,red,1.15,.26,-2.76,.48,.46,.42);box(g,teal,1.15,.68,-2.76,.44,.38,.38)
  const sprite=['0100010','1111111','1011101','0111110','0100010']
  sprite.forEach((line,i)=>[...line].forEach((b,j)=>{if(+b)box(g,teal,(j-3)*.31,6.11-i*.31,1.6,.32,.31,.48)}))
}
function wordmark(g){
  const text=group(g,-2.87,.48,3.14)
  const D=new T.Shape()
  D.moveTo(0,0);D.lineTo(0,1.66);D.lineTo(.65,1.66);D.bezierCurveTo(1.8,1.66,1.8,0,.65,0);D.closePath()
  const hole=new T.Path();hole.moveTo(.38,.36);hole.lineTo(.59,.36);hole.bezierCurveTo(1.23,.36,1.23,1.3,.59,1.3);hole.lineTo(.38,1.3);hole.closePath();D.holes.push(hole)
  const A=new T.Shape();A.moveTo(0,0);A.lineTo(.54,1.66);A.lineTo(.98,1.66);A.lineTo(1.54,0);A.lineTo(1.11,0);A.lineTo(1.01,.34);A.lineTo(.5,.34);A.lineTo(.4,0);A.closePath()
  const cut=new T.Path();cut.moveTo(.59,.65);cut.lineTo(.94,.65);cut.lineTo(.76,1.25);cut.closePath();A.holes.push(cut)
  const S=new T.Shape();S.moveTo(1.24,1.36);S.bezierCurveTo(.9,1.92,0,1.74,0,1.18);S.bezierCurveTo(0,.54,.91,.77,.91,.46);S.bezierCurveTo(.91,.25,.5,.23,.27,.53);S.lineTo(-.01,.28);S.bezierCurveTo(.38,-.25,1.31,-.08,1.31,.48);S.bezierCurveTo(1.31,1.12,.4,.94,.4,1.2);S.bezierCurveTo(.4,1.41,.78,1.4,.98,1.15);S.closePath()
  for(const [shape,x] of [[D,0],[A,1.36],[S,2.97],[S,4.42]]){
    mesh(text,new T.ExtrudeGeometry(shape,{depth:.33,bevelSegments:2,bevelSize:.036,bevelThickness:.035}),white,x,0,0)
  }
  box(g,wood,0,.36,3.25,5.94,.22,.51)
  for(const s of [-1,1])box(g,oak,s*1.95,.18,3.25,.26,.36,.31)
}
export function village(scene,blocks,renderer){
  const g=group(scene)
  places.forEach((p,i)=>{
    const house=group(g,p.x,0,p.z)
    ;[chalet,observatory,cinema,computer,library,arcade][i](house)
    blocks.push({x:p.x,z:p.z,w:p.w,d:p.d})
  })
  details(g.children)
  const portraits=miniatures(renderer,g.children)
  g.children.forEach((house,i)=>{
    const p=places[i],floor=height(p.x,p.z)
    house.position.y=floor
    if(floor>0){
      box(house,'#92795f',0,-.85,0,p.w+.14,1.7,p.d+.18)
      // Clean dressed stone coping rim where elevated buildings meet the earth plinth
      box(house,'#cfc2a6',0,.03,0,p.w+.38,.12,p.d+.42)
    }
  })
  const center=group(g,0,0,2)
  cyl(center,'#cdb080',0,.09,0,3.04,.18,3.04);cyl(center,'#7eb437',0,.175,0,2.9,.08,2.9)
  // Six warm glowing bollards ringing the DASS roundabout centerpiece
  for(let i=0;i<6;i++){
    const a=i*PI/3+PI/6,bx=Math.sin(a)*2.74,bz=Math.cos(a)*2.74
    cyl(center,dark,bx,.38,bz,.09,.44,.09)
    ball(center,lamp,bx,.65,bz,.085)
  }
  blocks.push({x:0,z:2,r:3})
  for(let i=0;i<42;i++){
    const a=rand(0,tau),r=rand(.2,2.26)
    rock(center,one(['#41812d','#91ba39','#61a33a']),r*Math.cos(a),.34,r*Math.sin(a)-.78,.48,rand(.28,.61),.54)
  }
  for(const [x,y,z] of [[0,3.65,-.74],[-1.16,2.49,-.13],[1.28,2.22,.06]]){
    for(let i=0;i<3;i++)cone(center,['#196843','#308047','#4f9b3d'][i],x,y*(.42+i*.207),z,y*(.27-i*.04),y*.59,y*(.27-i*.04))
  }
  wordmark(g)
  batch(g)
  return portraits
}
