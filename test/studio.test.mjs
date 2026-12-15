import test from 'node:test'
import assert from 'node:assert/strict'
import {games,lookup,normalizeLink,customGame,plan,srt,markdown} from '../engine.mjs'
import {parsePage,isPublic4,serve,enrich} from '../server.mjs'
import fs from 'node:fs'
import vm from 'node:vm'
import {Readable} from 'node:stream'
test('60 separate concepts, all with clip directions, captions, four slides and four destinations',()=>{
 const titles=new Set()
 for(const g of games){
  assert.equal(g.ideas.length,10)
  for(let i=0;i<10;i++){
    const p=plan(g,i);titles.add(p.title);assert.ok(p.hook&&p.brief)
    assert.equal(p.shots.length,4);assert.equal(p.slides.length,4);assert.equal(p.posts.length,4)
    assert.ok(p.posts.every(t=>!t.includes('undefined')&&t.includes(g.name)))
    for(const a of p.shots){assert.ok(a.visual&&a.caption);assert.ok(!a.visual.includes('undefined'))}
    assert.ok(p.links.every(url=>new URL(url).pathname===new URL(g.url).pathname))
    assert.ok(markdown(g,p).includes(p.title))
    assert.ok(!markdown(g,p).includes('undefined'))
  }
 }
 assert.equal(titles.size,60)
})
test('every duration, every script has contiguous SRT intervals that end exactly at requested time',()=>{
 for(const g of games)for(let i=0;i<10;i++)for(const d of [10,12,15,18,20,25,30]){
   const p=plan(g,i,d),blocks=srt(p).trim().split('\n\n')
   assert.equal(blocks.length,4);let end=0
   for(const b of blocks){
     const [,a,z]=b.match(/00:00:(\d+),000 --> 00:00:(\d+),000/)
     assert.equal(+a,end);assert.ok(+z>+a);end=+z
   }
   assert.equal(end,d)
 }
})
test('Known game URL variants, root, foreign hosts and invalid links',()=>{
 for(const g of games){
  assert.equal(lookup(g.url+'?x=1#foo'),g)
  assert.equal(lookup(g.url.replace('index.html','')),g)
  assert.equal(lookup(g.url.replace('https://','')),g)
  assert.equal(lookup(g.url.replace('perfectcity.fun','wrong.example')),undefined)
 }
 assert.equal(lookup('perfectcity.fun'),'home')
 for(const bad of ['123','javascript:alert(1)','ftp://example.com','https://u:p@example.com','file:///tmp/a'])assert.throws(()=>normalizeLink(bad))
})
test('External game extracts known text and does not execute inline scripts',()=>{
 const facts=parsePage('<html><title>Jump &amp; Go</title><meta content="Jump across 4 platforms." name="description"><script><p>Ignore me</p></script><p>Tap to jump</p><footer>Cookie</footer></html>')
 const g=customGame({url:'https://demo.example/jump?game=2',...facts})
 assert.equal(g.kind,'跳跃');assert.equal(g.name,'Jump & Go');assert.equal(g.action,'Tap to jump')
 assert.doesNotMatch(g.summary,/Ignore/);assert.equal(g.ideas.length,10)
 assert.equal(new URL(plan(g,4).links[1]).searchParams.get('game'),'2')
})
test('Protect local analyzer from nonpublic IPs and requests from other origins',async()=>{
 for(const ip of ['0.0.0.0','127.0.0.1','192.168.1.8','10.0.0.1','172.17.0.9','::1','100.64.1.2','169.254.169.254','224.0.0.1'])assert.equal(isPublic4(ip),false)
 assert.equal(isPublic4('8.8.8.8'),true)
 const call=async (url,method,origin,data)=>{
  const req=Readable.from([data||'']);Object.assign(req,{url,method,headers:{host:'127.0.0.1:4317',origin,'content-type':'application/json'}})
  const res={writeHead(c){this.status=c},end(data){this.body=String(data)}}
  await serve(req,res);return res
 }
 const front=await call('/','GET');assert.equal(front.status,200);assert.match(front.body,/GameMedia Studio/)
 assert.equal((await call('/analyze','POST','https://elsewhere.example','{}')).status,403)
 assert.equal((await call('/analyze','POST','http://127.0.0.1:4317','{"url":"https://127.0.0.1/"}')).status,422)
})
test('Edited captions stay local to a shot and appear in SRT and posts',()=>{
 const a=plan(games[1],4,15,[{caption:'Custom caption'}])
 assert.match(srt(a),/Custom caption/);assert.match(a.posts[0],/Custom caption/);assert.ok(!srt(plan(games[1],4)).includes('Custom caption'))
 assert.equal(a.shots[1].start,2)
})
test('Standalone build renders via DOM test doubles, switches scripts, filters favorites, and isolates two files',async()=>{
 const html=fs.readFileSync(new URL('../GameMediaStudio.html',import.meta.url),'utf8')
 const js=html.split('<script>')[1].split('</script>')[0]
 const nodes=new Map(),storage=new Map(),empty=()=>{}
 function find(key){if(!nodes.has(key))nodes.set(key,{innerHTML:'',dataset:{},classList:{add:empty,remove:empty,toggle:empty},scrollIntoView:empty,showModal(){this.open=true},close(){this.open=false}});return nodes.get(key)}
 const ctx=vm.createContext({location:{hash:'#work'},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)},document:{querySelector:find,querySelectorAll:()=>[],addEventListener:empty},window:{addEventListener:empty,scrollTo:empty},URL,console,setTimeout:empty,clearTimeout:empty})
 vm.runInContext(js,ctx)
 const run=s=>vm.runInContext(s,ctx)
 assert.match(find('#main').innerHTML,/Piglet Spa/)
 assert.match(find('#preview').innerHTML,/Looks clean/)
 assert.equal(find('#topics').innerHTML.match(/data-topic=/g).length,10)
 await run('handle({dataset:{topic:"3"}})')
 assert.match(find('#sheet').innerHTML,/I only meant/)
 await run('handle({dataset:{act:"save"}}); handle({dataset:{act:"filter"}})')
 assert.equal(find('#topics').innerHTML.match(/data-topic=/g).length,1)
 run('files.set("pig-wash",{src:"blob:first"});detail()')
 assert.equal(find('#preview video').src,'blob:first')
 await run('run("https://perfectcity.fun/games/moonpile/index.html")')
 assert.match(find('#preview').innerHTML,/Would you drop/);assert.doesNotMatch(find('#preview').innerHTML,/video/)
 await run('handle({dataset:{tab:"2"}})')
 assert.match(find('#sheet').innerHTML,/Moonpile/);assert.doesNotMatch(find('#sheet').innerHTML,/piglet/i)
 run('choose(games[0])');assert.equal(find('#preview video').src,'blob:first')
 run('showLibrary()');assert.equal(find('#main').innerHTML.match(/class="gamecard"/g).length,6)
 run('showCalendar()');assert.match(find('#main').innerHTML,/还没有排期/)
})

test('Switching publishing platforms persists a local draft, export, schedule and measured conversion',async()=>{
 const html=fs.readFileSync(new URL('../GameMediaStudio.html',import.meta.url),'utf8')
 const code=html.split('<script>')[1].split('</script>')[0]
 const nodes=new Map(),none=()=>{}
 function find(s){if(!nodes.has(s))nodes.set(s,{innerHTML:'',dataset:{},classList:{add:none,remove:none},close(){this.open=false},showModal(){this.open=true}});return nodes.get(s)}
 class MockForm{get(k){return ({date:'2026-12-21',platform:'1',status:'已发布',m0:'430',m1:'20',m2:'4'})[k]}}
 const runctx=vm.createContext({location:{hash:'#work'},URL,FormData:MockForm,window:{addEventListener:none,scrollTo:none},document:{querySelector:find,querySelectorAll:()=>[],addEventListener:none},setTimeout:none,clearTimeout:none,localStorage:{getItem:none,setItem:none}})
 const run=s=>vm.runInContext(s,runctx)
 run(code)
 run('tab=2;platform=1;sheet()')
 find('#post').oninput({target:{value:'A custom caption!'}})
 assert.equal(run('getPlan().posts[1]'),'A custom caption!')
 assert.notEqual(run('getPlan().posts[0]'),'A custom caption!')
 assert.match(run('markdown(current(),getPlan())'),/A custom caption!/)
 run('schedule()');find('#task').onsubmit({preventDefault:none})
 run('showCalendar()');assert.match(find('#main').innerHTML,/20.0%/)
 assert.equal(run('state.tasks.length'),1)
 run('choose(games[1])');assert.notEqual(run('getPlan().posts[1]'),'A custom caption!')
})
test('Optional model uses a mock response, rejects malformed output and never changes the URL',async()=>{
 const initial=globalThis.fetch,orig={...process.env}
 try{
   process.env.STUDIO_AI_URL='https://llm.example/chat';process.env.STUDIO_AI_MODEL='test'
   const facts={name:'Test',summary:'Tap to jump.',source:'页面分析',context:'Tap to jump.'}
   const mock=o=>async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(o)}}]})})
   globalThis.fetch=mock({ideas:[],url:'https://wrong.example/'})
   assert.equal((await enrich(facts)).source,'页面分析')
   globalThis.fetch=mock({ideas:games[1].ideas,url:'https://wrong.example/'})
   const result=await enrich(facts)
   assert.equal(result.source,'AI 生成');assert.equal(result.ideas.length,10)
   assert.ok(!('url' in result))
 }finally{
   globalThis.fetch=initial
   for(const k of ['STUDIO_AI_URL','STUDIO_AI_MODEL'])if(k in orig)process.env[k]=orig[k];else delete process.env[k]
 }
})
test('Media export draws a caption into a 4:5 frame; a short clip fails before encoding',async()=>{
 const code=fs.readFileSync(new URL('../media.mjs',import.meta.url),'utf8').replace(/^export /gm,'')
 const seen=[],none=()=>{}
 const ctx={save:none,restore:none,fillRect:none,drawImage(){seen.push('frame')},fillText(t){seen.push(t)},measureText(t){return {width:t.length*20}},strokeText:none}
 const canvas={getContext:()=>ctx,toBlob(f){f('ok')}}
 const scope=vm.createContext({document:{createElement:()=>canvas},window:{MediaRecorder:true},HTMLCanvasElement:{prototype:{captureStream:true}},seen,video:{currentTime:1,duration:4,readyState:4,videoWidth:1080,videoHeight:1920},p:plan(games[0],0)})
 vm.runInContext(code+'\nsaveFile=(b,name)=>seen.push(name);',scope)
 await vm.runInContext("exportFrame(video,p,0,0,'contain','test')",scope)
 assert.equal(canvas.width,1080);assert.equal(canvas.height,1350)
 assert.ok(seen.includes('test-1.png')&&seen.includes('frame')&&seen.includes(pickHook()))
 await assert.rejects(vm.runInContext("exportClip(video,p,0,'fill','test')",scope),/录屏长度不足/)
 function pickHook(){return games[0].ideas[0][1]}
})
