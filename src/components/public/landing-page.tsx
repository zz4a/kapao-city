"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Shield, Sparkles, Trees, MapPin, Mail, Globe } from "lucide-react";
import type { PublicLandingData } from "@/services/public.service";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { FloatingNav } from "./floating-nav";
import { HeroShowcase } from "./hero-showcase";
import { GallerySection } from "./gallery-section";
import { GuestbookForm } from "@/components/guestbook/guestbook-form";
import { SplitHeading } from "@/components/motion/split-heading";

gsap.registerPlugin(ScrollTrigger);

export function LandingPage({ initialData }: { initialData: PublicLandingData }) {
  const { content, heroImages, galleryImages, purposes, referrals } = initialData;
  const aboutRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !aboutRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-stagger",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: aboutRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, aboutRef);

    return () => ctx.revert();
  }, []);

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
        <FloatingNav
          siteName={content.website_name}
          ctaText={content.cta_text}
        />

        <main>
          {/* 1. Hero Section / Photo Showcase */}
          <HeroShowcase
            images={heroImages}
            tagline={content.website_tagline}
            heading={content.hero_heading}
            subheading={content.hero_subheading}
            ctaText={content.cta_text}
          />

          {/* 2. About Kapao City */}
          <section
            id="about"
            ref={aboutRef}
            className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
          >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-[var(--primary)] uppercase">
                  Identitas & Filosofi Ruang
                </p>
                <SplitHeading
                  as="h2"
                  text={content.about_title}
                  className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
                />
                <p className="about-stagger mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
                  {content.about_body}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
                {content.about_highlights.map((item, idx) => {
                  const Icon = idx === 0 ? Sparkles : idx === 1 ? Shield : Trees;
                  return (
                    <div
                      key={item.label}
                      className="about-stagger m3-surface-elevated flex items-start gap-4 rounded-3xl p-5"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-container)] text-[var(--primary)]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                          {item.label}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Photo Gallery */}
          <GallerySection images={galleryImages} />

          {/* 4. Guestbook Call to Action */}
          <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2.25rem] bg-[var(--primary-container)] p-8 text-[var(--on-primary-container)] sm:p-12">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
                  Buku Tamu Digital
                </p>
                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
                  Tinggalkan Jejak Kunjungan Anda di {content.website_name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-90 sm:text-base">
                  Proses pencatatan berlangsung kurang dari satu menit tanpa registrasi akun. Seluruh dokumentasi foto dan koordinat tersimpan secara tertutup untuk pengelola kawasan.
                </p>
              </div>
            </div>
          </section>

          {/* 5. Digital Guestbook Form */}
          <GuestbookForm
            purposes={purposes}
            referrals={referrals}
            maxPhotoMb={content.max_visitor_photo_mb}
          />
        </main>

        {/* 6. Footer */}
        <footer className="border-t border-[var(--outline-subtle)] bg-[var(--surface)]/70 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-6">
                <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {content.website_name}
                </p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                  {content.description}
                </p>
              </div>

              <div className="space-y-2.5 text-sm text-[var(--text-secondary)] md:col-span-4">
                <p className="font-semibold text-[var(--text-primary)]">Informasi Lokasi & Kontak</p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>{content.footer_address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>{content.footer_contact}</span>
                </p>
              </div>

              <div className="space-y-2.5 text-sm text-[var(--text-secondary)] md:col-span-2">
                <p className="font-semibold text-[var(--text-primary)]">Tautan</p>
                <ul className="space-y-1.5">
                  {content.footer_instagram && (
                    <li>
                      <a
                        href={content.footer_instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--primary)]"
                      >
                        Instagram
                      </a>
                    </li>
                  )}
                  {content.footer_tiktok && (
                    <li>
                      <a
                        href={content.footer_tiktok}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[var(--primary)]"
                      >
                        TikTok
                      </a>
                    </li>
                  )}
                  {content.footer_website && (
                    <li>
                      <a
                        href={content.footer_website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--primary)]"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>Portal Resmi</span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--outline-subtle)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center">
              <p>
                © {new Date().getFullYear()} {content.website_name}. Hak cipta dilindungi. Data pengunjung dikelola secara privat.
              </p>
              <a
                href="/admin/login"
                className="text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
              >
                Portal Pengelola
              </a>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
