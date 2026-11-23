"use client";

import { useCallback, useEffect, useState } from "react";
import type { TOCItemType } from "fumadocs-core/toc";

const ANCHOR_OFFSET = 96;
const ACTIVE_OFFSET = 120;

function itemId(item: TOCItemType): string {
  return item.url.startsWith("#") ? item.url.slice(1) : "";
}

export default function TableOfContents({ items }: { items: TOCItemType[] }) {
  const [activeId, setActiveId] = useState<string>("");

  const updateActive = useCallback(() => {
    const headings = items
      .map((item) => {
        const id = itemId(item);
        return { id, element: id ? document.getElementById(id) : null };
      })
      .filter(
        (item): item is { id: string; element: HTMLElement } =>
          item.element !== null
      );

    if (headings.length === 0) return;

    const container = headings[0].element.closest("main");
    const containerTop = container?.getBoundingClientRect().top ?? 0;
    let currentId = headings[0].id;

    for (const { id, element } of headings) {
      if (element.getBoundingClientRect().top - containerTop > ACTIVE_OFFSET) {
        break;
      }
      currentId = id;
    }

    setActiveId(currentId);
  }, [items]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateActive);
    window.addEventListener("scroll", updateActive, true);
    window.addEventListener("resize", updateActive);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActive, true);
      window.removeEventListener("resize", updateActive);
    };
  }, [updateActive]);

  const onLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, item: TOCItemType) => {
      const id = itemId(item);
      const heading = id ? document.getElementById(id) : null;

      if (!heading) return;

      event.preventDefault();

      const container = heading.closest("main");
      if (container) {
        const containerTop = container.getBoundingClientRect().top;
        const headingTop = heading.getBoundingClientRect().top;
        const top =
          container.scrollTop + headingTop - containerTop - ANCHOR_OFFSET;

        container.scrollTo({ top, behavior: "smooth" });
      } else {
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      setActiveId(id);
      window.history.pushState(null, "", item.url);
    },
    []
  );

  if (items.length === 0) return null;

  return (
    <div className="hidden xl:block">
      <div className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto custom-sidebar-scrollbar">
        <p className="mb-3 text-xs text-zinc-500">On this page</p>
        <nav aria-label="On this page" className="border-l border-zinc-800/70">
          {items.map((item) => {
            const id = itemId(item);
            const active = id === activeId;

            return (
              <a
                key={item.url}
                href={item.url}
                onClick={(event) => onLinkClick(event, item)}
                aria-current={active ? "location" : undefined}
                className={`-ml-px block border-l border-transparent py-1 text-sm leading-snug transition-colors hover:bg-zinc-800/60 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
                  item.depth === 3 ? "pl-6" : "pl-3"
                } ${
                  active
                    ? "border-zinc-300 text-zinc-100"
                    : "text-slate-400"
                }`}
              >
                {item.title}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
