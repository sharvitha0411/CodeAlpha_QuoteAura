import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.quoteaura.app',
  appName: 'QuoteAura',
  webDir: 'dist',
  backgroundColor: '#faf5ef',
  android: {
    allowMixedContent: false,
    backgroundColor: '#faf5ef',
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#fbf7f1',
    },
  },
};

export default config;
