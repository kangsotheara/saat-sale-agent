import {durationLabel,analyze} from "../web/voice";
import { useState, useRef, useEffect } from "react";
import { Reply, Phone, ArrowLeft, ContactRound, MessageSquarePlus, Mic, Trash2, Play, Pause, Paperclip, Copy, Send, Square, CheckCheck, Headphones } from "lucide-react";
import { useAgent, Button, Person, Row, Lead, Field, Find, Header, Tabs, Section, stamp, matches, fields } from "./ui";
import { audio, position, run } from "../web/bridge";

export function ChannelIcon({channel}){
  if(channel==='Messenger')return <svg className="channelIcon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="msgr" x1="0" x2=".7" y1="1" y2="0"><stop stopColor="#00befb"/><stop offset=".53" stopColor="#4945ff"/><stop offset=".82" stopColor="#ae40fa"/><stop offset="1" stopColor="#fe638a"/></linearGradient></defs>
  <path d="M12 1a11 10.5 0 0 0-8 17.8l.3 3.9 4.1-1.5A11 10.5 0 1 0 12 1" fill="url(#msgr)"/><path d="m4.5 14.8 5.1-5.6q.8-.8 1.6-.2l3 2.2 5.2-2.9-5 5.6q-.8.8-1.6.2l-3-2.2Z" fill="white"/></svg>
  if(channel==='TikTok')return <svg className="channelIcon" viewBox="0 0 24 24" aria-hidden="true"><circle r="12" cx="12" cy="12" fill="#10131b"/>{['#00f2ea','#ff2059','#fff'].map((c,i)=><path key={i} transform={['translate(-.7 -.5)','translate(.7 .5)',''][i]} d="M12 4h3q.8 4 4 4v3q-2 0-4-1.5v5.2A5 5 0 1 1 10.5 10v3a2.1 2.1 0 1 0 1.5 2Z" fill={c}/>)}</svg>
  if(channel==='Zalo')return <span className="channelIcon zalo">Zalo</span>
  return <span className={'channelIcon '+channel}>{channel==='Telegram'?<Send size={12}/>:<Phone size={12}/>}</span>
}
export function Conversation({r}){
  const {t,s}=useAgent(),msg=r.messages.at(-1)
  const url='#inbox/'+r.id
  const iconIndex=s.rows.filter(x=>x.messages.length&&x.messages[0].kind==='sample').findIndex(x=>x.id===r.id)
  const index={VN:[0,3,5,4],KH:[2,4,3,1],LA:[2,5,1,0]}[s.k][iconIndex]
  return <div className="conversation">
    <a className="face" href={url} aria-label={r.name}>
     {r.picture?<img className="avatar" alt="" src={"/api/media/"+r.picture.id}/>:index==null?<Person r={r}/>:<span className="avatar" style={{backgroundPosition:index%3*50+'% '+Math.floor(index/3)*100+'%'}}/>}
     <ChannelIcon channel={msg.channel}/>
    </a>
    <a className="who" href={url}><b>{r.name}</b><small>{msg.channel} · {r.source==='Direct'?t('direct'):r.source}</small></a>
    <div className="preview">
      {msg.voice?<Player voice={msg.voice}/>:<a href={url}>{msg.body||msg.media?.[0]?.kind}</a>}
    </div>
    <a href={url} className="messageTime">{stamp(msg.at)}{r.unread?<b className="newCount">{r.unread}</b>:r.waiting?<i/>:<CheckCheck size={15}/>}</a>
    <a href={url} className="reply" aria-label={t('reply')+' · '+r.name}><Reply size={17}/><span>{t('reply')}</span></a>
  </div>
}

export const ChatRow = Conversation
export function Inbox() {
  const { s, page, t, find, fresh, name } = useAgent();
  const [q, query] = useState(""), [filter, set] = useState("All"), [channel, choose] = useState("");
  const owner = page === "owners";
  const list = (owner ? s.rows.filter((r) => r.agent && r.active && r.source === "SAAT Business") : s.chats.map(find)).filter((r) => (matches(r, q) || r.lines.some((l) => name(l.p).toLowerCase().includes(q.toLowerCase()))) && (!channel || r.contacts[channel]) && (filter === "All" || r.waiting === (filter === "needs")));
  return <>
 {owner ? <Header title="owner" back="inbox" /> : <Section title="social" action="add" to={s.live?null:"incoming"} />}
 {!s.live && <div className="pair inboxSwitch">
   <Button to="inbox" kind={owner ? "soft" : ""}>chats</Button>
   <Button to="owners" kind={owner ? "" : "soft"}>{t("owner") + " (" + fresh.length + ")"}</Button>
 </div>}
 <Find value={q} set={query} hint={owner ? "Search" : "find"} />
 {!owner && <>
   <Tabs list={["All", "needs", "answered"]} value={filter} onChange={set} />
   {!s.live && <><Tabs list={s.channels} value={channel} onChange={(v) => choose(channel === v ? "" : v)} />
   <small>{t("first")}</small></>}
 </>}
 {!list.length && <p>{t(owner ? "No matching requests." : "none")}</p>}
 <div className="queue inboxList">{list.map((r) => owner ? <Lead key={r.id} r={r} /> : <ChatRow key={r.id} r={r} />)}</div>
 {s.live ? null : owner ? <Button to="owner" kind="soft">Try an owner request</Button> : <small>{t("demo")}</small>}
 </>;
}
let active = null;
function Player({ voice }) {
  const { t, alert } = useAgent();
  const [speed, setSpeed] = useState(1), [elapsed, update] = useState(null);
  const playing = elapsed != null;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const p = position();
      update(active === voice && p >= 0 ? p : null);
    }, 100);
    return () => { clearInterval(timer); if (active===voice) audio("pause"); };
  }, [playing, voice]);
  async function play(at) {
    if (playing && at == null) {
      await audio("pause");
      update(null);
      return;
    }
    active = voice;
    const res = await audio("play", { ...voice, speed, position: at });
    if (res.error) alert(res.error);
    else update(at || 0);
  }
  return <div className="player">
 <button type="button" className="round" aria-label={t(playing ? "v.pause" : "v.play")} onClick={() => play()}>
   {playing ? <Pause size={17} /> : <Play size={17} />}
 </button>
 <div className="wave">
   {voice.bars.map((v, i) => <b className={i / voice.bars.length < elapsed / voice.duration ? "played" : ""} style={{ height: Math.max(3, v * 0.29) }} key={i} />)}
   <input type="range" aria-label={t("v.seek")} min="0" max={voice.duration} value={elapsed || 0} step=".05" onChange={(e) => play(+e.target.value)} />
 </div>
 <small>{durationLabel(elapsed ?? voice.duration)}</small><button type="button" aria-label={t("v.speed")} className="speed" onClick={() => {
    const next = speed === 2 ? 1 : speed + 0.5;
    setSpeed(next);
    if (active === voice) audio("speed", { speed: next });
  }}>{speed}×</button></div>;
}
function Attachment({file}){
 const remote="/api/media/"+file.id
 const [voice,set]=useState()
 useEffect(()=>{
   if(file.kind!=="audio"||!file.mime)return
   const controller=new AbortController()
   fetch(remote,{signal:controller.signal}).then(res=>res.blob()).then(analyze)
     .then(({bars,duration})=>set({remote,bars,duration})).catch(()=>set(null))
   return ()=>controller.abort()
 },[remote,file.mime])
 if(file.failed)return <small>Attachment unavailable</small>
 if(!file.mime)return <small>Preparing {file.kind}…</small>
 if(file.kind==="audio")return voice?<Player voice={voice}/>:<audio controls preload="metadata" src={remote}/>
 if(file.kind==="image")return <a href={remote} target="_blank" rel="noreferrer"><img loading="lazy" alt="Messenger attachment" src={remote}/></a>
 if(file.kind==="video")return <video controls src={remote}/>
 return <a href={remote} download>Download attachment</a>
}
function Composer({ incoming = false, channel, handle, customer }) {
  const { t, r, save, alert, copy, liveSend } = useAgent();
  const [text, update] = useState(incoming ? "" : r.draft || ""), [out, choose] = useState(incoming ? "" : r.draftChannel || r.preferred || Object.keys(r.contacts)[0]);
  const [clip, attach] = useState(), [recording, record] = useState(false), [busy, wait] = useState(false), [seconds, time] = useState(0);
  const current = useRef(true);
  const [file,pick]=useState(null), request=useRef(null)
  const locked=liveSend && Date.now()-r.lastInbound>=86340000
  const sendLabel = liveSend ? "Send via Messenger" : t("send");
  const input = useRef();
  useEffect(() => () => {
    current.current = false;
  }, []);
  useEffect(() => {
    if (!recording) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const n = Math.floor((Date.now() - start) / 1e3);
      time(n);
      if (n >= 119) {
        clearInterval(timer);
        capture("stop");
      }
    }, 250);
    return () => clearInterval(timer);
  }, [recording]);
  function draft(value, c = out) {
    update(value);
    choose(c);
    if (!incoming && !liveSend) run("draft", { id: r.id, data: { text: value, channel: c } });
  }
  async function capture(op) {
    if (op === "clear") {
      pick(null);request.current=null;
      await audio("clear");
      attach(null);
      record(false);
      return;
    }
    wait(true);
    if (op === "stop") record(false);
    const result = await audio(op, { name: incoming ? "askPrice" : "sampleReply" });
    if (!current.current) return;
    wait(false);
    if (result.error) return alert(result.error);
    if (op === "start") {
      record(true);
      time(0);
    }
    if (result.bars) attach(result);
  }
  async function submit(e) {
    e.preventDefault();
    if (recording || busy || !text.trim() && !clip && !file) return alert("Complete the required fields.");
    if(liveSend){
      if(locked)return alert("The 24-hour reply window has closed.")
      wait(true)
      const body=clip?await audio("upload"):file||text.trim()
      if(!body){wait(false);return alert("Recording unavailable")}
      if(request.current?.body!==body)request.current={body,id:crypto.randomUUID()}
      try{
        const result=await liveSend(r.id,body,request.current.id,!!clip)
        request.current=null
        if(result.reason)alert(result.reason)
        if(result.status!=="failed"){attach(null);pick(null);update("");audio("clear")}
      }catch(error){alert(error.message)}finally{wait(false)}
      return
    }
    const v = { ...fields(e.currentTarget), text: text.trim(), out: !incoming };
    v.channel = incoming ? channel : out;
    v.handle = incoming ? v.handle : r.contacts[out];
    if (clip) {
      wait(true);
      const voice = await audio("save");
      if (!current.current) {
        audio("remove", voice);
        return;
      }
      wait(false);
      if (voice.error) return alert(voice.error);
      v.voice = voice;
    }
    const ok = save("message", { id: incoming ? customer : r.id, data: v }, incoming ? "inbox/@" : null);
    if (!ok) {
      if (v.voice) audio("remove", v.voice);
      return;
    }
    attach(null);
    audio("clear");
    update("");
  }
  const box = <>
 <div className="meta">
   {!incoming && <select aria-label={t("channel")} value={out} onChange={(e) => draft(text, e.target.value)}>
     {Object.keys(r.contacts).map((c) => <option key={c}>{c}</option>)}
   </select>}
   <small>{liveSend?(locked?"Reply window closed":"LIVE · Only you can send a reply"):t("v.local")}</small>
 </div>
 <div className="controls">
 {busy ? <small>{t("v.prepare")}</small> : recording ? <>
   <b className="red">{durationLabel(seconds)}</b>
   <Button kind="danger" icon={Square} onClick={() => capture("stop")}>v.stop</Button>
 </> : file ? <small>{file.name}</small> : clip ? <Player voice={clip} /> : <>
 <Button disabled={!!liveSend && !!text.trim()} icon={Mic} onClick={() => capture("start")}>v.record</Button>
 {liveSend?<label className="attachLive" aria-label="Attach an image, PDF or MP4"><Paperclip size={21}/><input hidden type="file" disabled={!!text.trim()} accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,video/mp4" onChange={e=>pick(e.target.files?.[0])}/></label>:<>
 <button type="button" className="icon" aria-label={t("v.upload")} onClick={() => capture("file")}>
   <Paperclip size={21} />
 </button>
 <button type="button" className="textBtn" onClick={() => capture("sample")}>{t("v.try")}</button></>}</>}
 {(recording || clip || file) && <button type="button" className="icon red" aria-label={t("v.discard")} onClick={() => capture("clear")}>
   <Trash2 size={19} />
 </button>}
 </div>
 <div className="typing"><textarea disabled={!!liveSend && !!(clip||recording||file||busy)} rows={incoming ? 2 : 1} ref={input} value={text} maxLength={1200} onChange={(e) => draft(e.target.value)} placeholder={liveSend && (clip||file)?"Ready to send":t(clip ? "v.caption" : incoming ? "incoming" : "write")} aria-label={t(incoming ? "incoming" : "reply")} />
 {!incoming && <>
   <button type="button" className="icon" aria-label={t("copy")} onClick={() => copy(text)}>
     <Copy size={18} />
   </button>
   <button className="round" aria-label={sendLabel} title={sendLabel} disabled={!!locked || recording || busy}><Send size={19} /></button>
 </>}</div></>;
  if (incoming) return <form onSubmit={submit}>{handle}{box}<Button type="submit" disabled={!!locked || recording || busy}>save</Button></form>;
  return <>
 <div className="messages" ref={(el) => {
    if (el && el.dataset.last !== String(r.messages.length)) {
      el.dataset.last = r.messages.length;
      el.scrollTop = el.scrollHeight;
    }
  }}>
 {r.active && r.stage !== "New" && <div className="pair">
   <Button to={"task/" + r.id} kind="soft">follow</Button>
   <Button to={"quote/" + r.id} kind="soft">quote</Button>
 </div>}
 {r.messages.map((msg, i) => <article className={"bubble " + (msg.out ? "out" : "")} key={msg.id || msg.at + "-" + i}><small>{msg.channel} · {liveSend?new Date(msg.at).toLocaleString():stamp(msg.at)} {msg.out ? msg.status||"✓" : ""}</small>
 {msg.media?.map(f=><Attachment key={f.id} file={f}/>)}
 <small>{msg.reason}</small>
 {msg.voice && <Player voice={msg.voice} />}{msg.body && <div>{msg.body}</div>}{msg.voice?.sample && <small>{t("v.sample")}</small>}</article>)}
 {!liveSend && r.waiting && <div className="card suggestion">
   <b><Headphones size={16} /> {t("suggest")}</b>
   <div>{r.suggestion}</div>
   <div className="pair">
     <Button kind="soft" onClick={() => {
    draft(r.suggestion);
    input.current.focus();
  }}>use</Button>
     <Button kind="soft" onClick={() => copy(r.suggestion)}>copy</Button>
   </div>
 </div>}
 </div><form className="composer" onSubmit={submit}>{box}</form></>;
}
export function Thread() {
  const { r, t, liveSend } = useAgent();
  return <>
    <div className="threadHead"><a className="icon" href="#inbox" aria-label={t("Back")}><ArrowLeft /></a>
 <a className="grow" href={"#lead/" + r.id}>
      <strong>{r.name}</strong>
      <small>{[r.source, r.campaign].filter(Boolean).join(" · ")}</small>
    </a>
 <a href={"#lead/" + r.id} className="icon blue" aria-label={t("record")}><ContactRound size={21} /></a>{!liveSend && <a className="icon blue" href={"#incoming/" + r.id} aria-label={t("add")}><MessageSquarePlus size={21} /></a>}</div>
    <Composer />
  </>;
}
export function Incoming() {
  const { r, s, find, t, name } = useAgent();
  const [customer, select] = useState(r?.id || ""), [channel, set] = useState(s.channels.includes(r?.preferred) ? r.preferred : s.channels[0]);
  const existing = find(customer)?.contacts?.[channel];
  return <><Header title="add" back="inbox" />
 <Composer incoming channel={channel} customer={customer} handle={<>
 <Field label="customer" list={["", ...s.rows.filter((x) => x.agent).map((x) => x.id)]} value={customer} onChange={(e) => select(e.target.value)} display={(v) => v ? find(v).name : t("new")} />
 {!customer && <Field label="Customer name" name="name" required />}
 <Field label="channel" list={s.channels} value={channel} onChange={(e) => set(e.target.value)} />
 <Field key={customer + channel} label="handle" name="handle" defaultValue={existing || ""} readOnly={!!existing} required />
 {!customer && <>
   <Field label="source" name="source" list={["Facebook Ads", "TikTok Ads", "Direct"]} display={(v) => v === "Direct" ? t("direct") : v} />
   <Field name="campaign" label="campaign" />
   <Field name="product" label="interest" list={Object.keys(s.names)} display={name} />
   <Field name="area" label="Location" />
 </>}
 </>} /></>;
}
