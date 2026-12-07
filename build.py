"""Baut die App: src/ -> docs/ (GitHub Pages). Aufruf: python3 build.py"""
import base64, subprocess, pathlib, json, re
R = pathlib.Path(__file__).parent; src = R / 'src'; out = R / 'docs'; out.mkdir(exist_ok=True)
A = src / 'assets'
logo = (A / 'logo_negativ.svg').read_text().replace('`', '').replace('\n', ' ')
icon = (A / 'icon_orange.svg').read_text().replace('`', '').replace('\n', ' ')
fav = (A / 'favicon.svg').read_text()
def png(size, name):
    data = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), str(A / 'favicon.svg')], capture_output=True, check=True).stdout
    (out / name).write_bytes(data); return data
touch = png(180, 'icon-180.png'); png(192, 'icon-192.png'); png(512, 'icon-512.png')
(out / 'favicon.svg').write_text(fav)
js = '\n'.join((src / f).read_text() for f in ['1_core.js', '2_ui.js', '3_views_a.js', '4_views_b.js', '5_views_c.js', '6_actions.js', '7_update.js'])
js = js.replace('%%LOGO%%', logo).replace('%%ICON%%', icon)
version = re.search(r"APP_VERSION = '([^']+)'", js).group(1)
html = (src / 'shell.html').read_text().replace('%%CSS%%', (src / 'style.css').read_text()).replace('%%JS%%', js)
html = html.replace('%%LOGOURL%%', 'data:image/svg+xml;base64,' + base64.b64encode((A / 'logo_negativ.svg').read_bytes()).decode())
html = html.replace('%%TOUCHICON%%', 'icon-180.png').replace('%%FAVICON%%', 'favicon.svg')
(out / 'index.html').write_text(html)
(out / 'manifest.webmanifest').write_text(json.dumps({
    "name": "nexo.p Projektplaner", "short_name": "nexo.p", "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#141416", "theme_color": "#141416", "lang": "de",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "favicon.svg", "sizes": "any", "type": "image/svg+xml"}]
}, ensure_ascii=False, indent=2))
(out / 'sw.js').write_text(f"""// nexo.p Projektplaner – Offline-Cache (Version {version})
const CACHE = 'nexop-{version}';
const FILES = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
// Netz zuerst (immer die neueste Version), ohne Netz aus dem Cache
self.addEventListener('fetch', e => {{
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.url.includes('version.json')) return;
  e.respondWith(fetch(r).then(res => {{ const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }})
    .catch(() => caches.match(r, {{ ignoreSearch: true }}).then(m => m || caches.match('./index.html'))));
}});
""")
(out / '.nojekyll').write_text('')
# Versionsdatei für den Update-Hinweis
notes = json.loads((src / 'changelog.json').read_text()).get(version, [])
(out / 'version.json').write_text(json.dumps({"version": version, "notes": notes}, ensure_ascii=False, indent=2))
# App-Symbol für die Desktop-App
(R / 'tauri' / 'app-icon.png').write_bytes(subprocess.run(['rsvg-convert', '-w', '1024', '-h', '1024', str(A / 'favicon.svg')], capture_output=True, check=True).stdout)
print('Version', version, '·', len(html), 'Bytes')
