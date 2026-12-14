import {steps,groups,phase,capacity,economics,defaults} from './plan.js'
import {icon} from './icons.js'
const $=s=>document.querySelector(s)
const tabs={flow:'Walkthrough',numbers:'Economics',rollout:'90-day rollout',platform:'Platform roles'}
function openTab(){
 const id=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'flow'
 for(let t in tabs)$('#'+t).hidden=t!==id
 $('#tabs').innerHTML=Object.entries(tabs).map(([t,n])=>`<a class="${t===id?'current':''}" href="#${t}">${n}</a>`).join('')
 window.scrollTo(0,0)
}
window.onhashchange=openTab;openTab()
const saved='saat-hcm-pilot-1'
let state=JSON.parse(localStorage.getItem(saved)||'null')||{i:0,issues:[],hold:false}
const put=()=>localStorage.setItem(saved,JSON.stringify(state))
let peek=state.i
function draw(){
 const {i,issues,hold}=state,done=i===steps.length,preview=peek!==i,now=steps[peek],group=phase(peek)
 $('#flow').innerHTML=`<div class="flowgrid"><section class="card work">
 <div class="between"><span class="case">VN · 001 &nbsp; / &nbsp; Tân Thới Hiệp</span><button class="link" id="restart">Restart</button></div>
 <div class="meter">${steps.map((s,j)=>`<i class="${j<i?'complete':j===i?'nextup':''}"></i>`).join('')}</div>
 <div class="between"><small>${i} of ${steps.length} handoffs complete</small><small>${issues.length} exceptions resolved</small></div>
 ${now?`<div class="stageTitle"><span class="mark blue">${icon(['pin','users','doc','box','store','money'][group],26)}</span><div><div class="kicker">${preview?'PREVIEW':hold?'ON HOLD':groups[group].toUpperCase()} · ${peek+1} / ${steps.length}</div><h2>${now[2]}</h2></div></div>
 <div class="assignment"><b>${now[0]}</b><span>${now[1]}</span></div>
 <p class="instruction">${now[3]}</p>
 ${hold&&!preview||preview?`<div class="exception"><b>${now[5]}</b><p>${now[6]}</p></div>`:''}
 <div class="next"><small>Next responsibility</small><b>${steps[peek+1]?.[0]||'Review results with the owner'}</b></div>
 ${preview?'<button class="primary" id="resume">Return to current step</button>':hold?'<button class="primary" id="resolve">Simulate resolution</button>':`<button class="primary" id="advance">${now[4]}</button><button class="secondary" id="issue">Try an exception · ${now[5]}</button>`}
 <small>Sample workflow only. No messages, payments or changes to the agent pipeline.</small>`:`<h2>First site reviewed</h2><p>The customer has a support channel, the operator has a service schedule and finance has a record of the claim. Review every site in the group before expanding.</p><a class="primary" href="#rollout">Review expansion criteria</a>`}
 ${i?`<details><summary>Activity log</summary>${steps.slice(0,i).map((s,n)=>`<p><b>${n+1} · ${s[0]}</b><br>${issues.includes(n)?'Resolved · '+s[5]+'<br>':''}${s[4]}</p>`).join('')}</details>`:''}</section>
 <aside class="card"><h2>Who does what?</h2><small>Select a role to preview its handoff.</small>${groups.map((g,n)=>`<h3>${g}</h3>${steps.map((s,j)=>phase(j)===n?`<button class="jump ${peek===j?'current':''}" data-jump="${j}"><span>${i>j?icon('check',15):j+1}</span>${s[0]}</button>`:'').join('')}`).join('')}</aside></div>`
}
$('#flow').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const a=b.id
 if(b.dataset.jump!==undefined)peek=Number(b.dataset.jump)
 else if(a==='restart'){state={i:0,issues:[],hold:false};peek=0}
 else if(a==='resume')peek=state.i
 else if(a==='issue')state.hold=true
 else if(a==='resolve'){state.hold=false;state.issues.push(state.i);peek=++state.i}
 else if(a==='advance'&&peek===state.i&&!state.hold)peek=++state.i
 else return
 put();draw()
 if(window.scrollY>150)$('#tabs').scrollIntoView()
}
draw()
const titles={capital:'Upfront cost (₫)',litres:'Liters sold / day',price:'Retail price (₫/L)',variable:'Variable cost (₫/L)',fixed:'Fixed costs (₫/month)',months:'Desired payback (months)',target:'Active at day 30 / month',days:'Working days',convert:'Qualified to order (%)',live:'Order to day 30 (%)',agent:'Orders per agent / month',crew:'Installs per crew / day'}
let plan={...defaults}
const fmt=n=>Math.round(n).toLocaleString('en-US'),dong=n=>'₫'+fmt(n)
function inputs(){
 for(let [id,keys] of [['siteForm',Object.keys(plan).slice(0,6)],['growthForm',Object.keys(plan).slice(6)]]){
  let form=$('#'+id)
  form.innerHTML=keys.map(key=>`<label>${titles[key]}<input type="number" name="${key}" min="${['fixed','variable','litres'].includes(key)?0:1}" max="${({days:31,live:100,convert:100,months:240})[key]||1000000000}" required value="${plan[key]}"></label>`).join('')
  form.onsubmit=e=>e.preventDefault()
  form.oninput=()=>{for(let el of form.elements)plan[el.name]=Number(el.value);compute()}
 }
 compute()
}
const metric=(label,value)=>`<div class="pair"><span>${label}</span><b>${value}</b></div>`
function compute(){
 const x=economics(plan),y=capacity(plan)
 $('#siteResult').innerHTML=$('#siteForm').checkValidity()?`<div class="kicker">SIMPLE PAYBACK</div><h2>${x.payback?x.payback.toFixed(1)+' months':'No payback'}</h2>${metric('Monthly sales',dong(x.gross))+metric('Net operating cash',dong(x.net))+metric('Break-even volume',x.breakEven===null?'Unreachable':x.breakEven+' L/day')+metric('Volume for target',x.threshold===null?'Unreachable':x.threshold+' L/day')+metric('20 L fills per week',Math.ceil(plan.litres*7/20))}<button class="link" id="compare">Try ${plan.capital===42000000?'₫38M':'₫42M'} upfront</button>`:'Check the site inputs.'
 $('#growthResult').innerHTML=$('#growthForm').checkValidity()?`<div class="kicker">QUALIFIED OPPORTUNITIES / MONTH</div><h2>${fmt(y.qualified)}</h2>${metric('Signed orders',fmt(y.orders))+metric('Daily install capacity',fmt(y.daily))+metric('Sales agents',fmt(y.agents))+metric('Installation crews',fmt(y.teams))}`:'Use positive values and rates between 1% and 100%.'
}
inputs()
$('#numbers').onclick=e=>{
 if(e.target.dataset.vol)plan.litres=Number(e.target.dataset.vol)
 else if(e.target.id==='compare')plan.capital=plan.capital===42000000?38000000:42000000
 else if(e.target.id==='restore')plan={...defaults}
 else return
 inputs()
}
const rules=['All ten sites have host permission, quality clearance, payment verification and owner acceptance.','At least eight of ten meet their agreed payback volume over days 17–30. Count idle days as zero.','Each site is available at least 98% of scheduled hours in the last 14 days.','All paid orders have matched receipts and fulfillment or a documented resolution. No unresolved quality case.','Service team has spare capacity for the next 20 sites. SAAT contribution per installed machine is positive.']
$('#gates').innerHTML=rules.map(r=>`<label><input type="checkbox">${r}</label>`).join('')+'<div class="soft" role="status"></div>'
$('#gates').onchange=()=>{let n=document.querySelectorAll('#gates input:checked').length;$('#gates .soft').textContent=n+' / 5 · '+(n===5?'Ready for a manager to review the next 20 locations.':'Hold expansion until all criteria are met.')}
$('#gates').onchange()
const cards=(id,list)=>$('#'+id).innerHTML=list.map(([name,desc])=>`<div><b>${name}</b><p>${desc}</p></div>`).join('')
cards('roles',[
['Customer · SAAT User or guest','Find, pay, receive a receipt, report a problem or refer a location. See only public machine details and personal transactions.'],
['Referrer or site host · Invitation link','Introduce a willing owner and confirm site permission. See the referral outcome only. No access to retail revenue or private notes.'],
['Business owner · SAAT Business','Buy equipment, accept installation, assign operators, approve access and see their own business and payments. Retain one personal agent across businesses in a country.'],
['Sales agent · SAAT Agent','Respond, visit, quote and follow up. See assigned opportunities and authorized sales only. Request maintenance or sales material. Never approve personal compensation or change bank details.'],
['Sales lead · Admin portal','Handle unassigned requests, coverage, overdue work, duplicate referrals, pricing exceptions and team results. Only an authorized admin or sales manager sets earning rules and reviews claims.'],
['Finance · Admin portal','Verify equipment receipts, invoice status, settlement exceptions and approved claims. Keep approvals and payout execution separate.'],
['Dispatch and warehouse · Admin portal','Reserve stock, assign a serial and schedule field jobs according to zone and workload. Review proposed location changes.'],
['Installer and quality lead · Field app','Verify approved location, serial, test results and owner acceptance. A quality hold prevents activation until cleared by the responsible reviewer.'],
['Operator and maintainer · Field app','Use one job queue for routine checks, filter schedules, repairs and evidence of completion. Operators have site-level permissions. Technicians have access to assigned tasks.'],
['Customer support · Admin portal','Identify the purchase and machine from the receipt. Coordinate payment, quality or maintenance cases and communicate the outcome.'],
['Country lead · Admin portal','Compare active sites, conversion, owner outcomes, contribution per site, response times and field capacity by service zone. Only aggregated data is needed for group planning.']
])
cards('markets',[
['Vietnam · Reference market','Vietnamese and English • VND • Zalo and phone • VietQR with BIDV owner settlement proposed • No retail revenue split • Vietnam reporting.'],
['Cambodia','Khmer and English • KHR with USD only where eligible • Telegram and Facebook • KHQR and supported cash devices • Eligible owner splits through Asia Weiluy only.'],
['Laos','Lao and English • LAK • WhatsApp and phone • LaoQR • No retail revenue split.']
])
