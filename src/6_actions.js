/* =========================================================
   Dialoge: Neues Projekt, Neue Aufgabe, Neuer Kunde, Person
   ========================================================= */
function dlgNewProject(pre = {}) {
  const t = today();
  openModal(`<form class="dlg" data-form="newProject"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Neues Projekt</h2><span class="lb d-only">⌘ + Enter = Anlegen</span></div>
    <label class="field">Projektname <input class="inp" name="name" required autofocus autocomplete="off"></label>
    <label class="field">Kunde<select class="inp" name="clientId">${clientOptions(pre.clientId || '')}<option value="__new">+ Neuer Kunde …</option></select></label>
    <label class="field hidden" id="ncField">Name des neuen Kunden<input class="inp" name="newClient" autocomplete="off"></label>
    <div class="grid2"><label class="field">Stadium<select class="inp" name="stageId">${stageOptions(pre.stageId || S.stages[0].id)}</select></label><label class="field">Stundenaufwand (h)<input class="inp" name="hoursPlanned" inputmode="decimal" placeholder="0"></label></div>
    <div class="field">Priorität<div class="seg" style="width:100%">${PRIOS.map(p => `<button type="button" class="${p.k === 'mittel' ? 'on' : ''}" style="flex:1" data-act="dlgPrio" data-v="${p.k}">${prioBars(p.k)}${p.label}</button>`).join('')}</div><input type="hidden" name="prio" value="mittel"></div>
    <div class="grid2"><label class="field">Start<input class="inp" type="date" name="start" value="${t}"></label><label class="field">Ende<input class="inp" type="date" name="end" value="${addDays(t, 30)}"></label></div>
    <details style="border-top:1px solid var(--line2);padding-top:12px"><summary style="cursor:pointer;font-weight:600;color:#E5E5EA">Weitere Angaben <span class="lb" style="font-weight:400">optional</span></summary>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:12px"><div class="grid2"><label class="field">Projektmanager<select class="inp" name="pmId">${personOptions(client(pre.clientId)?.pm || '', '—')}</select></label><label class="field">Account Manager<select class="inp" name="amId">${personOptions(client(pre.clientId)?.am || '', '—')}</select></label></div>
      <div class="field">Mitarbeiter<div style="display:flex;flex-wrap:wrap;gap:6px">${S.people.length ? S.people.map(p => `<label class="chip" style="cursor:pointer;padding:3px 10px 3px 3px"><input type="checkbox" name="members" value="${p.id}" style="accent-color:#E23D1F;margin:0 2px 0 4px">${esc(p.name)}${p.location ? ' · ' + esc(p.location) : ''}</label>`).join('') : '<span class="lb">Personen legst du in den Einstellungen oder über „+ Neue Person“ an.</span>'}</div></div>
      ${feat('pinned') ? `<label style="display:flex;align-items:center;gap:10px;color:var(--txt2)"><input type="checkbox" name="pinned" style="accent-color:#E23D1F">${ic('pin', 14)}In der Seitenleiste fixieren</label>` : ''}</div></details>
    <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn p">Projekt anlegen</button></div></form>`);
}
function dlgNewTask(pre = {}) {
  const p = proj(pre.projectId);
  if (!S.projects.length) { toast('Leg zuerst ein Projekt an.'); return dlgNewProject(); }
  openModal(`<form class="dlg" data-form="newTask"><h2>Neue Aufgabe</h2>
    <label class="field">Aufgabe<input class="inp" name="title" required autofocus autocomplete="off"></label>
    <label class="field">Projekt<select class="inp" name="projectId" required>${projOptions(pre.projectId || '')}</select></label>
    <div class="grid2"><label class="field">Mitarbeiter<select class="inp" name="assigneeId">${personOptions('', '—')}</select></label><label class="field">Priorität<select class="inp" name="prio">${prioOptions(p?.prio || 'mittel')}</select></label></div>
    <div class="grid2"><label class="field">Fällig<input class="inp" type="date" name="due"></label><label class="field">Stunden geplant<input class="inp" name="hoursPlanned" inputmode="decimal" placeholder="0"></label></div>
    <label class="field">Beschreibung<textarea class="inp" name="desc" style="min-height:70px"></textarea></label>
    <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn p">Aufgabe anlegen</button></div></form>`);
}
function dlgNewClient() {
  openModal(`<form class="dlg" data-form="newClient"><h2>Neuer Kunde</h2>
    <label class="field">Name / Firma<input class="inp" name="name" required autofocus autocomplete="off"></label>
    <div class="lb">Alle weiteren Angaben sind optional und erscheinen erst, wenn sie ausgefüllt sind.</div>
    <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn p">Kunde anlegen</button></div></form>`);
}
function newPerson() {
  return new Promise(res => {
    const prev = $('#modal').classList.contains('hidden') ? null : $('#modal').innerHTML;
    const fd = prev ? Object.fromEntries([...$('#modal').querySelectorAll('[name]')].map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value])) : null;
    openModal(`<form class="dlg" data-form="newPerson" style="width:min(420px,100%)"><h2>Neue Person</h2><label class="field">Name<input class="inp" name="name" required autofocus autocomplete="off"></label>
      <label class="field">Standort<input class="inp" name="location" list="locs2" placeholder="z. B. Bruneck"><datalist id="locs2">${LOCATIONS.map(l => `<option value="${l}">`).join('')}</datalist></label>
      <div class="dlgact"><button type="button" class="btn" data-act="closeModal">Abbrechen</button><button class="btn p">Anlegen</button></div></form>`);
    modalResolve = id => {
      if (prev) { $('#modal').innerHTML = prev; $('#modal').classList.remove('hidden'); $$('#modal [name]').forEach(e => { if (fd && e.name in fd) { if (e.type === 'checkbox') e.checked = fd[e.name]; else e.value = fd[e.name]; } }); }
      res(id);
    };
  });
}
async function pickPerson(sel) {
  const inModal = !!sel.closest('#modal'); const name = sel.name;
  const id = await newPerson();
  const el = sel.isConnected ? sel : (inModal && name ? $(`#modal [name="${name}"]`) : null);
  if (!el) return id;
  if (id) { const opt = document.createElement('option'); opt.value = id; opt.textContent = person(id).name + (person(id).location ? ' · ' + person(id).location : ''); el.insertBefore(opt, el.querySelector('option[value="__new"]')); el.value = id; }
  else el.value = '';
  return id;
}

/* =========================================================
   Datenaktionen
   ========================================================= */
function setTaskStatus(t, status) { t.status = status; t.doneAt = status === 'erledigt' ? Date.now() : null; }
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
async function importObj(data) {
  let ns;
  if (data && data.version === 2) ns = normalize(data); else if (isV1(data)) ns = fromV1(data); else throw new Error('format');
  const ok = await confirmDlg({ title: 'Daten importieren?', text: `Gefunden: <b>${ns.projects.length} Projekte</b>, <b>${ns.tasks.length} Aufgaben</b>, <b>${ns.clients.length} Kunden</b>${data.version === 2 ? '' : ' (aus Version 1, Stadien werden zugeordnet)'}.<br>Die aktuellen Daten auf diesem Gerät werden ersetzt.`, ok: 'Importieren' });
  if (!ok) return;
  S = ns; commit(); go('#/dashboard'); toast('Daten importiert');
}
function exportCsv() {
  const [a, b] = periodRange(); const list = applyF(S.projects, getF('ausw')).filter(p => !p.start && !p.end ? ui.period === 'alle' : (p.start || p.end) <= b && (p.end || p.start) >= a);
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Projekt', 'Kunde', 'Stadium', 'Priorität', 'Status', 'Start', 'Ende', 'Stunden geplant', 'Stunden erfasst', 'Fortschritt %', 'Projektmanager']]
    .concat(list.map(p => [p.name, client(p.clientId)?.name || '', stage(p.stageId)?.name || '', PRIO[p.prio].label, p.onIce ? 'Auf Eis' : isDone(p) ? 'Abgeschlossen' : isOver(p) ? 'Überfällig' : 'Aktiv', p.start, p.end, fmtH(hoursPlanned(p)), fmtH(hoursActual(p)), progressOf(p), person(p.pmId)?.name || '']));
  download(`nexo.p-Auswertung-${today()}.csv`, '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
}
function moveProjectToStage(p, sid) { if (p.stageId === sid) return false; p.stageId = sid; return true; }

const ACT = {
  fabMenu: el => openPop(el, () => `<button class="mi" data-act="newProject">${ic('pluscircle', 15)}Neues Projekt</button><button class="mi" data-act="newTask">${ic('plustask', 15)}Neue Aufgabe</button><button class="mi" data-act="newClient">${ic('userplus', 15)}Neuer Kunde</button>`),
  toggleSide: () => {
    S.settings.collapsed = !S.settings.collapsed; save();
    $('#sidetip')?.classList.add('hidden');
    const side = $('#side'); side.classList.toggle('collapsed', S.settings.collapsed);
    clearTimeout(ui.sideT); ui.sideT = setTimeout(render, 330);
  },
  brandClick: () => { if (S.settings.collapsed) ACT.toggleSide(); else go('#/dashboard'); },
  search: () => openSearch(),
  searchGo: el => searchGo(+el.dataset.i),
  newProject: el => dlgNewProject({ stageId: el.dataset.stage, clientId: el.dataset.client }),
  newTask: el => dlgNewTask({ projectId: el.dataset.project || (route().v === 'projekt' ? route().id : '') }),
  newClient: () => dlgNewClient(),
  closeModal: () => closeModal(false),
  openTask: el => openTaskDrawer(el.dataset.id),
  openProject: el => go('#/projekt/' + el.dataset.id),
  back: () => { if (history.length > 1) history.back(); else go('#/projekte'); },
  dlgPrio: el => { const f = el.closest('form'); f.prio.value = el.dataset.v; $$('[data-act="dlgPrio"]', f).forEach(b => b.classList.toggle('on', b === el)); },
  // Filter
  fpop: el => openPop(el, () => fpopHtml(el.dataset.scope, el.dataset.key)),
  ftoggle: el => { const f = getF(el.dataset.scope), k = el.dataset.key, v = el.dataset.val; f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]; render(); const a = $(`[data-act="fpop"][data-scope="${el.dataset.scope}"][data-key="${k}"]`); if (a) { popAnchor = a; refreshPop(); } else closePop(); },
  fclearkey: el => { getF(el.dataset.scope)[el.dataset.key] = []; closePop(); render(); },
  fclear: el => { delete ui.filters[el.dataset.scope]; closePop(); render(); },
  savedPop: el => openPop(el, () => savedPopHtml(el.dataset.scope)),
  saveFilter: async el => { const name = await promptDlg({ title: 'Filter speichern', label: 'Name', value: '' }); if (!name) return; S.settings.savedFilters.push({ id: uid(), name, f: JSON.parse(JSON.stringify(getF(el.dataset.scope))) }); commit(); toast('Filter gespeichert'); },
  applySaved: el => { const sf = S.settings.savedFilters.find(x => x.id === el.dataset.id); if (!sf) return; ui.filters[el.dataset.scope] = { ...getF('__tmp'), ...JSON.parse(JSON.stringify(sf.f)) }; closePop(); render(); toast(`Filter „${sf.name}“`); },
  delSaved: el => { S.settings.savedFilters = S.settings.savedFilters.filter(x => x.id !== el.dataset.id); save(); refreshPop(); },
  statusFilterStage: el => { delete ui.filters.status; S.settings.statusView = 'liste'; ui.listFold = Object.fromEntries(S.stages.map(s => [s.id, s.id !== el.dataset.id])); },
  // Navigation / Ansicht
  openSettingsGroup: el => { S.settings.open[el.dataset.g] = true; save(); },
  projView: el => { S.settings.projView = el.dataset.v; commit(); },
  statusView: el => { S.settings.statusView = el.dataset.v; commit(); },
  sort: el => { const s = ui.sort[el.dataset.scope] || (ui.sort[el.dataset.scope] = { k: 'end', d: 1 }); if (s.k === el.dataset.key) s.d = -s.d; else { s.k = el.dataset.key; s.d = 1; } render(); },
  unfold: el => { ui.unfold[el.dataset.id] = !ui.unfold[el.dataset.id]; render(); },
  listFold: el => { const s = stage(el.dataset.id); ui.listFold[s.id] = !(ui.listFold[s.id] ?? s.done); render(); },
  toggleSetting: el => { S.settings[el.dataset.k] = !S.settings[el.dataset.k]; commit(); },
  // Projekt
  pinProject: el => { const p = proj(el.dataset.id); p.pinned = !p.pinned; commit(); toast(p.pinned ? 'Fixiert' : 'Fixierung gelöst'); },
  pinTask: el => { const t = task(el.dataset.id); t.pinned = !t.pinned; commit(); toast(t.pinned ? 'Fixiert' : 'Fixierung gelöst'); },
  setStage: el => { const p = proj(el.dataset.id); if (moveProjectToStage(p, el.dataset.stage)) { commit(); toast(`→ ${stage(p.stageId).name}`); } },
  setPrio: el => { proj(el.dataset.id).prio = el.dataset.prio; commit(); },
  toggleIce: el => { const p = proj(el.dataset.id); p.onIce = !p.onIce; commit(); toast(p.onIce ? 'Projekt auf Eis gelegt' : 'Projekt wieder aktiv'); },
  removeMember: el => { const p = proj(el.dataset.id); p.memberIds = p.memberIds.filter(x => x !== el.dataset.pid); commit(); },
  projMenu: el => openPop(el, () => `<button class="mi" data-act="dupProject" data-id="${el.dataset.id}">${ic('copy', 14)}Duplizieren</button><button class="mi" data-act="newTask" data-project="${el.dataset.id}">${ic('plustask', 14)}Aufgabe hinzufügen</button><div class="misep"></div><button class="mi red" data-act="delProject" data-id="${el.dataset.id}">${ic('trash', 14, RED)}Projekt löschen …</button>`),
  dupProject: el => { closePop(); const p = proj(el.dataset.id); const n = { ...JSON.parse(JSON.stringify(p)), id: uid(), name: p.name + ' (Kopie)', pinned: false, createdAt: Date.now() }; S.projects.push(n); tasksOf(p.id).forEach(t => S.tasks.push({ ...JSON.parse(JSON.stringify(t)), id: uid(), projectId: n.id, status: 'offen', doneAt: null, hoursActual: 0, pinned: false })); location.hash = '#/projekt/' + n.id; commit(); toast('Projekt dupliziert'); },
  delProject: async el => { closePop(); const p = proj(el.dataset.id); const n = tasksOf(p.id).length; if (!await confirmDlg({ title: 'Projekt löschen?', text: `„${esc(p.name)}“${n ? ` und ${n} Aufgabe${n === 1 ? '' : 'n'}` : ''} werden gelöscht. Das lässt sich nicht rückgängig machen.`, ok: 'Löschen', danger: true })) return; S.projects = S.projects.filter(x => x.id !== p.id); S.tasks = S.tasks.filter(t => t.projectId !== p.id); location.hash = '#/projekte'; commit(); toast('Projekt gelöscht'); },
  projTaskFilter: el => { ui.projTaskFilter = el.dataset.v; render(); },
  // Aufgaben
  toggleTask: el => { const t = task(el.dataset.id); setTaskStatus(t, tDone(t) ? 'offen' : 'erledigt'); commit(); if (tDone(t)) toast('Erledigt'); },
  toggleNote: el => { ui.openNote[el.dataset.id] = !ui.openNote[el.dataset.id]; render(); },
  delTask: async el => { const t = task(el.dataset.id); if (!await confirmDlg({ title: 'Aufgabe löschen?', text: `„${esc(t.title)}“ wird gelöscht.`, ok: 'Löschen', danger: true })) return; S.tasks = S.tasks.filter(x => x.id !== t.id); if (ui.taskSel === t.id) ui.taskSel = null; commit(); },
  taskTab: el => { ui.taskTab = el.dataset.v; render(); },
  tpop: el => openPop(el, () => { const k = el.dataset.key; const f = getTF(); const opts = fOptions(k); return opts.map(([v, l, c]) => `<button class="mi" data-act="ttoggle" data-key="${k}" data-val="${esc(v)}"><span class="cb ${f[k].includes(v) ? 'on' : ''}">${ic('check', 12, '#fff', 3)}</span>${dot(c, 8)}<span class="ell">${esc(l)}</span></button>`).join('') || '<div class="lb" style="padding:10px">Keine Einträge.</div>'; }),
  ttoggle: el => { const f = getTF(), k = el.dataset.key, v = el.dataset.val; f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]; render(); const a = $(`[data-act="tpop"][data-key="${k}"]`); if (a) { popAnchor = a; refreshPop(); } },
  tclear: () => { ui.tfilter = null; render(); },
  selTask: el => { ui.taskSel = ui.taskSel === el.dataset.id ? null : el.dataset.id; render(); },
  closeDrawer: () => { ui.taskSel = null; render(); },
  addHours: async el => { const t = task(el.dataset.id); const v = await promptDlg({ title: 'Stunden erfassen', label: `Zusätzliche Stunden für „${esc(t.title)}“ (bisher ${fmtH(num(t.hoursActual))} h)`, value: '1', ok: 'Hinzufügen' }); if (!v) return; const n = num(v); if (!n) return; t.hoursActual = Math.round((num(t.hoursActual) + n) * 100) / 100; if (t.status === 'offen') t.status = 'inarbeit'; commit(); toast(`${fmtH(n)} h erfasst`); },
  // Zeitplan
  zoom: el => { S.settings.ganttZoom = el.dataset.z; ui.ganttStart = ganttStartDefault(el.dataset.z); commit(); requestAnimationFrame(scrollGanttToToday); },
  gPrev: () => { ui.ganttStart = addDays(ui.ganttStart, -ZOOMS[S.settings.ganttZoom].step); render(); },
  gNext: () => { ui.ganttStart = addDays(ui.ganttStart, ZOOMS[S.settings.ganttZoom].step); render(); },
  gToday: () => { ui.ganttStart = ganttStartDefault(S.settings.ganttZoom); render(); const g = $('.gantt'); if (g) g.scrollLeft = 0; requestAnimationFrame(scrollGanttToToday); },
  setDates: el => { const p = proj(el.dataset.id); p.start = today(); p.end = addDays(p.start, 30); commit(); },
  ganttOpen: el => { ui.ganttOpen[el.dataset.id] = !ui.ganttOpen[el.dataset.id]; render(); },
  // Kunden
  clientFilter: el => { ui.clientFilter = el.dataset.v; render(); },
  toggleLang: el => { const c = client(el.dataset.id); const l = el.dataset.l; c.lang = c.lang.includes(l) ? c.lang.filter(x => x !== l) : [...c.lang, l]; commit(); },
  showField: el => { const a = ui.clientShow[el.dataset.id] || (ui.clientShow[el.dataset.id] = []); a.push(el.dataset.k); render(); setTimeout(() => $(`[data-bind="c.${el.dataset.id}.${el.dataset.k}"]`)?.focus(), 30); },
  clearField: el => { const c = client(el.dataset.id); const k = el.dataset.k; c[k] = k === 'lang' ? [] : ''; ui.clientShow[c.id] = (ui.clientShow[c.id] || []).filter(x => x !== k); commit(); },
  toggleClientActive: el => { const c = client(el.dataset.id); c.active = !c.active; commit(); toast(c.active ? 'Kunde aktiv' : 'Kunde inaktiv'); },
  clientColor: el => openPop(el, () => `<div style="padding:8px"><div class="lb" style="margin-bottom:8px">Kundenfarbe (Zeitplan-Balken)</div><div class="swatches" style="width:180px">${CUST_COLORS.map(([n, c]) => `<button class="${client(el.dataset.id).color === c ? 'on' : ''}" style="background:${c}" title="${n}" aria-label="${n}" data-act="setClientColor" data-id="${el.dataset.id}" data-c="${c}"></button>`).join('')}</div></div>`),
  setClientColor: el => { client(el.dataset.id).color = el.dataset.c; closePop(); commit(); },
  clientMenu: el => openPop(el, () => { const c = client(el.dataset.id); return `<button class="mi" data-act="newProject" data-client="${c.id}">${ic('pluscircle', 14)}Projekt anlegen</button><button class="mi" data-act="toggleClientActive" data-id="${c.id}">${ic('pause', 14)}${c.active ? 'Als inaktiv markieren' : 'Als aktiv markieren'}</button><div class="misep"></div><button class="mi red" data-act="delClient" data-id="${c.id}">${ic('trash', 14, RED)}Kunde löschen …</button>`; }),
  delClient: async el => {
    closePop(); const c = client(el.dataset.id); const ps = S.projects.filter(p => p.clientId === c.id); const nt = S.tasks.filter(t => ps.some(p => p.id === t.projectId)).length;
    if (!await confirmDlg({ title: 'Kunde löschen?', text: `Sind Sie sicher, dass Sie diesen Kunden und die dazugehörigen Daten löschen möchten?${ps.length ? ` Gelöscht werden auch <b>${ps.length} Projekt${ps.length === 1 ? '' : 'e'}</b> und <b>${nt} Aufgabe${nt === 1 ? '' : 'n'}</b>.` : ''} Das lässt sich nicht rückgängig machen.`, ok: 'Endgültig löschen', danger: true, typeToConfirm: c.name })) return;
    const pids = new Set(ps.map(p => p.id)); S.projects = S.projects.filter(p => !pids.has(p.id)); S.tasks = S.tasks.filter(t => !pids.has(t.projectId)); S.clients = S.clients.filter(x => x.id !== c.id);
    location.hash = '#/kunden'; commit(); toast('Kunde gelöscht');
  },
  // Auswertungen
  period: el => { ui.period = el.dataset.v; render(); },
  exportCsv: () => exportCsv(),
  // Einstellungen
  sgToggle: el => { S.settings.open[el.dataset.k] = !S.settings.open[el.dataset.k]; commit(); },
  setSide: el => { S.settings.side = el.dataset.v; commit(); },
  toggleFeat: el => { S.settings.feat[el.dataset.k] = !feat(el.dataset.k); commit(); },
  stageMove: el => { const i = stageIdx(el.dataset.id), j = i + +el.dataset.d; if (j < 0 || j >= S.stages.length) return; [S.stages[i], S.stages[j]] = [S.stages[j], S.stages[i]]; commit(); },
  stageColor: el => openPop(el, () => `<div style="padding:8px"><div class="swatches" style="width:200px">${STAGE_COLORS.map(([n, c]) => `<button class="${stage(el.dataset.id).color === c ? 'on' : ''}" style="background:${c}" title="${n}" aria-label="${n}" data-act="setStageColor" data-id="${el.dataset.id}" data-c="${c}"></button>`).join('')}</div></div>`),
  setStageColor: el => { stage(el.dataset.id).color = el.dataset.c; closePop(); commit(); },
  stageFlag: el => { const s = stage(el.dataset.id); s[el.dataset.k] = !s[el.dataset.k]; commit(); },
  stageDel: async el => {
    if (S.stages.length <= 1) return toast('Mindestens ein Stadium wird gebraucht.');
    const i = stageIdx(el.dataset.id), s = S.stages[i], n = countIn(s.id), target = S.stages[i - 1] || S.stages[i + 1];
    if (!await confirmDlg({ title: 'Stadium löschen?', text: n ? `${n} Projekt${n === 1 ? '' : 'e'} werden nach „${esc(target.name)}“ verschoben.` : `„${esc(s.name)}“ wird entfernt.`, ok: 'Löschen', danger: true })) return;
    S.projects.forEach(p => { if (p.stageId === s.id) p.stageId = target.id; }); S.stages.splice(i, 1); commit();
  },
  addStage: () => { const di = S.stages.findIndex(s => s.done); const s = { id: uid(), name: 'Neues Stadium', color: '#FFD60A', optional: false, done: false, visible: true }; S.stages.splice(di >= 0 ? di : S.stages.length, 0, s); commit(); setTimeout(() => { const i = $(`[data-bind="s.${s.id}.name"]`); i?.focus(); i?.select(); }, 30); },
  addPerson: async () => { const id = await newPerson(); if (id) render(); },
  delPerson: async el => { const p = person(el.dataset.id); const used = S.projects.filter(x => x.pmId === p.id || x.amId === p.id || x.memberIds.includes(p.id)).length + S.tasks.filter(t => t.assigneeId === p.id).length;
    if (!await confirmDlg({ title: 'Person entfernen?', text: `„${esc(p.name)}“${used ? ` ist ${used}× zugewiesen. Die Zuweisungen werden entfernt.` : ' wird entfernt.'}`, ok: 'Entfernen', danger: true })) return;
    S.people = S.people.filter(x => x.id !== p.id); S.projects.forEach(x => { if (x.pmId === p.id) x.pmId = ''; if (x.amId === p.id) x.amId = ''; x.memberIds = x.memberIds.filter(m => m !== p.id); }); S.tasks.forEach(t => { if (t.assigneeId === p.id) t.assigneeId = ''; }); S.clients.forEach(c => { if (c.pm === p.id) c.pm = ''; if (c.am === p.id) c.am = ''; }); commit(); },
  dashMove: el => { const i = +el.dataset.i, j = i + +el.dataset.d; const d = S.settings.dash; [d[i], d[j]] = [d[j], d[i]]; commit(); },
  dashToggle: el => { const d = S.settings.dash[+el.dataset.i]; d.on = !d.on; commit(); },
  exportData: () => download(`nexo.p-Projektplaner-${today()}.json`, JSON.stringify(S, null, 2), 'application/json'),
  importData: () => $('#importFile').click(),
  importV1Local: async () => { try { await importObj(JSON.parse(store.get(LS_V1))); } catch { toast('Die Daten der ersten Version konnten nicht gelesen werden.'); } },
  sampleData: async () => { if ((S.projects.length || S.clients.length) && !await confirmDlg({ title: 'Beispieldaten laden?', text: 'Die aktuellen Daten auf diesem Gerät werden ersetzt.', ok: 'Ersetzen', danger: true })) return; S = sampleData(); ui.filters = {}; commit(); go('#/dashboard'); toast('Beispieldaten geladen'); },
  resetAll: async () => { if (!await confirmDlg({ title: 'Alles löschen?', text: 'Alle Projekte, Aufgaben, Kunden, Personen und Einstellungen auf diesem Gerät werden gelöscht. Vorher am besten exportieren.', ok: 'Alles löschen', danger: true, typeToConfirm: 'löschen' })) return; S = freshState(); ui.filters = {}; commit(); go('#/dashboard'); toast('Alle Daten gelöscht'); }
};

/* =========================================================
   Ereignisse
   ========================================================= */
let dragEndedAt = 0;
document.addEventListener('click', e => {
  if (Date.now() - dragEndedAt < 80) { e.preventDefault(); e.stopPropagation(); return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const fn = ACT[el.dataset.act];
  if (fn) { const passHref = el.tagName === 'A' && el.getAttribute('href') && ['statusFilterStage', 'openSettingsGroup'].includes(el.dataset.act); if (!passHref) e.preventDefault(); e.stopPropagation(); fn(el, e); }
});
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(false); });

function applyBind(el) {
  const [kind, id, field] = el.dataset.bind.split('.');
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.type === 'num') v = Math.max(0, num(v));
  if (el.dataset.required && !String(v).trim()) { render(); return; }
  if (typeof v === 'string' && el.tagName !== 'TEXTAREA') v = v.trim();
  let obj;
  if (kind === 'set') { obj = S.settings; S.settings[id] = v; }
  else { obj = { p: proj, t: task, c: client, s: stage, per: person }[kind]?.(id); if (!obj) return; }
  if (kind !== 'set') {
    if (kind === 't' && field === 'status') setTaskStatus(obj, v); else obj[field] = v;
    if (kind === 'p' && (field === 'start' || field === 'end') && obj.start && obj.end && obj.end < obj.start) { if (field === 'start') obj.end = obj.start; else obj.start = obj.end; }
  }
  const rr = el.dataset.rr || el.tagName === 'SELECT' || el.type === 'date' || (kind === 'set') || (kind === 'per') || (kind === 's');
  commit({ quiet: !rr });
}
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.tagName === 'SELECT' && el.value === '__new') {
    if (el.name === 'clientId' && el.closest('[data-form="newProject"]')) { $('#ncField').classList.remove('hidden'); $('#ncField input').focus(); return; }
    const id = await pickPerson(el); if (!id) return;
    if (el.dataset.bind) applyBind(el); else if (el.dataset.addmember) { const p = proj(el.dataset.addmember); p.memberIds.push(id); commit(); }
    return;
  }
  if (el.name === 'clientId' && el.closest('[data-form="newProject"]')) { $('#ncField').classList.add('hidden'); return; }
  if (el.dataset.bind) return applyBind(el);
  if (el.dataset.addmember) { if (!el.value) return; const p = proj(el.dataset.addmember); if (!p.memberIds.includes(el.value)) p.memberIds.push(el.value); commit(); return; }
  if (el.dataset.tdue) { getTF().due = el.value; render(); return; }
  if (el.id === 'importFile') {
    const file = el.files[0]; if (!file) return;
    try { await importObj(JSON.parse(await file.text())); } catch { toast('Die Datei konnte nicht gelesen werden.'); }
    el.value = '';
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.fq) { getF(el.dataset.fq).q = el.value; render(); return; }
  if (el.dataset.tq) { getTF().q = el.value; render(); return; }
  if (el.dataset.cq) { ui.clientQ = el.value; render(); return; }
  if (el.id === 'sq') { searchSel = 0; renderSearch(el.value); return; }
  if (el.name === 'confirmText') { $('#confirmOk').disabled = el.value.trim().toLowerCase() !== el.dataset.expect.trim().toLowerCase(); return; }
  if (el.tagName === 'TEXTAREA' && el.classList.contains('auto')) autosize(el);
  if (el.type === 'range' && el.dataset.bind) { const v = $('#progVal'); if (v) v.textContent = el.value + ' %'; }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  switch (f.dataset.form) {
    case 'confirm': closeModal(true); break;
    case 'prompt': closeModal((d.value || '').trim() || false); break;
    case 'newPerson': { const p = { id: uid(), name: d.name.trim(), location: (d.location || '').trim() }; if (!p.name) return; S.people.push(p); save(); closeModal(p.id); toast('Person angelegt'); break; }
    case 'newProject': {
      let clientId = d.clientId;
      if (clientId === '__new') { if (!d.newClient?.trim()) { f.newClient.focus(); return; } const c = { id: uid(), name: d.newClient.trim(), active: true, color: nextClientColor(), pm: '', am: '', phone: '', email: '', location: '', lang: [], industry: '', website: '', notes: '' }; S.clients.push(c); clientId = c.id; }
      let start = d.start, end = d.end; if (start && end && end < start) end = start;
      const p = { id: uid(), name: d.name.trim(), clientId, stageId: d.stageId, prio: d.prio || 'mittel', start, end, hoursPlanned: num(d.hoursPlanned), pmId: d.pmId === '__new' ? '' : d.pmId, amId: d.amId === '__new' ? '' : d.amId, memberIds: new FormData(f).getAll('members'), onIce: false, pinned: !!d.pinned, notes: '', progress: 0, createdAt: Date.now() };
      S.projects.push(p); closeModal(); location.hash = '#/projekt/' + p.id; commit(); toast('Projekt angelegt'); break;
    }
    case 'newTask': {
      if (!d.projectId) { f.projectId.focus(); return; }
      const t = { id: uid(), projectId: d.projectId, title: d.title.trim(), desc: d.desc || '', assigneeId: d.assigneeId === '__new' ? '' : d.assigneeId, prio: d.prio, status: 'offen', due: d.due || '', hoursPlanned: num(d.hoursPlanned), hoursActual: 0, note: '', pinned: false, createdAt: Date.now(), doneAt: null };
      S.tasks.push(t); closeModal(); commit(); toast('Aufgabe angelegt'); break;
    }
    case 'newClient': {
      const c = { id: uid(), name: d.name.trim(), active: true, color: nextClientColor(), pm: '', am: '', phone: '', email: '', location: '', lang: [], industry: '', website: '', notes: '' };
      S.clients.push(c); ui.clientFilter = 'aktiv'; closeModal(); location.hash = '#/kunden/' + c.id; commit(); toast('Kunde angelegt'); break;
    }
    case 'addTask': {
      if (!d.title.trim()) return;
      S.tasks.push({ id: uid(), projectId: f.dataset.id, title: d.title.trim(), desc: '', assigneeId: d.assigneeId === '__new' ? '' : (d.assigneeId || ''), prio: proj(f.dataset.id)?.prio || 'mittel', status: 'offen', due: d.due || '', hoursPlanned: 0, hoursActual: 0, note: '', pinned: false, createdAt: Date.now(), doneAt: null });
      commit(); setTimeout(() => $('[data-form="addTask"] [name=title]')?.focus(), 20); break;
    }
  }
});
document.addEventListener('keydown', e => {
  const inField = e.target.closest('input,textarea,select,[contenteditable]');
  const modalOpen = !$('#modal').classList.contains('hidden');
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && modalOpen) { const f = $('#modal form'); if (f) { e.preventDefault(); f.requestSubmit(); } return; }
  if (e.key === 'Escape') { if (popAnchor) closePop(); else if (modalOpen) closeModal(false); else if (ui.taskSel) { ui.taskSel = null; render(); } return; }
  if (modalOpen && $('#sres')) {
    const res = $('#sres')._res || [];
    if (e.key === 'ArrowDown') { e.preventDefault(); searchSel = Math.min(res.length - 1, searchSel + 1); renderSearch($('#sq').value); }
    if (e.key === 'ArrowUp') { e.preventDefault(); searchSel = Math.max(0, searchSel - 1); renderSearch($('#sq').value); }
    if (e.key === 'Enter') { e.preventDefault(); searchGo(searchSel); }
    return;
  }
  if (e.key === 'Enter' && e.target.matches('.kcard')) { go('#/projekt/' + e.target.dataset.id); return; }
  if (e.key === 'Enter' && e.target.matches('textarea[data-bind$=".name"],textarea[data-bind$=".title"]')) { e.preventDefault(); e.target.blur(); return; }
  if (inField || modalOpen || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'n') { e.preventDefault(); dlgNewProject(); } else if (k === 'a') { e.preventDefault(); ACT.newTask({ dataset: {} }); } else if (k === 'k') { e.preventDefault(); dlgNewClient(); }
});

/* =========================================================
   Ziehen: Projekte, Aufgaben, Gantt-Balken (Maus + Touch)
   ========================================================= */
let drag = null;
const gtip = document.createElement('div'); gtip.className = 'gtip hidden'; document.body.appendChild(gtip);
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-drag]');
  if (!el || e.button > 0) return;
  const kind = el.dataset.drag;
  if (kind !== 'bar' && e.target.closest('button,input,select,textarea,a:not(.kcard)')) return;
  const touch = e.pointerType !== 'mouse';
  drag = { kind, el, id: el.dataset.id || el.dataset.tid, x0: e.clientX, y0: e.clientY, pid: e.pointerId, started: false, armed: !touch, touch, handle: e.target.dataset.h || 'm' };
  if (touch) drag.timer = setTimeout(() => { if (drag && drag.el === el) { drag.armed = true; el.classList.add('armed'); navigator.vibrate?.(12); } }, 320);
  if (kind === 'bar') { const p = proj(drag.id); drag.s0 = p.start; drag.e0 = p.end; drag.dw = ZOOMS[S.settings.ganttZoom].dw; }
  if (!touch && kind !== 'task') e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.armed) { if (Math.hypot(dx, dy) > 8) { clearTimeout(drag.timer); drag = null; } return; }
  if (!drag.started) { if (Math.hypot(dx, dy) < 5) return; drag.started = true; startDrag(); }
  moveDrag(e, dx, dy);
});
document.addEventListener('touchmove', e => { if (drag && drag.armed) e.preventDefault(); }, { passive: false });
document.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.pid) endDrag(false); });
document.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.pid) endDrag(true); });
document.addEventListener('contextmenu', e => { if (drag && drag.armed) e.preventDefault(); });
function startDrag() {
  document.body.classList.add('noselect'); closePop();
  if (drag.kind === 'bar') { drag.el.classList.add('dragging'); gtip.classList.remove('hidden'); return; }
  const r = drag.el.getBoundingClientRect();
  let g;
  if (drag.kind === 'task' || drag.el.tagName === 'TR') { g = document.createElement('div'); g.className = 'kcard'; g.style.borderLeftColor = PRIO[task(drag.id)?.prio || 'mittel'].color; g.innerHTML = `<b style="font-weight:500">${esc(task(drag.id)?.title || '')}</b>`; Object.assign(g.style, { width: Math.min(320, r.width) + 'px' }); }
  else { g = drag.el.cloneNode(true); g.style.width = r.width + 'px'; }
  g.classList.add('ghostcard'); g.classList.remove('armed'); Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px' });
  document.body.appendChild(g); drag.ghost = g; drag.el.classList.add('placeholder');
}
function moveDrag(e, dx, dy) {
  if (drag.kind === 'bar') {
    const n = Math.round(dx / drag.dw); let s = drag.s0, en = drag.e0;
    if (drag.handle === 'm') { s = addDays(s, n); en = addDays(en, n); } else if (drag.handle === 'l') { s = addDays(s, n); if (s > en) s = en; } else { en = addDays(en, n); if (en < s) en = s; }
    drag.ns = s; drag.ne = en;
    drag.el.style.left = diffDays(ui.ganttStart, s) * drag.dw + 'px'; drag.el.style.width = (diffDays(s, en) + 1) * drag.dw + 'px';
    gtip.textContent = `${fmtL(s)} – ${fmtL(en)} · ${diffDays(s, en) + 1} Tage`;
    gtip.style.left = Math.min(e.clientX + 14, innerWidth - 250) + 'px'; gtip.style.top = (e.clientY - 44) + 'px';
    return;
  }
  drag.ghost.style.transform = `translate(${dx}px,${dy}px)`;
  const under = document.elementFromPoint(e.clientX, e.clientY);
  let target = under?.closest('[data-drop]');
  if (target) { const v = target.dataset.drop; if (drag.kind === 'proj' && v.startsWith('prio:')) target = null; if (drag.kind === 'task' && v.startsWith('stage:')) target = null; }
  $$('.hover,.over').forEach(x => { if (x !== target) x.classList.remove('hover', 'over'); });
  if (target) target.classList.add(target.dataset.drop === 'pin' ? 'over' : 'hover');
  drag.target = target;
  const b = $('.board'); if (b && drag.kind === 'proj') { const br = b.getBoundingClientRect(); if (e.clientX > br.right - 50) b.scrollLeft += 14; else if (e.clientX < br.left + 50) b.scrollLeft -= 14; }
  if (e.clientY > innerHeight - 50) window.scrollBy(0, 14); else if (e.clientY < 50) window.scrollBy(0, -14);
}
function endDrag(cancel) {
  const d = drag; drag = null; clearTimeout(d.timer);
  document.body.classList.remove('noselect'); gtip.classList.add('hidden');
  d.el.classList.remove('armed', 'dragging', 'placeholder'); d.ghost?.remove(); $$('.hover,.over').forEach(x => x.classList.remove('hover', 'over'));
  if (!d.started) { if (!cancel && (d.kind === 'proj' || d.kind === 'bar')) { dragEndedAt = Date.now(); go('#/projekt/' + d.id); } return; }
  dragEndedAt = Date.now();
  if (cancel) return render();
  if (d.kind === 'bar') { const p = proj(d.id); if (d.ns && (d.ns !== p.start || d.ne !== p.end)) { p.start = d.ns; p.end = d.ne; commit(); toast(`${fmtS(p.start)} – ${fmtS(p.end)}`); } else render(); return; }
  const tv = d.target?.dataset.drop;
  if (!tv) return render();
  if (tv === 'pin') { if (d.kind === 'proj') { const p = proj(d.id); p.pinned = true; } else { const t = task(d.id); t.pinned = true; } commit(); toast('Fixiert'); return; }
  if (tv.startsWith('stage:') && d.kind === 'proj') { const p = proj(d.id); if (moveProjectToStage(p, tv.slice(6))) { commit(); toast(`→ ${stage(p.stageId).name}`); } else render(); return; }
  if (tv.startsWith('prio:') && d.kind === 'task') { const t = task(d.id); const k = tv.slice(5); if (t.prio !== k) { t.prio = k; commit(); toast(`Priorität: ${PRIO[k].label}`); } else render(); return; }
  render();
}

/* Tooltips der eingeklappten Seitenleiste */
const sidetip = document.createElement('div'); sidetip.id = 'sidetip'; sidetip.className = 'hidden'; document.body.appendChild(sidetip);
document.addEventListener('mouseover', e => {
  const el = e.target.closest('.side.collapsed [data-tip]');
  if (!el) { sidetip.classList.add('hidden'); return; }
  const r = el.getBoundingClientRect(); sidetip.textContent = el.dataset.tip; sidetip.classList.remove('hidden');
  const right = S.settings.side === 'right';
  sidetip.style.top = (r.top + r.height / 2 - 12) + 'px'; sidetip.style.left = right ? (r.left - sidetip.offsetWidth - 10) + 'px' : (r.right + 10) + 'px';
});

/* Start */
if (!location.hash) history.replaceState(null, '', '#/dashboard');
render();
