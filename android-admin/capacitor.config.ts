import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.web.saz.ditik.admin",
  appName: "DiTik Admin",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  android: {
    backgroundColor: "#070b14",
  },
};

export default config;
