// Test build only. Continuous circuit, fixed physics step, real render clock.
const route=[[0,10],[3.2,6.4],[5.8,2.5],[9,2],[14,2],[17.9,1],[18,-6],[18,-12.3],[18,-17],[16,-21.8],[12,-23.7],[0,-23.7],[-12,-23.7],[-16,-21.7],[-18,-17.2],[-18,0],[-18,16],[-16.4,21.1],[-12,23.7],[0,23.7],[12,23.7],[16.4,21.5],[18,17],[18,8]]
export function circuit(){
  let gate=0,laps=0
  return {get laps(){return laps},get gate(){return gate},input(c){
    if(Math.hypot(route[gate][0]-c.x,route[gate][1]-c.z)<1.18){
      if(++gate===route.length){gate=5;laps++}
    }
    const [x,z]=route[gate]
    const d=Math.atan2(x-c.x,c.z-z)-c.yaw,a=Math.atan2(Math.sin(d),Math.cos(d))
    return {gas:Math.hypot(c.vx,c.vz)<6?1:0,steer:Math.max(-1,Math.min(1,a*3.9)),brake:Math.abs(a)>.61&&Math.hypot(c.vx,c.vz)>3}
  }}
}
export function meter(){
  const drive=circuit(),bins=new Uint32Array(2001),periods=new Set(),weather=new Set()
  let count=0,max=0,start,last,stop=false,lost=0,hidden=0,firstMem
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden++})
  document.getElementById('valley').addEventListener('webglcontextlost',()=>lost++)
  const duration=Number(new URLSearchParams(location.search).get('seconds'))||900
  return {drive,report(t,c,world,low){
    if(stop)return
    if(!start){start=last=t;firstMem={...world.renderer.info.memory};return}
    const ms=t-last;last=t;max=Math.max(max,ms);count++
    bins[Math.min(2000,Math.round(ms*10))]++
    periods.add(world.touring.period);weather.add(world.touring.weather)
    const seconds=(t-start)/1000
    if(count%90===0||seconds>=duration){
      let k=0,seen=0
      for(;k<2000;k++){seen+=bins[k];if(seen>=count*.95)break}
      stop=seconds>=duration
      window.endurance={seconds,count,max,p95:k/10,perSecond:count/seconds,laps:drive.laps,gate:drive.gate,lost,hidden,
        low,stop,x:c.x,z:c.z,firstMem,mem:{...world.renderer.info.memory},weather:[...weather],periods:[...periods]}
    }
  }}
}
