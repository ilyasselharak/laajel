import { ArrowUpRight, Search } from "lucide-react";
import { CategoryIcon } from "@/components/shared/category-icon";
import { JsonLd } from "@/components/shared/json-ld";
import { ProductRail } from "@/components/store/product-card";
import { CityBar } from "@/components/urgent/city-bar";
import { Link } from "@/i18n/client";
import { localizePath } from "@/i18n/config";
import { fmt, plural } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { imageUrl } from "@/lib/images";
import { formatPrice } from "@/lib/money";
import { itemListJsonLd, keywordList } from "@/lib/seo";
import { localizedMetadata } from "@/lib/seo-server";
import { getHomeCollections } from "@/server/queries/catalog";
import { getDeliveryConfig } from "@/server/queries/delivery";
import { getSeoSettings } from "@/server/queries/seo";
import { getAppliances } from "@/server/queries/urgent";

export const revalidate = 300;

export async function generateMetadata() {
  const [seo, locale] = await Promise.all([getSeoSettings(), getLocale()]);
  const t = await getDictionary(locale);
  const ogKey = seo.homeOgImageKey || seo.ogImageKey;
  // Homepage SEO is edited in Admin → SEO → Page d'accueil (French and Arabic); empty = built-in text.
  const ar = locale === "ar";
  return localizedMetadata({
    title: ar ? seo.homeTitleAr || `${t.home.metaTitle} | ${t.brand.name}` : seo.homeTitle || `${t.home.metaTitle} | ${t.brand.name}`,
    absoluteTitle: true,
    description: ar ? seo.homeDescriptionAr || t.home.metaDescription : seo.homeDescription || t.home.metaDescription,
    path: "/",
    keywords: ar ? keywordList(seo.homeKeywordsAr, seo.defaultKeywordsAr) : keywordList(seo.homeKeywords, seo.defaultKeywords),
    image: ogKey ? imageUrl(ogKey, 1200) : undefined,
    ogTitle: ar ? seo.homeOgTitleAr || seo.ogTitleAr : seo.homeOgTitle || seo.ogTitle,
    ogDescription: ar ? seo.homeOgDescriptionAr || seo.ogDescriptionAr : seo.homeOgDescription || seo.ogDescription,
    seo,
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const [t, appliances, collections, seo, delivery] = await Promise.all([getDictionary(locale), getAppliances(), getHomeCollections(), getSeoSettings(), getDeliveryConfig()]);
  const ar = locale === "ar";
  const h1 = (ar ? seo.homeH1Ar : seo.homeH1) || t.home.heroTitle;
  const seoText = ar ? seo.homeSeoTextAr : seo.homeSeoText;
  const seoParagraphs = seoText ? seoText.split(/\n{2,}/) : [t.home.seoText1, t.home.seoText2];
  const how = [t.home.how1, t.home.how2, t.home.how3];
  const name = (a: { name: string; nameAr: string | null }) => (ar ? a.nameAr || a.name : a.name);

  return (
    <>
      {seo.sdItemList && appliances.length ? <JsonLd data={itemListJsonLd(appliances.map((a) => ({ path: localizePath(locale, `/panne/${a.slug}`), name: name(a) })), seo)} /> : null}

      {/* The hero is the question someone asks the minute an appliance stops: "what broke?". */}
      <section className="signal-band pb-14 pt-8 sm:pb-20 sm:pt-12" aria-labelledby="home-h1">
        <div className="container-page">
          <h1 id="home-h1" className="display max-w-[14ch] text-[clamp(2.9rem,11vw,6.2rem)]">{h1}</h1>
          <p className="mt-4 max-w-[38rem] text-[17px] leading-7">{t.home.heroText}</p>
          <CityBar config={delivery} className="mt-6 max-w-3xl" />

          {appliances.length ? (
            <ul id="panne" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {appliances.map((a) => (
                <li key={a.slug}>
                  <Link href={`/panne/${a.slug}`} className="breakdown">
                    <CategoryIcon name={a.icon} className="size-8" />
                    <span>
                      <span className="block text-[17px] font-bold leading-snug">{name(a)}</span>
                      <span className="price mt-1 block text-[13px] text-muted-foreground">
                        {plural(locale, a.inStock, t.urgent.inStock)}
                        {a.minPrice != null ? <> · {fmt(t.urgent.from, { price: formatPrice(a.minPrice, locale) })}</> : null}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <Link href="/recherche" className="mt-4 inline-flex min-h-12 items-center gap-3 rounded-lg px-1 text-[16px] font-semibold underline decoration-2 underline-offset-4">
            <Search className="size-5" aria-hidden />
            <span>{t.urgent.knowWhat}</span>
            <ArrowUpRight className="size-5 rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="py-12 sm:py-16" aria-labelledby="home-how">
        <div className="container-page">
          <h2 id="home-how" className="display text-[2.2rem] sm:text-[3rem]">{t.home.howTitle}</h2>
          <ol className="mt-7 grid gap-6 sm:grid-cols-3">
            {how.map((s, i) => (
              <li key={i} className="flex gap-4 border-t-2 border-ink pt-4">
                <span className="display text-[2.4rem] leading-none" aria-hidden>{i + 1}</span>
                <p className="pt-1 leading-7 text-foreground/85">{s}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[60ch] text-sm text-muted-foreground">{t.urgent.deliveryNote}</p>
        </div>
      </section>

      {collections.deals.length ? (
        <section className="bg-white py-12 sm:py-16" aria-labelledby="home-deals">
          <div className="container-page">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
              <h2 id="home-deals" className="display text-[2.2rem] sm:text-[3rem]">{t.home.dealsTitle}</h2>
              <Link href="/promotions" className="py-1 text-[15px] font-semibold text-nova-strong underline decoration-2 underline-offset-4">{t.home.dealsLink}</Link>
              <p className="w-full text-muted-foreground">{t.home.dealsText}</p>
            </div>
            <ProductRail products={collections.deals} />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="home-seo">
        <div className="container-page max-w-3xl py-12">
          <h2 id="home-seo" className="text-2xl font-semibold">{(ar ? seo.homeSeoHeadingAr : seo.homeSeoHeading) || t.home.seoTitle}</h2>
          {seoParagraphs.map((p, i) => <p key={i} className="mt-4 leading-7 text-foreground/85">{p}</p>)}
        </div>
      </section>
    </>
  );
}
