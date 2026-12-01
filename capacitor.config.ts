import type { CapacitorConfig } from "@capacitor/cli";

// The web part is bundled into the APK (webDir) and served from https://localhost inside the
// app, so Web Crypto works and nothing is loaded from the network.
const config: CapacitorConfig = {
  appId: "app.belun.tools",
  appName: "Belun Tools",
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
};

export default config;
