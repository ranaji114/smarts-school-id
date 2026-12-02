import qrcode from "qrcode-generator";
import type { CardSide, LayoutItem } from "@/lib/card-layout";

const FONT_MAP: Record<string, string> = {
  helvetica: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  times: '"Times New Roman", Times, serif',
};

function QrBlock({ value, sizeMm, color }: { value: string; sizeMm: number; color: string }) {
  let count = 0;
  let dark: boolean[][] = [];
  try {
    const qr = qrcode(0, "M");
    qr.addData(value.slice(0, 300));
    qr.make();
    count = qr.getModuleCount();
    for (let r = 0; r < count; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < count; c++) row.push(qr.isDark(r, c));
      dark.push(row);
    }
  } catch {
    return null;
  }
  if (!count) return null;
  const rects: React.ReactElement[] = [];
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (dark[r][c]) rects.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={color} />);
    }
  }
  return (
    <svg
      viewBox={`0 0 ${count} ${count}`}
      style={{ position: "absolute", left: `${sizeMm * 0 + 0}mm`, top: 0, width: `${sizeMm}mm`, height: `${sizeMm}mm` }}
      shapeRendering="crispEdges"
    >
      {rects}
    </svg>
  );
}

function renderItem(item: LayoutItem, index: number) {
  if (item.kind === "rect") {
    return (
      <div
        key={index}
        style={{
          position: "absolute",
          left: `${item.x}mm`,
          top: `${item.y}mm`,
          width: `${item.w}mm`,
          height: `${item.h}mm`,
          background: item.fill,
          border: item.stroke ? `${item.strokeWidth ?? 0.3}mm solid ${item.stroke}` : undefined,
          borderRadius: item.radius ? `${item.radius}mm` : undefined,
        }}
      />
    );
  }
  if (item.kind === "text") {
    return (
      <div
        key={index}
        style={{
          position: "absolute",
          left: `${item.x}mm`,
          top: `${item.y}mm`,
          width: item.w ? `${item.w}mm` : undefined,
          fontSize: `${item.size}mm`,
          lineHeight: 1.15,
          color: item.color,
          fontWeight: item.bold ? 700 : 400,
          fontStyle: item.italic ? "italic" : undefined,
          textAlign: item.align ?? "left",
          fontFamily: FONT_MAP[item.font ?? "helvetica"],
          whiteSpace: item.w ? "normal" : "nowrap",
          overflow: "hidden",
        }}
      >
        {item.text}
      </div>
    );
  }
  if (item.kind === "image") {
    return (
      <div
        key={index}
        style={{
          position: "absolute",
          left: `${item.x}mm`,
          top: `${item.y}mm`,
          width: `${item.w}mm`,
          height: `${item.h}mm`,
          border: item.borderColor ? `${item.borderWidth ?? 0.3}mm solid ${item.borderColor}` : undefined,
          overflow: "hidden",
          background: "#eef3fb",
        }}
      >
        {item.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.url}
            alt={item.label === "logo" ? "School logo" : "Student photograph"}
            style={{ width: "100%", height: "100%", objectFit: item.label === "logo" ? "contain" : "cover" }}
          />
        ) : null}
      </div>
    );
  }
  return (
    <div key={index} style={{ position: "absolute", left: `${item.x}mm`, top: `${item.y}mm` }}>
      <QrBlock value={item.value} sizeMm={item.size} color={item.color ?? "#0f172a"} />
    </div>
  );
}

/**
 * Renders a card side using real millimetre units, so what you see matches the
 * generated PDF exactly. `scale` shrinks it for galleries without reflowing.
 */
export function CardSidePreview({
  side,
  scale = 1,
  className,
  shadow = true,
}: {
  side: CardSide;
  scale?: number;
  className?: string;
  shadow?: boolean;
}) {
  const width = side.widthMm * scale;
  const height = side.heightMm * scale;
  return (
    <div
      className={className}
      style={{ width: `${width}mm`, height: `${height}mm`, position: "relative", overflow: "hidden" }}
    >
      <div
        style={{
          width: `${side.widthMm}mm`,
          height: `${side.heightMm}mm`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          left: 0,
          top: 0,
          background: side.background,
          borderRadius: "1.6mm",
          overflow: "hidden",
          boxShadow: shadow ? "0 10px 24px -12px rgba(15,23,42,0.35), 0 0 0 1px rgba(15,23,42,0.06)" : undefined,
        }}
      >
        {side.items.map(renderItem)}
      </div>
    </div>
  );
}
