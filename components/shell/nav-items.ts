import { BookOpen, ChartColumn, ClipboardCheck, Factory, LayoutDashboard, ListTree, RotateCcw, Settings } from "lucide-react";

export const NAV_ITEMS = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "learn", href: "/learn", icon: BookOpen },
  { key: "curriculum", href: "/curriculum", icon: ListTree },
  { key: "review", href: "/review", icon: RotateCcw },
  { key: "exams", href: "/exams", icon: ClipboardCheck },
  { key: "ssw", href: "/ssw", icon: Factory },
  { key: "progress", href: "/progress", icon: ChartColumn },
  { key: "settings", href: "/settings", icon: Settings },
] as const;
