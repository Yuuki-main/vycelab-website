"use client";

import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; born: number };

const LIFE = 1500; // ms before a stroke has dried up
const GAP = 7;

/**
 * Paint that follows the cursor, between the section colours and their text.
 * It is stored in page coordinates, so scrolling draws too, and it takes a
 * different colour in every section (data-paint).
 */
export function Paint() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let ratio = 1;
    let brush = 40;
    let zones: { top: number; bottom: number; color: string }[] = [];
    let target: { x: number; y: number } | undefined; // on screen
    let head: { x: number; y: number } | undefined; // on the page
    let last: { x: number; y: number } | undefined; // where the newest dot went
    let raf = 0;
    let movedAt = -Infinity;
    const start = performance.now();

    const measure = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      brush = Math.min(58, 24 + width * 0.024);
      zones = [...document.querySelectorAll<HTMLElement>("[data-paint]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, color: el.dataset.paint! };
      });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const top = window.scrollY;

      // While nobody is moving a cursor or finger, the brush draws by itself.
      let aim = now - movedAt < 2500 || top > height * 0.9 ? target : undefined;
      if (!aim && top < height * 0.9) {
        const t = (now - start) / 1000;
        const phone = width < 1024;
        aim = {
          x: width * (phone ? 0.5 : 0.72) + Math.sin(t * 1.15) * width * (phone ? 0.34 : 0.2),
          y: height * (phone ? 0.62 : 0.5) + Math.sin(t * 2.3 + 0.6) * height * (phone ? 0.1 : 0.24),
        };
      }

      if (aim) {
        const to = { x: aim.x, y: aim.y + top };
        head ??= to;
        const from = head;
        const next = { x: from.x + (to.x - from.x) * 0.24, y: from.y + (to.y - from.y) * 0.24 };
        last ??= from;
        const at = last;
        const far = Math.hypot(next.x - at.x, next.y - at.y);
        if (far > GAP) {
          const n = Math.min(24, Math.floor(far / GAP));
          for (let i = 1; i <= n; i++) dots.push({ x: at.x + ((next.x - at.x) * i) / n, y: at.y + ((next.y - at.y) * i) / n, born: now });
          last = next;
        }
        head = next;
      }

      const had = dots.length > 0;
      dots = dots.filter((d) => now - d.born < LIFE);
      if (!had) return;

      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, width, height);
      if (!dots.length) return;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.strokeStyle = "#000";
      for (let i = 1; i < dots.length; i++) {
        const a = dots[i - 1];
        const b = dots[i];
        if (b.y - top < -brush || b.y - top > height + brush) continue;
        const age = (now - b.born) / LIFE;
        const tail = Math.min(1, i / 10);
        g.lineWidth = Math.max(0.5, brush * 2 * (1 - age * age * age) * tail * (0.9 + 0.1 * Math.sin(b.x * 0.03 + b.y * 0.02)));
        g.beginPath();
        g.moveTo(a.x, a.y - top);
        g.lineTo(b.x, b.y - top);
        g.stroke();
      }
      // Recolour the stroke section by section.
      g.globalCompositeOperation = "source-atop";
      for (const z of zones) {
        if (z.bottom < top || z.top > top + height) continue;
        g.fillStyle = z.color;
        g.fillRect(0, z.top - top, width, z.bottom - z.top);
      }
    };

    const onMove = (e: PointerEvent) => {
      target = { x: e.clientX, y: e.clientY };
      movedAt = performance.now();
    };
    const onTouch = (e: TouchEvent) => {
      target = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      movedAt = performance.now();
    };
    const onTouchEnd = () => {
      target = undefined;
    };

    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(document.body);
    measure();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 h-lvh w-full" />;
}
