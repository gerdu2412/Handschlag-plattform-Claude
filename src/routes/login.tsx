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

function LoginPage() {
  const { session, laedt } = useAuth();
  const navigate = useNavigate();
  const [modus, setModus] = useState<Modus>("anmelden");
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [sendet, setSendet] = useState(false);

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
            "Bitte bestätige deine E-Mail-Adresse über den Link, den wir dir geschickt haben.",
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
