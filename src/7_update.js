/* =========================================================
   Update-Hinweis (unten rechts)
   A) neue App-Version auf GitHub Pages  -> „Jetzt neu laden“
   B) neue Desktop-Version (Tauri-Updater) -> Installieren, Fortschritt, Neu starten
   ========================================================= */
const UPD = { shown: null, update: null, dismissed: new Set() };
const verCmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
const TAURI = () => window.__TAURI__;

function updBox(html) {
  let b = $('#updbox');
  if (!html) { b?.remove(); UPD.shown = null; return; }
  if (!b) { b = document.createElement('div'); b.id = 'updbox'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  b.innerHTML = html;
}
const updIcon = ok => ok
  ? `<span class="updic ok">${ic('check', 20, '#30D158', 2.6)}</span>`
  : `<span class="updic"><img src="${svgUrl(ICON_SVG)}" alt="" style="width:21px;height:22px"></span>`;
function updCard({ title, text, extra = '', buttons = '', close = true, ok = false }) {
  return `<div class="updcard">${updIcon(ok)}<div style="flex:1;min-width:0;padding-right:18px"><div class="updt">${title}</div><div class="updx">${text}</div>${extra}<div class="updb">${buttons}</div></div>
    ${close ? `<button class="updclose" data-act="updLater" aria-label="Schließen">${ic('x', 12, 'currentColor', 2.4)}</button>` : ''}</div>`;
}

function showWebUpdate(v, notes) {
  UPD.shown = { kind: 'web', v, notes };
  updBox(updCard({
    title: 'Neue Version verfügbar', text: `nexo.p ${esc(v)}${notes?.length ? ' · ' + esc(notes[0]) : ''}`,
    extra: notes?.length ? `<a href="#" data-act="updNotes" class="updlink">Was ist neu?</a>` : '',
    buttons: `<button class="btn" data-act="updLater">Später</button><button class="btn p" data-act="updReload">Jetzt neu laden</button>`
  }));
}
function showAppUpdate(u) {
  UPD.update = u; UPD.shown = { kind: 'app', v: u.version, notes: u.body ? u.body.split('\n').filter(Boolean) : [] };
  const sys = navigator.userAgent.includes('Mac') ? 'Mac' : 'Windows';
  updBox(updCard({
    title: 'Desktop-Update verfügbar', text: `nexo.p für ${sys} ${esc(u.version)}. Die App startet danach neu – deine Daten bleiben erhalten.`,
    extra: `<a href="#" data-act="updNotes" class="updlink">Was ist neu?</a>`,
    buttons: `<button class="btn" data-act="updLater">Später</button><button class="btn p" data-act="updInstall">Installieren</button>`
  }));
}
async function installAppUpdate() {
  const u = UPD.update; if (!u) return;
  let total = 0, got = 0;
  const draw = () => updBox(updCard({
    title: 'Update wird geladen …', text: `nexo.p ${esc(u.version)}`, close: false,
    extra: `<div class="updprog"><div class="bar" style="height:6px"><i style="width:${total ? Math.round(got / total * 100) : 5}%;background:var(--brandtxt)"></i></div><span>${total ? `${(got / 1048576).toFixed(0)} / ${(total / 1048576).toFixed(0)} MB` : ''}</span></div>`,
    buttons: `<button class="btn" data-act="updHide">Im Hintergrund</button>`
  }));
  draw();
  try {
    await u.downloadAndInstall(ev => {
      if (ev.event === 'Started') total = ev.data.contentLength || 0;
      else if (ev.event === 'Progress') { got += ev.data.chunkLength; if ($('#updbox')) draw(); }
    });
    updBox(updCard({
      ok: true, title: 'Bereit zum Neustart', text: `Version ${esc(u.version)} ist installiert. Neu starten, um sie zu verwenden.`,
      buttons: `<button class="btn" data-act="updLater">Beim nächsten Start</button><button class="btn p" data-act="updRestart">Neu starten</button>`
    }));
  } catch (e) {
    updBox(updCard({ title: 'Update fehlgeschlagen', text: 'Bitte später erneut versuchen oder die neue Version von GitHub laden.', buttons: `<button class="btn" data-act="updLater">OK</button>` }));
  }
}

async function checkUpdates() {
  if (UPD.shown || !/^https?:/.test(location.protocol)) return;
  // B) Desktop-Hülle (nur in der Mac-/Windows-App)
  try {
    const up = TAURI()?.updater;
    if (up) { const u = await up.check(); if (u && !UPD.dismissed.has('app' + u.version)) { showAppUpdate(u); return; } }
  } catch {}
  // A) neue App-Version auf GitHub Pages
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const j = await r.json();
    if (j.version && verCmp(j.version, APP_VERSION) > 0 && !UPD.dismissed.has('web' + j.version)) showWebUpdate(j.version, j.notes || []);
  } catch {}
}

Object.assign(ACT, {
  updLater() { if (UPD.shown) UPD.dismissed.add(UPD.shown.kind + UPD.shown.v); updBox(null); },
  updHide() { $('#updbox')?.remove(); },
  updReload() { location.reload(); },
  updInstall() { installAppUpdate(); },
  async updRestart() { try { await TAURI()?.process?.relaunch(); } catch { location.reload(); } },
  updNotes() {
    const s = UPD.shown; if (!s) return;
    openModal(`<div class="dlg" style="width:min(440px,100%)"><h2>Neu in Version ${esc(s.v)}</h2>
      <ul style="margin:0;padding-left:20px;line-height:1.7;color:var(--txt2)">${(s.notes.length ? s.notes : ['Verbesserungen und Fehlerbehebungen']).map(n => `<li>${esc(n.replace(/^[-*•]\s*/, ''))}</li>`).join('')}</ul>
      <div class="dlgact"><button class="btn p" data-act="closeModal">OK</button></div></div>`);
  },
});

setTimeout(checkUpdates, 8000);
setInterval(checkUpdates, 60 * 60 * 1000);
