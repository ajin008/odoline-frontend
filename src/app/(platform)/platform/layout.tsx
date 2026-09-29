// app/(platform)/platform/layout.tsx
// Platform-admin area. Its OWN layout: no tenant navigation, no tenant
// providers or hooks (the root layout only supplies React Query + theme).
// Children: login/* (public) and (protected)/* (guarded).
import type { Metadata } from "next";
import { PlatformNoticeProvider } from "@/src/features/platform-auth/components/platform-notice-provider";

export const metadata: Metadata = {
  title: "Odoline Admin",
  robots: { index: false, follow: false },
};

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return <PlatformNoticeProvider>{children}</PlatformNoticeProvider>;
}
