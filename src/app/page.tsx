import { About } from "@/components/public/about";
import { GuestbookCta } from "@/components/public/cta";
import { Footer } from "@/components/public/footer";
import { Gallery } from "@/components/public/gallery";
import { GuestbookSection } from "@/components/public/guestbook-section";
import { Hero } from "@/components/public/hero";
import { Nav } from "@/components/public/nav";
import { LandingMotion } from "@/components/motion/landing-motion";
import { getPublicLandingData } from "@/services/public.service";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getPublicLandingData();
  const { content: c, images } = data;
  const flagged = images.filter((i) => i.isHero);
  const heroImages = flagged.length ? flagged : images.slice(0, 1);
  const aboutImage = images.find((i) => !heroImages.includes(i)) ?? images[0];

  return (
    <>
      <a href="#tentang" className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Lewati ke konten
      </a>
      <Nav siteName={c.siteName} ctaText={c.ctaText} />
      <main>
        <Hero images={heroImages} heading={c.heroHeading} sub={c.heroSubheading} ctaText={c.ctaText} />
        <About title={c.aboutTitle} body={c.aboutBody} image={aboutImage} />
        <Gallery images={images} layout={data.preferences.galleryLayout} />
        <GuestbookCta ctaText={c.ctaText} />
        <GuestbookSection data={data} />
      </main>
      <Footer c={c} />
      <LandingMotion />
    </>
  );
}
