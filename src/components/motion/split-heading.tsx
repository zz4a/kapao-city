"use client";

import React, { useEffect, useRef } from "react";
import SplitType from "split-type";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SplitHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  triggerOnScroll?: boolean;
}

export function SplitHeading({
  text,
  as: Tag = "h2",
  className = "",
  triggerOnScroll = true,
}: SplitHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const split = new SplitType(el, { types: "words" });
    const words = split.words || [];

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.045,
          ease: "power3.out",
          ...(triggerOnScroll
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 86%",
                  once: true,
                },
              }
            : { delay: 0.1 }),
        }
      );
    }, el);

    return () => {
      ctx.revert();
      split.revert();
    };
  }, [text, triggerOnScroll]);

  return (
    <Tag ref={headingRef} className={className}>
      {text}
    </Tag>
  );
}
