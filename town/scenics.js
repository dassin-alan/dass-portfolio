import {T,PI,tau,group,mesh,box,soft,ball,rock,cyl,cone,beam,batch,lamp} from './art.js'
import {height,river} from './terrain.js'

const dark='#2c3b4c',wood='#8a4d2c',oak='#c57e44',trim='#f4dbb0',stone='#8b9699',stoneD='#627075'
const moss='#5e9141',rope='#6e4b30',red='#de4c2b',cream='#fff3d6',teal='#1f8584',gold='#e8a63c'

const rimGeo=new T.TorusGeometry(.27,.078,6,14),bandGeo=new T.TorusGeometry(.27,.084,6,4,.46)
const coils=[0,1,2].map(i=>new T.TorusGeometry(.16-i*.035,.034,5,12))
function lifebuoy(parent,x,y,z,rotY=0,rotX=0){
  const b=group(parent,x,y,z)
  b.rotation.set(rotX,rotY,0)
  mesh(b,rimGeo,cream,0,0,0)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    const band=mesh(b,bandGeo,red,0,0,0)
    band.rotation.z=a-.23
  }
}

function ropeCoil(parent,x,y,z,s=1){
  const c=group(parent,x,y,z);c.scale.setScalar(s)
  for(let i=0;i<3;i++){
    const r=mesh(c,coils[i],'#c79a5e',0,.03+i*.032,0)
    r.rotation.x=PI/2
  }
}

function flowerTrough(parent,x,y,z,w=1.2,angle=0){
  const f=group(parent,x,y,z);f.rotation.y=angle
  box(f,wood,0,.18,0,w,.34,.42)
  box(f,oak,0,.35,0,w+.08,.07,.48)
  box(f,'#533828',0,.32,0,w-.1,.1,.32)
  for(let i=0;i<5;i++){
    const u=(i-2)*(w*.19)
    ball(f,i%2?'#4f8530':'#78ae36',u,.44,((i*7)%3-1)*.05,.13,.11,.13)
    ball(f,[red,'#ffd039',cream,'#ff8d7a'][i%4],u,.52,((i*5)%3-1)*.06,.075)
  }
}

function bollard(parent,x,y,z,h=.62){
  cyl(parent,wood,x,y+h/2,z,.12,h,.12)
  cyl(parent,trim,x,y+h+.03,z,.145,.07,.145)
  cyl(parent,rope,x,y+h*.56,z,.138,.08,.138)
}

function dockLantern(parent,x,y,z,h=1.55){
  box(parent,dark,x,y+h/2,z,.09,h,.09)
  box(parent,dark,x,y+h,z+.16,.08,.07,.38)
  box(parent,lamp,x,y+h-.19,z+.3,.18,.26,.18)
  cone(parent,dark,x,y+h-.01,z+.3,.18,.12,.18).rotation.y=PI/4
}

// Memorable foreground kinetic centerpiece: stone sluice + turning timber waterwheel + splashes
export function buildWaterwheel(scene,blocks,x=-7.9){
  const bankZ=river(x)-2.62
  const root=group(scene,x,0,bankZ)
  root.rotation.y=-.35
  blocks.push({x,z:bankZ-.62,w:2.15,d:1.28,h:1.86})
  const statics=group(root)
  // Stone masonry base anchoring into the riverbank
  box(statics,stoneD,0,.18,-.62,2.15,1.25,1.28)
  box(statics,stone,0,.86,-.62,1.98,.26,1.18)
  for(const sx of [-.78,.78]){
    box(statics,stone,sx,1.2,-.55,.44,.82,1.02)
    box(statics,stoneD,sx,.42,.08,.4,.84,.48)
  }
  // Decorative river stones hugging the abutment
  for(const [rx,ry,rz,s] of [[-1.18,.08,.08,.42],[1.15,.06,.18,.38],[-.95,-.18,.68,.32],[.98,-.16,.76,.35],[-1.32,-.04,-.42,.34],[1.32,-.04,-.36,.31]]){
    rock(statics,ry>0?stone:stoneD,rx,ry,rz,s*1.2,s*.72,s)
  }
  // Slanted timber sluice chute feeding sparkling water over the top of the wheel
  const chute=group(statics,0,1.92,-.15)
  chute.rotation.x=.19
  for(const sx of [-.55,.55])box(statics,wood,sx,1.55,-.65,.2,.93,.28)
  box(chute,wood,0,0,0,.86,.12,1.62)
  for(const sx of [-.42,.42])box(chute,oak,sx,.12,0,.09,.24,1.62)
  box(chute,'#36b9b4',0,.07,.06,.72,.05,1.5)
  // Small timber A-frame & water-bearing pier on the outer river side
  for(const sx of [-.62,.62]){
    beam(statics,wood,[sx,-.48,.92],[sx,.56,.42],.075)
    beam(statics,wood,[sx,-.48,-.02],[sx,.56,.42],.075)
    box(statics,dark,sx,.6,.42,.18,.14,.18)
  }
  // Warm pier lantern on left corner stone + moss tufts + wooden barrel
  dockLantern(statics,-.88,1.58,-.45,.66)
  cyl(statics,'#a96231',.82,1.84,-.58,.24,.46,.24)
  for(const hy of [1.69,1.99])cyl(statics,dark,.82,hy,-.58,.25,.045,.25)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.15
    beam(statics,i%2?'#bcfff3':'#50d8d9',[x,1.83,.66],[x,1.37,.97],.071)
  }
  for(let i=0;i<5;i++)rock(statics,moss,-.95+i*.46,1.02,-.92+((i*3)%2)*.24,.18,.08,.16)
  // Small stone stepping path leading toward the chalet lawn
  for(let i=0;i<3;i++)rock(statics,trim,-.18+(i%2)*.22,.025,-1.5-i*.46,.32,.045,.24)
  // Static foam ring on the river surface right below the dipping buckets
  const foamBase=group(root,0,-.33,.42)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    box(foamBase,'#d9fff7',Math.cos(a)*.52,0,Math.sin(a)*.38,.28,.025,.12).rotation.y=-a
  }
  batch(statics)
  batch(foamBase,false)

  // Turning timber paddle wheel (single batched rotating group)
  const wheel=group(root,0,.58,.42)
  cyl(wheel,dark,0,0,0,.14,1.38,.14).rotation.z=PI/2
  const ring=new T.TorusGeometry(.98,.062,6,20)
  for(const sx of [-.32,.32]){
    const rim=mesh(wheel,ring,wood,sx,0,0)
    rim.rotation.y=PI/2
    for(let i=0;i<3;i++){
      const a=i*PI/3
      const sp=box(wheel,oak,sx,0,0,.06,1.92,.09)
      sp.rotation.x=a
    }
  }
  const buckets=10
  for(let i=0;i<buckets;i++){
    const a=i*tau/buckets
    const b=group(wheel,0,Math.sin(a)*.98,Math.cos(a)*.98)
    b.rotation.x=PI/2-a
    box(b,oak,0,0,0,.72,.055,.28)
    box(b,trim,0,.05,.1,.72,.04,.07)
  }
  batch(wheel,false)

  // Falling water ribbons + splash droplets (hidden in low quality mode)
  const spill=group(root,0,.52,1.18)
  for(let i=0;i<16;i++)rock(spill,i%3===0?'#e6fff9':i%2?'#cffff5':'#79e5db',0,0,0,.06)
  const drops=batch(spill,false).children[0],transform=new T.Matrix4()
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  drops.boundingSphere=new T.Sphere(new T.Vector3(),1.65)
  return (t,n,low)=>{
    wheel.rotation.x=t*1.12
    foamBase.scale.setScalar(.94+.09*Math.sin(t*4.2))
    spill.visible=!low
    if(low)return
    for(let i=0;i<drops.count;i++){
      const f=(t*1.45+i/drops.count)%1
      if(i<10){
        const side=((i%3)-1)*.2
        const r=(.027+.034*Math.sin(f*PI))*(i%2?1:.82)
        drops.setMatrixAt(i,transform.makeScale(r,1.65*r,r).setPosition(side,.92-f*f*1.85,-.18+f*.45))
      }else{
        // Secondary fine spray arcing outward at the plunge surface
        const ang=(i-10)*1.05+t*.4
        const sf=(t*1.9+(i-10)/6)%1
        const r=.022+.024*Math.sin(sf*PI)
        drops.setMatrixAt(i,transform.makeScale(r,r,r).setPosition(Math.cos(ang)*(.22+sf*.48),-.76+Math.sin(sf*PI)*.34,-.62+Math.sin(ang)*(.18+sf*.34)))
      }
    }
    drops.instanceMatrix.needsUpdate=true
  }
}

// Three charming low-poly ducks cruising a figure-8 eddy in the foreground turquoise water
export function buildDucks(scene,cx=5.89){
  const specs=[{s:1,phase:0,tint:cream,bill:'#f08523',head:'#1f6b56'},{s:.66,phase:.55,tint:'#ffda54',bill:'#f08523',head:'#ffda54'},{s:.62,phase:.98,tint:'#ffe375',bill:'#f08523',head:'#ffe375'}]
  const birds=specs.map(({s,tint,bill,head},idx)=>{
    const d=group(scene,cx,-.29,river(cx))
    const body=group(d)
    soft(body,tint,0,.16,0,.38,.22,.56)
    ball(body,head,0,.34,.22,.145)
    if(idx===0){
      // Subtle cream neck ring & rosy wing bar on mama duck
      cyl(body,cream,0,.27,.19,.115,.035,.115)
      for(const sx of [-.21,.21])box(body,'#2a8f7a',sx,.19,-.06,.035,.065,.18)
    }
    cone(body,bill,0,.31,.38,.062,.14,.062).rotation.x=PI/2
    for(const sx of [-.065,.065])ball(body,dark,sx,.37,.33,.024)
    for(const sx of [-.18,.18])soft(body,tint,sx,.18,-.04,.09,.13,.32)
    cone(body,tint,0,.22,-.32,.11,.22,.11).rotation.x=-.95
    // Soft water V-ripple trailing behind
    for(const sx of [-1,1])box(body,'#bffaf0',sx*.19,.075,-.34,.04,.012,.38).rotation.y=-sx*.4
    d.scale.setScalar(s)
    batch(body,false)
    return d
  })
  // One shared InstancedMesh inside birds[0] (keeps scene.children.length === 3!)
  // renders dynamic expanding oval wake rings & V-trail ripples for all 3 ducks.
  const wakeMax=18
  const wakeGeo=new T.RingGeometry(.74,1,16)
  wakeGeo.rotateX(-PI/2)
  const wakeMat=new T.MeshBasicMaterial({color:0xdffef8,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
  const wakes=new T.InstancedMesh(wakeGeo,wakeMat,wakeMax)
  wakes.frustumCulled=false
  wakes.castShadow=wakes.receiveShadow=false
  wakes.instanceMatrix.setUsage(T.DynamicDrawUsage)
  birds[0].add(wakes)
  const wm=new T.Matrix4(),wq=new T.Quaternion(),wp=new T.Vector3(),ws=new T.Vector3(),we=new T.Euler()
  const worldPos=[{x:cx,z:river(cx)+.65,yaw:0},{x:cx,z:river(cx)+.65,yaw:0},{x:cx,z:river(cx)+.65,yaw:0}]
  let lastHorn=null,startle=0,lastT=null
  return (t,n,low,car=null,events=null)=>{
    const quiet=Boolean(events?.quiet)
    const rain=events&&Number.isFinite(events.rain)?Math.max(0,Math.min(1,events.rain)):0
    const hornVal=events&&Number.isFinite(events.horn)?events.horn:0
    if(lastHorn===null)lastHorn=hornVal
    else if(hornVal>lastHorn){startle=1;lastHorn=hornVal}
    else if(hornVal<lastHorn)lastHorn=hornVal
    const dt=lastT===null?0:Math.max(0,Math.min(.12,t-lastT))
    lastT=t
    if(startle>0&&dt>0)startle=Math.max(0,startle-dt*1.15)
    else if(startle>0&&quiet)startle=0

    const hasCar=car&&Number.isFinite(car.x)&&Number.isFinite(car.z)
    const carNear=hasCar?Math.max(0,1-Math.hypot(car.x-cx,car.z-(river(cx)+.65))/9.5):0
    const phaseScale=rain>.35?.72:1
    const surge=1+carNear*.22+startle*.45
    const carZSide=hasCar?(car.z>river(cx)+.65?-1:1):0

    for(let i=0;i<birds.length;i++){
      const p=events?.parade?t*.51-i*.64:t*.42*surge-specs[i].phase*phaseScale
      const x=cx+Math.sin(p)*1.73
      // Leave the other half of the channel open for passing paper boats,
      // gently nudging away from an approaching car while staying strictly safe in open water.
      const shift=carZSide*carNear*.14
      const baseZ=river(x)+.65+Math.sin(p*2)*.39+shift
      const minZ=river(x)+.28,maxZ=river(x)+1.12
      const z=Math.max(minZ,Math.min(maxZ,baseZ))
      const dx=Math.cos(p)*1.73,dz=Math.cos(p*2)*.78+dx*(river(x+.05)-river(x-.05))*10
      const bob=quiet?0:Math.sin(t*2.8+i)*.014+(startle>0?Math.sin(startle*Math.PI*3)*.014:0)
      const y=Math.max(-.395,Math.min(-.345,-.374+bob))
      const yaw=Math.atan2(dx,dz)
      birds[i].position.set(x,y,z)
      birds[i].rotation.y=yaw
      birds[i].rotation.z=(low||quiet)?0:Math.sin(t*(2.2+startle*8)+i*1.4)*(.05+startle*.11)
      worldPos[i].x=x;worldPos[i].z=z;worldPos[i].yaw=yaw
    }
    wakes.visible=!low
    if(low)return
    wakeMat.opacity=Math.min(.82,(.48+rain*.18+startle*.2)*(1-.45*n))
    // Express all 3 ducks' wake rings in birds[0]'s local XZ frame
    const b0=worldPos[0],cos0=Math.cos(-b0.yaw),sin0=Math.sin(-b0.yaw)
    let k=0
    for(let i=0;i<birds.length;i++){
      const bd=worldPos[i],sc=specs[i].s
      for(let r=0;r<6;r++){
        const age=quiet?(r/6):((t*(.78+startle*.55+rain*.25)+r/6+i*.19)%1)
        const back=(age*.95+.18)*sc
        const wx=bd.x-Math.sin(bd.yaw)*back
        const wz=bd.z-Math.cos(bd.yaw)*back
        const lx=(wx-b0.x)*cos0+(wz-b0.z)*sin0
        const lz=-(wx-b0.x)*sin0+(wz-b0.z)*cos0
        const rad=(.26+age*(.72+startle*.35))*sc
        const thin=1-age*.75
        wp.set(lx,.042,lz)
        we.set(0,bd.yaw-b0.yaw,0)
        wq.setFromEuler(we)
        ws.set(rad*(.72+age*.28),1,rad*thin)
        wm.compose(wp,wq,ws)
        wakes.setMatrixAt(k++,wm)
      }
    }
    wakes.instanceMatrix.needsUpdate=true
  }
}

// Charming toy hilltop windmill on the northwest bluff (visible in aerial and village vistas)
export function buildWindmill(scene,blocks,x=-22.8,z=-18.5){
  const y=height(x,z)
  const root=group(scene,x,y,z)
  blocks.push({x,z,r:2.05,h:7.4})
  root.rotation.y=.52
  const body=group(root)
  // Stone plinth + tapered cream plaster tower
  cyl(body,stoneD,0,.35,0,2.05,.72,2.05)
  cyl(body,stone,0,.78,0,1.9,.18,1.9)
  mesh(body,new T.CylinderGeometry(1.18,1.72,4.15,8),cream,0,2.92,0)
  // Timber ribs & horizontal belly band
  for(const [ry,r] of [[1.85,1.58],[3.55,1.35]])cyl(body,wood,0,ry,0,r,.16,r)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(body,oak,Math.sin(a)*1.46,2.85,Math.cos(a)*1.46,.1,3.95,.1).rotation.y=a
  }
  // Tiny arched door + glowing night window + lantern balcony
  box(body,dark,0,1.42,1.62,.76,1.18,.18)
  box(body,teal,0,1.42,1.68,.58,1.04,.12)
  ball(body,gold,.17,1.38,1.77,.05)
  box(body,dark,0,3.15,1.38,.58,.66,.16)
  box(body,lamp,0,3.15,1.43,.42,.5,.12)
  // Red conical shingle cap with brass finial
  cyl(body,dark,0,5.08,0,1.34,.22,1.34)
  cone(body,red,0,6.08,0,1.62,1.95,1.62)
  cyl(body,gold,0,7.14,0,.09,.36,.09)
  ball(body,gold,0,7.38,0,.13)
  // Ground flower bed & flour sacks beside the door
  for(const [sx,sz,s] of [[-1.35,1.72,1],[1.42,1.55,.85]]){
    soft(body,'#e7cfa4',sx,.28,sz,.46*s,.52*s,.38*s)
    box(body,red,sx,.42,sz,.48*s,.09*s,.4*s)
  }
  for(let i=0;i<5;i++){
    const a=i*.65-1.3
    rock(body,i%2?'#5f9a35':'#ffcf3e',Math.sin(a)*2.2,.18,Math.cos(a)*2.2,.24,.18,.24)
  }
  // Rotating 4-blade cloth sails mounted on a projecting timber shaft housing
  box(body,wood,0,4.55,1.25,.52,.52,1.25)
  batch(body)
  const hub=group(root,0,4.55,1.92)
  cyl(hub,dark,0,0,0,.22,.34,.22).rotation.x=PI/2
  ball(hub,gold,0,0,.22,.16)
  for(let i=0;i<4;i++){
    const arm=group(hub)
    arm.rotation.z=i*PI/2+.35
    box(arm,wood,0,1.78,.06,.11,3.5,.09)
    // Wooden lattice & warm cream canvas sail skewed slightly for wind catch
    const sail=group(arm,.36,2.15,.08)
    sail.rotation.y=.18
    box(sail,cream,0,0,0,.62,2.45,.04)
    box(sail,i%2?red:teal,0,-1.05,.025,.64,.26,.045)
    for(let k=-2;k<=2;k++)box(sail,oak,0,k*.52,.03,.66,.045,.045)
    box(sail,oak,-.31,0,.03,.05,2.48,.05)
    box(sail,oak,.31,0,.03,.05,2.48,.05)
  }
  batch(hub,false)
  let previous=0
  return (t,wind=.38)=>{hub.rotation.z-=(t-previous)*(.16+.84*wind);previous=t}
}

// Everyday life vignettes around all 3 bridgeheads, ridge lookout, and secret ferry
export function buildVignettes(shore,blocks){
  // 1. Stone abutment wing walls + bollards + corner flower troughs on all 3 bridges
  for(const bx of [-18,0,18]){
    const rz=river(bx)
    for(const sz of [-1,1]){
      const az=rz+sz*4.36
      for(const sx of [-1,1]){
        const ax=bx+sx*3.62
        // Wing wall anchoring bridge deck into the grassy bank
        box(shore,stone,ax,-.26,az,.92,.72,.82)
        box(shore,stoneD,ax,.14,az,.98,.12,.88)
        bollard(shore,ax+sx*.04,.2,az-sz*.08,.56)
      }
      // Corner flower troughs framing the central hero bridge entrance
      if(bx===0){
        for(const sx of [-1,1])flowerTrough(shore,bx+sx*3.92,.02,az+sz*.56,1.15,sx*.18)
      }
    }
    // Lifebuoy hung neatly outside the center bridge south-west post
    if(bx===0)lifebuoy(shore,bx-3.28,.82,rz+2.95,PI/2)
  }

  // 2. West bridge north-east shoulder: cozy fisherman's dock with rod & tackle basket
  const fx=-13.55,fz=river(-13.55)-2.45
  const fish=group(shore,fx,0,fz)
  for(let i=0;i<6;i++)box(fish,i%2?wood:oak,0,-.06,i*.38-.25,1.88,.12,.35)
  for(const sx of [-.78,.78])for(const sz of [-.15,1.55])cyl(fish,dark,sx,-.48,sz,.09,.96,.09)
  bollard(fish,-.72,0,1.52,.58)
  ropeCoil(fish,-.36,.02,1.42,.95)
  // Wooden stool
  cyl(fish,oak,.36,.34,.75,.21,.07,.21)
  for(let i=0;i<3;i++){const a=i*tau/3;beam(fish,wood,[.36+Math.cos(a)*.12,0,.75+Math.sin(a)*.12],[.36+Math.cos(a)*.06,.32,.75+Math.sin(a)*.06],.03)}
  // Wicker tackle basket & bucket
  box(fish,'#b77d41',-.45,.2,.55,.46,.34,.36)
  box(fish,trim,-.45,.38,.55,.5,.07,.4)
  cyl(fish,'#4a82a4',.66,.18,.18,.16,.34,.16)
  // Propped fishing rod angled over the turquoise water with hanging bobber
  beam(fish,wood,[.44,.32,1.02],[.96,1.68,2.45],.028)
  beam(fish,'#dceeff',[.96,1.68,2.45],[.98,-.18,2.45],.008)
  ball(fish,red,.98,-.22,2.45,.062)
  ball(fish,cream,.98,-.16,2.45,.052)
  dockLantern(fish,-.76,.02,-.08,1.38)
  blocks.push({x:fx,z:fz+.5,w:1.9,d:1.8,h:.9,bank:true})

  // 3. East bridge north-west shoulder: market cargo landing + painted crates
  const cx=13.5,cz=river(13.5)-2.52
  const cargo=group(shore,cx,0,cz)
  for(let i=0;i<5;i++)box(cargo,i%2?wood:oak,0,-.06,i*.38-.15,2.1,.12,.35)
  for(const sx of [-.88,.88])for(const sz of [-.08,1.35])cyl(cargo,dark,sx,-.48,sz,.09,.96,.09)
  bollard(cargo,.82,0,1.28,.6)
  ropeCoil(cargo,.48,.02,1.22,.9)
  // Stacked market crates (tea/apple/timber)
  box(cargo,'#d79447',-.42,.34,.4,.68,.64,.62)
  box(cargo,teal,-.42,.34,.715,.44,.22,.02)
  box(cargo,red,.26,.28,.34,.56,.52,.52)
  box(cargo,'#f2c557',-.26,.82,.42,.48,.38,.46)
  // Tiny canvas sack leaning on the crates
  soft(cargo,'#ead4aa',.48,.22,.82,.38,.42,.32)
  dockLantern(cargo,.84,.02,-.06,1.42)
  blocks.push({x:cx,z:cz+.45,w:2.1,d:1.6,h:1,bank:true})

  // 4. Ridge lookout (-11.8, 4.4, -24): sightseeing telescope, picnic basket & corner lanterns
  const lk=group(shore,-11.8,4.4,-24)
  const scope=group(lk,2.45,0,-1.85);scope.rotation.y=-.35
  cyl(scope,dark,0,.1,0,.18,.12,.18)
  for(let i=0;i<3;i++){const a=i*tau/3;beam(scope,dark,[Math.cos(a)*.28,0,Math.sin(a)*.28],[0,1.12,0],.028)}
  const tube=group(scope,0,1.18,0);tube.rotation.x=-.12
  cyl(tube,gold,0,0,0,.095,.72,.095).rotation.x=PI/2
  cyl(tube,dark,0,0,-.34,.115,.12,.115).rotation.x=PI/2
  cyl(tube,dark,0,0,.35,.075,.08,.075).rotation.x=PI/2
  // Picnic basket on the west bench + warm lanterns flanking the lookout rail
  box(lk,'#c98c4a',-2.3,.61,-1.5,.42,.26,.3)
  box(lk,red,-2.3,.74,-1.5,.44,.04,.32)
  box(lk,cream,-2.3,.76,-1.5,.16,.03,.33)
  for(const sx of [-3.2,3.2])dockLantern(lk,sx,.06,-2.45,1.65)

  // 5. Distant valley edge ledges, river outflow rocky gorges & alpine waterfall cliffs
  //    Added into `shore` (batched by bridges.js -> 0 extra draw calls, 0 physics blocks!)
  for(const sx of [-1,1]){
    const rz=river(sx*32)
    // Mossy granite cheek boulders & wooden weir pilings framing west & east spillways
    for(const sz of [-1,1]){
      const gz=rz+sz*3.35
      rock(shore,stoneD,sx*31.85,-.42,gz,1.25,.88,1.05).rotation.y=sx*sz*.6
      rock(shore,stone,sx*32.35,-.72,gz+sz*.45,.95,.62,.82).rotation.y=sz*1.1
      rock(shore,moss,sx*31.78,.16,gz-.1*sz,.72,.28,.64)
      for(let k=0;k<2;k++)bollard(shore,sx*(31.45-k*.55),-.22,rz+sz*(2.88+k*.22),.72-k*.14)
    }
    // Submerged outflow stepping rocks beneath the waterfall crest
    for(const o of [-1.45,0,1.45]){
      rock(shore,stoneD,sx*32.92,-1.02,rz+o,.55,.26,.48).rotation.y=o+sx
    }
  }
  // Organic stepped coastal rock shelves breaking up the straight island edges (east/west/north)
  for(let i=0;i<16;i++){
    const u=-28.5+i*3.8
    for(const s of [-1,1]){
      if(Math.abs(u-river(s*32))>4.4){
        const r=.65+((i*7)%5)*.22
        rock(shore,i%2?stoneD:stone,s*(32.25+(i%3)*.22),-.88,u,r*1.1,.52+((i*3)%3)*.22,r*1.35).rotation.y=i*.8+s
        if(i%3===0)rock(shore,moss,s*32.15,-.32,u,r*.7,.22,r*.85)
      }
      if(Math.abs(u)<29){
        const r=.72+((i*5)%4)*.24
        rock(shore,i%2?stone:stoneD,u,-.88,-32.25-(i%3)*.25,r*1.35,.55+((i*2)%3)*.28,r*1.1).rotation.y=i*.65
        if(i%4===0)rock(shore,moss,u,-.26,-32.12,r*.82,.26,r*.68)
      }
    }
  }
  // Sculpted cliff buttresses, mid-ledge basins & hilltop pines for both alpine waterfalls
  for(const [deg,topY,midY,span] of [[-40,10.5,4.55,3.8],[70,9.3,3.85,3.4]]){
    const q=deg*PI/180,dx=Math.sin(q),dz=-Math.cos(q)
    const rx=-dz,rz=dx
    const cliff=group(shore,dx*46.8,0,dz*46.8)
    cliff.rotation.y=atan2Angle(-dx,-dz)
    // Dark teal-slate backplate anchored cleanly behind upper crest (never buries water sheet)
    box(cliff,'#365558',0,topY*.54,-5.0,span*2.65,topY+2.6,3.2)
    // Lower rock wall backing the second cascade drop
    box(cliff,'#324f52',0,midY*.45,-1.8,span*2.25,midY+2.6,2.8)
    // Mid-ledge mossy catch shelf meeting both upper landing & lower crest lip
    box(cliff,stoneD,0,midY-.58,.15,span*2.15,1.16,2.55)
    rock(cliff,moss,0,midY+.02,.25,span*.92,.24,1.15)
    // Flanking craggy rock pillars hugging the water curtain
    for(const s of [-1,1]){
      rock(cliff,'#3e5f61',s*(span*.92),topY*.7,-2.4,1.9,topY*.42,2.1).rotation.z=s*.15
      rock(cliff,stoneD,s*(span*.96),midY*.52,1.05,1.8,midY*.56,1.9).rotation.y=s*.5
      rock(cliff,moss,s*(span*.88),midY+.12,.85,1.35,.3,1.2)
      // Tiny ridge pines framing the upper waterfall crest
      for(let p=0;p<2;p++){
        const px=s*(span*.75+p*1.1),py=topY+.15
        cone(cliff,p?'#255f4d':'#1a4e46',px,py+1.25,-3.6,.95,2.5,.95)
        cone(cliff,'#347851',px,py+2.3,-3.6,.68,1.75,.68)
      }
      // Shoreline plunge pool boulders
      rock(cliff,stoneD,s*(span*.72),-.72,2.95,1.15,.62,.98).rotation.y=s*.7
    }
    // Lower foaming lip stepping stones in the lake basin
    rock(cliff,stone,-.95,-.86,3.25,.78,.42,.68)
    rock(cliff,stoneD,1.15,-.88,3.35,.65,.36,.58)
  }
}
function atan2Angle(x,z){return Math.atan2(x,z)}

// Jetty walkway + mooring bollards connecting east bank trail to the secret ferry raft
export function buildFerryJetty(shore,raft){
  const rx=25,rz=river(rx)
  const j=group(shore,rx,0,rz-2.95)
  for(let i=0;i<6;i++)box(j,i%2?wood:oak,0,-.04,i*.38,.96,.11,.35)
  for(const sx of [-.42,.42])for(const sz of [-.1,1.65])cyl(j,dark,sx,-.44,sz,.07,.88,.07)
  bollard(j,-.36,0,1.7,.54)
  beam(j,rope,[-.36,.32,1.7],[0,.02,2.45],.024)
  dockLantern(j,.38,.02,-.02,1.34)
  lifebuoy(raft,-.58,.18,.18,0,PI/2)
  beam(raft,oak,[-.68,.15,-.38],[.75,.15,-.38],.032)
  box(raft,red,.88,.15,-.38,.36,.035,.16)
}

// Subtle fluttering butterflies dancing over the sunlit flower beds by day.
// Batched into 1 single InstancedMesh inside 1 Group (saves 11 draw calls vs individual meshes!).
export function buildButterflies(scene){
  const spots=[
    [-11.2,1.35,14.1,'#ffcf42'],
    [-7.8,1.25,13.6,'#ff8a6d'],
    [7.2,1.4,15.6,'#fff3c4'],
    [2.1,1.45,1.8,'#78e6ff'],
    [-1.9,1.2,2.5,'#ffcf42'],
    [-9.4,5.7,-11.2,'#ff8a6d'],
    [-4.9,1.28,14.7,'#ffd95e'],
    [4.9,1.32,14.8,'#ff9472'],
    [-13.9,2.1,-2.2,'#9cf0ff'],
    [13.6,1.8,-1.8,'#fff3c4']
  ]
  const wingGeo=new T.BufferGeometry()
  wingGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.22,.08,.11,.19,0,-.12],3))
  wingGeo.computeVertexNormals()
  const mat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide})
  const swarm=group(scene,0,0,0)
  const wings=new T.InstancedMesh(wingGeo,mat,spots.length*2)
  wings.castShadow=wings.receiveShadow=false
  wings.frustumCulled=false
  wings.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const col=new T.Color()
  for(let i=0;i<spots.length;i++){
    col.set(spots[i][3])
    wings.setColorAt(i*2,col)
    wings.setColorAt(i*2+1,col)
  }
  if(wings.instanceColor)wings.instanceColor.needsUpdate=true
  swarm.add(wings)
  const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3()
  return (t,n,low)=>{
    const vis=!low&&n<.72
    swarm.visible=vis
    if(!vis)return
    for(let i=0;i<spots.length;i++){
      const [bx,by,bz]=spots[i]
      const a=t*(.75+i*.07)+i*1.9
      const x=bx+Math.sin(a)*.85
      const y=by+Math.sin(a*2.3)*.26
      const z=bz+Math.cos(a*.9)*.72
      const yaw=a+PI*.5
      const flap=.35+.9*Math.abs(Math.sin(t*13+i*2.1))
      p.set(x,y,z)
      e.set(0,yaw,flap,'YXZ');q.setFromEuler(e);s.set(1,1,1)
      m4.compose(p,q,s);wings.setMatrixAt(i*2,m4)
      e.set(0,yaw,-flap,'YXZ');q.setFromEuler(e);s.set(-1,1,1)
      m4.compose(p,q,s);wings.setMatrixAt(i*2+1,m4)
    }
    wings.instanceMatrix.needsUpdate=true
  }
}
