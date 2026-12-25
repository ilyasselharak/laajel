// Electro Laajel: what to check before buying a replacement, and how to say the delivery delay.
// The checks are simple, safe things anyone can do without opening the appliance. No repair advice.

import type { DeliveryConfig } from "@convex/lib/delivery";
import { findZone } from "@convex/lib/delivery";
import { fmt } from "@/i18n/fmt";
import type { Dictionary } from "@/i18n/dictionaries/fr";

type Checks = { fr: string[]; ar: string[] };

const POWER: Checks = {
  fr: [
    "Branchez une lampe ou un chargeur sur la même prise : si rien ne marche, la panne vient de la prise ou du disjoncteur.",
    "Regardez le tableau électrique : un disjoncteur baissé se remet simplement en position haute.",
  ],
  ar: [
    "جرّب مصباحاً أو شاحناً في نفس المقبس: إذا لم يشتغل، فالعطل في المقبس أو في القاطع الكهربائي.",
    "انظر إلى لوحة الكهرباء: القاطع النازل يكفي أن ترفعه من جديد.",
  ],
};

const GAS: Checks = {
  fr: ["Odeur de gaz : fermez la bouteille, ouvrez les fenêtres et n'allumez rien, ni flamme ni interrupteur."],
  ar: ["إذا شممت رائحة الغاز: أغلق القنينة، افتح النوافذ ولا تشعل شيئاً، لا ناراً ولا مفتاح كهرباء."],
};

const SPECIFIC: Record<string, Checks> = {
  refrigerateurs: {
    fr: ["Vérifiez le bouton du thermostat : il a pu être tourné sur 0 ou sur le minimum.", "Fermez bien la porte et regardez le joint : une porte mal fermée empêche le froid."],
    ar: ["تحقق من زر الترموستات: ربما أُدير إلى 0 أو إلى الحد الأدنى.", "أغلق الباب جيداً وانظر إلى المطاط: الباب غير المحكم يمنع التبريد."],
  },
  congelateurs: {
    fr: ["Vérifiez le bouton du thermostat : il a pu être tourné sur 0.", "Un couvercle mal fermé ou bloqué par la glace empêche le froid."],
    ar: ["تحقق من زر الترموستات: ربما أُدير إلى 0.", "الغطاء غير المحكم أو العالق بالثلج يمنع التبريد."],
  },
  "machines-a-laver": {
    fr: ["Le robinet d'arrivée d'eau doit être ouvert.", "Fermez bien la porte jusqu'au clic : la machine ne démarre pas porte mal fermée."],
    ar: ["يجب أن يكون صنبور الماء مفتوحاً.", "أغلق الباب جيداً حتى تسمع صوت الإغلاق: الآلة لا تشتغل والباب غير محكم."],
  },
  "chauffe-eau": {
    fr: ["Chauffe-eau à gaz : la bouteille est-elle vide ? Essayez avec une bouteille pleine.", "Beaucoup de chauffe-eau à gaz s'allument avec des piles : changez-les.", "Ouvrez bien le robinet d'eau chaude : un débit trop faible ne l'allume pas."],
    ar: ["سخان الغاز: هل القنينة فارغة؟ جرّب بقنينة مملوءة.", "كثير من سخانات الغاز تشتعل بالبطاريات: غيّرها.", "افتح صنبور الماء الساخن جيداً: الصبيب الضعيف لا يشعله."],
  },
  "plaques-de-cuisson": {
    fr: ["Essayez avec une autre bouteille de gaz pleine.", "Nettoyez et séchez les brûleurs : un brûleur mouillé ou bouché s'allume mal."],
    ar: ["جرّب بقنينة غاز أخرى مملوءة.", "نظّف الشعلات وجففها: الشعلة المبللة أو المسدودة تشتعل بصعوبة."],
  },
  climatiseurs: {
    fr: ["Changez les piles de la télécommande et vérifiez le mode choisi (froid ou chaud).", "Nettoyez les filtres : des filtres pleins de poussière soufflent peu."],
    ar: ["غيّر بطاريات جهاز التحكم وتحقق من الوضع المختار (بارد أو ساخن).", "نظّف الفلاتر: الفلاتر المليئة بالغبار تنفخ قليلاً."],
  },
  televiseurs: {
    fr: ["Changez les piles de la télécommande et essayez le bouton du téléviseur lui-même.", "Vérifiez la source choisie (HDMI, TV) et les câbles bien enfoncés."],
    ar: ["غيّر بطاريات جهاز التحكم وجرّب الزر الموجود على التلفاز نفسه.", "تحقق من المصدر المختار (HDMI، TV) ومن أن الأسلاك مثبتة جيداً."],
  },
  fours: {
    fr: ["Vérifiez que la minuterie n'est pas sur 0 : beaucoup de fours ne chauffent pas sans elle."],
    ar: ["تحقق من أن المؤقت ليس على 0: كثير من الأفران لا تسخن بدونه."],
  },
  "micro-ondes": {
    fr: ["Fermez bien la porte : le micro-ondes ne chauffe pas porte entrouverte."],
    ar: ["أغلق الباب جيداً: الميكروويف لا يسخن والباب مفتوح قليلاً."],
  },
  "lave-vaisselle": {
    fr: ["Le robinet d'arrivée d'eau doit être ouvert, et la porte bien fermée."],
    ar: ["يجب أن يكون صنبور الماء مفتوحاً والباب مغلقاً جيداً."],
  },
  chauffages: {
    fr: ["Chauffage à gaz : essayez avec une bouteille pleine.", "Beaucoup de chauffages s'arrêtent seuls quand ils basculent : posez-le bien droit."],
    ar: ["مدفأة الغاز: جرّب بقنينة مملوءة.", "كثير من المدافئ تتوقف وحدها عندما تميل: ضعها مستقيمة."],
  },
};

const USES_GAS = new Set(["chauffe-eau", "plaques-de-cuisson", "chauffages"]);
const NO_PLUG = new Set(["plaques-de-cuisson"]);

/** The checks for one appliance, in the page's language: its own first, then power, then gas safety. */
export function checksFor(slug: string, ar: boolean): string[] {
  const pick = (c: Checks) => (ar ? c.ar : c.fr);
  return [...(SPECIFIC[slug] ? pick(SPECIFIC[slug]) : []), ...(NO_PLUG.has(slug) ? [] : pick(POWER)), ...(USES_GAS.has(slug) ? pick(GAS) : [])];
}

/** Delivery line for a city, from the zones the shop set in Admin → Livraison. */
export function etaLine(cfg: DeliveryConfig, city: string, t: Dictionary["urgent"]): { text: string; known: boolean; deliverable: boolean } {
  const zone = city ? findZone(cfg.zones, city) : null;
  if (!zone) {
    if (city && !cfg.acceptUnlistedCities && cfg.zones.length > 0) return { text: fmt(t.noDelivery, { city }), known: false, deliverable: false };
    return { text: t.etaUnknown, known: false, deliverable: true };
  }
  const { etaMinDays: min, etaMaxDays: max } = zone;
  const text =
    max === 0 ? t.etaToday
    : min === 0 && max === 1 ? t.etaTodayTomorrow
    : max === 1 ? t.etaTomorrow
    : min === max ? fmt(t.etaExact, { n: max })
    : fmt(t.etaDays, { min, max });
  return { text, known: true, deliverable: true };
}
