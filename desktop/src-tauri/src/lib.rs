use sha2::{Digest, Sha256};

#[tauri::command]
fn get_device_id() -> String {
    let host = std::env::var("COMPUTERNAME")
        .or_else(|_| std::env::var("HOSTNAME"))
        .unwrap_or_else(|_| "unknown-host".to_string());
    let user = std::env::var("USERNAME")
        .or_else(|_| std::env::var("USER"))
        .unwrap_or_else(|_| "unknown-user".to_string());
    let arch = std::env::consts::ARCH;
    let os = std::env::consts::OS;

    let mut hasher = Sha256::new();
    hasher.update(format!("ditik-device::{host}::{user}::{os}::{arch}"));
    let result = hasher.finalize();
    format!("dtk-{}", &hex::encode(result)[..24])
}

#[tauri::command]
fn get_app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![get_device_id, get_app_version])
        .run(tauri::generate_context!())
        .expect("error while running DiTik application");
}
