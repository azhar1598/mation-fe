import { Suspense, type ReactNode } from "react";

import { ProfileLayoutClient } from "@hub/ProfileLayoutClient";

export default async function ProfileLayout({
  children,
  params,
}: Readonly<{
  children: ReactNode;
  params: Promise<{ profileId: string }>;
}>) {
  const { profileId } = await params;
  return (
    <Suspense fallback={null}>
      <ProfileLayoutClient profileId={profileId}>
        {children}
      </ProfileLayoutClient>
    </Suspense>
  );
}