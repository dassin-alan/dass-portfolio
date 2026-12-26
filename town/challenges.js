export const events={
  ducks:['鸭群回应','在木桥上鸣笛三次'],
  lab:['深夜实验室','夜间停在研究所门前'],
  second:['第二次机会','答错车位题，再核对一次'],
  letter:['午夜来信','夜里回到小屋门口'],
  summit:['风从山顶来','清晨到观景台'],
  sky:['追逐落日','黄昏从跳台翻滚落地'],
  movie:['夜场观众','在夜间看完两种剪法'],
  ferry:['雨中渡口','小雨时到东岸栈桥'],
  resident:['山谷居民','到访六座建筑并完成三篇代表作的互动'],
  winner:['迷你冠军','完成任一驾驶挑战']
}
export const courses={
  lap:{title:'山谷环线',hint:'从南岸出发，沿外环依次穿过金色光圈。',start:[0,23.7,Math.PI/2],
    path:[[17,24.05],[18,17],[18,2],[18,-14],[13,-23.7],[0,-23.7],[-13,-23.7],[-18,-14],[-18,2],[-18,23.8],[-12,23.75],[0,23.7]]},
  delivery:{title:'研究所送货',hint:'沿东路直行，把绑着白色封条的木箱推入研究所侧门的光圈。',start:[19.4,12.9,0],path:[[19.4,-.7]]},
  night:{title:'夜间寻星',hint:'在 90 秒内收集三颗夜星，独立于明信片收集。',start:[18,15,0],path:[[18,1],[8,-12.3],[-9,-12.3]],limit:90}
}
export function startCourse(key){
  const route=courses[key]
  let index=0,elapsed=0,started=false
  return {key,get target(){return route.path[index]},get seconds(){return elapsed},
    advance(car,crate,dt){
      if(!started&&Math.hypot(car.vx,car.vz)<.15)return
      started=true;elapsed+=dt
      if(route.limit&&elapsed>route.limit)return 'expired'
      const p=key==='delivery'?crate:car,[x,z]=route.path[index]
      if(Math.hypot(x-p.x,z-p.z)<(key==='delivery'?1.8:2.35)){
        index++
        return index===route.path.length?'won':'gate'
      }
    },
    caption(car){
      const [x,z]=route.path[index],a=Math.atan2(x-car.x,car.z-z)-car.yaw
      const turn=Math.round(Math.atan2(Math.sin(a),Math.cos(a))*4/Math.PI)
      return route.title+'  '+(index+1)+' / '+route.path.length+'　'+(route.limit?Math.ceil(route.limit-elapsed):elapsed.toFixed(1))+' 秒　'+'↑↗→↘↓↙←↖'[(turn+8)%8]
    }
  }
}
