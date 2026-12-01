"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Star,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Loader2,
  ImagePlus,
} from "lucide-react";
import type { GalleryImage } from "@/db/schema";
import {
  createGalleryImageAction,
  updateGalleryImageAction,
  deleteGalleryImageAction,
} from "@/actions/gallery";

export function GalleryManager({ images }: { images: GalleryImage[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [displayOrder, setDisplayOrder] = useState(images.length + 1);
  const [isHero, setIsHero] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("caption", caption);
      fd.append("imageUrl", imageUrl);
      fd.append("displayOrder", String(displayOrder));
      fd.append("isHero", String(isHero));
      fd.append("isActive", "true");
      if (file) {
        fd.append("file", file);
      }

      const res = await createGalleryImageAction(fd);
      if (!res.success) {
        setError(res.error.message);
        return;
      }

      setTitle("");
      setCaption("");
      setImageUrl("");
      setFile(null);
      setIsHero(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (
    id: string,
    updates: Parameters<typeof updateGalleryImageAction>[1]
  ) => {
    setBusyId(id);
    try {
      await updateGalleryImageAction(id, updates);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: GalleryImage) => {
    if (!window.confirm(`Hapus gambar "${item.title}" dari galeri?`)) return;
    setBusyId(item.id);
    try {
      await deleteGalleryImageAction(item.id);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Image Form */}
      <form
        onSubmit={handleCreate}
        className="m3-surface space-y-5 rounded-3xl p-6"
      >
        <h2 className="font-display flex items-center gap-2 text-lg font-bold">
          <ImagePlus className="h-5 w-5 text-[var(--primary)]" />
          <span>Tambah Foto Showcase / Galeri</span>
        </h2>

        {error && (
          <p className="rounded-xl bg-[var(--danger-container)]/60 p-3 text-xs text-[var(--text-primary)]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Judul Foto *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Taman Botani Utama"
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Urutan Tampil</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Caption / Deskripsi</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Deskripsi singkat suasana atau cerita di balik foto..."
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Unggah File Gambar (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="m3-input w-full px-3.5 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Atau URL / Path Lokal Gambar
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://... atau /images/hero-kapao-1.svg"
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={isHero}
              onChange={(e) => setIsHero(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--primary)]"
            />
            <span>Tampilkan di Hero Showcase Utama</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>Simpan ke Galeri</span>
          </button>
        </div>
      </form>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {images.map((item, idx) => (
          <div
            key={item.id}
            className={`m3-surface flex flex-col justify-between overflow-hidden rounded-3xl ${
              !item.isActive ? "opacity-60" : ""
            }`}
          >
            <div>
              <div className="relative aspect-[16/10] w-full bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    #{item.displayOrder}
                  </span>
                  {item.isHero && (
                    <span className="rounded-full bg-[#A6C98A] px-2.5 py-1 text-[11px] font-semibold text-[#12210C]">
                      Hero
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-display text-base font-bold">{item.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {item.caption || "Tanpa caption"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--outline-subtle)] px-4 py-3 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={busyId === item.id || idx === 0}
                  onClick={() =>
                    handleUpdate(item.id, { displayOrder: Math.max(0, item.displayOrder - 1) })
                  }
                  title="Naikkan urutan"
                  className="rounded-full border border-[var(--outline)] p-1.5 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() =>
                    handleUpdate(item.id, { displayOrder: item.displayOrder + 1 })
                  }
                  title="Turunkan urutan"
                  className="rounded-full border border-[var(--outline)] p-1.5"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleUpdate(item.id, { isHero: !item.isHero })}
                  title="Jadikan / lepas dari Hero"
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium ${
                    item.isHero
                      ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "border-[var(--outline)]"
                  }`}
                >
                  <Star className="h-3 w-3" />
                  <span>Hero</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleUpdate(item.id, { isActive: !item.isActive })}
                  title={item.isActive ? "Sembunyikan" : "Tampilkan"}
                  className="rounded-full border border-[var(--outline)] p-1.5"
                >
                  {item.isActive ? (
                    <Eye className="h-3.5 w-3.5 text-[var(--primary)]" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item)}
                  title="Hapus gambar"
                  className="rounded-full border border-[var(--outline)] p-1.5 text-[var(--danger)] hover:bg-[var(--danger-container)]/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
