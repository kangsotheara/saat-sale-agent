import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,create,review,inbox,quote,total,stats,finish,shift,today,routeRequest,deliver,nextSlot} from './web/model.js'
for(const k of ['KH','LA','VN']){
 test(k+' scopes active assignments and idempotent reviews',()=>{
  const db=seed(k),rows=db.rows.concat(seed(k==='KH'?'VN':'KH').rows),r=db.rows[0]
  assert.equal(inbox(k,rows).filter(r=>r.stage==='New').length,4)
  assert.equal(review(r),true)
  assert.equal(review(r),false)
  assert.equal(r.reviews.length,1)
  assert.equal(inbox(k,rows).filter(r=>r.stage==='New').length,3)
  assert(!inbox(k,rows).some(r=>r.closedAt))
 })
 test(k+' queues multiple businesses, excludes cancellations and reuses an assignment',()=>{
  const db=seed(k)
  const make=at=>{
   const r=create(k,{ownerId:'a',at,lines:[{p:'ice',qty:1}]})
   routeRequest(db,k,r);db.rows.push(r);return r
  }
  const r=make(1000),s=make(1200),t=make(1500)
  t.cancelled=true
  assert(!review(r))
  assert(!inbox(k,db.rows).includes(r))
  assert.equal(deliver(db,k,4999).length,0)
  assert.equal(deliver(db,k,5000).length,2)
  assert.equal(deliver(db,k,5500).length,0)
  assert(s.agent&&r.agent===s.agent)
  assert.equal(make(6000).agent,r.agent)
  assert(!t.agent)
 })
 test(k+' quote versions, expiry and single order conversion',()=>{
  const db=seed(k),r=db.rows[0],before=stats(db)
  const q={lines:[{p:'water',qty:2,price:1500},{p:'coffee',qty:1,price:1200}],delivery:80,discount:100,until:shift(today(),-1)}
  assert.equal(total(q),4180)
  assert(!quote(r,q))
  review(r)
  assert(!quote(r,{...q,discount:7000}))
  assert(quote(r,q))
  assert(!finish(r,true,'expired'))
  q.until=today();q.lines[0].qty=1
  assert(quote(r,q))
  assert.equal(r.quotes[1].lines[0].qty,2)
  assert.equal(r.lines[0].qty,2)
  assert(finish(r,true,'test'))
  assert(!finish(r,true,'retry'))
  assert.equal(stats(db).sales-before.sales,2680)
  assert.equal(stats(db).units-before.units,2)
  assert(!inbox(k,db.rows).includes(r))
 })
}
test('future appointment skips conflicts and rolls over after working hours',()=>{
 assert.equal(nextSlot('2026-12-14',['2026-12-14T10:30'],'2026-12-14T10:00'),'2026-12-14T11:00')
 assert.equal(nextSlot('2026-12-14',[],'2026-12-14T18:20'),'2026-12-15T09:00')
})
import {capacity,economics,defaults,steps} from './web/plan.js'
test('Vietnam site viability includes fixed and variable costs',()=>{
 const e=economics(defaults)
 assert.equal(e.gross,6000000)
 assert.equal(e.net,2800000)
 assert.equal(e.threshold,172)
 assert.equal(e.breakEven,84)
 assert.equal(economics({...defaults,variable:1000}).payback,null)
 assert.equal(economics({...defaults,variable:1000}).threshold,null)
 assert.equal(economics({...defaults,litres:500}).net,10000000)
 assert.equal(economics({...defaults,capital:42000000}).payback,15)
})
test('plan capacity rounds up at each stage',()=>{
 assert.deepEqual(capacity(defaults),{orders:556,qualified:2780,agents:56,teams:12,daily:23})
 assert.equal(steps.length,16)
 assert(steps.every(s=>s.length===7&&s.every(Boolean)))
})
import {course,storageKey,answer,units,progress} from './web/course.js'
for (const [country,lang,symbol,channel] of [['VN','vi','₫','Zalo'],['KH','km','៛','Telegram'],['LA','lo','₭','WhatsApp']]){
 test(country+' lessons and product guides have both languages',()=>{
  for(const code of ['en',lang]){
   const {labels,lessons,guides}=course(country,code)
   assert.equal(labels.length,36)
   assert.equal(lessons.length,7)
   assert(lessons.every(l=>l.length===8&&l.every(s=>s.trim()&&!s.includes('{'))))
   assert(lessons[0][2].includes(channel))
   assert(lessons[3][3].includes(symbol))
   assert.equal(guides.length,8)
   assert(guides.every(g=>[g.pitch,g.name,g.site,g.setup,g.value].every(Boolean)))
  }
 })
}
test('training progress is independent by country and agent',()=>{
 assert.notEqual(storageKey('VN'),storageKey('KH'))
 assert.notEqual(storageKey('VN','agent-2'),storageKey('VN','agent-1'))
})
test('wrong answer, retry, reload, out-of-order completion and review',()=>{
 let r=answer({},0,0)
 assert.equal(progress(r).done,0)
 assert.equal(progress(r).next,0)
 assert.equal(answer(r,0,1),r)
 delete r.contact.choice
 r=JSON.parse(JSON.stringify(answer(r,0,1)))
 assert.equal(progress(r).done,1)
 assert.equal(r.contact.attempts,2)
 assert.equal(progress(r).next,1)
 r=answer(r,4,2)
 assert.equal(progress(r).next,1)
 for(const [i,right] of [1,2,0,1,2,0,1].entries())r=answer(r,i,right)
 assert.equal(progress(r).complete,true)
 assert.equal(progress(r).done,units.length)
 delete r.contact.choice
 assert.equal(progress(answer(r,0,2)).complete,true)
})

import {initialLocale,localeControls,languagesForMarket,languageForMarket} from './web/locale.js'
import {markets as countries} from './web/model.js'
test('first visit and unavailable countries default to Vietnam in Vietnamese',()=>{
 for(const params of ['','market=invalid&lang=km']){
  assert.deepEqual(initialLocale(new URLSearchParams(params),'bad',()=>null),{market:'VN',lang:'vi'})
 }
})
for(const [market,local] of Object.entries({VN:'vi',KH:'km',LA:'lo'})){
 test(market+' uses the same two languages in the profile and Learning Center',()=>{
  assert.deepEqual(languagesForMarket(market),[local,'en'])
  assert.equal(languageForMarket(market,'unavailable'),local)
  const saved=new URLSearchParams('market='+market)
  assert.deepEqual(initialLocale(saved,'VN',k=>k===market?'en':null),{market,lang:'en'})
  for(const lang of [local,'en']){
   const query=new URLSearchParams({market,lang})
   assert.deepEqual(initialLocale(query,'KH',()=>null),{market,lang})
   for(const prefix of ['','class-']){
    const selectors=localeControls(market,lang,countries[market].lang,prefix).split('</select>')
    assert.match(selectors[0],new RegExp('value="'+market+'" selected'))
    assert.deepEqual(Array.from(selectors[1].matchAll(/value="(.*?)"/g),r=>r[1]),[local,'en'])
    assert.ok(selectors[1].includes('value="'+lang+'" selected'))
    assert.ok(selectors[1].includes(countries[market].lang))
   }
  }
 })
}

import {channels,conversations,initializeSales,findContact,socialLead,addMessage,waiting,statements,weekOf,statementCSV,earned} from './web/sales.js'
import {translate} from './web/sales-text.js'
for(const [k,network] of [['VN','Zalo'],['KH','Telegram'],['LA','WhatsApp']]){
 test(k+' logs social leads once, keeps ad source across channels and scopes duplicates',()=>{
  const db=seed(k)
  initializeSales(db,k);initializeSales(db,k)
  assert.deepEqual(channels(k),['Messenger','TikTok',network])
  const chats=conversations(db,k)
  assert.equal(chats.length,4)
  assert.equal(chats.filter(waiting).length,3)
  assert(chats[0].messages[0].at<chats[1].messages[0].at)
  const v={name:'Demo',source:'Facebook Ads',channel:'Messenger',handle:'@Test',product:'water',text:'Price?',campaign:'AD-1'}
  const r=socialLead(db,k,v)
  assert.equal(findContact(db,k,'Messenger','test'),r)
  assert.equal(socialLead(db,k,v),undefined)
  assert(!findContact(db,k,'TikTok','test'))
  assert(!addMessage(r,network,'hi',true))
  r.contacts[network]='test2'
  assert(addMessage(r,network,'thanks',true))
  assert.equal(r.stage,'Contacted')
  assert.equal(r.source,'Facebook Ads')
  assert(!waiting(r))
  assert(!addMessage(r,network,'  '))
  assert(addMessage(r,network,'second question'))
  assert(waiting(r))
  assert.equal(translate('en','switch',{channel:network}),'Can we continue on '+network+'?')
 })
 test(k+' weekly commissions include only confirmed orders once and never auto-pay',()=>{
  const db=seed(k)
  initializeSales(db,k)
  const w=statements(db,k)
  assert.equal(w[0].lines.length,3)
  assert.equal(w[0].amount,stats(db).commission)
  assert(!w[0].ref)
  assert(w[1].ref.startsWith('DEMO-'))
  const r=conversations(db,k)[0]
  const q={lines:[{p:'water',qty:2,price:1789}],delivery:10,discount:20,until:today()}
  quote(r,q);quote(r,{...q,discount:30})
  assert.equal(statements(db,k)[0].lines.length,3)
  assert(finish(r,true,'ok'))
  let batch=statements(db,k)[0]
  assert.equal(batch.lines.length,4)
  assert.equal(batch.lines.find(x=>x.id===r.id).amount,earned(k,3558,5))
  assert.equal(statementCSV(batch,k).split('\r\n').length,5)
  assert.equal(statements(db,k,shift(today(),7))[1].ref,undefined)
 })
}
test('Sunday cutoff uses local UTC+7 and carries across years',()=>{
 assert.equal(weekOf('2027-01-03'),'2026-12-28')
 const db=seed('VN')
 db.rows=db.rows.filter(r=>r.stage==='Won').slice(0,2)
 db.rows[0].closedAt=Date.parse('2027-01-03T16:59:59Z')
 db.rows[1].closedAt=Date.parse('2027-01-03T17:00:00Z')
 const [mon,sun]=statements(db,'VN','2027-01-04')
 assert.equal(sun.transfer,mon.start)
 assert.equal(mon.start,'2027-01-04')
 assert.equal(sun.lines.length,1)
 assert.equal(mon.lines.length,1)
})

import {startRecorder,validClip,waveform,voiceOf,durationLabel} from './web/voice.js'
import {samples} from './web/voice-samples.js'
import {voiceLabels} from './web/voice-text.js'
test('voice-only messages switch reply status and keep the channel and customer record',()=>{
 for(const k of ['VN','KH','LA']){
  const db=seed(k);initializeSales(db,k)
  const channel=channels(k)[2]
  const r=socialLead(db,k,{name:'Voice',handle:'@voice_test',source:'TikTok Ads',channel,product:'water',text:'',voice:samples.askPrice})
  assert(waiting(r))
  assert(voiceOf(r.messages[0]))
  assert(addMessage(r,channel,'',true,Date.now(),'',samples.sampleReply))
  assert(!waiting(r))
  assert.equal(r.stage,'Contacted')
  const saved=JSON.parse(JSON.stringify(r))
  assert.equal(saved.messages[1].voice.sample,'sampleReply')
  assert.equal(saved.messages[1].channel,channel)
  assert(!addMessage(r,'other','',true,Date.now(),'',samples.askPrice))
  assert(!addMessage(r,channel,''))
  assert.equal(saved.source,'TikTok Ads')
 }
})
test('voice samples, limits, language coverage and quiet audio',()=>{
 for(const lang of ['vi','km','lo','en'])for(const id of ['record','play','stop','send','upload','error','discard','transcript'])assert(voiceLabels(lang)(id))
 assert(validClip(100,120));assert(!validClip(0,30));assert(!validClip(11*1024*1024,3))
 assert(!validClip(100,121));assert(!validClip(100,0.01))
 assert.equal(durationLabel(119),'1:59')
 assert.equal(waveform(new Float32Array(100)).length,40)
 assert.equal(voiceOf({kind:'sample',text:'askPrice'}).duration,samples.askPrice.duration)
 assert.equal(voiceOf({kind:'',text:'askPrice'}),undefined)
})
test('recorder collects chunks in order and releases tracks on stop, discard, and error',async()=>{
 let released=false,clip,failed=false
 const stream={getTracks:()=>[{stop(){released=true}}]}
 class FakeRecorder{
  start(){this.state='recording'}
  stop(){this.state='inactive';this.ondataavailable({data:new Blob(['one'])});this.ondataavailable({data:new Blob(['two'])});this.onstop()}
 }
 const start=(Recorder=FakeRecorder)=>startRecorder(stream,data=>clip=data,()=>failed=true,Recorder)
 start()(false);assert.equal(await clip.text(),'onetwo');assert(released)
 released=false;clip=null
 start()(true);assert.equal(clip,null);assert(released)
 released=false
 assert.throws(()=>start(class extends FakeRecorder{start(){throw new Error('denied')}}))
 assert(released);assert(!failed)
})
