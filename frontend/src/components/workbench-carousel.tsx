"use client";

import { ArrowRight, FileText } from "lucide-react";

export interface CarouselPreset {
  id: string;
  label: string;
  filename: string;
  path: string;
  summary: string;
}

interface WorkbenchCarouselProps {
  presets: CarouselPreset[];
  disabled?: boolean;
  onSelect: (preset: CarouselPreset) => void;
}

export function WorkbenchCarousel({
  presets,
  disabled = false,
  onSelect,
}: WorkbenchCarouselProps) {
  // Duplicate items once for seamless -50% infinite horizontal loop
  const looped = [...presets, ...presets];

  return (
    <section
      aria-label="Sample invoice workflow preview carousel"
      className="workbench-marquee-root relative overflow-hidden rounded-lg border border-hairline bg-stone-surface/70 py-3.5"
    >
      {/* Subtle solid edge masks matching card surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-stone-surface/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-stone-surface/90"
      />

      <div className="workbench-marquee-track gap-3 px-4">
        {looped.map((preset, idx) => {
          const isDuplicate = idx >= presets.length;
          return (
            <button
              key={`${preset.id}-${idx}`}
              type="button"
              disabled={disabled}
              tabIndex={isDuplicate ? -1 : 0}
              aria-hidden={isDuplicate ? "true" : undefined}
              onClick={() => onSelect(preset)}
              className="group flex w-72 shrink-0 flex-col justify-between gap-2.5 rounded border border-hairline bg-white px-4 py-3 text-left transition-colors hover:border-blueprint-border hover:bg-limestone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint disabled:pointer-events-none disabled:opacity-50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5">
                  <FileText
                    className="h-3.5 w-3.5 shrink-0 text-blueprint"
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-medium text-ink">
                    {preset.label}
                  </span>
                </span>
                <ArrowRight
                  className="h-3 w-3 shrink-0 text-slate-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blueprint"
                  aria-hidden="true"
                />
              </div>
              <p className="text-[11px] leading-snug text-slate-muted">
                {preset.summary}
              </p>
              <p
                className="truncate font-mono text-[10px] text-slate-muted/90 tabular-nums"
                translate="no"
              >
                {preset.filename}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
