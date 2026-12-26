import {T,box,beam,group,rock,post,mesh,batch,lamp} from './art.js'
import {height,bank} from './terrain.js'
import {surfaceAt} from './surface.js'
import {places,paved} from './places.js'

// Keep this seed independent of the road, obstacles, star locations and sky.
export function foothills(scene,blocks){
  let seed=63691
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const rim=group(scene),details=group(scene)
  for(let i=0;i<108;i++){
    const a=i*Math.PI/54,s=Math.sin(a),c=Math.cos(a),r=32/Math.max(Math.abs(s),Math.abs(c))
    const x=s*r,z=c*r
    if(Math.abs(x)>30&&bank(x,z)<5)continue
    const h=height(x,z)
    rock(rim,['#7b9583','#7a958b','#677e7c'][i%3],x*1.025,-2,z*1.025,2.7+random()*3,h+1.8+random()*.7,2.6+random()*3).rotation.y=a
    rock(rim,'#66914e',x,h-.57,z,3.8,.69+random()*.45,3.7).rotation.y=a
  }
  for(const [cx,cz] of [[-28,-37],[25,-39],[40,-4],[-39,5],[13,39]]){
    for(let i=-2;i<=2;i++){
      const x=cx+(Math.abs(cz)>35?i*3.6:random()*3),z=cz+(Math.abs(cx)>35?i*3.6:random()*3)
      const h=5.2+2*Math.cos(i*1.37)+random()*1.4
      rock(rim,'#597e6a',x,-1.6,z,5.9,h+1.9,6.5)
      const g=group(rim,x,h,z)
      g.rotation.y=Math.atan2(-x,-z)
      box(g,i%2?'#dfb387':'#efd7b8',0,1,0,2.75,2.4,2.1)
      for(const side of [-1,1]){
        box(g,i%2?'#984a3c':'#3d626a',side*.79,2.5,0,2.03,.26,2.69).rotation.z=-side*.53
        box(g,lamp,side*.65,1.24,1.06,.52,.76,.06)
      }
      box(g,'#795546',.85,2.76,-.42,.44,1.6,.38)
    }
  }
  batch(rim,false)
  // Birch bark, branches, mushrooms, tassels and roots on the shoulders.
  for(const [x,z,h] of [[-21.9,9,5],[21.8,4.3,5.7],[-23,-1.8,6.2],[23,-8,4.8],[-13.6,-14.9,4],[12.2,26.5,4.7],[-10.5,26.9,5.6]]){
    const g=group(details,x,height(x,z),z)
    blocks.push({x,z,r:.14,h})
    post(g,'#ffeacb',0,h*.38,0,.138,h*.76,.14)
    for(let k=0;k<11;k++){
      const z=k%2?-.112:.112
      box(g,'#584735',.03*Math.sin(k),.21+k*h*.049,z,.12+random()*.095,.05,.042)
    }
    for(let k=0;k<5;k++){
      const a=k*2.4,u=Math.cos(a),v=Math.sin(a)
      beam(g,'#ab8c65',[0,.17,0],[u*.52,0,v*.52],.061)
      beam(g,'#efe5d0',[0,.4*h,0],[u*.68,h*(.57+.054*k),v*.68],.071)
      rock(g,['#8aa826','#adc840','#c3d945','#e3d347','#fbe281'][k],u*.56,h*(.63+.061*k),v*.56,.72,.81,.63)
    }
  }
  for(const [x,z] of [[-5.4,14],[5.34,14.95],[-14.8,11.5],[15,10.7],[4.6,-3.2],[-15.3,-7.1],[14.35,-2.5]]){
    for(let k=0;k<7;k++){
      const a=k*2.39,r=.47+random()*.72,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r,h=height(u,v)
      if(paved(u,v))continue
      if(k<4){
        post(details,'#fff5d8',u,h+.108,v,.043,.22,.042)
        rock(details,k%2?'#fa6338':'#de3527',u,h+.21,v,.14,.09,.14)
        rock(details,'#fff6df',u+.04,h+.286,v+.02,.04,.022,.03)
      }else{
        post(details,'#557b31',u,h+.22,v,.014,.44,.014)
        rock(details,'#fffbd6',u,h+.45,v,.085,.106,.091)
      }
    }
  }
  batch(details,false)
  // One draw for the grass. Scale and orientation come from a shared seed.
  const positions=[],colors=[],tips=[],tint=new T.Color()
  for(let i=0;i<2700;i++){
    const x=random()*54-27,z=random()*52-26
    if(surfaceAt(x,z)!=='grass'||paved(x,z)||places.some(p=>Math.abs(x-p.x)<p.w/2+.52&&Math.abs(z-p.z)<p.d/2+.69))continue
    const y=height(x,z)
    for(let j=0;j<5;j++){
      const u=x+random()*.29,v=z+random()*.23,w=.036+random()*.047,h=.15+random()*.29
      positions.push(u-w,y-.04,v,u+w,y-.04,v,u+(j-2)*.081,y+h,v+random()*.09)
      tint.setHex([0xa0cc47,0xd6de58,0x74bb42,0xf6d770][i%4])
      for(const l of [.36,.36,1])colors.push(tint.r*l,tint.g*l,tint.b*l)
      tips.push(0,0,1)
    }
  }
  const geo=new T.BufferGeometry()
  for(const [key,data,size] of [['position',positions,3],['color',colors,3],['tip',tips,1]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
  const u={clock:{value:0},wind:{value:0},light:{value:1},car:{value:new T.Vector2()}}
  const grass=mesh(scene,geo,new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:u,
    vertexShader:`attribute float tip; uniform vec2 car; uniform float clock,wind,light; varying vec3 col;
      void main(){
        vec3 p=position;
        vec2 delta=p.xz-car;
        float wheel=1.-smoothstep(.45,2.15,length(delta));
        p.x+=tip*(.14*wind*sin(p.z*2.5+p.x+clock*3.)+.12*wheel*delta.x);
        p.y-=.19*wheel*tip;
        col=color*light;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 col;
      void main(){
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  grass.receiveShadow=grass.castShadow=false
  return (time,moon,car,trip,low)=>{
    grass.visible=details.visible=!low
    u.clock.value=time;u.wind.value=trip.quiet?0:trip.wind
    u.light.value=(1-.73*moon)*(1-.28*trip.rain)
    u.car.value.set(car.x,car.y>.45||trip.quiet?200:car.z)
  }
}

// Wet road patches in the existing ground material, without a second terrain pass.
export function wetRoad(material){
  const wet={value:0},dusk={value:0},night={value:0}
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{wet,dusk,night})
    shader.fragmentShader='uniform float wet,dusk,night;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(wet>.001){
        vec3 albedo=diffuseColor.rgb;
        float asphalt=(1.-smoothstep(.028,.105,abs(albedo.g-albedo.r)+abs(albedo.b-albedo.g)))*(1.-smoothstep(.35,.66,albedo.r));
        vec2 p=vMapUv*64.;
        float pools=smoothstep(.15,.98,sin(p.x*3.+sin(p.y*5.))+sin(p.y*4.+sin(p.x*1.7)));
        float fresnel=pow(1.-abs(normalize(vViewPosition).z)*.68,2.);
        vec3 sky=mix(vec3(.34,.55,.74),vec3(.94,.46,.25),dusk)*(1.-.75*night);
        outgoingLight=mix(outgoingLight,outgoingLight*.61+sky*(.12+fresnel+pools*.39),wet*asphalt*.84);
      }
      #include <opaque_fragment>`)
  }
  return (rain,twilight,moon)=>{wet.value=rain;dusk.value=twilight;night.value=moon}
}
