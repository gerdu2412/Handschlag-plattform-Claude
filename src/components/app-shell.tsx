import { Link, useRouterState } from "@tanstack/react-router";
import { Home, ClipboardList, Users, Sparkles, User, ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme";
import { ModulSchalter } from "@/platform/ui/modul-schalter";
import {
  markeIcon as iconAsset,
  markeIcon as iconDarkAsset,
  markeWortmarke as logoAsset,
} from "@/assets/marke";

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/auftraege", label: "Aufträge", icon: ClipboardList },
  { to: "/kunden", label: "Kunden", icon: Users },
  { to: "/ki", label: "KI", icon: Sparkles },
  { to: "/profil", label: "Profil", icon: User },
];

export function AppShell({
  children,
  title,
  subtitle,
  back,
  action,
  hideNav,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  back?: string;
  action?: ReactNode;
  hideNav?: boolean;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col border-border/60 bg-background sm:border-x">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 px-4 pb-3 pt-4 backdrop-blur-xl">
          <div className="flex items-center justify-center gap-3">
            {back && (
              <Link
                to={back}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
                aria-label="Zurück"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}
            <a
              href="https://preview--radiant-times-app.lovable.app/?__lovable_load_id=8c2e4171-02f2-4f4f-a177-36180ecbee8a"
              onClick={(e) => {
                e.preventDefault();
                const target = e.currentTarget.href;
                const hash = new URL(target).hash;
                // Ohne Anker: Seite von oben beginnen
                window.location.href = hash ? target : target.split("#")[0]!;
                if (!hash) window.scrollTo(0, 0);
              }}
              className="flex shrink-0 items-center"
              aria-label="Zurück zur Homepage"
              title="Zurück zur Homepage"
            >
              <img
                src={logoAsset.url}
                alt="Handschlag – Mit KI für den Mittelstand"
                className="h-9 w-auto shrink-0 rounded-lg dark:bg-white dark:p-1"
              />
            </a>
            <span className="shrink-0 text-[1.35rem] font-extrabold uppercase leading-none tracking-tight text-primary">
              Digitaler Geselle
            </span>
            <img
              src={iconAsset.url}
              alt="Handschlag mit KI"
              className="h-9 w-9 shrink-0 rounded-full object-contain dark:hidden"
            />
            <img
              src={iconDarkAsset.url}
              alt="Handschlag mit KI"
              className="hidden h-9 w-9 shrink-0 rounded-full object-contain dark:block"
            />
          </div>

          <div className="relative mt-2 flex min-w-0 items-center justify-center">
            <div className="min-w-0 px-12 text-center">
              <h1 className="truncate text-base font-semibold tracking-tight text-muted-foreground">
                {title}
              </h1>
              {subtitle && <p className="truncate text-xs text-muted-foreground/80">{subtitle}</p>}
            </div>
            <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-2">
              {action ?? <ThemeToggle />}
            </div>
          </div>
          <ModulSchalter aktiv="geselle" className="mx-auto mt-2 w-fit" />
        </header>

        <main className="flex-1 px-4 pb-32 pt-4">{children}</main>

        {!hideNav && (
          <nav className="fixed bottom-0 z-30 w-full max-w-md border-t border-border/70 bg-background/90 px-2 pb-4 pt-2 backdrop-blur-xl">
            <ul className="flex items-center justify-between">
              {nav.map((item) => {
                const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.to} className="flex-1">
                    <Link
                      to={item.to}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-14 items-center justify-center rounded-full transition-colors",
                          active && "bg-primary/12",
                        )}
                      >
                        <Icon className="h-[22px] w-[22px]" />
                      </span>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-6 flex items-baseline justify-between first:mt-0">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("card-surface p-4", className)}>{children}</div>;
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
        className,
      )}
    >
      {children}
    </span>
  );
}
