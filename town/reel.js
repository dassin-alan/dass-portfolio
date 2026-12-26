// A 15-second comparison on the outdoor screen. The camera repeats the same
// 7.5-second take. Only the cue moves, matching the cut in the article.
export function storyboard(canvas){
  canvas.width=960;canvas.height=512
  const c=canvas.getContext('2d')
  const rect=(x,y,w,h,color,r=0)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const circle=(x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  const shape=(color,...pts)=>{
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  const label=(s,x,y,size,color='#fff9de')=>{
    c.fillStyle=color;c.font='bold '+size+'px "Microsoft YaHei",sans-serif'
    c.fillText(s,x,y)
  }
  function fir(x,y,h,color){
    rect(x-h*.025,y-h*.5,h*.05,h*.53,color)
    for(let m=0;m<3;m++){
      const w=h*(.15+.047*m),top=y-h*(1-.185*m)
      shape(color,x,top,x+w,top+h*.49,x-w,top+h*.49)
    }
  }
  return seconds=>{
    const second=seconds>=7.5,t=second?seconds-7.5:seconds,cue=second?4.5:3.5
    const sky=c.createLinearGradient(0,0,0,430)
    sky.addColorStop(0,'#6fbecb');sky.addColorStop(.68,'#ffe4b5');sky.addColorStop(1,'#ffc078')
    rect(0,0,960,512,sky)
    circle(690,153,86,'#fff6cb')
    for(const [x,y] of [[150,120],[486,70],[865,174]]){
      const u=x-4*t
      rect(u-92,y,163,11,'#fff4d2',6)
      rect(u-56,y-8,77,17,'#fff4d2',10)
    }
    c.save();c.translate(-t*7,0)
    shape('#6996a1',0,277,136,146,259,199,366,84,562,272,766,167,1035,297,1035,512,0,512)
    shape('#fff4d7',295,161,366,84,455,169,393,145,377,160,354,131)
    shape('#366f78',0,192,270,299,374,234,573,364,926,217,1040,244,1040,512,0,512)
    for(let j=0;j<44;j++)fir(j*26,420+38*Math.sin(j*.34),64+31*Math.sin(j*9),'#285b5c')
    rect(0,400,1040,120,'#285b5c')
    // Water and reflections move at an intermediate depth.
    rect(0,399,1040,113,'#2b8587')
    for(let j=0;j<25;j++){
      rect((57*j*7.1+Math.cos(t+j)*13)%1020,406+(j*43)%98,14+j%6*8,3,'#8aceb6',1)
    }
    c.restore()
    const cable=x=>165-.12*x+42*Math.sin(Math.PI*x/960)
    c.strokeStyle='#183d47';c.lineWidth=7;c.beginPath()
    for(let j=0;j<=960;j+=4)c.lineTo(j,cable(j))
    c.stroke()
    const x=194+t*80
    c.save();c.translate(x,cable(x));c.rotate(.028*Math.sin(t*1.6))
    circle(-17,-8,10,'#122e39');circle(17,-8,10,'#122e39')
    rect(-29,-8,58,16,'#183d47',7);rect(-6,0,12,57,'#193b42')
    rect(-106,56,212,145,'#1b4046',30)
    rect(-99,50,198,143,'#de5128',26);rect(-89,59,178,84,'#f8e0a2',18)
    for(const j of [-82,-24,34]){
      rect(j,65,48,71,'#194552',10)
      shape('#397088',j,111,j,76,j+11,67,j+42,67)
    }
    rect(-84,45,168,9,'#72362a',4)
    rect(-81,56,162,3,'#ffaa67',1)
    for(const j of [-82,-24,34])shape('#a9e6ce55',j+7,124,j+41,82,j+41,93,j+7,135)
    rect(-97,145,194,9,'#fff4cc');rect(-68,187,136,12,'#913928',6)
    circle(0,171,9,'#ffd857')
    c.restore()
    for(let j=0;j<17;j++)fir(j*94-t*61,535,130+82*Math.sin(j*7),'#143e40')
    rect(24,18,286,55,'#102f38e6',14)
    label(second?'B   /   4.5 秒入点':'A   /   3.5 秒入点',44,56,29)
    if(t>=cue&&t<cue+1.6){
      rect(346,375,268,80,'#112f37ee',20)
      label('等一下！',396,432,45)
    }else if(seconds===0||seconds===15){
      rect(0,358,960,154,'#0c292cac')
      label('等一下',44,431,56);label('山谷缆车   /   两种剪法',260,426,30)
    }
    rect(0,500,960,12,'#101b25');rect(0,500,seconds*64,12,'#f7b643')
    rect(478,500,4,12,'white')
  }
}
