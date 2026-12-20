export interface Slide {
  id: string;
  title: string;
  body: string;
  notes: string;
  layout: "title" | "content" | "section" | "blank" | "two-column" | "chart";
  image: string | null;
  /** Image position/size as % of slide box (0–100). */
  imageX?: number;
  imageY?: number;
  imageW?: number;
  imageH?: number;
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
    title: "Welcome",
    body: "Click to edit text.\n\n• Slides, themes, transitions, animations\n• Images and notes\n• Present in the browser — no download",
    notes: "Keep the intro short",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "appear",
    chart: null,
  },
  {
    id: "2",
    title: "What you can do",
    body: "Home · Insert · Design · Transitions · Animations\n\nOpen a link. Present. Slides that stick.",
    notes: "",
    layout: "content",
    image: null,
    shapes: [],
    transition: "fade",
    animation: "fly-in",
    chart: null,
  },
];
