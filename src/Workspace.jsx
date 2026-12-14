import {useState,useEffect,useRef} from 'react'
import {House,ChartNoAxesCombined,ArrowUpRight,MessagesSquare,UsersRound,CalendarDays,LayoutGrid,Plus,Bell,ChevronDown,ChevronRight,GraduationCap,Wallet,Calculator,Boxes,FileText,MapPin,CalendarCheck2,PackageCheck,ArrowRight,Check,Clock3,CalendarPlus,Phone,CalendarClock,Store,TrendingUp} from 'lucide-react'
import {Avatar,Button,useAgent,Lead,date} from './ui'
import {City} from './City'
import {Conversation} from './inbox'
import {PagesInbox} from './PagesInbox'

const menu=[['home','Home',House],['inbox','Inbox',MessagesSquare],['pipeline','Pipeline',UsersRound],['schedule','Schedule',CalendarDays],['tools','Tools',LayoutGrid]]
const extras=[['commission','commission',Wallet],['performance','My performance',ChartNoAxesCombined],['learn','learn',GraduationCap],['tools','Tools',LayoutGrid]]
const work=[['quote','New quote',FileText,'blue'],['catalog','Product catalog',Boxes,'purple'],['roi','ROI calculator',Calculator,'green'],['owner','Owner preview',Store,'gold']]
const locale={vi:'vi-VN',en:'en-US',km:'km-KH',lo:'lo-LA'}
const calendar=(day,lang,opts)=>lang==='km'||lang==='lo'?date(day):new Date(day+'T12:00:00+07:00').toLocaleDateString(locale[lang],{...opts,timeZone:'Asia/Ho_Chi_Minh'})
const marketCodes=['VN','KH','LA']
const languages={VN:'Tiếng Việt',KH:'ខ្មែរ',LA:'ພາສາລາວ'}
const flags={VN:'🇻🇳',KH:'🇰🇭',LA:'🇱🇦'}
const words={
  inbox:['Inbox','Hộp thư','ប្រអប់សារ','ກ່ອງຂໍ້ຄວາມ'],
  orders:['This month’s sales','Doanh số tháng này','ការលក់ខែនេះ','ຍອດຂາຍເດືອນນີ້'],
  earnings:['Next transfer','Dự kiến chuyển','គ្រោងផ្ទេរ','ກຳນົດໂອນ'],
  follow:['Follow-ups','Cần theo dõi','ត្រូវតាមដាន','ຕ້ອງຕິດຕາມ'],
  agent:['Sales agent','Nhân viên kinh doanh','ភ្នាក់ងារលក់','ຕົວແທນຂາຍ']
}
const word=(s,key)=>words[key][['en','vi','km','lo'].indexOf(s.lang)]
function Brand(){
 return <a className="identity" href="#home"><img src="./logo.png" alt=""/><b>SAAT <span>Agent</span></b></a>
}
function Market(){
 const {s,t,save}=useAgent()
 const [open,set]=useState(false),root=useRef()
 useEffect(()=>{
   if(!open)return
   const dismiss=e=>{if(!root.current?.contains(e.target))set(false)}
   const escape=e=>{if(e.key==='Escape')set(false)}
   document.addEventListener('pointerdown',dismiss)
   document.addEventListener('keydown',escape)
   return ()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape)}
 },[open])
 return <div className="switcher" ref={root}>
 <button className="country" aria-expanded={open} aria-label={t('Country and language')} onClick={()=>set(!open)}>
 <span className="flag">{flags[s.k]}</span><b>{s.countries[s.k]}</b><span>{s.lang.toUpperCase()}</span><ChevronDown size={15}/></button>
 {open&&<div className="switchPanel">
 <small>{t('Demo country')}</small>
 {marketCodes.map(k=><button className={k===s.k?'chosen':''} key={k} onClick={()=>{save('market',{k},'home')}}>
 <span className="flag">{flags[k]}</span>{s.countries[k]}{k===s.k&&<Check size={17}/>}</button>)}
 <hr/><small>{t('Language')}</small>
 {[s.native,'en'].map(lang=><button className={lang===s.lang?'chosen':''} key={lang} onClick={()=>{save('market',{k:s.k,lang});set(false)}}>{lang==='en'?'English':languages[s.k]}{lang===s.lang&&<Check size={17}/>}</button>)}
 </div>}</div>
}
export function Nav({active,chat}){
 const {s,t,waiting,page}=useAgent()
 const current=extras.some(([p])=>p===page)?page:page==='guide'?'learn':active
 const entry=([key,label,Icon],mobile=false)=><a href={'#'+key} key={key} aria-current={(mobile?active:current)===key?'page':undefined}>
 <Icon size={mobile?22:20}/><span>{key==='learn'?s.labels[0]:key==='inbox'?word(s,'inbox'):t(label)}</span>
 {key==='inbox'&&waiting.length>0&&<em>{waiting.length}</em>}</a>
 return <>
 <aside className="rail">
  <Brand/>
  <div className="railLinks">{menu.slice(0,4).map(v=>entry(v))}<hr/>{extras.map(v=>entry(v))}</div>
  <div className="railFoot">
   <a href="#profile" aria-label={t('Agent profile')}><Avatar/><div><b>{s.m.agent}</b><small>{word(s,'agent')}</small></div><ChevronRight size={17}/></a>
  </div>
 </aside>
 {!chat&&<nav className="dock">{menu.map(v=>entry(v,true))}</nav>}
 </>
}
export function TopBar({chat}){
 const {s,t,page,waiting,fresh,due,messenger}=useAgent()
 if(chat)return null
 return <header className="appBar">
  <Brand/>
  {page==='home'?<Welcome/>:<a className="backHome" href="#home"><House size={16}/>{t('Home')}</a>}
  <Market/>
  <a href="#notifications" className="bell" aria-label={t('Notifications')}><Bell size={20}/>{(waiting.length+fresh.length+due.length)>0&&<i/>}</a>
  <a href="#profile" className="mobileProfile" aria-label={t('Agent profile')}><Avatar/></a>
  {page!=='new'&&!(messenger&&['inbox','incoming','integrations'].includes(page))&&<Button to="new" icon={Plus}>New lead</Button>}
 </header>
}
function Welcome(){
 const {s,t}=useAgent()
 return <div className="welcome">
 <h1>{t('Hello, '+s.m.first+'!')} <span aria-hidden="true">👋</span></h1>
 <small><MapPin size={14}/>{s.k==='VN'?s.lang==='vi'?'TP. Hồ Chí Minh':'Ho Chi Minh City':s.m.city}<i/>{calendar(s.day,s.lang,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</small>
 </div>
}
function SalesBanner(){
 const {s,t,money}=useAgent(),a=s.stats
 return <a href="#performance" className="salesBanner">
  <City market={s.k}/>
  <span className="label"><TrendingUp size={19}/>{word(s,'orders')}</span>
  <strong>{money(a.sales)}</strong>
  <div className="goal">
   <span>{t('Target')} · {money(s.goal)}</span><b>{a.progress}%</b>
   <div><i style={{width:Math.max(0,Math.min(100,a.progress))+'%'}}/></div>
  </div>
 </a>
}
function Earnings(){
 const {s,t,money}=useAgent(),w=s.statements[0]
 return <a className="earnings" href="#commission">
 <span className="label"><Wallet size={18}/>{t('weekly')}</span>
 <strong>{money(w.amount)}</strong>
 <img src="./wallet.svg" alt=""/>
 <span className="transfer"><CalendarCheck2 size={16}/><span>{word(s,'earnings')}<b>{calendar(w.transfer,s.lang,{day:'numeric',month:'short',year:'numeric'})}</b></span></span>
 <span className="lift"><ArrowUpRight size={17}/></span>
 </a>
}
function Numbers(){
 const {s,t,due}=useAgent()
 const list=[['Open leads',s.stats.open,UsersRound,'blue','pipeline'],['Units ordered',s.stats.units,Boxes,'purple','performance'],['Units installed',s.stats.installed,PackageCheck,'green','performance'],[word(s,'follow'),due.length,CalendarClock,'gold','schedule']]
 return <div className="numbers">{list.map(([label,n,Icon,color,to])=><a key={label} href={'#'+to}>
 <span className={'mark '+color}><Icon size={22}/></span><div><small>{t(label)}</small><b>{n}</b></div><ChevronRight className="statLink" size={17}/></a>)}</div>
}
function Focus(){
 const {s,t,waiting,fresh,messenger}=useAgent()
 const [tab,set]=useState(messenger||waiting.length||!fresh.length?'needs':'owner')
 const show=tab==='needs',rows=show?waiting:fresh
 return <section className="pane focus">
 <div className="paneHeading"><h2>{word(s,'inbox')}</h2><a href={show?'#inbox':'#owners'}>{t('View all')}<ArrowRight size={16}/></a></div>
 <div className="queueTabs">{[['needs',waiting.length],['owner',fresh.length]].map(([k,n])=><button key={k} aria-pressed={tab===k} onClick={()=>set(k)}>{messenger&&k==='needs'?<>Messenger<b className="liveLabel">LIVE</b></>:<>{t(k)}<b>{n}</b></>}</button>)}</div>
 {messenger&&show?<PagesInbox view="preview"/>:<div className="queue">
  {rows.slice(0,3).map(r=>show?<Conversation key={r.id} r={r}/>:<Lead key={r.id} r={r}/>)}
  {!rows.length&&<div className="cleared"><Check/>{t(show?'All caught up':'All requests reviewed.')}</div>}
 </div>}
 </section>
}
export function Visit({a,dayLabel=false}){
 const {s,t}=useAgent()
 const [Icon,color]=({Call:[Phone,'blue'],'Site visit':[MapPin,'purple'],'Quote follow-up':[FileText,'gold'],Installation:[PackageCheck,'green']})[a.type]||[UsersRound,'green']
 return <a className="visit" href={'#task/'+a.lead.id+'/'+a.id}>
 <time>{a.when.slice(11)}{dayLabel&&<small>{date(a.when).slice(0,5)}</small>}</time>
 <span className={'mark '+color}><Icon size={18}/></span>
 <span className="visitName"><b>{t(a.type)}</b><small>{a.lead.name}</small></span>
 {a.done?<Check className="green" size={17}/>:a.when<s.now?<span className="late" aria-label={t('Past due')} title={t('Past due')}><Clock3 size={14}/><span>{t('Past due')}</span></span>:<ChevronRight className="arrow" size={16}/>}
 </a>
}
function Agenda(){
 const {t,s,due}=useAgent()
 const today=due.filter(a=>a.when.startsWith(s.day))
 const previous=due.length-today.length
 return <section className="pane agenda">
  <div className="paneHeading"><h2>{t('Today’s schedule')}</h2><a href="#schedule">{t('View all')}<ArrowRight size={16}/></a></div>
  <div className="agendaRows">
    {previous>0&&<a className="overdue" href="#schedule"><Clock3 size={16}/>{t('Past due')} · {previous}<ChevronRight size={15}/></a>}
    {today.slice(0,5).map(a=><Visit key={a.id} a={a}/>)}
    {!due.length&&<div className="cleared"><Check/>{t('All caught up')}<Button icon={CalendarPlus} to="task" kind="soft">Add task</Button></div>}
  </div>
 </section>
}
export function Home(){
 const {t,s}=useAgent()
 return <>
 <div className="mobileTitle"><Welcome/><Button to="new" icon={Plus}>New lead</Button></div>
 <div className="dashboard">
  <SalesBanner/><Earnings/><Numbers/><Focus/><Agenda/>
  <a className="courseStrip" href="#learn"><img src="./academy.svg" alt=""/><div><h2>{s.labels[0]}</h2><small>{s.progress.done} / {s.units.length} · {s.labels[35]}</small></div><ArrowRight size={20}/></a>
  <section className="pane shortcutBar">
   <h2>{t('Quick tools')}</h2><div>{work.map(([p,label,Icon,c])=><a key={p} href={'#'+p}><Icon size={20} className={c}/>{t(label)}</a>)}</div>
  </section>
 </div></>
}
