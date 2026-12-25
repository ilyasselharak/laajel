"use client";

import { MapPin, Truck } from "lucide-react";
import type { DeliveryConfig } from "@convex/lib/delivery";
import { useCity } from "@/hooks/use-city";
import { useMounted } from "@/hooks/use-mounted";
import { useI18n } from "@/i18n/client";
import { etaLine } from "@/lib/urgent";
import { cn } from "@/lib/utils";

/** "Livraison à [Casablanca ▾] · Livré demain". The delay comes from Admin → Livraison. */
export function CityBar({ config, className }: { config: DeliveryConfig; className?: string }) {
  const { t, locale } = useI18n();
  const mounted = useMounted();
  const { city, setCity } = useCity();
  const current = mounted ? city : "";
  if (!config.zones.length) return null;
  const eta = etaLine(config, current, t.urgent);
  return (
    <div className={cn("ticket flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      <label className="flex items-center gap-2 text-[15px] font-semibold">
        <MapPin className="size-5 shrink-0" aria-hidden />
        <span>{t.urgent.cityLabel}</span>
        <select
          value={current}
          onChange={(e) => setCity(e.target.value)}
          className="h-11 min-w-44 rounded-lg border-2 border-ink bg-white px-3 text-[16px] font-semibold text-ink"
        >
          <option value="">{t.urgent.cityPlaceholder}</option>
          {config.zones.map((z) => (
            <option key={z.city} value={z.city}>{locale === "ar" && z.cityAr ? z.cityAr : z.city}</option>
          ))}
        </select>
      </label>
      <p className="flex items-center gap-2 text-[15px]" aria-live="polite">
        <Truck className="size-5 shrink-0" aria-hidden />
        <span className={cn(eta.known && "font-semibold")}>{current ? eta.text : t.urgent.cityPrompt}</span>
      </p>
    </div>
  );
}
