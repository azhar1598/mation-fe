import { notFound } from "next/navigation";

import { AdminSocialSection } from "@/components/admin/AdminSocialSection";

export default async function SocialPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "podverdict" && profileId !== "nor-hedayah") notFound();
  return <AdminSocialSection />;
}