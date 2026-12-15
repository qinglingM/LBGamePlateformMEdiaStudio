export function saveFile(data,name,type='text/plain;charset=utf-8'){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}))
  link.download=name;document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),45000)
}
export function getVideo(file){
  return new Promise((resolve,reject)=>{
    const v=document.createElement('video')
    v.preload='auto';v.playsInline=true;v.muted=true;v.src=URL.createObjectURL(file)
    v.onloadeddata=()=>resolve(v)
    v.onerror=()=>{URL.revokeObjectURL(v.src);reject(Error('读取视频失败。请用浏览器可播放的 MP4 或 WebM。'))}
  })
}
export function seek(v,time){
  if(Math.abs(v.currentTime-time)<.015&&v.readyState>=2)return Promise.resolve()
  return new Promise((resolve,reject)=>{
    let timer=setTimeout(()=>{v.onseeked=null;reject(Error('读帧失败，请换一个视频片段'))},6000)
    v.onseeked=()=>{clearTimeout(timer);resolve()};v.currentTime=time
  })
}
function drawFrame(ctx,v,width,height,mode){
  const w=v.videoWidth,h=v.videoHeight
  function put(k){ctx.drawImage(v,(width-w*k)/2,(height-h*k)/2,w*k,h*k)}
  const full=Math.max(width/w,height/h)
  ctx.save()
  if(mode!=='fill'){
    ctx.fillStyle='#151426';ctx.fillRect(0,0,width,height)
    ctx.filter='blur(30px) brightness(0.5)';put(full*1.15);ctx.filter='none'
    put(Math.min(width/w,height/h))
  }else put(full)
  ctx.restore()
}
function paintCaption(ctx,text,w,y,size=44){
  ctx.save()
  ctx.textAlign='center';ctx.fillStyle='white';ctx.lineJoin='round'
  let lines=[]
  do{
    ctx.font='900 '+size+'px Arial, sans-serif';lines=['']
    for(const token of text.match(/[a-zA-Z0-9’'-]+|./gu)||[]){
      let n=lines.length-1
      if(lines[n]&&ctx.measureText(lines[n]+token).width>w*.85)lines.push(token.trimStart())
      else lines[n]+=token
    }
    size-=2
  }while(size>16&&(lines.length>3||lines.some(x=>ctx.measureText(x).width>w*.92)))
  const top=y-(lines.length-1)*size*.6
  ctx.lineWidth=size*.16;ctx.strokeStyle='rgba(10,8,25,.9)'
  for(let [i,l] of lines.entries()){
    const cy=top+i*size*1.24
    ctx.strokeText(l,w/2,cy,w*.92);ctx.fillText(l,w/2,cy,w*.92)
  }
  ctx.restore()
}
export async function exportFrame(v,p,j,offset,mode,name){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1350
  const s=p.shots[j],ctx=canvas.getContext('2d')
  const time=offset+(s.start+s.end)/2
  if(time>=v.duration)throw Error('这一页需要更长的录屏。')
  await seek(v,time)
  drawFrame(ctx,v,1080,1350,mode)
  paintCaption(ctx,s.caption,1080,1090,70)
  canvas.toBlob(b=>b&&saveFile(b,name+'-'+(j+1)+'.png'),'image/png')
}
export async function exportClip(v,p,offset,mode,name,onProgress,signal){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error('当前浏览器无法导出，请用桌面版 Chrome。')
  if(v.duration<offset+p.duration-.04)throw Error('录屏长度不足，请缩短脚本或调早截取起点。')
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280
  const ctx=canvas.getContext('2d',{alpha:false})
  const mime=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))
  if(!mime)throw Error('当前浏览器没有可用的视频编码器。')
  const stream=canvas.captureStream(30)
  let ac,src,rec,raf,timer
  const chunks=[]
  try{
    if(window.AudioContext){
      ac=new AudioContext();await ac.resume()
      src=ac.createMediaElementSource(v);const sink=ac.createMediaStreamDestination()
      src.connect(sink);sink.stream.getAudioTracks().forEach(t=>stream.addTrack(t));v.muted=false
    }
    await seek(v,offset)
    const render=()=>{
      const t=Math.max(0,v.currentTime-offset)
      drawFrame(ctx,v,720,1280,mode)
      const shot=p.shots.find(s=>t<s.end)||p.shots.at(-1)
      paintCaption(ctx,shot.caption,720,995)
      onProgress(Math.min(100,Math.round(t/p.duration*100)))
    }
    render()
    rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5500000})
    const done=new Promise((resolve,reject)=>{
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      rec.onerror=()=>reject(Error('编码失败，请换用 Chrome。'))
      rec.onstop=resolve
      const stop=()=>{if(rec.state==='recording')rec.stop()}
      const loop=()=>{
        render()
        if(v.ended||v.currentTime-offset>=p.duration||signal.aborted)return stop()
        raf=requestAnimationFrame(loop)
      }
      signal.addEventListener('abort',stop,{once:true})
      timer=setTimeout(()=>{stop()},(p.duration+10)*1000)
      rec.start(500);v.play().then(loop).catch(reject)
    })
    await done
    if(signal.aborted)return
    if(!chunks.length||v.currentTime-offset<p.duration-.2)throw Error('录制被中断。导出时请保持当前窗口可见。')
    saveFile(new Blob(chunks,{type:mime}),name+(mime.includes('mp4')?'.mp4':'.webm'))
  }finally{
    cancelAnimationFrame(raf);clearTimeout(timer);v.pause()
    if(rec?.state==='recording')rec.stop()
    stream.getTracks().forEach(t=>t.stop());src?.disconnect();if(ac)await ac.close()
  }
}
