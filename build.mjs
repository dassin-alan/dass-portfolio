import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {loadLibrary,read} from './content.mjs'
const {build}=createRequire(new URL('./town/package.json',import.meta.url))('esbuild')
const root=fileURLToPath(new URL('.',import.meta.url))
const src=name=>read('src/'+name)
const entries=loadLibrary()
const {projects,notes}=JSON.parse(entries)
const script=await build({
  stdin:{contents:['landscape.js','covers.js','app.js'].map(src).join('\n'),resolveDir:join(root,'src'),sourcefile:'app.js'},
  bundle:true,format:'iife',target:'es2022',charset:'utf8',minify:true,write:false
})
const font = readFileSync(join(root,'src/fonts/SpaceGrotesk-Bold.woff2')).toString('base64');
const page=src('template.html')
 .replace('<!--FONT-LICENSE-->',()=> '<!--\n'+src('fonts/OFL.txt')+'\n-->')
 .replace('/*STYLE*/',()=>[src('style.css').replace('FONT_BASE64',font),src('reader.css'),src('folio.css'),src('exhibits.css')].join('\n'))
 .replace('/*CONTENT*/',()=>entries.replace(/</g,'\\u003c'))
 .replace('/*CODE*/',()=>script.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
mkdirSync(join(root,'site'),{recursive:true});
writeFileSync(join(root,'site/index.html'),page);
console.log('site/index.html', Buffer.byteLength(page), 'bytes,',projects.length,'projects,',notes.length,'essays');
