import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, animate, motion, useReducedMotion } from 'motion/react';
import { DAY, events, freshLeads, person, seedLeads, seedLog, sourceColor, sources, stages, team } from './data.js';

const cad = (n) => `$${Math.round(n).toLocaleString('en-CA')}`;
const spring = { type: 'spring', stiffness: 340, damping: 32 };
const pop = { type: 'spring', stiffness: 300, damping: 18 };
const Press = (p) => <motion.button whileTap={{ scale: 0.96 }} transition={spring} {...p} />;
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);
const dayDiff = (t) => Math.round((midnight(t) - midnight(Date.now())) / DAY);
const short = (t) => new Date(t).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const clock = (t) => new Date(t).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
const ago = (t) => { const d = -dayDiff(t); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 7 ? `${d} days ago` : short(t); };
const dueText = (t) => { const d = dayDiff(t); return d < 0 ? `${-d} ${d === -1 ? 'day' : 'days'} late` : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : short(t); };
const initials = (n) => n.split(' ').map((x) => x[0]).join('');
const isOpen = (l) => l.stage !== 'Won' && l.stage !== 'Lost';
const sum = (l) => l.reduce((s, x) => s + x.value, 0);

function Num({ value, fmt = (n) => String(Math.round(n)) }) {
  const ref = useRef(null), was = useRef(value), calm = useReducedMotion();
  useEffect(() => {
    if (calm) { ref.current.textContent = fmt(value); return; }
    const c = animate(was.current, value, { duration: 0.6, ease: 'easeOut', onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v); } });
    was.current = value;
    return () => c.stop();
  }, [value, calm]);
  return <span ref={ref} style={{ color: 'inherit' }}>{fmt(was.current)}</span>;
}
const Face = ({ id, s }) => { const p = person[id]; return <span className={`face${s ? ' s' : ''}`} title={p ? p.name : 'No owner yet'} style={{ background: p ? p.color : '#857B94' }}>{p ? initials(p.name) : '?'}</span>; };
const Pill = ({ stage }) => <span className={`pill ${stage.toLowerCase().split(' ')[0]}`}>{stage}</span>;
const X = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>;
const icons = {
  overview: 'M4 20V10M10 20V4M16 20v-7M22 20H2', pipeline: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z', leads: 'M4 6h16M4 12h16M4 18h10',
  log: 'M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.4M3.5 4v4.4h4.4', team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.4-3.6 2.8-5.5 6.5-5.5s6.1 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2',
};

function Dialog({ close, label, className, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const back = document.activeElement;
    ref.current.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll('button:not(:disabled),a,input,select,textarea')], at = document.activeElement;
      if (!f.length) return;
      if (e.shiftKey && (at === f[0] || at === ref.current)) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && at === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; back?.focus?.({ preventScroll: true }); };
  }, []);
  return (<>
    <motion.div className="shade" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
    <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={className} transition={spring} {...rest}><button className="x" onClick={close} aria-label="Close"><X /></button>{children}</motion.div>
  </>);
}

function Gate({ enter }) {
  const calm = useReducedMotion();
  const cols = [seedLeads.slice(0, 7), seedLeads.slice(7, 14), seedLeads.slice(14, 21)];
  return (
    <main className="gate">
      <div className="say">
        <h1>TTFC Sales CRM</h1>
        <p>Leads for the festival arrive on their own. The team works them from first email to signed deal, and every change is on record.</p>
        <div className="ways">
          <Press onClick={() => enter('maya')}><span><b>Look around as an admin</b><span>Sees every lead, the team and collection</span></span><Face id="maya" /></Press>
          <Press onClick={() => enter('owen')}><span><b>Look around as a salesperson</b><span>Sees only the leads they own</span></span><Face id="owen" /></Press>
        </div>
      </div>
      <div className="rain" aria-hidden="true">
        {cols.map((c, i) => (
          <motion.div className="col" key={i} initial={{ y: i % 2 ? -60 : 60 }} animate={calm ? { y: 0 } : { y: i % 2 ? [-60, 40] : [60, -40] }} transition={{ duration: 16 + i * 3, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}>
            {c.map((l) => <div className="mini" key={l.id}><b>{l.company}</b>{l.interest}<i style={{ background: sourceColor[l.source] }} /></div>)}
          </motion.div>
        ))}
      </div>
    </main>
  );
}

function Weeks({ leads }) {
  const [hot, setHot] = useState(null), [table, setTable] = useState(false);
  const data = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const end = midnight(Date.now()) + DAY - (11 - i) * 7 * DAY, start = end - 7 * DAY;
    return { start, end, n: leads.filter((l) => l.added >= start && l.added < end).length };
  }), [leads]);
  const max = Math.max(4, Math.ceil(Math.max(...data.map((d) => d.n)) / 4) * 4), ticks = [0, max / 4, max / 2, (max * 3) / 4, max];
  const span = (d) => `${short(d.start)} to ${short(d.end - DAY)}`;
  return (
    <section className="panel">
      <div className="cap"><h2>New leads each week</h2><button onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show as table'}</button></div>
      {table ? <table className="plain"><thead><tr><th>Week</th><th>New leads</th></tr></thead><tbody>{data.map((d) => <tr key={d.start}><td>{span(d)}</td><td>{d.n}</td></tr>)}</tbody></table> : (
        <div className="plot" onMouseLeave={() => setHot(null)}>
          <div className="ygrid">{ticks.map((t) => <i key={t} style={{ bottom: `${(t / max) * 100}%` }}><span>{t}</span></i>)}</div>
          <div className="cols">
            {data.map((d, i) => (
              <button key={i} aria-label={`${span(d)}, ${d.n} new leads`} onMouseEnter={() => setHot(i)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} onClick={() => setHot(i)}>
                <motion.b style={{ height: `${(d.n / max) * 100}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1, opacity: hot === null || hot === i ? 1 : 0.45 }} transition={{ scaleY: { ...spring, delay: i * 0.03 }, opacity: { duration: 0.12 } }} />
              </button>
            ))}
            {hot !== null && <div className="tip" style={{ left: `${((hot + 0.5) / 12) * 100}%`, top: `calc(${(1 - data[hot].n / max) * 100}% - .5rem)`, transform: `translate(${hot < 2 ? -20 : hot > 9 ? -80 : -50}%,-100%)` }}><b>{data[hot].n} {data[hot].n === 1 ? 'lead' : 'leads'}</b><br />{span(data[hot])}</div>}
          </div>
          <div className="xs">{data.map((d, i) => <span key={i}>{short(d.start)}</span>)}</div>
        </div>)}
    </section>
  );
}
function Bars({ title, rows, fmt }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="panel">
      <div className="cap"><h2>{title}</h2></div>
      <ul className="hbars">{rows.map((r, i) => (
        <li key={r.name}><div className="t"><span>{r.name}{r.sub && <span className="soft"> {r.sub}</span>}</span><b><Num value={r.n} fmt={fmt} /></b></div>
          <div className="r"><motion.i style={{ background: r.color, width: `${(r.n / max) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ ...spring, delay: i * 0.05 }} /></div></li>
      ))}</ul>
    </section>
  );
}

function Overview({ leads, open, me, go, collect }) {
  const live = leads.filter(isOpen), won = leads.filter((l) => l.stage === 'Won'), lost = leads.filter((l) => l.stage === 'Lost');
  const due = live.filter((l) => l.due && dayDiff(l.due) <= 1).sort((a, b) => a.due - b.due);
  return (<>
    <div className="head"><h1>{me.role === 'Admin' ? 'Overview' : 'Your overview'}</h1>{collect}</div>
    <div className="lead">
      <div><span>Open pipeline</span><div className="n"><Num value={sum(live)} fmt={cad} /></div></div>
      <div><span>Won so far</span><div className="n"><Num value={sum(won)} fmt={cad} /></div></div>
      <div><span>Win rate</span><div className="n"><Num value={(won.length / Math.max(1, won.length + lost.length)) * 100} fmt={(n) => `${Math.round(n)}%`} /></div></div>
      <div><span>New this week</span><div className="n"><Num value={leads.filter((l) => l.added > midnight(Date.now()) - 6 * DAY).length} /></div></div>
    </div>
    <div className="two">
      <Weeks leads={leads} />
      <Bars title="Where leads come from" rows={sources.map((s) => ({ name: s, n: leads.filter((l) => l.source === s).length, color: sourceColor[s] }))} />
    </div>
    <div className="two">
      <section className="panel todo">
        <div className="cap"><h2>Follow up next</h2><button onClick={() => go('leads')}>See all leads</button></div>
        {due.length ? <ul><AnimatePresence initial={false}>{due.slice(0, 6).map((l) => (
          <motion.li key={l.id} layout exit={{ opacity: 0, x: 30 }}><button onClick={() => open(l.id)}><Face id={l.owner} s /><span><b>{l.name}</b> <span className="soft">{l.company}</span></span><span className={`when ${dayDiff(l.due) < 0 ? 'late' : ''}`}>{dueText(l.due)}</span></button></motion.li>
        ))}</AnimatePresence></ul> : <p className="soft">Nothing due today or tomorrow.</p>}
      </section>
      <Bars title="Open value by stage" fmt={cad} rows={stages.slice(0, 4).map((s) => { const l = live.filter((x) => x.stage === s); return { name: s, sub: `${l.length} ${l.length === 1 ? 'lead' : 'leads'}`, n: sum(l), color: '#C2246F' }; })} />
    </div>
  </>);
}

function Pipeline({ leads, open, move }) {
  const [over, setOver] = useState(null), board = useRef(null), dragged = useRef(false);
  const [event, setEvent] = useState('');
  const fine = useMemo(() => matchMedia('(pointer:fine)').matches, []);
  const laneAt = (x, y) => [...board.current.querySelectorAll('.lane')].find((n) => { const b = n.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top - 40 && y <= b.bottom + 40; })?.dataset.stage || null;
  const at = (e) => { const p = e.changedTouches?.[0] || e; return laneAt(p.clientX, p.clientY); };
  const list = leads.filter((l) => !event || l.event === event);
  return (<>
    <div className="head"><h1>Pipeline</h1><select aria-label="Event" value={event} onChange={(e) => setEvent(e.target.value)}><option value="">All events</option>{events.map((x) => <option key={x}>{x}</option>)}</select></div>
    <p className="soft" style={{ margin: '-.8rem 0 1rem' }}>{fine ? 'Drag a card to move it along.' : 'Swipe across for later stages. Use the menu on a card to move it.'}</p>
    <LayoutGroup><div className="board" ref={board}>
      {stages.map((s) => {
        const l = list.filter((x) => x.stage === s).sort((a, b) => (b.moved || b.added) - (a.moved || a.added));
        return (
          <section key={s} className={`lane${over === s ? ' over' : ''}`} data-stage={s} aria-label={s}>
            <header><b>{s}</b><span>{l.length}, {cad(sum(l))}</span></header>
            <ol>
              {l.slice(0, 7).map((x) => (
                <motion.li key={x.id} layoutId={`c-${x.id}`} className="tick" transition={spring} drag={fine} dragSnapToOrigin dragMomentum={false}
                  whileDrag={{ scale: 1.05, rotate: 2, zIndex: 20, boxShadow: '0 18px 34px #1e123044' }}
                  onDragStart={() => { dragged.current = true; }}
                  onDrag={(e) => { const to = at(e); if (to !== over) setOver(to); }}
                  onDragEnd={(e) => { const to = at(e); setOver(null); setTimeout(() => { dragged.current = false; }, 0); if (to && to !== x.stage) move(x.id, to); }}>
                  <button className="open" onClick={() => { if (!dragged.current) open(x.id); }}><b>{x.company}</b><span className="soft">{x.name}</span></button>
                  <div className="meta"><span>{x.value ? cad(x.value) : x.interest}</span><Face id={x.owner} s /></div>
                  <select aria-label={`Move ${x.company}`} value={x.stage} onChange={(e) => move(x.id, e.target.value)}>{stages.map((q) => <option key={q}>{q}</option>)}</select>
                </motion.li>
              ))}
              {!l.length && <li className="ghost">Nothing here yet</li>}
            </ol>
            {l.length > 7 && <p className="more">and {l.length - 7} more in Leads</p>}
          </section>);
      })}
    </div></LayoutGroup>
  </>);
}

function Leads({ leads, open, collect }) {
  const [q, setQ] = useState(''), [stage, setStage] = useState(''), [source, setSource] = useState(''), [sort, setSort] = useState(['added', -1]), [cap, setCap] = useState(20);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase(), [k, d] = sort;
    return leads.filter((l) => (!stage || l.stage === stage) && (!source || l.source === source) && (!t || `${l.name} ${l.company} ${l.title} ${l.interest} ${l.event}`.toLowerCase().includes(t)))
      .sort((a, b) => { const x = k === 'stage' ? stages.indexOf(a.stage) - stages.indexOf(b.stage) : typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]; return x * d; });
  }, [leads, q, stage, source, sort]);
  const H = ({ k, children, className }) => <th className={className} aria-sort={sort[0] === k ? (sort[1] > 0 ? 'ascending' : 'descending') : 'none'}><button onClick={() => setSort(([a, d]) => [k, a === k ? -d : k === 'name' ? 1 : -1])}>{children} {sort[0] === k ? (sort[1] > 0 ? '↑' : '↓') : ''}</button></th>;
  return (<>
    <div className="head"><h1>Leads</h1>{collect}</div>
    <div className="filters">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, company or event" aria-label="Search leads" />
      <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Stage"><option value="">Every stage</option>{stages.map((s) => <option key={s}>{s}</option>)}</select>
      <select value={source} onChange={(e) => setSource(e.target.value)} aria-label="Source"><option value="">Every source</option>{sources.map((s) => <option key={s}>{s}</option>)}</select>
    </div>
    <p className="soft" aria-live="polite" style={{ marginBottom: '.7rem' }}>{list.length} {list.length === 1 ? 'lead' : 'leads'} worth {cad(sum(list))}</p>
    <div className="tablewrap">
      <table className="leads">
        <thead><tr><H k="name">Lead</H><H k="stage">Stage</H><H k="value" className="num">Value</H><th>Event</th><th>Source</th><th>Owner</th><H k="added">Added</H></tr></thead>
        <tbody>{list.slice(0, cap).map((l) => (
          <motion.tr key={l.id} onClick={() => open(l.id)} initial={l.fresh ? { backgroundColor: '#FBE0EC' } : false} animate={{ backgroundColor: '#FBE0EC00' }} transition={{ duration: 2.5, delay: 0.4 }}>
            <td><button onClick={(e) => { e.stopPropagation(); open(l.id); }}>{l.name}</button><span className="soft">{l.company}</span></td>
            <td><Pill stage={l.stage} /></td><td className="num">{l.value ? cad(l.value) : 'No fee'}</td>
            <td className="ev">{l.event}</td><td className="src"><span className="dot" style={{ background: sourceColor[l.source] }} />{l.source}</td>
            <td className="own"><Face id={l.owner} s /></td><td className="soft age">{ago(l.added)}</td>
          </motion.tr>))}</tbody>
      </table>
      {!list.length && <div className="none"><p>No leads match those filters.</p><p style={{ marginTop: '1rem' }}><Press className="btn quiet" onClick={() => { setQ(''); setStage(''); setSource(''); }}>Clear filters</Press></p></div>}
    </div>
    {list.length > cap && <p style={{ marginTop: '1rem', textAlign: 'center' }}><Press className="btn quiet" onClick={() => setCap(cap + 30)}>Show more</Press></p>}
  </>);
}

function Log({ log, byId, open }) {
  const [cap, setCap] = useState(40);
  const days = [];
  log.slice(0, cap).forEach((e) => { const d = midnight(e.at); if (days.at(-1)?.d !== d) days.push({ d, items: [] }); days.at(-1).items.push(e); });
  return (<>
    <div className="head"><h1>Change log</h1></div>
    <section className="panel log">{days.map(({ d, items }) => {
      const n = dayDiff(d);
      return <div key={d}><h2>{n === 0 ? 'Today' : n === -1 ? 'Yesterday' : new Date(d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
        <ul><AnimatePresence initial={false}>{items.map((e) => { const l = byId[e.lead]; return (
          <motion.li key={e.id} layout="position" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}>
            {e.who ? <Face id={e.who} s /> : <span className="face s" style={{ background: '#857B94' }} title="Automatic">A</span>}
            <span><b>{e.who ? person[e.who].name : 'Automatic'}</b> {e.text.charAt(0).toLowerCase() + e.text.slice(1)}, <button onClick={() => open(l.id)} style={{ textDecoration: 'underline' }}>{l.company}</button>{e.note && <em>{e.note}</em>}</span><time>{clock(e.at)}</time>
          </motion.li>); })}</AnimatePresence></ul></div>;
    })}
    {log.length > cap && <p style={{ marginTop: '1.2rem' }}><Press className="btn quiet" onClick={() => setCap(cap + 60)}>Show older changes</Press></p>}</section>
  </>);
}

function Team({ leads }) {
  return (<>
    <div className="head"><h1>Team</h1></div>
    <div className="crew">{team.map((t) => { const l = leads.filter((x) => x.owner === t.id), w = l.filter((x) => x.stage === 'Won'); return (
      <section className="panel" key={t.id}>
        <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center' }}><Face id={t.id} /><div><h2>{t.name}</h2><span className="soft">{t.role}</span></div></div>
        <dl><dt>Open leads</dt><dd>{l.filter(isOpen).length}</dd><dt>Open value</dt><dd>{cad(sum(l.filter(isOpen)))}</dd><dt>Deals won</dt><dd>{w.length}</dd><dt>Won value</dt><dd>{cad(sum(w))}</dd></dl>
      </section>); })}</div>
    <section className="panel"><div className="cap"><h2>Who can do what</h2></div>
      <table className="plain"><thead><tr><th>Access</th><th style={{ textAlign: 'left' }}>Admin</th><th>Sales</th></tr></thead><tbody>
        {[['See leads', 'All of them', 'Their own'], ['Move a lead along', 'Yes', 'Yes'], ['Change the owner', 'Yes', 'No'], ['Collect new leads', 'Yes', 'No'], ['See the team page', 'Yes', 'No']].map(([a, b, c]) => <tr key={a}><td>{a}</td><td style={{ textAlign: 'left' }}>{b}</td><td>{c}</td></tr>)}
      </tbody></table></section>
  </>);
}

function Drawer({ lead, log, me, close, move, assign, note }) {
  const [text, setText] = useState('');
  const path = stages.slice(0, 5), at = lead.stage === 'Lost' ? -1 : path.indexOf(lead.stage);
  return (
    <Dialog className="drawer" label={lead.name} close={close} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}>
      <h2>{lead.name}</h2><p className="soft">{lead.title}, {lead.company}</p>
      <div className="steps" role="group" aria-label="Move to stage">{path.map((s, i) => <button key={s} onClick={() => move(lead.id, s)} aria-label={`Move to ${s}`} title={s}><motion.i animate={{ backgroundColor: i <= at ? '#C2246F' : '#E2DDE9' }} transition={{ delay: i <= at ? i * 0.05 : 0 }} /></button>)}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><Pill stage={lead.stage} /><b style={{ fontSize: '1.25rem' }}>{lead.value ? cad(lead.value) : 'No fee'}</b></div>
      <div className="fields">
        <label>Stage<select value={lead.stage} onChange={(e) => move(lead.id, e.target.value)}>{stages.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Owner{me.role === 'Admin' ? <select value={lead.owner || ''} onChange={(e) => assign(lead.id, e.target.value)}><option value="" disabled>No owner yet</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select> : <span>{person[lead.owner].name}</span>}</label>
        <label>Interested in<span>{lead.interest}</span></label><label>Event<span>{lead.event}</span></label>
        <label>Email<span style={{ overflowWrap: 'anywhere' }}>{lead.email}</span></label><label>Phone<span>{lead.phone}</span></label>
        <label>Came from<span>{lead.source}</span></label><label>Follow up<span className={lead.due && dayDiff(lead.due) < 0 ? 'when late' : ''}>{lead.due ? dueText(lead.due) : 'Nothing due'}</span></label>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { note(lead.id, text.trim()); setText(''); } }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What happened on the call?" aria-label="Add a note" />
        <Press className="btn quiet" type="submit" disabled={!text.trim()} style={{ marginTop: '.5rem' }}>Add note</Press>
      </form>
      <ol className="trail"><AnimatePresence initial={false}>{log.map((e) => (
        <motion.li key={e.id} layout="position" className={e.who ? '' : 'sys'} initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={spring}><b>{e.text}</b>{e.note && <p>{e.note}</p>}<div className="soft">{e.who ? person[e.who].name : 'Automatic'}, {ago(e.at)} at {clock(e.at)}</div></motion.li>
      ))}</AnimatePresence></ol>
    </Dialog>
  );
}

function Run({ close, keep }) {
  const [rows, setRows] = useState([]), [saved, setSaved] = useState(false);
  const all = useMemo(() => { const f = freshLeads(); return [f[0], f[1], { dup: 'a', company: seedLeads[4].company }, f[2], f[3], f[4], { dup: 'b', company: seedLeads[11].company }, f[5], f[6]]; }, []);
  const done = rows.length === all.length, fresh = all.filter((x) => !x.dup);
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setRows((r) => [all[r.length], ...r]), rows.length ? 420 : 900);
    return () => clearTimeout(t);
  }, [rows, done]);
  const n = rows.filter((x) => !x.dup).length, d = rows.length - n;
  return (
    <Dialog className="run" label="Collect leads" close={close} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
      <h2>{done ? `${n} new leads found` : 'Collecting leads'}</h2>
      <p className="soft">In the client’s version this runs on a schedule against real directories. Here it’s a replay with made-up companies.</p>
      <div className="meter"><motion.i style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: rows.length / all.length }} transition={spring} /></div>
      <p aria-live="polite">{n} new, {d} already in the CRM</p>
      <ul className="catch"><AnimatePresence initial={false}>{rows.map((x) => (
        <motion.li key={x.id || x.dup} layout className={x.dup ? 'dup' : ''} initial={{ opacity: 0, y: -24, scale: 0.95 }} animate={{ opacity: x.dup ? 0.65 : 1, y: 0, scale: 1 }} transition={pop}><b>{x.company}</b><span className="soft">{x.dup ? 'Skipped, already here' : x.interest}</span></motion.li>
      ))}</AnimatePresence></ul>
      <Press className="btn" disabled={!done || saved} onClick={() => { setSaved(true); keep(fresh); }} style={{ width: '100%' }}>{done ? `Add ${fresh.length} leads` : 'Looking through directories'}</Press>
    </Dialog>
  );
}

export default function App() {
  const [who, setWho] = useState(null), [page, setPage] = useState('overview');
  const [leads, setLeads] = useState(seedLeads), [log, setLog] = useState(seedLog);
  const [openId, setOpenId] = useState(null), [run, setRun] = useState(false), [toast, setToast] = useState(null);
  const k = useRef(0), me = person[who], admin = me?.role === 'Admin';
  const byId = useMemo(() => Object.fromEntries(leads.map((l) => [l.id, l])), [leads]);
  const mine = useMemo(() => (admin ? leads : leads.filter((l) => l.owner === who)), [leads, who, admin]);
  const myLog = useMemo(() => (admin ? log : log.filter((e) => byId[e.lead].owner === who)), [log, byId, who, admin]);

  const say = (t) => { const id = ++k.current; setToast({ t, id }); setTimeout(() => setToast((x) => (x?.id === id ? null : x)), 2400); };
  const record = (lead, text, note) => setLog((l) => [{ id: `n${++k.current}`, who, lead, text, note, at: Date.now() }, ...l]);
  const move = (id, stage) => {
    if (byId[id].stage === stage) return;
    setLeads((l) => l.map((x) => (x.id === id ? { ...x, stage, moved: Date.now(), due: stage === 'Won' || stage === 'Lost' ? null : Date.now() + 3 * DAY } : x)));
    record(id, stage === 'Lost' ? 'Marked as lost' : `Moved to ${stage}`);
    say(stage === 'Won' ? `${byId[id].company} signed` : `${byId[id].company} moved to ${stage}`);
  };
  const assign = (id, owner) => { setLeads((l) => l.map((x) => (x.id === id ? { ...x, owner } : x))); record(id, `Gave this to ${person[owner].name}`); };
  const keep = (fresh) => {
    setLeads((l) => [...fresh, ...l]);
    setLog((l) => [...fresh.map((x) => ({ id: `n${++k.current}`, who: null, lead: x.id, text: 'Added from directory scrape', at: Date.now() })), ...l]);
    setRun(false); setPage('leads'); say(`${fresh.length} leads added`);
  };
  const go = (p) => { setPage(p); scrollTo(0, 0); };
  const enter = (id) => { setWho(id); go('overview'); };
  const reset = () => { setLeads(seedLeads); setLog(seedLog); setOpenId(null); say('Sample data is back to the start'); };
  const collect = admin && <Press className="btn" onClick={() => setRun(true)}>Collect leads</Press>;
  const nav = [['overview', 'Overview'], ['pipeline', 'Pipeline'], ['leads', 'Leads'], ['log', 'Changes'], ...(admin ? [['team', 'Team']] : [])];
  const loose = mine.filter((l) => !l.owner).length;

  return (<>
    <div className="sample"><span><b>This is a sample version.</b> The deployed CRM is private to the client, so every lead, company and number here is made up.</span>{me ? <button onClick={reset}>Start over</button> : <a href="https://anvitsfreelance.tech/freelance#leads">Built by Anvit Deshpande</a>}</div>
    {!me ? <Gate enter={enter} /> : (
      <div className="shell">
        <aside className="side"><div className="in">
          <div className="mark">TTFC <small>Sales CRM</small></div>
          <nav aria-label="Main">{nav.map(([id, name]) => (
            <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => go(id)}>
              {page === id && <motion.span className="here" layoutId="here" transition={spring} />}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[id]} /></svg><span>{name}</span>
              {id === 'leads' && loose > 0 && <motion.em initial={{ scale: 0 }} animate={{ scale: 1 }} transition={pop} title="No owner yet">{loose}</motion.em>}
            </button>))}</nav>
          <div className="me"><Face id={who} /><div><div className="who">{me.name}</div><button onClick={() => setWho(null)}>Switch person</button></div></div>
        </div></aside>
        <main className="page"><AnimatePresence mode="wait" initial={false}>
          <motion.div key={page + who} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}>
            {page === 'overview' && <Overview leads={mine} open={setOpenId} me={me} go={go} collect={collect} />}
            {page === 'pipeline' && <Pipeline leads={mine} open={setOpenId} move={move} />}
            {page === 'leads' && <Leads leads={mine} open={setOpenId} collect={collect} />}
            {page === 'log' && <Log log={myLog} byId={byId} open={setOpenId} />}
            {page === 'team' && admin && <Team leads={leads} />}
          </motion.div>
        </AnimatePresence></main>
      </div>)}
    <AnimatePresence>{openId && me && byId[openId] && <Drawer key="d" lead={byId[openId]} me={me} log={log.filter((e) => e.lead === openId)} close={() => setOpenId(null)} move={move} assign={assign} note={(id, t) => record(id, 'Added a note', t)} />}</AnimatePresence>
    <AnimatePresence>{run && <Run key="r" close={() => setRun(false)} keep={keep} />}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div key={toast.id} className="toast" role="status" initial={{ y: 60, x: '-50%', opacity: 0 }} animate={{ y: 0, x: '-50%', opacity: 1 }} exit={{ y: 40, x: '-50%', opacity: 0 }} transition={spring}>{toast.t}</motion.div>}</AnimatePresence>
  </>);
}
