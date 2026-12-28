import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { extrude, outline } from "./geometry";

/** Height in own units that every service object is designed to fill. */
export const OBJECT_HEIGHT = 100;

type Part = { obj: THREE.Object3D; home: THREE.Vector3; lift: THREE.Vector3; turn: number };

/** Shared helpers: a rounded slab, and parts that fly in as the section arrives. */
function kit(envMap: THREE.Texture) {
  const root = new THREE.Group();
  const parts: Part[] = [];
  const std = (color: string, roughness = 0.38, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap, envMapIntensity: 0.9 });
  const mat = {
    ink: std("#14191f", 0.32, 0.1),
    steel: std("#2a323c", 0.35, 0.15),
    white: std("#f3f5f9", 0.42),
    grey: std("#b9c2cd", 0.5),
    blue: std("#2798f5", 0.28, 0.05),
    sky: std("#8cc8fb", 0.35),
    chrome: std("#d5dae0", 0.16, 1),
  };
  const mesh = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    to.add(o);
    return o;
  };
  const slab = (w: number, h: number, d: number, r: number, bevel = Math.min(0.6, d / 3)) =>
    extrude(outline([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]]), d, bevel);
  const part = (x: number, y: number, z: number, lift: [number, number, number], turn = 0) => {
    const obj = new THREE.Group();
    obj.position.set(x, y, z);
    root.add(obj);
    parts.push({ obj, home: obj.position.clone(), lift: new THREE.Vector3(...lift), turn });
    return obj;
  };
  const spread = (open: number) => {
    for (const p of parts) {
      p.obj.position.copy(p.home).addScaledVector(p.lift, open);
      p.obj.rotation.z = p.turn * open;
    }
  };
  return { root, mat, mesh, slab, part, spread };
}

export type ServiceObject = { root: THREE.Group; pose(time: number, open: number): void };

/** 01 Launch: a browser window with a page being put together. */
export function createBrowser(env: THREE.Texture): ServiceObject {
  const { root, mat, mesh, slab, part, spread } = kit(env);
  const frame = part(0, 0, 0, [0, 0, -14]);
  mesh(frame, slab(128, 92, 7, 7, 1.4), mat.white);

  const bar = part(0, 37.5, 4.4, [0, 16, 10]);
  mesh(bar, slab(118, 9.5, 2, 4), mat.ink);
  [mat.blue, mat.sky, mat.white].forEach((m, i) => mesh(bar, new THREE.SphereGeometry(1.7, 24, 16), m, -53 + i * 5.4, 0, 1));
  mesh(bar, slab(66, 5, 1.2, 2.5), mat.steel, 4, 0, 1.2);

  const hero = part(-25.5, 7, 5, [-22, 10, 26], 0.18);
  mesh(hero, slab(67, 43, 3, 4), mat.ink);
  mesh(hero, slab(43, 5, 1.4, 2), mat.white, -7, 11, 2);
  mesh(hero, slab(31, 5, 1.4, 2), mat.white, -13, 3.5, 2);
  mesh(hero, slab(23, 1.8, 1, 0.9), mat.sky, -17, -3.4, 1.8);
  mesh(hero, slab(18, 6, 2.2, 3), mat.blue, -19.5, -12, 2.4);

  const picture = part(34, 7, 5, [30, 14, 38], -0.22);
  mesh(picture, slab(46, 43, 3, 4), mat.sky);
  mesh(picture, new THREE.TorusGeometry(10, 3.8, 24, 64), mat.blue, -4, 2, 9);
  mesh(picture, new THREE.SphereGeometry(5.2, 40, 28), mat.white, 12, 10, 7);
  mesh(picture, new RoundedBoxGeometry(9, 9, 9, 4, 1.6), mat.ink, 11, -10, 8).rotation.set(0.5, 0.6, 0.2);

  [-39.5, 0, 39.5].forEach((x, i) => {
    const card = part(x, -28.5, 5, [(i - 1) * 18, -24, 18 + i * 10], (i - 1) * 0.2);
    mesh(card, slab(36.5, 20, 2.6, 3), i === 1 ? mat.sky : mat.grey);
    mesh(card, slab(9, 9, 1.8, 2), i === 1 ? mat.ink : mat.blue, -10.5, 2, 1.8);
    mesh(card, slab(16, 2.2, 1, 1), mat.ink, 6, 4, 1.4);
    mesh(card, slab(11, 1.8, 1, 0.9), mat.white, 3.5, 0, 1.4);
  });

  const cursor = part(-24, -13, 15, [-40, -30, 40]);
  const arrow = outline([[0, 0, 0.8], [0, -21, 0.8], [5, -16.4, 0.4], [8.4, -23.6, 0.8], [12, -22, 0.8], [8.8, -14.9, 0.4], [15.4, -14.6, 0.8]]);
  mesh(cursor, extrude(arrow, 4, 0.9), mat.ink);
  mesh(cursor, extrude(arrow, 2, 0.4), mat.chrome, 0, 0, -2.2).scale.set(1.12, 1.12, 1);

  return {
    root,
    pose(time, open) {
      spread(open);
      cursor.position.x += Math.sin(time * 1.1) * 3;
      cursor.position.y += Math.cos(time * 0.9) * 2;
      picture.children[1].rotation.set(-0.35 + Math.sin(time * 0.7) * 0.25, 0.4 + Math.sin(time * 0.9) * 0.3, 0);
      picture.children[3].rotation.y = 0.6 + time * 0.4;
    },
  };
}

/** 02 Grow: a phone with an ad, an email and a rising chart. */
export function createPhone(env: THREE.Texture): ServiceObject {
  const { root, mat, mesh, slab, part, spread } = kit(env);
  const body = part(0, 0, 0, [0, 0, -10]);
  mesh(body, slab(54, 108, 7, 9, 2), mat.ink);
  mesh(body, slab(49, 102, 1, 7), mat.white, 0, 0, 3.4);
  mesh(body, slab(14, 3.4, 1, 1.7), mat.ink, 0, 46, 4);
  mesh(body, new RoundedBoxGeometry(1.4, 12, 3, 2, 0.6), mat.chrome, 27.4, 18, 0);

  const ad = part(0, 14, 6.4, [-26, 16, 34], 0.16);
  mesh(ad, slab(43, 52, 2.6, 4.5), mat.blue);
  mesh(ad, new THREE.CylinderGeometry(9.5, 9.5, 2.4, 56).rotateX(Math.PI / 2), mat.white, 0, 3, 2.4);
  mesh(ad, extrude(outline([[-3, -4.8, 1], [5.4, 0, 1], [-3, 4.8, 1]]), 1.6, 0.3), mat.blue, 0, 3, 4);
  mesh(ad, slab(33, 1.8, 1, 0.9), mat.sky, 0, -18, 1.8);
  mesh(ad, slab(17, 1.8, 1.4, 0.9), mat.white, -8, -18, 2);
  mesh(ad, new THREE.SphereGeometry(2, 24, 16), mat.white, 0.6, -18, 2.4);

  const chart = part(0, -32, 6, [0, -22, 22]);
  mesh(chart, slab(43, 28, 2, 4), mat.steel);
  const bars = [7, 11, 9.5, 15, 20].map((h, i) => {
    const b = mesh(chart, new RoundedBoxGeometry(4.6, 1, 3.4, 3, 0.4), i === 4 ? mat.sky : mat.white, -15 + i * 7.5, 0, 2.6);
    return { b, h };
  });

  const mail = part(34, 27, 17, [36, 14, 34], -0.4);
  mesh(mail, slab(37, 25, 4, 3, 1), mat.white);
  mesh(mail, extrude(outline([[-16.5, 11, 1.5], [0, -2.5, 2.5], [16.5, 11, 1.5]]), 2.2, 0.5), mat.grey, 0, 0, 2.2);
  mesh(mail, new THREE.CylinderGeometry(4, 4, 1.8, 40).rotateX(Math.PI / 2), mat.blue, 0, -0.5, 4);

  const like = part(-33, -7, 16, [-34, -8, 40], 0.5);
  mesh(like, slab(26, 21, 5, 7, 1.4), mat.ink);
  mesh(like, extrude(outline([[-3, -9, 0.4], [4.5, -9, 0.4], [-5, -16, 1]]), 4, 0.6), mat.ink);
  const heart = new THREE.Shape();
  heart.moveTo(0, -5.4);
  heart.bezierCurveTo(-9.5, 0.5, -6, 7.2, 0, 3.2);
  heart.bezierCurveTo(6, 7.2, 9.5, 0.5, 0, -5.4);
  const heartMesh = mesh(like, extrude(heart, 2.6, 0.7), mat.sky, 0, 0, 3.6);

  const find = part(30, -34, 18, [34, -24, 30], 0.5);
  mesh(find, new THREE.TorusGeometry(8, 1.9, 24, 64), mat.chrome);
  mesh(find, new THREE.CapsuleGeometry(1.9, 10, 8, 24), mat.ink, 10.4, -10.4, 0).rotation.z = Math.PI / 4;

  return {
    root,
    pose(time, open) {
      spread(open);
      bars.forEach(({ b, h }, i) => {
        const s = Math.max(0.5, h * (1 - open) * (0.92 + 0.08 * Math.sin(time * 1.6 + i)));
        b.scale.y = s;
        b.position.y = -10.5 + s / 2;
      });
      heartMesh.scale.setScalar(1 + 0.1 * Math.max(0, Math.sin(time * 3)));
      mail.position.y += Math.sin(time * 1.2) * 1.8;
      like.position.y += Math.sin(time * 1.2 + 2) * 1.8;
      find.position.y += Math.sin(time * 1.2 + 4) * 1.8;
    },
  };
}

/** 03 Automate: a chat bubble wired to the tools it works with. */
export function createChat(env: THREE.Texture): ServiceObject {
  const { root, mat, mesh, slab, part, spread } = kit(env);
  const bubble = part(0, 6, 6, [0, 0, 20]);
  mesh(bubble, slab(74, 50, 14, 17, 5), mat.blue);
  mesh(bubble, extrude(outline([[-22, -20, 1], [-2, -20, 1], [-24, -37, 2.5]]), 9, 2), mat.blue);
  const dots = [-17, 0, 17].map((x) => mesh(bubble, new THREE.SphereGeometry(5, 40, 28), mat.white, x, 0, 7));

  const pulse = new THREE.MeshBasicMaterial({ color: "#a6d4fc", toneMapped: false });
  const wires: { curve: THREE.CatmullRomCurve3; bead: THREE.Mesh; line: THREE.Mesh }[] = [];
  const app = (x: number, y: number, m: THREE.Material, lift: [number, number, number], turn: number) => {
    const tile = part(x, y, 10, lift, turn);
    mesh(tile, slab(25, 25, 7, 6.5, 1.8), m);
    const from = new THREE.Vector3(x * 0.42, y * 0.45 + 3, -3);
    const to = new THREE.Vector3(x, y, 4);
    const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 5, -9));
    const curve = new THREE.CatmullRomCurve3([from, mid, to]);
    const line = mesh(root, new THREE.TubeGeometry(curve, 40, 0.9, 10), mat.chrome);
    wires.push({ curve, line, bead: mesh(root, new THREE.SphereGeometry(1.9, 20, 14), pulse) });
    return tile;
  };

  const calendar = app(-56, 33, mat.white, [-34, 20, 20], 0.5);
  mesh(calendar, slab(17, 4, 1.4, 1.2), mat.blue, 0, 6, 3.8);
  for (let i = 0; i < 6; i++) mesh(calendar, slab(3.6, 3.6, 1.2, 1), i === 4 ? mat.blue : mat.grey, -6 + (i % 3) * 6, i < 3 ? 0 : -5.6, 3.7);

  const person = app(56, 34, mat.sky, [34, 22, 30], -0.5);
  mesh(person, new THREE.SphereGeometry(4, 32, 24), mat.ink, 0, 4, 4.4);
  mesh(person, extrude(outline([[-7.5, -8, 1], [7.5, -8, 1], [7.5, -2, 5], [-7.5, -2, 5]]), 3, 0.8), mat.ink, 0, 0, 4);

  const invoice = app(55, -30, mat.white, [36, -22, 24], 0.4);
  [6, 2, -2].forEach((y, i) => mesh(invoice, slab(15 - i * 3, 2, 1.2, 1), i ? mat.grey : mat.ink, -i * 1.5, y, 3.8));
  mesh(invoice, slab(8, 3.6, 1.4, 1.8), mat.blue, 3.6, -7, 3.9);

  const check = app(-55, -32, mat.steel, [-36, -20, 34], -0.4);
  mesh(check, extrude(outline([[-7, 0.6, 0.6], [-4.8, 2.8, 0.6], [-1.8, -0.2, 0.3], [5.6, 7, 0.6], [7.8, 4.8, 0.6], [-1.8, -4.8, 0.6]]), 2.4, 0.5), mat.white, 0, -1, 4.2);

  return {
    root,
    pose(time, open) {
      spread(open);
      dots.forEach((d, i) => (d.position.y = Math.max(0, Math.sin(time * 3.4 - i * 0.7)) * 5));
      wires.forEach(({ curve, bead, line }, i) => {
        line.visible = bead.visible = open < 0.12;
        const t = (time * 0.45 + i * 0.27) % 1;
        curve.getPoint(i % 2 ? t : 1 - t, bead.position);
      });
    },
  };
}
