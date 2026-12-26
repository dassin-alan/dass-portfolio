export const places=[
  {title:'我的小屋',icon:'home',color:'#e56b38',x:-10.6,z:7.6,top:7.75,gate:[-10.6,13.1],w:7.3,d:5.3,items:['bio','now']},
  {title:'材料研究所',icon:'atom',color:'#2478d5',x:10.6,z:7.6,top:9.85,gate:[10.6,13.1],w:7,d:5.8,items:['p0','p5','p4','n0','n2']},
  {title:'山谷影院',icon:'film',color:'#d85152',x:-10.8,z:-6.3,top:6.7,gate:[-10.8,-1],w:7,d:5,items:['p1','n3']},
  {title:'AI 实验室',icon:'cpu',color:'#7061cb',x:10.8,z:-6.3,top:7.2,gate:[10.8,-1],w:7,d:5,items:['p6','p7','n1']},
  {title:'山顶图书馆',icon:'book',color:'#158f80',x:-4.8,z:-18.7,top:10.8,gate:[-4.8,-12.9],w:8.3,d:5.3,items:['n3','n1','n0','n2','n4']},
  {title:'像素游戏厅',icon:'game',color:'#d58215',x:6.4,z:-18.7,top:6.4,gate:[6.4,-12.9],w:7.2,d:5,items:['p3','n4']}
]
export const approachToLab=(x,z)=>x>2.2&&x<14.35&&z>11&&z<14.75
export const paved=(x,z)=>approachToLab(x,z)||places.some(p=>Math.abs(x-p.x)<1.33&&z>=p.z&&z<=p.gate[1]+.05)
export const coins=[[0,14.7],[-17.9,1],[17.9,1],[-9,-12.3],[8,-12.3],[0,-23.7]]
export const roadLines=[
  [[0,29],[0,2]],[[-18,2],[18,2]],
  [[-18,-12.3],[18,-12.3]]
]
export function roads(c){
  c.beginPath()
  for(const [[x,z],[tx,tz]] of roadLines){c.moveTo(x,z);c.lineTo(tx,tz)}
  c.moveTo(0,-2.8)
  c.bezierCurveTo(-6.3,-5.7,5.9,-8.4,0,-12.3)
  c.roundRect(-18,-23.7,36,47.4,6.5)
  c.stroke()
}
