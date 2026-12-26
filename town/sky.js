import {T,PI,tau,vec,rand,group,ball,box,soft,cyl,beam,mesh,glass,batch,lamp,canvas,texture} from './art.js'


// One pair of small shared maps also works on the miniature versions of each facade.
function windowFinish(){
  const day=canvas(128),night=canvas(128)
  const horizon=day.createLinearGradient(0,0,0,128)
  for(const [y,c] of [[0,'#42729a'],[.48,'#a4dce5'],[.82,'#6193ab'],[1,'#355370']])horizon.addColorStop(y,c)
  day.fillStyle=horizon;day.fillRect(0,0,128,128)
  for(let i=0;i<2;i++){
    day.fillStyle=i?'#1e415fba':'#406681a8'
    day.beginPath();day.moveTo(0,128)
    for(let k=0;k<=8;k++)day.lineTo(16*k,79+i*19+Math.sin(k*2+i)*12+Math.cos(k*4.3)*6)
    day.lineTo(128,128);day.fill()
  }
  day.transform(1,0,-.5,1,0,0)
  day.fillStyle='#e5ffff52';day.fillRect(81,0,18,128);day.fillRect(106,0,5,128)
  const shade=night.createRadialGradient(64,41,3,64,57,93)
  shade.addColorStop(0,'#fffdec');shade.addColorStop(.42,'#ffdb96')
  shade.addColorStop(.84,'#af5e41');shade.addColorStop(1,'#4a2841')
  night.fillStyle=shade;night.fillRect(0,0,128,128)
  for(let i=0;i<8;i++){
    night.fillStyle=i%2?'#471b2d88':'#48182766'
    night.fillRect(i*17,109+12*Math.sin(2*i),16,32)
  }
  // Backlit reading lamp, stacked books and the edge of a curtain.
  night.fillStyle='#492038a6'
  night.fillRect(0,88,72,5);night.fillRect(13,93,6,32)
  for(let j=0;j<4;j++)night.fillRect(39+j*7,64+j%3*5,6,24-j%3*5)
  night.fillRect(24,57,3,32)
  night.beginPath();night.moveTo(18,44);night.lineTo(32,44);night.lineTo(40,59);night.lineTo(10,59);night.fill()
  for(const ctx of [day,night]){
    const edge=ctx.createLinearGradient(0,0,0,30)
    edge.addColorStop(0,'#190e238e');edge.addColorStop(1,'#2d203100')
    ctx.fillStyle=edge;ctx.fillRect(0,0,128,30)
  }
  glass.color.setHex(0x9fcce4)
  glass.map=texture(day);glass.emissiveMap=texture(night)
}

export function skyline(scene){
  windowFinish()
  const uniforms={haze:{value:0},dawn:{value:0},sunset:{value:0},clock:{value:0},night:{value:0},sunX:{value:-.258}}
  const sky=mesh(scene,new T.SphereGeometry(205,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 ray;
    void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray; uniform float night,sunX,clock,dawn,sunset,haze;
    // Curtain height follows the viewing direction, so it stays on the horizon when turning.
    vec3 curtain(float az,float altitude,float phase){
      float a=az*6.+phase;
      float top=.15+.054*sin(a)+.023*sin(2.*a+phase)+.02*cos(az*18.-phase);
      float y=altitude-top;
      float flicker=.85+.11*sin(az*138.+3.*sin(az*19.)+phase)+.04*sin(az*364.-phase);
      float edge=exp(-abs(y)*42.);
      float ribbon=smoothstep(-.02,.014,y)*exp(-max(y,0.)*13.);
      vec3 color=mix(vec3(.022,.75,.54),vec3(.38,.19,.94),smoothstep(-.01,.115,y));
      return (.35*edge+.53*ribbon)*color*flicker;
    }
    void main(){
      vec3 v=normalize(ray);
      float d=distance(v,normalize(vec3(sunX,.146,-1.)));
      float t=smoothstep(-.022,.327,v.y);
      vec3 day=mix(vec3(1.,.65,.39),vec3(.038,.345,.81),pow(t,.7));
      day+=vec3(.19,.135,.075)*exp(-32.*abs(v.y-.061));
      vec3 dusk=mix(vec3(.24,.105,.23),vec3(.004,.01,.053),pow(t,.47));
      if(night>.001){
        float az=atan(v.x,-v.z);
        float drift=clock*.176;
        dusk+=curtain(az,v.y,drift)+.56*curtain(az,v.y-.047,1.28-drift*.66);
      }
      day=mix(day,mix(vec3(.99,.7,.53),vec3(.32,.62,.8),t),dawn*.85);
      day=mix(day,mix(vec3(1.,.29,.075),vec3(.39,.12,.36),t),sunset*.93);
      vec3 col=mix(day,dusk,night);
      col=mix(col,vec3(.43,.57,.62)*(1.-night*.84),haze*.72);
      col+=mix(vec3(1.,.46,.13),vec3(.2,.26,.5),night)*.29*exp(-d*7.);
      col+=vec3(.34,.12,.028)*(1.-night)*exp(-abs(d-.046)*51.);
      col=mix(col,mix(vec3(1.,.63,.238),vec3(.99,1.,1.),night),1.-smoothstep(.041,.043,d));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.castShadow=sky.receiveShadow=false;sky.renderOrder=-5
  const ridgeColors=[0x256658,0x406b87,0x576999]
  for(let k=0;k<3;k++){
    const positions=[],colors=[],N=180,L=9
    const sample=(i,j)=>{
      const q=i/N*tau,u=j/L
      const m=4*Math.sin(q*7+k)+1.9*Math.sin(q*17-k*3)+Math.sin(q*26)+1.3*Math.sin(q*35.5)
      const r=[43,66,94][k]+(k===0?15:20)*u+Math.sin(q*6)*4+rand(-.7,.7)
      const peak=Math.pow(Math.max(0,Math.cos(q*9+2.48)),5)
      const h=[8.1,15.3,22][k]+m*(.57+k*.35)+peak*k*3.5-3.7*Math.pow(Math.max(0,Math.cos(q*2)),6)
      return vec(Math.sin(q)*r,-3+(h+3)*u+(j?rand(-1,1):0),-Math.cos(q)*r)
    }
    const pts=Array.from({length:N},(_,i)=>Array.from({length:L+1},(_,j)=>sample(i,j)))
    function face(a,b,c){
      const altitude=(a.y+b.y+c.y)/3
      const snow=k>0&&altitude>(k===1?14.5:18.9)+rand(-1.2,1.2)
      const color=new T.Color(snow?0xf2f8ff:ridgeColors[k]).multiplyScalar(rand(.87,1.11)*(.69+.31*Math.min(1,altitude/9)))
      for(const v of [a,b,c]){positions.push(...v.toArray());colors.push(...color.toArray())}
    }
    for(let i=0;i<N;i++)for(let j=0;j<L;j++){
      const a=pts[i],b=pts[(i+1)%N]
      face(a[j],a[j+1],b[j]);face(b[j],a[j+1],b[j+1])
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const ridge=mesh(scene,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    ridge.castShadow=ridge.receiveShadow=false
  }
  const clouds=group(scene),cloudMat=new T.MeshLambertMaterial({color:0xfffcf5,emissive:0xfff5e9,emissiveIntensity:.26})
  const puff=new T.SphereGeometry(1,9,6)
  for(let i=0;i<20;i++){
    const a=rand(0,tau),r=rand(45,85),h=rand(12.3,24)
    for(let j=-3;j<=3;j++){
      const off=j*1.77
      mesh(clouds,puff,cloudMat,Math.sin(a)*r+off,h+rand(-.18,.18),Math.cos(a)*r,rand(2,4),(.66+rand(0,2))*(1-Math.abs(j)/4),rand(1.2,3))
    }
  }
  batch(clouds,false)
  const galaxy=new T.BufferGeometry(),points=[]
  for(let i=0;i<1900;i++){let d=vec(rand(-1,1),rand(),rand(-1,1)).normalize().multiplyScalar(146);points.push(...d.toArray())}
  galaxy.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const stars=new T.Points(galaxy,new T.PointsMaterial({color:0xfffef2,size:.26,transparent:true,fog:false}))
  scene.add(stars)
  const basin=new T.PlaneGeometry(152,152,76,76)
  const pointsLake=basin.attributes.position,shore=[]
  const shallow=new T.Color('#65d8c0'),deep=new T.Color('#227698'),mix=new T.Color()
  for(let i=0;i<pointsLake.count;i++){
    const x=pointsLake.getX(i),z=pointsLake.getY(i)
    const d=Math.max(Math.abs(x),Math.abs(z))-32+.55*Math.sin(x*2+z*.78)+.46*Math.sin(z*1.6-x)
    mix.copy(shallow).lerp(deep,T.MathUtils.smoothstep(d,0,8))
    shore.push(mix.r,mix.g,mix.b)
  }
  basin.setAttribute('color',new T.Float32BufferAttribute(shore,3))
  const lake=mesh(scene,basin,new T.MeshPhongMaterial({vertexColors:true,specular:0x95f0ff,shininess:34}),0,-1.04,0)
  lake.rotation.x=-PI/2;lake.castShadow=false
  const glints=group(scene)
  for(let i=0;i<620;i++){
    const x=rand(-52,52),z=rand(-52,52)
    if(Math.abs(x)>32||Math.abs(z)>32)box(glints,0xb3eeea,x,-1.018,z,rand(.18,2),.014,.064)
  }
  batch(glints,false)
  const lifts=group(scene),cabins=[]
  function cable(t){return [t*78-39,19.5-4.5*Math.sin(PI*t)+t*2,-17-10*t]}
  for(let i=0;i<50;i++)beam(lifts,'#293743',cable(i/50),cable((i+1)/50),.035)
  for(const v of [.13,.87]){
    const [x,h,z]=cable(v)
    for(const s of [-1,1])beam(lifts,'#355160',[x+1.4*s,-1,z],[x+.18*s,h,z],.16)
    box(lifts,'#fff0c9',x,h-.1,z,2,.35,.6)
  }
  batch(lifts,false)
  for(let i=0;i<3;i++){
    const car=group(scene)
    beam(car,'#28354c',[0,0,0],[0,-1,0],.069);box(car,'#273449',0,0,0,.6,.15,.16)
    soft(car,'#d73324',0,-1.92,0,2,1.94,1.59)
    soft(car,glass,0,-1.65,0,2.04,.96,1.63)
    for(let side of [-1,1])for(const u of [-.91,0,.91])box(car,'#992a22',u,-1.65,side*.79,.07,.96,.095)
    soft(car,'#fff1d9',0,-1.05,0,2.1,.23,1.66);box(car,'#fff6de',0,-2.3,0,2.01,.14,1.602)
    batch(car,false);cabins.push(car)
  }
  const balloon=group(scene,12.9,12,-31)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    const lobe=ball(balloon,i%2?'#fff6e1':'#ff722e',Math.sin(a)*1.44,0,Math.cos(a)*1.44,.67,2.53,.98)
    lobe.rotation.y=a
    if(i%3===0)beam(balloon,'#9b5334',[.42*Math.sin(a),-3.5,.42*Math.cos(a)],[1.4*Math.sin(a),-1.8,1.4*Math.cos(a)],.04)
  }
  ball(balloon,'#ef6e2d',0,-.16,0,1.98,2.64,1.98)
  box(balloon,'#975131',0,-3.83,0,.97,.72,.84)
  batch(balloon,false)
  const birds=[]
  for(let i=0;i<6;i++){
    const g=group(scene,rand(-13,-6),rand(10.5,12),rand(-11,-5))
    for(const d of [-1,1])beam(g,'#374963',[0,0,0],[d*.32,.14,.13],.032)
    birds.push(batch(g,false))
  }
  const sun=new T.DirectionalLight(0xffedcc,2.12),ambient=new T.HemisphereLight(0xfffcf7,0xd3d7ef,1.65)
  sun.position.set(-37,44,17);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-39,right:39,top:39,bottom:-39,near:4,far:115})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00027;sun.shadow.normalBias=.04;sun.shadow.radius=3.1
  scene.add(sun,ambient);scene.fog=new T.FogExp2(0xb8defa,.015)
  // One draw call for dusk fireflies. Positions are fixed seeds for the shader.
  const flecks=new T.BufferGeometry(),seeds=[]
  for(let i=0;i<230;i++)seeds.push(rand(-25,25),rand(.18,4.1),rand(-26,26))
  flecks.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const glow=new T.Points(flecks,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      uniform float clock,night;
      varying float brightness;
      void main(){
        float seed=dot(position,vec3(6.,3.,9.));
        vec3 p=position+vec3(.7*sin(seed+clock*.62),.34*cos(seed+clock*.7),.5*cos(seed+clock*.4));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        brightness=night*(.58+.42*sin(clock*2.3+seed))*smoothstep(1.,4.,-mv.z);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(154./max(-mv.z,.1),2.,17.);
      }`,
    fragmentShader:`
      varying float brightness;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        float glow=exp(-12.*d)+.7*(1.-smoothstep(.02,.13,d));
        gl_FragColor=vec4(1.,.81,.22,brightness*glow);
      }`
  }))
  scene.add(glow)
  const tint=(c,a,b,t)=>c.setHex(a).lerp(mix.setHex(b),t)
  return function update(time,n,camera,{period,weather,dawn=+(period===0),dusk=+(period===2),mist=+(weather===1),rain=+(weather===2)}){
    if(scene.userData.sunPeriod!==period){
      scene.userData.sunPeriod=period
      const directions=[[-47,29,5],[-37,44,17],[42,23,16],[-29,47,-12]]
      sun.position.set(...directions[period])
      sun.shadow.needsUpdate=true
    }
    uniforms.dawn.value=dawn;uniforms.sunset.value=dusk
    uniforms.haze.value=mist*.86+rain*.64
    glow.visible=n>.02;uniforms.clock.value=time
    scene.fog.density=(.0094+mist*.016+rain*.008+dawn*.005)*Math.min(1,10/Math.max(1,camera.position.y))
    uniforms.night.value=n;uniforms.sunX.value=(camera.aspect<.85?.073:.345)*(2*dusk-1);sky.position.copy(camera.position)
    clouds.rotation.y=time*.003
    stars.material.opacity=n*(.86+.14*Math.sin(time*1.2));stars.visible=n>0
    balloon.position.y=14.13+Math.sin(time*.6)*.57
    cabins.forEach((g,i)=>g.position.set(...cable((time*.023+i/3+.29)%1)))
    birds.forEach((b,i)=>{b.position.x=-15+(time*1.64+i*1.27)%41;b.rotation.z=Math.sin(time*3+i)*.23})
    glints.position.x=Math.sin(time*.7)*.56
    const light=scene.userData
    if(light.moon===n&&light.mist===mist&&light.rain===rain&&light.dawn===dawn&&light.dusk===dusk)return
    light.moon=n;light.mist=mist;light.rain=rain;light.dawn=dawn;light.dusk=dusk
    tint(scene.fog.color,0xbad7ec,0x263967,n)
    tint(sun.color,0xffe2ba,0x96bfff,n);sun.intensity=3.04-n*1.89
    tint(ambient.color,0xe3f3ff,0xabc1ff,n);ambient.intensity=1.21-n*.64
    tint(ambient.groundColor,0xffd2ac,0x8b83c8,n)
    scene.fog.color.lerp(mix.setHex(0xc0dce5),dawn).lerp(mix.setHex(0xef9d7d),dusk)
    sun.color.lerp(mix.setHex(0xffcfad),dawn).lerp(mix.setHex(0xff9b53),dusk)
    sun.intensity+=dusk*.06-dawn*.84
    ambient.color.lerp(mix.setHex(0xceb5ec),dusk)
    sun.intensity*=1-.42*(mist+rain);ambient.intensity*=1+.12*(mist+rain)
    scene.fog.color.lerp(mix.setHex(0x9daeba),.4*(1-n)*(mist+rain))
    cloudMat.emissiveIntensity=.26*(1-n);lamp.emissiveIntensity=.32+n*1.9+dusk*.7
    tint(glass.color,0x9fcce4,0x71483d,n)
    glass.emissive.setHex(0xffbe72).multiplyScalar(n*1.45+dusk*.54)
  }
}
