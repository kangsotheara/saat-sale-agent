import {samples} from './voice-samples.js'
export const durationLabel=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds)%60).padStart(2,'0')
export const voiceOf=msg=>msg.voice||(msg.kind==='sample'?samples[msg.text]:undefined)
export function waveform(data){
 const peaks=Array.from({length:40},(_,i)=>{
  let max=0
  const to=Math.floor(data.length*(i+1)/40)
  for(let j=Math.floor(data.length*i/40);j<to;j++)max=Math.max(max,Math.abs(data[j]))
  return max
 })
 const high=Math.max(.001,...peaks)
 return peaks.map(p=>Math.max(8,Math.round(100*Math.sqrt(p/high))))
}
export const validClip=(size,duration)=>size>0&&size<=10*1024*1024&&duration>=.2&&duration<=120.1

// Keep binary recordings out of the JSON lead database. No cloud upload.
export function audioDB(operation,key,value){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('saat-agent-voice',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('clips')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result
   const tx=db.transaction('clips',operation==='get'?'readonly':'readwrite')
   const store=tx.objectStore('clips')
   const action=operation==='put'?store.put(value,key):store[operation](key)
   tx.oncomplete=()=>{db.close();resolve(action.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
export async function persistClip(clip,k){
 if(!clip.blob)return clip
 const key=k+'-'+crypto.randomUUID()
 await audioDB('put',key,clip.blob)
 return {key,duration:clip.duration,bars:clip.bars}
}
export const clearClips=k=>audioDB('delete',IDBKeyRange.bound(k+'-',k+'-\uffff'))
export const removeClip=clip=>clip?.key?audioDB('delete',clip.key):Promise.resolve()
export function startRecorder(stream,onFinish,onError,Recorder=MediaRecorder){
 const chunks=[]
 const mimeType=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(type=>Recorder.isTypeSupported?.(type))
 const release=()=>stream.getTracks().forEach(track=>track.stop())
 let recorder,cancelled=false
 try{
  recorder=new Recorder(stream,mimeType?{mimeType}:{})
  recorder.ondataavailable=e=>{if(!cancelled&&e.data.size)chunks.push(e.data)}
  recorder.onerror=()=>{release();if(!cancelled)onError();cancelled=true}
  recorder.onstop=()=>{
   release()
   if(!cancelled)onFinish(new Blob(chunks,{type:recorder.mimeType||chunks[0]?.type||mimeType}))
  }
  recorder.start()
 }catch(e){release();throw e}
 return discard=>{
  if(discard)cancelled=true
  if(recorder.state!=='inactive')recorder.stop()
  release()
 }
}
export async function analyze(blob){
 if(!blob.size||blob.size>10*1024*1024)throw new Error()
 const context=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000})
 try{
  const decoded=await context.decodeAudioData(await blob.arrayBuffer())
  if(!validClip(blob.size,decoded.duration))throw new Error()
  return {blob,duration:decoded.duration,bars:waveform(decoded.getChannelData(0))}
 }finally{await context.close()}
}
