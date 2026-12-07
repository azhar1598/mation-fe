import { notFound } from "next/navigation";

import { PostTemplateStudio } from "@nor-hedayah/components/PostTemplateStudio";

export default async function PostStudioPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  if (profileId !== "nor-hedayah") notFound();
  return <PostTemplateStudio />;
}