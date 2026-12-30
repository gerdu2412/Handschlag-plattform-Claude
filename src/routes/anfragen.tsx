import { createFileRoute, redirect } from "@tanstack/react-router";

// Kundenanfragen und Angebote liegen jetzt im Büro-Modul (mit Datenbank und KI).
export const Route = createFileRoute("/anfragen")({
  beforeLoad: () => {
    throw redirect({ to: "/buero/anfragen" });
  },
});
