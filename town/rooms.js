import {T,PI,tau,vec,group,mesh,box,soft,ball,rock,cyl,cone,beam,paint,glass,lamp,waterGlass,canvas,texture,batch} from './art.js'
import {footprint} from './walk.js'

const ASPECT=1.6

// Shared toy-model palette echoing village.js / details.js / places.js
const C={
  cream:'#ffedcc',white:'#fff9ec',dark:'#2d3b4e',slate:'#41536a',
  wood:'#924525',oak:'#c07638',oakL:'#d69558',oakD:'#6e3a20',
  brick:'#d94824',red:'#e25634',coral:'#f06c55',
  teal:'#1f8584',tealL:'#38b9ae',mint:'#46e6cc',
  blue:'#2e79bf',sky:'#68a7e0',indigo:'#6a5bc7',
  amber:'#f2b33d',gold:'#e8a63c',yellow:'#ffda54',
  sage:'#7aa352',leaf:'#528730',terracotta:'#c45a3a',
  stone:'#b9c4c6',stoneD:'#7f8f94',plum:'#7c5fb1'
}

// Track ONLY resources allocated inside makeRoom so art.js shared cache stays intact.
function makeTracker(){
  const geos=new Set(),mats=new Set(),texs=new Set(),insts=new Set(),lights=new Set()
  return {
    geo:g=>(geos.add(g),g),
    mat:m=>(mats.add(m),m),
    tex:t=>(texs.add(t),t),
    light:l=>(lights.add(l),l),
    makeTex(ctx){
      const t=texture(ctx)
      t.generateMipmaps=true
      texs.add(t)
      return t
    },
    captureInstanced(root){
      root.traverse(o=>{if(o.isInstancedMesh)insts.add(o)})
      return root
    },
    dispose(){
      for(const im of insts)im.dispose?.()
      for(const g of geos)g.dispose?.()
      for(const m of mats)m.dispose?.()
      for(const t of texs)t.dispose?.()
      for(const l of lights){l.shadow?.dispose?.();l.dispose?.()}
      insts.clear();geos.clear();mats.clear();texs.clear();lights.clear()
    }
  }
}

function ownedMat(tk,Type,params){return tk.mat(new Type(params))}
function lambertTex(tk,ctx,extra={}){
  const map=tk.makeTex(ctx)
  return ownedMat(tk,T.MeshLambertMaterial,{map,...extra})
}
function basicTex(tk,ctx,extra={}){
  const map=tk.makeTex(ctx)
  return ownedMat(tk,T.MeshBasicMaterial,{map,...extra})
}
function glowMat(tk,color,emissive,intensity=.55,extra={}){
  return ownedMat(tk,T.MeshLambertMaterial,{color,emissive,emissiveIntensity:intensity,...extra})
}
function planeMesh(parent,tk,w,h,mat,x=0,y=0,z=0,shadow=false){
  const m=mesh(parent,tk.geo(new T.PlaneGeometry(w,h)),mat,x,y,z)
  m.castShadow=false;m.receiveShadow=shadow
  return m
}
function flatShadow(parent,tk,w,d,x=0,y=.012,z=0,opacity=.22){
  const ctx=canvas(128,128)
  const g=ctx.createRadialGradient(64,64,6,64,64,62)
  g.addColorStop(0,'rgba(44,28,24,.88)')
  g.addColorStop(.55,'rgba(44,28,24,.36)')
  g.addColorStop(1,'rgba(44,28,24,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const mat=basicTex(tk,ctx,{transparent:true,opacity,depthWrite:false})
  const m=planeMesh(parent,tk,w,d,mat,x,y,z,false)
  m.rotation.x=-PI/2
  return m
}
function finalizeStatic(root,tk,cast=true){
  batch(root,cast)
  return tk.captureInstanced(root)
}

function setupLighting(scene,tk,{bg,hemiSky,hemiGround,hemiInt,keyColor,keyInt,keyPos,rimColor,rimInt,rimPos,fillColor,fillInt}){
  scene.background=new T.Color(bg)
  const hemi=tk.light(new T.HemisphereLight(hemiSky,hemiGround,hemiInt))
  const key=tk.light(new T.DirectionalLight(keyColor,keyInt))
  key.position.set(...keyPos)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  key.shadow.camera.left=-7.2;key.shadow.camera.right=7.2
  key.shadow.camera.top=7.2;key.shadow.camera.bottom=-6.2
  key.shadow.camera.near=1;key.shadow.camera.far=32
  key.shadow.bias=-.0005;key.shadow.normalBias=.035
  const rim=tk.light(new T.DirectionalLight(rimColor,rimInt))
  rim.position.set(...(rimPos||[-9,6,8]))
  scene.add(hemi,key,rim)
  if(fillColor){
    const fill=tk.light(new T.DirectionalLight(fillColor,fillInt||.35))
    fill.position.set(1,5,11)
    scene.add(fill)
  }
  return {key,hemi,rim}
}

// Fit OrthographicCamera to exact projected bounds of the whole room at ASPECT=1.6
function makeOrthoCamera(targetArr,dirArr,bMin,bMax,pad=1.11,biasX=0,biasY=0){
  const target=vec(...targetArr)
  const pos=vec(...dirArr).add(target)
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,90)
  cam.position.copy(pos)
  cam.lookAt(target)
  cam.updateMatrixWorld(true)
  const inv=cam.matrixWorldInverse.clone()
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
  const p=vec()
  for(const x of [bMin[0],bMax[0]])for(const y of [bMin[1],bMax[1]])for(const z of [bMin[2],bMax[2]]){
    p.set(x,y,z).applyMatrix4(inv)
    if(p.x<minX)minX=p.x;if(p.x>maxX)maxX=p.x
    if(p.y<minY)minY=p.y;if(p.y>maxY)maxY=p.y
  }
  const cx=(minX+maxX)/2+biasX,cy=(minY+maxY)/2+biasY
  const spanX=(maxX-minX)*pad,spanY=(maxY-minY)*pad
  const h=Math.max(spanY,spanX/ASPECT),w=h*ASPECT
  cam.left=cx-w/2;cam.right=cx+w/2;cam.top=cy+h/2;cam.bottom=cy-h/2
  cam.updateProjectionMatrix()
  return cam
}

// Soft diegetic focus beacon (floor halo + subtle hovering gem diamond)
function createBeacon(parent,tk,key,x,y,z,color,radius=.68,withGem=true){
  const ringMat=ownedMat(tk,T.MeshBasicMaterial,{color,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide})
  const ring=mesh(parent,tk.geo(new T.RingGeometry(radius*.78,radius,28)),ringMat,x,y+.025,z)
  ring.rotation.x=-PI/2;ring.castShadow=ring.receiveShadow=false
  const outerMat=ownedMat(tk,T.MeshBasicMaterial,{color:'#fffdf5',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
  const outer=mesh(parent,tk.geo(new T.RingGeometry(radius*1.02,radius*1.12,28)),outerMat,x,y+.028,z)
  outer.rotation.x=-PI/2;outer.castShadow=outer.receiveShadow=false
  let gem=null,gemMat=null
  if(withGem){
    gemMat=glowMat(tk,color,color,.45,{transparent:true,opacity:.78})
    gem=mesh(parent,tk.geo(new T.OctahedronGeometry(.13,0)),gemMat,x,y+1.2,z)
    gem.castShadow=gem.receiveShadow=false
  }
  return {
    key,
    update(t,active){
      const pulse=.5+.5*Math.sin(t*3.2+x)
      const hit=active===key?1:0
      ringMat.opacity=hit?.82:.14+.09*pulse
      outerMat.opacity=hit?.68:.05+.05*pulse
      const s=hit?1.08+.06*Math.sin(t*5.6):1+.03*pulse
      ring.scale.setScalar(s)
      outer.scale.setScalar(hit?1.16+.09*Math.sin(t*5.6):1)
      if(gem){
        gem.visible=true
        gem.position.y=y+1.35+.09*Math.sin(t*2.6+z)+(hit?.16:0)
        gem.rotation.y=t*(hit?2.4:.9)
        gem.scale.setScalar(hit?1.32:.62)
        gemMat.emissiveIntensity=hit?.95:.32
        gemMat.opacity=hit?.96:.42
      }
    }
  }
}

// Tracked soft cutaway shell: plinth slab + floor + left (-X) and back (-Z) thick walls
function buildShell(scene,tk,{w=8.2,d=6.6,h=4.0,thick=.36,plinthH=.58,plinth='#8e735a',trim='#d6be9c',wall='#fff1d8',wallLeft,wainscot='#b86d3c',cap='#7b4225',baseboard='#7b4225',floorCtx,floorColor}){
  const shell=group(scene)
  // Chunky diorama foundation slab with coping lip
  box(shell,plinth,0,-plinthH/2-.06,0,w+.32,plinthH,d+.32)
  box(shell,trim,0,-.06,0,w+.46,.14,d+.46)
  // Floor top at y=0
  if(floorCtx){
    const fm=lambertTex(tk,floorCtx)
    const f=planeMesh(shell,tk,w,d,fm,0,.003,0,true)
    f.rotation.x=-PI/2
  }else{
    box(shell,floorColor||'#cb8c52',0,-.02,0,w,.04,d)
  }
  const backW=w+thick,leftD=d+thick
  // Back wall (-Z)
  box(shell,wall,0,h/2,-d/2-thick/2,w,h,thick)
  // Left wall (-X)
  box(shell,wallLeft||wall,-w/2-thick/2,h/2,-thick/2,thick,h,leftD)
  // Corner seam post
  box(shell,trim,-w/2-thick/2,h/2,-d/2-thick/2,thick+.04,h+.02,thick+.04)
  // Wainscoting band
  if(wainscot){
    box(shell,wainscot,0,.54,-d/2+.02,w-.02,1.08,.06)
    box(shell,wainscot,-w/2+.02,.54,0,.06,1.08,d-.02)
    box(shell,baseboard,0,1.09,-d/2+.035,w-.02,.09,.09)
    box(shell,baseboard,-w/2+.035,1.09,0,.09,.09,d-.02)
  }
  // Low baseboard
  box(shell,baseboard,0,.08,-d/2+.045,w-.02,.16,.07)
  box(shell,baseboard,-w/2+.045,.08,0,.07,.16,d-.02)
  // Clean cutaway wall caps on top & front/right exposed edges
  box(shell,cap,0,h+.06,-d/2-thick/2,w+.08,.12,thick+.1)
  box(shell,cap,-w/2-thick/2,h+.06,-thick/2,thick+.1,.12,leftD+.08)
  box(shell,cap,w/2+.03,h/2,-d/2-thick/2,.08,h+.12,thick+.1)
  box(shell,cap,-w/2-thick/2,h/2,d/2+.03,thick+.1,h+.12,.08)
  // Subtle rounded trim dots along cutaway floor lip for toy-model polish
  box(shell,baseboard,0,-.15,d/2+.22,w+.42,.08,.06)
  box(shell,baseboard,w/2+.22,-.15,0,.06,.08,d+.42)
  return shell
}

function makeWoodFloorCtx(cols=['#cb8c52','#bc7d46','#d39a5f','#c3834c'],rows=12){
  const ctx=canvas(512,512)
  const ph=512/rows
  for(let r=0;r<rows;r++){
    ctx.fillStyle=cols[r%cols.length]
    ctx.fillRect(0,r*ph,512,ph)
    const offset=((r*97)%160)+40
    ctx.strokeStyle='rgba(78,38,16,.24)';ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(0,r*ph);ctx.lineTo(512,r*ph);ctx.stroke()
    ctx.beginPath();ctx.moveTo(offset,r*ph);ctx.lineTo(offset,(r+1)*ph);ctx.stroke()
    ctx.beginPath();ctx.moveTo(offset+240,r*ph);ctx.lineTo(offset+240,(r+1)*ph);ctx.stroke()
    ctx.fillStyle='rgba(255,244,210,.12)'
    ctx.fillRect(0,r*ph+2,512,3)
  }
  return ctx
}

function makeTileFloorCtx(c1,c2,n=8,grout='rgba(44,68,82,.16)'){
  const ctx=canvas(512,512),s=512/n
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    ctx.fillStyle=(x+y)%2?c2:c1
    ctx.fillRect(x*s,y*s,s,s)
    ctx.strokeStyle=grout;ctx.lineWidth=2
    ctx.strokeRect(x*s+1,y*s+1,s-2,s-2)
  }
  return ctx
}

function makeRugCtx(bg,band,accent,stripe='#fff6e0'){
  const ctx=canvas(512,384)
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,384)
  ctx.strokeStyle=band;ctx.lineWidth=26;ctx.strokeRect(22,22,468,340)
  ctx.strokeStyle=stripe;ctx.lineWidth=6;ctx.strokeRect(48,48,416,288)
  ctx.fillStyle=accent
  for(let i=0;i<7;i++){
    const cx=96+i*53
    ctx.beginPath();ctx.moveTo(cx,148);ctx.lineTo(cx+18,192);ctx.lineTo(cx,236);ctx.lineTo(cx-18,192);ctx.closePath();ctx.fill()
  }
  ctx.fillStyle=stripe
  for(let i=0;i<7;i++){
    const cx=96+i*53
    ctx.beginPath();ctx.arc(cx,192,6,0,tau);ctx.fill()
  }
  return ctx
}

function makeSkyViewCtx(sunset=false){
  const ctx=canvas(256,256)
  const gr=ctx.createLinearGradient(0,0,0,256)
  if(sunset){
    gr.addColorStop(0,'#6caab8');gr.addColorStop(.55,'#ffe0ad');gr.addColorStop(1,'#ffc07e')
  }else{
    gr.addColorStop(0,'#74c3e3');gr.addColorStop(.68,'#d7f3f7');gr.addColorStop(1,'#fff2cc')
  }
  ctx.fillStyle=gr;ctx.fillRect(0,0,256,256)
  ctx.fillStyle='#fff6d2';ctx.beginPath();ctx.arc(182,66,30,0,tau);ctx.fill()
  ctx.fillStyle='#fff8e8'
  ctx.beginPath();ctx.roundRect(26,56,74,18,9);ctx.roundRect(42,44,38,20,10);ctx.fill()
  ctx.fillStyle=sunset?'#5d8392':'#61a3ad'
  ctx.beginPath();ctx.moveTo(0,200);ctx.lineTo(68,128);ctx.lineTo(148,184);ctx.lineTo(208,118);ctx.lineTo(256,162);ctx.lineTo(256,256);ctx.lineTo(0,256);ctx.closePath();ctx.fill()
  ctx.fillStyle=sunset?'#3b6972':'#4f9560'
  ctx.beginPath();ctx.moveTo(0,218);ctx.lineTo(84,174);ctx.lineTo(164,208);ctx.lineTo(256,166);ctx.lineTo(256,256);ctx.lineTo(0,256);ctx.closePath();ctx.fill()
  return ctx
}

function addPlant(parent,x,y,z,s=1,potCol='#c45a3a'){
  const p=group(parent,x,y,z);p.scale.setScalar(s)
  cyl(p,potCol,0,.17,0,.22,.34,.22)
  cyl(p,'#ed8340',0,.34,0,.26,.09,.26)
  cyl(p,'#533828',0,.32,0,.21,.05,.21)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    const f=group(p,Math.cos(a)*.11,.5,Math.sin(a)*.11)
    f.rotation.y=-a
    ball(f,i%2?'#4f8732':'#86b83e',.04,.02,0,.12,.22,.08).rotation.z=-.72
    if(i%3===1)ball(f,i===1?'#ff9166':'#ffda54',.1,.2,0,.075)
  }
  return p
}

function addWindow(parent,tk,x,y,z,w,h,frame,sunset=false,flowerBox=false){
  const g=group(parent,x,y,z)
  box(g,frame,0,0,0,w+.24,h+.24,.12)
  const view=lambertTex(tk,makeSkyViewCtx(sunset))
  planeMesh(g,tk,w,h,view,0,0,.066)
  box(g,C.white,0,0,.085,.075,h,.05)
  box(g,C.white,0,h*.08,.085,w,.075,.05)
  box(g,frame,0,-h/2-.1,.1,w+.42,.12,.28)
  if(flowerBox){
    box(g,C.oak,0,-h/2+.02,.18,w-.1,.2,.22)
    for(let i=-3;i<=3;i++){
      ball(g,i%2?C.leaf:C.sage,i*(w/7.8),-h/2+.15,.2,.11,.1,.1)
      if(i%2===0)ball(g,i===0?'#ffca21':'#f15f44',i*(w/7.8),-h/2+.22,.24,.065)
    }
  }
  return g
}

function addGarland(parent,tk,points,bulbColors){
  const bulbs=[]
  for(let i=0;i<points.length-1;i++){
    beam(parent,C.dark,points[i],points[i+1],.018)
  }
  for(let i=0;i<points.length;i++){
    const [x,y,z]=points[i]
    const bMat=glowMat(tk,bulbColors[i%bulbColors.length],bulbColors[i%bulbColors.length],.55)
    const b=mesh(parent,tk.geo(new T.SphereGeometry(.072,10,8)),bMat,x,y-.08,z)
    b.castShadow=b.receiveShadow=false
    bulbs.push({m:bMat,phase:i*.7})
  }
  return bulbs
}

// ============================================================
// ROOM 0: 我的小屋 (bio / now / projects)
// ============================================================
function buildCottage(tk,scene){
  setupLighting(scene,tk,{
    bg:'#f6ead8',
    hemiSky:'#fff9ec',hemiGround:'#c9b49a',hemiInt:1.28,
    keyColor:'#fff0cf',keyInt:1.85,keyPos:[8,13,9],
    rimColor:'#d6ebff',rimInt:.55,rimPos:[-9,7,6],
    fillColor:'#ffe7c4',fillInt:.32
  })
  const w=8.2,d=6.6,h=4.0
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#98795d',trim:'#dec8ab',
    wall:C.cream,wallLeft:'#ffedd1',wainscot:'#ba6839',cap:C.wood,baseboard:C.oakD,
    floorCtx:makeWoodFloorCtx(['#d19457','#c3834a','#d9a064','#c7884e'],14)
  })
  // Woven folk rug in center
  const rug=planeMesh(scene,tk,4.8,3.4,lambertTex(tk,makeRugCtx('#6da08d','#d96b43',C.amber)),-.1,.014,.45,true)
  rug.rotation.x=-PI/2
  // Back wall sunlit cottage window (left-back) + fairy garland
  const win=addWindow(scene,tk,-2.25,2.45,-d/2+.06,1.65,1.45,C.teal,false,true)
  for(const s of [-1,1])box(statics,C.teal,-2.25+s*1.04,2.45,-d/2+.08,.28,1.62,.1)
  const garlandPts=[]
  for(let i=0;i<=8;i++){
    const x=-3.6+i*.9
    garlandPts.push([x,3.55-.22*Math.sin(i*PI/8),-d/2+.22])
  }
  const bulbs=addGarland(scene,tk,garlandPts,['#ffe28a','#ffcf6b','#fff2c2'])
  // Left wall red-brick hearth chimney + mantel + fire niche
  box(statics,C.brick,-w/2+.42,1.95,-1.65,.78,3.9,1.8)
  box(statics,'#a9442c',-w/2+.44,1.35,-1.65,.92,.14,2.04)
  box(statics,C.oakD,-w/2+.44,.08,-1.65,.92,.16,2.02)
  box(statics,'#34221d',-w/2+.68,.62,-1.65,.42,.92,1.02)
  for(let k=0;k<3;k++)cyl(statics,'#9f6336',-w/2+.68,.24,-1.95+k*.28,.08,.4,.08).rotation.z=PI/2
  const flameMat1=glowMat(tk,'#ffb340','#ff7821',.85)
  const flameMat2=glowMat(tk,'#ffe066','#ffaa22',.9)
  const f1=mesh(scene,tk.geo(new T.ConeGeometry(.19,.44,7)),flameMat1,-w/2+.69,.44,-1.65)
  const f2=mesh(scene,tk.geo(new T.ConeGeometry(.12,.3,7)),flameMat2,-w/2+.69,.38,-1.52)
  f1.castShadow=f2.castShadow=false
  // Mantel props: kettle + mini plant + framed mountain painting
  cyl(statics,C.gold,-w/2+.55,1.56,-1.25,.14,.22,.14)
  ball(statics,C.gold,-w/2+.55,1.69,-1.25,.05)
  addPlant(statics,-w/2+.52,1.42,-2.15,.68,C.teal)
  // Tiny art frame above mantel
  const artCtx=canvas(160,120)
  artCtx.fillStyle='#ffe8bd';artCtx.fillRect(0,0,160,120)
  artCtx.fillStyle='#f09f4c';artCtx.beginPath();artCtx.arc(112,38,18,0,tau);artCtx.fill()
  artCtx.fillStyle='#2f7f7e';artCtx.beginPath();artCtx.moveTo(0,95);ctxTri(artCtx,0,95,48,48,96,95);artCtx.fill()
  artCtx.fillStyle='#4f9978';artCtx.beginPath();ctxTri(artCtx,60,104,116,52,160,104);artCtx.fill()
  artCtx.fillStyle='#b86234';artCtx.fillRect(0,94,160,26)
  const artFrame=group(scene,-w/2+.82,2.45,-1.65);artFrame.rotation.y=PI/2
  box(artFrame,C.oakD,0,0,0,1.02,.76,.07)
  planeMesh(artFrame,tk,.86,.6,lambertTex(tk,artCtx),0,0,.04)
  // Cozy doormat & watering can by front-right corner
  box(statics,C.terracotta,3.2,.03,2.55,.95,.05,1.25)
  cyl(statics,'#6a9ca0',3.4,.22,2.05,.15,.34,.15)
  beam(statics,'#6a9ca0',[3.4,.18,2.05],[3.64,.35,2.14],.03)
  addPlant(statics,-3.35,0,2.55,1.15,C.terracotta)
  // Tiny letterbox miniature tucked near left front corner
  box(statics,C.wood,-3.25,.5,1.72,.11,.96,.11)
  soft(statics,C.red,-3.25,1.06,1.72,.52,.36,.44)
  // --- Station 1: bio (left-mid cozy maker's desk + capybara & mini-dino + armchair) ---
  const bioG=group(scene,-1.95,0,1.0)
  // Wooden desk
  box(bioG,C.oakL,0,.84,0,2.05,.12,1.15)
  for(const sx of [-.86,.86])for(const sz of [-.42,.42])box(bioG,C.wood,sx,.41,sz,.11,.82,.11)
  box(bioG,C.teal,.55,.68,.46,.56,.22,.08)
  // Cute cozy armchair behind desk
  const chair=group(bioG,-.15,0,-1.05);chair.rotation.y=.18
  soft(chair,C.teal,0,.44,0,1.02,.32,.96)
  soft(chair,C.teal,0,.92,-.36,1.02,.8,.28)
  for(const s of [-1,1])soft(chair,C.tealL,s*.46,.62,.02,.2,.32,.86)
  soft(chair,C.amber,.06,.71,-.12,.58,.38,.2)
  for(const sx of [-.38,.38])for(const sz of [-.34,.34])cyl(chair,C.oakD,sx,.17,sz,.06,.34,.06)
  // Desk props: brass lamp, coffee mug, open sketchpad
  cyl(bioG,C.oakD,-.72,.93,-.28,.16,.06,.16)
  beam(bioG,C.gold,[-.72,.96,-.28],[-.66,1.42,-.18],.03)
  cone(bioG,C.amber,-.54,1.42,-.06,.24,.24,.24).rotation.z=-.55
  const lampBulbMat=glowMat(tk,'#fff2a6','#ffbb3b',.75)
  const lampBulb=mesh(bioG,tk.geo(new T.SphereGeometry(.085,10,8)),lampBulbMat,-.49,1.35,-.04)
  lampBulb.castShadow=false
  cyl(bioG,C.white,.68,.98,-.15,.11,.18,.11)
  box(bioG,C.cream,-.05,.915,.22,.72,.04,.48)
  box(bioG,'#d99559',-.05,.94,.22,.28,.025,.28)
  // Steam puffs (animated)
  const steamMat=ownedMat(tk,T.MeshBasicMaterial,{color:'#fffdf7',transparent:true,opacity:.55,depthWrite:false})
  const steam=[]
  for(let i=0;i<3;i++){
    const sp=mesh(bioG,tk.geo(new T.SphereGeometry(.065,8,6)),steamMat,.68,1.18+i*.16,-.15)
    sp.castShadow=sp.receiveShadow=false
    steam.push(sp)
  }
  // Tiny companion desk-pets: chubby capybara + mint mini-dino
  const capy=group(bioG,-.06,.9, -.18)
  soft(capy,'#c78447',0,.14,0,.28,.22,.38)
  soft(capy,'#c78447',0,.29,.18,.22,.2,.24)
  soft(capy,'#8a5138',0,.27,.29,.18,.12,.11)
  const capyEars=group(capy,0,.38,.12)
  for(const s of [-1,1])ball(capyEars,'#8a5138',s*.08,.02,0,.048)
  const dino=group(bioG,.38,.9,-.22);dino.rotation.y=-.45
  soft(dino,'#52ad8b',0,.15,0,.2,.24,.28)
  soft(dino,'#52ad8b',0,.3,.08,.18,.16,.2)
  for(let i=0;i<3;i++)cone(dino,C.amber,0,.38-i*.08,-.06-i*.06,.05,.09,.05)
  // --- Station 2: now (center-back whiteboard + sticky notes + ticking clock) ---
  const nowG=group(scene,.85,0,-d/2+.16)
  // Narrow oak credenza under board
  box(nowG,C.oakL,0,.5,.26,2.8,.86,.58)
  box(nowG,C.cream,-.85,.5,.56,.88,.54,.04)
  box(nowG,C.cream,0,.5,.56,.8,.54,.04)
  box(nowG,C.cream,.85,.5,.56,.88,.54,.04)
  for(const bx of [-.85,0,.85])ball(nowG,C.gold,bx,.52,.6,.042)
  box(nowG,C.teal,-.95,.99,.25,.66,.12,.42)
  cyl(nowG,C.terracotta,1.02,1.07,.24,.12,.26,.12)
  for(let i=0;i<3;i++)cyl(nowG,[C.coral,C.blue,C.amber][i],.98+i*.045,1.22,.24,.025,.24,.025)
  // Whiteboard with visual diagram & colorful sticky notes (zero text)
  const wbCtx=canvas(512,300)
  wbCtx.fillStyle='#fffdf8';wbCtx.fillRect(0,0,512,300)
  wbCtx.strokeStyle='#e3e9ee';wbCtx.lineWidth=2
  for(let x=40;x<512;x+=40){wbCtx.beginPath();wbCtx.moveTo(x,0);wbCtx.lineTo(x,300);wbCtx.stroke()}
  for(let y=40;y<300;y+=40){wbCtx.beginPath();wbCtx.moveTo(0,y);wbCtx.lineTo(512,y);wbCtx.stroke()}
  // Flowchart & sketch curves (no letters)
  wbCtx.strokeStyle='#2f7f9e';wbCtx.lineWidth=6;wbCtx.lineCap='round'
  wbCtx.beginPath();wbCtx.moveTo(46,196);wbCtx.bezierCurveTo(132,196,136,104,228,118);wbCtx.bezierCurveTo(312,130,320,210,456,162);wbCtx.stroke()
  wbCtx.strokeStyle='#e56b38';wbCtx.lineWidth=5;wbCtx.setLineDash([12,10])
  wbCtx.beginPath();wbCtx.moveTo(54,232);wbCtx.quadraticCurveTo(232,164,458,218);wbCtx.stroke()
  wbCtx.setLineDash([])
  // Simple bars on right
  const barCols=['#38b9ae','#f2b33d','#f06c55','#68a7e0']
  for(let i=0;i<4;i++){wbCtx.fillStyle=barCols[i];wbCtx.beginPath();wbCtx.roundRect(354+i*30,96-i*14,20,44+i*14,5);wbCtx.fill()}
  // Soft rounded board frame
  box(nowG,C.oak,0,2.22,.05,3.26,1.98,.14)
  planeMesh(nowG,tk,3.02,1.74,lambertTex(tk,wbCtx),0,2.22,.13)
  box(nowG,C.oakD,0,1.22,.16,3.18,.08,.18)
  // Physical 3D sticky notes that ripple when hovered!
  const notes=[]
  const noteDefs=[[-1.08,2.62,'#ffda54',-.08],[-.48,2.56,'#ff8e72',.06],[.12,2.66,'#7cead8',-.05],[-1.05,1.92,'#a4d0ff',.09],[.98,1.88,'#ffd27a',-.06]]
  for(const [nx,ny,col,rz] of noteDefs){
    const n=box(nowG,col,nx,ny,.155,.46,.42,.032)
    n.rotation.z=rz
    ball(nowG,C.red,nx,ny+.16,.182,.036)
    notes.push({obj:n,z0:.155,rz})
  }
  // Analog wall clock above-right of board
  const clockG=group(scene,3.02,2.85,-d/2+.14)
  cyl(clockG,C.oakD,0,0,0,.44,.12,.44).rotation.x=PI/2
  cyl(clockG,C.white,0,0,.04,.37,.08,.37).rotation.x=PI/2
  for(let i=0;i<12;i++){
    const a=i*PI/6
    box(clockG,C.dark,.29*Math.cos(a),.29*Math.sin(a),.085,i%3?.04:.08,.024,.02).rotation.z=a
  }
  const cHour=group(clockG,0,0,.1),cMin=group(clockG,0,0,.11)
  box(cHour,C.dark,0,.09,0,.038,.2,.02)
  box(cMin,C.brick,0,.13,0,.026,.28,.02)
  ball(clockG,C.gold,0,0,.12,.042)
  // --- Station 3: projects (right-side open display shelf with 6 toy building trophies) ---
  const projG=group(scene,2.55,0,.95);projG.rotation.y=-.38
  // Stepped wooden cabinet
  for(const sx of [-1.06,1.06])box(projG,C.wood,sx,1.05,0,.13,2.1,.72)
  for(const sy of [.22,.9,1.58,2.08])box(projG,C.oakL,0,sy,0,2.24,.11,.76)
  box(projG,C.oakD,0,1.05,-.32,2.14,1.9,.08)
  // 6 tiny color-coded trophies echoing the 6 buildings
  const trophies=[]
  const tDefs=[
    [-.68,1.05,C.coral,'house'],[0,1.05,C.blue,'atom'],[.68,1.05,C.red,'reel'],
    [-.68,1.72,C.indigo,'bot'],[0,1.72,C.teal,'book'],[.68,1.72,C.amber,'disc']
  ]
  for(const [tx,ty,col,kind] of tDefs){
    const tg=group(projG,tx,ty,.04)
    cyl(tg,C.cream,0,.04,0,.22,.08,.22)
    if(kind==='house'){box(tg,col,0,.22,0,.3,.24,.24);cone(tg,C.red,0,.44,0,.24,.22,.24).rotation.y=PI/4}
    else if(kind==='atom'){ball(tg,col,0,.28,0,.12);const h1=mesh(tg,tk.geo(new T.TorusGeometry(.2,.022,6,18)),paint(C.mint),0,.28,0);h1.rotation.x=1.1}
    else if(kind==='reel'){cyl(tg,C.dark,0,.28,0,.2,.12,.2).rotation.x=PI/2;ball(tg,C.yellow,0,.28,.07,.06)}
    else if(kind==='bot'){soft(tg,col,0,.25,0,.26,.24,.22);ball(tg,C.mint,-.06,.27,.12,.04);ball(tg,C.mint,.06,.27,.12,.04)}
    else if(kind==='book'){box(tg,col,-.05,.25,0,.12,.34,.24);box(tg,C.amber,.08,.22,0,.11,.28,.22)}
    else{cyl(tg,C.dark,0,.27,0,.2,.05,.2).rotation.x=PI/2;cyl(tg,col,0,.27,.03,.08,.05,.08).rotation.x=PI/2}
    trophies.push({tg,y0:ty})
  }
  // Rolled scrolls jar + wooden stool
  cyl(projG,C.terracotta,-.65,.51,.05,.18,.44,.18)
  for(let i=0;i<3;i++)cyl(projG,i%2?C.cream:'#e9d2a4',-.68+i*.07,.75,.04,.045,.42,.045).rotation.z=(i-1)*.18
  cyl(projG,C.oakL,.55,.52,.1,.18,.08,.18)
  box(projG,C.teal,.12,.45,.04,.55,.32,.36)
  // Small round stool beside shelf
  const st=group(scene,1.55,0,2.2)
  cyl(st,C.oakL,0,.48,0,.32,.09,.32)
  for(let i=0;i<3;i++){const a=i*tau/3;beam(st,C.wood,[Math.cos(a)*.2,0,Math.sin(a)*.2],[Math.cos(a)*.12,.46,Math.sin(a)*.12],.032)}
  // Soft focus beacons
  const beacons=[
    createBeacon(scene,tk,'bio',-1.95,.016,1.0,C.coral,.95,false),
    createBeacon(scene,tk,'now',.85,.016,-2.5,C.teal,.95,false),
    createBeacon(scene,tk,'projects',2.55,.016,.95,C.amber,.95,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([0,1.55,0],[11.5,9.6,12.6],[-4.6,-.65,-3.9],[4.4,4.2,3.6],1.06)
  const spots=[
    {position:vec(-1.95,1.88,1.0),label:'关于我',key:'bio'},
    {position:vec(.85,2.75,-2.95),label:'最近在忙',key:'now'},
    {position:vec(2.55,2.25,.95),label:'作品陈列',key:'projects'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[0,2.55],solids:[
      footprint(bioG,2.05,1.15,'bio'),footprint(bioG,1.18,1,'bio',-.15,-1.05),
      footprint(nowG,2.8,.61,'now',0,.26),footprint(projG,2.26,.76,'projects'),
      footprint(st,.57,.57),footprint(scene,.94,2.05,'',-w/2+.44,-1.65),
      footprint(scene,.64,1.35,'',-3.3,2.1),footprint(scene,.4,.32,'',3.4,2.05)
    ]},
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      // Hearth glow
      f1.scale.set(1+.12*Math.sin(t*7.2),1+.2*Math.sin(t*5.4),1)
      f2.scale.set(1+.14*Math.cos(t*8.1),1+.22*Math.sin(t*6.3),1)
      flameMat1.emissiveIntensity=.75+.2*Math.sin(t*6.1)
      // Fairy bulbs
      for(const b of bulbs)b.m.emissiveIntensity=.45+.22*Math.sin(t*2.4+b.phase)
      // Clock
      cMin.rotation.z=-t*.38
      cHour.rotation.z=-t*.032-1.1
      // Bio: steam + capybara ears + warm lamp
      const bioHot=activeKey==='bio'
      for(let i=0;i<steam.length;i++){
        const ph=((t*.42)+i/steam.length)%1
        steam[i].position.set(.68+.05*Math.sin(t*2+i*2),1.12+ph*.56,-.15)
        steam[i].scale.setScalar(.7+ph*.75)
      }
      capy.position.y=.9+(bioHot?.06:0)+.014*Math.sin(t*2.6)
      capyEars.rotation.x=-.14*Math.sin(t*3.2)
      lampBulbMat.emissiveIntensity=bioHot?1.25:.72
      // Now: sticky notes gently ripple on hover
      const nowHot=activeKey==='now'
      notes.forEach((n,i)=>{
        n.obj.position.z=n.z0+(nowHot?.08+.03*Math.sin(t*5+i):0)
        n.obj.rotation.z=n.rz+(nowHot?.06*Math.sin(t*4+i):.015*Math.sin(t*1.5+i))
      })
      // Projects: trophies wave-hop on hover & gently turn
      const pHot=activeKey==='projects'
      trophies.forEach((tr,i)=>{
        tr.tg.rotation.y=t*(pHot?1.6:.45)+i
        tr.tg.position.y=tr.y0+(pHot?.12*Math.max(0,Math.sin(t*5.5-i*.7)):.015*Math.sin(t*2+i))
      })
    },
    dispose(){tk.dispose()}
  }
}

// ============================================================
// ROOM 1: 材料研究所 (p0 / p5 / p4)
// ============================================================
function buildLab(tk,scene){
  setupLighting(scene,tk,{
    bg:'#e1eef6',
    hemiSky:'#f8fdff',hemiGround:'#adc2d4',hemiInt:1.3,
    keyColor:'#fff6e6',keyInt:1.8,keyPos:[8,14,10],
    rimColor:'#bfe3ff',rimInt:.62,rimPos:[-10,7,7],
    fillColor:'#e4f6ff',fillInt:.36
  })
  const w=8.4,d=6.8,h=4.1
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#6c8191',trim:'#c5d4db',
    wall:'#f4f8fb',wallLeft:'#eaf2f7',wainscot:'#317bb6',cap:'#20598a',baseboard:'#20598a',
    floorCtx:makeTileFloorCtx('#ebf5f8','#cde2ec',8,'rgba(49,123,182,.16)')
  })
  // Aqua skylight window band wrapping back & left walls + brass trim ribs
  box(statics,waterGlass,0,3.25,-d/2+.05,w-.2,.78,.06)
  box(statics,waterGlass,-w/2+.05,3.25,0,.06,.78,d-.2)
  for(let i=-3;i<=3;i++)box(statics,C.white,i*1.15,3.25,-d/2+.09,.09,.84,.08)
  for(let i=-2;i<=2;i++)box(statics,C.white,-w/2+.09,3.25,i*1.18,.08,.84,.09)
  for(const y of [2.84,3.66]){
    box(statics,C.blue,0,y,-d/2+.08,w-.1,.1,.1)
    box(statics,C.blue,-w/2+.08,y,0,.1,.1,d-.1)
  }
  // Overhead brass pipe rail connecting benches visually
  cyl(statics,C.gold,-1.6,3.82,-d/2+.36,.045,5.4,.045).rotation.z=PI/2
  // Two-tone floor mats echoing observatory "通过 / 再查查" without text
  box(statics,'#1b8575',-2.45,.02,2.55,1.45,.035,.88)
  box(statics,'#c95733',2.55,.02,2.55,1.45,.035,.88)
  // Left wall specimen cabinet + pressure gauge dial
  box(statics,C.slate,-w/2+.38,1.15,1.5,.62,2.28,1.55)
  for(const sy of [.55,1.25,1.9]){
    box(statics,C.white,-w/2+.4,sy,1.5,.52,.07,1.42)
    for(let k=-1;k<=1;k++){
      rock(statics,[C.mint,C.amber,'#7e9eff'][k+1],-w/2+.44,sy+.18,1.5+k*.38,.12,.16,.12)
    }
  }
  // Round pressure gauge dial on back-left wall
  const dialG=group(scene,-3.1,2.15,-d/2+.12)
  cyl(dialG,C.dark,0,0,0,.38,.12,.38).rotation.x=PI/2
  cyl(dialG,C.white,0,0,.05,.31,.06,.31).rotation.x=PI/2
  const dialNeedle=group(dialG,0,0,.095)
  box(dialNeedle,C.red,0,.11,0,.03,.24,.02)
  ball(dialG,C.gold,0,0,.11,.045)
  addPlant(statics,-3.45,0,2.72,.82,C.blue)
  // Rolling vial cart tucked at front-left center
  const cart=group(scene,-.05,0,2.25)
  box(cart,C.white,0,.62,0,.92,.06,.62)
  box(cart,C.white,0,.26,0,.92,.05,.62)
  for(const sx of [-.42,.42])for(const sz of [-.27,.27])cyl(cart,C.slate,sx,.34,sz,.035,.68,.035)
  for(let i=-2;i<=2;i++)cyl(cart,[C.mint,C.coral,C.sky,C.amber,C.plum][i+2],i*.14,.76,0,.04,.22,.04)
  // --- Station 1: p0 (2D-MatPilot bilayer crystal bench, left-mid) ---
  const p0G=group(scene,-1.95,0,-.25)
  box(p0G,C.dark,0,.44,0,2.15,.82,1.35)
  box(p0G,C.white,0,.89,0,2.3,.11,1.48)
  box(p0G,C.blue,0,.78,.69,2.1,.1,.04)
  // Sample rock pedestals on bench corners
  for(const [sx,col] of [[-.82,C.mint],[.82,C.amber]]){
    cyl(p0G,C.cream,sx,.98,.38,.18,.08,.18)
    rock(p0G,col,sx,1.15,.38,.13,.19,.13)
  }
  // Mini bar-rank screen on left corner
  const rkCtx=canvas(160,128)
  rkCtx.fillStyle='#102a46';rkCtx.fillRect(0,0,160,128)
  const rCols=['#46e6cc','#6898ff','#f2b33d','#f06c55']
  for(let i=0;i<4;i++){
    rkCtx.fillStyle=rCols[i]
    rkCtx.beginPath();rkCtx.roundRect(18,18+i*25,[122,94,76,48][i],16,5);rkCtx.fill()
  }
  box(p0G,C.dark,-.74,1.32,-.4,.58,.44,.08)
  planeMesh(p0G,tk,.5,.36,basicTex(tk,rkCtx),-.74,1.32,-.355)
  // Animated bilayer hexagonal crystal lattice sculpture!
  const crystalRoot=group(p0G,.08,1.88,-.06)
  const layerTop=group(crystalRoot,0,.24,0)
  const layerBot=group(crystalRoot,0,-.24,0)
  const topAtomMat=glowMat(tk,'#6898ff','#316bff',.38)
  const botAtomMat=glowMat(tk,'#8eeef7','#28a9bd',.38)
  const bondMat=ownedMat(tk,T.MeshBasicMaterial,{color:'#8ab6f2',transparent:true,opacity:.78})
  const atomGeo=tk.geo(new T.SphereGeometry(.088,12,10))
  const ringPts=[]
  for(let i=0;i<6;i++){
    const a=i*PI/3
    ringPts.push([Math.cos(a)*.52,0,Math.sin(a)*.52])
  }
  ringPts.push([0,0,0])
  for(const [layer,mat] of [[layerTop,topAtomMat],[layerBot,botAtomMat]]){
    for(const [ax,ay,az] of ringPts){
      const s=mesh(layer,atomGeo,mat,ax,ay,az)
      s.castShadow=false
    }
    for(let i=0;i<6;i++){
      const a=ringPts[i],b=ringPts[(i+1)%6],ctr=ringPts[6]
      beam(layer,bondMat,a,b,.019).castShadow=false
      beam(layer,bondMat,a,ctr,.016).castShadow=false
    }
  }
  // Vertical dashed reference pillars between layers
  const interBonds=[]
  for(let i=0;i<6;i+=2){
    const b=beam(crystalRoot,ownedMat(tk,T.MeshBasicMaterial,{color:'#fff2b3',transparent:true,opacity:.55}),
      [ringPts[i][0],-.24,ringPts[i][2]],[ringPts[i][0],.24,ringPts[i][2]],.014)
    b.castShadow=false
    interBonds.push(b)
  }
  // --- Station 2: p5 (industrial time-series signal bench, center-back) ---
  const p5G=group(scene,.85,0,-2.05)
  box(p5G,C.slate,0,.44,0,2.85,.84,1.25)
  box(p5G,C.white,0,.89,0,2.98,.1,1.38)
  // Oscilloscope screen showing reference teal curve + shifted orange curve + missing grey gap!
  const sigCtx=canvas(512,240)
  sigCtx.fillStyle='#102438';sigCtx.fillRect(0,0,512,240)
  sigCtx.strokeStyle='rgba(125,180,210,.2)';sigCtx.lineWidth=2
  for(let y=44;y<220;y+=44){sigCtx.beginPath();sigCtx.moveTo(0,y);sigCtx.lineTo(512,y);sigCtx.stroke()}
  // Missing-data gap band
  sigCtx.fillStyle='rgba(195,212,222,.28)';sigCtx.fillRect(320,0,66,240)
  sigCtx.strokeStyle='#9ab4c2';sigCtx.setLineDash([8,6]);sigCtx.lineWidth=3
  sigCtx.beginPath();sigCtx.moveTo(320,0);sigCtx.lineTo(320,240);sigCtx.moveTo(386,0);sigCtx.lineTo(386,240);sigCtx.stroke();sigCtx.setLineDash([])
  // Teal reference curve
  const drawWave=(col,shift)=>{
    sigCtx.strokeStyle=col;sigCtx.lineWidth=6;sigCtx.lineCap='round'
    sigCtx.beginPath()
    let down=false
    for(let x=14;x<498;x+=6){
      if(x>320&&x<386){down=false;continue}
      const u=x-shift
      const y=190-128*Math.exp(-(((u-164)/38)**2))-48*Math.exp(-(((u-395)/46)**2))+7*Math.sin(u/22)
      if(!down){sigCtx.moveTo(x,y);down=true}else sigCtx.lineTo(x,y)
    }
    sigCtx.stroke()
  }
  drawWave('#3ce8d0',0)
  drawWave('#f48238',52)
  box(p5G,C.dark,0,1.72,-.32,2.62,1.36,.16)
  planeMesh(p5G,tk,2.42,1.16,basicTex(tk,sigCtx),0,1.72,-.23)
  // Physical 3D waveform marker rail & sliding beads on the desktop
  box(p5G,'#23384c',0,.99,.22,2.4,.08,.38)
  beam(p5G,C.mint,[-1.08,1.06,.14],[1.08,1.06,.14],.022)
  beam(p5G,C.coral,[-1.08,1.06,.3],[1.08,1.06,.3],.022)
  const beadA=mesh(p5G,tk.geo(new T.SphereGeometry(.085,10,8)),glowMat(tk,C.mint,C.mint,.6),-.35,1.09,.14)
  const beadB=mesh(p5G,tk.geo(new T.SphereGeometry(.085,10,8)),glowMat(tk,C.coral,C.coral,.6),.05,1.09,.3)
  beadA.castShadow=beadB.castShadow=false
  // Oxygen cylinder beside desk
  cyl(p5G,C.teal,1.68,.78,-.15,.22,1.45,.22)
  ball(p5G,C.teal,1.68,1.5,-.15,.22)
  cyl(p5G,C.gold,1.68,1.72,-.15,.08,.18,.08)
  // --- Station 3: p4 (ChronosLab 3D Gantt scheduling table, right foreground) ---
  const p4G=group(scene,2.35,0,.62);p4G.rotation.y=-.28
  box(p4G,C.oak,0,.43,0,2.15,.8,1.42)
  box(p4G,C.white,0,.88,0,2.32,.11,1.56)
  // Tilted Gantt board with tactile colored time-slot blocks
  const board=group(p4G,-.2,1.02,.08);board.rotation.x=.28
  box(board,C.dark,0,0,0,1.68,.09,1.16)
  box(board,'#eaf2f5',0,.05,0,1.56,.03,1.02)
  // 4 horizontal lane strips
  for(let r=0;r<4;r++)box(board,'#d2dfe6',0,.068,-.33+r*.22,1.48,.012,.14)
  // Operator busy block (blue), maintenance block (amber), fixed slot (teal), target green open slot
  box(board,C.blue,-.44,.11,-.33,.48,.08,.13)
  box(board,C.amber,.18,.11,-.11,.26,.08,.13)
  box(board,C.teal,-.32,.11,.11,.56,.08,.13)
  const freeSlotMat=glowMat(tk,'#42d4a5','#23b588',.45)
  const freeSlot=mesh(board,tk.geo(new T.BoxGeometry(.42,.04,.13)),freeSlotMat,.48,.085,.33)
  freeSlot.castShadow=false
  // Movable experiment block that slides smoothly on hover!
  const taskBlock=box(board,C.coral,-.25,.12,.33,.44,.11,.14)
  // Mini spinning lab centrifuge on right edge of bench
  const cent=group(p4G,.86,.93,-.28)
  cyl(cent,C.white,0,.18,0,.26,.34,.26)
  cyl(cent,C.blue,0,.35,0,.23,.08,.23)
  const rotor=group(cent,0,.4,0)
  for(let i=0;i<3;i++){const a=i*tau/3;cyl(rotor,C.mint,Math.cos(a)*.11,0,Math.sin(a)*.11,.035,.06,.035)}
  // Beacons
  const beacons=[
    createBeacon(scene,tk,'p0',-1.95,.016,-.25,C.blue,.95,false),
    createBeacon(scene,tk,'p5',.85,.016,-2.05,C.coral,.95,false),
    createBeacon(scene,tk,'p4',2.35,.016,.62,C.teal,.95,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([0,1.6,0],[12,9.8,13],[-4.7,-.65,-4.0],[4.6,4.25,3.7],1.06)
  const spots=[
    {position:vec(-1.95,2.45,-.25),label:'晶格实验台',key:'p0'},
    {position:vec(.85,2.55,-2.05),label:'信号实验台',key:'p5'},
    {position:vec(2.35,1.82,.62),label:'排程实验台',key:'p4'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[-1.25,2.6],solids:[
      footprint(p0G,2.3,1.48,'p0'),footprint(p5G,2.98,1.38,'p5'),
      footprint(p5G,.41,.41,'p5',1.68,-.15),footprint(p4G,2.32,1.56,'p4'),
      footprint(cart,.92,.62),footprint(scene,.62,1.55,'',-w/2+.38,1.5)
    ]},
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      dialNeedle.rotation.z=-.6+.55*Math.sin(t*1.1)
      // p0 bilayer crystal
      const p0Hot=activeKey==='p0'
      crystalRoot.rotation.y=t*(p0Hot?1.1:.45)
      crystalRoot.position.y=1.88+.07*Math.sin(t*1.9)
      const gap=.24+(p0Hot?.14+.05*Math.sin(t*3.8):.02*Math.sin(t*1.4))
      layerTop.position.y=gap;layerBot.position.y=-gap
      for(const b of interBonds)b.scale.y=gap/.24
      topAtomMat.emissiveIntensity=p0Hot?.85:.36
      botAtomMat.emissiveIntensity=p0Hot?.85:.36
      // p5 waveform beads
      const p5Hot=activeKey==='p5'
      const ph=(t*.35)%1
      beadA.position.x=-.95+ph*1.32
      beadB.position.x=p5Hot?beadA.position.x:-.95+((ph+.24)%1)*1.32
      beadA.scale.setScalar(p5Hot?1.25:1)
      beadB.scale.setScalar(p5Hot?1.25:1)
      // p4 centrifuge & task block sliding into open green slot
      const p4Hot=activeKey==='p4'
      rotor.rotation.y=t*(p4Hot?7:3)
      const slide=p4Hot?.5+.5*Math.sin(t*2.4):.12+.08*Math.sin(t*.9)
      taskBlock.position.x=-.35+slide*.83
      freeSlotMat.emissiveIntensity=.35+.35*Math.sin(t*3.4)+(p4Hot?.45:0)
    },
    dispose(){tk.dispose()}
  }
}

// ============================================================
// ROOM 2: 山谷影院 (p1 / n3 / movie)
// ============================================================
function makeCinemaScreenCtx(){
  const ctx=canvas(512,264)
  const sky=ctx.createLinearGradient(0,0,0,220)
  sky.addColorStop(0,'#69bbc8');sky.addColorStop(.68,'#ffe3b3');sky.addColorStop(1,'#ffc078')
  ctx.fillStyle=sky;ctx.fillRect(0,0,512,264)
  ctx.fillStyle='#fff6cc';ctx.beginPath();ctx.arc(366,76,42,0,tau);ctx.fill()
  ctx.fillStyle='#fff6de'
  ctx.beginPath();ctx.roundRect(42,56,88,16,8);ctx.roundRect(62,44,44,18,9);ctx.fill()
  ctx.beginPath();ctx.roundRect(216,32,74,14,7);ctx.fill()
  // Far & mid mountain peaks
  ctx.fillStyle='#6796a1';ctx.beginPath();ctx.moveTo(0,152);ctx.lineTo(84,74);ctx.lineTo(192,138);ctx.lineTo(298,64);ctx.lineTo(426,144);ctx.lineTo(512,96);ctx.lineTo(512,264);ctx.lineTo(0,264);ctx.closePath();ctx.fill()
  ctx.fillStyle='#356e78';ctx.beginPath();ctx.moveTo(0,164);ctx.lineTo(140,118);ctx.lineTo(260,178);ctx.lineTo(392,110);ctx.lineTo(512,160);ctx.lineTo(512,264);ctx.lineTo(0,264);ctx.closePath();ctx.fill()
  // Turquoise river band & soft sheen lines
  ctx.fillStyle='#2a8486';ctx.fillRect(0,206,512,58)
  ctx.fillStyle='#88d3bf'
  for(let i=0;i<16;i++)ctx.fillRect((i*67)%480,214+(i*13)%38,16+(i%4)*10,3)
  // Pine silhouettes flanking sides
  ctx.fillStyle='#194849'
  for(const [px,ph] of [[24,116],[62,92],[448,108],[486,126]]){
    ctx.beginPath();ctx.moveTo(px,240-ph);ctx.lineTo(px+24,240);ctx.lineTo(px-24,240);ctx.closePath();ctx.fill()
  }
  return ctx
}

function buildCinema(tk,scene){
  setupLighting(scene,tk,{
    bg:'#f3e2d3',
    hemiSky:'#fff6e6',hemiGround:'#b3907c',hemiInt:1.18,
    keyColor:'#ffebd0',keyInt:1.78,keyPos:[8,12,10],
    rimColor:'#c7daf2',rimInt:.55,rimPos:[-9,7,6],
    fillColor:'#ffdcc2',fillInt:.36
  })
  const w=8.4,d=6.8,h=4.2
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#6d463a',trim:'#d5b999',
    wall:'#f8e9d2',wallLeft:'#f4e2c8',wainscot:'#9f3f30',cap:'#7a2d24',baseboard:'#54251e',
    floorCtx:makeWoodFloorCtx(['#8a5233','#7b482c','#965a38','#814d30'],12)
  })
  // Red velvet cinema runner leading toward screen
  box(statics,C.red,.25,.018,.75,2.4,.03,4.8)
  for(const s of [-1,1])box(statics,C.gold,.25+s*1.22,.022,.75,.06,.03,4.8)
  // Slatted acoustic oak paneling behind screen
  for(let i=-12;i<=12;i++)box(statics,'#b5723c',.25+i*.25,2.25,-d/2+.06,.08,2.9,.06)
  // Red velvet side curtains framing screen
  for(const s of [-1,1]){
    for(let k=0;k<3;k++)cyl(statics,k%2?'#c23c34':'#d85152',.25+s*(2.65+k*.18),2.25,-d/2+.16,.13,2.95,.13)
  }
  // Left wall geometric movie posters (no text!)
  for(const [pz,sunset] of [[-1.65,true],[.85,false]]){
    const pf=group(scene,-w/2+.09,2.45,pz);pf.rotation.y=PI/2
    box(pf,C.dark,0,0,0,1.22,1.62,.08)
    planeMesh(pf,tk,1.02,1.42,lambertTex(tk,makeSkyViewCtx(sunset)),0,0,.05)
  }
  // Film canister rack on far-left floor edge
  box(statics,C.dark,-3.48,.78,2.35,.55,1.52,.92)
  for(let i=0;i<3;i++)cyl(statics,i%2?C.stone:C.amber,-3.44,.38+i*.42,2.35,.26,.16,.26).rotation.z=PI/2
  // Overhead vintage marquee festoon bulbs along top cornice
  const mBulbs=[]
  for(let i=-8;i<=8;i++){
    const bm=glowMat(tk,'#ffe694','#ffb83b',.6)
    const b=mesh(scene,tk.geo(new T.SphereGeometry(.075,8,6)),bm,.25+i*.34,3.82,-d/2+.28)
    b.castShadow=false;mBulbs.push({m:bm,idx:i+8})
  }
  // --- Station 3: movie (wide valley cable-car screen + 3D suspended cable car + reels) ---
  const screenG=group(scene,.25,2.28,-d/2+.2)
  box(screenG,C.dark,0,0,0,4.96,2.58,.18)
  planeMesh(screenG,tk,4.66,2.32,basicTex(tk,makeCinemaScreenCtx()),0,0,.1)
  // Tiny progress timeline strip under screen
  box(screenG,C.dark,0,-1.36,.08,4.66,.16,.08)
  const progBar=mesh(screenG,tk.geo(new T.BoxGeometry(1,.09,.09)),glowMat(tk,C.amber,C.amber,.55),0,-1.36,.1)
  progBar.castShadow=false
  // Curved cable & miniature 3D toy cable car riding in front of the screen!
  const cablePts=[]
  for(let i=0;i<=12;i++){
    const u=i/12,x=-2.15+u*4.3,y=.68-.32*Math.sin(u*PI)-.12*u
    cablePts.push([x,y,.26])
  }
  for(let i=0;i<cablePts.length-1;i++)beam(screenG,C.dark,cablePts[i],cablePts[i+1],.022).castShadow=false
  const tram=group(screenG,0,.35,.32)
  cyl(tram,C.dark,0,.44,0,.04,.22,.04)
  box(tram,C.dark,0,.56,0,.36,.08,.12)
  soft(tram,C.red,0,.06,0,.78,.56,.34)
  box(tram,C.cream,0,.16,0,.74,.28,.36)
  for(const wx of [-.22,0,.22])box(tram,'#1e4654',wx,.16,.185,.16,.2,.03)
  box(tram,C.dark,0,.36,0,.62,.05,.3)
  const tramLampMat=glowMat(tk,'#ffe68a','#ffba33',.85)
  ball(tram,tramLampMat,0,-.1,.18,.045).castShadow=false
  // Vintage projector stand on center-front carpet edge + glowing translucent cone
  const projStand=group(scene,.25,0,2.25)
  box(projStand,C.dark,0,.5,0,.62,1,.52)
  box(projStand,C.red,0,1.08,0,.68,.24,.58)
  const reelA=group(projStand,-.18,1.38,0),reelB=group(projStand,.18,1.38,0)
  for(const r of [reelA,reelB]){
    cyl(r,C.dark,0,0,0,.22,.09,.22).rotation.x=PI/2
    for(let k=0;k<4;k++){
      const a=k*PI/2
      ball(r,C.cream,Math.cos(a)*.12,Math.sin(a)*.12,.05,.038)
    }
  }
  cyl(projStand,C.gold,0,1.08,-.38,.09,.2,.09).rotation.x=PI/2
  const beamMat=ownedMat(tk,T.MeshBasicMaterial,{color:'#fff1bf',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
  const lightCone=mesh(projStand,tk.geo(new T.ConeGeometry(.95,4.85,14,1,true)),beamMat,0,1.68,-2.9)
  lightCone.rotation.x=PI/2+.24;lightCone.castShadow=lightCone.receiveShadow=false
  // --- Station 1: p1 (AIMangaWorkbench dual-version cutting console, left-mid) ---
  const p1G=group(scene,-2.15,0,.55);p1G.rotation.y=.35
  box(p1G,C.oakD,0,.43,0,2.05,.8,1.18)
  box(p1G,C.oakL,0,.87,0,2.2,.1,1.3)
  // Dual storyboard monitors (different cue position markers!)
  for(const [mx,cueX] of [[-.52,58],[.52,112]]){
    const mCtx=canvas(160,104)
    mCtx.fillStyle='#ffe2b0';mCtx.fillRect(0,0,160,104)
    mCtx.fillStyle='#4f878f';mCtx.beginPath();mCtx.moveTo(0,72);ctxTri(mCtx,0,72,56,28,118,72);mCtx.fill()
    mCtx.fillStyle='#de5128';mCtx.fillRect(cueX-10,36,20,16)
    mCtx.fillStyle='#1d2e3d';mCtx.fillRect(0,82,160,22)
    mCtx.fillStyle='#ffca42';mCtx.fillRect(cueX,82,4,22)
    box(p1G,C.dark,mx,1.32,-.28,.96,.68,.09)
    planeMesh(p1G,tk,.86,.56,basicTex(tk,mCtx),mx,1.32,-.225)
    box(p1G,C.slate,mx,.98,-.3,.14,.16,.12)
  }
  // Jog-wheel shuttle + miniature clapperboard!
  const jog=group(p1G,-.28,.94,.28)
  box(jog,C.dark,0,.04,0,.58,.08,.36)
  const wheel=cyl(jog,C.gold,-.12,.1,0,.12,.06,.12)
  ball(jog,C.red,.14,.1,.08,.04);ball(jog,C.mint,.22,.1,-.06,.04)
  const clap=group(p1G,.64,.93,.26);clap.rotation.y=-.25
  box(clap,C.dark,0,.16,0,.46,.3,.06)
  const clapTop=group(clap,-.22,.33,0)
  for(let k=0;k<4;k++)box(clapTop,k%2?C.white:C.dark,.06+k*.11,0,0,.11,.08,.065)
  // Swivel editing chair
  cyl(p1G,C.teal,0,.42,1.05,.38,.12,.38)
  box(p1G,C.teal,0,.78,1.32,.66,.58,.14)
  cyl(p1G,C.dark,0,.22,1.05,.05,.4,.05)
  // --- Station 2: n3 (52s mute & detail inspection nook, right-mid) ---
  const n3G=group(scene,2.45,0,.85);n3G.rotation.y=-.4
  box(n3G,C.oakD,0,.43,0,1.95,.8,1.22)
  box(n3G,C.cream,0,.87,0,2.1,.1,1.34)
  // Miniature architectural cutaway prop (damaged ridge + stone steps!)
  const mini=group(n3G,-.3,.92,.02)
  box(mini,'#c9b89c',0,.04,0,.92,.08,.74)
  for(let i=0;i<3;i++)box(mini,'#9b9388',-.25,.12+i*.08,.22-i*.1,.28,.08,.12)
  box(mini,C.cream,.18,.26,-.06,.48,.42,.42)
  const roofL=box(mini,C.terracotta,.06,.52,-.06,.34,.06,.48);roofL.rotation.z=.52
  const roofR=box(mini,C.red,.32,.46,-.06,.24,.06,.48);roofR.rotation.z=-.78
  // Tiny audio mixing console + moving fader + studio headphones stand
  box(n3G,C.dark,.54,.96,.18,.68,.12,.48)
  const vuBars=[]
  for(let i=0;i<4;i++){
    const vm=glowMat(tk,i<3?C.mint:C.amber,i<3?C.mint:C.amber,.55)
    const vb=mesh(n3G,tk.geo(new T.BoxGeometry(.07,.18,.04)),vm,.34+i*.12,1.06,-.02)
    vb.castShadow=false;vuBars.push(vb)
  }
  const hp=group(n3G,.62,.92,-.35)
  cyl(hp,C.gold,0,.22,0,.025,.42,.025)
  const band=mesh(hp,tk.geo(new T.TorusGeometry(.16,.028,6,14,PI)),paint(C.dark),0,.38,0)
  for(const s of [-1,1])cyl(hp,C.coral,s*.16,.34,0,.08,.07,.08).rotation.z=PI/2
  // Warm boom lamp over the ridge miniature
  beam(n3G,C.gold,[-.85,.92,-.38],[-.55,1.62,-.15],.028)
  const spotShade=cone(n3G,C.dark,-.42,1.56,-.06,.22,.2,.22)
  const spotBulbMat=glowMat(tk,'#fff0a6','#ffbf36',.75)
  mesh(n3G,tk.geo(new T.SphereGeometry(.07,8,6)),spotBulbMat,-.42,1.46,-.06).castShadow=false
  // Beacons
  const beacons=[
    createBeacon(scene,tk,'p1',-2.15,.016,.55,C.amber,.95,false),
    createBeacon(scene,tk,'n3',2.45,.016,.85,C.teal,.95,false),
    createBeacon(scene,tk,'movie',.25,.016,-2.55,C.red,1.15,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([.1,1.65,0],[12,9.7,13.2],[-4.6,-.65,-3.9],[4.5,4.35,3.7],1.06)
  const spots=[
    {position:vec(-2.15,1.95,.55),label:'双版审片台',key:'p1'},
    {position:vec(2.45,1.95,.85),label:'静音试剪角',key:'n3'},
    {position:vec(.25,2.75,-2.95),label:'缆车放映幕',key:'movie'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[-.7,2.8],solids:[
      footprint(p1G,2.2,1.3,'p1'),footprint(p1G,.72,.76,'p1',0,1.05),
      footprint(n3G,2.1,1.34,'n3'),footprint(screenG,5.9,.46,'movie'),
      footprint(projStand,.68,.58),footprint(scene,.55,.92,'',-3.48,2.35)
    ]},
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      // Marquee chasing bulbs
      for(const mb of mBulbs){
        const wave=.5+.5*Math.sin(t*4-mb.idx*.65)
        mb.m.emissiveIntensity=(activeKey==='movie'?.9:.38)+.55*wave
      }
      // 3D Cable car smoothly gliding across valley frame
      const mHot=activeKey==='movie'
      const u=.5+.46*Math.sin(t*(mHot?.72:.42))
      tram.position.set(-2.15+u*4.3,.32-.32*Math.sin(u*PI)-.12*u,.32)
      tram.rotation.z=.04*Math.sin(t*2.1)
      tramLampMat.emissiveIntensity=mHot?1.35:.82
      progBar.scale.x=Math.max(.05,u*4.66)
      progBar.position.x=-2.33+progBar.scale.x/2
      reelA.rotation.z=-t*(mHot?3.2:1.6)
      reelB.rotation.z=-t*(mHot?3.2:1.6)
      beamMat.opacity=mHot?.28:.12+.04*Math.sin(t*2.5)
      // p1 jog-wheel & clapperboard
      const p1Hot=activeKey==='p1'
      wheel.rotation.y=Math.sin(t*(p1Hot?2.6:.9))*.8
      clapTop.rotation.z=p1Hot?.35*Math.abs(Math.sin(t*4)):.08
      // n3 VU bars & boom lamp
      const n3Hot=activeKey==='n3'
      vuBars.forEach((vb,i)=>{
        const hBar=n3Hot?.22+.18*Math.abs(Math.sin(t*6+i)):.06+.14*Math.abs(Math.sin(t*2.6+i*1.3))
        vb.scale.y=hBar/.18
        vb.position.y=.98+hBar/2
      })
      spotBulbMat.emissiveIntensity=n3Hot?1.35:.68
      spotShade.rotation.z=.18+.06*Math.sin(t*1.2)
    },
    dispose(){tk.dispose()}
  }
}

// ============================================================
// ROOM 3: AI 实验室 (turn2 / p6 / p7)
// ============================================================
function buildAILab(tk,scene){
  setupLighting(scene,tk,{
    bg:'#e4f1ef',
    hemiSky:'#fbffff',hemiGround:'#adc3c7',hemiInt:1.3,
    keyColor:'#fff7eb',keyInt:1.8,keyPos:[8,13,10],
    rimColor:'#d2d5ff',rimInt:.58,rimPos:[-9,7,7],
    fillColor:'#e0fff9',fillInt:.32
  })
  const w=8.4,d=6.8,h=4.0
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#2e4c5c',trim:'#cbe3e4',
    wall:'#f4fbfb',wallLeft:'#eaf5f6',wainscot:C.teal,cap:'#175e64',baseboard:C.dark,
    floorCtx:makeTileFloorCtx('#edf4f6','#d8e9ec',8,'rgba(32,137,137,.14)')
  })
  // Futuristic teal glass ribbon along upper walls
  box(statics,waterGlass,0,2.95,-d/2+.05,w-.2,.62,.06)
  box(statics,waterGlass,-w/2+.05,2.95,0,.06,.62,d-.2)
  for(let i=-3;i<=3;i++)box(statics,C.teal,i*1.2,2.95,-d/2+.08,.09,.68,.08)
  for(let i=-2;i<=2;i++)box(statics,C.teal,-w/2+.08,2.95,i*1.18,.08,.68,.09)
  // Server rack louvers tucked in back-left corner
  const rack=group(scene,-3.55,0,-2.65)
  box(rack,C.dark,0,1.15,0,.88,2.28,.82)
  const leds=[]
  for(let r=0;r<5;r++){
    const lm=glowMat(tk,r%2?C.mint:C.yellow,r%2?C.mint:C.yellow,.65)
    const strip=mesh(rack,tk.geo(new T.BoxGeometry(.62,.08,.05)),lm,0,.55+r*.36,.42)
    strip.castShadow=false;leds.push({m:lm,idx:r})
  }
  // Mini rooftop-style dish accent perched on cutaway lip
  const dish=group(scene,-2.9,h+.12,-d/2-.18);dish.rotation.z=-.55
  cyl(statics,C.teal,-2.9,h+.22,-d/2-.18,.12,.38,.12)
  const dishGeo=tk.geo(new T.SphereGeometry(.56,16,8,0,tau,PI*.6,PI*.4))
  mesh(dish,dishGeo,C.cream,0,.38,0)
  ball(dish,C.red,0,.46,0,.08)
  // Subtle floor guide lanes (mint / indigo) + potted plant
  box(statics,C.mint,-1.1,.015,1.8,2.6,.02,.08)
  box(statics,C.indigo,2.15,.015,1.65,1.7,.02,.08)
  addPlant(statics,-3.5,0,2.6,.9,C.indigo)
  // --- Station 1: turn2 (Articulated AI robotic arm + parcel conveyor + cute rover!) ---
  const conv=group(scene,-.85,0,1.25)
  for(const sx of [-1.2,1.2])box(conv,C.dark,sx,.32,0,.18,.64,.78)
  soft(conv,'#20696b',0,.62,0,3.05,.26,.94)
  for(let i=-7;i<=7;i++)box(conv,i%2?C.yellow:C.slate,i*.2,.64,.48,.16,.07,.03)
  const rollers=[]
  for(let i=-6;i<=6;i++){
    const rl=cyl(conv,i%2?'#a9bfc9':'#7b95a3',i*.21,.76,0,.07,.86,.07)
    rl.rotation.x=PI/2;rollers.push(rl)
  }
  // Moving parcels (with one special violet-mint Round-2 swap parcel!)
  const parcels=[]
  for(let i=0;i<3;i++){
    const pg=group(conv,-.9+i*.85,1.02,0)
    box(pg,i===1?C.indigo:'#df8234',0,0,0,.48,.46,.48)
    box(pg,i===1?C.mint:C.cream,0,0,0,.085,.475,.495)
    parcels.push(pg)
  }
  // Articulated gold-and-navy robot arm beside conveyor!
  const armBase=group(conv,1.02,.76,-.72)
  cyl(armBase,C.dark,0,.14,0,.32,.28,.32)
  const shoulder=group(armBase,0,.32,0)
  cyl(shoulder,C.dark,0,0,0,.16,.34,.16).rotation.x=PI/2
  beam(shoulder,C.gold,[0,0,0],[.15,.95,0],.11)
  const elbow=group(shoulder,.15,.95,0)
  cyl(elbow,C.dark,0,0,0,.14,.32,.14).rotation.x=PI/2
  beam(elbow,C.gold,[0,0,0],[-.82,-.12,.18],.095)
  const wrist=group(elbow,-.82,-.12,.18)
  const wristLamp=glowMat(tk,'#ffe68a','#ffba33',.8)
  mesh(wrist,tk.geo(new T.CylinderGeometry(.12,.12,.22,12)),wristLamp,0,0,0).rotation.x=PI/2
  const fingerL=box(wrist,-.08,-.18,0,.05,.24,.09)
  const fingerR=box(wrist,.08,-.18,0,.05,.24,.09)
  // Cute wheeled rover on glowing mint charging pad
  const rover=group(scene,1.95,0,2.15);rover.rotation.y=-.5
  soft(rover,C.dark,0,.04,0,1.08,.08,.86)
  const dockGlow=glowMat(tk,C.mint,C.mint,.45)
  mesh(rover,tk.geo(new T.BoxGeometry(.76,.02,.56)),dockGlow,0,.085,0).castShadow=false
  const roverBody=group(rover,0,.32,0)
  soft(roverBody,C.cream,0,0,0,.64,.3,.48)
  box(roverBody,C.dark,0,.03,.24,.44,.15,.04)
  for(const sx of [-.11,.11])ball(roverBody,C.mint,sx,.03,.265,.038)
  for(const sx of [-.28,.28])for(const sz of [-.15,.15])cyl(roverBody,C.dark,sx,-.14,sz,.1,.09,.1).rotation.z=PI/2
  beam(roverBody,C.stone,[-.14,.16,-.08],[-.14,.38,-.08],.016)
  const antMat=glowMat(tk,C.yellow,C.yellow,.7)
  mesh(roverBody,tk.geo(new T.SphereGeometry(.045,8,6)),antMat,-.14,.42,-.08).castShadow=false
  // --- Station 2: p6 (AgentBench dual-browser eval console, back-center-left) ---
  const p6G=group(scene,-1.45,0,-2.05)
  box(p6G,C.dark,0,.43,0,2.35,.82,1.15)
  box(p6G,C.white,0,.88,0,2.48,.1,1.26)
  // Two side-by-side miniature browser screens (ok green vs broken coral button!)
  for(const [mx,broken] of [[-.56,false],[.56,true]]){
    const uiCtx=canvas(200,148)
    uiCtx.fillStyle='#f5f9fb';uiCtx.fillRect(0,0,200,148)
    uiCtx.fillStyle=broken?'#504068':'#20898d';uiCtx.fillRect(0,0,200,26)
    uiCtx.fillStyle='#dfe9ee';uiCtx.beginPath();uiCtx.roundRect(14,40,172,22,6);uiCtx.fill()
    uiCtx.fillStyle=broken?'#f06c55':'#38c9a8';uiCtx.beginPath();uiCtx.roundRect(14,76,78,50,8);uiCtx.fill()
    uiCtx.fillStyle='#cbd8e0';uiCtx.beginPath();uiCtx.roundRect(108,76,78,20,5);uiCtx.fill()
    uiCtx.beginPath();uiCtx.roundRect(108,106,56,20,5);uiCtx.fill()
    // Warning dot on broken right card
    if(broken){uiCtx.fillStyle='#ffda54';uiCtx.beginPath();uiCtx.arc(72,96,11,0,tau);ctxExclaim(uiCtx,72,96)}
    else{uiCtx.fillStyle='#ffffff';uiCtx.beginPath();uiCtx.arc(53,101,10,0,tau);uiCtx.fill()}
    box(p6G,C.dark,mx,1.42,-.28,1.02,.76,.08)
    planeMesh(p6G,tk,.92,.66,basicTex(tk,uiCtx),mx,1.42,-.235)
    box(p6G,C.slate,mx,.98,-.28,.16,.18,.1)
  }
  const okDome=glowMat(tk,C.mint,C.mint,.55)
  const errDome=glowMat(tk,C.coral,C.coral,.55)
  mesh(p6G,tk.geo(new T.SphereGeometry(.09,10,8)),okDome,-.56,1.0,.24).castShadow=false
  const errSphere=mesh(p6G,tk.geo(new T.SphereGeometry(.09,10,8)),errDome,.56,1.0,.24)
  errSphere.castShadow=false
  // Narrow mobile viewport test rig beside desktop screens
  const phoneRig=group(p6G,1.18,1.2,-.08);phoneRig.rotation.y=-.35
  box(phoneRig,C.dark,0,0,0,.38,.66,.06)
  box(phoneRig,'#7fd4fa',0,.02,.036,.3,.54,.02)
  box(phoneRig,C.coral,0,-.12,.05,.22,.12,.015)
  // --- Station 3: p7 (AgentFlow Studio standing Kanban board & handoff cart, right!) ---
  const p7G=group(scene,2.45,0,-.85);p7G.rotation.y=-.45
  for(const sx of [-1.06,1.06])cyl(p7G,C.dark,sx,1.22,0,.055,2.42,.055)
  box(p7G,C.white,0,1.62,0,2.24,1.64,.12)
  box(p7G,C.indigo,0,2.44,0,2.28,.1,.15)
  box(p7G,C.teal,0,.8,0,2.28,.1,.15)
  // Column lanes + tactile colored Kanban cards with dependency connector arcs
  const cards=[]
  const kDefs=[
    [-.68,2.0,C.indigo],[-.68,1.42,C.blue],
    [0,2.08,C.teal],[0,1.5,C.amber],
    [.68,1.8,C.coral],[.68,1.22,C.mint]
  ]
  for(const [cx,cy,col] of kDefs){
    const c=box(p7G,col,cx,cy,.095,.5,.36,.055)
    cards.push({obj:c,z0:.095})
  }
  // Dependency tubes connecting cards across columns
  beam(p7G,C.gold,[-.42,2.0,.12],[-.25,2.08,.12],.022).castShadow=false
  beam(p7G,C.gold,[.26,2.08,.12],[.43,1.8,.12],.022).castShadow=false
  beam(p7G,C.gold,[-.42,1.42,.12],[-.25,1.5,.12],.022).castShadow=false
  beam(p7G,C.gold,[.26,1.5,.12],[.43,1.22,.12],.022).castShadow=false
  // Little handoff wooden tray right in front
  box(p7G,C.oakL,0,.48,.62,1.08,.09,.56)
  box(p7G,C.oak,0,.6,.62,.76,.14,.42)
  cyl(p7G,C.cream,-.1,.74,.62,.06,.34,.06).rotation.z=PI/2
  const unlockedMat=glowMat(tk,C.mint,C.mint,.55)
  mesh(p7G,tk.geo(new T.SphereGeometry(.075,8,6)),unlockedMat,.68,2.14,.14).castShadow=false
  const beacons=[
    createBeacon(scene,tk,'turn2',-.85,.016,1.25,C.amber,1.05,false),
    createBeacon(scene,tk,'p6',-1.45,.016,-2.05,C.indigo,.95,false),
    createBeacon(scene,tk,'p7',2.45,.016,-.85,C.teal,.95,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([0,1.55,0],[12,9.8,13.2],[-4.7,-.65,-4.0],[4.6,4.55,3.7],1.06)
  const spots=[
    {position:vec(-.85,1.88,1.25),label:'机械臂流水线',key:'turn2'},
    {position:vec(-1.45,2.22,-2.05),label:'评测终端',key:'p6'},
    {position:vec(2.45,2.55,-.85),label:'交接任务板',key:'p7'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[.45,2.9],solids:[
      footprint(conv,3.05,.94,'turn2'),footprint(conv,.62,.62,'turn2',1.02,-.72),
      footprint(p6G,2.48,1.26,'p6'),footprint(p7G,2.28,.16,'p7'),
      footprint(p7G,1.08,.56,'p7',0,.62),footprint(rover,.95,.76),
      footprint(rack,.88,.82),footprint(scene,.54,.54,'',-3.5,2.6)
    ]},
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      // Server rack blinkers
      for(const l of leds)l.m.emissiveIntensity=.35+.5*Math.abs(Math.sin(t*2.4+l.idx*1.1))
      // turn2: conveyor rollers, parcels, robot arm, rover!
      const tHot=activeKey==='turn2'
      for(const rl of rollers)rl.rotation.y=t*(tHot?4:1.6)
      parcels.forEach((pg,i)=>{
        const u=((t*(tHot?.45:.2))+i/parcels.length)%1
        pg.position.x=-1.15+u*2.25
        pg.position.y=1.02+(i===1&&tHot?.2+.08*Math.sin(t*5):0)
      })
      shoulder.rotation.z=.22*Math.sin(t*(tHot?2.8:1.1))
      shoulder.rotation.y=.35*Math.sin(t*.7)
      elbow.rotation.z=-.18+.28*Math.sin(t*(tHot?2.8:1.1)+.8)
      const grip=tHot?.06+.05*Math.sin(t*6):.08
      fingerL.position.x=-grip;fingerR.position.x=grip
      wristLamp.emissiveIntensity=tHot?1.3:.7
      roverBody.position.y=.32+.02*Math.sin(t*3.2)
      dockGlow.emissiveIntensity=.35+.28*Math.sin(t*2.8)
      antMat.emissiveIntensity=.5+.45*Math.sin(t*4)
      // p6: eval screen lights & mobile rig pop
      const p6Hot=activeKey==='p6'
      okDome.emissiveIntensity=.4+.3*Math.sin(t*2.2)
      errDome.emissiveIntensity=(p6Hot?1.1:.5)+.4*Math.sin(t*4.8)
      errSphere.scale.setScalar(p6Hot?1.35:1)
      phoneRig.position.y=1.2+(p6Hot?.12+.04*Math.sin(t*4):0)
      // p7: cascading card lift
      const p7Hot=activeKey==='p7'
      cards.forEach((c,i)=>{
        c.obj.position.z=c.z0+(p7Hot?.12*Math.max(0,Math.sin(t*4.5-i*.7)):.015*Math.sin(t*1.8+i))
      })
      unlockedMat.emissiveIntensity=p7Hot?1.25:.45+.25*Math.sin(t*3.1)
    },
    dispose(){tk.dispose()}
  }
}

// ============================================================
// ROOM 4: 山顶图书馆 (n0 / n1 / n2 / n3 / n4 / summit)
// ============================================================
function makeFolio(parent,tk,x,y,z,col,totem,rotY=0,onStand=true){
  const g=group(parent,x,y,z);g.rotation.y=rotY
  if(onStand){
    cyl(g,C.oakD,0,.04,0,.42,.08,.42)
    cyl(g,C.wood,0,.44,0,.1,.78,.1)
    box(g,C.oakL,0,.84,0,.92,.09,.72)
  }
  const bookG=group(g,0,onStand?.94:.06,0)
  // Chunky bound hardcover volume
  soft(bookG,col,0,.1,0,.64,.16,.5)
  box(bookG,C.cream,.02,.1,0,.58,.11,.44)
  box(bookG,C.gold,-.31,.1,0,.05,.16,.48)
  box(bookG,C.gold,.02,.185,0,.38,.015,.26)
  // Bookmark ribbon peeking out
  box(bookG,C.red,.08,.04,.27,.06,.02,.14)
  // Signature miniature totem atop the folio!
  const totG=group(bookG,0,.38,0)
  if(totem==='scale'){
    beam(totG,C.gold,[-.18,.08,0],[.18,.08,0],.018)
    cyl(totG,C.gold,0,-.04,0,.025,.24,.025)
    ball(totG,C.sky,-.18,.02,0,.06);ball(totG,C.coral,.18,.02,0,.06)
  }else if(totem==='lens'){
    const rim=mesh(totG,tk.geo(new T.TorusGeometry(.11,.025,6,16)),paint(C.gold),0,.06,0)
    beam(totG,C.dark,[.07,-.02,0],[.18,-.14,0],.024)
  }else if(totem==='glass'){
    cone(totG,C.amber,0,-.06,0,.09,.16,.09)
    cone(totG,C.amber,0,.08,0,.09,.16,.09).rotation.z=PI
    for(const sy of [-.14,.16])cyl(totG,C.oakD,0,sy,0,.11,.03,.11)
  }else if(totem==='tram'){
    soft(totG,C.red,0,0,0,.28,.2,.14)
    box(totG,C.cream,0,.04,0,.26,.09,.15)
    box(totG,C.dark,0,.14,0,.05,.08,.05)
  }else if(totem==='hand'){
    // Playful wooden artist mannequin palm & 5 fanned fingers (IRONHOLD nod!)
    soft(totG,'#e2b27e',0,-.04,0,.18,.18,.07)
    for(let f=0;f<5;f++){
      const a=-.65+f*.32
      const fg=group(totG,Math.sin(a)*.07,.05,0);fg.rotation.z=-a
      cyl(fg,'#e2b27e',0,.09,0,.022,.16,.022)
    }
  }
  return {g,bookG,totG,y0:onStand?.94:.06}
}

function buildLibrary(tk,scene){
  setupLighting(scene,tk,{
    bg:'#e7efe8',
    hemiSky:'#fffbef',hemiGround:'#b2c2b6',hemiInt:1.28,
    keyColor:'#fff1d4',keyInt:1.82,keyPos:[8,14,11],
    rimColor:'#c8e6df',rimInt:.55,rimPos:[-10,7,6],
    fillColor:'#ffe7c2',fillInt:.32
  })
  const w=8.8,d=7.0,h=4.4
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#7f6e59',trim:'#dbcaa9',
    wall:C.cream,wallLeft:'#fae7cb',wainscot:C.teal,cap:'#176363',baseboard:C.oakD,
    floorCtx:makeWoodFloorCtx(['#c98c54','#b87c44','#d2985d','#bf824a'],14)
  })
  // Round teal-and-cream woven medallion library rug
  const roundRugCtx=canvas(384,384)
  roundRugCtx.fillStyle='#1c7e7c';roundRugCtx.fillRect(0,0,384,384)
  roundRugCtx.strokeStyle=C.amber;roundRugCtx.lineWidth=18
  roundRugCtx.beginPath();roundRugCtx.arc(192,192,164,0,tau);roundRugCtx.stroke()
  roundRugCtx.strokeStyle=C.cream;roundRugCtx.lineWidth=6
  roundRugCtx.beginPath();roundRugCtx.arc(192,192,140,0,tau);roundRugCtx.stroke()
  roundRugCtx.fillStyle='#249994'
  roundRugCtx.beginPath();roundRugCtx.arc(192,192,102,0,tau);roundRugCtx.fill()
  roundRugCtx.fillStyle=C.cream
  for(let i=0;i<12;i++){
    const a=i*tau/12
    roundRugCtx.beginPath();roundRugCtx.arc(192+Math.cos(a)*118,192+Math.sin(a)*118,5,0,tau);roundRugCtx.fill()
  }
  const rug=mesh(scene,tk.geo(new T.CircleGeometry(2.35,32)),lambertTex(tk,roundRugCtx),-.4,.014,.6,1,1,1)
  rug.rotation.x=-PI/2;rug.castShadow=false;rug.receiveShadow=true
  // Grand arched tall window on left wall with golden alpine vista
  const win=addWindow(scene,tk,-w/2+.08,2.65,-.4,1.6,2.15,C.teal,true,false)
  win.rotation.y=PI/2
  // Tall oak bookcase spanning back-left wall
  const shelf=group(scene,-1.95,0,-d/2+.36)
  box(shelf,C.oakD,0,1.72,-.22,3.4,3.4,.12)
  for(const sx of [-1.66,0,1.66])box(shelf,C.oak,sx,1.72,0,.14,3.42,.56)
  const bookPalette=[C.coral,C.blue,C.amber,C.plum,C.teal,C.red,C.sage]
  for(let r=0;r<4;r++){
    const sy=.28+r*.82
    box(shelf,C.oakL,0,sy,0,3.44,.09,.58)
    for(let k=0;k<11;k++){
      const bx=-1.48+k*.29
      if(Math.abs(bx)<.12)continue
      const bh=.42+((r*7+k*3)%4)*.07
      box(shelf,bookPalette[(r*3+k)%bookPalette.length],bx,sy+.05+bh/2,.02,.21,bh,.36)
    }
  }
  // Iconic golden-rimmed turret clock medallion centered high on back wall!
  const clockG=group(scene,.85,3.55,-d/2+.16)
  cyl(clockG,C.dark,0,0,0,.62,.16,.62).rotation.x=PI/2
  cyl(clockG,C.gold,0,0,.06,.56,.08,.56).rotation.x=PI/2
  cyl(clockG,C.white,0,0,.1,.49,.05,.49).rotation.x=PI/2
  for(let i=0;i<12;i++){
    const a=i*PI/6
    box(clockG,C.dark,.38*Math.cos(a),.38*Math.sin(a),.135,i%3?.05:.1,.028,.02).rotation.z=a
  }
  const ch=group(clockG,0,0,.15),cm=group(clockG,0,0,.16)
  box(ch,C.dark,0,.12,0,.044,.26,.02)
  box(cm,C.oakD,0,.17,0,.032,.36,.02)
  ball(clockG,C.brick,0,0,.175,.05)
  // Rolling miniature globe & plant
  const globe=group(statics,-3.55,0,-2.6)
  cyl(globe,C.oakD,0,.42,0,.08,.84,.08)
  cyl(globe,C.oakD,0,.04,0,.28,.08,.28)
  const globeBall=mesh(scene,tk.geo(new T.SphereGeometry(.32,14,10)),ownedMat(tk,T.MeshLambertMaterial,{color:'#48a2b3'}),-3.55,1.08,-2.6)
  mesh(statics,tk.geo(new T.TorusGeometry(.38,.028,6,20)),paint(C.gold),-3.55,1.08,-2.6).rotation.x=.55
  addPlant(statics,-3.65,0,2.75,.95,C.terracotta)
  // Elevated wooden mezzanine lookout balcony on right-back for `summit`!
  const deck=group(scene,2.85,0,-2.05)
  box(deck,C.oak,0,1.45,0,2.85,.18,2.55)
  for(const sx of [-1.28,1.28])for(const sz of [-1.1,1.1])box(deck,C.oakD,sx,.72,sz,.14,1.44,.14)
  // Each tread rises towards the balcony, with its top also serving as the walk surface.
  const end=deck.position.x-2.85/2
  const stairs={start:end-1.12,end,z:deck.position.z+.55,halfWidth:.51,edge:deck.position.z+1.275,steps:4,rise:1.54/4}
  const tread=(end-stairs.start)/stairs.steps
  for(let s=0;s<stairs.steps;s++){
    const top=(s+1)*stairs.rise
    box(scene,s%2?C.oakL:C.oak,stairs.start+(s+.5)*tread,top/2,stairs.z,tread,top,stairs.halfWidth*2)
  }
  // Balcony wooden guardrail
  for(let i=-3;i<=3;i++)box(deck,C.wood,i*.42,1.92,1.2,.08,.8,.08)
  box(deck,C.oakL,0,2.34,1.2,2.8,.1,.14)
  // Brass hilltop lookout telescope on the mezzanine!
  const scopeBase=group(deck,.15,1.54,-.15)
  for(let i=0;i<3;i++){
    const a=i*tau/3
    beam(scopeBase,C.dark,[Math.cos(a)*.38,0,Math.sin(a)*.38],[0,1.12,0],.034)
  }
  const scopeHead=group(scopeBase,0,1.16,0);scopeHead.rotation.y=-.58
  const scopeTube=group(scopeHead,0,0,0);scopeTube.rotation.x=-.26
  cyl(scopeTube,C.gold,0,0,0,.11,1.05,.11).rotation.x=PI/2
  cyl(scopeTube,C.dark,0,0,.52,.135,.16,.135).rotation.x=PI/2
  cyl(scopeTube,C.teal,0,0,.1,.12,.16,.12).rotation.x=PI/2
  cyl(scopeTube,C.dark,0,0,-.52,.085,.14,.085).rotation.x=PI/2
  mesh(scopeTube,tk.geo(new T.CylinderGeometry(.095,.095,.05,12)),waterGlass,0,0,.6).rotation.x=PI/2
  // Warm brass lookout lantern on balcony corner
  cyl(deck,C.dark,1.12,1.72,1.08,.07,.4,.07)
  const summLanternMat=glowMat(tk,'#ffe68a','#ffb538',.68)
  mesh(deck,tk.geo(new T.BoxGeometry(.22,.28,.22)),summLanternMat,1.12,2.04,1.08).castShadow=false
  cone(deck,C.dark,1.12,2.24,1.08,.2,.14,.2).rotation.y=PI/4
  // --- 5 Spaciously Distributed Journal Folio Stations (n0..n4) ---
  // Layout forms a clean 2x3 staggered grid in isometric camera projection:
  // Upper row: n0 (left) · n1 (center-back) · summit (right balcony!)
  // Lower row: n2 (front-left) · n3 (front-center) · n4 (front-right)
  const f0=makeFolio(scene,tk,-3.05,0,-1.55,'#eb533a','scale',.55)
  const f1=makeFolio(scene,tk,-.55,0,-2.15,'#377ec8','lens',.15)
  const f2=makeFolio(scene,tk,-2.65,0,1.55,'#f5b42e','glass',.42)
  // n3 center cozy reading table with plush pouf
  const readTbl=group(scene,.1,0,1.15)
  box(readTbl,C.oakL,0,.68,0,1.65,.11,1.15)
  for(const sx of [-.68,.68])for(const sz of [-.42,.42])box(readTbl,C.oakD,sx,.34,sz,.1,.68,.1)
  const f3=makeFolio(readTbl,tk,0,.74,0,'#7c5fb1','tram',.18,false)
  cyl(scene,C.coral,.15,.22,2.45,.38,.36,.38)
  const f4=makeFolio(scene,tk,2.85,0,1.45,'#289f84','hand',-.4)
  const folios=[['n0',f0],['n1',f1],['n2',f2],['n3',f3],['n4',f4]]
  const ribbons=folios.map(([key,folio],i)=>{
    const mat=glowMat(tk,C.yellow,C.amber,.85)
    const spine=box(shelf,mat,-1.48+i*.58,2.99,.32,.11,.45,.05)
    const marker=box(folio.bookG,mat,.08,.09,.29,.095,.055,.18)
    spine.visible=marker.visible=false
    return {key,spine,marker}
  })
  // Floating golden dust motes near the tall window
  const moteMat=ownedMat(tk,T.MeshBasicMaterial,{color:'#fff5bf',transparent:true,opacity:.68,depthWrite:false})
  const moteGeo=tk.geo(new T.SphereGeometry(.038,6,6))
  const motes=[]
  for(let i=0;i<10;i++){
    const m=mesh(scene,moteGeo,moteMat,-3.1+(i%4)*.48,1.1+(i*.3)%2.6,-1.6+(i%3)*.85)
    m.castShadow=m.receiveShadow=false
    motes.push({m,x:m.position.x,y:m.position.y,z:m.position.z,i})
  }
  const beacons=[
    createBeacon(scene,tk,'n0',-3.05,.016,-1.55,'#eb533a',.62,false),
    createBeacon(scene,tk,'n1',-.55,.016,-2.15,'#377ec8',.62,false),
    createBeacon(scene,tk,'n2',-2.65,.016,1.55,'#f5b42e',.62,false),
    createBeacon(scene,tk,'n3',.1,.016,1.15,'#7c5fb1',.78,false),
    createBeacon(scene,tk,'n4',2.85,.016,1.45,'#289f84',.62,false),
    createBeacon(scene,tk,'summit',3.0,1.54,-2.2,C.gold,.72,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([0,1.75,-.15],[12.8,10.4,14.2],[-4.9,-.65,-4.2],[4.8,4.65,3.8],1.06)
  const spots=[
    {position:vec(-3.05,1.65,-1.55),label:'手记 · 数值核对',key:'n0'},
    {position:vec(-.55,1.65,-2.15),label:'手记 · 第二轮改口',key:'n1'},
    {position:vec(-2.65,1.65,1.55),label:'手记 · 断档累计',key:'n2'},
    {position:vec(.1,1.48,1.15),label:'手记 · 52 秒试剪',key:'n3'},
    {position:vec(2.85,1.65,1.45),label:'手记 · 反向手指',key:'n4'},
    {position:vec(3.0,3.12,-2.2),label:'山顶观景台',key:'summit'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[-1.35,2.75],stairs,solids:[
      ...folios.filter(([k])=>k!=='n3').map(([k,f])=>footprint(f.g,.92,.78,k)),
      footprint(readTbl,1.65,1.15,'n3'),footprint(scene,.7,.7,'',.15,2.45),
      footprint(deck,.82,.78,'summit',.15,-.15),footprint(deck,2.8,.14,'',0,1.2),
      footprint(shelf,3.45,.58),footprint(scene,.68,.68,'',-3.55,-2.6),
      footprint(scene,.56,.56,'',-3.65,2.75)
    ]},
    markSeen(keys){
      for(const {key,spine,marker} of ribbons)spine.visible=marker.visible=keys.has(key)
    },
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      cm.rotation.z=-t*.36
      ch.rotation.z=-t*.03-2.2
      globeBall.rotation.y=t*.32
      for(const [k,f] of folios){
        const hot=activeKey===k
        f.bookG.position.y=f.y0+(hot?.12+.04*Math.sin(t*4.5):0)
        f.totG.rotation.y=t*(hot?1.9:.6)
        f.totG.position.y=.38+(hot?.09+.04*Math.sin(t*5):.02*Math.sin(t*1.8))
      }
      // Summit telescope gentle sweep + warm lantern pulse
      const sHot=activeKey==='summit'
      scopeHead.rotation.y=-.58+.22*Math.sin(t*(sHot?1.6:.5))
      summLanternMat.emissiveIntensity=sHot?1.25:.62+.18*Math.sin(t*2.7)
      // Golden sunlit motes
      for(const mt of motes){
        mt.m.position.y=mt.y+.18*Math.sin(t*.9+mt.i)
        mt.m.position.x=mt.x+.08*Math.cos(t*.6+mt.i*1.7)
      }
    },
    dispose(){tk.dispose()}
  }
}

// ============================================================
// ROOM 5: 像素游戏厅 (p3 / ramp / race)
// ============================================================
function makePlayerScreenCtx(){
  const ctx=canvas(240,220)
  ctx.fillStyle='#192849';ctx.fillRect(0,0,240,220)
  // Top tiny glowing vinyl progress arc
  ctx.strokeStyle='#46ffe3';ctx.lineWidth=8
  ctx.beginPath();ctx.arc(120,62,36,0,tau);ctx.stroke()
  ctx.fillStyle='#ffcf47';ctx.beginPath();ctx.arc(120,62,14,0,tau);ctx.fill()
  // Four clean geometric lyric bars (no text!) — uniform base so glowing 3D bar highlights active slot
  for(let i=0;i<4;i++){
    ctx.fillStyle='rgba(255,244,210,.32)'
    ctx.beginPath();ctx.roundRect(44,122+i*22,152,12,6);ctx.fill()
  }
  return ctx
}

function buildArcade(tk,scene){
  setupLighting(scene,tk,{
    bg:'#eee7f5',
    hemiSky:'#fff7ec',hemiGround:'#b2a8c9',hemiInt:1.25,
    keyColor:'#ffefd6',keyInt:1.82,keyPos:[8,13,10],
    rimColor:'#b7f3eb',rimInt:.6,rimPos:[-9,7,7],
    fillColor:'#ffe4ca',fillInt:.36
  })
  const w=8.4,d=6.8,h=4.0
  const statics=group(scene)
  buildShell(statics,tk,{
    w,d,h,plinth:'#243056',trim:'#ef4e27',
    wall:'#f5be4b',wallLeft:'#f0b53e',wainscot:C.teal,cap:'#b83e23',baseboard:C.dark,
    floorCtx:makeTileFloorCtx('#fff0c8','#2e9694',8,'rgba(36,48,86,.18)')
  })
  // Retro racing stripes & glowing neon border strips along back/left walls
  box(statics,C.red,0,2.55,-d/2+.04,w-.1,.24,.06)
  box(statics,C.cream,0,2.31,-d/2+.04,w-.1,.14,.06)
  box(statics,C.red,-w/2+.04,2.55,0,.06,.24,d-.1)
  box(statics,C.cream,-w/2+.04,2.31,0,.06,.14,d-.1)
  const neonMint=glowMat(tk,'#46ffe3','#19e8ca',.82)
  const neonGold=glowMat(tk,'#ffdf5c','#ffb324',.78)
  const neonCoral=glowMat(tk,'#ff6b72','#ff3a50',.72)
  mesh(scene,tk.geo(new T.BoxGeometry(w-.6,.07,.07)),neonMint,0,3.62,-d/2+.09).castShadow=false
  mesh(scene,tk.geo(new T.BoxGeometry(.07,.07,d-.6)),neonGold,-w/2+.09,3.62,0).castShadow=false
  // Chunky 3D voxel pixel-heart & invader wall relief (exact callback to place-5.png!)
  const heart=['01010','11111','11111','01110','00100']
  heart.forEach((row,ry)=>[...row].forEach((b,rx)=>{
    if(+b)box(statics,'#ff4f5a',-w/2+.09,3.3-ry*.18,.4+(rx-2)*.18,.08,.16,.16)
  }))
  const invader=['0100010','1111111','1011101','0111110','0100010']
  invader.forEach((row,ry)=>[...row].forEach((b,rx)=>{
    if(+b)box(statics,C.teal,2.65+(rx-3)*.17,3.32-ry*.17,-d/2+.1,.15,.15,.1)
  }))
  // --- Station 1: p3 (Mineradio neon player arcade cabinet + twin equalizer towers!) ---
  const p3G=group(scene,-2.15,0,-.55);p3G.rotation.y=.38
  soft(p3G,C.teal,0,1.08,0,1.25,2.14,.92)
  box(p3G,C.dark,0,1.42,.43,1.04,.88,.1)
  planeMesh(p3G,tk,.92,.78,basicTex(tk,makePlayerScreenCtx()),0,1.42,.49)
  // Animated glowing lyric indicator bar scanning over screen!
  const scanMat=glowMat(tk,C.yellow,C.amber,.9)
  const lyricBar=mesh(p3G,tk.geo(new T.BoxGeometry(.74,.05,.03)),scanMat,0,1.22,.51)
  lyricBar.castShadow=false
  // Console deck with joystick & glowing buttons
  box(p3G,C.cream,0,.92,.54,1.12,.14,.36)
  const stick=group(p3G,-.28,1.02,.56)
  cyl(stick,C.dark,0,.07,0,.025,.14,.025)
  ball(stick,C.coral,0,.16,0,.075)
  ball(p3G,C.yellow,.18,1.01,.58,.055)
  ball(p3G,C.mint,.36,1.01,.54,.055)
  // Spinning golden vinyl disc floating atop cabinet!
  const vinyl=group(p3G,0,2.45,.05)
  cyl(vinyl,C.dark,0,0,0,.38,.05,.38).rotation.x=PI/2
  cyl(vinyl,C.yellow,0,0,.03,.15,.05,.15).rotation.x=PI/2
  mesh(vinyl,tk.geo(new T.TorusGeometry(.27,.015,5,18)),neonMint,0,0,.03).castShadow=false
  // Twin animated 3D neon equalizer towers flanking cabinet
  const eqBars=[]
  for(const sx of [-.86,.86]){
    box(p3G,C.dark,sx,.85,0,.36,1.7,.68)
    for(let b=0;b<5;b++){
      const mat=b<2?neonMint:b<4?neonGold:neonCoral
      const bar=mesh(p3G,tk.geo(new T.BoxGeometry(.22,.16,.14)),mat,sx,.26+b*.24,.31)
      bar.castShadow=false;eqBars.push({bar,idx:b,side:sx})
    }
  }
  // --- Station 2: ramp (Playground neon jump-ramp + spinning wireframe orb!) ---
  const rampG=group(scene,.85,0,-1.95)
  // Curved jump ramp geometry (tracked!)
  const rW=1.85,rD=2.65
  const rGeo=tk.geo(new T.PlaneGeometry(rW,rD,16,24))
  rGeo.rotateX(-PI/2)
  const rPos=rGeo.attributes.position
  for(let i=0;i<rPos.count;i++){
    const ux=Math.abs(rPos.getX(i))/(rW/2),vz=rPos.getZ(i)/rD
    const k=Math.min(1,(1-ux)*4.5)
    rPos.setY(i,.68*Math.cos(PI*vz)**2*k*k*(3-2*k)+.03)
  }
  rGeo.computeVertexNormals()
  mesh(rampG,rGeo,C.dark,0,0,0).receiveShadow=true
  // Yellow side chevrons & mint launch stripes
  const chevrons=[]
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const vz=-1.05+i*.35,yy=.68*Math.cos(PI*vz/rD)**2+.055
    const ch=mesh(rampG,tk.geo(new T.BoxGeometry(.14,.04,.16)),i%2?neonGold:neonMint,s*.72,yy,vz)
    ch.castShadow=false;chevrons.push({ch,idx:i})
  }
  // Floating neon wireframe icosahedron orb + golden dots (playground.js tribute!)
  const orbPed=group(rampG,-1.35,0,.35)
  cyl(orbPed,C.dark,0,.08,0,.62,.16,.62)
  mesh(orbPed,tk.geo(new T.CylinderGeometry(.52,.52,.04,18)),neonMint,0,.17,0).castShadow=false
  const orb=group(orbPed,0,1.25,0)
  const icoBase=tk.geo(new T.IcosahedronGeometry(.58,1))
  const wireGeo=tk.geo(new T.WireframeGeometry(icoBase))
  const wireMat=ownedMat(tk,T.LineBasicMaterial,{color:'#19ffda'})
  const wire=new T.LineSegments(wireGeo,wireMat)
  const dotsMat=ownedMat(tk,T.PointsMaterial,{color:'#ffcd3b',size:.095})
  const dots=new T.Points(icoBase,dotsMat)
  const orbHalo=mesh(orb,tk.geo(new T.TorusGeometry(.76,.024,5,32)),neonMint,0,0,0)
  orbHalo.rotation.x=1.12;orbHalo.castShadow=false
  orb.add(wire,dots)
  // --- Station 3: race (Tabletop oval drift circuit + zooming mini camper car!) ---
  const raceG=group(scene,1.95,0,1.25);raceG.rotation.y=-.18
  // Raised wooden tabletop track plinth
  soft(raceG,C.oakD,0,.22,0,3.25,.42,2.25)
  soft(raceG,'#3b8c59',0,.42,0,3.05,.08,2.05)
  // Oval asphalt track via Torus-scaled flat ring mesh (tracked)
  const trackMat=ownedMat(tk,T.MeshLambertMaterial,{color:'#2b384e'})
  const trackShape=new T.Shape()
  trackShape.absellipse(0,0,1.32,.8,0,tau,false,0)
  const hole=new T.Path()
  hole.absellipse(0,0,.78,.36,0,tau,true,0)
  trackShape.holes.push(hole)
  const trackGeo=tk.geo(new T.ExtrudeGeometry(trackShape,{depth:.05,bevelEnabled:false}))
  trackGeo.rotateX(-PI/2)
  const track=mesh(raceG,trackGeo,trackMat,0,.465,0)
  track.castShadow=false;track.receiveShadow=true
  // Red-and-cream apex curbs + tiny pine tree & gantry arch
  for(let i=0;i<16;i++){
    const a=i*tau/16
    box(raceG,i%2?C.red:C.cream,Math.cos(a)*1.38,.49,Math.sin(a)*.84,.12,.06,.12)
  }
  cone(raceG,'#2b8a52',-.25,.76,0,.22,.56,.22)
  cone(raceG,'#5db846',.28,.68,.06,.17,.4,.17)
  // Start/finish glowing gantry arch (no text!)
  for(const sz of [-.31,-.89])box(raceG,C.dark,0,.85,sz,.09,.78,.09)
  mesh(raceG,tk.geo(new T.BoxGeometry(.12,.14,.72)),neonGold,0,1.22,-.6).castShadow=false
  // Miniature valley camper car zooming smoothly around the oval!
  const car=group(raceG,1.05,.62,0)
  soft(car,C.red,0,.04,0,.48,.22,.28)
  soft(car,C.cream,0,.18,-.02,.32,.14,.24)
  for(const wx of [-.14,.14])for(const wz of [-.14,.14])cyl(car,C.dark,wx,-.05,wz,.065,.06,.065).rotation.x=PI/2
  const carHeadMat=glowMat(tk,'#fff4a6','#ffd54f',.95)
  for(const wz of [-.08,.08])mesh(car,tk.geo(new T.SphereGeometry(.032,6,6)),carHeadMat,.25,.05,wz).castShadow=false
  // Beacons
  const beacons=[
    createBeacon(scene,tk,'p3',-2.15,.016,-.55,C.mint,.95,false),
    createBeacon(scene,tk,'ramp',.85,.016,-1.95,C.yellow,1.05,false),
    createBeacon(scene,tk,'race',1.95,.016,1.25,C.coral,1.15,false)
  ]
  finalizeStatic(statics,tk,true)
  const camera=makeOrthoCamera([0,1.55,0],[12,9.7,13.2],[-4.7,-.65,-4.0],[4.6,4.25,3.7],1.06)
  const spots=[
    {position:vec(-2.15,2.75,-.55),label:'歌词播放器',key:'p3'},
    {position:vec(.85,1.88,-1.95),label:'弹跳跳台',key:'ramp'},
    {position:vec(1.95,1.48,1.25),label:'迷你赛道',key:'race'}
  ]
  return {
    scene,camera,spots,
    floor:{w,d,spawn:[-1.1,2.45],solids:[
      footprint(p3G,2.08,1.15,'p3'),footprint(rampG,rW,rD,'ramp'),
      footprint(rampG,1.12,1.12,'ramp',-1.35,.35),footprint(raceG,3.25,2.25,'race')
    ]},
    update(t,activeKey){
      for(const b of beacons)b.update(t,activeKey)
      // Subtle neon pulse on wall tubes
      neonMint.emissiveIntensity=.65+.22*Math.sin(t*3.1)
      neonGold.emissiveIntensity=.65+.2*Math.cos(t*2.7)
      // p3: equalizer bounce, vinyl spin, joystick wiggle, lyric bar step!
      const p3Hot=activeKey==='p3'
      vinyl.rotation.z=-t*(p3Hot?3.2:1.2)
      stick.rotation.z=.22*Math.sin(t*(p3Hot?5.2:1.9))
      const stepIdx=Math.floor((t*.9)%4)
      lyricBar.position.y=1.356-stepIdx*.078
      scanMat.emissiveIntensity=p3Hot?1.4:.75
      eqBars.forEach(({bar,idx,side})=>{
        const amp=(p3Hot?1.5:1)*(.45+.55*Math.abs(Math.sin(t*4.5+idx*.9+(side>0?1.2:0))))
        bar.scale.set(1,.55+amp*.85,1)
      })
      // ramp: wireframe orb + chevron chase + wire/dot alternation on hover!
      const rHot=activeKey==='ramp'
      orb.rotation.set(.24*Math.cos(t*.7),t*(rHot?1.9:.8),.2)
      orb.position.y=1.28+.12*Math.sin(t*2.1)
      orbHalo.rotation.z=t*.65
      wire.visible=!(rHot&&Math.sin(t*4.2)>0)
      dots.visible=rHot||Math.sin(t*.7)>0
      chevrons.forEach(({ch,idx})=>{
        ch.scale.y=1+(rHot?.9:.4)*Math.max(0,Math.sin(t*5.2-idx*.9))
      })
      // race: mini camper laps around oval!
      const cHot=activeKey==='race'
      const lap=t*(cHot?2.35:1.15)
      const ax=1.05,az=.58
      const x=Math.cos(lap)*ax,z=Math.sin(lap)*az
      const dx=-Math.sin(lap)*ax,dz=Math.cos(lap)*az
      car.position.set(x,.62+.015*Math.abs(Math.sin(t*9)),z)
      car.rotation.y=Math.atan2(-dz,dx)
      car.rotation.x=cHot?-.08*Math.sin(lap):0
      carHeadMat.emissiveIntensity=cHot?1.4:.85
    },
    dispose(){tk.dispose()}
  }
}

function ctxTri(ctx,x1,y1,x2,y2,x3,y3){
  ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath()
}
function ctxExclaim(ctx,x,y){
  ctx.fill();ctx.fillStyle='#243056'
  ctx.fillRect(x-2,y-7,4,9);ctx.fillRect(x-2,y+4,4,3)
}

const BUILDERS=[buildCottage,buildLab,buildCinema,buildAILab,buildLibrary,buildArcade]

// A pocket-sized hiker. Keep its materials and instances in the owning room.
function makeVisitor(scene,tk){
  const root=group(scene),coat=group(root)
  const legs=[-.094,.094].map(x=>{
    const leg=group(root,x,.22,0)
    soft(leg,C.dark,0,-.09,.015,.14,.16,.16)
    soft(leg,C.oakD,0,-.14,.046,.15,.1,.22)
    return leg
  })
  soft(coat,C.red,0,.365,0,.37,.33,.29)
  soft(coat,C.teal,0,.38,-.18,.31,.29,.14)
  cyl(coat,C.cream,0,.535,-.185,.047,.37,.047).rotation.z=PI/2
  for(const x of [-.215,.215])soft(coat,C.red,x,.35,.035,.11,.22,.14)
  ball(coat,C.oakD,0,.635,0,.225,.22,.207)
  ball(coat,C.cream,0,.62,.1,.199,.159,.151)
  for(const x of [-.075,.075])ball(coat,C.dark,x,.635,.242,.023,.04,.024)
  cyl(coat,C.yellow,0,.76,.055,.282,.052,.28)
  ball(coat,C.amber,0,.779,0,.211,.144,.21)
  ball(coat,C.red,0,.917,0,.048)
  finalizeStatic(coat,tk,false)
  flatShadow(root,tk,.86,.68,0,.063,0,.55)
  // The narrow white outline stays visible behind the tallest cabinets.
  const halo=mesh(root,tk.geo(new T.RingGeometry(.32,.362,28)),ownedMat(tk,T.MeshBasicMaterial,
    {color:'#fffdf1',transparent:true,opacity:.93,depthWrite:false,depthTest:false}),0,.068,0)
  halo.rotation.x=-PI/2;halo.renderOrder=2
  root.traverse(obj=>obj.castShadow=false)
  return {
    root,
    pose(player,swing){
      root.position.set(player.x,player.y,player.z)
      root.rotation.y=player.yaw
      coat.position.y=.03*Math.abs(swing)
      legs[0].rotation.x=swing*.56;legs[1].rotation.x=-swing*.56
    }
  }
}

export function makeRoom(id){
  const idx=Number(id)
  if(!Number.isInteger(idx)||idx<0||idx>=BUILDERS.length){
    throw new RangeError('Unknown room id: '+id)
  }
  const tk=makeTracker()
  const scene=new T.Scene()
  const room=BUILDERS[idx](tk,scene)
  room.makeVisitor=()=>makeVisitor(scene,tk)
  return room
}
