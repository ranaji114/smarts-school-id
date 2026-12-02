"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import { Button } from "./ui";

const VIEWPORT = 280;

interface Props {
  file: File | null;
  title?: string;
  shape?: "square" | "portrait";
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
}

/** Client-side crop / zoom / reposition tool. Produces a JPEG data URL. */
export function PhotoCropper({ file, title = "Adjust photograph", shape = "portrait", onCancel, onSave }: Props) {
  const [src, setSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const height = shape === "square" ? VIEWPORT : Math.round(VIEWPORT * 1.25);

  useEffect(() => {
    if (!file) {
      setSrc(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setSrc(String(reader.result));
    reader.readAsDataURL(file);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [file]);

  const baseScale = Math.max(VIEWPORT / natural.w, height / natural.h) || 1;

  const clampOffset = useCallback(
    (next: { x: number; y: number }, zoomLevel: number) => {
      const drawW = natural.w * baseScale * zoomLevel;
      const drawH = natural.h * baseScale * zoomLevel;
      const maxX = Math.max(0, (drawW - VIEWPORT) / 2);
      const maxY = Math.max(0, (drawH - height) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, next.x)),
        y: Math.min(maxY, Math.max(-maxY, next.y)),
      };
    },
    [baseScale, height, natural.h, natural.w],
  );

  const exportImage = () => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const outW = 600;
      const outH = shape === "square" ? 600 : 750;
      const scaleFactor = outW / VIEWPORT;
      const outBase = Math.max(outW / img.naturalWidth, outH / img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
      const drawW = img.naturalWidth * outBase * zoom;
      const drawH = img.naturalHeight * outBase * zoom;
      const dx = outW / 2 - drawW / 2 + offset.x * scaleFactor;
      const dy = outH / 2 - drawH / 2 + offset.y * scaleFactor;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      onSave(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.src = src;
  };

  if (!file) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-[14px] font-semibold text-slate-900">{title}</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-700" aria-label="Cancel">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div
            className="relative mx-auto cursor-grab overflow-hidden rounded-lg bg-slate-100 active:cursor-grabbing"
            style={{ width: VIEWPORT, height }}
            onPointerDown={(event) => {
              (event.target as HTMLElement).setPointerCapture(event.pointerId);
              dragRef.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
              setDragging(true);
            }}
            onPointerMove={(event) => {
              if (!dragRef.current) return;
              const next = {
                x: dragRef.current.ox + (event.clientX - dragRef.current.x),
                y: dragRef.current.oy + (event.clientY - dragRef.current.y),
              };
              setOffset(clampOffset(next, zoom));
            }}
            onPointerUp={() => {
              dragRef.current = null;
              setDragging(false);
            }}
            onPointerLeave={() => {
              dragRef.current = null;
              setDragging(false);
            }}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt="Photograph being cropped"
                draggable={false}
                className="pointer-events-none absolute left-1/2 top-1/2 select-none"
                style={{
                  width: natural.w * baseScale * zoom,
                  height: natural.h * baseScale * zoom,
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                  transition: dragging ? "none" : "transform 80ms ease-out",
                }}
                onLoad={(event) =>
                  setNatural({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })
                }
              />
            ) : null}
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-slate-300/70" />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <ZoomIn size={16} className="text-slate-400" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(event) => {
                const next = Number(event.target.value);
                setZoom(next);
                setOffset((current) => clampOffset(current, next));
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-royal-700"
              aria-label="Zoom"
            />
            <span className="w-9 text-right text-[11px] text-slate-500">{zoom.toFixed(1)}×</span>
          </div>
          <p className="mt-2 text-[11.5px] text-slate-500">Drag the photograph to reposition it, then save.</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
          <Button variant="secondary" size="sm" onClick={onCancel} type="button">Cancel</Button>
          <Button size="sm" onClick={exportImage} type="button" disabled={!src}>Save photograph</Button>
        </div>
      </div>
    </div>
  );
}

export async function fileToResizedDataUrl(file: File, maxSize = 640): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The selected file is not a valid image."));
    image.src = dataUrl;
  });
  const ratio = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  if (ratio === 1 && file.size < 400_000) return dataUrl;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * ratio);
  canvas.height = Math.round(img.naturalHeight * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9);
}
