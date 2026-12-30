import { createFileRoute, redirect } from "@tanstack/react-router";

// Kundenanfragen und Angebote liegen jetzt im Büro-Modul (mit Datenbank und KI).
export const Route = createFileRoute("/angebote")({
  beforeLoad: () => {
    throw redirect({ to: "/buero/angebote" });
  },
});
