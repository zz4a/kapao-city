import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type Db = ReturnType<typeof create>;

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum dikonfigurasi.");
  return drizzle(neon(url), { schema });
}

let instance: Db | undefined;

/** Koneksi dibuat saat pertama dipakai, sehingga `next build` tidak membutuhkan database. */
export const db = new Proxy({} as Db, {
  get(_t, prop) {
    instance ??= create();
    return Reflect.get(instance, prop);
  },
});

export * from "./schema";
