// features/platform-auth/components/platform-auth-ui.tsx
// Small building blocks shared by the platform auth screens (design-system.md §6).
import { Loader2 } from "lucide-react";

/** Framed card (§6.4). Holds the page's single <h1>. */
export function AuthCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.75rem] border border-line bg-inset p-1.5 shadow-float sm:p-2">
      <div className="rounded-[1.35rem] border border-line bg-card p-6 sm:p-8">
        {eyebrow && (
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            {eyebrow}
          </div>
        )}
        <h1 className="font-heading text-[1.75rem] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{description}</p>
        )}
        <div className="mt-7">{children}</div>
      </div>
    </section>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingText?: string;
};

const BUTTON_BASE =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export function PrimaryButton({ loading, loadingText, children, className = "", disabled, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={`${BUTTON_BASE} bg-cta text-cta-ink shadow-bento hover:bg-cta-hover ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function SecondaryButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`${BUTTON_BASE} border border-line bg-card text-ink hover:bg-inset ${className}`}
    >
      {children}
    </button>
  );
}

/** Inline error (role="alert") — shown instead of toasts so it can't be missed. */
export function FormAlert({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-danger/20 bg-danger-light px-4 py-3 text-sm font-medium text-danger">
      {children}
    </p>
  );
}

/** Neutral information banner. */
export function FormNotice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="rounded-xl border border-line bg-inset px-4 py-3 text-sm font-medium text-ink">
      {children}
    </p>
  );
}
