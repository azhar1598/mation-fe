import { redirect } from "next/navigation";

import { getProfileModule } from "@hub/registry";

export default async function ProfileIndexPage({
  params,
}: Readonly<{ params: Promise<{ profileId: string }> }>) {
  const { profileId } = await params;
  const mod = getProfileModule(profileId);
  if (!mod) redirect("/");
  if (mod.profile.ready && profileId === "podverdict") {
    redirect("/p/podverdict/scorecards");
  }
  if (mod.profile.ready && profileId === "nor-hedayah") {
    redirect("/p/nor-hedayah/studio");
  }
  return (
    <p className="pv-hub-stub-note">
      This profile is not wired yet. Add routes under{" "}
      <code>profiles/{profileId}/</code> in the hub app.
    </p>
  );
}