import "server-only";
import { listActiveImages } from "./gallery.service";
import { DEFAULT_CONTENT, defaultPreferences, getSettings } from "./settings.service";
import { listTaxonomy } from "./taxonomy.service";

export async function getPublicLandingData() {
  try {
    const [settings, images, purposes, referrals] = await Promise.all([
      getSettings(),
      listActiveImages(),
      listTaxonomy("purpose", true),
      listTaxonomy("referral", true),
    ]);
    return {
      ok: true as const,
      content: settings.content,
      preferences: settings.preferences,
      images: images.map((i) => ({ id: i.id, url: i.imageUrl, title: i.title, caption: i.caption, focalX: i.focalX, focalY: i.focalY, isHero: i.isHero })),
      purposes: purposes.map((p) => ({ id: p.id, name: p.name, requiresDetail: p.requiresDetail })),
      referrals: referrals.map((p) => ({ id: p.id, name: p.name, requiresDetail: p.requiresDetail })),
    };
  } catch (e) {
    console.error("[public] gagal memuat data landing", e);
    return {
      ok: false as const,
      content: DEFAULT_CONTENT,
      preferences: defaultPreferences(),
      images: [],
      purposes: [],
      referrals: [],
    };
  }
}
export type LandingData = Awaited<ReturnType<typeof getPublicLandingData>>;
