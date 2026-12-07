import { notFound } from "next/navigation";

import { AdminScorecardsSection } from "@/components/admin/AdminScorecardsSection";

export default async function ScorecardsPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict") notFound();
  return <AdminScorecardsSection />;
}