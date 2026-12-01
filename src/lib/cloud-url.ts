const RE = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/** Sisipkan transformasi Cloudinary (format & kualitas otomatis, lebar tertentu). Sumber lain dikembalikan apa adanya. */
export function cloudUrl(src: string, width: number) {
  const m = RE.exec(src);
  return m ? `${m[1]}f_auto,q_auto,c_limit,w_${width}/${m[2]}` : src;
}

export const isCloud = (src: string) => RE.test(src);
