import * as T from 'three'

// Optical falloff is measured in world space, so the car and nearby facades stay sharp on slopes.
export function lens(renderer){
  const target=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)})
  // A single half-size pass stores occlusion, distance and warm/cool light spill.
  const lightMap=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const screen=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const uniforms={base:{value:target.texture},depth:{value:target.depthTexture},texel:{value:new T.Vector2(1,1)},light:{value:1},focus:{value:14},
    // Recover the viewing ray even when a side panel shifts the projection.
    projection:{value:new T.Vector4()},clip:{value:new T.Vector2()}}
  const vertexShader=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
  const common=`uniform sampler2D base,depth;
    uniform vec4 projection;
    uniform vec2 texel,clip;uniform float light,focus;varying vec2 v;
    float dist(vec2 uv){return clip.x/(1.-texture2D(depth,uv).x*clip.y);}
  `
  const pass=(fragment,extra={})=>new T.ShaderMaterial({
    uniforms:{...uniforms,...extra},depthTest:false,depthWrite:false,vertexShader,fragmentShader:common+fragment
  })
  const lighting=pass(`
    // Local ambient occlusion using the resolved depth we already have for focus.
    // Measure in scene units. A nearby wall should shade its sill, not the mountains behind it.
    float contact(float z){
      vec2 ray=(v*2.-1.+projection.zw)/projection.xy;
      vec3 p=vec3(ray,-1.)*z;
      vec3 crossN=cross(dFdx(p),dFdy(p));
      vec3 normal=crossN*inversesqrt(max(dot(crossN,crossN),1e-14));
      if(z>82.)return 0.;
      float radius=clamp(z*.025,.46,1.18);
      float a=fract(dot(floor(gl_FragCoord.xy),vec2(.25,.625)))*2.4;
      vec2 dir=vec2(cos(a),sin(a));
      float shade=0.;
      for(int i=0;i<12;i++){
        vec2 shift=dir*radius*(.083+.074*float(i));
        vec2 coord=v+shift*projection.xy*(.5/z);
        float d=dist(coord);
        vec3 delta=vec3(shift*(d/z),0.)+vec3(ray,-1.)*(d-z);
        float r=dot(delta,delta);
        float slope=dot(normal,delta)*inversesqrt(r+.0004);
        shade+=max(slope-.105,0.)*max(0.,1.-r/(radius*radius));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      return min(.62,shade*.20)*(1.-smoothstep(49.,82.,z));
    }
    void main(){
      float z=dist(v);
      float ao=contact(z);
      vec3 col=texture2D(base,v).rgb;
      float hot=smoothstep(.54,1.,max(col.r,max(col.g,col.b)));
      gl_FragColor=vec4(ao,sqrt(z*.01),col.rb*hot);
    }`)
  const finish=pass(`
    uniform sampler2D localLight;
    void main(){
      float z=dist(v);
      // Filter within a depth layer to avoid dark outlines at the sky and roof edges.
      vec2 occ=vec2(0.);
      vec2 shine=vec2(0.);
      float radius=clamp(1./texel.y*.012,5.,19.);
      for(int i=0;i<8;i++){
        float a=2.4*float(i);
        vec2 dir=texel*vec2(cos(a),sin(a));
        vec2 data=texture2D(localLight,v+dir*1.6).rg;
        float w=1.-smoothstep(.003,.012,abs(data.g-sqrt(z*.01)));
        occ+=vec2(data.r,1.)*w;
        shine+=texture2D(localLight,v+dir*(.25+.099*float(i))*radius).ba;
      }
      float occlusion=occ.x/max(occ.y,1.);
      float farBlur=smoothstep(max(29.,focus*1.6),max(64.,focus*3.1),z),nearBlur=1.-smoothstep(.59,.85,z/focus);
      float blur=(farBlur*1.45+nearBlur*2.6)*max(1.,1./texel.y/820.);
      vec3 col=texture2D(base,v).rgb;
      if(blur>.15){
        vec3 sum=vec3(0.);
        for(int i=0;i<10;i++){
          float a=float(i)*2.4;
          vec2 dir=vec2(cos(a),sin(a))*sqrt((float(i)+1.)*.1);
          sum+=texture2D(base,v+texel*dir*blur).rgb;
        }
        col=mix(col,.1*sum,.84);
      }
      float l=dot(col,vec3(.26,.64,.1));
      col=mix(vec3(l),col,1.065);
      // Keep warm sunlit planes, blue-green shade and the car's paint distinct.
      col*=mix(vec3(1.09,1.09,1.18),vec3(1.14,1.115,1.075),light);
      col*=1.-occlusion*vec3(1.,.96,.86);
      col+=mix(vec3(.005,.009,.023),vec3(.009,.017,.03),light)*(1.-smoothstep(0.,.36,l));
      col+=vec3(shine.x,.53*shine.x+.32*shine.y,shine.y+.12*shine.x)*mix(.043,.006,light);
      col+=vec3(.071,.032,.009)*pow(max(0.,1.-distance(v,vec2(.25,.99))),4.)*light;
      // A short, smooth highlight roll-off instead of clipping white faces.
      vec3 hot=max(col-.82,vec3(0.));
      col-=hot*hot/(hot+.23);
      vec2 q=v*(1.-v);col*=.79+.21*pow(16.*q.x*q.y,.45);
      gl_FragColor=vec4(max(col,vec3(0.)),1.);
      #include <colorspace_fragment>
    }`,{localLight:{value:lightMap.texture}})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),finish)
  screen.add(quad)
  return (scene,camera,high,n,focus)=>{
    if(!high){
      // Resizing disposes the multisample and half-resolution attachments once.
      if(target.width>1){target.setSize(1,1);lightMap.setSize(1,1)}
      renderer.render(scene,camera);return
    }
    const {width,height}=renderer.domElement
    target.setSize(width,height);uniforms.texel.value.set(1/width,1/height)
    uniforms.light.value=1-n;uniforms.focus.value=Math.max(focus,camera.position.y*.87)
    const m=camera.projectionMatrix.elements
    uniforms.projection.value.set(m[0],m[5],m[8],m[9])
    uniforms.clip.value.set(camera.near,1-camera.near/camera.far)
    lightMap.setSize(Math.ceil(width/2),Math.ceil(height/2))
    renderer.setRenderTarget(target);renderer.render(scene,camera)
    quad.material=lighting
    renderer.setRenderTarget(lightMap);renderer.render(screen,quadCam)
    quad.material=finish
    renderer.setRenderTarget(null)
    renderer.render(screen,quadCam)
  }
}
