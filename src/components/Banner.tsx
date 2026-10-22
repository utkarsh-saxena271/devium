"use client";

import { MoveUpRight } from "lucide-react";
import { useSyncExternalStore } from "react";
import { CgClose } from "react-icons/cg";

const BANNER_KEY = "banner-prelaunch-v1"; // change this when you change the banner text

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("banner-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("banner-change", callback);
  };
}

function getSnapshot() {
  try {
    return !localStorage.getItem(BANNER_KEY);
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

export default function Banner() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const dismiss = () => {
    try {
      localStorage.setItem(BANNER_KEY, "1");
    } catch {}
    window.dispatchEvent(new Event("banner-change"));
  };

  if (!visible) return null;

  return (
    <div className="relative w-full border-b border-white/10 bg-linear-to-r from-neutral-950 via-neutral-900 to-neutral-950 text-neutral-100">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-10 py-2 text-center text-sm">
        <a
          href="https://devium-builds.utkrsh.online"
          className="group inline-flex items-center gap-1.5 font-medium outline-none focus-visible:underline"
        >
          {/* <span aria-hidden>🚀</span> */}
          <span>
            Devium is about to level up.{" "}
            <span className="text-neutral-400 group-hover:text-neutral-200">
              Launching Nov 1
            </span>
          </span>
          <MoveUpRight
            size={14}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>

      <button
        onClick={dismiss}
        aria-label="Dismiss banner"
        className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white/40 sm:right-4"
      >
        <CgClose size={16} />
      </button>
    </div>
  );
}