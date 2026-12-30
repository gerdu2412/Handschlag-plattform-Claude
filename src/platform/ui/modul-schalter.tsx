import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import { useAuth } from "@/platform/auth/auth-context";
import { MODULE, type ModulId } from "@/platform/module/module";

/** Umschalter zwischen den freigeschalteten Modulen des Betriebs. */
export function ModulSchalter({ aktiv, className }: { aktiv: ModulId; className?: string }) {
  const { mitgliedschaft } = useAuth();
  const verfuegbar = MODULE.filter(
    (m) => m.start !== null && mitgliedschaft?.module.includes(m.id),
  );
  if (verfuegbar.length < 2) return null;
  return (
    <nav
      aria-label="Module"
      className={cn(
        "flex items-center gap-1 rounded-full border border-border bg-card p-1",
        className,
      )}
    >
      {verfuegbar.map((m) => (
        <Link
          key={m.id}
          to={m.start!}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
            m.id === aktiv
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {m.kurz}
        </Link>
      ))}
    </nav>
  );
}
