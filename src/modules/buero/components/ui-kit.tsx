import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Ampel({ status }: { status: "gruen" | "gelb" | "rot" }) {
  const map = {
    gruen: "bg-success",
    gelb: "bg-warning",
    rot: "bg-destructive",
  } as const;
  return <span className={cn("inline-block size-2.5 rounded-full", map[status])} />;
}

export function Prio({ level }: { level: "Hoch" | "Mittel" | "Niedrig" }) {
  const map = {
    Hoch: "bg-destructive/10 text-destructive",
    Mittel: "bg-warning/20 text-warning-foreground",
    Niedrig: "bg-secondary text-muted-foreground",
  } as const;
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", map[level])}>
      {level}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const green = ["Versendet", "Angenommen", "Geprüft", "Abgeschlossen"].includes(status);
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-medium",
        green ? "bg-success/12 text-success" : "bg-secondary text-secondary-foreground",
      )}
    >
      {status}
    </span>
  );
}

export function WorkflowSteps({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-xs">
            {s}
          </span>
          {i < steps.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" />}
        </div>
      ))}
    </div>
  );
}
