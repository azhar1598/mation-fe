"use client";

import { BookOpen, Mic, Users, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  mic: Mic,
  users: Users,
  book: BookOpen,
};

export function profileIcon(iconId: string): LucideIcon {
  return ICONS[iconId] ?? Mic;
}