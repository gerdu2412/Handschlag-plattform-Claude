// Handschlag mit KI – PC-App (Electron).
//
// Startet den Server der Web-App lokal (127.0.0.1, fester Port) und zeigt sie
// in einem eigenen Fenster. Daten liegen in Supabase; ohne Internet arbeitet
// die App mit der lokalen Kopie weiter und gleicht Änderungen später ab.
// Schlüssel (KI, Supabase-Service-Role) werden nicht mitgeliefert, sondern beim ersten Start in den Einstellungen
// eingetragen und nur auf diesem PC gespeichert (verschlüsselt per Windows,
// wenn verfügbar).

const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  ipcMain,
  safeStorage,
  session,
  shell,
} = require("electron");
const { fork } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");

const APP_NAME = "Handschlag mit KI";
app.setName(APP_NAME);
if (process.platform === "win32") app.setAppUserModelId("de.handschlag.mitki");

// Öffentliche Werte aus dem Build (Supabase-URL und Publishable Key sind nicht geheim).
const appConfig = JSON.parse(fs.readFileSync(path.join(__dirname, "app-config.json"), "utf8"));

const einstellungenDatei = () => path.join(app.getPath("userData"), "einstellungen.json");
const GEHEIM = ["kiApiKey", "supabaseServiceRoleKey"];

/** Supabase-Verbindung: Einstellung auf diesem PC, sonst Wert aus dem Build. */
function supabaseVerbindung(e = ladeEinstellungen()) {
  // Nur als Paar übernehmen: Adresse und Key müssen zum selben Projekt gehören.
  const eigen = e.supabaseUrl && e.supabasePublishableKey;
  return {
    url: String((eigen ? e.supabaseUrl : appConfig.supabaseUrl) || "").replace(/\/+$/, ""),
    publishableKey: (eigen ? e.supabasePublishableKey : appConfig.supabasePublishableKey) || "",
  };
}

function ladeEinstellungen() {
  try {
    const roh = JSON.parse(fs.readFileSync(einstellungenDatei(), "utf8"));
    for (const k of GEHEIM) {
      if (roh[k] && roh[`${k}Verschluesselt`] && safeStorage.isEncryptionAvailable()) {
        roh[k] = safeStorage.decryptString(Buffer.from(roh[k], "base64"));
      }
      delete roh[`${k}Verschluesselt`];
    }
    return roh;
  } catch {
    return {};
  }
}

function speichereEinstellungen(e) {
  const aus = { ...e };
  for (const k of GEHEIM) {
    if (aus[k] && safeStorage.isEncryptionAvailable()) {
      aus[k] = safeStorage.encryptString(aus[k]).toString("base64");
      aus[`${k}Verschluesselt`] = true;
    }
  }
  fs.mkdirSync(path.dirname(einstellungenDatei()), { recursive: true });
  fs.writeFileSync(einstellungenDatei(), JSON.stringify(aus, null, 2), "utf8");
}

// Feste Adresse: Anmeldung und Offline-Daten (localStorage, IndexedDB) hängen
// an http://127.0.0.1:<port>. Ein wechselnder Port würde sie bei jedem Start
// "vergessen". Nur wenn der Port dauerhaft belegt ist, wird ein freier genommen.
const FESTER_PORT = 47815;

function portPruefen(p) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.unref();
    s.once("error", () => resolve(null));
    s.listen(p, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

async function freierPort() {
  for (let i = 0; i < 10; i++) {
    const p = await portPruefen(FESTER_PORT);
    if (p) return p;
    await new Promise((r) => setTimeout(r, 300));
  }
  return portPruefen(0);
}

function serverPfad() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "app-server", "server", "index.mjs")
    : path.join(__dirname, "app-server", "server", "index.mjs");
}

let server = null;
let port = 0;
let hauptfenster = null;
let einstellungsfenster = null;
let beendet = false;

async function starteServer() {
  stoppeServer();
  const e = ladeEinstellungen();
  port = await freierPort();
  const env = {
    ...process.env,
    ELECTRON_RUN_AS_NODE: "1",
    NODE_ENV: "production",
    HOST: "127.0.0.1",
    PORT: String(port),
    NITRO_HOST: "127.0.0.1",
    NITRO_PORT: String(port),
    SUPABASE_URL: supabaseVerbindung(e).url,
    SUPABASE_PUBLISHABLE_KEY: supabaseVerbindung(e).publishableKey,
    SUPABASE_SERVICE_ROLE_KEY: e.supabaseServiceRoleKey || "",
    KI_API_KEY: e.kiApiKey || "",
    KI_BASIS_URL: e.kiBasisUrl || "",
    KI_MODELL_TEXT: e.kiModellText || "",
    KI_MODELL_TRANSKRIPTION: e.kiModellTranskription || "",
  };
  server = fork(serverPfad(), [], { env, stdio: ["ignore", "pipe", "pipe", "ipc"] });
  const log = fs.createWriteStream(path.join(app.getPath("userData"), "server.log"), {
    flags: "a",
  });
  server.stdout?.pipe(log);
  server.stderr?.pipe(log);
  server.on("exit", (code) => {
    if (!beendet && code !== 0 && code !== null) {
      dialog.showErrorBox(
        APP_NAME,
        `Der lokale App-Server wurde beendet (Code ${code}).\nDetails: ${path.join(app.getPath("userData"), "server.log")}`,
      );
    }
  });
  await warteAufServer(port);
}

function stoppeServer() {
  if (server && !server.killed) server.kill();
  server = null;
}

async function warteAufServer(p) {
  const ende = Date.now() + 20000;
  while (Date.now() < ende) {
    try {
      const res = await fetch(`http://127.0.0.1:${p}/login`);
      if (res.ok) return;
    } catch {
      /* noch nicht bereit */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Der lokale App-Server startet nicht.");
}

const istIntern = (url) => {
  try {
    const u = new URL(url);
    return u.hostname === "127.0.0.1" && Number(u.port) === port;
  } catch {
    return false;
  }
};

function erstelleHauptfenster() {
  hauptfenster = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 380,
    minHeight: 600,
    title: APP_NAME,
    icon: path.join(__dirname, "build", "icon.png"),
    backgroundColor: "#F2F4F7",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload-app.cjs"),
      contextIsolation: true,
      sandbox: true,
      spellcheck: true,
    },
  });
  hauptfenster.once("ready-to-show", () => hauptfenster.show());
  hauptfenster.webContents.setWindowOpenHandler(({ url }) => {
    if (istIntern(url)) return { action: "allow" };
    if (/^https?:|^mailto:|^tel:/.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  hauptfenster.webContents.on("will-navigate", (ev, url) => {
    if (!istIntern(url)) {
      ev.preventDefault();
      if (/^https?:|^mailto:|^tel:/.test(url)) void shell.openExternal(url);
    }
  });
  hauptfenster.on("page-title-updated", (ev) => {
    ev.preventDefault();
    hauptfenster.setTitle(APP_NAME);
  });
  hauptfenster.on("closed", () => (hauptfenster = null));
  // Nur für automatische Tests: Bildschirmfoto speichern und beenden.
  const testBild = process.env["HANDSCHLAG_TESTBILD"];
  if (testBild) {
    hauptfenster.webContents.once("did-finish-load", () =>
      setTimeout(async () => {
        const bild = await hauptfenster.webContents.capturePage();
        fs.writeFileSync(testBild, bild.toPNG());
        if (einstellungsfenster) {
          const b2 = await einstellungsfenster.webContents.capturePage();
          fs.writeFileSync(testBild.replace(/\.png$/, "-einstellungen.png"), b2.toPNG());
        }
        app.quit();
      }, 4000),
    );
  }
  void hauptfenster.loadURL(`http://127.0.0.1:${port}/`);
}

function oeffneEinstellungen() {
  if (einstellungsfenster) return einstellungsfenster.focus();
  einstellungsfenster = new BrowserWindow({
    width: 620,
    height: 720,
    title: `${APP_NAME} – Einstellungen`,
    parent: hauptfenster ?? undefined,
    modal: !!hauptfenster,
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      sandbox: true,
    },
  });
  einstellungsfenster.on("closed", () => (einstellungsfenster = null));
  void einstellungsfenster.loadFile(path.join(__dirname, "einstellungen.html"));
}

// Für die Web-App im Fenster (preload, synchron beim Laden jeder Seite).
ipcMain.on("konfig:supabase", (ev) => {
  ev.returnValue = supabaseVerbindung();
});

ipcMain.handle("einstellungen:laden", () => {
  const e = ladeEinstellungen();
  return {
    kiBasisUrl: e.kiBasisUrl || "",
    kiModellText: e.kiModellText || "",
    kiModellTranskription: e.kiModellTranskription || "",
    kiApiKeyGesetzt: !!e.kiApiKey,
    supabaseServiceRoleKeyGesetzt: !!e.supabaseServiceRoleKey,
    supabaseUrl: e.supabaseUrl || "",
    supabasePublishableKey: e.supabasePublishableKey || "",
    supabaseUrlStandard: appConfig.supabaseUrl,
    datei: einstellungenDatei(),
  };
});

ipcMain.handle("einstellungen:speichern", async (_ev, neu) => {
  const alt = ladeEinstellungen();
  const e = {
    kiBasisUrl: String(neu.kiBasisUrl || "").trim(),
    kiModellText: String(neu.kiModellText || "").trim(),
    kiModellTranskription: String(neu.kiModellTranskription || "").trim(),
    // Leeres Feld = bisherigen Schlüssel behalten.
    kiApiKey: String(neu.kiApiKey || "").trim() || alt.kiApiKey || "",
    supabaseServiceRoleKey:
      String(neu.supabaseServiceRoleKey || "").trim() || alt.supabaseServiceRoleKey || "",
    // Leer = Wert aus dem Build verwenden.
    supabaseUrl: String(neu.supabaseUrl || "").trim(),
    supabasePublishableKey: String(neu.supabasePublishableKey || "").trim(),
  };
  speichereEinstellungen(e);
  await starteServer();
  if (hauptfenster) void hauptfenster.loadURL(`http://127.0.0.1:${port}/`);
  else erstelleHauptfenster();
  einstellungsfenster?.close();
  return true;
});

function menue() {
  const vorlage = [
    {
      label: "Datei",
      submenu: [
        { label: "Einstellungen …", accelerator: "CmdOrCtrl+,", click: oeffneEinstellungen },
        { type: "separator" },
        { role: "quit", label: "Beenden" },
      ],
    },
    {
      label: "Ansicht",
      submenu: [
        { role: "reload", label: "Neu laden" },
        { role: "resetZoom", label: "Originalgröße" },
        { role: "zoomIn", label: "Vergrößern" },
        { role: "zoomOut", label: "Verkleinern" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Vollbild" },
        ...(app.isPackaged ? [] : [{ role: "toggleDevTools", label: "Entwicklertools" }]),
      ],
    },
    {
      label: "Hilfe",
      submenu: [
        {
          label: `Über ${APP_NAME}`,
          click: () =>
            dialog.showMessageBox({
              type: "info",
              title: APP_NAME,
              message: `${APP_NAME} ${app.getVersion()}`,
              detail:
                "Baustelle, Büro und Verkauf für Handwerksbetriebe.\nDaten liegen in Ihrem Supabase-Projekt; die App braucht eine Internetverbindung.",
            }),
        },
        {
          label: "Protokoll öffnen",
          click: () => void shell.openPath(path.join(app.getPath("userData"), "server.log")),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(vorlage));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (hauptfenster) {
      if (hauptfenster.isMinimized()) hauptfenster.restore();
      hauptfenster.focus();
    }
  });

  app.whenReady().then(async () => {
    // Mikrofon (Sprachaufnahme), Kamera (Fotos), Standort und Zwischenablage erlauben,
    // aber nur für die eigene App-Oberfläche.
    session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => {
      const erlaubt = ["media", "geolocation", "clipboard-sanitized-write", "fullscreen"];
      callback(istIntern(wc.getURL()) && erlaubt.includes(permission));
    });
    menue();
    try {
      await starteServer();
    } catch (err) {
      dialog.showErrorBox(APP_NAME, String(err?.message || err));
      app.quit();
      return;
    }
    erstelleHauptfenster();
    const e = ladeEinstellungen();
    if (!e.kiApiKey || !e.supabaseServiceRoleKey) oeffneEinstellungen();
  });

  app.on("window-all-closed", () => app.quit());
  app.on("before-quit", () => {
    beendet = true;
    stoppeServer();
  });
}
