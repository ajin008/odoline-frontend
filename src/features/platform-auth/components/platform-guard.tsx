// features/platform-auth/components/platform-guard.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePlatformMe } from "../hooks/use-platform-me";
import { PlatformFullPageSpinner } from "./platform-spinner";

/**
 * Protects everything under /platform except the login screens.
 * - Renders NOTHING protected until /me has succeeded (spinner meanwhile),
 *   so there's no flash of admin content.
 * - /me failing means the client's refresh attempt also failed → login.
 * - Back/forward cache: a page restored from bfcache keeps its old React
 *   state (e.g. after logout). On such a restore, hide the content and
 *   reload so the session is checked again.
 */
export function PlatformGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const me = usePlatformMe();
  const [restoredFromBfcache, setRestoredFromBfcache] = useState(false);

  useEffect(() => {
    if (me.isError) router.replace("/platform/login");
  }, [me.isError, router]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setRestoredFromBfcache(true);
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  if (restoredFromBfcache || !me.data) return <PlatformFullPageSpinner />;
  return <>{children}</>;
}
