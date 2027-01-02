import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export interface DownloadProgressEvent {
  downloadedBytes: number;
  totalBytes: number;
  percent: number;
}

export interface InstallActionResult {
  status: "installer_opened" | "permission_required";
  filePath?: string;
}

export interface ApkUpdaterPlugin {
  downloadAndInstall(options: { url: string; fileName?: string }): Promise<InstallActionResult>;
  installDownloaded(options?: { filePath?: string }): Promise<InstallActionResult>;
  canInstallPackages(): Promise<{ granted: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
  cancelDownload(): Promise<void>;
  addListener(
    eventName: "downloadProgress",
    listenerFunc: (event: DownloadProgressEvent) => void
  ): Promise<PluginListenerHandle>;
}

export const ApkUpdater = registerPlugin<ApkUpdaterPlugin>("ApkUpdater");

export function isNativeApkUpdaterAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("ApkUpdater");
}
