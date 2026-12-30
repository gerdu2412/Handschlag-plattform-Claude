import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { AppShell, Card } from "@/components/app-shell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/platform/auth/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Anmelden | Digitaler Geselle" }] }),
  component: LoginPage,
});

type Modus = "anmelden" | "registrieren";

const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:border-primary";

const DEV_DUMMY_EMAIL = "dev@handschlag.local";
const DEV_DUMMY_PASSWORD = "HandschlagDev!2026";

function lokaleEntwicklung(): boolean {
  if (!import.meta.env.DEV) return false;
  try {
    const host = new URL(import.meta.env["VITE_SUPABASE_URL"]).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return false;
  }
}

function LoginPage() {
  const { session, laedt } = useAuth();
  const navigate = useNavigate();
  const [modus, setModus] = useState<Modus>("anmelden");
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [sendet, setSendet] = useState(false);
  const devLoginVerfuegbar = lokaleEntwicklung();

  useEffect(() => {
    if (!laedt && session) void navigate({ to: "/", replace: true });
  }, [laedt, session, navigate]);

  async function absenden(e: FormEvent) {
    e.preventDefault();
    setFehler(null);
    setHinweis(null);
    setSendet(true);
    try {
      if (modus === "anmelden") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: passwort });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: passwort,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        if (!data.session) {
          setHinweis(
            "Das Konto wurde angelegt. Bitte bestätige deine E-Mail-Adresse über den Link. Kommt keine Nachricht an, müssen SMTP und E-Mail-Bestätigung im verbundenen Supabase-Projekt geprüft werden.",
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setFehler(
        msg.includes("Invalid login")
          ? "E-Mail oder Passwort ist falsch."
          : "Das hat nicht geklappt. Bitte Eingaben prüfen und erneut versuchen.",
      );
    } finally {
      setSendet(false);
    }
  }

  async function dummyAnmelden() {
    setFehler(null);
    setHinweis(null);
    setSendet(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: DEV_DUMMY_EMAIL,
        password: DEV_DUMMY_PASSWORD,
      });
      if (error) throw error;
    } catch (err) {
      setFehler(err instanceof Error ? err.message : "Dummy-Anmeldung fehlgeschlagen.");
    } finally {
      setSendet(false);
    }
  }

  return (
    <AppShell title={modus === "anmelden" ? "Anmelden" : "Konto anlegen"} hideNav>
      <Card>
        <form onSubmit={absenden} className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">E-Mail</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">Passwort</span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete={modus === "anmelden" ? "current-password" : "new-password"}
              value={passwort}
              onChange={(e) => setPasswort(e.target.value)}
              className={inputCls}
            />
          </label>
          {fehler && <p className="text-sm text-destructive">{fehler}</p>}
          {hinweis && <p className="text-sm text-muted-foreground">{hinweis}</p>}
          <button
            type="submit"
            disabled={sendet}
            className="w-full rounded-xl gradient-primary py-3 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {sendet ? "Bitte warten …" : modus === "anmelden" ? "Anmelden" : "Konto anlegen"}
          </button>
        </form>
        {devLoginVerfuegbar && (
          <div className="mt-3 space-y-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => void dummyAnmelden()}
              disabled={sendet}
              className="w-full rounded-xl border border-border py-3 font-semibold disabled:opacity-60"
            >
              Als Entwicklungs-Dummy anmelden
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Nur mit lokalem Supabase aktiv. Administratorzugang für Entwicklungsdaten.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setModus(modus === "anmelden" ? "registrieren" : "anmelden")}
          className="mt-4 w-full text-center text-sm text-primary"
        >
          {modus === "anmelden"
            ? "Noch kein Konto? Jetzt registrieren"
            : "Schon ein Konto? Anmelden"}
        </button>
      </Card>
    </AppShell>
  );
}
