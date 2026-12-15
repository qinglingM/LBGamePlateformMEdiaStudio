import {games,plan,markdown,srt} from './engine.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const all=['# PerfectCity 游戏内容拍摄手册','共 6 款游戏、60 条短视频方案。每条包括实录要求、英文字幕与口播、四页图文、平台文案和试玩追踪链接。','发布前请按实际录屏核对结果，剪辑时使用与对应脚本同名的 SRT 字幕。']
for(const g of games){
  const dir='examples/'+g.id
  mkdirSync(dir,{recursive:true})
  const collection=[]
  for(const i of g.ideas.keys()){
    const p=plan(g,i)
    const label=String(i+1).padStart(2,'0')
    const md=markdown(g,p).replace('# '+g.name,'# '+g.name+' '+label)
    collection.push(md);all.push(md)
    writeFileSync(dir+'/'+label+'.srt',srt(p))
  }
  writeFileSync(dir+'/'+g.name.replaceAll(' ','-')+'.md',collection.join('\n\n---\n\n'))
}
writeFileSync('PerfectCity-60-Scripts.md',all.join('\n\n---\n\n'))

