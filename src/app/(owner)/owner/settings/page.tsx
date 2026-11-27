import { Suspense } from "react";
import { SettingsShell } from "@/src/features/settings/components/settings-shell";

export const metadata = {
  title: "Settings | Odoline",
  description:
    "Manage your owner profile, showroom geofence, and department schedules.",
};

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full animate-pulse space-y-4">
          <div className="h-10 w-48 rounded-xl border border-line bg-inset" />
          <div className="h-64 w-full rounded-2xl border border-line bg-inset" />
        </div>
      }
    >
      <SettingsShell />
    </Suspense>
  );
}
