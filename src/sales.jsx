import { useState } from "react";
import { Phone, Copy, FileText, MessagesSquare, ChevronLeft, ChevronRight, PenLine, Printer, CalendarPlus } from "lucide-react";
import { useAgent, fields, Header, Row, Section, Button, Field, Lead, Person, Fact, Tabs, Art, Find, Task, date, stamp, matches } from "./ui";
import { Visit } from "./Workspace";
import { shift } from "../web/model";
import { run } from "../web/bridge";
function Pipeline({ quote = false }) {
  const { s, t, name } = useAgent();
  const [stage, set] = useState("All"), [q, query] = useState("");
  const list = s.rows.filter((r) => r.agent && (!quote || r.active && r.stage !== "New") && (stage === "All" || r.stage === stage) && (matches(r, q) || r.lines.some((l) => name(l.p).toLowerCase().includes(q.toLowerCase()))));
  return <>{quote ? <Header title="Select a lead" back="tools" /> : <Section title="Pipeline" to={s.live ? null : "new"} action="New lead" />}
 <Find hint="Search name, phone, product or location" value={q} set={query} />
 {!quote && <Tabs list={["All", ...s.stages]} value={stage} onChange={set} />}
 {!list.length && <small>{t("No matching leads.")}</small>}
 {list.map((r) => <Lead key={r.id} r={r} route={quote ? "quote" : "lead"} />)}</>;
}
function Detail() {
  const { s, t, r, items, save, money, copy, tasks, messenger } = useAgent(), q = r.quotes[0], ready = r.active && r.stage !== "New";
  const link = (p) => p + "/" + r.id;
  return <><Header title="record" back="pipeline">
    <a className="icon blue" aria-label={t("edit")} href={"#" + link("edit")}><PenLine size={20} /></a>
  </Header>
 <section className="card stack">
 <div className="inline">
   <Person r={r} />
   <h2 className="grow">{r.name}</h2>
   <span className={"pill " + r.stage}>{t(r.stage)}</span>
 </div>
 {r.phone && <button className="inline blue" onClick={() => copy(r.phone)}>
   <Phone size={16} />
   {r.phone}
   <Copy size={16} />
 </button>}
 {[r.business, r.area, r.note].map((x, i) => x && <p key={i}>{x}</p>)}
 <Fact label="Lead source">{[t(r.source), r.campaign].filter(Boolean).join(" · ")}</Fact>
 {r.preferred && <Fact label="Preferred contact">{t(r.preferred)}</Fact>}
 {Object.entries(r.contacts || {}).map(([k, v]) => <Fact key={k} label={k}>{v}</Fact>)}
 {r.referral && <details><summary>Facebook referral</summary><pre style={{whiteSpace:"pre-wrap", overflowWrap:"anywhere"}}>{JSON.stringify(r.referral,null,2)}</pre></details>}
 <hr /><strong>{s.live && !r.interestConfirmed ? "Interest not recorded" : items(r)}</strong>{r.privateNote && <small className="purple">{t("notes")} · {r.privateNote}</small>}
 </section>
 {r.stage === "New" && <Button onClick={() => save("review")}>Mark as reviewed</Button>}
 {!messenger && <Button icon={MessagesSquare} kind={r.contacts ? "" : "soft"} to={link(r.contacts ? "inbox" : "incoming")}>
   {r.contacts ? "chats" : "add"}
 </Button>}
 {ready && <><div className="pair">
   <Button to={link("contact")} kind="soft">Log contact</Button>
   <Button to={link("survey")} kind="soft">Site survey</Button>
 </div>
 <div className="pair">
   <Button kind="soft" to={link("task")}>Add task</Button>
   <Button to={link("quote")}>{q ? "Revise quote" : "Create quote"}</Button>
 </div></>}
 {q && <><Section title="Quote history" />{r.quotes.map((x, i) => <Row key={x.id} icon={FileText} title={x.id} sub={money(x.total)} to={link("receipt") + "/" + i} />)}
 {ready && (q.until < s.day ? <p className="red">{t("Quote expired. Revise it before confirming.")}</p> : <Button kind="success" to={link("won")}>Confirm order</Button>)}</>}
 {r.order && <Fact label="Orders">{t(r.order)}</Fact>}
 {r.order === "Confirmed" && <Button to={link("task") + "/install"}>Schedule installation</Button>}
 {r.source === "SAAT Business" && <Button to={link("owner")} kind="soft">View as owner</Button>}
 {tasks.filter((a) => a.lead.id === r.id).map((a) => <Task key={a.id} task={a} />)}
 <Section title="Activity" /><div className="card stack">
   {r.history.map((h, i) => <small key={i}>{date(new Date(h.at + 252e5).toISOString())} · {stamp(h.at)} · {h.text}</small>)}
 </div>
 {ready && <Button kind="danger soft" to={link("lost")}>Close as lost</Button>}</>;
}
function Editor() {
  const { s, r, id, page, t, money, name, save, alert } = useAgent();
  const quote = page === "quote", edit = page === "edit", owner = page === "request", q = quote ? r?.quotes[0] : null;
  const [lines, set] = useState(() => (q?.lines || r?.lines || [{ p: Object.hasOwn(s.names, id) ? id : "water", qty: 1 }]).map((l) => ({ ...l, price: l.price ?? s.prices[l.p] })));
  const [delivery, fee] = useState(q?.delivery || 0), [discount, disc] = useState(q?.discount || 0), [preferred, pref] = useState("In app");
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0) + Number(delivery) - discount;
  const update = (i, patch) => set(lines.map((l, j) => i === j ? { ...l, ...patch } : l));
  function submit(e) {
    e.preventDefault();
    const data = fields(e.currentTarget);
    data.lines = lines.map((l) => ({ p: l.p, qty: +l.qty, ...quote && { price: +l.price } }));
    if (quote) {
      if (total <= +delivery) return alert("Discount must be less than the equipment subtotal.");
      return save("quote", { data: { ...data, delivery: +delivery, discount: +discount } }, "receipt/" + id + "/0");
    }
    if (owner) {
      data.source = "SAAT Business";
      data.preferred = preferred;
    }
    if (!data.name || !edit && (!data.phone || !data.area)) return alert("Complete the required fields.");
    save(edit ? "edit" : "create", { data }, owner ? "owner/@" : "lead/@");
  }
  return <><Header title={quote ? "Create quote" : edit ? "edit" : owner ? "New consultation" : "New lead"} back={owner ? "owner" : r ? "lead/" + id : "pipeline"} />
 <form onSubmit={submit}>
 {quote ? <h2>{r.name}</h2> : <>
 <small>{s.live ? "Private lead · Confirm the product and quantity below." : t("Use fictional details. This demo saves data in this browser only.")}</small>
 {Object.entries({ name: "Customer name", phone: "Phone", area: "Location", business: "Business name" }).map(([k, label]) => <Field key={k} label={s.live && k === "area" ? "Address" : label} name={k} type={k === "phone" ? "tel" : "text"} required={k === "name" || !edit && k !== "business"} defaultValue={edit || owner && ["name", "phone"].includes(k) ? r?.[k] : ""} />)}
 {!edit && !owner && <Field label="Lead source" name="source" list={["Walk-in", "Referral", ...s.channels]} />}
 {owner && <>
   <Field label="Preferred contact" list={["In app", "Phone", ...s.channels]} value={preferred} onChange={(e) => pref(e.target.value)} />
   {preferred !== "In app" && <label className="check">
     <input type="checkbox" required />
     {t("Customer requested contact on this channel")}
   </label>}
 </>}
 </>}
 <Section title="Equipment · Quantity" />
 {lines.map((l, i) => <div className="card stack" key={i}>
 <div className="inline">
   <Art p={l.p} />
   <Field label="Product" list={Object.keys(s.names)} display={name} value={l.p} onChange={(e) => update(i, { p: e.target.value, price: s.prices[e.target.value] })} />
 </div>
 <div className="inline"><div className="stepper">
 <button type="button" disabled={l.qty <= 1} onClick={() => update(i, { qty: +l.qty - 1 })}>−</button>
 <input aria-label={t("Quantity")} type="number" min="1" max="100" required value={l.qty} onChange={(e) => update(i, { qty: e.target.value })} />
 <button type="button" disabled={l.qty >= 100} onClick={() => update(i, { qty: +l.qty + 1 })}>+</button></div>
 {quote ? <Field label="Unit price" type="number" required min="1" value={l.price} onChange={(e) => update(i, { price: e.target.value })} /> : <b className="blue">{money(l.price * l.qty)}</b>}</div>
 {lines.length > 1 && <button type="button" className="red" onClick={() => set(lines.filter((_, j) => j !== i))}>
   {t("Remove item")}
 </button>}</div>)}
 <Button kind="soft" onClick={() => set([...lines, { p: "water", qty: 1, price: s.prices.water }])}>+ Add equipment</Button>
 {quote ? <><div className="pair">
   <Field label="Delivery & setup" type="number" min="0" required value={delivery} onChange={(e) => fee(e.target.value)} />
   <Field label="Discount" type="number" min="0" required value={discount} onChange={(e) => disc(e.target.value)} />
 </div>
 <Field label="Valid through" type="date" name="until" min={s.day} required defaultValue={shift(s.day, 7)} />
 <Field label="Terms (optional)" area name="terms" defaultValue={q?.terms} />
 <section className="card stack">
   <Fact label="Quote total">{money(total)}</Fact>
   {!s.live && <Fact label="Est. commission">{money(total * s.rate / 100)}</Fact>}
 </section>
 <small>
   {s.live ? "Illustrative prices. This saves a private quote without sending a message." : t("Illustrative " + s.m.currency + " prices. Saving creates a local quote without sending it to the customer.")}
 </small></> : <>
 <Field label="Consultation notes (optional)" area name="note" defaultValue={edit ? r.note : ""} />
 {edit && <Field label="notes" area name="privateNote" defaultValue={r.privateNote} />}</>}
 <Button type="submit">{quote ? "Save quote" : owner ? "Send demo request" : "Save lead"}</Button>
 </form></>;
}
function Owner() {
  const { s, r, t, save, items } = useAgent();
  if (!r || r.source !== "SAAT Business") return <><Header title="Owner preview" back="tools" /><p>
    {t("A first request assigns an agent after four seconds. The same agent handles every business for that owner in this country.")}
  </p><Button to="request">New consultation</Button>
 {s.rows.filter((x) => x.source === "SAAT Business").map((x) => <Lead r={x} key={x.id} route="owner" />)}</>;
  return <><Header title="My request" back="owner" />
 <div className="card stack"><h2>{r.name}</h2><b>{r.business}</b><p>{r.area}</p><strong>{items(r)}</strong><p>{r.note}</p>
 {r.cancelled ? <p>{t("This request was cancelled before assignment.")}</p> : r.agent ? <>
   <Fact label="assign">{s.m.agent}</Fact>
   <Fact label="Activity">{t(r.order || r.stage)}</Fact>
   <Button to={"lead/" + r.id}>Open in agent app</Button>
 </> : <>
   <progress />
   <p>{t("Finding your personal agent in " + s.m.country + "…")}</p>
   <Button kind="soft danger" onClick={() => save("cancel")}>Cancel request</Button>
 </>}</div>
 <Button kind="soft" to={"request/" + r.id}>Request for another business</Button></>;
}
function Schedule() {
  const { s, id, t, tasks } = useAgent();
  const [day, set] = useState(/^\d{4}-\d{2}-\d{2}$/.test(id) ? id : s.day);
  const today = tasks.filter((a) => a.when.startsWith(day));
  const overdue = tasks.filter((a) => !a.done && a.when.slice(0, 10) < s.day);
  const upcoming = tasks.filter((a) => !a.done && a.when.slice(0, 10) > day);
  const visits = (list, dayLabel = false) => <div className="pane agendaRows">
    {list.map((a) => <Visit key={a.id} a={a} dayLabel={dayLabel}/>)}
  </div>;
  return <><Section title="Schedule" action="Add task" to={"task//" + day} /><small>{t("Calls, visits and follow-ups · UTC+7")}</small>
 <div className="inline">
   <button className="icon" onClick={() => set(shift(day, -1))}><ChevronLeft /></button>
   <input type="date" aria-label={t("Date")} value={day} onChange={(e) => e.target.value && set(e.target.value)} />
   <button className="icon" onClick={() => set(shift(day, 1))}><ChevronRight /></button>
 </div>
 <Tabs list={Array.from({ length: 7 }, (_, i) => shift(s.day, i - 1))} display={(d) => d === s.day ? t("Today") : date(d).slice(0, 5)} value={day} onChange={set} />
 {day === s.day && overdue.length > 0 && <><Section title="Past due" />{visits(overdue,true)}<Section title="Today" /></>}
 {today.length ? visits(today) : <p>{t("No tasks scheduled.")}</p>}
 {upcoming.length > 0 && <><Section title="Upcoming" />{visits(upcoming,true)}</>}</>;
}
function Appointment() {
  const { r, s, part, t, save, find } = useAgent();
  const a = r?.tasks.find((x) => x.id === part), install = part === "install" || a?.type === "Installation";
  const leads = s.rows.filter((x) => x.active && x.agent && x.stage !== "New");
  const when = a?.when || (s.live ? s.slot : null) || run("slot", { day: install ? shift(s.day, 1) : !r && /^\d{4}-\d\d-\d\d$/.test(part) ? part : s.day }).when;
  function schedule(e) {
    e.preventDefault();
    const { day, time, id, note, type } = fields(e.currentTarget);
    save("task", { tid: a?.id, id: r?.id || id, data: { note, type: install ? "Installation" : type, when: day + "T" + time } }, "schedule/" + day);
  }
  return <><Header title={install ? "Installation" : a ? "Reschedule" : "New task"} back="schedule" />
 {r && <Lead r={r} />}
 {a && !a.done && <form className="card" onSubmit={(e) => {
    e.preventDefault();
    save("done", { tid: a.id, data: fields(e.currentTarget) }, "schedule/" + when.slice(0, 10));
  }}>
 <strong>{t(a.type)} · {date(when)} · {when.slice(11)}</strong><p>{a.note}</p><Field label="Outcome" required name="note" /><Button type="submit" kind="success">{install ? "Mark installed" : "Complete task"}</Button></form>}
 {a?.done ? <div className="card">{t(a.type)} · {a.result}</div> : !r && !leads.length ? <p>{t("Review a request or add a lead first.")}</p> : <form onSubmit={schedule}>
 {!r && <Field label="Select a lead" list={leads.map((x) => x.id)} display={(id) => find(id).name} name="id" />}
 {!install && <Field label="Activity" list={["Call", "Site visit", "Quote follow-up", "Meeting"]} name="type" defaultValue={a?.type} />}
 <Field label="Date" name="day" type="date" defaultValue={when.slice(0, 10)} required />
 <Field label="Time (UTC+7)" type="time" name="time" defaultValue={when.slice(11)} required />
 <Field label={install ? "Handoff notes" : "Notes (optional)"} area name="note" defaultValue={a?.note} required={install} />
 <Button icon={CalendarPlus} type="submit">Save schedule</Button></form>}</>;
}
function Activity() {
  const { s, t, r, page, part, save, money, items } = useAgent(), back = "lead/" + r.id, q = r.quotes[Number(part) || 0], won = page === "won", survey = page === "survey", contact = page === "contact";
  if (page === "receipt" && q) return <><Header title="View quote" back={back} /><div className="card stack receipt"><h2>{t("SAAT · Quotation")}</h2><b>{q.id}</b><p>{r.name} · {r.area}</p><hr />
 {q.lines.map((l, i) => <Fact key={i} label={items({ lines: [l] })}>{money(l.qty * l.price)}</Fact>)}
 <Fact label="Delivery & setup">{money(q.delivery)}</Fact><Fact label="Discount">{money(q.discount)}</Fact><hr /><Fact label="Quote total">{money(q.total)}</Fact><Fact label="Valid through">{date(q.until)}</Fact>
 <p>{q.terms}</p><strong>{s.m.agent}</strong><small>{t("Demonstration only. All prices are illustrative.")}</small></div>
 <Button icon={Printer} onClick={() => window.print()}>Print / Save PDF</Button><Button kind="soft" to={back}>View lead</Button></>;
  function submit(e) {
    e.preventDefault();
    const data = fields(e.currentTarget);
    if (survey) data.check = new FormData(e.currentTarget).getAll("check");
    save(survey ? "survey" : contact ? "contact" : "finish", { data, won }, back);
  }
  return <><Header title={survey ? "Site survey" : contact ? "Log contact" : won ? "Confirm order" : "Close lead"} back={back} />
 <h2>{r.name}</h2><form onSubmit={submit}>
 {survey ? <><p>{r.area}</p>{s.guides.filter((g) => r.lines.some((l) => l.p === g.id)).map((g) => <p className="card" key={g.id}>{g.setup}</p>)}
 {["Space and access checked", "Utilities confirmed", "Owner approval received", "Delivery route confirmed"].map((k, i) => <label className="check" key={k}>
   <input type="checkbox" name="check" value={i} defaultChecked={r.survey?.check.includes(String(i))} />
   {t(k)}
 </label>)}</> : contact ? <>
   <Field name="channel" label="Channel" list={["Phone", "In person", ...s.channels]} />
   <Field name="result" label="Outcome" list={["Connected", "No answer", "Call back requested", "Interested", "Not ready"]} />
   <small>{t("Records this interaction only. No call or message will be sent.")}</small>
 </> : <>
   {q && <Fact label="Quote total">{money(q.total)}</Fact>}
   <small>{t("Open follow-ups for this lead will close.")}</small>
 </>}
 <Field area label={survey ? "Site notes and outstanding work" : contact ? "Contact notes" : won ? "Customer confirmation / reference" : "Reason for loss"} name="note" required={!survey && !contact} defaultValue={survey ? r.survey?.note : ""} />
 <Button type="submit">
   {survey ? "Save survey" : contact ? "Save activity" : won ? (s.live ? "Record test order" : "Confirm demo order") : "Close as lost"}
 </Button></form></>;
}
export function Sales() {
  const { r, page } = useAgent();
  if (page === "schedule") return <Schedule />;
  if (page === "task") return <Appointment />;
  if (page === "owner") return <Owner />;
  if (["request", "new"].includes(page) || r && ["edit", "quote"].includes(page)) return <Editor />;
  if (!r || page === "pipeline") return <Pipeline quote={page === "quote"} />;
  if (["contact", "survey", "won", "lost", "receipt"].includes(page)) return <Activity />;
  return <Detail />;
}
