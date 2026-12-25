"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, Zap } from "lucide-react";
import type { DeliveryConfig } from "@convex/lib/delivery";
import { deliveryFor } from "@convex/lib/delivery";
import type { ProductCard } from "@convex/lib/products";
import type { NumSpec } from "@convex/lib/specs";
import { StoreImage } from "@/components/shared/store-image";
import { FactInline } from "@/components/store/facts";
import { Price } from "@/components/store/price";
import { useCart } from "@/hooks/use-cart";
import { useCity } from "@/hooks/use-city";
import { useMounted } from "@/hooks/use-mounted";
import { Link, useI18n, useLocalePath } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { fmt, plural } from "@/i18n/fmt";
import { formatPrice } from "@/lib/money";
import { etaLine } from "@/lib/urgent";
import { cn } from "@/lib/utils";

const UNIT: Record<NumSpec, keyof ReturnType<typeof useI18n>["t"]["units"]> = {
  capacityL: "litres",
  loadKg: "kg",
  btu: "btu",
  powerW: "watts",
  screenIn: "inches",
  burners: "burners",
  widthCm: "width",
  placeSettings: "couverts",
  flowLmin: "flow",
};

type Bucket = { id: string; min: number; max: number };

/** Size chips: each value when there are few, otherwise four ranges holding about as many models each. */
function bucketsOf(values: number[]): Bucket[] {
  const unique = [...new Set(values)].sort((a, b) => a - b);
  if (unique.length <= 1) return [];
  if (unique.length <= 6) return unique.map((v) => ({ id: String(v), min: v, max: v }));
  const sorted = [...values].sort((a, b) => a - b);
  const out: Bucket[] = [];
  let start = 0;
  for (let i = 1; i <= 4; i++) {
    const end = i === 4 ? sorted.length - 1 : Math.max(start, Math.round((sorted.length * i) / 4) - 1);
    if (start > sorted.length - 1) break;
    let max = sorted[end];
    // Never cut between two models of the same size.
    let j = end;
    while (j + 1 < sorted.length && sorted[j + 1] === max) j++;
    max = sorted[j];
    out.push({ id: `${sorted[start]}-${max}`, min: sorted[start], max });
    start = j + 1;
  }
  return out;
}

export function ReplacementList({ products, sizeSpec, config }: { products: ProductCard[]; sizeSpec: NumSpec | null; config: DeliveryConfig }) {
  const { t, locale } = useI18n();
  const [size, setSize] = useState<string>("");
  const mounted = useMounted();
  const city = useCity((s) => (mounted ? s.city : ""));

  const sizeOf = (p: ProductCard) => (sizeSpec ? (p.specs[sizeSpec] as number | undefined) : undefined);
  const buckets = useMemo(() => bucketsOf(products.map((p) => (sizeSpec ? (p.specs[sizeSpec] as number | undefined) : undefined)).filter((n): n is number => typeof n === "number")), [products, sizeSpec]);
  const unknownCount = buckets.length ? products.filter((p) => sizeOf(p) == null).length : 0;
  const active = buckets.find((b) => b.id === size);
  const shown = active ? products.filter((p) => { const n = sizeOf(p); return n != null && n >= active.min && n <= active.max; }) : products;
  const unit = sizeSpec ? t.units[UNIT[sizeSpec]] : "{n}";
  const label = (b: Bucket) => (b.min === b.max ? fmt(unit, { n: b.min }) : `${b.min}–${fmt(unit, { n: b.max })}`);

  return (
    <div>
      {buckets.length ? (
        <fieldset className="mb-6">
          <legend className="mb-2 text-[15px] font-semibold">{t.urgent.sizeTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {[{ id: "", text: t.urgent.allSizes }, ...buckets.map((b) => ({ id: b.id, text: label(b) }))].map((o) => (
              <button
                key={o.id || "all"}
                type="button"
                aria-pressed={size === o.id}
                onClick={() => setSize(o.id)}
                className="chip"
              >
                <bdi className="price">{o.text}</bdi>
              </button>
            ))}
          </div>
          {unknownCount ? <p className="mt-2 text-sm text-muted-foreground">{plural(locale, unknownCount, t.urgent.sizeHidden)}</p> : null}
        </fieldset>
      ) : null}

      <ul className="divide-y-2 divide-ink/10 border-y-2 border-ink/10">
        {shown.map((p) => <ReplacementRow key={p.id} product={p} city={city} config={config} />)}
      </ul>
    </div>
  );
}

function ReplacementRow({ product, city, config }: { product: ProductCard; city: string; config: DeliveryConfig }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const lp = useLocalePath();
  const add = useCart((s) => s.add);
  const [busy, setBusy] = useState(false);
  const name = localName(locale, product);
  const img = product.images[0];
  const eta = etaLine(config, city, t.urgent);
  const delivery = city ? deliveryFor(config, city, product.price) : null;
  const fee = delivery?.deliverable && delivery.feeKnown ? (delivery.fee === 0 ? t.urgent.feeFree : fmt(t.urgent.fee, { fee: formatPrice(delivery.fee, locale) })) : null;

  function orderNow() {
    setBusy(true);
    add({ productId: product.id, slug: product.slug, name, price: product.price, imageKey: img?.key ?? null, maxQuantity: product.stock }, 1);
    router.push(lp("/commande"));
  }

  return (
    <li className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 py-4 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-x-6">
      <Link href={`/produit/${product.slug}`} prefetch={false} className="relative aspect-square overflow-hidden rounded-lg bg-white ring-1 ring-ink/10" tabIndex={-1} aria-hidden>
        <StoreImage cutout imageKey={img?.key} alt="" fill sizes="120px" className="object-contain p-2" />
      </Link>
      <div className="min-w-0">
        <h3 className="font-sans text-[16px] font-semibold leading-snug tracking-normal">
          <Link href={`/produit/${product.slug}`} prefetch={false} className="hover:underline">{name}</Link>
        </h3>
        {product.brand ? <p className="text-sm text-muted-foreground">{product.brand.name}</p> : null}
        <FactInline facts={product.facts} className="mt-1" />
        <p className={cn("mt-2 flex items-center gap-1.5 text-sm", eta.known ? "font-semibold text-success-strong" : "text-muted-foreground", !eta.deliverable && "text-destructive")}>
          <Truck className="size-4 shrink-0" aria-hidden />
          <span>{city ? eta.text : t.urgent.cityPrompt}{fee ? ` · ${fee}` : ""}</span>
        </p>
        {product.stock === 1 ? <p className="mt-1 text-sm font-semibold text-destructive">{t.urgent.lastOne}</p> : null}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
        <Price price={product.price} compareAtPrice={product.compareAtPrice} size="sm" />
        <button
          type="button"
          onClick={orderNow}
          disabled={busy || !eta.deliverable}
          aria-label={fmt(t.urgent.orderNowNamed, { name })}
          className="order-now"
        >
          <Zap className="size-4" aria-hidden />
          {t.urgent.orderNow}
        </button>
      </div>
    </li>
  );
}
