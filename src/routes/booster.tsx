import { createFileRoute, Outlet } from "@tanstack/react-router";

import { useBetrieb } from "@/platform/auth/auth-context";
import { ModulGesperrt } from "@/platform/ui/modul-gesperrt";

export const Route = createFileRoute("/booster")({
  head: () => ({
    meta: [
      { title: "Kreativ-Booster – Verkaufsassistent fürs Handwerk" },
      {
        name: "description",
        content: "Visualisierungen, Ideen und Präsentationen für Verkaufsgespräche beim Kunden.",
      },
    ],
  }),
  component: BoosterLayout,
});

function BoosterLayout() {
  const { module } = useBetrieb();
  if (!module.includes("booster")) return <ModulGesperrt modul="booster" />;
  return <Outlet />;
}
