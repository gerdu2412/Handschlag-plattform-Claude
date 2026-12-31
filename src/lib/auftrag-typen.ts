// Formen für Aufträge und Kunden in der Oberfläche des Digitalen Gesellen.
// Die Daten selbst kommen aus Supabase (src/platform/data/stammdaten.ts).

export type OrderStatus =
  "Neu" | "Geplant" | "Unterwegs" | "In Arbeit" | "Abgeschlossen" | "Abgerechnet";

export const orderStatuses: OrderStatus[] = [
  "Neu",
  "Geplant",
  "Unterwegs",
  "In Arbeit",
  "Abgeschlossen",
  "Abgerechnet",
];

export type Order = {
  id: string;
  projectId: string | null;
  nr: string;
  title: string;
  customerId: string;
  customer: string;
  address: string;
  contact: string;
  status: OrderStatus;
  plannedDate: string | null;
  date: string;
  time: string;
  crew: string[];
  hours: number;
  materials: { name: string; qty: string }[];
  photos: number;
  voiceLogs: number;
  documents: number;
  aiReport: boolean;
  tasks: { id: string; label: string; done: boolean }[];
};

export type Customer = {
  id: string;
  name: string;
  type: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  openOrders: number;
  revenue: string;
  history: { date: string; label: string }[];
};

export function statusTone(status: OrderStatus) {
  switch (status) {
    case "Neu":
      return "bg-info/15 text-info";
    case "Geplant":
      return "bg-muted text-muted-foreground";
    case "Unterwegs":
      return "bg-warning/20 text-warning";
    case "In Arbeit":
      return "bg-primary/15 text-primary";
    case "Abgeschlossen":
      return "bg-success/15 text-success";
    case "Abgerechnet":
      return "bg-accent/20 text-accent-foreground";
  }
}
