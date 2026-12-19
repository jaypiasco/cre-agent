"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Loader2,
  Settings2,
  ShieldCheck,
  Upload,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LlmModeFloating } from "@/components/llm-mode-floating";
import { OnboardingModal } from "@/components/onboarding-modal";
import { WorkbenchCarousel } from "@/components/workbench-carousel";
import {
  analyzeInvoicePdf,
  exportYardiInvoice,
  fetchChartOfAccounts,
  fetchHealth,
  ServiceUnreachableError,
} from "@/lib/api";
import {
  buildMockYardiExport,
  getMockInvoiceAnalysis,
} from "@/lib/mock-invoices";
import type {
  ChartOfAccountsEntry,
  InvoiceAnalysisResponse,
  LlmClientConfig,
  LlmMode,
  YardiExportResponse,
} from "@/lib/types";

interface SamplePreset {
  id: string;
  label: string;
  summary: string;
  filename: string;
  path: string;
}

interface QueuedInvoice {
  id: string;
  filename: string;
  status: "pending" | "analyzing" | "valid" | "needs_review" | "exported" | "error";
  analysis?: InvoiceAnalysisResponse;
  error?: string;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "hvac",
    label: "HVAC · Apex",
    summary: "Chiller maintenance & refrigerant line items mapped to GL 6100.",
    filename: "hvac_apex_inv_88412.pdf",
    path: "/samples/hvac_apex_inv_88412.pdf",
  },
  {
    id: "roofing",
    label: "Roofing · Summit",
    summary: "Membrane & flashing repair invoice routed to GL 6200.",
    filename: "roofing_summit_scr_4419.pdf",
    path: "/samples/roofing_summit_scr_4419.pdf",
  },
  {
    id: "scanned",
    label: "Scanned · GreenView",
    summary: "Scanned landscaping PDF processed through vision extraction.",
    filename: "landscaping_greenview_scanned.pdf",
    path: "/samples/landscaping_greenview_scanned.pdf",
  },
  {
    id: "math-error",
    label: "Math Error · Metro Utility",
    summary: "Municipal utility bill with a stated vs. computed variance.",
    filename: "utility_math_error_sample.pdf",
    path: "/samples/utility_math_error_sample.pdf",
  },
];

const FALLBACK_COA: ChartOfAccountsEntry[] = [
  { gl_code: "5100", account_name: "Property Taxes", examples: "County tax, assessments" },
  { gl_code: "5200", account_name: "Property Insurance", examples: "Liability, hazard" },
  { gl_code: "6100", account_name: "HVAC & Mechanical R&M", examples: "Chiller, RTU, refrigerant" },
  { gl_code: "6200", account_name: "Roofing & Building Envelope", examples: "Membrane, flashing" },
  { gl_code: "6300", account_name: "Landscaping & Grounds", examples: "Lawn, irrigation, snow" },
  { gl_code: "6400", account_name: "Janitorial & Waste", examples: "Cleaning, dumpster" },
  { gl_code: "6500", account_name: "Utilities (Water/Electric/Gas)", examples: "Municipal water, power" },
  { gl_code: "6600", account_name: "Security & Life Safety", examples: "Fire alarm, sprinkler" },
  { gl_code: "7100", account_name: "Legal & Professional Fees", examples: "Lease review, CPA" },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function defaultBatchId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `BATCH-${y}${m}${d}-001`;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const LLM_CONFIG_STORAGE_KEY = "cre_agent_llm_config";
const ONBOARDING_STORAGE_KEY = "cre_agent_onboarding_done";

export default function CreWorkbenchPage() {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [langfuseEnabled, setLangfuseEnabled] = useState<boolean>(false);
  const [serverProvider, setServerProvider] = useState<LlmMode | null>(null);
  const [llmConfig, setLlmConfig] = useState<LlmClientConfig>({
    mode: "mock",
    apiKey: "",
  });
  const [llmPanelOpen, setLlmPanelOpen] = useState<boolean>(false);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false);
  const [onboardingInitialMode, setOnboardingInitialMode] = useState<"mock" | "byok">("mock");
  const [coa, setCoa] = useState<ChartOfAccountsEntry[]>(FALLBACK_COA);

  const [activeFilename, setActiveFilename] = useState<string>("");
  const [analyzingFilename, setAnalyzingFilename] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mockFlowConfirmed, setMockFlowConfirmed] = useState<boolean>(false);
  const [pendingMockFallback, setPendingMockFallback] = useState<
    Array<{ entryId: string; filename: string }> | null
  >(null);

  const [analysis, setAnalysis] = useState<InvoiceAnalysisResponse | null>(null);
  const [queue, setQueue] = useState<QueuedInvoice[]>([]);
  const [activeQueueId, setActiveQueueId] = useState<string | null>(null);
  const activeQueueIdRef = useRef<string | null>(null);
  const [selectedGlCode, setSelectedGlCode] = useState<string>("");
  const [humanApproved, setHumanApproved] = useState<boolean>(false);
  const [batchId, setBatchId] = useState<string>("BATCH-001");
  const [approvedBy, setApprovedBy] = useState<string>("ap_reviewer");

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportResult, setExportResult] = useState<YardiExportResponse | null>(null);
  const [copiedTrace, setCopiedTrace] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    const hydrateTimer = window.setTimeout(() => {
      if (!mounted) return;
      try {
        const saved = sessionStorage.getItem(LLM_CONFIG_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<LlmClientConfig>;
          if (
            parsed.mode === "mock" ||
            parsed.mode === "gemini" ||
            parsed.mode === "openai" ||
            parsed.mode === "anthropic"
          ) {
            setLlmConfig({
              mode: parsed.mode,
              apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
            });
          }
        }

        const params = new URLSearchParams(window.location.search);
        const setupParam = params.get("setup");
        const onboardingDone = sessionStorage.getItem(ONBOARDING_STORAGE_KEY);

        if (setupParam === "byok") {
          setOnboardingInitialMode("byok");
          setOnboardingOpen(true);
        } else if (setupParam === "mock") {
          setLlmConfig({ mode: "mock", apiKey: "" });
          sessionStorage.setItem(
            LLM_CONFIG_STORAGE_KEY,
            JSON.stringify({ mode: "mock", apiKey: "" })
          );
          sessionStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
        } else if (!onboardingDone) {
          setOnboardingInitialMode("mock");
          setOnboardingOpen(true);
        }
      } catch {
        // Ignore invalid sessionStorage data
      }
    }, 0);

    fetchHealth()
      .then((h) => {
        if (!mounted) return;
        setApiOnline(h.status === "ok");
        setLangfuseEnabled(Boolean(h.langfuse_enabled));
        if (h.llm_provider) {
          setServerProvider(h.llm_provider);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setApiOnline(false);
      });

    fetchChartOfAccounts()
      .then((entries) => {
        if (mounted && entries.length > 0) {
          setCoa(entries);
        }
      })
      .catch(() => {
        // Keep fallback Chart of Accounts when API is offline
      });

    return () => {
      mounted = false;
      window.clearTimeout(hydrateTimer);
    };
  }, []);

  const selectQueuedInvoice = useCallback((item: QueuedInvoice) => {
    activeQueueIdRef.current = item.id;
    setActiveQueueId(item.id);
    setActiveFilename(item.filename);
    setExportResult(null);
    setHumanApproved(false);
    setErrorMsg(item.error ?? null);
    if (item.analysis) {
      setAnalysis(item.analysis);
      setSelectedGlCode(item.analysis.gl_recommendation.gl_code);
    } else {
      setAnalysis(null);
    }
  }, []);

  const handleLlmConfigChange = useCallback((next: LlmClientConfig) => {
    setLlmConfig(next);
    try {
      sessionStorage.setItem(LLM_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleOnboardingComplete = useCallback(
    (next: LlmClientConfig) => {
      handleLlmConfigChange(next);
      try {
        sessionStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
      } catch {
        // Ignore storage quota errors
      }
      setOnboardingOpen(false);
    },
    [handleLlmConfigChange]
  );

  const handleOnboardingClose = useCallback(() => {
    try {
      sessionStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      // Ignore storage quota errors
    }
    setOnboardingOpen(false);
  }, []);

  const runBatchAnalysis = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    if (llmConfig.mode !== "mock" && !llmConfig.apiKey.trim()) {
      setErrorMsg(
        `Enter a ${llmConfig.mode} API key in the bottom-right settings or switch to Mock Demo.`
      );
      setLlmPanelOpen(true);
      return;
    }
    setErrorMsg(null);
    setPendingMockFallback(null);
    setExportResult(null);
    setHumanApproved(false);
    setBatchId(defaultBatchId());
    setIsAnalyzing(true);

    const newEntries: QueuedInvoice[] = files.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      filename: file.name,
      status: "pending",
    }));
    setQueue((prev) => [...newEntries, ...prev]);

    activeQueueIdRef.current = newEntries[0].id;
    setActiveQueueId(newEntries[0].id);
    setActiveFilename(newEntries[0].filename);
    setAnalysis(null);

    const unreachableEntries: Array<{ entryId: string; filename: string }> = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const entryId = newEntries[i].id;
      setAnalyzingFilename(file.name);
      setQueue((prev) =>
        prev.map((q) => (q.id === entryId ? { ...q, status: "analyzing" } : q))
      );

      if (mockFlowConfirmed) {
        const result = getMockInvoiceAnalysis(file.name);
        const nextStatus =
          result.validation.status === "VALID" ? "valid" : "needs_review";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === entryId ? { ...q, status: nextStatus, analysis: result } : q
          )
        );
        if (activeQueueIdRef.current === entryId) {
          setErrorMsg(null);
          setAnalysis(result);
          setSelectedGlCode(result.gl_recommendation.gl_code);
        }
        continue;
      }

      try {
        const result = await analyzeInvoicePdf(file, llmConfig);
        const nextStatus =
          result.validation.status === "VALID" ? "valid" : "needs_review";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === entryId ? { ...q, status: nextStatus, analysis: result } : q
          )
        );
        if (activeQueueIdRef.current === entryId) {
          setErrorMsg(null);
          setAnalysis(result);
          setSelectedGlCode(result.gl_recommendation.gl_code);
        }
      } catch (err) {
        if (err instanceof ServiceUnreachableError) {
          unreachableEntries.push({ entryId, filename: file.name });
          setQueue((prev) =>
            prev.map((q) =>
              q.id === entryId
                ? {
                    ...q,
                    status: "error",
                    error: "The n8n cloud server has expired.",
                  }
                : q
            )
          );
          if (activeQueueIdRef.current === entryId) {
            setAnalysis(null);
            setErrorMsg(null);
          }
          continue;
        }
        const message =
          err instanceof Error ? err.message : "Failed to analyze invoice PDF.";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === entryId ? { ...q, status: "error", error: message } : q
          )
        );
        if (activeQueueIdRef.current === entryId) {
          setErrorMsg(message);
          setAnalysis(null);
        }
      }
    }

    if (unreachableEntries.length > 0) {
      setPendingMockFallback(unreachableEntries);
    }

    setAnalyzingFilename("");
    setIsAnalyzing(false);
  }, [llmConfig, mockFlowConfirmed]);

  const handleConfirmMockFlow = useCallback(() => {
    const items = pendingMockFallback;
    if (!items || items.length === 0) return;

    setMockFlowConfirmed(true);
    setPendingMockFallback(null);
    setErrorMsg(null);

    const resultsById = new Map<string, InvoiceAnalysisResponse>();
    for (const item of items) {
      resultsById.set(item.entryId, getMockInvoiceAnalysis(item.filename));
    }

    setQueue((prev) =>
      prev.map((q) => {
        const result = resultsById.get(q.id);
        if (!result) return q;
        const nextStatus =
          result.validation.status === "VALID" ? "valid" : "needs_review";
        return { ...q, status: nextStatus, analysis: result, error: undefined };
      })
    );

    const target =
      items.find((item) => item.entryId === activeQueueIdRef.current) ?? items[0];
    const targetResult = resultsById.get(target.entryId);
    if (targetResult) {
      activeQueueIdRef.current = target.entryId;
      setActiveQueueId(target.entryId);
      setActiveFilename(target.filename);
      setAnalysis(targetResult);
      setSelectedGlCode(targetResult.gl_recommendation.gl_code);
    }
  }, [pendingMockFallback]);

  const runAnalysis = useCallback(
    async (file: File) => {
      await runBatchAnalysis([file]);
    },
    [runBatchAnalysis]
  );

  const handleSampleClick = async (preset: SamplePreset) => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    setActiveFilename(preset.filename);
    try {
      const res = await fetch(preset.path);
      if (!res.ok) {
        throw new Error(`Could not load sample PDF (${preset.filename}).`);
      }
      const blob = await res.blob();
      const file = new File([blob], preset.filename, { type: "application/pdf" });
      await runAnalysis(file);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load sample PDF.";
      setErrorMsg(message);
      setIsAnalyzing(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.name.toLowerCase().endsWith(".pdf")
    );
    if (files.length > 0) {
      void runBatchAnalysis(files);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files ?? []);
    if (dropped.length === 0) return;
    const pdfs = dropped.filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (pdfs.length === 0) {
      setErrorMsg("Only .pdf invoice files are supported.");
      return;
    }
    void runBatchAnalysis(pdfs);
  };

  const selectedGlEntry = useMemo(() => {
    return (
      coa.find((entry) => entry.gl_code === selectedGlCode) ?? {
        gl_code: selectedGlCode,
        account_name: analysis?.gl_recommendation.gl_account_name ?? "",
        examples: "",
      }
    );
  }, [coa, selectedGlCode, analysis]);

  const handleExport = async (downloadType: "csv" | "json") => {
    if (!analysis || !humanApproved) return;
    setErrorMsg(null);
    setIsExporting(true);

    const payload = {
      batch_id: batchId.trim() || defaultBatchId(),
      vendor_name: analysis.invoice.vendor_name,
      invoice_number: analysis.invoice.invoice_number,
      invoice_date: analysis.invoice.invoice_date,
      property_address: analysis.invoice.property_address,
      gl_code: selectedGlEntry.gl_code,
      gl_account_name: selectedGlEntry.account_name,
      amount_due: analysis.invoice.amount_due,
      human_approved: humanApproved,
      approved_by: approvedBy.trim() || "ap_reviewer",
      langfuse_trace_id: analysis.trace_id,
    };

    try {
      let res: YardiExportResponse;
      if (mockFlowConfirmed) {
        res = buildMockYardiExport(payload);
      } else {
        try {
          res = await exportYardiInvoice(payload);
        } catch (err) {
          if (err instanceof ServiceUnreachableError) {
            res = buildMockYardiExport(payload);
          } else {
            throw err;
          }
        }
      }

      setExportResult(res);
      if (activeQueueId) {
        setQueue((prev) =>
          prev.map((q) => (q.id === activeQueueId ? { ...q, status: "exported" } : q))
        );
      }

      if (downloadType === "csv") {
        triggerDownload(res.csv_content, res.filename, "text/csv;charset=utf-8");
      } else {
        const jsonFilename = res.filename.replace(/\.csv$/i, ".json");
        triggerDownload(
          JSON.stringify(res.json_payload, null, 2),
          jsonFilename,
          "application/json"
        );
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Export failed.";
      setErrorMsg(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyTrace = async () => {
    if (!analysis?.trace_id) return;
    await navigator.clipboard.writeText(analysis.trace_id);
    setCopiedTrace(true);
    setTimeout(() => setCopiedTrace(false), 1800);
  };

  const isValid = analysis?.validation.status === "VALID";

  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-hairline bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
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

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setOnboardingInitialMode(
                  llmConfig.mode === "mock" ? "mock" : "byok"
                );
                setOnboardingOpen(true);
              }}
              className="h-8 gap-1.5 rounded border-hairline bg-limestone px-3 text-xs font-medium text-ink shadow-none hover:border-blueprint hover:bg-stone-surface"
            >
              <Settings2 className="h-3.5 w-3.5 text-blueprint" aria-hidden="true" />
              Setup Guide
            </Button>
            <Badge
              variant="outline"
              className={
                apiOnline
                  ? "rounded border-blueprint-border bg-blueprint-tint font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-blueprint"
                  : apiOnline === false
                    ? "rounded border-crimson-border bg-crimson-tint font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-crimson"
                    : "rounded border-hairline bg-stone-surface font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-muted"
              }
            >
              <span
                className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                  apiOnline
                    ? "bg-blueprint"
                    : apiOnline === false
                      ? "bg-crimson"
                      : "bg-slate-muted"
                }`}
              />
              {apiOnline
                ? "API Connected"
                : apiOnline === false
                  ? "API Offline"
                  : "Checking API…"}
            </Badge>
            {langfuseEnabled && (
              <Badge
                variant="outline"
                className="rounded border-hairline bg-stone-surface font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink"
              >
                Langfuse On
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-6 sm:px-8 sm:py-8">
        {/* Ingestion & Sample Quick-Load Bar */}
        <Card className="rounded-lg border border-hairline bg-white shadow-none">
          <CardHeader className="border-b border-hairline pb-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
              01 / Ingestion
            </p>
            <CardTitle className="mt-1 font-serif text-2xl font-normal tracking-[-0.015em] text-ink">
              Invoice Ingestion
            </CardTitle>
            <CardDescription className="text-sm text-slate-muted">
              Select a preloaded CRE vendor invoice or upload PDFs to extract
              line items, run Decimal math checks, and recommend a GL code.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                  Quick-Load Samples
                </span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-slate-muted sm:inline">
                  Click to analyze · Eye to preview PDF
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {SAMPLE_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-stretch overflow-hidden rounded border border-hairline bg-limestone transition-colors hover:border-blueprint-border"
                  >
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => void handleSampleClick(preset)}
                      className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-stone-surface/70 disabled:pointer-events-none disabled:opacity-50"
                    >
                      <FileText
                        className="h-3.5 w-3.5 shrink-0 text-blueprint"
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs font-medium text-ink">
                        {preset.label}
                      </span>
                    </button>
                    <a
                      href={preset.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Preview or download ${preset.filename}`}
                      aria-label={`Preview or download ${preset.filename}`}
                      className="flex shrink-0 items-center border-l border-hairline px-2.5 text-slate-muted transition-colors hover:bg-stone-surface hover:text-ink"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <label
              htmlFor="pdf-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-7 text-center transition-colors ${
                isDragging
                  ? "border-blueprint bg-blueprint-tint/70"
                  : "border-hairline bg-limestone hover:border-blueprint-border hover:bg-stone-surface/60"
              }`}
            >
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf,application/pdf"
                multiple
                className="sr-only"
                onChange={handleFileInput}
                disabled={isAnalyzing}
              />
              {isAnalyzing ? (
                <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <Loader2 className="h-4 w-4 animate-spin text-blueprint" aria-hidden="true" />
                  <span>Analyzing {analyzingFilename || activeFilename || "invoice"}…</span>
                </div>
              ) : (
                <>
                  <Upload className="mb-2 h-5 w-5 text-blueprint" aria-hidden="true" />
                  <p className="text-sm font-medium text-ink">
                    Drop vendor invoice PDFs here, or{" "}
                    <span className="text-blueprint underline underline-offset-4">
                      browse files
                    </span>
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-muted">
                    Text-based &amp; scanned PDFs · up to 5 pages each
                  </p>
                </>
              )}
            </label>

            {queue.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted tabular-nums">
                    Queue ({queue.length})
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isAnalyzing}
                    onClick={() => {
                      activeQueueIdRef.current = null;
                      setQueue([]);
                      setActiveQueueId(null);
                    }}
                    className="h-6 rounded px-2 text-xs text-slate-muted hover:bg-stone-surface hover:text-ink"
                  >
                    Clear
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {queue.map((item) => {
                    const isActive = item.id === activeQueueId;
                    const badgeClass =
                      item.status === "valid" || item.status === "exported"
                        ? "border-blueprint-border bg-blueprint-tint text-blueprint"
                        : item.status === "needs_review"
                          ? "border-ochre-border bg-ochre-tint text-ochre"
                          : item.status === "error"
                            ? "border-crimson-border bg-crimson-tint text-crimson"
                            : "border-hairline bg-stone-surface text-slate-muted";
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectQueuedInvoice(item)}
                        className={`flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs transition-colors ${
                          isActive
                            ? "border-blueprint bg-blueprint text-white"
                            : "border-hairline bg-limestone text-ink hover:bg-stone-surface"
                        }`}
                      >
                        <span className="max-w-[180px] truncate font-mono text-[11px]" translate="no">
                          {item.filename}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] ${
                            isActive
                              ? "border-white/30 bg-white/15 text-white"
                              : badgeClass
                          }`}
                        >
                          {item.status.replace("_", " ")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {pendingMockFallback && pendingMockFallback.length > 0 && (
          <Alert className="rounded-lg border-ochre-border bg-ochre-tint text-ochre shadow-none">
            <AlertTriangle className="h-4 w-4 text-ochre" aria-hidden="true" />
            <AlertTitle className="text-sm font-semibold">
              The n8n cloud server has expired
            </AlertTitle>
            <AlertDescription className="mt-1 space-y-3 text-xs leading-relaxed">
              <p>
                The live n8n cloud endpoint is unavailable. Confirm below to
                run{" "}
                {pendingMockFallback.length === 1 ? (
                  <span className="font-mono font-medium" translate="no">
                    {pendingMockFallback[0].filename}
                  </span>
                ) : (
                  <span className="font-medium tabular-nums">
                    {pendingMockFallback.length} queued invoices
                  </span>
                )}{" "}
                through the local mock flow instead.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleConfirmMockFlow}
                  className="h-8 rounded bg-blueprint px-3.5 text-xs font-medium text-white shadow-none hover:bg-blueprint-hover"
                >
                  Run Mock Flow Instead
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPendingMockFallback(null)}
                  className="h-8 rounded border-ochre-border bg-white px-3 text-xs font-medium text-ink shadow-none hover:bg-limestone"
                >
                  Dismiss
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {errorMsg && (
          <Alert
            variant="destructive"
            className="rounded-lg border-crimson-border bg-crimson-tint text-crimson shadow-none"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle className="text-sm font-semibold">Processing Error</AlertTitle>
            <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
          </Alert>
        )}

        {!analysis && !isAnalyzing && (
          <WorkbenchCarousel
            presets={SAMPLE_PRESETS}
            disabled={isAnalyzing}
            onSelect={(preset) => void handleSampleClick(preset)}
          />
        )}

        {analysis && (
          <div className="specimen-enter grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Extraction & Deterministic Math Gate */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="rounded-lg border border-hairline bg-white shadow-none">
                <CardHeader className="border-b border-hairline pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
                        02 / Validation Gate
                      </p>
                      <CardTitle className="mt-1 font-serif text-2xl font-normal tracking-[-0.015em] text-ink">
                        Extraction &amp; Validation
                      </CardTitle>
                      <CardDescription
                        className="mt-0.5 font-mono text-[11px] text-slate-muted"
                        translate="no"
                      >
                        {activeFilename}
                      </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isValid ? (
                        <Badge className="gap-1 rounded border border-blueprint-border bg-blueprint-tint font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-blueprint hover:bg-blueprint-tint">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Math Verified
                        </Badge>
                      ) : (
                        <Badge className="gap-1 rounded border border-ochre-border bg-ochre-tint font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ochre hover:bg-ochre-tint">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          Needs Review
                        </Badge>
                      )}

                      <Badge
                        variant="outline"
                        className="gap-1 rounded border-hairline bg-limestone font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        {analysis.extraction_mode === "vision" ? (
                          <Eye className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <FileText className="h-3 w-3" aria-hidden="true" />
                        )}
                        {analysis.extraction_mode}
                      </Badge>

                      <Badge
                        variant="outline"
                        className="rounded border-hairline bg-limestone font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-slate-muted tabular-nums"
                      >
                        Conf{" "}
                        {Math.round(
                          analysis.invoice.extraction_confidence * 100
                        )}
                        %
                      </Badge>
                    </div>
                  </div>

                  {analysis.trace_id && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-muted">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em]">
                        Trace ID
                      </span>
                      <code
                        className="rounded border border-hairline bg-limestone px-1.5 py-0.5 font-mono text-[11px] text-ink tabular-nums"
                        translate="no"
                      >
                        {analysis.trace_id}
                      </code>
                      <button
                        type="button"
                        onClick={() => void handleCopyTrace()}
                        className="inline-flex items-center gap-1 rounded border border-transparent px-1.5 py-0.5 text-[11px] text-slate-muted transition-colors hover:border-hairline hover:bg-stone-surface hover:text-ink"
                        title="Copy Trace ID"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        {copiedTrace ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  {analysis.validation.warnings.length > 0 && (
                    <Alert className="rounded border-ochre-border bg-ochre-tint text-ochre shadow-none">
                      <AlertTriangle className="h-4 w-4 text-ochre" aria-hidden="true" />
                      <AlertTitle className="text-sm font-semibold">
                        Variance Detected by Math Gate
                      </AlertTitle>
                      <AlertDescription>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs">
                          {analysis.validation.warnings.map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Invoice Header Metadata */}
                  <div className="grid grid-cols-1 gap-4 rounded border border-hairline bg-limestone p-4 sm:grid-cols-2">
                    <div>
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Vendor
                      </p>
                      <p className="mt-1 text-sm font-medium text-ink">
                        {analysis.invoice.vendor_name}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Invoice Number
                      </p>
                      <p
                        className="mt-1 font-mono text-sm font-medium text-ink tabular-nums"
                        translate="no"
                      >
                        {analysis.invoice.invoice_number}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Invoice Date / Due Date
                      </p>
                      <p className="mt-1 text-sm text-ink tabular-nums">
                        {analysis.invoice.invoice_date}
                        {analysis.invoice.due_date
                          ? ` → ${analysis.invoice.due_date}`
                          : ""}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Service Property
                      </p>
                      <p className="mt-1 text-sm text-ink">
                        {analysis.invoice.property_address}
                      </p>
                    </div>
                  </div>

                  {/* Line Items Table */}
                  <div className="overflow-hidden rounded border border-hairline">
                    <Table>
                      <TableHeader className="bg-stone-surface">
                        <TableRow className="border-hairline hover:bg-stone-surface">
                          <TableHead className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
                            Description
                          </TableHead>
                          <TableHead className="text-right font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
                            Qty
                          </TableHead>
                          <TableHead className="text-right font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
                            Unit Price
                          </TableHead>
                          <TableHead className="text-right font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
                            Line Total
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {analysis.invoice.line_items.map((item, idx) => (
                          <TableRow key={idx} className="border-hairline hover:bg-limestone">
                            <TableCell className="text-xs font-medium text-ink">
                              {item.description}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-slate-muted tabular-nums">
                              {item.quantity}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-slate-muted tabular-nums">
                              {formatCurrency(item.unit_price)}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs font-medium text-ink tabular-nums">
                              {formatCurrency(item.line_total)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Totals Summary */}
                  <div className="flex justify-end">
                    <dl className="w-full max-w-xs space-y-1.5 text-sm">
                      <div className="flex justify-between text-slate-muted">
                        <dt>Subtotal</dt>
                        <dd className="font-mono tabular-nums">
                          {formatCurrency(analysis.invoice.subtotal)}
                        </dd>
                      </div>
                      <div className="flex justify-between text-slate-muted">
                        <dt>Tax</dt>
                        <dd className="font-mono tabular-nums">
                          {formatCurrency(analysis.invoice.tax_amount)}
                        </dd>
                      </div>
                      {analysis.invoice.discount_amount > 0 && (
                        <div className="flex justify-between text-blueprint">
                          <dt>Discount</dt>
                          <dd className="font-mono tabular-nums">
                            -{formatCurrency(analysis.invoice.discount_amount)}
                          </dd>
                        </div>
                      )}
                      <Separator className="my-1.5 bg-hairline" />
                      <div className="flex justify-between text-base font-semibold text-ink">
                        <dt>Amount Due</dt>
                        <dd className="font-mono tabular-nums">
                          {formatCurrency(analysis.invoice.amount_due)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: GL Coding & HITL Approval */}
            <div className="space-y-6 lg:col-span-5">
              <Card className="rounded-lg border border-hairline bg-white shadow-none">
                <CardHeader className="border-b border-hairline pb-4">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    03 / GL Coding &amp; Export
                  </p>
                  <CardTitle className="mt-1 font-serif text-2xl font-normal tracking-[-0.015em] text-ink">
                    GL Coding &amp; Approval
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-muted">
                    Confirm or override the Chart of Accounts code, then approve
                    to unlock Yardi export.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  {/* GL Recommendation */}
                  <div className="rounded border border-hairline bg-limestone p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Recommended GL
                      </span>
                      <Badge
                        variant="outline"
                        className="rounded border-hairline bg-white font-mono text-[10px] font-medium text-ink tabular-nums"
                      >
                        {Math.round(
                          analysis.gl_recommendation.gl_confidence * 100
                        )}
                        % match
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink">
                      <span className="font-mono tabular-nums" translate="no">
                        {analysis.gl_recommendation.gl_code}
                      </span>{" "}
                      — {analysis.gl_recommendation.gl_account_name}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-muted">
                      {analysis.gl_recommendation.explanation}
                    </p>
                  </div>

                  {/* GL Account Override */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="gl-select"
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted"
                    >
                      GL Account Override
                    </Label>
                    <Select
                      value={selectedGlCode}
                      onValueChange={(value) => {
                        if (value) setSelectedGlCode(value);
                      }}
                    >
                      <SelectTrigger
                        id="gl-select"
                        className="w-full rounded border-hairline bg-white shadow-none"
                      >
                        <SelectValue placeholder="Select GL Account" />
                      </SelectTrigger>
                      <SelectContent className="border-hairline bg-limestone shadow-none">
                        {coa.map((entry) => (
                          <SelectItem
                            key={entry.gl_code}
                            value={entry.gl_code}
                          >
                            {entry.gl_code} — {entry.account_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Batch & Reviewer */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="batch-id"
                        className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted"
                      >
                        Yardi Batch ID
                      </Label>
                      <Input
                        id="batch-id"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        className="h-9 rounded border-hairline bg-white font-mono text-xs shadow-none tabular-nums focus-visible:border-blueprint"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="approved-by"
                        className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted"
                      >
                        Reviewer
                      </Label>
                      <Input
                        id="approved-by"
                        value={approvedBy}
                        onChange={(e) => setApprovedBy(e.target.value)}
                        className="h-9 rounded border-hairline bg-white text-xs shadow-none focus-visible:border-blueprint"
                      />
                    </div>
                  </div>

                  <Separator className="bg-hairline" />

                  {/* Explicit HITL Gate Switch */}
                  <div
                    className={`flex items-center justify-between rounded border p-3.5 transition-colors ${
                      humanApproved
                        ? "border-blueprint-border bg-blueprint-tint"
                        : "border-hairline bg-limestone"
                    }`}
                  >
                    <div className="space-y-0.5 pr-3">
                      <Label
                        htmlFor="hitl-switch"
                        className="flex items-center gap-1.5 text-sm font-semibold text-ink"
                      >
                        <ShieldCheck
                          className={`h-4 w-4 ${
                            humanApproved
                              ? "text-blueprint"
                              : "text-slate-muted"
                          }`}
                          aria-hidden="true"
                        />
                        Human Approval:{" "}
                        {humanApproved ? "Approved" : "Pending"}
                      </Label>
                      <p className="text-xs text-slate-muted">
                        Required before generating Yardi CSV or audit JSON.
                      </p>
                    </div>
                    <Switch
                      id="hitl-switch"
                      checked={humanApproved}
                      onCheckedChange={setHumanApproved}
                    />
                  </div>

                  {/* Export Buttons */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <Button
                      type="button"
                      disabled={!humanApproved || isExporting}
                      onClick={() => void handleExport("csv")}
                      className="w-full gap-2 rounded bg-blueprint text-white shadow-none hover:bg-blueprint-hover"
                    >
                      {isExporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                      )}
                      Download Yardi CSV
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!humanApproved || isExporting}
                      onClick={() => void handleExport("json")}
                      className="w-full gap-2 rounded border-hairline bg-limestone text-ink shadow-none hover:bg-stone-surface"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download Audit JSON
                    </Button>
                  </div>

                  {/* Live Export Payload Preview */}
                  {exportResult && (
                    <div className="space-y-2 pt-1">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                        Export Preview · {exportResult.filename}
                      </p>
                      <Tabs defaultValue="csv" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 rounded bg-stone-surface p-0.5">
                          <TabsTrigger value="csv" className="rounded text-xs">
                            Yardi CSV
                          </TabsTrigger>
                          <TabsTrigger value="json" className="rounded text-xs">
                            Audit JSON
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="csv">
                          <pre className="max-h-48 overflow-auto rounded border border-hairline bg-ink p-3 font-mono text-[11px] text-limestone">
                            {exportResult.csv_content}
                          </pre>
                        </TabsContent>
                        <TabsContent value="json">
                          <pre className="max-h-48 overflow-auto rounded border border-hairline bg-ink p-3 font-mono text-[11px] text-limestone">
                            {JSON.stringify(exportResult.json_payload, null, 2)}
                          </pre>
                        </TabsContent>
                      </Tabs>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      <LlmModeFloating
        config={llmConfig}
        serverProvider={serverProvider}
        open={llmPanelOpen}
        onOpenChange={setLlmPanelOpen}
        onChange={handleLlmConfigChange}
      />

      {onboardingOpen ? (
        <OnboardingModal
          open={onboardingOpen}
          initialMode={onboardingInitialMode}
          currentConfig={llmConfig}
          onComplete={handleOnboardingComplete}
          onClose={handleOnboardingClose}
        />
      ) : null}
    </div>
  );
}
