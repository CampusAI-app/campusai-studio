/**
 * "I want to work at Goldman" (2026-12-24), the letter carry film with a story. Jacob on the version before: "Good, but there
 * should be a little bit more of a storyline to it", and of the plan: 'it should be like "scholarships found"'.
 * Want, find, catch, fix, win, bonus. Every answer sets up the next one:
 *   want   the student types it, the agents perk up
 *   find   Career: the real Goldman match. Campus: Goldman's info session, Wednesday the 30th, Van Munching
 *   catch  the real calendar has a midterm that same day
 *   fix    Classes shoves the midterm block to Tuesday ("Your midterm moved to next Tuesday")
 *   win    the session lands in the week, and the x of "Exactly where." becomes the street and the red walk to it
 *   bonus  Money: "Scholarships found."
 * True to the sample student: the match, the session, the midterm on the 30th and the moved-midterm find are all in the demo.
 * Ours: the calendar shows the midterm on Wednesday until the film moves it (the demo never redraws it), the clock is drawn.
 * Rules it keeps: an agent or a real piece on screen in every frame, no line on its own for more than half a second. Loops.
 * Captures: capture/goldman-story.mjs, letter-carry-ask.mjs (want-*), letter-carry-cards.mjs. Cutouts: films/letter-carry/.
 * Before it is posted: Goldman Sachs by name needs Jacob's yes, Agents is not live yet, and the dates need a fresh capture.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { SWING, k, mix } from "../kit/effects/shared";
import { CarryLine, bentRect, layoutLine, strokeToRoad, useInter, widthOf } from "../kit/effects/LetterCarry";

const W = 1920, H = 1080, D = "letter-carry/";
const INK = "#17110F", PAPER = "#FBF6EF";
// motion: carries start slowly and land softly; pops overshoot a little; exits speed up
const CARRY = Easing.bezier(0.6, 0, 0.12, 1), POP = Easing.bezier(0.22, 1.5, 0.4, 1), DROP = Easing.bezier(0.5, 0, 0.9, 0.5), FLOOD = Easing.bezier(0.55, 0, 0.25, 1);
type P = [number, number];

/* ---------------------------------------------------------------- timing, frames at 30 */
export const LCA = { type: 2, send: 41, job: 46, visit: 102, clash: 162, moved: 210, going: 266, where: 318, out: 340, grow: 346, map: 357, settle: 386, money: 412, back: 468, end: 504 } as const;

type Obj = { kind: "img"; src: string; w: number; h: number } | { kind: "clock"; w: number; h: number };
type BeatSpec = {
  team: "career" | "money" | "classes" | "campus"; ground: string; lines: string[]; right: boolean;
  look: { w: number; h: number; scale: number; dy: number }; hold: { w: number; h: number; scale: number; under: number; front?: boolean; dx?: number };
  obj: Obj; tall: number; onBase?: boolean; card: { src: string; after?: string; w: number; h: number; r: number; show: number; inset?: number };
  /** The widest its words may run. */
  room?: number;
};
const JOB: BeatSpec = { team: "career", ground: "#FAD4CF", lines: ["A j_b."], right: true, look: { w: 726, h: 936, scale: 1.24, dy: 96 }, hold: { w: 634, h: 1018, scale: 1.12, under: 138 },
  obj: { kind: "img", src: "o-lens.png", w: 255, h: 263 }, tall: 0.74, card: { src: "r-job.png", w: 1308, h: 588, r: 13 * 3, show: 1160 } };
const VISIT: BeatSpec = { team: "campus", ground: "#C4E9D2", lines: ["_nd they’re", "coming."], right: false, look: { w: 880, h: 1137, scale: 1.08, dy: 40 }, hold: { w: 737, h: 1158, scale: 0.98, under: 326, dx: -114 },
  obj: { kind: "img", src: "a-hat.png", w: 235, h: 300 }, tall: 1.02, onBase: true, card: { src: "g-ticket.png", after: "g-ticket.png", w: 1008, h: 1548, r: 72, show: 470 } };
const MONEY: BeatSpec = { team: "money", ground: "#FCE0A2", lines: ["Sch_larships", "found."], right: false, room: 1060, look: { w: 699, h: 920, scale: 1.24, dy: 100 }, hold: { w: 623, h: 1117, scale: 1.12, under: 304 },
  obj: { kind: "img", src: "o-coin.png", w: 294, h: 302 }, tall: 0.72, card: { src: "r-money-open.png", w: 1105, h: 570, r: 90, show: 930, inset: 5 } };

/* ---------------------------------------------------------------- things */
const loopBob = (f: number, n: number, phase = 0) => Math.sin((f / LCA.end) * Math.PI * 2 * n + phase);

const Clock: React.FC<{ size: number; f: number }> = ({ size, f }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block", overflow: "visible" }}>
    <defs>
      <radialGradient id="lc-r" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#F2645C" /><stop offset="0.55" stopColor="#D8322F" /><stop offset="1" stopColor="#A81C22" /></radialGradient>
      <radialGradient id="lc-f" cx="0.42" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFDF7" /><stop offset="1" stopColor="#E9DFCE" /></radialGradient>
    </defs>
    <circle cx={100} cy={100} r={98} fill="url(#lc-r)" />
    <circle cx={100} cy={100} r={74} fill="#8E1A1F" opacity={0.55} /><circle cx={100} cy={102} r={73} fill="url(#lc-f)" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i % 3 ? 98 : 96.5} y={35} width={i % 3 ? 4 : 7} height={i % 3 ? 11 : 16} rx={2} fill="#3A3230" transform={`rotate(${i * 30} 100 102)`} />)}
    <g transform={`rotate(${f * 9 + 60} 100 102)`}><rect x={95} y={62} width={10} height={44} rx={5} fill="#D8322F" /></g>
    <g transform={`rotate(${f * 46} 100 102)`}><rect x={96} y={44} width={8} height={62} rx={4} fill="#2B2523" /></g>
    <circle cx={100} cy={102} r={9} fill="#2B2523" />
    <ellipse cx={62} cy={34} rx={24} ry={9} fill="#fff" opacity={0.35} transform="rotate(-38 62 34)" />
  </svg>
);

/** The star the Money agent's own coin carries, pressed into the metal. */
const CoinStar: React.FC = () => {
  const pt = (rr: number, dx = 0, dy = 0) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? rr * 0.47 : rr; return `${48 + dx + Math.cos(a) * q},${51 + dy + Math.sin(a) * q}`; }).join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <g strokeLinejoin="round" strokeWidth={4}><polygon points={pt(22, 0.9, 1.1)} fill="#FFF0B0" stroke="#FFF0B0" /><polygon points={pt(22, -0.5, -0.6)} fill="#B9801C" stroke="#B9801C" /><polygon points={pt(21.6, 0.3, 0.4)} fill="#DBA636" stroke="#DBA636" /></g>
    </svg>
  );
};

const Flood: React.FC<{ t: number; from: { x: number; y: number; w: number; h: number }; color: string; way?: number }> = ({ t, from, color, way = 1 }) => t <= 0 ? null : (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <path fill={color} d={bentRect(mix(from.x, W / 2, t), mix(from.y, H / 2, t), mix(from.w, W * 1.14, t), mix(from.h, H * 1.34, t), mix(from.h / 2, 60, t), Math.sin(t * Math.PI) * 130, Math.sin(t * Math.PI) * -90 * way)} />
  </svg>
);

const Pointer: React.FC<{ x: number; y: number; press: number; o: number }> = ({ x, y, press, o }) => (
  <svg width={72} height={72} viewBox="0 0 32 32" style={{ position: "absolute", zIndex: 3, left: x - 11, top: y - 8, opacity: o, transform: `scale(${1 - press * 0.18})`, transformOrigin: "11px 8px", filter: "drop-shadow(0 5px 9px rgba(0,0,0,.28))" }}>
    <path d="M5 3.5 26 14.2 16.6 16.9 12.2 26Z" fill={INK} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);
const tapAt = (f: number, n: number) => k(f, n - 4, n - 1) * (1 - k(f, n, n + 5));

/** One answer: the agent looks, a word with a thing for a letter, the thing flips into the real card, the agent holds it up. */
const Answer: React.FC<{ t: number; b: BeatSpec }> = ({ t, b }) => {
  const GO = 23, HELD = 33;
  const side = b.right ? 1 : -1, tx = b.right ? 575 : b.room ? 1345 : 1372;
  const L = useMemo(() => {
    const ratio = b.obj.w / b.obj.h, wide = (s: number) => Math.max(...b.lines.map((l) => layoutLine(l, s, 0, b.tall * s * ratio + 0.03 * s).width));
    const size = Math.min(b.lines.length > 1 ? 262 : 370, ((b.room ?? 930) / wide(100)) * 100), objH = b.tall * size, gapW = objH * ratio + 0.03 * size, lead = size * 1.02;
    const first = H / 2 + size * 0.3 - ((b.lines.length - 1) * lead) / 2;
    const rows = b.lines.map((l, i) => ({ line: layoutLine(l, size, tx, gapW), base: first + i * lead, has: l.includes("_") })), row = rows.find((r) => r.has)!;
    return { size, objH, rows, x: row.line.gap, y: b.onBase ? row.base - objH / 2 + size * 0.02 : row.base - size * 0.273, w: objH * ratio };
  }, [b, tx]);
  const cardH = (b.card.h / b.card.w) * b.card.show, hold = { x: W / 2, y: 46 + cardH / 2 };

  // the agent that is looking
  const inn = k(t, 1, 11, POP), off = k(t, GO - 1, GO + 7, DROP), lw = b.look.w * b.look.scale, lh = b.look.h * b.look.scale;
  const lookX = b.right ? 1530 : 372, lift = Math.sin(t / 4.2) * 7;
  // the thing: lands in the line, then flips into the card
  const land = k(t, 8, 15, POP), q = k(t, GO, HELD, CARRY), flip = q * 180, arc = Math.sin(q * Math.PI) * -70;
  const x = mix(L.x, hold.x, q), y = mix(L.y, hold.y, q) + arc;
  // the agent that found it: jumps, meets the card, bounces
  const up = k(t, GO + 3, HELD + 1, Easing.bezier(0.2, 0.9, 0.3, 1)), s = t - HELD, hit = s > 0 ? Math.exp(-s / 5) * Math.cos(s * 0.75) : 0;
  const hop = s > 0 ? -Math.abs(Math.sin(s / 5.2)) * 15 : 0, tilt = s > 0 ? Math.sin(s / 5.2) * 1.3 : 0;
  const hw = b.hold.w * b.hold.scale, hh = b.hold.h * b.hold.scale, top = 46 + cardH - b.hold.under;
  return (
    <>
      {t < GO + 8 && t >= 1 && (
        <Img src={staticFile(`${D}${b.team}-${b.team === "campus" ? "mid" : "checking"}.png`)} style={{ position: "absolute", left: lookX - lw / 2 + side * (1 - inn) * 900, top: b.look.dy + lift + off * 1100, width: lw, height: lh, maxWidth: "none", transformOrigin: "50% 90%", transform: `rotate(${(side * (1 - inn) * 9 + Math.sin(t / 6) * 1.2).toFixed(2)}deg)` }} />
      )}
      {L.rows.map((r, i) => <CarryLine key={i} f={t} line={r.line} size={L.size} base={r.base} at={3 + i * 2} out={GO - 1} ink={INK} every={2} spread={150} />)}
      {t >= GO + 3 && (
        <Img src={staticFile(`${D}${b.team}-found.png`)} style={{ position: "absolute", zIndex: b.hold.front ? 2 : 0, left: W / 2 - hw / 2 + (b.hold.dx ?? 0), top: mix(H + 80, top, up) + hop, width: hw, height: hh, maxWidth: "none", transformOrigin: "50% 60%", transform: `rotate(${tilt.toFixed(2)}deg) scale(${(1 + hit * 0.045).toFixed(4)}, ${(1 - hit * 0.06).toFixed(4)})` }} />
      )}
      {t >= 8 && q < 0.5 && (
        <div style={{ position: "absolute", left: x - L.w / 2, top: y - L.objH / 2, width: L.w, height: L.objH, transform: `perspective(1500px) translateY(${(-(1 - land) * 420).toFixed(1)}px) rotateY(${flip.toFixed(1)}deg) rotate(${((1 - land) * -160 + (t > 15 && q === 0 ? Math.sin((t - 15) / 2.6) * (b.onBase ? 1.6 : 4) : 0)).toFixed(1)}deg) scale(${(mix(1, 1.9, q * 2) * Math.max(0.01, land)).toFixed(3)})`, filter: "drop-shadow(0 14px 18px rgba(40,16,10,.22))" }}>
          {b.obj.kind === "clock" ? <Clock size={L.objH} f={t} /> : <Img src={staticFile(D + b.obj.src)} style={{ width: "100%", height: "100%", display: "block" }} />}
          {b.team === "money" && <CoinStar />}
        </div>
      )}
      {q >= 0.5 && (
        <div style={{ position: "absolute", zIndex: 1, left: x - b.card.show / 2, top: y - cardH / 2 + hop, width: b.card.show, height: cardH, transform: `perspective(1900px) rotateY(${(flip - 180).toFixed(1)}deg) rotate(${(-1.2 + tilt).toFixed(2)}deg) scale(${(mix(0.35, 1, (q - 0.5) * 2) * (1 + hit * 0.02)).toFixed(3)})`, filter: "drop-shadow(0 34px 46px rgba(50,16,12,.26))" }}>
          {(() => { const z = b.card.show / b.card.w, i = b.card.inset ?? 0; return (
            <div style={{ position: "absolute", inset: i * z, borderRadius: b.card.r * z * 0.92, overflow: "hidden", background: b.card.after ? undefined : "#fff" }}>
              <Img src={staticFile(D + b.card.src)} style={{ position: "absolute", left: -i * z, top: -i * z, width: b.card.show, height: cardH, maxWidth: "none" }} />
            </div>); })()}
        </div>
      )}
    </>
  );
};

/* ---------------------------------------------------------------- the map */
const css = (p: P[]): P[] => p.map(([x, y]) => [x * 3, y * 3]);
const MAP = {
  src: D + "g-map.jpg", w: 4320, h: 2700, cross: [3318, 1302] as P, end: 1920 / 3672, left: 648, top: 354,
  // the red walk, McKeldin to Van Munching, and Campus Dr into Preinkert Dr, both top to bottom, with the point where they cross
  walk: { w: 15, at: 9, line: css([[1256, 290], [1209, 279], [1199, 284], [1187, 340], [1175, 348], [1211, 380], [1156, 367], [1151, 385], [1127, 385], [1106, 434], [1097, 440], [1096, 460], [1086, 494], [1084, 524], [1062, 521], [1028, 534], [1009, 534], [895, 510], [846, 632]]) },
  street: { w: 54, at: 8, line: css([[1040, 170], [1012, 205], [990, 250], [980, 300], [985, 330], [1005, 360], [1050, 395], [1085, 420], [1106, 434], [1140, 460], [1175, 500], [1195, 540], [1203, 580], [1198, 620], [1200, 690], [1212, 760], [1206, 900], [1200, 1020]]) },
};
const BAR = { x: W / 2, y: 1240, w: 900, h: 108 };

const Where: React.FC<{ f: number }> = ({ f }) => {
  const S = 228, base = 430, line = useMemo(() => layoutLine("E_actly where.", S, 880, widthOf("x", S)), []);
  const peek = k(f, LCA.where + 1, LCA.where + 11, POP), duck = k(f, LCA.map + 6, LCA.map + 16, DROP);
  const xc: P = [line.gap, base - S * 0.273], at = LCA.where + 2;
  const mid = k(f, LCA.out + 3, LCA.grow + 5, CARRY), run = k(f, LCA.grow + 3, LCA.map + 10, Easing.bezier(0.55, 0, 0.2, 1)), pull = k(f, LCA.map - 5, LCA.settle, Easing.bezier(0.45, 0, 0.1, 1));
  const cam = { s: mix(2.1, MAP.end, pull), x: mix(W / 2, (MAP.cross[0] - MAP.left) * MAP.end, pull), y: mix(H / 2, (MAP.cross[1] - MAP.top) * MAP.end, pull) };
  const scr = (p: P): P => [cam.x + (p[0] - MAP.cross[0]) * cam.s, cam.y + (p[1] - MAP.cross[1]) * cam.s];
  const c: P = [mix(xc[0], W / 2, mid), mix(xc[1], H / 2, mid)], lift = 1 + k(f, LCA.grow - 3, LCA.map - 2, SWING) * 2.6, hx = S * 0.196 * lift, hy = S * 0.273 * lift, sw = S * 0.186 * lift;
  const tint = k(f, LCA.map - 2, LCA.map + 12, SWING), place = k(f, LCA.map, LCA.map + 16, SWING), gone = k(f, LCA.map + 11, LCA.map + 24, SWING), inK = k(f, at, at + 8);
  const to = (c: number[]) => `rgb(${[23, 17, 15].map((a, i) => Math.round(mix(a, c[i], tint))).join(",")})`;
  return (
    <>
      {f >= LCA.map && <Img src={staticFile(MAP.src)} style={{ position: "absolute", left: 0, top: 0, width: MAP.w, height: MAP.h, maxWidth: "none", transformOrigin: "0 0", transform: `translate(${cam.x - MAP.cross[0] * cam.s}px, ${cam.y - MAP.cross[1] * cam.s}px) scale(${cam.s})`, opacity: place, filter: place < 1 ? `blur(${((1 - place) * 14) / cam.s}px)` : undefined }} />}
      <CarryLine f={f} line={line} size={S} base={base} at={at} out={LCA.out} ink={INK} every={3} spread={210} />
      {f >= at && gone < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: Math.min(1, inK * 1.3) * (1 - gone), filter: inK < 1 ? `blur(${(1 - inK) * 16}px)` : undefined, transform: `translateY(${(1 - inK) * S * 0.32}px)` }}>
          <path fill={to([188, 196, 219])} d={strokeToRoad([[c[0] - hx, c[1] - hy], [c[0] + hx, c[1] + hy]], sw, MAP.street.line.map(scr), MAP.street.w * cam.s, run, MAP.street.at)} />
          <path fill={to([217, 32, 46])} d={strokeToRoad([[c[0] + hx, c[1] - hy], [c[0] - hx, c[1] + hy]], sw, MAP.walk.line.map(scr), MAP.walk.w * cam.s, run, MAP.walk.at)} />
        </svg>
      )}
      {duck < 1 && <Img src={staticFile(D + "campus-checking.png")} style={{ position: "absolute", left: 1270, top: 480 + (1 - peek) * 800 + duck * 800 + Math.sin(f / 5) * 6, width: 702, height: 1122, maxWidth: "none", transformOrigin: "50% 80%", transform: `rotate(${(Math.sin(f / 7) * 1.5).toFixed(2)}deg)` }} />}
    </>
  );
};

/* ---------------------------------------------------------------- everyone round the message box */
const CREW = [
  { src: "career-mid.png", w: 795, h: 936, tall: 640, x: 232, foot: 962, d: 3, ph: 0.4 },
  { src: "campus-mid.png", w: 880, h: 1137, tall: 740, x: 1688, foot: 966, d: 2, ph: 2.1 },
  { src: "classes-mid.png", w: 821, h: 1046, tall: 690, x: 588, foot: 946, d: 1, ph: 1.2 },
  { src: "money-mid.png", w: 787, h: 921, tall: 640, x: 1352, foot: 944, d: 7, ph: 3.3 },
  { src: "lead.png", w: 1173, h: 1300, tall: 850, x: 968, foot: 940, d: 0, ph: 4.4 },
];
const ASKBOX = { w: 2200, h: 350, x: 50, y: 50, bw: 2100, bh: 250, r: 100, send: { x: 2020, y: 175, r: 85 } };
const BOX = { w: 1600, x: W / 2, y: 872 }, LETTERS = 26;

const Crew: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const z0 = BOX.w / ASKBOX.bw, grow = start === 0 ? 1 : k(f, start, start + 13, CARRY);
  const w = mix(BAR.w, BOX.w, grow), z = w / ASKBOX.bw, h = ASKBOX.bh * z, x = mix(BAR.x, BOX.x, grow), y = mix(BAR.y, BOX.y, grow), typed = start === 0 ? Math.round(k(f, LCA.type, LCA.type + 25, (t) => t) * LETTERS) : 0;
  const send = { x: BOX.x + (ASKBOX.send.x - ASKBOX.x - ASKBOX.bw / 2) * z0, y: BOX.y }, m = k(f, 24, LCA.send - 3, CARRY);
  return (
    <>
      {CREW.map((c) => {
        const a = start === 0 ? 1 : k(f, start + 5 + c.d * 2, start + 15 + c.d * 2, POP), wd = (c.w / c.h) * c.tall, perk = start === 0 ? Math.sin(k(f, 25 + c.d * 0.6, 36 + c.d * 0.6, (t) => t) * Math.PI) * -58 : 0, b = Math.abs(loopBob(f, 7, c.ph)) * -13 + perk;
        return (
          <React.Fragment key={c.src}>
            <div style={{ position: "absolute", left: c.x - wd * 0.34, top: c.foot - 26, width: wd * 0.68, height: 50, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(70,30,20,.30), rgba(70,30,20,0))", opacity: Math.min(1, a) }} />
            <Img src={staticFile(D + c.src)} style={{ position: "absolute", left: c.x - wd / 2, top: c.foot - c.tall + (1 - a) * 1000 + b, width: wd, height: c.tall, maxWidth: "none", transformOrigin: "50% 100%", transform: `rotate(${(loopBob(f, 4, c.ph) * 1.3).toFixed(2)}deg)` }} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: ASKBOX.r * z, overflow: "hidden", background: "#fff", boxShadow: "0 30px 70px rgba(80,24,18,.28), 0 0 0 5px rgba(217,32,46,.14)" }}>
        <Img src={staticFile(`${D}want-${String(typed).padStart(2, "0")}.png`)} style={{ position: "absolute", left: -ASKBOX.x * z, top: -ASKBOX.y * z, width: ASKBOX.w * z, height: ASKBOX.h * z, maxWidth: "none" }} />
      </div>
      {start === 0 && f > 24 && <Pointer x={mix(1500, send.x, m)} y={mix(1060, send.y, m)} press={tapAt(f, LCA.send)} o={Math.min(1, m * 4)} />}
    </>
  );
};

/* ---------------------------------------------------------------- the catch, the fix and the win, all on the real week */
// the calendar capture: page px, four image px to one, cropped at (505, 130)
const CAL = { x: 505, y: 130, w: 925, h: 830, tue: 871.9 - 60.8, wed: 933.7, bw: 121.6, exam: { y: 417.5, h: 66 }, visit: { y: 809.5, h: 80 } };
const PANEL = { x: 770, y: 54, w: 1104, h: 972 };

const Block: React.FC<{ src: string; w: number; h: number; ih: number }> = ({ src, w, h, ih }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.062, overflow: "hidden", boxShadow: "0 10px 26px rgba(20,20,50,.28)" }}>
    <Img src={staticFile(D + src)} style={{ position: "absolute", left: -w * 0.029, top: -h * 0.03, width: w * 1.056, height: ((w * 1.056) / 484) * ih, maxWidth: "none" }} />
  </div>
);

const Week: React.FC<{ f: number }> = ({ f }) => {
  const S = LCA, say = (lines: string[], size: number, x: number, first: number) => lines.map((l, i) => ({ line: layoutLine(l, size, x, l.includes("_") ? size * 0.81 : 0), base: first + i * size * 1.02 }));
  const W1 = useMemo(() => say(["But your", "midterm’s", "that day."], 140, 388, 262), []), W2 = useMemo(() => say(["It", "m_ved."], 176, 388, 420), []), W3 = useMemo(() => say(["You’re", "going."], 200, 388, 280), []);
  const come = k(f, S.clash + 1, S.clash + 12, POP), push = k(f, S.moved + 12, S.moved + 24, CARRY), wide = k(f, S.going - 2, S.going + 14, CARRY), land = k(f, S.going + 8, S.going + 20, CARRY);
  // the camera on the week: Tuesday and Wednesday with their dates, then the whole week
  const near = k(f, S.going + 23, S.going + 41, CARRY); // the ticket has landed: go in on it
  const z = mix(mix(2.66, 1.297, wide) * (1 + 0.02 * k(f, S.clash + 12, S.moved, (t) => t) * (1 - wide)), 2.7, near), cx = mix(mix(934, 934, wide), 994, near), cy = mix(mix(309, 521, wide), 800, near);
  const at = (x: number, y: number) => ({ x: PANEL.w / 2 + (x - cx) * z, y: PANEL.h / 2 + (y - cy) * z });
  const jolt = f >= S.moved + 12 ? Math.exp(-(f - S.moved - 12) / 4) * Math.sin((f - S.moved - 12) * 1.4) * 5 : 0;
  const exam = at(mix(CAL.wed, CAL.tue, push), CAL.exam.y), slot = at(CAL.wed, CAL.visit.y), pulse = 1 + Math.sin(k(f, S.clash + 12, S.clash + 34, (t) => t) * Math.PI * 3) * 0.035 * (f < S.moved ? 1 : 0);
  // Classes runs in from the right and shoves
  const run = k(f, S.moved + 1, S.moved + 12, Easing.bezier(0.3, 0, 0.7, 1)), leave = k(f, S.going - 7, S.going + 2, DROP);
  const shove = { x: PANEL.x + exam.x + CAL.bw * z * 0.97 + (1 - run) * 900, y: PANEL.y + exam.y - 300 };
  // the find: the clock flips into the real card, over the words
  const GO = S.moved + 24, q = k(f, GO, GO + 10, CARRY), clockAt = { x: W2[1].line.gap, y: W2[1].base - 176 * 0.273 }, size = 176 * 0.8, land2 = k(f, S.moved + 7, S.moved + 14, POP), cw = 640, ch = (660 / 1105) * cw, away = k(f, S.going - 9, S.going - 1, DROP);
  // the ticket goes into its slot on Wednesday
  const tw = mix(360, CAL.bw * z, land), th = mix((1548 / 1008) * 360, CAL.visit.h * z, land), tk = { x: mix(392, PANEL.x + slot.x + (CAL.bw * z) / 2, land), y: mix(800, PANEL.y + slot.y + (CAL.visit.h * z) / 2, land) + Math.sin(land * Math.PI) * 40 };
  const ring = k(f, S.going + 20, S.going + 34);
  return (
    <>
      <div style={{ position: "absolute", left: PANEL.x + (1 - come) * 1300, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 40, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px rgba(30,30,70,.26)", transform: `rotate(${((1 - come) * 5).toFixed(2)}deg) translateX(${jolt.toFixed(1)}px)` }}>
        <Img src={staticFile(D + "g-cal-empty.jpg")} style={{ position: "absolute", left: at(CAL.x, 0).x, top: at(0, CAL.y).y, width: CAL.w * z, height: CAL.h * z, maxWidth: "none" }} />
        <div style={{ position: "absolute", left: exam.x, top: exam.y, width: CAL.bw * z * 0.95, height: CAL.exam.h * z, transform: `scale(${pulse.toFixed(3)}) rotate(${(Math.sin(push * Math.PI) * -5).toFixed(2)}deg)` }}><Block src="g-block-midterm.png" w={CAL.bw * z * 0.95} h={CAL.exam.h * z} ih={268} /></div>
        {land >= 1 && <div style={{ position: "absolute", left: slot.x, top: slot.y, width: CAL.bw * z * 0.95, height: CAL.visit.h * z, transform: `scale(${(1 + 0.22 * Math.exp(-(f - S.going - 20) / 4)).toFixed(3)})` }}><Block src="g-block-goldman.png" w={CAL.bw * z * 0.95} h={CAL.visit.h * z} ih={324} /></div>}
        {ring > 0 && ring < 1 && <div style={{ position: "absolute", left: slot.x - 60 * ring, top: slot.y - 60 * ring, width: CAL.bw * z * 0.95 + 120 * ring, height: CAL.visit.h * z + 120 * ring, borderRadius: 20 + 50 * ring, border: `${mix(12, 1, ring)}px solid rgba(28,60,130,${1 - ring})` }} />}
      </div>
      {W1.map((r, i) => <CarryLine key={i} f={f} line={r.line} size={140} base={r.base} at={S.clash + 4 + i * 4} out={S.moved - 1} ink={INK} every={2} spread={80} />)}
      {W2.map((r, i) => <CarryLine key={i} f={f} line={r.line} size={176} base={r.base} at={S.moved + 4 + i * 2} out={GO - 1} ink={INK} every={2} spread={80} />)}
      {W3.map((r, i) => <CarryLine key={i} f={f} line={r.line} size={200} base={r.base} at={S.going + 5 + i * 4} out={S.where + 30} ink={INK} every={2} />)}
      {/* the catch: Career and Campus sink */}
      {f < S.moved + 12 && [{ src: "career-mid.png", w: 795, h: 936, x: 190, s: 0.56, d: 0, eyes: 918 }, { src: "campus-mid.png", w: 880, h: 1137, x: 545, s: 0.55, d: 4, eyes: 780 }].map((a) => {
        const up = k(f, S.clash + 5 + a.d, S.clash + 14 + a.d, POP), sink = k(f, S.clash + 17 + a.d, S.clash + 30 + a.d, SWING), out = k(f, S.moved, S.moved + 9, DROP);
        return <Img key={a.src} src={staticFile(D + a.src)} style={{ position: "absolute", left: a.x - (a.w * a.s) / 2, top: mix(640, a.eyes, sink) + (1 - up) * 500 + out * 400, width: a.w * a.s, height: a.h * a.s, maxWidth: "none", transformOrigin: "50% 20%", transform: `rotate(${(sink * (a.d ? -2.5 : 2.5)).toFixed(2)}deg)` }} />;
      })}
      {f >= S.moved && leave < 1 && <Img src={staticFile(D + "classes-checking.png")} style={{ position: "absolute", left: shove.x + leave * 200, top: shove.y - 60 + leave * 900 - (push >= 1 ? Math.abs(Math.sin((f - S.moved - 24) / 4.6)) * 18 : Math.abs(Math.sin(f / 1.7)) * 16), width: 768 * 0.68, height: 1023 * 0.68, maxWidth: "none", transformOrigin: "40% 100%", transform: `rotate(${(-12 * Math.sin(Math.min(1, (run + push) / 2) * Math.PI)).toFixed(2)}deg)` }} />}
      {f >= S.moved + 7 && q < 0.5 && <div style={{ position: "absolute", left: mix(clockAt.x, 392, q) - size / 2, top: mix(clockAt.y, 520, q) - size / 2 - (1 - land2) * 380, width: size, height: size, transform: `perspective(1500px) rotateY(${q * 180}deg) scale(${(mix(1, 1.8, q * 2) * Math.max(0.01, land2)).toFixed(3)})`, filter: "drop-shadow(0 14px 18px rgba(20,30,70,.24))" }}><Clock size={size} f={(f - S.moved) * 1.5} /></div>}
      {q >= 0.5 && away < 1 && <div style={{ position: "absolute", left: mix(clockAt.x, 392, q) - cw / 2, top: mix(clockAt.y, 520, q) - ch / 2 + away * 900, width: cw, height: ch, transform: `perspective(1700px) rotateY(${q * 180 - 180}deg) rotate(-2deg) scale(${mix(0.4, 1, (q - 0.5) * 2)})`, filter: "drop-shadow(0 30px 42px rgba(20,30,70,.28))" }}>
        <div style={{ position: "absolute", inset: 3, borderRadius: 46, overflow: "hidden", background: "#fff" }}><Img src={staticFile(D + "r-classes-open.png")} style={{ position: "absolute", left: -3, top: -3, width: cw, height: ch, maxWidth: "none" }} /></div>
      </div>}
      {/* the win: Campus is back up, the ticket drops into Wednesday */}
      {f >= S.going - 1 && <Img src={staticFile(D + "campus-found.png")} style={{ position: "absolute", left: 392 - 737 * 0.35, top: mix(1120, 606, k(f, S.going + 14, S.going + 24, POP)) - Math.abs(Math.sin(f / 4.4)) * 16, width: 737 * 0.7, height: 1158 * 0.7, maxWidth: "none" }} />}
      {f >= S.going - 2 && land < 1 && <div style={{ position: "absolute", left: tk.x - tw / 2, top: tk.y - th / 2 + (1 - k(f, S.going - 2, S.going + 7, POP)) * 800, width: tw, height: th, borderRadius: 26, overflow: "hidden", transform: `rotate(${((1 - land) * -5).toFixed(1)}deg)`, filter: "drop-shadow(0 24px 34px rgba(60,10,20,.34))" }}>
        <Img src={staticFile(D + "g-ticket.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 1 - k(land, 0.72, 0.98, (t) => t) }} />
        <div style={{ position: "absolute", inset: 0, opacity: k(land, 0.6, 0.92, (t) => t) }}><Block src="g-block-goldman.png" w={tw} h={th} ih={324} /></div>
      </div>}
    </>
  );
};

export const LetterCarryAgents: React.FC = () => {
  const f = useCurrentFrame(), ready = useInter(), S = LCA;
  if (!ready) return null;
  const sendAt = { x: BOX.x + (ASKBOX.send.x - ASKBOX.x - ASKBOX.bw / 2) * (BOX.w / ASKBOX.bw), y: BOX.y, w: 130, h: 130 };
  // each new ground grows out of something on screen: the send button, the match tag, the ticket's date, the clock, the block that lands, the pin at the end of the walk
  const G = (at: number, from: { x: number; y: number; w: number; h: number }, color: string, way = 1) => (f >= at - 5 ? <Flood t={k(f, at - 5, at + 7, FLOOD)} from={from} color={color} way={way} /> : null);
  const layer = (from: number, till: number, el: React.ReactNode) => (f >= from && f < till + 8 ? <AbsoluteFill style={{ isolation: "isolate" }}>{el}</AbsoluteFill> : null);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {f < S.job + 8 && <Crew f={f} start={0} />}
      {f < S.visit + 8 && G(S.job, sendAt, JOB.ground)}{layer(S.job, S.visit, <Answer t={f - S.job} b={JOB} />)}
      {f < S.clash + 8 && G(S.visit, { x: 700, y: 120, w: 170, h: 40 }, VISIT.ground, -1)}{layer(S.visit, S.clash, <Answer t={f - S.visit} b={VISIT} />)}
      {f < S.moved + 8 && G(S.clash, { x: 800, y: 420, w: 90, h: 70 }, "#CDD1DA")}
      {f < S.going + 8 && G(S.moved, { x: 392, y: 520, w: 120, h: 120 }, "#C9DCFB", -1)}
      {f < S.where + 8 && G(S.going, { x: 392, y: 520, w: 300, h: 120 }, "#C4E9D2")}
      {layer(S.clash, S.where, <Week f={f} />)}
      {f >= S.where - 5 && f < S.money + 8 && <>{G(S.where, { x: 1322, y: 620, w: 320, h: 216 }, PAPER)}{f >= S.where && <Where f={f} />}</>}
      {f < S.back + 12 && G(S.money, { x: 910, y: 823, w: 40, h: 40 }, MONEY.ground, -1)}{layer(S.money, S.back, <Answer t={f - S.money} b={MONEY} />)}
      {f >= S.back - 5 && <>{G(S.back, { x: 960, y: 300, w: 400, h: 120 }, PAPER)}{f >= S.back && <Crew f={f} start={S.back} />}</>}
    </AbsoluteFill>
  );
};
