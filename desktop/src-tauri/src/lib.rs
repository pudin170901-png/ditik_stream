use serde::Serialize;
use sha2::{Digest, Sha256};

#[derive(Debug, Clone, Serialize)]
pub struct GlobalMediaInfo {
    pub active: bool,
    pub playing: bool,
    pub title: String,
    pub artist: String,
    pub app_id: String,
    pub position_ms: i64,
    pub duration_ms: i64,
    pub raw_position_ms: i64,
    pub last_updated_ms: i64,
}

#[cfg(target_os = "windows")]
fn read_session_info(
    session: &windows::Media::Control::GlobalSystemMediaTransportControlsSession,
) -> Option<GlobalMediaInfo> {
    use windows::Media::Control::GlobalSystemMediaTransportControlsSessionPlaybackStatus;

    let app_id = session
        .SourceAppUserModelId()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default();

    // Abaikan sesi audio milik DiTik sendiri (Music Request internal)
    if app_id.to_lowercase().contains("ditik") {
        return None;
    }

    let props = session.TryGetMediaPropertiesAsync().ok()?.join().ok()?;
    let title = props
        .Title()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default()
        .trim()
        .to_string();
    let artist = props
        .Artist()
        .map(|s| s.to_string_lossy())
        .unwrap_or_default()
        .trim()
        .to_string();

    if title.is_empty() {
        return None;
    }

    let playing = session
        .GetPlaybackInfo()
        .and_then(|info| info.PlaybackStatus())
        .map(|st| st == GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing)
        .unwrap_or(false);

    let (raw_position_ms, duration_ms, last_updated_ms) = match session.GetTimelineProperties() {
        Ok(tl) => {
            let pos_ticks = tl.Position().map(|t| t.Duration).unwrap_or(0);
            let end_ticks = tl.EndTime().map(|t| t.Duration).unwrap_or(0);
            let updated_ticks = tl.LastUpdatedTime().map(|dt| dt.UniversalTime).unwrap_or(0);

            let raw_pos = (pos_ticks / 10_000).max(0);
            let dur = (end_ticks / 10_000).max(0);
            let updated_unix_ms = if updated_ticks > 116_444_736_000_000_000 {
                (updated_ticks - 116_444_736_000_000_000) / 10_000
            } else {
                0
            };
            (raw_pos, dur, updated_unix_ms)
        }
        Err(_) => (0, 0, 0),
    };

    let now_unix_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0);

    let mut position_ms = raw_position_ms;
    if playing && last_updated_ms > 0 && now_unix_ms > last_updated_ms {
        let elapsed = (now_unix_ms - last_updated_ms).clamp(0, 600_000);
        position_ms = raw_position_ms.saturating_add(elapsed);
    }
    if duration_ms > 0 && position_ms > duration_ms {
        position_ms = duration_ms;
    }

    Some(GlobalMediaInfo {
        active: true,
        playing,
        title,
        artist,
        app_id,
        position_ms,
        duration_ms,
        raw_position_ms,
        last_updated_ms,
    })
}

#[cfg(target_os = "windows")]
fn read_global_media_session_blocking() -> Option<GlobalMediaInfo> {
    use windows::Media::Control::GlobalSystemMediaTransportControlsSessionManager;

    let manager = GlobalSystemMediaTransportControlsSessionManager::RequestAsync()
        .ok()?
        .join()
        .ok()?;

    let mut fallback: Option<GlobalMediaInfo> = None;

    if let Ok(sessions) = manager.GetSessions() {
        let count = sessions.Size().unwrap_or(0);
        for i in 0..count {
            if let Ok(session) = sessions.GetAt(i) {
                if let Some(info) = read_session_info(&session) {
                    if info.playing {
                        return Some(info);
                    }
                    if fallback.is_none() {
                        fallback = Some(info);
                    }
                }
            }
        }
    }

    if fallback.is_some() {
        return fallback;
    }

    if let Ok(current) = manager.GetCurrentSession() {
        return read_session_info(&current);
    }

    None
}

#[cfg(not(target_os = "windows"))]
fn read_global_media_session_blocking() -> Option<GlobalMediaInfo> {
    None
}

#[tauri::command]
async fn get_global_media_session() -> Option<GlobalMediaInfo> {
    tauri::async_runtime::spawn_blocking(read_global_media_session_blocking)
        .await
        .ok()
        .flatten()
}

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
        .invoke_handler(tauri::generate_handler![
            get_device_id,
            get_app_version,
            get_global_media_session
        ])
        .run(tauri::generate_context!())
        .expect("error while running DiTik application");
}
