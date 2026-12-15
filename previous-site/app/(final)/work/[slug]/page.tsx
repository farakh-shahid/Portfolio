import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@final/components/Nav";
import Cursor from "@final/components/ui/Cursor";
import BackToTop from "@final/components/ui/BackToTop";
import ThemeStudio from "@final/components/ui/ThemeStudio";
import Overlays from "@final/components/overlays/Overlays";
import CaseStudyPage from "@final/components/CaseStudyPage";
import { profile, projects, siteSettings } from "@final/lib/content";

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
    title: { absolute: title },
    description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { type: "article", title, description, url: `/work/${p.slug}`, images: [image], siteName: profile.name },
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
    mainEntityOfPage: `${siteSettings.siteUrl}/work/${p.slug}`,
  };
  return (
    <>
      <Cursor />
      <Nav />
      <main id="case-study" className="pt-16">
        <CaseStudyPage slug={p.slug} />
      </main>
      <BackToTop />
      <Overlays />
      {siteSettings.themeStudio ? <ThemeStudio /> : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
