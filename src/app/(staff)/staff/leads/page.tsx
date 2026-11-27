"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { LeadModal } from "@/src/features/leads/components/lead-modal";
import { LeadList } from "@/src/features/leads/components/lead-list";

export default function StaffLeadsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: user } = useMe();
  const isCro = user?.role === "cro";

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Customer Leads
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Manage buyer enquiries, follow-ups, test drives, and customer contacts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="hidden shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:inline-flex"
        >
          <UserPlus className="size-3.5" strokeWidth={2.25} />
          <span>Add lead</span>
        </button>
      </div>

      {/* Infinite Leads List */}
      <LeadList showStaffFilter={isCro} showAssignedRep={isCro} />

      {/* Add Lead Modal */}
      <LeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
