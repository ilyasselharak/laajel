import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { CityBar } from "@/components/urgent/city-bar";
import { ReplacementList } from "@/components/urgent/replacement-list";
import { WhatsAppIcon } from "@/components/store/whatsapp-button";
import { waHref } from "@/components/store/contact-links";
import { Link } from "@/i18n/client";
import { fmt, plural } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { formatPrice } from "@/lib/money";
import { localizedMetadata } from "@/lib/seo-server";
import { checksFor } from "@/lib/urgent";
import { getDeliveryConfig } from "@/server/queries/delivery";
import { getSeoSettings } from "@/server/queries/seo";
import { getSettings } from "@/server/queries/settings";
import { getAppliances, getReplacements } from "@/server/queries/urgent";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/panne/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [data, seo, locale] = await Promise.all([getReplacements(slug), getSeoSettings(), getLocale()]);
  if (!data) return {};
  const t = await getDictionary(locale);
  const name = locale === "ar" ? data.category.nameAr || data.category.name : data.category.name;
  const min = data.products.length ? Math.min(...data.products.map((p) => p.price)) : null;
  return localizedMetadata({
    title: fmt(t.urgent.metaTitle, { name }),
    description: min != null ? fmt(t.urgent.metaDescription, { name, count: data.products.length, price: formatPrice(min, locale) }) : t.urgent.none,
    path: `/panne/${data.category.slug}`,
    // No model in stock: nothing to offer, so the page stays out of the index until stock comes back.
    noIndex: data.products.length === 0,
    seo,
  });
}

export default async function BreakdownPage({ params }: PageProps<"/[lang]/panne/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const [data, t, delivery, appliances, settings] = await Promise.all([getReplacements(slug), getDictionary(locale), getDeliveryConfig(), getAppliances(), getSettings()]);
  if (!data) notFound();
  const ar = locale === "ar";
  const name = ar ? data.category.nameAr || data.category.name : data.category.name;
  const checks = checksFor(data.category.slug, ar);
  const wa = waHref(settings.whatsapp, t.home.whatsappGreeting);
  const others = appliances.filter((a) => a.slug !== data.category.slug);

  return (
    <>
      <section className="signal-band pb-10 pt-4 sm:pb-12" aria-labelledby="panne-h1">
        <div className="container-page">
          <Breadcrumbs items={[{ name: t.urgent.menuTitle, path: "/#panne" }, { name, path: `/panne/${data.category.slug}` }]} />
          <div className="mt-5 flex items-start gap-4">
            <CategoryIcon name={data.category.icon} className="mt-1 size-10 shrink-0 max-sm:hidden" />
            <div>
              <h1 id="panne-h1" className="display max-w-[20ch] text-[clamp(2.3rem,8vw,4.4rem)]">{fmt(t.urgent.pageTitle, { name })}</h1>
              <p className="mt-3 text-[17px]">{plural(locale, data.products.length, t.urgent.pageText)}</p>
            </div>
          </div>
          <CityBar config={delivery} className="mt-6 max-w-3xl" />
        </div>
      </section>

      <div className="container-page grid gap-10 pb-14 pt-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div>
          {data.products.length ? (
            <ReplacementList products={data.products} sizeSpec={data.sizeSpec} config={delivery} />
          ) : (
            <div className="rounded-lg border-2 border-ink bg-white p-6">
              <p className="text-lg font-semibold">{t.urgent.none}</p>
              <p className="mt-2 text-muted-foreground">{t.urgent.noneHint}</p>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-12 items-center gap-2 rounded-lg bg-success-strong px-5 font-semibold text-white">
                  <WhatsAppIcon className="size-5" />
                  {t.home.whatsappCta}
                </a>
              ) : null}
            </div>
          )}
          <p className="mt-4 text-sm text-muted-foreground">{t.urgent.deliveryNote}</p>
        </div>

        {/* Before buying: the simple checks that sometimes save the purchase. */}
        <aside aria-labelledby="checks-title" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg bg-white p-5 ring-2 ring-ink/10">
            <h2 id="checks-title" className="text-lg font-bold">{t.urgent.checksTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.urgent.checksText}</p>
            <ul className="mt-4 space-y-3">
              {checks.map((c) => (
                <li key={c} className="flex gap-3 text-[15px] leading-6">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-spark ring-2 ring-ink" aria-hidden />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {others.length ? (
        <nav aria-labelledby="others-title" className="border-t-2 border-ink/10 bg-white">
          <div className="container-page py-10">
            <h2 id="others-title" className="display text-[1.9rem] sm:text-[2.4rem]">{t.urgent.otherAppliances}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {others.map((a) => (
                <li key={a.slug}>
                  <Link href={`/panne/${a.slug}`} className="chip inline-flex items-center gap-2">
                    <CategoryIcon name={a.icon} className="size-4" />
                    {ar ? a.nameAr || a.name : a.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </>
  );
}
