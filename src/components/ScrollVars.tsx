"use client";

import { useEffect } from "react";

/**
 * Writes scroll progress (0 to 1) to --p on every [data-scroll] element.
 * "through" runs while it crosses the screen, "pin" while its sticky child is held.
 */
export function ScrollVars() {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>("[data-scroll]")];
    const shown = new Map<HTMLElement, number>();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const vh = window.innerHeight;
      for (const el of items) {
        const r = el.getBoundingClientRect();
        const raw = el.dataset.scroll === "pin" ? -r.top / (r.height - vh) : (vh - r.top) / (vh + r.height);
        const goal = Math.min(1, Math.max(0, raw));
        const last = shown.get(el) ?? goal;
        const next = Math.abs(goal - last) < 0.0004 ? goal : last + (goal - last) * 0.16;
        if (next === shown.get(el)) continue;
        shown.set(el, next);
        el.style.setProperty("--p", next.toFixed(4));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}
