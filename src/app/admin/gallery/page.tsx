import React from "react";
import { listAllGalleryImages } from "@/services/gallery.service";
import { GalleryManager } from "@/components/admin/gallery-manager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manajemen Galeri & Hero",
};

export default async function AdminGalleryPage() {
  const images = await listAllGalleryImages();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
          Visual Storytelling
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
          Manajemen Galeri & Hero Showcase
        </h1>
      </div>

      <GalleryManager images={images} />
    </div>
  );
}
