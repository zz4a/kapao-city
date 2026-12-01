import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { getSiteSettingsMap } from "@/services/public.service";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsMap();
  return {
    title: {
      default: `${settings.website_name} — ${settings.website_tagline}`,
      template: `%s | ${settings.website_name}`,
    },
    description: settings.description,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5ED" },
    { media: "(prefers-color-scheme: dark)", color: "#101713" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsMap();

  const antiFoucScript = `
    (function() {
      try {
        var saved = localStorage.getItem('kapao-theme');
        var pref = ${JSON.stringify(settings.default_theme)};
        var theme = (saved === 'light' || saved === 'dark')
          ? saved
          : (pref === 'light' || pref === 'dark')
            ? pref
            : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', theme);
      } catch (e) {}
    })();
  `;

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: antiFoucScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--primary-container)] selection:text-[var(--on-primary-container)]">
        {/* Subtle SVG Glass Displacement Filter (Desktop Only via CSS) */}
        <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
          <defs>
            <filter id="kapao-liquid-refract">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012"
                numOctaves="2"
                seed="4"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="2"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <ThemeProvider defaultPreference={settings.default_theme}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
