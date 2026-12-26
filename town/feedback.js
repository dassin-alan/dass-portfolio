import {T,mesh,group,box,batch,sign} from './art.js'
import {height} from './terrain.js'
export function trailEffects(scene){
  const marker=group(scene),sun=new T.MeshBasicMaterial({color:0xffda55})
  const ring=mesh(marker,new T.TorusGeometry(1.74,.08,5,40),sun)
  ring.rotation.x=Math.PI/2
  const signal=mesh(marker,new T.OctahedronGeometry(.45),sun,0,1.65,0)
  const star=mesh(marker,new T.IcosahedronGeometry(.54,0),sun,0,1.65,0)
  const lamp=new T.MeshBasicMaterial({color:0x6affb6})
  const lab=mesh(scene,new T.TorusGeometry(3.16,.072,6,48),lamp,10.6,3.49,7.6)
  lab.rotation.x=Math.PI/2
  const road=group(scene)
  for(const x of [-.45,.45])for(let k=0;k<2;k++){
    const b=box(road,'#ffe7ad',x+k*.51,.061,13.68+(k?.2:-.2),.68,.018,.139)
    b.rotation.y=(k?1:-1)*.7
  }
  batch(road,false)
  const tracks=new T.InstancedMesh(new T.PlaneGeometry(.18,.36),new T.MeshBasicMaterial({color:0x382c28,transparent:true,opacity:.36,depthWrite:false}),96)
  const o=new T.Object3D()
  tracks.frustumCulled=false;tracks.count=0
  let mark=0,previous=null
  scene.add(tracks)
  marker.traverse(node=>node.castShadow=false);lab.castShadow=false
  return (c,t,trip)=>{
    marker.visible=!!trip.target
    lab.visible=!!trip.cleared||trip.period===3&&Math.hypot(c.x-10.6,c.z-13)<5
    if(marker.visible){
      const [x,z]=trip.target
      marker.position.set(x,height(x,z)+.11,z)
      signal.visible=!trip.nightRun;star.visible=!!trip.nightRun
      signal.position.y=star.position.y=1.65+.18*Math.sin(t*3)
      signal.rotation.y=star.rotation.y=t*2
    }
    if(trip.resetTracks){mark=0;tracks.count=0;previous=null;trip.resetTracks=false}
    if(!trip.skid||c.y>0||trip.quiet||c.surface==='wood'||previous&&Math.hypot(c.x-previous.x,c.z-previous.z)<.23)return
    previous={x:c.x,z:c.z}
    for(const side of [-1,1]){
      const a=Math.cos(c.yaw),s=Math.sin(c.yaw)
      const x=c.x+.84*side*a-s,z=c.z+.84*side*s+a
      o.position.set(x,.052+height(x,z),z)
      o.rotation.set(-Math.PI/2,-c.yaw,0,'YXZ')
      o.updateMatrix();tracks.setMatrixAt(mark++%96,o.matrix)
    }
    tracks.count=Math.min(mark,96);tracks.instanceMatrix.needsUpdate=true
  }
}
