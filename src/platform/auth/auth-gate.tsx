import { Navigate, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useAuth } from "./auth-context";

/** Seiten, die ohne Anmeldung erreichbar sind. */
const OEFFENTLICH = ["/login"];

/**
 * Schützt alle Seiten der App: ohne Sitzung geht es zur Anmeldung, ohne
 * Betrieb zur Einrichtung. Die eigentliche Durchsetzung passiert in der
 * Datenbank (Row Level Security) und im KI-Dienst; das hier ist die Führung
 * durch die Oberfläche.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const pfad = useRouterState({ select: (s) => s.location.pathname });
  const { laedt, session, mitgliedschaft } = useAuth();

  if (OEFFENTLICH.includes(pfad)) return <>{children}</>;

  if (laedt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Wird geladen …
      </div>
    );
  }

  if (!session) return <Navigate to="/login" replace />;
  if (!mitgliedschaft && pfad !== "/einrichtung") return <Navigate to="/einrichtung" replace />;
  if (mitgliedschaft && pfad === "/einrichtung") return <Navigate to="/" replace />;

  return <>{children}</>;
}
