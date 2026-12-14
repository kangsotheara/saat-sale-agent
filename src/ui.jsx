import { createContext, useContext } from "react";
import {City} from "./City"
import { ArrowLeft, ChevronRight, Search } from "lucide-react";
export const Context = createContext(null);
export const useAgent = () => useContext(Context);
export const date = (d) => d.slice(0, 10).split("-").reverse().join("/");
export const stamp = (ms) => new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
export const fields = (form) => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
export const matches = (r, q) => [r.name, r.area, r.phone, r.business, r.campaign, ...Object.values(r.contacts || {}), ...r.lines.map((l) => l.p)].join(" ").toLowerCase().includes(q.trim().toLowerCase());
export function Header({ title, back = "home", children }) {
  const { t } = useAgent();
  return <div className="heading">
    <a href={"#" + back} aria-label={t("Back")} className="icon"><ArrowLeft /></a>
    <h1>{t(title)}</h1>
    {children}
  </div>;
}
export function Section({ title, to, action }) {
  const { t } = useAgent();
  return <div className="section"><h2>{t(title)}</h2>{to && <a href={"#" + to}>{t(action)}</a>}</div>;
}
export function Button({ to, icon: Icon, children, kind = "", ...props }) {
  const { t } = useAgent();
  const Element = to ? "a" : "button";
  return <Element {...to ? { href: "#" + to } : { type: "button" }} className={"btn " + kind} {...props}>
    {Icon && <Icon size={19} />}
    {typeof children === "string" ? t(children) : children}
  </Element>;
}
export function Row({ icon: Icon, mark, color = "", title, sub, to, end, click, extra = "" }) {
  const Tag = to ? "a" : click ? "button" : "div";
  return <Tag className={"card row " + extra} href={to ? "#" + to : void 0} onClick={click} type={click ? "button" : void 0}>
 {mark || Icon && <span className={"mark " + color}><Icon size={22} /></span>}
 <span className="grow"><strong>{title}</strong>{sub && <small>{sub}</small>}</span>
 {end ?? ((to || click) && <ChevronRight size={18} className="arrow" />)}</Tag>;
}
export function Person({ r }) {
  return <span className={"person tone" + r.name.charCodeAt(0) % 4}>
    {r.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
  </span>;
}
export function Art({ p }) {
  let i = ["water", "ice", "coffee", "detergent", "snack", "wash", "ev"].indexOf(p);
  if (i < 0) i = p === "dryer" ? 5 : 4;
  return <span className="art" style={{ backgroundPosition: i % 4 * 100 / 3 + "% " + Math.floor(i / 4) * 100 / 3 + "%" }} />;
}
export function Fact({ label, children }) {
  const { t } = useAgent();
  return <div className="fact"><span>{t(label)}</span><b>{children}</b></div>;
}
export function Hero({ title, amount, sub, progress, to, academy }) {
  const { t,s } = useAgent();
  const Tag = to ? "a" : "div";
  return <Tag href={to ? "#" + to : void 0} className={"hero " + (academy ? "academy" : "")}>
 {!academy&&<City market={s.k}/>}<span>{t(title)}</span><strong>{amount}</strong>{progress != null && <div className="track"><div style={{ width: Math.min(100, progress) + "%" }} /></div>}<small>{sub}</small></Tag>;
}
export function Tabs({ list, value, onChange, display }) {
  const { t } = useAgent();
  return <div className="tabs">
    {list.map((k) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onChange(k)}>
      {display ? display(k) : t(k)}
    </button>)}
  </div>;
}
export function Find({ value, set, hint = "Search" }) {
  const { t } = useAgent();
  return <div className="search">
    <Search size={19} />
    <input type="search" aria-label={t(hint)} placeholder={t(hint)} value={value} onChange={(e) => set(e.target.value)} />
  </div>;
}
export function Field({ label, list, display, area, ...props }) {
  const { t } = useAgent();
  return <label>
    {t(label)}
    {list ? <select {...props}>
      {list.map((key) => <option key={key} value={key}>{display ? display(key) : t(key)}</option>)}
    </select> : area ? <textarea rows={3} {...props} /> : <input {...props} />}
  </label>;
}
export function Lead({ r, route = "lead" }) {
  const { t, items } = useAgent();
  return <Row to={route + "/" + r.id} mark={<Person r={r} />} title={r.name} sub={<>{r.interestConfirmed === false ? "Interest not recorded" : items(r)}<br />{r.area}</>} end={<span className={"pill " + r.stage}>{t(r.stage)}</span>} />;
}
export function Task({ task: a }) {
  const { s, t } = useAgent(), late = !a.done && a.when < s.now;
  return <Row to={"task/" + a.lead.id + "/" + a.id} mark={<b className={late ? "red" : "blue"}>{a.when.slice(11)}</b>} title={t(a.type) + " · " + a.lead.name} sub={[a.done ? t("Done") : late ? t("Past due") : null, date(a.when), a.lead.area].filter(Boolean).join(" · ")} />;
}
export function Avatar() {
  const { s } = useAgent(), i = s.m.avatar;
  return <span className="avatar" style={{ backgroundPosition: i % 3 * 50 + "% " + Math.floor(i / 3) * 100 + "%" }} />;
}
