// QA only. Supply the same throttle / steering inputs the driver uses. No teleports.
export function labDriver(){
  const points=[[0,15.45],[1.18,13.68],[3.8,12.98],[12.48,12.94]]
  let done=false
  return c=>{
    if(done)return {gas:0,steer:0,brake:true}
    const [x,z]=points[0],dx=x-c.x,dz=z-c.z,dist=Math.hypot(dx,dz)
    if(points.length>1&&dist<.96)points.shift()
    const a=Math.atan2(dx,-dz)-c.yaw,turn=Math.atan2(Math.sin(a),Math.cos(a))
    const end=points.length===1&&dist<1.46,v=Math.hypot(c.vx,c.vz)
    if(end&&v<.55)done=true
    return {gas:!end&&v<(points.length===1?4.25:3.45)?1:0,
      steer:Math.max(-1,Math.min(1,turn*3.9)),brake:end||Math.abs(turn)>.65&&v>2.25}
  }
}
