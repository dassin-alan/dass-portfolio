import {T,group,mesh,box,cyl,rock,batch,tau} from './art.js'
import {river,onBridge} from './terrain.js'

// The geometry follows the river. The UV across it measures distance to either bank.
function surface(scene){
  const grid=new T.PlaneGeometry(64,6,224,18),a=grid.attributes.position
  for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)-river(a.getX(i)))
  const uniforms={clock:{value:0},moon:{value:0},fine:{value:1},rain:{value:0},dusk:{value:0}}
  const water=mesh(scene,grid,new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec3 p; varying float bank;
      uniform float clock;
      void main(){
        vec3 v=position;
        v.z=.021*sin(2.8*v.x+3.*v.y-clock*1.3)+.011*sin(-6.1*v.y+clock*1.72);
        p=(modelMatrix*vec4(v,1.)).xyz;
        bank=abs(uv.y-.5)*6.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 p;varying float bank;
      uniform float clock,moon,fine,rain,dusk;
      void main(){
        float t=clock*.87;
        float r=sin(3.3*p.x+8.2*p.z-t)+.55*sin(6.5*p.x-14.*p.z+t*1.6);
        float edge=smoothstep(1.38,2.94,bank+r*.065);
        vec3 eye=normalize(cameraPosition-p);
        float sky=pow(1.-abs(eye.y),3.);
        vec3 color=mix(vec3(.009,.28,.355),vec3(.075,.68,.56),edge);
        color+=vec3(.033,.13,.125)*(.42+.27*r);
        color=mix(color,vec3(.38,.78,.92),sky*.6);
        color=mix(color,color*vec3(.38,.26,.46)+vec3(.006,.014,.044),moon);
        // Low-angle reflections around the two facades, broken up by the current.
        float windowBand=exp(-abs(abs(p.x+.28*r)-10.6)*.7);
        color=mix(color,vec3(1.,.49,.19),sky*dusk*.53+(.12+.075*r)*windowBand*(dusk+moon));
        if(rain>.01){
          vec2 cell=p.xz*2.7;
          float phase=fract(t*1.8+dot(floor(cell),vec2(.71,.37)));
          float ring=abs(length(fract(cell)-.5)-.45*phase);
          color=mix(color,vec3(.19,.31,.37)*(1.-moon*.8),.35*rain);
          color+=vec3(.25,.42,.53)*rain*(1.-smoothstep(.008,.032,ring))*(1.-phase);
        }
        float pier=abs(mod(p.x+9.,18.)-9.);
        color*=mix(.55,1.,smoothstep(2.96,3.96,pier));
        // Subtle outflow acceleration foam nearing both valley waterfall lips
        float edgeOut=smoothstep(28.4,31.92,abs(p.x));
        if(fine>.5){
          float crest=sin(p.z*26.+r*1.4+t)+sin(4.8*p.x-2.2*t+p.z*7.)*.64+sin(p.z*14.-p.x*2.+t)*.35;
          float glint=smoothstep(1.46,1.83,crest);
          float trail=exp(-pow(abs(eye.x-.21+.024*r)*6.,2.));
          float light=glint*(.2+.75*trail)+trail*(.065+.08*sin(19.*p.z+r));
          float gold=exp(-5.*abs(pier-3.2+.16*r))*moon;
          float millGlow=exp(-((p.x+7.9)*(p.x+7.9)+(p.z-16.2)*(p.z-16.2))*.22)*moon;
          // Flowing stylized current ribbons down the center channel
          float chan=1.-smoothstep(.35,2.25,bank);
          float flow=smoothstep(.64,.95,sin(p.x*1.65-t*2.4+sin(p.z*2.7)*.9)*sin(p.z*3.8+p.x*.4));
          color+=mix(vec3(.24,.56,.52),vec3(.08,.22,.28),moon)*flow*chan*.24;
          // Frothy churn ring right under the waterwheel buckets
          float wheelDist=length(vec2(p.x+7.9,p.z-16.2));
          float wheelChurn=exp(-pow(abs(wheelDist-.85)*2.1,2.))*(.5+.5*sin(wheelDist*18.-t*6.5));
          color+=mix(vec3(.65,.96,.92),vec3(.22,.46,.52),moon)*wheelChurn*.34;
          // Subtle bow wake softening near the bridge shadow piers
          float bow=exp(-abs(pier-3.15)*4.5)*(1.-smoothstep(.2,2.4,bank))*(.5+.5*sin(p.x*6.-t*3.2));
          color+=vec3(.22,.45,.46)*bow*(1.-moon*.65)*.16;
          // Outflow white lip foam before dropping off the island edges
          float lipFoam=edgeOut*(.52+.48*sin(p.z*12.+t*4.5-abs(p.x)*3.));
          color=mix(color,mix(vec3(.88,.99,.97),vec3(.34,.52,.68),moon),lipFoam*.68);
          // Delicate aurora tint shimmer reflected on dark water
          color+=vec3(.03,.16,.14)*moon*sky*(.5+.5*sin(p.x*.35+t*.5));
          color+=vec3(1.,.5,.09)*(gold+millGlow*.9)*(.19+.81*glint);
          color+=mix(vec3(1.,.97,.68),vec3(.32,.58,1.),moon)*light;
          // Soft shallow caustic shimmer near the sandy banks
          color+=vec3(.12,.32,.26)*smoothstep(1.9,2.85,bank)*(.5+.5*sin(p.x*11.+p.z*13.-t*1.9))*(1.-moon*.7)*.22;
          color+=vec3(.32,.42,.34)*smoothstep(2.61,2.75,bank+.066*r)*(.78-.63*moon);
        }else{
          color=mix(color,mix(vec3(.78,.94,.92),vec3(.3,.45,.58),moon),edgeOut*.45);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`}),0,-.36,0)
  water.rotation.x=-Math.PI/2;water.castShadow=water.receiveShadow=false
  return uniforms
}

// Single merged ShaderMaterial ribbon for both valley river outflow cascades
// and two twin-tier distant alpine waterfalls feeding the surrounding emerald lake.
function waterfalls(scene,uniforms){
  const pos=[],uvs=[],tiers=[],idx=[]
  let base=0
  function addSheet(cx,cz,dirX,dirZ,width,topY,botY,outTop,outBot,segsY=10,segsX=6,tier=0){
    const rx=-dirZ,rz=dirX
    for(let j=0;j<=segsY;j++){
      const v=j/segsY
      // Parabolic gravity curve from crest lip down into plunge pool
      const out=outTop+(outBot-outTop)*(v*.45+v*v*.55)
      const y=topY+(botY-topY)*v*v*(1.35-.35*v)
      for(let i=0;i<=segsX;i++){
        const u=i/segsX,w=(u-.5)*width
        const bulge=.14*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)
        pos.push(cx+dirX*(out+bulge)+rx*w,y,cz+dirZ*(out+bulge)+rz*w)
        uvs.push(u,v)
        tiers.push(tier)
      }
    }
    const stride=segsX+1
    for(let j=0;j<segsY;j++)for(let i=0;i<segsX;i++){
      const a=base+j*stride+i,b=a+1,c=a+stride,d=c+1
      idx.push(a,c,b,b,c,d)
    }
    base+=(segsY+1)*stride
  }
  // 1 & 2. Island east & west river outflow spillways (-0.36 -> -1.06 into outer lake)
  addSheet(31.88,river(32),1,0,5.25,-.355,-1.08,0,.92,8,6,0)
  addSheet(-31.88,river(-32),-1,0,5.25,-.355,-1.08,0,.92,8,6,0)
  // 3. Northwest canyon twin-tier alpine waterfall (q ≈ -40 deg, inward toward town)
  const nwQ=-40*Math.PI/180,nwX=Math.sin(nwQ),nwZ=-Math.cos(nwQ)
  addSheet(nwX*47.5,nwZ*47.5,-nwX,-nwZ,3.6,10.5,4.55,-2.1,1.3,10,6,1)
  addSheet(nwX*45.0,nwZ*45.0,-nwX,-nwZ,4.6,4.58,-1.06,-.45,2.05,10,6,1)
  // 4. East ridge twin-tier alpine waterfall (q ≈ +70 deg, inward toward town)
  const eQ=70*Math.PI/180,eX=Math.sin(eQ),eZ=-Math.cos(eQ)
  addSheet(eX*46.8,eZ*46.8,-eX,-eZ,3.2,9.3,3.85,-2.1,1.2,10,6,1)
  addSheet(eX*44.4,eZ*44.4,-eX,-eZ,4.2,3.88,-1.06,-.65,1.95,10,6,1)

  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  geo.setAttribute('aTier',new T.Float32BufferAttribute(tiers,1))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mat=new T.ShaderMaterial({
    uniforms,
    side:T.DoubleSide,
    transparent:true,
    depthWrite:true,
    vertexShader:`
      attribute float aTier;
      varying vec2 vUv;
      varying float vTier;
      uniform float clock;
      void main(){
        vUv=uv;
        vTier=aTier;
        vec3 p=position;
        float sway=.045*sin(uv.y*9.-clock*6.+uv.x*7.)*sin(uv.y*3.14159);
        p+=normal*sway;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec2 vUv;
      varying float vTier;
      uniform float clock,moon,fine;
      void main(){
        float u=vUv.x,v=vUv.y;
        float edge=smoothstep(0.,.14,u)*smoothstep(1.,.86,u);
        vec3 core=mix(vec3(.11,.66,.72),vec3(.24,.78,.84),v*.5);
        float speed=vTier>.5?1.75:2.6;
        float streak1=.5+.5*sin(u*28.+sin(v*7.-clock*speed)*.8);
        float streak2=.5+.5*sin(u*44.-v*16.+clock*speed*2.2);
        float foam=smoothstep(.62,.94,streak1*.65+streak2*.35);
        float lip=exp(-v*12.)*.92;
        float plunge=smoothstep(.72,1.,v)*(.72+.28*sin(u*26.+clock*5.));
        vec3 col=mix(core,vec3(.92,.99,.98),clamp(foam*(fine>.5?.68:.42)+lip+plunge*.85,0.,1.));
        col=mix(col,col*vec3(.34,.42,.66)+vec3(.02,.05,.12),moon);
        float alpha=clamp(edge*(.9+.1*plunge),0.,1.);
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }
    `
  })
  const sheet=mesh(scene,geo,mat,0,0,0)
  sheet.castShadow=sheet.receiveShadow=false
  sheet.renderOrder=1

  // Rising mist bubbles & plunge pool foam rings in 1 single InstancedMesh (hidden in low)
  const anchors=[]
  for(let i=0;i<7;i++){
    const o=(i-3)*.74
    anchors.push({x:32.75,y:-.98,z:river(32)+o,r:.22,h:.55,phase:i*.91})
    anchors.push({x:-32.75,y:-.98,z:river(-32)+o,r:.22,h:.55,phase:i*.73+1.4})
  }
  for(let i=0;i<6;i++){
    const o=(i-2.5)*.65
    anchors.push({x:nwX*43.1-nwZ*o,y:-.92,z:nwZ*43.1+nwX*o,r:.42,h:1.25,phase:i*1.1})
    anchors.push({x:nwX*45.8-nwZ*o*.8,y:4.52,z:nwZ*45.8+nwX*o*.8,r:.32,h:.85,phase:i*.8+2.1})
    anchors.push({x:eX*42.5-eZ*o,y:-.92,z:eZ*42.5+eX*o,r:.38,h:1.15,phase:i*1.2+.5})
    anchors.push({x:eX*45.1-eZ*o*.8,y:3.82,z:eZ*45.1+eX*o*.8,r:.28,h:.75,phase:i*.95+3.0})
  }
  const mistGeo=new T.DodecahedronGeometry(1,0)
  const mistMat=new T.MeshBasicMaterial({color:0xf0fffc,transparent:true,opacity:.68,depthWrite:false})
  const mist=new T.InstancedMesh(mistGeo,mistMat,anchors.length)
  mist.castShadow=mist.receiveShadow=false
  mist.frustumCulled=false
  mist.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const m4=new T.Matrix4()
  scene.add(mist)
  return (t,n,low)=>{
    mist.visible=!low
    mistMat.opacity=(.66-.3*n)
    if(low)return
    for(let i=0;i<anchors.length;i++){
      const a=anchors[i],f=(t*.95+a.phase)%1
      const s=a.r*(.75+.95*Math.sin(f*Math.PI))
      m4.makeScale(s*1.25,s*.82,s*1.25).setPosition(a.x,a.y+f*a.h,a.z)
      mist.setMatrixAt(i,m4)
    }
    mist.instanceMatrix.needsUpdate=true
  }
}

function reeds(parent){
  const fixed=group(parent)
  for(let i=0;i<156;i++){
    const x=29*Math.sin(i*43.762),side=i%2?1:-1
    if(onBridge(x)||Math.abs(x%18)>14.22)continue
    const z=river(x)+side*(2.63+.19*Math.sin(i*6.56))
    const r=.145+.15*(1+Math.sin(88*i))
    rock(fixed,['#708888','#c6bb97','#759899','#567983'][i%4],x,-.31,z,r*1.3,r*.76,r).rotation.y=i
    if(i%3===1)continue
    for(let j=0;j<6;j++){
      const a=j*2.32+i,h=.33+.21*Math.cos(a*7)
      const leaf=rock(fixed,['#548536','#a7bb41','#83a836'][j%3],x+.18*Math.cos(a),-.17,z+.14*Math.sin(a),.061,h,.045)
      leaf.rotation.set(.51*Math.sin(a),0,.51*Math.cos(a))
    }
    if(i%3===0){
      cyl(fixed,'#658036',x,.048,z,.019,.98,.019)
      cyl(fixed,'#9a5330',x,.53,z,.056,.24,.056)
    }else{
      const v=z-side*.64
      for(let j=-1;j<=1;j++)cyl(fixed,j?'#80ad49':'#568b45',x+j*.34,-.3,v+j*j*.27*side,.25-j*j*.067,.039,.22)
      for(let j=0;j<6;j++){
        const a=j*tau/6
        rock(fixed,j%2?'#ffb5ab':'#fff3dc',x+.09*Math.sin(a),-.222,v+.09*Math.cos(a),.063,.104,.064)
      }
      rock(fixed,'#ffcf27',x,-.16,v,.064)
    }
  }
  // Organic mossy boulder clusters & weathered driftwood logs at quiet river bends
  for(const [bx,side,s] of [[-11.2,1,1.15],[-5.1,-1,.9],[4.6,-1,1.05],[11.6,1,.95],[-23.2,-1,1.2],[22.4,-1,1.1]]){
    const bz=river(bx)+side*2.72
    rock(fixed,'#6e837e',bx,-.18,bz,.58*s,.38*s,.44*s).rotation.y=bx
    rock(fixed,'#8fa399',bx+.42*s,-.24,bz-side*.16,.36*s,.26*s,.32*s).rotation.y=bx*.6
    rock(fixed,'#64983a',bx-.08*s,.02*s,bz-.06*s,.34*s,.14*s,.28*s)
  }
  for(const [lx,side,ang] of [[-10.4,-1,.28],[5.8,1,-.35],[21.2,-1,.18]]){
    const lz=river(lx)+side*2.32
    const log=cyl(fixed,'#8a5d3b',lx,-.24,lz,.13,1.55,.13)
    log.rotation.set(0,ang,Math.PI/2)
  }
  // Subtle foaming riffle rocks just upstream of both valley outflow lips
  for(const sx of [-1,1]){
    const rx=sx*30.9,rz=river(rx)
    for(const o of [-1.85,-.65,.55,1.75]){
      rock(fixed,'#9eb5b2',rx,-.28,rz+o,.28,.16,.24).rotation.y=o*2.1
      box(fixed,'#e5fff9',rx+sx*.42,-.325,rz+o*.9,.38,.018,.18).rotation.y=o*.18
    }
  }
  batch(fixed,false)
}

// Little folded paper boats drift with the current and disappear under each bridge.
function paperBoat(scene,tint){
  const boat=group(scene),paper=group(boat)
  const hull=new T.BufferGeometry(),points=[],colors=[]
  const triangle=(a,b,c,hex)=>{
    points.push(...a,...b,...c)
    const rgb=new T.Color(hex).toArray()
    colors.push(...rgb,...rgb,...rgb)
  }
  for(const s of [-1,1]){
    const l=[-.44,0,s*.17],r=[.44,0,s*.17],peak=[0,.26,s*.22]
    triangle(l,peak,r,tint)
    triangle(l,[-.86,.43,0],peak,'#fff4da')
    triangle(r,peak,[.86,.43,0],'#fff4da')
    triangle([-.43,.16,0],[0,.85,0],[0,.17,s*.18],'#ffc144')
    triangle([.43,.16,0],[0,.85,0],[0,.17,s*.18],tint)
  }
  hull.setAttribute('position',new T.Float32BufferAttribute(points,3))
  hull.setAttribute('color',new T.Float32BufferAttribute(colors,3));hull.computeVertexNormals()
  const ship=mesh(paper,hull,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  ship.castShadow=false
  const wake=group(boat)
  for(const s of [-1,1])for(let i=0;i<3;i++)
    box(wake,'#a5ece0',-.35-i*.38,.029,s*(.24+i*.113),.34-i*.046,.013,.042).rotation.y=s*.29
  batch(wake,false)
  return (x,t)=>{
    const nearEdge=Math.abs(x)>29.4
    boat.visible=!onBridge(x)&&Math.abs(x)<31.2
    if(!boat.visible)return
    const sink=nearEdge?Math.max(0,(Math.abs(x)-29.4)/1.8):0
    boat.position.set(x,-.331-sink*.14,river(x)-.59+.36*Math.sin(x*.45))
    boat.scale.setScalar(1-sink*.45)
    boat.rotation.y=-Math.atan((river(x+.2)-river(x-.2))/.4+.162*Math.cos(.45*x))
    paper.rotation.x=.096*Math.sin(t*2)+sink*.25;paper.rotation.z=.067*Math.cos(t*1.53)
    paper.position.y=.021*Math.sin(t*2.31)
  }
}
export function riverLife(scene){
  const u=surface(scene)
  reeds(scene)
  const updateMist=waterfalls(scene,u)
  const fleet=['#e34c21','#129e9f','#d05229'].map(c=>paperBoat(scene,c))
  return (t,n,low,events)=>{
    u.rain.value=events?.rain||0;u.dusk.value=events?.dusk||0
    u.clock.value=t;u.moon.value=n;u.fine.value=low?0:1
    updateMist(t,n,low)
    fleet.forEach((move,i)=>move((t*.63+20.3+i*21)%63-31.5,t+i))
  }
}
