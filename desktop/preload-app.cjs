// Preload der App-Fenster: gibt nur die Supabase-Verbindung an die Web-App
// (in den Einstellungen änderbar). Keine weiteren Rechte.
const { contextBridge, ipcRenderer } = require("electron");

const k = ipcRenderer.sendSync("konfig:supabase");
if (k && k.url && k.publishableKey) {
  contextBridge.exposeInMainWorld("handschlagKonfig", {
    supabaseUrl: k.url,
    supabasePublishableKey: k.publishableKey,
  });
}
