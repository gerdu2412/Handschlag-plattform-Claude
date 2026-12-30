import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/buero/")({
  beforeLoad: () => {
    throw redirect({ to: "/buero/dashboard" });
  },
});
