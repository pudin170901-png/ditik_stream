package id.web.saz.ditik.admin;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 8;
    private static final int CONNECT_TIMEOUT_MS = 20000;
    private static final int READ_TIMEOUT_MS = 30000;
    private static final int BUFFER_SIZE = 16384;
    private static final long MIN_APK_BYTES = 100L * 1024L;
    private static final long PROGRESS_THROTTLE_MS = 120L;

    private final AtomicBoolean downloading = new AtomicBoolean(false);
    private final AtomicBoolean cancelled = new AtomicBoolean(false);
    private final AtomicReference<HttpURLConnection> activeConnection = new AtomicReference<>(null);
    private volatile File lastDownloadedApk = null;

    private boolean isAllowedDownloadUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            return false;
        }
        try {
            URL u = new URL(rawUrl.trim());
            if (!"https".equalsIgnoreCase(u.getProtocol())) {
                return false;
            }
            String host = u.getHost();
            if (host == null || host.isEmpty()) {
                return false;
            }
            String lower = host.toLowerCase(Locale.ROOT);
            return lower.equals("github.com")
                || lower.endsWith(".github.com")
                || lower.equals("githubusercontent.com")
                || lower.endsWith(".githubusercontent.com")
                || lower.equals("ditik.saz.web.id");
        } catch (Exception e) {
            return false;
        }
    }

    private String sanitizeFileName(String name) {
        String safe = (name == null ? "" : name.trim()).replaceAll("[^a-zA-Z0-9._-]", "_");
        if (safe.isEmpty() || safe.equals(".") || safe.equals("..")) {
            safe = "ditik-admin-update.apk";
        }
        if (!safe.toLowerCase(Locale.ROOT).endsWith(".apk")) {
            safe = safe + ".apk";
        }
        return safe;
    }

    private File getUpdatesDir() {
        File updatesDir = new File(getContext().getCacheDir(), "updates");
        if (!updatesDir.exists()) {
            updatesDir.mkdirs();
        }
        return updatesDir;
    }

    private void cleanupOldFiles(File updatesDir) {
        File[] files = updatesDir.listFiles();
        if (files == null) {
            return;
        }
        for (File f : files) {
            String name = f.getName().toLowerCase(Locale.ROOT);
            if (f.isFile() && (name.endsWith(".apk") || name.endsWith(".part"))) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    private boolean isValidZipHeader(File file) {
        try (FileInputStream fis = new FileInputStream(file)) {
            int b0 = fis.read();
            int b1 = fis.read();
            return b0 == 0x50 && b1 == 0x4B;
        } catch (IOException e) {
            return false;
        }
    }

    private void emitProgress(long downloadedBytes, long totalBytes, int percent) {
        JSObject payload = new JSObject();
        payload.put("downloadedBytes", downloadedBytes);
        payload.put("totalBytes", totalBytes);
        payload.put("percent", percent);
        notifyListeners("downloadProgress", payload);
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        final String initialUrl = call.getString("url", "");
        final String fileName = call.getString("fileName", "ditik-admin-update.apk");

        if (initialUrl == null || initialUrl.trim().isEmpty() || !isAllowedDownloadUrl(initialUrl)) {
            call.reject("URL unduhan tidak valid atau tidak diizinkan.");
            return;
        }

        if (!downloading.compareAndSet(false, true)) {
            call.reject("Unduhan sedang berlangsung.");
            return;
        }

        cancelled.set(false);
        final String safeName = sanitizeFileName(fileName);

        new Thread(() -> {
            HttpURLConnection conn = null;
            File partFile = null;
            try {
                File updatesDir = getUpdatesDir();
                cleanupOldFiles(updatesDir);

                File finalApk = new File(updatesDir, safeName);
                partFile = new File(updatesDir, safeName + ".part");

                String currentUrl = initialUrl.trim();
                int responseCode = -1;

                for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
                    if (cancelled.get()) {
                        call.reject("Unduhan dibatalkan.");
                        return;
                    }

                    if (!isAllowedDownloadUrl(currentUrl)) {
                        throw new IOException("Alamat redirect unduhan tidak diizinkan.");
                    }

                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
                    conn.setReadTimeout(READ_TIMEOUT_MS);
                    conn.setRequestProperty("User-Agent", "DiTik-Admin-Android");
                    conn.setRequestProperty("Accept", "application/octet-stream, */*");
                    activeConnection.set(conn);

                    responseCode = conn.getResponseCode();

                    if (
                        responseCode == HttpURLConnection.HTTP_MOVED_PERM
                        || responseCode == HttpURLConnection.HTTP_MOVED_TEMP
                        || responseCode == HttpURLConnection.HTTP_SEE_OTHER
                        || responseCode == 307
                        || responseCode == 308
                    ) {
                        String location = conn.getHeaderField("Location");
                        conn.disconnect();
                        activeConnection.set(null);
                        conn = null;

                        if (location == null || location.trim().isEmpty()) {
                            throw new IOException("Redirect unduhan tidak memiliki tujuan.");
                        }
                        URL resolved = new URL(url, location.trim());
                        currentUrl = resolved.toString();
                        if (!isAllowedDownloadUrl(currentUrl)) {
                            throw new IOException("Alamat redirect unduhan tidak diizinkan.");
                        }
                        continue;
                    }

                    break;
                }

                if (responseCode != HttpURLConnection.HTTP_OK || conn == null) {
                    throw new IOException("Gagal mengunduh APK (HTTP " + responseCode + ").");
                }

                long totalBytes = conn.getContentLengthLong();
                long downloadedBytes = 0L;
                int lastPercent = -2;
                long lastEmitAt = 0L;

                emitProgress(0L, totalBytes, totalBytes > 0 ? 0 : -1);

                try (
                    InputStream in = new BufferedInputStream(conn.getInputStream(), BUFFER_SIZE);
                    FileOutputStream out = new FileOutputStream(partFile)
                ) {
                    byte[] buffer = new byte[BUFFER_SIZE];
                    int bytesRead;
                    while ((bytesRead = in.read(buffer)) != -1) {
                        if (cancelled.get()) {
                            out.close();
                            if (partFile.exists()) {
                                //noinspection ResultOfMethodCallIgnored
                                partFile.delete();
                            }
                            call.reject("Unduhan dibatalkan.");
                            return;
                        }

                        out.write(buffer, 0, bytesRead);
                        downloadedBytes += bytesRead;

                        int percent = totalBytes > 0
                            ? (int) Math.min(100L, (downloadedBytes * 100L) / totalBytes)
                            : -1;
                        long now = System.currentTimeMillis();
                        if ((now - lastEmitAt) >= PROGRESS_THROTTLE_MS || percent != lastPercent) {
                            lastEmitAt = now;
                            lastPercent = percent;
                            emitProgress(downloadedBytes, totalBytes, percent);
                        }
                    }
                    out.flush();
                }

                if (cancelled.get()) {
                    if (partFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        partFile.delete();
                    }
                    call.reject("Unduhan dibatalkan.");
                    return;
                }

                if (!partFile.exists() || partFile.length() < MIN_APK_BYTES || !isValidZipHeader(partFile)) {
                    if (partFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        partFile.delete();
                    }
                    call.reject("File unduhan bukan APK yang valid.");
                    return;
                }

                if (finalApk.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    finalApk.delete();
                }
                if (!partFile.renameTo(finalApk)) {
                    if (partFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        partFile.delete();
                    }
                    call.reject("Gagal menyimpan file APK hasil unduhan.");
                    return;
                }

                emitProgress(finalApk.length(), finalApk.length(), 100);
                lastDownloadedApk = finalApk;
                launchInstallerOrRequestPermission(finalApk, call);
            } catch (Exception e) {
                if (partFile != null && partFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    partFile.delete();
                }
                if (cancelled.get()) {
                    call.reject("Unduhan dibatalkan.");
                } else {
                    String msg = e.getMessage();
                    call.reject(msg != null && !msg.trim().isEmpty() ? msg : "Gagal mengunduh pembaruan.");
                }
            } finally {
                if (conn != null) {
                    try {
                        conn.disconnect();
                    } catch (Exception ignored) {
                        // abaikan
                    }
                }
                activeConnection.set(null);
                downloading.set(false);
            }
        }, "ditik-apk-updater").start();
    }

    private void launchInstallerOrRequestPermission(File apkFile, PluginCall call) {
        Context context = getContext();
        if (context == null) {
            call.reject("Konteks aplikasi tidak tersedia.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.getPackageManager().canRequestPackageInstalls()) {
            JSObject result = new JSObject();
            result.put("status", "permission_required");
            result.put("filePath", apkFile.getAbsolutePath());
            call.resolve(result);
            return;
        }

        Activity activity = getActivity();
        Runnable openInstaller = () -> {
            try {
                Uri apkUri = FileProvider.getUriForFile(
                    context,
                    context.getPackageName() + ".fileprovider",
                    apkFile
                );
                Intent intent = new Intent(Intent.ACTION_VIEW);
                intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                context.startActivity(intent);

                JSObject result = new JSObject();
                result.put("status", "installer_opened");
                result.put("filePath", apkFile.getAbsolutePath());
                call.resolve(result);
            } catch (Exception e) {
                call.reject("Gagal membuka installer Android: " + e.getMessage());
            }
        };

        if (activity != null) {
            activity.runOnUiThread(openInstaller);
        } else {
            openInstaller.run();
        }
    }

    @PluginMethod
    public void installDownloaded(PluginCall call) {
        String filePath = call.getString("filePath", "");
        File target = null;

        try {
            File updatesDir = getUpdatesDir();
            String baseCanonical = updatesDir.getCanonicalPath();

            if (filePath != null && !filePath.trim().isEmpty()) {
                File candidate = new File(filePath.trim());
                String candidateCanonical = candidate.getCanonicalPath();
                if (candidateCanonical.startsWith(baseCanonical + File.separator)) {
                    target = candidate;
                } else {
                    call.reject("Lokasi file APK tidak diizinkan.");
                    return;
                }
            } else {
                target = lastDownloadedApk;
            }
        } catch (IOException e) {
            call.reject("Gagal memverifikasi lokasi file APK.");
            return;
        }

        if (target == null || !target.exists() || !target.isFile()) {
            call.reject("File APK hasil unduhan tidak ditemukan. Silakan unduh ulang.");
            return;
        }

        launchInstallerOrRequestPermission(target, call);
    }

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        boolean granted = Build.VERSION.SDK_INT < Build.VERSION_CODES.O
            || getContext().getPackageManager().canRequestPackageInstalls();
        JSObject result = new JSObject();
        result.put("granted", granted);
        call.resolve(result);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.resolve();
            return;
        }

        Context context = getContext();
        Activity activity = getActivity();
        Runnable openSettings = () -> {
            try {
                Intent intent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + context.getPackageName())
                );
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(intent);
                call.resolve();
            } catch (Exception e) {
                call.reject("Gagal membuka pengaturan izin install: " + e.getMessage());
            }
        };

        if (activity != null) {
            activity.runOnUiThread(openSettings);
        } else {
            openSettings.run();
        }
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelled.set(true);
        HttpURLConnection conn = activeConnection.getAndSet(null);
        if (conn != null) {
            new Thread(() -> {
                try {
                    conn.disconnect();
                } catch (Exception ignored) {
                    // abaikan
                }
            }, "ditik-apk-cancel").start();
        }
        call.resolve();
    }
}
