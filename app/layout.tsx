import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Providers from "@/components/Providers";
import { profile, siteSettings } from "@/lib/content";
import { themeInitScript } from "@/lib/theme";
import FrostBackdrop from "@/components/ui/FrostBackdrop";
import { DEFAULT_CORNERS, DEFAULT_GLASS, DEFAULT_PALETTE, DEFAULT_SURFACE, paletteCss } from "@/lib/palettes";

const TITLE = `${profile.name} — Technical Lead & Software Architect · Distributed IoT and AI platforms`;
const DESCRIPTION =
  "Technical Lead and Software Architect for distributed IoT and AI platforms. 7+ years: event-driven AWS platforms handling 3–4M IoT messages a day, LLM/RAG pipelines and secure multi-tenant SaaS. Leads a team of 10.";
const OG = { url: "/og/home.png", width: 1200, height: 630, alt: `${profile.name} — Technical Lead · 30,000+ IoT devices · 3–4M messages/day · 98% faster APIs` };

export const metadata: Metadata = {
  metadataBase: new URL(siteSettings.siteUrl),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.linkedin }],
  keywords: ["Technical Lead", "Software Architect", "Senior Full-Stack Engineer", "AI Engineer", "AWS", "Node.js", "NestJS", "Next.js", "RAG", "Distributed systems"],
  openGraph: { type: "profile", title: TITLE, description: DESCRIPTION, url: "/", siteName: profile.name, images: [OG], locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG.url] },
  robots: { index: true, follow: true },
};

/** Structured data so search engines understand who this site is about. */
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Technical Lead",
  description: DESCRIPTION,
  url: siteSettings.siteUrl,
  image: `${siteSettings.siteUrl}/og/home.png`,
  email: `mailto:${profile.email}`,
  sameAs: [profile.linkedin, profile.github].filter(Boolean),
  worksFor: { "@type": "Organization", name: "Terrasmart" },
  knowsAbout: ["Software architecture", "Distributed systems", "Event-driven architecture", "AWS", "Azure", "Node.js", "NestJS", "React", "Next.js", "TypeScript", "Python", "PostgreSQL", "Redis", "IoT", "RAG", "LLM applications", "AI governance"],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} data-scheme="dark" data-palette={DEFAULT_PALETTE} data-surface={DEFAULT_SURFACE} data-glass={DEFAULT_GLASS} data-corners={DEFAULT_CORNERS} suppressHydrationWarning>
      <head suppressHydrationWarning>
        {/* Sets light/dark before first paint (stored choice → system preference). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Theme studio palettes: one token set per palette × scheme. */}
        <style dangerouslySetInnerHTML={{ __html: paletteCss() }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">Skip to content</a>
        <FrostBackdrop />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
