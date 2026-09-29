// features/platform-auth/components/login-flow-provider.tsx
"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PlatformLoginNext } from "../types/platform-auth-types";

/**
 * In-memory state for the multi-step admin login (login → setup → backup
 * codes). Lives in the /platform/login layout, so it survives navigation
 * between those screens and is gone on reload or when leaving /platform/login.
 * NEVER written to localStorage / sessionStorage, and never logged.
 */
interface LoginFlowState {
  ticket: string | null;
  next: PlatformLoginNext | null;
  backupCodes: string[] | null;
  /** A one-off message to show on the login screen (e.g. "session expired"). */
  notice: string | null;
}

interface LoginFlowContextValue extends LoginFlowState {
  startFlow: (ticket: string, next: PlatformLoginNext) => void;
  setBackupCodes: (codes: string[]) => void;
  /** Forget everything; optionally leave a notice for the login screen. */
  resetFlow: (notice?: string) => void;
  clearNotice: () => void;
}

const EMPTY: LoginFlowState = { ticket: null, next: null, backupCodes: null, notice: null };

const LoginFlowContext = createContext<LoginFlowContextValue | null>(null);

export function LoginFlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LoginFlowState>(EMPTY);

  const startFlow = useCallback((ticket: string, next: PlatformLoginNext) => {
    setState({ ticket, next, backupCodes: null, notice: null });
  }, []);

  // The ticket has done its job once codes exist — drop it.
  const setBackupCodes = useCallback((codes: string[]) => {
    setState({ ticket: null, next: null, backupCodes: codes, notice: null });
  }, []);

  const resetFlow = useCallback((notice?: string) => {
    setState({ ...EMPTY, notice: notice ?? null });
  }, []);

  const clearNotice = useCallback(() => {
    setState((s) => (s.notice ? { ...s, notice: null } : s));
  }, []);

  const value = useMemo(
    () => ({ ...state, startFlow, setBackupCodes, resetFlow, clearNotice }),
    [state, startFlow, setBackupCodes, resetFlow, clearNotice]
  );

  return <LoginFlowContext.Provider value={value}>{children}</LoginFlowContext.Provider>;
}

export function useLoginFlow(): LoginFlowContextValue {
  const ctx = useContext(LoginFlowContext);
  if (!ctx) throw new Error("useLoginFlow must be used inside <LoginFlowProvider>");
  return ctx;
}
