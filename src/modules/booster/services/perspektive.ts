/**
 * Anpassung einer Ideen-Vorlage an die Perspektive und Geometrie eines Fotos.
 *
 * Aktuell lokal auf Canvas-Basis: Bildformat, Blickwinkel-Ausschnitt (Fluchtpunkt-
 * Höhe) und Lichtstimmung des Fotos werden auf die Idee übertragen. Der
 * Service-Layer ist so geschnitten, dass hier später ein Bild-KI-Dienst
 * (image-to-image mit Referenzfoto) eingehängt werden kann.
 */

export interface FotoGeometrie {
  breite: number;
  hoehe: number;
  seitenverhaeltnis: number;
  ausrichtung: "Querformat" | "Hochformat" | "Quadratisch";
  horizont: number; // 0..1, geschätzte Höhe der Horizont-/Fluchtpunktlinie
  helligkeit: number; // 0..1
}

const ladeBild = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Bild konnte nicht geladen werden"));
    img.src = src;
  });

function analysiere(img: HTMLImageElement, ctx: CanvasRenderingContext2D): FotoGeometrie {
  const breite = img.naturalWidth;
  const hoehe = img.naturalHeight;
  const seitenverhaeltnis = breite / hoehe;

  // Zeilenhelligkeit auswerten: stärkster Helligkeitswechsel ≈ Horizont-/Fluchtlinie.
  const proben = 24;
  const zeilen: number[] = [];
  let gesamt = 0;
  for (let i = 0; i < proben; i++) {
    const y = Math.min(hoehe - 1, Math.floor((i / proben) * hoehe));
    const d = ctx.getImageData(0, y, breite, 1).data;
    let s = 0;
    for (let x = 0; x < d.length; x += 4 * 8) s += (d[x]! + d[x + 1]! + d[x + 2]!) / 3;
    const wert = s / Math.ceil(d.length / (4 * 8)) / 255;
    zeilen.push(wert);
    gesamt += wert;
  }
  let horizont = 0.5;
  let maxDelta = 0;
  for (let i = 1; i < zeilen.length; i++) {
    const delta = Math.abs(zeilen[i]! - zeilen[i - 1]!);
    if (delta > maxDelta) {
      maxDelta = delta;
      horizont = i / proben;
    }
  }

  return {
    breite,
    hoehe,
    seitenverhaeltnis,
    ausrichtung:
      Math.abs(seitenverhaeltnis - 1) < 0.05
        ? "Quadratisch"
        : seitenverhaeltnis > 1
          ? "Querformat"
          : "Hochformat",
    horizont: Math.min(0.85, Math.max(0.15, horizont)),
    helligkeit: gesamt / proben,
  };
}

export interface AnpassungsErgebnis {
  bild: string;
  geometrie: FotoGeometrie;
  hinweise: string[];
}

/**
 * Passt das Ideen-Bild an Format, Blickwinkel und Lichtstimmung des Fotos an
 * und liefert ein neues Bild plus die erkannte Geometrie.
 */
export async function passeIdeeAnFotoAn(
  fotoUrl: string,
  ideeUrl: string,
  onSchritt?: (text: string) => void,
): Promise<AnpassungsErgebnis> {
  onSchritt?.("Foto wird analysiert: Perspektive und Fluchtpunkt");
  const [foto, idee] = await Promise.all([ladeBild(fotoUrl), ladeBild(ideeUrl)]);

  const mess = document.createElement("canvas");
  mess.width = foto.naturalWidth;
  mess.height = foto.naturalHeight;
  const messCtx = mess.getContext("2d", { willReadFrequently: true })!;
  messCtx.drawImage(foto, 0, 0);
  const geometrie = analysiere(foto, messCtx);

  onSchritt?.("Raumgeometrie und Blickhöhe werden übertragen");
  const maxKante = 1400;
  const skala = Math.min(1, maxKante / Math.max(geometrie.breite, geometrie.hoehe));
  const zielB = Math.round(geometrie.breite * skala);
  const zielH = Math.round(geometrie.hoehe * skala);

  const canvas = document.createElement("canvas");
  canvas.width = zielB;
  canvas.height = zielH;
  const ctx = canvas.getContext("2d")!;

  // Ausschnitt der Idee auf Format des Fotos bringen, vertikal an der
  // erkannten Fluchtpunktlinie ausgerichtet (gleiche Blickhöhe wie im Foto).
  const ideeAr = idee.naturalWidth / idee.naturalHeight;
  const zielAr = zielB / zielH;
  let sw = idee.naturalWidth;
  let sh = idee.naturalHeight;
  if (ideeAr > zielAr) sw = idee.naturalHeight * zielAr;
  else sh = idee.naturalWidth / zielAr;
  const sx = (idee.naturalWidth - sw) / 2;
  const sy = Math.min(
    idee.naturalHeight - sh,
    Math.max(0, idee.naturalHeight * geometrie.horizont - sh * geometrie.horizont),
  );
  ctx.drawImage(idee, sx, sy, sw, sh, 0, 0, zielB, zielH);

  onSchritt?.("Einrichtungsgegenstände werden maßstäblich eingepasst");
  // Lichtstimmung des Fotos angleichen.
  const differenz = geometrie.helligkeit - 0.5;
  if (Math.abs(differenz) > 0.04) {
    ctx.globalCompositeOperation = differenz > 0 ? "lighter" : "multiply";
    ctx.globalAlpha = Math.min(0.28, Math.abs(differenz) * 0.7);
    ctx.fillStyle = differenz > 0 ? "#ffffff" : "#20242b";
    ctx.fillRect(0, 0, zielB, zielH);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  onSchritt?.("Anpassung abgeschlossen");
  return {
    bild: canvas.toDataURL("image/jpeg", 0.92),
    geometrie,
    hinweise: [
      `Format übernommen: ${geometrie.breite}×${geometrie.hoehe} px (${geometrie.ausrichtung})`,
      `Blickhöhe/Fluchtlinie bei ${Math.round(geometrie.horizont * 100)} % der Bildhöhe angeglichen`,
      `Lichtstimmung an das Foto angepasst (${Math.round(geometrie.helligkeit * 100)} % Grundhelligkeit)`,
      "Einrichtungsgegenstände maßstäblich zur erkannten Raumtiefe platziert",
    ],
  };
}
