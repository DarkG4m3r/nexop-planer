/* =========================================================
   Status: Kanban, Liste, Kompakt, Tabelle
   ========================================================= */
function statusStages() { return S.stages.filter(s => s.visible && (S.settings.showWaiting || !s.optional)); }
function statusList() {
  let list = applyF(S.projects, getF('status'));
  if (!S.settings.showIce && feat('ice')) list = list.filter(p => !p.onIce);
  return list;
}
VIEWS.status = () => {
  const v = S.settings.statusView;
  const seg = `<div class="seg" role="group" aria-label="Ansicht">${[['kanban', 'Kanban', 'kanban'], ['liste', 'Liste', 'list'], ['kompakt', 'Kompakt', 'rows'], ['tabelle', 'Tabelle', 'table']].map(([k, l, i]) => `<button class="${v === k ? 'on' : ''}" data-act="statusView" data-v="${k}">${ic(i, 14)}<span class="d-only">${l}</span></button>`).join('')}</div>`;
  const head = pageHead(`${S.projects.length} Projekte in ${S.stages.length} Stadien`, 'Status', seg + newProjBtn());
  if (!S.projects.length) return head + emptyBox('Noch keine Projekte', 'Leg ein Projekt an, um es hier durch die Stadien zu ziehen.', newProjBtn());
  const tools = `<div class="fbar">${filterBar('status', ['clients', 'prios', 'people'], { saved: false }).replace(/^<div class="fbar">|<\/div>$/g, '')}
    <span style="width:1px;height:20px;background:var(--line2);margin:0 4px"></span>
    ${S.stages.some(s => s.optional) ? `<label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--txt2)">Wartestatus zeigen <button class="toggle ${S.settings.showWaiting ? 'on' : ''}" data-act="toggleSetting" data-k="showWaiting" aria-label="Wartestatus zeigen"></button></label>` : ''}
    ${feat('ice') ? `<label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--txt2)">${ic('snow', 13, ICE)}Auf Eis zeigen <button class="toggle ${S.settings.showIce ? 'on' : ''}" data-act="toggleSetting" data-k="showIce" aria-label="Auf Eis zeigen"></button></label>` : ''}</div>`;
  const list = statusList();
  if (v === 'tabelle') return head + tools + projTable(list, 'status');
  if (v === 'liste') return head + tools + statusListe(list);
  if (v === 'kompakt') return head + tools + statusKompakt(list);
  return head + tools + `<div class="lb" style="display:flex;align-items:center;gap:6px">${ic('drag', 14)}${isMobile() ? 'Karte gedrückt halten und ziehen, um das Stadium zu ändern.' : 'Karte in eine andere Spalte ziehen, um das Stadium zu ändern.'}</div>` + statusKanban(list);
};
function kcard(p) {
  const c = cColor(p.clientId); const ice = p.onIce && feat('ice'); const over = isOver(p); const ts = tasksOf(p.id);
  return `<article class="kcard ${ice ? 'ice' : ''}" data-drag="proj" data-id="${p.id}" tabindex="0" style="border-left-color:${c};${ice ? 'opacity:.7' : ''}">
    <div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><span style="font-weight:500;line-height:1.3">${esc(p.name)}</span>${feat('pinned') && p.pinned ? ic('pin', 13, '#FF6B4A') : ''}</div>
    <div class="lb" style="display:flex;align-items:center;gap:6px">${dot(c, 7)}<span class="ell">${esc(client(p.clientId)?.name || 'Ohne Kunde')}</span></div>
    ${ice ? `<div>${iceChip()}</div>` : ''}
    <div class="kmeta">${prioBars(p.prio)}${p.end ? `<span class="${over ? 'over' : ''}">${ic(over ? 'warn' : 'clock', 12, over ? RED : '#98989D')}${fmtS(p.end)}</span>` : ''}${ts.length ? `<span>${ic('aufgaben', 12)}${ts.filter(tDone).length}/${ts.length}</span>` : ''}${p.pmId && person(p.pmId) ? `<span style="margin-left:auto">${avatar(person(p.pmId).name, personColor(p.pmId), 20)}</span>` : ''}</div>
    ${bar(progressOf(p), c)}</article>`;
}
function statusKanban(list) {
  const cols = statusStages().map(s => {
    const ps = list.filter(p => p.stageId === s.id).sort((a, b) => (a.onIce - b.onIce) || (PRIO[b.prio].lvl - PRIO[a.prio].lvl) || (a.end || '9').localeCompare(b.end || '9'));
    if (s.done && !ui.unfold[s.id]) return `<button class="fold drop" data-drop="stage:${s.id}" data-act="unfold" data-id="${s.id}" aria-label="${esc(s.name)} aufklappen">${dot(s.color, 9)}<span class="v">${esc(s.name)}</span><span class="lb">${ps.length}</span></button>`;
    return `<section class="col" data-drop="stage:${s.id}"><div class="colh">${s.optional ? ic('pause', 12, s.color, 3) : dot(s.color, 9)}<span class="ell">${esc(s.name)}</span>${s.optional ? '<span class="lb" style="font-size:10px;border:1px solid var(--line2);border-radius:4px;padding:0 4px;font-weight:400">optional</span>' : ''}<span class="lb" style="margin-left:auto;font-weight:400">${ps.length}</span>${s.done ? `<button class="ibtn" data-act="unfold" data-id="${s.id}" aria-label="Einklappen" style="width:22px;height:22px">${ic('left', 12)}</button>` : ''}</div>
      <div class="colb">${ps.map(kcard).join('')}<button class="addcard" data-act="newProject" data-stage="${s.id}">${ic('plus', 12)}Projekt</button></div></section>`;
  }).join('');
  return `<div class="board">${cols}</div>`;
}
function statusListe(list) {
  return `<div class="lb" style="display:flex;align-items:center;gap:6px">${ic('drag', 14)}Zeile auf eine andere Gruppe ziehen, um das Stadium zu ändern.</div><div style="display:flex;flex-direction:column;gap:10px">` + statusStages().map(s => {
    const ps = list.filter(p => p.stageId === s.id).sort((a, b) => (PRIO[b.prio].lvl - PRIO[a.prio].lvl) || (a.end || '9').localeCompare(b.end || '9'));
    const closed = ui.listFold[s.id] ?? s.done;
    return `<section class="card lgroup drop" data-drop="stage:${s.id}" style="overflow:hidden"><button data-act="listFold" data-id="${s.id}" style="background:${s.color}14">${ic(closed ? 'right' : 'down', 12, '#AEAEB2', 2.4)}${s.optional ? ic('pause', 12, s.color, 3) : dot(s.color, 10)}${esc(s.name)}<span class="lb" style="font-weight:400">${ps.length}</span>${s.optional ? '<span class="lb" style="font-weight:400;margin-left:auto">optional</span>' : ''}</button>
      ${closed ? '' : ps.map(p => { const c = cColor(p.clientId); const pr = progressOf(p); return `<div class="lrow" data-drag="proj" data-id="${p.id}" style="grid-template-columns:4px minmax(0,1.6fr) minmax(0,1fr) 110px 150px 150px;${p.onIce && feat('ice') ? 'opacity:.65' : ''}">
        <span style="width:4px;height:26px;border-radius:2px;background:${c}"></span><span style="font-weight:500;display:inline-flex;align-items:center;gap:8px;min-width:0"><span class="ell">${esc(p.name)}</span>${feat('pinned') && p.pinned ? ic('pin', 13, '#FF6B4A') : ''}${statusMark(p)}</span>
        <span class="lb h ell" style="font-size:13px">${esc(client(p.clientId)?.name || '–')}</span><span class="h">${prioLbl(p.prio)}</span>
        <span class="${isOver(p) ? 'over' : ''}" style="white-space:nowrap;color:var(--txt2);font-size:12px">${fmtRange(p)}</span><span class="h" style="display:flex;align-items:center;gap:8px">${bar(pr, c)}<span class="lb" style="width:32px;text-align:right">${pr}%</span></span></div>`; }).join('')}
      ${!closed && !ps.length ? '<div class="lb" style="padding:10px 18px;border-top:1px solid var(--line)">Keine Projekte.</div>' : ''}</section>`;
  }).join('') + '</div>';
}
function statusKompakt(list) {
  const rows = sortProjects(list, 'status').map(p => {
    const c = cColor(p.clientId); const i = stageIdx(p.stageId);
    const segs = S.stages.map((s, k) => `<button title="${esc(s.name)}" data-act="setStage" data-id="${p.id}" data-stage="${s.id}" style="background:${k <= i ? s.color : 'rgba(255,255,255,.10)'};${k === i ? 'outline:2px solid #fff;outline-offset:1px;' : ''}${s.optional && k > i ? 'opacity:.5;' : ''}"></button>`).join('');
    return `<div class="lrow" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) 240px 110px 40px 60px;cursor:default;${p.onIce && feat('ice') ? 'opacity:.65' : ''}">
      <a href="#/projekt/${p.id}" style="display:inline-flex;align-items:center;gap:8px;font-weight:500;color:var(--txt);min-width:0">${dot(c, 9)}<span class="ell">${esc(p.name)}</span>${statusMark(p)}</a><span class="lb ell" style="font-size:13px">${esc(client(p.clientId)?.name || '–')}</span>
      <span style="display:flex;flex-direction:column;gap:4px"><span class="segs">${segs}</span><span class="lb" style="font-size:11px">${esc(stage(p.stageId)?.name || '')}</span></span>
      <span class="${isOver(p) ? 'over' : ''}" style="white-space:nowrap;font-size:12px;color:var(--txt2)">${p.end ? 'bis ' + fmtS(p.end) : '–'}</span>${prioBars(p.prio)}<span class="lb">${progressOf(p)} %</span></div>`;
  }).join('');
  return `<div class="lb">Eine Zeile pro Projekt. Ein Klick auf ein Feld der Leiste setzt das Stadium; das aktuelle ist weiß umrandet.</div>
    <section class="card tw"><div style="min-width:860px"><div class="lrow lb" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) 240px 110px 40px 60px;border-top:0;cursor:default"><span>Projekt</span><span>Kunde</span><span>Stadium 1 → ${S.stages.length}</span><span>Ende</span><span>Prio</span><span>Fortschr.</span></div>${rows || '<div class="lb" style="padding:14px 18px">Keine Projekte.</div>'}</div></section>`;
}

/* =========================================================
   Zeitplan (Gantt)
   ========================================================= */
const ZOOMS = { tag: { dw: 46, days: 28, step: 7, label: 'Tag' }, woche: { dw: 22, days: 63, step: 14, label: 'Woche' }, monat: { dw: 10, days: 126, step: 28, label: 'Monat' }, jahr: { dw: 3, days: 371, step: 91, label: 'Jahr' } };
function ganttStartDefault(z) { return mondayOf(addDays(today(), -Math.round(ZOOMS[z].days * .15))); }
VIEWS.zeitplan = () => {
  const zk = S.settings.ganttZoom in ZOOMS ? S.settings.ganttZoom : 'monat'; const z = ZOOMS[zk];
  if (!ui.ganttStart) ui.ganttStart = ganttStartDefault(zk);
  const start = ui.ganttStart, end = addDays(start, z.days - 1), dw = z.dw, W = Math.round(z.days * dw), t = today();
  const head = pageHead(`${fmtD(start)} – ${fmtD(end)}`, 'Zeitplan',
    `<div class="seg" role="group" aria-label="Zeitraum">${Object.entries(ZOOMS).map(([k, v]) => `<button class="${zk === k ? 'on' : ''}" data-act="zoom" data-z="${k}">${v.label}</button>`).join('')}</div>
     <div class="seg"><button data-act="gPrev" aria-label="Zurück">${ic('left', 13)}</button><button data-act="gToday">Heute</button><button data-act="gNext" aria-label="Weiter">${ic('right', 13)}</button></div>${newProjBtn()}`);
  if (!S.projects.length) return head + emptyBox('Noch keine Projekte', 'Projekte mit Start- und Enddatum erscheinen hier als Balken.', newProjBtn());
  // Kopf
  let months = '', weeks = '', days = '';
  for (let i = 0; i < z.days; i++) {
    const ds = addDays(start, i), d = parseD(ds);
    if (i === 0 || d.getDate() === 1) { let len = 0; const m = d.getMonth(); while (i + len < z.days && parseD(addDays(start, i + len)).getMonth() === m) len++; const w = len * dw; months += `<div class="gm" style="left:${i * dw}px;width:${w}px">${w > 110 ? MONTHS[m] + ' ' + d.getFullYear() : w > 36 ? MON3[m] : ''}</div>`; }
    if (d.getDay() === 1) { const kw = isoWeek(d); const step = zk === 'jahr' ? 4 : 1; if (kw % step === 0 || zk !== 'jahr') weeks += `<div class="gw" style="left:${i * dw}px;width:${7 * dw * step}px;${ds <= t && t < addDays(ds, 7) ? 'color:#FF6B4A' : ''}">${dw * 7 >= 40 ? 'KW ' : ''}${kw}</div>`; }
    if (zk === 'tag' || zk === 'woche') days += `<div class="gd" style="left:${i * dw}px;width:${dw}px;${ds === t ? 'color:#FF6961;font-weight:600' : ''}">${zk === 'tag' ? WD[d.getDay()] + ' ' : ''}${d.getDate()}</div>`;
  }
  const headH = zk === 'tag' || zk === 'woche' ? 68 : 48;
  const off = (parseD(start).getDay() + 6) % 7; // Start ist Montag → 0
  const grid = S.settings.ganttWeekends && dw >= 4 ? `background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 1px,transparent 1px ${5 * dw}px,rgba(255,255,255,.035) ${5 * dw}px ${7 * dw}px);background-position:${-off * dw}px 0` : `background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,transparent 1px ${7 * dw * (zk === 'jahr' ? 4 : 1)}px)`;
  const list = applyF(S.projects, getF('zeitplan')).sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999') || a.name.localeCompare(b.name));
  const compact = S.settings.compact || list.length > 15; const RH = compact ? 38 : 52, BH = compact ? 22 : 28;
  const rows = list.map(p => {
    const c = cColor(p.clientId); const st = stage(p.stageId); const ice = p.onIce && feat('ice'); const over = isOver(p); const open = ui.ganttOpen[p.id]; const ts = tasksOf(p.id);
    let bar_ = '';
    if (p.start && p.end) {
      const l = diffDays(start, p.start) * dw, w = (diffDays(p.start, p.end) + 1) * dw; const lab = `${fmtS(p.start)} – ${fmtS(p.end)} · ${diffDays(p.start, p.end) + 1} T`;
      bar_ = `<div class="gbar ${ice ? 'ice' : ''}" data-drag="bar" data-id="${p.id}" title="${esc(p.name)} · ${lab}" style="left:${l}px;width:${w}px;top:${(RH - BH) / 2}px;height:${BH}px;border-color:${c};background-color:${c}40;${ice ? 'opacity:.6;' : ''}">
        <div class="gf" style="width:${progressOf(p)}%;background:${c}8C"></div><span class="gtx" style="margin-left:${Math.max(0, -l)}px">${ice ? ic('snow', 12, '#fff') : ''}${p.prio === 'dringend' ? ic('flag', 12, '#fff') : ''}${lab}</span><i class="gh l" data-h="l"></i><i class="gh r" data-h="r"></i></div>
        ${over ? `<span style="position:absolute;left:${l + w + 6}px;top:${RH / 2 - 8}px;display:inline-flex;align-items:center;gap:4px;font-size:11px;color:${RED};white-space:nowrap">${ic('warn', 12, RED)}${-diffDays(t, p.end)} T überfällig</span>` : ''}`;
    } else bar_ = `<button class="chip" style="position:sticky;left:calc(var(--gl) + 12px);margin-top:${(RH - 24) / 2}px;background:var(--seg)" data-act="setDates" data-id="${p.id}">${ic('plus', 12)}Zeitraum festlegen</button>`;
    const sub = open ? ts.sort(by(x => x.due || '9999')).map(x => {
      const xl = x.due ? diffDays(start, x.due) * dw + dw / 2 - 6 : null; const xc = tDone(x) ? '#636366' : (tOver(x) ? RED : PRIO[x.prio].color);
      return `<div class="grow" style="height:30px;border-top:1px dashed var(--line)"><div class="gl" style="padding:0 12px 0 34px;align-items:center;font-size:12px;color:${tDone(x) ? '#8E8E93' : 'var(--txt2)'}">${ic('check', 12, tDone(x) ? '#30D158' : '#636366', 2.6)}<a data-act="openTask" data-id="${x.id}" class="ell" style="flex:1;color:inherit;${tDone(x) ? 'text-decoration:line-through' : ''}">${esc(x.title)}</a>${x.assigneeId && person(x.assigneeId) ? avatar(person(x.assigneeId).name, personColor(x.assigneeId), 18) : ''}</div>
        <div class="gt" style="width:${W}px;${grid}">${xl != null ? `<span class="gms" title="${esc(x.title)} · fällig ${fmtL(x.due)}" style="left:${xl}px;top:9px;background:${xc}"></span>` : ''}</div></div>`;
    }).join('') : '';
    return `<div class="grow" style="height:${RH}px"><div class="gl" ${compact ? 'style="padding-top:4px;padding-bottom:4px"' : ''}><button class="ibtn" style="width:20px;height:20px;margin-top:1px" data-act="ganttOpen" data-id="${p.id}" aria-label="Aufgaben zeigen" ${ts.length ? '' : 'disabled style="visibility:hidden"'}>${ic(open ? 'down' : 'right', 12, '#8E8E93', 2.4)}</button>
      <div style="min-width:0;flex:1"><a href="#/projekt/${p.id}" class="ell" style="display:block;color:var(--txt);font-weight:500">${esc(p.name)}</a>
      ${compact ? '' : `<div style="display:flex;align-items:center;gap:7px;margin-top:2px;font-size:12px;color:var(--mute);white-space:nowrap;overflow:hidden">${dot(c, 7)}<span class="ell" style="max-width:100px">${esc(client(p.clientId)?.name || 'Ohne Kunde')}</span>${prioBars(p.prio)}<span style="display:inline-flex;align-items:center;gap:4px">${dot(st?.color || '#888', 6)}<span class="ell" style="max-width:80px">${esc(st?.name || '')}</span></span>${ice ? ic('snow', 12, ICE) : ''}${over ? ic('warn', 12, RED) : ''}</div>`}</div></div>
      <div class="gt" style="width:${W}px;${grid}">${bar_}</div></div>${sub}`;
  }).join('');
  const tOff = diffDays(start, t);
  const todayLine = tOff >= 0 && tOff < z.days ? `<div class="gtoday" style="left:calc(var(--gl) + ${tOff * dw + dw / 2}px)"></div>` : '';
  const legend = `<div style="display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--txt2);align-items:center"><span class="lb">Balkenfarbe = Kunde:</span>${[...new Set(list.map(p => p.clientId))].map(cid => `<span style="display:inline-flex;align-items:center;gap:6px">${dot(cColor(cid))}${esc(client(cid)?.name || 'Ohne Kunde')}</span>`).join('')}
    ${feat('ice') ? `<span style="display:inline-flex;align-items:center;gap:6px"><span class="ice" style="width:22px;height:10px;border-radius:3px;border:1px solid ${ICE}"></span>Auf Eis</span>` : ''}<span class="lb">${isMobile() ? 'Balken gedrückt halten und ziehen = verschieben' : 'Balken ziehen = verschieben · Rand ziehen = Dauer · Klick = öffnen'}</span></div>`;
  return head + filterBar('zeitplan', ['clients', 'stages', 'status', 'prios', 'people', 'locations', 'due'], { saved: true }) + `
  <section class="card gantt"><div style="position:relative;width:calc(var(--gl) + ${W}px)">
    <div class="ghead"><div class="gl"><span>Projekt</span><span>${list.length}</span></div><div class="gt" style="width:${W}px;height:${headH}px">${months}${weeks}${days}</div></div>
    <div style="position:relative">${rows || '<div class="lb" style="padding:20px">Kein Projekt passt zu den Filtern.</div>'}${todayLine}</div></div></section>` + legend;
};
function scrollGanttToToday() {
  const g = $('.gantt'); if (!g) return; const z = ZOOMS[S.settings.ganttZoom] || ZOOMS.monat;
  const x = diffDays(ui.ganttStart, today()) * z.dw; const gl = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gl')) || 290;
  if (x > g.clientWidth - gl - 60) g.scrollLeft = x - (g.clientWidth - gl) / 3;
}
