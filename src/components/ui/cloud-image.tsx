"use client";

import { useState } from "react";
import { cloudUrl, isCloud } from "@/lib/cloud-url";
import { cn } from "@/lib/utils";

const WIDTHS = [480, 800, 1200, 1800, 2400];

type Props = {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  focalX?: number;
  focalY?: number;
  maxWidth?: number;
};

/** <img> responsif: transformasi Cloudinary untuk gambar unggahan, URL apa adanya untuk sumber online/lokal, fallback jika gagal. */
export function CloudImage({ src, alt, sizes = "100vw", className, priority, focalX = 50, focalY = 50, maxWidth = 2400 }: Props) {
  const [failed, setFailed] = useState(false);
  const cloud = isCloud(src);
  const widths = WIDTHS.filter((w) => w <= maxWidth);
  const url = failed ? "/fallback.svg" : cloud ? cloudUrl(src, Math.min(1200, maxWidth)) : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      srcSet={!failed && cloud ? widths.map((w) => `${cloudUrl(src, w)} ${w}w`).join(", ") : undefined}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      style={{ objectPosition: `${focalX}% ${focalY}%` }}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
