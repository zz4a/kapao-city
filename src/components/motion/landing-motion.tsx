"use client";

import { useEffect } from "react";

/**
 * Koreografi scroll landing page: Lenis (smooth scroll) ⇄ GSAP ScrollTrigger + SplitType.
 * Library dimuat dinamis setelah hydration agar tidak membebani render awal.
 */
export function LandingMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }, { default: SplitType }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
        import("split-type"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);

      // ── Lenis ⇄ ScrollTrigger ─────────────────────────────────────────────
      const lenis = new Lenis({ anchors: true, lerp: 0.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      await document.fonts.ready;
      if (disposed) {
        gsap.ticker.remove(tick);
        lenis.destroy();
        return;
      }

      const splits: { inst: InstanceType<typeof SplitType>; shown: boolean }[] = [];

      const ctx = gsap.context(() => {
        // ── Judul: word-by-word reveal ──────────────────────────────────────
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          const inst = new SplitType(el, { types: "lines,words", lineClass: "split-line" });
          const rec = { inst, shown: false };
          splits.push(rec);
          el.style.visibility = "visible";
          gsap.set(inst.words, { yPercent: 115 });
          const hero = el.hasAttribute("data-split-hero");
          const play = () => {
            rec.shown = true;
            gsap.to(inst.words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: hero ? 0.25 : 0 });
          };
          if (hero) play();
          else ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
        });

        // ── Reveal bertahap ─────────────────────────────────────────────────
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (els) =>
            gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }),
        });

        // ── Reveal gambar (clip + zoom-out) ─────────────────────────────────
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          const img = el.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
          tl.to(el, { clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "power4.inOut" });
          if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "power3.out" }, 0);
        });

        // ── Parallax (hanya layar lebar) ────────────────────────────────────
        const mm = gsap.matchMedia();
        mm.add("(min-width: 768px)", () => {
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            gsap.fromTo(el, { yPercent: -7 }, {
              yPercent: 7, ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            });
          });
          const heroMedia = document.querySelector<HTMLElement>("[data-hero-media]");
          if (heroMedia) {
            gsap.to(heroMedia, {
              yPercent: 14, ease: "none",
              scrollTrigger: { trigger: heroMedia.parentElement, start: "top top", end: "bottom top", scrub: true },
            });
          }
        });
      });

      // Susun ulang pemecahan baris saat lebar layar berubah
      let w = window.innerWidth;
      let timer: number | undefined;
      const onResize = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (window.innerWidth === w) return;
          w = window.innerWidth;
          splits.forEach(({ inst, shown }) => {
            inst.split({});
            gsap.set(inst.words, { yPercent: shown ? 0 : 115 });
          });
          ScrollTrigger.refresh();
        }, 250);
      };
      window.addEventListener("resize", onResize);
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);

      (window as unknown as { __motionReady?: boolean }).__motionReady = true;

      cleanup = () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("load", refresh);
        window.clearTimeout(timer);
        ctx.revert();
        splits.forEach(({ inst }) => inst.revert());
        gsap.ticker.remove(tick);
        lenis.destroy();
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return null;
}
