import {readFileSync as read,writeFileSync as write,readdirSync as list} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const src = f => read(f,'utf8')
const art = Object.fromEntries(list('assets').filter(x=>x.endsWith('.webp')).map(f=>[f.split('.')[0],'data:image/webp;base64,'+read('assets/'+f).toString('base64')]))
const js = ['engine.mjs','media.mjs','app.mjs'].map(f=>src(f).replace(/^export /gm,'').replace(/^import .*$/gm,'')).join('\n')
const out = src('index.html').replace('/*CSS*/',()=>src('studio.css')).replace('/*JS*/',()=> 'const ART='+JSON.stringify(art)+';\n'+js)
write('GameMediaStudio.html', out)
console.log('GameMediaStudio.html',out.length)
