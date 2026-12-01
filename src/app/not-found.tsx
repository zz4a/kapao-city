import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 text-center text-[var(--text-primary)]">
      <p className="text-xs font-semibold tracking-[0.2em] text-[var(--primary)] uppercase">
        404 • Halaman Tidak Ditemukan
      </p>
      <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
        Jejak Halaman Tidak Tersedia
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="m3-primary-btn mt-6 inline-flex items-center rounded-full px-6 py-3 text-xs font-semibold"
      >
        Kembali ke Kapao City
      </Link>
    </div>
  );
}
