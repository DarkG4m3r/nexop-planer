/* =========================================================
   Aufgaben
   ========================================================= */
function getTF() { return ui.tfilter || (ui.tfilter = { q: '', projects: [], clients: [], people: [], due: '' }); }
function taskFiltered() {
  const f = getTF(); const q = f.q.trim().toLowerCase(); const t = today();
  return S.tasks.filter(x => {
    const p = proj(x.projectId); if (!p) return false;
    if (q && !(x.title + ' ' + x.desc + ' ' + p.name).toLowerCase().includes(q)) return false;
    if (f.projects.length && !f.projects.includes(x.projectId)) return false;
    if (f.clients.length && !f.clients.includes(p.clientId)) return false;
    if (f.people.length && !f.people.includes(x.assigneeId)) return false;
    if (f.due === 'over' && !tOver(x)) return false;
    if (f.due === 'heute' && x.due !== t) return false;
    if (f.due === '7' && !(x.due && x.due >= t && x.due <= addDays(t, 7))) return false;
    if (f.due === 'none' && x.due) return false;
    return true;
  });
}
function sortTasks(list) {
  const s = ui.sort.aufgaben;
  const F = { title: x => x.title.toLowerCase(), project: x => (proj(x.projectId)?.name || '').toLowerCase(), person: x => person(x.assigneeId)?.name || '~', prio: x => -PRIO[x.prio].lvl, status: x => ['inarbeit', 'offen', 'erledigt'].indexOf(x.status), due: x => x.due || '9999', hours: x => num(x.hoursPlanned) };
  return [...list].sort((a, b) => by(F[s.k] || F.due, s.d)(a, b) || (a.due || '9').localeCompare(b.due || '9'));
}
VIEWS.aufgaben = () => {
  const tab = ui.taskTab; const all = taskFiltered(); const open = all.filter(x => !tDone(x)); const doneL = all.filter(tDone);
  const tabs = `<div class="seg" role="tablist">${[['alle', 'Alle', open.length], ['prio', 'Nach Priorität'], ['projekt', 'Nach Projekt'], ['erledigt', 'Erledigt', doneL.length]].map(([k, l, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="taskTab" data-v="${k}">${l}${n != null ? ` <span class="lb">${n}</span>` : ''}</button>`).join('')}</div>`;
  const head = pageHead('Alle Projekte · offene Aufgaben', 'Aufgaben', tabs + `<button class="btn p" data-act="newTask">${ic('plus', 14, '#fff', 2.6)}Neue Aufgabe</button>`);
  if (!S.projects.length) return head + emptyBox('Noch keine Projekte', 'Aufgaben gehören immer zu einem Projekt. Leg zuerst ein Projekt an.', newProjBtn());
  const f = getTF();
  const chip = (k, l) => { const n = f[k].length; return `<button class="fc ${n ? 'on' : ''}" data-pop data-act="tpop" data-key="${k}">${l}${n ? ': ' + n : ''} ${ic('down', 11)}</button>`; };
  const fbar = `<div class="fbar"><label class="search" style="width:220px">${ic('search', 14)}<input placeholder="Aufgabe suchen" value="${esc(f.q)}" data-tq="1" data-keep="tq" aria-label="Aufgaben suchen"></label>${chip('projects', 'Projekt')}${chip('clients', 'Kunde')}${chip('people', 'Mitarbeiter')}
    <select class="fc ${f.due ? 'on' : ''}" data-tdue="1" aria-label="Fälligkeit" style="padding-right:24px"><option value="">Fälligkeit: alle</option>${[['over', 'Überfällig'], ['heute', 'Heute'], ['7', 'Nächste 7 Tage'], ['none', 'Ohne Datum']].map(([k, l]) => `<option value="${k}" ${f.due === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${f.q || f.projects.length || f.clients.length || f.people.length || f.due ? '<button class="linkbtn" data-act="tclear">Zurücksetzen</button>' : ''}</div>`;
  const s = ui.sort.aufgaben;
  const th = (k, l, cls = '') => `<th class="${cls}"><button data-act="sort" data-scope="aufgaben" data-key="${k}">${l}${s.k === k ? (s.d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  const thead = `<thead><tr><th></th>${th('title', 'Aufgabe')}${th('project', 'Projekt', 'h')}${th('person', 'Mitarbeiter', 'h')}${th('prio', 'Prio', 'h')}${th('status', 'Status', 'h')}${th('due', 'Fällig')}${th('hours', feat('actual') ? 'Std. Ist / Plan' : 'Std.', 'h')}${feat('pinned') ? '<th></th>' : ''}</tr></thead>`;
  const row = x => { const p = proj(x.projectId); return `<tr class="click ${ui.taskSel === x.id ? 'sel' : ''} ${tDone(x) ? 'dim' : ''}" data-act="selTask" data-id="${x.id}" data-drag="task" data-tid="${x.id}">
    <td style="width:28px;padding-right:0"><button class="circ ${tDone(x) ? 'on' : ''}" data-act="toggleTask" data-id="${x.id}" aria-label="Erledigt">${ic('check', 11, '#fff', 3)}</button></td>
    <td style="font-weight:500;${tDone(x) ? 'text-decoration:line-through;color:#8E8E93' : ''}">${esc(x.title)}${x.note ? ' ' + ic('edit', 12, '#FFD60A') : ''}<div class="lb m-only" style="font-weight:400">${esc(p?.name || '')}</div></td>
    <td class="h"><span style="display:inline-flex;align-items:center;gap:7px;white-space:nowrap">${dot(cColor(p?.clientId), 8)}<span class="ell" style="max-width:180px">${esc(p?.name || '')}</span></span></td>
    <td class="h">${x.assigneeId ? personTag(x.assigneeId) : '<span class="lb">–</span>'}</td><td class="h">${prioBars(x.prio)}</td><td class="h">${tstatChip(x.status)}</td>
    <td class="${tOver(x) ? 'over' : ''}" style="white-space:nowrap;color:${x.due === today() ? '#FF6B4A' : 'var(--txt2)'}">${tOver(x) ? ic('warn', 12, RED) + ' ' : ''}${x.due ? fmtS(x.due) : '–'}</td>
    <td class="h" style="white-space:nowrap;color:var(--txt2)">${feat('actual') ? fmtH(num(x.hoursActual)) + ' / ' : ''}${fmtH(num(x.hoursPlanned))} h</td>
    ${feat('pinned') ? `<td style="width:20px">${pinIcon(x.pinned, 'pinTask', x.id)}</td>` : ''}</tr>`; };
  const cols = 8 + (feat('pinned') ? 1 : 0);
  let body = '';
  if (tab === 'prio') body = PRIOS.map(pr => { const l = sortTasks(open.filter(x => x.prio === pr.k)); return `<tbody class="drop" data-drop="prio:${pr.k}"><tr class="grouphead"><td colspan="${cols}"><span style="display:inline-flex;align-items:center;gap:10px;font-weight:600;color:${pr.color}">${prioBars(pr.k)}${pr.label}<span class="lb" style="font-weight:400">${l.length}</span></span></td></tr>${l.map(row).join('') || `<tr><td colspan="${cols}" class="lb" style="padding:8px 18px">Keine Aufgaben.</td></tr>`}</tbody>`; }).join('');
  else if (tab === 'projekt') { const ids = [...new Set(open.map(x => x.projectId))].sort(by(id => proj(id)?.name.toLowerCase())); body = ids.map(id => { const p = proj(id); const l = sortTasks(open.filter(x => x.projectId === id)); return `<tbody><tr class="grouphead"><td colspan="${cols}"><a href="#/projekt/${id}" style="display:inline-flex;align-items:center;gap:8px;font-weight:600;color:var(--txt)">${dot(cColor(p.clientId), 9)}${esc(p.name)}<span class="lb" style="font-weight:400">${esc(client(p.clientId)?.name || '')} · ${l.length}</span></a></td></tr>${l.map(row).join('')}</tbody>`; }).join(''); }
  else if (tab === 'erledigt') body = `<tbody>${[...doneL].sort(by(x => -(x.doneAt || 0))).map(row).join('')}</tbody>`;
  else body = `<tbody>${sortTasks(open).map(row).join('')}</tbody>`;
  const empty = (tab === 'erledigt' ? !doneL.length : !open.length);
  const table = `<section class="card tw" style="flex:1 1 600px;min-width:0"><table class="tb resp" style="min-width:${isMobile() ? 0 : 760}px">${thead}${empty ? `<tbody><tr><td colspan="${cols}" class="lb" style="padding:20px 18px">${tab === 'erledigt' ? 'Noch nichts erledigt.' : 'Keine offenen Aufgaben.'}</td></tr></tbody>` : body}</table>
    ${tab === 'prio' ? `<div class="lb" style="padding:10px 18px 14px;display:flex;align-items:center;gap:6px;border-top:1px solid var(--line)">${ic('drag', 13)}Aufgabe in eine andere Gruppe ziehen, um die Priorität zu ändern.</div>` : ''}</section>`;
  return head + fbar + `<div style="display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start">${table}${ui.taskSel && task(ui.taskSel) ? taskDrawer(task(ui.taskSel)) : ''}</div>`;
};
function taskDrawer(x) {
  const p = proj(x.projectId);
  const kv = (k, v) => `<div class="kv"><span>${k}</span>${v}</div>`;
  return `<aside class="card drawer"><div style="display:flex;justify-content:space-between;align-items:center"><span class="lb">Aufgabe</span><div style="display:flex;gap:4px">${feat('pinned') ? `<button class="ibtn" data-act="pinTask" data-id="${x.id}" aria-label="Fixieren">${ic('pin', 15, x.pinned ? '#FF6B4A' : 'currentColor')}</button>` : ''}<button class="ibtn" data-act="delTask" data-id="${x.id}" aria-label="Löschen">${ic('trash', 15)}</button><button class="ibtn" data-act="closeDrawer" aria-label="Schließen">${ic('x', 15)}</button></div></div>
    <textarea class="auto" rows="1" data-bind="t.${x.id}.title" data-required="1" style="font-size:20px;font-weight:700;background:transparent;border:1px solid transparent;border-radius:8px;padding:2px 6px;margin-left:-7px;color:var(--txt);resize:none;overflow:hidden;outline:0;width:100%">${esc(x.title)}</textarea>
    <textarea class="flat auto" data-bind="t.${x.id}.desc" placeholder="Beschreibung hinzufügen" style="resize:none;margin-left:-7px;color:var(--txt2);line-height:1.45;width:100%">${esc(x.desc)}</textarea>
    ${kv('Projekt', `<a href="#/projekt/${p.id}" style="display:inline-flex;align-items:center;gap:6px">${dot(cColor(p.clientId), 8)}<span class="ell" style="max-width:170px">${esc(p.name)}</span></a>`)}
    ${kv('Mitarbeiter', `<select class="flat" data-bind="t.${x.id}.assigneeId">${personOptions(x.assigneeId, '—')}</select>`)}
    ${kv('Priorität', `<select class="flat" data-bind="t.${x.id}.prio" style="color:${PRIO[x.prio].color}">${prioOptions(x.prio)}</select>`)}
    ${kv('Status', `<select class="flat" data-bind="t.${x.id}.status" style="color:${TSTAT[x.status].color}">${Object.entries(TSTAT).map(([k, v]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`)}
    ${kv('Fällig', `<input type="date" class="flat ${tOver(x) ? 'over' : ''}" data-bind="t.${x.id}.due" value="${x.due || ''}">`)}
    ${kv('Stunden geplant', `<span><input class="flat hrs" data-bind="t.${x.id}.hoursPlanned" data-type="num" value="${fmtH(num(x.hoursPlanned))}"> h</span>`)}
    ${feat('actual') ? kv('Stunden erfasst', `<span><input class="flat hrs" data-bind="t.${x.id}.hoursActual" data-type="num" value="${fmtH(num(x.hoursActual))}"> h</span>`) : ''}
    <div style="padding-top:10px;border-top:1px solid var(--line)"><div class="lb" style="font-size:13px;margin-bottom:6px">Notiz</div><div class="note"><textarea class="auto" data-bind="t.${x.id}.note" placeholder="Notiz …">${esc(x.note)}</textarea></div></div>
    <div style="display:flex;gap:8px;margin-top:12px">${feat('actual') ? `<button class="btn" style="flex:1;justify-content:center" data-act="addHours" data-id="${x.id}">${ic('clock', 14)}Stunden erfassen</button>` : ''}<button class="btn ${tDone(x) ? '' : 'p'}" style="flex:1;justify-content:center" data-act="toggleTask" data-id="${x.id}">${ic('check', 14, tDone(x) ? 'currentColor' : '#fff', 2.6)}${tDone(x) ? 'Wieder öffnen' : 'Erledigt'}</button></div></aside>`;
}
function openTaskDrawer(id) { ui.taskSel = id; if (route().v !== 'aufgaben') { ui.lastView = 'aufgaben-pre'; location.hash = '#/aufgaben'; } else render(); }

/* =========================================================
   Kunden
   ========================================================= */
VIEWS.kunden = id => {
  const all = [...S.clients].sort(by(c => c.name.toLowerCase()));
  const fl = ui.clientFilter, q = ui.clientQ.trim().toLowerCase();
  const list = all.filter(c => (fl === 'alle' || (fl === 'aktiv' ? c.active : !c.active)) && (!q || c.name.toLowerCase().includes(q)));
  const c = id ? client(id) : (isMobile() ? null : list[0]);
  const items = list.map(x => { const n = S.projects.filter(p => p.clientId === x.id).length; return `<a class="citem ${c && c.id === x.id ? 'on' : ''}" href="#/kunden/${x.id}" style="${x.active ? '' : 'opacity:.55'}">${avatar(x.name, x.color, 32)}<span style="flex:1;min-width:0"><span class="ell" style="display:block;font-weight:500">${esc(x.name)}</span><span class="lb">${n} Projekt${n === 1 ? '' : 'e'}</span></span><span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:${x.active ? '#30D158' : '#8E8E93'}">${dot(x.active ? '#30D158' : '#8E8E93', 7)}${x.active ? 'Aktiv' : 'Inaktiv'}</span></a>`; }).join('');
  const lst = `<section class="slist"><div style="display:flex;justify-content:space-between;align-items:center"><h1>Kunden</h1><button class="btn p" data-act="newClient" aria-label="Neuer Kunde" style="padding:0 10px">${ic('userplus', 16, '#fff')}</button></div>
    <div class="seg" style="align-self:flex-start">${[['aktiv', 'Aktiv', all.filter(x => x.active).length], ['inaktiv', 'Inaktiv', all.filter(x => !x.active).length], ['alle', 'Alle']].map(([k, l, n]) => `<button class="${fl === k ? 'on' : ''}" data-act="clientFilter" data-v="${k}">${l}${n != null ? ` <span class="lb">${n}</span>` : ''}</button>`).join('')}</div>
    <label class="search">${ic('search', 14)}<input placeholder="Kunde suchen" value="${esc(ui.clientQ)}" data-cq="1" data-keep="cq" aria-label="Kunden suchen"></label>
    <div class="grp">${items || `<div class="lb" style="padding:10px">${all.length ? 'Kein Kunde in dieser Auswahl.' : 'Noch keine Kunden.'}</div>`}</div></section>`;
  let detail;
  if (!c) detail = all.length ? '<div class="empty">Kunde auswählen</div>' : emptyBox('Noch keine Kunden', 'Kunden legst du hier oder direkt beim Anlegen eines Projekts an.', `<button class="btn p" data-act="newClient">${ic('plus', 14, '#fff', 2.6)}Kunde anlegen</button>`);
  else {
    const ps = S.projects.filter(p => p.clientId === c.id).sort((a, b) => isDone(a) - isDone(b) || (a.start || '').localeCompare(b.start || ''));
    const openT = S.tasks.filter(t => !tDone(t) && ps.some(p => p.id === t.projectId)).length;
    const hrs = ps.reduce((a, p) => a + hoursActual(p), 0);
    const show = ui.clientShow[c.id] || [];
    const has = k => k === 'lang' ? c.lang?.length : !!c[k];
    const fields = CLIENT_FIELDS.filter(([k]) => has(k) || show.includes(k)).map(([k, l, type, icon]) => {
      let ctrl;
      if (type === 'person') ctrl = `<select class="flat" data-bind="c.${c.id}.${k}" style="flex:1">${personOptions(c[k], '—')}</select>`;
      else if (type === 'lang') ctrl = `<div class="langs" style="flex:1">${['DE', 'IT', 'EN'].map(L => `<button class="${(c.lang || []).includes(L) ? 'on' : ''}" data-act="toggleLang" data-id="${c.id}" data-l="${L}">${L}</button>`).join('')}</div>`;
      else if (type === 'textarea') ctrl = `<textarea class="flat auto" data-bind="c.${c.id}.${k}" style="flex:1;resize:none;line-height:1.45" placeholder="${l}" ${!has(k) ? 'autofocus' : ''}>${esc(c[k])}</textarea>`;
      else ctrl = `<input class="flat" type="${type}" data-bind="c.${c.id}.${k}" data-rr="1" value="${esc(c[k])}" placeholder="${l}" style="flex:1" ${!has(k) ? 'autofocus' : ''}>`;
      const link = k === 'phone' && c.phone ? `<a class="ibtn" href="tel:${esc(c.phone.replace(/\s/g, ''))}" aria-label="Anrufen">${ic('phone', 14)}</a>` : k === 'email' && c.email ? `<a class="ibtn" href="mailto:${esc(c.email)}" aria-label="E-Mail schreiben">${ic('mail', 14)}</a>` : k === 'website' && c.website ? `<a class="ibtn" href="${esc(/^https?:/.test(c.website) ? c.website : 'https://' + c.website)}" target="_blank" rel="noopener" aria-label="Website öffnen">${ic('globe', 14)}</a>` : '';
      return `<div class="info" style="${type === 'textarea' ? 'align-items:flex-start' : ''}">${ic(icon, 16, '#98989D')}<span class="lb">${l}</span>${ctrl}${link}<button class="ibtn" data-act="clearField" data-id="${c.id}" data-k="${k}" aria-label="${l} entfernen" title="Angabe entfernen">${ic('x', 13)}</button></div>`;
    }).join('');
    const missing = CLIENT_FIELDS.filter(([k]) => !has(k) && !show.includes(k));
    detail = `<div class="row m-only"><a href="#/kunden" style="display:inline-flex;align-items:center;gap:4px;font-size:14px">${ic('left', 14, '#FF6B4A', 2.4)}Kunden</a></div>
    <header class="top" style="align-items:center"><div style="display:flex;gap:16px;align-items:center;min-width:0;flex:1 1 300px">${avatar(c.name, c.color, 60)}<div style="min-width:0;flex:1">
      <input class="flat" data-bind="c.${c.id}.name" data-required="1" data-rr="1" value="${esc(c.name)}" aria-label="Kundenname" style="font-size:24px;font-weight:700;width:100%;margin-left:-8px">
      <div class="row" style="gap:10px;margin-top:4px"><button class="chip" data-act="toggleClientActive" data-id="${c.id}" style="background:${c.active ? 'rgba(48,209,88,.16)' : 'rgba(142,142,147,.2)'};color:${c.active ? '#30D158' : '#AEAEB2'}">${dot(c.active ? '#30D158' : '#8E8E93', 7)}${c.active ? 'Aktiv' : 'Inaktiv'}</button><button class="chip" data-pop data-act="clientColor" data-id="${c.id}" style="background:transparent">${dot(c.color, 10)}Kundenfarbe</button></div></div></div>
      <div class="row"><button class="btn p" data-act="newProject" data-client="${c.id}">${ic('plus', 14, '#fff', 2.6)}Projekt</button><button class="btn" data-pop data-act="clientMenu" data-id="${c.id}" aria-label="Weitere Aktionen" style="padding:0 10px">${ic('dots', 18)}</button></div></header>
    <div class="kpis">${kpi('Projekte', ps.length, `${ps.filter(isActive).length} aktiv`)}${kpi('Offene Aufgaben', openT, '')}${kpi('Stunden erfasst', fmtH(hrs) + ' h', 'alle Projekte')}${kpi('Abgeschlossen', ps.filter(isDone).length, '')}</div>
    <section class="card" style="padding:6px 18px 12px"><h2 style="margin:8px 0">Angaben</h2>${fields || '<div class="lb" style="padding:4px 0 8px">Nur der Name ist hinterlegt.</div>'}
      ${missing.length ? `<div style="display:flex;align-items:center;gap:8px;padding-top:12px;border-top:1px solid var(--line);flex-wrap:wrap"><span class="lb">Angabe hinzufügen:</span>${missing.map(([k, l]) => `<button class="fc" data-act="showField" data-id="${c.id}" data-k="${k}">${ic('plus', 11)}${l}</button>`).join('')}</div>` : ''}</section>
    <section class="card"><div class="cardh"><h2>Projekte</h2><button class="btn sm" data-act="newProject" data-client="${c.id}">${ic('plus', 12)}Projekt</button></div>
      ${ps.map(p => `<a href="#/projekt/${p.id}" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 18px;border-top:1px solid var(--line);color:var(--txt)"><span style="flex:1 1 200px;font-weight:500">${esc(p.name)}</span>${statusMark(p)}${stageChip(p.stageId)}${prioBars(p.prio)}<span class="lb" style="width:120px">${fmtRange(p)}</span>${ic('right', 12, '#8E8E93')}</a>`).join('') || '<div class="lb" style="padding:4px 18px 14px">Noch keine Projekte.</div>'}</section>`;
  }
  return `<div class="split ${id ? 'has' : ''}">${lst}<div class="sdetail">${detail}</div></div>`;
};

/* =========================================================
   Auswertungen
   ========================================================= */
function periodRange() {
  const d = new Date(); const y = d.getFullYear(), m = d.getMonth();
  switch (ui.period) {
    case 'monat': return [isoD(new Date(y, m, 1)), isoD(new Date(y, m + 1, 0)), `${MONTHS[m]} ${y}`];
    case 'quartal': { const q = Math.floor(m / 3); return [isoD(new Date(y, q * 3, 1)), isoD(new Date(y, q * 3 + 3, 0)), `Q${q + 1} ${y}`]; }
    case 'jahr': return [`${y}-01-01`, `${y}-12-31`, `Jahr ${y}`];
    default: return ['0000-01-01', '9999-12-31', 'Alle Zeiträume'];
  }
}
VIEWS.auswertungen = () => {
  const [a, b, label] = periodRange();
  const f = getF('ausw');
  let list = applyF(S.projects, f).filter(p => !p.start && !p.end ? ui.period === 'alle' : (p.start || p.end) <= b && (p.end || p.start) >= a);
  const head = pageHead(label, 'Auswertungen', `<div class="seg">${[['monat', 'Monat'], ['quartal', 'Quartal'], ['jahr', 'Jahr'], ['alle', 'Alle']].map(([k, l]) => `<button class="${ui.period === k ? 'on' : ''}" data-act="period" data-v="${k}">${l}</button>`).join('')}</div><button class="btn" data-act="exportCsv">${ic('download', 14)}CSV</button>`);
  if (!S.projects.length) return head + emptyBox('Noch keine Daten', 'Sobald Projekte angelegt sind, erscheinen hier Kennzahlen und Diagramme.', newProjBtn());
  const fb = filterBar('ausw', ['clients', 'projects', 'people'], { placeholder: 'Projekt suchen' });
  const k = (l, v, n, c = '') => kpi(l, v, n, c);
  const kpis = `<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">${k('Projekte gesamt', list.length, 'im Zeitraum')}${k('Aktiv', list.filter(isActive).length, list.length ? Math.round(list.filter(isActive).length / list.length * 100) + ' %' : '')}${feat('ice') ? k('Auf Eis', list.filter(p => p.onIce).length, '', ICE) : ''}${k('Abgeschlossen', list.filter(isDone).length, 'inkl. Archivierung', '#30D158')}${k('Überfällig', list.filter(isOver).length, '', list.filter(isOver).length ? RED : '')}</section>`;
  // Stunden
  const hrs = list.map(p => [p, hoursPlanned(p), hoursActual(p)]).filter(x => x[1] || x[2]).sort((x, y) => y[1] - x[1]).slice(0, 10);
  const maxH = Math.max(1, ...hrs.map(x => Math.max(x[1], x[2])));
  const totP = list.reduce((s, p) => s + hoursPlanned(p), 0), totA = list.reduce((s, p) => s + hoursActual(p), 0);
  const hcard = `<section class="card pad"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><h2>Stunden pro Projekt</h2><span class="lb" style="display:flex;gap:12px"><span style="display:inline-flex;align-items:center;gap:5px"><span style="width:10px;height:6px;border-radius:3px;background:rgba(255,255,255,.25)"></span>geplant</span>${feat('actual') ? `<span style="display:inline-flex;align-items:center;gap:5px"><span style="width:10px;height:6px;border-radius:3px;background:#0A84FF"></span>erfasst</span><span style="display:inline-flex;align-items:center;gap:5px"><span style="width:10px;height:6px;border-radius:3px;background:${RED}"></span>überschritten</span>` : ''}</span></div>
    <div style="margin-top:10px">${hrs.map(([p, pl, ist]) => `<a href="#/projekt/${p.id}" style="display:grid;grid-template-columns:minmax(0,150px) 1fr 92px;gap:10px;align-items:center;padding:6px 0;color:var(--txt)"><span class="ell">${esc(p.name)}</span><span style="display:flex;flex-direction:column;gap:3px"><span style="height:8px;border-radius:4px;background:rgba(255,255,255,.25);width:${pl / maxH * 100}%"></span>${feat('actual') ? `<span style="height:8px;border-radius:4px;background:${ist > pl && pl ? RED : '#0A84FF'};width:${ist / maxH * 100}%"></span>` : ''}</span><span class="lb ${ist > pl && pl ? 'over' : ''}" style="text-align:right">${feat('actual') ? fmtH(ist) + ' / ' : ''}${fmtH(pl)} h</span></a>`).join('') || '<div class="lb">Keine Stunden hinterlegt.</div>'}</div>
    <div class="lb" style="margin-top:8px">Gesamt: ${feat('actual') ? `${fmtH(totA)} h erfasst von ` : ''}${fmtH(totP)} h geplant${feat('actual') && totP ? ` (${Math.round(totA / totP * 100)} %)` : ''}</div></section>`;
  const mx = Math.max(1, ...S.stages.map(s => list.filter(p => p.stageId === s.id).length));
  const scard = `<section class="card pad"><h2>Projekte nach Stadium</h2><div style="display:flex;gap:6px;height:200px;margin-top:12px;align-items:flex-end">${S.stages.map(s => { const n = list.filter(p => p.stageId === s.id).length; return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;justify-content:flex-end;height:100%;min-width:0"><span style="font-size:12px;font-weight:600">${n}</span><div style="width:100%;max-width:34px;height:${n / mx * 120}px;min-height:2px;border-radius:6px 6px 2px 2px;background:${s.color}"></div><span class="lb" style="font-size:10px;text-align:center;line-height:1.2;height:26px;overflow:hidden;overflow-wrap:anywhere;width:100%">${esc(s.name.replace('Wartestatus ', 'Warten '))}</span></div>`; }).join('')}</div></section>`;
  const act = list.filter(p => !isDone(p)).sort((x, y) => progressOf(y) - progressOf(x));
  const pcard = `<section class="card pad"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>Fortschritt</h2><span class="lb">offene Projekte</span></div><div style="margin-top:8px">${act.map(p => `<a href="#/projekt/${p.id}" style="display:grid;grid-template-columns:minmax(0,1fr) 140px 44px;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line);color:var(--txt)"><span style="display:inline-flex;align-items:center;gap:8px;min-width:0">${dot(cColor(p.clientId), 8)}<span class="ell">${esc(p.name)}</span>${p.onIce && feat('ice') ? ic('snow', 12, ICE) : ''}${isOver(p) ? ic('warn', 12, RED) : ''}</span>${bar(progressOf(p), cColor(p.clientId))}<span class="lb" style="text-align:right">${progressOf(p)} %</span></a>`).join('') || '<div class="lb">Keine offenen Projekte.</div>'}</div></section>`;
  const cids = [...new Set(list.map(p => p.clientId))];
  const maxC = Math.max(1, ...cids.map(cid => list.filter(p => p.clientId === cid).reduce((s, p) => s + hoursActual(p), 0)));
  const ccard = `<section class="card tw"><h2 style="padding:14px 18px 4px">Kundenaktivität</h2><table class="tb"><thead><tr><th>Kunde</th><th>Projekte</th><th>Offene Aufg.</th>${feat('actual') ? '<th>Stunden erfasst</th>' : ''}</tr></thead><tbody>${cids.map(cid => { const ps = list.filter(p => p.clientId === cid); const h = ps.reduce((s, p) => s + hoursActual(p), 0); const ot = S.tasks.filter(t => !tDone(t) && ps.some(p => p.id === t.projectId)).length; return `<tr><td><span style="display:inline-flex;align-items:center;gap:8px">${dot(cColor(cid), 9)}${esc(client(cid)?.name || 'Ohne Kunde')}</span></td><td>${ps.length}</td><td>${ot}</td>${feat('actual') ? `<td style="width:40%"><div style="display:flex;align-items:center;gap:8px">${bar(h / maxC * 100, cColor(cid))}<span class="lb" style="width:50px;text-align:right">${fmtH(h)} h</span></div></td>` : ''}</tr>`; }).join('')}</tbody></table></section>`;
  return head + fb + kpis + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:16px;align-items:start">${hcard}${scard}${pcard}${ccard}</div>`;
};

/* =========================================================
   Einstellungen
   ========================================================= */
function sgroup(key, icon, title, sub, body) {
  const open = S.settings.open[key];
  return `<section class="card sgrp" id="sg-${key}"><button data-act="sgToggle" data-k="${key}" aria-expanded="${!!open}"><span class="sicon">${ic(icon, 16)}</span><span style="flex:1"><span style="display:block;font-weight:600;font-size:14px">${title}</span><span class="lb">${sub}</span></span>${ic(open ? 'down' : 'right', 14, '#8E8E93', 2.4)}</button>${open ? `<div class="sbody">${body()}</div>` : ''}</section>`;
}
const srow = (label, ctrl, hint = '') => `<div class="srow"><div><div>${label}</div>${hint ? `<div class="lb">${hint}</div>` : ''}</div>${ctrl}</div>`;
const tog = (on, act, attrs = '') => `<button class="toggle ${on ? 'on' : ''}" data-act="${act}" ${attrs}></button>`;
VIEWS.einstellungen = () => {
  const st = S.settings;
  const darst = () => srow('Seitenleiste', `<div class="seg sm"><button class="${st.side === 'left' ? 'on' : ''}" data-act="setSide" data-v="left">Links</button><button class="${st.side === 'right' ? 'on' : ''}" data-act="setSide" data-v="right">Rechts</button></div>`, 'Standard: links')
    + srow('Seitenleiste eingeklappt', tog(st.collapsed, 'toggleSetting', 'data-k="collapsed"'), 'Nur Icons, Namen beim Darüberfahren')
    + srow('Startanimation', tog(st.splash !== false, 'toggleSetting', 'data-k="splash"'), 'Kurzes nexo.p-Logo beim Öffnen der App')
    + srow('Kompakte Zeilen', tog(st.compact, 'toggleSetting', 'data-k="compact"'), 'Zeitplan zeigt mehr Projekte auf einmal');
  const stadien = () => S.stages.map((s, i) => `<div class="srow" style="gap:8px;justify-content:flex-start">
      <button class="ibtn" data-act="stageMove" data-id="${s.id}" data-d="-1" ${i === 0 ? 'disabled style="opacity:.25"' : ''} aria-label="Nach oben">${ic('up', 14)}</button><button class="ibtn" data-act="stageMove" data-id="${s.id}" data-d="1" ${i === S.stages.length - 1 ? 'disabled style="opacity:.25"' : ''} aria-label="Nach unten">${ic('down', 14)}</button>
      <button data-pop data-act="stageColor" data-id="${s.id}" aria-label="Farbe" style="width:20px;height:20px;border-radius:50%;background:${s.color};border:0;padding:0;flex:0 0 auto"></button>
      <input class="flat" data-bind="s.${s.id}.name" data-required="1" value="${esc(s.name)}" style="flex:1;min-width:100px" aria-label="Name">
      <span class="lb" style="white-space:nowrap">${countIn(s.id)}</span>
      <button class="fc ${s.optional ? 'on' : ''}" data-act="stageFlag" data-id="${s.id}" data-k="optional" title="Optionales Stadium (z. B. Wartestatus)">optional</button>
      <button class="fc ${s.done ? 'on' : ''}" data-act="stageFlag" data-id="${s.id}" data-k="done" title="Projekte in diesem Stadium zählen als abgeschlossen">erledigt</button>
      <button class="toggle ${s.visible ? 'on' : ''}" data-act="stageFlag" data-id="${s.id}" data-k="visible" title="In Status-Ansichten zeigen" aria-label="Zeigen"></button>
      <button class="ibtn" data-act="stageDel" data-id="${s.id}" aria-label="Löschen">${ic('trash', 14)}</button></div>`).join('')
    + `<div class="lb" style="padding:8px 0">„optional“ = gestrichelt in der Stadienleiste, per Schalter im Status ausblendbar · „erledigt“ = zählt als abgeschlossen · Schalter = in Status-Ansichten zeigen</div><button class="btn ghost" data-act="addStage" style="padding-left:0">${ic('plus', 13)}Stadium hinzufügen</button>`;
  const leute = () => [...S.people].sort(by(p => p.name.toLowerCase())).map(p => `<div class="srow" style="gap:10px;justify-content:flex-start">${avatar(p.name, personColor(p.id), 26)}<input class="flat" data-bind="per.${p.id}.name" data-required="1" value="${esc(p.name)}" style="flex:1" aria-label="Name">
      <input class="flat" list="locs" data-bind="per.${p.id}.location" value="${esc(p.location)}" placeholder="Standort" style="width:140px" aria-label="Standort"><button class="ibtn" data-act="delPerson" data-id="${p.id}" aria-label="Löschen">${ic('trash', 14)}</button></div>`).join('')
    + `<datalist id="locs">${LOCATIONS.map(l => `<option value="${l}">`).join('')}</datalist><div class="lb" style="padding:8px 0">Personen sind nur zum Zuweisen da (Projektmanager, Account Manager, Mitarbeiter, Aufgaben). Niemand braucht ein Konto.</div><button class="btn ghost" data-act="addPerson" style="padding-left:0">${ic('plus', 13)}Person hinzufügen</button>`;
  const funk = () => [['ice', 'Status „Auf Eis“', 'Schalter auf jeder Projektseite, Schraffur im Zeitplan'], ['actual', 'Ist-Stunden erfassen', 'Erfasste Stunden bei Aufgaben, Vergleich in Auswertungen'], ['pinned', 'Fixieren', 'Angepinnte Projekte und Aufgaben in der Seitenleiste']].map(([k, l, h]) => srow(l, tog(feat(k), 'toggleFeat', `data-k="${k}"`), h)).join('');
  const dash = () => st.dash.map((d, i) => `<div class="srow" style="gap:8px;justify-content:flex-start"><button class="ibtn" data-act="dashMove" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled style="opacity:.25"' : ''} aria-label="Nach oben">${ic('up', 14)}</button><button class="ibtn" data-act="dashMove" data-i="${i}" data-d="1" ${i === st.dash.length - 1 ? 'disabled style="opacity:.25"' : ''} aria-label="Nach unten">${ic('down', 14)}</button><span style="flex:1">${DASH_CARDS.find(x => x[0] === d.id)[1]}</span>${tog(d.on, 'dashToggle', `data-i="${i}"`)}</div>`).join('')
    + srow('„Fällig in“ zählt', `<span><input class="flat hrs" data-bind="set.dueDays" data-type="num" value="${st.dueDays}"> Tage</span>`) + srow('„Anstehend“ zeigt Starts in', `<span><input class="flat hrs" data-bind="set.upcomingDays" data-type="num" value="${st.upcomingDays}"> Tagen</span>`);
  const zeit = () => srow('Standardansicht', `<select class="flat" data-bind="set.ganttZoom">${Object.entries(ZOOMS).map(([k, v]) => `<option value="${k}" ${st.ganttZoom === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`) + srow('Wochenenden hervorheben', tog(st.ganttWeekends, 'toggleSetting', 'data-k="ganttWeekends"'));
  const daten = () => `<div class="lb" style="padding:4px 0 10px;line-height:1.5">${S.projects.length} Projekte · ${S.tasks.length} Aufgaben · ${S.clients.length} Kunden · ${S.people.length} Personen. Alles liegt im Browser dieses Geräts. Exportiere regelmäßig eine Sicherung.</div>
    <div class="row"><button class="btn" data-act="exportData">${ic('download', 14)}Export (JSON)</button><button class="btn" data-act="importData">${ic('upload', 14)}Import …</button><button class="btn" data-act="sampleData">Beispieldaten laden</button><button class="btn danger" data-act="resetAll">${ic('trash', 14)}Alles löschen</button></div>
    <div class="lb" style="padding-top:10px">Import liest Exporte dieser Version und der ersten Version (projektplaner.json).</div>`;
  const sync = () => `<div class="lb" style="line-height:1.55">Kommt in der Online-Phase: GitHub Pages für die Adresse, Firebase für Login und Abgleich zwischen Mac und iPhone. Bis dahin gelten die Daten pro Gerät und Browser.</div>`;
  return pageHead(`Version ${APP_VERSION}`, 'Einstellungen') + `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:16px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:14px">${sgroup('darst', 'panel', 'Darstellung', 'Seitenleiste, Zeilenhöhe', darst)}${sgroup('stadien', 'status', 'Stadien', `${S.stages.length} Stadien · ${S.stages.filter(s => s.optional).length} optional`, stadien)}${sgroup('daten', 'save', 'Daten', 'Export, Import, Sicherung', daten)}</div>
    <div style="display:flex;flex-direction:column;gap:14px">${sgroup('leute', 'kunden', 'Personen', `${S.people.length} Personen zum Zuweisen`, leute)}${sgroup('funk', 'check', 'Funktionen', 'Optionale Funktionen ein/aus', funk)}${sgroup('dash', 'dashboard', 'Dashboard', 'Karten, Reihenfolge, Zeiträume', dash)}${sgroup('zeit', 'zeitplan', 'Zeitplan', 'Standardansicht, Wochenenden', zeit)}${sgroup('sync', 'sync', 'Konto & Sync', 'später mit Firebase · jetzt lokal', sync)}</div></div>`;
};

/* Mehr (iPhone) */
VIEWS.mehr = () => {
  const link = (h, i, l, sub = '') => `<a href="${h}" style="display:flex;align-items:center;gap:14px;padding:12px 16px;border-top:1px solid var(--line);color:var(--txt);font-size:16px"><span class="sicon" style="width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center">${ic(i, 17, '#FF6B4A')}</span><span style="flex:1">${l}</span><span class="lb">${sub}</span>${ic('right', 13, '#8E8E93')}</a>`;
  const pins = feat('pinned') ? [...S.projects.filter(p => p.pinned).map(p => `<a href="#/projekt/${p.id}" class="chip" style="padding:8px 12px;font-size:14px">${dot(stage(p.stageId)?.color, 8)}${esc(p.name)}</a>`), ...S.tasks.filter(t => t.pinned).map(t => `<a data-act="openTask" data-id="${t.id}" class="chip" style="padding:8px 12px;font-size:14px">${ic('check', 12, PRIO[t.prio].color, 2.6)}${esc(t.title)}</a>`)].join('') : '';
  return pageHead('nexo.p', 'Mehr') + `<section class="card" style="overflow:hidden">${link('#/kunden', 'kunden', 'Kunden', S.clients.length).replace('border-top:1px solid var(--line);', '')}${link('#/projekte', 'projekte', 'Projekte', S.projects.length)}${link('#/auswertungen', 'auswertungen', 'Auswertungen')}${link('#/einstellungen', 'gear', 'Einstellungen')}</section>
    ${feat('pinned') ? `<section><h2 style="margin:0 4px 8px;display:flex;align-items:center;gap:6px">${ic('pin', 15, '#FF6B4A')}Fixiert</h2><div style="display:flex;gap:8px;flex-wrap:wrap">${pins || '<span class="lb">Nichts fixiert.</span>'}</div></section>` : ''}
    <button class="btn" data-act="search" style="justify-content:center">${ic('search', 15)}Suchen</button>`;
};
