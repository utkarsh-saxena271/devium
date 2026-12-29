import { renderOgImage } from "@/lib/og";
import { getSectionPage } from "@/lib/content/source";
import { DEVLOGS_SECTION, LEARN_SECTION } from "@/lib/content/types";

export const runtime = "nodejs";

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

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const section = searchParams.get("section");
  const rawSlug = searchParams.get("slug");
  const slug = rawSlug ? rawSlug.split("/").filter(Boolean) : [];

  if (section === LEARN_SECTION && slug.length > 0) {
    const page = getSectionPage(LEARN_SECTION, slug);

    if (page) {
      return renderOgImage({
        title: page.data.title,
        description: page.data.description,
        section: "Learn",
      });
    }
  }

  if (section === DEVLOGS_SECTION && slug.length > 0) {
    const page = getSectionPage(DEVLOGS_SECTION, slug);

    if (page) {
      const { title, description, date } = page.data;
      const isDatePage = date && slug.length === 3;

      return renderOgImage({
        title: isDatePage ? `Devlog — ${formatDate(date)}` : title,
        description,
        section: isDatePage ? "Devlog" : "Devlogs",
        ...(date ? { date: formatDate(date) } : {}),
      });
    }
  }

  return renderOgImage({
    title: "Devium",
    description:
      "Open-source developer learning platform with daily devlogs, learning roadmaps, and real code. Built in public by Utkarsh.",
    section: "Devium",
  });
}
