import { useState, useEffect } from "react";
import { Wallet, Boxes, Calculator, FileText, ChartNoAxesCombined, Store, Settings, Map, Download, CalendarDays, ReceiptText, CheckCircle2, BookOpen, Play } from "lucide-react";
import { useAgent, Section, Header, Row, Fact, Field, Hero, Button, Art, Avatar, Lead, Tabs, date } from "./ui";
import { run } from "../web/bridge";
function Profile() {
  const { s, t, save, messenger } = useAgent();
  return <><Header title="Agent profile" /><Row mark={<Avatar />} title={s.m.agent} sub={s.countries[s.k] + " · " + s.m.city} />
 <Section title="Demo country" /><Tabs list={["VN", "KH", "LA"]} display={(k) => s.countries[k]} value={s.k} onChange={(k) => save("market", { k })} />
 <Section title="Language" /><Tabs list={[s.native, "en"]} display={(l) => l === "en" ? "English" : s.m.lang} value={s.lang} onChange={(lang) => save("market", { k: s.k, lang })} />
 <div className="card stack">
   <Fact label="Currency">{s.m.currency}</Fact>
   <Fact label="Contact channels">{s.channels.join(" · ")}</Fact>
   <small>{messenger ? "Market settings apply to demo sales data. Messenger stays connected to Saat Industries." : t("Each country has a separate sample inbox, pipeline and schedule.")}</small>
 </div>
 <Button to="home">Home</Button><Button to="owner" kind="soft">Owner preview</Button><small>{t("Use fictional details. This demo saves data in this browser only.")}</small>
 <Button kind="soft danger" onClick={() => {
    if (confirm(t("This replaces all local " + s.m.country + " leads, quotes, settings and activities with fresh samples."))) save("reset", {}, "home");
  }}>Reset sample data</Button></>;
}
function Commission() {
  const { s, id, t, money, page } = useAgent(), a = s.stats, w = s.statements[id] || s.statements[0], range = (b) => date(b.start) + " – " + date(b.end);
  if (page === "performance") return <><Header title="Monthly performance" /><Hero title="Order value" amount={money(a.sales)} sub={date(s.day)} progress={a.progress} />
 <div className="card stack">
   <Fact label="Orders">{a.won}</Fact>
   <Fact label="Units ordered">{a.units}</Fact>
   <Fact label="Units installed">{a.installed}</Fact>
   <Fact label="Monthly target">{money(s.goal)}</Fact>
   <Fact label="Est. commission">{money(a.commission)}</Fact>
 </div>
 <Button to="commission">center</Button><Section title="Orders" />{s.rows.filter((r) => r.stage === "Won" && new Date(r.closedAt + 252e5).toISOString().slice(0, 7) === s.day.slice(0, 7)).map((r) => <Lead key={r.id} r={r} />)}</>;
  return <><Header title="center" /><Hero title={w === s.statements[0] ? "thisWeek" : range(w)} amount={money(w.amount)} sub={t(w.ref ? "paid" : "review")} />
 <section className="card stack">
   <Fact label={w.ref ? "transferred" : "next"}>{date(w.transfer)}</Fact>
   {w.ref && <strong>{w.ref}</strong>}
   <Fact label="order">{money(w.base)}</Fact>
   <small>{t("policy").replace("{rate}", s.rate)}</small>
 </section>
 <Section title="orders" />{!w.lines.length && <p>{t("empty")}</p>}
 {w.lines.map((l) => <Row key={l.ref} icon={ReceiptText} color="green" title={l.name || t(s.names[l.product])} sub={<>{l.ref}<br />{money(l.base)} × {l.rate}%</>} to={l.id && "lead/" + l.id} end={<b className="amount green">{money(l.amount)}</b>} />)}
 <Button kind="soft" icon={Download} onClick={() => run("csv", { index: s.statements.indexOf(w) })}>export</Button>
 <Section title="history" />{s.statements.map((b, i) => <Row key={i} icon={CalendarDays} title={range(b)} sub={t(b.ref ? "paid" : "review")} to={"commission/" + i} end={<b className="amount">{money(b.amount)}</b>} />)}</>;
}
function Guides() {
  const { s, money, page } = useAgent();
  return s.guides.map((g) => <Row key={g.id} mark={<Art p={g.id} />} title={g.name} sub={money(s.prices[g.id])} to={"guide/" + g.id + "/" + page} />);
}
function Learn() {
  const { s, id, save } = useAgent(), { units, labels: l, progress: p, record } = s;
  const i = units.findIndex((u) => u[0] === id);
  const path = (j) => "learn/" + units[j][0];
  useEffect(() => {
    if (i >= 0) run("learn", { index: i });
  }, [i]);
  if (i < 0) return <><Header title={l[0]} back="tools" /><Hero academy title={l[1]} amount={p.done + " / " + units.length} progress={p.done / units.length * 100} sub={l[p.complete ? 5 : 35]} />
 <Button icon={Play} to={path(p.complete ? 0 : p.next)}>{l[p.complete ? 4 : p.done ? 3 : 2]}</Button>
 <Section title={l[6]} />{units.map(([key, , , duration], j) => <Row key={key} icon={record[key]?.passed ? CheckCircle2 : BookOpen} color={record[key]?.passed ? "green" : "purple"} title={s.lessons[j][0]} sub={duration + " " + l[10] + (j === p.next ? " · " + l[9] : "")} to={path(j)} />)}
 <small>{l[19]}</small><Section title={l[7]} /><Guides /></>;
  const lesson = s.lessons[i], choice = record[id]?.choice, correct = units[i][4], right = choice === correct;
  function answer(choice2) {
    save("learn", { index: i, choice: choice2 });
  }
  return <><Header title={l[6]} back="learn" /><b className="blue">{i + 1}/{units.length} · {units[i][3]} {l[10]}</b>
 <h1>{lesson[0]}</h1><p>{lesson[1]}</p><div className="card stack callout"><strong>{l[12]}</strong>{lesson[2]}</div>
 <Section title={l[13]} /><b>{lesson[3]}</b>
 {lesson.slice(4, 7).map((text, j) => <button className={"card inline answer " + (choice === j ? right ? "green" : "red" : "")} key={j} disabled={choice != null} onClick={() => answer(j)}>
   <span className="mark">{String.fromCharCode(65 + j)}</span>
   {text}
 </button>)}
 {choice != null && <><div className="card stack" role="status">
   <strong className={right ? "green" : "red"}>{l[right ? 14 : 15]}</strong>
   {lesson[7]}
 </div>
 {right ? <Button to={p.complete ? "learn" : path(p.next)}>{l[p.complete ? 17 : 16]}</Button> : <Button onClick={() => answer(-1)}>{l[15]}</Button>}</>}
 {id === "returns" && <Button kind="soft" to="roi">{l[31]}</Button>}</>;
}
const defaults = { water: [300, 0.05, "liters"], ice: [40, 0.3, "kg"], wash: [8, 1.5, "loads"], coffee: [30, 0.75, "cups"], ev: [40, 0.25, "kWh"], detergent: [20, 0.4, "refills"] };
function Projection({ product: p }) {
  const { s, t, money } = useAgent(), cur = s.m.currency, kh = s.k === "KH", vn = s.k === "VN" && p === "water", unit = kh ? "KHR" : cur;
  const [volume, price, measure] = defaults[p];
  const [v, set] = useState({ investment: s.prices[p], volume: vn ? 200 : volume, price: vn ? 1e3 : Math.round(price * { KH: 4e3, LA: 22e3, VN: 25e3 }[s.k]), cost: vn ? 2e6 : Math.round(s.prices[p] * 0.1), variable: vn ? 200 : 0 });
  const sales = v.volume * v.price * 30 / (kh ? 4e3 : 1), net = sales - v.cost - v.variable * v.volume * 30 / (kh ? 4e3 : 1);
  const labels = { investment: "Installed cost (" + cur + ")", volume: "Daily " + measure, price: "Price per unit (" + unit + ")", cost: "Monthly fixed costs (" + cur + ")", variable: "Variable cost per unit (" + unit + ")" };
  return <><small>{t("Per machine · " + (kh ? "KHR sales, USD results · 4,000 KHR/USD" : cur) + " · 30 days")}</small>
 {Object.entries(labels).map(([k, label]) => <Field key={k} label={label} type="number" min="0" value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.value })} />)}
 {v.investment > 0 && Object.values(v).every((x) => x !== "" && x >= 0 && x < 1e14) ? <div className="card stack">
   <Fact label="Monthly sales">{money(sales)}</Fact>
   <Fact label="Monthly net">{money(net)}</Fact>
   <Fact label="Simple payback">
     {net > 0 ? (v.investment / net).toFixed(1) + " " + { vi: "tháng", km: "ខែ", lo: "ເດືອນ", en: "months" }[s.lang] : t("No payback")}
   </Fact>
   <Fact label="Annual return">{(1200 * net / v.investment).toFixed(1)}%</Fact>
 </div> : <p>{t("Check your inputs.")}</p>}
 <small>
   {t("Illustrative only. Include utilities, rent, supplies and service in costs. Simple payback assumes constant demand and excludes financing and tax.")}
 </small>
 {vn && <a className="link" href="./vietnam.html#numbers">{t("Compare site scenarios")}</a>}</>;
}
function Products() {
  const { s, id, page, part, t, name, money } = useAgent();
  const [product, set] = useState(Object.hasOwn(defaults, id) ? id : "water");
  const g = s.guides.find((x) => x.id === (id === "guides" ? part : id));
  if (page === "roi") return <>
    <Header title="ROI calculator" back="tools" />
    <Field label="Equipment" list={Object.keys(defaults)} display={name} value={product} onChange={(e) => set(e.target.value)} />
    <Projection key={product} product={product} />
  </>;
  if (!g) return <>
    <Header title="Product catalog" back="tools" />
    <p>{t(s.m.country + " · Sample prices in " + s.m.currency)}</p>
    <Guides />
  </>;
  return <><Header title="Product details" back={part === "learn" || id === "guides" ? "learn" : "catalog"} />
 <div className="card stack product">
   <Art p={g.id} />
   <h2>{g.name}</h2>
   <b className="blue">{money(s.prices[g.id])}</b>
   <p>{g.pitch}</p>
 </div>
 {Object.entries({ site: "Suitable locations", setup: "Site requirements", value: "Usage estimate" }).map(([key, label]) => <div key={key} className="card stack"><b>{t(label)}</b><p>{g[key]}</p></div>)}
 <Button to={"new/" + g.id}>New lead</Button>{defaults[g.id] && <Button kind="soft" to={"roi/" + g.id}>ROI calculator</Button>}</>;
}
export function Tools() {
  const { s, page, id, t, messenger } = useAgent();
  if (page === "integrations") return <><Header title="Facebook Messenger" back="tools" /><section className="card stack"><b>Demo mode</b><p>Simulated messages stay on this device. Only an authorized agent can open the separate live test inbox.</p><a className="btn" href="https://saat-agent-messenger.kangsotheara.workers.dev/live#tools" target="_blank" rel="noopener noreferrer">Open private test</a></section></>;
  if (page === "profile") return <Profile />;
  if (page === "performance" || page === "commission") return <Commission />;
  if (page === "learn" && id !== "guides") return <Learn />;
  if (["catalog", "guide", "roi", "learn"].includes(page)) return <Products />;
  return <><Section title="Tools" /><Hero title={s.labels[0]} amount={s.progress.done + " / 7"} sub={s.labels[1]} academy to="learn" />
 {[["commission", Wallet, "center", "weekly"], ["catalog", Boxes, "Product catalog", "Equipment, site requirements and demo pricing"], ["roi", Calculator, "ROI calculator", "Estimate monthly earnings and payback"], ["quote", FileText, "New quote", "Prepare a quote for an open lead"], ["performance", ChartNoAxesCombined, "My performance", "Sales, orders, monthly target and commission"], ["owner", Store, "Owner preview", "Try the SAAT Business request flow"], ["profile", Settings, "Agent profile", "Change country, language or reset this demo"]].map(([key, icon, title, desc]) => <Row to={key} key={key} icon={icon} title={t(title)} sub={t(desc)} />)}
 <Section title="Integrations" />
 <Row icon={Settings} title="Facebook Messenger" sub={messenger ? "Saat Industries · Live test" : "Demo mode · Private test sign-in"} to="integrations" />
 {s.k === "VN" && <a href="./vietnam.html">
   <Row icon={Map} title={t("Vietnam pilot")} sub={t("Platform roles, economics and rollout (English)")} />
 </a>}</>;
}
