// Dec 31 Muse pass proof: TimeWindows, from @byuidaho's campus reel, on real UMD photos (credits in films/time-windows/credits.md).
// The night and dusk are colour changes of the day photos, not a night shoot. The pictures are on Jacob's Mac only.
// npx remotion render src/trials/muse-1231-time-windows.tsx TimeWindows-Proof-16x9 out/muse1231/time-windows.mp4
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { Grey, NightFlashes, Outline, Pane, PlaceLabel, Rect, RiseInPieces, StripTakeover } from "../kit/effects/TimeWindows";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin"] });
const P: React.FC<{ n: string }> = ({ n }) => <Img src={staticFile(`time-windows/${n}`)} style={{ position: "absolute", width: "100%", height: "100%" }} />;
const day = <P n="mck-day.jpg" />, sound = (n: string) => staticFile(`time-windows/${n}.mp3`);
const Click: React.FC<{ at: number; n?: string; v?: number }> = ({ at, n = "click", v = 0.5 }) => <Sequence from={at} layout="none"><Audio src={sound(n)} volume={v} /></Sequence>;

const McKeldin: React.FC = () => {
  const f = useCurrentFrame();
  const night: Rect[] = [[0.335, 0.0, 0.69, 0.7], [0.12, 0.0, 0.335, 0.33], [0.69, 0.36, 0.93, 0.7]];
  return <AbsoluteFill>
    {f < 84 ? <NightFlashes day={day} night={<P n="mck-night.jpg" />} rects={night} at={10} /> : <>
      <Grey>{day}</Grey>
      <Pane rect={[0.27, 0.62, 0.35, 0.84]}>{day}</Pane>
      <Pane rect={[0.662, 0.62, 0.71, 0.81]} at={96}>{day}</Pane>
      <Pane rect={[0.36, 0.0, 0.665, 0.69]} from={[0.505, 0.0, 0.515, 0.69]} at={108} dur={18}>{day}</Pane>
      <Outline rect={[0.27, 0.62, 0.35, 0.84]} at={90} />
      <PlaceLabel from={[0.6, 0.12]} elbow={[0.655, 0.045]} end={0.76} name="McKeldin Library" note="38.9860° N, 76.9451° W" at={126} size={42} />
    </>}
    {[10, 34, 58].map((a) => <React.Fragment key={a}><Click at={a} /><Click at={a + 12} v={0.25} /></React.Fragment>)}<Click at={84} n="tap" /><Click at={96} n="tap" v={0.35} /><Click at={108} n="tap" v={0.35} />
  </AbsoluteFill>;
};
const Tydings: React.FC = () => <AbsoluteFill>
  <StripTakeover base={<P n="tyd-day.jpg" />} alt={<P n="tyd-dusk.jpg" />} center={0.53} strip={0.33} take={72} />
  <Pane rect={[0.455, 0.36, 0.615, 0.76]} at={42} until={64}><AbsoluteFill style={{ filter: "invert(1) hue-rotate(20deg) saturate(1.3)" }}><P n="tyd-day.jpg" /></AbsoluteFill></Pane>
  <Outline rect={[0.44, 0.33, 0.63, 0.79]} at={38} until={88} />
  <PlaceLabel from={[0.475, 0.42]} elbow={[0.4, 0.27]} end={0.33} name="Tydings Hall" at={90} size={42} />
  <Click at={8} n="tap" v={0.35} /><Click at={42} /><Click at={64} v={0.25} /><Click at={72} n="tap" />
</AbsoluteFill>;
const Iribe: React.FC = () => {
  const f = useCurrentFrame(), colour = f >= 118, sky = <P n="iri-sky.jpg" />, front = <P n="iri-front.png" />, plate = <>{sky}{front}</>;
  return <AbsoluteFill>
    <Grey>{plate}</Grey>
    <Pane rect={[0.36, 0.0, 0.76, 0.69]} from={[0.56, 0.0, 0.6, 0.69]} at={6} dur={16}>{plate}</Pane>
    <Pane rect={[0.19, 0.0, 0.76, 0.69]} from={[0.36, 0.0, 0.76, 0.69]} at={84} dur={16}>{plate}</Pane>
    {colour && plate}
    <RiseInPieces building={<P n="iri-building.png" />} ground={0.69} pieces={[
      { rect: [0.52, 0, 0.62, 0.7], at: 20, dur: 24 }, { rect: [0.42, 0, 0.52, 0.7], at: 50, dur: 20 }, { rect: [0.62, 0, 0.76, 0.7], at: 53, dur: 20 },
      { rect: [0.31, 0, 0.42, 0.7], at: 84, dur: 20 }, { rect: [0.19, 0, 0.31, 0.7], at: 89, dur: 20 }]} />
    {colour ? front : <><Pane rect={[0, 0, 1, 1]}><div style={{ filter: "grayscale(1) brightness(.86) contrast(1.05)", position: "absolute", inset: 0 }}>{front}</div></Pane><Pane rect={[0.36, 0, 0.76, 0.69]} at={14}>{front}</Pane></>}
    <Outline rect={[0.06, 0.05, 0.94, 0.95]} at={0} dur={16} />
    <PlaceLabel from={[0.5, 0.13]} elbow={[0.44, 0.09]} end={0.35} name="Iribe Center" note="Computer science" at={64} size={42} />
    <Click at={6} n="tap" v={0.35} />{[20, 50, 84].map((a) => <Click key={a} at={a} n="rise" v={0.35} />)}<Click at={118} />
  </AbsoluteFill>;
};
const Above: React.FC = () => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), up = interpolate(f, [34, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  // The three buildings light up in turn, in CampusAI red.
  const roofs = ["110,300 130,275 370,290 400,330 440,300 500,300 770,318 822,392 760,400 760,470 470,545 440,535 110,470", "1330,350 1500,340 1715,352 1720,478 1340,440", "330,798 935,790 1105,925 1105,945 270,960 270,925"];
  return <AbsoluteFill style={{ transform: `scale(${1 + f * 0.00035})` }}>
    {f < 26 ? <><Grey dim={0.6}><P n="air-day.jpg" /></Grey><svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "hard-light" }}>{roofs.map((p, i) => f >= 8 + i * 3 && <polygon key={i} points={p} fill="#D0202E" fillOpacity={0.82} />)}</svg></> : <P n="air-day.jpg" />}
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 90 }}><div style={{ fontFamily, fontWeight: 800, fontSize: 210, letterSpacing: "-0.045em", color: "#fff", opacity: up, textShadow: "0 4px 40px rgba(0,0,0,.35)" }}>Maryland</div></AbsoluteFill>
    {[8, 11, 14].map((a) => <Click key={a} at={a} n="tap" v={0.35} />)}<Click at={26} />
  </AbsoluteFill>;
};
const Film: React.FC = () => <AbsoluteFill style={{ background: "#000" }}>
  <Sequence durationInFrames={180}><McKeldin /></Sequence><Sequence from={180} durationInFrames={126}><Tydings /></Sequence>
  <Sequence from={306} durationInFrames={144}><Iribe /></Sequence><Sequence from={450} durationInFrames={105}><Above /></Sequence>
</AbsoluteFill>;
registerRoot(() => <Composition id="TimeWindows-Proof-16x9" component={Film} durationInFrames={555} fps={30} width={1920} height={1080} />);
