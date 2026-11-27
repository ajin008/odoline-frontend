"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  X,
} from "lucide-react";

export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      offset={{ top: 20, right: 20 }}
      mobileOffset={{ top: 14, left: 14, right: 14 }}
      gap={10}
      duration={4000}
      closeButton
      icons={{
        success: (
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-success-light text-success">
            <CheckCircle2 className="size-4" strokeWidth={2.25} />
          </span>
        ),
        error: (
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-danger-light text-danger">
            <XCircle className="size-4" strokeWidth={2.25} />
          </span>
        ),
        warning: (
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-warning-light text-warning">
            <AlertTriangle className="size-4" strokeWidth={2.25} />
          </span>
        ),
        info: (
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent-light text-accent">
            <Info className="size-4" strokeWidth={2.25} />
          </span>
        ),
        loading: (
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent-light text-accent">
            <Loader2 className="size-4 animate-spin" strokeWidth={2.25} />
          </span>
        ),
        close: <X className="size-3.5" strokeWidth={2.25} />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group relative flex w-full sm:w-[360px] items-center gap-3 overflow-hidden rounded-2xl border border-line bg-elevated py-3.5 pl-5 pr-4 text-ink shadow-float font-sans select-none before:absolute before:inset-y-2.5 before:left-1.5 before:w-1 before:rounded-full before:bg-ink/20",
          default: "border-line before:bg-accent",
          success: "border-success/25 before:bg-success",
          error: "border-danger/30 before:bg-danger",
          warning: "border-warning/30 before:bg-warning",
          info: "border-accent/25 before:bg-accent",
          loading: "border-line before:bg-accent/60",
          icon: "m-0 flex shrink-0 items-center justify-center",
          content: "flex min-w-0 flex-1 flex-col gap-0.5 pr-6",
          title:
            "font-heading text-[13px] font-bold leading-snug tracking-[-0.01em] text-ink",
          description: "text-xs font-normal leading-relaxed text-ink-muted",
          closeButton:
            "absolute right-2.5 top-2.5 flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink-subtle transition-colors hover:bg-inset hover:text-ink",
          actionButton:
            "ml-auto shrink-0 cursor-pointer rounded-full bg-cta px-3 py-1.5 text-[11px] font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover",
          cancelButton:
            "shrink-0 cursor-pointer rounded-full border border-line bg-canvas px-3 py-1.5 text-[11px] font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink",
        },
      }}
    />
  );
}
