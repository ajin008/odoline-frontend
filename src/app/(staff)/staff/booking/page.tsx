import { BookingList } from "@/src/features/booking/components/booking-list";

export default function StaffBookingPage() {
  return (
    <div className="w-full space-y-5 font-sans select-none">
      <div className="space-y-0.5 border-b border-line pb-4">
        <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
          Bookings &amp; Deliveries
        </h1>
        <p className="text-xs text-ink-muted">
          Track customer booking tokens, advance payments, and scheduled vehicle deliveries.
        </p>
      </div>

      <BookingList />
    </div>
  );
}
