import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { markeWortmarke as handschlagLogo } from "@/assets/marke";
import { ModulSchalter } from "@/platform/ui/modul-schalter";

const NAV: { to: string; label: string; icon: string; exact?: boolean }[] = [
  { to: "/booster", label: "Dashboard", icon: "🏠", exact: true },
  { to: "/booster/kunden", label: "Kunden", icon: "👥" },
  { to: "/booster/projekte", label: "Projekte", icon: "📷" },
  { to: "/booster/visualisierungen", label: "Visualisierungen", icon: "🎨" },
  { to: "/booster/angebote", label: "Angebote", icon: "📑" },
  { to: "/booster/ideen", label: "Ideenbibliothek", icon: "💡" },
  { to: "/booster/auswertung", label: "Verkaufsauswertung", icon: "📊" },
  { to: "/booster/einstellungen", label: "Einstellungen", icon: "⚙️" },
];

export function AppShell({
  title,
  subtitle,
  actions,
  banner,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      {banner && <div className="px-6 pt-6">{banner}</div>}
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar px-4 py-6 lg:flex">
          <div className="mb-6 rounded-2xl bg-gradient-brand p-4 text-primary-foreground">
            <p className="text-sm font-medium">Zeigen statt erklären.</p>
            <p className="mt-1 text-xs opacity-80">Begeistern statt überzeugen.</p>
          </div>

          <Link
            to="/booster"
            className="mb-8 flex items-center gap-2 px-2"
            title="Zurück zur Startseite"
            aria-label="Zurück zur Startseite"
          >
            <img
              src={handschlagLogo.url}
              alt="Handschlag – MIT KI FÜR DEN MITTELSTAND"
              className="h-8 w-auto shrink-0 rounded-lg bg-white px-1.5 py-1"
              width={462}
              height={154}
            />
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Kreativ-Booster</span>
              <span className="block text-xs text-muted-foreground">Verkaufsassistent</span>
            </span>
          </Link>

          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  }`}
                >
                  <span aria-hidden>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
              <div className="min-w-0">
                <img
                  src={handschlagLogo.url}
                  alt="Handschlag – MIT KI FÜR DEN MITTELSTAND"
                  className="mb-2 h-7 w-auto rounded-lg bg-white px-1.5 py-1 lg:hidden"
                  width={462}
                  height={154}
                />
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ModulSchalter aktiv="booster" />
                {actions}
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto border-t border-border px-4 py-2 lg:hidden">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs text-muted-foreground"
                >
                  {item.icon} {item.label}
                </Link>
              ))}
            </nav>
          </header>
          <main className="px-6 py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 shadow-soft ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {children}
      </h2>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "navy";
}) {
  const tones = {
    neutral: "bg-muted text-muted-foreground",
    green: "bg-accent/15 text-accent",
    navy: "bg-primary/10 text-primary",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
