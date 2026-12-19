"use client";

import { useState } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpecimenLine {
  description: string;
  qty: string;
  amount: string;
}

interface SpecimenRecord {
  id: "valid" | "review";
  tabLabel: string;
  mobileTabLabel: string;
  filename: string;
  mode: string;
  confidence: string;
  status: "VALID" | "NEEDS_REVIEW";
  vendor: string;
  invoiceNumber: string;
  property: string;
  amountDue: string;
  subtotal: string;
  tax: string;
  glCode: string;
  glName: string;
  glMatch: string;
  yardiBatch: string;
  yardiState: string;
  traceId: string;
  warning?: string;
  lines: SpecimenLine[];
}

const SPECIMENS: Record<"valid" | "review", SpecimenRecord> = {
  valid: {
    id: "valid",
    tabLabel: "Valid · HVAC",
    mobileTabLabel: "HVAC",
    filename: "hvac_apex_inv_88412.pdf",
    mode: "TEXT",
    confidence: "98%",
    status: "VALID",
    vendor: "Apex Mechanical Services",
    invoiceNumber: "INV-88412",
    property: "410 Harbor Plaza · Suite 200",
    amountDue: "$14,820.50",
    subtotal: "$13,850.93",
    tax: "$969.57",
    glCode: "6100",
    glName: "HVAC & Mechanical R&M",
    glMatch: "94%",
    yardiBatch: "BATCH-20261219-001",
    yardiState: "READY",
    traceId: "tr_9f2c84a1e7b0",
    lines: [
      { description: "RTU-3 Chiller Coil Replacement", qty: "1.00", amount: "$9,400.00" },
      { description: "Refrigerant R-410A Recharge (lb)", qty: "18.00", amount: "$2,160.93" },
      { description: "Preventive Calibration Labor (hr)", qty: "14.00", amount: "$2,290.00" },
    ],
  },
  review: {
    id: "review",
    tabLabel: "Review · Utility",
    mobileTabLabel: "Utility",
    filename: "utility_math_error_sample.pdf",
    mode: "TEXT",
    confidence: "91%",
    status: "NEEDS_REVIEW",
    vendor: "Metro Municipal Utility",
    invoiceNumber: "MMU-2026-4410",
    property: "225 Market Street · Common Area",
    amountDue: "$6,412.80",
    subtotal: "$5,900.00",
    tax: "$412.80",
    glCode: "6500",
    glName: "Utilities (Water/Electric/Gas)",
    glMatch: "89%",
    yardiBatch: "HOLD · HITL GATE",
    yardiState: "PAUSED",
    traceId: "tr_4b19e0c6d3a2",
    warning:
      "Variance detected: subtotal + tax ($6,312.80) differs from amount due ($6,412.80) by $100.00.",
    lines: [
      { description: "Metered Water & Sewer Service", qty: "1.00", amount: "$3,850.00" },
      { description: "Peak Demand Distribution Charge", qty: "1.00", amount: "$1,420.00" },
      { description: "Municipal Stormwater Fee", qty: "1.00", amount: "$630.00" },
    ],
  },
};

export function InvoiceSpecimen() {
  const [activeId, setActiveId] = useState<"valid" | "review">("valid");
  const record = SPECIMENS[activeId];
  const isValid = record.status === "VALID";

  return (
    <div className="w-full space-y-3">
      {/* Main Specimen Sheet */}
      <div className="overflow-hidden rounded-lg border border-hairline bg-stone-surface shadow-none">
        {/* Specimen Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="truncate font-mono text-[11px] font-medium text-ink tabular-nums"
              translate="no"
            >
              {record.filename}
            </span>
            <span className="hidden border border-hairline bg-limestone px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted sm:inline-block">
              {record.mode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted tabular-nums">
              CONF {record.confidence}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
                isValid
                  ? "border-blueprint-border bg-blueprint-tint text-blueprint"
                  : "border-ochre-border bg-ochre-tint text-ochre"
              )}
            >
              {isValid ? (
                <Check className="h-3 w-3" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              )}
              {record.status}
            </span>
          </div>
        </div>

        {/* Animated Content Body keyed by activeId */}
        <div key={activeId} className="specimen-enter">
          {/* Warning Callout when NEEDS_REVIEW */}
          {record.warning ? (
            <div className="border-b border-ochre-border bg-ochre-tint px-4 py-2.5 text-xs leading-relaxed text-ochre sm:px-5">
              {record.warning}
            </div>
          ) : null}

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-hairline bg-limestone/80 px-4 py-4 sm:grid-cols-4 sm:px-5">
            <div className="col-span-2 sm:col-span-2">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                Vendor
              </p>
              <p className="mt-1 truncate text-sm font-medium text-ink">
                {record.vendor}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                Invoice #
              </p>
              <p
                className="mt-1 font-mono text-[13px] font-medium text-ink tabular-nums"
                translate="no"
              >
                {record.invoiceNumber}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                Amount Due
              </p>
              <p className="mt-1 font-mono text-[13px] font-semibold text-ink tabular-nums">
                {record.amountDue}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                Service Property
              </p>
              <p className="mt-0.5 text-xs text-ink">{record.property}</p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="px-4 py-3 sm:px-5">
            <div className="grid grid-cols-12 border-b border-hairline pb-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
              <span className="col-span-7 sm:col-span-8">Line Item</span>
              <span className="col-span-2 text-right">Qty</span>
              <span className="col-span-3 text-right sm:col-span-2">Total</span>
            </div>
            <div className="divide-y divide-hairline">
              {record.lines.map((line) => (
                <div
                  key={line.description}
                  className="grid grid-cols-12 items-baseline gap-2 py-2.5 text-xs transition-colors hover:bg-limestone/60"
                >
                  <span className="col-span-7 truncate text-ink sm:col-span-8">
                    {line.description}
                  </span>
                  <span className="col-span-2 text-right font-mono text-[11px] text-slate-muted tabular-nums">
                    {line.qty}
                  </span>
                  <span className="col-span-3 text-right font-mono text-[11px] font-medium text-ink tabular-nums sm:col-span-2">
                    {line.amount}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-1 flex items-center justify-end gap-5 border-t border-hairline pt-2.5 font-mono text-[11px] text-slate-muted tabular-nums">
              <span>SUB {record.subtotal}</span>
              <span>TAX {record.tax}</span>
            </div>
          </div>

          {/* GL / Yardi / Langfuse Footer Strip */}
          <div className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline bg-limestone/60 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                  Recommended GL
                </span>
                <span className="font-mono text-[10px] text-slate-muted tabular-nums">
                  {record.glMatch} MATCH
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-medium text-ink">
                <span className="font-mono tabular-nums" translate="no">
                  {record.glCode}
                </span>{" "}
                — {record.glName}
              </p>
            </div>
            <div className="px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                  Yardi Export
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
                    isValid ? "text-blueprint" : "text-ochre"
                  )}
                >
                  {record.yardiState}
                </span>
              </div>
              <p
                className="mt-1 truncate font-mono text-[11px] text-ink tabular-nums"
                translate="no"
              >
                {record.yardiBatch}
              </p>
            </div>
          </div>

          {/* Trace ID Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2.5 sm:px-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
              Langfuse Trace
            </span>
            <code
              className="font-mono text-[11px] text-ink tabular-nums"
              translate="no"
            >
              {record.traceId}
            </code>
          </div>
        </div>
      </div>

      {/* Specimen Switcher Strip (VALID vs NEEDS_REVIEW) */}
      <div
        role="tablist"
        aria-label="Inspect sample invoice validation states"
        className="grid grid-cols-2 divide-x divide-hairline overflow-hidden rounded border border-hairline bg-limestone"
      >
        {(["valid", "review"] as const).map((key) => {
          const item = SPECIMENS[key];
          const selected = activeId === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(key)}
              className={cn(
                "flex items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blueprint",
                selected ? "bg-stone-surface" : "hover:bg-stone-surface/60"
              )}
            >
              <span className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink">
                <span className="sm:hidden">{item.mobileTabLabel}</span>
                <span className="hidden sm:inline">{item.tabLabel}</span>
              </span>
              <span
                className={cn(
                  "shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]",
                  item.status === "VALID"
                    ? "border-blueprint-border bg-blueprint-tint text-blueprint"
                    : "border-ochre-border bg-ochre-tint text-ochre"
                )}
              >
                {item.status === "VALID" ? "OK" : "FLAG"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
