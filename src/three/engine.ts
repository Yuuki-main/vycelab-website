import { runLoop } from "./loop";
import { createShelf } from "./shelf";

/** Only the service objects, on a transparent canvas above the page. Used by the Services page. */
export function createEngine(canvas: HTMLCanvasElement, onReady: () => void) {
  return runLoop(canvas, onReady, 2, (renderer, env) => {
    const shelf = createShelf(env);
    let drawn = true;
    return {
      measure: shelf.measure,
      frame({ width, height, time, look, calm }) {
        const any = shelf.update(width, height, time, look, calm);
        if (any || drawn) renderer.render(shelf.scene, shelf.camera);
        drawn = any;
      },
      compile: () => renderer.compileAsync(shelf.scene, shelf.camera),
      dispose: shelf.dispose,
    };
  });
}
