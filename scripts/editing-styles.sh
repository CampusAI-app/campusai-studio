#!/usr/bin/env bash
# Sets up the 31 editing styles (github.com/ryansimmpson/reels-edit, MIT) next to the studio, in ../editing-styles.
# Mac only: the on-camera styles cut the person out with Apple Vision. Safe to run again.
#
#   npm run editing-styles
#
# We never run the author's install.sh: it adds 33 skills to every chat. This takes the one version we read
# (2026-12-24), points its fixed paths at this folder, and keeps its renderer (HyperFrames, Apache-2.0, no account
# needed to render here) from sending usage data or updating itself. To move to a newer version, read the changes
# first, then change PIN. How to use them: skill/lanes/editing-styles.md.
set -euo pipefail
PIN=efac4376d531f1a1a7f720f00ece10b26d9725c5
STUDIO="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$(dirname "$STUDIO")/editing-styles"
VENV="$HOME/.cache/reels-edit/venv"
[ "$(uname)" = Darwin ] || { echo "These styles need a Mac."; exit 1; }
for t in git node ffmpeg uv swiftc; do command -v $t >/dev/null || { echo "missing $t. Run: xcode-select --install, then brew install ffmpeg node uv"; exit 1; }; done

if [ "$(cat "$DEST/.pin" 2>/dev/null)" != "$PIN" ]; then
  TMP="$(mktemp -d)"
  git -C "$TMP" init -q && git -C "$TMP" fetch -q --depth 1 https://github.com/ryansimmpson/reels-edit "$PIN" && git -C "$TMP" checkout -q FETCH_HEAD
  mkdir -p "$DEST/skills"
  rsync -a --delete "$TMP/skills/" "$DEST/skills/"
  rsync -a "$TMP/licenses" "$TMP/LICENSE" "$TMP/NOTICE.md" "$TMP/README.md" "$TMP/requirements.txt" "$TMP/skills.json" "$DEST/"
  rm -rf "$TMP"
  python3 - "$DEST/skills" <<'PY'
import os, sys
root = sys.argv[1]; n = 0
for d, _, files in os.walk(root):
    for f in files:
        p = os.path.join(d, f)
        try: s = open(p, encoding="utf-8").read()
        except (UnicodeDecodeError, OSError): continue
        t = s.replace("~/.claude/skills", root).replace('pathlib.Path.home() / ".claude" / "skills"', f'pathlib.Path({root!r})')
        t = t.replace('pathlib.Path.home() / ".claude/skills/', f'pathlib.Path("{root}") / "')
        if t != s: open(p, "w", encoding="utf-8").write(t); n += 1
print(f"pointed {n} files at {root}")
# Our house rule: no fake window buttons. His drawn app windows lose the red, yellow and green dots.
for f, old, new in [
    ("gradient-backdrop-explainer/engine/kit.py", "def bar(title, dots=True)", "def bar(title, dots=False)"),
    ("clean-grey-explainer/engine/src/scenes/00_kit.js", '<div class="dotw" style="', '<div class="dotw" style="display:none;'),
    ("split-screen-whiteboard/engine/parts.py", "\ndots='", "\ndots='' and '"),
    ("long-video-to-reels/scripts/screenkit.css", ".sk-bar i{", ".sk-bar i{display:none;"),
    ("youtube-full-edit/scripts/screenkit.css", ".sk-bar i{", ".sk-bar i{display:none;"),
    ("demo-board-shorts/scripts/uikit.py", ".uibar i:nth-child(1){", ".uibar i{display:none!important}.uibar i:nth-child(1){"),
    ("faceless-broll-reel/starters/desk/index.html", "#tbar i:nth-child(1) {", "#tbar i { display: none !important; } #tbar i:nth-child(1) {"),
]:
    p = os.path.join(root, f); s = open(p).read()
    assert old in s, f"window dots not found in {f}"
    if new not in s: open(p, "w").write(s.replace(old, new))
PY
  echo "$PIN" > "$DEST/.pin"
fi

# Every command for a style goes through this file, so usage reporting and self-updates are always off.
cat > "$DEST/run" <<EOF
#!/usr/bin/env bash
# run <command ...>: runs one of the editing styles' commands with our settings.
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_SKIP_SKILLS=1
export CLAUDE_SKILLS_DIR="$DEST/skills" REELS_HOME="\${REELS_HOME:-$DEST/projects}" REELS_PYTHON="$VENV/bin/python" SFX_LIB="$DEST/skills/reels-shared/kit/sfx"
exec "\$@"
EOF
chmod +x "$DEST/run"; mkdir -p "$DEST/projects"

if ! "$VENV/bin/python" -c "import cv2, mediapipe, faster_whisper, scipy, fontTools, PIL" 2>/dev/null; then
  echo "setting up Python (a few minutes, once)"
  uv venv -q --clear --python 3.11 "$VENV"; uv pip install -q --python "$VENV/bin/python" -r "$DEST/requirements.txt"
fi
for t in long-video-to-reels youtube-full-edit; do "$DEST/run" bash "$DEST/skills/$t/scripts/setup.sh" >/dev/null; done   # small Mac helpers: cutouts, word timing
"$DEST/run" npx --yes hyperframes@0.10.41 --version >/dev/null && echo "Ready: $(ls "$DEST/skills" | grep -vcE '^(motion-toolkit|reels-shared)$') styles in $DEST"
