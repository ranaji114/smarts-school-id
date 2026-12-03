export interface Palette {
  bg: string;
  header: string;
  headerText: string;
  text: string;
  muted: string;
  accent: string;
  line: string;
}

export type Orientation = "landscape" | "portrait";

export type LayoutVariant =
  | "band-right"
  | "band-left"
  | "split"
  | "minimal"
  | "frame"
  | "stripe"
  | "badge-top"
  | "modern-card"
  | "portrait-band"
  | "portrait-side"
  | "portrait-crest";

export type TemplateFont = "helvetica" | "times";

export interface CardTemplate {
  id: string;
  name: string;
  category: string;
  orientation: Orientation;
  variant: LayoutVariant;
  palette: Palette;
  font: TemplateFont;
  back: "rules" | "contact";
}

export const CARD_W_MM = 85.6;
export const CARD_H_MM = 53.98;
export const CARD_W_PORTRAIT = 53.98;
export const CARD_H_PORTRAIT = 85.6;

function tpl(
  id: string,
  name: string,
  category: string,
  variant: LayoutVariant,
  palette: Partial<Palette>,
  font: TemplateFont = "helvetica",
  back: "rules" | "contact" = "rules",
): CardTemplate {
  const base: Palette = {
    bg: "#ffffff",
    header: "#1d4ed8",
    headerText: "#ffffff",
    text: "#0f172a",
    muted: "#64748b",
    accent: "#2563eb",
    line: "#e2e8f0",
  };
  return {
    id,
    name,
    category,
    variant,
    orientation: variant.startsWith("portrait") ? "portrait" : "landscape",
    palette: { ...base, ...palette },
    font,
    back,
  };
}

/**
 * Built-in ID card template library - 20 professional designs.
 * Each has its own layout variant, colour scheme and typography.
 */
export const ID_CARD_TEMPLATES: CardTemplate[] = [
  tpl("modern-blue", "Modern Blue", "Modern", "band-right", {
    header: "#1d4ed8",
    accent: "#2563eb",
  }),
  tpl("minimal-white", "Minimal White", "Minimal", "minimal", {
    header: "#ffffff",
    headerText: "#0f172a",
    accent: "#0ea5e9",
    muted: "#64748b",
    line: "#e2e8f0",
  }),
  tpl("premium-navy", "Premium Navy", "Premium", "band-left", {
    header: "#0b2545",
    accent: "#d4a72c",
    muted: "#5b6b80",
  }),
  tpl("classic-school", "Classic School", "Classic", "frame", {
    header: "#6b1d1d",
    accent: "#b08d57",
    muted: "#6b5a4a",
    line: "#e8dccb",
    bg: "#fffdf8",
  }, "times"),
  tpl("green-education", "Green Education", "Education", "band-right", {
    header: "#166534",
    accent: "#22c55e",
    muted: "#5b6b62",
  }),
  tpl("red-modern", "Red Modern", "Modern", "stripe", {
    header: "#b91c1c",
    accent: "#ef4444",
    muted: "#6b5a5a",
  }),
  tpl("black-premium", "Black Premium", "Premium", "minimal", {
    bg: "#0b0f19",
    header: "#0b0f19",
    headerText: "#f8fafc",
    text: "#f8fafc",
    muted: "#94a3b8",
    accent: "#c8a24a",
    line: "#26303f",
  }),
  tpl("colourful-student", "Colourful Student", "Creative", "split", {
    header: "#7c3aed",
    accent: "#06b6d4",
    muted: "#5b6478",
  }),
  tpl("corporate-style", "Corporate Style", "Corporate", "band-left", {
    header: "#334155",
    accent: "#0ea5e9",
    muted: "#5b6675",
  }),
  tpl("minimal-vertical", "Minimal Vertical", "Portrait", "portrait-band", {
    header: "#ffffff",
    headerText: "#0f172a",
    accent: "#1d4ed8",
    line: "#e2e8f0",
    bg: "#ffffff",
  }),
  tpl("horizontal-id", "Horizontal ID", "Modern", "band-right", {
    header: "#0f766e",
    accent: "#14b8a6",
    muted: "#4d6a64",
  }),
  tpl("vertical-id", "Vertical ID", "Portrait", "portrait-side", {
    header: "#1e3a8a",
    accent: "#60a5fa",
    muted: "#5b6675",
  }),
  tpl("sky-academic", "Sky Academic", "Education", "minimal", {
    header: "#ffffff",
    headerText: "#0f172a",
    accent: "#0284c7",
    line: "#dbeafe",
    bg: "#ffffff",
  }),
  tpl("maroon-heritage", "Maroon Heritage", "Classic", "frame", {
    header: "#7f1d1d",
    accent: "#c99a3f",
    muted: "#6b5a4a",
    line: "#ecdfca",
    bg: "#fffdf8",
  }, "times"),
  tpl("teal-scholar", "Teal Scholar", "Portrait", "portrait-band", {
    header: "#0f766e",
    accent: "#0ea5a4",
    muted: "#4d6a64",
  }),
  tpl("amber-classic", "Amber Classic", "Classic", "split", {
    header: "#b45309",
    accent: "#f59e0b",
    muted: "#6b6250",
    bg: "#fffdf7",
  }),
  tpl("slate-professional", "Slate Professional", "Corporate", "band-left", {
    header: "#1e293b",
    accent: "#94a3b8",
    muted: "#5b6675",
  }),
  tpl("purple-creative", "Purple Creative", "Creative", "stripe", {
    header: "#6d28d9",
    accent: "#a855f7",
    muted: "#5f5b78",
  }),
  tpl("forest-house", "Forest House", "Classic", "frame", {
    header: "#14532d",
    accent: "#a3b18a",
    muted: "#52605a",
    line: "#dfe7dd",
    bg: "#fbfdf9",
  }, "times", "contact"),
  tpl("rose-modern", "Rose Modern", "Portrait", "portrait-side", {
    header: "#9f1239",
    accent: "#fb7185",
    muted: "#6b5a60",
  }),
  tpl("cobalt-crest", "Cobalt Crest", "Modern", "badge-top", {
    header: "#1e40af",
    accent: "#3b82f6",
    muted: "#475569",
  }),
  tpl("emerald-crest", "Emerald Crest", "Academic", "badge-top", {
    header: "#065f46",
    accent: "#10b981",
    muted: "#4b5563",
    bg: "#f9fefb",
  }, "times"),
  tpl("obsidian-edge", "Obsidian Edge", "Executive", "modern-card", {
    header: "#0f172a",
    accent: "#38bdf8",
    muted: "#64748b",
  }),
  tpl("ruby-edge", "Ruby Edge", "Vibrant", "modern-card", {
    header: "#881337",
    accent: "#f43f5e",
    muted: "#6b5a60",
    bg: "#fffbfc",
  }),
  tpl("saffron-heritage", "Saffron Heritage", "Classic", "badge-top", {
    header: "#9a3412",
    accent: "#f97316",
    muted: "#6b5b4f",
    bg: "#fffaf5",
  }, "times", "contact"),
  tpl("indigo-scholar", "Indigo Scholar", "Academic", "modern-card", {
    header: "#312e81",
    accent: "#6366f1",
    muted: "#5b6178",
  }),
  tpl("cyan-wave", "Cyan Wave", "Modern", "stripe", {
    header: "#0e7490",
    accent: "#06b6d4",
    muted: "#4d6770",
  }),
  tpl("bronze-academy", "Bronze Academy", "Classic", "frame", {
    header: "#57534e",
    accent: "#d97706",
    muted: "#645f59",
    bg: "#fafaf9",
  }, "times", "contact"),
  tpl("royal-crest-portrait", "Royal Crest Portrait", "Portrait", "portrait-crest", {
    header: "#1d4ed8",
    accent: "#f59e0b",
    muted: "#5b6b80",
  }),
  tpl("burgundy-crest-portrait", "Burgundy Crest", "Portrait", "portrait-crest", {
    header: "#7f1d1d",
    accent: "#d4a72c",
    muted: "#6b5a5a",
    bg: "#fffdf9",
  }, "times", "contact"),
  tpl("teal-crest-portrait", "Teal Crest Portrait", "Portrait", "portrait-crest", {
    header: "#115e59",
    accent: "#2dd4bf",
    muted: "#4d6a64",
  }),
  tpl("violet-split", "Violet Split", "Creative", "split", {
    header: "#5b21b6",
    accent: "#c084fc",
    muted: "#5b5570",
  }),
  tpl("emerald-vertical", "Emerald Vertical", "Portrait", "portrait-band", {
    header: "#065f46",
    accent: "#10b981",
    muted: "#4b5563",
    bg: "#f9fefb",
  }),
  tpl("navy-gold-vertical", "Navy Gold Vertical", "Portrait", "portrait-crest", {
    header: "#0b2545",
    accent: "#d4a72c",
    muted: "#5b6b80",
  }, "times", "contact"),
  tpl("slate-vertical", "Slate Vertical", "Portrait", "portrait-side", {
    header: "#1e293b",
    accent: "#38bdf8",
    muted: "#5b6675",
  }),
  tpl("indigo-vertical", "Indigo Vertical", "Portrait", "portrait-band", {
    header: "#3730a3",
    accent: "#818cf8",
    muted: "#5b6178",
  }),
  tpl("saffron-vertical", "Saffron Vertical", "Portrait", "portrait-crest", {
    header: "#9a3412",
    accent: "#f59e0b",
    muted: "#6b5b4f",
    bg: "#fffaf5",
  }, "times", "contact"),
  tpl("crimson-vertical", "Crimson Vertical", "Portrait", "portrait-side", {
    header: "#881337",
    accent: "#fb7185",
    muted: "#6b5a60",
    bg: "#fffbfc",
  }),
];

export function getCardTemplate(id: string): CardTemplate | null {
  return ID_CARD_TEMPLATES.find((t) => t.id === id) ?? null;
}

/** Admit card designs (A5 portrait). */
export interface AdmitTemplate {
  id: string;
  name: string;
  category: string;
  palette: Palette;
  variant: "band" | "frame" | "minimal";
  font: TemplateFont;
}

export const ADMIT_CARD_TEMPLATES: AdmitTemplate[] = [
  {
    id: "formal-blue",
    name: "Formal Blue",
    category: "Formal",
    variant: "band",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#1d4ed8", headerText: "#ffffff", text: "#0f172a",
      muted: "#64748b", accent: "#2563eb", line: "#dbe4f3",
    },
  },
  {
    id: "exam-classic",
    name: "Exam Classic",
    category: "Classic",
    variant: "frame",
    font: "times",
    palette: {
      bg: "#fffdf8", header: "#6b1d1d", headerText: "#ffffff", text: "#1f1a15",
      muted: "#6b5a4a", accent: "#b08d57", line: "#e8dccb",
    },
  },
  {
    id: "minimal-exam",
    name: "Minimal Exam",
    category: "Minimal",
    variant: "minimal",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#ffffff", headerText: "#0f172a", text: "#0f172a",
      muted: "#64748b", accent: "#0ea5e9", line: "#e2e8f0",
    },
  },
  {
    id: "navy-exam",
    name: "Navy Examination",
    category: "Formal",
    variant: "band",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#0b2545", headerText: "#ffffff", text: "#0f172a",
      muted: "#5b6b80", accent: "#d4a72c", line: "#dbe4f3",
    },
  },
  {
    id: "green-exam",
    name: "Green Board",
    category: "Education",
    variant: "frame",
    font: "helvetica",
    palette: {
      bg: "#fbfdfb", header: "#166534", headerText: "#ffffff", text: "#0f172a",
      muted: "#5b6b62", accent: "#22c55e", line: "#d9e7dd",
    },
  },
  {
    id: "crimson-exam",
    name: "Crimson Board",
    category: "Formal",
    variant: "frame",
    font: "times",
    palette: {
      bg: "#fffbfb", header: "#991b1b", headerText: "#ffffff", text: "#1f1414",
      muted: "#6b5a5a", accent: "#ef4444", line: "#f0dcdc",
    },
  },
  {
    id: "indigo-scholar-exam",
    name: "Indigo Scholar",
    category: "Academic",
    variant: "band",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#3730a3", headerText: "#ffffff", text: "#0f172a",
      muted: "#5b6178", accent: "#6366f1", line: "#e0e7ff",
    },
  },
  {
    id: "teal-board-exam",
    name: "Teal Board",
    category: "Modern",
    variant: "band",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#0f766e", headerText: "#ffffff", text: "#0f172a",
      muted: "#4d6a64", accent: "#14b8a6", line: "#ccfbf1",
    },
  },
  {
    id: "gold-heritage-exam",
    name: "Gold Heritage",
    category: "Classic",
    variant: "frame",
    font: "times",
    palette: {
      bg: "#fffdf7", header: "#78350f", headerText: "#ffffff", text: "#1c1917",
      muted: "#6b5a4a", accent: "#d97706", line: "#fde68a",
    },
  },
  {
    id: "slate-clean-exam",
    name: "Slate Clean",
    category: "Minimal",
    variant: "minimal",
    font: "helvetica",
    palette: {
      bg: "#ffffff", header: "#ffffff", headerText: "#0f172a", text: "#0f172a",
      muted: "#64748b", accent: "#475569", line: "#e2e8f0",
    },
  },
];

export function getAdmitTemplate(id: string): AdmitTemplate | null {
  return ADMIT_CARD_TEMPLATES.find((t) => t.id === id) ?? null;
}
