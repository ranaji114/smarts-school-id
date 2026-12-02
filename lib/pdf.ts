import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import qrcode from "qrcode-generator";
import type { CardSide, FontKey, LayoutItem } from "./card-layout";

const PT = 72 / 25.4; // points per millimetre
const A4_W = 210;
const A4_H = 297;

export type PdfImageSource = { bytes: Uint8Array; type: "png" | "jpg" };
export type PrintLayout = "single" | "4" | "6" | "8" | "card";

interface Fonts {
  helvetica: PDFFont;
  helveticaBold: PDFFont;
  helveticaOblique: PDFFont;
  times: PDFFont;
  timesBold: PDFFont;
  timesItalic: PDFFont;
}

interface DrawContext {
  page: PDFPage;
  pageW: number;
  pageH: number;
  fonts: Fonts;
  images: Record<string, PDFImage>;
  offsetX: number;
  offsetY: number;
}

function sanitize(text: string): string {
  return (text ?? "")
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\xFF]/g, "?");
}

function hexToRgb(hex: string) {
  const clean = (hex || "#000000").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full.slice(0, 6) || "000000", 16);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

function fontFor(fonts: Fonts, font: FontKey = "helvetica", bold = false, italic = false): PDFFont {
  if (font === "times") {
    if (bold) return fonts.timesBold;
    if (italic) return fonts.timesItalic;
    return fonts.times;
  }
  if (bold) return fonts.helveticaBold;
  if (italic) return fonts.helveticaOblique;
  return fonts.helvetica;
}

/** Draws a card side onto a page at the given top-left offset (in mm). */
export function drawCardSide(ctx: DrawContext, side: CardSide) {
  const { page, fonts, images } = ctx;
  const toPageY = (topMm: number, heightMm: number) => (ctx.pageH - (ctx.offsetY + topMm + heightMm)) * PT;

  for (const item of side.items) {
    if (item.kind === "rect") {
      const x = (ctx.offsetX + item.x) * PT;
      const y = toPageY(item.y, item.h);
      page.drawRectangle({
        x,
        y,
        width: item.w * PT,
        height: item.h * PT,
        color: item.fill ? hexToRgb(item.fill) : undefined,
        borderColor: item.stroke ? hexToRgb(item.stroke) : undefined,
        borderWidth: item.strokeWidth ? item.strokeWidth * PT : undefined,
      });
    } else if (item.kind === "text") {
      const text = sanitize(item.text);
      if (!text) continue;
      const sizePt = item.size * PT;
      const font = fontFor(fonts, item.font, item.bold, item.italic);
      let x = (ctx.offsetX + item.x) * PT;
      const y = (ctx.pageH - (ctx.offsetY + item.y + item.size * 0.8)) * PT;
      if (item.align === "center" || item.align === "right") {
        const width = font.widthOfTextAtSize(text, sizePt);
        const boxW = (item.w ?? 0) * PT;
        x = item.align === "center" ? x + (boxW - width) / 2 : x + boxW - width;
      }
      page.drawText(text, { x, y, size: sizePt, font, color: hexToRgb(item.color) });
    } else if (item.kind === "image") {
      const image = item.key ? images[item.key] : undefined;
      if (!image) continue;
      const x = (ctx.offsetX + item.x) * PT;
      const y = toPageY(item.y, item.h);
      const w = item.w * PT;
      const h = item.h * PT;
      page.drawImage(image, { x, y, width: w, height: h });
      if (item.borderColor) {
        page.drawRectangle({
          x, y, width: w, height: h,
          borderColor: hexToRgb(item.borderColor),
          borderWidth: (item.borderWidth ?? 0.3) * PT,
        });
      }
    } else if (item.kind === "qr") {
      drawQr(ctx, item.x, item.y, item.size, item.value, item.color ?? "#0f172a");
    }
  }
}

function drawQr(ctx: DrawContext, xMm: number, yMm: number, sizeMm: number, value: string, color: string) {
  let qr;
  try {
    qr = qrcode(0, "M");
    qr.addData(value.slice(0, 300));
    qr.make();
  } catch {
    try {
      qr = qrcode(0, "L");
      qr.addData(value.slice(0, 120));
      qr.make();
    } catch {
      return;
    }
  }
  const count = qr.getModuleCount();
  const moduleMm = sizeMm / count;
  const fill = hexToRgb(color);
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!qr.isDark(row, col)) continue;
      ctx.page.drawRectangle({
        x: (ctx.offsetX + xMm + col * moduleMm) * PT,
        y: (ctx.pageH - (ctx.offsetY + yMm + (row + 1) * moduleMm)) * PT,
        width: moduleMm * PT,
        height: moduleMm * PT,
        color: fill,
      });
    }
  }
}

async function createDoc(meta: { title: string; subject?: string }) {
  const doc = await PDFDocument.create();
  doc.setTitle(meta.title);
  doc.setSubject(meta.subject ?? "SmartID School document");
  doc.setCreator("SmartID School");
  doc.setProducer("SmartID School");
  const fonts: Fonts = {
    helvetica: await doc.embedFont(StandardFonts.Helvetica),
    helveticaBold: await doc.embedFont(StandardFonts.HelveticaBold),
    helveticaOblique: await doc.embedFont(StandardFonts.HelveticaOblique),
    times: await doc.embedFont(StandardFonts.TimesRoman),
    timesBold: await doc.embedFont(StandardFonts.TimesRomanBold),
    timesItalic: await doc.embedFont(StandardFonts.TimesRomanItalic),
  };
  const images: Record<string, PDFImage> = {};
  return { doc, fonts, images };
}

async function embedImages(doc: PDFDocument, images: Record<string, PdfImageSource>) {
  const out: Record<string, PDFImage> = {};
  for (const [key, source] of Object.entries(images)) {
    try {
      out[key] = source.type === "png" ? await doc.embedPng(source.bytes) : await doc.embedJpg(source.bytes);
    } catch {
      // corrupt/unsupported image - card renders without it
    }
  }
  return out;
}

export interface CardBundle {
  front: CardSide;
  back?: CardSide;
}

function gridFor(side: CardSide, layout: PrintLayout) {
  if (layout === "card") {
    return { pageW: side.widthMm, pageH: side.heightMm, cols: 1, rows: 1, gap: 0 };
  }
  if (layout === "single") {
    return { pageW: A4_W, pageH: A4_H, cols: 1, rows: 1, gap: 0 };
  }
  const target = layout === "4" ? 4 : layout === "6" ? 6 : 8;
  const cols = side.widthMm < side.heightMm ? 3 : 2;
  const rows = Math.ceil(target / cols);
  return { pageW: A4_W, pageH: A4_H, cols, rows, gap: 3.5 };
}

/**
 * Builds a print-ready ID card PDF.
 * - Cards keep their exact CR80 physical size (no scaling).
 * - 4/6/8 layouts are auto-centred on A4 at true size.
 * - Back sides are mirrored per row for long-edge duplex printing.
 */
export async function buildIdCardsPdf(
  bundles: CardBundle[],
  layout: PrintLayout,
  images: Record<string, PdfImageSource>,
  meta: { title: string },
  includeBack = true,
): Promise<Uint8Array> {
  const { doc, fonts } = await createDoc({ title: meta.title });
  const embedded = await embedImages(doc, images);
  const first = bundles[0];
  if (!first) {
    const page = doc.addPage([A4_W * PT, A4_H * PT]);
    page.drawText("No students selected.", { x: 40, y: A4_H * PT - 60, size: 12 });
    return doc.save();
  }

  const grid = gridFor(first.front, layout);
  const cw = first.front.widthMm;
  const ch = first.front.heightMm;
  const perPage = grid.cols * grid.rows;
  const totalW = grid.cols * cw + (grid.cols - 1) * grid.gap;
  const totalH = grid.rows * ch + (grid.rows - 1) * grid.gap;
  const originX = (grid.pageW - totalW) / 2;
  const originY = (grid.pageH - totalH) / 2;

  const positions: { x: number; y: number }[] = [];
  for (let i = 0; i < perPage; i++) {
    const col = i % grid.cols;
    const row = Math.floor(i / grid.cols);
    positions.push({ x: originX + col * (cw + grid.gap), y: originY + row * (ch + grid.gap) });
  }
  // Duplex: reverse each row so backs align when the sheet is flipped on the long edge.
  const mirroredPositions: { x: number; y: number }[] = [];
  for (let i = 0; i < perPage; i++) {
    const col = i % grid.cols;
    const row = Math.floor(i / grid.cols);
    mirroredPositions.push(positions[row * grid.cols + (grid.cols - 1 - col)]);
  }

  const chunks: CardBundle[][] = [];
  for (let i = 0; i < bundles.length; i += perPage) chunks.push(bundles.slice(i, i + perPage));

  const sortOrder = layout === "single" || layout === "card" ? "front-back" : "sheets";

  if (sortOrder === "front-back") {
    for (const bundle of bundles) {
      const frontPage = doc.addPage([grid.pageW * PT, grid.pageH * PT]);
      drawCardSide(
        { page: frontPage, pageW: grid.pageW, pageH: grid.pageH, fonts, images: embedded, offsetX: (grid.pageW - cw) / 2, offsetY: (grid.pageH - ch) / 2 },
        bundle.front,
      );
      if (includeBack && bundle.back) {
        const backPage = doc.addPage([grid.pageW * PT, grid.pageH * PT]);
        drawCardSide(
          { page: backPage, pageW: grid.pageW, pageH: grid.pageH, fonts, images: embedded, offsetX: (grid.pageW - cw) / 2, offsetY: (grid.pageH - ch) / 2 },
          bundle.back,
        );
      }
    }
  } else {
    for (const chunk of chunks) {
      const page = doc.addPage([grid.pageW * PT, grid.pageH * PT]);
      chunk.forEach((bundle, i) => {
        const pos = positions[i];
        if (!pos) return;
        drawCardSide(
          { page, pageW: grid.pageW, pageH: grid.pageH, fonts, images: embedded, offsetX: pos.x, offsetY: pos.y },
          bundle.front,
        );
      });
    }
    if (includeBack) {
      for (const chunk of chunks) {
        const page = doc.addPage([grid.pageW * PT, grid.pageH * PT]);
        chunk.forEach((bundle, i) => {
          const pos = mirroredPositions[i];
          if (!pos || !bundle.back) return;
          drawCardSide(
            { page, pageW: grid.pageW, pageH: grid.pageH, fonts, images: embedded, offsetX: pos.x, offsetY: pos.y },
            bundle.back,
          );
        });
      }
    }
  }

  return doc.save();
}

/** Admit cards: one A5 page per student, exact physical dimensions. */
export async function buildAdmitCardsPdf(
  sides: CardSide[],
  images: Record<string, PdfImageSource>,
  meta: { title: string },
): Promise<Uint8Array> {
  const { doc, fonts } = await createDoc({ title: meta.title });
  const embedded = await embedImages(doc, images);
  for (const side of sides) {
    const page = doc.addPage([side.widthMm * PT, side.heightMm * PT]);
    drawCardSide(
      { page, pageW: side.widthMm, pageH: side.heightMm, fonts, images: embedded, offsetX: 0, offsetY: 0 },
      side,
    );
  }
  return doc.save();
}
