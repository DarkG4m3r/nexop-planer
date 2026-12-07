// Desktop-Hülle für den nexo.p Projektplaner: lädt die Online-Version von GitHub Pages,
// dadurch kommen Updates der App automatisch. Updates der Hülle selbst über den Tauri-Updater.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!())
        .expect("Fehler beim Starten des nexo.p Projektplaners");
}
