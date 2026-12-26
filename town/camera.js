import {T,vec} from './art.js'
import {clamp} from './drive.js'
import {height} from './terrain.js'
import {places} from './places.js'

// Preserve the driver's camera while a place is in focus. Shift the projection
// off-axis to frame the building within the part of the screen left by the sheet.
export function scenicCamera(camera,canvas){
  const start=vec(),end=vec(),rotation=new T.Quaternion(),aim=new T.PerspectiveCamera()
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  let still=false,source=null,duration=0,progress=1,left=0,up=0,lastX=0,lastY=0,lastZoom=1
  function choose(id){
    if(id===source)return
    start.copy(camera.position);rotation.copy(camera.quaternion)
    lastX=left;lastY=up;lastZoom=camera.zoom;source=id;duration=id===null?.65:.93
    progress=quiet.matches||still?1:0
  }
  function apply(dt){
    let x=0,y=0,zoom=1
    const w=canvas.clientWidth,h=canvas.clientHeight,tan=Math.tan(camera.fov*Math.PI/360)
    if(source!==null){
      if(source==='summit'){
        const portrait=w/h<1
        aim.position.set(-23.2,portrait?27.5:24.9,-33)
        aim.lookAt(0,portrait?2.3:3.6,2)
        y=portrait?-.13:0
      }else if(source==='parking'){
        aim.position.set(10.6,11,15.3)
        aim.lookAt(10.6,0,13)
        zoom=Math.min(1.15,camera.aspect*1.48)
        y=0
      }else if(source==='movie'){
        const narrow=w/h<1
        aim.position.set(-10.8,narrow?5.9:5.27,4.46)
        zoom=narrow?Math.min(.93,camera.aspect*1.62):.91
        aim.lookAt(-10.8,narrow?3.46:3.92,-6.08)
        y=narrow?-.15:0
      }else if(source==='intro'){
        const portrait=w<=h
        // The tall sign leaves room below it. On desktop show the wheel, chalet
        // and vehicle in profile before swinging in behind the driver.
        if(portrait){
          aim.position.set(-4.6,10.24,36.74)
          aim.lookAt(0,2.1,13.6)
        }else{
          aim.position.set(6.8,8.09,32)
          aim.lookAt(-2.76,2.65,14.1)
        }
        x=portrait?0:-.36
        y=portrait?.36:.08
      }else if(source==='all'){
        const dist=Math.max(28.8/tan,22/(tan*camera.aspect))
        aim.position.set(.18,.763,.625).normalize().multiplyScalar(dist)
        aim.position.z-=2
        aim.lookAt(0,2,-2)
        y=-.088
      }else{
        const p=places[source],sheet=document.querySelector('#panel')
        const narrow=matchMedia('(max-width: 760px), (orientation: portrait)').matches
        if(narrow)y=-sheet.offsetHeight/h
        else x=(w-sheet.offsetLeft)/w
        const room=Math.max(.3,1+y)
        const span=Math.max((p.top+6.7)/room,15.5/((1-x)*camera.aspect))
        const dist=span/(2*tan)
        const center=vec(p.x,height(p.x,p.z)+p.top*.39,p.z)
        const side=[.31,-.31,.34,-.34,.33,-.33][source]
        const slope=narrow?.72:.57
        aim.position.set(side,slope,.78).normalize().multiplyScalar(dist).add(center)
        aim.lookAt(center)
      }
      camera.position.copy(aim.position)
      camera.quaternion.copy(aim.quaternion)
    }
    if(progress<1){
      progress=quiet.matches?1:Math.min(1,progress+dt/duration)
      const t=progress*progress*(3-2*progress)
      end.copy(camera.position)
      camera.position.lerpVectors(start,end,t)
      camera.position.y+=Math.sin(Math.PI*t)*clamp(start.distanceTo(end)*.24,1.2,9)
      camera.quaternion.slerp(rotation,1-t)
      zoom=lastZoom+(zoom-lastZoom)*t
      x=lastX+(x-lastX)*t;y=lastY+(y-lastY)*t
    }
    left=x;up=y
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    const m=camera.projectionMatrix
    m.elements[8]=left;m.elements[9]=up
    camera.projectionMatrixInverse.copy(m).invert()
    camera.updateMatrixWorld()
  }
  return {apply,choose,quiet(value){still=value;if(still)progress=1},intro(){
    source='intro';progress=1
    if(!quiet.matches&&!still){
      const portrait=camera.aspect<=1
      start.set(portrait?-6:14,22,41);aim.position.copy(start);aim.lookAt(portrait?0:-4,2,6)
      rotation.copy(aim.quaternion);duration=2.1;progress=0
      lastX=portrait?0:-.36;lastY=portrait?.36:.08
    }
  },reset(){source=null;progress=1;left=up=0},get active(){return source!==null||progress<1},get moving(){return progress<1}}
}
