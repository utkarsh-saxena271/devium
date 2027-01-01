import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/mdx-components";
import TableOfContents from "@/components/TableOfContents";
import { getSectionPage, getSectionParams } from "@/lib/content/source";
import { getArticleToc } from "@/lib/content/toc";
import { DEVLOGS_SECTION } from "@/lib/content/types";

interface PageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export const runtime = "nodejs";
export const dynamicParams = false;

function getDevlogsPage(slug: string[]) {
  return getSectionPage(DEVLOGS_SECTION, slug);
}

function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shellClassName(slug: string[]): string {
  return slug.length === 3 ? "py-12 px-5 max-w-5xl mx-auto" : "px-6 py-12 max-w-5xl mx-auto";
}

export function generateStaticParams() {
  return getSectionParams(DEVLOGS_SECTION);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getDevlogsPage(slug);

  if (!page) return {};

  const { title, description, date, tags } = page.data;
  const pageTitle = date && slug.length === 3 ? `Devlog — ${formatDate(date)}` : title;
  const url = page.url;
  const ogImage = `/api/og?section=devlogs&slug=${encodeURIComponent(slug.join("/"))}`;

  return {
    title: pageTitle,
    description,
    keywords: tags,
    alternates: { canonical: url },
    openGraph: {
      title: `${pageTitle} | Devium`,
      description,
      url,
      type: "article",
      ...(date ? { publishedTime: date } : {}),
      images: [{ url: ogImage, width: 1200, height: 630, alt: pageTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | Devium`,
      description,
      images: [ogImage],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const page = getDevlogsPage(slug);

  if (!page) notFound();

  const MDX = page.data.body;
  const toc = getArticleToc(page.data.toc, { includeH1: true });
  const showToc = toc.length > 0;

  return (
    <div
      className={`${shellClassName(slug)} ${
        showToc ? "xl:grid xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-x-12" : ""
      }`}
    >
      <article className="min-w-0">
        <MDX components={getMDXComponents()} />
      </article>
      {showToc && <TableOfContents items={toc} />}
    </div>
  );
}
