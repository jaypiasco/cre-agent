import Link from "next/link";
import { ArrowRight, KeyRound, Play } from "lucide-react";

import { InvoiceSpecimen } from "@/components/invoice-specimen";
import { Reveal } from "@/components/reveal";
import { ScrollProgress } from "@/components/scroll-progress";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CAPABILITIES = [
  {
    index: "01 / INGESTION",
    title: "Dual-path PDF extraction",
    description:
      "Parses native digital invoices directly and routes scanned vendor PDFs (up to 5 pages) through vision extraction without manual re-keying.",
    meta: "TEXT + VISION · UP TO 5 PAGES",
  },
  {
    index: "02 / VALIDATION GATE",
    title: "Deterministic Decimal math",
    description:
      "Recomputes line-item totals, subtotals, taxes, and discounts with fixed-precision Decimal arithmetic. Any penny mismatch triggers NEEDS_REVIEW.",
    meta: "VALID / NEEDS_REVIEW GATE",
  },
  {
    index: "03 / GL MAPPING",
    title: "Chart of Accounts coding",
    description:
      "Recommends property operating GL accounts (5100–7100) with match confidence and plain-English reasoning, paired with one-click reviewer override.",
    meta: "CONFIDENCE + OVERRIDE",
  },
  {
    index: "04 / YARDI EXPORT",
    title: "Human-approved batches",
    description:
      "Locks CSV and audit JSON generation behind an explicit human-in-the-loop approval toggle, stamped with batch ID, reviewer name, and Langfuse trace.",
    meta: "HITL · CSV + AUDIT JSON",
  },
] as const;

const PIPELINE_STEPS = [
  {
    step: "STEP 01",
    title: "Ingest PDF or batch invoices",
    description:
      "Load one of four commercial real estate vendor samples—HVAC, roofing, scanned landscaping, or a utility math mismatch—or drop your own vendor PDFs into the queue.",
    artifact: "extracted_invoice.json",
  },
  {
    step: "STEP 02",
    title: "Validate math & flag anomalies",
    description:
      "The deterministic gate verifies every quantity, unit price, tax line, and discount against amount due, surfacing variance warnings before posting.",
    artifact: "math_gate_report.json",
  },
  {
    step: "STEP 03",
    title: "Review GL & export to Yardi",
    description:
      "Confirm or override the recommended Chart of Accounts code, toggle explicit human approval, and download ready-to-import Yardi CSV alongside an audit JSON log.",
    artifact: "yardi_ap_batch.csv",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Skip link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:border focus:border-blueprint focus:bg-limestone focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-ink"
      >
        Skip to main content
      </a>

      {/* Minimal sticky hairline header with continuous scroll progress bar */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-baseline gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="font-serif text-xl font-medium tracking-[-0.02em] text-ink">
              CRE-Agent
            </span>
            <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted sm:inline">
              AP Workbench
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-6">
            <a
              href="#capabilities"
              className="hidden rounded-sm text-sm text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint sm:inline"
            >
              Capabilities
            </a>
            <a
              href="#pipeline"
              className="hidden rounded-sm text-sm text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint sm:inline"
            >
              Pipeline
            </a>
            <a
              href="#setup"
              className="hidden rounded-sm text-sm text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint md:inline"
            >
              Setup
            </a>
            <Link
              href="/workbench"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
                "group h-9 rounded bg-blueprint px-4 text-xs font-medium text-white shadow-none transition-colors hover:bg-blueprint-hover"
              )}
            >
              Open Workbench
              <ArrowRight
                className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </nav>
        </div>
        <ScrollProgress />
      </header>

      <main id="main-content">
        {/* Editorial Hero */}
        <section className="border-b border-hairline">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <Reveal variant="left">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                  Commercial Property Accounts Payable
                </p>
              </Reveal>
              <Reveal variant="up" delayMs={70}>
                <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-ink text-balance sm:text-5xl lg:text-[3.5rem]">
                  Invoice verification built for property accounting.
                </h1>
              </Reveal>
              <Reveal variant="up" delayMs={140}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-muted">
                  Extract line items from vendor PDFs, catch arithmetic
                  variances before posting, code against your Chart of Accounts,
                  and export Yardi batches only after human sign-off.
                </p>
              </Reveal>
              <Reveal variant="up" delayMs={210}>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/workbench"
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "group h-11 rounded bg-blueprint px-5 text-sm font-medium text-white shadow-none transition-colors hover:bg-blueprint-hover"
                    )}
                  >
                    Open Workbench
                    <ArrowRight
                      className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <a
                    href="#setup"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "lg" }),
                      "h-11 rounded border border-hairline bg-transparent px-5 text-sm font-medium text-ink shadow-none transition-colors hover:bg-stone-surface"
                    )}
                  >
                    Mock or BYOK setup
                  </a>
                </div>
              </Reveal>
              <Reveal variant="line" delayMs={260} className="mt-10 h-px w-full bg-hairline" />
              <Reveal variant="up" delayMs={300}>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted tabular-nums">
                  <span>4 preloaded PDF samples</span>
                  <span>Fixed-precision Decimal checks</span>
                  <span>Yardi CSV + audit JSON</span>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6">
              <Reveal variant="scale" delayMs={120}>
                <InvoiceSpecimen />
              </Reveal>
            </div>
          </div>
        </section>

        {/* 4-Column Hairline Capabilities Grid */}
        <section
          id="capabilities"
          className="scroll-mt-20 border-b border-hairline"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <Reveal variant="up">
              <div className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    Capabilities
                  </p>
                  <h2 className="mt-3 font-serif text-3xl font-normal leading-tight tracking-[-0.02em] text-ink text-balance sm:text-4xl">
                    Built around audit controls, not black-box posting.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-slate-muted">
                  Every stage emits structured data so property controllers can
                  verify arithmetic and GL coding before anything reaches Yardi.
                </p>
              </div>
            </Reveal>
            <Reveal variant="line" delayMs={60} className="h-px w-full bg-hairline" />

            <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-y-0 lg:grid-cols-4">
              {CAPABILITIES.map((cap, idx) => (
                <Reveal
                  key={cap.index}
                  variant="up"
                  delayMs={idx * 75}
                  className={cn(
                    "card-accent-rule flex flex-col justify-between py-8 transition-colors hover:bg-stone-surface/40 md:px-6 lg:py-10",
                    idx === 0 && "md:pl-0 lg:pl-0",
                    idx === 3 && "md:pr-0 lg:pr-0",
                    idx % 2 === 1 && "md:border-l md:border-hairline lg:border-l",
                    idx === 2 &&
                      "md:border-t lg:border-t-0 lg:border-l lg:border-hairline",
                    idx === 3 && "md:border-t lg:border-t-0",
                    idx === 1 && "md:pr-0 lg:pr-6",
                    idx === 2 && "md:pl-0 lg:pl-6"
                  )}
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                      {cap.index}
                    </p>
                    <h3 className="mt-4 font-serif text-2xl font-normal leading-snug tracking-[-0.01em] text-ink">
                      {cap.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-muted">
                      {cap.description}
                    </p>
                  </div>
                  <p className="mt-8 border-t border-hairline pt-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                    {cap.meta}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step Pipeline Walkthrough */}
        <section id="pipeline" className="scroll-mt-20 border-b border-hairline">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <Reveal variant="left">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                  Pipeline Walkthrough
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal leading-tight tracking-[-0.02em] text-ink text-balance sm:text-4xl">
                  From vendor PDF to approved Yardi batch in three steps.
                </h2>
              </div>
            </Reveal>

            <Reveal
              variant="line"
              delayMs={80}
              className="mt-12 h-px w-full bg-hairline"
            />
            <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {PIPELINE_STEPS.map((item, idx) => (
                <Reveal
                  key={item.step}
                  variant="up"
                  delayMs={idx * 90}
                  className={cn(
                    "card-accent-rule flex flex-col justify-between py-8 transition-colors hover:bg-stone-surface/40 lg:px-8 lg:py-10",
                    idx === 0 && "lg:pl-0",
                    idx === 2 && "lg:pr-0"
                  )}
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-slate-muted tabular-nums">
                      {item.step}
                    </p>
                    <h3 className="mt-4 font-serif text-2xl font-normal leading-snug tracking-[-0.01em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-muted">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-8">
                    <span
                      className="inline-block rounded border border-hairline bg-stone-surface px-2.5 py-1 font-mono text-[11px] text-ink tabular-nums transition-colors hover:border-blueprint-border"
                      translate="no"
                    >
                      {item.artifact}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Onboarding Setup Mode Selector (Mock vs BYOK) */}
        <section id="setup" className="scroll-mt-20 border-b border-hairline">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <Reveal variant="up">
              <div className="flex flex-col justify-between gap-4 pb-8 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    Onboarding · Choose Your Mode
                  </p>
                  <h2 className="mt-3 font-serif text-3xl font-normal leading-tight tracking-[-0.02em] text-ink text-balance sm:text-4xl">
                    Start with mock invoices or bring your own API key.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-slate-muted">
                  The workbench opens with a quick setup dialog on first visit.
                  Switch modes anytime from the bottom-right settings drawer.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Reveal variant="left" delayMs={60}>
                <div className="card-accent-rule flex h-full flex-col justify-between rounded-lg border border-hairline bg-stone-surface p-6 transition-colors hover:border-blueprint-border sm:p-8">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                        Option 01 · Mock Setup
                      </span>
                      <Play className="h-4 w-4 text-blueprint" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-normal text-ink">
                      Zero-setup demo workbench
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">
                      Explore the full extraction, Decimal math validation gate,
                      GL coding override, and Yardi export workflow across all
                      four sample PDFs—no provider key needed.
                    </p>
                    <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4 font-mono text-[11px] text-slate-muted">
                      <li>• 4 preloaded CRE vendor invoices</li>
                      <li>• Deterministic VALID &amp; NEEDS_REVIEW runs</li>
                      <li>• Instant Yardi CSV &amp; audit JSON preview</li>
                    </ul>
                  </div>
                  <div className="mt-7">
                    <Link
                      href="/workbench?setup=mock"
                      className={cn(
                        buttonVariants({ variant: "default", size: "default" }),
                        "group h-10 rounded bg-blueprint px-4 text-xs font-medium text-white shadow-none transition-colors hover:bg-blueprint-hover"
                      )}
                    >
                      Launch in Mock Mode
                      <ArrowRight
                        className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </Reveal>

              <Reveal variant="right" delayMs={120}>
                <div className="card-accent-rule flex h-full flex-col justify-between rounded-lg border border-hairline bg-white p-6 transition-colors hover:border-blueprint-border sm:p-8">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                        Option 02 · Bring Your Own Key
                      </span>
                      <KeyRound className="h-4 w-4 text-blueprint" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-normal text-ink">
                      Run live PDF extraction with your key
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">
                      Connect your own Gemini, OpenAI, or Anthropic API key to
                      upload custom text or scanned vendor invoices directly in
                      the browser session.
                    </p>
                    <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4 font-mono text-[11px] text-slate-muted">
                      <li>• Supports Gemini, OpenAI, and Anthropic</li>
                      <li>• Stored only in browser sessionStorage</li>
                      <li>• Sent per request via X-LLM-Api-Key header</li>
                    </ul>
                  </div>
                  <div className="mt-7">
                    <Link
                      href="/workbench?setup=byok"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "group h-10 rounded border-hairline bg-limestone px-4 text-xs font-medium text-ink shadow-none transition-colors hover:border-blueprint hover:bg-blueprint-tint hover:text-blueprint"
                      )}
                    >
                      Configure API Key
                      <ArrowRight
                        className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Closing CTA Band */}
        <section className="border-b border-hairline bg-stone-surface">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <Reveal variant="scale">
              <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    Next Step
                  </p>
                  <h2 className="mt-3 font-serif text-3xl font-normal leading-tight tracking-[-0.02em] text-ink text-balance sm:text-4xl">
                    Review a vendor invoice end-to-end.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-muted sm:text-base">
                    Open the workbench to inspect extracted line items, trigger
                    the variance gate on a mismatched utility bill, and preview
                    the approved Yardi export.
                  </p>
                </div>

                <Link
                  href="/workbench"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "group h-11 shrink-0 rounded bg-blueprint px-6 text-sm font-medium text-white shadow-none transition-colors hover:bg-blueprint-hover"
                  )}
                >
                  Open Workbench
                  <ArrowRight
                    className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Minimal Hairline Footer */}
      <footer className="bg-background">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <p className="text-xs text-ink">
            <span className="font-serif text-sm font-medium">CRE-Agent</span>
            <span className="mx-2 text-hairline">·</span>
            <span className="text-slate-muted">AP Workbench</span>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-slate-muted">
              Built for Commercial Real Estate Operations
            </span>
            <Link
              href="/workbench"
              className="rounded border border-hairline bg-stone-surface px-2 py-0.5 font-mono text-[10px] font-medium text-ink transition-colors hover:border-blueprint hover:text-blueprint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint"
              translate="no"
            >
              /workbench
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
