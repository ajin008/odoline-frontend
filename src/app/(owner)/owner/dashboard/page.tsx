import { DashboardStats } from "@/src/features/dashboard/components/DashboardStats";
import { FinancialSnapshot } from "@/src/features/dashboard/components/FinancialSnapshot";
import { NeedsAttention } from "@/src/features/dashboard/components/NeedsAttention";
import { QuickActions } from "@/src/features/dashboard/components/QuickActions";

export default function DashboardPage() {
  return (
    <div className="w-full space-y-5 font-sans">
      {/* Quick Action Bar */}
      <QuickActions />

      {/* Tier 1: Core Stock KPI Strip */}
      <DashboardStats />

      {/* Tier 2: Capital Overview & Needs Attention */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="flex lg:col-span-8">
          <FinancialSnapshot />
        </div>
        <div className="flex lg:col-span-4">
          <NeedsAttention />
        </div>
      </div>
    </div>
  );
}
