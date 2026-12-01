/* eslint-disable react-hooks/incompatible-library */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/src/features/auth/hooks/use-me";
import { useChangeStage } from "../hooks/use-lead-stage";
import type { Lead, LeadStage } from "../types/lead-types";
import { carsApi } from "@/src/features/cars/api/cars-api";
import { CustomSelect } from "@/src/components/ui/custom-select";
import { useConfig } from "@/src/features/settings/hooks/use-config";
import { useCreateBooking } from "@/src/features/booking/hooks/use-booking-actions";
import {
  advanceAgreementSchema,
  type AdvanceAgreementFormValues,
} from "@/src/features/booking/schemas/booking-schemas";
import { numberToWordsRupees } from "@/src/features/booking/utils/number-to-words";
import type { PaymentMethod } from "@/src/features/booking/types/booking-types";
import { formatIndianNumber } from "@/src/lib/formatters";
import {
  ChevronRight,
  ChevronLeft,
  Trophy,
  XCircle,
  Loader2,
  X,
  Check,
  ShoppingBag,
  Car,
  Tag,
  CreditCard,
  RefreshCw,
  SearchX,
  MoreHorizontal,
  FileText,
  Banknote,
  Building2,
  QrCode,
  Coins,
  Wallet,
  type LucideIcon,
} from "lucide-react";

interface LeadStageControlProps {
  lead: Lead;
}

const ACTIVE_STAGES: LeadStage[] = [
  "new",
  "contacted",
  "test_drive",
  "discussion",
];

const STAGE_CONFIG: Record<
  LeadStage,
  { label: string; shortLabel: string; description: string }
> = {
  new: {
    label: "New Lead",
    shortLabel: "New",
    description: "Initial inquiry recorded",
  },
  contacted: {
    label: "Contacted",
    shortLabel: "Contacted",
    description: "First contact established",
  },
  test_drive: {
    label: "Test Drive",
    shortLabel: "Test Drive",
    description: "Vehicle test drive done",
  },
  discussion: {
    label: "Discussion / Negotiation",
    shortLabel: "Discussion",
    description: "Price/Terms negotiation",
  },
  won: {
    label: "Won",
    shortLabel: "Won",
    description: "Deal closed successfully",
  },
  lost: {
    label: "Lost",
    shortLabel: "Lost",
    description: "Lead dropped or lost",
  },
};

const stageConfigMap = new Map<LeadStage, (typeof STAGE_CONFIG)[LeadStage]>([
  ["new", STAGE_CONFIG.new],
  ["contacted", STAGE_CONFIG.contacted],
  ["test_drive", STAGE_CONFIG.test_drive],
  ["discussion", STAGE_CONFIG.discussion],
  ["won", STAGE_CONFIG.won],
  ["lost", STAGE_CONFIG.lost],
]);

function getStageConfig(stage: LeadStage) {
  return stageConfigMap.get(stage) || STAGE_CONFIG.new;
}

const COMMON_LOST_REASONS = [
  "Bought elsewhere",
  "Price too high",
  "Loan rejected",
  "Changed mind / no longer buying",
  "Car model not available",
  "Other",
];

const LOST_REASON_CONFIG: Record<
  string,
  { label: string; icon: LucideIcon; colorBg: string; colorText: string }
> = {
  "Bought elsewhere": {
    label: "Bought Elsewhere",
    icon: ShoppingBag,
    colorBg: "bg-blue-500/10",
    colorText: "text-blue-500",
  },
  "Price too high": {
    label: "Price Too High",
    icon: Tag,
    colorBg: "bg-amber-500/10",
    colorText: "text-amber-500",
  },
  "Loan rejected": {
    label: "Loan Rejected",
    icon: CreditCard,
    colorBg: "bg-purple-500/10",
    colorText: "text-purple-500",
  },
  "Changed mind / no longer buying": {
    label: "Changed Mind",
    icon: RefreshCw,
    colorBg: "bg-indigo-500/10",
    colorText: "text-indigo-500",
  },
  "Car model not available": {
    label: "Model Unavailable",
    icon: SearchX,
    colorBg: "bg-pink-500/10",
    colorText: "text-pink-500",
  },
  Other: {
    label: "Other Reason",
    icon: MoreHorizontal,
    colorBg: "bg-slate-500/10",
    colorText: "text-slate-500",
  },
};

const lostReasonConfigMap = new Map<
  string,
  { label: string; icon: LucideIcon; colorBg: string; colorText: string }
>([
  ["Bought elsewhere", LOST_REASON_CONFIG["Bought elsewhere"]],
  ["Price too high", LOST_REASON_CONFIG["Price too high"]],
  ["Loan rejected", LOST_REASON_CONFIG["Loan rejected"]],
  [
    "Changed mind / no longer buying",
    LOST_REASON_CONFIG["Changed mind / no longer buying"],
  ],
  ["Car model not available", LOST_REASON_CONFIG["Car model not available"]],
  ["Other", LOST_REASON_CONFIG["Other"]],
]);

function getLostReasonConfig(reason: string) {
  return lostReasonConfigMap.get(reason) || LOST_REASON_CONFIG["Other"];
}

function formatCurrency(amountStr: string | null): string {
  if (!amountStr) return "";
  const num = Number(amountStr);
  if (isNaN(num)) return amountStr;
  return `₹${num.toLocaleString("en-IN")}`;
}

const PAYMENT_METHOD_OPTIONS = [
  { value: "cash", label: "Cash", icon: <Banknote className="h-3.5 w-3.5" /> },
  {
    value: "bank_transfer",
    label: "Bank Transfer / NEFT / RTGS",
    icon: <Building2 className="h-3.5 w-3.5" />,
  },
  {
    value: "upi",
    label: "UPI / GPay / PhonePe",
    icon: <QrCode className="h-3.5 w-3.5" />,
  },
  {
    value: "card",
    label: "Credit / Debit Card",
    icon: <CreditCard className="h-3.5 w-3.5" />,
  },
  {
    value: "cheque",
    label: "Cheque",
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  {
    value: "loan",
    label: "Bank Loan / Finance",
    icon: <Coins className="h-3.5 w-3.5" />,
  },
  {
    value: "exchange",
    label: "Exchange Car",
    icon: <Car className="h-3.5 w-3.5" />,
  },
  {
    value: "other",
    label: "Other Method",
    icon: <Wallet className="h-3.5 w-3.5" />,
  },
];

export function LeadStageControl({ lead }: LeadStageControlProps) {
  const { user } = useAuth();
  const isCro = user?.role === "cro";

  const changeStageMutation = useChangeStage(lead.id);
  const createBookingMutation = useCreateBooking();
  const { data: configData } = useConfig();

  // Modals state
  const [isWonOpen, setIsWonOpen] = useState(false);
  const [wonStep, setWonStep] = useState<"won" | "advance">("won");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [wonPrice, setWonPrice] = useState("");
  const [wonNotes, setWonNotes] = useState("");

  const [isLostOpen, setIsLostOpen] = useState(false);
  const [selectedReasonOption, setSelectedReasonOption] = useState(
    COMMON_LOST_REASONS[0]
  );
  const [customReason, setCustomReason] = useState("");
  const [lostNotes, setLostNotes] = useState("");

  // In-stock cars query for Won dialog picker
  const { data: inStockCars, isLoading: isCarsLoading } = useQuery({
    queryKey: ["cars", "in-stock-picker"],
    queryFn: () => carsApi.getList({ statuses: ["in_stock"] }),
    enabled: isWonOpen,
  });

  // Step 2 Form Hook
  const {
    register: registerAdvance,
    handleSubmit: handleSubmitAdvance,
    setValue: setAdvanceValue,
    setError: setErrorAdvance,
    watch: watchAdvance,
    reset: resetAdvance,
    formState: { errors: advanceErrors },
  } = useForm<AdvanceAgreementFormValues>({
    resolver: zodResolver(advanceAgreementSchema),
    defaultValues: {
      advance_amount: "",
      advance_method: "cash",
      advance_reference: "",
      advance_receipt_date: new Date().toISOString().split("T")[0],
      balance_due_days: "",
    },
  });

  const watchAdvanceAmount = watchAdvance("advance_amount");
  const watchMethod = watchAdvance("advance_method") || "cash";

  const amountInWords = watchAdvanceAmount
    ? numberToWordsRupees(watchAdvanceAmount)
    : "";

  const calculatedBalance =
    wonPrice &&
    watchAdvanceAmount &&
    !isNaN(Number(wonPrice)) &&
    !isNaN(Number(watchAdvanceAmount))
      ? Math.max(0, Number(wonPrice) - Number(watchAdvanceAmount))
      : null;

  const currentStage = lead.stage;
  const isTerminal = currentStage === "won" || currentStage === "lost";
  const activeIndex = ACTIVE_STAGES.indexOf(currentStage as LeadStage);

  const prevActiveStage =
    activeIndex > 0 ? ACTIVE_STAGES[activeIndex - 1] : null;
  const nextActiveStage =
    activeIndex >= 0 && activeIndex < ACTIVE_STAGES.length - 1
      ? ACTIVE_STAGES[activeIndex + 1]
      : null;

  const handleAdvanceStage = () => {
    if (!nextActiveStage) return;
    changeStageMutation.mutate({
      to_stage: nextActiveStage,
    });
  };

  const handlePrevStage = () => {
    if (!prevActiveStage) return;
    changeStageMutation.mutate({
      to_stage: prevActiveStage,
    });
  };

  const handleOpenWonModal = () => {
    setIsWonOpen(true);
    setWonStep("won");
    setSelectedCarId("");
    setWonPrice("");
    setWonNotes("");
    resetAdvance({
      advance_amount: "",
      advance_method: "cash",
      advance_reference: "",
      advance_receipt_date: new Date().toISOString().split("T")[0],
      balance_due_days: "",
    });
  };

  const handleProceedToAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarId || !wonPrice || Number(wonPrice) < 3000) return;
    setWonStep("advance");
  };

  const onSubmitAdvance = (data: AdvanceAgreementFormValues) => {
    const advNum = Number(data.advance_amount);
    const wonNum = Number(wonPrice);

    if (advNum < 3000) {
      setErrorAdvance("advance_amount", {
        type: "manual",
        message: "Advance amount must be at least ₹3,000",
      });
      return;
    }

    if (wonNum && advNum > wonNum) {
      setErrorAdvance("advance_amount", {
        type: "manual",
        message: `Advance amount cannot exceed agreed deal price (${formatCurrency(wonPrice)})`,
      });
      return;
    }

    createBookingMutation.mutate(
      {
        lead_id: lead.id,
        won_car_id: selectedCarId,
        won_price: wonPrice,
        closing_notes: wonNotes.trim() || undefined,
        advance_amount: data.advance_amount,
        advance_method: data.advance_method as PaymentMethod,
        advance_reference: data.advance_reference?.trim() || undefined,
        advance_receipt_date: data.advance_receipt_date || undefined,
        balance_due_days: data.balance_due_days
          ? Number(data.balance_due_days)
          : undefined,
      },
      {
        onSuccess: () => {
          setIsWonOpen(false);
          setWonStep("won");
        },
        onError: (err: unknown) => {
          const axiosErr = err as {
            response?: { data?: { error?: { code?: string } } };
          };
          const code = axiosErr?.response?.data?.error?.code;
          if (code === "CAR_ALREADY_BOOKED") {
            setWonStep("won");
          }
        },
      }
    );
  };

  const handleLostSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalReason =
      selectedReasonOption === "Other"
        ? customReason.trim()
        : selectedReasonOption;

    if (!finalReason) return;

    changeStageMutation.mutate(
      {
        to_stage: "lost",
        lost_reason: finalReason,
        notes: lostNotes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setIsLostOpen(false);
        },
      }
    );
  };

  const selectedCarObj = inStockCars?.data?.find((c) => c.id === selectedCarId);
  const selectedCarLabel = selectedCarObj
    ? `${selectedCarObj.year} ${selectedCarObj.make} ${selectedCarObj.model} (${selectedCarObj.reg_number})`
    : "Vehicle Selected";

  const showroomName = configData?.showroom_name || "Odoline";

  return (
    <div className="space-y-4 font-sans select-none">
      {/* MOBILE STAGE CARD (< 640px) */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-line bg-canvas p-4 sm:hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Pipeline stage
            </span>
            <p className="mt-0.5 font-heading text-base font-extrabold text-ink">
              {getStageConfig(currentStage).label}
            </p>
          </div>

          {isTerminal ? (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${
                currentStage === "won"
                  ? "bg-success-light text-success"
                  : "bg-danger-light text-danger"
              }`}
            >
              {currentStage === "won" ? "Won deal" : "Lost lead"}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent tabular-nums">
              Step {activeIndex + 1} of 5
            </span>
          )}
        </div>

        {/* 5-Segment Track */}
        <div className="grid grid-cols-5 gap-1.5">
          {ACTIVE_STAGES.map((stg, idx) => {
            const isCurrent = currentStage === stg;
            const isPassed = activeIndex > idx && !isTerminal;

            return (
              <div
                key={stg}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "bg-cta"
                    : isPassed
                      ? "bg-success"
                      : "bg-inset"
                }`}
              />
            );
          })}
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${
              currentStage === "won"
                ? "bg-success"
                : currentStage === "lost"
                  ? "bg-danger"
                  : "bg-inset"
            }`}
          />
        </div>

        {/* Mobile Actions */}
        {!isTerminal && (
          <div className="space-y-2 pt-0.5">
            {nextActiveStage && (
              <button
                type="button"
                onClick={handleAdvanceStage}
                disabled={changeStageMutation.isPending}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-4 py-2.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
              >
                {changeStageMutation.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                <span>
                  Move to {getStageConfig(nextActiveStage).shortLabel}
                </span>
                <ChevronRight className="size-3.5" />
              </button>
            )}

            <div className="flex items-center gap-2">
              {prevActiveStage && (
                <button
                  type="button"
                  onClick={handlePrevStage}
                  disabled={changeStageMutation.isPending}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1 truncate rounded-full border border-line bg-card px-2 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
                >
                  <ChevronLeft className="size-3.5 shrink-0" />
                  <span className="truncate">
                    {getStageConfig(prevActiveStage).shortLabel}
                  </span>
                </button>
              )}

              {!isCro && (
                <button
                  type="button"
                  onClick={handleOpenWonModal}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-success/30 bg-success-light px-2 py-2 text-xs font-semibold text-success transition-colors hover:bg-success hover:text-inverse"
                >
                  <Trophy className="size-3.5 shrink-0" strokeWidth={2.25} />
                  <span>Won</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsLostOpen(true);
                  setSelectedReasonOption(COMMON_LOST_REASONS[0]);
                  setCustomReason("");
                  setLostNotes("");
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-danger/25 bg-danger-light px-2 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-inverse"
              >
                <XCircle className="size-3.5 shrink-0" strokeWidth={2.25} />
                <span>Lost</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DESKTOP STAGE CONTROL (>= 640px) */}
      <div className="hidden space-y-4 rounded-2xl border border-line bg-canvas p-5 sm:block">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Pipeline stage
              </span>
              {isTerminal && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${
                    currentStage === "won"
                      ? "bg-success-light text-success"
                      : "bg-danger-light text-danger"
                  }`}
                >
                  {currentStage === "won" ? "Won deal" : "Lost lead"}
                </span>
              )}
            </div>
            <p className="font-heading text-base font-extrabold tracking-tight text-ink">
              {getStageConfig(currentStage).label}
            </p>
          </div>

          {!isTerminal && (
            <div className="flex flex-wrap items-center gap-2">
              {prevActiveStage && (
                <button
                  type="button"
                  onClick={handlePrevStage}
                  disabled={changeStageMutation.isPending}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>{getStageConfig(prevActiveStage).shortLabel}</span>
                </button>
              )}

              {nextActiveStage && (
                <button
                  type="button"
                  onClick={handleAdvanceStage}
                  disabled={changeStageMutation.isPending}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-1.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
                >
                  {changeStageMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  <span>
                    Move to {getStageConfig(nextActiveStage).shortLabel}
                  </span>
                  <ChevronRight className="size-3.5" />
                </button>
              )}

              {!isCro && (
                <button
                  type="button"
                  onClick={handleOpenWonModal}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-success/30 bg-success-light px-3.5 py-1.5 text-xs font-semibold text-success transition-colors hover:bg-success hover:text-inverse"
                >
                  <Trophy className="size-3.5" strokeWidth={2.25} />
                  <span>Mark won</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsLostOpen(true);
                  setSelectedReasonOption(COMMON_LOST_REASONS[0]);
                  setCustomReason("");
                  setLostNotes("");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-danger/25 bg-danger-light px-3.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-inverse"
              >
                <XCircle className="size-3.5" strokeWidth={2.25} />
                <span>Mark lost</span>
              </button>
            </div>
          )}
        </div>

        {/* 5-Step Pipeline Bar */}
        <div className="grid grid-cols-5 gap-2">
          {ACTIVE_STAGES.map((stg, idx) => {
            const isCurrent = currentStage === stg;
            const isPassed = activeIndex > idx && !isTerminal;

            return (
              <div
                key={stg}
                className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-all ${
                  isCurrent
                    ? "border-cta bg-cta text-cta-ink shadow-bento"
                    : isPassed
                      ? "border-success/25 bg-success-light text-success"
                      : "border-line bg-card text-ink-subtle"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {isPassed && (
                    <Check className="size-3 shrink-0" strokeWidth={2.5} />
                  )}
                  {isCurrent && (
                    <span className="size-1.5 shrink-0 rounded-full bg-highlight" />
                  )}
                  <span className="truncate text-xs font-bold">
                    {getStageConfig(stg).shortLabel}
                  </span>
                </div>
                <span
                  className={`mt-0.5 hidden w-full truncate text-[10px] lg:block ${
                    isCurrent
                      ? "text-cta-ink/75"
                      : isPassed
                        ? "text-success/80"
                        : "text-ink-subtle"
                  }`}
                >
                  {getStageConfig(stg).description}
                </span>
              </div>
            );
          })}

          {/* Terminal Stage Column */}
          <div
            className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-all ${
              currentStage === "won"
                ? "border-success bg-success text-inverse shadow-bento"
                : currentStage === "lost"
                  ? "border-danger bg-danger text-inverse shadow-bento"
                  : "border-line bg-card text-ink-subtle"
            }`}
          >
            <span className="w-full truncate text-xs font-bold">
              {currentStage === "won"
                ? "Won"
                : currentStage === "lost"
                  ? "Lost"
                  : "Closed"}
            </span>
            <span
              className={`mt-0.5 hidden w-full truncate text-[10px] lg:block ${
                isTerminal ? "text-inverse/80" : "text-ink-subtle"
              }`}
            >
              {currentStage === "won"
                ? "Deal won"
                : currentStage === "lost"
                  ? "Deal lost"
                  : "Final outcome"}
            </span>
          </div>
        </div>
      </div>

      {/* Won Details Banner (if already WON) */}
      {currentStage === "won" && (
        <div className="rounded-xl border border-success/20 bg-success-light p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between font-semibold text-success">
            <span className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-success" />
              Won Deal Snapshot
            </span>
            {lead.won_at && (
              <span className="text-[11px] font-mono font-normal">
                {new Date(lead.won_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-success/20 text-ink">
            <div>
              <span className="text-ink-subtle">Purchased Car: </span>
              <span className="font-bold">
                {lead.won_car
                  ? `${lead.won_car.year} ${lead.won_car.make} ${lead.won_car.model}`
                  : "Vehicle Selected"}
              </span>
            </div>
            <div>
              <span className="text-ink-subtle">Final Sale Price: </span>
              <span className="font-bold font-mono text-success">
                {lead.won_price
                  ? `₹${Number(lead.won_price).toLocaleString("en-IN")}`
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Lost Details Banner (if already LOST) */}
      {currentStage === "lost" && (
        <div className="rounded-xl border border-danger/20 bg-danger-light p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between font-semibold text-danger">
            <span className="flex items-center gap-1.5">
              <XCircle className="h-4 w-4 text-danger" />
              Lost Lead Reason
            </span>
            {lead.lost_at && (
              <span className="text-[11px] font-mono font-normal">
                {new Date(lead.lost_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <p className="text-ink font-medium pt-1 border-t border-danger/20">
            &ldquo;{lead.lost_reason || "No reason specified"}&rdquo;
          </p>
        </div>
      )}

      {/* Extended Won Modal: Step 1 (Deal Info) -> Step 2 (Advance Sale Agreement) */}
      {isWonOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
          <div className="pointer-events-auto my-8 w-full max-w-lg space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success-light text-success">
                  <Trophy className="size-4.5" strokeWidth={2.25} />
                </span>
                <div>
                  <h4 className="font-heading text-base font-extrabold tracking-tight text-ink">
                    {wonStep === "won"
                      ? "Close deal as won"
                      : "Advance sale agreement"}
                  </h4>
                  <span className="text-xs text-ink-muted">
                    Step {wonStep === "won" ? "1" : "2"} of 2 ·{" "}
                    {wonStep === "won"
                      ? "Vehicle & deal price"
                      : "Token advance & payment"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsWonOpen(false);
                  setWonStep("won");
                }}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Step Indicator */}
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  wonStep === "won" ? "bg-success" : "bg-success/50"
                }`}
              />
              <div
                className={`h-1.5 rounded-full transition-all ${
                  wonStep === "advance" ? "bg-success" : "bg-inset"
                }`}
              />
            </div>

            {/* STEP 1: WON FIELDS */}
            {wonStep === "won" && (
              <form onSubmit={handleProceedToAdvance} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Select purchased car <span className="text-danger">*</span>
                  </label>
                  {isCarsLoading ? (
                    <div className="flex items-center gap-2 py-2 text-xs text-ink-muted">
                      <Loader2 className="size-3.5 animate-spin text-accent" />
                      <span>Loading available vehicles…</span>
                    </div>
                  ) : !inStockCars?.data || inStockCars.data.length === 0 ? (
                    <p className="py-1 text-xs font-medium text-warning">
                      No in-stock vehicles available to link.
                    </p>
                  ) : (
                    <CustomSelect
                      options={inStockCars.data.map((car) => {
                        const priceNum = Number(
                          car.selling_price || car.landing_price || 0
                        );
                        const askingPriceStr =
                          priceNum > 0
                            ? `₹${formatIndianNumber(priceNum)}`
                            : "Price on request";
                        return {
                          value: car.id,
                          label: `${car.year} ${car.make} ${car.model}`,
                          description: `Reg: ${car.reg_number || "NO-REG"} · Asking: ${askingPriceStr}`,
                          icon: <Car className="size-3.5" />,
                        };
                      })}
                      value={selectedCarId}
                      onChange={(val) => setSelectedCarId(val)}
                      placeholder="Pick an in-stock car"
                      searchPlaceholder="Search by car name, reg no, or price…"
                      icon={<Car className="size-4" />}
                      className="w-full"
                      buttonClassName="w-full min-h-[42px] bg-canvas border border-line text-xs font-semibold text-ink rounded-xl hover:border-ink/30 transition-all px-3"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Agreed deal price (₹) <span className="text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={wonPrice}
                    onChange={(e) => setWonPrice(e.target.value)}
                    placeholder="e.g. 750000"
                    className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs font-semibold text-ink tabular-nums focus:border-ink/30 focus:outline-none"
                  />
                  {wonPrice && Number(wonPrice) < 3000 && (
                    <p className="pt-0.5 text-[11px] font-medium text-danger">
                      Agreed deal price must be at least ₹3,000
                    </p>
                  )}
                  {wonPrice &&
                    Number(wonPrice) >= 3000 &&
                    numberToWordsRupees(wonPrice) && (
                      <p className="pt-0.5 text-[11px] italic text-ink-muted">
                        &ldquo;{numberToWordsRupees(wonPrice)}&rdquo;
                      </p>
                    )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Closing notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={wonNotes}
                    onChange={(e) => setWonNotes(e.target.value)}
                    placeholder="e.g. Customer agreed on cash payment, token today…"
                    className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-xs text-ink focus:border-ink/30 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsWonOpen(false);
                      setWonStep("won");
                    }}
                    className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      !selectedCarId || !wonPrice || Number(wonPrice) < 3000
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                  >
                    <span>Proceed to prebooking</span>
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: ADVANCE AGREEMENT FORM */}
            {wonStep === "advance" && (
              <form
                onSubmit={handleSubmitAdvance(onSubmitAdvance)}
                className="space-y-4"
              >
                {/* Agreement Summary */}
                <div className="space-y-2.5 rounded-xl border border-success/25 bg-success-light p-3.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-success">
                    <span className="flex items-center gap-1.5">
                      <FileText className="size-3.5" />
                      <span>Agreement summary</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setWonStep("won")}
                      className="cursor-pointer text-[11px] font-semibold underline hover:opacity-80"
                    >
                      Edit step 1
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-success/15 pt-2 text-[11px] text-ink">
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                        Buyer
                      </span>
                      <span className="font-semibold">
                        {lead.customer?.name || "Customer"}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                        Showroom
                      </span>
                      <span className="font-semibold">{showroomName}</span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                        Vehicle
                      </span>
                      <span className="block truncate font-semibold">
                        {selectedCarLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                        Agreed price
                      </span>
                      <span className="font-mono font-bold text-success tabular-nums">
                        {formatCurrency(wonPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Advance Amount */}
                <div className="space-y-1.5">
                  <label className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    <span>
                      Advance received (₹) <span className="text-danger">*</span>
                    </span>
                    {calculatedBalance !== null && (
                      <span className="font-mono text-[11px] font-bold normal-case text-accent tabular-nums">
                        Balance: {formatCurrency(String(calculatedBalance))}
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 25000"
                    {...registerAdvance("advance_amount")}
                    className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs font-semibold text-ink tabular-nums focus:border-ink/30 focus:outline-none"
                  />
                  {advanceErrors.advance_amount && (
                    <p className="text-[11px] font-medium text-danger">
                      {advanceErrors.advance_amount.message}
                    </p>
                  )}
                  {!advanceErrors.advance_amount &&
                    watchAdvanceAmount &&
                    wonPrice &&
                    Number(watchAdvanceAmount) > Number(wonPrice) && (
                      <p className="text-[11px] font-medium text-danger">
                        Advance amount cannot exceed agreed deal price (
                        {formatCurrency(wonPrice)})
                      </p>
                    )}
                  {amountInWords && (
                    <p className="pt-0.5 text-[11px] italic text-ink-muted">
                      &ldquo;{amountInWords}&rdquo;
                    </p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Payment method <span className="text-danger">*</span>
                  </label>
                  <CustomSelect
                    options={PAYMENT_METHOD_OPTIONS}
                    value={watchMethod}
                    onChange={(val) =>
                      setAdvanceValue("advance_method", val as PaymentMethod, {
                        shouldValidate: true,
                      })
                    }
                    placeholder="Select method"
                    className="w-full"
                    buttonClassName="w-full min-h-[42px] bg-canvas border border-line text-xs font-semibold text-ink rounded-xl hover:border-ink/30 transition-all px-3"
                  />
                  {advanceErrors.advance_method && (
                    <p className="text-[11px] font-medium text-danger">
                      {advanceErrors.advance_method.message}
                    </p>
                  )}
                </div>

                {/* Reference Number */}
                <div className="space-y-1.5">
                  <label className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    <span>Receipt / ref no.</span>
                    {watchMethod !== "cash" && (
                      <span className="font-sans text-[10px] font-medium normal-case text-warning">
                        UTR / Cheque / Txn ID recommended
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      watchMethod === "cash"
                        ? "Optional receipt no."
                        : "e.g. UTR123456789 / CHQ-00123"
                    }
                    {...registerAdvance("advance_reference")}
                    className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs text-ink focus:border-ink/30 focus:outline-none"
                  />
                  {advanceErrors.advance_reference && (
                    <p className="text-[11px] font-medium text-danger">
                      {advanceErrors.advance_reference.message}
                    </p>
                  )}
                </div>

                {/* Date & Deadline */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Receipt date
                    </label>
                    <input
                      type="date"
                      {...registerAdvance("advance_receipt_date")}
                      className="h-10 w-full rounded-xl border border-line bg-canvas px-3 font-mono text-xs text-ink focus:border-ink/30 focus:outline-none"
                    />
                    {advanceErrors.advance_receipt_date && (
                      <p className="text-[11px] font-medium text-danger">
                        {advanceErrors.advance_receipt_date.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Balance deadline (days)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 10"
                      {...registerAdvance("balance_due_days")}
                      className="h-10 w-full rounded-xl border border-line bg-canvas px-3 font-mono text-xs text-ink tabular-nums focus:border-ink/30 focus:outline-none"
                    />
                    {advanceErrors.balance_due_days && (
                      <p className="text-[11px] font-medium text-danger">
                        {advanceErrors.balance_due_days.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2.5 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => setWonStep("won")}
                    disabled={createBookingMutation.isPending}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
                  >
                    <ChevronLeft className="size-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={createBookingMutation.isPending}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-5 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                  >
                    {createBookingMutation.isPending ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        <span>Creating prebooking…</span>
                      </>
                    ) : (
                      <span>Create agreement</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal 2: Mark as Lost */}
      {isLostOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="pointer-events-auto w-full max-w-md space-y-4 rounded-2xl border border-line bg-elevated p-5 font-sans shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-danger-light text-danger">
                  <XCircle className="size-4" strokeWidth={2.25} />
                </span>
                <h4 className="font-heading text-base font-extrabold tracking-tight text-ink">
                  Mark lead as lost
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsLostOpen(false)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleLostSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  Reason for loss <span className="text-danger">*</span>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {COMMON_LOST_REASONS.map((reason) => {
                    const isSelected = selectedReasonOption === reason;
                    const config = getLostReasonConfig(reason);
                    const Icon = config.icon;

                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setSelectedReasonOption(reason)}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left transition-all ${
                          isSelected
                            ? "border-danger/40 bg-danger-light text-ink"
                            : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                        }`}
                      >
                        <Icon
                          className={`size-3.5 shrink-0 ${
                            isSelected ? "text-danger" : "text-ink-subtle"
                          }`}
                        />
                        <span className="truncate text-xs font-medium leading-tight">
                          {reason}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedReasonOption === "Other" && (
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Specify reason <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Enter reason…"
                    className="h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink focus:border-ink/30 focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  Additional notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={lostNotes}
                  onChange={(e) => setLostNotes(e.target.value)}
                  placeholder="e.g. Customer decided to buy a new car instead…"
                  className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-xs text-ink focus:border-ink/30 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setIsLostOpen(false)}
                  className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changeStageMutation.isPending}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-danger px-4 py-2 text-xs font-semibold text-inverse transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {changeStageMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  <span>Confirm lost</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
