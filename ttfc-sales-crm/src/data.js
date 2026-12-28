// Every person, company, email and number in this file is made up for the sample.
export const DAY = 864e5;
export const stages = ['New', 'Contacted', 'In talks', 'Proposal sent', 'Won', 'Lost'];
export const sources = ['Directory scrape', 'Website form', 'Referral', 'Past attendee', 'LinkedIn'];
export const sourceColor = { 'Directory scrape': '#C2246F', 'Website form': '#D9730D', Referral: '#1F7FBF', 'Past attendee': '#3C8F4E', LinkedIn: '#7B57C8' };
export const events = ['Toronto flagship', 'Vancouver briefing', 'Montreal briefing', 'Calgary briefing', 'Ottawa briefing'];
export const interests = { Sponsor: [12000, 45000], Exhibitor: [3500, 9500], 'Group tickets': [1800, 7200], Speaker: [0, 0] };
export const team = [
  { id: 'maya', name: 'Maya Fernandes', role: 'Admin', color: '#C2246F' },
  { id: 'owen', name: 'Owen Clarke', role: 'Sales', color: '#1F7FBF' },
  { id: 'priya', name: 'Priya Nair', role: 'Sales', color: '#3C8F4E' },
  { id: 'luc', name: 'Luc Tremblay', role: 'Sales', color: '#7B57C8' },
];
export const person = Object.fromEntries(team.map((t) => [t.id, t]));

const first = 'Aisha Ben Carla Dev Elena Farid Grace Hugo Imani Jonas Kira Leo Mina Noah Olive Pavel Quinn Rosa Samir Tara Uma Viktor Wren Xavier Yara Zane'.split(' ');
const last = 'Abbott Bose Castillo Dube Eriksen Fontaine Gill Haddad Iyer Jansen Kaur Larsen Moreau Novak Okafor Pires Rahman Silva Tanaka Usman Varga Wong Yilmaz Zhou'.split(' ');
const coA = 'Northlake Bluefern Tidemark Copperline Halden Quillon Silverbirch Marrow Kestrelway Loomfield Ironwick Petrosa Vantora Oakhelm Driftpoint Larkspur Emberly Fennimore Galeworth Hartwell Juncture Moonrise Overland Saltbox Thornbury Wayfare'.split(' ');
const coB = 'Robotics,Analytics,Energy,Health,Systems,Labs,Logistics,Security,Capital,Materials'.split(',');
const title = 'Marketing director,Partnerships lead,Chief of staff,VP of sales,Events manager,Founder,Head of growth,Operations director'.split(',');

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = rng(2027);
const of = (l) => l[Math.floor(r() * l.length)];
const weighted = (l, w) => { let x = r() * w.reduce((a, b) => a + b, 0); return l[w.findIndex((v) => (x -= v) < 0)]; };
let serial = 0;
const used = new Set();
function lead(ageDays, forced = {}) {
  let company, tries = 0; do company = `${of(coA)} ${of(coB)}${tries++ > 40 ? ` ${serial}` : ''}`; while (used.has(company)); used.add(company);
  const f = of(first), l = of(last), interest = weighted(Object.keys(interests), [28, 38, 26, 8]), [lo, hi] = interests[interest];
  const stage = ageDays < 6 ? weighted(stages, [80, 20, 0, 0, 0, 0]) : ageDays < 25 ? weighted(stages, [12, 36, 28, 14, 4, 6]) : weighted(stages, [2, 12, 20, 18, 30, 18]);
  const now = Date.now();
  return {
    id: `L${++serial}`, name: `${f} ${l}`, company, title: of(title), email: `${f}.${l}@example.com`.toLowerCase(), phone: `(416) 555-01${String(serial % 100).padStart(2, '0')}`,
    source: weighted(sources, [44, 20, 10, 16, 10]), interest, event: weighted(events, [46, 16, 14, 14, 10]), value: Math.round((lo + r() * (hi - lo)) / 250) * 250,
    stage, owner: of(['owen', 'priya', 'luc', 'owen', 'priya', 'maya']), added: now - ageDays * DAY - r() * 6 * 36e5, due: ['Won', 'Lost'].includes(stage) ? null : now + Math.round((r() * 9 - 2.2)) * DAY, notes: [], ...forced,
  };
}
export const seedLeads = Array.from({ length: 74 }, (_, i) => lead((i / 74) ** 1.25 * 83 + r() * 1.5));
export const freshLeads = () => Array.from({ length: 7 }, () => lead(0, { stage: 'New', source: 'Directory scrape', added: Date.now(), due: Date.now() + DAY, owner: null, fresh: true }));

const path = ['New', 'Contacted', 'In talks', 'Proposal sent', 'Won'];
export const seedLog = seedLeads.flatMap((l) => {
  const out = [{ who: null, lead: l.id, text: `Added from ${l.source.toLowerCase()}`, at: l.added }];
  const end = l.stage === 'Lost' ? 2 : path.indexOf(l.stage), span = Date.now() - l.added;
  for (let i = 1; i <= end; i++) out.push({ who: l.owner, lead: l.id, text: `Moved to ${path[i]}`, at: l.added + (span * i) / (end + 1.3) });
  if (l.stage === 'Lost') out.push({ who: l.owner, lead: l.id, text: 'Marked as lost', at: l.added + span * 0.86 });
  return out;
}).sort((a, b) => b.at - a.at).map((e, i) => ({ ...e, id: `s${i}` }));
