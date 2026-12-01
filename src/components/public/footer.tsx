import type { ContentSettings } from "@/services/settings.service";

export function Footer({ c }: { c: ContentSettings }) {
  const links = [
    { href: c.instagram, label: "Instagram" },
    { href: c.tiktok, label: "TikTok" },
    { href: c.facebook, label: "Facebook" },
    { href: c.website, label: "Website" },
    { href: c.contactEmail ? `mailto:${c.contactEmail}` : "", label: "Email" },
  ].filter((l) => l.href);

  return (
    <footer className="border-t border-outline">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="font-display text-2xl font-extrabold">{c.siteName}</p>
          <p className="mt-3 text-sm text-muted">{c.footerText}</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          {links.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {links.map(({ href, label }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="state-layer inline-flex h-10 items-center rounded-full border border-outline px-4 text-sm font-medium">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {c.siteName} ·{" "}
            <a href="/admin/login" className="underline-offset-4 hover:underline">
              Masuk admin
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
