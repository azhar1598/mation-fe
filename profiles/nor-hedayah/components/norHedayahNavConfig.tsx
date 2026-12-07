import {
  CalendarClock,
  Image,
  Plug,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

import { NOR_HEDAYAH_ROUTES } from "../lib/norHedayahRoutes";

export type NorHedayahNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const NOR_HEDAYAH_NAV: NorHedayahNavItem[] = [
  {
    href: NOR_HEDAYAH_ROUTES.studio,
    label: "Post studio",
    icon: Image,
  },
  {
    href: NOR_HEDAYAH_ROUTES.connections,
    label: "Connections",
    icon: Plug,
  },
  {
    href: NOR_HEDAYAH_ROUTES.social,
    label: "Social log",
    icon: ScrollText,
  },
  {
    href: NOR_HEDAYAH_ROUTES.scheduled,
    label: "Queue",
    icon: CalendarClock,
  },
];

export const NOR_HEDAYAH_PAGE_META: Record<
  string,
  { title: string; description: string }
> = {
  [NOR_HEDAYAH_ROUTES.studio]: {
    title: "Post studio",
    description:
      "Template Quran posts for Instagram and Threads — preview and export PNG.",
  },
  [NOR_HEDAYAH_ROUTES.connections]: {
    title: "Connections",
    description: "Link Instagram and Threads (Meta) for publishing.",
  },
  [NOR_HEDAYAH_ROUTES.social]: {
    title: "Social log",
    description: "Published posts history.",
  },
  [NOR_HEDAYAH_ROUTES.scheduled]: {
    title: "Queue",
    description: "Scheduled Instagram and Threads posts.",
  },
};