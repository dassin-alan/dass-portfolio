import {T,group,vec,cyl,cone,post,rock} from './art.js'

// Hold the original house groups through batching. Generate one thumbnail per
// idle frame into a separate target without resizing or clearing the valley.
export function miniatures(renderer,houses){
  const scene=new T.Scene(),target=vec(0,3.35,0)
  const key=new T.DirectionalLight(0xffebcd,2.44)
  key.position.set(-7,12,8)
  scene.add(key,new T.HemisphereLight(0xfffdf3,0xbdcbff,1.63))
  const camera=new T.OrthographicCamera(-6,6,6,-6,.1,120)
  const platform=group(scene)
  cyl(platform,'#8a5f46',0,-.51,0,5.35,.68,5.35)
  cyl(platform,'#90bc55',0,-.14,0,5.45,.4,5.45)
  for(const s of [1,-1]){
    const x=s*4.16,z=s===1?-.95:-.73
    post(platform,'#925630',x,.67,z,.13,1.39,.13)
    for(let i=0;i<3;i++)cone(platform,['#19764c','#2d9850','#6db53a'][i],x,1.4+i*.72,z,1-i*.17,1.85,1-i*.17)
    rock(platform,'#79a930',s*3.49,.46,2.25,.83,.76,.9)
  }
  const pending=houses.slice(),previews=[]
  let buffer
  function get(i){
    if(previews[i])return previews[i]
    const size=240
    buffer??=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace})
    const model=pending[i].clone()
    model.position.set(0,0,0);scene.add(model)
    camera.position.set(i===1?-13:13,16,26);target.y=i===4?4.45:3.18
    camera.lookAt(target);camera.zoom=i===4?.94:1.05;camera.updateProjectionMatrix()
    const previous=renderer.getRenderTarget?.()||null
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(size,size)
    try{
      renderer.setRenderTarget(buffer)
      // WebGL reads rows from the bottom. Flip the orthographic projection
      // in the readback instead, so front-face culling stays unchanged.
      renderer.render(scene,camera)
      const raw=new Uint8Array(size*size*4)
      renderer.readRenderTargetPixels?.(buffer,0,0,size,size,raw)
      for(let y=0;y<size;y++)pixels.data.set(raw.subarray(y*size*4,(y+1)*size*4),(size-y-1)*size*4)
      ctx.putImageData(pixels,0,0)
      previews[i]=canvas.toDataURL();pending[i]=null
    }finally{
      renderer.setRenderTarget(previous);scene.remove(model)
      if(!pending.some(Boolean)){buffer.dispose();buffer=null}
    }
    return previews[i]
  }
  return get
}
