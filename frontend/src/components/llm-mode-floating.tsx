"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, Play, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { LlmClientConfig, LlmMode } from "@/lib/types";

interface LlmModeFloatingProps {
  config: LlmClientConfig;
  serverProvider: LlmMode | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (next: LlmClientConfig) => void;
}

const BYOK_PROVIDERS: {
  value: Exclude<LlmMode, "mock">;
  label: string;
  placeholder: string;
}[] = [
  { value: "gemini", label: "Google Gemini", placeholder: "AIzaSy…" },
  { value: "openai", label: "OpenAI", placeholder: "sk-proj-…" },
  { value: "anthropic", label: "Anthropic", placeholder: "sk-ant-…" },
];

const PROVIDER_SHORT_LABEL: Record<LlmMode, string> = {
  mock: "Mock Demo",
  gemini: "BYOK · Gemini",
  openai: "BYOK · OpenAI",
  anthropic: "BYOK · Anthropic",
};

export function LlmModeFloating({
  config,
  serverProvider,
  open,
  onOpenChange,
  onChange,
}: LlmModeFloatingProps) {
  const [showKey, setShowKey] = useState(false);
  const [lastByokProvider, setLastByokProvider] =
    useState<Exclude<LlmMode, "mock">>("gemini");
  const containerRef = useRef<HTMLDivElement>(null);

  const isMock = config.mode === "mock";
  const hasKey = config.apiKey.trim().length > 0;
  const currentByokProvider: Exclude<LlmMode, "mock"> =
    config.mode === "mock" ? lastByokProvider : config.mode;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, onOpenChange]);

  const statusDotClass = isMock
    ? "bg-ochre"
    : hasKey
      ? "bg-blueprint"
      : "bg-crimson";

  const activeProviderMeta =
    BYOK_PROVIDERS.find((p) => p.value === currentByokProvider) ??
    BYOK_PROVIDERS[0];

  return (
    <div
      ref={containerRef}
      className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2.5"
    >
      {open ? (
        <div
          role="dialog"
          aria-label="Model & API Key Settings"
          className="modal-surface-enter w-80 rounded-lg border border-hairline bg-limestone p-4 shadow-none"
        >
          <div className="mb-3 flex items-start justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <h2 className="font-serif text-lg font-normal leading-tight text-ink">
                Inference Mode
              </h2>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-muted">
                Server default:{" "}
                <span className="text-ink" translate="no">
                  {serverProvider ?? "unknown"}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close inference settings"
              className="rounded border border-transparent p-1 text-slate-muted transition-colors hover:border-hairline hover:bg-stone-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 rounded border border-hairline bg-stone-surface p-1">
            <button
              type="button"
              aria-pressed={isMock}
              onClick={() => onChange({ ...config, mode: "mock" })}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint",
                isMock
                  ? "border border-hairline bg-white text-ink"
                  : "border border-transparent text-slate-muted hover:text-ink"
              )}
            >
              <Play className="h-3 w-3 text-ochre" aria-hidden="true" />
              Mock Demo
            </button>
            <button
              type="button"
              aria-pressed={!isMock}
              onClick={() => onChange({ ...config, mode: currentByokProvider })}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint",
                !isMock
                  ? "border border-hairline bg-white text-ink"
                  : "border border-transparent text-slate-muted hover:text-ink"
              )}
            >
              <KeyRound className="h-3 w-3 text-blueprint" aria-hidden="true" />
              Bring Key
            </button>
          </div>

          {isMock ? (
            <p className="mt-3 rounded border border-ochre-border bg-ochre-tint px-3 py-2 text-xs leading-relaxed text-ochre">
              Key-free deterministic mode. Ideal for reviewing the 4 preloaded
              sample PDFs, Decimal math gates, and Yardi export.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="byok-provider"
                  className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted"
                >
                  Provider
                </Label>
                <Select
                  value={currentByokProvider}
                  onValueChange={(val) => {
                    const nextProvider = val as Exclude<LlmMode, "mock">;
                    setLastByokProvider(nextProvider);
                    onChange({ ...config, mode: nextProvider });
                  }}
                >
                  <SelectTrigger
                    id="byok-provider"
                    className="h-9 rounded border-hairline bg-white text-xs shadow-none"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-hairline bg-limestone shadow-none">
                    {BYOK_PROVIDERS.map((p) => (
                      <SelectItem
                        key={p.value}
                        value={p.value}
                        className="text-xs"
                      >
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="byok-api-key"
                    className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-muted"
                  >
                    API Key
                  </Label>
                  {hasKey ? (
                    <button
                      type="button"
                      onClick={() => onChange({ ...config, apiKey: "" })}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-muted transition-colors hover:text-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint rounded-sm"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Clear
                    </button>
                  ) : null}
                </div>
                <div className="relative">
                  <Input
                    id="byok-api-key"
                    type={showKey ? "text" : "password"}
                    value={config.apiKey}
                    onChange={(e) =>
                      onChange({ ...config, apiKey: e.target.value })
                    }
                    placeholder={activeProviderMeta.placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    className="h-9 rounded border-hairline bg-white pr-9 font-mono text-xs shadow-none focus-visible:border-blueprint"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    aria-label={showKey ? "Hide API key" : "Show API key"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint"
                  >
                    {showKey ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] leading-snug text-slate-muted">
                  Kept only in{" "}
                  <code className="font-mono text-[10px]" translate="no">
                    sessionStorage
                  </code>{" "}
                  and sent per request; never stored on the server.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* Flat Hairline Trigger Button */}
      <Button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        className="h-9 gap-2 rounded border border-hairline bg-limestone px-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-ink shadow-none transition-colors hover:border-blueprint hover:bg-stone-surface"
      >
        <span className={`h-2 w-2 rounded-full ${statusDotClass}`} />
        {isMock ? (
          <Play className="h-3 w-3 text-ochre" aria-hidden="true" />
        ) : (
          <KeyRound className="h-3 w-3 text-blueprint" aria-hidden="true" />
        )}
        <span>{PROVIDER_SHORT_LABEL[config.mode]}</span>
      </Button>
    </div>
  );
}
