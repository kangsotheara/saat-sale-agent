import {markets,create,log,seller,clock,today,shift,price,total} from './model.js'
export const channels=k=>['Messenger','TikTok',markets[k].channel]
export const sources=['Facebook Ads','TikTok Ads','Direct']
export const last=r=>r.messages?.at(-1)
export const waiting=r=>!!last(r)&&!last(r).out
const unansweredSince=r=>r.messages[r.messages.findLastIndex(msg=>msg.out)+1]?.at
export const conversations=(db,k)=>db.rows.filter(r=>r.market===k&&r.agent===seller(k)&&last(r))
 .sort((a,b)=>Number(waiting(b))-Number(waiting(a))||(waiting(a)?unansweredSince(a)-unansweredSince(b):last(b).at-last(a).at))
export function findContact(db,k,channel,handle){
 const norm=x=>x.trim().toLowerCase().replace(/^@/,'').replace(/[\s()-]/g,'')
 const id=norm(handle)
 return id&&db.rows.find(r=>r.market===k&&r.agent===seller(k)&&r.contacts?.[channel]&&norm(r.contacts[channel])===id)
}
export function addMessage(r,channel,text,out=false,at=Date.now(),kind='',voice){
 if(!channels(r.market).includes(channel)||!r.contacts?.[channel]||(!voice&&!text.trim())||!r.agent)return false
 r.messages??=[]
 r.messages.push({at,channel,text:text.trim(),out,kind,...(voice?{voice}:{})})
 r.preferred=channel
 if(out){
  delete r.draft
  if(r.stage==='Reviewed')r.stage='Contacted'
 }
 log(r,(out?'↗ ':'↙ ')+channel+(voice?' · 🎙 '+Math.ceil(voice.duration)+'s':''),at)
 return true
}
export function socialLead(db,k,v,at=Date.now()){
 if(!channels(k).includes(v.channel)||!sources.includes(v.source)||!v.handle.trim()||(!v.voice&&!v.text.trim())||!v.name.trim())return
 if(findContact(db,k,v.channel,v.handle))return
 const r=create(k,{...v,at,phone:v.phone||'',business:v.business||'',area:v.area||'',lines:[{p:v.product,qty:1}],note:v.note||''})
 r.campaign=v.campaign||''
 r.contacts={[v.channel]:v.handle}
 addMessage(r,v.channel,v.text,false,at,v.kind,v.voice)
 db.rows.unshift(r)
 return r
}
export function weekOf(date){
 return shift(date,-((new Date(date+'T00:00Z').getUTCDay()+6)%7))
}
export function initializeSales(db,k,now=Date.now()){
 if(db.salesVersion)return
 db.salesVersion=1
 const m=markets[k],ch=channels(k)
 const people={VN:['Phạm Ngọc Linh','Bảo Trần','Lê Minh','Hà Vy'],KH:['Sokha Chea','Davy Heng','Vuthy Sim','Sophal Keo'],LA:['Nok Phan','Kham Vong','Sone Keo','Dao Sy']}[k]
 for(let i=0;i<4;i++){
  const at=now-[17,8,3,52][i]*60000,channel=ch[i%3],product=['water','ice','water','coffee'][i]
  const r=socialLead(db,k,{name:people[i],channel,source:sources[[0,1,0,2][i]],campaign:['WATER-01','ICE-03','WATER-02',''][i],area:m.areas[i]+', '+m.city,handle:'@demo_'+k.toLowerCase()+'_'+(i+1),product,text:['askPrice','askSite','askVisit','askCoffee'][i],kind:'sample'},at)
  if(!r)continue
  if(i===2){
   r.contacts.Messenger='@demo_m_'+k
   r.messages[0].channel='Messenger'
   r.messages[0].text='switch'
   r.history[0].text='↙ Messenger'
   addMessage(r,channel,'askVisit',false,at+60000,'sample')
  }
  if(i===3)addMessage(r,channel,'coffeeReply',true,at+60000,'sample')
 }
 // Static examples of reconciled transfers. Never infer payment from elapsed time.
 const start=weekOf(clock(now).slice(0,10))
 db.exampleTransfers=[1,2].map((n)=>({
  start:shift(start,-7*n),ref:'DEMO-'+k+'-'+shift(start,7-7*n).replaceAll('-',''),
  lines:(n===1?['water','coffee']:['ice','wash','water']).map((p,i)=>({ref:'DEMO-'+k+'-'+n+'0'+(i+1),product:p,base:price(k,p),rate:db.rate}))
 }))
}
export const earned=(k,amount,rate)=>{const scale=k==='KH'?100:1;return Math.round(amount*rate*scale/100)/scale}
export function statements(db,k,date=today()){
 const start=weekOf(date)
 const records=new Map([[start,[]]])
 for(const r of db.rows){
  if(r.market!==k||r.agent!==seller(k)||r.stage!=='Won'||!r.quotes[0]||r.cancelled)continue
  const day=clock(r.closedAt).slice(0,10),period=weekOf(day)
  if(day>date)continue
  if(!records.has(period))records.set(period,[])
  records.get(period).push({ref:r.quotes[0].id,day,id:r.id,name:r.name,base:total(r.quotes[0]),rate:r.commissionRate??db.rate})
 }
 const pending=Array.from(records,([start,lines])=>({start,lines}))
 return [...pending,...(db.exampleTransfers||[])].map(batch=>{
  const lines=batch.lines.map(x=>({...x,amount:earned(k,x.base,x.rate)}))
  return {...batch,lines,end:shift(batch.start,6),transfer:shift(batch.start,7),amount:lines.reduce((s,x)=>s+Math.round(x.amount*100),0)/100,base:lines.reduce((s,x)=>s+x.base,0)}
 }).sort((a,b)=>b.start.localeCompare(a.start))
}
export function statementCSV(batch,k){
 const rows=[['Market','Currency','Week start','Week end','Transfer date (planned if pending)','Status','Transfer reference','Order','Order total','Rate (%)','Commission']]
 for(const line of batch.lines)rows.push([k,markets[k].currency,batch.start,batch.end,batch.transfer,batch.ref?'Paid example':'Pending review',batch.ref||'',line.ref,line.base,line.rate,line.amount])
 return rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
