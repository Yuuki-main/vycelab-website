import * as THREE from "three";
import { createBrowser, createChat, createPhone, OBJECT_HEIGHT } from "./objects";
import { disposeTree } from "./studio";

/** Next.js keeps recently visited pages in the DOM, hidden. Leave those out. */
export const onScreen = (el: HTMLElement) => el.getClientRects().length > 0;

const DIST = 620;

/** Fine-tunes how much of its space each object fills. */
const FILL = { launch: 0.8, grow: 1, automate: 1 };

/** The browser, phone and chat objects, each filling its [data-object] space on the page. */
export function createShelf(env: THREE.Texture) {
  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(-60, 120, 160);
  scene.add(key);
  const objects = { launch: createBrowser(env), grow: createPhone(env), automate: createChat(env) };
  for (const o of Object.values(objects)) scene.add(o.root);

  const camera = new THREE.PerspectiveCamera(22, 1, 200, 1400);
  camera.position.z = DIST;
  const view = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(11));
  let slots: { name: keyof typeof objects; x: number; y: number; size: number }[] = [];

  return {
    scene,
    camera,
    measure(width: number, height: number) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      slots = [...document.querySelectorAll<HTMLElement>("[data-object]")].filter(onScreen).map((el) => {
        const r = el.getBoundingClientRect();
        return {
          name: el.dataset.object as keyof typeof objects,
          x: r.left + r.width / 2,
          y: r.top + window.scrollY + r.height / 2,
          size: Math.min(r.height, r.width * 0.72),
        };
      });
    },
    /** Returns true when something is on screen. */
    update(width: number, height: number, time: number, look: { x: number; y: number }, calm: boolean) {
      let any = false;
      for (const slot of slots) {
        const o = objects[slot.name];
        // 0 when the object is mid-screen, 1 a full screen away.
        const away = (slot.y - window.scrollY - height / 2) / height;
        o.root.visible = Math.abs(away) < 1;
        if (!o.root.visible) continue;
        any = true;
        const open = calm ? 0 : THREE.MathUtils.smoothstep(Math.abs(away), 0.16, 0.85);
        o.root.scale.setScalar((slot.size * FILL[slot.name] * (view / height)) / OBJECT_HEIGHT);
        o.root.position.set((slot.x / width - 0.5) * view * camera.aspect, -away * view + Math.sin(time * 0.8) * 1.5, 0);
        o.root.rotation.set(0.1 + look.y * 0.25 + away * 0.5, -0.32 + look.x * 0.4 + away * 1.1, 0.05 - away * 0.25);
        o.pose(time, open);
      }
      return any;
    },
    dispose: () => disposeTree(scene),
  };
}
