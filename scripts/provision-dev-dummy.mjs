import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envText = fs.readFileSync(path.join(root, ".env"), "utf8");
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#]*)"?\s*(?:#.*)?$/))
    .filter(Boolean)
    .map((match) => [match[1], match[2].trim()]),
);

const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRole) {
  throw new Error("SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY müssen lokal in .env stehen.");
}
if (new URL(url).hostname !== "yrmvggrsnawuouxppfxv.supabase.co") {
  throw new Error("Die Provisionierung ist auf das konfigurierte Handschlag-Supabase-Projekt begrenzt.");
}

const email = "dev@handschlag.local";
const password = "HandschlagDev!2026";
const betriebId = "d3a00000-0000-4000-8000-000000000010";
const supabase = createClient(url, serviceRole, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: userList, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
if (listError) throw listError;
let user = userList.users.find((candidate) => candidate.email?.toLowerCase() === email);
if (user) {
  const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name: "Entwicklungs-Dummy" },
  });
  if (error) throw error;
  user = data.user;
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Entwicklungs-Dummy" },
  });
  if (error) throw error;
  user = data.user;
}

const { error: betriebError } = await supabase.from("betriebe").upsert({
  id: betriebId,
  name: "Handschlag Entwicklungsbetrieb",
  module: ["geselle", "buero", "booster"],
});
if (betriebError) throw betriebError;

const { error: mitgliedError } = await supabase.from("mitgliedschaften").upsert({
  betrieb_id: betriebId,
  user_id: user.id,
  rolle: "administrator",
  anzeigename: "Entwicklungs-Dummy",
});
if (mitgliedError) throw mitgliedError;

console.log(`Entwicklungs-Dummy im Supabase-Projekt eingerichtet: ${email}`);
