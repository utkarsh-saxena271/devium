export const LEARN_SECTION = "learn" as const;
export const DEVLOGS_SECTION = "devlogs" as const;

export type Section = typeof LEARN_SECTION | typeof DEVLOGS_SECTION;

export type LearnFile = {
  name: string;
  type: "file";
  path: string;
  title: string;
};

export type LearnFolder = {
  name: string;
  type: "folder";
  path: string;
  children: LearnNode[];
};

export type LearnNode = LearnFile | LearnFolder;

export type DevlogsTree = {
  year: string;
  months: {
    month: string;
    dates: {
      date: string;
      title: string;
    }[];
  }[];
}[];

export function relativePathFromUrl(
  url: string,
  section: Section
): string | null {
  const prefix = `/${section}`;

  if (url === prefix) return "";
  if (!url.startsWith(`${prefix}/`)) return null;

  return decodeURIComponent(url.slice(prefix.length + 1));
}
