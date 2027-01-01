import type { TOCItemType } from "fumadocs-core/toc";

interface ArticleTocOptions {
  includeH1?: boolean;
}

export function getArticleToc(
  toc: TOCItemType[] = [],
  { includeH1 = false }: ArticleTocOptions = {},
): TOCItemType[] {
  const minDepth = includeH1 ? 1 : 2;

  return toc.filter((item) => item.depth >= minDepth && item.depth <= 3);
}
