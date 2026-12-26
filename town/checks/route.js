// Simulated steering. This module is included exclusively in the QA build.
export function route(){
  const points=[[0,12.25],[0,9.6],[3.2,6.4],[5.8,2.5],[9,2],[14,2],[17.9,1],[18,-6],[18,-12.3],[18,-17],[16,-21.8],[12,-23.7],[0,-23.7],[-12,-23.7],[-16,-21.7],[-18,-17.2],[-18,-14.7],[-16,-12.34],[-9,-12.3],[0,-12.3],[8,-12.3],[15,-12.3],[18,-10],[18,-3],[17,1],[14,2],[8.3,2],[5.5,.1],[3.6,-2.4],[0,-3.6],[-3.3,-2.3],[-6,1.6],[-10,2],[-17.9,1]]
  let elapsed=0
  return (car,bag,dt)=>{
    elapsed+=dt
    let goal=points[0]
    if(goal&&Math.hypot(goal[0]-car.x,goal[1]-car.z)<1.12)points.shift()
    if(!points.length||elapsed>68){
      document.body.dataset.outcome=JSON.stringify({count:bag.size,position:[car.x,car.z],next:points[0],time:elapsed})
      return {gas:0,steer:0}
    }
    const [x,z]=points[0],diff=Math.atan2(x-car.x,car.z-z)-car.yaw
    const turn=Math.atan2(Math.sin(diff),Math.cos(diff))
    const v=Math.hypot(car.vx,car.vz)
    return {gas:v<4.45?1:0,steer:Math.max(-1,Math.min(1,turn*3.9)),brake:Math.abs(turn)>.71&&v>2.8}
  }
}
