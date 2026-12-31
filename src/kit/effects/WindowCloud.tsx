/**
 * WindowCloud (2026-12-31, from a Muse send: @jilrock1's "2026 recap" reel, note "I want to make one like this").
 * Watched every 0.5 s, then every 0.05 to 0.1 s at the joins. Our own build, nothing taken from the reel.
 *
 * The idea: open one folder on a laptop and a whole year of work flies out of it and hangs in the room as playing films.
 * The camera whips from one to the next, pulls back to the desk, and goes into the last one, which becomes the screen.
 * There is no cut anywhere: one room, one camera, one pointer.
 *
 * In numbers, measured on the reel: title letters fly out of the screen one by one (0.8 to 1.2 s), films burst out in 0.3 s
 * (1.5 to 1.8), the room turns to a grey grid from the top down (2.0 to 2.4), a film is held about 1.5 s with a slow push in,
 * a whip takes 0.5 s, the pull back 0.6 s, the last film hangs for a blink and then fills the frame in 0.5 s.
 * The grid is what lets you look at the films: the room goes quiet while they are on, and gets its colour back at the end.
 *
 * Left out on purpose: the reel's media player windows (title bar, minimise, close). Ours is a card with the film's name and
 * a red line that really shows how far into the clip it is.
 *
 * Focus and motion blur are real: each frame is the average of `samples` moments, each from its own point on the lens.
 * `heroes` and `last` are folders of numbered jpgs under public/ (001.jpg, 002.jpg ...), 30 a second, 9:16.
 *   ffmpeg -ss 3 -i film.mp4 -frames:v 75 -r 30 -vf scale=540:-2 -q:v 3 public/window-cloud/coin/%03d.jpg
 * The last one fills the screen, so cut it at 1080 wide. Render with --gl=angle. Proof: src/trials/muse-1231-window-cloud.tsx.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const { fontFamily: INTER } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
export type CloudFilm = { dir: string; count: number; name: string };
export type WindowCloudProps = {
  /** The folder on the laptop. */
  folder: string;
  /** Two short lines that stand in the room, like "2026" and "recap". */
  title: [string, string];
  /** The films the camera visits, in order. Six reads well. */
  heroes: CloudFilm[];
  /** The one it goes into. Its clip runs on after the dive for as long as it has frames. */
  last: CloudFilm;
  /** Stills that fill the rest of the air. They are never in focus, so small is fine. */
  around: string[];
  samples?: number;
};
/** Frames at 30 a second. */
export const CLOUD = { click: 13, title: 19, burst: 42, grid: 58, first: 72, slot: 44, whip: 15, back: 18, hang: 14, dive: 16, after: 66 };
const T = CLOUD;
const backAt = (n: number) => T.first + n * T.slot, diveAt = (n: number) => backAt(n) + T.back + T.hang;
export const windowCloudFrames = (heroes: number) => diveAt(heroes) + T.dive + T.after;

type P3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.12, 0.8, 0.2, 1), WHIP = Easing.bezier(0.62, 0.02, 0.16, 1), DIVE = Easing.bezier(0.6, 0, 0.25, 1);
const ramp = (f: number, a: number, b: number, e: (t: number) => number = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

const FOV = 40, TAN = Math.tan((FOV * Math.PI) / 360);
const PIC_H = 1.6, PIC_W = 0.9, FOOT = 0.13, EDGE = 0.026;
const SCREEN: P3 = [0, 1.12, -1.2]; // the folder, where everything comes from
const SPOTS: { p: P3; r: P3 }[] = [
  { p: [1.35, 1.75, 2.0], r: [0.02, -0.2, -0.03] }, { p: [-1.45, 2.95, 1.3], r: [0.04, 0.24, 0.035] },
  { p: [-1.2, 0.42, 3.6], r: [-0.05, 0.2, -0.02] }, { p: [1.5, 3.75, 1.2], r: [0.08, -0.22, 0.03] },
  { p: [2.35, 1.2, 0.8], r: [-0.04, -0.26, -0.035] }, { p: [-2.35, 2.0, 0.5], r: [0.02, 0.26, 0.03] },
];
const LAST: { p: P3; r: P3 } = { p: [0.86, 0.7, 4.2], r: [0, -0.3, -0.05] };

/* ------------------------------------------------------------ the camera */
type Pose = { pos: THREE.Vector3; look: THREE.Vector3; roll: number; lens: number };
const home = (f: number): Pose => ({ pos: v(0.1, 2.75, 10.9 - f * 0.011), look: v(0, 1.85, 0), roll: 0, lens: 0.02 });
/** In front of film i, `k` 0 to 1 through its hold: a slow push, never still. */
const at = (i: number, k: number): Pose => {
  const { p, r } = SPOTS[i % SPOTS.length], d = 4.35 - k * 0.5, turn = r[1] * 0.45, side = i % 2 ? 1 : -1;
  return { pos: v(p[0] + Math.sin(turn) * d + side * 0.16 * (1 - k), p[1] + 0.12, p[2] + Math.cos(turn) * d), look: v(p[0] + side * 0.04, p[1] - 0.02, p[2]), roll: side * 0.018, lens: 0.075 };
};
const blend = (a: Pose, b: Pose, k: number, arc = 0): Pose => ({ pos: a.pos.clone().lerp(b.pos, k).add(v(0, 0, Math.sin(k * Math.PI) * arc)), look: a.look.clone().lerp(b.look, k), roll: a.roll + (b.roll - a.roll) * k + Math.sin(k * Math.PI) * arc * 0.05, lens: a.lens + (b.lens - a.lens) * k });
const poseOf = (f: number, n: number): Pose => {
  const held = (i: number) => at(i, Math.min(1, Math.max(0, (f - T.first - i * T.slot) / T.slot)));
  if (f < T.first) return home(f);
  const back = backAt(n);
  if (f < back) { const i = Math.floor((f - T.first) / T.slot), k = WHIP(Math.min(1, (f - T.first - i * T.slot) / T.whip)); return k >= 1 ? held(i) : blend(i ? at(i - 1, 1) : home(f), held(i), k, i ? 0.7 : 0); }
  const wide = blend(at(n - 1, 1), home(T.first), WHIP(Math.min(1, (f - back) / T.back)));
  const d = PIC_H / 2 / TAN, k = ramp(f, diveAt(n), diveAt(n) + T.dive, DIVE);
  // the picture is 9:16 and so is the frame, so at this distance its edges are exactly the edges of the screen
  return k ? blend(wide, { pos: v(LAST.p[0], LAST.p[1], LAST.p[2] + d * 0.997), look: v(...LAST.p), roll: 0, lens: 0 }, k) : wide;
};

/* ------------------------------------------------------------ pictures and surfaces */
const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const wood = () => paint(1024, 512, (g, w, h) => {
  const r = seeded(77); g.fillStyle = "#4A2A1E"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { g.strokeStyle = r() > 0.5 ? `rgba(24,10,6,${r() * 0.32})` : `rgba(190,120,80,${r() * 0.15})`; g.lineWidth = 0.6 + r() * 2.4; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + r() * 14 - 7, w * 0.6, y + r() * 14 - 7, w, y + r() * 8 - 4); g.stroke(); }
});
/** The laptop's own screen: a warm wallpaper and one folder. */
const desktop = (name: string) => paint(1144, 738, (g, w, h) => {
  const b = g.createRadialGradient(w * 0.5, h * 0.6, 20, w * 0.5, h * 0.6, w * 0.7); b.addColorStop(0, "#F0485A"); b.addColorStop(0.45, "#A3122B"); b.addColorStop(1, "#2B0710"); g.fillStyle = b; g.fillRect(0, 0, w, h);
  const x = w / 2 - 95, y = h / 2 - 90; g.fillStyle = "#E7A93C"; g.beginPath(); g.roundRect(x, y - 16, 84, 50, 12); g.fill(); g.beginPath(); g.roundRect(x, y, 190, 136, 14); g.fill();
  g.fillStyle = "#FFCB62"; g.beginPath(); g.roundRect(x, y + 20, 190, 116, 14); g.fill();
  g.fillStyle = "#fff"; g.font = `600 38px ${INTER}`; g.textAlign = "center"; g.fillText(name, w / 2, y + 186);
});
const grid = { sweep: { value: 0 } };
/** Any lit material, plus the quiet grey grid that comes down over it from the top. */
const room = (p: THREE.MeshStandardMaterialParameters) => {
  const m = new THREE.MeshStandardMaterial(p);
  m.onBeforeCompile = (s) => {
    s.uniforms.sweep = grid.sweep;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wp; varying vec3 wn;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 q=vec4(transformed,1.); vec3 nn=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q; nn=mat3(instanceMatrix)*nn;\n#endif\nwp=(modelMatrix*q).xyz; wn=mat3(modelMatrix)*nn;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float sweep; varying vec3 wp; varying vec3 wn;").replace("#include <opaque_fragment>", `#include <opaque_fragment>
      { vec3 an=abs(normalize(wn)); vec2 c=an.x>an.y&&an.x>an.z?wp.zy:(an.y>an.z?wp.xz:wp.xy); c/=.42; vec2 l=abs(fract(c-.5)-.5)/fwidth(c); float line=1.-min(min(l.x,l.y)/1.3,1.);
        float lit=dot(gl_FragColor.rgb,vec3(.3,.59,.11)); vec3 quiet=vec3(.105,.118,.135)*(.75+min(lit,1.)*1.3)+line*vec3(.3,.32,.35);
        float reach=mix(9.5,-1.5,sweep), k=smoothstep(reach-.25,reach+.25,wp.y-wp.z*.35); gl_FragColor.rgb=mix(gl_FragColor.rgb,quiet,k)+vec3(1.,.5,.42)*(1.-abs(k*2.-1.))*.35*step(.001,sweep)*step(sweep,.999); }`);
  };
  return m;
};
const PLATE_V = "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
/** A flat picture with round corners, drawn at its own colours. */
const plate = (map: THREE.Texture | null, w: number, h: number, r: number, color = "#fff") => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, vertexShader: PLATE_V,
  uniforms: { t: { value: map }, on: { value: map ? 1 : 0 }, size: { value: new THREE.Vector2(w, h) }, r: { value: r }, c: { value: new THREE.Color(color) }, a: { value: 1 } },
  fragmentShader: "uniform sampler2D t; uniform float on; uniform vec2 size; uniform float r; uniform vec3 c; uniform float a; varying vec2 u; void main(){ vec2 q=abs(u-.5)*size-size*.5+r; float d=length(max(q,0.))-r, e=fwidth(d); float k=r>0.?1.-smoothstep(-e,e,d):1.; if(k*a<.01) discard; gl_FragColor=vec4(on>.5?texture2D(t,u).rgb*c:c,k*a); }" }));
type Film = { o: THREE.Group; pic: THREE.Mesh; bar: THREE.Mesh | null; p: THREE.Vector3; r: THREE.Euler; at: number; size: number; sway: number };
const film = (map: THREE.Texture | null, name: string | null, p: P3, r: P3, at: number, size: number, sway: number): Film => {
  const o = new THREE.Group(), pic = plate(map, PIC_W, PIC_H, 0.022); let bar: THREE.Mesh | null = null;
  const back = plate(null, PIC_W + EDGE * 2, PIC_H + EDGE * 2 + (name ? FOOT : 0), 0.045, "#120D0F"); back.position.set(0, name ? -FOOT / 2 : 0, -0.004); o.add(back, pic);
  if (name) {
    const foot = plate(paint(900, 130, (g, w, h) => { g.fillStyle = "#120D0F"; g.fillRect(0, 0, w, h); g.fillStyle = "#F6EFEC"; g.font = `600 47px ${INTER}`; g.fillText(name, 12, 100); }), PIC_W, FOOT, 0); foot.position.set(0, -PIC_H / 2 - FOOT / 2, 0);
    const rail = plate(null, PIC_W - 0.02, 0.011, 0.005, "#4B4044"); rail.position.set(0, -PIC_H / 2 - 0.03, 0.002);
    bar = plate(null, PIC_W - 0.02, 0.011, 0.005, "#EE2434"); bar.position.set(0, -PIC_H / 2 - 0.03, 0.004); o.add(foot, rail, bar);
  }
  return { o, pic, bar, p: v(...p), r: new THREE.Euler(...r), at, size, sway };
};
const setPic = (f: Film, t: THREE.Texture) => { const m = f.pic.material as THREE.ShaderMaterial; m.uniforms.t.value = t; m.uniforms.on.value = 1; };

/* ------------------------------------------------------------ the desk */
const desk = (folder: string) => {
  const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, p: P3, e: P3 = [0, 0, 0], to: THREE.Object3D = g) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...e); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 4, r);
  const body = room({ color: "#8E8A8C", roughness: 0.34, metalness: 0.55 }), dark = room({ color: "#0E0B0C", roughness: 0.5 });
  add(new THREE.PlaneGeometry(40, 24), room({ color: "#A08E80", roughness: 0.95 }), [0, 6, -3.2]);
  add(rb(16, 0.24, 6.4, 0.05), room({ map: wood(), roughness: 0.42 }), [0, -0.12, 0]);
  add(new THREE.PlaneGeometry(40, 12), room({ color: "#1A1112", roughness: 1 }), [0, -6.2, 3.1]);
  add(rb(3, 0.1, 2.02, 0.05), body, [0, 0.05, 0.1]); add(new THREE.PlaneGeometry(2.62, 0.92), dark, [0, 0.102, -0.2], [-Math.PI / 2, 0, 0]); add(new THREE.PlaneGeometry(1, 0.56), room({ color: "#767274", roughness: 0.3, metalness: 0.5 }), [0, 0.1025, 0.68], [-Math.PI / 2, 0, 0]);
  const keys = new THREE.InstancedMesh(rb(0.165, 0.02, 0.145, 0.008), room({ color: "#2A2426", roughness: 0.55 }), 70), m = new THREE.Matrix4(); for (let i = 0; i < 70; i++) keys.setMatrixAt(i, m.makeTranslation(-1.215 + (i % 14) * 0.187, 0.112, -0.56 + Math.floor(i / 14) * 0.18)); g.add(keys);
  const lid = new THREE.Group(); lid.position.set(0, 0.09, -0.89); lid.rotation.x = -0.24; g.add(lid);
  add(rb(3, 1.98, 0.06, 0.028), body, [0, 0.99, 0], [0, 0, 0], lid); add(rb(2.95, 1.93, 0.012, 0.005), dark, [0, 0.99, 0.031], [0, 0, 0], lid);
  const face = plate(desktop(folder), 2.84, 1.832, 0.03); face.position.set(0, 1, 0.0385); lid.add(face);
  // a lamp, some books, a mug: enough to be someone's desk
  const brass = room({ color: "#A8803F", roughness: 0.35, metalness: 0.7 });
  add(new THREE.CylinderGeometry(0.36, 0.4, 0.07, 48), brass, [-2.15, 0.035, -1.7]); add(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 16), brass, [-2.15, 1.28, -1.7]);
  add(new THREE.CylinderGeometry(0.42, 0.66, 0.8, 64, 1, true), room({ color: "#FFE2B8", emissive: "#FFB45E", emissiveIntensity: 1.25, side: THREE.DoubleSide, roughness: 1 }), [-2.15, 2.8, -1.7]);
  ([["#7B1E26", 1.2, 0.2, 0.05], ["#D8C7AE", 1.1, 0.16, -0.1], ["#33363F", 1.14, 0.2, 0.12]] as [string, number, number, number][]).reduce((y, [c, w, h, e]) => { add(rb(w, h, 0.86, 0.02), room({ color: c, roughness: 0.75 }), [2.2, y + h / 2, -1.2], [0, e, 0]); return y + h; }, 0);
  const cup = [[0, 0], [0.2, 0], [0.22, 0.04], [0.23, 0.46], [0.21, 0.46], [0.2, 0.06], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)); add(new THREE.LatheGeometry(cup, 48), room({ color: "#E9DCCB", roughness: 0.4, side: THREE.DoubleSide }), [-1.98, 0, 0.35]);
  // the light under the front edge of the desk
  add(rb(16, 0.05, 0.05, 0.02), room({ color: "#000", emissive: "#FF2A45", emissiveIntensity: 2.4 }), [0, -0.29, 3.2]);
  const strip = new THREE.RectAreaLight("#FF2A45", 9, 12, 0.6); strip.position.set(0, -0.4, 3.9); strip.lookAt(0, -1.6, 3); g.add(strip);
  const bulb = new THREE.PointLight("#FFA85C", 22, 16, 1.9); bulb.position.set(-2.15, 2.75, -1.5); const glow = new THREE.PointLight("#FF6474", 5, 6, 2); glow.position.set(0, 1.3, 0.6);
  const sun = new THREE.SpotLight("#FFE3C8", 260, 0, 0.55, 1, 2); sun.position.set(4, 9, 8); sun.target.position.set(0, 0.6, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  g.add(bulb, glow, sun, sun.target, new THREE.HemisphereLight("#FFE8DA", "#2A1613", 0.75)); return g;
};

/* ------------------------------------------------------------ the title, letter by letter */
const CAP = 0.727, EM = 300;
const letters = (lines: [string, string]) => lines.flatMap((text, row) => {
  const m = document.createElement("canvas").getContext("2d")!; m.font = `800 ${EM}px ${INTER}`; const k = 0.94 / EM, tight = -0.045 * EM;
  return [...text].map((ch, i) => {
    const x = m.measureText(text.slice(0, i)).width + i * tight, w = m.measureText(ch).width;
    const o = plate(paint(Math.ceil(w + 60), 420, (g, cw) => { g.clearRect(0, 0, cw, 420); g.font = `800 ${EM}px ${INTER}`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText(ch, cw / 2, 210 + (EM * CAP) / 2); }), (w + 60) * k, 420 * k, 0);
    const mat = o.material as THREE.ShaderMaterial; mat.fragmentShader = "uniform sampler2D t; uniform float a; varying vec2 u; void main(){ float k=texture2D(t,u).a*a; if(k<.01) discard; gl_FragColor=vec4(vec3(1.),k); }"; mat.depthWrite = false; o.renderOrder = 5;
    return { o, p: v(-1.5 + (x + w / 2) * k, 2.32 - row * 0.8, 1.5), at: T.title + row * 4 + i * 1.6, spin: (i % 2 ? 1 : -1) * 0.5 };
  });
});

/* ------------------------------------------------------------ the picture */
const QUAD = "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }";
class Engine {
  r: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(FOV, 1, 0.05, 80); scene = new THREE.Scene(); heroes: Film[]; last: Film; around: Film[]; title: ReturnType<typeof letters>;
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); stage = new THREE.Scene(); one: THREE.WebGLRenderTarget; acc: THREE.WebGLRenderTarget; sum: THREE.ShaderMaterial; out: THREE.ShaderMaterial; live = new Map<string, THREE.Texture>();
  constructor(canvas: HTMLCanvasElement, readonly W: number, readonly H: number, readonly p: WindowCloudProps, stills: THREE.Texture[]) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })); r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    this.one = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); this.acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
    this.sum = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: "uniform sampler2D t; uniform float w; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(3.))*w,1.); }", uniforms: { t: { value: this.one.texture }, w: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
    this.out = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: "uniform sampler2D t; uniform float seed; uniform float plain; varying vec2 u; void main(){ vec3 c=texture2D(t,u).rgb; float d=length((u-.5)*vec2(1.,.92)); c*=mix(1.-smoothstep(.36,.85,d)*.5,1.,plain); gl_FragColor=vec4(min(c,vec3(1.)),1.);\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(fract(sin(dot(u*vec2(1913.,1071.)+seed,vec2(12.9898,78.233)))*43758.5453)-.5)*.022*(1.-plain); }", uniforms: { t: { value: this.acc.texture }, seed: { value: 0 }, plain: { value: 0 } }, depthTest: false, depthWrite: false });
    this.quad.frustumCulled = false; this.stage.add(this.quad); this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
    this.scene.background = new THREE.Color("#0B0708"); this.scene.add(desk(p.folder));
    this.heroes = p.heroes.map((h, i) => film(null, h.name, SPOTS[i % SPOTS.length].p, SPOTS[i % SPOTS.length].r, T.burst + 2 + i * 1.7, 1, i * 1.9));
    this.last = film(null, p.last.name, LAST.p, LAST.r, 0, 1, 0);
    const rnd = seeded(41), put: P3[] = [...SPOTS.map((s) => s.p)];
    this.around = Array.from({ length: 26 }, (_, i) => {
      // scattered, but never on top of a film the camera visits, and never in front of the title or the laptop
      let q: P3 = [0, 0, 0]; for (let t = 0; t < 400; t++) { q = [(rnd() - 0.5) * 8.4, 0.35 + rnd() * 6, -1.7 + rnd() * 4.2]; const gap = 1.25 - t * 0.0015; if (put.every((o) => Math.hypot(o[0] - q[0], (o[1] - q[1]) * 0.72) > gap) && !(Math.abs(q[0]) < 1.75 && q[1] < 3.3)) break; }
      put.push(q); return film(stills[i % stills.length], null, q, [(rnd() - 0.5) * 0.24, -q[0] * 0.07 + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.16], T.burst + rnd() * 11, 0.44 + rnd() * 0.3, rnd() * 6);
    });
    this.title = letters(p.title); for (const x of [...this.heroes, this.last, ...this.around, ...this.title]) this.scene.add(x.o);
  }
  /** Which numbered picture each film shows at this frame. */
  static wants(p: WindowCloudProps, f: number) {
    const n = p.heroes.length, no = (k: number, c: number) => String(Math.min(c, Math.max(1, Math.floor(k) + 1))).padStart(3, "0");
    return { heroes: p.heroes.map((h, i) => `${h.dir}/${no(f - (T.first + i * T.slot), h.count)}.jpg`), last: `${p.last.dir}/${no(f - backAt(n), p.last.count)}.jpg` };
  }
  private place(f: number) {
    const n = this.heroes.length, from = v(...SCREEN), dive = ramp(f, diveAt(n), diveAt(n) + T.dive, DIVE), s = (Math.min(f, diveAt(n)) / 30) * 1.1;
    const fly = (x: Film) => { const k = ramp(f, x.at, x.at + 15), up = Math.sin(k * Math.PI) * 0.5; x.o.visible = k > 0.01; x.o.scale.setScalar(Math.max(0.001, k) * x.size); x.o.position.copy(from).lerp(x.p, k).add(v(Math.sin(s + x.sway) * 0.025, Math.cos(s * 0.8 + x.sway) * 0.035 + up, up * 0.8)); x.o.rotation.set(x.r.x + (1 - k) * 1.1, x.r.y + (1 - k) * x.p.x * 0.8, x.r.z + (1 - k) * 0.9); };
    this.around.forEach(fly);
    this.heroes.forEach((h, i) => { fly(h); this.rail(h, (f - T.first - i * T.slot) / this.p.heroes[i].count); });
    // the last one slides in while the camera pulls back, squares up, and is gone into
    const k = ramp(f, backAt(n) + 5, backAt(n) + T.back + 5), L = this.last; L.o.visible = f > backAt(n) + 4; L.o.position.set(LAST.p[0] + (1 - k) * 2.2, LAST.p[1] - (1 - k) * 0.2, LAST.p[2]); L.o.rotation.set(0, (LAST.r[1] - (1 - k) * 0.7) * (1 - dive), LAST.r[2] * (1 - dive)); this.rail(L, (f - backAt(n)) / this.p.last.count);
    // the title steps out while the films are on, so it never stands in front of one
    const said = Math.max(1 - ramp(f, T.first + 3, T.first + 12), ramp(f, backAt(n) + 6, backAt(n) + T.back));
    for (const l of this.title) { (l.o.material as THREE.ShaderMaterial).uniforms.a.value = said; const q = ramp(f, l.at, l.at + 11, Easing.bezier(0.2, 0.9, 0.25, 1.12)); l.o.visible = q > 0.01 && said > 0.01; l.o.position.copy(from).lerp(l.p, q); l.o.position.y += Math.sin(Math.min(1, q) * Math.PI) * 0.35; l.o.scale.setScalar(Math.max(0.001, q)); l.o.rotation.set(0, 0.1, (1 - q) * l.spin + 0.035); }
    grid.sweep.value = Math.min(ramp(f, T.grid, T.grid + 14, Easing.inOut(Easing.quad)), 1 - ramp(f, backAt(n) + 4, backAt(n) + T.back + 6, Easing.inOut(Easing.quad)));
    return poseOf(f, n);
  }
  private rail(x: Film, k: number) { if (!x.bar) return; const q = Math.min(1, Math.max(0.02, k)); x.bar.scale.x = q; x.bar.position.x = (-(PIC_W - 0.02) * (1 - q)) / 2; }
  draw(f: number, pics: Record<string, THREE.Texture>) {
    const { r, cam } = this, w = Engine.wants(this.p, f), n = Math.max(1, this.p.samples ?? 32), full = f >= diveAt(this.heroes.length) + T.dive;
    // twice the moments while the camera is moving fast, or the smear breaks into separate copies
    const h = this.heroes.length, fast = (f >= T.first && f < backAt(h) && (f - T.first) % T.slot < T.whip) || (f >= backAt(h) && f < backAt(h) + T.back) || f >= diveAt(h);
    this.heroes.forEach((h, i) => setPic(h, pics[w.heroes[i]])); setPic(this.last, pics[w.last]);
    r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear(); const m = full ? 1 : fast && n > 1 ? n * 3 : n;
    for (let i = 0; i < m; i++) {
      const t = m > 1 ? ((i + 0.5) / m - 0.5) * 0.55 : 0, p = this.place(f + t), a = i * 2.39996, q = Math.sqrt((i + 0.5) / m) * (m > 1 ? p.lens : 0);
      // a point on the lens: step sideways, keep the thing in focus where it was
      cam.up.set(Math.sin(p.roll), Math.cos(p.roll), 0); cam.position.copy(p.pos); cam.lookAt(p.look); const X = v(1, 0, 0).applyQuaternion(cam.quaternion), Y = v(0, 1, 0).applyQuaternion(cam.quaternion), D = p.pos.distanceTo(p.look), dx = Math.cos(a) * q, dy = Math.sin(a) * q;
      cam.position.addScaledVector(X, dx).addScaledVector(Y, dy); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] -= dx / (D * TAN * cam.aspect); cam.projectionMatrix.elements[9] -= dy / (D * TAN); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true);
      r.setRenderTarget(this.one); r.autoClear = true; r.render(this.scene, cam); this.sum.uniforms.w.value = 1 / m; this.quad.material = this.sum; r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.stage, this.flat);
    }
    this.out.uniforms.seed.value = (f % 61) * 0.37; this.out.uniforms.plain.value = ramp(f, diveAt(this.heroes.length), diveAt(this.heroes.length) + T.dive); this.quad.material = this.out; r.setRenderTarget(null); r.render(this.stage, this.flat);
  }
}

/** The one hand in the film: it opens the folder, then rides beside whatever is on. In shares of the frame. */
const pointer = (f: number, n: number): { x: number; y: number; press: number; a: number } => {
  const keys: [number, number, number][] = [[0, 0.68, 0.66], [T.click - 2, 0.515, 0.505], [T.burst, 0.54, 0.51], [T.first, 0.62, 0.4]];
  for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, t = T.first + i * T.slot; keys.push([t + T.whip, 0.5 + s * 0.31, 0.6], [t + T.slot, 0.5 + s * 0.27, 0.42]); }
  keys.push([diveAt(n) - 3, 0.7, 0.62], [diveAt(n) + T.dive, 0.74, 0.55]); const at = keys.map((k) => k[0]), e = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  return { x: interpolate(f, at, keys.map((k) => k[1]), e), y: interpolate(f, at, keys.map((k) => k[2]), e), press: Math.max(...[T.click, diveAt(n) - 1].map((t) => interpolate(f, [t - 2, t, t + 5], [0, 1, 0], clamp))), a: 1 - ramp(f, diveAt(n) + T.dive, diveAt(n) + T.dive + 10) };
};

export const WindowCloud: React.FC<WindowCloudProps> = (p) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null), [ready, setReady] = useState(false), [wait] = useState(() => delayRender("window cloud: stills and font"));
  const load = (src: string) => new Promise<THREE.Texture>((ok, no) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; ok(t); }; i.onerror = () => no(new Error(src)); i.src = staticFile(src); });
  useLayoutEffect(() => {
    Promise.all([Promise.all(p.around.map(load)), document.fonts.load(`600 40px ${INTER}`), document.fonts.load(`800 40px ${INTER}`)]).then(([s]) => { eng.current = new Engine(ref.current!, width, height, p, s); setReady(true); continueRender(wait); }).catch((e) => cancelRender(new Error(`window cloud: could not load ${e.message ?? e}`)));
    return () => { eng.current?.r.dispose(); eng.current = null; };
    // built once: change a prop and remount
  }, []);
  useLayoutEffect(() => {
    if (!ready) return; const hold = delayRender(`window cloud: pictures for frame ${f}`), w = Engine.wants(p, f), names = [...new Set([...w.heroes, w.last])]; let off = false;
    Promise.all(names.map(load)).then((ts) => { if (!off) eng.current?.draw(f, Object.fromEntries(names.map((x, i) => [x, ts[i]]))); ts.forEach((t) => t.dispose()); continueRender(hold); }).catch((e) => cancelRender(new Error(`window cloud: could not load ${e.message ?? e}`)));
    return () => { off = true; continueRender(hold); };
  }, [f, ready]);
  const c = pointer(f, p.heroes.length);
  return (
    <AbsoluteFill style={{ background: "#0B0708" }}>
      <canvas ref={ref} width={width} height={height} style={{ width, height }} />
      <svg viewBox="0 0 24 24" width={width * 0.05} style={{ position: "absolute", left: c.x * width, top: c.y * height, opacity: c.a, transform: `scale(${1 - c.press * 0.18})`, transformOrigin: "20% 10%", filter: "drop-shadow(0 3px 5px rgba(0,0,0,.45))" }}><path d="M4 2.2v17.1l4.5-4.2 2.9 6.6 2.9-1.3-2.9-6.4h6.2z" fill="#fff" stroke="#161214" strokeWidth="1.3" strokeLinejoin="round" /></svg>
    </AbsoluteFill>
  );
};
