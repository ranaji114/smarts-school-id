import { CARD_FIELDS, buildFieldValues, type CardSchoolContext, type CardStudentContext } from "./fields";
import {
  CARD_H_MM,
  CARD_H_PORTRAIT,
  CARD_W_MM,
  CARD_W_PORTRAIT,
  type CardTemplate,
  type Palette,
} from "./templates/id-cards";

export type FontKey = "helvetica" | "times";
export type TextAlign = "left" | "center" | "right";

export type LayoutItem =
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; strokeWidth?: number; radius?: number }
  | { kind: "text"; x: number; y: number; w?: number; text: string; size: number; color: string; bold?: boolean; italic?: boolean; align?: TextAlign; font?: FontKey }
  | { kind: "image"; x: number; y: number; w: number; h: number; key?: string | null; url?: string | null; borderColor?: string; borderWidth?: number; label?: "logo" | "photo" }
  | { kind: "qr"; x: number; y: number; size: number; value: string; color?: string };

export interface CardSide {
  widthMm: number;
  heightMm: number;
  background: string;
  items: LayoutItem[];
}

export interface CardOptions {
  fields: string[];
  palette?: Partial<Palette>;
  font?: FontKey;
  orientation?: "landscape" | "portrait";
  customText?: string;
  showQr?: boolean;
  signature?: string;
}

const AVG_CHAR = 0.5;

export function fitText(value: string, widthMm: number, sizeMm: number, font: FontKey = "helvetica"): string {
  const text = (value ?? "").toString().replace(/\s+/g, " ").trim();
  if (!text) return "";
  const factor = font === "times" ? 0.46 : AVG_CHAR;
  const perChar = sizeMm * factor;
  const maxChars = Math.max(3, Math.floor(widthMm / perChar));
  if (text.length <= maxChars) return text;
  return text.slice(0, Math.max(1, maxChars - 3)).trimEnd() + "...";
}

export function wrapText(value: string, widthMm: number, sizeMm: number, maxLines = 3, font: FontKey = "helvetica"): string[] {
  const words = (value ?? "").toString().replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const factor = font === "times" ? 0.46 : AVG_CHAR;
  const maxChars = Math.max(6, Math.floor(widthMm / (sizeMm * factor)));
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  return lines.slice(0, maxLines);
}

function labelOf(key: string): string {
  return CARD_FIELDS.find((f) => f.key === key)?.label ?? key;
}

interface BuildContext {
  template: CardTemplate;
  palette: Palette;
  font: FontKey;
  school: CardSchoolContext;
  student: CardStudentContext;
  values: Record<string, string>;
  opts: CardOptions;
  W: number;
  H: number;
}

function t(
  x: number,
  y: number,
  text: string,
  size: number,
  color: string,
  extra: Partial<Extract<LayoutItem, { kind: "text" }>> = {},
): LayoutItem {
  return { kind: "text", x, y, text, size, color, ...extra };
}

function box(
  x: number,
  y: number,
  w: number,
  h: number,
  fill?: string,
  extra: Partial<Extract<LayoutItem, { kind: "rect" }>> = {},
): LayoutItem {
  return { kind: "rect", x, y, w, h, fill, ...extra };
}

function photoItem(ctx: BuildContext, x: number, y: number, w: number, h: number): LayoutItem[] {
  const items: LayoutItem[] = [];
  if (ctx.student.photoUrl || ctx.student.photoKey) {
    items.push({
      kind: "image",
      x, y, w, h,
      key: ctx.student.photoKey,
      url: ctx.student.photoUrl,
      borderColor: ctx.palette.accent,
      borderWidth: 0.4,
      label: "photo",
    });
  } else {
    items.push(box(x, y, w, h, "#e8eef8", { stroke: ctx.palette.accent, strokeWidth: 0.3 }));
    const initials = (ctx.student.fullName || "?")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("");
    items.push(t(x, y + h / 2 - 3, initials || "?", Math.min(w, h) * 0.35, "#9fb2cd", {
      bold: true,
      align: "center",
      w,
      font: ctx.font,
    }));
  }
  return items;
}

function logoItem(ctx: BuildContext, x: number, y: number, size: number): LayoutItem[] {
  if (!ctx.school.logoUrl && !ctx.school.logoKey) return [];
  return [{ kind: "image", x, y, w: size, h: size, key: ctx.school.logoKey, url: ctx.school.logoUrl, label: "logo" }];
}

/** Enabled data rows for the card body (name and class are rendered as headline). */
function bodyFields(ctx: BuildContext): { key: string; label: string; value: string }[] {
  const enabled = ctx.opts.fields ?? [];
  return enabled
    .filter((k) => k !== "name" && k !== "class")
    .map((key) => ({ key, label: labelOf(key), value: ctx.values[key] ?? "" }))
    .filter((f) => f.value);
}

function fieldColumns(
  ctx: BuildContext,
  fields: { label: string; value: string }[],
  o: { x: number; y: number; colWidth: number; gap: number; rows: number; step: number; labelSize?: number; valueSize?: number; cols?: number },
): LayoutItem[] {
  const items: LayoutItem[] = [];
  const labelSize = o.labelSize ?? 1.7;
  const valueSize = o.valueSize ?? 2.4;
  const cols = o.cols ?? 2;
  const max = cols * o.rows;
  fields.slice(0, max).forEach((f, i) => {
    const col = Math.floor(i / o.rows);
    const row = i % o.rows;
    const x = o.x + col * (o.colWidth + o.gap);
    const y = o.y + row * o.step;
    items.push(t(x, y, fitText(f.label, o.colWidth, labelSize, ctx.font), labelSize, ctx.palette.muted, { font: ctx.font }));
    items.push(
      t(x, y + labelSize + 0.55, fitText(f.value, o.colWidth, valueSize, ctx.font), valueSize, ctx.palette.text, {
        bold: true,
        font: ctx.font,
      }),
    );
  });
  return items;
}

function headline(ctx: BuildContext, x: number, y: number, w: number, center = false) {
  const items: LayoutItem[] = [];
  const align: TextAlign = center ? "center" : "left";
  items.push(
    t(x, y, fitText(ctx.student.fullName, w, 3.2, ctx.font), 3.2, ctx.palette.text, {
      bold: true, w, align, font: ctx.font,
    }),
  );
  const classEnabled = (ctx.opts.fields ?? []).includes("class");
  const subtitle = classEnabled ? ctx.values.class : "";
  if (subtitle) {
    items.push(
      t(x, y + 4.4, fitText(subtitle, w, 2.1, ctx.font), 2.1, ctx.palette.muted, { w, align, font: ctx.font }),
    );
  }
  return items;
}

function footer(ctx: BuildContext, text: string, opts: { y?: number } = {}): LayoutItem[] {
  const { W, H } = ctx;
  const bandH = 6.4;
  const y = opts.y ?? H - bandH;
  return [
    box(0, y, W, bandH, ctx.palette.header),
    t(0, y + 2.1, fitText(text, W - 8, 1.85, ctx.font), 1.85, ctx.palette.headerText, {
      w: W, align: "center", font: ctx.font,
    }),
  ];
}

function schoolLine(ctx: BuildContext): string {
  const bits = [ctx.school.phone, ctx.values.session].filter((v) => v && v !== "—");
  return bits.join("  •  ");
}

export function layoutIdCardFront(
  template: CardTemplate,
  school: CardSchoolContext,
  student: CardStudentContext,
  opts: CardOptions,
): CardSide {
  const palette: Palette = { ...template.palette, ...(opts.palette ?? {}) };
  const font: FontKey = opts.font ?? template.font;
  const values = buildFieldValues(school, student);
  const isPortrait = (opts.orientation ?? template.orientation) === "portrait";
  const W = isPortrait ? CARD_W_PORTRAIT : CARD_W_MM;
  const H = isPortrait ? CARD_H_PORTRAIT : CARD_H_MM;
  const ctx: BuildContext = { template, palette, font, school, student, values, opts, W, H };
  const fields = bodyFields(ctx);
  const items: LayoutItem[] = [];
  const variant = template.variant;
  const schoolName = school.name || "School Name";
  const address = school.address || "";

  const logoAndHeader = (h: number) => {
    items.push(box(0, 0, W, h, palette.header));
    items.push(...logoItem(ctx, 3.2, h / 2 - 3.7, 7.4));
    items.push(
      t(12.4, 2.4, fitText(schoolName, W - 17, 2.9, font), 2.9, palette.headerText, { bold: true, font }),
    );
    items.push(t(12.4, 7, fitText(address, W - 17, 1.7, font), 1.7, palette.headerText, { font }));
  };

  if (variant === "band-right") {
    items.push(box(0, 0, W, H, palette.bg));
    logoAndHeader(12.2);
    items.push(box(0, 12.2, W, 0.8, palette.accent));
    items.push(box(65.8, 13.6, 16.2, 2.6, palette.accent, { radius: 0.6 }));
    items.push(t(65.8, 14.2, "STUDENT ID", 1.35, palette.headerText, { bold: true, w: 16.2, align: "center", font }));
    items.push(...headline(ctx, 4, 15.4, 58));
    items.push(box(4, 23.0, 10, 0.7, palette.accent));
    items.push(...fieldColumns(ctx, fields, { x: 4, y: 25.4, colWidth: 26.5, gap: 4.4, rows: 3, step: 4.9 }));
    items.push(...photoItem(ctx, 65.8, 17.0, 16.2, 18.8));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 69.0, y: 36.8, size: 9.6, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...footer(ctx, schoolLine(ctx)));
  } else if (variant === "band-left") {
    items.push(box(0, 0, W, H, palette.bg));
    logoAndHeader(12.2);
    items.push(box(0, 12.2, W, 0.8, palette.accent));
    items.push(box(4, 13.6, 16.2, 2.6, palette.accent, { radius: 0.6 }));
    items.push(t(4, 14.2, "STUDENT ID", 1.35, palette.headerText, { bold: true, w: 16.2, align: "center", font }));
    items.push(...photoItem(ctx, 4, 17.0, 16.2, 18.8));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 7.3, y: 36.8, size: 9.6, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...headline(ctx, 23.6, 15.4, 58));
    items.push(box(23.6, 23.0, 10, 0.7, palette.accent));
    items.push(...fieldColumns(ctx, fields, { x: 23.6, y: 25.4, colWidth: 26, gap: 4.6, rows: 3, step: 4.9 }));
    items.push(...footer(ctx, schoolLine(ctx)));
  } else if (variant === "split") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, 30, H, palette.header));
    items.push(...logoItem(ctx, 4, 3.4, 7));
    items.push(...photoItem(ctx, 4.6, 13.4, 20.8, 23.6));
    items.push(t(3, 39.6, fitText(student.fullName, 24, 2.6, font), 2.6, palette.headerText, { bold: true, w: 24, font }));
    items.push(t(3, 43.8, fitText(values.class || "", 24, 1.85, font), 1.85, palette.headerText, { w: 24, font }));
    items.push(box(3, 47.4, 8, 0.6, palette.accent));
    items.push(t(33, 4, fitText(schoolName, 48.6, 2.8, font), 2.8, palette.text, { bold: true, font }));
    items.push(t(33, 8.3, fitText(address, 48.6, 1.65, font), 1.65, palette.muted, { font }));
    items.push(box(33, 11.4, 48.6, 0.3, palette.line));
    items.push(...fieldColumns(ctx, fields, { x: 33, y: 14.0, colWidth: opts.showQr ? 35 : 48, gap: 0, rows: 6, step: 4.95, cols: 1 }));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 70.5, y: 36.2, size: 11, value: qrPayload(school, student), color: palette.text });
    }
    items.push(t(33, 48.6, fitText(schoolLine(ctx), 48.6, 1.65, font), 1.65, palette.muted, { font }));
  } else if (variant === "minimal") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, 2.6, H, palette.accent));
    items.push(t(6, 3.6, fitText(schoolName, 44, 2.9, font), 2.9, palette.text, { bold: true, font }));
    items.push(t(6, 7.9, fitText(address, 44, 1.6, font), 1.6, palette.muted, { font }));
    items.push(...logoItem(ctx, 70, 3, 11));
    items.push(box(6, 11.8, 72, 0.25, palette.line));
    items.push(...photoItem(ctx, 64.6, 15.4, 16.8, 20.4));
    items.push(...headline(ctx, 6, 14.2, 54));
    items.push(...fieldColumns(ctx, fields, { x: 6, y: 22.8, colWidth: 26.4, gap: 4.6, rows: 3, step: 4.9 }));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 66.7, y: 37.8, size: 12.2, value: qrPayload(school, student), color: palette.text });
    }
    items.push(t(6, 48.6, fitText(schoolLine(ctx), 55, 1.7, font), 1.7, palette.muted, { font }));
  } else if (variant === "frame") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(2, 2, W - 4, H - 4, undefined, { stroke: palette.accent, strokeWidth: 0.5, radius: 1.2 }));
    items.push(box(2, 2, W - 4, 10.8, palette.header));
    items.push(...logoItem(ctx, 4, 3.3, 7.2));
    items.push(t(12.6, 3.5, fitText(schoolName, 50, 2.7, font), 2.7, palette.headerText, { bold: true, font }));
    items.push(t(12.6, 7.7, fitText(address, 50, 1.55, font), 1.55, palette.headerText, { font }));
    items.push(...photoItem(ctx, 64.8, 15.4, 16.4, 20));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 68.2, y: 36.8, size: 9.6, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...headline(ctx, 5, 15.0, 58));
    items.push(...fieldColumns(ctx, fields, { x: 5, y: 23.0, colWidth: 26, gap: 4, rows: 3, step: 4.85 }));
    items.push(t(5, 47.4, fitText(schoolLine(ctx), 56, 1.6, font), 1.6, palette.muted, { font }));
  } else if (variant === "stripe") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, W, 10.6, palette.header));
    items.push(box(0, 10.6, W, 1.1, palette.accent));
    items.push(...logoItem(ctx, 3, 2.4, 6.6));
    items.push(t(11.2, 2.6, fitText(schoolName, 46, 2.8, font), 2.8, palette.headerText, { bold: true, font }));
    items.push(t(11.2, 6.9, fitText(address, 46, 1.55, font), 1.55, palette.headerText, { font }));
    items.push(...photoItem(ctx, 65, 15.0, 16.6, 20));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 68.5, y: 36.4, size: 9.6, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...headline(ctx, 4, 14.8, 58));
    items.push(...fieldColumns(ctx, fields, { x: 4, y: 22.8, colWidth: 27, gap: 4.2, rows: 3, step: 4.9 }));
    items.push(...footer(ctx, schoolLine(ctx), { y: H - 4.6 }));
  } else if (variant === "badge-top") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, W, 13.6, palette.header));
    items.push(box(0, 13.6, W, 0.9, palette.accent));
    items.push(...logoItem(ctx, 4, 2.6, 8.4));
    items.push(t(14, 2.6, fitText(schoolName, W - 18, 2.85, font), 2.85, palette.headerText, { bold: true, font }));
    items.push(t(14, 6.8, fitText(address, W - 18, 1.6, font), 1.6, palette.headerText, { font }));
    items.push(t(14, 9.8, "STUDENT IDENTITY CARD", 1.55, palette.accent, { bold: true, font }));
    items.push(...photoItem(ctx, 4.5, 17, 17, 20.5));
    items.push(...headline(ctx, 24.5, 17, 57));
    items.push(box(24.5, 24.5, 14, 0.55, palette.accent));
    items.push(...fieldColumns(ctx, fields, { x: 24.5, y: 26.6, colWidth: 26.5, gap: 4, rows: 3, step: 4.9 }));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 8.2, y: 38.4, size: 9.2, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...footer(ctx, schoolLine(ctx), { y: H - 5.2 }));
  } else if (variant === "modern-card") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, 3.2, H, palette.header));
    items.push(box(3.2, 0, W - 3.2, 11.4, palette.header));
    items.push(...logoItem(ctx, 5.2, 2.1, 7.2));
    items.push(t(14, 2.4, fitText(schoolName, W - 18, 2.75, font), 2.75, palette.headerText, { bold: true, font }));
    items.push(t(14, 6.7, fitText(address, W - 18, 1.55, font), 1.55, palette.headerText, { font }));
    items.push(box(3.2, 11.4, W - 3.2, 0.9, palette.accent));
    items.push(...headline(ctx, 6.5, 15.0, 54));
    items.push(...fieldColumns(ctx, fields, { x: 6.5, y: 23.2, colWidth: 26, gap: 4.2, rows: 3, step: 4.9 }));
    items.push(...photoItem(ctx, 64.8, 15.2, 16.8, 20.2));
    if (opts.showQr) {
      items.push({ kind: "qr", x: 68.4, y: 36.8, size: 9.6, value: qrPayload(school, student), color: palette.text });
    }
    items.push(box(3.2, H - 5.4, W - 3.2, 5.4, palette.line));
    items.push(t(6.5, H - 3.5, fitText(schoolLine(ctx), W - 12, 1.65, font), 1.65, palette.text, { font }));
  } else if (variant === "portrait-band") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, W, 19.5, palette.header));
    items.push(box(0, 19.5, W, 0.8, palette.accent));
    items.push(...logoItem(ctx, 3.2, 3.4, 10.8));
    items.push(t(15.8, 4.4, fitText(schoolName, 34, 2.35, font), 2.35, palette.headerText, { bold: true, font }));
    items.push(t(15.8, 8.8, fitText(address, 34, 1.4, font), 1.4, palette.headerText, { font }));
    items.push(t(15.8, 13.8, "STUDENT IDENTITY CARD", 1.35, palette.accent, { bold: true, font }));
    items.push(...photoItem(ctx, 14.4, 22.8, 25, 28.4));
    items.push(...headline(ctx, 3, 53.8, 47.6, true));
    items.push(box(19.5, 61.8, 14.98, 0.6, palette.accent));
    items.push(...fieldColumns(ctx, fields, { x: 5, y: 64.4, colWidth: 43.6, gap: 0, rows: 3, step: 4.6, cols: 1, labelSize: 1.6, valueSize: 2.2 }));
    if (opts.showQr && fields.length <= 2) {
      items.push({ kind: "qr", x: 37, y: 65, size: 11, value: qrPayload(school, student), color: palette.text });
    }
    items.push(...footer(ctx, schoolLine(ctx), { y: H - 5.2 }));
  } else if (variant === "portrait-crest") {
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(2, 2, W - 4, H - 4, undefined, { stroke: palette.accent, strokeWidth: 0.45, radius: 1.2 }));
    items.push(box(2, 2, W - 4, 17, palette.header));
    items.push(...logoItem(ctx, W / 2 - 4.2, 3.2, 8.4));
    items.push(t(4, 12.6, fitText(schoolName, W - 8, 2.2, font), 2.2, palette.headerText, { bold: true, w: W - 8, align: "center", font }));
    items.push(...photoItem(ctx, 14.9, 22, 24, 27.6));
    items.push(...headline(ctx, 3, 52.6, 47.6, true));
    items.push(box(16, 60.4, W - 32, 0.55, palette.accent));
    items.push(...fieldColumns(ctx, fields, { x: 5.5, y: 63.0, colWidth: 42.6, gap: 0, rows: 3, step: 4.6, cols: 1, labelSize: 1.6, valueSize: 2.2 }));
    items.push(...footer(ctx, schoolLine(ctx), { y: H - 6.4 }));
  } else {
    // portrait-side
    items.push(box(0, 0, W, H, palette.bg));
    items.push(box(0, 0, W, 9.2, palette.header));
    items.push(...logoItem(ctx, 2.4, 2, 5.2));
    items.push(t(8.8, 2.7, fitText(schoolName, 40, 2.1, font), 2.1, palette.headerText, { bold: true, font }));
    items.push(...photoItem(ctx, 4.6, 12.4, 16.6, 20));
    items.push(t(23, 12.8, fitText(student.fullName, 28.4, 2.7, font), 2.7, palette.text, { bold: true, w: 28, font }));
    items.push(t(23, 17.2, fitText(values.class || "", 28.4, 1.8, font), 1.8, palette.muted, { w: 28, font }));
    items.push(...fieldColumns(ctx, fields, { x: 23, y: 21, colWidth: 28, gap: 0, rows: 3, step: 4.15, cols: 1, labelSize: 1.5, valueSize: 2.05 }));
    items.push(box(4, 35.4, 10, 0.6, palette.accent));
    items.push(...fieldColumns(ctx, fields.slice(3), { x: 4.6, y: 38.4, colWidth: 44, gap: 0, rows: 6, step: 4.7, cols: 1, labelSize: 1.6, valueSize: 2.2 }));
    items.push(...footer(ctx, schoolLine(ctx), { y: H - 6.4 }));
  }

  return { widthMm: W, heightMm: H, background: palette.bg, items };
}

export function layoutIdCardBack(
  template: CardTemplate,
  school: CardSchoolContext,
  student: CardStudentContext,
  opts: CardOptions,
): CardSide {
  const palette: Palette = { ...template.palette, ...(opts.palette ?? {}) };
  const font: FontKey = opts.font ?? template.font;
  const values = buildFieldValues(school, student);
  const isPortrait = (opts.orientation ?? template.orientation) === "portrait";
  const W = isPortrait ? CARD_W_PORTRAIT : CARD_W_MM;
  const H = isPortrait ? CARD_H_PORTRAIT : CARD_H_MM;
  const items: LayoutItem[] = [];
  items.push(box(0, 0, W, H, palette.bg));
  const headerH = isPortrait ? 11 : 9.5;
  items.push(box(0, 0, W, headerH, palette.header));
  if (!isPortrait) {
    items.push(
      t(4, 3.1, fitText(school.name || "School", W - 8, 2.4, font), 2.4, palette.headerText, { bold: true, w: W - 8, align: "center", font }),
    );
  } else {
    items.push(
      t(4, 3.7, fitText(school.name || "School", W - 8, 2.2, font), 2.2, palette.headerText, { bold: true, w: W - 8, align: "center", font }),
    );
  }

  const rules = [
    "This identity card is the property of the school.",
    "It must be carried at all times during school hours.",
    "Loss or damage must be reported to the office immediately.",
    "The card is non-transferable and valid only for the named student.",
  ];
  const custom = (opts.customText || "").trim();

  if (!isPortrait) {
    items.push(t(4, 12.6, "IDENTITY CARD", 2.3, palette.accent, { bold: true, font }));
    items.push(t(4, 16.4, "Terms of use", 1.9, palette.text, { bold: true, font }));
    rules.forEach((rule, i) => {
      items.push(t(4, 19.4 + i * 3.3, fitText(`${i + 1}. ${rule}`, 57, 1.65, font), 1.65, palette.muted, { font }));
    });
    if (custom) {
      items.push(t(4, 33.4, fitText(custom, 57, 1.7, font), 1.7, palette.text, { font }));
    }
    items.push({ kind: "qr", x: 4.5, y: H - 19.5, size: 11.5, value: qrPayload(school, student), color: palette.text });
    const contactLines = [
      fitText(school.address || "", 46, 1.6, font),
      fitText([school.phone, school.email].filter(Boolean).join("  |  "), 46, 1.6, font),
      fitText(values.session !== "—" ? `Session: ${values.session}` : "", 46, 1.6, font),
    ].filter(Boolean);
    contactLines.forEach((line, i) => {
      items.push(t(19, H - 18 + i * 3, line, 1.6, palette.muted, { font }));
    });
    items.push(box(W - 29, H - 11.5, 24, 0.3, palette.text));
    items.push(t(W - 29, H - 9.2, fitText(opts.signature || "Principal", 24, 1.55, font), 1.55, palette.muted, { w: 24, align: "center", font }));
    items.push(box(0, H - 1.4, W, 1.4, palette.accent));
  } else {
    items.push(t(4, 15.8, "IDENTITY CARD", 2.2, palette.accent, { bold: true, font }));
    items.push(t(4, 19.8, "Terms of use", 1.9, palette.text, { bold: true, font }));
    rules.forEach((rule, i) => {
      items.push(t(4, 23.4 + i * 4.2, fitText(`${i + 1}. ${rule}`, 44, 1.7, font), 1.7, palette.muted, { font }));
    });
    if (custom) {
      items.push(t(4, 41.4, fitText(custom, 44, 1.7, font), 1.7, palette.text, { font }));
    }
    items.push({ kind: "qr", x: 4.5, y: H - 26, size: 13, value: qrPayload(school, student), color: palette.text });
    const contact = [
      fitText(school.address || "", 28, 1.6, font),
      fitText([school.phone, school.email].filter(Boolean).join("  |  "), 28, 1.6, font),
    ].filter(Boolean);
    contact.forEach((line, i) => {
      items.push(t(21, H - 24 + i * 3.2, line, 1.6, palette.muted, { font }));
    });
    items.push(box(21, H - 14, 25, 0.3, palette.text));
    items.push(t(21, H - 11.6, fitText(opts.signature || "Principal", 25, 1.5, font), 1.5, palette.muted, { w: 25, align: "center", font }));
    items.push(box(0, H - 1.4, W, 1.4, palette.accent));
  }

  return { widthMm: W, heightMm: H, background: palette.bg, items };
}

export function qrPayload(school: CardSchoolContext, student: CardStudentContext): string {
  const parts = [
    student.fullName,
    student.admissionNo ? `ADM:${student.admissionNo}` : "",
    [student.className, student.section].filter(Boolean).join("-"),
    student.rollNo ? `ROLL:${student.rollNo}` : "",
    school.name,
  ].filter(Boolean);
  return parts.join(" | ");
}

/* ---------------------------------- Admit --------------------------------- */

export interface AdmitContext {
  examName: string;
  session?: string | null;
  className?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  centre?: string | null;
  instructions?: string | null;
  subjects: { subject: string; exam_date?: string | null; start_time?: string | null; end_time?: string | null }[];
}

export interface AdmitPaletteLike {
  bg: string; header: string; headerText: string; text: string; muted: string; accent: string; line: string;
}

export const ADMIT_W_MM = 148;
export const ADMIT_H_MM = 210;

export function layoutAdmitCard(
  palette: AdmitPaletteLike,
  font: FontKey,
  variant: "band" | "frame" | "minimal",
  school: CardSchoolContext,
  student: CardStudentContext,
  exam: AdmitContext,
): CardSide {
  const W = ADMIT_W_MM;
  const H = ADMIT_H_MM;
  const values = buildFieldValues(school, student);
  const items: LayoutItem[] = [];
  items.push(box(0, 0, W, H, palette.bg));
  if (variant === "frame") {
    items.push(box(3, 3, W - 6, H - 6, undefined, { stroke: palette.accent, strokeWidth: 0.6 }));
  }
  // Header
  items.push(...logoItemUnsafe(ctxFrom(school, student, font), 9, 8, 17));
  items.push(t(29, 9, fitText(school.name || "School Name", 108, 4.8, font), 4.8, palette.text, { bold: true, font }));
  items.push(t(29, 16.5, fitText(school.address || "", 108, 2.4, font), 2.4, palette.muted, { font }));
  items.push(t(29, 20.6, fitText([school.affiliationNo ? `Affiliation No: ${school.affiliationNo}` : "", school.phone ? `Phone: ${school.phone}` : ""].filter(Boolean).join("   "), 108, 2.1, font), 2.1, palette.muted, { font }));

  // Title band
  items.push(box(8, 29, W - 16, 12, palette.header));
  items.push(t(8, 32.6, "EXAMINATION ADMIT CARD", 4.6, palette.headerText, { bold: true, w: W - 16, align: "center", font }));

  // Photo
  items.push(...photoItemUnsafe(ctxFrom(school, student, font, palette), W - 39, 45, 28, 33));

  // Student details
  const gridRows: [string, string][] = [
    ["Student Name", values.name],
    ["Father's Name", values.father],
    ["Class & Section", values.class],
    ["Roll Number", values.roll],
    ["Admission No", values.admission],
    ["Date of Birth", values.dob],
  ];
  gridRows.forEach(([label, value], i) => {
    const y = 45 + i * 6.4;
    items.push(t(10, y, label, 2.2, palette.muted, { font }));
    items.push(t(10, y + 2.6, fitText(value, 58, 2.7, font), 2.7, palette.text, { bold: true, font }));
  });

  // Exam summary
  items.push(box(10, 85.5, W - 20, 0.3, palette.line));
  items.push(t(10, 88, "Examination", 2.2, palette.muted, { font }));
  items.push(t(10, 90.6, fitText(exam.examName, 74, 2.9, font), 2.9, palette.text, { bold: true, font }));
  items.push(t(10, 96.4, fitText([exam.session ? `Session: ${exam.session}` : "", exam.centre ? `Centre: ${exam.centre}` : ""].filter(Boolean).join("    "), 120, 2.3, font), 2.3, palette.muted, { font }));

  // Subjects table
  items.push(t(10, 103, "Examination Schedule", 3.1, palette.text, { bold: true, font }));
  const tableY = 107.5;
  const colX = [10, 82, 112];
  const colW = [70, 28, 26];
  items.push(box(10, tableY, W - 20, 8, palette.header));
  ["Subject", "Date", "Timing"].forEach((label, i) => {
    items.push(t(colX[i], tableY + 2.4, label, 2.3, palette.headerText, { bold: true, font }));
  });
  const rows = exam.subjects.slice(0, 8);
  if (rows.length === 0) {
    items.push(t(10, tableY + 11, "No subjects scheduled yet.", 2.3, palette.muted, { font }));
  }
  rows.forEach((row, i) => {
    const y = tableY + 8 + i * 7.6;
    if (i % 2 === 0) items.push(box(10, y, W - 20, 7.6, "#f8fafc"));
    items.push(t(colX[0] + 2, y + 2.4, fitText(row.subject, colW[0] - 4, 2.35, font), 2.35, palette.text, { font }));
    items.push(t(colX[1], y + 2.4, fitText(row.exam_date || "—", colW[1], 2.3, font), 2.3, palette.text, { font }));
    items.push(
      t(colX[2], y + 2.4, fitText([row.start_time, row.end_time].filter(Boolean).join(" - ") || "—", colW[2] + 8, 2.3, font), 2.3, palette.text, { font }),
    );
  });
  items.push(box(10, tableY + 8 + Math.max(rows.length, 1) * 7.6, W - 20, 0.3, palette.line));

  // Instructions
  const instructionsY = tableY + 12 + Math.max(rows.length, 1) * 7.6;
  items.push(t(10, instructionsY, "General Instructions", 2.8, palette.text, { bold: true, font }));
  const defaultInstructions =
    "Carry this admit card to the examination hall. Reach the centre at least 30 minutes before the examination begins.";
  const instructionLines = wrapText(exam.instructions || defaultInstructions, W - 21, 2.2, 3, font);
  instructionLines.forEach((line, i) => {
    items.push(t(10, instructionsY + 4.6 + i * 4.1, `•  ${line}`, 2.2, palette.muted, { font }));
  });

  // Signatures
  const sigY = H - 20;
  items.push(box(12, sigY + 6, 38, 0.3, palette.text));
  items.push(t(12, sigY + 8.6, fitText(exam.instructions ? "Class Teacher" : "Class Teacher", 38, 2.1, font), 2.1, palette.muted, { w: 38, align: "center", font }));
  items.push(box(W - 50, sigY + 6, 38, 0.3, palette.text));
  items.push(t(W - 50, sigY + 8.6, fitText(values.principal !== "—" ? values.principal : "Principal", 38, 2.1, font), 2.1, palette.muted, { w: 38, align: "center", font }));
  items.push(t(0, H - 7, `Generated by SmartID School  •  ${exam.examName}`, 2.1, palette.muted, { w: W, align: "center", font }));

  return { widthMm: W, heightMm: H, background: palette.bg, items };
}

function ctxFrom(school: CardSchoolContext, student: CardStudentContext, font: FontKey, palette?: AdmitPaletteLike): BuildContext {
  return {
    template: {} as CardTemplate,
    palette: (palette ?? {
      bg: "#ffffff", header: "#1d4ed8", headerText: "#ffffff", text: "#0f172a",
      muted: "#64748b", accent: "#2563eb", line: "#e2e8f0",
    }) as Palette,
    font,
    school,
    student,
    values: buildFieldValues(school, student),
    opts: { fields: [] },
    W: 0,
    H: 0,
  };
}

function logoItemUnsafe(ctx: BuildContext, x: number, y: number, size: number): LayoutItem[] {
  if (!ctx.school.logoUrl && !ctx.school.logoKey) return [];
  return [{ kind: "image", x, y, w: size, h: size, key: ctx.school.logoKey, url: ctx.school.logoUrl, label: "logo" }];
}

function photoItemUnsafe(ctx: BuildContext, x: number, y: number, w: number, h: number): LayoutItem[] {
  if (ctx.student.photoUrl || ctx.student.photoKey) {
    return [{ kind: "image", x, y, w, h, key: ctx.student.photoKey, url: ctx.student.photoUrl, borderColor: ctx.palette.accent, borderWidth: 0.5, label: "photo" }];
  }
  return [box(x, y, w, h, "#e8eef8", { stroke: ctx.palette.accent, strokeWidth: 0.4 })];
}

/* ------------------------------ Custom layout ----------------------------- */

export interface CustomElement {
  id: string;
  type: "text" | "field" | "rect" | "image" | "photo" | "logo" | "qr";
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  field?: string;
  size?: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  align?: TextAlign;
  font?: FontKey;
  fill?: string;
  radius?: number;
  imageUrl?: string;
  imageKey?: string | null;
}

export interface CustomLayoutJson {
  orientation: "landscape" | "portrait";
  background: string;
  elements: CustomElement[];
}

export function layoutCustom(
  layout: CustomLayoutJson,
  school: CardSchoolContext,
  student: CardStudentContext,
): CardSide {
  const W = layout.orientation === "portrait" ? CARD_W_PORTRAIT : CARD_W_MM;
  const H = layout.orientation === "portrait" ? CARD_H_PORTRAIT : CARD_H_MM;
  const values = buildFieldValues(school, student);
  const items: LayoutItem[] = [];
  for (const el of layout.elements) {
    if (el.type === "rect") {
      items.push({ kind: "rect", x: el.x, y: el.y, w: el.w, h: el.h, fill: el.fill ?? "#e2e8f0", radius: el.radius });
    } else if (el.type === "text" || el.type === "field") {
      const raw = el.type === "text" ? el.text ?? "" : values[el.field ?? "name"] ?? "";
      if (!raw) continue;
      items.push({
        kind: "text",
        x: el.x,
        y: el.y,
        w: el.w,
        text: raw,
        size: el.size ?? 3,
        color: el.color ?? "#0f172a",
        bold: el.bold,
        italic: el.italic,
        align: el.align ?? "left",
        font: el.font ?? "helvetica",
      });
    } else if (el.type === "logo") {
      if (school.logoUrl || school.logoKey) {
        items.push({ kind: "image", x: el.x, y: el.y, w: el.w, h: el.h, key: school.logoKey, url: school.logoUrl, label: "logo" });
      }
    } else if (el.type === "photo") {
      if (student.photoUrl || student.photoKey) {
        items.push({ kind: "image", x: el.x, y: el.y, w: el.w, h: el.h, key: student.photoKey, url: student.photoUrl, label: "photo", borderColor: "#cbd5e1", borderWidth: 0.3 });
      } else {
        items.push({ kind: "rect", x: el.x, y: el.y, w: el.w, h: el.h, fill: "#e8eef8" });
      }
    } else if (el.type === "image") {
      if (el.imageUrl) {
        items.push({ kind: "image", x: el.x, y: el.y, w: el.w, h: el.h, key: el.imageKey, url: el.imageUrl });
      }
    } else if (el.type === "qr") {
      items.push({ kind: "qr", x: el.x, y: el.y, size: el.w, value: qrPayload(school, student), color: el.color ?? "#0f172a" });
    }
  }
  return { widthMm: W, heightMm: H, background: layout.background || "#ffffff", items };
}

export function emptyCustomLayout(): CustomLayoutJson {
  return {
    orientation: "landscape",
    background: "#ffffff",
    elements: [],
  };
}
