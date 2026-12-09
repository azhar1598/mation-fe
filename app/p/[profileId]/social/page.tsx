import { notFound } from "next/navigation";

import { AdminSocialSection } from "@/components/admin/AdminSocialSection";
import { NorQuranSocialSection } from "@nor-hedayah/components/NorQuranSocialSection";

export default async function SocialPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId === "podverdict") return <AdminSocialSection />;
  if (profileId === "nor-hedayah") return <NorQuranSocialSection />;
  notFound();
}
