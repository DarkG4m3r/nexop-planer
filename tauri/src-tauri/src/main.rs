// Desktop-Hülle für den nexo.p Projektplaner: lädt die Online-Version von GitHub Pages,
// dadurch kommen Updates automatisch.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Fehler beim Starten des nexo.p Projektplaners");
}
