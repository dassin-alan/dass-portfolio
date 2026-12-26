// Seven small pictograms for skimming the directory. All coordinates are local
// to a 96 by 80 viewBox. Decorative only, titles live next to the artwork.
const sequence=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const box=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const path=(d,stroke,w,fill='none')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
const cream='#fff8dc',orange='#fa703b',ink='#163e4b'
const cards={
  p0(){
    const points=[[18,31],[40,18],[64,29],[83,20],[33,53],[56,64],[76,49]]
    return ['#cbe4ce',
      path('M2 55 18 31 40 18 64 29 83 20 99 34 M18 31 33 53 56 64 76 49 64 29 43 38 33 53 M40 18 43 38 M33 53 12 66 M76 49 96 58','#277462',3)+
      points.map(([x,y],i)=>dot(x,y,8,i%2?ink:'#379470')+dot(x-2,y-3,2.3,'#a5dac5')).join('')+
      dot(44,41,12,orange)+dot(41,37,3.5,cream)]
  },
  p1(){
    return ['#ffe0ad',dot(73,21,12,'#ffab33')+
      path('M0 54 22 28 46 58 71 39 96 62 V80 H0Z','none',0,'#6aaca1')+
      path('M0 60 16 48 43 66 81 45 96 54V80H0Z','none',0,'#2d7265')+
      path('M0 23 Q57 17 96 3 M43 17 V29',ink,3)+box(21,28,44,31,8,ink)+box(21,26,44,30,8,'#ed5831')+
      box(25,30,36,16,5,cream)+path('M37 30V46 M49 30V46 M24 50H62','#b1371b',2)]
  },
  p6(){
    return ['#dbd8fb',box(28,23,56,45,7,'#756bc2')+box(11,12,54,44,7,ink)+box(14,20,48,33,5,cream)+
      sequence(3,i=>dot(18+5*i,16,1.45,[orange,'#eebb42','#98dec3'][i]))+
      path('M21 29H46 M21 36H36 M21 43H31','#8583b6',3)+dot(62,49,17,orange)+path('M54 49L60 55 70 43',cream,4)]
  },
  p7(){
    return ['#bddfeb',path('M28 40H42Q47 40 47 34V26Q47 20 54 20H71 M46 37V53Q46 60 55 60 H69',ink,3)+
      box(9,28,28,24,6,ink)+box(57,9,29,22,5,'#278779')+box(57,49,29,22,5,orange)+
      path('M16 37H28 M16 43H24 M66 20L70 24 77 16 M65 60H77',cream,2.6)]
  },
  p5(){
    return [ink,sequence(5,i=>path('M'+(12+i*18)+' 10v60','#2d5963',1))+
      path('M6 37H90 M6 58H90 M6 16H90','#2d5963',1)+
      path('M1 55L14 52 25 17 34 51 46 47 M61 49L72 27 84 44 96 39','#85ddbd',3.2)+
      path('M0 65L27 60 39 26 49 58 62 55 72 62 84 36 98 51','#ff9556',3.2)+dot(25,17,4,cream)+dot(39,26,4,cream)]
  },
  p4(){
    return ['#f8dbbb',box(12,14,72,54,7,ink)+box(12,13,72,51,7,cream)+
      path('M15 27H81 M27 10V18 M69 10V18',ink,3)+
      box(19,34,34,6,3,'#248476')+box(36,43,36,6,3,orange)+box(20,52,22,6,3,'#4589b0')+
      dot(70,54,15,ink)+dot(70,54,12,'#52af98')+path('M70 46V54L76 57',cream,3)]
  },
  p3(){
    return ['#f9c3aa',dot(39,39,30,ink)+dot(39,39,23,'#2c5960')+dot(39,39,20,ink)+dot(39,39,12,orange)+dot(39,39,3,cream)+
      path('M17 37 Q18 21 35 17 M57 48Q54 58 42 60','#8db6ad',2.4)+
      box(57,22,26,48,6,'#e05227')+box(60,25,20,37,4,cream)+
      [8,17,26,12,7].map((n,i)=>box(62+3.5*i,43-n/2,2.5,n,1.2,ink)).join('')+dot(70,66,1.8,cream)]
  }
}
export function stamp(id){
  const [paper,art]=cards[id]()
  return `<span class="dw-stamp" aria-hidden="true"><svg viewBox="0 0 96 80" stroke-linecap="round" stroke-linejoin="round">${box(0,0,96,80,12,paper)}${art}</svg></span>`
}
