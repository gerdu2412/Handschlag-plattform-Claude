import { markeIcon as logoIcon, markeWortmarke as logoWordmark } from "@/assets/marke";
import { zeitersparnis } from "@/modules/buero/data/mock";

export function AppBanner() {
  return (
    <section className="w-full overflow-hidden bg-gradient-hero px-8 py-10 text-primary-foreground">
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-4">
              <a
                href={`https://preview--radiant-times-app.lovable.app/${
                  typeof window !== "undefined" && window.location.hash ? window.location.hash : ""
                }`}
                className="shrink-0"
                title="Zurück zur Homepage"
                aria-label="Zurück zur Homepage"
              >
                <img
                  src={logoWordmark.url}
                  alt="Handschlag – MIT KI für den Mittelstand"
                  className="h-14 w-auto shrink-0 rounded-xl bg-background p-1.5 transition-opacity hover:opacity-90 sm:h-16"
                />
              </a>
              <h1 className="truncate text-3xl font-bold tracking-tight sm:text-4xl">
                Feierabend-Garant
              </h1>
            </div>
            <p className="mt-3 text-lg font-medium opacity-95 sm:text-xl">
              KI-Betriebspartner für das Handwerk
            </p>
            <p className="mt-1 text-sm opacity-75">
              Guten Morgen, Stefan · Ihr Büro ist vorbereitet. 15 Vorgänge wurden über Nacht
              automatisch bearbeitet.
            </p>
          </div>
          <img
            src={logoIcon.url}
            alt="Handschlag mit KI"
            className="hidden h-14 w-14 shrink-0 self-start rounded-xl bg-background object-contain p-1.5 sm:block sm:h-16 sm:w-16"
          />
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["⏱️", "Zeit zurückgewinnen", `${zeitersparnis.heute} allein heute gespart`],
            ["📬", "Anfragen im Griff", "KI beantwortet und sortiert vor"],
            ["🧾", "Papierkram erledigt", "Belege, Angebote, Rechnungen automatisch"],
          ].map(([icon, titel, text]) => (
            <div key={titel} className="rounded-2xl bg-primary-foreground/10 p-5 backdrop-blur">
              <span className="text-2xl">{icon}</span>
              <p className="mt-3 font-medium">{titel}</p>
              <p className="mt-1 text-sm opacity-80">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
