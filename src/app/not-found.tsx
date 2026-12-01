import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-5xl font-extrabold">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
        <Link href="/" className={buttonStyles({ variant: "filled", className: "mt-8" })}>Kembali ke beranda</Link>
      </div>
    </main>
  );
}
