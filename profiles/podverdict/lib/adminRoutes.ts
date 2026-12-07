const PROFILE = "/p/podverdict";

export const ADMIN_ROUTES = {
  scorecards: `${PROFILE}/scorecards`,
  discover: `${PROFILE}/discover`,
  clips: `${PROFILE}/clips`,
  social: `${PROFILE}/social`,
  scheduled: `${PROFILE}/scheduled`,
  connections: `${PROFILE}/connections`,
} as const;

export type AdminSection = keyof typeof ADMIN_ROUTES;