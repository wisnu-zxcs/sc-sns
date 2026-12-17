"use client";

import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Messages } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

type Props = { labels: Messages["nav"] };
type Item = (typeof NAV_ITEMS)[number];

function useActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ labels }: Props) {
  const isActive = useActive();
  return (
    <div className="hidden w-56 shrink-0 bg-navy text-white md:block">
    <nav aria-label={labels.main} className="sticky top-0 max-h-dvh overflow-y-auto p-4">
      <p className="mb-6 px-3 font-jp text-lg font-semibold">SNS</p>
      <ul className="space-y-1">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm hover:bg-white/10", isActive(href) && "bg-white/15 font-medium")}
            >
              <Icon aria-hidden className="size-4" />
              {labels[key]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    </div>
  );
}

export function BottomNav({ labels }: Props) {
  const isActive = useActive();
  const [open, setOpen] = useState(false);
  const primary = NAV_ITEMS.slice(0, 4);
  const rest = NAV_ITEMS.slice(4);
  const link = ({ key, href, icon: Icon }: Item) => (
    <li key={key}>
      <Link
        href={href}
        onClick={() => setOpen(false)}
        aria-current={isActive(href) ? "page" : undefined}
        className={cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-center text-xs", isActive(href) ? "font-semibold text-primary" : "text-muted-foreground")}
      >
        <Icon aria-hidden className="size-5" />
        {labels[key]}
      </Link>
    </li>
  );
  return (
    <nav aria-label={labels.main} className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {open && <ul id="more-menu" className="grid grid-cols-4 border-b border-border">{rest.map(link)}</ul>}
      <ul className="grid grid-cols-5">
        {primary.map(link)}
        <li>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="more-menu"
            className={cn("flex min-h-14 w-full flex-col items-center justify-center gap-1 text-xs", rest.some((i) => isActive(i.href)) ? "font-semibold text-primary" : "text-muted-foreground")}
          >
            <Ellipsis aria-hidden className="size-5" />
            {labels.more}
          </button>
        </li>
      </ul>
    </nav>
  );
}
