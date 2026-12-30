import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Bell, Search } from "lucide-react";

import { AppSidebar } from "@/modules/buero/components/AppSidebar";
import { AppBanner } from "@/modules/buero/components/AppBanner";
import { KIAssistent } from "@/modules/buero/components/KIAssistent";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { useAuth, useBetrieb } from "@/platform/auth/auth-context";
import { rollenLabel } from "@/platform/auth/rollen";
import { ModulSchalter } from "@/platform/ui/modul-schalter";
import { ModulGesperrt } from "@/platform/ui/modul-gesperrt";

export const Route = createFileRoute("/buero")({
  head: () => ({
    meta: [
      { title: "Feierabend-Garant – KI-Büroassistent fürs Handwerk" },
      {
        name: "description",
        content:
          "Kundenanfragen, Angebote, Dokumente und Rechnungen automatisiert bearbeiten – bis zu 2 Stunden Bürozeit pro Tag sparen.",
      },
    ],
  }),
  component: AppLayout,
});

function AppLayout() {
  const { anzeigename } = useAuth();
  const { module, rolle } = useBetrieb();
  const initialen =
    anzeigename
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((t) => t[0]?.toUpperCase())
      .join("") || "?";

  if (!module.includes("buero")) return <ModulGesperrt modul="buero" />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-secondary/40">
        <AppBanner />
        <div className="relative flex min-h-0 w-full flex-1">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
              <SidebarTrigger />
              <div className="relative hidden max-w-sm flex-1 md:block">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Kunden, Dokumente, Projekte suchen …" className="h-9 pl-9" />
              </div>
              <div className="ml-auto flex items-center gap-3">
                <ModulSchalter aktiv="buero" />
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  Rolle: {rollenLabel[rolle]}
                </span>
                <button className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary">
                  <Bell className="size-4" />
                  <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive" />
                </button>
                <span
                  title={anzeigename}
                  className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                >
                  {initialen}
                </span>
              </div>
            </header>
            <div className="flex min-h-0 flex-1">
              <main className="min-w-0 flex-1 overflow-y-auto p-6">
                <Outlet />
              </main>
              <KIAssistent />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
