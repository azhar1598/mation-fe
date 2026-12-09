import { notFound } from "next/navigation";

import { AdminScheduledSection } from "@/components/admin/AdminScheduledSection";
import { NorQuranAutomationSection } from "@nor-hedayah/components/NorQuranAutomationSection";

export default async function ScheduledPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict" && profileId !== "nor-hedayah") notFound();
  if (profileId === "nor-hedayah") return <NorQuranAutomationSection />;
  return <AdminScheduledSection />;
}
