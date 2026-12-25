"use client";

import { Link, useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** The bolt: "urgent", in navy on the safety-yellow square. Same drawing as /icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="64" height="64" rx="12" fill="var(--spark)" />
      <path d="M36 6 L14 36 H30 L26 58 L50 26 H34 Z" fill="var(--ink)" />
    </svg>
  );
}

export function Logo({ className, href = "/", compact }: { className?: string; href?: string; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)} aria-label={t.brand.homeLabel}>
      <LogoMark className="size-8" />
      <span dir="ltr" className={cn("display whitespace-nowrap text-[27px] leading-none text-ink", compact && "max-[380px]:text-[23px]")}>
        Electro Laajel
      </span>
    </Link>
  );
}
