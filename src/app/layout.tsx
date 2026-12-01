import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { GlassFilter, ThemeScript } from "@/components/ui/theme-script";
import { DEFAULT_CONTENT, getSettings } from "@/services/settings.service";

export const dynamic = "force-dynamic";

async function load() {
  try {
    return await getSettings();
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await load();
  const c = s?.content ?? DEFAULT_CONTENT;
  const base = process.env.NEXT_PUBLIC_APP_URL;
  return {
    metadataBase: base ? new URL(base) : undefined,
    title: { default: `${c.siteName} — Buku Tamu Digital`, template: `%s · ${c.siteName}` },
    description: c.description,
    openGraph: { title: c.siteName, description: c.description, type: "website", locale: "id_ID" },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5ed" },
    { media: "(prefers-color-scheme: dark)", color: "#101713" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await load();
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme={s?.preferences.defaultTheme ?? "system"} />
      </head>
      <body>
        <GlassFilter />
        {children}
      </body>
    </html>
  );
}
