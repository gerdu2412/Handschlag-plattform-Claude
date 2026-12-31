import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/buero/dokumente")({
  beforeLoad: () => {
    throw redirect({ to: "/buero/projekte" });
  },
});
