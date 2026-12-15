// Each title has a distinct filming premise. Games describe observed controls, never assumed scores.
const game = (id,name,kind,summary,subject,action,reveal,rule,beat,ask,lines)=>({
  id,name,kind,summary,subject,action,reveal,rule,beat,ask,
  url:'https://perfectcity.fun/games/'+id+'/index.html',ideas:lines.trim().split('\n').map(l=>l.split('|'))
})
export const games = [
game('pig-wash','Piglet Spa','清洁解压','按住并移动水流冲掉泥巴。左右旋转小猪，检查背面还剩多少泥。','小猪身上的泥点','按住水流，从耳朵往尾巴慢慢扫过','转到另一侧，露出之前看不见的那面','Hold and sweep to rinse.','Turn the piglet around.','Which spot did I miss?',`
这只小猪，真的洗干净了吗？|Looks clean. Or does it?|留一面不洗，先拍看似干净的那一面，再转身揭晓|Wait for the other side.
只用一次转身，能冲干净吗？|One turn. No going back.|先冲正面，只转一次，最后定格检查背部|Did one turn do it?
听泥巴一点点消失|Just water and a muddy piglet.|水流沿泥线慢慢扫过，一镜到底，保留游戏原声|Follow the water.
我只想给它洗个脸|I only meant to wash its face.|冲净脸后继续往下扫，停在仍然很脏的身子上|That was just the face.
先洗耳朵还是小尾巴？|Ears or tail first?|分别从耳朵和尾巴开始，两段录像用同样时长|Pick a starting spot.
两步学会转身冲洗|Two moves for bath time.|先展示持续按压和横扫，再单独演示左右旋转|Now check both sides.
从一身泥到奶白色|What's under all that mud?|同一角度录下洗前和洗后，中间保留水流经过的一段|Same piglet. Same angle.
找到最后一块泥|Spot the last muddy patch.|刻意留一小块泥，停两秒让观众找，再冲掉|Look closely.
为什么要让小猪转身？|Why add a rotate button?|用同一位置冲洗两次，中间转身，让遮挡关系一眼可见|A new angle changes it.
午休留给这只小猪|A tiny bath break.|录一段完整的局部清洁，收在小猪干净的脸上|One clean little face.`),
game('moonpile','Moonpile','平衡堆叠','点按或敲空格放下月石。观察重心条，尽量把石头叠得更高。','下一块月石和重心条','让月石移动到顶层上方，点按放下','保留落点、重心条变化和实际堆叠数','Tap to drop a moonstone.','Watch the balance bar.','How high can you stack?',`
第五块，放还是等？|Would you drop it now?|选一段挑战第五块的实录，落下前停一拍，保留真实结局|Five is the goal.
五块月石挑战|Can you stack five?|从第一块开始，每次落下都带上真实计数，失败也保留|Count every landing.
刚好落在正中间|Right down the middle.|找一次居中落下的实录，让石头落稳后再切|Let it settle.
差一点就稳了|That looked safe.|挑一次偏心落点，在倾斜之前停半秒再播放结果|A little off centre.
早一拍，晚一拍|Early tap or late tap?|两次相似位置的实录，一次提前点，一次等到接近中心|Compare the landings.
重心条怎么看？|See that balance bar?|录一次落石，把视线从石头引到同步变化的重心条|Watch it move.
空地到一摞月石|It starts with one stone.|从空场开始，按先后顺序剪出每块石头落稳的瞬间|One stone at a time.
暂停，猜它会倒向哪边|Which way will it lean?|找一次偏离中心的下落，触地前定格，等观众猜方向|Left or right?
一根小条让人紧张的原因|The tension is in that bar.|取两次重心读数差异明显的实录，分别对齐落石瞬间|Same tap. Different balance.
等咖啡时叠几层|A coffee-break tower.|完整记录一轮短尝试，最后展示本轮的层数|Your turn to stack.`),
game('snow-globe','Snow Globe','创意布置','把小物件放进雪景球，可加入自己的照片。摇一摇，让雪花落下来。','玻璃球里的摆件','在球里安排一个小物件，保持主体清楚','摇动雪景球并等雪慢慢落下','Arrange a tiny scene.','Give the globe a shake.','What would you put inside?',`
把一张照片藏进雪里|Can a photo fit in winter?|用有权展示的风景照放进球里，雪落时揭开画面|A photo under glass.
只用一件摆件造景|Just one keepsake.|只放一个物件，把球周围留空，摇晃后观察轮廓|One is enough?
等最后一片雪落下|Stay for the last snowflake.|摇一次后不再操作，保留整段缓慢飘雪|Let it snow.
一摇就看不清了？|Where did my keepsake go?|用最小的摆件作中心，摇动后等它从雪里重新显露|There it is.
照片和摆件选哪个？|Photo or keepsake?|同一位置分别放照片与物件，摇动两次，做并排比较|Pick your globe.
三步做一颗雪景球|Make your first snow globe.|依次拍选摆件、调整位置和摇动，保留点按位置|Now shake it.
从空球到下雪|An empty globe, then this.|从空场开始，逐个增加物件，最后才让雪落下|A world in miniature.
先猜球里有什么|Guess what's under the snow.|从雪最密的时刻开场，等雪变稀后展示摆件|Ready for the reveal?
同一颗球，两个构图|What changes if I move it?|把同一摆件分别放在中间和一侧，比较留白|Centre or side?
送朋友一场小雪|A little snow for a friend.|放一张无个人信息的旅行风景照，摇动后停留在全景|A pocket-sized winter.`),
game('pi-expedition','Pi Expedition','数字竞猜','挑选数字组合，观察它们在圆周率中出现的顺序。最后出现的组合获胜。','所选数字与 π 的数字序列','选好组合，记录数字依序出现的过程','保留命中顺序和实际判定','Pick a code in pi.','Last to appear wins.','Which code would you pick?',`
最晚出现的反而赢？|Last place wins here.|先给出选码，再展示首次命中，最后揭晓真正胜者|First is not the goal.
你选的数字能撑到最后吗？|Can your code outlast mine?|先让观众选一个画面中的组合，沿用整局的真实顺序|Hold out until the end.
看数字排成一条河|Just watch the digits roll.|只保留数字序列与高亮瞬间，按出现节奏剪辑|Catch the pattern.
第一个命中，先别庆祝|Found it! Wait…|第一组命中时停顿，紧接着露出最后出现才赢的规则|Too soon.
重复数字还是不同数字？|Repeats or mixed digits?|若位数允许，分别选重复和不重复的组合，记录这一局|One round. Two choices.
十五秒看懂数字远征|A race through pi.|先拍选数字，再拍命中，最后单独解释获胜条件|The last code wins.
从猜测到揭晓|Lock in your guess.|先录猜测，再用对应结果收尾，不替换任何数字|Check the order.
暂停，找出藏着的组合|Can you spot your code?|在命中前的数字序列停留，再让游戏给出结果|Keep your eyes on pi.
为什么倒过来计胜负？|What if first place lost?|把第一组和最后一组出现的时刻拼在一起，展示规则效果|The rule flips the race.
和朋友各选一个数|Bring a friend. Pick a code.|两人各指认一个屏幕中的组合，用本局结尾分胜负|Who picked the winner?`),
game('cloud-lantern','Cloud Lantern','物理放飞','滚动小球给云灯加速，松开放飞。滚得越快，云灯能飞得越高。','滚动的小球与云灯','连续滚动小球加速，松开手','跟拍云灯上升，留下实际飞行高度','Roll the ball to build speed.','Release to launch.','How high can you go?',`
松手那一刻会发生什么？|What happens when I let go?|把松手前的一瞬放在开头，接着完整展现飞行|Watch it lift off.
两次放飞，第二次能更高吗？|Can I beat my first launch?|保留同一参考线，对比两次放飞的真实最高处|Higher on try two?
云灯升空的安静一刻|A little lift for your day.|从松手开始不切镜头，保留完整的上升轨迹|Up it goes.
我好像松早了|Did I let go too soon?|录一次短加速，再录一次充分加速，沿用实际结果|Let's try that again.
慢滚和快滚差多少？|Slow roll vs fast roll.|两次操作从相同起点开始，按松手帧对齐对比|Compare the heights.
滚动、加速、松手|Roll. Speed up. Release.|先慢放一次手势，再原速演示完整操作|Let the lantern fly.
从地面到天空|From a roll to the sky.|从球开始转动拍起，跟到云灯升至最高处|Look up.
现在该松手了吗？|Release now or wait?|加速过程中停两秒让观众作答，再接回这一轮|Make your call.
小球和云灯有什么关系？|Why roll a ball to fly?|连续录下球速变化、松手、上升三段，不猜测内部参数|Speed turns into height.
今天放一盏云灯|One launch before you go.|选择一段节奏舒缓的放飞，收在天空全景|Send one up.`),
game('moonshot','Moonshot','时机挥杆','控制三节球杆在月面球道挥击，尽量让球停在奖励绿地。','三节球杆与落点','摆动球杆击球，跟随球的运动','等球完全停下，检查是否在奖励绿地','Swing the three-link club.','Aim for the bonus green.','Where would your ball stop?',`
这根球杆怎么会拐弯？|Why does this club bend?|先特写连接处，再放全景展示三节联动的完整挥杆|Watch all three links.
把球停在绿地里|Can you land on green?|完整拍一次冲击奖励区的尝试，等球停下再评判|It has to stop there.
从挥杆到静止|Follow the ball.|保留一次连续的挥击与滚动，直到画面静止|Wait for the stop.
路过绿地也算吗？|Does rolling through count?|选一段球经过绿地的实录，先停在区内，再展示最终位置|Check the final spot.
轻挥和大幅挥动|Small swing or big swing?|录两次不同幅度的挥杆，把最终停球位置并排放|Which got closer?
先看杆，再看球|A tiny lunar golf lesson.|先展示球杆运动，接着录击球和停球位置|Aim for green.
一杆之前和之后|One swing later…|同一球道开头和结尾定格，中间插入那次挥击|Same fairway. New spot.
它最后会停在哪？|Call the landing spot.|球还在滚动时暂停，用实际结果揭晓|On green or off?
三节杆的延迟感|Watch the last link.|同一次挥杆重放两遍，第二遍慢放杆头的运动|Follow the club head.
来一局月球高尔夫|Golf, but on the Moon.|从月面球道全景进入实录，保留一杆的真实结果|Take your swing.`)
]

export const angles = ['悬念揭晓','玩家挑战','沉浸解压','意外反转','两种打法','新手教程','前后对比','暂停竞猜','玩法拆解','今日推荐']
export const platforms = ['X','TikTok','YouTube Shorts','Instagram Reels']
export function normalizeLink(raw) {
  let s=raw.trim()
  if(!s.includes('.')||/^\d+[\/?#]?$/i.test(s))throw Error('请粘贴有效的游戏链接')
  if(!/^[a-z]+:\/\//i.test(s)) s='https://'+s
  let u
  try {u=new URL(s)} catch {throw Error('请粘贴完整的游戏页面链接')}
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||/^\d+(?:\.\d+){3}$/.test(u.hostname)||!u.hostname.includes('.')||/\s/.test(u.hostname))throw Error('请输入有效的公开游戏链接')
  return u.href
}
export function lookup(raw,library=games){
  const u=new URL(normalizeLink(raw))
  const key=u.pathname.replace(/\/index\.html?$/i,'').replace(/\/$/,'')
  if(/^(www\.)?perfectcity\.fun$/.test(u.hostname)&&!u.port){
    if(!key)return 'home'
    const g=games.find(x=>key==='/games/'+x.id)
    if(g)return g
  }
  return library.find(g=>g.url===u.href)
}
const styles=[
  [/stack|pile|balance|堆叠|平衡/i,'平衡','支撑处的变化','Compare the balance.'],
  [/rins|wash|clean|清洁|清洗/i,'清洁','清洁区域的边缘','Watch the surface.'],
  [/jump|platformer|跳跃|跑酷/i,'跳跃','角色起跳到着陆的轨迹','Watch the landing.'],
  [/puzzle|solve|match|merge|解谜|合成|消除/i,'益智','棋盘或谜题的局部变化','Look for the pattern.'],
  [/race|driv|speed|竞速|驾驶/i,'竞速','速度变化和行进路线','Watch the line.'],
  [/draw|design|paint|decorate|设计|绘画|创意/i,'创作','作品的细节','Look at the details.'],
  [/number|digit|math|数字|数学/i,'数字','数字变化的顺序','Watch the numbers.']
]
export function customGame({url,name,summary,action='',reveal='',rule='',beat='',ideas,source}){
  name=name.trim().slice(0,60);summary=summary.trim().slice(0,400)
  if(!name||!summary)throw Error('需要游戏名和玩法才能继续')
  const [,kind,subject,tip]=styles.find(a=>a[0].test(name+' '+summary))||[null,'试玩','操作发生前后的画面','Look at what changed.']
  const phrases=summary.split(/[。！？；]|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean)
  action=action.trim()||phrases[0].slice(0,110)
  reveal=reveal.trim()||phrases[1]?.slice(0,110)||'保留操作后的画面，等变化结束再切镜'
  const noun=name.slice(0,24)
  const themes=[
    ['猜猜下一步','What happens next?','先露出半秒结果，再倒回操作之前','Ready for the reveal?'],
    ['一镜到底挑战','One take. No cuts.','完整记录一次尝试，不剪掉失误','Try it in one take.'],
    ['最舒服的一秒','Stay for this moment.','挑出反馈最清楚的片段，原速播放并保留原声','Watch it again.'],
    ['和预想一样吗','Did you expect that?','先说出预期，再给出真实画面，避免虚构失败','Was that your guess?'],
    ['同一步，两种时机','Now or a little later?','把两次尝试对齐相同的起点，标注 A 和 B','Pick A or B.'],
    ['第一次怎么玩','Your first move.','用光标指出操作区域，完整演示第一步','Now try it.'],
    ['动手前后','Before and after.','保留同一个视角，交替显示操作前与操作后','Spot the change.'],
    ['暂停猜结果','Pause and make a guess.','在操作即将发生时停两秒，邀请观众预测结果','Time to check.'],
    ['细节慢放','Did you catch that?','先原速再慢放，第二次只看'+subject,'A closer look.'],
    ['休息时间玩什么','A tiny break with '+noun+'.','录一段从打开游戏到第一次反馈的完整体验','Take a little break.']
  ].map(([t,h,v,c])=>[noun+' · '+t,h,v,c])
  const isValid=Array.isArray(ideas)&&ideas.length===10&&ideas.every(a=>Array.isArray(a)&&a.length===4&&a.every(s=>typeof s==='string'&&s.length<=180&&s.trim()))&&new Set(ideas.map(a=>a[0])).size===10
  return {id:'web-'+encodeURIComponent(url),name,kind,summary,subject,action,reveal,url:normalizeLink(url),source,rule:rule||(/^[a-z]/i.test(action)&&action.length<55?action:'Watch the first move.'),beat:beat||tip,ask:'What would you try first?',ideas:isValid?ideas:themes}
}
const voices=[
  (g,h,r,p,c)=>[h,r,p,c],
  (g,h,r,p,c)=>[h,'Here’s the rule.',r,p,c],
  ()=>[],
  (g,h,r,p,c)=>[h,r,'But look what happened.',p],
  (g,h,r,p,c)=>[h,'Two tries, side by side.',r,p,c],
  (g,h,r,p,c)=>[h,'First, watch closely.',r,p,c],
  (g,h,r,p,c)=>[h,'Keep an eye on the same spot.',p,c],
  (g,h,r,p,c)=>[h,'Pause here.',p,c],
  (g,h,r,p,c)=>[h,r,'Let’s see that again.',p],
  (g,h,r,p,c)=>[h,'This is '+g.name+'.',r,p]
]
const mood=[
['在揭晓前留半秒静音，再接回游戏声','定格最容易被误判的一帧','把悬念留到最后一张'],
['用短促节拍衬托动作，保留判定音','画面中保留起始状态和挑战目标','展示实测结果，邀请观众接力'],
['关闭旁白和配乐，用游戏原声连起镜头','选干扰最少、主体最清楚的一帧','把最终画面与第一张对齐，方便循环'],
['先停一下，在反转处恢复原声','卡在看似顺利的那一刻','保留意外发生后的真实反应'],
['两次尝试的音量和速度保持一致','两张起点画面分别标 A 和 B','并列最终状态，让观众投票'],
['每个步骤保留一次操作音','用短标题写清第一步','最后一张给出完整操作顺序'],
['切换前后帧时用同一拍','固定机位，截取初始状态','同角度展示最终变化'],
['猜测时静音两秒，揭晓时放回原声','在悬念帧上放一个问号','最后一张揭晓结果'],
['原速保留原声，慢放部分降低音量','标出需要关注的画面区域','回到完整画面解释这个细节'],
['配轻快的低音量节拍，操作声在前','选一眼能看懂玩法的画面','展示游戏名和试玩地址']
]
export function plan(g,i,d=[15,20,12,15,20,15,12,15,20,15][i],custom){
  const [title,hook,brief,highlight]=g.ideas[i], [audio,first,last]=mood[i]
  const spans=[0,2,Math.round(d*.53),d-3,d]
  const closes=[g.ask,'Your turn!', 'One more round?', 'What would you do?', 'Which one wins?', 'Try it yourself.', 'See the difference?', 'Did you guess right?', 'Try it at full speed.', 'Play '+g.name+'.']
  const scenes=[
    [first+'。把焦点放在'+g.subject+'。',hook],
    [brief+'。'+(i===2?'保持画面连续。':'镜头跟随实际操作，'+g.action),i===2?highlight:g.rule],
    [(i===7?'结束定格，接回原速。':i===4?'并排保留两段实录。':'')+g.reveal,i===2?g.beat:highlight],
    [last+'。留出底部安全区，标明 '+g.name+' 和试玩入口。',closes[i]]
  ]
  let shots=scenes.map(([visual,caption],j)=>({start:spans[j],end:spans[j+1],visual,caption}))
  if(custom)shots=shots.map((s,j)=>({...s,...custom[j],start:s.start,end:s.end}))
  const [h,r,p,c]=shots.map(x=>x.caption), tag='#'+g.name.replace(/[^\p{L}\d]/gu,'').slice(0,32)
  const link=dest=>{const u=new URL(g.url);u.searchParams.set('utm_source',dest);u.searchParams.set('utm_medium','social');u.searchParams.set('utm_campaign','studio_'+(i+1));return u.href}
  const posts=[
    h+'\n'+p+' '+c+'\n\n'+g.name+' ↗ '+link('x'),
    h+' '+c+'\n'+g.name+' · '+r+'\n'+tag+' #BrowserGames #Gaming',
    (h+' | '+g.name).slice(0,96)+'\n\n'+r+' '+p+'\n'+c+'\nPlay → '+link('youtube')+'\n#Shorts '+tag,
    h+'\n\n'+p+' '+c+'\nSave '+g.name+' for a break.\n'+tag+' #IndieGames #Reels'
  ]
  const voice=voices[i](g,h,r,p,c).join(' ')
  return {i,title,voice,hook:h,angle:angles[i],duration:d,shots,audio,brief,posts,links:['x','tiktok','youtube','instagram'].map(link),slides:[[h,first+'。'+g.subject],[r,brief],[p,last+'。'+g.reveal],[c,g.name+' · '+new URL(g.url).hostname+'，引导试玩']]}
}
export function srt(p){
  const stamp=n=>'00:00:'+String(n).padStart(2,'0')+',000'
  return p.shots.map((s,j)=>(j+1)+'\n'+stamp(s.start)+' --> '+stamp(s.end)+'\n'+s.caption).join('\n\n')+'\n'
}
export function markdown(g,p){
  return ['# '+g.name+' · '+p.title, g.url, g.summary, p.angle+' / 9:16 / '+p.duration+' 秒','## 实录分镜', ...p.shots.map(s=>'**'+s.start+'–'+s.end+' s** '+s.visual+'  \n'+s.caption),'## 英文口播',p.voice||'本条只保留游戏原声。','声音建议 · '+p.audio,'## 四页图文 · 4:5',...p.slides.map(([h,t],j)=>(j+1)+'. **'+h+'** '+t),'## 发布文案', ...platforms.map((n,j)=>'### '+n+'\n\n'+p.posts[j]+'\n\n追踪链接 '+p.links[j])].join('\n\n')
}
