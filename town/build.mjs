import {loadLibrary} from '../content.mjs'
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read = path => readFileSync(path,'utf8')
const data=loadLibrary()
const {projects,notes}=JSON.parse(data)
const check=process.argv.includes('--check-route')
const lab=process.argv.includes('--check-lab')
const endurance=process.argv.includes('--check-endurance')
if([check,lab,endurance].filter(Boolean).length>1)throw Error('Select only one test build')
const main=endurance?"import {meter} from './checks/endurance.js';const bench=meter();"+read('main.js')
   .replace('const input=controlsApi.read()', 'const input=bench.drive.input(car)')
   .replace('step(car,input,world.blocks)','Object.assign(input,bench.drive.input(car));step(car,input,world.blocks)')
   .replace('world.draw(car,input,dt,clock,shade,bag)','world.draw(car,input,dt,clock,shade,bag);bench.report(stamp,car,world,tour.low)')
   :lab?"import {labDriver} from './checks/lab.js';const drive=labDriver();window.sample=[];"+read('main.js')
   .replace('step(car,input,world.blocks)','Object.assign(input,drive(car));step(car,input,world.blocks)')
   .replace('world.draw(car,input,dt,clock,shade,bag)','world.draw(car,input,dt,clock,shade,bag);if(window.sample.length<30000)window.sample.push([stamp,car.x,car.z,speed(car),tour.low,car.surface])')
   :check?"import {route} from './checks/route.js'; const driver=route();requestAnimationFrame(()=>document.getElementById('ignition').click());"+read('main.js')
   .replace('elapsed+=dt;last=stamp','elapsed+=.12;last=stamp')
   .replace('step(car,input,world.blocks)','step(car,driver(car,bag,interval),world.blocks)')
   .replace('if(resting&&last&&stamp-last<31)return','')
   .replace('world.draw(car,input,dt,clock,shade,bag)','if(bag.size===6)world.draw(car,input,dt,clock,shade,bag)'):read('main.js')
const bundle=await build({
  absWorkingDir:process.cwd(),stdin:{contents:main,resolveDir:process.cwd(),sourcefile:'main.js'},bundle:true,charset:'utf8',minify:true,format:'iife',target:'es2022',write:false,
  define:{ PORTFOLIO:data }
})
const css=(read('style.css')+'\n'+read('tour.css')+'\n'+read('valley.css')+'\n'+read('journey.css')+'\n'+read('walk.css')+'\n'+read('../src/reader.css')+'\n'+read('../src/folio.css')+'\n'+read('../src/exhibits.css')).replace('INLINE_FONT',()=>readFileSync('../src/fonts/SpaceGrotesk-Bold.woff2').toString('base64'))
const out=read('world.html').replace('/*CSS*/',()=>css).replace('/*SCRIPT*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('<!--LICENSE-->',()=>'<!--\n'+read('node_modules/three/LICENSE')+read('../src/fonts/OFL.txt')+'\n-->')
const dest=endurance?'checks/endurance.html':lab?'checks/lab.html':check?'checks/route.html':'../site/world.html'
writeFileSync(dest,out)
console.log(dest,Buffer.byteLength(out),'bytes',projects.length,'projects',notes.length,'essays')
