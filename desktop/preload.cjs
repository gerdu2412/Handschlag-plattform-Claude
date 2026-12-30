const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("einstellungen", {
  laden: () => ipcRenderer.invoke("einstellungen:laden"),
  speichern: (e) => ipcRenderer.invoke("einstellungen:speichern", e),
});
