// app/(platform)/platform/(protected)/showrooms/[id]/page.tsx → /platform/showrooms/[id]
import { ShowroomDetailView } from "@/src/features/platform-tenants/components/showroom-detail-view";

export default async function ShowroomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ShowroomDetailView id={id} />;
}
