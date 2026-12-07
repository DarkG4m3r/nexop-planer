/* =========================================================
   Oberfläche: Icons, Bausteine, Seitenleiste, Router, Overlays
   ========================================================= */
const I = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  status: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
  zeitplan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
  kunden: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.6 3 5.2"/>',
  projekte: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 16v-3M12 16v-5M15 16v-2"/>',
  aufgaben: '<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>',
  auswertungen: '<path d="M3 20h18M6 17v-4M10 17V9M14 17v-6M18 17V5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M2.5 12h3M18.5 12h3M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
  pluscircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  plustask: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
  userplus: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M19 8v6M16 11h6"/>',
  pin: '<path d="M9 3.5h6l-1 5.5 3.2 3V14H6.8v-2L10 9z"/><path d="M12 14v6.5"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2"/>',
  warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17v.3"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  filter: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  right: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>', down: '<path d="m6 9 6 6 6-6"/>', up: '<path d="m6 15 6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  mappin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9z"/>',
  lang: '<path d="M4 5h9M8.5 3v2M6 5c.5 3 2.5 5.5 5 7M11 5c-.8 3.5-3 6.5-6.5 8.5M13 21l4-9 4 9M14.5 18h5"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  kanban: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  rows: '<path d="M3 5h18M3 9.5h18M3 14h18M3 18.5h18"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7M8 20v-6h8v6"/>',
  drag: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  sync: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12A8 8 0 0 1 18 6.7"/><path d="M18 3v4h-4M6 21v-4h4"/>'
};
const ic = (n, s = 16, c = 'currentColor', w = 2) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</svg>`;

/* Bausteine */
const dot = (c, s = 8) => `<span class="dot" style="width:${s}px;height:${s}px;background:${c}"></span>`;
function prioBars(k) { const p = PRIO[k] || PRIO.mittel; return `<span class="pr" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i style="height:${4 + 3 * i}px;background:${i < p.lvl ? p.color : 'rgba(255,255,255,.14)'}"></i>`).join('')}</span>`; }
const prioLbl = k => `<span style="display:inline-flex;align-items:center;gap:7px;white-space:nowrap">${prioBars(k)}${PRIO[k]?.label || ''}</span>`;
function stageChip(sid) {
  const s = stage(sid); if (!s) return '';
  return `<span class="chip" style="background:${s.color}29">${s.optional ? ic('pause', 11, s.color, 3) : dot(s.color, 7)}${esc(s.name)}</span>`;
}
const iceChip = (label = true) => `<span class="chip" style="background:${ICE}24;color:${ICE}">${ic('snow', 12, ICE, 2.2)}${label ? 'Auf Eis' : ''}</span>`;
const bar = (pct, c = '#0A84FF') => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%;background:${c}"></i></div>`;
const avatar = (name, color, s = 24, title = '') => `<span class="av" title="${esc(title || name)}" style="width:${s}px;height:${s}px;background:${color};font-size:${Math.round(s * .42)}px">${esc(initials(name))}</span>`;
function personTag(id, s = 22) { const p = person(id); if (!p) return '<span class="lb">–</span>'; return `<span style="display:inline-flex;align-items:center;gap:7px;white-space:nowrap">${avatar(p.name, personColor(p.id), s)}${esc(p.name)}</span>`; }
function tstatChip(k) { const s = TSTAT[k] || TSTAT.offen; return `<span class="chip" style="background:${s.bg};color:${s.color}">${s.label}</span>`; }
const pinIcon = (on, act, id) => feat('pinned') ? `<button class="ibtn" data-act="${act}" data-id="${id}" aria-label="${on ? 'Lösen' : 'Fixieren'}" title="${on ? 'Fixierung lösen' : 'Fixieren'}">${ic('pin', 14, on ? '#FF6B4A' : '#5A5A5E')}</button>` : '';
function statusMark(p) {
  if (p.onIce && feat('ice')) return iceChip();
  if (isOver(p)) return `<span style="display:inline-flex;align-items:center;gap:5px;color:${RED};font-size:12px;white-space:nowrap">${ic('warn', 12, RED)}überfällig</span>`;
  return '';
}
function pageHead(sub, title, right = '') { return `<header class="top"><div><div class="sub">${sub}</div><h1>${title}</h1></div><div class="row">${right}</div></header>`; }
const newProjBtn = (attrs = '') => `<button class="btn p" data-act="newProject" ${attrs}>${ic('plus', 14, '#fff', 2.6)}<span>Neues Projekt</span></button>`;
const emptyBox = (title, text, btns = '') => `<div class="card empty"><b>${title}</b><span>${text}</span><div class="row" style="justify-content:center">${btns}</div></div>`;
const personOptions = (sel, none = '— niemand —', loc = true) => `<option value="">${none}</option>` + [...S.people].sort(by(p => p.name.toLowerCase())).map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.name)}${loc && p.location ? ' · ' + esc(p.location) : ''}</option>`).join('') + `<option value="__new">+ Neue Person …</option>`;
const clientOptions = (sel, none = '— ohne Kunde —') => `<option value="">${none}</option>` + [...S.clients].sort(by(c => c.name.toLowerCase())).map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}${c.active ? '' : ' (inaktiv)'}</option>`).join('');
const stageOptions = sel => S.stages.map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
const prioOptions = sel => PRIOS.map(p => `<option value="${p.k}" ${p.k === sel ? 'selected' : ''}>${p.label}</option>`).join('');
const projOptions = sel => `<option value="">— Projekt wählen —</option>` + [...S.projects].sort(by(p => p.name.toLowerCase())).map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.name)}${client(p.clientId) ? ' · ' + esc(client(p.clientId).name) : ''}</option>`).join('');

/* Logos (eingebettet) */
const LOGO_SVG = `%%LOGO%%`;
const ICON_SVG = `%%ICON%%`;
const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

/* =========================================================
   Seitenleiste & Navigation
   ========================================================= */
const NAV = [['dashboard', 'Dashboard', 'dashboard'], ['status', 'Status', 'status'], ['zeitplan', 'Zeitplan', 'zeitplan'], ['kunden', 'Kunden', 'kunden'], ['projekte', 'Projekte', 'projekte'], ['aufgaben', 'Aufgaben', 'aufgaben'], ['auswertungen', 'Auswertungen', 'auswertungen']];
function route() { const [v, id] = location.hash.replace(/^#\/?/, '').split('/'); return { v: v || 'dashboard', id: id ? decodeURIComponent(id) : '' }; }
function navOn(v) { const r = route().v; return r === v || (v === 'projekte' && r === 'projekt'); }
function renderSide() {
  const st = S.settings, col = st.collapsed;
  $('.app').classList.toggle('right', st.side === 'right');
  const side = $('#side'); side.classList.toggle('collapsed', col);
  const pinsP = feat('pinned') ? S.projects.filter(p => p.pinned) : [];
  const pinsT = feat('pinned') ? S.tasks.filter(t => t.pinned) : [];
  const t = lastSaved ? new Date(lastSaved).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '';
  side.innerHTML = `
  <div class="brandrow">${col ? `<button class="ibtn brandtog" data-act="toggleSide" aria-label="Seitenleiste ausklappen" data-tip="Ausklappen"><img src="${svgUrl(ICON_SVG)}" alt="nexo.p" style="width:22px;height:23px">${ic('panel', 18)}</button>` : `<img src="${svgUrl(LOGO_SVG)}" alt="nexo.p" style="height:22px;width:100px">
    <button class="ibtn" data-act="toggleSide" aria-label="Seitenleiste einklappen" title="Einklappen">${ic('panel', 18)}</button>`}</div>
  <button class="searchbtn" data-act="search" data-tip="Suchen (⌘K)" style="position:relative" aria-label="Suchen">${ic('search', 17)}${col ? '' : '<span>Suchen</span><kbd>⌘K</kbd>'}</button>
  <div class="grp">${NAV.map(([v, l, i]) => `<a class="nav ${navOn(v) ? 'on' : ''}" href="#/${v}" data-tip="${l}">${ic(i, 18)}<span>${l}</span></a>`).join('')}</div>
  <div class="grp"><div class="sechead"><span>Schnellzugriff</span></div>
    <button class="nav" data-act="newProject" data-tip="Neues Projekt (N)">${ic('pluscircle', 18)}<span>Neues Projekt</span><span class="k">N</span></button>
    <button class="nav" data-act="newTask" data-tip="Neue Aufgabe (A)">${ic('plustask', 18)}<span>Neue Aufgabe</span><span class="k">A</span></button>
    <button class="nav" data-act="newClient" data-tip="Neuer Kunde (K)">${ic('userplus', 18)}<span>Neuer Kunde</span><span class="k">K</span></button></div>
  ${feat('pinned') ? `<div class="grp pinzone" data-drop="pin"><div class="sechead"><span>${ic('pin', 12)}Fixiert</span></div>
    ${pinsP.map(p => `<a class="nav" href="#/projekt/${p.id}" data-tip="${esc(p.name)}"><span class="pinmark">${dot(stage(p.stageId)?.color || '#888', 9)}</span><span class="ell" style="flex:1">${esc(p.name)}</span></a>`).join('')}
    ${pinsT.map(t => `<a class="nav" data-act="openTask" data-id="${t.id}" data-tip="${esc(t.title)}"><span class="pinmark">${ic('check', 14, PRIO[t.prio]?.color || '#888', 2.6)}</span><span class="ell" style="flex:1">${esc(t.title)}</span></a>`).join('')}
    ${!pinsP.length && !pinsT.length ? `<div class="hint">Projekte und Aufgaben mit ${ic('pin', 11)} anheften oder hierher ziehen</div>` : ''}</div>` : ''}
  <div class="sidefoot"><div class="savetxt" title="Daten liegen im Browser dieses Geräts">${dot('#30D158')}<span>Lokal gespeichert${t ? ' · ' + t : ''}</span></div>
    <a class="nav ${navOn('einstellungen') ? 'on' : ''}" href="#/einstellungen" data-tip="Einstellungen">${ic('gear', 18)}<span>Einstellungen</span></a></div>`;
  $('#tabbar').innerHTML = [['dashboard', 'Dashboard', 'dashboard'], ['status', 'Status', 'status'], ['zeitplan', 'Zeitplan', 'zeitplan'], ['aufgaben', 'Aufgaben', 'aufgaben'], ['mehr', 'Mehr', 'more']]
    .map(([v, l, i]) => `<a class="${navOn(v) || (v === 'mehr' && ['mehr', 'kunden', 'projekte', 'projekt', 'auswertungen', 'einstellungen'].includes(route().v)) ? 'on' : ''}" href="#/${v}">${ic(i, 24, 'currentColor', 1.8)}${l}</a>`).join('');
}

const VIEWS = {};
function render() {
  const r = route();
  const sameView = ui.lastView === r.v && ui.lastId === r.id;
  const g = $('.gantt'); const gx = g?.scrollLeft, gy = g?.scrollTop;
  const b = $('.board'); const bx = b?.scrollLeft;
  const y = window.scrollY;
  const fe = document.activeElement; const fsel = fe && fe.closest('#view') && fe.dataset.keep ? `[data-keep="${fe.dataset.keep}"]` : null; const fpos = fsel ? fe.selectionStart : null;
  renderSide();
  const V = VIEWS[r.v] || VIEWS.dashboard;
  $('#view').innerHTML = V(r.id);
  if (sameView) {
    window.scrollTo(0, y);
    const ng = $('.gantt'); if (ng && gx != null) { ng.scrollLeft = gx; ng.scrollTop = gy; }
    const nb = $('.board'); if (nb && bx != null) nb.scrollLeft = bx;
  } else { window.scrollTo(0, 0); ui.taskSel = r.v === 'aufgaben' ? ui.taskSel : null; }
  if (fsel) { const n = $(fsel); if (n) { n.focus(); try { n.setSelectionRange(fpos, fpos); } catch {} } }
  $$('textarea.auto').forEach(autosize);
  ui.lastView = r.v; ui.lastId = r.id;
  const titles = { dashboard: 'Dashboard', status: 'Status', zeitplan: 'Zeitplan', kunden: 'Kunden', projekte: 'Projekte', projekt: proj(r.id)?.name || 'Projekt', aufgaben: 'Aufgaben', auswertungen: 'Auswertungen', einstellungen: 'Einstellungen', mehr: 'Mehr' };
  document.title = (titles[r.v] || 'Dashboard') + ' – nexo.p';
  if (r.v === 'zeitplan' && !sameView) requestAnimationFrame(scrollGanttToToday);
}
window.addEventListener('hashchange', () => { closePop(); render(); });
let resizeT; window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (['zeitplan', 'kunden'].includes(route().v)) render(); }, 200); });
const go = h => { if (location.hash === h) render(); else location.hash = h; };
function autosize(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

/* =========================================================
   Overlays: Toast, Modal, Bestätigung, Popover
   ========================================================= */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
let modalResolve = null;
function openModal(html, onOpen) {
  closePop();
  const m = $('#modal'); m.innerHTML = html; m.classList.remove('hidden');
  setTimeout(() => { (m.querySelector('[autofocus]') || m.querySelector('input,select,textarea,button'))?.focus(); onOpen?.(m); }, 20);
}
function closeModal(val) { const m = $('#modal'); if (m.classList.contains('hidden')) return; m.classList.add('hidden'); m.innerHTML = ''; if (modalResolve) { const r = modalResolve; modalResolve = null; r(val); } }
function confirmDlg({ title, text, ok = 'OK', danger = false, typeToConfirm = '' }) {
  return new Promise(res => {
    openModal(`<form class="dlg" data-form="confirm" style="width:min(440px,100%)">
      ${danger ? `<span style="width:44px;height:44px;border-radius:50%;background:rgba(255,69,58,.16);display:flex;align-items:center;justify-content:center">${ic('trash', 22, RED)}</span>` : ''}
      <h2>${title}</h2><p style="margin:0;color:var(--txt2);line-height:1.5">${text}</p>
      ${typeToConfirm ? `<label class="field">Zur Bestätigung „${esc(typeToConfirm)}“ eintippen<input class="inp" name="confirmText" autocomplete="off" data-expect="${esc(typeToConfirm)}" autofocus></label>` : ''}
      <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn ${danger ? 'dangerfill' : 'p'}" id="confirmOk" ${typeToConfirm ? 'disabled' : ''}>${ok}</button></div></form>`);
    modalResolve = res;
  });
}
function promptDlg({ title, label, value = '', ok = 'Speichern' }) {
  return new Promise(res => {
    openModal(`<form class="dlg" data-form="prompt" style="width:min(420px,100%)"><h2>${title}</h2><label class="field">${label}<input class="inp" name="value" value="${esc(value)}" autofocus autocomplete="off" required></label>
      <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn p">${ok}</button></div></form>`, m => m.querySelector('input')?.select());
    modalResolve = res;
  });
}
let popAnchor = null, popRender = null;
function openPop(anchor, renderFn) {
  const p = $('#pop');
  if (popAnchor === anchor && !p.classList.contains('hidden')) { closePop(); return; }
  popAnchor = anchor; popRender = renderFn;
  p.innerHTML = renderFn(); p.classList.remove('hidden');
  placePop();
}
function placePop() {
  const p = $('#pop'); if (!popAnchor || !document.body.contains(popAnchor)) { closePop(); return; }
  const r = popAnchor.getBoundingClientRect();
  const w = p.offsetWidth, h = p.offsetHeight;
  let x = r.left, y = r.bottom + 6;
  if (x + w > innerWidth - 8) x = Math.max(8, r.right - w);
  if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 6);
  p.style.left = x + 'px'; p.style.top = y + 'px';
}
function refreshPop() { if (popRender && !$('#pop').classList.contains('hidden')) { $('#pop').innerHTML = popRender(); placePop(); } }
function closePop() { const p = $('#pop'); if (p) { p.classList.add('hidden'); p.innerHTML = ''; } popAnchor = null; popRender = null; }
document.addEventListener('click', e => { if (popAnchor && !e.target.closest('#pop') && !e.target.closest('[data-pop]') && e.target !== popAnchor) closePop(); }, true);
window.addEventListener('scroll', () => { if (popAnchor) placePop(); }, true);

/* =========================================================
   Suche (⌘K)
   ========================================================= */
let searchSel = 0;
function openSearch() {
  openModal(`<div class="dlg" style="width:min(600px,100%);padding:14px;gap:8px"><label class="search" style="padding:10px 12px;font-size:15px">${ic('search', 16)}<input id="sq" placeholder="Projekte, Aufgaben, Kunden suchen" autocomplete="off" autofocus></label><div id="sres" style="max-height:55vh;overflow:auto"></div>
  <div class="lb" style="padding:2px 6px">↑ ↓ wählen · Enter öffnen · Esc schließen</div></div>`, () => renderSearch(''));
}
function searchResults(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const m = s => String(s || '').toLowerCase().includes(q);
  const res = [];
  S.projects.filter(p => m(p.name) || m(client(p.clientId)?.name)).slice(0, 8).forEach(p => res.push({ kind: 'Projekt', label: p.name, sub: client(p.clientId)?.name || '', color: cColor(p.clientId), href: '#/projekt/' + p.id }));
  S.tasks.filter(t => m(t.title) || m(t.desc)).slice(0, 8).forEach(t => res.push({ kind: 'Aufgabe', label: t.title, sub: proj(t.projectId)?.name || '', color: PRIO[t.prio]?.color, task: t.id }));
  S.clients.filter(c => m(c.name) || m(c.industry) || m(c.location)).slice(0, 6).forEach(c => res.push({ kind: 'Kunde', label: c.name, sub: c.industry || '', color: c.color, href: '#/kunden/' + c.id }));
  return res;
}
function renderSearch(q) {
  const res = searchResults(q); searchSel = Math.min(searchSel, Math.max(0, res.length - 1));
  const box = $('#sres'); if (!box) return;
  box.innerHTML = !q.trim() ? '<div class="lb" style="padding:10px">Tippe, um zu suchen.</div>' : !res.length ? '<div class="lb" style="padding:10px">Nichts gefunden.</div>' :
    res.map((r, i) => `<div class="sres ${i === searchSel ? 'on' : ''}" data-act="searchGo" data-i="${i}">${dot(r.color || '#888', 9)}<span style="flex:1;min-width:0"><span class="ell" style="display:block">${esc(r.label)}</span><span class="lb">${esc(r.sub)}</span></span><span class="lb">${r.kind}</span></div>`).join('');
  box._res = res;
}
function searchGo(i) { const r = $('#sres')?._res?.[i]; if (!r) return; closeModal(); if (r.task) openTaskDrawer(r.task); else go(r.href); }
