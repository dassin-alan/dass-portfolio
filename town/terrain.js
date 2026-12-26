import {clamp} from './drive.js'

export const river=x=>19.15+Math.sin(x*.35)*.58+Math.sin(x*.12)*.62
export const span=x=>Math.round(x/18)*18
export const bank=(x,z)=>Math.abs(z-river(x))
export const onBridge=x=>Math.abs(x-span(x))<3.15
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
export function height(x,z){
  // Flatten each of the two middle terraces under its building.
  const plot=smooth((5.3-Math.abs(Math.abs(x)-10.8))/1.8)
  const slope=smooth((-z-.65)/10.35)
  const terrace=2.1*smooth((-z-.5)/3.4)+2.3*smooth((-z-8.55)/2.45)
  return (1-plot)*4.4*slope+plot*terrace
}
export function soil(x,z){
  return height(x,z)-1.5*smooth((3.08-bank(x,z))/.96)
}
export function mapRiver(c){
  c.beginPath()
  for(let x=-29;x<=29;x+=.5)c.lineTo(x,river(x))
  c.strokeStyle='#52b8c7';c.lineWidth=4.9;c.stroke()
}
export function riverEdge(blocks){
  for(let x=-27;x<=27;x+=.4){
    if(onBridge(x))continue
    for(const s of [-1,1])blocks.push({x,z:river(x)+s*2.55,r:.22,h:1.45,bank:true})
  }
}
export function approach(x,z,ramp){
  const h=(u,v)=>height(u,v)+ramp(u,v)
  const dx=(h(x+1,z)-h(x-1,z))/2,dz=(h(x,z+1)-h(x,z-1))/2
  return {level:h(x,z),dx,dz}
}
