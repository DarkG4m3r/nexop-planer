/* =========================================================
   Filter (geteilt von Status, Zeitplan, Projekte, Auswertungen)
   ========================================================= */
const FKEYS = { clients: 'Kunde', projects: 'Projekt', stages: 'Stadium', status: 'Status', prios: 'Priorität', people: 'Mitarbeiter', locations: 'Standort', due: 'Fälligkeit' };
function getF(scope) { return ui.filters[scope] || (ui.filters[scope] = { q: '', clients: [], projects: [], stages: [], status: [], prios: [], people: [], locations: [], due: [] }); }
function fOptions(key) {
  switch (key) {
    case 'clients': return [...S.clients].sort(by(c => c.name.toLowerCase())).map(c => [c.id, c.name, c.color]);
    case 'projects': return [...S.projects].sort(by(p => p.name.toLowerCase())).map(p => [p.id, p.name, cColor(p.clientId)]);
    case 'stages': return S.stages.map(s => [s.id, s.name, s.color]);
    case 'status': return [['aktiv', 'Aktiv', '#30D158'], ...(feat('ice') ? [['eis', 'Auf Eis', ICE]] : []), ['over', 'Überfällig', RED], ['done', 'Abgeschlossen', '#8E8E93']];
    case 'prios': return PRIOS.map(p => [p.k, p.label, p.color]);
    case 'people': return [...S.people].sort(by(p => p.name.toLowerCase())).map(p => [p.id, p.name, personColor(p.id)]);
    case 'locations': return [...new Set([...LOCATIONS, ...S.people.map(p => p.location).filter(Boolean)])].map(l => [l, l, '#8E8E93']);
    case 'due': return [['over', 'Überfällig', RED], ['7', 'Ende in 7 Tagen', '#FF9F0A'], ['30', 'Ende in 30 Tagen', '#FFD60A'], ['none', 'Ohne Enddatum', '#8E8E93']];
  }
  return [];
}
function fActive(f) { return f.q || Object.keys(FKEYS).some(k => f[k]?.length); }
function projPeople(p) { const s = new Set([p.pmId, p.amId, ...(p.memberIds || [])].filter(Boolean)); tasksOf(p.id).forEach(t => t.assigneeId && s.add(t.assigneeId)); return s; }
function applyF(list, f) {
  const q = (f.q || '').trim().toLowerCase(); const t = today();
  return list.filter(p => {
    if (q && !(p.name + ' ' + (client(p.clientId)?.name || '')).toLowerCase().includes(q)) return false;
    if (f.clients.length && !f.clients.includes(p.clientId)) return false;
    if (f.projects.length && !f.projects.includes(p.id)) return false;
    if (f.stages.length && !f.stages.includes(p.stageId)) return false;
    if (f.prios.length && !f.prios.includes(p.prio)) return false;
    if (f.status.length && !f.status.some(s => (s === 'aktiv' && isActive(p)) || (s === 'eis' && p.onIce) || (s === 'over' && isOver(p)) || (s === 'done' && isDone(p)))) return false;
    if (f.people.length) { const pp = projPeople(p); if (!f.people.some(x => pp.has(x))) return false; }
    if (f.locations.length) { const locs = [...projPeople(p)].map(id => person(id)?.location); if (!f.locations.some(l => locs.includes(l))) return false; }
    if (f.due.length && !f.due.some(d => (d === 'over' && isOver(p)) || (d === 'none' && !p.end) || ((d === '7' || d === '30') && isActive(p) && p.end && p.end >= t && p.end <= addDays(t, +d)))) return false;
    return true;
  });
}
function filterBar(scope, keys, { saved = false, placeholder = 'Projekt oder Kunde' } = {}) {
  const f = getF(scope);
  const chips = keys.map(k => {
    const n = f[k].length; const one = n === 1 ? fOptions(k).find(o => o[0] === f[k][0])?.[1] : null;
    return `<button class="fc ${n ? 'on' : ''}" data-pop data-act="fpop" data-scope="${scope}" data-key="${k}">${FKEYS[k]}${n ? ': ' + esc(one || n) : ''} ${ic('down', 11)}</button>`;
  }).join('');
  const sv = saved ? `<span style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="fc" data-pop data-act="savedPop" data-scope="${scope}">${ic('filter', 13)}Gespeicherte Filter ${ic('down', 11)}</button>${fActive(f) ? `<button class="fc" data-act="saveFilter" data-scope="${scope}">${ic('save', 13)}Filter speichern</button>` : ''}</span>` : '';
  return `<div class="fbar"><label class="search" style="width:220px">${ic('search', 14)}<input placeholder="${placeholder}" value="${esc(f.q)}" data-fq="${scope}" data-keep="fq-${scope}" aria-label="Suchen"></label>${chips}${fActive(f) ? `<button class="linkbtn" data-act="fclear" data-scope="${scope}">Zurücksetzen</button>` : ''}${sv}</div>`;
}
function fpopHtml(scope, key) {
  const f = getF(scope); const opts = fOptions(key);
  if (!opts.length) return `<div class="lb" style="padding:10px">Keine Einträge.</div>`;
  return opts.map(([v, l, c]) => `<button class="mi" data-act="ftoggle" data-scope="${scope}" data-key="${key}" data-val="${esc(v)}"><span class="cb ${f[key].includes(v) ? 'on' : ''}">${ic('check', 12, '#fff', 3)}</span>${dot(c, 8)}<span class="ell">${esc(l)}</span></button>`).join('')
    + (f[key].length ? `<div class="misep"></div><button class="mi" data-act="fclearkey" data-scope="${scope}" data-key="${key}">Auswahl aufheben</button>` : '');
}
function savedPopHtml(scope) {
  const list = S.settings.savedFilters;
  if (!list.length) return `<div class="lb" style="padding:10px;max-width:240px">Noch keine gespeicherten Filter. Filter setzen, dann „Filter speichern“.</div>`;
  return list.map(sf => `<div style="display:flex;align-items:center"><button class="mi" style="flex:1" data-act="applySaved" data-scope="${scope}" data-id="${sf.id}">${ic('filter', 13)}${esc(sf.name)}</button><button class="ibtn" data-act="delSaved" data-scope="${scope}" data-id="${sf.id}" aria-label="Löschen">${ic('x', 13)}</button></div>`).join('');
}

/* =========================================================
   Dashboard
   ========================================================= */
VIEWS.dashboard = () => {
  const st = S.settings; const t = today(); const dueEnd = addDays(t, st.dueDays);
  const now = new Date();
  const head = pageHead(`${now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })} · KW ${isoWeek(now)}`, 'Dashboard',
    `<a class="btn" href="#/einstellungen" data-act="openSettingsGroup" data-g="dash">${ic('edit', 14)}Anpassen</a>${newProjBtn()}`);
  let banner = '';
  const v1raw = store.get(LS_V1);
  if (v1raw && !S.projects.length && !S.clients.length) { try { const v1 = JSON.parse(v1raw); if (v1?.projects?.length || v1?.clients?.length) banner = `<div class="banner">${ic('download', 18, '#0A84FF')}<span style="flex:1">Daten aus der ersten Version gefunden: <b>${v1.projects?.length || 0} Projekte</b>, <b>${v1.clients?.length || 0} Kunden</b>.</span><button class="btn p" data-act="importV1Local">Übernehmen</button></div>`; } catch {} }
  if (!S.projects.length) return head + banner + emptyBox('Willkommen im nexo.p Projektplaner', 'Leg dein erstes Projekt an oder schau dir die App mit Beispieldaten an.', `${newProjBtn()}<button class="btn" data-act="sampleData">Beispieldaten laden</button><button class="btn" data-act="importData">${ic('upload', 14)}Daten importieren</button>`);
  const active = S.projects.filter(isActive);
  const openT = S.tasks.filter(x => !tDone(x));
  const overP = S.projects.filter(isOver), overT = openT.filter(tOver).filter(x => { const p = proj(x.projectId); return p && !p.onIce && !isDone(p); });
  const items = [];
  S.projects.filter(p => !isDone(p) && !p.onIce).forEach(p => { if (p.end) items.push({ date: p.end, title: 'Projektende', p, kind: 'end' }); });
  openT.forEach(x => { const p = proj(x.projectId); if (x.due && p && !isDone(p) && !p.onIce) items.push({ date: x.due, title: x.title, p, kind: 'task', t: x }); });
  items.sort(by(x => x.date));
  const soon = items.filter(x => x.date >= t && x.date <= dueEnd);
  const cards = {
    kpis: () => `<section class="kpis">
      ${kpi('Aktive Projekte', active.length, `${S.projects.filter(p => p.onIce).length && feat('ice') ? S.projects.filter(p => p.onIce).length + ' auf Eis · ' : ''}${S.projects.filter(isDone).length} abgeschlossen`)}
      ${kpi('Überfällig', overP.length + overT.length, overP.length + overT.length ? `${overP.length} Projekt${overP.length === 1 ? '' : 'e'} · ${overT.length} Aufgabe${overT.length === 1 ? '' : 'n'}` : 'alles im Plan', overP.length + overT.length ? RED : '', overP.length + overT.length ? ic('warn', 13, RED) : '')}
      ${kpi(`Fällig in ${st.dueDays} Tagen`, soon.length, soon[0] ? 'nächste: ' + fmtL(soon[0].date) : 'nichts fällig')}
      ${kpi('Offene Aufgaben', openT.length, `${openT.filter(x => x.status === 'inarbeit').length} in Arbeit`)}</section>`,
    heute: () => {
      const list = openT.filter(x => x.due && x.due <= t).sort(by(x => x.due)).concat(S.tasks.filter(x => tDone(x) && x.doneAt && isoD(new Date(x.doneAt)) === t));
      return `<section class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><h2>Heute</h2><span class="lb">${openT.filter(x => x.due && x.due <= t).length} offen</span></div>
        ${list.length ? list.slice(0, 8).map(taskLine).join('') : '<div class="lb" style="padding:10px 0">Für heute ist nichts fällig.</div>'}</section>`;
    },
    deadlines: () => {
      const list = items.filter(x => x.date <= dueEnd || x.date < t).slice(0, 7);
      return `<section class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><h2>Deadlines</h2><a href="#/aufgaben" style="font-size:12px">Alle Aufgaben</a></div>
        ${list.length ? list.map(dlLine).join('') : '<div class="lb" style="padding:10px 0">Keine Deadlines in den nächsten Tagen.</div>'}</section>`;
    },
    anstehend: () => {
      const list = S.projects.filter(p => !isDone(p) && p.start && p.start > t && p.start <= addDays(t, st.upcomingDays)).sort(by(p => p.start));
      return `<section class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><h2>Anstehend</h2><span class="lb">Start in ${st.upcomingDays} Tagen</span></div>
        ${list.length ? list.map(p => `<a href="#/projekt/${p.id}" style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line);color:var(--txt)">${dot(cColor(p.clientId), 10)}<span style="flex:1;min-width:0"><span class="ell" style="display:block">${esc(p.name)}</span><span class="lb">${esc(client(p.clientId)?.name || 'Ohne Kunde')}</span></span><span class="lb">${fmtL(p.start)}</span></a>`).join('') : '<div class="lb" style="padding:10px 0">Keine Projekte, die bald starten.</div>'}</section>`;
    },
    aktive: () => {
      const list = S.projects.filter(p => !isDone(p)).sort((a, b) => (a.onIce - b.onIce) || (PRIO[b.prio].lvl - PRIO[a.prio].lvl) || (a.end || '9').localeCompare(b.end || '9'));
      return `<section style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Aktive Projekte</h2><a href="#/status" style="font-size:12px">Zum Status</a></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:12px">${list.slice(0, 9).map(projCard).join('')}</div>${list.length > 9 ? `<a href="#/projekte" style="font-size:12px">Alle ${list.length} anzeigen</a>` : ''}</section>`;
    },
    stadien: () => stageBar()
  };
  const on = st.dash.filter(d => d.on).map(d => d.id);
  const small = on.filter(id => ['heute', 'deadlines', 'anstehend'].includes(id));
  let html = head + banner; let smallDone = false;
  on.forEach(id => {
    if (small.includes(id)) { if (!smallDone) { html += `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:16px;align-items:start">${small.map(k => cards[k]()).join('')}</div>`; smallDone = true; } }
    else html += cards[id]();
  });
  return html;
};
function kpi(label, val, note, color = '', icon = '') { return `<div class="card kpi pad"><div class="lb" style="display:flex;align-items:center;gap:6px">${icon}${label}</div><div class="v" style="${color ? 'color:' + color : ''}">${val}</div><div class="lb">${note}</div></div>`; }
function taskLine(x) {
  const p = proj(x.projectId); const done = tDone(x);
  return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)"><button class="circ ${done ? 'on' : ''}" data-act="toggleTask" data-id="${x.id}" aria-label="Erledigt">${ic('check', 11, '#fff', 3)}</button>
    <a data-act="openTask" data-id="${x.id}" style="flex:1;min-width:0;color:var(--txt)"><span class="ell" style="display:block;${done ? 'color:#8E8E93;text-decoration:line-through' : ''}">${esc(x.title)}</span><span class="lb">${esc(p?.name || '')}</span></a>
    ${prioBars(x.prio)}${x.assigneeId && person(x.assigneeId) ? avatar(person(x.assigneeId).name, personColor(x.assigneeId), 22) : ''}${!done && x.due < today() ? `<span class="lb over" style="white-space:nowrap">${ic('warn', 11, RED)}</span>` : ''}</div>`;
}
function dlLine(x) {
  const d = parseD(x.date); const o = x.date < today();
  return `<a ${x.kind === 'task' ? `data-act="openTask" data-id="${x.t.id}"` : `href="#/projekt/${x.p.id}"`} style="display:flex;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--line);color:var(--txt)">
    <span style="width:40px;flex:0 0 40px;text-align:center;background:${o ? 'rgba(255,69,58,.16)' : 'rgba(255,255,255,.06)'};border-radius:8px;padding:3px 0"><span style="display:block;font-size:10px;font-weight:600;color:${o ? RED : '#FF6B4A'};text-transform:uppercase">${MON3[d.getMonth()].replace('.', '')}</span><span style="font-size:15px;font-weight:600">${d.getDate()}</span></span>
    <span style="flex:1;min-width:0"><span class="ell" style="display:block">${esc(x.title)}</span><span class="lb ell" style="display:block">${esc(x.p.name)}</span></span><span class="lb ${o ? 'over' : ''}" style="white-space:nowrap">${o ? ic('warn', 11, RED) + ' ' : ''}${rel(x.date)}</span></a>`;
}
function projCard(p) {
  const c = cColor(p.clientId); const ice = p.onIce && feat('ice'); const over = isOver(p); const pr = progressOf(p);
  return `<a href="#/projekt/${p.id}" class="card ${ice ? 'ice' : ''}" style="display:flex;flex-direction:column;gap:9px;padding:13px 14px 13px 16px;color:var(--txt);border-left:3px solid ${c};border-radius:12px;${ice ? 'opacity:.75' : ''}">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div style="min-width:0"><div class="ell" style="font-weight:600">${esc(p.name)}</div><div class="lb ell">${esc(client(p.clientId)?.name || 'Ohne Kunde')}</div></div>${prioBars(p.prio)}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">${ice ? iceChip() : stageChip(p.stageId)}<span class="lb ${over ? 'over' : ''}" style="white-space:nowrap">${over ? ic('warn', 11, RED) + ' ' : ''}${p.end ? 'bis ' + fmtS(p.end) : ''}</span></div>
    <div style="display:flex;align-items:center;gap:8px">${bar(pr, c)}<span class="lb" style="width:34px;text-align:right">${pr}%</span></div></a>`;
}
function stageBar() {
  const n = S.projects.length;
  return `<section class="card pad" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between"><h2>Projekte nach Stadium</h2><span class="lb">${n} Projekte${feat('ice') && S.projects.some(p => p.onIce) ? ' · ' + S.projects.filter(p => p.onIce).length + ' auf Eis' : ''}</span></div>
    <div style="display:flex;height:10px;border-radius:5px;overflow:hidden;gap:2px">${S.stages.map(s => countIn(s.id) ? `<div title="${esc(s.name)}: ${countIn(s.id)}" style="flex:${countIn(s.id)};background:${s.color}"></div>` : '').join('') || '<div style="flex:1;background:rgba(255,255,255,.08)"></div>'}</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-left:-4px">${S.stages.map(s => `<a class="chip" href="#/status" data-act="statusFilterStage" data-id="${s.id}" style="background:transparent;padding-left:4px">${dot(s.color)}${esc(s.name)} · ${countIn(s.id)}</a>`).join('')}</div></section>`;
}

/* =========================================================
   Projekte (Übersicht)
   ========================================================= */
VIEWS.projekte = () => {
  const f = getF('projekte'); const list = applyF(S.projects, f);
  const v = S.settings.projView;
  const head = pageHead(`${S.projects.length} Projekte · ${S.projects.filter(isActive).length} aktiv${feat('ice') ? ' · ' + S.projects.filter(p => p.onIce).length + ' auf Eis' : ''}`, 'Projekte',
    `<div class="seg" role="group" aria-label="Darstellung"><button class="${v === 'raster' ? 'on' : ''}" data-act="projView" data-v="raster">${ic('dashboard', 14)}Raster</button><button class="${v === 'tabelle' ? 'on' : ''}" data-act="projView" data-v="tabelle">${ic('table', 14)}Tabelle</button></div>${newProjBtn()}`);
  if (!S.projects.length) return head + emptyBox('Noch keine Projekte', 'Leg ein Projekt an, um loszulegen.', newProjBtn());
  const bar_ = filterBar('projekte', ['clients', 'stages', 'status', 'prios', 'people'], { saved: true });
  if (v === 'raster') return head + bar_ + (list.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:12px">${sortProjects(list, 'projekte').map(projCard).join('')}</div>` : emptyBox('Keine Treffer', 'Kein Projekt passt zu den Filtern.', '<button class="btn" data-act="fclear" data-scope="projekte">Filter zurücksetzen</button>'));
  return head + bar_ + projTable(list, 'projekte');
};
function sortProjects(list, scope) {
  const s = ui.sort[scope] || (ui.sort[scope] = { k: 'end', d: 1 });
  const F = { name: p => p.name.toLowerCase(), client: p => (client(p.clientId)?.name || '~').toLowerCase(), stage: p => stageIdx(p.stageId), prio: p => -PRIO[p.prio].lvl, end: p => p.end || '9999', hours: p => hoursPlanned(p), prog: p => progressOf(p), pm: p => person(p.pmId)?.name || '~' };
  return [...list].sort((a, b) => by(F[s.k] || F.end, s.d)(a, b) || (a.end || '9').localeCompare(b.end || '9'));
}
function projTable(list, scope) {
  const s = ui.sort[scope] || (ui.sort[scope] = { k: 'end', d: 1 });
  const th = (k, l, cls = '') => `<th class="${cls}"><button data-act="sort" data-scope="${scope}" data-key="${k}">${l}${s.k === k ? (s.d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  const rows = sortProjects(list, scope).map(p => {
    const c = cColor(p.clientId); const ha = hoursActual(p), hp = hoursPlanned(p); const pr = progressOf(p);
    return `<tr class="click ${p.onIce && feat('ice') ? 'dim' : ''}" data-act="openProject" data-id="${p.id}">
      ${feat('pinned') ? `<td style="width:20px;padding-right:0">${pinIcon(p.pinned, 'pinProject', p.id)}</td>` : ''}
      <td style="font-weight:500"><span style="display:inline-flex;align-items:center;gap:8px">${esc(p.name)}</span><div class="lb m-only" style="margin-top:2px">${esc(client(p.clientId)?.name || '')}</div></td>
      <td class="h"><span style="display:inline-flex;align-items:center;gap:7px;white-space:nowrap">${dot(c, 8)}${esc(client(p.clientId)?.name || '–')}</span></td>
      <td>${stageChip(p.stageId)}</td><td class="h">${prioLbl(p.prio)}</td><td class="h">${statusMark(p)}</td>
      <td class="h ${isOver(p) ? 'over' : ''}" style="white-space:nowrap;color:var(--txt2)">${fmtRange(p)}</td>
      ${feat('actual') ? `<td class="h ${ha > hp && hp ? 'over' : ''}" style="white-space:nowrap;color:var(--txt2)">${fmtH(ha)} / ${fmtH(hp)} h</td>` : `<td class="h" style="color:var(--txt2)">${fmtH(hp)} h</td>`}
      <td class="h" style="width:130px"><div style="display:flex;align-items:center;gap:8px">${bar(pr, c)}<span class="lb" style="width:32px;text-align:right">${pr}%</span></div></td>
      <td class="h">${p.pmId && person(p.pmId) ? avatar(person(p.pmId).name, personColor(p.pmId), 24) : ''}</td></tr>`;
  }).join('');
  return `<section class="card tw"><table class="tb resp" style="min-width:${isMobile() ? 0 : 980}px"><thead><tr>${feat('pinned') ? '<th></th>' : ''}${th('name', 'Projekt')}${th('client', 'Kunde', 'h')}${th('stage', 'Stadium')}${th('prio', 'Priorität', 'h')}<th class="h">Status</th>${th('end', 'Zeitraum', 'h')}${th('hours', feat('actual') ? 'Std. Ist / Plan' : 'Std. geplant', 'h')}${th('prog', 'Fortschritt', 'h')}${th('pm', 'PM', 'h')}</tr></thead>
    <tbody>${rows || `<tr><td colspan="10" class="lb" style="padding:20px 18px">Kein Projekt passt zu den Filtern.</td></tr>`}</tbody></table></section>`;
}

/* =========================================================
   Projekt-Detail
   ========================================================= */
VIEWS.projekt = id => {
  const p = proj(id);
  if (!p) return emptyBox('Projekt nicht gefunden', 'Es wurde gelöscht oder existiert nicht.', '<a class="btn" href="#/projekte">Zu den Projekten</a>');
  const c = client(p.clientId), col = cColor(p.clientId), idx = stageIdx(p.stageId);
  const next = S.stages.slice(idx + 1).find(s => !s.optional && s.visible) || S.stages[idx + 1];
  const t = today(); const left = p.end ? diffDays(t, p.end) : null;
  const ts = tasksOf(p.id); const done = ts.filter(tDone).length;
  const steps = S.stages.map((s, i) => `<button class="step ${i < idx ? 'past' : ''} ${i === idx ? 'cur' : ''} ${s.optional ? 'opt' : ''} ${s.visible ? '' : 'hid'}" style="--c:${s.color}" data-act="setStage" data-id="${p.id}" data-stage="${s.id}" aria-pressed="${i === idx}" title="${esc(s.name)}"><span class="sd"></span><span>${esc(s.name)}</span></button>`).join('');
  const tf = ui.projTaskFilter;
  const shown = ts.filter(x => tf === 'alle' || (tf === 'offen' ? !tDone(x) : tDone(x))).sort((a, b) => (tDone(a) - tDone(b)) || (a.due || '9').localeCompare(b.due || '9'));
  const ha = hoursActual(p), hp = hoursPlanned(p), pr = progressOf(p);
  const team = [['pmId', 'Projektmanager'], ['amId', 'Account Manager']].map(([k, l]) => `<div class="kv"><span>${l}</span><select class="flat" data-bind="p.${p.id}.${k}" style="text-align:right">${personOptions(p[k])}</select></div>`).join('')
    + `<div class="kv" style="align-items:flex-start"><span style="padding-top:6px">Mitarbeiter</span><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:70%">${(p.memberIds || []).filter(person).map(mid => `<span class="chip" style="padding:3px 6px 3px 3px">${avatar(person(mid).name, personColor(mid), 20)}${esc(person(mid).name)}${person(mid).location ? ' · ' + esc(person(mid).location) : ''}<button class="ibtn" style="width:18px;height:18px" data-act="removeMember" data-id="${p.id}" data-pid="${mid}" aria-label="Entfernen">${ic('x', 11)}</button></span>`).join('')}
      <select class="flat" data-addmember="${p.id}" style="color:var(--brandtxt)"><option value="">+ hinzufügen</option>${S.people.filter(x => !(p.memberIds || []).includes(x.id)).map(x => `<option value="${x.id}">${esc(x.name)}${x.location ? ' · ' + esc(x.location) : ''}</option>`).join('')}<option value="__new">+ Neue Person …</option></select></div></div>`;
  const taskRows = shown.map(x => {
    const open = ui.openNote[x.id]; const over = tOver(x);
    return `<tr class="${tDone(x) ? 'dim' : ''}">
      <td style="width:28px;padding-right:0"><button class="circ ${tDone(x) ? 'on' : ''}" data-act="toggleTask" data-id="${x.id}" aria-label="Erledigt">${ic('check', 11, '#fff', 3)}</button></td>
      <td style="min-width:200px"><input class="flat" style="width:100%;font-weight:500;${tDone(x) ? 'text-decoration:line-through;color:#8E8E93' : ''}" data-bind="t.${x.id}.title" value="${esc(x.title)}" aria-label="Aufgabe"></td>
      <td class="h"><select class="flat" data-bind="t.${x.id}.assigneeId" style="max-width:150px">${personOptions(x.assigneeId, '—', false)}</select></td>
      <td class="h"><select class="flat" data-bind="t.${x.id}.prio" style="color:${PRIO[x.prio].color}">${prioOptions(x.prio)}</select></td>
      <td class="h"><select class="flat" data-bind="t.${x.id}.status" data-rr="1" style="color:${TSTAT[x.status].color}">${Object.entries(TSTAT).map(([k, v]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${v.label}</option>`).join('')}</select></td>
      <td><input type="date" class="flat ${over ? 'over' : ''}" data-bind="t.${x.id}.due" data-rr="1" value="${x.due || ''}" style="width:128px" aria-label="Fällig"></td>
      <td class="h" style="white-space:nowrap">${feat('actual') ? `<input class="flat hrs" data-bind="t.${x.id}.hoursActual" data-type="num" data-rr="1" value="${fmtH(num(x.hoursActual))}" aria-label="Ist-Stunden"> / ` : ''}<input class="flat hrs" data-bind="t.${x.id}.hoursPlanned" data-type="num" data-rr="1" value="${fmtH(num(x.hoursPlanned))}" aria-label="Plan-Stunden"> h</td>
      <td style="white-space:nowrap;width:70px"><button class="ibtn" data-act="toggleNote" data-id="${x.id}" aria-label="Notiz" title="Notiz">${ic('edit', 14, x.note ? '#FFD60A' : '#5A5A5E')}</button><button class="ibtn" data-act="delTask" data-id="${x.id}" aria-label="Löschen">${ic('trash', 14)}</button></td></tr>
      ${open ? `<tr><td></td><td colspan="7" style="border-top:0;padding-top:0"><div class="note">${ic('edit', 14, '#FFD60A')}<textarea data-bind="t.${x.id}.note" placeholder="Notiz zur Aufgabe …" class="auto">${esc(x.note)}</textarea></div></td></tr>` : ''}`;
  }).join('');
  return `
  <div class="row" style="justify-content:space-between"><a data-act="back" style="display:inline-flex;align-items:center;gap:4px;font-size:14px">${ic('left', 14, '#FF6B4A', 2.4)}Zurück</a><span class="lb">${p.createdAt ? 'Angelegt ' + new Date(p.createdAt).toLocaleDateString('de-DE') : ''}</span></div>
  <header class="top" style="align-items:flex-start"><div style="display:flex;gap:14px;align-items:stretch;flex:1;min-width:260px"><span style="width:6px;border-radius:3px;background:${col};flex:0 0 6px"></span><div style="flex:1;min-width:0">
    <textarea class="auto" rows="1" data-bind="p.${p.id}.name" data-required="1" aria-label="Projektname" style="font-size:28px;font-weight:700;letter-spacing:-.5px;background:transparent;border:1px solid transparent;border-radius:8px;padding:2px 6px;margin-left:-7px;color:var(--txt);width:100%;resize:none;overflow:hidden;outline:0;line-height:1.2">${esc(p.name)}</textarea>
    <div class="row" style="gap:10px;margin-top:6px">${c ? `<a href="#/kunden/${c.id}" style="display:inline-flex;align-items:center;gap:6px;font-size:14px">${dot(col, 9)}${esc(c.name)}</a>` : '<span class="lb" style="font-size:14px">Ohne Kunde</span>'}${stageChip(p.stageId)}<span class="chip" style="background:${PRIO[p.prio].color}22">${prioLbl(p.prio)}</span>${p.onIce && feat('ice') ? iceChip() : ''}${left !== null && isActive(p) ? `<span class="lb ${left < 0 ? 'over' : ''}" style="font-size:13px">${left < 0 ? ic('warn', 12, RED) + ' ' + -left + ' Tage überfällig' : left === 0 ? 'endet heute' : 'noch ' + left + ' Tage'}</span>` : ''}</div></div></div>
    <div class="row">${feat('ice') ? `<label style="display:inline-flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line2);border-radius:10px;padding:6px 12px;cursor:pointer">${ic('snow', 15, ICE)}<span>Auf Eis</span><button class="toggle ${p.onIce ? 'on' : ''}" data-act="toggleIce" data-id="${p.id}" aria-label="Auf Eis"></button></label>` : ''}
      ${feat('pinned') ? `<button class="btn" data-act="pinProject" data-id="${p.id}" style="${p.pinned ? 'color:#FF6B4A' : ''}">${ic('pin', 15, p.pinned ? '#FF6B4A' : 'currentColor')}${p.pinned ? 'Fixiert' : 'Fixieren'}</button>` : ''}
      <button class="btn" data-pop data-act="projMenu" data-id="${p.id}" aria-label="Weitere Aktionen" style="padding:0 10px">${ic('dots', 18)}</button></div></header>
  <section class="card pad" style="display:flex;flex-direction:column;gap:12px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span class="lb">STADIUM ${idx + 1} VON ${S.stages.length}${S.stages.some(s => s.optional) ? ' · gestrichelt = optional' : ''}</span>${next ? `<button class="btn ghost" data-act="setStage" data-id="${p.id}" data-stage="${next.id}">Weiter: ${esc(next.name)} ${ic('right', 12, '#FF6B4A', 2.4)}</button>` : ''}</div>
    <div class="stepper">${steps}</div></section>
    <section class="card" style="overflow:hidden">
      <div class="cardh" style="flex-wrap:wrap"><div class="row" style="gap:10px"><h2>Aufgaben</h2><span class="lb">${done} von ${ts.length} erledigt</span></div>
        <div class="seg sm">${[['offen', 'Offen'], ['alle', 'Alle'], ['erledigt', 'Erledigt']].map(([k, l]) => `<button class="${tf === k ? 'on' : ''}" data-act="projTaskFilter" data-v="${k}">${l}</button>`).join('')}</div></div>
      <div class="tw"><table class="tb resp" style="min-width:${isMobile() ? 0 : 860}px"><thead><tr><th></th><th>Aufgabe</th><th class="h">Mitarbeiter</th><th class="h">Prio</th><th class="h">Status</th><th>Fällig</th><th class="h">${feat('actual') ? 'Std. Ist / Plan' : 'Std. Plan'}</th><th></th></tr></thead>
        <tbody>${taskRows || `<tr><td colspan="8" class="lb" style="padding:14px 18px">${ts.length ? 'Keine Aufgaben in dieser Auswahl.' : 'Noch keine Aufgaben. Mit Fälligkeitsdatum erscheinen sie im Dashboard und unter Deadlines.'}</td></tr>`}</tbody></table></div>
      <form data-form="addTask" data-id="${p.id}" style="display:flex;gap:8px;padding:10px 18px 14px;border-top:1px solid var(--line);flex-wrap:wrap">
        <input class="inp" name="title" placeholder="Neue Aufgabe … Enter" style="flex:1 1 200px" autocomplete="off" aria-label="Neue Aufgabe"><input class="inp" type="date" name="due" style="flex:0 0 150px" aria-label="Fällig">
        <select class="inp" name="assigneeId" style="flex:0 0 150px" aria-label="Mitarbeiter">${personOptions('', 'Mitarbeiter')}</select><button class="btn p">${ic('plus', 14, '#fff', 2.6)}Hinzufügen</button></form>
    </section>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(330px,100%),1fr));gap:18px;align-items:start">
      <section class="card" style="padding:8px 18px 14px"><h2 style="margin:6px 0">Eckdaten</h2>
        <div class="kv"><span>Kunde</span><select class="flat" data-bind="p.${p.id}.clientId" data-rr="1">${clientOptions(p.clientId)}</select></div>
        <div class="kv"><span>Stadium</span><select class="flat" data-bind="p.${p.id}.stageId" data-rr="1">${stageOptions(p.stageId)}</select></div>
        <div class="kv"><span>Priorität</span><div class="seg sm">${PRIOS.map(x => `<button class="${p.prio === x.k ? 'on' : ''}" data-act="setPrio" data-id="${p.id}" data-prio="${x.k}" title="${x.label}" aria-label="${x.label}">${prioBars(x.k)}${p.prio === x.k ? x.label : ''}</button>`).join('')}</div></div>
        <div class="kv"><span>Start</span><input type="date" class="flat" data-bind="p.${p.id}.start" data-rr="1" value="${p.start || ''}"></div>
        <div class="kv"><span>Ende</span><input type="date" class="flat ${isOver(p) ? 'over' : ''}" data-bind="p.${p.id}.end" data-rr="1" value="${p.end || ''}"></div>
        <div class="kv"><span>Laufzeit</span><span>${p.start && p.end ? diffDays(p.start, p.end) + 1 + ' Tage' : '–'}</span></div>
        <div class="kv"><span>Stunden geplant</span><span><input class="flat hrs" style="width:70px" data-bind="p.${p.id}.hoursPlanned" data-type="num" data-rr="1" value="${fmtH(num(p.hoursPlanned))}"> h</span></div>
        ${feat('actual') ? `<div style="padding-top:10px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:7px"><div style="display:flex;justify-content:space-between"><span class="lb" style="font-size:13px">Stunden erfasst</span><span class="${ha > hp && hp ? 'over' : ''}"><b style="font-weight:600">${fmtH(ha)} h</b> <span class="lb">von ${fmtH(hp)} h</span></span></div><div style="display:flex;gap:8px;align-items:center">${bar(hp ? ha / hp * 100 : 0, ha > hp ? RED : '#0A84FF')}<span class="lb">${hp ? Math.round(ha / hp * 100) : 0} %</span></div></div>` : ''}
        <div style="padding-top:10px;display:flex;flex-direction:column;gap:7px"><div style="display:flex;justify-content:space-between"><span class="lb" style="font-size:13px">Fortschritt</span><span class="lb">${ts.length ? 'aus Aufgaben' : 'von Hand'}</span></div>
          ${ts.length ? `<div style="display:flex;gap:8px;align-items:center">${bar(pr, col)}<span class="lb">${pr} %</span></div>` : `<div style="display:flex;gap:10px;align-items:center"><input type="range" min="0" max="100" step="5" value="${pr}" data-bind="p.${p.id}.progress" data-type="num" style="flex:1;accent-color:#E23D1F" aria-label="Fortschritt"><span class="lb" id="progVal" style="width:40px;text-align:right">${pr} %</span></div>`}</div></section>
      <section class="card" style="padding:8px 18px 14px"><h2 style="margin:6px 0">Team</h2>${team}</section>
      <section class="card pad"><label class="field" style="font-size:15px;font-weight:600;color:var(--txt)">Notizen<textarea class="inp auto" data-bind="p.${p.id}.notes" placeholder="Notizen zum Projekt …" style="font-weight:400;font-size:13px">${esc(p.notes)}</textarea></label></section>
  </div>`;
};
