import {
  loader,
  update,
  type InferPageType,
} from "fumadocs-core/source";
import { content } from "@/source";
import type { Section } from "./types";

const baseSource = content.toFumadocsSource();

// Drafts must disappear before routes, sidebars, search, and sitemap are built.
// Development keeps them available for previewing unfinished content.
const filteredSource =
  process.env.NODE_ENV === "production"
    ? update(baseSource)
        .files((files) =>
          files.filter(
            (file) => file.type !== "page" || file.data.draft !== true
          )
        )
        .build()
    : baseSource;

export const source = loader({
  source: filteredSource,
  baseUrl: "/",
});

export type ContentPage = InferPageType<typeof source>;

export function getSectionPages(section: Section): ContentPage[] {
  return source.getPages().filter((page) => page.slugs[0] === section);
}

export function getSectionParams(
  section: Section
): { slug: string[] }[] {
  return getSectionPages(section).map((page) => ({
    slug: page.slugs.slice(1),
  }));
}

export function getSectionPage(
  section: Section,
  slug: string[]
): ContentPage | undefined {
  return source.getPage([section, ...slug]);
}
