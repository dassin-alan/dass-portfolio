import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI, tau=2*PI, vec=(...v)=>new T.Vector3(...v)
let seed=932
export const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
export const one=list=>list[Math.floor(rand(0,list.length))]
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const cache=new Map()
export const paint=color=>{
  if(Array.isArray(color)||color?.isMaterial)return color
  if(!cache.has(color))cache.set(color,new T.MeshLambertMaterial({color}))
  return cache.get(color)
}
export const glass=new T.MeshPhongMaterial({color:0x386086,shininess:58,specular:0xb4deff})
export const lamp=new T.MeshLambertMaterial({color:0xffeca7,emissive:0xffb343,emissiveIntensity:.35})
export const waterGlass=new T.MeshPhongMaterial({color:0x53889a,specular:0xb7ffff,shininess:20})
const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.16)
const sphere=new T.SphereGeometry(1,14,9),stone=new T.DodecahedronGeometry(1), tube=new T.CylinderGeometry(1,1,1,16)
const coneGeo=new T.ConeGeometry(1,1,9),trunk=new T.CylinderGeometry(.68,1,1,7)
export function mesh(g,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const obj=new T.Mesh(geo,paint(m));obj.position.set(x,y,z);obj.scale.set(sx,sy,sz)
  obj.castShadow=obj.receiveShadow=true;g.add(obj);return obj
}
const shape=geo=>(g,m,x,y,z,w,h=w,d=w)=>mesh(g,geo,m,x,y,z,w,h,d)
export const box=shape(cube), soft=shape(round),ball=shape(sphere),rock=shape(stone),cyl=shape(tube),cone=shape(coneGeo),post=shape(trunk)
export function beam(g,color,start,end,r=.04){
  const a=vec(...start),b=vec(...end),p=a.clone().lerp(b,.5)
  const ob=cyl(g,color,p.x,p.y,p.z,r,a.distanceTo(b),r)
  ob.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());return ob
}
export function canvas(size,h=size){
  const c=document.createElement('canvas');c.width=size;c.height=h;return c.getContext('2d')
}
export function texture(c){
  const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function sign(g,label,x,y,z,w,h,back='#18344b',color='#fff6dc',size=108){
  const c=canvas(Math.round(160*w/h),160)
  c.fillStyle=back;c.fillRect(0,0,c.canvas.width,160)
  c.font='900 '+size+'px "Arial Black","Microsoft YaHei",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=color;c.fillText(label,c.canvas.width/2,87,c.canvas.width*.92)
  const mat=new T.MeshLambertMaterial({map:texture(c),transparent:true,alphaTest:.2})
  return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z)
}
// Batch static geometry by profile and lighting. Instance colors preserve the paint on each piece.
export function batch(root,cast=true){
  const sets=new Map(), inv=root.matrixWorld.clone()
  root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert()
  root.traverse(obj=>{
    if(!obj.isMesh)return
    const m=obj.material
    const plain=m.type==='MeshLambertMaterial'&&!m.map&&m!==lamp&&!m.vertexColors&&m.emissive.getHex()===0
    const key=obj.geometry.id+'/'+(plain?'paint':m.id)
    if(!sets.has(key))sets.set(key,{plain,profile:obj.geometry,mat:plain?paint(0xffffff):m,items:[]})
    sets.get(key).items.push(obj)
  })
  root.clear()
  const matrix=new T.Matrix4()
  for(const {plain,profile,mat,items} of sets.values()){
    const set=new T.InstancedMesh(profile,mat,items.length)
    set.castShadow=cast;set.receiveShadow=true
    items.forEach((obj,i)=>{
      set.setMatrixAt(i,matrix.multiplyMatrices(inv,obj.matrixWorld))
      if(plain)set.setColorAt(i,obj.material.color)
    })
    root.add(set)
  }
  return root
}
export function shadow(g,w,d,x=0,z=0,opacity=.52){
  const c=canvas(128),grad=c.createRadialGradient(64,64,4,64,64,64)
  grad.addColorStop(0,'rgba(25,20,32,.92)');grad.addColorStop(.55,'rgba(25,20,32,.54)');grad.addColorStop(1,'rgba(25,20,32,0)')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
  const s=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:texture(c),transparent:true,opacity,depthWrite:false}),x,.048,z)
  s.rotation.x=-PI/2;s.castShadow=s.receiveShadow=false;return s
}
