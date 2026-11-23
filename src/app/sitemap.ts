import type { MetadataRoute } from "next";
import { getSectionPages } from "@/lib/content/source";
import {
  DEVLOGS_SECTION,
  LEARN_SECTION,
  type Section,
} from "@/lib/content/types";

const BASE = "https://devium.utkrsh.online";

function getSectionEntries(
  section: Section,
  changeFrequency: "weekly" | "monthly",
  priority: number
): MetadataRoute.Sitemap {
  return getSectionPages(section)
    .filter((page) => page.url !== `/${section}`)
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((page) => ({
      url: `${BASE}${page.url}`,
      changeFrequency,
      priority,
    }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const devlogs = getSectionEntries(DEVLOGS_SECTION, "monthly", 0.7);
  const learn = getSectionEntries(LEARN_SECTION, "weekly", 0.7);

  return [
    { url: BASE, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/devlogs`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/learn`, changeFrequency: "weekly", priority: 0.8 },
    ...devlogs,
    ...learn,
  ];
}
