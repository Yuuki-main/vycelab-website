import * as THREE from "three";
import { type Corner, extrude, outline } from "./geometry";
import { runLoop } from "./loop";
import { createShelf, onScreen } from "./shelf";
import { disposeTree } from "./studio";

/** Colours of the scene for each section theme. "accent" is the right arm of the V. */
const THEMES = {
  graphite: { top: "#0e1216", low: "#141d52", base: "#080b12", tip: "#2b41d6", spark: "#c6d0ff", accent: "#1f3dff" },
  blue: { top: "#1f3dff", low: "#4059ff", base: "#152bcf", tip: "#6f85ff", spark: "#ffffff", accent: "#10151b" },
  paper: { top: "#f4f6f8", low: "#dde4ff", base: "#c9d2f2", tip: "#8b9dff", spark: "#1f3dff", accent: "#1f3dff" },
};
export type Theme = keyof typeof THEMES;
type Paint = Record<keyof (typeof THEMES)["graphite"], THREE.Color>;

const HILL = 2.6;
const hillAt = (x: number, z: number) => HILL * Math.exp(-(x * x + z * z) / 72) + 0.16 * Math.sin(x * 0.6) * Math.cos(z * 0.5);

const SHARED = /* glsl */ `
  uniform float uTime, uQuiet, uHorizon, uLift;
  uniform vec2 uRes;
  uniform vec3 uTop, uLow, uBase, uTip, uSpark;
  float hillAt(vec2 p) { return ${HILL.toFixed(1)} * exp(-dot(p, p) / 72.0) + 0.16 * sin(p.x * 0.6) * cos(p.y * 0.5); }
  vec3 skyAt(vec2 frag) {
    vec2 uv = frag / uRes;
    float up = max(0.0, uv.y - uLift - uHorizon);
    float side = (uv.x - 0.5) * min(1.6, uRes.x / uRes.y);
    float glow = exp(-up * 4.2) * exp(-side * side * 1.5);
    return mix(uTop, uLow, glow);
  }
  float grain(vec2 p) { return (fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 170.0; }
`;

/* Where a blade bends to, shared by the blades and the lights on their tips. */
const BLADE = /* glsl */ `
  attribute vec2 aAt;
  attribute vec4 aRnd;
  uniform vec3 uRight, uPointer;
  uniform vec2 uStand;
  varying float vLight, vFar;
  vec3 bladeAt(float y) {
    float r = length(aAt);
    float h = mix(0.5, 1.25, aRnd.x * aRnd.x) * (1.0 - smoothstep(9.0, 14.0, r)) * mix(0.34, 1.0, smoothstep(0.6, 3.6, length(aAt - uStand)));
    float wind = sin(aAt.x * 0.55 + aAt.y * 0.3 - uTime * 1.25 + aRnd.y * 0.9) + 0.4 * sin(aAt.x * 1.7 - uTime * 2.3 + aRnd.z * 6.0);
    vec2 bend = vec2(0.9, 0.35) * (wind * 0.17 + 0.16) + (aRnd.yz - 0.5) * 0.65;
    vec2 away = aAt - uPointer.xz;
    float near = smoothstep(2.4, 0.0, length(away)) * uPointer.y;
    bend += normalize(away + 0.001) * near * 0.7;
    vLight = smoothstep(0.35, 1.0, sin(r * 0.75 - uTime * 0.7 + aRnd.w * 1.6)) * 0.75 + near * 0.55;
    return vec3(aAt.x + bend.x * y * y * h, hillAt(aAt) + y * h * (1.0 - 0.18 * y * dot(bend, bend)), aAt.y + bend.y * y * y * h);
  }
`;

function createV(env: THREE.Texture) {
  const left: Corner[] = [[-60, 44, 9], [-18, -44, 9], [-1.6, -44, 3], [-1.6, -10, 3], [-27, 44, 9]];
  const right = left.map(([x, y, r]): Corner => [-x, y, r]).reverse();
  const material = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3, envMap: env, envMapIntensity: 0.9 });
  const accent = material("#1f3dff");
  const root = new THREE.Group();
  const arms = [left, right].map((corners, i) => {
    const arm = new THREE.Mesh(extrude(outline(corners), 26, 6, 6), i ? accent : material("#f2f4f8"));
    root.add(arm);
    return arm;
  });
  return { root, arms, accent };
}

/** One landscape behind the whole homepage. Its light changes with the section in view. */
export function createWorld(canvas: HTMLCanvasElement, page: HTMLElement, onReady: () => void) {
  const small = window.matchMedia("(max-width: 1023px)");

  return runLoop(canvas, onReady, small.matches ? 1.5 : 1.75, (renderer, env) => {
    renderer.autoClear = false;
    const paint = (name: Theme) =>
      Object.fromEntries(Object.entries(THEMES[name]).map(([k, v]) => [k, new THREE.Color().setStyle(v, THREE.LinearSRGBColorSpace)])) as Paint;
    const paints = { graphite: paint("graphite"), blue: paint("blue"), paper: paint("paper") };
    const now = paint("graphite");

    const uniforms = {
      uTime: { value: 0 },
      uQuiet: { value: 0 },
      uHorizon: { value: 0.2 },
      uLift: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTop: { value: now.top },
      uLow: { value: now.low },
      uBase: { value: now.base },
      uTip: { value: now.tip },
      uSpark: { value: now.spark },
      uRight: { value: new THREE.Vector3(1, 0, 0) },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uDot: { value: 1 },
      /** Just in front of the V: blades stay short here so its point shows. */
      uStand: { value: new THREE.Vector2(0, 1) },
    };

    const scene = new THREE.Scene();
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    scene.add(key, key.target);

    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: "void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: `${SHARED} void main() { gl_FragColor = vec4(skyAt(gl_FragCoord.xy) + grain(gl_FragCoord.xy), 1.0); }`,
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -1;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110, 110, 110).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `${SHARED} varying float vFar; void main() {
          vec3 p = position; p.y = hillAt(p.xz);
          vec4 v = viewMatrix * vec4(p, 1.0); vFar = -v.z; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `${SHARED} varying float vFar; void main() {
          float fog = max(smoothstep(13.0, 34.0, vFar), uQuiet * 0.55);
          gl_FragColor = vec4(mix(uBase, skyAt(gl_FragCoord.xy), fog) + grain(gl_FragCoord.xy), 1.0); }`,
      }),
    );

    /* Blades, packed more tightly towards the top of the hill. */
    const count = small.matches ? 20000 : 56000;
    const at = new Float32Array(count * 2);
    const rnd = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const r = 14 * Math.pow(Math.random(), 0.62);
      const a = Math.random() * Math.PI * 2;
      at.set([Math.cos(a) * r, Math.sin(a) * r], i * 2);
      rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    }
    const ribbon = new THREE.InstancedBufferGeometry();
    const rows = 4;
    const verts: number[] = [];
    const index: number[] = [];
    for (let i = 0; i < rows; i++) {
      verts.push(-1, i / rows, 0, 1, i / rows, 0);
      if (i < rows - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    verts.push(0, 1, 0);
    index.push(rows * 2 - 2, rows * 2 - 1, rows * 2);
    ribbon.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    ribbon.setIndex(index);
    ribbon.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 2));
    ribbon.setAttribute("aRnd", new THREE.InstancedBufferAttribute(rnd, 4));
    ribbon.instanceCount = count;
    const field = new THREE.Mesh(
      ribbon,
      new THREE.ShaderMaterial({
        uniforms,
        side: THREE.DoubleSide,
        vertexShader: `${SHARED} ${BLADE} varying float vY, vTone; void main() {
          vY = position.y; vTone = aRnd.w;
          vec3 p = bladeAt(position.y) + uRight * position.x * 0.024 * (1.0 - pow(position.y, 1.8) * 0.7);
          vec4 v = viewMatrix * vec4(p, 1.0); vFar = -v.z; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `${SHARED} varying float vLight, vFar, vY, vTone; void main() {
          vec3 c = mix(uBase, uTip, pow(vY, 1.7) * (0.14 + 0.36 * vTone + 0.6 * vLight));
          c = mix(c, uSpark, smoothstep(0.72, 1.0, vY) * vLight * 0.7);
          float fog = max(smoothstep(15.0, 32.0, vFar), uQuiet * 0.55);
          gl_FragColor = vec4(mix(c, skyAt(gl_FragCoord.xy), fog), 1.0); }`,
      }),
    );
    field.frustumCulled = false;

    const lit = Math.floor(count / 9);
    const dots = new THREE.BufferGeometry();
    dots.setAttribute("position", new THREE.BufferAttribute(new Float32Array(lit * 3), 3));
    dots.setAttribute("aAt", new THREE.BufferAttribute(at.slice(0, lit * 2), 2));
    dots.setAttribute("aRnd", new THREE.BufferAttribute(rnd.slice(0, lit * 4), 4));
    const sparks = new THREE.Points(
      dots,
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `${SHARED} ${BLADE} uniform float uDot; void main() {
          vec4 v = viewMatrix * vec4(bladeAt(1.0), 1.0); vFar = -v.z;
          gl_Position = projectionMatrix * v; gl_PointSize = uDot * (0.6 + aRnd.z) / vFar; }`,
        fragmentShader: `${SHARED} varying float vLight, vFar; void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(0.38, 0.22, d) + pow(max(0.0, 1.0 - d), 2.0) * 0.45;
          gl_FragColor = vec4(uSpark, a * (0.12 + vLight) * (1.0 - uQuiet * 0.75) * (1.0 - smoothstep(16.0, 26.0, vFar))); }`,
      }),
    );
    sparks.frustumCulled = false;

    const v = createV(env);
    scene.add(sky, ground, field, sparks, v.root);

    const shelf = createShelf(env);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 90);
    const TAN = Math.tan(THREE.MathUtils.degToRad(15));

    let sections: { top: number; bottom: number; theme: Theme; quiet: number; plant: boolean; gap: number }[] = [];
    let pageEnd = 1;
    let theme: Theme = "graphite";
    let turn = 0;
    let quiet = 0;
    let rise = 0;
    let vSize = 0;
    const ray = new THREE.Vector3();
    const touch = new THREE.Vector3();

    return {
      measure(width, height, ratio) {
        shelf.measure(width, height);
        uniforms.uRes.value.set(width * ratio, height * ratio);
        uniforms.uDot.value = height * ratio * 0.16;
        camera.aspect = width / height;
        const y = window.scrollY;
        sections = [...page.querySelectorAll<HTMLElement>("[data-theme-to]")].filter(onScreen).map((el) => {
          const r = el.getBoundingClientRect();
          const copy = el.querySelector("[data-copy]")?.getBoundingClientRect();
          return {
            top: r.top + y,
            bottom: r.bottom + y,
            theme: el.dataset.themeTo as Theme,
            quiet: el.dataset.quiet === undefined ? 0 : 1,
            plant: el.dataset.plant !== undefined,
            // Free height between the words and the top of the hill.
            gap: copy ? height * 0.815 - (copy.bottom - r.top) : 0,
          };
        });
        pageEnd = sections.length ? sections[sections.length - 1].bottom : 1;
      },

      frame({ time, dt, width, height, look, calm }) {
        if (!sections.length) return;
        const y = window.scrollY;
        const middle = y + window.innerHeight * 0.5;
        const here = sections.find((s) => middle < s.bottom) ?? sections[sections.length - 1];
        theme = here.theme;
        // Compare with the page itself: it keeps its last colours when you leave and come back.
        if (page.dataset.theme !== theme) page.dataset.theme = theme;

        const ease = calm ? 1 : 1 - Math.exp(-dt * 6);
        for (const k of Object.keys(now) as (keyof Paint)[]) now[k].lerp(paints[theme][k], ease);
        v.accent.color.copy(now.accent).convertSRGBToLinear();
        quiet += (here.quiet - quiet) * ease;

        // The V only stands in the first and last sections, and sinks into the field between them.
        const last = sections[sections.length - 1];
        const gone = (s: (typeof sections)[0]) => (s === last ? Math.max(0, s.top - y) : Math.abs(y - s.top)) / height;
        const home = sections.find((s) => s.plant && gone(s) < 0.75);
        const up = home ? 1 - THREE.MathUtils.smoothstep(gone(home), 0.12, 0.6) : 0;
        rise += (up - rise) * (calm ? 1 : 1 - Math.exp(-dt * 3.2));
        if (home) vSize = home.gap < 70 ? 0 : Math.min(home.gap * 0.8, height * 0.25, width * 0.34);

        // Walk around the hill while the page scrolls.
        const wanted = (y / Math.max(1, pageEnd)) * 2.6;
        turn += (wanted - turn) * (calm ? 1 : 1 - Math.exp(-dt * 5));
        const dist = small.matches ? 19 : 16;
        const angle = turn + look.x * 0.05;
        const eye = 1.6 - look.y * 0.12;
        const crest = THREE.MathUtils.lerp(0.315, 0.385, quiet); // how far below the middle the hilltop sits
        const pitch = Math.atan((HILL - eye) / dist) + Math.atan(crest * 2 * TAN);
        camera.position.set(Math.sin(angle) * dist, eye, Math.cos(angle) * dist);
        camera.lookAt(0, eye + Math.tan(pitch) * dist, 0);

        // Carry the scene up with the page when the footer arrives.
        const over = Math.max(0, y + height - pageEnd);
        camera.setViewOffset(width, height, 0, over, width, height);
        uniforms.uLift.value = over / height;
        uniforms.uHorizon.value = 0.5 - Math.tan(pitch) / TAN / 2;
        uniforms.uStand.value.set(Math.sin(angle) * 1.3, Math.cos(angle) * 1.3);
        uniforms.uTime.value = time;
        uniforms.uQuiet.value = quiet;
        uniforms.uRight.value.set(Math.cos(angle), 0, -Math.sin(angle));

        // Blades lean away from the cursor.
        camera.updateMatrixWorld();
        ray.set(look.x, -look.y, 0.5).unproject(camera).sub(camera.position).normalize();
        let hit = 0;
        for (let t = 5; t < 30; t += 0.5) {
          touch.copy(camera.position).addScaledVector(ray, t);
          if (touch.y < hillAt(touch.x, touch.z) + 0.7) {
            hit = 1;
            break;
          }
        }
        const p = uniforms.uPointer.value;
        if (hit) p.set(touch.x, p.y, touch.z);
        p.y += ((small.matches || calm ? 0 : hit) - p.y) * ease;

        const scale = ((vSize / height) * 2 * TAN * dist) / 88;
        v.root.visible = rise > 0.01 && vSize > 0;
        v.root.scale.setScalar(Math.max(0.001, scale));
        v.root.position.set(0, HILL + scale * 44 + 0.02 - (1 - rise) * scale * 125, 0);
        v.root.rotation.set(0, angle - 0.42 + look.x * 0.22 + (1 - rise) * 1.4, Math.sin(time * 0.8) * 0.012);
        v.arms[0].position.x = -(1 - rise) * 9;
        v.arms[1].position.x = (1 - rise) * 9;
        key.position.set(Math.sin(angle - 0.7) * 10, 12, Math.cos(angle - 0.7) * 10);

        renderer.clear();
        renderer.render(scene, camera);
        if (shelf.update(width, height, time, look, calm)) {
          renderer.clearDepth();
          renderer.render(shelf.scene, shelf.camera);
        }
      },
      compile: () => Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(shelf.scene, shelf.camera)]),
      dispose() {
        disposeTree(scene);
        shelf.dispose();
      },
    };
  });
}
