import { notFound } from "next/navigation";

import { AdminDiscoverSection } from "@/components/admin/AdminDiscoverSection";

export default async function DiscoverPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict") notFound();
  return <AdminDiscoverSection />;
}