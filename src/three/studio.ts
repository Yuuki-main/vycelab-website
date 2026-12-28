import * as THREE from "three";

/** A small photo studio, baked into the reflections. */
export function studio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0f18");
  const panel = (w: number, h: number, power: number, at: [number, number, number], tint = "#ffffff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(16, 10, 7, [-14, 20, 16]);
  panel(2.4, 34, 9, [26, 4, 12]);
  panel(2.4, 30, 7, [-28, 2, 6], "#dceffe");
  panel(30, 5, 3, [0, 14, -26], "#c0e0ff");
  panel(26, 6, 2.4, [4, -20, 14], "#4fabf7");
  panel(50, 40, 0.3, [0, 0, 34]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.01);
  pmrem.dispose();
  return target;
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
    o.geometry.dispose();
    (o.material as THREE.Material).dispose();
  });
}
