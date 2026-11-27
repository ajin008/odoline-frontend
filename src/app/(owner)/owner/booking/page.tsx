import { BookingList } from "@/src/features/booking/components/booking-list";

export const metadata = {
  title: "Bookings & Deliveries | Odoline",
  description:
    "Track vehicle bookings, advance collections, pending balances, and RC transfers.",
};

export default function OwnerBookingPage() {
  return (
    <div className="w-full space-y-5 font-sans select-none">
      <div className="border-b border-line pb-4">
        <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
          Bookings &amp; Deliveries
        </h1>
        <p className="mt-0.5 text-xs text-ink-muted">
          Track active bookings, advance collections, pending balances, and RC transfer status.
        </p>
      </div>

      <BookingList basePath="/owner/booking" role="owner" />
    </div>
  );
}
