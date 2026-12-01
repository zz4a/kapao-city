import "server-only";
import { fail, type ActionResult } from "@/lib/result";
import { AuthError } from "./guard";

/** Membungkus action admin: tangani auth error & error tak terduga tanpa membocorkan detail. */
export async function safe<T>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AuthError) {
      return fail(
        e.code,
        e.code === "UNAUTHENTICATED"
          ? "Sesi admin berakhir. Silakan masuk kembali."
          : "Akun Anda tidak memiliki izin untuk tindakan ini.",
      );
    }
    console.error("[action]", e);
    return fail("SERVER_ERROR", "Terjadi gangguan pada server. Coba lagi sebentar lagi.");
  }
}
