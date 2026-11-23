"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useFetchSearch } from "fumadocs-core/search/client";

function sectionFromUrl(url: string): string {
  if (url.startsWith("/learn")) return "Learn";
  if (url.startsWith("/devlogs")) return "Devlogs";
  return "Devium";
}

export default function SearchPalette() {
  const router = useRouter();
  const { search, onSearchChange, data, isLoading, error } = useFetchSearch({
    api: "/api/search",
  });

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  const results = useMemo(
    () =>
      (data?.items ?? []).flatMap((item) =>
        item.type === "table" ? [] : [item]
      ),
    [data]
  );

  const openPalette = useCallback(() => {
    setActiveIndex(0);
    onSearchChange("");
    setOpen(true);
  }, [onSearchChange]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) setOpen(false);
        else openPalette();
      }

      if (event.key === "Escape" && open) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openPalette]);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) triggerRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }

    wasOpenRef.current = true;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const normalizedIndex =
    results.length === 0 ? 0 : activeIndex % results.length;
  const activeResult = results[normalizedIndex];

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((normalizedIndex + 1) % results.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((normalizedIndex - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === "Enter" && activeResult) {
      event.preventDefault();
      router.push(activeResult.url);
      setOpen(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openPalette}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="devium-search-palette"
        title="Search Devium (Cmd/Ctrl + K)"
        className="hidden md:flex items-center gap-2 rounded-md border border-zinc-700/60 bg-zinc-900/60 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:border-zinc-500/70 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
      >
        <Search size={14} aria-hidden="true" />
        <span>Search Devium</span>
        <kbd className="ml-4 rounded border border-zinc-700 bg-zinc-800/80 px-1.5 py-0.5 font-sans text-[10px] text-zinc-500">
          ⌘K
        </kbd>
      </button>

      <button
        type="button"
        onClick={openPalette}
        aria-label="Search Devium"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="devium-search-palette"
        className="md:hidden p-1 text-zinc-400 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
      >
        <Search size={20} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            id="devium-search-palette"
            role="dialog"
            aria-modal="true"
            aria-label="Search Devium"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-md border border-zinc-700/70 bg-zinc-950/95 shadow-2xl shadow-black/60"
          >
            <div className="flex items-center gap-3 border-b border-zinc-800 px-4">
              <Search size={17} className="shrink-0 text-zinc-500" aria-hidden="true" />
              <input
                ref={inputRef}
                value={search}
                onChange={(event) => {
                  onSearchChange(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onInputKeyDown}
                type="search"
                placeholder="Search Learn and Devlogs"
                aria-label="Search Learn and Devlogs"
                role="combobox"
                aria-expanded="true"
                aria-controls="devium-search-results"
                aria-activedescendant={
                  activeResult
                    ? `devium-search-result-${normalizedIndex}`
                    : undefined
                }
                className="h-14 w-full bg-transparent text-base text-zinc-100 outline-none placeholder:text-zinc-600"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="rounded p-1 text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div
              id="devium-search-results"
              role="listbox"
              aria-label="Search results"
              className="max-h-[52vh] overflow-y-auto p-2"
            >
              {!search.trim() && (
                <p className="px-3 py-10 text-center text-sm text-zinc-500">
                  Search across learning guides, roadmaps, and devlogs.
                </p>
              )}

              {search.trim() && isLoading && results.length === 0 && (
                <p className="px-3 py-10 text-center text-sm text-zinc-500">
                  Searching…
                </p>
              )}

              {error && (
                <p className="px-3 py-10 text-center text-sm text-zinc-400">
                  Search is unavailable. Try again.
                </p>
              )}

              {search.trim() && !isLoading && !error && results.length === 0 && (
                <p className="px-3 py-10 text-center text-sm text-zinc-500">
                  No matches for “{search}”.
                </p>
              )}

              {results.map((result, index) => {
                const section = sectionFromUrl(result.url);
                const crumbs = result.breadcrumbs?.filter(Boolean) ?? [];
                const withoutRoot =
                  crumbs[0]?.toLowerCase() === "docs" ? crumbs.slice(1) : crumbs;
                const shownCrumbs =
                  withoutRoot[0]?.toLowerCase() === section.toLowerCase()
                    ? withoutRoot.slice(1)
                    : withoutRoot;

                return (
                  <Link
                    key={result.id}
                    id={`devium-search-result-${index}`}
                    href={result.url}
                    role="option"
                    aria-selected={index === normalizedIndex}
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => setOpen(false)}
                    className={`block border-b border-dashed border-zinc-800/80 px-3 py-2.5 last:border-b-0 ${
                      index === normalizedIndex ? "bg-zinc-900" : "hover:bg-zinc-900/60"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                      <span className="rounded border border-zinc-800 px-1.5 py-0.5 text-zinc-400">
                        {section}
                      </span>
                      {shownCrumbs.length > 0 && (
                        <span className="truncate">{shownCrumbs.join(" / ")}</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm text-zinc-100">
                      {result.content}
                    </p>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-zinc-800 px-4 py-2.5 text-[11px] text-zinc-600">
              <span>Search both sections of Devium</span>
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>esc Close</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
