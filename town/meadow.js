import {T,group,rock,box,batch,tau,mesh} from './art.js'
import {height,bank} from './terrain.js'
import {buildButterflies} from './scenics.js'
import {paved} from './places.js'

// Keep decorative randomness independent of road obstacles and driving tests.
export function meadowLife(scene){
  let seed=914
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const verts=[],colors=[],heads=group(scene)
  const green=['#93b932','#c7d853','#5fa235','#84bb43','#b8ca38'].map(c=>new T.Color(c))
  function patch(x,z,w,d,count){
    for(let i=0;i<count;i++){
      const u=x+w*(rand()-.5),v=z+d*(rand()-.5),y=height(u,v)
      if(bank(u,v)<3.03||paved(u,v))continue
      const a=tau*rand(),dx=.041*Math.sin(a),dz=.041*Math.cos(a)
      const h=.105+rand()*.29
      verts.push(u-dx,y-.043,v+dz,u+dx,y-.043,v-dz,u+dz*2,y+h,v+dx*2)
      const {r,g,b}=green[Math.floor(rand()*green.length)]
      colors.push(.35*r,.47*g,.32*b,.47*r,.56*g,.45*b,r,g,b)
      if(rand()<.047){
        const petal=['#fff4cc','#ee6f36','#ffbc28','#ffffdf'][Math.floor(rand()*4)]
        rock(heads,petal,u,y+h,v,.086,.063,.087)
        rock(heads,'#ffb109',u,y+h+.039,v,.046)
      }
    }
  }
  for(const s of [-1,1]){
    patch(s*3.98,12.63,1.9,5.1,660)
    patch(s*7.63,14.92,5.9,.9,350)
    patch(s*12.93,14.91,3.4,1.07,330)
    patch(s*6.56,7.65,1.43,3.65,410)
    patch(s*12.71,4.91,3.71,1.35,285)
    patch(s*8.4,26.76,7.2,.72,480)
    patch(s*9.41,-2.31,8.5,1.31,760)
    patch(s*9.25,-14.93,3.14,.91,310)
    patch(s*21.9,-2.17,2,29,1100)
  }
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  blades.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const u={clock:{value:0},night:{value:0}}
  const field=mesh(scene,blades,new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 tint;uniform float clock;
    void main(){
      vec3 p=position;
      float gust=sin(p.x*1.46+clock*2.3+p.z*.82)+.49*sin(p.z*3.2-clock*3.);
      if(gl_VertexID%3==2){p.x+=gust*.055;p.z+=gust*.022;}
      tint=color*(.96+gust*.104);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying vec3 tint;uniform float night;
    void main(){
      gl_FragColor=vec4(tint*mix(vec3(.97,.95,.79),vec3(.2,.3,.63),night),1.);
      #include <colorspace_fragment>
    }`
  }))
  field.castShadow=field.receiveShadow=false
  const island=group(heads,0,.2,2)
  for(let i=0;i<48;i++){
    const a=tau*i/48
    box(island,i%4===0?'#ccb895':'#f2dcaf',2.94*Math.sin(a),-.09,2.94*Math.cos(a),.374,.29,.18).rotation.y=a
    if(i>10&&i<38)continue
    for(let j=0;j<3;j++){
      const r=2.36+rand()*.41
      rock(island,['#f48435','#fff9db','#ffcc39'][i%3],r*Math.sin(a+.03*j),.16+rand()*.08,r*Math.cos(a+.03*j),.126,.108,.122)
    }
  }
  // Break up the straight sides of the island where the grass meets the lake.
  for(const s of [-1,1])for(let j=0;j<112;j++){
    const z=-32+j*.576,r=.37+rand()*.87
    if(bank(32*s,z)>3.24){
      rock(heads,j%3?'#67887c':'#95afa0',s*(31.92+rand()*.36),height(32*s,z)-.7,z,r,r*.77,.66)
    }
    rock(heads,j%3?'#7c9079':'#c1ad83',z,height(z,32*s)-.7,s*(31.92+rand()*.36),.66,r*.77,r)
  }
  // Hue-grouped wildflower drifts around hero yards, bridge shoulders & roundabout edge
  const drifts=[
    [-11.8,15.1,['#ffd23b','#ffef9c','#fff8df'],10],
    [-6.2,14.8,['#ffd23b','#ff9248','#fff8df'],9],
    [6.6,15.8,['#fff6dc','#ff9878','#ffd23b'],9],
    [-14.3,-2.2,['#ff7a66','#fff6dc','#ffd23b'],9],
    [-8.6,-15.2,['#fff8e6','#ffd970','#a7dcff'],10],
    [21.8,-15.4,['#fff8e6','#ff9878','#ffd23b'],8]
  ]
  for(const [dx,dz,pal,n] of drifts){
    for(let i=0;i<n;i++){
      const a=rand()*tau,r=.25+rand()*.92,u=dx+Math.cos(a)*r,v=dz+Math.sin(a)*r,y=height(u,v)
      if(bank(u,v)<3.12||paved(u,v))continue
      rock(heads,pal[i%pal.length],u,y+.15+rand()*.06,v,.095,.068,.095)
      rock(heads,'#68a33a',u,y+.08,v,.08,.09,.08)
    }
  }
  batch(heads,false)
  const butterflies=buildButterflies(scene)
  const smoke=Array.from({length:6},()=>{
    const puff=rock(scene,new T.MeshBasicMaterial({color:'#fffbeb',transparent:true,depthWrite:false}),0,0,0,1)
    puff.castShadow=puff.receiveShadow=false
    return puff
  })
  return (t,n,low)=>{
    u.clock.value=t;u.night.value=n
    field.visible=!low
    butterflies(t,n,low)
    smoke.forEach((puff,i)=>{
      puff.visible=!low
      const f=(t*.247+i/6)%1
      puff.position.set(-12.63-f*f*2.4+.11*Math.sin(11*f),7.14+3.4*f,6.94+.18*Math.sin(7*f))
      puff.scale.setScalar(.11+.62*f)
      puff.material.opacity=(.44-.19*n)*(1-f)
    })
  }
}
