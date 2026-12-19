"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, KeyRound, Play, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { LlmClientConfig, LlmMode } from "@/lib/types";

interface OnboardingModalProps {
  open: boolean;
  initialMode?: "mock" | "byok";
  currentConfig: LlmClientConfig;
  onComplete: (config: LlmClientConfig) => void;
  onClose: () => void;
}

const PROVIDERS: Array<{ id: Exclude<LlmMode, "mock">; label: string; placeholder: string }> = [
  { id: "gemini", label: "Gemini", placeholder: "AIzaSy…" },
  { id: "openai", label: "OpenAI", placeholder: "sk-proj-…" },
  { id: "anthropic", label: "Anthropic", placeholder: "sk-ant-…" },
];

export function OnboardingModal({
  open,
  initialMode = "mock",
  currentConfig,
  onComplete,
  onClose,
}: OnboardingModalProps) {
  const [setupChoice, setSetupChoice] = useState<"mock" | "byok">(initialMode);
  const [provider, setProvider] = useState<Exclude<LlmMode, "mock">>(
    currentConfig.mode === "mock" ? "gemini" : currentConfig.mode
  );
  const [apiKey, setApiKey] = useState<string>(currentConfig.apiKey);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedProvider =
    PROVIDERS.find((p) => p.id === provider) ?? PROVIDERS[0];

  const handleConfirm = () => {
    if (setupChoice === "mock") {
      setError(null);
      onComplete({ mode: "mock", apiKey: "" });
      return;
    }

    if (!apiKey.trim()) {
      setError(
        `Paste your ${selectedProvider.label} API key to continue, or switch to Mock Demo Mode.`
      );
      return;
    }

    setError(null);
    onComplete({ mode: provider, apiKey: apiKey.trim() });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-surface-enter w-full max-w-xl overflow-hidden rounded-lg border border-hairline bg-limestone shadow-none">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-hairline bg-stone-surface px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
              Workbench Setup
            </p>
            <h2
              id="onboarding-title"
              className="mt-1 font-serif text-2xl font-normal tracking-[-0.015em] text-ink"
            >
              Choose a workspace mode.
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close setup dialog"
            onClick={onClose}
            className="rounded border border-transparent p-1 text-slate-muted transition-colors hover:border-hairline hover:bg-limestone hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Mock Demo Option */}
            <button
              type="button"
              aria-pressed={setupChoice === "mock"}
              onClick={() => {
                setSetupChoice("mock");
                setError(null);
              }}
              className={cn(
                "flex flex-col justify-between rounded border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint",
                setupChoice === "mock"
                  ? "border-blueprint bg-blueprint-tint/60"
                  : "border-hairline bg-white hover:bg-stone-surface/50"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    01 / Zero Setup
                  </span>
                  {setupChoice === "mock" ? (
                    <Check className="h-3.5 w-3.5 text-blueprint" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-slate-muted" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-2.5 text-sm font-semibold text-ink">
                  Mock Demo Mode
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                  Run all 4 sample CRE invoices immediately with deterministic
                  extraction &amp; GL coding. No API key required.
                </p>
              </div>
              <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-muted">
                Recommended for preview
              </span>
            </button>

            {/* BYOK Option */}
            <button
              type="button"
              aria-pressed={setupChoice === "byok"}
              onClick={() => {
                setSetupChoice("byok");
                setError(null);
              }}
              className={cn(
                "flex flex-col justify-between rounded border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint",
                setupChoice === "byok"
                  ? "border-blueprint bg-blueprint-tint/60"
                  : "border-hairline bg-white hover:bg-stone-surface/50"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-blueprint">
                    02 / Live Models
                  </span>
                  {setupChoice === "byok" ? (
                    <Check className="h-3.5 w-3.5 text-blueprint" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5 text-slate-muted" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-2.5 text-sm font-semibold text-ink">
                  Bring Your Own Key
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                  Upload any vendor PDF and extract live line items using your
                  own Gemini, OpenAI, or Anthropic key.
                </p>
              </div>
              <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-muted">
                Stored in session only
              </span>
            </button>
          </div>

          {/* Conditional BYOK Key Input Panel */}
          {setupChoice === "byok" ? (
            <div className="specimen-enter space-y-3 rounded border border-hairline bg-stone-surface/70 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted">
                  Provider
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProvider(p.id);
                        setError(null);
                      }}
                      className={cn(
                        "rounded border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint",
                        provider === p.id
                          ? "border-blueprint bg-blueprint text-white"
                          : "border-hairline bg-white text-ink hover:bg-limestone"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="onboarding-api-key"
                  className="text-xs font-medium text-ink"
                >
                  {selectedProvider.label} API Key
                </Label>
                <Input
                  id="onboarding-api-key"
                  type="password"
                  value={apiKey}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={selectedProvider.placeholder}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    if (error) setError(null);
                  }}
                  className="h-9 rounded border-hairline bg-white font-mono text-xs shadow-none focus-visible:border-blueprint"
                />
                <p className="text-[11px] leading-relaxed text-slate-muted">
                  Sent directly per request via{" "}
                  <code className="font-mono text-[10px]" translate="no">
                    X-LLM-Api-Key
                  </code>{" "}
                  and kept only in browser{" "}
                  <code className="font-mono text-[10px]" translate="no">
                    sessionStorage
                  </code>
                  —cleared when you close the tab.
                </p>
              </div>
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="rounded border border-crimson-border bg-crimson-tint px-3 py-2 text-xs text-crimson"
            >
              {error}
            </p>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-stone-surface px-5 py-3.5 sm:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
            Switch anytime in bottom-right settings
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-9 rounded text-xs text-slate-muted hover:bg-limestone hover:text-ink"
            >
              Skip for now
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirm}
              className="h-9 rounded bg-blueprint px-4 text-xs font-medium text-white shadow-none hover:bg-blueprint-hover"
            >
              {setupChoice === "mock" ? "Start in Mock Mode" : "Save Key & Continue"}
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
