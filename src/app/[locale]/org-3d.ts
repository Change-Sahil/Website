// @ts-nocheck
// src/app/[locale]/org-3d.ts
//
// 3D-Darstellung des Organisationsmodells („Wenn Sie gerade hier sind, weil …“)
// mit Three.js/WebGL: gefaste Würfel, Petrol und Hell als satiniertes,
// getöntes Glas, Kupfer als gebürstetes Metall, Studio-HDRI.
//
// Konfigurationen, Übergänge, Bewegungen und Kameraführung entsprechen der
// 2D-Fassung in home-scenes.ts; diese bleibt als Rückfall bestehen, solange
// das HDRI lädt, wenn WebGL fehlt oder der Kontext verloren geht.
// Rückfallstufen: Glas → Metall (zu langsames Gerät) → 2D.
// Zum Testen: ?wuerfel=metall bzw. ?wuerfel=2d an die Adresse hängen.

import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { T, SCENES } from "./org-scenes";

const HDRI_URL = "/3d/studio-loft-1k.hdr";
const ENV_ROT = 280;          // freigegebene Drehung der Lichtumgebung
const ENV_INTENSITY = 1.1;
const POOL = 28, D = 14;
const CHAMFER = 0.008;        // plane Fase: 0,8 % der Kantenlänge (freigegeben)

/* ─── Materialien ─────────────────────────────────────────────────────────
   GLAS ist die freigegebene Fassung, METALL die technische Rückfallstufe. */
const COPPER = { color: 0xd99a80, metalness: 1.0, roughness: 0.44, clearcoat: 0.1, clearcoatRoughness: 0.4, anisotropy: 0.35, env: 1.15 };
const GLAS = {
  // Petrolglas: mehr Durchsicht und innere Tiefe; die Tönung entsteht vor allem
  // durch Absorption im Material (dicker = dunkler), nicht durch Lack an der Oberfläche
  t: { color: 0xa9d3ce, metalness: 0.04, roughness: 0.25, transmission: 0.86, thickness: 0.6, ior: 1.5,
       attenuationColor: 0x0d5552, attenuationDistance: 1.2, clearcoat: 0.18, clearcoatRoughness: 0.26,
       specularIntensity: 0.35, specularColor: 0x8fc4bf, env: 0.85 },
  // dunkles Petrol (Inhaber, Entscheidung): gleiches Glas, deutlich stärker absorbierend
  d: { color: 0x6fa8a2, metalness: 0.04, roughness: 0.25, transmission: 0.8, thickness: 0.6, ior: 1.5,
       attenuationColor: 0x08393a, attenuationDistance: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.26,
       specularIntensity: 0.35, specularColor: 0x8fc4bf, env: 0.85 },
  // helles Glas: satiniert und milchig (freigegeben)
  p: { color: 0xf1f3f1, metalness: 0.08, roughness: 0.24, transmission: 0.5, thickness: 0.8, ior: 1.5,
       attenuationColor: 0xcbd6d4, attenuationDistance: 1.1, clearcoat: 0.45, clearcoatRoughness: 0.14,
       side: THREE.DoubleSide, env: 0.95 },
  b: COPPER,
};
/* Innere Tiefe der Glaswürfel: ein etwas kleinerer, nur von innen gezeichneter
   Körper. Durch das Glas sieht man seine Innenwände gedämpft und verschwommen –
   das ergibt Raumtiefe wie bei einem massiven Glasblock, ohne dass die Würfel
   einander durchscheinen müssten (das kann die Echtzeitdarstellung nicht). */
const CORE = {
  t: { color: 0x0f5653, roughness: 0.55, metalness: 0.0, env: 0.8 },
  d: { color: 0x062b2c, roughness: 0.55, metalness: 0.0, env: 0.6 },
  p: { color: 0xd9dfdd, roughness: 0.6, metalness: 0.0, env: 0.9 },
};
const CORE_SCALE = 0.9;
const METALL = {
  t: { color: 0x1f757c, metalness: 0.66, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, env: 1.0 },
  d: { color: 0x0f4a4e, metalness: 0.66, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, env: 0.9 },
  p: { color: 0xd0d7da, metalness: 0.9, roughness: 0.4, clearcoat: 0.2, clearcoatRoughness: 0.32, env: 0.9 },
  b: COPPER,
};
const AREA = [
  { pos: [-2.0, 4.4, -1.2], size: [4.5, 2.6], k: 5.4, look: [0, 0, 0] },   // Hauptsoftbox
  { pos: [-6.5, 2.0, 1.8], size: [1.2, 4.5], k: 2.8, look: [0, 0.6, 0] },  // Streiflicht links
  { pos: [4.5, 4.5, -5.5], size: [5, 2.5], k: 1.3, look: [0, 0.5, 0] },    // Gegenfläche
  { pos: [1.5, 3.2, -8.5], size: [7, 3], k: 1.7, look: [0, 0.6, 0] },     // Aufhellung von vorn
];
const SHADOW_OPACITY = 0.22, SHADOW_RADIUS = 18, AO_OPACITY = 0.62, AO_SCALE = 1.95;

/* ─── Geometrie: Würfel mit planer Kantenfase (Kantenlänge 1) ─────────── */
function chamferBox(c) {
  const h = 0.5, a = h - c, pos = [], nor = [], uv = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function poly(pts, n, uvs) {
    const e = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0]));
    if (e.dot(n) < 0) { pts = [...pts].reverse(); uvs = [...uvs].reverse(); }
    for (let i = 1; i < pts.length - 1; i++) for (const j of [0, i, i + 1]) {
      pos.push(pts[j].x, pts[j].y, pts[j].z); nor.push(n.x, n.y, n.z); uv.push(uvs[j][0], uvs[j][1]);
    }
  }
  const comp = (i, vi, vj, vk, j, k) => { const v = [0, 0, 0]; v[i] = vi; v[j] = vj; v[k] = vk; return V(...v); };
  for (const i of [0, 1, 2]) for (const si of [-1, 1]) {
    const j = (i + 1) % 3, k = (i + 2) % 3, n = comp(i, si, 0, 0, j, k);
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    poly(q.map(([u, v]) => comp(i, si * h, u * a, v * a, j, k)), n, q.map(([u, v]) => [(u + 1) / 2, (v + 1) / 2]));
  }
  for (const k of [0, 1, 2]) {
    const i = (k + 1) % 3, j = (k + 2) % 3;
    for (const si of [-1, 1]) for (const sj of [-1, 1]) {
      poly([comp(i, si * h, sj * a, -a, j, k), comp(i, si * a, sj * h, -a, j, k),
            comp(i, si * a, sj * h, a, j, k), comp(i, si * h, sj * a, a, j, k)],
           comp(i, si, sj, 0, j, k).normalize(), [[0, 0], [0.02, 0], [0.02, 1], [0, 1]]);
    }
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1])
    poly([V(sx * h, sy * a, sz * a), V(sx * a, sy * h, sz * a), V(sx * a, sy * a, sz * h)],
         V(sx, sy, sz).normalize(), [[0, 0], [0.02, 0], [0, 0.02]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/* Satinierte Mikrostruktur (Rauheitsschwankung), einmal erzeugt */
function satinTexture() {
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d"), img = g.createImageData(N, N);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = new Float32Array(N).map(() => rnd());
  const blobs = Array.from({ length: 6 }, () => [rnd() * N, rnd() * N, 60 + rnd() * 80, rnd() - 0.5]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0.88 + (rows[y] - 0.5) * 0.045 + (rnd() - 0.5) * 0.03;
    for (const [bx, by, r, k] of blobs) {
      const d = Math.hypot(((x - bx + N * 1.5) % N) - N / 2, ((y - by + N * 1.5) % N) - N / 2);
      v += k * 0.18 * Math.exp(-(d * d) / (r * r));
    }
    const b = Math.max(0, Math.min(255, v * 255)), o = (y * N + x) * 4;
    img.data[o] = img.data[o + 1] = img.data[o + 2] = b; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

function aoTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(11,33,34,.95)"); gr.addColorStop(.22, "rgba(11,33,34,.7)");
  gr.addColorStop(.5, "rgba(11,33,34,.24)"); gr.addColorStop(.78, "rgba(11,33,34,.06)"); gr.addColorStop(1, "rgba(11,33,34,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/**
 * Startet die 3D-Darstellung über der 2D-Fläche. Gibt eine Aufräumfunktion zurück.
 * root: Startseiten-Wurzel (liefert Szenenwechsel über das Ereignis „cw-org“)
 * canvas2d: die 2D-Fläche (#orgcanvas), wird ausgeblendet, sobald 3D bereit ist
 */
export function initOrg3D(root, canvas2d) {
  const qs = new URLSearchParams(location.search), q = qs.get("wuerfel");
  const SLOW = Math.max(1, +(qs.get("zeitlupe") || 1));   // nur zum Prüfen der Übergänge
  if (q === "2d" || !webglAvailable()) return () => {};

  let dead = false;
  const cleanups = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); cleanups.push(() => el.removeEventListener(type, fn, opts)); };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)").matches;
  const small = () => innerWidth < 760;

  const host = canvas2d.parentElement;
  const canvas = document.createElement("canvas");
  canvas.className = "org-gl"; canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch { canvas.remove(); return () => {}; }
  let dprCap = coarse || small() ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.scale.x = -1;   // die Szenendefinition ist linkshändig (wie die 2D-Projektion)
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  /* Licht */
  const keyL = new THREE.DirectionalLight(0xffffff, 1.25);
  keyL.position.set(-3.6, 13.5, -3.2); keyL.castShadow = true;
  const sm = coarse || small() ? 1024 : 2048;
  keyL.shadow.mapSize.set(sm, sm);
  Object.assign(keyL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 });
  keyL.shadow.radius = SHADOW_RADIUS; keyL.shadow.blurSamples = 20; keyL.shadow.bias = -0.0004;
  scene.add(keyL);
  for (const a of AREA) {
    const l = new THREE.RectAreaLight(0xffffff, a.k, a.size[0], a.size[1]);
    l.position.set(...a.pos); l.lookAt(...a.look); scene.add(l);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: SHADOW_OPACITY, color: 0x0b2122 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* Materialien */
  const satin = satinTexture();
  const envRot = new THREE.Euler(0, ENV_ROT * Math.PI / 180, 0);
  let envTex = null, set = q === "metall" ? METALL : GLAS;
  function makeMat(k) {
    const p = { ...set[k] }, env = p.env; delete p.env;
    for (const c of ["color", "specularColor", "attenuationColor"]) if (typeof p[c] === "number") p[c] = new THREE.Color(p[c]);
    const m = new THREE.MeshPhysicalMaterial(p);
    m.roughnessMap = satin;
    m.envMap = envTex; m.envMapIntensity = env * ENV_INTENSITY; m.envMapRotation.copy(envRot);
    m.userData.k = k;
    return m;
  }

  /* Würfel-Pool wie in der 2D-Fassung */
  const cubeGeo = chamferBox(CHAMFER);
  const aoTex = aoTexture(), aoGeo = new THREE.PlaneGeometry(1, 1);
  const ghostEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
  const ghostBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const pool = Array.from({ length: POOL }, (_, i) => {
    const mesh = new THREE.Mesh(cubeGeo, null); mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = false;
    const ao = new THREE.Mesh(aoGeo, new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.visible = false; ao.renderOrder = -1;
    const gl = new THREE.LineSegments(ghostEdges, new THREE.LineDashedMaterial({ color: 0x246c6b, dashSize: 0.07, gapSize: 0.07, transparent: true, depthWrite: false }));
    gl.computeLineDistances();
    const gb = new THREE.Mesh(ghostBoxGeo, new THREE.MeshBasicMaterial({ color: 0x246c6b, transparent: true, opacity: 0.05, depthWrite: false }));
    const ghost = new THREE.Group(); ghost.add(gl, gb); ghost.visible = false;
    const core = new THREE.Mesh(cubeGeo, null); core.visible = false; core.scale.setScalar(CORE_SCALE);
    mesh.add(core);
    scene.add(mesh, ao, ghost);
    return { core, i, x: 0, y: 0, z: 0, s: 0.88, a: 0, r: 0, g: 0, bob: 0, wave: 0, spin: 0, sway: 0, hop: 0, k: "t", tg: T(0, 0), mesh, ao, ghost, gl, gb };
  });
  const coreMats = {};
  function coreMat(k) {
    if (!coreMats[k]) {
      const c = CORE[k];
      coreMats[k] = new THREE.MeshStandardMaterial({ color: c.color, roughness: c.roughness, metalness: c.metalness, side: THREE.BackSide });
      coreMats[k].userData.env = c.env;
    }
    const m = coreMats[k]; m.envMap = envTex; m.envMapIntensity = m.userData.env * ENV_INTENSITY; m.envMapRotation.copy(envRot);
    return m;
  }
  function setKind(p, k) {
    if (p.mesh.material && p.mesh.material.userData.k === k && p.mesh.material.userData.set === set) return;
    if (p.mesh.material) p.mesh.material.dispose();
    p.mesh.material = makeMat(k); p.mesh.material.userData.set = set; p.k = k;
    p.core.visible = false;
    if (set === GLAS && CORE[k]) p.core.material = coreMat(k);
  }

  /* Verbindungen: breite Linien (Line2), Lichtpunkte auf durchgezogenen Linien */
  const lines = Array.from({ length: 14 }, () => {
    const geo = new LineGeometry(); geo.setPositions([0, 0, 0, 1, 0, 0]);
    const mat = new LineMaterial({ color: 0xa66a43, linewidth: 1.8, transparent: true, depthWrite: false, dashed: false, dashSize: 0.09, gapSize: 0.11, side: THREE.DoubleSide });
    const line = new Line2(geo, mat); line.visible = false; line.frustumCulled = false;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0xd9a173, transparent: true, depthWrite: false }));
    dot.visible = false;
    scene.add(line, dot);
    return { line, geo, mat, dot };
  });

  /* Szenensteuerung (gleiche Logik wie 2D) */
  let mode = +(root.dataset.orgMode || 0), sc = null, lineFade = 0;
  const cam = { zoom: 1, cy: 1, cz: 0 };
  /* Szenenwechsel als Choreografie statt gleichzeitiger Geradeausfahrt:
     1. Jeder Zielplatz bekommt den nächstgelegenen Würfel (möglichst gleicher Farbe),
        statt der Reihe nach – so werden die Wege kurz und kreuzen sich kaum.
     2. Wer sich bewegt, hebt erst ab, fährt dann oberhalb der Formation hinüber und
        setzt sich ab (weite Wege führen über die höchste Ebene hinweg).
     3. Obere Würfel starten zuerst, damit niemand durch einen darüberliegenden fährt.
     Neue Würfel wachsen an ihrem Platz, überzählige schrumpfen an Ort und Stelle. */
  let slot = [], transEnd = 0;
  const top = c => c.y + c.s;
  function apply(snap) {
    sc = SCENES[mode](); sc.cz = sc.cz || 0;
    const tgs = sc.cubes, now = performance.now() / SLOW;
    // Zuordnung: Paare nach Kosten sortieren, gierig vergeben
    const pairs = [];
    pool.forEach(p => {
      const live = !snap && p.a > 0.05;
      tgs.forEach((t, j) => {
        const d = live ? Math.hypot(t.x - p.x, t.z - p.z) + Math.abs(t.y - p.y) * 0.8 : 50 + p.i * 0.01 + j * 0.001;
        pairs.push([d + (p.tg.k === t.k ? 0 : 1.2), p.i, j]);
      });
    });
    pairs.sort((a, b) => a[0] - b[0]);
    slot = new Array(tgs.length).fill(-1);
    const used = new Set();
    for (const [, pi, j] of pairs) { if (slot[j] >= 0 || used.has(pi)) continue; slot[j] = pi; used.add(pi); }
    const hMax = Math.max(0, ...pool.filter(p => p.a > 0.05).map(top), ...tgs.map(top));
    const yMax = Math.max(0, ...pool.filter(p => p.a > 0.05).map(p => p.y));
    transEnd = now;
    // Reihenfolge der Bewegten: oben zuerst, bei gleicher Höhe die weiten Wege zuerst.
    // Jeder startet etwas später als der vorige; weite Flüge wechseln zwischen zwei
    // Flughöhen, damit sie sich in der Luft nicht durchdringen.
    const rank = new Map();
    pool.filter(p => p.a > 0.05 && !snap && slot.includes(p.i))
      .map(p => { const t = tgs[slot.indexOf(p.i)]; return { p, y: p.y, d: Math.hypot(t.x - p.x, t.z - p.z) }; })
      .filter(o => o.d > 0.04)
      .sort((a, b) => b.y - a.y || b.d - a.d)
      .forEach((o, r) => rank.set(o.p.i, r));
    pool.forEach(p => {
      const j = slot.indexOf(p.i), was = p.a > 0.05 && !snap;
      p.tg = j >= 0 ? tgs[j] : Object.assign({}, p.tg, { a: 0, s: p.tg.s * 0.5, g: 0 });
      if (snap || !was) {
        // neu (oder ohne Animation): direkt an den Zielplatz, ggf. aus klein einwachsen
        if (snap) { setKind(p, p.tg.k); Object.assign(p, { x: p.tg.x, y: p.tg.y, z: p.tg.z, s: p.tg.s, a: p.tg.a, r: p.tg.r, g: p.tg.g }); p.tr = null; return; }
        setKind(p, p.tg.k);
        Object.assign(p, { x: p.tg.x, y: p.tg.y, z: p.tg.z, r: p.tg.r, g: p.tg.g, s: p.tg.s * 0.5, a: 0 });
      }
      const from = { x: p.x, y: p.y, z: p.z, s: p.s, a: p.a, r: p.r, g: p.g };
      const dist = Math.hypot(p.tg.x - from.x, p.tg.z - from.z);
      const moving = was && j >= 0 && dist > 0.04;
      const lift = !moving ? 0 : Math.max(from.y, p.tg.y) + 0.95 > hMax || dist < 1.2
        ? Math.max(from.y, p.tg.y) + 0.95
        : hMax + 0.2 + ((rank.get(p.i) || 0) % 2) * 0.5;   // zwei Flughöhen, knapp über der Formation
      const r = rank.get(p.i) ?? 0;
      const delay = !was ? 260 + rank.size * 38 : j < 0 ? 0 : moving ? Math.min(760, r * 38) : 0;
      const dur = !was || j < 0 ? 480 : moving ? Math.min(1350, 760 + dist * 110) : 600;
      p.tr = { from, t0: now + delay, dur, moving, lift };
      transEnd = Math.max(transEnd, now + delay + dur);
    });
    if (snap) { cam.zoom = sc.zoom; cam.cy = sc.cy; cam.cz = sc.cz; lineFade = 1; } else lineFade = 0;
  }
  const smooth = e => e * e * (3 - 2 * e);
  const seg = (e, a, b) => smooth(Math.min(1, Math.max(0, (e - a) / (b - a))));

  /* Kamera wie in 2D: Abstand D, Brennweite aus Flächengröße und Szenenzoom */
  let W = 0, H = 0, rx = 0.5, ry = -0.62, tx = 0.5, ty = -0.62;
  function setupCam() {
    const f = Math.min(W, H * 1.15) * 0.128 * cam.zoom * D;
    camera.fov = 2 * Math.atan(H / 2 / f) * 180 / Math.PI;
    camera.aspect = W / H;
    camera.setViewOffset(W, H, 0, -0.06 * H, W, H);   // Szenenmitte bei 56 % der Höhe wie in 2D
    const crx = Math.cos(rx), srx = Math.sin(rx), cry = Math.cos(ry), sry = Math.sin(ry);
    camera.position.set(D * crx * sry, D * srx + cam.cy, -D * crx * cry + cam.cz);
    camera.lookAt(0, cam.cy, cam.cz);
    camera.updateProjectionMatrix();
  }

  /* Leistungsmessung: zu langsam → Metall, dann geringere Auflösung */
  // Gemessen wird erst nach einer Aufwärmphase (Shader, Einblenden) und nur über
  // zusammenhängende Bildfolgen; Ausreißer durch Scrollen oder Tabwechsel zählen nicht.
  // Stufen: Auflösung senken (Glas bleibt) → noch weiter senken → erst dann Metall.
  let samples = [], warm = 0, done = false;
  const steps = [1.5, 1.0];
  function adapt(dt) {
    if (done || reduced.matches || !visible || document.hidden) return;
    if (dt > 120) { samples = []; return; }
    if (++warm < 90) return;
    samples.push(dt);
    if (samples.length < 90) return;
    samples.sort((a, b) => a - b);
    const med = samples[45]; samples = [];
    if (med < 30) { done = true; return; }               // flüssig genug (über ~33 Bilder/s)
    const pr = renderer.getPixelRatio(), next = steps.find(s => s < pr - 0.01);
    if (next) { renderer.setPixelRatio(next); resize(); warm = 60; return; }
    if (set === GLAS) { set = METALL; pool.forEach(p => setKind(p, p.k)); warm = 60; return; }
    done = true;
  }

  let raf = 0, last = 0, visible = false, ready = false;
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function frame(t) {
    raf = 0; t /= SLOW; if (dead || !ready || !W) return;
    const dt = last ? Math.min(50, t - last) : 16;
    if (last) adapt(t - last);
    last = t;
    const still = reduced.matches;
    const ease = ms => still ? 1 : 1 - Math.exp(-dt / ms);
    const kc = ease(520);
    rx += (tx + (still ? 0 : Math.sin(t * 0.00055) * 0.05) - rx) * kc;
    ry += (ty + (still ? 0 : Math.sin(t * 0.00035) * 0.2) - ry) * kc;
    for (const k of ["zoom", "cy", "cz"]) cam[k] += (sc[k] - cam[k]) * ease(600);
    if (still || t >= transEnd) lineFade += (1 - lineFade) * ease(900);   // Linien erst, wenn alle stehen
    const m = still ? 0 : 1;
    for (const p of pool) {
      const tg = p.tg, tr = p.tr;
      p.hop = 0;
      if (tr && !still) {
        const e = Math.min(1, Math.max(0, (t - tr.t0) / tr.dur)), f = tr.from;
        if (tr.moving) {
          // abheben (0–35 %), hinüberfahren (20–80 %), absetzen (65–100 %)
          const up = seg(e, 0, 0.35), across = seg(e, 0.2, 0.8), down = seg(e, 0.65, 1);
          p.x = f.x + (tg.x - f.x) * across; p.z = f.z + (tg.z - f.z) * across;
          p.y = f.y + (tr.lift - f.y) * up + (tg.y - tr.lift) * down;
          p.r = f.r + (tg.r - f.r) * across;
        } else {
          const s2 = smooth(e);
          p.x = f.x + (tg.x - f.x) * s2; p.z = f.z + (tg.z - f.z) * s2; p.y = f.y + (tg.y - f.y) * s2; p.r = f.r + (tg.r - f.r) * s2;
        }
        const s2 = smooth(e);
        p.s = f.s + (tg.s - f.s) * s2; p.a = f.a + (tg.a - f.a) * s2; p.g = f.g + (tg.g - f.g) * s2;
        if (e >= 0.5 && p.k !== tg.k) setKind(p, tg.k);   // Material wechselt in der Luft
        if (e >= 1) p.tr = null;
      } else {
        if (p.k !== tg.k) setKind(p, tg.k);
        for (const key of ["x", "y", "z", "s", "a", "r", "g"]) p[key] = tg[key];
        p.tr = null;
      }
      p.bob = tg.bob; p.wave = tg.wave; p.spin = tg.spin; p.sway = tg.sway;
      const ph = t * 0.0019 + p.x * 0.9 + p.z * 0.7;
      p.yy = p.y + m * (p.bob * Math.sin(t * 0.0016 + p.i) * 0.1 + p.wave * (0.5 + 0.5 * Math.sin(ph)) + p.hop);
      const rr = p.r + m * p.spin * Math.sin(t * 0.0013 + p.i), xx = p.x + m * p.sway * Math.sin(t * 0.0009 + p.i);
      p.wx = xx;
      const solid = p.a * (1 - p.g);
      // Körper
      p.mesh.visible = solid > 0.01;
      if (p.mesh.visible) {
        p.mesh.position.set(xx, p.yy + p.s / 2, p.z); p.mesh.rotation.y = rr; p.mesh.scale.setScalar(p.s);
        const mat = p.mesh.material, tr = solid < 0.995;
        if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; }
        mat.opacity = solid;
        p.core.visible = set === GLAS && !!CORE[p.k] && solid > 0.6;
      }
      // Kontaktschatten
      const aoA = AO_OPACITY * solid * Math.max(0, 1 - p.yy / 0.9);
      p.ao.visible = aoA > 0.01;
      if (p.ao.visible) { p.ao.position.set(xx, 0.003, p.z); p.ao.scale.setScalar(p.s * AO_SCALE); p.ao.material.opacity = aoA; }
      // Leerstelle: gestrichelter Umriss
      const ga = p.a * p.g;
      p.ghost.visible = ga > 0.02;
      if (p.ghost.visible) {
        p.ghost.position.set(xx, p.yy + p.s / 2, p.z); p.ghost.rotation.y = rr; p.ghost.scale.setScalar(p.s);
        p.gl.material.opacity = 0.7 * ga; p.gb.material.opacity = 0.05 * ga;
      }
    }
    // Verbindungen
    lines.forEach((L, li) => {
      const def = sc.lines[li];
      if (!def) { L.line.visible = L.dot.visible = false; return; }
      const [a, b, dash, lm, lc] = def, A = pool[slot[a]], B = pool[slot[b]];
      const al = Math.min(A.a, B.a) * lineFade;
      if (al < 0.02) { L.line.visible = L.dot.visible = false; return; }
      const ya = lm === "floor" ? 0.02 : lm === "stack" ? A.yy : A.yy + A.s / 2;
      const yb = lm === "floor" ? 0.02 : lm === "stack" ? B.yy + B.s : B.yy + B.s / 2;
      tmpA.set(A.wx, ya, A.z); tmpB.set(B.wx, yb, B.z);
      const e = Math.min(1, lineFade * 1.15);
      tmpB.lerpVectors(tmpA, tmpB, e);
      L.geo.setPositions([tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z]);
      const petrol = lc === "t";
      L.mat.color.set(petrol ? 0x246c6b : 0xa66a43);
      L.mat.linewidth = petrol ? 1.2 : 1.8;
      L.mat.opacity = al * (petrol ? 0.7 : 0.9);
      if (L.mat.dashed !== !!dash) { L.mat.dashed = !!dash; L.mat.needsUpdate = true; }
      if (dash) { L.line.computeLineDistances(); L.mat.dashOffset = still ? 0 : -t * 0.0004; }
      L.line.visible = true;
      L.dot.visible = !dash && !still && lineFade > 0.9;
      if (L.dot.visible) {
        const u = (t * 0.00055 + a * 0.37) % 1;
        L.dot.position.lerpVectors(tmpA, tmpB, u);
        L.dot.material.color.set(petrol ? 0x5f9c97 : 0xd9a173);
        L.dot.material.opacity = al * Math.sin(u * Math.PI);
      }
    });
    setupCam();
    renderer.render(scene, camera);
    if (visible && !still) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(frame); } }

  function resize() {
    const r = host.getBoundingClientRect(); W = r.width; H = r.height;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    for (const L of lines) L.mat.resolution.set(W, H);
    wake();
  }

  /* Ereignisse */
  on(root, "cw-org", e => { mode = e.detail; apply(reduced.matches); wake(); });
  on(canvas, "pointermove", e => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const r = canvas.getBoundingClientRect();
    ty = -0.62 + (e.clientX - r.left - W / 2) / W * 0.5; tx = 0.5 + (e.clientY - r.top - H / 2) / H * 0.14; wake();
  });
  on(canvas, "pointerleave", () => { tx = 0.5; ty = -0.62; wake(); });
  on(reduced, "change", () => { apply(true); wake(); });
  const ro = new ResizeObserver(resize); ro.observe(host); cleanups.push(() => ro.disconnect());
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }); io.observe(host); cleanups.push(() => io.disconnect());

  // Kontextverlust: zurück auf 2D
  function to2d() {
    canvas2d.dataset.gl = ""; canvas.classList.remove("on");
    root.dispatchEvent(new CustomEvent("cw-org-2d"));
  }
  on(canvas, "webglcontextlost", e => { e.preventDefault(); ready = false; to2d(); });

  /* HDRI laden, dann einblenden; bis dahin bleibt die 2D-Fassung sichtbar */
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().loadAsync(HDRI_URL).then(hdr => {
    if (dead) { hdr.dispose(); return; }
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    envTex = pmrem.fromEquirectangular(hdr).texture; hdr.dispose(); pmrem.dispose();
    pool.forEach(p => { if (p.mesh.material) { p.mesh.material.envMap = envTex; p.mesh.material.needsUpdate = true; } });
    for (const k in CORE) coreMat(k).needsUpdate = true;
    apply(true);
    resize();
    // Shader vorab übersetzen, damit das Einblenden nicht ruckelt
    renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}).finally(show) : show();
  }).catch(() => { /* HDRI fehlt: 2D bleibt */ });
  function show() {
    if (dead) return;
    ready = true; wake();
    requestAnimationFrame(() => canvas.classList.add("on"));
    setTimeout(() => { if (!dead && ready) canvas2d.dataset.gl = "on"; }, 700);
  }
  apply(true);

  return () => {
    dead = true; if (raf) cancelAnimationFrame(raf);
    cleanups.forEach(f => f());
    canvas2d.dataset.gl = "";
    root.dispatchEvent(new CustomEvent("cw-org-2d"));
    scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => x.dispose()); });
    satin.dispose(); aoTex.dispose(); envTex?.dispose();
    renderer.dispose(); renderer.forceContextLoss?.();
    canvas.remove();
  };
}
