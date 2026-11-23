import { isValidElement, type ReactNode } from "react";
import type { Folder, Node, Root } from "fumadocs-core/page-tree";
import { getSectionPages, source, type ContentPage } from "./source";
import {
  DEVLOGS_SECTION,
  LEARN_SECTION,
  relativePathFromUrl,
  type DevlogsTree,
  type LearnNode,
  type Section,
} from "./types";

type DevlogsYear = DevlogsTree[number];
type DevlogsMonth = DevlogsYear["months"][number];
type DevlogsDate = DevlogsMonth["dates"][number];

function nodeText(value: ReactNode): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(nodeText).join("");

  if (isValidElement(value)) {
    return nodeText((value.props as { children?: ReactNode }).children);
  }

  return "";
}

function folderSegments(folder: Folder): string[] {
  return (folder.$ref?.folder ?? "").split("/").filter(Boolean);
}

function findSectionFolder(root: Root, section: Section): Folder | undefined {
  return root.children.find((node): node is Folder => {
    if (node.type !== "folder") return false;

    const segments = folderSegments(node);
    if (segments.length > 0) {
      return segments[0] === section && segments.length === 1;
    }

    return nodeText(node.name).toLowerCase() === section;
  });
}

function sectionFolderPath(folder: Folder, section: Section): string | null {
  const segments = folderSegments(folder);
  if (segments[0] !== section) return null;

  return segments.slice(1).join("/");
}

function toLearnNode(node: Node): LearnNode[] {
  if (node.type === "separator") return [];

  if (node.type === "page") {
    const path = relativePathFromUrl(node.url, LEARN_SECTION);
    if (!path) return [];

    const page = source.getNodePage(node);

    return [
      {
        name: path.split("/").pop() ?? path,
        type: "file",
        path,
        title: page?.data.title ?? nodeText(node.name),
      },
    ];
  }

  const path = sectionFolderPath(node, LEARN_SECTION);
  if (!path) return [];

  const meta = source.getNodeMeta(node);
  const children: LearnNode[] = [];

  if (node.index?.type === "page") {
    children.push(...toLearnNode(node.index));
  }

  for (const child of node.children) {
    children.push(...toLearnNode(child));
  }

  return [
    {
      name: meta?.data.title ?? path.split("/").pop() ?? path,
      type: "folder",
      path,
      children,
    },
  ];
}

export function getLearnTreeFromSource(): LearnNode[] {
  const learnFolder = findSectionFolder(
    source.getPageTree(),
    LEARN_SECTION
  );

  if (!learnFolder) return [];

  return learnFolder.children.flatMap(toLearnNode);
}

export function getDevlogsTreeFromSource(): DevlogsTree {
  const devlogsFolder = findSectionFolder(
    source.getPageTree(),
    DEVLOGS_SECTION
  );

  if (!devlogsFolder) return [];

  const years = new Map<string, DevlogsYear>();
  const months = new Map<string, DevlogsMonth>();
  const dates = new Map<string, DevlogsDate>();

  function ensureYear(year: string): DevlogsYear {
    const existing = years.get(year);
    if (existing) return existing;

    const created: DevlogsYear = { year, months: [] };
    years.set(year, created);
    return created;
  }

  function ensureMonth(year: string, month: string): DevlogsMonth {
    const key = `${year}/${month}`;
    const existing = months.get(key);
    if (existing) return existing;

    const created: DevlogsMonth = { month, dates: [] };
    months.set(key, created);
    ensureYear(year).months.push(created);
    return created;
  }

  function ensureDate(
    year: string,
    month: string,
    date: string,
    title: string
  ): DevlogsDate {
    const key = `${year}/${month}/${date}`;
    const existing = dates.get(key);
    if (existing) return existing;

    const created: DevlogsDate = { date, title };
    dates.set(key, created);
    ensureMonth(year, month).dates.push(created);
    return created;
  }

  function addPage(page: ContentPage): void {
    if (page.slugs[0] !== DEVLOGS_SECTION) return;

    const [, year, month, date] = page.slugs;
    if (!year) return;

    const title = page.data.title ?? date ?? month ?? year;

    if (!month) {
      ensureYear(year);
      return;
    }

    if (!date) {
      ensureMonth(year, month);
      return;
    }

    ensureDate(year, month, date, title);
  }

  function visitNode(node: Node): void {
    if (node.type === "separator") return;

    if (node.type === "page") {
      const page = source.getNodePage(node);
      if (page) addPage(page);
      return;
    }

    if (node.index?.type === "page") {
      const indexPage = source.getNodePage(node.index);
      if (indexPage) addPage(indexPage);
    }

    for (const child of node.children) {
      visitNode(child);
    }
  }

  visitNode(devlogsFolder);

  // The page tree is the ordering source. This pass only guards against pages
  // that end up outside the main tree so a valid file is never hidden.
  for (const page of getSectionPages(DEVLOGS_SECTION)) {
    addPage(page);
  }

  return Array.from(years.values());
}
