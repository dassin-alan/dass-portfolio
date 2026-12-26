import {T,PI,tau,rand,one,canvas,texture,mesh,group,rock,ball,cyl,box,beam,cone,post,batch,lamp} from './art.js'
import {foothills,wetRoad} from './foothills.js'
import {height,soil,bank,river} from './terrain.js'
import {places,roads,paved} from './places.js'

// Scalloped skirts on the near firs. The distant forest keeps its simpler cones.
function firBranches(){
  const points=[],n=24
  const edge=Array.from({length:n},(_,i)=>{
    const a=tau*i/n,r=i%2?.78:1+.075*Math.sin(i*4.1)
    return [r*Math.cos(a),-.46+(i%2)*.082+.04*Math.cos(i*1.6),r*Math.sin(a)]
  })
  for(let i=0;i<n;i++){
    const a=edge[i],b=edge[(i+1)%n]
    points.push(0,.5,0,...b,...a, 0,-.31,0,...a,...b)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.computeVertexNormals()
  return geo
}

export function makeGround(scene,blocks){
  const boughs=firBranches()
  const halo=canvas(96),glow=halo.createRadialGradient(48,48,2,48,48,48)
  glow.addColorStop(0,'#ffdf8ee6');glow.addColorStop(.24,'#ffbb4c6b');glow.addColorStop(1,'#ff811300')
  halo.fillStyle=glow;halo.fillRect(0,0,96,96)
  const glowTex=texture(halo)
  const aura=new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const pool=new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const terrain=group(scene),grove=group(scene), meadow=group(scene)
  const res=(location.hash==='#lite'||new URLSearchParams(location.search).has('lite'))?1280:2304
  const c=canvas(res)
  c.scale(res/64,res/64);c.translate(32,32)
  c.fillStyle='#86c355';c.fillRect(-32,-32,64,64)
  const dot=(x,z,r,tint)=>{
    c.fillStyle=tint;c.beginPath();c.arc(x,z,r,0,tau);c.fill()
  }
  function ao(x,z,r,depth=1){
    c.save();c.translate(x,z);c.scale(r,r*depth)
    const grad=c.createRadialGradient(0,0,.1,0,0,1)
    grad.addColorStop(0,'rgba(37,46,37,.66)');grad.addColorStop(.55,'rgba(35,52,26,.27)');grad.addColorStop(1,'rgba(39,51,28,0)')
    dot(0,0,1,grad);c.restore()
  }
  for(let i=0;i<2600;i++)dot(rand(-32,32),rand(-32,32),rand(.08,2.4),one(['#afda631c','#cbe35d21','#52965519','#4d8a4821']))
  // Soft sunlit mown lawn stripes across the village green for handcrafted depth
  c.save();c.rotate(-.18)
  for(let i=-15;i<=15;i++){
    c.fillStyle=i%2?'rgba(255,248,180,.065)':'rgba(34,92,42,.048)'
    c.fillRect(-44,i*2.6,88,1.28)
  }
  c.restore()
  c.lineJoin=c.lineCap='round'
  function lines(width,col){
    c.lineWidth=width;c.strokeStyle=col;roads(c)
    c.beginPath();c.arc(0,2,5.3,0,tau);c.stroke()
  }
  lines(6.6,'#81af51');lines(6.25,'#d7c49c');lines(5.53,'#ad9d80');lines(5.38,'#f6eacd')
  lines(5.07,'#72757c');lines(4.82,'#82838a')
  // Subtle road wear, darker tire lanes & center aggregate warmth
  lines(3.55,'rgba(64,68,78,.16)');lines(2.45,'rgba(130,132,140,.22)')
  lines(1.35,'rgba(68,72,82,.11)')
  // Hand-drawn subtle crosswalk & stop bars + roundabout dressed stone apron
  // Keep intersections clear. Draw the circulating lane above the approaches.
  c.save();c.beginPath();c.rect(-33,-33,66,66)
  c.moveTo(6.4,2);c.arc(0,2,6.4,0,tau)
  for(const x of [-18,18])for(const z of [-12.3,2])c.rect(x-1.8,z-1.8,3.6,3.6)
  c.rect(-1.85,-13.8,3.7,3)
  c.rect(-2.35,9.96,4.7,1.7);c.rect(-2.35,-7.35,4.7,1.7)
  c.clip('evenodd')
  c.lineCap='butt';c.setLineDash([.95,1.1]);lines(.106,'#fff4ce')
  c.restore()
  c.lineCap='butt';c.lineWidth=.106;c.strokeStyle='#fff4ce'
  c.setLineDash([.91,tau*5.3/16-.91]);c.beginPath();c.arc(0,2,5.3,0,tau);c.stroke()
  c.setLineDash([])
  dot(0,2,3.65,'#7f8188')
  dot(0,2,3.38,'rgba(60,64,74,.22)')
  dot(0,2,3.11,'#eee1be');dot(0,2,2.93,'#bda37f');dot(0,2,2.78,'#aad15d')
  // Subtle painted stone curb tick marks around the roundabout outer lip
  for(let i=0;i<36;i++){
    const a=i*tau/36
    c.strokeStyle=i%2?'rgba(98,84,64,.42)':'rgba(255,244,214,.52)'
    c.lineWidth=.14
    c.beginPath();c.arc(0,2,3.02,a,a+tau/42);c.stroke()
  }
  // Inner planter garden bed ring under the DASS letters
  dot(0,2,2.45,'rgba(44,72,30,.24)')
  // Crosswalk stripes with subtle soft border wear
  for(const z of [10.2,-7.1]){
    c.fillStyle='rgba(58,60,68,.18)';c.fillRect(-2.05,z-.12,4.1,1.42)
    c.fillStyle='#fff6d6'
    for(let i=-2;i<=2;i++)c.fillRect(i*.81-.24,z,.48,1.18)
  }
  // Subtle worn stop-bar hints on the bridge approaches
  c.fillStyle='rgba(255,245,212,.58)'
  for(const x of [-18,0,18])c.fillRect(x-2.05,river(x)-4.75,4.1,.16)
  // Soft dirt/stone footpaths linking the riverbanks to the waterwheel, docks & ferry
  const foot=(pts,w=1.15,col='#ccb287')=>{
    c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round'
    c.beginPath();pts.forEach(([px,pz],k)=>k?c.lineTo(px,pz):c.moveTo(px,pz));c.stroke()
  }
  foot([[-10.6,12.8],[-9.2,14.2],[-7.9,15.3]],.95,'#d4b98d')
  foot([[-14.1,13.1],[-13.8,14.8],[-13.55,16.1]],.82,'#cfb285')
  foot([[13.8,14.5],[13.55,16.2]],.86,'#ceb085')
  foot([[20,9],[22.6,12.1],[24.8,15.1]],1.05,'#ccb085')
  // Subtle contact AO around the three bridge abutments on north & south banks
  for(const bx of [-18,0,18]){
    const rz=river(bx)
    for(const sz of [-1,1]){ao(bx,rz+sz*4.1,3.5,.34);ao(bx+3.6,rz+sz*4.3,1.1,.8);ao(bx-3.6,rz+sz*4.3,1.1,.8)}
  }
  // Distinct handcrafted paving for each of the 6 building yards
  places.forEach(({x,z,w,d},idx)=>{
    const extent=z>5?5.4:z>-10?5.8:4.8
    const py=z+d/2+.4
    // Base warm apron + outer curb rim
    c.fillStyle='#c4af88';c.beginPath();c.roundRect(x-w/2-.55,z-d/2-.55,w+1.1,d+1.45,.42);c.fill()
    c.fillStyle='#e1ca9f';c.beginPath();c.roundRect(x-1.25,z+1,2.5,extent-1,.32);c.fill()
    c.fillRect(x-w/2-.4,z-d/2-.4,w+.8,d+1.1)
    if(idx===0){
      // Chalet: warm terracotta & sandstone flagstones
      for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
        c.fillStyle=(i+j)%2?'#d6b384':'#e6cca0'
        c.beginPath();c.roundRect(x+i*.78-.34+(j%2)*.08,py+j*.62-.2, .68,.48,.12);c.fill()
      }
      // Subtle garden soil border beneath front windows
      c.fillStyle='#916c4d';c.fillRect(x-w/2-.2,z+d/2-.08,w*.28,.45);c.fillRect(x+w/2-w*.28+.2,z+d/2-.08,w*.28,.45)
    }else if(idx===1){
      // Observatory: crisp slate-blue laboratory tile plaza (keeps quiz slots readable!)
      c.fillStyle='#d9e2e2';c.fillRect(x-w/2-.32,z-d/2-.32,w+.64,d+1.05)
      c.strokeStyle='rgba(72,108,128,.28)';c.lineWidth=.07
      for(let u=x-w/2;u<=x+w/2;u+=.9){c.beginPath();c.moveTo(u,z+d/2-.2);c.lineTo(u,z+d/2+1.2);c.stroke()}
    }else if(idx===2){
      // Cinema: retro warm cream & coral marquee runner
      c.fillStyle='#d9c49d';c.fillRect(x-w/2-.3,z+d/2-.2,w+.6,1.35)
      c.fillStyle='#c45746';c.fillRect(x-2.1,z+d/2+.05,4.2,.82)
      c.fillStyle='#f6e7c4';c.fillRect(x-1.95,z+d/2+.16,3.9,.6)
    }else if(idx===3){
      // AI Lab: clean concrete panels with cool teal expansion joints
      c.fillStyle='#d2dce0';c.fillRect(x-w/2-.35,z-d/2-.35,w+.7,d+1.15)
      c.strokeStyle='rgba(36,138,142,.28)';c.lineWidth=.08
      for(let u=x-w/2;u<=x+w/2;u+=1.15){c.beginPath();c.moveTo(u,z-d/2-.3);c.lineTo(u,z+d/2+.8);c.stroke()}
      c.beginPath();c.moveTo(x-w/2-.3,z+d/2+.22);c.lineTo(x+w/2+.3,z+d/2+.22);c.stroke()
    }else if(idx===4){
      // Library: classic warm brick courtyard border + herringbone stepping runner
      c.fillStyle='#b86c4d';c.fillRect(x-w/2-.35,z+d/2-.22,w+.7,1.45)
      c.fillStyle='#e8d5b2';c.fillRect(x-w/2-.18,z+d/2-.1,w+.36,1.2)
      for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
        c.fillStyle=(i+j)%2?'#d6be96':'#ceb187'
        c.fillRect(x+i*.46-.2,z+d/2+.1+j*.32,.4,.26)
      }
    }else{
      // Arcade: playful subtle checkered pixel entrance tiles
      for(let j=0;j<4;j++)for(let i=-4;i<=3;i++){
        c.fillStyle=(i+j)%2?'#e7d7b0':'#498c96'
        c.fillRect(x+i*.58,z+d/2-.06+j*.46,.56,.44)
      }
    }
    // Directional contact AO offset slightly toward (+X, -Z) opposite the sun
    for(let k=0;k<3;k++)ao(x+(k-1)*w*.36+.38,z-.28,w*.62,.88)
    ao(x+.45,z-d/2-.15,w*.68,.55)
  })
  // Extend the road to the two marked answer bays. Stagger the slate pavers.
  c.save()
  c.fillStyle='#e7d1a5';c.beginPath();c.roundRect(2.36,11.14,11.84,3.53,.36);c.fill()
  c.fillStyle='#7c888d';c.beginPath();c.roundRect(2.3,11.29,11.75,3.25,.24);c.fill();c.clip()
  for(let i=0;i<17;i++)for(let j=0;j<6;j++){
    c.fillStyle=['#8a989b','#89959d','#949fa4'][(i*5+j*2)%3]
    c.fillRect(1.92+i*.78+(j%2)*.39,11.29+j*.546,.739,.508)
  }
  c.restore()
  const wood='#915634',trim='#ffeaba',pink='#ff958c'
  function fence(x,z,n,angle=0,col=wood){
    const p=group(terrain,x,0,z);p.rotation.y=angle
    for(let k=0;k<=n;k++){
      box(p,col,k*1.15,.47,0,.155,.94,.16)
      box(p,trim,k*1.15,.97,0,.174,.09,.18)
    }
    for(const h of [.34,.72])box(p,col,n*.575,h,0,n*1.15,.125,.11)
    if(Math.abs(z)<26.8&&Math.abs(x)<26.8)blocks.push({x:x+Math.cos(angle)*.575*n,z:z-Math.sin(angle)*.575*n,w:Math.abs(Math.cos(angle))*1.15*n+.18,d:Math.abs(Math.sin(angle))*1.15*n+.18,h:.85})
  }
  function pine(x,z,h,y=0,decoration=false){
    const g=decoration?meadow:grove
    post(g,wood,x,y+.19*h,z,h*.044,h*.38,h*.044)
    const palette=one([['#185f4b','#28804a','#4ba051'],['#154e46','#216e51','#38825b'],['#346c3e','#579944','#87b940'],['#196b50','#348d4d','#5faf4e']])
    for(let k=0;k<3;k++){
      const r=h*(.24-k*.041)
      const t=decoration?cone(g,palette[k],x,y+h*(.412+.185*k),z,r,h*.455,r):
        mesh(g,boughs,palette[k],x,y+h*(.412+.185*k),z,r,h*.46,r)
      t.rotation.y=rand(0,tau)
    }
    if(!decoration){ao(x,z,h*.43);blocks.push({x,z,r:h*.046,h})}
  }
  function oak(x,z,h,col){
    const g=group(grove,x,0,z)
    post(g,wood,0,.28*h,0,.06*h,h*.56,h*.06)
    const pal=col||one([['#6da730','#97c636','#b4d94a'],['#5a9b38','#79bc38','#a2d53f'],['#da6629','#f9952e','#ffc73d']])
    for(const side of [-1,1])beam(g,wood,[0,h*.23,0],[side*h*.19,h*.52,.1],h*.036)
    for(let k=0;k<7;k++){
      const a=k*2.4,r=h*(k===6?.292:rand(.195,.252))
      const m=rock(g,pal[Math.floor(k/3)],k<6?Math.sin(a)*.18*h:0,h*(.55+.043*k),k<6?Math.cos(a)*.18*h:0,r,r*1.09,r)
      m.rotation.set(rand(),rand(),rand())
      // Small shoots catch the light along the outside of each crown.
      if(k===6)continue
      for(let j=0;j<5;j++){
        const angle=a+j*.19-.38,spread=.34+.036*Math.sin(j*4+k)
        const leaf=rock(g,pal[1+(j+k)%2],Math.sin(angle)*h*spread,h*(.54+.043*k+.096*Math.cos(j*4)),Math.cos(angle)*h*spread,h*.029,h*.035,h*.069)
        leaf.rotation.set(-.52,angle,k*.47,'YXZ')
      }
    }
    ao(x,z,h*.56);blocks.push({x,z,r:h*.065,h})
  }
  function bush(x,z,r){
    ao(x,z,r*1.7)
    for(let i=-1;i<=1;i++)rock(grove,one(['#659c25','#7db536','#599631']),x+i*r*.47,r*.44,z+rand(-.14,.14),r*.62,r*rand(.57,.98),r*.61).rotation.y=rand(0,3)
  }
  function boulderCluster(x,z,s=1){
    ao(x+.18,z-.12,s*1.25,.82)
    for(let i=0;i<3;i++){
      const rx=x+(i-1)*.38*s,rz=z+((i%2)-.5)*.28*s,rr=s*(i===1?.44:.29)
      rock(grove,one(['#7c8d91','#95a4a2','#6b7f82']),rx,rr*.48,rz,rr*1.25,rr*.78,rr).rotation.set(rand(),rand(),rand())
    }
    rock(grove,'#609638',x-.26*s,.14*s,z+.22*s,.22*s,.14*s,.2*s)
  }
  const clear=(x,z)=>bank(x,z)>3.6&&!(x>10&&x<16&&z<-10)&&!(x<-9&&z<-21)&&Math.abs(x)>3.35&&Math.abs(z-2)>3.4&&Math.abs(Math.abs(x)-18)>3.32&&Math.abs(z+12.3)>3.3&&Math.abs(Math.abs(z)-23.7)>3.35&&Math.hypot(x,z-2)>8.65&&!places.some(p=>Math.abs(p.x-x)<p.w*.5+1.15&&Math.abs(p.z-z)<p.d*.5+1.6)
  // Deliberate organic boulder & companion shrub clusters framing key vistas (clear of roads/quiz/sightlines)
  for(const [bx,bz,bs] of [[-14.6,13.6,.82],[14.8,14.1,.75],[-14.6,-2.1,.85],[14.6,-1.6,.82],[-14.2,-16.8,.95],[22.6,-11.5,1.1],[-22.8,11.6,.95],[22.8,3.2,.88],[-22.6,-4.2,1.02]]){
    boulderCluster(bx,bz,bs)
  }
  // Companion shorter pines paired beside hero pines to create natural multi-height tree groves (decoration, no road intrusion)
  for(const [x,z,h] of [[-14.8,11.5,5.4],[15,10.7,6.1],[-6.05,6.85,4.65],[6.55,5.9,4.3],[-4.45,-4,3.65],[4.6,-3.2,3.3],[-13.9,-18,7.4],[1.1,-18,5.5],[-15.3,-7.1,5.3],[15.4,-6,5.8],[-15.85,26.5,6.5],[15.85,26.5,5.4]])pine(x,z,h)
  for(const [x,z,h] of [[-14.6,10.2,3.1],[14.8,9.4,3.4],[-14.2,-19.8,4.3],[2.0,-19.1,3.5],[-14.6,-8.6,3.3],[14.6,-7.5,3.5]])pine(x,z,h,0,true)
  oak(-5.4,14,4.1);oak(5.34,14.95,3.7,['#cf5b1e','#f3911a','#ffce30'])
  oak(-15.2,-3.5,3.4);oak(14.35,-2.5,4.3);oak(-11.7,-17.9,4.6)
  for(let i=0;i<100;i++){
    const x=rand(-26,26),z=rand(-26,26)
    if(clear(x,z)&&Math.abs(x)>7&&Math.abs(z)<20)bush(x,z,rand(.34,.86))
  }
  for(const s of [-1,1]){
    for(let i=-26;i<27;i+=2.7){
      if(i<-5||i>6){pine(i,28+rand(-.7,1),rand(3.2,7));pine(i,-28,rand(4,9))}
      if(i<13&&i>-7||s===-1&&i<18)continue
      pine(27.7*s,i,rand(4.1,7.2))
    }
    for(let i=-25;i<=19;i+=7)fence(s*26.99,i,6,-PI/2)
    fence(s<0?-25:3,27.3,19);fence(s<0?-25:3,-27.3,19)
    fence(s<0?-6.33:4.03,22.35,2,0,'#b47646')
    fence(s<0?-15.2:12.9,14.8,2,0,'#ad6435')
    fence(s<0?-8.4:6.1,14.8,2,0,'#ad6435')
    fence(s<0?-15.1:12.8,-2.65,2,0,'#ad6435')
    for(let i=0;i<9;i++)bush(s*rand(4.6,5.82),rand(26.67,27.38),rand(.45,.82))
  }
  function flowers(x,z,r,n){
    for(let i=0;i<n;i++){
      const a=rand(0,tau),w=rand(0,r),u=x+w*Math.cos(a),v=z+w*Math.sin(a),h=rand(.095,.27)
      const col=one([pink,'#ffdb29','#fff9eb','#ffef9a','#ff6750'])
      box(meadow,'#487e2c',u,h*.48,v,.025,h,.022)
      rock(meadow,col,u,h,v,.069,.053,.071)
      if(i%2===0)cone(meadow,'#70a52c',u+.09,.124,v,.057,.24,.051).rotation.z=-.38
    }
  }
  for(let i=0;i<250;i++){
    const x=rand(-27,27),z=rand(-22,25)
    if(clear(x,z))flowers(x,z,rand(.44,1.3),10)
  }
  for(const side of [-1,1])for(let i=0;i<12;i++)flowers(side*3.51,11+i*.34,.43,13)
  for(let i=0;i<3800;i++){
    const x=rand(-27,27),z=rand(-26,28)
    if(clear(x,z))cone(meadow,one(['#c1d646','#94bd36','#6aaf38']),x,.095,z,.052,rand(.12,.33),.064).rotation.z=rand(-.7,.7)
  }
  for(const [x,z] of [[-3.58,11.34],[3.9,10.39],[-3.6,-8],[3.6,-8],[-14.65,5.1],[14.65,5.1],[-14.4,-15.7],[15,-15.7]]){
    const g=group(terrain,x,0,z),metal='#304458'
    cyl(g,metal,0,1.39,0,.063,2.74,.063);cyl(g,metal,0,.27,0,.166,.54,.166)
    cyl(g,metal,0,2.72,0,.23,.13,.23);cyl(g,lamp,0,3,0,.19,.52,.19)
    for(let k=0;k<4;k++)box(g,metal,Math.sin(k*PI/2)*.2,3,Math.cos(k*PI/2)*.2,.035,.51,.035)
    cone(g,metal,0,3.36,0,.33,.35,.33);ball(g,'#d78832',0,3.56,0,.064)
    blocks.push({x,z,r:.105});ao(x,z,.43)
    const glow=new T.Sprite(aura)
    glow.position.set(x,3+height(x,z),z);glow.scale.setScalar(2.4);scene.add(glow)
    const poolLight=mesh(scene,new T.PlaneGeometry(5.6,5.6),pool,x,.04+height(x,z),z)
    poolLight.castShadow=poolLight.receiveShadow=false;poolLight.rotation.x=-PI/2
  }
  const spills=group(scene),haloGeo=new T.PlaneGeometry(1,1)
  function lantern(x,y,z,scale,floor,r){
    const glow=new T.Sprite(aura)
    glow.position.set(x,y,z);glow.scale.setScalar(scale);scene.add(glow)
    mesh(spills,haloGeo,pool,x,floor+.055,z,r,r,1).rotation.x=-PI/2
  }
  for(const x of [-18,0,18])for(const s of [-1,1])for(const d of [-1,1])
    lantern(x+3.07*s,1.61,river(x)+4.16*d,1.58,0,4.06)
  lantern(-8.78,2.05,river(-7.9)-2.77,1.66,0,2.25)
  for(const [x,z] of [[-10.6,10.5],[10.6,11.29],[-4.8,-15.5],[6.4,-15.96],[10.8,-3.44]]){
    for(const s of [-1,1])lantern(x+s*1.03,height(x,z)+1.97,z,1.15,height(x,z),3.25)
  }
  batch(spills,false);spills.children.forEach(o=>o.receiveShadow=false)
  for(const cluster of [meadow,grove,terrain]){
    // Filter after generation to preserve the seed for the rest of the valley.
    for(const obj of [...cluster.children]){
      const p=obj.position
      if((bank(p.x,p.z)<3.04&&Math.abs(p.x)<28)||(cluster===meadow&&paved(p.x,p.z))){
        cluster.remove(obj)
      }else p.y+=height(p.x,p.z)
    }
  }
  for(let i=0;i<500;i++){
    const a=rand(0,tau),d=rand(7.7,34)
    if(Math.sin(a)<-.28&&Math.cos(a)>.46)continue
    const x=Math.sin(a)*(31+d),z=Math.cos(a)*(31+d),y=d*.17
    // Low islands close the gap between the outer forest and the lake.
    if(Math.max(Math.abs(x),Math.abs(z))<33.5)continue
    const base=Math.max(-.46,y-2.9)
    rock(meadow,'#49855a',x,-1.85,z,2.8,base+2.06,2.56)
    pine(x,z,rand(2.1,6.7),base,true)
  }
  const pixels=c.getImageData(0,0,res,res),p=pixels.data
  for(let i=0;i<p.length;i+=4){const v=rand(-9,9);p[i]+=v;p[i+1]+=v;p[i+2]+=v}
  c.putImageData(pixels,0,0)
  // Preserve the fine grid over the riverbanks and climbs. The level terraces
  // only need rows at their boundaries. Keep the UVs in ground coordinates.
  const rows=[-32]
  for(let i=0;i<=200;i++){
    const z=(i-100)*.32
    if((z>=-11.6&&z<=.32)||(z>=14&&z<=24.32))rows.push(z)
  }
  rows.push(32)
  const land=new T.PlaneGeometry(64,64,200,rows.length-1)
  const {position:attr,uv}=land.attributes
  for(let i=0;i<attr.count;i++){
    const z=rows[Math.floor(i/201)]
    attr.setY(i,-z);attr.setZ(i,soil(attr.getX(i),z))
    uv.setY(i,.5-z/64)
  }
  land.computeVertexNormals()
  const plane=mesh(scene,land,new T.MeshLambertMaterial({map:texture(c)}))
  plane.rotation.x=-PI/2;plane.castShadow=false
  box(terrain,'#907961',0,-2.9,0,63.98,2.6,63.98)
  for(let j=0;j<160;j++){
    const u=j*.4-31.8
    for(const side of [-1,1])for(const [x,z] of [[side*31.98,u],[u,side*31.98]]){
      const h=soil(x,z)+1.7
      box(terrain,'#966c48',x,h/2-1.77,z,...(x===u?[.42,h,.03]:[.03,h,.42]))
    }
  }
  batch(terrain);batch(grove);batch(meadow,false)
  const hills=foothills(scene,blocks),wet=wetRoad(plane.material)
  return (n,t,c,trip,low)=>{
    const light=n+trip.dusk*.46
    aura.opacity=.86*light;pool.opacity=.35*light;aura.visible=pool.visible=light>.01
    hills(t,n,c,trip,low);wet(trip.rain,trip.dusk,n)
  }
}
