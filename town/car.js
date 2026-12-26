import {T,PI,group,box,ball,cyl,soft,beam,lamp,batch,sign,canvas,texture,mesh,glass} from './art.js'

// Static scenery uses a cached sun map. Project the moving car separately so
// turning and jumping never leave a parked shadow behind on the bridge.
function roadLight(car){
  const geo=new T.PlaneGeometry(1,1)
  function decal(w,d,draw,additive=false){
    const ctx=canvas(128,192)
    draw(ctx)
    const mat=new T.MeshBasicMaterial({map:texture(ctx),transparent:true,depthWrite:false,
      blending:additive?T.AdditiveBlending:T.NormalBlending})
    const face=mesh(car,geo,mat,0,.042,0,w,d,1)
    face.rotation.x=-PI/2;face.receiveShadow=face.castShadow=false
    face.renderOrder=additive?3:2
    return face
  }
  const ink=ctx=>{
    for(let i=0;i<12;i++){
      ctx.fillStyle='rgba(16,13,28,.16)'
      ctx.beginPath();ctx.roundRect(4+i*2.1,6+i*2.45,120-i*4.2,180-i*4.9,32);ctx.fill()
    }
  }
  const contact=decal(3.02,4.06,ink),sun=decal(3.46,4.49,ink)
  const red=decal(3.6,2.55,ctx=>{
    for(const x of [39,89]){
      const glow=ctx.createRadialGradient(x,96,0,x,96,38)
      glow.addColorStop(0,'#ff3514b3');glow.addColorStop(1,'#fa200000')
      ctx.fillStyle=glow;ctx.fillRect(0,0,128,192)
    }
  },true)
  red.position.z=1.68
  return (s,a,jump,n,brake,dawn,dusk)=>{
    const distance=(1.14+jump*.83)*(1+.55*dawn+.9*dusk),x=.92-1.84*dusk
    sun.position.x=(x*a-.39*s)*distance
    sun.position.z=(-x*s-.39*a)*distance
    sun.material.opacity=(.53-.32*n)/(1+jump*.33)
    contact.material.opacity=.81/(1+jump*3)
    red.material.opacity=(brake?.68:.18)*n/(1+jump*2)
    red.visible=n>.02
  }
}

export function vehicle(scene){
  const car=group(scene), body=group(car,0,.82,0), shell=group(body,0,-.82,0)
  const orange=new T.MeshPhongMaterial({color:'#ff561e'}),light=new T.MeshPhongMaterial({color:'#ff9124'}),dark='#202a3b',rubber='#1c222b',cream='#fff4d5',steel='#c5d1ca'
  const windows=new T.MeshPhongMaterial({color:0x7aa4bb,map:glass.map,shininess:54,specular:0x86bbdb})
  const wet={value:0},tick={value:0}
  windows.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{wet,tick})
    shader.fragmentShader='uniform float wet,tick;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(wet>.01){
        vec2 g=vMapUv*vec2(28.,13.);
        g.y+=tick*(.5+.4*sin(floor(g.x)*12.));
        vec2 bead=fract(g)-.5;
        float k=sin(dot(floor(g),vec2(19.7,32.1)));
        outgoingLight+=wet*step(.34,k)*(1.-smoothstep(.04,.16,length(bead)))*vec3(.44,.63,.7);
      }
      #include <opaque_fragment>`)
  }
  const rear=new T.MeshLambertMaterial({color:0xda2017,emissive:0xff2508,emissiveIntensity:.38})
  soft(shell,dark,0,.47,0,1.68,.32,3.04)
  soft(shell,orange,0,.819,0,1.71,.81,3.09)
  soft(shell,light,0,1.143,-1.04,1.62,.23,1.02)
  soft(shell,orange,0,1.422,.242,1.604,1.08,2.38)
  soft(shell,windows,0,1.54,.232,1.627,.672,2.424)
  soft(shell,cream,0,1.926,.245,1.79,.219,2.585)
  soft(shell,dark,0,.807,-1.534,1.14,.46,.08)
  for(let i=-3;i<=3;i++)box(shell,steel,i*.12,.84,-1.591,.034,.294,.04)
  for(const s of [-1,1]){
    for(const z of [-.886,.198,1.32])box(shell,orange,.792*s,1.53,z,.066,.72,.094)
    soft(shell,dark,.95*s,1.377,-.698,.223,.19,.287)
    box(shell,steel,.855*s,1.041,.03,.067,.063,.21)
    box(shell,cream,s*.852,.898,.03,.028,.089,2.17)
    soft(shell,steel,0,.474,1.52*s,1.78,.184,.189)
    for(let z of [-1.06,1.06]){
      soft(shell,dark,s*.809,.668,z,.314,.441,.926)
      soft(shell,orange,s*.828,.858,z,.33,.186,1.04)
    }
    cyl(shell,cream,s*.639,.89,-1.539,.189,.089,.189).rotation.x=PI/2
    cyl(shell,lamp,s*.639,.89,-1.604,.15,.064,.15).rotation.x=PI/2
    soft(shell,dark,s*.663,.848,1.543,.266,.41,.13)
    soft(shell,rear,s*.663,.893,1.588,.219,.27,.083)
    box(shell,cream,s*.664,.73,1.59,.187,.069,.083)
    box(shell,dark,s*.62,2.078,.24,.074,.105,1.72)
    box(shell,dark,0,2.137,.24+s*.682,1.45,.063,.064)
  }
  const suitcase=group(body,0,1.332,.38)
  soft(suitcase,'#ae5824',0,.14,0,1.18,.31,.74)
  for(const s of [-1,1])soft(suitcase,'#512f25',s*.37,.14,0,.105,.33,.767)
  box(suitcase,'#ffd172',0,.112,.383,.27,.059,.031)
  // The straps and bedroll read from the chase camera as well as from above.
  for(const s of [-1,1]){
    for(const j of [-1,1])box(suitcase,'#edbb6a',s*.37,.294,j*.32,.118,.055,.089)
    box(suitcase,'#edbb6a',s*.37,.13,.39,.081,.068,.025)
    box(shell,steel,s*.71,1.482,1.459,.032,.52,.025)
  }
  const roll=group(shell,0,2.323,-.316)
  roll.rotation.z=Math.PI/2
  cyl(roll,'#238578',0,0,0,.205,1.27,.205)
  for(const s of [-1,1]){
    cyl(roll,'#f4d897',0,s*.38,0,.218,.079,.218)
    cyl(roll,'#105e5b',0,s*.641,0,.17,.024,.17)
    cyl(roll,'#43aa8e',0,s*.659,0,.116,.018,.116)
    cyl(roll,'#11514b',0,s*.671,0,.064,.018,.064)
  }
  box(shell,'#142434',0,1.854,1.495,.5,.081,.06)
  box(shell,rear,0,1.857,1.53,.42,.042,.025)
  beam(shell,dark,[.21,1.264,1.468],[.54,1.46,1.468],.019)
  box(shell,dark,.39,1.42,1.479,.46,.035,.024).rotation.z=.14
  for(const s of [-1,1]){
    box(shell,'#ffd181',s*.66,1.06,1.592,.188,.047,.049)
    box(shell,steel,s*.665,.89,1.636,.203,.022,.012)
    box(shell,rubber,s*.84,.31,1.453,.323,.301,.037)
    for(const z of [-.67,.67])box(shell,dark,s*.853,.979,z,.025,.13,.072)
  }
  const spare=group(shell,-.16,1.016,1.585)
  for(const [r,z,col] of [[.469,0,rubber],[.303,.113,cream],[.182,.138,dark],[.094,.16,steel]])cyl(spare,col,0,0,z,r,.255,r).rotation.x=PI/2
  for(let k=0;k<18;k++){
    const t=k*PI/9;box(spare,rubber,.47*Math.sin(t),.47*Math.cos(t),0,.08,.063,.249).rotation.z=-t
  }
  for(let k=0;k<5;k++)cyl(spare,steel,.142*Math.sin(k*2*Math.PI/5),.142*Math.cos(k*2*Math.PI/5),.275,.021,.038,.021).rotation.x=PI/2
  sign(shell,'DASS',.41,.603,1.604,.39,.14,'#fff4c4','#263245')
  const wheels=[]
  for(const s of [-1,1])for(const z of [-1.03,1.03]){
    const pivot=group(body,s*.843,-.407,z),wheel=group(pivot)
    for(const [r,dx,w,col] of [[.421,0,.333,rubber],[.28,.14,.119,cream],[.19,.174,.104,dark],[.104,.212,.062,steel]]){
      cyl(wheel,col,s*dx,0,0,r,w,r).rotation.z=PI/2
    }
    for(let i=0;i<12;i++){
      const t=i*PI/6
      box(wheel,'#313541',0,.394*Math.cos(t),.394*Math.sin(t),.34,.06,.121).rotation.x=t
    }
    wheels.push({pivot,wheel:batch(wheel,false),x:s*.843,z})
  }
  batch(suitcase,false);batch(shell,false)
  const shade=roadLight(car)
  const lamps=group(body)
  for(const s of [-1,1]){
    const head=new T.SpotLight(0xffebb4,0,13,.6,.53,1.5)
    head.position.set(.63*s,.052,-1.65);head.target.position.set(s*1.16,-1.38,-7)
    lamps.add(head,head.target)
  }
  const motes=Array.from({length:17},()=>{const p=ball(scene,'#f9d898',0,0,0,.01);p.castShadow=false;p.visible=false;return p})
  const dust=motes[0].material
  const spray=new T.MeshBasicMaterial({color:0xabf5ff}),grass=new T.MeshLambertMaterial({color:0x94bc4d}),mud=new T.MeshLambertMaterial({color:0x99653f})
  let count=0,lastColor=-1
  return (c,input,dt,time,n,ground,paint,trip={})=>{
    wet.value=c.rain||0;tick.value=time
    if(paint!==lastColor){
      orange.color.set(['#ff561e','#00837b','#6362ce','#e8a515'][paint])
      light.color.set(['#ff9124','#5bcdb4','#9999ef','#ffe46e'][paint])
      lastColor=paint
    }
    car.position.set(c.x,ground.level+.025,c.z)
    const {along,cross,offsets}=ground,s=Math.sin(c.yaw),a=Math.cos(c.yaw)
    car.rotation.set(-Math.atan(along),-c.yaw,Math.atan(cross),'YXZ')
    const forward=c.vx*s-c.vz*a
    const nod=c.quiet?0:c.nod,lean=c.quiet?0:c.lean,bounce=c.quiet?0:c.heave
    body.position.y=.82+c.y+bounce+.006*Math.sin(time*10)
    body.rotation.set(c.pitch+nod,0,c.roll+lean)
    suitcase.rotation.set(nod*.52,0,lean*.55)
    wheels.forEach(({pivot,wheel,x,z},i)=>{
      if(c.y===0)pivot.position.y=-.407+offsets[i]-bounce+nod*z-lean*x
      else pivot.position.y=-.43
      pivot.rotation.y=z<0?-input.steer*.39:0;wheel.rotation.x-=forward*dt/.421
    })
    const brake=input.brake||input.gas<0
    shade(s,a,c.y,n,brake,trip.dawn||0,trip.dusk||0)
    rear.emissiveIntensity=brake?2:.27+n*.53
    for(const o of lamps.children)if(o.isLight)o.intensity=n*28
    if(!c.quiet&&Math.abs(forward)>2&&c.y<.08&&(input.brake||input.boost||Math.abs(input.steer)>.4||["mud","grass","shore"].includes(c.surface))){
      const p=motes[count++%motes.length]
      p.material=({shore:spray,grass:grass,mud:mud})[c.surface]||dust
      p.visible=true;p.position.copy(car.localToWorld(new T.Vector3(count%2?.8:-.8,.27,1.38)));p.scale.setScalar(.15)
    }
    for(const p of motes)if(p.visible){p.position.y+=dt*.56;p.scale.multiplyScalar(Math.exp(-dt*4.8));if(p.scale.x<.015)p.visible=false}
  }
}
