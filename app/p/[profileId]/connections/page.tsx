import { notFound } from "next/navigation";

import { AdminConnectionsSection } from "@/components/admin/AdminConnectionsSection";

export default async function ConnectionsPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict" && profileId !== "nor-hedayah") notFound();
  return <AdminConnectionsSection />;
}