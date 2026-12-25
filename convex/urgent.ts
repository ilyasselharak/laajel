import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { query, type QueryCtx } from "./_generated/server";
import { makeCardLoader } from "./lib/products";
import { CATEGORY_SPEC_GROUP, NUM_SPECS, SPEC_GROUPS, type NumSpec } from "./lib/specs";

// Electro Laajel: "something just broke". Public reads of what can replace it NOW:
// only ACTIVE products with stock > 0, never anything that would have to be ordered.

/** The appliances whose breakdown hurts most come first; the others follow by name. */
const PRIORITY = [
  "refrigerateurs",
  "machines-a-laver",
  "chauffe-eau",
  "plaques-de-cuisson",
  "climatiseurs",
  "televiseurs",
  "fours",
  "congelateurs",
  "chauffages",
  "micro-ondes",
  "lave-vaisselle",
  "ventilateurs",
];

const rank = (slug: string) => {
  const i = PRIORITY.indexOf(slug);
  return i === -1 ? PRIORITY.length : i;
};

async function inStockByCategory(ctx: QueryCtx) {
  const products = (await ctx.db.query("products").withIndex("by_status", (q) => q.eq("status", "ACTIVE")).collect()).filter((p) => p.stock > 0);
  const map = new Map<string, Doc<"products">[]>();
  for (const p of products) {
    if (!p.categoryId) continue;
    const list = map.get(p.categoryId) ?? [];
    list.push(p);
    map.set(p.categoryId, list);
  }
  return map;
}

/** The size figure that tells "same size as the old one": litres, kilos, BTU, inches, burners… */
export function sizeSpecOf(categorySlug: string): NumSpec | null {
  const group = CATEGORY_SPEC_GROUP[categorySlug];
  if (!group || group === "petit") return null;
  const first = SPEC_GROUPS[group].find((k) => (NUM_SPECS as readonly string[]).includes(k));
  return (first as NumSpec | undefined) ?? null;
}

/** Leaf categories with at least one product in stock, most urgent first. */
export const appliances = query({
  args: {},
  handler: async (ctx) => {
    const stock = await inStockByCategory(ctx);
    const cats = (await ctx.db.query("categories").collect()).filter((c) => c.isActive && c.parentId);
    return cats
      .map((c) => {
        const list = stock.get(c._id) ?? [];
        return {
          slug: c.slug,
          name: c.name,
          nameAr: c.nameAr ?? null,
          icon: c.icon ?? null,
          inStock: list.length,
          minPrice: list.length ? Math.min(...list.map((p) => p.price)) : null,
        };
      })
      .filter((c) => c.inStock > 0)
      .sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name, "fr"));
  },
});

/** One appliance: its category and every in-stock replacement, cheapest first. */
export const replacements = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const category = await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    if (!category || !category.isActive || !category.parentId) return null;
    const list = ((await inStockByCategory(ctx)).get(category._id) ?? []).sort((a, b) => a.price - b.price);
    const card = makeCardLoader(ctx);
    return {
      category: {
        slug: category.slug,
        name: category.name,
        nameAr: category.nameAr ?? null,
        icon: category.icon ?? null,
        description: category.description ?? null,
        metaTitle: category.metaTitle ?? null,
        metaDescription: category.metaDescription ?? null,
        updatedAt: category.updatedAt,
      },
      sizeSpec: sizeSpecOf(category.slug),
      products: await Promise.all(list.map(card)),
    };
  },
});

/** Sitemap: one /panne/<slug> page per appliance with stock. */
export const sitemap = query({
  args: {},
  handler: async (ctx) => {
    const stock = await inStockByCategory(ctx);
    return (await ctx.db.query("categories").collect())
      .filter((c) => c.isActive && c.parentId && (stock.get(c._id)?.length ?? 0) > 0)
      .map((c) => ({ slug: c.slug, updatedAt: Math.max(c.updatedAt, ...(stock.get(c._id) ?? []).map((p) => p.updatedAt)) }));
  },
});
