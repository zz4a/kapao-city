import "server-only";
import { revalidatePath } from "next/cache";

export const refreshAdmin = () => revalidatePath("/admin", "layout");
export const refreshAll = () => {
  revalidatePath("/admin", "layout");
  revalidatePath("/");
};
export const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : undefined;
};
