/**
 * Letter carry, the agents version (2026-12-24). Jacob on the first one: "a little too slow, and it's just words there."
 * So: a student asks "What am I missing?", and each agent answers with a word, a thing and a real CampusAI card. The thing
 * stands in as a letter, then flips into the card, and the agent jumps up holding it.
 *   Career  magnifying glass, the o of "job"      -> a real job match
 *   Money   gold coin, the o of "Money"           -> "2 scholarships that fit you"
 *   Classes clock, the o of "moved"               -> "Your midterm moved to next Tuesday"
 *   Campus  party hat, the A of "A good event"    -> the real event ticket, added to the calendar
 *   then the x of "Exactly where." runs out into the streets of the real map, and the map's message bar brings everyone back
 * Rules it keeps: something from CampusAI on screen in every frame, no word on its own for more than half a second, a new
 * thing about once a second. Loops. No sound yet.
 * Agents: the approved poses (CampusAI/design/agents), recut by films/letter-carry/cut-agents.py. Cards: captured from
 * campusai-demo by capture/letter-carry-cards.mjs. The clock is ours, drawn in code after the Classes agent's own.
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
const BEAT = 56, ASK = 38;
export const LCA = { type: 2, send: 32, beats: [ASK, ASK + BEAT, ASK + BEAT * 2, ASK + BEAT * 3], where: ASK + BEAT * 4, out: 281, grow: 287, map: 299, settle: 331, back: 362, end: 396 } as const;

type Obj = { kind: "img"; src: string; w: number; h: number } | { kind: "clock"; w: number; h: number };
type BeatSpec = {
  team: "career" | "money" | "classes" | "campus"; ground: string; lines: string[]; right: boolean;
  look: { w: number; h: number; scale: number; dy: number }; hold: { w: number; h: number; scale: number; under: number; front?: boolean; dx?: number };
  obj: Obj; tall: number; onBase?: boolean; card: { src: string; after?: string; w: number; h: number; r: number; show: number; inset?: number };
};
const BEATS: BeatSpec[] = [
  { team: "career", ground: "#FAD4CF", lines: ["A j_b."], right: true, look: { w: 726, h: 936, scale: 1.24, dy: 96 }, hold: { w: 634, h: 1018, scale: 1.12, under: 138 },
    obj: { kind: "img", src: "o-lens.png", w: 255, h: 263 }, tall: 0.74, card: { src: "r-job.png", w: 1308, h: 588, r: 13 * 3, show: 1160 } },
  { team: "money", ground: "#FCE0A2", lines: ["M_ney."], right: false, look: { w: 699, h: 920, scale: 1.24, dy: 100 }, hold: { w: 623, h: 1117, scale: 1.12, under: 304 },
    obj: { kind: "img", src: "o-coin.png", w: 294, h: 302 }, tall: 0.72, card: { src: "r-money-open.png", w: 1105, h: 570, r: 90, show: 930, inset: 5 } },
  { team: "classes", ground: "#C9DCFB", lines: ["A m_ved", "midterm."], right: true, look: { w: 768, h: 1023, scale: 1.14, dy: 60 }, hold: { w: 771, h: 1010, scale: 1.12, under: 44, front: true },
    obj: { kind: "clock", w: 200, h: 200 }, tall: 0.78, card: { src: "r-classes-open.png", w: 1105, h: 660, r: 90, show: 900, inset: 5 } },
  { team: "campus", ground: "#C4E9D2", lines: ["_ good", "event."], right: false, look: { w: 880, h: 1137, scale: 1.08, dy: 40 }, hold: { w: 737, h: 1158, scale: 1.08, under: 322, dx: -70 },
    obj: { kind: "img", src: "a-hat.png", w: 235, h: 300 }, tall: 1.02, onBase: true, card: { src: "r-event.png", after: "r-event-added.png", w: 1180, h: 950, r: 90, show: 790 } },
];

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
const Answer: React.FC<{ f: number; b: BeatSpec; n: number }> = ({ f, b, n }) => {
  const t = f - LCA.beats[n], GO = 23, HELD = 33;
  const side = b.right ? 1 : -1, tx = b.right ? 575 : 1372;
  const L = useMemo(() => {
    const ratio = b.obj.w / b.obj.h, wide = (s: number) => Math.max(...b.lines.map((l) => layoutLine(l, s, 0, b.tall * s * ratio + 0.03 * s).width));
    const size = Math.min(b.lines.length > 1 ? 262 : 370, (930 / wide(100)) * 100), objH = b.tall * size, gapW = objH * ratio + 0.03 * size, lead = size * 1.02;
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
  const added = b.card.after ? t >= 45 : false;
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
              <Img src={staticFile(D + (added ? b.card.after! : b.card.src))} style={{ position: "absolute", left: -i * z, top: -i * z, width: b.card.show, height: cardH, maxWidth: "none" }} />
            </div>); })()}
        </div>
      )}
      {b.card.after && t > 36 && (() => { const m = k(t, 36, 43, CARRY), z = b.card.show / b.card.w, bx = hold.x + (828 - b.card.w / 2) * z, by = hold.y + (848 - b.card.h / 2) * z; return <Pointer x={mix(1560, bx, m)} y={mix(900, by, m)} press={tapAt(t, 45)} o={Math.min(1, m * 4) * (1 - k(t, 51, 55))} />; })()}
    </>
  );
};

/* ---------------------------------------------------------------- the map */
const local = (p: P[]): P[] => p.map(([x, y]) => [x + 1700, y + 1400]);
const MAP = {
  src: D + "map.jpg", w: 3000, h: 3000, cross: [2297, 1800] as P, end: 0.64, top: 1262,
  rise: { w: 78, line: local([[1400, -270], [1000, 45], [850, 180], [740, 275], [600, 395], [440, 505], [250, 640], [0, 830], [-600, 1290]]) },
  fall: { w: 48, line: local([[-700, 300], [-300, 335], [0, 352], [180, 346], [330, 352], [470, 376], [590, 412], [690, 470], [760, 530], [810, 600], [850, 680], [885, 780], [900, 900], [895, 1010], [880, 1300]]) },
};
const BAR = { x: 954, y: 1020, w: 1300, h: 108 }; // the map's own message bar in the closing frame

const Where: React.FC<{ f: number }> = ({ f }) => {
  const S = 228, base = 430, line = useMemo(() => layoutLine("E_actly where.", S, 880, widthOf("x", S)), []);
  const peek = k(f, LCA.where + 1, LCA.where + 11, POP), duck = k(f, LCA.map + 6, LCA.map + 16, DROP);
  const xc: P = [line.gap, base - S * 0.273], at = LCA.where + 2;
  const mid = k(f, LCA.out + 3, LCA.grow + 5, CARRY), run = k(f, LCA.grow + 3, LCA.map + 10, Easing.bezier(0.55, 0, 0.2, 1)), pull = k(f, LCA.map - 5, LCA.settle, Easing.bezier(0.45, 0, 0.1, 1));
  const cam = { s: mix(2.1, MAP.end, pull), x: mix(W / 2, MAP.cross[0] * MAP.end, pull), y: mix(H / 2, (MAP.cross[1] - MAP.top) * MAP.end, pull) };
  const scr = (p: P): P => [cam.x + (p[0] - MAP.cross[0]) * cam.s, cam.y + (p[1] - MAP.cross[1]) * cam.s];
  const c: P = [mix(xc[0], W / 2, mid), mix(xc[1], H / 2, mid)], lift = 1 + k(f, LCA.grow - 3, LCA.map - 2, SWING) * 2.6, hx = S * 0.196 * lift, hy = S * 0.273 * lift, sw = S * 0.186 * lift;
  const tint = k(f, LCA.map - 2, LCA.map + 12, SWING), place = k(f, LCA.map, LCA.map + 16, SWING), gone = k(f, LCA.map + 11, LCA.map + 24, SWING), inK = k(f, at, at + 8);
  const color = `rgb(${[[23, 190], [17, 197], [15, 216]].map(([a, b]) => Math.round(mix(a, b, tint))).join(",")})`;
  return (
    <>
      {f >= LCA.map && <Img src={staticFile(MAP.src)} style={{ position: "absolute", left: 0, top: 0, width: MAP.w, height: MAP.h, maxWidth: "none", transformOrigin: "0 0", transform: `translate(${cam.x - MAP.cross[0] * cam.s}px, ${cam.y - MAP.cross[1] * cam.s}px) scale(${cam.s})`, opacity: place, filter: place < 1 ? `blur(${((1 - place) * 14) / cam.s}px)` : undefined }} />}
      <CarryLine f={f} line={line} size={S} base={base} at={at} out={LCA.out} ink={INK} every={3} spread={210} />
      {f >= at && gone < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: Math.min(1, inK * 1.3) * (1 - gone), filter: inK < 1 ? `blur(${(1 - inK) * 16}px)` : undefined, transform: `translateY(${(1 - inK) * S * 0.32}px)` }}>
          <path fill={color} d={strokeToRoad([[c[0] - hx, c[1] - hy], [c[0] + hx, c[1] + hy]], sw, MAP.fall.line.map(scr), MAP.fall.w * cam.s, run)} />
          <path fill={color} d={strokeToRoad([[c[0] + hx, c[1] - hy], [c[0] - hx, c[1] + hy]], sw, MAP.rise.line.map(scr), MAP.rise.w * cam.s, run)} />
        </svg>
      )}
      {duck < 1 && <Img src={staticFile(D + "campus-checking.png")} style={{ position: "absolute", left: 1270, top: 480 + (1 - peek) * 800 + duck * 800 + Math.sin(f / 5) * 6, width: 702, height: 1122, maxWidth: "none", transformOrigin: "50% 80%", transform: `rotate(${(Math.sin(f / 7) * 1.5).toFixed(2)}deg)` }} />}
    </>
  );
};

/* ---------------------------------------------------------------- everyone round the message box */
const CREW = [
  { src: "career-mid.png", w: 795, h: 936, tall: 640, x: 232, foot: 962, d: 3, ph: 0.4 },
  { src: "campus-mid.png", w: 880, h: 1137, tall: 740, x: 1688, foot: 966, d: 5, ph: 2.1 },
  { src: "classes-mid.png", w: 821, h: 1046, tall: 690, x: 588, foot: 946, d: 1, ph: 1.2 },
  { src: "money-mid.png", w: 787, h: 921, tall: 640, x: 1352, foot: 944, d: 2, ph: 3.3 },
  { src: "lead.png", w: 1173, h: 1300, tall: 850, x: 968, foot: 940, d: 0, ph: 4.4 },
];
const ASKBOX = { w: 1850, h: 350, x: 50, y: 50, bw: 1750, bh: 250, r: 100, send: { x: 1670, y: 175, r: 85 } };
const BOX = { w: 1440, x: W / 2, y: 872 };

const Crew: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const z0 = BOX.w / ASKBOX.bw, grow = start === 0 ? 1 : k(f, start, start + 13, CARRY);
  const w = mix(BAR.w, BOX.w, grow), z = w / ASKBOX.bw, h = ASKBOX.bh * z, x = mix(BAR.x, BOX.x, grow), y = mix(BAR.y, BOX.y, grow), typed = start === 0 ? Math.round(k(f, LCA.type, LCA.type + 18, (t) => t) * 18) : 0;
  const send = { x: BOX.x + (ASKBOX.send.x - ASKBOX.x - ASKBOX.bw / 2) * z0, y: BOX.y }, m = k(f, 19, LCA.send - 3, CARRY);
  return (
    <>
      {CREW.map((c) => {
        const a = start === 0 ? 1 : k(f, start + 5 + c.d * 2, start + 15 + c.d * 2, POP), wd = (c.w / c.h) * c.tall, b = Math.abs(loopBob(f, 7, c.ph)) * -13;
        return (
          <React.Fragment key={c.src}>
            <div style={{ position: "absolute", left: c.x - wd * 0.34, top: c.foot - 26, width: wd * 0.68, height: 50, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(70,30,20,.30), rgba(70,30,20,0))", opacity: Math.min(1, a) }} />
            <Img src={staticFile(D + c.src)} style={{ position: "absolute", left: c.x - wd / 2, top: c.foot - c.tall + (1 - a) * 1000 + b, width: wd, height: c.tall, maxWidth: "none", transformOrigin: "50% 100%", transform: `rotate(${(loopBob(f, 4, c.ph) * 1.3).toFixed(2)}deg)` }} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: ASKBOX.r * z, overflow: "hidden", background: "#fff", boxShadow: "0 30px 70px rgba(80,24,18,.28), 0 0 0 5px rgba(217,32,46,.14)" }}>
        <Img src={staticFile(`${D}ask-${String(typed).padStart(2, "0")}.png`)} style={{ position: "absolute", left: -ASKBOX.x * z, top: -ASKBOX.y * z, width: ASKBOX.w * z, height: ASKBOX.h * z, maxWidth: "none" }} />
      </div>
      {start === 0 && f > 19 && <Pointer x={mix(1500, send.x, m)} y={mix(1060, send.y, m)} press={tapAt(f, LCA.send)} o={Math.min(1, m * 4)} />}
    </>
  );
};

export const LetterCarryAgents: React.FC = () => {
  const f = useCurrentFrame(), ready = useInter();
  if (!ready) return null;
  const sendAt = { x: BOX.x + (ASKBOX.send.x - ASKBOX.x - ASKBOX.bw / 2) * (BOX.w / ASKBOX.bw), y: BOX.y, w: 140, h: 140 };
  // each new ground grows out of something on the last card: its match tag, its agent, its arrow, its button
  const seeds = [sendAt, { x: 700, y: 120, w: 170, h: 40 }, { x: 610, y: 190, w: 120, h: 120 }, { x: 1300, y: 170, w: 60, h: 60 }, { x: 1100, y: 540, w: 220, h: 60 }];
  const on = (i: number) => k(f, (i < 4 ? LCA.beats[i] : LCA.where) - 5, (i < 4 ? LCA.beats[i] : LCA.where) + 7, FLOOD);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {f < ASK + 8 && <Crew f={f} start={0} />}
      {BEATS.map((b, i) => {
        const from = LCA.beats[i], till = (i < 3 ? LCA.beats[i + 1] : LCA.where) + 8;
        return f >= from - 5 && f < till ? <React.Fragment key={b.team}><Flood t={on(i)} from={seeds[i]} color={b.ground} way={i % 2 ? -1 : 1} />{f >= from && <AbsoluteFill style={{ isolation: "isolate" }}><Answer f={f} b={b} n={i} /></AbsoluteFill>}</React.Fragment> : null;
      })}
      {f >= LCA.where - 5 && f < LCA.back + 12 && <><Flood t={on(4)} from={seeds[4]} color={PAPER} />{f >= LCA.where && <Where f={f} />}</>}
      {f >= LCA.back && <><Flood t={k(f, LCA.back, LCA.back + 11, FLOOD)} from={BAR} color={PAPER} /><Crew f={f} start={LCA.back} /></>}
    </AbsoluteFill>
  );
};
