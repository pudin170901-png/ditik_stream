import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
const version = String(pkg.version || "1.0.0").trim();
const versionParts = version.split(".").map((n) => Math.max(0, Number.parseInt(n, 10) || 0));
const versionCode =
  (versionParts[0] || 0) * 10000 + (versionParts[1] || 0) * 100 + (versionParts[2] || 0);

const gradlePath = path.join(rootDir, "android", "app", "build.gradle");
if (!fs.existsSync(gradlePath)) {
  console.error(`[configure-android] File tidak ditemukan: ${gradlePath}`);
  process.exit(1);
}

let gradle = fs.readFileSync(gradlePath, "utf8");

// 1. Sinkronkan versionCode & versionName dari package.json
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${Math.max(1, versionCode)}`);
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${version}"`);

// 2. Suntikkan signingConfigs.release bila secret Keystore tersedia di environment CI
const keystorePath = process.env.ANDROID_KEYSTORE_PATH || "";
const keystorePassword = process.env.ANDROID_KEYSTORE_PASSWORD || "";
const keyAlias = process.env.ANDROID_KEY_ALIAS || "";
const keyPassword = process.env.ANDROID_KEY_PASSWORD || "";

if (keystorePath && keystorePassword && keyAlias && keyPassword && fs.existsSync(keystorePath)) {
  const escapedPath = keystorePath.replace(/\\/g, "/");
  const signingBlock = `    signingConfigs {
        release {
            storeFile file("${escapedPath}")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    buildTypes {`;

  if (!gradle.includes("signingConfigs {")) {
    gradle = gradle.replace(/\s*buildTypes\s*\{/, `\n${signingBlock}`);
  }
  if (!gradle.includes("signingConfig signingConfigs.release")) {
    const buildTypeReleaseRegex = /(buildTypes\s*\{\s*release\s*\{)/;
    if (!buildTypeReleaseRegex.test(gradle)) {
      throw new Error("Blok buildTypes { release { tidak ditemukan di build.gradle.");
    }
    gradle = gradle.replace(
      buildTypeReleaseRegex,
      `$1\n            signingConfig signingConfigs.release`
    );
  }
  console.log(`[configure-android] Release signing diaktifkan (v${version}, code ${versionCode}).`);
} else {
  console.log(
    `[configure-android] Keystore env tidak lengkap — lewati release signing (v${version}, code ${versionCode}).`
  );
}

fs.writeFileSync(gradlePath, gradle, "utf8");

// 3. Salin ikon DiTik ke folder mipmap Android agar ikon aplikasi sesuai branding
const iconSrc = path.join(rootDir, "public", "icon.png");
const resDir = path.join(rootDir, "android", "app", "src", "main", "res");
const mipmaps = [
  "mipmap-mdpi",
  "mipmap-hdpi",
  "mipmap-xhdpi",
  "mipmap-xxhdpi",
  "mipmap-xxxhdpi",
];

if (fs.existsSync(iconSrc) && fs.existsSync(resDir)) {
  for (const dir of mipmaps) {
    const targetDir = path.join(resDir, dir);
    if (!fs.existsSync(targetDir)) continue;
    fs.copyFileSync(iconSrc, path.join(targetDir, "ic_launcher.png"));
    fs.copyFileSync(iconSrc, path.join(targetDir, "ic_launcher_round.png"));
    fs.copyFileSync(iconSrc, path.join(targetDir, "ic_launcher_foreground.png"));
  }
  console.log("[configure-android] Ikon launcher DiTik berhasil disalin ke semua mipmap.");
}

// 4. Pastikan ikon adaptif tidak menimpa warna background putih
const bgColorsPath = path.join(resDir, "values", "ic_launcher_background.xml");
if (fs.existsSync(bgColorsPath)) {
  let xml = fs.readFileSync(bgColorsPath, "utf8");
  xml = xml.replace(
    /(<color name="ic_launcher_background">)[^<]*(<\/color>)/,
    "$1#070b14$2"
  );
  fs.writeFileSync(bgColorsPath, xml, "utf8");
}

// 5. Pastikan usesCleartextTraffic tidak diperlukan & status bar/navigation gelap
const stylesPath = path.join(resDir, "values", "styles.xml");
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, "utf8");
  if (!styles.includes("android:statusBarColor")) {
    styles = styles.replace(
      /(<style name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:statusBarColor">#070b14</item>\n        <item name="android:navigationBarColor">#070b14</item>`
    );
    fs.writeFileSync(stylesPath, styles, "utf8");
  }
}

// 6. Tambahkan izin REQUEST_INSTALL_PACKAGES pada AndroidManifest.xml untuk update in-app
const manifestPath = path.join(rootDir, "android", "app", "src", "main", "AndroidManifest.xml");
if (!fs.existsSync(manifestPath)) {
  console.error(`[configure-android] File tidak ditemukan: ${manifestPath}`);
  process.exit(1);
}
let manifest = fs.readFileSync(manifestPath, "utf8");
if (!manifest.includes("android.permission.REQUEST_INSTALL_PACKAGES")) {
  const internetPermRegex = /(<uses-permission\s+android:name="android\.permission\.INTERNET"\s*\/>)/;
  if (!internetPermRegex.test(manifest)) {
    throw new Error(
      "Tag uses-permission INTERNET tidak ditemukan di AndroidManifest.xml."
    );
  }
  manifest = manifest.replace(
    internetPermRegex,
    `$1\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />`
  );
  fs.writeFileSync(manifestPath, manifest, "utf8");
  console.log("[configure-android] Izin REQUEST_INSTALL_PACKAGES ditambahkan ke AndroidManifest.xml.");
} else {
  console.log("[configure-android] Izin REQUEST_INSTALL_PACKAGES sudah ada.");
}

// 7. Salin plugin native ApkUpdaterPlugin.java ke proyek Android
const appJavaDir = path.join(
  rootDir,
  "android",
  "app",
  "src",
  "main",
  "java",
  "id",
  "web",
  "saz",
  "ditik",
  "admin"
);
if (!fs.existsSync(appJavaDir)) {
  throw new Error(`Direktori Java aplikasi tidak ditemukan: ${appJavaDir}`);
}
const pluginSrc = path.join(rootDir, "native", "ApkUpdaterPlugin.java");
if (!fs.existsSync(pluginSrc)) {
  throw new Error(`File plugin native tidak ditemukan: ${pluginSrc}`);
}
const pluginDst = path.join(appJavaDir, "ApkUpdaterPlugin.java");
fs.copyFileSync(pluginSrc, pluginDst);
console.log("[configure-android] ApkUpdaterPlugin.java berhasil disalin ke proyek Android.");

// 8. Daftarkan ApkUpdaterPlugin di MainActivity.java
const mainActivityPath = path.join(appJavaDir, "MainActivity.java");
const mainActivitySource = `package id.web.saz.ditik.admin;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(mainActivityPath, mainActivitySource, "utf8");
console.log("[configure-android] ApkUpdaterPlugin didaftarkan di MainActivity.java.");
