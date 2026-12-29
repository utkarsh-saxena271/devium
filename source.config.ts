import { defineConfig, defineDocs } from "fumadocs-mdx/config";
import rehypePrettyCode from "rehype-pretty-code";
import { z } from "zod";

export const content = defineDocs({
  dir: "./src/content",
  docs: {
    schema: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
      updatedAt: z.string().optional(),
      tags: z.array(z.string()).optional(),
      draft: z.boolean().optional(),
    }),
  },
});

export default defineConfig({
  mdxOptions: {
    // Restore automatic MDX component injection for legacy direct imports.
    providerImportSource: "@/mdx-components",
    // Preserve Devium's existing rehype-pretty-code / One Dark Pro pipeline
    // instead of applying Fumadocs' default Shiki code plugin on top of it.
    rehypeCodeOptions: false,
    rehypePlugins: [[rehypePrettyCode, { theme: "one-dark-pro" }]],
  },
});
