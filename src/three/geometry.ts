import * as THREE from "three";

export type Corner = [x: number, y: number, radius?: number];

/** Closed outline from corner points, each with its own fillet radius. */
export function outline(corners: Corner[]) {
  const shape = new THREE.Shape();
  const n = corners.length;
  corners.forEach(([x, y, r = 0], i) => {
    const [px, py] = corners[(i + n - 1) % n];
    const [nx, ny] = corners[(i + 1) % n];
    const toPrev = new THREE.Vector2(px - x, py - y);
    const toNext = new THREE.Vector2(nx - x, ny - y);
    const cut = Math.min(r, toPrev.length() / 2, toNext.length() / 2);
    const a = toPrev.setLength(cut);
    const b = toNext.setLength(cut);
    if (i === 0) shape.moveTo(x + a.x, y + a.y);
    else shape.lineTo(x + a.x, y + a.y);
    if (cut > 0) shape.quadraticCurveTo(x, y, x + b.x, y + b.y);
  });
  shape.closePath();
  return shape;
}

/** Extrude along z, centred, with a rounded edge. */
export function extrude(shape: THREE.Shape, depth: number, bevel: number, segments = 3) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: segments,
    curveSegments: 14,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}
