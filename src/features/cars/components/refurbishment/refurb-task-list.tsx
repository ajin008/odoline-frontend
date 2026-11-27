// src/features/cars/components/refurbishment/refurb-task-list.tsx
"use client";

import { useState } from "react";
import { Trash2, Loader2, Eye } from "lucide-react";
import { toast } from "sonner";
import {
  RefurbishmentItem,
  refurbishmentApi,
} from "../../api/refurbishment-api";
import {
  useUpdateRefurbItem,
  useDeleteRefurbItem,
} from "../../hooks/use-refurbishment";
import { formatCurrency } from "../../utils/refurbishment-helpers";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";

interface RefurbTaskListProps {
  carId: string;
  items: RefurbishmentItem[];
  progressPercentage: number;
  onViewBill: (url: string) => void;
}

export function RefurbTaskList({
  carId,
  items,
  onViewBill,
}: RefurbTaskListProps) {
  const updateItemMutation = useUpdateRefurbItem();
  const deleteItemMutation = useDeleteRefurbItem(carId);

  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [loadingBillId, setLoadingBillId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    deleteItemMutation.mutate(deleteTargetId, {
      onSettled: () => setDeleteTargetId(null),
    });
  };

  const sortedItems = [...items].sort((a, b) => {
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (timeA !== timeB) return timeA - timeB;
    return a.id.localeCompare(b.id);
  });

  const totalRefurbCost = sortedItems.reduce(
    (sum, item) => sum + Number(item.cost || 0),
    0
  );

  const handleStatusUpdate = (
    itemId: string,
    newStatus: "pending" | "in_progress" | "done"
  ) => {
    setUpdatingItemId(itemId);
    updateItemMutation.mutate(
      {
        itemId,
        data: { status: newStatus },
      },
      {
        onSettled: () => setUpdatingItemId(null),
      }
    );
  };

  const handleViewBill = async (itemId: string) => {
    setLoadingBillId(itemId);
    try {
      const url = await refurbishmentApi.getBillUrl(itemId);
      onViewBill(url);
    } catch {
      toast.error("Failed to generate secure bill preview");
    } finally {
      setLoadingBillId(null);
    }
  };

  if (sortedItems.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-card/70 px-4 py-4 text-center text-xs text-ink-subtle">
        No workshop tasks yet — pick a preset above, or skip straight to the price summary below.
      </div>
    );
  }

  return (
    <div className="font-sans select-none">
      {/* Structured Table Container matching reference */}
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        {/* Desktop Table Header */}
        <div className="hidden border-b border-line bg-canvas/70 px-4 py-2.5 text-[11px] font-medium text-ink-subtle md:grid md:grid-cols-[minmax(0,1fr)_120px_280px_40px] md:items-center md:gap-4">
          <span>Task</span>
          <span className="text-right">Cost</span>
          <span>Status</span>
          <span className="sr-only">Delete</span>
        </div>

        {/* Task Rows */}
        <div className="divide-y divide-line">
          {sortedItems.map((item) => {
            const isThisRowUpdating = updatingItemId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-4 py-3.5 md:grid md:grid-cols-[minmax(0,1fr)_120px_280px_40px] md:items-center md:gap-4"
              >
                {/* Col 1: Task Name + Vendor + Bill */}
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2 md:block">
                    <div className="truncate text-sm font-semibold text-ink">
                      {item.item_name}
                    </div>
                    <div className="font-mono text-sm font-semibold tabular-nums text-ink md:hidden">
                      ₹{formatCurrency(item.cost)}
                    </div>
                  </div>

                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                    <span>
                      {item.vendor_type === "inhouse"
                        ? "In-house workshop"
                        : item.vendor_name || "Outside vendor"}
                    </span>
                    {item.bill_url && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => handleViewBill(item.id)}
                          disabled={loadingBillId === item.id}
                          className="inline-flex cursor-pointer items-center gap-1 font-medium text-accent hover:underline disabled:opacity-50"
                        >
                          {loadingBillId === item.id ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <Eye className="size-3" />
                          )}
                          <span>View bill</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Col 2: Cost (Desktop) */}
                <div className="hidden text-right font-mono text-sm font-semibold tabular-nums text-ink md:block">
                  ₹{formatCurrency(item.cost)}
                </div>

                {/* Col 3: Raised Status Segmented Control */}
                <div className="flex items-center justify-between gap-2 md:block">
                  <div className="grid flex-1 grid-cols-3 items-center gap-0.5 rounded-xl bg-inset p-1 md:w-full">
                    <button
                      type="button"
                      disabled={isThisRowUpdating}
                      onClick={() => handleStatusUpdate(item.id, "pending")}
                      className={[
                        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-all disabled:opacity-50",
                        item.status === "pending"
                          ? "border border-line bg-card font-semibold text-ink shadow-2xs"
                          : "font-medium text-ink-muted hover:text-ink",
                      ].join(" ")}
                    >
                      {item.status === "pending" && (
                        <span className="size-1.5 shrink-0 rounded-full bg-warning" />
                      )}
                      <span>Pending</span>
                    </button>

                    <button
                      type="button"
                      disabled={isThisRowUpdating}
                      onClick={() => handleStatusUpdate(item.id, "in_progress")}
                      className={[
                        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-all disabled:opacity-50",
                        item.status === "in_progress"
                          ? "border border-line bg-card font-semibold text-ink shadow-2xs"
                          : "font-medium text-ink-muted hover:text-ink",
                      ].join(" ")}
                    >
                      {item.status === "in_progress" && (
                        <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                      )}
                      <span className="truncate">In progress</span>
                    </button>

                    <button
                      type="button"
                      disabled={isThisRowUpdating}
                      onClick={() => handleStatusUpdate(item.id, "done")}
                      className={[
                        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-all disabled:opacity-50",
                        item.status === "done"
                          ? "border border-line bg-card font-semibold text-ink shadow-2xs"
                          : "font-medium text-ink-muted hover:text-ink",
                      ].join(" ")}
                    >
                      {item.status === "done" && (
                        <span className="size-1.5 shrink-0 rounded-full bg-success" />
                      )}
                      <span>Done</span>
                    </button>
                  </div>

                  {/* Mobile Delete */}
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(item.id)}
                    disabled={deleteItemMutation.isPending}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-danger-light hover:text-danger md:hidden"
                    title="Delete task"
                    aria-label={`Delete ${item.item_name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                {/* Col 4: Delete (Desktop) */}
                <div className="hidden justify-end md:flex">
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(item.id)}
                    disabled={deleteItemMutation.isPending}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-danger-light hover:text-danger"
                    title="Delete task"
                    aria-label={`Delete ${item.item_name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Total Row */}
        <div className="flex items-center justify-between border-t border-line bg-canvas/70 px-4 py-3 md:grid md:grid-cols-[minmax(0,1fr)_120px_280px_40px] md:gap-4">
          <span className="text-xs font-medium text-ink-muted">
            Total refurbishment
          </span>
          <span className="text-right font-mono text-sm font-bold tabular-nums text-ink">
            ₹{formatCurrency(totalRefurbCost)}
          </span>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteItemMutation.isPending}
        title="Delete workshop task"
        description="Are you sure you want to delete this task? Its cost will be removed from the vehicle landing price."
        confirmText="Delete task"
        cancelText="Cancel"
        variant="danger"
        icon={<Trash2 className="size-5 text-danger" strokeWidth={2} />}
      />
    </div>
  );
}
