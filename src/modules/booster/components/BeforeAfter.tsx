import { useRef, useState } from "react";

export function BeforeAfter({
  vorher,
  nachher,
  className = "",
}: {
  vorher: string;
  nachher: string;
  className?: string;
}) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  const move = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div
      ref={ref}
      className={`relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl bg-muted ${className}`}
      onPointerMove={(e) => e.buttons === 1 && move(e.clientX)}
      onPointerDown={(e) => move(e.clientX)}
    >
      <img
        src={nachher}
        alt="Nachher"
        className="absolute inset-0 size-full object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img
          src={vorher}
          alt="Vorher"
          className="absolute inset-0 h-full w-[100vw] max-w-none object-cover"
          style={{ width: ref.current?.offsetWidth ?? "100%" }}
          loading="lazy"
        />
      </div>
      <div className="absolute inset-y-0 w-0.5 bg-background" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-xs shadow-soft">
          ↔
        </span>
      </div>
      <span className="absolute bottom-3 left-3 rounded-full bg-primary/80 px-3 py-1 text-xs text-primary-foreground">
        Vorher
      </span>
      <span className="absolute right-3 bottom-3 rounded-full bg-accent/90 px-3 py-1 text-xs text-accent-foreground">
        Nachher
      </span>
    </div>
  );
}
