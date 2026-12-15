import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Cursor from "@/components/ui/Cursor";
import BackToTop from "@/components/ui/BackToTop";
import ThemeStudio from "@/components/ui/ThemeStudio";
import Overlays from "@/components/overlays/Overlays";
import CaseStudyPage from "@/components/CaseStudyPage";
import { profile, projects, siteSettings } from "@/lib/content";

type Params = { slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} — case study · ${profile.name}`;
  const description = `${p.tagline}. ${p.description}`;
  const image = { url: `/og/${p.slug}.png`, width: 1200, height: 630, alt: `${p.title} — ${p.tagline}` };
  return {
    title,
    description,
    alternates: { canonical: `/work/${p.slug}/` },
    openGraph: { type: "article", title, description, url: `/work/${p.slug}/`, images: [image], siteName: profile.name },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    author: { "@type": "Person", name: profile.name, url: siteSettings.siteUrl },
    image: `${siteSettings.siteUrl}/og/${p.slug}.png`,
    mainEntityOfPage: `${siteSettings.siteUrl}/work/${p.slug}/`,
  };
  return (
    <>
      <Cursor />
      <Nav />
      <main id="main" tabIndex={-1} className="pt-16 outline-none">
        <CaseStudyPage slug={p.slug} />
      </main>
      <BackToTop />
      <Overlays />
      {siteSettings.themeStudio ? <ThemeStudio /> : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
