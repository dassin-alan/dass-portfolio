import {T,group,box,cyl,beam,rock,batch,mesh,lamp,sign,canvas,texture} from './art.js'
import {river,riverEdge} from './terrain.js'
import {riverLife} from './river.js'
import {buildWaterwheel,buildDucks,buildWindmill,buildVignettes,buildFerryJetty} from './scenics.js'

// A single transparent grain map spans the individual boards of each deck.
function grain(){
  const ink=canvas(768,1012)
  for(let j=0;j<23;j++){
    const y=44*j,x=386+258*Math.cos(j*8.61)
    ink.strokeStyle='#551c0f50';ink.lineWidth=1.8
    for(let k=0;k<3;k++){
      ink.beginPath();ink.ellipse(x,y+22,9+k*9,2+k*2,0,0,2*Math.PI);ink.stroke()
    }
    for(let k=-5;k<=5;k++){
      ink.lineWidth=k%3===0?2:1.15
      ink.strokeStyle=k%4?'#5f2a1538':'#ffe18a6b'
      const from=55*(1+Math.sin(j*23+k*9)),to=700+66*Math.sin(k*j+14)
      ink.beginPath()
      for(let u=from;u<to;u+=6){
        const d=(u-x)/48
        const v=y+22+k*3.42+1.52*Math.sin(u*.034+j*7+k*.32)+Math.sign(k||1)*(10-1.85*Math.abs(k))*Math.exp(-d*d)
        ink.lineTo(u,v)
      }
      ink.stroke()
    }
    ink.fillStyle='#ffe9b158';ink.fillRect(0,y+1,768,2)
  }
  // Subtle worn twin wheel tracks & softer deck-edge dirt baked into the grain map
  for(const tx of [270,498]){
    const gr=ink.createLinearGradient(tx-56,0,tx+56,0)
    gr.addColorStop(0,'rgba(52,24,10,0)')
    gr.addColorStop(.5,'rgba(52,24,10,.26)')
    gr.addColorStop(1,'rgba(52,24,10,0)')
    ink.fillStyle=gr;ink.fillRect(tx-56,0,112,1012)
  }
  for(const [sx,ex] of [[0,42],[768,726]]){
    const gr=ink.createLinearGradient(sx,0,ex,0)
    gr.addColorStop(0,'rgba(44,28,16,.28)');gr.addColorStop(1,'rgba(44,28,16,0)')
    ink.fillStyle=gr;ink.fillRect(Math.min(sx,ex),0,42,1012)
  }
  return new T.MeshLambertMaterial({map:texture(ink),transparent:true,depthWrite:false})
}

export function scenery(scene,blocks){
  const shore=group(scene),timber='#905131',tan='#f2c688',rope='#573422'
  const flow=riverLife(scene)
  riverEdge(blocks)
  const grainMap=grain(),board=new T.PlaneGeometry(6.38,.383*23)
  const trim=group(scene)
  const flag=new T.BufferGeometry()
  flag.setAttribute('position',new T.Float32BufferAttribute([0,0,-.18,0,-.39,0,0,0,.18],3))
  flag.computeVertexNormals()
  const woven=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true})
  const cloth=['#ed4c24','#ffca35','#1ba497','#fff0c4'].map(hex=>{
    const g=flag.clone(),rgb=new T.Color(hex).toArray()
    g.setAttribute('color',new T.Float32BufferAttribute([...rgb,...rgb,...rgb],3))
    return g
  })
  for(const x of [-18,0,18]){
    const z=river(x),deck=group(shore,x,0,z)
    box(deck,timber,0,-.21,0,6.42,.36,8.92)
    mesh(trim,board,grainMap,x,.032,z).rotation.x=-Math.PI/2
    for(let j=-11;j<=11;j++){
      const tone=['#b97847','#cb8c52','#cf925a','#bd8050'][(j+11)%4]
      box(deck,tone,0,-.04,j*.383,6.39,.14,.366)
      for(const s of [-1,1])cyl(deck,rope,s*2.68,.035,j*.383,.047,.015,.047)
    }
    // Under-deck timber arch ribs & stone abutments anchoring each bridge
    for(const sx of [-2.55,2.55]){
      for(let a=0;a<6;a++){
        const z0=-3.9+a*1.3,z1=z0+1.3
        const y0=-.82+.48*Math.cos(z0*.36),y1=-.82+.48*Math.cos(z1*.36)
        beam(deck,timber,[sx,y0,z0],[sx,y1,z1],.11)
      }
    }
    for(const sz of [-4.22,4.22])box(deck,'#768488',0,-.55,sz,6.64,.82,.48)
    for(const s of [-1,1]){
      // End the inside rail ahead of the turn into the south road.
      const u=s*3.07,end=x*s<0?1:2
      for(let j=-2;j<=end;j++){
        const v=j*2.08
        box(deck,timber,u,.1,v,.31,2.34,.31)
        box(deck,tan,u,1.25,v,.39,.12,.39)
        for(const h of [.48,.57,.98,1.07])box(deck,'#dca766',u,h,v,.335,.05,.335)
        if(j===-2||j===end){
          box(deck,rope,u,1.38,v,.4,.12,.4)
          box(deck,lamp,u,1.61,v,.28,.41,.28)
          box(deck,rope,u,1.88,v,.45,.14,.45)
          for(const a of [-.143,.143])for(const b of [-.143,.143])box(deck,rope,u+a,1.63,v+b,.036,.45,.036)
          cyl(deck,tan,u,1.999,v,.063,.11,.063)
        }
        if(j<end)for(let k=0;k<4;k++){
          mesh(trim,cloth[(k+j+2)%4],woven,x+u,.978-.15*Math.sin((k+.5)*Math.PI/4),z+v+.26+k*.52).rotation.z=.21*s
        }
        if(j<end)for(const high of [.53,1.04]){
          beam(deck,rope,[u,high,v],[u,high-.16,v+1.04],.056)
          beam(deck,rope,[u,high-.16,v+1.04],[u,high,v+2.08],.056)
        }
      }
      blocks.push({x:x+u,z:z+(end-2)*1.04,w:.25,d:(end+2)*2.08+.24,h:1.3,bank:true})
    }
  }
  // Ridge lookout on the old fire road.
  const deck=group(shore,-11.8,4.4,-24)
  for(let i=-6;i<=6;i++)box(deck,i%2?timber:'#ba7845',0,-.035,i*.4,7,.13,.386)
  for(let i=-2;i<=2;i++)box(deck,timber,i*1.62,.52,-2.5,.18,1.06,.18)
  box(deck,tan,0,1.09,-2.5,6.93,.18,.24)
  sign(deck,'山 顶 观 景 台',0,1.66,-2.49,4.7,.86,'#105958','#fff2bc')
  for(const x of [-13.9,-9.7]){
    box(shore,timber,x,4.73,-25.5,1.7,.16,.53)
    for(const s of [-1,1])box(shore,rope,x+s*.55,4.57,-25.5,.12,.37,.42)
  }
  // A narrow forest trail to the tucked-away buoy on the east bank.
  for(let i=0;i<=21;i++)rock(shore,'#ccb085',20+i*.24,.012,9+i*.31+.26*Math.sin(i*.4),.44,.061,.29)
  const cache=group(shore,24.91,0,15.2)
  box(cache,timber,0,.65,0,.14,1.34,.14)
  sign(cache,'秘密渡口',0,1.58,0,2.8,.81,'#187978','#fff3d0')
  const raft=group(scene,25,-.16,river(25))
  for(let i=-2;i<=2;i++)cyl(raft,timber,0,0,i*.26,.15,2.54,.15).rotation.z=Math.PI/2
  cyl(raft,tan,0,1,0,.05,2,.05)
  box(raft,'#ff713e',.46,1.63,0,.94,.55,.042)
  buildVignettes(shore,blocks)
  buildFerryJetty(shore,raft)
  const wheel=buildWaterwheel(scene,blocks)
  const ducks=buildDucks(scene)
  const mill=buildWindmill(scene,blocks)
  batch(trim,false);batch(raft,false);batch(shore)
  return (t,n,low,car,events)=>{
    flow(t,n,low,events);wheel(t,n,low);ducks(t,n,low,car,events);mill(t,events?.wind)
    raft.position.y=-.21+Math.sin(t*2)*.056;raft.rotation.z=Math.sin(t*1.3)*.06
  }
}
