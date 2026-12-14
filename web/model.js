import {products} from './products.js'
export const markets={
 KH:{country:'Cambodia',agent:'Sreyneang Lim',first:'Sreyneang',avatar:0,lang:'ខ្មែរ',currency:'USD',channel:'Telegram',prefix:'+855 00',city:'Phnom Penh',areas:['Toul Kork','Sen Sok','Chamkar Mon','Boeung Keng Kang','Daun Penh','Chroy Changvar','Meanchey','Russey Keo'],names:['Sok Dara','Chan Sopheak','Keo Sreypov','Lim Vannak','Kim Sophea','Long Visal','Chea Bopha','Heng Rithy','Pen Sovan','Mao Sreyneat','Sok Piseth','Seng Ratha']},
 VN:{country:'Vietnam',agent:'Minh Anh Nguyễn',first:'Minh Anh',avatar:2,lang:'Tiếng Việt',currency:'VND',channel:'Zalo',prefix:'+84 00',city:'HCMC',areas:['Tân Bình','Bình Thạnh','Thủ Đức','Gò Vấp','Quận 12','Quận 1','Quận 3','Quận 7'],names:['Nguyễn Văn An','Trần Minh Thư','Lê Quốc Huy','Bùi Thanh Hà','Vũ Lan Anh','Ngô Khánh','Đỗ Thảo','Mai Tấn Phát','Nguyễn Duy','Bùi Mai Chi','Lê Thanh Tâm','Phạm Bình']},
 LA:{country:'Laos',agent:'Mali Phomma',first:'Mali',avatar:4,lang:'ພາສາລາວ',currency:'LAK',channel:'WhatsApp',prefix:'+856 00',city:'Vientiane',areas:['Chanthabouly','Sikhottabong','Xaysetha','Sisattanak','Naxaythong','Xaythany','Hadxaifong','Sangthong'],names:['Kham Phan','Noy Keo','Seng Souk','Phet Kham','Vanh Say','Mali Chan','Vilay In','Khamla Vong','Anou Phom','Seng Lee','Kham Vieng','Noy Dao']}
}
export const unit={KH:1,VN:25000,LA:22000}
export const prices={water:1500,ice:2500,coffee:1200,wash:1800,dryer:1600,detergent:650,ev:1300,snack:1400,noodle:800,mini:480,condom:350,bay:2100,vacuum:570,pump:2400,gate:900,powerMeter:60,waterMeter:50}
export const names={...Object.fromEntries(Object.entries(products).map(([id,p])=>[id,p.name[0]])),wash:'Washing machine',ev:'EV charger',dryer:'Dryer',snack:'Snack vending',mini:'Mini vending',noodle:'Noodle locker',condom:'Condom vending',bay:'Car wash bay',vacuum:'Vacuum station',pump:'Fuel pump',gate:'Parking gate'}
export const price=(k,p)=>k==='VN'&&p==='water'?38000000:prices[p]*unit[k]
export const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
export const clock=(ms=Date.now())=>new Date(ms+7*3600000).toISOString().slice(0,16)
export const today=()=>clock().slice(0,10)
export const cash=(k,v)=>new Intl.NumberFormat('en-US',{style:'currency',currency:markets[k].currency,maximumFractionDigits:k==='KH'&&v%1?2:0}).format(v).replace('LAK','₭')
export const total=q=>q.lines.reduce((a,l)=>a+l.qty*l.price,0)-q.discount+q.delivery
export const count=lines=>lines.reduce((a,l)=>a+l.qty,0)
export const stages=['New','Reviewed','Contacted','Quoted','Won','Lost']
export const active=r=>r.stage!=='Won'&&r.stage!=='Lost'
export const seller=k=>k.toLowerCase()+'-sales-0'
export function create(k,{name,phone,area,business,lines,note,source='SAAT Business',at=Date.now(),ownerId=crypto.randomUUID()}){
 const stage=source==='SAAT Business'?'New':'Reviewed'
 return {id:crypto.randomUUID(),ownerId,agent:seller(k),market:k,source,name,phone,area,business,lines,note,at,stage,history:[{at,text:stage==='New'?'Consultation received from SAAT Business':'Lead added by '+markets[k].agent}],reviews:[],tasks:[],quotes:[]}
}
export const inbox=(k,rows)=>rows.filter(r=>r.market===k&&r.agent===seller(k)&&r.source==='SAAT Business'&&active(r))
export function log(r,text,at=Date.now()){r.history.unshift({text,at})}
export function review(r,at=Date.now()){
 if(!r.agent||r.stage!=='New')return false
 r.stage='Reviewed';r.reviews.push({agent:r.agent,at});log(r,'Reviewed by '+markets[r.market].agent,at);return true
}
export function quote(r,q,at=Date.now()){
 if(!r.agent||!active(r)||r.stage==='New'||!q.lines.length||!Number.isSafeInteger(total(q))||total(q)<=0||q.lines.some(l=>!Number.isInteger(l.qty)||l.qty<1||l.qty>100||l.price<1)||q.discount<0||q.delivery<0||q.discount>=total(q)+q.discount-q.delivery)return false
 r.quotes.unshift({...structuredClone(q),at,id:'Q-'+r.id.slice(0,5).toUpperCase()+'-'+(r.quotes.length+1)})
 r.stage='Quoted';log(r,'Quote saved · '+cash(r.market,total(q)),at);return true
}
export function finish(r,won,note,at=Date.now()){
 if(!r.agent||!active(r)||r.stage==='New'||(won&&(!r.quotes.length||r.quotes[0].until<clock(at).slice(0,10))))return false
 r.stage=won?'Won':'Lost';r.closedAt=at;r.tasks.forEach(t=>{if(!t.done)t.cancelled=true})
 if(won)r.order='Confirmed'
 log(r,(won?'Order confirmed':'Lead closed')+' · '+note,at);return true
}
export function stats(db,day=today()){
 let won=db.rows.filter(r=>r.stage==='Won'&&clock(r.closedAt).slice(0,7)===day.slice(0,7)),sales=won.reduce((a,r)=>a+total(r.quotes[0]),0)
 return {won,sales,units:won.reduce((a,r)=>a+count(r.quotes[0].lines),0),commission:Math.round(sales*db.rate)/100,progress:Math.round(sales/db.goal*100),open:db.rows.filter(r=>r.agent&&active(r)).length}
}
export function seed(k){
 const m=markets[k],d=today(),now=Date.now()
 const bundle=[{water:2},{ice:1},{wash:3,dryer:2,detergent:1},{coffee:2},{water:1},{ice:2},{coffee:1},{ev:2},{wash:2},{water:6},{wash:3},{coffee:3}]
 const note=['I have space at two apartment entrances. Can you check both sites and quote installation?','Is delivery available before the weekend? We have a busy grocery store.','We are planning a self-service laundry. Please check the space needed for the full setup.','Looking for coffee machines for two office lobbies. Please include the installation cost.','Call about a water station for our shop.','Please check drainage and access at the market entrance.','We would like to discuss the quote for our café.','Meet at the parking entrance to discuss two chargers.','Confirm space and delivery.']
 const rows=bundle.map((b,i)=>{
  let at=now-[5,18,42,80,220,340,420,510,610,720,920,1160][i]*60000
  const lines=Object.entries(b).map(([p,qty])=>({p,qty}))
  const r=create(k,{name:m.names[i],phone:m.prefix+' 000 '+(101+i),area:m.areas[i%8]+', '+m.city,business:['Dara Mart','Fresh Market','Clean & Dry','Office Café','Corner Store','Central Market','Café 28','City Parking','Blue Laundry','Sunrise Apartments','City Wash','Brew House'][i],lines,note:note[i]||'Installation included.',at,source:i===7?'Referral':'SAAT Business'})
  if(i>=4)review(r,at+30000)
  if(i>=5){r.stage='Contacted';log(r,'Spoke with owner about site requirements',at+60000)}
  if(i===6||i>=9)quote(r,{lines:lines.map(l=>({...l,price:price(k,l.p)})),discount:0,delivery:0,until:shift(d,7),terms:'Delivery to the location shown.'},at+90000)
  if(i>=9){finish(r,true,'Customer accepted quote',Math.max(at+120000,Date.parse(d+'T00:00:00+07:00')));if(i===9)r.order='Installed'}
  if(i>=4&&i<=8){
   const j=i-4,type=['Call','Site visit','Quote follow-up','Meeting','Site visit'][j],when=(i===8?shift(d,1):d)+'T'+['09:00','10:30','13:00','15:30','11:00'][j]
   r.tasks.push({id:crypto.randomUUID(),when,type,note:r.note})
   log(r,type+' scheduled · '+when.replace('T',' '),at+125000)
  }
  return r
 })
 return {rows,goal:24000*unit[k],rate:5}
}
export function routeRequest(db,k,r){
 const match=db.rows.find(a=>a.ownerId===r.ownerId && a.market===k && a.source==='SAAT Business' && !a.cancelled)
 if(match?.agent===seller(k))return
 r.agent=null
 r.assignAt=match?.assignAt??r.at+4000
 r.history=[{at:r.at,text:'Owner requested an agent'}]
}
export function deliver(db,k,at=Date.now()){
 const pending=db.rows.filter(r=>r.market===k && r.source==='SAAT Business' && !r.agent && r.stage==='New' && !r.cancelled && r.assignAt<=at)
 for(const r of pending){
  r.agent=seller(k)
  log(r,'Consultation assigned to '+markets[k].agent,r.assignAt)
 }
 return pending
}
export function nextSlot(from,blocked,now=clock()){
 let d=from<now.slice(0,10)?now.slice(0,10):from
 for(;;d=shift(d,1)){
  for(let minutes=540;minutes<1080;minutes+=30){
   const slot=d+'T'+String(Math.floor(minutes/60)).padStart(2,'0')+(minutes%60?':30':':00')
   if(slot>now&&!blocked.includes(slot))return slot
  }
 }
}
