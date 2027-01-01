import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/mdx-components";
import TableOfContents from "@/components/TableOfContents";
import { getSectionPage, getSectionParams } from "@/lib/content/source";
import { getArticleToc } from "@/lib/content/toc";
import { LEARN_SECTION } from "@/lib/content/types";

interface PageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export const runtime = "nodejs";
export const dynamicParams = false;

function getLearnPage(slug: string[]) {
  return getSectionPage(LEARN_SECTION, slug);
}

export function generateStaticParams() {
  return getSectionParams(LEARN_SECTION);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getLearnPage(slug);

  if (!page) return {};

  const { title, description, tags } = page.data;

  const url = page.url;
  const ogImage = `/api/og?section=learn&slug=${encodeURIComponent(slug.join("/"))}`;

  return {
    title,
    description,
    keywords: tags,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Devium`,
      description,
      url,
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Devium`,
      description,
      images: [ogImage],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const page = getLearnPage(slug);

  if (!page) notFound();

  const MDX = page.data.body;
  const toc = getArticleToc(page.data.toc);
  const showToc = toc.length > 0;

  return (
    <div
      className={`px-6 py-12 max-w-5xl mx-auto ${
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
