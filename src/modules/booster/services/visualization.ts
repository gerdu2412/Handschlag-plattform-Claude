/**
 * Service layer. Alle Datenzugriffe laufen über diese Schnittstellen,
 * damit später Supabase (Persistenz/CRM) und ein Bildgenerierungsdienst
 * (z. B. OpenAI Images) ohne Architekturänderung angebunden werden können.
 */
import {
  angebote,
  ideen,
  kunden,
  moodboards,
  projekte,
  prompts,
  visualisierungen,
  imageFor,
  type Projekt,
  type Variante,
} from "@/modules/booster/data/data";

export interface GenerateRequest {
  projektArt: string;
  stil: string;
  material?: string;
  palette?: string;
  prompt?: string;
}

export interface ImageProvider {
  generate(req: GenerateRequest): Promise<Variante[]>;
}

/** Mock-Provider – wird später durch einen echten Bildgenerierungsdienst ersetzt. */
export const mockImageProvider: ImageProvider = {
  async generate(req) {
    await new Promise((r) => setTimeout(r, 1400));
    return ["Modern", "Landhaus", "Premium", "Minimalistisch"].map((stil, i) => ({
      id: `gen-${Date.now()}-${i}`,
      name: `Variante ${String.fromCharCode(65 + i)}`,
      stil: req.stil || stil,
      favorit: false,
      bild: imageFor(req.projektArt),
      material: req.material ?? "Holz",
      palette: req.palette ?? "Modern",
    }));
  },
};

export const dataService = {
  listKunden: async () => kunden,
  listProjekte: async () => projekte,
  listVisualisierungen: async () => visualisierungen,
  listAngebote: async () => angebote,
  listMoodboards: async () => moodboards,
  listPrompts: async () => prompts,
  listIdeen: async () => ideen,
  createProjekt: async (p: Omit<Projekt, "id">) => ({ ...p, id: `p${projekte.length + 1}` }),
};

export const exportService = {
  async export(format: "PDF" | "PowerPoint" | "PNG" | "JPEG", label: string) {
    await new Promise((r) => setTimeout(r, 600));
    return `${label}.${format.toLowerCase()}`;
  },
};
