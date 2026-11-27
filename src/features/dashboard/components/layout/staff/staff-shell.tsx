"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { useAuth } from "@/src/features/auth/hooks/use-me";
import { AuthSplash } from "@/src/features/auth/component/auth-splash";
import { StaffSidebar } from "./staff-sidebar";
import { StaffNavbar } from "./staff-navbar";
import { StaffBottomTabs } from "./staff-bottom-tabs";

export function StaffShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, status, error } = useAuth();
  const isUnauthorized = isAxiosError(error) && error.response?.status === 401;

  // Role guard: non-owner staff (sales and cro) with is_active === true can access staff routes
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated" || isUnauthorized || (user && !user.is_active)) {
      router.replace("/login");
    } else if (status === "authenticated" && user && user.role === "owner") {
      router.replace("/owner/dashboard");
    }
  }, [user, status, isUnauthorized, router]);

  if (status === "loading") {
    return <AuthSplash />;
  }

  if (status !== "authenticated" || !user || user.role === "owner" || !user.is_active) {
    return null;
  }

  return (
    <div className="flex h-[100dvh] max-h-[100dvh] gap-3 overflow-hidden bg-canvas p-0 text-ink antialiased md:p-3">
      {/* Desktop Framed Deep-Ink Sidebar */}
      <div className="hidden shrink-0 md:flex md:w-[212px] lg:w-[232px]">
        <StaffSidebar />
      </div>

      {/* Unified Right SaaS Workspace Panel */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-none border-0 border-line bg-card md:rounded-2xl md:border md:shadow-bento">
        <StaffNavbar />
        <main className="flex flex-1 flex-col overflow-y-auto overscroll-y-contain px-4 py-4 pb-28 sm:px-6 sm:py-5 md:pb-8 lg:px-7">
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden">
        <StaffBottomTabs />
      </div>
    </div>
  );
}
