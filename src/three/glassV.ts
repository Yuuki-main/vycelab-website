import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { type Corner, extrude, outline } from "./geometry";

/** Height of the V in its own units. The engine scales it to the screen. */
export const V_HEIGHT = 88;

const SHELL: Corner[] = [
  [-60, 44, 9], [-17, -44, 9], [17, -44, 9], [60, 44, 9], [27, 44, 9], [0, -13, 5], [-27, 44, 9],
];
const BOARD: Corner[] = [
  [-52, 38, 4], [-13, -38, 4], [13, -38, 4], [52, 38, 4], [31.5, 38, 4], [0, -27, 3], [-31.5, 38, 4],
];

/** A soft window reflection that slides over the flat face as the V tilts. */
const SHEEN = `
       float across = (vViewPosition.x * 0.7 + vViewPosition.y) * 0.03 + normal.x * 5.0;
       float sheen = smoothstep(0.72, 0.8, sin(across)) * 0.6 + smoothstep(0.93, 0.95, sin(across + 0.75)) * 0.5;
       outgoingLight += vec3(0.75, 0.82, 1.0) * sheen;
       diffuseColor.a = min(0.96, diffuseColor.a + sheen * 0.2);`;

/** Clear plastic: see-through face on, solid at grazing angles and in the highlights. */
function clearShell(envMap: THREE.Texture, side: THREE.Side) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#000000", // no body colour: only reflections show
    roughness: 0.05,
    metalness: 0,
    envMap,
    envMapIntensity: side === THREE.BackSide ? 0.7 : 1.25,
    transparent: true,
    depthWrite: false,
    side,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
       float shine = dot(outgoingLight, vec3(0.3333));
       outgoingLight += vec3(0.42, 0.5, 0.78) * rim;
       diffuseColor.a = clamp(0.02 + rim * 0.55 + smoothstep(0.05, 0.9, shine) * 0.9, 0.0, 0.96);
       ${side === THREE.FrontSide ? SHEEN : ""}
       #include <opaque_fragment>`,
    );
  };
  return m;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  // Draw the shape off-canvas and keep only its blurred shadow.
  g.shadowColor = "rgba(4,7,14,1)";
  g.shadowBlur = 30;
  g.shadowOffsetX = 1000;
  g.beginPath();
  SHELL.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](128 + x * 1.45 - 1000, 128 - y * 1.45));
  g.closePath();
  g.fill();
  return new THREE.CanvasTexture(c);
}

export function createGlassV(envMap: THREE.Texture) {
  const root = new THREE.Group();
  const layers: { obj: THREE.Object3D; z: number }[] = [];
  const layer = (z: number) => {
    const obj = new THREE.Group();
    root.add(obj);
    layers.push({ obj, z });
    return obj;
  };
  const std = (color: string, roughness: number, metalness: number, more: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap, ...more });

  const mat = {
    board: std("#dfe5f0", 0.5, 0),
    chip: std("#0b0d10", 0.35, 0.3),
    steel: std("#c4cad1", 0.22, 1),
    gold: std("#d9b36a", 0.3, 1),
    white: std("#eef1f5", 0.4, 0),
    blue: std("#2798f5", 0.35, 0.1),
    black: std("#15181d", 0.5, 0),
    glow: new THREE.MeshBasicMaterial({ color: "#7f95ff", toneMapped: false }),
  };

  const add = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, turn = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.rotation.z = turn;
    to.add(mesh);
    return mesh;
  };

  /* A point on an arm: t runs 0 (top) to 1 (bottom), off is sideways. */
  const arm = (side: 1 | -1, t: number, off = 0) => {
    const a = new THREE.Vector2(side * 41, 36);
    const b = new THREE.Vector2(side * 5, -34);
    const dir = b.clone().sub(a).normalize();
    const p = a.clone().lerp(b, t);
    return { x: p.x - dir.y * off, y: p.y + dir.x * off, turn: Math.atan2(dir.y, dir.x) + Math.PI / 2 };
  };
  const onArm = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, side: 1 | -1, t: number, off: number, z: number) => {
    const p = arm(side, t, off);
    return add(to, g, m, p.x, p.y, z, p.turn);
  };

  /* ---- Circuit board ---- */
  const board = layer(-9);
  add(board, extrude(outline(BOARD), 1.6, 0.3), mat.board, 0, 0, -3);
  const trace = new THREE.BoxGeometry(0.35, 1, 0.12);
  for (const side of [-1, 1] as const) {
    for (const off of [-7.4, -6.2, -5, 5, 6.2, 7.4]) {
      const m = onArm(board, trace, mat.gold, side, 0.42, off, -2.15);
      m.scale.y = 46 - Math.abs(off) * 2.4;
    }
    for (const t of [0.03, 0.86]) onArm(board, new THREE.CylinderGeometry(1.5, 1.5, 0.5, 24).rotateX(Math.PI / 2), mat.gold, side, t, 0, -2);
  }

  /* ---- Components ---- */
  const chips = layer(4);
  const chip = (side: 1 | -1, t: number, off: number, w: number, h: number, pins: number) => {
    onArm(chips, new RoundedBoxGeometry(w, h, 2.2, 2, 0.35), mat.chip, side, t, off, -0.8);
    const p = arm(side, t, off);
    const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(w + 2, 0.45, 0.3), mat.steel, pins);
    const m = new THREE.Matrix4();
    for (let i = 0; i < pins; i++) legs.setMatrixAt(i, m.makeTranslation(0, ((i + 0.5) / pins - 0.5) * (h - 0.8), 0));
    legs.position.set(p.x, p.y, -1.8);
    legs.rotation.z = p.turn;
    chips.add(legs);
  };
  chip(-1, 0.2, 0, 10, 10, 7);
  chip(-1, 0.5, 2, 6.5, 8.5, 6);
  chip(1, 0.7, -1, 7, 6, 5);
  const can = new THREE.CylinderGeometry(1.7, 1.7, 4.2, 28).rotateX(Math.PI / 2);
  const canTop = new THREE.CylinderGeometry(1.45, 1.45, 0.2, 28).rotateX(Math.PI / 2);
  for (const [t, off] of [[0.36, -5], [0.36, -1], [0.36, 3]]) {
    onArm(chips, can, mat.blue, -1, t, off, 0);
    onArm(chips, canTop, mat.steel, -1, t, off, 2.2);
  }
  const bit = new RoundedBoxGeometry(2, 1.1, 0.9, 1, 0.15);
  for (const [s, t, off] of [[-1, 0.07, 5], [-1, 0.07, 1.5], [-1, 0.63, -4], [-1, 0.68, -4], [-1, 0.73, -4], [1, 0.84, 4], [1, 0.79, 5]] as const)
    onArm(chips, bit, mat.black, s, t, off, -1.7);

  const led = new RoundedBoxGeometry(1.6, 1.6, 0.8, 2, 0.3);
  const leds = [0.08, 0.135, 0.19].map((t) => onArm(chips, led, mat.glow.clone(), -1, t, 7.4, -1.5));

  /* Battery along the right arm */
  const cell = new THREE.CapsuleGeometry(4.6, 22, 8, 32);
  onArm(chips, cell, mat.black, 1, 0.3, 0, 1.6);
  const band = new THREE.CylinderGeometry(4.75, 4.75, 2.2, 40);
  onArm(chips, band, mat.steel, 1, 0.09, 0, 1.6);
  onArm(chips, new THREE.CylinderGeometry(4.72, 4.72, 5, 40), mat.blue, 1, 0.36, 0, 1.6);

  /* ---- The core: a turning ring where both arms meet ---- */
  const core = layer(13);
  const rotor = new THREE.Group();
  rotor.position.set(0, -31, 1.4);
  core.add(rotor);
  const face = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2);
  add(rotor, face(new THREE.CylinderGeometry(7.6, 7.6, 3, 56)), mat.steel);
  add(rotor, face(new THREE.CylinderGeometry(6.6, 6.6, 3.4, 56)), mat.chip);
  add(rotor, new THREE.TorusGeometry(5.1, 0.55, 14, 64), mat.glow, 0, 0, 1.8);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(rotor, new RoundedBoxGeometry(1.3, 5, 0.7, 2, 0.3), mat.blue, Math.sin(a) * 2.2, Math.cos(a) * 2.2, 1.9, -a);
  }
  add(rotor, face(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 24)), mat.steel, 0, 0, 1.8);

  /* Wires */
  const wire = (pts: [number, number, number][], m: THREE.Material, r = 0.5) =>
    add(core, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 8), m);
  wire([[36, 33, 2], [30, 34, 5], [24, 20, 5.5], [15, 2, 5], [9, -14, 4], [6, -24, 2]], mat.blue);
  wire([[38, 35, 1], [27, 37, 4], [21, 18, 6], [13, 0, 5.5], [6, -16, 5], [2, -23, 2]], mat.black);
  wire([[-34, 18, 1], [-25, 15, 5], [-20, 0, 5.5], [-12, -10, 5], [-6, -23, 2]], mat.blue);
  wire([[-22, 0, 1], [-14, -2, 4.5], [-13, -14, 5.5], [-8, -25, 2]], mat.black);

  /* ---- Case ---- */
  const seam = new THREE.CatmullRomCurve3(
    outline(SHELL).getSpacedPoints(220).slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 0)),
    true,
  );
  add(root, new THREE.TubeGeometry(seam, 440, 0.55, 8, true), mat.steel);
  const screws = layer(9);
  const head = face(new THREE.CylinderGeometry(1.5, 1.5, 1, 24));
  for (const [x, y] of [[-46, 37], [46, 37], [-30.5, 37], [30.5, 37], [-12, -38.5], [12, -38.5]]) {
    add(screws, head, mat.steel, x, y, 7);
    add(screws, new THREE.BoxGeometry(2, 0.4, 0.2), mat.black, x, y, 7.5, 0.6);
  }
  const shellGeometry = extrude(outline(SHELL), 21, 6, 8);
  const back = add(root, shellGeometry, clearShell(envMap, THREE.BackSide));
  back.renderOrder = 1;
  const front = add(root, shellGeometry, clearShell(envMap, THREE.FrontSide));
  front.renderOrder = 2;

  /* Soft shadow on the page behind it. Kept outside root so it stays flat. */
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(176, 176),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false }),
  );
  shadow.renderOrder = -1;

  return {
    root,
    shadow,
    /** open: 0..1 floats the insides out of the case. */
    pose(time: number, spin: number, open: number) {
      for (const l of layers) l.obj.position.z = l.z * open;
      rotor.rotation.z = -spin;
      leds.forEach((l, i) => {
        const on = Math.sin(time * 2.4 - i * 0.9) > -0.2;
        (l.material as THREE.MeshBasicMaterial).color.set(on ? "#8cc8fb" : "#26337a");
      });
    },
    dispose() {
      for (const top of [root, shadow])
        top.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        });
    },
  };
}
