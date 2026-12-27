import * as THREE from "three";
import { studio } from "./studio";

export type Frame = { time: number; dt: number; width: number; height: number; look: { x: number; y: number }; calm: boolean };
type Parts = { measure(width: number, height: number, ratio: number): void; frame(f: Frame): void; compile(): Promise<unknown>; dispose(): void };

/** Renderer, sizing, cursor and frame loop shared by every 3D canvas on the site. */
export function runLoop(
  canvas: HTMLCanvasElement,
  onReady: () => void,
  maxRatio: number,
  build: (renderer: THREE.WebGLRenderer, env: THREE.Texture) => Parts,
) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const env = studio(renderer);
  const parts = build(renderer, env.texture);

  let ratio = Math.min(window.devicePixelRatio, maxRatio);
  let width = 1;
  let height = 1;
  const measure = () => {
    if (!canvas.clientWidth) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    parts.measure(width, height, ratio);
  };

  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  const timer = new THREE.Timer();
  let slow = 0;
  let frames = 0;
  let disposed = false;
  const frame = (now: number) => {
    timer.update(now);
    const raw = timer.getDelta();
    const dt = Math.min(raw, 0.05);
    const ease = 1 - Math.exp(-dt * 3.5);
    if (!calm) {
      look.x += (pointer.x - look.x) * ease;
      look.y += (pointer.y - look.y) * ease;
    }
    parts.frame({ time: calm ? 0 : timer.getElapsed(), dt, width, height, look, calm });

    // Step the resolution down if this device cannot keep up.
    frames++;
    if (frames > 40 && raw < 0.2) {
      slow = raw > 1 / 45 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30 && ratio > 1) {
        slow = 0;
        ratio = Math.max(1, ratio - 0.35);
        measure();
      }
    }
  };

  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  resize.observe(document.body);
  window.addEventListener("pointermove", onPointer, { passive: true });
  measure();
  parts.compile().then(() => {
    if (disposed) return;
    renderer.setAnimationLoop(frame);
    onReady();
  });

  return {
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      resize.disconnect();
      window.removeEventListener("pointermove", onPointer);
      parts.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
