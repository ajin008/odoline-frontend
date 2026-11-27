/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { User, MapPin, Layers } from "lucide-react";
import { ProfileSettings } from "./profile-settings";
import { ShowroomSetupSettings } from "./showroom-setup-settings";
import { DepartmentSettings } from "./department-settings";

const SETTINGS_TABS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "showroom", label: "Geofence", icon: MapPin },
  { key: "department", label: "Departments", icon: Layers },
] as const;

type SettingsTabKey = (typeof SETTINGS_TABS)[number]["key"];

export function SettingsShell() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab") as SettingsTabKey | null;
  const initialTab: SettingsTabKey =
    tabParam && SETTINGS_TABS.some((t) => t.key === tabParam)
      ? tabParam
      : "profile";

  const [activeTab, setActiveTab] = useState<SettingsTabKey>(initialTab);

  useEffect(() => {
    if (tabParam && SETTINGS_TABS.some((t) => t.key === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (key: SettingsTabKey) => {
    setActiveTab(key);
    router.replace(`/owner/settings?tab=${key}`, { scroll: false });
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Segmented Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Settings
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Manage your owner profile, showroom geofence, and department schedules.
          </p>
        </div>

        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={[
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                  isActive
                    ? "bg-cta text-cta-ink shadow-bento"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                <Icon className="size-3.5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab View */}
      <div className="pt-0.5">
        {activeTab === "profile" && <ProfileSettings />}
        {activeTab === "showroom" && <ShowroomSetupSettings />}
        {activeTab === "department" && <DepartmentSettings />}
      </div>
    </div>
  );
}
