// Baut die Web-App für den Desktop (Node-Server statt Cloudflare) und kopiert
// sie nach desktop/app-server. Aufruf aus dem Projektordner: npm run build:desktop
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const desktop = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(desktop, "..");

execSync("npx vite build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NITRO_PRESET: "node-server" },
});

const ziel = path.join(desktop, "app-server");
fs.rmSync(ziel, { recursive: true, force: true });
fs.cpSync(path.join(root, ".output"), ziel, { recursive: true });

// Öffentliche Supabase-Werte aus .env für den lokalen Server übernehmen.
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, ".env"), "utf8")
    .split(/\r?\n/)
    .map((z) => z.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
const config = {
  supabaseUrl: env.VITE_SUPABASE_URL || env.SUPABASE_URL,
  supabasePublishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY,
};
if (!config.supabaseUrl || !config.supabasePublishableKey) {
  throw new Error("SUPABASE_URL oder SUPABASE_PUBLISHABLE_KEY fehlt in .env");
}
fs.writeFileSync(path.join(desktop, "app-config.json"), JSON.stringify(config, null, 2));
console.log("Desktop-Server vorbereitet:", ziel);
