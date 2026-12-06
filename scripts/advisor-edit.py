#!/usr/bin/env python3
"""
Times The Advisor ep. 1 (2026-12-04) and writes public/advisor-ep1/edit.json: the trim of each Flow clip, the caption
phrases and when each starts, the two product pop-ups and the logo. Phrase starts are set by hand in CLIPS (Gemini's
transcript of the clips, checked against loudness). audio(), islands() and place() are the loudness helpers used to
find those times; place() spreads phrases automatically and was not accurate enough on 8 s clips, so it is unused.

  python3 scripts/advisor-edit.py            (run from the studio folder; clips are public/advisor-ep1/*.mp4)
"""
import json, os, subprocess, sys, wave
import numpy as np

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(STUDIO, "public", "advisor-ep1")

# Phrase starts (clip seconds) are set by hand: Gemini's word-by-word transcript of the clips, checked against the
# loudness runs below (where the two disagreed, the loudness won). "keep" is the trim. 2026-12-04.
CLIPS = [
    {"src": "clip1.mp4", "keep": [0.34, 7.72],
     "phrases": [["You want the internship?", 0.45], ["Then stop applying", 1.70], ["to everything.", 2.72],
                 ["Two hundred applications", 4.15], ["isn't a plan.", 5.20], ["It's a lottery ticket.", 6.65]]},
    # Flow ran out of time on "and say it when they ask", and the first cut clipped "fits" (Jacob, 2026-12-05: "it
    # skips that part"), so clip2 ends on "who you are." and clip2b says the whole line.
    {"src": "clip2.mp4", "keep": [0.26, 5.65],
     "phrases": [["Here's what I'd do.", 0.40], ["Pick ten.", 1.55], ["Ten roles", 2.95], ["that actually fit", 3.60],
                 ["who you are.", 4.38]]},
    {"src": "clip2b.mp4", "keep": [1.15, 4.75],
     "phrases": [["Know why each one fits,", 1.30], ["and say it", 3.10], ["when they ask.", 3.70]]},
    {"src": "clip3.mp4", "keep": [1.48, 6.54],
     "phrases": [["Now, in my day,", 1.60], ["you'd spend", 3.35], ["a whole semester", 3.95],
                 ["in the career office,", 4.70], ["finding those ten.", 5.55]]},
    # clip4 was cut off at "and it te~", so it ends on "your resume," and clip4b carries the rest
    {"src": "clip4.mp4", "keep": [0.50, 7.02],
     "phrases": [["Today, you ask CampusAI.", 0.60], ["It reads your major,", 3.80], ["your classes,", 4.95],
                 ["your resume,", 6.10]]},
    {"src": "clip4b.mp4", "keep": [0.80, 4.92],
     "phrases": [["And it tells you", 0.95], ["which roles fit you,", 1.90], ["and why.", 4.05]]},
    # round 4: a line for Compare and Job Match, so the product beats are not silent; the tail holds Job Match
    {"src": "clip4c.mp4", "keep": [1.05, 6.4],
     "phrases": [["Line them up side by side,", 1.20], ["and open the one that fits.", 3.40]]},
    {"src": "clip5.mp4", "keep": [1.26, 7.99], "zoom": 1.45, "fx": 0.5, "fy": 0.28,
     "phrases": [["So stop counting", 1.35], ["applications.", 2.20], ["Start counting", 4.15], ["the ones that fit.", 4.90]]},
]
WIN = 0.02
GAP = 0.16  # a pause at least this long splits speech


def audio(path):
    wav = path.replace(".mp4", ".wav")
    subprocess.run(["npx", "remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", wav],
                   cwd=STUDIO, check=True)
    with wave.open(wav) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(wav)
    return x, 16000


def islands(x, sr):
    n = int(WIN * sr)
    rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)])
    db = 20 * np.log10(rms + 1e-9)
    thr = max(np.percentile(db, 95) - 24, np.percentile(db, 20) + 8)
    on = db > thr
    out, start, quiet = [], None, 0
    for i, v in enumerate(on):
        t = i * WIN
        if v:
            if start is None:
                start = t
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * WIN >= GAP:
                out.append([start, t - (quiet - 1) * WIN])
                start, quiet = None, 0
    if start is not None:
        out.append([start, len(on) * WIN])
    return [s for s in out if s[1] - s[0] > 0.08], len(x) / sr


def place(phrases, isl):
    """Phrase starts in clip time. A phrase that ends a sentence or clause (. ? ! ,) is anchored to the pause nearest
    its share of the characters, so the next phrase starts when he starts speaking again; the rest are spread by
    characters over the speech between anchors."""
    durs = [b - a for a, b in isl]
    total = sum(durs)
    chars = [len(p) for p in phrases]
    f = np.cumsum(chars) / sum(chars)  # boundary after phrase j, as a share of speech
    g = np.cumsum(durs) / total        # end of island k, as a share of speech

    def at(d):  # speech-time distance -> clip time
        for a, b in isl:
            if d <= b - a:
                return a + d
            d -= b - a
        return isl[-1][1]

    # anchors: (phrase index whose START is pinned, clip time, speech distance)
    anchors = [(0, isl[0][0], 0.0)]
    k_used = -1
    for j in range(len(phrases) - 1):
        if phrases[j][-1] not in ".?!,":
            continue
        cand = [k for k in range(k_used + 1, len(isl) - 1) if abs(f[j] - g[k]) < 0.15]
        if cand:
            k = min(cand, key=lambda q: abs(f[j] - g[q]))
            anchors.append((j + 1, isl[k + 1][0], g[k] * total))
            k_used = k
    anchors.append((len(phrases), isl[-1][1], total))
    starts = [0.0] * len(phrases)
    for (i0, t0_, d0), (i1, _, d1) in zip(anchors, anchors[1:]):
        span = chars[i0:i1]
        acc = 0.0
        for n, j in enumerate(range(i0, i1)):
            starts[j] = t0_ if n == 0 else at(d0 + acc / sum(span) * (d1 - d0))
            acc += span[n]
    for i in range(1, len(starts)):
        starts[i] = max(starts[i], starts[i - 1] + 0.3)
    ends = starts[1:] + [isl[-1][1] + 0.15]
    return list(zip(phrases, starts, ends))


segments, captions, cutaways, t0 = [], [], [], 0.0
for k, c in enumerate(CLIPS):
    a, b = c["keep"]
    seg = {"src": c["src"], "from": a, "to": b}
    for key in ("zoom", "fx", "fy"):
        if key in c:
            seg[key] = c[key]
    segments.append(seg)
    ph = c["phrases"]
    for i, (text, st) in enumerate(ph):
        en = ph[i + 1][1] if i + 1 < len(ph) else b
        captions.append({"text": text, "start": round(t0 + st - a, 3), "end": round(t0 + en - a, 3)})
    p = {t: st for t, st in ph}
    # round 5 (2026-12-05): the web page full screen, never shrunk. The chat recording's marks (recording seconds):
    # typing 2.2, send 4.64, pipeline to about 5.9 (the live demo answered fast), cards from 5.9, Text 16.99,
    # Compare 20.95. Job Match: list 1.4, across to "Why this fits you" 2.3 to 3.0, page scrolls 2.8 to 3.6.
    if c["src"] == "clip4.mp4":  # typed on "Today, you ask CampusAI", then the pipeline under major, classes, resume
        st = t0 + p["Today, you ask CampusAI."] - a + 0.55
        rd = t0 + p["It reads your major,"] - a
        cutaways.append({"kind": "chat", "start": round(st, 3), "end": round(rd, 3), "from": round(4.64 - (rd - st), 3), "speed": 1.0})
        en = t0 + b - a
        cutaways.append({"kind": "chat", "start": round(rd, 3), "end": round(en, 3), "from": 4.64, "speed": round((5.9 - 4.64) / (en - rd), 3)})
    if c["src"] == "clip4b.mp4":  # the cards on "which roles fit you", Text on "and why"
        why = t0 + p["and why."] - a
        cutaways.append({"kind": "chat", "start": round(t0, 3), "end": round(why, 3), "from": 5.9, "speed": 1.0})
        text_at = why
    if c["src"] == "clip4c.mp4":  # Text runs on to "Line them up", Compare on "side by side", Job Match on "open the one"
        ln = t0 + p["Line them up side by side,"] - a
        jm = t0 + p["and open the one that fits."] - a
        cutaways.append({"kind": "chat", "start": round(text_at, 3), "end": round(ln, 3), "from": 16.95, "speed": 1.0})
        cutaways.append({"kind": "chat", "start": round(ln, 3), "end": round(jm, 3), "from": 20.8, "speed": 1.0})
        cutaways.append({"kind": "jobs", "start": round(jm, 3), "end": round(t0 + b - a, 3), "from": 1.3, "speed": 1.0})
    if k == len(CLIPS) - 1:
        logo_at = t0 + 5.95 - a  # just after "the ones that fit."
    t0 += b - a

total = round(t0, 3)
secs = 40 if total <= 45 else 60
edit = {"segments": segments, "captions": captions, "cutaways": cutaways, "logoAt": round(logo_at, 3), "total": total,
        "title": ["He explains internships", f"in {secs} seconds"], "accent": "internships"}
json.dump(edit, open(os.path.join(DIR, "edit.json"), "w"), indent=1)
print(f"total {total}s, logo at {logo_at:.2f}s, {len(captions)} captions")
