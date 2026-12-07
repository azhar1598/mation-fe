import { notFound } from "next/navigation";

import { AdminConnectionsSection } from "@/components/admin/AdminConnectionsSection";
import { NorQuranConnections } from "@nor-hedayah/components/NorQuranConnections";

export default async function ConnectionsPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ profileId: string }>;
  searchParams: Promise<{ meta?: string | string[] }>;
}>) {
  const { profileId } = await params;
  if (profileId === "podverdict") return <AdminConnectionsSection />;
  if (profileId !== "nor-hedayah") notFound();
  const { meta } = await searchParams;
  const result = typeof meta === "string" ? meta : undefined;
  return <NorQuranConnections key={result} result={result} />;
}