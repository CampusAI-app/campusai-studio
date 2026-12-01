/**
 * Four small proofs, not posts (Muse pass 2026-12-01, agent 2). Each is one look Jacob liked, put in CampusAI context in
 * 5 to 7 s. Built from the studio's own parts; every product pixel is a real capture already in public/.
 *
 *  ProofDeskGrid-9x16       (XZE Creative desk reel, "I love this look"): our filmed desk plate (monitor bar, glowing
 *                           orb, keyboard) with a 3D world on the screen: a red grid floor flying toward camera, the real
 *                           UMD tool marks orbiting above it, folding into the CampusAI mark. The sent reel was gone from
 *                           Instagram; the room and grid look were read from XZE's sibling desk reel (DgEVPfdIDjL).
 *  ProofKeynotePocket-9x16  (XZE Creative Gemini keynote film, "direction for mobile launch vid"): the same room as a stage,
 *                           one-word keynote beats beside the real mobile app (simulator captures, Nov 26), then
 *                           "Intelligence in your pocket." and "Coming soon." Never shipped, never a date.
 *  ProofConstellation-9x16  (Venkk / AfterMagics Cloudfit teaser, "These all look great"): its black beat (small white line
 *                           icons bursting out from one line into a drifting constellation) cut hard to its white beat
 *                           (real UI cards floating as a loose cluster that re-grids).
 *  ProofPageFlight-9x16     (Yassine's Plume spec trailer, "Love how this looks"): the product laid down as one long tilted
 *                           floor, the camera flying down it page by page, each page's own title standing up out of the
 *                           floor as it passes, ending on the mark.
 *
 *   npx remotion render src/trials/muse-1201-proofs-entry.tsx <id> out/<id>.mp4
 */
import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { ScreenStage, type Quad } from "../kit/effects/ScreenStage";
import { SparkLockup } from "../kit/effects/DeskFlow";
import { TrackIn } from "../kit/effects/TrackIn";
import { Phone3D, PhoneStage, poseAt, type PhonePose } from "../kit/effects/PhoneMove";
import { Bed, IN, Logo, OUT, SWING, Sfx, Shot, k, mix, type Capture } from "../kit/effects/shared";

export const M1201_FPS = 30;
const inter = loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
const RED = "217, 32, 46";
const ACC = "#e0313d";

/* The filmed desk plate, shared with the desk series (post-desk-flow/room.jpg). */
const PLATE = "post-desk-flow/room.jpg";
const SCREEN: Quad = [[-93, 279], [1173, 279], [1173, 967], [-93, 967]];
const SW = 1600;
const SH = 756;

/* ------------------------------------------------------------------ 1. ProofDeskGrid (XZE look) */
export const PDG_FRAMES = 165;
const MARKS = [
  { src: "post-kinso-campusai/marks/canvas.png", name: "ELMS-Canvas" },
  { src: "post-kinso-campusai/marks/testudo.png", name: "Testudo" },
  { src: "post-kinso-campusai/marks/terplink.png", name: "TerpLink" },
  { src: "post-kinso-campusai/marks/planetterp.png", name: "PlanetTerp" },
];

const GridFloor: React.FC<{ f: number; glow: number }> = ({ f, glow }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: SH * 0.42, bottom: 0, perspective: 700, perspectiveOrigin: "50% 0%", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute", left: -SW, width: SW * 3, top: 0, height: 2400, transformOrigin: "50% 0%", transform: "rotateX(74deg)",
        backgroundImage: `linear-gradient(rgba(${RED},${0.75 * glow}) 2px, transparent 2px), linear-gradient(90deg, rgba(${RED},${0.75 * glow}) 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0px ${(f * 5) % 90}px`,
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%)", maskImage: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%)",
      }}
    />
  </div>
);

const DeskGridFilm: React.FC<{ f: number }> = ({ f }) => {
  const open = k(f, 0, 14);
  const fold = k(f, 92, 118, SWING); // the marks fold into the centre
  const cx = SW / 2, cy = SH * 0.4;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 38%, #2a0a0e 0%, #0d0405 60%, #050203 100%)", opacity: open }}>
      {/* horizon glow where the floor meets the dark */}
      <div style={{ position: "absolute", left: 0, right: 0, top: SH * 0.36, height: SH * 0.14, background: `radial-gradient(ellipse 60% 100% at 50% 60%, rgba(${RED},0.45) 0%, rgba(0,0,0,0) 70%)` }} />
      <GridFloor f={f} glow={mix(0.55, 0.9, open)} />
      {MARKS.map((m, i) => {
        const a = (f * 0.028 + (i * Math.PI * 2) / MARKS.length) % (Math.PI * 2);
        const rx = mix(520, 0, fold), ry = mix(120, 0, fold);
        const depth = Math.sin(a); // -1 far, 1 near
        const s = mix(0.72, 1.12, (depth + 1) / 2) * mix(1, 0.25, fold);
        const arrive = k(f, 6 + i * 5, 26 + i * 5);
        const x = cx + Math.cos(a) * rx;
        const y = cy + depth * ry - mix(40, 0, arrive) + Math.sin(f / 11 + i) * 6 * (1 - fold);
        const size = 168;
        return (
          <div key={m.src} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: Math.round(depth * 10) + 20,
            transform: `scale(${s.toFixed(3)})`, opacity: arrive * (1 - k(f, 108, 120)) * mix(0.75, 1, (depth + 1) / 2),
            borderRadius: 38, background: "#f6f3f1", boxShadow: `0 18px 40px rgba(0,0,0,0.55), 0 0 36px rgba(${RED},${0.35 + 0.25 * depth})`,
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(m.src)} style={{ width: 116, height: 116, objectFit: "contain" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 40 }}>
        <SparkLockup f={f} at={112} typeAt={120} homeAt={138} cx={cx} cy={cy + 10} width={640} id="dg" />
      </div>
    </AbsoluteFill>
  );
};

export const ProofDeskGrid: React.FC = () => {
  const f = useCurrentFrame();
  const level = f < 112 ? mix(0.25, 0.55, k(f, 0, 30)) : mix(0.55, 0.85, k(f, 112, 150));
  return (
    <AbsoluteFill>
      <ScreenStage screen={<DeskGridFilm f={f} />} screenSize={[SW, SH]} laptop={null} light={{ rgb: RED, level }} plate={{ src: PLATE, screen: SCREEN }} grain={0.07} />
      <Bed total={PDG_FRAMES} on volume={0.3} />
      <Sfx at={8} name="swoosh-slow" volume={0.25} on />
      <Sfx at={112} name="bass-hit-short" volume={0.35} on />
      <Sfx at={138} name="chime-crystal" volume={0.3} on />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2. ProofKeynotePocket (mobile coming soon) */
export const PKP_FRAMES = 210;
const BEATS = [
  { at: 24, text: "Your *day.", src: "post-phone-walk/brief.png" },
  { at: 60, text: "Your *plan.", src: "post-phone-walk/req-top.png" },
  { at: 96, text: "Your next *class.", src: "post-phone-walk/course-list.png" },
];
const T2 = { phoneOut: 126, cut: 134, line: 136, lineOut: 168, icon: 172, soon: 182 };

const PHONE_KEYS: PhonePose[] = [
  { t: 0, x: 1190, y: 1180, ry: -18, rz: 4, s: 1 },
  { t: 28, x: 1190, y: 392, ry: -8, rz: 0, s: 1, ease: OUT },
  { t: 118, x: 1180, y: 384, ry: 6, rz: 0, s: 1, ease: SWING },
  { t: T2.phoneOut, x: 1240, y: 1180, ry: 20, rz: -6, s: 0.9, ease: IN },
];

const PocketFilm: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  if (f >= T2.cut) {
    const ic = spring({ frame: f - T2.icon, fps, config: { damping: 13, stiffness: 140 } });
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 50% 55%, #1a0609 0%, #050203 75%)", justifyContent: "center", alignItems: "center" }}>
        {f < T2.icon + 2 ? <TrackIn f={f} at={T2.line} text="Intelligence in your *pocket." font={inter} size={78} shrinkAt={T2.lineOut} /> : null}
        {f >= T2.icon ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
            <Img src={staticFile("post-phone-walk/app-icon.png")} style={{ width: 210, height: 210, borderRadius: 48, transform: `scale(${(0.6 + 0.4 * ic).toFixed(3)})`, opacity: Math.min(1, ic * 1.4), boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 70px rgba(${RED},0.45)` }} />
            <div style={{ minHeight: 90 }}>{f >= T2.soon ? <TrackIn f={f} at={T2.soon} text="Coming *soon." font={inter} size={64} /> : null}</div>
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }
  const pose = poseAt(PHONE_KEYS, f);
  // which real screen is on the phone: cross-fade at each beat
  const layers = BEATS.map((b, i) => {
    const o = i === 0 ? 1 : k(f, b.at - 4, b.at + 4);
    return <Img key={b.src} src={staticFile(b.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: o }} />;
  });
  const beat = [...BEATS].reverse().find((b) => f >= b.at);
  const next = beat ? BEATS[BEATS.indexOf(beat) + 1] : undefined;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 90% at 70% 50%, #24080c 0%, #070304 70%)" }}>
      <div style={{ position: "absolute", left: 190, width: 860, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "flex-start" }}>
        {beat ? <TrackIn f={f} at={beat.at} text={beat.text} font={inter} size={84} weight={700} shrinkAt={next ? next.at - 8 : T2.phoneOut - 10} style={{ justifyContent: "flex-start", transformOrigin: "0% 50%" }} /> : null}
      </div>
      <PhoneStage perspective={2200}>
        <Phone3D width={290} pose={pose} screen={<>{layers}</>} />
      </PhoneStage>
    </AbsoluteFill>
  );
};

export const ProofKeynotePocket: React.FC = () => {
  const f = useCurrentFrame();
  const level = f < T2.cut ? mix(0.25, 0.5, k(f, 0, 30)) : f < T2.icon ? 0.3 : mix(0.4, 0.8, k(f, T2.icon, T2.icon + 30));
  return (
    <AbsoluteFill>
      <ScreenStage screen={<PocketFilm f={f} />} screenSize={[SW, SH]} laptop={null} light={{ rgb: RED, level }} plate={{ src: PLATE, screen: SCREEN }} grain={0.07} />
      <Bed total={PKP_FRAMES} on volume={0.3} />
      {BEATS.map((b) => <Sfx key={b.at} at={b.at} name="typewriter-hit-soft" volume={0.22} on />)}
      <Sfx at={T2.line} name="transition-soft" volume={0.25} on />
      <Sfx at={T2.icon} name="bass-hit-short" volume={0.35} on />
      <Sfx at={T2.soon} name="chime-crystal" volume={0.3} on />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3. ProofConstellation (Cloudfit black and white beats) */
export const PCN_FRAMES = 150;
const ICONS = [
  "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5", // book
  "M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4", // calendar
  "M3 8h18v11H3z M8 8V5h8v3", // briefcase
  "M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z M10.5 10a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0", // pin
  "M4 5h16v11H9l-5 4z", // chat
  "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z M12 7v5l3 2", // clock
  "M2 9l10-5 10 5-10 5z M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", // cap
  "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 3-5 6-5s6 2 6 5 M16 5a3 3 0 0 1 0 6 M21 20c0-2.5-2-4.3-4-4.8", // people
  "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18", // ball
  "M12 3l2.2 6.8H21l-5.5 4 2.1 6.7L12 16.4 6.4 20.5l2.1-6.7L3 9.8h6.8z", // star
];
// deterministic spots on a loose spiral round the centre line
const SPOTS = Array.from({ length: 24 }, (_, i) => {
  const a = i * 2.399963; // golden angle
  const r = 190 + 330 * Math.sqrt((i + 1) / 24) + ((i * 37) % 60);
  return { x: Math.cos(a) * r * 0.95, y: Math.sin(a) * r * 1.45, rot: ((i * 53) % 40) - 20, icon: ICONS[i % ICONS.length], size: 40 + ((i * 7) % 18) };
});

const DASH = { src: "post-kinso-campusai/dashboard.png", image: { w: 2880, h: 1800 } };
const JOBS = { src: "post-kinso-campusai/jobs.png", image: { w: 2880, h: 1800 } };
const cap = (base: { src: string; image: { w: number; h: number } }, x: number, y: number, w: number, h: number): Capture => ({ ...base, crop: { x, y, w, h } });
// crops measured on the 1200 px previews, x 2.4 to the 2880 px captures
const CARDS: { shot: Capture; w: number; a: [number, number]; b: [number, number]; rot: number }[] = [
  { shot: cap(DASH, 516, 674, 562, 254), w: 500, a: [-288, -540], b: [-258, -379], rot: -4 }, // Prepped you for the...
  { shot: cap(DASH, 1090, 674, 562, 254), w: 500, a: [310, -644], b: [258, -379], rot: 3 }, // 4 deadlines coming up
  { shot: cap(DASH, 1663, 674, 562, 254), w: 500, a: [-345, 46], b: [-258, -69], rot: 2 }, // 6 new jobs came in
  { shot: cap(DASH, 2236, 674, 562, 254), w: 500, a: [334, 172], b: [258, -69], rot: -3 }, // Midterm exam in 7 days
  { shot: cap(JOBS, 535, 518, 880, 392), w: 700, a: [-12, 598], b: [0, 299], rot: 1.5 }, // Goldman Sachs job card
  { shot: cap(DASH, 1700, 236, 1060, 128), w: 750, a: [46, -954], b: [0, -644], rot: 0 }, // Plan your Spring 2027 classes
];
const HEAD: Capture = cap(DASH, 520, 600, 860, 64); // "While you were away, I worked on 4 things for you"

const Glyph: React.FC<{ d: string; size: number }> = ({ d, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f4f1ee" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const ProofConstellation: React.FC = () => {
  const f = useCurrentFrame();
  const CUT = 70;
  const cx = 540, cy = 960;
  if (f < CUT) {
    const spin = f * 0.12;
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {SPOTS.map((s, i) => {
          const t = k(f, 4 + i * 0.9, 30 + i * 0.9);
          const ang = (spin * Math.PI) / 180;
          const x0 = s.x * t, y0 = s.y * t;
          const x = x0 * Math.cos(ang) - y0 * Math.sin(ang) + Math.sin(f / 13 + i) * 4;
          const y = x0 * Math.sin(ang) + y0 * Math.cos(ang) + Math.cos(f / 15 + i) * 4;
          return (
            <div key={i} style={{ position: "absolute", left: cx + x - s.size / 2, top: cy + y - s.size / 2, opacity: Math.min(1, t * 1.6) * 0.92, transform: `rotate(${(s.rot + f * 0.2).toFixed(2)}deg) scale(${mix(0.4, 1, t).toFixed(3)})` }}>
              <Glyph d={s.icon} size={s.size} />
            </div>
          );
        })}
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontFamily: inter, fontWeight: 500, fontSize: 38, color: "#f4f1ee", letterSpacing: -0.3, opacity: k(f, 14, 30), transform: `translateY(${mix(12, 0, k(f, 14, 30)).toFixed(1)}px)` }}>
            Classes, clubs, jobs, events.
          </div>
        </AbsoluteFill>
        <Sfx at={4} name="air-woosh-quick" volume={0.3} on />
      </AbsoluteFill>
    );
  }
  const g = f - CUT;
  const regrid = k(g, 40, 62, SWING);
  return (
    <AbsoluteFill style={{ background: "#f6f4f2" }}>
      {CARDS.map((c, i) => {
        const t = k(g, i * 2.5, 18 + i * 2.5);
        const [ax, ay] = c.a, [bx, by] = c.b;
        const x = mix(ax * 1.5, mix(ax, bx, regrid), t) + Math.sin(g / 17 + i) * 6 * (1 - regrid);
        const y = mix(ay * 1.3 + 160, mix(ay, by, regrid), t) + Math.cos(g / 19 + i) * 6 * (1 - regrid);
        const rot = mix(c.rot * 3, mix(c.rot, 0, regrid), t);
        return (
          <div key={i} style={{ position: "absolute", left: cx + x - c.w / 2, top: cy + y - (c.w * c.shot.crop.h) / c.shot.crop.w / 2, opacity: Math.min(1, t * 1.5),
            transform: `rotate(${rot.toFixed(2)}deg) scale(${mix(0.85, 1, t).toFixed(3)})`, filter: `blur(${((1 - t) * 6).toFixed(2)}px)`,
            boxShadow: "0 24px 50px rgba(30,10,12,0.22), 0 4px 12px rgba(30,10,12,0.12)", borderRadius: 18 }}>
            <Shot shot={c.shot} width={c.w} radius={18} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: cx - 330, top: cy + 560, opacity: k(g, 44, 60), transform: `translateY(${mix(14, 0, k(g, 44, 60)).toFixed(1)}px)`, borderRadius: 14, overflow: "hidden", boxShadow: "0 16px 40px rgba(30,10,12,0.2)" }}>
        <Shot shot={HEAD} width={660} radius={14} />
      </div>
      <Sfx at={CUT} name="paper-slide" volume={0.3} on />
      <Sfx at={CUT + 40} name="paper-move-quick" volume={0.25} on />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4. ProofPageFlight (Plume fly-down) */
export const PPF_FRAMES = 165;
const PAGES = [
  { src: "post-kinso-campusai/dashboard.png", title: "Your daily brief" },
  { src: "post-kinso-campusai/jobs.png", title: "Jobs for you" },
  { src: "post-desk-flow/degree.png", title: "Maya's 4-year plan" },
];
const PW = 1440, PH = 900, END = 760;
// camera stops (distance down the floor, px) with the frame it arrives: quick moves, short dwells, like the reference
const STOPS: [number, number][] = [[0, -260], [16, -120], [38, 330], [52, 380], [74, 1230], [88, 1280], [110, 2130], [124, 2180], [146, 2960]];
const travel = (f: number) => {
  for (let i = 1; i < STOPS.length; i++) {
    const [t0, d0] = STOPS[i - 1], [t1, d1] = STOPS[i];
    if (f <= t1) return mix(d0, d1, k(f, t0, t1, SWING));
  }
  return STOPS[STOPS.length - 1][1];
};

export const ProofPageFlight: React.FC = () => {
  const f = useCurrentFrame();
  const d = travel(f);
  const TILT = 62;
  const total = PH * PAGES.length + END;
  const logoAt = 136;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 30%, #1d080b 0%, #070304 70%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 18%" }}>
        <div style={{ position: "absolute", left: 540 - PW / 2, top: 760, width: PW, height: total, transformOrigin: "50% 0%", transformStyle: "preserve-3d",
          transform: `rotateX(${TILT}deg) translateY(${(-d).toFixed(1)}px) scale(0.92)` }}>
          {PAGES.map((p, i) => {
            const top = i * PH;
            // the page's own title stands up out of the floor as the camera reaches it
            const rise = k(f, [8, 44, 94][i], [24, 60, 110][i], OUT);
            return (
              <React.Fragment key={p.src}>
                <Img src={staticFile(p.src)} style={{ position: "absolute", left: 0, top, width: PW, height: PH, boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }} />
                <div style={{ position: "absolute", left: 0, width: PW, top: top + 40, height: 220, transformOrigin: "50% 100%", transform: `translateY(-220px) rotateX(${mix(-0, -78, rise).toFixed(2)}deg)`,
                  display: "flex", alignItems: "flex-end", justifyContent: "center", opacity: rise, backfaceVisibility: "hidden" }}>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontStyle: "italic", fontSize: 118, letterSpacing: -4, color: "#fff", lineHeight: 1, whiteSpace: "nowrap", textShadow: `0 10px 40px rgba(0,0,0,0.6), 0 0 60px rgba(${RED},0.35)` }}>
                    {p.title}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          <div style={{ position: "absolute", left: 0, top: PH * PAGES.length, width: PW, height: END, background: `linear-gradient(180deg, #2a0a0e 0%, ${ACC} 55%, #b81f2c 100%)` }} />
        </div>
      </AbsoluteFill>
      {/* speed: a touch of blur only while the camera is travelling */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(7,3,4,1) 0%, rgba(7,3,4,0) 22%)` }} />
      <Logo at={logoAt} x={540} y={640} width={640} spring />
      <Bed total={PPF_FRAMES} on volume={0.3} />
      <Sfx at={16} name="swoosh-slow" volume={0.22} on />
      <Sfx at={52} name="air-woosh-quick" volume={0.25} on />
      <Sfx at={88} name="air-woosh-quick" volume={0.25} on />
      <Sfx at={logoAt} name="bass-hit-short" volume={0.35} on />
    </AbsoluteFill>
  );
};
