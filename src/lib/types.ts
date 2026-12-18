export interface Slide {
  id: string;
  title: string;
  body: string;
  notes: string;
  layout: "title" | "content" | "section" | "blank" | "two-column";
  image: string | null;
  shapes: Shape[];
  transition?: string;
  bg?: string;
}

export interface Shape {
  id: string;
  type: "rect" | "circle" | "triangle";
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
  themeId?: string;
}

export const defaultSlides: Slide[] = [
  {
    id: "1",
    title: "Willkommen",
    body: "Klicke hier, um Text zu bearbeiten.\n\n• Neue Folien über Start → Neue Folie\n• Bilder über Einfügen\n• Themen über Entwurf",
    notes: "Begrüßung",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
  },
  {
    id: "2",
    title: "Inhalte hinzufügen",
    body: "Nutze die Registerkarten oben:\n\nStart – Formatierung & Folien\nEinfügen – Bilder & Formen\nEntwurf – Farben & Themes\nÜbergänge – Folienwechsel",
    notes: "",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
  },
];
