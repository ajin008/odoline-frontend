import { OwnerSalesShell } from "@/src/features/sales/components/owner-sales-shell";

export const metadata = {
  title: "Sales | Odoline",
  description:
    "View completed showroom sales, closed bookings, and sales performance.",
};

export default function SalesPage() {
  return <OwnerSalesShell />;
}
