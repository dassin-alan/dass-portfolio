import {T,PI,tau} from './art.js'
import {height,river,bank} from './terrain.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Original low-poly valley ecosystem in a tightly batched InstancedMesh pool.
// Typical draw calls: 6-7 dry day, 8-9 rainy night / horn burst, 4-5 low quality.

const clamp=(v,a,b)=>v<a?a:v>b?b:v
const lerp=(a,b,t)=>a+(b-a)*t
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const damp=(cur,target,k,dt)=>cur+(target-cur)*(1-Math.exp(-k*dt))

const _m4=new T.Matrix4()
const _pos=new T.Vector3()
const _quat=new T.Quaternion()
const _scl=new T.Vector3()
const _eul=new T.Euler()
const _col=new T.Color()

function makePool(scene,geo,mat,max,{transparent=false,order=0}={}){
  const inst=new T.InstancedMesh(geo,mat,max)
  inst.count=0
  inst.visible=false
  inst.castShadow=false
  inst.receiveShadow=false
  inst.frustumCulled=false
  inst.renderOrder=order
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  // Pre-allocate instanceColor so Three.js never recompiles shaders mid-session.
  for(let i=0;i<max;i++)inst.setColorAt(i,_col.setHex(0xffffff))
  if(inst.instanceColor)inst.instanceColor.setUsage(T.DynamicDrawUsage)
  if(transparent)mat.depthWrite=false
  scene.add(inst)
  let used=0
  return {
    inst,max,
    reset(){used=0},
    put(px,py,pz,rx,ry,rz,sx,sy,sz,hex,orderEuler='YXZ'){
      if(used>=max)return -1
      _eul.set(rx,ry,rz,orderEuler)
      _quat.setFromEuler(_eul)
      _pos.set(px,py,pz)
      _scl.set(sx,sy,sz)
      _m4.compose(_pos,_quat,_scl)
      inst.setMatrixAt(used,_m4)
      if(typeof hex==='number'||typeof hex==='string')_col.set(hex)
      else _col.copy(hex)
      inst.setColorAt(used,_col)
      return used++
    },
    commit(){
      inst.count=used
      inst.visible=used>0
      if(used>0){
        inst.instanceMatrix.needsUpdate=true
        if(inst.instanceColor)inst.instanceColor.needsUpdate=true
      }
      return used
    },
    get used(){return used}
  }
}

function makeWingGeometry(){
  // Sculpted tapered low-poly wing extending along +X (mirror sx=-1 for left wing).
  const g=new T.BufferGeometry()
  const pts=[
    // Inner wing root -> mid elbow -> swept tip
    0,0,.09,   .24,.03,.05,   0,0,-.09,
    .24,.03,.05, .24,.02,-.06, 0,0,-.09,
    .24,.03,.05, .48,-.01,-.03, .24,.02,-.06
  ]
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.computeVertexNormals()
  return g
}

function makePetalGeometry(){
  const g=new T.BufferGeometry()
  const pts=[
    0,0,.085,  .062,.012,0,  0,0,-.075,
    0,0,.085,  0,0,-.075,   -.062,.012,0
  ]
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.computeVertexNormals()
  return g
}

function makeRipplePool(scene,max){
  const geo=new T.RingGeometry(.76,1,24)
  geo.rotateX(-PI/2)
  const alphas=new Float32Array(max)
  const alphaAttr=new T.InstancedBufferAttribute(alphas,1)
  alphaAttr.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('aAlpha',alphaAttr)
  const mat=new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:T.DoubleSide,
    vertexShader:`
      attribute float aAlpha;
      varying float vAlpha;
      varying vec3 vColor;
      void main(){
        vAlpha=aAlpha;
        #ifdef USE_INSTANCING_COLOR
          vColor=instanceColor;
        #else
          vColor=vec3(1.);
        #endif
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }
    `,
    fragmentShader:`
      varying float vAlpha;
      varying vec3 vColor;
      void main(){
        if(vAlpha<=0.005)discard;
        gl_FragColor=vec4(vColor,vAlpha);
        #include <colorspace_fragment>
      }
    `
  })
  const inst=new T.InstancedMesh(geo,mat,max)
  inst.count=0
  inst.visible=false
  inst.frustumCulled=false
  inst.castShadow=false
  inst.receiveShadow=false
  inst.renderOrder=4
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<max;i++)inst.setColorAt(i,_col.setHex(0xffffff))
  if(inst.instanceColor)inst.instanceColor.setUsage(T.DynamicDrawUsage)
  scene.add(inst)
  let used=0
  return {
    inst,max,
    reset(){used=0},
    put(px,py,pz,rx,ry,rz,rad,alpha,hex,squashZ=1){
      if(used>=max||alpha<=.01||rad<=.01)return -1
      _eul.set(rx,ry,rz,'YXZ')
      _quat.setFromEuler(_eul)
      _pos.set(px,py,pz)
      _scl.set(rad,1,rad*squashZ)
      _m4.compose(_pos,_quat,_scl)
      inst.setMatrixAt(used,_m4)
      inst.setColorAt(used,_col.set(hex))
      alphas[used]=clamp(alpha,0,1)
      return used++
    },
    commit(){
      inst.count=used
      inst.visible=used>0
      if(used>0){
        inst.instanceMatrix.needsUpdate=true
        alphaAttr.needsUpdate=true
        if(inst.instanceColor)inst.instanceColor.needsUpdate=true
      }
      return used
    },
    get used(){return used}
  }
}

export function living(scene){
  const root=new T.Group()
  root.name='living-ecosystem'
  scene.add(root)

  const lambert=new T.MeshLambertMaterial({color:0xffffff})
  const lambertDS=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
  const basicGlow=new T.MeshBasicMaterial({color:0xffffff})
  const rainMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.44,depthWrite:false})

  // Shared primitive pools across every cat, bunny, bird, swallow, koi, petal & feedback pip.
  const round=makePool(root,new RoundedBoxGeometry(1,1,1,2,.2),lambert,64)
  const sphere=makePool(root,new T.SphereGeometry(1,10,7),lambert,160)
  const cone=makePool(root,new T.ConeGeometry(1,1,7),lambert,64)
  const box=makePool(root,new T.BoxGeometry(1,1,1),lambert,96)
  const wing=makePool(root,makeWingGeometry(),lambertDS,28)
  const petal=makePool(root,makePetalGeometry(),lambertDS,48)
  const glow=makePool(root,new T.OctahedronGeometry(1,0),basicGlow,36)
  const ripple=makeRipplePool(root,28)
  const rainPool=makePool(root,new T.BoxGeometry(1,1,1),rainMat,96,{transparent:true,order:5})

  // ---- Verified clear grass spots (road/building/river/quiz/fence clear) ----
  const cats=[
    // Ginger tabby near west hero bridge oak (visible in opening bridge shot!)
    {name:'ginger',hx:-4.6,hz:14.55,baseYaw:.78,coat:'#e58735',belly:'#fff1d6',patch:'#c8641e',earIn:'#f7b3a8',collar:'#1f8584',eye:'#24322e',gleam:'#c8ff6e',s:1.0},
    // Calico near east hero bridge autumn oak (visible in opening bridge shot!)
    {name:'calico',hx:4.75,hz:14.95,baseYaw:-.85,coat:'#fff4e0',belly:'#fffbf0',patch:'#de772e',earIn:'#f5b2a8',collar:'#d84e34',eye:'#24322e',gleam:'#ffd966',s:.94},
    // Tuxedo cat on Cinema west lawn
    {name:'tuxedo',hx:-14.1,hz:-1.75,baseYaw:.55,coat:'#2f3948',belly:'#f9f3e6',patch:'#202732',earIn:'#f3a9a1',collar:'#f0b93c',eye:'#24322e',gleam:'#a8ff78',s:.98},
    // Cream cat near AI Lab lawn
    {name:'cream',hx:14.2,hz:-1.75,baseYaw:-.62,coat:'#f3e2c3',belly:'#fff9ef',patch:'#d6bc93',earIn:'#f3b5ab',collar:'#2b7bb9',eye:'#28343c',gleam:'#8ee8ff',s:.92},
    // Slate tabby overlooking the Library ridge green
    {name:'slate',hx:-9.85,hz:-16.15,baseYaw:.42,coat:'#6e7d8c',belly:'#e9eef2',patch:'#4a5766',earIn:'#eea9a4',collar:'#e56b38',eye:'#24322e',gleam:'#ffe67a',s:.96},
  ].map((c,i)=>({
    ...c,phase:i*1.73,
    ox:0,oz:0,yaw:c.baseYaw,headYaw:0,headPitch:0,
    alert:0,sleep:0,startle:0,hop:0,pip:0,pipKind:0
  }))

  const bunnies=[
    {hx:-21.9,hz:10.2,baseYaw:1.05,coat:'#fff7eb',inner:'#f5b6b2',s:1.0,phase:.4},
    {hx:-21.9,hz:-14.8,baseYaw:.85,coat:'#e8d6c0',inner:'#efb1a8',s:.92,phase:2.6},
  ].map(b=>({...b,ox:0,oz:0,yaw:b.baseYaw,alert:0,startle:0,hop:0,hopT:0}))

  const meadowBirds=[
    // Flock A: hero riverbanks & chalet meadow (visible near opening bridge shot!)
    {flock:0,hx:-11.9,hz:15.2,baseYaw:.6,body:'#e06b3f',head:'#5c4034',wing:'#6e4f3e',belly:'#fff0d6',beak:'#f2a62a',s:1.0},
    {flock:0,hx:-11.0,hz:14.9,baseYaw:-.4,body:'#d6b47c',head:'#6e523d',wing:'#7c5b43',belly:'#fff8e8',beak:'#e69c28',s:.9},
    {flock:0,hx:6.2,hz:15.7,baseYaw:-1.1,body:'#3e99c9',head:'#286f9e',wing:'#2b78ab',belly:'#fff4d4',beak:'#f0a025',s:.96},
    // Flock B: west terrace & AI Lab meadow
    {flock:1,hx:-13.8,hz:-3.7,baseYaw:.9,body:'#4ca3cc',head:'#2f73a3',wing:'#2d7da8',belly:'#ffeed2',beak:'#f2a225',s:.95},
    {flock:1,hx:-21.9,hz:-4.6,baseYaw:.3,body:'#d97442',head:'#614335',wing:'#73503d',belly:'#fff2d9',beak:'#eb9c26',s:1.0},
    {flock:1,hx:12.9,hz:-1.65,baseYaw:-.7,body:'#c99c68',head:'#5e4633',wing:'#6d503a',belly:'#fff8eb',beak:'#e89d2a',s:.92},
    // Flock C: summit Library/Arcade green & east meadow
    {flock:2,hx:1.4,hz:-15.95,baseYaw:.2,body:'#48a89d',head:'#2a756f',wing:'#2d8078',belly:'#fff5dc',beak:'#f2aa2d',s:.96},
    {flock:2,hx:21.8,hz:-12.6,baseYaw:-1.3,body:'#e06b3f',head:'#593d32',wing:'#6c4b3c',belly:'#fff2da',beak:'#f0a224',s:.94},
  ].map((b,i)=>({
    ...b,i,phase:i*1.31,
    x:b.hx,y:height(b.hx,b.hz),z:b.hz,yaw:b.baseYaw,
    flying:0,flightT:0,flightDur:3.6,flightDelay:0,
    orbitR:4.2+(i%3)*1.1,orbitDir:i%2?1:-1,orbitH:4.1+(i%3)*.85,
    pip:0
  }))

  // Two sleek river swallows skimming gracefully between bridges
  const swallows=[
    {cx:-10.2,rx:4.8,speed:.44,phase:0,baseY:1.85,tint:'#2c4666',belly:'#fff6e6'},
    {cx:10.4,rx:4.5,speed:-.39,phase:2.4,baseY:2.15,tint:'#2a4c70',belly:'#f6f0e4'},
  ].map(s=>({...s,lift:0}))

  // Two playful leaping koi in open river water away from bridges, ducks & waterwheel
  const kois=[
    {cx:-12.0,zOff:.35,color:'#ff6b35',fin:'#fff2d1',period:6.8,phase:1.1,dir:1,leapT:-1},
    {cx:10.8,zOff:-.45,color:'#ffc436',fin:'#fff7dd',period:7.9,phase:4.2,dir:-1,leapT:-1},
  ]

  // Deterministic drifting blossom petals, autumn leaves & dandelion seeds
  const petals=Array.from({length:30},(_,i)=>{
    const band=i%3
    const hx=band===0?5.2:band===1?-5.4:-10.2
    const hz=band===0?14.2:band===1?14.6:-15.6
    const col=band===0?['#ffd24f','#ff9447','#fff4d6'][i%3]:band===1?['#ffb7c5','#fff3d8','#d6f07a'][i%3]:['#fffbe8','#ffe184','#ffb5b5'][i%3]
    const sx=band===0?1.18:band===1?1.0:.76
    return {
      hx,hz,ox:0,oz:0,oy:0,
      seed:i*2.17+.41,
      col,sx,sz:sx*(band===2?.8:.62),
      burst:0,bx:0,by:0,bz:0,bvx:0,bvy:0,bvz:0
    }
  })

  // Dynamic horn soundwave rings + splash rings
  const waveRings=[]
  const rainSeeds=Array.from({length:96},(_,i)=>({
    ox:((Math.sin(i*12.9898)*.5+.5)-.5)*28,
    oz:((Math.sin(i*78.233)*.5+.5)-.5)*28,
    phase:(i*0.6180339)%1,
    spd:1.05+(i%7)*.09
  }))

  let lastHorn=null
  let petalCursor=0

  function emitRing(x,y,z,startR,endR,dur,color,alpha=.8,squashZ=1){
    if(waveRings.length>=12)waveRings.shift()
    waveRings.push({x,y,z,startR,endR,age:0,dur,color,alpha,squashZ})
  }

  function safeGround(x,z){
    // Keep grounded creatures inside dry meadow away from rivers.
    if(bank(x,z)<3.2)return false
    return Math.abs(x)<26.4&&Math.abs(z)<26.4
  }

  function drawContactShadow(x,y,z,rx,rz,night){
    // Subtle moving dark oval on the grass (zero extra draw calls!)
    const col=night>.5?'#17202b':'#3d5a34'
    sphere.put(x,y+.018,z,0,0,0,rx,.012,rz,col)
  }

  function drawCat(c,t,night,quiet,low){
    const wx=c.hx+c.ox,wz=c.hz+c.oz
    const gy=height(wx,wz)
    const s=c.s
    const sleep=c.sleep
    const idleBreath=quiet?0:Math.sin(t*2.1+c.phase)*.014
    const bodyY=gy+(lerp(.25,.16,sleep)+c.hop)*s+idleBreath
    const bodyLen=lerp(.58,.5,sleep)*s
    const bodyWid=lerp(.32,.39,sleep)*s
    const bodyH=lerp(.28,.22,sleep)*s
    const yaw=c.yaw
    const sy=Math.sin(yaw),cy=Math.cos(yaw)

    // Contact shadow hugging exact slope height beneath cat
    drawContactShadow(wx,gy,wz,bodyWid*.98,bodyLen*.86,night)

    // Subtle body tilt forward when alert or crouching slightly during hop
    const pitch=(c.startle>0?.12*Math.sin(c.startle*PI):0)-c.alert*.05
    round.put(wx,bodyY,wz,pitch,yaw,0,bodyWid,bodyH,bodyLen,c.coat)

    // Calico / tabby dorsal patch + soft chest fluff
    const px=wx-sy*.07*s,pz=wz-cy*.07*s
    round.put(px,bodyY+bodyH*.33,pz,pitch,yaw,0,bodyWid*.78,bodyH*.45,bodyLen*.54,c.patch)
    const chestX=wx+sy*bodyLen*.36,chestZ=wz+cy*bodyLen*.36
    sphere.put(chestX,bodyY-.02*s,chestZ,0,yaw,0,bodyWid*.38,bodyH*.42,bodyWid*.28,c.belly)

    // Collar + golden bell when awake or peeking
    if(sleep<.85){
      const cx=wx+sy*(bodyLen*.38),cz=wz+cy*(bodyLen*.38)
      const collarY=bodyY+bodyH*.34
      box.put(cx,collarY,cz,0,yaw,0,bodyWid*.68,.055*s,bodyWid*.58,c.collar)
      sphere.put(cx+sy*.15*s,collarY-.035*s,cz+cy*.15*s,0,yaw,0,.044*s,.044*s,.044*s,'#ffd34f')
    }

    // 4 sturdy paws (tucked snugly when curled asleep)
    if(sleep<.8){
      const legH=lerp(.21,.08,sleep)*s
      const legY=gy+legH*.5+c.hop*s*.85
      for(const lx of [-1,1])for(const lz of [-1,1]){
        const fx=lx*.115*s,fz=lz*.195*s
        const ax=wx+cy*fx+sy*fz,az=wz-sy*fx+cy*fz
        sphere.put(ax,legY,az,0,yaw,0,.062*s,legH*.58,.076*s,lz>0&&c.name==='tuxedo'?c.belly:c.coat)
      }
    }

    // Articulated head tracking the approaching car
    const headBaseX=wx+sy*lerp(.24,.17,sleep)*s
    const headBaseZ=wz+cy*lerp(.24,.17,sleep)*s
    const headY=bodyY+lerp(.24,.11,sleep)*s+idleBreath*.6
    const hYaw=yaw+c.headYaw
    const hPitch=c.headPitch+lerp(0,.18,sleep)
    const hsy=Math.sin(hYaw),hcy=Math.cos(hYaw)
    round.put(headBaseX,headY,headBaseZ,hPitch,hYaw,0,.29*s,.24*s,.27*s,c.coat)
    // Cream muzzle tuft & tiny rosy nose
    sphere.put(headBaseX+hsy*.135*s,headY-.035*s,headBaseZ+hcy*.135*s,0,hYaw,0,.085*s,.055*s,.065*s,c.belly)
    sphere.put(headBaseX+hsy*.175*s,headY-.016*s,headBaseZ+hcy*.175*s,0,hYaw,0,.028*s,.022*s,.025*s,'#ee8d8a')

    // Ears (pin slightly outward/back when startled!)
    const pin=c.startle>.05?.52:sleep>.5?.26:0
    const earTwitch=(!quiet&&c.alert>.2&&!low)?Math.sin(t*7+c.phase*3)*.06:0
    for(const side of [-1,1]){
      const ex=headBaseX+hcy*(side*.105*s)-hsy*.015*s
      const ez=headBaseZ-hsy*(side*.105*s)-hcy*.015*s
      const erZ=-side*(.22+pin*.65)-earTwitch*side
      cone.put(ex,headY+.165*s,ez,hPitch-.18*pin,hYaw,erZ,.078*s,.145*s,.068*s,side<0&&c.name==='calico'?c.patch:c.coat)
      if(!low){
        cone.put(ex+hsy*.022*s,headY+.155*s,ez+hcy*.022*s,hPitch-.18*pin,hYaw,erZ,.042*s,.095*s,.034*s,c.earIn)
      }
    }

    // Expressive eyes (narrowed cozy slits asleep; bright reflective glints at night!)
    const eyeOpen=lerp(1,.22,sleep)
    const blink=(!quiet&&sleep<.3&&Math.sin(t*.7+c.phase*2.9)>.975)?.18:1
    for(const side of [-1,1]){
      const ex=headBaseX+hcy*(side*.078*s)+hsy*.128*s
      const ez=headBaseZ-hsy*(side*.078*s)+hcy*.128*s
      const ey=headY+.022*s
      sphere.put(ex,ey,ez,0,hYaw,0,.03*s,.034*s*eyeOpen*blink,.022*s,c.eye)
      if(night>.22&&(sleep<.65||c.alert>.35)){
        const gs=(.018+.016*night)*s*blink
        glow.put(ex+hsy*.018*s,ey,ez+hcy*.018*s,0,hYaw,0,gs,gs,gs*.6,c.gleam)
      }
    }

    // 3-segment articulated tail (swishes smoothly when calm, puffs straight up when startled!)
    const tailBaseX=wx-sy*bodyLen*.46,tailBaseZ=wz-cy*bodyLen*.46
    const swish=quiet?0:Math.sin(t*(2.2+c.alert*3.4)+c.phase)*.32
    let tx=tailBaseX,ty=bodyY+.05*s,tz=tailBaseZ
    for(let k=0;k<3;k++){
      const curl=sleep>.5?PI*.58:0
      const segLen=.135*s
      const segPitch=lerp(-.95-k*.22,-.18,sleep)+c.startle*.35-c.alert*.22
      const segYaw=yaw+PI+(swish*(k+1)*.45)+curl*(k+1)*.38
      const dHoriz=Math.cos(segPitch)*segLen
      const dy=-Math.sin(segPitch)*segLen
      const nx=tx+Math.sin(segYaw)*dHoriz*.5
      const nz=tz+Math.cos(segYaw)*dHoriz*.5
      const thick=(.068-k*.01+c.startle*.025)*s
      box.put(nx,ty+dy*.5,nz,segPitch,segYaw,0,thick,thick,segLen,k===2&&c.name==='tuxedo'?c.belly:k===2?c.patch:c.coat)
      tx+=Math.sin(segYaw)*dHoriz;ty+=dy;tz+=Math.cos(segYaw)*dHoriz
    }

    // Cute floating startled '!' or friendly golden diamond pip when reacting
    if(c.pip>.02&&!low){
      const ps=.07*s*(.6+.4*Math.sin(c.pip*PI))
      const py=headY+.38*s+(1-c.pip)*.18
      const pCol=c.pipKind===1?'#ff7847':'#ffe26a'
      glow.put(headBaseX,py,headBaseZ,0,t*3,0,ps*.68,ps*(c.pipKind===1?1.8:1),ps*.68,pCol)
      if(c.pipKind===1)glow.put(headBaseX,py-.14*s,headBaseZ,0,t*3,0,ps*.52,ps*.52,ps*.52,'#fff4d6')
    }
  }

  function drawBunny(b,t,night,quiet,low){
    const wx=b.hx+b.ox,wz=b.hz+b.oz,gy=height(wx,wz),s=b.s
    const yaw=b.yaw,sy=Math.sin(yaw),cy=Math.cos(yaw)
    const idle=quiet?0:Math.abs(Math.sin(t*1.9+b.phase))*.03
    const by=gy+(.16+b.hop)*s+idle
    drawContactShadow(wx,gy,wz,.22*s,.26*s,night)
    round.put(wx,by,wz,-.08*b.alert,yaw,0,.25*s,.22*s,.33*s,b.coat)
    // Fluffy cotton tail
    sphere.put(wx-sy*.18*s,by+.01*s,wz-cy*.18*s,0,yaw,0,.075*s,.075*s,.075*s,'#ffffff')
    // Head + upright expressive ears
    const hx=wx+sy*.15*s,hz=wz+cy*.15*s,hy=by+.12*s+.05*b.alert*s
    round.put(hx,hy,hz,-.1*b.alert,yaw,0,.19*s,.17*s,.2*s,b.coat)
    for(const side of [-1,1]){
      const ex=hx+cy*(side*.052*s)-sy*.02*s
      const ez=hz-sy*(side*.052*s)-cy*.02*s
      const tilt=-.18+b.alert*.22-(!quiet?Math.sin(t*5+b.phase+side)*.04:0)
      cone.put(ex,hy+.17*s,ez,tilt,yaw,-side*.14,.044*s,.21*s,.032*s,b.coat)
      if(!low)cone.put(ex+sy*.012*s,hy+.165*s,ez+cy*.012*s,tilt,yaw,-side*.14,.024*s,.14*s,.02*s,b.inner)
      sphere.put(hx+cy*(side*.062*s)+sy*.082*s,hy+.025*s,hz-sy*(side*.062*s)+cy*.082*s,0,yaw,0,.02*s,.024*s,.018*s,'#232933')
    }
    sphere.put(hx+sy*.105*s,hy-.01*s,hz+cy*.105*s,0,yaw,0,.02*s,.016*s,.018*s,'#f29b9b')
  }

  function drawBird(b,t,night,quiet,low){
    const s=b.s
    const gy=height(b.x,b.z)
    const flying=b.flying>.08
    const yaw=b.yaw
    const sy=Math.sin(yaw),cy=Math.cos(yaw)
    const tuck=night>.65&&!flying?.85:0
    const peck=(!quiet&&!flying&&tuck<.2&&Math.sin(t*4.4+b.phase)>.52)?.38:0
    const hopY=(!quiet&&!flying&&tuck<.2)?Math.abs(Math.sin(t*3.2+b.phase*2))*.035:0
    const by=b.y+(flying?0:lerp(.12,.09,tuck)+hopY)*s

    // Ground contact shadow stays pinned to terrain directly below the bird
    if(!flying)drawContactShadow(b.x,gy,b.z,.13*s,.15*s,night)
    else if(!low)drawContactShadow(b.x,gy,b.z,.1*s,.1*s,night)

    const pitch=flying?-.08*Math.cos(b.flightT*tau/b.flightDur):peck
    round.put(b.x,by,b.z,pitch,yaw,flying?b.orbitDir*.28:0,.16*s,.14*s,.24*s,b.body)
    // Plump pale breast
    sphere.put(b.x+sy*.065*s,by-.025*s,b.z+cy*.065*s,pitch,yaw,0,.068*s,.056*s,.07*s,b.belly)
    // Tiny head + beak + dark eyes
    const hx=b.x+sy*.115*s,hz=b.z+cy*.115*s,hy=by+.075*s-peck*.08*s
    sphere.put(hx,hy,hz,pitch,yaw,0,.082*s,.076*s,.086*s,b.head)
    cone.put(hx+sy*.095*s,hy-.006*s,hz+cy*.095*s,PI/2+pitch,yaw,0,.028*s,.095*s,.028*s,b.beak)
    if(!low){
      for(const side of [-1,1]){
        sphere.put(hx+cy*(side*.058*s)+sy*.045*s,hy+.018*s,hz-sy*(side*.058*s)+cy*.045*s,0,yaw,0,.016*s,.016*s,.016*s,'#1a2028')
      }
    }
    // Tail fan
    cone.put(b.x-sy*.17*s,by+.03*s+peck*.04*s,b.z-cy*.17*s,-1.15+pitch,yaw,0,.062*s,.15*s,.028*s,b.wing)
    // Little stick legs when perched
    if(!flying&&tuck<.5){
      for(const side of [-1,1]){
        box.put(b.x+cy*(side*.042*s),gy+.055*s,b.z-sy*(side*.042*s),0,yaw,0,.018*s,.11*s,.018*s,'#5b4735')
      }
    }
    // Sculpted flapping wings (or neat folded wing arcs when resting!)
    const flap=flying?(quiet?.25:Math.sin(t*21+b.phase*4)*.82):-.15
    for(const side of [-1,1]){
      const wx=b.x+cy*(side*.07*s),wz=b.z-sy*(side*.07*s)
      wing.put(wx,by+.03*s,wz,pitch,yaw,side*flap,side*(flying?1.15:.52)*s,1*s,(flying?1.05:.62)*s,b.wing)
    }
    if(b.pip>.02&&!low){
      const ps=.052*s
      glow.put(hx,hy+.2*s+(1-b.pip)*.22,hz,0,t*3.5,0,ps,ps*1.2,ps,'#fff2a6')
    }
  }

  function drawSwallow(sw,t,quiet,night,low){
    if(low||night>.85)return
    const u=t*sw.speed+sw.phase
    const x=sw.cx+Math.sin(u)*sw.rx
    const z=river(x)+Math.sin(u*2)*1.65
    const y=sw.baseY+sw.lift+.28*Math.sin(u*3.1)
    const dx=Math.cos(u)*sw.rx*sw.speed
    const dz=Math.cos(u*2)*3.3*sw.speed+dx*(river(x+.08)-river(x-.08))*6.25
    const yaw=Math.atan2(dx,dz)
    const bankRoll=clamp(-Math.sin(u*2)*.42,-.5,.5)
    const sy=Math.sin(yaw),cy=Math.cos(yaw)
    const flap=quiet?.22:Math.sin(t*14+sw.phase)*.62
    round.put(x,y,z,0,yaw,bankRoll,.13,.095,.31,sw.tint)
    sphere.put(x+sy*.06,y-.03,z+cy*.06,0,yaw,bankRoll,.08,.05,.16,sw.belly)
    // Forked swallow tail
    for(const side of [-1,1]){
      cone.put(x-sy*.22+cy*(side*.05),y+.01,z-cy*.22-sy*(side*.05),-1.48,yaw+side*.24,0,.028,.21,.018,sw.tint)
      wing.put(x+cy*(side*.06),y+.02,z-sy*(side*.06),0,yaw,bankRoll+side*flap,side*1.25,1.0,1.05,sw.tint)
    }
  }

  function drawKoi(k,u,quiet){
    if(k.leapT<0||u<0||u>1)return
    const x=k.cx+(u-.5)*1.55*k.dir
    const z=river(x)+k.zOff
    const y=-.41+Math.sin(u*PI)*1.12
    const pitch=Math.cos(u*PI)*-1.15
    const yaw=k.dir>0?PI/2:-PI/2
    const wriggle=quiet?0:Math.sin(u*16)*.18
    round.put(x,y,z,pitch,yaw+wriggle,0,.115,.14,.34,k.color)
    sphere.put(x+Math.sin(yaw)*.16,y+.05*Math.cos(u*PI),z,pitch,yaw,0,.085,.085,.12,'#ffdfba')
    cone.put(x-Math.sin(yaw)*.24,y,z,pitch-PI/2,yaw+wriggle*1.4,0,.095,.19,.035,k.fin)
  }

  return (car,dt,time,night=0,low=false,events=null)=>{
    const t=Number.isFinite(time)?time:0
    const step=clamp(Number.isFinite(dt)?dt:0,0,.12)
    const n=clamp(Number.isFinite(night)?night:0,0,1)
    const quiet=Boolean(events?.quiet)
    const rain=clamp(Number.isFinite(events?.rain)?events.rain:0,0,1)
    const wind=clamp(Number.isFinite(events?.wind)?events.wind:0,0,1)
    const hornVal=Number.isFinite(events?.horn)?events.horn:0
    let hornFired=false
    if(lastHorn===null)lastHorn=hornVal
    else if(hornVal>lastHorn){hornFired=true;lastHorn=hornVal}
    else if(hornVal<lastHorn)lastHorn=hornVal

    const hasCar=car&&Number.isFinite(car.x)&&Number.isFinite(car.z)
    // Small animals are subpixel beyond the opposite ridge. Keep them for
    // overhead views and on the wider camera during the arrival sequence.
    const range=hasCar&&!events?.far?(low?17:30):Infinity
    const cx=hasCar?car.x:0
    const cz=hasCar?car.z:19
    const cy=hasCar&&Number.isFinite(car.y)?car.y:0
    const vx=hasCar&&Number.isFinite(car.vx)?car.vx:0
    const vz=hasCar&&Number.isFinite(car.vz)?car.vz:0
    const carSpd=Math.hypot(vx,vz)

    round.reset();sphere.reset();cone.reset();box.reset()
    wing.reset();petal.reset();glow.reset();ripple.reset();rainPool.reset()

    if(hornFired&&hasCar&&!low){
      const gy=height(cx,cz)+cy
      emitRing(cx,gy+.34,cz,.85,5.8,.85,'#fff2ba',.85,1)
    }

    // ---- 1. Update & render 5 car-aware cats ----
    for(const c of cats){
      const wx=c.hx+c.ox,wz=c.hz+c.oz
      const dx=cx-wx,dz=cz-wz
      const d=hasCar?Math.hypot(dx,dz):999
      if(d>range)continue
      const targetSleep=(n>.62||rain>.45)&&d>6.8&&!hornFired?1:0
      const targetAlert=hasCar?(d<9.8?clamp(1-(d-2.5)/7.3,0,1):0):0
      const triggerStartle=(hornFired&&d<15.5)||(hasCar&&d<4.9&&carSpd>1.25&&c.startle<=0)

      if(step===0){
        c.sleep=targetSleep
        c.alert=targetAlert
        c.headYaw=hasCar&&d<9.8?clamp(wrapAngle(Math.atan2(dx,dz)-c.yaw),-1.05,1.05):0
        c.headPitch=hasCar&&d<9.8?clamp(-(cy-.2)/(d+2),-.35,.22):0
      }else{
        c.sleep=damp(c.sleep,targetSleep,quiet?12:2.6,step)
        c.alert=damp(c.alert,targetAlert,quiet?12:5.2,step)
        if(triggerStartle){
          c.startle=1
          c.pip=1
          c.pipKind=1
          c.sleep=0
        }else if(hasCar&&d<6.5&&carSpd<.5&&rain<.3&&n<.65&&c.pip<=0&&!quiet&&Math.sin(t*.45+c.phase)>.92){
          c.pip=.95
          c.pipKind=2
        }
        if(c.startle>0){
          c.startle=Math.max(0,c.startle-step*1.6)
          c.hop=Math.sin(c.startle*PI)*.28
          // Step safely away up to 0.65m inside home meadow anchor
          if(hasCar&&d>.05){
            const nx=c.ox-(dx/d)*step*1.15,nz=c.oz-(dz/d)*step*1.15
            const rad=Math.hypot(nx,nz)
            const fx=rad>.65?nx*.65/rad:nx,fz=rad>.65?nz*.65/rad:nz
            if(safeGround(c.hx+fx,c.hz+fz)){c.ox=fx;c.oz=fz}
          }
        }else{
          c.hop=0
          const back=quiet?8:.75
          c.ox=damp(c.ox,0,back,step)
          c.oz=damp(c.oz,0,back,step)
        }
        if(c.pip>0)c.pip=Math.max(0,c.pip-step*(quiet?3:1.05))
        const desiredYaw=hasCar&&d<9.8?Math.atan2(dx,dz):c.baseYaw
        const diff=wrapAngle(desiredYaw-c.yaw)
        c.headYaw=damp(c.headYaw,hasCar&&d<9.8?clamp(diff,-1.05,1.05):0,quiet?12:6.5,step)
        c.yaw=wrapAngle(c.yaw+diff*(1-Math.exp(-step*(quiet?10:1.6+c.alert*2.4))))
        c.headPitch=damp(c.headPitch,hasCar&&d<9.8?clamp(-(cy-.15)/(d+2.2),-.35,.22):0,6,step)
      }
      drawCat(c,t,n,quiet,low)
    }

    // ---- 2. Update & render 2 shy meadow bunnies ----
    for(const b of bunnies){
      const wx=b.hx+b.ox,wz=b.hz+b.oz
      const dx=cx-wx,dz=cz-wz
      const d=hasCar?Math.hypot(dx,dz):999
      if(d>range)continue
      const alertT=hasCar&&d<10.5?clamp(1-(d-3)/7.5,0,1):0
      if(step===0){
        b.alert=alertT
      }else{
        b.alert=damp(b.alert,alertT,quiet?12:6,step)
        if((hornFired&&d<16)||(hasCar&&d<5.8&&carSpd>1&&b.startle<=0)){
          b.startle=1
        }
        if(b.startle>0){
          b.startle=Math.max(0,b.startle-step*1.35)
          b.hop=Math.abs(Math.sin(b.startle*PI*2))*.22
          if(hasCar&&d>.05){
            const nx=b.ox-(dx/d)*step*1.5,nz=b.oz-(dz/d)*step*1.5
            const rad=Math.hypot(nx,nz)
            const fx=rad>.85?nx*.85/rad:nx,fz=rad>.85?nz*.85/rad:nz
            if(safeGround(b.hx+fx,b.hz+fz)){b.ox=fx;b.oz=fz}
          }
          b.yaw=wrapAngle(b.yaw+wrapAngle(Math.atan2(-dx,-dz)-b.yaw)*(1-Math.exp(-step*7)))
        }else{
          b.hop=0
          b.ox=damp(b.ox,0,.7,step)
          b.oz=damp(b.oz,0,.7,step)
          const want=hasCar&&d<10?Math.atan2(dx,dz):b.baseYaw
          b.yaw=wrapAngle(b.yaw+wrapAngle(want-b.yaw)*(1-Math.exp(-step*2.4)))
        }
      }
      drawBunny(b,t,n,quiet,low)
    }

    // ---- 3. Update & render meadow birds (all 8 in normal, 4 key ones in low) ----
    const birdLimit=low?4:meadowBirds.length
    for(let bi=0;bi<birdLimit;bi++){
      const b=meadowBirds[bi]
      const dCar=hasCar?Math.hypot(cx-b.hx,cz-b.hz):999
      if(dCar>range)continue
      const startled=(hornFired&&dCar<19.5)||(hasCar&&!quiet&&n<.7&&rain<.55&&(dCar<6.4||(dCar<9.2&&carSpd>2.4)))
      if(step===0){
        if(b.flying>0){
          const u=clamp(b.flightT/b.flightDur,0,1)
          const ang=u*tau*b.orbitDir+b.phase
          const r=Math.sin(u*PI)*b.orbitR*.55
          b.x=b.hx+Math.cos(ang)*r
          b.z=b.hz+Math.sin(ang)*r
          b.y=height(b.x,b.z)+Math.sin(u*PI)*b.orbitH
        }else{
          b.x=b.hx;b.z=b.hz;b.y=height(b.hx,b.hz)
        }
      }else{
        if(startled&&b.flying<=0&&b.flightDelay<=0){
          b.flightDelay=(bi%3)*.12
          b.pip=1
        }
        if(b.flightDelay>0){
          b.flightDelay-=step
          if(b.flightDelay<=0){b.flying=1;b.flightT=.001}
        }
        if(b.flying>0){
          b.flightT+=quiet?0:step
          const u=clamp(b.flightT/b.flightDur,0,1)
          const ang=u*tau*b.orbitDir+b.phase
          const r=Math.sin(u*PI)*b.orbitR*.55
          const nx=b.hx+Math.cos(ang)*r
          const nz=b.hz+Math.sin(ang)*r
          const ny=height(nx,nz)+Math.sin(u*PI)*b.orbitH
          const dx=nx-b.x,dz=nz-b.z
          if(Math.hypot(dx,dz)>.005)b.yaw=Math.atan2(dx,dz)
          b.x=nx;b.z=nz;b.y=ny
          if(u>=1){b.flying=0;b.flightT=0;b.x=b.hx;b.z=b.hz;b.y=height(b.hx,b.hz)}
        }else{
          // Gentle perched foraging hop around home anchor
          const wander=(quiet||n>.65||rain>.55)?0:Math.sin(t*.62+b.phase*1.7)
          b.x=b.hx+wander*.45
          b.z=b.hz+Math.cos(t*.51+b.phase*2.1)*.32*((quiet||n>.65||rain>.55)?0:1)
          b.y=height(b.x,b.z)
          const wantYaw=hasCar&&dCar<9.5?Math.atan2(cx-b.x,cz-b.z):b.baseYaw+wander*.65
          b.yaw=wrapAngle(b.yaw+wrapAngle(wantYaw-b.yaw)*(1-Math.exp(-step*3.2)))
        }
        if(b.pip>0)b.pip=Math.max(0,b.pip-step*1.35)
      }
      drawBird(b,t,n,quiet,low)
    }

    // ---- 4. River swallows skimming over water ----
    for(const sw of swallows){
      if(step>0){
        const wantLift=(hornFired?1.4:0)+(rain>.35?1.2:0)
        sw.lift=damp(sw.lift,wantLift,hornFired?4:.8,step)
      }
      drawSwallow(sw,t,quiet,n,low)
    }

    // ---- 5. Playful leaping koi in open water ----
    if(!low&&n<.85&&!quiet){
      for(const k of kois){
        let u=-1
        const dKoi=hasCar?Math.hypot(cx-k.cx,cz-river(k.cx)):999
        if(step>0&&((hornFired&&dKoi<18)||(hasCar&&dKoi<8.5&&carSpd>2.5))&&k.leapT<0){
          k.leapT=0
          emitRing(k.cx,-.352,river(k.cx)+k.zOff,.15,1.05,.95,'#e2fff9',.78)
        }
        if(k.leapT>=0){
          k.leapT+=step*.92
          u=k.leapT
          if(u>=1){
            emitRing(k.cx+.775*k.dir,-.352,river(k.cx+.775*k.dir)+k.zOff,.16,1.2,1.05,'#e2fff9',.82)
            k.leapT=-1
            u=-1
          }
        }else{
          const cycle=(t+k.phase)%k.period
          if(cycle<1.05)u=cycle/1.05
        }
        if(u>=0){
          drawKoi(k,u,quiet)
          if(u<.1||u>.9){
            const rx=k.cx+(u<.5?-.775:.775)*k.dir
            ripple.put(rx,-.352,river(rx)+k.zOff,0,0,0,.18+(u<.5?u:1-u)*5.5,.68,'#dffff8')
          }
        }
      }
    }

    // ---- 6. Wind-swept petals, oak leaves & car slipstream swirls ----
    if(!low){
      const gust=1+wind*2.6
      for(let i=0;i<petals.length;i++){
        const p=petals[i]
        if(p.burst>0&&step>0){
          p.burst=Math.max(0,p.burst-step*.95)
          p.bx+=p.bvx*step;p.by+=p.bvy*step;p.bz+=p.bvz*step
          p.bvx*=Math.exp(-step*1.8);p.bvz*=Math.exp(-step*1.8);p.bvy-=step*1.8
          const gy=height(p.bx,p.bz)+.05
          if(p.by<gy)p.by=gy
          const sc=p.sx*(.5+.5*p.burst)
          petal.put(p.bx,p.by,p.bz,t*4.5+p.seed,t*3.1,p.seed,sc,1,p.sz*(.5+.5*p.burst),p.col)
          continue
        }
        const fallSpd=(.38+rain*.35+(i%4)*.07)
        const fallFrac=quiet?(p.seed%.98):((t*fallSpd+p.seed*1.3)%4.2)/4.2
        const py=4.2-fallFrac*4.1
        const px=p.hx+Math.sin(t*(.6+wind*.8)+p.seed)*2.8+wind*Math.sin(t*1.1+i)*1.8
        const pz=p.hz+Math.cos(t*.5+p.seed*1.7)*2.2+wind*.7
        const gy=height(px,pz)
        // Car slipstream kicks drifting petals softly sideways!
        let ox=0,oy=0,oz=0
        if(hasCar&&carSpd>1.5){
          const ddx=px-cx,ddz=pz-cz,dd=Math.hypot(ddx,ddz)
          if(dd<4.8&&dd>.05){
            const push=(1-dd/4.8)*clamp(carSpd/8,0,1.4)
            ox=(ddx/dd)*push*1.1
            oz=(ddz/dd)*push*1.1
            oy=push*.65
          }
        }
        const rotT=quiet?p.seed:t*gust
        petal.put(px+ox,Math.max(gy+.05,gy+py+oy),pz+oz,rotT*1.6+p.seed,rotT*.9,rotT*1.2+p.seed,p.sx,1,p.sz,p.col)
      }
      // Spare burst leaves/petals kicked up directly behind a speeding car
      if(hasCar&&carSpd>4.5&&cy<.35&&step>0&&!quiet){
        const p=petals[petalCursor++%petals.length]
        if(p.burst<=0){
          const backX=-Math.sin(car.yaw||0),backZ=Math.cos(car.yaw||0)
          const side=(petalCursor%2?1:-1)*.68
          p.burst=1
          p.bx=cx+backX*1.55+backZ*side
          p.bz=cz+backZ*1.55-backX*side
          p.by=height(p.bx,p.bz)+.22
          p.bvx=backX*1.4+(side*1.2)
          p.bvz=backZ*1.4
          p.bvy=1.15+.5*Math.sin(petalCursor*2.3)
        }
      }
    }

    // ---- 7. Gentle rain streaks & expanding river rain ripples ----
    if(!low&&rain>.01){
      rainMat.opacity=.18+rain*.36
      const active=Math.round(rain*rainPool.max)
      const tiltX=.08+wind*.28
      const len=.65+rain*.55
      const rCol=n>.5?'#9ec4f2':'#e4f4ff'
      for(let i=0;i<active;i++){
        const rs=rainSeeds[i]
        const fall=quiet?rs.phase:((t*rs.spd*(1.35+rain*.65)+rs.phase)%1)
        const ry=11.5-fall*11.8
        const driftX=fall*wind*4.4
        const rx=cx+rs.ox+driftX
        const rz=cz+rs.oz
        rainPool.put(rx,ry,rz,0,0,-tiltX,.022,len,.022,rCol)
      }
      const ripCount=Math.min(12,Math.round(rain*12))
      for(let i=0;i<ripCount;i++){
        const f=quiet?((i*0.31)%1):((t*1.15+i*.37)%1)
        const rx=-28+((i*17.3)%56)
        const rz=river(rx)+Math.sin(i*4.7)*1.8
        ripple.put(rx,-.352,rz,0,0,0,.08+f*.68,(1-f)*rain*.65,'#dcfcf6')
      }
    }

    // ---- 8. Active horn soundwave & koi splash rings ----
    if(!low){
      for(let i=waveRings.length-1;i>=0;i--){
        const w=waveRings[i]
        if(step>0)w.age+=step
        const u=w.age/w.dur
        if(u>=1){waveRings.splice(i,1);continue}
        const e=1-Math.pow(1-u,2.4)
        ripple.put(w.x,w.y,w.z,0,0,0,lerp(w.startR,w.endR,e),(1-u)*w.alpha,w.color,w.squashZ)
      }
    }

    round.commit();sphere.commit();cone.commit();box.commit()
    wing.commit();petal.commit();glow.commit();ripple.commit();rainPool.commit()
  }
}
