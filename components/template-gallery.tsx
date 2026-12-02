"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CardSidePreview } from "./card-preview";
import type { CardSide } from "@/lib/card-layout";

export interface GalleryIdCard {
  id: string;
  name: string;
  category: string;
  orientation: string;
  side: CardSide;
}

export interface GalleryAdmitCard {
  id: string;
  name: string;
  category: string;
  side: CardSide;
}

export function TemplateGallery({
  idCards,
  admits,
  signedIn,
}: {
  idCards: GalleryIdCard[];
  admits: GalleryAdmitCard[];
  signedIn: boolean;
}) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(idCards.map((t) => t.category)))],
    [idCards],
  );
  const filtered = useMemo(
    () => (category === "All" ? idCards : idCards.filter((t) => t.category === category)),
    [idCards, category],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">ID card designs</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            {idCards.length} designs · landscape and portrait · front and back
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium transition ${
                category === cat
                  ? "border-royal-600 bg-royal-50 text-royal-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((template) => (
          <div key={template.id} className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <CardSidePreview side={template.side} scale={0.86} />
            <div className="mt-3 text-center">
              <p className="text-[13.5px] font-semibold text-slate-900">{template.name}</p>
              <p className="mt-0.5 text-[11.5px] uppercase tracking-wide text-slate-400">
                {template.category} · {template.orientation}
              </p>
            </div>
            <Link
              href={signedIn ? `/dashboard/id-cards?template=${template.id}` : `/register?template=${template.id}`}
              className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-lg bg-royal-700 px-3 text-[12px] font-medium text-white transition hover:bg-royal-800"
            >
              Use this template
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-16">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Examination admit cards</h2>
        <p className="mt-1 text-[13px] text-slate-500">{admits.length} designs · A5 portrait · schedule table included</p>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {admits.map((template) => (
            <div key={template.id} className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <CardSidePreview side={template.side} scale={0.95} />
              <div className="mt-3 text-center">
                <p className="text-[13.5px] font-semibold text-slate-900">{template.name}</p>
                <p className="mt-0.5 text-[11.5px] uppercase tracking-wide text-slate-400">{template.category}</p>
              </div>
              <Link
                href={signedIn ? `/dashboard/admit-cards?template=${template.id}` : `/register?template=${template.id}`}
                className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-lg bg-royal-700 px-3 text-[12px] font-medium text-white transition hover:bg-royal-800"
              >
                Use this template
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
