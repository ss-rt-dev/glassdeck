export interface Slide {
  id: string;
  title: string;
  body: string;
  notes: string;
  layout: "title" | "content" | "section" | "blank";
  image: string | null;
  shapes: Shape[];
}

export interface Shape {
  id: string;
  type: "rect" | "circle";
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

export interface Presentation {
  id: string;
  title: string;
  slides: Slide[];
  updatedAt: string;
  ownerId?: string;
}

export const defaultSlides: Slide[] = [
  {
    id: "1",
    title: "Willkommen bei GlassDeck",
    body: "Die moderne Web-Präsentation mit Glas-Effekt.\n\n• Einfach & schnell\n• Läuft auf Vercel & GitHub\n• Echte Microsoft-Anmeldung möglich\n• Schönes Glassmorphism-Design",
    notes: "Begrüßung und kurze Vorstellung.",
    layout: "content",
    image: null,
    shapes: [],
  },
  {
    id: "2",
    title: "Features",
    body: "• Folien erstellen, löschen, duplizieren\n• Layouts (Titel, Inhalt, Abschnitt, Leer)\n• Text formatieren\n• Bilder & Formen\n• Sprecher-Notizen\n• Präsentationsmodus\n• Automatisches Speichern\n• Export als JSON / HTML\n• Microsoft Login (NextAuth)",
    notes: "Features durchgehen.",
    layout: "content",
    image: null,
    shapes: [],
  },
  {
    id: "3",
    title: "Los geht's!",
    body: "Nutze die Toolbar für Formatierungen.\n\nDrücke „Präsentieren“ für den Vollbild-Modus.\n\nViel Spaß! 🚀",
    notes: "Fragen beantworten.",
    layout: "content",
    image: null,
    shapes: [],
  },
];
