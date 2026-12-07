'use strict';
/* =========================================================
   nexo.p Projektplaner – Kern: Konstanten, Hilfen, Daten
   ========================================================= */
const APP_VERSION = '2.2.0';
const LS_KEY = 'nexop.planer.v2';
const LS_V1 = 'projektplaner.daten.v1';

const PRIOS = [
  { k: 'dringend', label: 'Dringend', color: '#FF453A', lvl: 4 },
  { k: 'hoch', label: 'Hoch', color: '#FF9F0A', lvl: 3 },
  { k: 'mittel', label: 'Mittel', color: '#FFD60A', lvl: 2 },
  { k: 'niedrig', label: 'Niedrig', color: '#8E8E93', lvl: 1 }
];
const PRIO = Object.fromEntries(PRIOS.map(p => [p.k, p]));
const TSTAT = { offen: { label: 'Offen', color: '#AEAEB2', bg: 'rgba(142,142,147,.2)' }, inarbeit: { label: 'In Arbeit', color: '#64D2FF', bg: 'rgba(100,210,255,.16)' }, erledigt: { label: 'Erledigt', color: '#30D158', bg: 'rgba(48,209,88,.16)' } };
const CUST_COLORS = [['Blau', '#4C8DF6'], ['Türkis', '#2FB5A8'], ['Violett', '#9B7BF2'], ['Grün', '#5BBE6A'], ['Schiefer', '#7D8FA8'], ['Rosé', '#E07A9F'], ['Petrol', '#3A9DC4'], ['Oliv', '#9AAE4A'], ['Lavendel', '#B48FD9'], ['Kupfer', '#C9785A']];
const STAGE_COLORS = [['Grau', '#98989D'], ['Blau', '#0A84FF'], ['Indigo', '#5E5CE6'], ['Violett', '#BF5AF2'], ['Sand', '#C9A15B'], ['Cyan', '#64D2FF'], ['Mint', '#66D4CF'], ['Grün', '#30D158'], ['Gelb', '#FFD60A'], ['Pink', '#FF375F'], ['Braun', '#AC8E68'], ['Orange', '#FF9F0A']];
const DEFAULT_STAGES = [['Briefing', '#98989D'], ['Start', '#0A84FF'], ['Ausarbeitung', '#5E5CE6'], ['Wartestatus intern', '#BF5AF2', 'opt'], ['Wartestatus extern', '#C9A15B', 'opt'], ['Finalisierung', '#64D2FF'], ['Archivierung', '#66D4CF', 'done'], ['Abgeschlossen', '#30D158', 'done']];
const DASH_CARDS = [['kpis', 'Kennzahlen'], ['heute', 'Heute'], ['deadlines', 'Deadlines'], ['anstehend', 'Anstehend'], ['aktive', 'Aktive Projekte'], ['stadien', 'Projekte nach Stadium']];
const LOCATIONS = ['Bruneck', 'Innsbruck', 'Oberdorf'];
const ICE = '#7FD3FF', RED = '#FF6961';
const CLIENT_FIELDS = [['pm', 'Projektmanager', 'person', 'user'], ['am', 'Account Manager', 'person', 'user'], ['phone', 'Telefon', 'tel', 'phone'], ['email', 'E-Mail', 'email', 'mail'],
  ['location', 'Standort', 'text', 'mappin'], ['lang', 'Sprache', 'lang', 'lang'], ['industry', 'Branche', 'text', 'tag'], ['website', 'Website', 'url', 'globe'], ['notes', 'Notizen', 'textarea', 'edit']];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const isMobile = () => matchMedia('(max-width:760px)').matches;
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtH = n => (Math.round(n * 10) / 10).toLocaleString('de-DE');
const by = (f, dir = 1) => (a, b) => { const x = f(a), y = f(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; };

/* Datum */
const DAY = 864e5;
const pad2 = n => String(n).padStart(2, '0');
const isoD = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => isoD(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return isoD(d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / DAY);
const mondayOf = s => { const d = parseD(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoD(d); };
function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / DAY + 1) / 7); }
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MON3 = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function fmtS(s) { if (!s) return '–'; const d = parseD(s); return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear() !== new Date().getFullYear() ? String(d.getFullYear()).slice(2) : ''}`; }
function fmtL(s) { if (!s) return '–'; const d = parseD(s); return `${WD[d.getDay()]}, ${d.getDate()}. ${MON3[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; }
function fmtD(s) { if (!s) return '–'; const d = parseD(s); return `${d.getDate()}. ${MON3[d.getMonth()]} ${d.getFullYear()}`; }
const fmtRange = p => (p.start || p.end) ? `${fmtS(p.start)} – ${fmtS(p.end)}` : 'ohne Zeitraum';
function rel(s) { const n = diffDays(today(), s); if (n === 0) return 'heute'; if (n === 1) return 'morgen'; if (n === -1) return 'gestern'; return n > 0 ? `in ${n} Tagen` : `${-n} Tage überfällig`; }

/* =========================================================
   Zustand
   ========================================================= */
function defaultSettings() {
  return { side: 'left', collapsed: false, compact: false, splash: true, dueDays: 7, upcomingDays: 30, dash: DASH_CARDS.map(([id]) => ({ id, on: true })),
    showWaiting: true, showIce: true, feat: { ice: true, actual: true, pinned: true }, ganttZoom: 'monat', ganttWeekends: true,
    statusView: 'kanban', projView: 'tabelle', savedFilters: [], open: { darst: true, stadien: true } };
}
function freshState() {
  return { version: 2, updatedAt: 0, nextColor: 0,
    stages: DEFAULT_STAGES.map(([name, color, f]) => ({ id: uid(), name, color, optional: f === 'opt', done: f === 'done', visible: true })),
    people: [], clients: [], projects: [], tasks: [], settings: defaultSettings() };
}
function normalize(s) {
  if (!s || s.version !== 2 || !Array.isArray(s.stages) || !s.stages.length) return freshState();
  const d = defaultSettings();
  s.settings = { ...d, ...(s.settings || {}) };
  s.settings.feat = { ...d.feat, ...(s.settings.feat || {}) };
  s.settings.open = { ...d.open, ...(s.settings.open || {}) };
  const ids = new Set((s.settings.dash || []).map(x => x.id));
  s.settings.dash = (s.settings.dash || []).filter(x => DASH_CARDS.some(([id]) => id === x.id)).concat(DASH_CARDS.filter(([id]) => !ids.has(id)).map(([id]) => ({ id, on: true })));
  s.settings.savedFilters = s.settings.savedFilters || [];
  s.stages = s.stages.map(x => ({ optional: false, done: false, visible: true, ...x }));
  s.people = (s.people || []).map(p => ({ location: '', ...p }));
  s.clients = (s.clients || []).map(c => ({ active: true, color: '#4C8DF6', pm: '', am: '', phone: '', email: '', location: '', lang: [], industry: '', website: '', notes: '', ...c }));
  const st0 = s.stages[0].id;
  s.projects = (s.projects || []).map(p => ({ clientId: '', prio: 'mittel', start: '', end: '', hoursPlanned: 0, pmId: '', amId: '', memberIds: [], onIce: false, pinned: false, notes: '', progress: 0, ...p }))
    .map(p => s.stages.some(x => x.id === p.stageId) ? p : { ...p, stageId: st0 });
  const pids = new Set(s.projects.map(p => p.id));
  s.tasks = (s.tasks || []).filter(t => pids.has(t.projectId)).map(t => ({ desc: '', assigneeId: '', prio: 'mittel', status: 'offen', due: '', hoursPlanned: 0, hoursActual: 0, note: '', pinned: false, ...t }));
  s.nextColor = s.nextColor || 0;
  return s;
}
let S;
try { S = normalize(JSON.parse(store.get(LS_KEY) || 'null')); } catch { S = freshState(); }

const ui = {
  q: '', filters: {}, sort: { projekte: { k: 'end', d: 1 }, aufgaben: { k: 'due', d: 1 } }, taskTab: 'prio', taskSel: null, clientFilter: 'aktiv', clientQ: '',
  ganttStart: null, ganttOpen: {}, unfold: {}, listFold: {}, projTaskFilter: 'offen', openNote: {}, clientShow: {}, more: false, period: 'quartal', stageColorFor: null, lastView: null, lastId: null
};

/* Abfragen */
const stage = id => S.stages.find(s => s.id === id);
const stageIdx = id => S.stages.findIndex(s => s.id === id);
const client = id => S.clients.find(c => c.id === id);
const person = id => S.people.find(p => p.id === id);
const proj = id => S.projects.find(p => p.id === id);
const task = id => S.tasks.find(t => t.id === id);
const tasksOf = pid => S.tasks.filter(t => t.projectId === pid);
const isDone = p => !!stage(p.stageId)?.done;
const isActive = p => !isDone(p) && !p.onIce;
const isOver = p => isActive(p) && p.end && p.end < today();
const tDone = t => t.status === 'erledigt';
const tOver = t => !tDone(t) && t.due && t.due < today();
const cColor = cid => client(cid)?.color || '#6B6B70';
const feat = k => S.settings.feat[k] !== false;
function progressOf(p) {
  const ts = tasksOf(p.id);
  if (ts.length) {
    const tot = ts.reduce((a, t) => a + (num(t.hoursPlanned) || 0), 0);
    if (tot > 0) return Math.round(ts.filter(tDone).reduce((a, t) => a + num(t.hoursPlanned), 0) / tot * 100);
    return Math.round(ts.filter(tDone).length / ts.length * 100);
  }
  return isDone(p) ? 100 : Math.round(num(p.progress));
}
const hoursActual = p => tasksOf(p.id).reduce((a, t) => a + num(t.hoursActual), 0);
const hoursPlanned = p => num(p.hoursPlanned) || tasksOf(p.id).reduce((a, t) => a + num(t.hoursPlanned), 0);
const countIn = sid => S.projects.filter(p => p.stageId === sid).length;
function initials(name) { const w = String(name || '?').trim().split(/\s+/).filter(x => /^[A-Za-zÄÖÜäöü0-9]/.test(x)); return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toUpperCase(); }
const PCOL = ['#4C8DF6', '#9B7BF2', '#2FB5A8', '#C9785A', '#E07A9F', '#5BBE6A', '#3A9DC4', '#B48FD9'];
function personColor(id) { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PCOL[h % PCOL.length]; }
function nextClientColor() { const c = CUST_COLORS[S.nextColor % CUST_COLORS.length][1]; S.nextColor++; return c; }

/* Speichern */
let lastSaved = S.updatedAt || 0;
function save() {
  S.updatedAt = Date.now();
  const ok = store.set(LS_KEY, JSON.stringify(S));
  lastSaved = S.updatedAt;
  if (!ok) toast('Speichern im Browser fehlgeschlagen – bitte exportieren.');
}
function commit(opts = {}) { save(); if (opts.quiet) { renderSide(); } else render(); }

/* =========================================================
   Übernahme aus Version 1 und Beispieldaten
   ========================================================= */
const V1_MAP = { 'anfrage': 'Briefing', 'planung': 'Ausarbeitung', 'einreichung': 'Finalisierung', 'genehmigt': 'Archivierung', 'ausführung': 'Ausarbeitung', 'abgeschlossen': 'Abgeschlossen' };
function fromV1(v1) {
  const s = freshState();
  const byName = n => s.stages.find(x => x.name.toLowerCase() === String(n).toLowerCase());
  const stMap = {};
  (v1.stages || []).forEach(st => { const target = byName(st.name) || byName(V1_MAP[String(st.name).toLowerCase()] || '') || (st.done ? byName('Abgeschlossen') : s.stages[0]); stMap[st.id] = target.id; });
  (v1.clients || []).forEach((c, i) => {
    const extra = [c.contact && `Ansprechpartner: ${c.contact}`, c.vat && `MwSt.-Nr.: ${c.vat}`, c.pec && `PEC: ${c.pec}`, c.notes].filter(Boolean).join('\n');
    s.clients.push({ id: c.id || uid(), name: c.name || 'Kunde', active: true, color: CUST_COLORS[i % CUST_COLORS.length][1], pm: '', am: '', phone: c.phone || '', email: c.email || '', location: c.address || '', lang: [], industry: '', website: '', notes: extra });
  });
  s.nextColor = s.clients.length;
  (v1.projects || []).forEach(p => {
    const id = p.id || uid();
    s.projects.push({ id, name: p.name || 'Projekt', clientId: p.clientId || '', stageId: stMap[p.stageId] || s.stages[0].id, prio: PRIO[p.prio] ? p.prio : 'mittel', start: p.start || '', end: p.end || '',
      hoursPlanned: 0, pmId: '', amId: '', memberIds: [], onIce: false, pinned: false, notes: p.notes || '', progress: num(p.progress), createdAt: p.createdAt || Date.now() });
    (p.tasks || []).forEach(t => s.tasks.push({ id: t.id || uid(), projectId: id, title: t.title || 'Aufgabe', desc: '', assigneeId: '', prio: 'mittel', status: t.done ? 'erledigt' : 'offen', due: t.due || '', hoursPlanned: 0, hoursActual: 0, note: '', pinned: false, createdAt: Date.now(), doneAt: t.done ? Date.now() : null }));
  });
  return normalize(s);
}
function isV1(d) { return !!d && d.version !== 2 && Array.isArray(d.projects) && Array.isArray(d.stages); }

function sampleData() {
  const s = freshState(); const st = n => s.stages.find(x => x.name === n).id; const t = today(); const d = n => addDays(t, n);
  const P = (name, loc) => { const p = { id: uid(), name, location: loc }; s.people.push(p); return p.id; };
  const ag = P('Anna Gruber', 'Bruneck'), lp = P('Lukas Pichler', 'Innsbruck'), sm = P('Sara Mair', 'Oberdorf'), th = P('Tobias Huber', 'Bruneck');
  const C = (name, extra = {}) => { const c = { id: uid(), name, active: true, color: CUST_COLORS[s.nextColor++ % 10][1], pm: '', am: '', phone: '', email: '', location: '', lang: [], industry: '', website: '', notes: '', ...extra }; s.clients.push(c); return c.id; };
  const hs = C('Hotel Sonnenhof', { pm: ag, industry: 'Hotellerie', lang: ['DE', 'IT'] }), dl = C('Dolomiti Logistik', { pm: th }), kt = C('Kellerei Talhof', { pm: ag, location: 'Tramin', industry: 'Weinbau', lang: ['IT', 'DE'] }),
    am = C('Alpenmed Klinik'), tm = C('Tischlerei Mair'), bw = C('Bergwerk Sportswear', { lang: ['DE', 'EN'] }), gp = C('Gemeinde Pfalzen');
  const Pr = (name, clientId, sn, prio, a, b, hrs, pm, members, tasks = [], extra = {}) => {
    const id = uid();
    s.projects.push({ id, name, clientId, stageId: st(sn), prio, start: d(a), end: d(b), hoursPlanned: hrs, pmId: pm, amId: th, memberIds: members, onIce: false, pinned: false, notes: '', progress: 0, createdAt: Date.now(), ...extra });
    tasks.forEach(([title, who, pr, status, due, hp, ha, note]) => s.tasks.push({ id: uid(), projectId: id, title, desc: '', assigneeId: who, prio: pr, status, due: due == null ? '' : d(due), hoursPlanned: hp, hoursActual: ha, note: note || '', pinned: false, createdAt: Date.now(), doneAt: status === 'erledigt' ? parseD(d(due == null ? -3 : Math.min(due, -1))).getTime() : null }));
    return id;
  };
  const w1 = Pr('Website-Relaunch', hs, 'Ausarbeitung', 'hoch', -35, 11, 120, ag, [lp, sm], [
    ['Konzept & Sitemap', ag, 'hoch', 'erledigt', -21, 20, 22], ['Bildrechte klären', th, 'dringend', 'offen', -2, 2, 1], ['Design Startseite', ag, 'hoch', 'inarbeit', 2, 24, 18, 'Hero-Bild in zwei Varianten zeigen, Kunde entscheidet im Termin.'],
    ['Umsetzung Buchungsstrecke', lp, 'hoch', 'offen', 8, 30, 0], ['Texte DE/IT/EN einpflegen', sm, 'mittel', 'offen', 9, 8, 0]], { pinned: true });
  Pr('Messeauftritt 2027', dl, 'Start', 'dringend', -7, 53, 160, th, [ag], [['Messestand-Maße anfragen', th, 'dringend', 'erledigt', -1, 1, 1], ['Standfläche reservieren', th, 'dringend', 'offen', 3, 1, 0], ['Konzept Stand', ag, 'hoch', 'offen', 14, 24, 0]], { pinned: true });
  Pr('Imagefilm Weinlese', kt, 'Wartestatus extern', 'mittel', -53, 8, 90, lp, [sm], [['Angebot Kellerei freigeben', lp, 'dringend', 'offen', 0, 1, 0.5], ['Rohschnitt Abnahme', lp, 'mittel', 'offen', 8, 6, 0], ['Drehtag Weinlese', lp, 'hoch', 'erledigt', -40, 16, 18]]);
  Pr('Katalog Sommer 2027', tm, 'Ausarbeitung', 'hoch', -21, -3, 60, sm, [], [['Druckfreigabe Katalog', sm, 'hoch', 'offen', -3, 4, 3], ['Produktfotos auswählen', sm, 'mittel', 'erledigt', -12, 8, 9]]);
  Pr('Patienten-Broschüre', am, 'Finalisierung', 'mittel', -36, 4, 40, sm, [], [['Druckdaten prüfen', sm, 'mittel', 'offen', 0, 3, 1], ['Korrekturrunde 2', sm, 'mittel', 'offen', 2, 4, 0], ['Texte lektorieren', ag, 'mittel', 'erledigt', -10, 6, 6]]);
  Pr('Logo-Refresh', gp, 'Ausarbeitung', 'niedrig', -67, 55, 50, ag, [], [['Varianten skizzieren', ag, 'niedrig', 'erledigt', -50, 12, 14]], { onIce: true });
  Pr('Newsletter-Setup', hs, 'Wartestatus intern', 'niedrig', -14, 13, 24, ag, [], [['Vorlage Newsletter', ag, 'niedrig', 'inarbeit', 11, 6, 2]]);
  Pr('Social-Media-Kampagne', bw, 'Briefing', 'mittel', 28, 114, 40, lp, []);
  Pr('Onlineshop Erweiterung', bw, 'Briefing', 'hoch', 7, 81, 80, th, [lp]);
  Pr('Jahresbericht 2026', am, 'Archivierung', 'niedrig', -97, -10, 110, sm, [], [['Layout', sm, 'mittel', 'erledigt', -30, 60, 70], ['Druck', sm, 'mittel', 'erledigt', -12, 10, 12]]);
  s.settings = defaultSettings();
  return normalize(s);
}
