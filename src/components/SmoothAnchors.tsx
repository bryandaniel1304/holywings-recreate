"use client";

import { useEffect } from "react";

/**
 * In-page anchors scroll smoothly (offset for the fixed header) unless the
 * visitor prefers reduced motion. Page-level CSS keeps `scroll-behavior: auto`
 * so browser/automation scroll-into-view stays instant and predictable.
 */
export function SmoothAnchors() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href") || "";
      if (hash.length < 2) return;
      const element = document.querySelector(hash);
      if (!element) return;
      event.preventDefault();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const header = document.querySelector<HTMLElement>(".site-header");
      const offset = hash === "#top" ? 0 : (header?.offsetHeight ?? 72) + 12;
      const top = hash === "#top" ? 0 : element.getBoundingClientRect().top + window.scrollY - offset;
      // Wait a tick so overlays (mobile menu) can release the scroll lock first.
      window.setTimeout(() => {
        window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
        window.history.replaceState(null, "", hash);
      }, 30);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
