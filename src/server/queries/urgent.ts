import "server-only";
import { unstable_cache } from "next/cache";
import { api } from "@convex/_generated/api";
import { buildSafe } from "@/lib/build-safe";
import { publicQuery } from "@/lib/convex";
import { TAGS } from "@/server/cache";

// Electro Laajel: in-stock replacements, refreshed with the catalogue (stock sync every 15 min).
const CACHE = { tags: [TAGS.catalog], revalidate: 300 };
const V = "laajel1";

export const getAppliances = buildSafe("getAppliances", unstable_cache(() => publicQuery(api.urgent.appliances, {}), ["urgent-appliances", V], CACHE));
export type Appliance = Awaited<ReturnType<typeof getAppliances>>[number];

export const getReplacements = buildSafe("getReplacements", unstable_cache((slug: string) => publicQuery(api.urgent.replacements, { slug }), ["urgent-replacements", V], CACHE));

export const getUrgentSitemap = buildSafe("getUrgentSitemap", unstable_cache(() => publicQuery(api.urgent.sitemap, {}), ["urgent-sitemap", V], { ...CACHE, revalidate: 3600 }));
