// features/platform-auth/components/platform-notice-provider.tsx
"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

/**
 * A one-time message handed from one /platform screen to the next (e.g. the
 * verify screen telling the dashboard "Only 2 backup codes left.").
 * Lives in the /platform layout so it survives login → dashboard navigation;
 * memory only, gone on reload. `takeNotice` reads AND clears it.
 */
interface PlatformNoticeContextValue {
  notice: string | null;
  setNotice: (message: string | null) => void;
  clearNotice: () => void;
}

const PlatformNoticeContext = createContext<PlatformNoticeContextValue | null>(null);

export function PlatformNoticeProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNoticeState] = useState<string | null>(null);
  const setNotice = useCallback((message: string | null) => setNoticeState(message), []);
  const clearNotice = useCallback(() => setNoticeState(null), []);
  const value = useMemo(() => ({ notice, setNotice, clearNotice }), [notice, setNotice, clearNotice]);
  return <PlatformNoticeContext.Provider value={value}>{children}</PlatformNoticeContext.Provider>;
}

export function usePlatformNotice(): PlatformNoticeContextValue {
  const ctx = useContext(PlatformNoticeContext);
  if (!ctx) throw new Error("usePlatformNotice must be used inside <PlatformNoticeProvider>");
  return ctx;
}
