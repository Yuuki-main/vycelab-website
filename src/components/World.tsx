"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** The homepage wrapper: the landscape behind, the page on top, one shared colour theme. */
export function World({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = page.current;
    if (!canvas || !root) return;
    let world: { dispose(): void } | undefined;
    let cancelled = false;

    import("@/three/world")
      .then(({ createWorld }) => {
        if (cancelled) return;
        world = createWorld(canvas, root, () => {
          canvas.style.opacity = "1";
        });
      })
      .catch((error) => {
        // No WebGL: the page stays dark and reads fine without the scene.
        console.warn("3D scene unavailable", error);
      });

    return () => {
      cancelled = true;
      world?.dispose();
    };
  }, []);

  return (
    <div ref={page} data-theme="graphite" className="world">
      <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-lvh w-full opacity-0 transition-opacity duration-1000" />
      {children}
    </div>
  );
}
