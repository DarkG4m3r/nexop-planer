# nexo.p Projektplaner

Projektplanung für nexo.p: Kunden, Projekte in 8 Stadien, Zeitplan (Gantt), Aufgaben, Auswertungen.

- **Web / iPhone:** https://darkg4m3r.github.io/nexop-planer/ – auf dem iPhone in Safari öffnen › Teilen › „Zum Home-Bildschirm“.
- **Mac / Windows:** unter [Releases](https://github.com/DarkG4m3r/nexop-planer/releases) die `.dmg` (Mac) bzw. `…setup.exe` (Windows) laden. Die Desktop-App lädt die Online-Version, Updates kommen automatisch.

Daten liegen derzeit im jeweiligen Gerät/Browser (Sicherung: Einstellungen › Daten › Export). Abgleich zwischen Geräten folgt mit Firebase.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `src/` | Quellcode der App (CSS, JavaScript, HTML-Gerüst, Logos) |
| `docs/` | Fertige App für GitHub Pages – wird von `build.py` erzeugt, nicht von Hand ändern |
| `tauri/` | Desktop-Hülle (Tauri 2) für Mac und Windows |
| `.github/workflows/` | Baut die Desktop-Apps, sobald sich `tauri/` ändert |

## Update veröffentlichen

1. Änderungen in `src/` vornehmen, `python3 build.py` ausführen (braucht `rsvg-convert`).
2. Committen und pushen → GitHub Pages ist nach ca. 1 Minute aktuell.
3. Nur wenn sich die Desktop-Hülle ändert: Version in `tauri/src-tauri/tauri.conf.json` erhöhen und pushen → neue `.dmg`/`.exe` unter Releases.
