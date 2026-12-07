import { notFound } from "next/navigation";

import { AdminClipsSection } from "@/components/admin/AdminClipsSection";

export default async function ClipsPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict") notFound();
  return <AdminClipsSection />;
}