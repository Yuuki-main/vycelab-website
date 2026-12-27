"use client";

import { useEffect, useRef } from "react";

/** One fixed, transparent canvas over the page. three.js loads after the text is on screen. */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let engine: { dispose(): void } | undefined;
    let cancelled = false;

    import("@/three/engine")
      .then(({ createEngine }) => {
        if (cancelled) return;
        engine = createEngine(canvas, () => {
          canvas.style.opacity = "1";
        });
      })
      .catch((error) => {
        // No WebGL: the page still reads fine without the object.
        console.warn("3D scene unavailable", error);
      });

    return () => {
      cancelled = true;
      engine?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-lvh w-full opacity-0 transition-opacity duration-700"
    />
  );
}
