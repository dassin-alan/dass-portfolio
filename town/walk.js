// Room coordinates are metres on the XZ floor. The walk camera faces -Z.
// Anchor each footprint to its model, including the rotation of tilted desks.
export function footprint(model,width,depth,key='',dx=0,dz=0){
  const {x,z}=model.position,c=Math.cos(model.rotation.y),s=Math.sin(model.rotation.y)
  return {x:x+c*dx+s*dz,z:z-s*dx+c*dz,rx:width/2,rz:depth/2,c,s,key}
}

function distance(box,x,z){
  const dx=x-box.x,dz=z-box.z
  const a=Math.max(0,Math.abs(dx*box.c-dz*box.s)-box.rx)
  const b=Math.max(0,Math.abs(dx*box.s+dz*box.c)-box.rz)
  return Math.hypot(a,b)
}

const radius=.23
export function floorHeight(floor,x,z){
  const ramp=floor.stairs
  if(!ramp)return 0
  if(x>=ramp.end&&z<=ramp.edge)return ramp.rise*ramp.steps
  if(x<ramp.start||x>=ramp.end||Math.abs(z-ramp.z)>ramp.halfWidth-radius)return 0
  const step=Math.floor((x-ramp.start)*ramp.steps/(ramp.end-ramp.start))
  return ramp.rise*(1+step)
}

export function canStand(floor,x,z){
  return Math.abs(x)<=floor.w/2-radius && Math.abs(z)<=floor.d/2-radius &&
    !floor.solids.some(box=>distance(box,x,z)<radius)
}

// Split long strides and slide along one free axis when a corner blocks the other.
export function walk(floor,player,horizontal,vertical,seconds){
  const norm=Math.hypot(horizontal,vertical)
  if(!norm||seconds<=0)return 0
  const stride=2.6*Math.min(seconds,.1)/Math.max(norm,1)
  const n=Math.ceil(stride*norm/.055)
  const dx=horizontal*stride/n,dz=vertical*stride/n
  const startX=player.x,startZ=player.z
  const open=(x,z)=>canStand(floor,x,z)&&Math.abs(floorHeight(floor,x,z)-player.y)<.4
  for(let i=0;i<n;i++){
    if(dx&&open(player.x+dx,player.z))player.x+=dx
    if(dz&&open(player.x,player.z+dz))player.z+=dz
    player.y=floorHeight(floor,player.x,player.z)
  }
  const moved=Math.hypot(player.x-startX,player.z-startZ)
  if(moved)player.yaw=Math.atan2(player.x-startX,player.z-startZ)
  return moved
}

export function nearest(floor,player){
  let key='',best=.94
  for(const box of floor.solids){
    if(!box.key||box.key==='summit'&&player.y<1.5)continue
    const d=distance(box,player.x,player.z)
    if(d<best){key=box.key;best=d}
  }
  return key
}
