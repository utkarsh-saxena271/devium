import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/content/source";

export const runtime = "nodejs";

export const { GET } = createFromSource(source, {
  language: "english",
});
