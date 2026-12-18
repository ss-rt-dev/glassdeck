export interface Slide {
  id: string;
  title: string;
  body: string;
  notes: string;
  layout: "title" | "content" | "section" | "blank" | "two-column";
  image: string | null;
  shapes: Shape[];
  transition?: string;
  animation?: string;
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
    body: "Klicke hier, um Text zu bearbeiten.\n\n• Neue Folien über Start\n• Animationen über den Tab Animationen\n• Übergänge über den Tab Übergänge",
    notes: "Begrüßung",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "appear",
  },
  {
    id: "2",
    title: "Inhalte hinzufügen",
    body: "Nutze die Registerkarten oben:\n\nStart – Formatierung & Folien\nEinfügen – Bilder & Formen\nEntwurf – Farben\nÜbergänge – Folienwechsel\nAnimationen – Einblendeffekte",
    notes: "",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "fly-in",
  },
];
