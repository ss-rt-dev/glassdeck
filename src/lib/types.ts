export interface Slide {
  id: string;
  title: string;
  body: string;
  notes: string;
  layout: "title" | "content" | "section" | "blank" | "two-column" | "chart";
  image: string | null;
  shapes: Shape[];
  transition?: string;
  animation?: string;
  bg?: string;
  hidden?: boolean;
  chart?: ChartData | null;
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

export interface ChartData {
  type: "bar" | "pie";
  labels: string[];
  values: number[];
  colors: string[];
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
    body: "Klicke hier, um Text zu bearbeiten.\n\n• Folien, Themes, Übergänge, Animationen\n• Bilder, Formen, Diagramme\n• Drucken / PDF, JSON Import & Export",
    notes: "Begrüßung – kurz halten",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "appear",
    chart: null,
  },
  {
    id: "2",
    title: "Inhalte",
    body: "Start · Einfügen · Entwurf · Übergänge · Animationen",
    notes: "",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "fly-in",
    chart: null,
  },
];
