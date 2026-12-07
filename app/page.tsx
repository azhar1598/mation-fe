import { redirect } from "next/navigation";

import { listProfiles } from "@hub/registry";

/** Dashboard entry — brand picker lives inside the dashboard sidebar. */
export default function HubIndexPage() {
  const ready =
    listProfiles().find((p) => p.ready) ?? listProfiles()[0];
  if (!ready) redirect("/p/podverdict");
  redirect(`/p/${ready.id}/scorecards`);
}