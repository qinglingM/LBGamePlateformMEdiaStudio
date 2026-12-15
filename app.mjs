import {games,platforms,angles,normalizeLink,lookup,customGame,plan,srt,markdown} from './engine.mjs'
import {saveFile,getVideo,exportFrame,exportClip} from './media.mjs'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons={
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',upload:'M12 15V3M7 8l5-5 5 5M4 16v4h16v-4',
  link:'M10 13a5 5 0 007 .7l3-3a5 5 0 00-7-7L11 6M14 11a5 5 0 00-7-.7l-3 3a5 5 0 007 7l2-2',
  spark:'M10 4l2.2 6.2L18 12l-5.8 2L10 20l-2-6-6-2 6-1.8z M19 2v6m-3-3h6 M19 17v4m-2-2h4',
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  edit:'M4 16L16 4l4 4L8 20H4zM14 6l4 4',close:'M5 5l14 14M5 19L19 5',arrow:'M5 19L19 5M6 5h13v13',
  sound:'M4 10v4m4-9v14m4-16v18m4-15v12m4-8v4',down:'M6 9l6 6 6-6',add:'M5 12h14M12 5v14',check:'M4 12l5 5L20 6',
  book:'M4 3h16v18l-8-5-8 5z',film:'M3 5h18v14H3z M7 5v14M17 5v14M3 10h4m10 0h4M3 14h4m10 0h4',
  play:'M7 4L20 12 7 20z',back:'M20 12H4m7 7-7-7 7-7'
}
function icon(k,size=17){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const btn=(act,label,ic='',cls='',extra='')=>'<button type="button" data-act="'+act+'" class="btn '+cls+'" '+extra+'>'+(ic?icon(ic):'')+label+'</button>'
const db='perfectcity.media.v1'
const state={custom:[],edits:{},tasks:[],saved:[],game:games[0].id,idx:0}
try{Object.assign(state,JSON.parse(localStorage.getItem(db)||'{}'))}catch{}
let tab=0,platform=0,files=new Map(),offsets={},modes={},notice,filter=false
const library=()=>[...games,...state.custom]
const byId=id=>library().find(g=>g.id===id)||games[0]
const current=()=>byId(state.game)
const gid=(i=state.idx,g=current())=>g.id+':'+i
const getPlan=(i=state.idx,g=current())=>{const v=state.edits[gid(i,g)];const p=plan(g,i,v?.duration,v?.shots);p.posts=p.posts.map((t,k)=>state.posts?.[gid(i,g)+':'+k]??t);return p}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(notice);notice=setTimeout(()=>el.classList.remove('show'),3300)}
function persist(){try{localStorage.setItem(db,JSON.stringify(state))}catch{toast('本次修改仅在当前页面有效，请及时导出。')}}
const main=$('#main'), modal=$('#modal')
const wrap=(title,body)=>{modal.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','','close','plain','aria-label="关闭"')+'</div>'+body;if(!modal.open)modal.showModal()}
const thumb=g=>ART[g.id]?'<img class="thumb '+g.id+'" src="'+ART[g.id==='pig-wash'?'pig-mini':g.id]+'" alt="">':'<span class="thumb letter">'+esc(g.name[0])+'</span>'
function choose(g,i=0){
  state.game=g.id;state.idx=i;filter=false;tab=0;persist()
  if(modal.open)modal.close()
  if(location.hash!=='#work')location.hash='#work'
  render();window.scrollTo(0,0)
}
function pageName(){return ['calendar','games'].includes(location.hash.slice(1))?location.hash.slice(1):'work'}
function render(){
  const page=pageName()
  $$('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===page))
  $('#all').innerHTML=icon('download')+(page==='calendar'?'导出排期':'导出全部选题')
  if(page==='games')return showLibrary()
  if(page==='calendar')return showCalendar()
  const g=current()
  main.innerHTML=`<form id="source">
   <button type="button" class="selector" data-act="pick" title="${esc(g.summary)}">${thumb(g)}<b>${esc(g.name)}</b>${icon('down',15)}</button>
   <label>${icon('link',19)}<input autocomplete="off" id="url" aria-label="游戏链接" placeholder="粘贴游戏链接" value="${esc(g.url)}" required></label>
   <button class="btn primary" id="go">${icon('spark',19)}生成 10 个选题</button>
   </form>
   <div class="layout"><aside><div class="row"><h2>视频选题 <small>10</small></h2>${btn('filter',filter?'查看全部':'已收藏','book','plain '+(filter?'on':''))}</div><div id="topics"></div></aside>
    <article id="project"></article></div>`
  $('#source').onsubmit=e=>{e.preventDefault();run($('#url').value)}
  topics();detail()
}
function topics(){
  const g=current()
  $('#topics').innerHTML=g.ideas.map(([title],i)=>{
    const saved=state.saved.includes(gid(i))
    return filter&&!saved?'':`<button class="topic ${i===state.idx?'active':''}" aria-pressed="${i===state.idx}" data-topic="${i}"><span class="num">${String(i+1).padStart(2,'0')}</span><span class="topicText"><strong>${esc(title)}</strong><em>${angles[i]}<i></i>${getPlan(i).duration} 秒 ${saved?icon('book',12):''}</em></span></button>`
  }).join('')||'<p class="hint">这款游戏还没有收藏的选题。点击标题旁的书签即可收藏。</p>'
  const box=$('#topics'), item=$('#topics .active')
  if(item?.getBoundingClientRect){
    const parent=box.getBoundingClientRect(),child=item.getBoundingClientRect()
    if(child.top<parent.top||child.bottom>parent.bottom)box.scrollTop+=child.top-parent.top
    if(child.left<parent.left||child.right>parent.right)box.scrollLeft+=child.left-parent.left
  }
}
function detail(){
  const g=current(),p=getPlan(),saved=state.saved.includes(gid())
  $('#project').innerHTML=`
    <div class="titleRow"><h1>${esc(p.title)}</h1>${btn('save','','book','plain mark '+(saved?'on':''),'aria-label="'+(saved?'取消收藏':'收藏选题')+'" aria-pressed="'+saved+'"')}${btn('schedule','加入排期','calendar','small')}</div>
    <div class="tabs">${['视频脚本','图文方案','发布文案','实录剪辑'].map((t,i)=>'<button data-tab="'+i+'" class="'+(i===tab?'active':'')+'">'+t+'</button>').join('')}</div>
    <div class="workspace">
      <section class="left"><div id="preview"></div><div class="under">${btn('attach',files.has(g.id)?'更换实录':'导入实录','upload','small')}<a class="btn small" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">打开游戏 ${icon('arrow',15)}</a></div></section>
      <section id="sheet"></section>
    </div>`
  const preview=$('#preview')
  if(files.has(g.id)){
    preview.innerHTML='<video controls playsinline preload="metadata" aria-label="原始录屏"></video>'
    const v=$('#preview video');v.src=files.get(g.id).src
    v.currentTime=offsets[g.id]||0
  }else{
    preview.innerHTML=`<div class="poster ${g.id.startsWith('web-')?'external':g.id}">
      <span class="mini"><b></b> Little Orbit</span>
      <strong style="font-size:${p.hook.length<27?'13cqw':p.hook.length<44?'10cqw':'7.2cqw'}">${esc(p.hook)}</strong>
      ${ART[g.id]?'<img src="'+ART[g.id]+'" alt="'+esc(g.name)+' 游戏封面">':'<div class="typography">'+esc(g.name[0])+'</div>'}
      <div class="endcard"><b>${esc(g.name)}</b><span>${esc(new URL(g.url).hostname)} ${icon('arrow',13)}</span></div></div>`
    if(!ART[g.id])$('.mini').textContent='GameMedia Studio'
  }
  sheet()
}
function sheet(){
  const g=current(),p=getPlan(),s=$('#sheet'),has=files.has(g.id)
  const head=(title,action)=>'<div class="row"><h3>'+title+'</h3>'+action+'</div>'
  if(tab===0){
    s.innerHTML=head('分镜脚本 <small>'+p.duration+'s · 9:16</small>',btn('edit','编辑','edit','plain'))+
      '<div class="shots">'+p.shots.map((a,i)=>`<div class="shot"><time>${a.start}–${a.end}s</time><div><strong>${esc(a.caption)}</strong><p>${esc(a.visual)}</p></div></div>`).join('')+
      '</div><details class="voice"><summary>英文口播</summary><p>'+esc(p.voice||'本条只保留游戏原声。')+'</p></details><div class="audio">'+icon('sound',18)+esc(p.audio)+'</div><div class="actions">'+btn('srt','字幕 SRT','download','small')+btn('md','导出方案','download','small')+btn('copy','复制脚本','copy','small primary')+'</div>'
  }else if(tab===1){
    s.innerHTML=head('轮播图文 <small>4:5 · 4 页</small>',btn('copy','复制图文','copy','plain'))+
      '<div class="shots">'+p.slides.map(([h,v],j)=>`<div class="shot"><time>0${j+1}</time><div><strong>${esc(h)}</strong><p>${esc(v)}</p>${has?btn('frame','导出本页 PNG','download','plain','data-j="'+j+'"'):''}</div></div>`).join('')+'</div><p class="hint">'+(has?'图片使用每段中间一帧，裁切方式可在实录剪辑里设置。':'导入游戏实录后，可从对应时间段提取画面并加上英文标题。')+'</p>'
  }else if(tab===2){
    s.innerHTML=head('发布平台',btn('copy','复制文案','copy','plain'))+
      '<div class="platforms">'+platforms.map((name,i)=>'<button data-plat="'+i+'" class="'+(platform===i?'active':'')+'">'+name+'</button>').join('')+
      '</div><textarea aria-label="发布文案" id="post" rows="8">'+esc(p.posts[platform])+'</textarea><div class="row"><h3>试玩追踪链接</h3>'+btn('link','复制链接','link','plain')+'</div><p class="linkbox">'+esc(p.links[platform])+'</p><p class="hint">可用链接区分平台与选题。发布前请核对实录和文案，排期不会自动发帖。</p>'
    $('#post').oninput=e=>{state.posts??={};state.posts[gid()+':'+platform]=e.target.value;persist()}
  }else{
    const v=files.get(g.id)
    s.innerHTML=head('竖屏剪辑 <small>720 × 1280</small>',btn('edit','改字幕','edit','plain'))+
    (has?`<p class="hint">当前录屏长 ${Number.isFinite(v.duration)?v.duration.toFixed(1):'未知'} 秒，将按脚本截取连续 ${p.duration} 秒。左侧为原片，导出时叠加字幕。</p>
      <label>从第几秒开始<input type="number" min="0" step="0.1" id="offset" value="${offsets[g.id]||0}"></label>
      ${btn('position','从当前播放位置开始','play','plain')}
      <label>画面适配<select id="fit"><option value="contain">保留全画面，模糊铺底</option><option value="fill">居中裁切，填满竖屏</option></select></label>
      <div class="actions">${btn('video','导出字幕视频','film','primary')}${btn('remove','移除录屏','','small')}</div>
      <p class="hint">导出期间请保持页面可见。格式优先 MP4，其次 WebM。请不要在导出时切换标签页。录屏只在本页使用，关闭页面后需重新导入。</p>`:
      `<p class="info">${esc(g.summary)}</p><h3>这条怎么拍</h3><p>${esc(p.brief)}。</p><p class="hint">打开游戏，录下至少 ${p.duration} 秒的连续画面。导入后可选择起点、调整裁切并叠加四段字幕。封面只用于排版预览。</p><div class="actions">${btn('attach','选择本地录屏','upload','primary')}${btn('record','录制游戏标签页','film','small')}</div>`)
    if(has){$('#fit').value=modes[g.id]||'contain';$('#fit').onchange=e=>modes[g.id]=e.target.value;$('#offset').onchange=e=>{offsets[g.id]=Math.max(0,+e.target.value||0);e.target.value=offsets[g.id];$('#preview video').currentTime=offsets[g.id]}}
  }
}
function showLibrary(){
  main.innerHTML=`<div class="row sectiontitle"><h1>游戏库 <small>${library().length}</small></h1>${btn('new','添加游戏','add','primary')}</div>
  <div class="library">${library().map((g,i)=>`<button class="gamecard" data-game="${i}"><div class="art ${games.includes(g)?g.id:'external'}">${thumb(g)}</div><h2>${esc(g.name)}</h2><p>${esc(g.summary)}</p><em>${esc(g.source||'Little Orbit')} · ${esc(g.kind)} ${icon('arrow',15)}</em></button>`).join('')}</div>`
}
function pick(){
  wrap('选择游戏','<div class="pick">'+library().map((g,i)=>`<button data-game="${i}">${thumb(g)}<b>${esc(g.name)}</b><span>${esc(g.kind)}</span>${g.id===state.game?icon('check'):''}</button>`).join('')+'</div>'+btn('new','添加其他游戏','add','plain'))
}
function facts(url='',data={}){
  wrap('添加游戏',`<form id="facts">
  <p class="hint">${url?'页面未提供可读取的玩法，或浏览器限制了跨站访问。补充真实玩法后即可生成。':'粘贴公开游戏链接自动识别，或直接填写游戏名和玩法。'}</p>
  <label>游戏链接<input name="url" required value="${esc(url)}" placeholder="https://…"></label>
  <label>游戏名<input name="name" maxlength="60" value="${esc(data.name)}"></label>
  <label>玩法与目标<textarea name="summary" maxlength="400" rows="3" placeholder="例如，点按放下月石。观察重心条，尽量叠得更高。">${esc(data.summary)}</textarea></label>
  <button class="btn primary">生成 10 个选题</button></form>`)
  $('#facts').onsubmit=e=>{
    e.preventDefault()
    const d=Object.fromEntries(new FormData(e.target))
    try{d.url=normalizeLink(d.url);const found=lookup(d.url,library())
    if(found||(!d.name.trim()&&!d.summary.trim()&&!url)){modal.close();run(d.url);return}
    if(!d.name.trim()||!d.summary.trim())throw Error('请补充游戏名和玩法')
    addCustom({...d,source:'手动填写'})}catch(err){toast(err.message);$('#facts .hint').textContent=err.message}
  }
}
function addCustom(d){
  const g=customGame(d);state.custom.push(g);choose(g);toast((g.source||'本地')+' · 已生成 '+g.name+' 的 10 个选题')
}
async function run(raw){
  let url, info={}
  try{url=normalizeLink(raw)}catch(e){toast(e.message);return}
  const hit=lookup(url,library())
  if(hit==='home'){location.hash='#games';return}
  if(hit){choose(hit);toast('已载入 '+hit.name+' 的 10 个选题，保留已编辑脚本');return}
  const button=$('#go')
  const prev=button?.innerHTML
  if(button){button.disabled=true;button.textContent='正在读取玩法…'}
  try{
    if(location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)){
      const r=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url}),signal:AbortSignal.timeout(50000)})
      if(!r.ok)throw Error()
      info=await r.json()
    }else{
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)})
      if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error()
      const rawPage=(await r.text()).slice(0,600000)
      const dom=new DOMParser().parseFromString(rawPage.replace(/<(?:img|iframe|source|object|embed|link)\b[^>]*>/gi,''),'text/html')
      info={name:(dom.querySelector('h1')?.textContent||dom.title).trim().slice(0,60),summary:dom.querySelector('meta[name="description" i],meta[property="og:description" i]')?.content||dom.querySelector('main p')?.textContent||'',source:'网页简介'}
    }
    if(!info.name||info.summary?.trim().length<6||!info.summary)throw Error()
    addCustom({...info,url})
  }catch{facts(url,info)}
  finally{if(button){button.innerHTML=prev;button.disabled=false}}
}
function edit(){
  const p=getPlan()
  wrap('编辑分镜与字幕',`<form id="editor">
  <label>脚本时长<select name="duration">${[10,12,15,18,20,25,30].map(d=>'<option '+(d===p.duration?'selected':'')+' value="'+d+'">'+d+' 秒</option>').join('')}</select></label>
  ${p.shots.map((a,j)=>`<fieldset><legend>${['开场','玩法','揭晓','互动'][j]}</legend><input aria-label="字幕 ${j+1}" name="c${j}" required maxlength="80" value="${esc(a.caption)}"><textarea aria-label="画面 ${j+1}" name="v${j}" required rows="2" maxlength="400">${esc(a.visual)}</textarea></fieldset>`).join('')}
  <div class="row">${btn('reset','恢复原稿','','plain')}<button class="btn primary">保存修改</button></div></form>`)
  $('#editor').onsubmit=e=>{
    e.preventDefault();const d=new FormData(e.target)
    const shots=p.shots.map((_,j)=>({caption:d.get('c'+j).trim(),visual:d.get('v'+j).trim()}))
    if(shots.some(a=>!a.caption||!a.visual))return
    state.edits[gid()]={duration:+d.get('duration'),shots};persist();modal.close();topics();detail();toast('已更新脚本、图文和发布文案')
  }
}
const localDay=()=>{let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function schedule(id){
  const old=state.tasks.find(t=>t.id===id),g=old?byId(old.game):current(),i=old?.idx??state.idx
  wrap(old?'编辑排期与数据':'加入排期',`<form id="task">
  <p>${esc(g.name)} · ${esc(g.ideas[i][0])}</p>
  <label>发布日期<input type="date" required name="date" value="${old?.date||localDay()}"></label>
  <label>平台<select name="platform">${platforms.map((x,n)=>'<option '+(n===(old?.platform??platform)?'selected':'')+' value="'+n+'">'+x+'</option>').join('')}</select></label>
  <label>状态<select name="status">${['待录制','待发布','已发布'].map(x=>'<option '+(x===old?.status?'selected':'')+'>'+x+'</option>').join('')}</select></label>
  <div class="metrics">${['播放','点击','试玩'].map((x,n)=>'<label>'+x+'次数<input type="number" min="0" max="9999999999" name="m'+n+'" value="'+(old?.stats[n]??'')+'"></label>').join('')}</div>
  <p class="hint">仅记录手动填写的数据，不会自动发布。请用相同统计周期的数字。</p>
  <div class="row">${old?btn('delete','移除这条排期','','plain','data-key="'+old.id+'"'):''}<button class="btn primary">保存排期</button></div></form>`)
  $('#task').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target)
    const t={id:old?.id||String(Date.now()),game:g.id,idx:i,date:f.get('date'),platform:+f.get('platform'),status:f.get('status'),stats:[0,1,2].map(n=>f.get('m'+n))}
    if(old)Object.assign(old,t);else state.tasks.push(t)
    persist();modal.close();toast('排期已保存');if(pageName()==='calendar')showCalendar()
  }
}
const ratio=t=>+t.stats[1]>0&&t.stats[2]!==''?(100*t.stats[2]/t.stats[1]).toFixed(1)+'%':'—'
function showCalendar(){
  main.innerHTML='<div class="row sectiontitle"><h1>排期与复盘</h1>'+btn('schedule','添加当前选题','add','primary')+'</div><section class="tablewrap">'+
  (state.tasks.length?`<table><thead><tr>${['日期','选题','平台','状态','播放','点击','试玩','点击至试玩',''].map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${[...state.tasks].sort((a,b)=>a.date.localeCompare(b.date)).map(t=>`<tr><td>${t.date}</td><td><button class="jump" data-jump="${t.id}">${esc(byId(t.game).name)}<br>${esc(byId(t.game).ideas[t.idx][0])}</button></td><td>${platforms[t.platform]}</td><td>${t.status}</td>${t.stats.map(n=>'<td>'+(n||'—')+'</td>').join('')}<td>${ratio(t)}</td><td>${btn('task','编辑','edit','plain','data-key="'+t.id+'"')}</td></tr>`).join('')}</tbody></table>`:
  '<div class="empty">'+icon('calendar',40)+'<h2>还没有排期</h2><p>从创作台选择一个选题，安排日期和平台。发布后可以在这里记录播放、点击和试玩次数。</p><a class="btn primary" href="#work">去选题</a></div>')+'</section>'
}
function exportAll(){
  if(pageName()==='calendar'){
    const rows=[['日期','游戏','选题','平台','状态','播放','点击','试玩','点击至试玩'],...state.tasks.map(t=>[t.date,byId(t.game).name,byId(t.game).ideas[t.idx][0],platforms[t.platform],t.status,...t.stats,ratio(t)])]
    return saveFile('\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'),'Media-Calendar.csv','text/csv;charset=utf-8')
  }
  const group=pageName()==='games'?library():[current()]
  saveFile(group.flatMap(g=>g.ideas.map((_,i)=>markdown(g,getPlan(i,g)))).join('\n\n---\n\n'),'PerfectCity-'+group.length*10+'-ideas.md')
}

async function copyText(t){
  try{await navigator.clipboard.writeText(t)}catch{
    const box=document.createElement('textarea');box.value=t;document.body.append(box);box.select()
    const ok=document.execCommand('copy');box.remove();if(!ok){wrap('请手动复制','<textarea rows="10">'+esc(t)+'</textarea>');return}
  }toast('已复制')
}
async function attach(file,id){
  const video=await getVideo(file)
  if(files.has(id))URL.revokeObjectURL(files.get(id).src)
  files.set(id,{src:video.src,file,duration:video.duration})
  offsets[id]=0;tab=3;detail();toast('录屏已载入')
}
async function record(){
  if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder)throw Error('请使用桌面版 Chrome，或直接导入游戏录屏。')
  const id=state.game,stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30},audio:true})
  let r,clock
  try{
    const chunks=[];r=new MediaRecorder(stream);const start=Date.now()
    wrap('正在录制',`<p>切换到游戏标签页操作。录制结束后，回到这里选择片段。</p><h2 id="elapsed">0 秒</h2><br>${btn('stop','停止并导入','film','primary')}`)
    const stop=()=>{if(r.state!=='inactive')r.stop();stream.getTracks().forEach(t=>t.stop())}
    modal.addEventListener('close',stop,{once:true})
    stream.getVideoTracks()[0].onended=stop
    r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    r.onstop=async()=>{
      clearInterval(clock);stream.getTracks().forEach(t=>t.stop());modal.close()
      try{const file=new Blob(chunks,{type:r.mimeType});if(!file.size)throw Error('没有录到画面');await attach(file,id);saveFile(file,'Gameplay-'+start+(r.mimeType.includes('mp4')?'.mp4':'.webm'))}
      catch(err){toast(err.message)}
    }
    r.start(500);clock=setInterval(()=>{if($('#elapsed'))$('#elapsed').textContent=Math.floor((Date.now()-start)/1000)+' 秒'},500)
  }catch(e){stream.getTracks().forEach(t=>t.stop());clearInterval(clock);throw e}
}
async function mediaAction(action,j){
  const g=current(),p=getPlan(),file=files.get(g.id).file
  $('#preview video')?.pause()
  const v=await getVideo(file),name=g.name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g,'-')+'-'+(p.i+1)
  const args=[offsets[g.id]||0,modes[g.id]||'contain',name]
  try{
    if(action==='frame')return await exportFrame(v,p,j,...args)
    const controller=new AbortController()
    wrap('正在导出字幕视频','<p>请保持这个页面可见。视频按原速处理，约需 '+p.duration+' 秒。</p><progress id="progress" value="0" max="100"></progress>'+btn('close','取消导出'))
    const cancel=()=>controller.abort()
    modal.addEventListener('close',cancel,{once:true})
    try{await exportClip(v,p,...args,n=>{if($('#progress'))$('#progress').value=n},controller.signal)}
    finally{modal.removeEventListener('close',cancel);if(!controller.signal.aborted)modal.close()}
    if(!controller.signal.aborted)toast('已导出竖屏视频')
  }finally{URL.revokeObjectURL(v.src)}
}
async function handle(el){
  const d=el.dataset,g=current(),p=getPlan()
  if('game' in d)return choose(library()[+d.game])
  if('topic' in d){state.idx=+d.topic;persist();topics();detail();return}
  if('tab' in d){tab=+d.tab;detail();return}
  if('plat' in d){platform=+d.plat;sheet();return}
  if('jump' in d){const t=state.tasks.find(t=>t.id===d.jump);platform=t.platform;choose(byId(t.game),t.idx);tab=2;detail();return}
  switch(d.act){
    case 'pick':return pick()
    case 'new':return facts()
    case 'close':case 'stop':return modal.close()
    case 'edit':return edit()
    case 'reset':delete state.edits[gid()];persist();modal.close();topics();detail();return
    case 'save':state.saved=state.saved.includes(gid())?state.saved.filter(x=>x!==gid()):[...state.saved,gid()];persist();topics();detail();return
    case 'filter':filter=!filter;return render()
    case 'copy':return copyText(tab===2?$('#post').value:tab===1?p.slides.map(([h,t],j)=>j+1+'. '+h+'\n'+t).join('\n\n'):p.shots.map(a=>a.start+'–'+a.end+'s '+a.caption+'\n'+a.visual).join('\n\n')+'\n\n'+p.voice+'\n'+p.audio)
    case 'link':return copyText(p.links[platform])
    case 'schedule':return schedule()
    case 'task':return schedule(d.key)
    case 'delete':state.tasks=state.tasks.filter(x=>x.id!==d.key);persist();modal.close();return showCalendar()
    case 'srt':return saveFile(srt(p),g.name+'-'+(p.i+1)+'.srt')
    case 'md':return saveFile(markdown(g,p),g.name+'-'+(p.i+1)+'.md')
    case 'attach':return $('#upload').click()
    case 'record':return record()
    case 'remove':URL.revokeObjectURL(files.get(g.id).src);files.delete(g.id);return detail()
    case 'position':offsets[g.id]=Math.round($('#preview video').currentTime*10)/10;$('#offset').value=offsets[g.id];return
    case 'video':case 'frame':return mediaAction(d.act,+d.j)
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act],button[data-tab],button[data-plat],button[data-game],button[data-topic],button[data-jump]')
  if(el)handle(el).catch(err=>toast(err.name==='NotAllowedError'?'已取消录制或未授予权限。':err.message))
})
$('#upload').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)try{await attach(f,state.game)}catch(err){toast(err.message)}}
$('#all').onclick=exportAll
window.addEventListener('hashchange',render)
render()
