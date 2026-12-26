import {T,PI,tau,group,mesh,box,soft,beam,ball,cyl,rock,lamp,batch,canvas,texture} from './art.js'
const navy='#21384b',oak='#ab592b',gold='#ec9d44',ivory='#fff1cb',mint='#38cebb',steel='#afc2cd'
function pot(g,x,y,z,s=1){
  const p=group(g,x,y,z);p.scale.setScalar(s)
  cyl(p,'#bb4a2e',0,.18,0,.25,.36,.25)
  cyl(p,'#ed8340',0,.34,0,.29,.1,.29)
  for(let i=0;i<6;i++){
    const a=i*tau/6,f=group(p,Math.cos(a)*.11,.53,Math.sin(a)*.11)
    f.rotation.y=-a
    ball(f,i%2?'#518738':'#8ab837',.05,.02,0,.13,.25,.085).rotation.z=-.73
    if(i%2)ball(f,i===3?ivory:'#ff8054',.12,.21,0,.095)
  }
}
export function details([home,lab,,ai,library,arcade]){
  const bike=group(home,-2.7,.014,3.54),rim=new T.TorusGeometry(.355,.05,6,24)
  bike.rotation.y=-.17
  for(const x of [-.56,.56]){
    mesh(bike,rim,navy,x,.404,0)
    for(let i=0;i<5;i++){
      const a=i*PI/5,u=.32*Math.cos(a),v=.32*Math.sin(a)
      beam(bike,steel,[x-u,.404-v,0],[x+u,.404+v,0],.012)
    }
  }
  const a=[-.56,.4,0],b=[-.21,.92,0],c=[-.07,.4,0],d=[.38,.89,0]
  for(const [f,to] of [[a,b],[b,c],[c,a],[b,d],[d,c],[d,[.56,.4,0]]])beam(bike,gold,f,to,.043)
  beam(bike,steel,b,[-.25,1.04,0],.031)
  soft(bike,oak,-.265,1.065,0,.35,.1,.19)
  beam(bike,steel,d,[.335,1.15,0],.03)
  beam(bike,navy,[.335,1.15,-.19],[.335,1.15,.19],.031)
  box(bike,oak,.61,.90,0,.33,.25,.32)
  const desk=group(home,2.27,1.06,2.81)
  soft(desk,navy,0,.355,0,.93,.48,.085)
  box(desk,'#1a647b',0,.355,.048,.82,.385,.02)
  for(let i=0;i<4;i++)box(desk,i===1?lamp:mint,-.09,.46-i*.073,.064,.36+.16*Math.cos(i*3),.033,.018)
  pot(home,2.96,0,3.36,1.22);pot(home,2.36,0,3.51,.76)
  for(const s of [-1,1])pot(home,2.92*s,2.76,3.1,.86)
  // Cozy galvanized watering can by the pots + side firewood log basket
  cyl(home,'#67999c',2.64,.16,3.82,.13,.28,.13)
  beam(home,'#67999c',[2.64,.14,3.82],[2.85,.28,3.9],.028)
  box(home,oak,-3.86,.26,.45,.46,.42,1.15)
  for(let k=0;k<4;k++)cyl(home,k%2?'#a96d3c':'#7f4826',-3.86,.52,.05+k*.27,.085,.38,.085).rotation.z=PI/2
  const samples=group(lab,2.63,0,2.95)
  for(const x of [-.59,.59])box(samples,navy,x,.36,0,.14,.72,.6)
  box(samples,'#377cac',0,.755,0,1.69,.15,.79)
  for(let i=-1;i<=1;i++){
    cyl(samples,ivory,i*.5,.875,0,.224,.085,.224)
    rock(samples,[mint,gold,'#8299fa'][i+1],i*.5,1.086,0,.17,.265,.17).rotation.z=i*.28
  }
  // Brass field tripod telescope on front-left corner of the observatory
  const scope=group(lab,-2.65,0,3.32);scope.rotation.y=-.5
  for(let i=0;i<3;i++){const a=i*tau/3;beam(scope,navy,[Math.cos(a)*.3,0,Math.sin(a)*.3],[0,1.08,0],.028)}
  const tube=group(scope,0,1.14,0);tube.rotation.x=-.42
  cyl(tube,ivory,0,0,0,.09,.78,.09).rotation.x=PI/2
  cyl(tube,gold,0,0,.38,.11,.14,.11).rotation.x=PI/2
  cyl(tube,navy,0,0,-.38,.07,.12,.07).rotation.x=PI/2
  const conveyor=group(ai,-2.47,0,3.07)
  for(const x of [-.99,.99])box(conveyor,navy,x,.29,0,.13,.58,.62)
  soft(conveyor,'#226668',0,.55,0,2.56,.26,.79)
  for(let i=-6;i<=6;i++)cyl(conveyor,i%2?steel:'#7893a3',i*.189,.694,0,.086,.71,.086).rotation.x=PI/2
  for(const x of [-.91,-.24]){
    box(conveyor,'#db8231',x,1.037,0,.53,.51,.53)
    box(conveyor,ivory,x,1.037,0,.089,.525,.544)
  }
  cyl(conveyor,navy,.89,.89,0,.29,.24,.29)
  const joints=[[.89,1.07,0],[1.06,1.94,0],[.25,2.18,0],[-.21,1.78,0]]
  joints.forEach(([x,y,z],i)=>{
    if(i)beam(conveyor,gold,joints[i-1],joints[i],.122)
    cyl(conveyor,navy,x,y,z,.155,.32,.155).rotation.x=PI/2
    cyl(conveyor,i===3?lamp:ivory,x,y,.175,.081,.05,.081).rotation.x=PI/2
  })
  for(const s of [-1,1])beam(conveyor,steel,[-.21,1.71,0],[-.21+s*.19,1.51,0],.042)
  // Cute autonomous rover & glowing charging dock pad parked on front-right corner
  const dock=group(ai,2.22,0,3.18)
  soft(dock,navy,0,.05,0,1.28,.1,.98)
  box(dock,mint,0,.105,0,.92,.02,.64)
  soft(dock,ivory,0,.36,0,.78,.36,.58)
  box(dock,navy,0,.4,.3,.54,.17,.04)
  for(const sx of [-.14,.14])ball(dock,mint,sx,.4,.325,.045)
  for(const sx of [-.38,.38])for(const sz of [-.18,.18])cyl(dock,navy,sx,.18,sz,.12,.11,.12).rotation.z=PI/2
  beam(dock,steel,[-.18,.54,-.1],[-.18,.82,-.1],.018);ball(dock,lamp,-.18,.85,-.1,.048)
  const p=group(library,2.67,0,3.16)
  box(p,'#66371f',0,.98,-.22,2.34,1.84,.13)
  for(const x of [-1.12,1.12])box(p,oak,x,.98,0,.14,1.96,.62)
  for(const y of [.27,1.75])box(p,oak,0,y,0,2.35,.16,.69)
  box(p,'#186d6a',0,1.95,0,2.66,.18,.97).rotation.x=.12
  ;['#eb533a','#377ec8','#f5b42e','#7c5fb1','#289f84'].forEach((color,i)=>{
    const x=(i-2)*.395,h=[1.24,1.08,1.28,1.14,1.23][i]
    soft(p,color,x,.35+h/2,.085,.365,h,.54)
    for(const y of [.51,.35+h-.16])box(p,ivory,x,y,.36,.30,.05,.022)
    box(p,ivory,x,.35+h*.61,.36,.17,.25,.021)
  })
  pot(library,-2.67,0,3.12,1.38)
  // Cozy reading bench with stacked books + miniature Little Free Library post box
  const bench=group(library,-1.95,0,3.88)
  box(bench,oak,0,.42,0,1.28,.09,.44)
  box(bench,oak,0,.76,-.2,1.28,.28,.08)
  for(const sx of [-.52,.52])box(bench,navy,sx,.21,0,.09,.42,.4)
  box(bench,'#eb533a',.28,.51,.02,.32,.1,.24);box(bench,'#377ec8',.26,.59,.01,.28,.08,.2)
  const lfl=group(library,-3.55,0,3.35)
  box(lfl,oak,0,.55,0,.12,1.1,.12)
  box(lfl,ivory,0,1.26,0,.62,.58,.46)
  box(lfl,'#186d6a',0,1.61,0,.74,.16,.58).rotation.z=.08
  box(lfl,'#eb533a',-.12,1.24,.23,.14,.32,.04);box(lfl,gold,.08,1.22,.23,.12,.28,.04)
  // Retro outdoor mini-arcade / gashapon cabinets flanking the Arcade corners (clear of windows)
  if(arcade){
    for(const [cx,tint,scr] of [[-3.05,'#e54f34',mint],[3.05,'#268a98','#ffcf42']]){
      const cab=group(arcade,cx,0,2.88)
      soft(cab,tint,0,.62,0,.64,1.22,.56)
      box(cab,navy,0,.88,.27,.5,.36,.06)
      box(cab,scr,0,.88,.305,.4,.26,.03)
      box(cab,ivory,0,.6,.31,.52,.07,.16)
      ball(cab,'#ffcf42',-.14,.67,.33,.042);ball(cab,'#ff5656',.12,.64,.33,.032)
      box(cab,lamp,0,1.16,.28,.44,.12,.04)
    }
  }
}
export function molecule(scene){
  const g=group(scene,10.6,8.5,7.6)
  ball(g,'#1a466d',0,0,0,.45)
  for(let i=0;i<4;i++){
    const a=i*PI/2+.36,pos=[1.16*Math.cos(a),i%2?.59:-.59,1.16*Math.sin(a)]
    beam(g,ivory,[0,0,0],pos,.078)
    ball(g,[mint,'#ff4a35','#44afff',gold][i],...pos,.32)
  }
  batch(g,false)
  // A green verification light travels with the roof model after the puzzle.
  const light=new T.MeshBasicMaterial({color:0x65ffd2})
  const halo=mesh(g,new T.TorusGeometry(1.68,.038,5,36),light)
  halo.castShadow=false;halo.rotation.x=PI/2
  const ctx=canvas(512,128)
  const display=new T.MeshBasicMaterial({map:texture(ctx)})
  const board=mesh(scene,new T.PlaneGeometry(2.28,.57),display,8.08,1.65,10.68)
  board.castShadow=false
  let last
  return (t,verified,result,n=0)=>{
    const status=result==='retry'?1:verified?2:0
    if(last!==status){
      ctx.fillStyle=['#10334c','#903624','#00585a'][status];ctx.fillRect(0,0,512,128)
      ctx.fillStyle=['#cdecff','#fff4c5','#89ffbe'][status]
      ctx.font='bold 76px "Microsoft YaHei",sans-serif';ctx.textAlign='center'
      ctx.fillText(['甲 b　乙 a','重新核对','数值已校正'][status],256,90,474)
      display.map.needsUpdate=true;last=status
    }
    halo.visible=!!verified||n>.8
    light.color.setHex(verified?0x65ffd2:0x93ceff)
    g.rotation.set(.22*Math.sin(t*.68),t*.72,.23)
    g.position.y=8.41+.18*Math.sin(t*1.34)
  }
}
