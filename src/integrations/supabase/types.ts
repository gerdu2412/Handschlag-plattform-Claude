export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type NewTable<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

type ProjektRow = {
  id: string;
  betrieb_id: string;
  kunde_id: string | null;
  name: string;
  beschreibung: string;
  status: string;
  erstellt_am: string;
  geaendert_am: string;
};
type MaterialRow = {
  id: string;
  betrieb_id: string;
  name: string;
  einheit: string;
  bestand: number;
  mindestbestand: number;
  lagerort: string;
  aktualisiert_am: string;
};
type MitarbeiterRow = {
  id: string;
  betrieb_id: string;
  name: string;
  email: string;
  telefon: string;
  rolle: string;
  aktiv: boolean;
  erstellt_am: string;
};
type FahrzeugRow = {
  id: string;
  betrieb_id: string;
  kennzeichen: string;
  bezeichnung: string;
  typ: string;
  kilometerstand: number;
  pruefung_am: string | null;
  status: string;
  erstellt_am: string;
};
type LieferscheinRow = {
  id: string;
  betrieb_id: string;
  projekt_id: string | null;
  auftrag_id: string | null;
  kunde_id: string | null;
  nummer: string;
  kunde_name: string;
  titel: string;
  positionen: Json;
  notiz: string;
  geliefert_am: string;
  status: string;
  erstellt_am: string;
};
type BetriebKIAnbieterRow = {
  betrieb_id: string;
  anbieter: string;
  api_key: string | null;
  basis_url: string;
  modell_text: string;
  modell_transkription: string;
  text_aktiv: boolean;
  transkription_aktiv: boolean;
  geaendert_am: string;
};

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      projekte: NewTable<ProjektRow, "betrieb_id" | "name">;
      materialbestand: NewTable<MaterialRow, "betrieb_id" | "name">;
      buero_mitarbeiter: NewTable<MitarbeiterRow, "betrieb_id" | "name">;
      fahrzeuge: NewTable<FahrzeugRow, "betrieb_id" | "kennzeichen" | "bezeichnung">;
      lieferscheine: NewTable<LieferscheinRow, "betrieb_id" | "titel">;
      betrieb_ki_anbieter: NewTable<BetriebKIAnbieterRow, "betrieb_id" | "anbieter">;
      rechnungen: {
        Row: {
          id: string;
          betrieb_id: string;
          angebot_id: string | null;
          kunde_id: string | null;
          auftrag_ref: string;
          nummer: string;
          kunde_name: string;
          titel: string;
          positionen: Json;
          hinweise: string;
          offene_punkte: Json;
          summe_netto: number;
          status: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id: string | null;
          erstellt_von: string | null;
          freigegeben_von: string | null;
          freigegeben_am: string | null;
          exportiert_am: string | null;
          erstellt_am: string;
          geaendert_am: string;
          auftrag_id: string | null;
          projekt_id: string | null;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          angebot_id?: string | null;
          kunde_id?: string | null;
          auftrag_ref?: string;
          nummer?: string;
          kunde_name?: string;
          titel?: string;
          positionen?: Json;
          hinweise?: string;
          offene_punkte?: Json;
          summe_netto?: number;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          exportiert_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          auftrag_id?: string | null;
          projekt_id?: string | null;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          angebot_id?: string | null;
          kunde_id?: string | null;
          auftrag_ref?: string;
          nummer?: string;
          kunde_name?: string;
          titel?: string;
          positionen?: Json;
          hinweise?: string;
          offene_punkte?: Json;
          summe_netto?: number;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          exportiert_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          auftrag_id?: string | null;
          projekt_id?: string | null;
        };
        Relationships: [];
      };
      termine: {
        Row: {
          id: string;
          betrieb_id: string;
          anfrage_id: string | null;
          kunde_id: string | null;
          titel: string;
          art: string;
          beginn: string;
          ende: string;
          ort: string;
          kunde_name: string;
          zustaendig: string;
          notiz: string;
          status: string;
          ai_run_id: string | null;
          erstellt_von: string | null;
          erstellt_am: string;
          geaendert_am: string;
          auftrag_id: string | null;
          projekt_id: string | null;
          fahrzeug_id: string | null;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          anfrage_id?: string | null;
          kunde_id?: string | null;
          titel: string;
          art?: string;
          beginn: string;
          ende: string;
          ort?: string;
          kunde_name?: string;
          zustaendig?: string;
          notiz?: string;
          status?: string;
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          auftrag_id?: string | null;
          projekt_id?: string | null;
          fahrzeug_id?: string | null;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          anfrage_id?: string | null;
          kunde_id?: string | null;
          titel?: string;
          art?: string;
          beginn?: string;
          ende?: string;
          ort?: string;
          kunde_name?: string;
          zustaendig?: string;
          notiz?: string;
          status?: string;
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          auftrag_id?: string | null;
          projekt_id?: string | null;
          fahrzeug_id?: string | null;
        };
        Relationships: [];
      };
      anfragen: {
        Row: {
          id: string;
          betrieb_id: string;
          kunde_id: string | null;
          eingang: string;
          originaltext: string;
          kunde_name: string;
          kontakt: string;
          anliegen: string;
          kategorie: string;
          prioritaet: string;
          zusammenfassung: string;
          erkannte_daten: Json;
          antwort_entwurf: string;
          status: string;
          ai_run_id: string | null;
          erstellt_von: string | null;
          freigegeben_von: string | null;
          freigegeben_am: string | null;
          erstellt_am: string;
          geaendert_am: string;
          mail_id: string | null;
          mail_absender: string | null;
          mail_betreff: string | null;
          versendet_am: string | null;
          projekt_id: string | null;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          kunde_id?: string | null;
          eingang?: string;
          originaltext: string;
          kunde_name?: string;
          kontakt?: string;
          anliegen?: string;
          kategorie?: string;
          prioritaet?: string;
          zusammenfassung?: string;
          erkannte_daten?: Json;
          antwort_entwurf?: string;
          status?: string;
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          mail_id?: string | null;
          mail_absender?: string | null;
          mail_betreff?: string | null;
          versendet_am?: string | null;
          projekt_id?: string | null;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          kunde_id?: string | null;
          eingang?: string;
          originaltext?: string;
          kunde_name?: string;
          kontakt?: string;
          anliegen?: string;
          kategorie?: string;
          prioritaet?: string;
          zusammenfassung?: string;
          erkannte_daten?: Json;
          antwort_entwurf?: string;
          status?: string;
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          mail_id?: string | null;
          mail_absender?: string | null;
          mail_betreff?: string | null;
          versendet_am?: string | null;
          projekt_id?: string | null;
        };
        Relationships: [];
      };
      angebote: {
        Row: {
          id: string;
          betrieb_id: string;
          anfrage_id: string | null;
          kunde_id: string | null;
          nummer: string;
          kunde_name: string;
          titel: string;
          einleitung: string;
          positionen: Json;
          hinweise: string;
          summe_netto: number;
          status: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id: string | null;
          erstellt_von: string | null;
          freigegeben_von: string | null;
          freigegeben_am: string | null;
          erstellt_am: string;
          geaendert_am: string;
          projekt_id: string | null;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          anfrage_id?: string | null;
          kunde_id?: string | null;
          nummer?: string;
          kunde_name?: string;
          titel?: string;
          einleitung?: string;
          positionen?: Json;
          hinweise?: string;
          summe_netto?: number;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          projekt_id?: string | null;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          anfrage_id?: string | null;
          kunde_id?: string | null;
          nummer?: string;
          kunde_name?: string;
          titel?: string;
          einleitung?: string;
          positionen?: Json;
          hinweise?: string;
          summe_netto?: number;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_von?: string | null;
          freigegeben_von?: string | null;
          freigegeben_am?: string | null;
          erstellt_am?: string;
          geaendert_am?: string;
          projekt_id?: string | null;
        };
        Relationships: [];
      };
      betriebe: {
        Row: {
          id: string;
          name: string;
          module: string[];
          ki_einstellungen: Json;
          erstellt_am: string;
        };
        Insert: {
          id?: string;
          name: string;
          module?: string[];
          ki_einstellungen?: Json;
          erstellt_am?: string;
        };
        Update: {
          id?: string;
          name?: string;
          module?: string[];
          ki_einstellungen?: Json;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      mitgliedschaften: {
        Row: {
          betrieb_id: string;
          user_id: string;
          rolle: Database["public"]["Enums"]["app_rolle"];
          anzeigename: string | null;
          erstellt_am: string;
        };
        Insert: {
          betrieb_id: string;
          user_id: string;
          rolle?: Database["public"]["Enums"]["app_rolle"];
          anzeigename?: string | null;
          erstellt_am?: string;
        };
        Update: {
          betrieb_id?: string;
          user_id?: string;
          rolle?: Database["public"]["Enums"]["app_rolle"];
          anzeigename?: string | null;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      kunden: {
        Row: {
          id: string;
          betrieb_id: string;
          name: string;
          typ: string | null;
          ansprechpartner: string | null;
          telefon: string | null;
          email: string | null;
          adresse: string | null;
          erstellt_am: string;
          notiz: string;
          geaendert_am: string;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          name: string;
          typ?: string | null;
          ansprechpartner?: string | null;
          telefon?: string | null;
          email?: string | null;
          adresse?: string | null;
          erstellt_am?: string;
          notiz?: string;
          geaendert_am?: string;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          name?: string;
          typ?: string | null;
          ansprechpartner?: string | null;
          telefon?: string | null;
          email?: string | null;
          adresse?: string | null;
          erstellt_am?: string;
          notiz?: string;
          geaendert_am?: string;
        };
        Relationships: [];
      };
      auftraege: {
        Row: {
          id: string;
          betrieb_id: string;
          kunde_id: string | null;
          nummer: string;
          titel: string;
          adresse: string | null;
          status: string;
          geplant_am: string | null;
          erstellt_am: string;
          angebot_id: string | null;
          beschreibung: string;
          zeitfenster: string;
          team: string[];
          material: Json;
          aufgaben: Json;
          projekt_id: string | null;
          geaendert_am: string;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          kunde_id?: string | null;
          nummer?: string;
          titel: string;
          adresse?: string | null;
          status?: string;
          geplant_am?: string | null;
          erstellt_am?: string;
          angebot_id?: string | null;
          beschreibung?: string;
          zeitfenster?: string;
          team?: string[];
          material?: Json;
          aufgaben?: Json;
          projekt_id?: string | null;
          geaendert_am?: string;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          kunde_id?: string | null;
          nummer?: string;
          titel?: string;
          adresse?: string | null;
          status?: string;
          geplant_am?: string | null;
          erstellt_am?: string;
          angebot_id?: string | null;
          beschreibung?: string;
          zeitfenster?: string;
          team?: string[];
          material?: Json;
          aufgaben?: Json;
          projekt_id?: string | null;
          geaendert_am?: string;
        };
        Relationships: [];
      };
      sprachprotokolle: {
        Row: {
          id: string;
          betrieb_id: string;
          auftrag_id: string | null;
          auftrag_ref: string;
          auftrag_nr: string;
          projekt_name: string;
          erstellt_von: string;
          erstellt_von_name: string;
          aufgenommen_am: string;
          dauer_sek: number;
          standort: Json | null;
          transkript: string;
          daten: Json;
          status: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id: string | null;
          erstellt_am: string;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          auftrag_id?: string | null;
          auftrag_ref: string;
          auftrag_nr: string;
          projekt_name: string;
          erstellt_von?: string;
          erstellt_von_name: string;
          aufgenommen_am?: string;
          dauer_sek?: number;
          standort?: Json | null;
          transkript?: string;
          daten?: Json;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_am?: string;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          auftrag_id?: string | null;
          auftrag_ref?: string;
          auftrag_nr?: string;
          projekt_name?: string;
          erstellt_von?: string;
          erstellt_von_name?: string;
          aufgenommen_am?: string;
          dauer_sek?: number;
          standort?: Json | null;
          transkript?: string;
          daten?: Json;
          status?: Database["public"]["Enums"]["freigabe_status"];
          ai_run_id?: string | null;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      fotos: {
        Row: {
          id: string;
          betrieb_id: string;
          auftrag_id: string | null;
          auftrag_ref: string;
          auftrag_nr: string;
          projekt_name: string;
          erstellt_von: string;
          erstellt_von_name: string;
          aufgenommen_am: string;
          standort: Json | null;
          notiz: string;
          speicherpfad: string;
          erstellt_am: string;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          auftrag_id?: string | null;
          auftrag_ref: string;
          auftrag_nr: string;
          projekt_name: string;
          erstellt_von?: string;
          erstellt_von_name: string;
          aufgenommen_am?: string;
          standort?: Json | null;
          notiz?: string;
          speicherpfad: string;
          erstellt_am?: string;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          auftrag_id?: string | null;
          auftrag_ref?: string;
          auftrag_nr?: string;
          projekt_name?: string;
          erstellt_von?: string;
          erstellt_von_name?: string;
          aufgenommen_am?: string;
          standort?: Json | null;
          notiz?: string;
          speicherpfad?: string;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      ai_runs: {
        Row: {
          id: string;
          betrieb_id: string;
          user_id: string | null;
          aufgabe: string;
          anbieter: string;
          modell: string;
          status: string;
          dauer_ms: number | null;
          eingabe_zeichen: number | null;
          tokens_ein: number | null;
          tokens_aus: number | null;
          fehler: string | null;
          erstellt_am: string;
        };
        Insert: {
          id?: string;
          betrieb_id: string;
          user_id?: string | null;
          aufgabe: string;
          anbieter: string;
          modell: string;
          status: string;
          dauer_ms?: number | null;
          eingabe_zeichen?: number | null;
          tokens_ein?: number | null;
          tokens_aus?: number | null;
          fehler?: string | null;
          erstellt_am?: string;
        };
        Update: {
          id?: string;
          betrieb_id?: string;
          user_id?: string | null;
          aufgabe?: string;
          anbieter?: string;
          modell?: string;
          status?: string;
          dauer_ms?: number | null;
          eingabe_zeichen?: number | null;
          tokens_ein?: number | null;
          tokens_aus?: number | null;
          fehler?: string | null;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      kpi_events: {
        Row: {
          id: number;
          betrieb_id: string;
          user_id: string | null;
          ereignis: string;
          modul: string;
          objekt_id: string | null;
          werte: Json;
          erstellt_am: string;
        };
        Insert: {
          id?: number;
          betrieb_id: string;
          user_id?: string | null;
          ereignis: string;
          modul: string;
          objekt_id?: string | null;
          werte?: Json;
          erstellt_am?: string;
        };
        Update: {
          id?: number;
          betrieb_id?: string;
          user_id?: string | null;
          ereignis?: string;
          modul?: string;
          objekt_id?: string | null;
          werte?: Json;
          erstellt_am?: string;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          id: number;
          betrieb_id: string;
          user_id: string | null;
          aktion: string;
          objekt_typ: string | null;
          objekt_id: string | null;
          details: Json;
          erstellt_am: string;
        };
        Insert: {
          id?: number;
          betrieb_id: string;
          user_id?: string | null;
          aktion: string;
          objekt_typ?: string | null;
          objekt_id?: string | null;
          details?: Json;
          erstellt_am?: string;
        };
        Update: {
          id?: number;
          betrieb_id?: string;
          user_id?: string | null;
          aktion?: string;
          objekt_typ?: string | null;
          objekt_id?: string | null;
          details?: Json;
          erstellt_am?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      auftrag_aufgabe_setzen: {
        Args: { _auftrag: string; _aufgabe: string; _erledigt: boolean };
        Returns: undefined;
      };
      auftrag_status_setzen: {
        Args: { _auftrag: string; _status: string };
        Returns: undefined;
      };
      beispieldaten_anlegen: {
        Args: { _betrieb: string };
        Returns: number;
      };
      betrieb_anlegen: {
        Args: { _name: string; _anzeigename?: string | null };
        Returns: string;
      };
      freigabegrenze_buero: {
        Args: { _betrieb: string };
        Returns: number;
      };
      hat_rolle: {
        Args: { _betrieb: string; _rollen: Database["public"]["Enums"]["app_rolle"][] };
        Returns: boolean;
      };
      ist_mitglied: {
        Args: { _betrieb: string };
        Returns: boolean;
      };
      postfach_info: {
        Args: { _betrieb: string };
        Returns: {
          imap_host: string;
          imap_port: number;
          smtp_host: string;
          smtp_port: number;
          benutzer: string;
          absender_name: string;
          ordner: string;
          aktiv: boolean;
          passwort_gesetzt: boolean;
          zuletzt_abgerufen: string | null;
          letzter_fehler: string | null;
          caldav_url: string;
        }[];
      };
      postfach_kalender_speichern: {
        Args: { _betrieb: string; _caldav_url: string };
        Returns: undefined;
      };
      postfach_speichern: {
        Args: {
          _betrieb: string;
          _imap_host: string;
          _imap_port: number;
          _smtp_host: string;
          _smtp_port: number;
          _benutzer: string;
          _passwort: string;
          _absender_name: string;
          _ordner: string;
          _aktiv: boolean;
        };
        Returns: undefined;
      };
      postfach_stand_setzen: {
        Args: {
          _betrieb: string;
          _uid_validity: number;
          _letzte_uid: number;
          _fehler: string | null;
        };
        Returns: undefined;
      };
      postfach_zugang: {
        Args: { _betrieb: string };
        Returns: {
          imap_host: string;
          imap_port: number;
          smtp_host: string;
          smtp_port: number;
          benutzer: string;
          passwort: string;
          absender_name: string;
          ordner: string;
          aktiv: boolean;
          uid_validity: number;
          letzte_uid: number;
          caldav_url: string;
        }[];
      };
    };
    Enums: {
      app_rolle:
        "administrator" | "geschaeftsfuehrer" | "buero" | "bauleiter" | "monteur" | "verkauf";
      freigabe_status: "entwurf" | "geprueft" | "freigegeben" | "verworfen";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_rolle: ["administrator", "geschaeftsfuehrer", "buero", "bauleiter", "monteur", "verkauf"],
      freigabe_status: ["entwurf", "geprueft", "freigegeben", "verworfen"],
    },
  },
} as const;
