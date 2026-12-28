// Opening film. Kinetic type, live desk, original audio. 36s, 16:9.
// Usage: node scripts/opening.mjs → public/brand/opening-1920x1080.mp4
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, statSync, readdirSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public/brand");
const FONT = join(ROOT, "src/fonts");
const FFMPEG = process.env.FFMPEG ?? "/opt/homebrew/bin/ffmpeg";
const FFPROBE = process.env.FFPROBE ?? "/opt/homebrew/bin/ffprobe";
const SITE = process.env.OPENING_SITE ?? "http://localhost:3000";
const W = 1920;
const H = 1080;
const FPS = 30;
const OPEN_S = 6.4;
const LIVE_S = 14.0;
const CLOSE_S = 15.6;
const TOTAL_S = OPEN_S + LIVE_S + CLOSE_S;

const C = {
  paper: "#FFFFFF",
  soft: "#F2ECFF",
  light: "#F2ECFF",
  ink: "#000000",
  mute: "#3A3A40",
  accent: "#7132F5",
  hair: "#E4DCF5",
  night: "#000000",
};

const eye = (size, stroke = C.accent, cut = C.paper) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" width="${size}" height="${Math.round(size * 0.64)}" aria-hidden="true">
  <path d="M4.5 18 C 13.5 5.2, 42.5 5.2, 51.5 18 C 42.5 30.8, 13.5 30.8, 4.5 18 Z" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M12 9.2 C 22 3.4, 36 3.6, 45.5 10.2" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="28" cy="18" r="8.2" fill="none" stroke="${stroke}" stroke-width="3"/>
  <circle cx="28" cy="18" r="4.4" fill="${stroke}"/>
  <circle cx="30.2" cy="15.8" r="1.6" fill="${cut}"/>
</svg>`;

const FONTS = `
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Regular.woff2") format("woff2");font-weight:400}
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Medium.woff2") format("woff2");font-weight:500}
@font-face{font-family:Satoshi;src:url("file://${FONT}/Satoshi-Bold.woff2") format("woff2");font-weight:700}
`;

function run(cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (result.status !== 0) {
    throw new Error(`${cmd} failed\n${result.stdout || ""}\n${result.stderr || ""}`);
  }
  return result.stdout || "";
}

function probe(path, entries) {
  return execFileSync(FFPROBE, ["-v", "error", "-show_entries", entries, "-of", "default=noprint_wrappers=1:nokey=1", path], {
    encoding: "utf8",
  }).trim();
}

function htmlDoc(body, extra = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.paper};color:${C.ink}}
body{font-family:Satoshi,sans-serif;-webkit-font-smoothing:antialiased}
.wm{font-weight:700;letter-spacing:-.04em;color:${C.accent}}
.lock{display:flex;align-items:center;gap:16px}
.kicker{color:${C.mute};font-weight:500;font-size:28px}
h1{font-weight:500;letter-spacing:-.045em;line-height:.94}
h1 span,.accent{color:${C.accent}}
.sub{color:${C.mute};font-weight:500;line-height:1.35}
.caret{display:inline-block;width:10px;height:.82em;background:${C.accent};margin-left:8px;vertical-align:-.08em}
${extra}
</style></head>${body}</html>`;
}

function openHtml() {
  return htmlDoc(`<body>
  <div id="stage">
    <div id="rail">${eye(168, C.paper, C.accent)}</div>
    <div class="lock" id="lock">${eye(54, C.paper, C.night)}<span class="wm" style="font-size:36px">winkpedia</span></div>
    <div id="type"></div>
    <div id="slogan">
      <div class="kicker">ink builder record</div>
      <h1>the builder record on <span>ink</span></h1>
      <p class="sub">open a project. read the evidence.</p>
    </div>
    <div id="wipe">${eye(220, C.paper, C.accent)}</div>
  </div>
  <script>
    const LINE = "open a project.";
    const typeEl = document.getElementById("type");
    const slogan = document.getElementById("slogan");
    const lock = document.getElementById("lock");
    const wipe = document.getElementById("wipe");
    function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
    function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
    window.seek = (t) => {
      const typed = clamp((t-0.35)/1.85, 0, 1);
      const n = Math.round(typed * LINE.length);
      const caretOn = t < 3.15 && Math.floor(t*2.4)%2===0;
      typeEl.innerHTML = LINE.slice(0,n) + (caretOn ? '<i class="caret"></i>' : "");
      const typeOut = ease(clamp((t-3.15)/0.28,0,1));
      typeEl.style.opacity = String(1-typeOut);
      typeEl.style.transform = "translateY(" + (-18*typeOut) + "px)";
      const sloganIn = ease(clamp((t-3.28)/0.42,0,1));
      slogan.style.opacity = String(sloganIn);
      slogan.style.transform = "translateY(" + (28*(1-sloganIn)) + "px)";
      lock.style.opacity = String(ease(clamp(t/0.35,0,1)));
      const wipeT = ease(clamp((t-5.85)/0.55,0,1));
      wipe.style.opacity = String(wipeT > 0 ? 1 : 0);
      wipe.style.transform = "translate(-50%,-50%) scale(" + (0.2 + wipeT*18) + ")";
    };
    window.seek(0);
  </script>
</body>`, `
#stage{position:relative;width:100%;height:100%;background:${C.night};color:${C.paper}}
#rail{position:absolute;left:0;top:0;bottom:0;width:420px;background:${C.accent};display:grid;place-items:center}
#lock{position:absolute;left:500px;top:88px}
#lock .wm{color:${C.paper}}
#type{position:absolute;left:500px;top:430px;font-size:92px;font-weight:500;letter-spacing:-.045em;color:${C.paper}}
#type .caret{background:${C.light}}
#slogan{position:absolute;left:500px;top:340px;right:120px;opacity:0}
#slogan .kicker{color:${C.light}}
#slogan h1{font-size:84px;margin-top:18px;color:${C.paper}}
#slogan h1 span{color:${C.light}}
#slogan .sub{font-size:34px;margin-top:28px;color:${C.light}}
#wipe{position:absolute;left:50%;top:50%;width:220px;height:142px;display:grid;place-items:center;background:${C.accent};border-radius:50%;opacity:0;transform:translate(-50%,-50%) scale(.2)}
`);
}

function closeHtml() {
  return htmlDoc(`<body>
  <div id="stage">
    <section id="apart" style="opacity:1">
      <div class="rail">${eye(168, C.paper, C.accent)}</div>
      <div class="copy">
        <div class="kicker">the lists</div>
        <h1>kept <span>apart</span></h1>
        <p class="sub">a listing is not a catalog entry. a launch is not a project. a failed read stays unread.</p>
      </div>
      <div class="chips">
        <div class="chip"><b>project</b><span>hookit</span><em>already integrated</em></div>
        <div class="chip"><b>coin</b><span>hookit coin</span><em>a coin is not a project page</em></div>
        <div class="chip"><b>unread</b><span>a failed read</span><em>unread stays unread</em></div>
      </div>
    </section>
    <section id="promise">
      <div class="kicker">the promise</div>
      <h1 id="p1">open a project.</h1>
      <h1 id="p2">read the <span>evidence.</span></h1>
    </section>
    <section id="end">
      <div class="rail">${eye(168, C.paper, C.accent)}</div>
      <div class="lock">${eye(72, C.paper, C.night)}<span class="wm" style="font-size:48px">winkpedia</span></div>
      <h1>open a project. <span>read the evidence.</span></h1>
      <p class="sub">winkpedia.xyz</p>
    </section>
  </div>
  <script>
    const apart = document.getElementById("apart");
    const promise = document.getElementById("promise");
    const end = document.getElementById("end");
    const chips = [...document.querySelectorAll(".chip")];
    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");
    function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
    function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
    window.seek = (t) => {
      const aOut = ease(clamp((t-5.15)/0.35,0,1));
      apart.style.opacity = String(1-aOut);
      apart.style.visibility = aOut > 0.98 ? "hidden" : "visible";
      chips.forEach((chip,i) => {
        const c = ease(clamp((t-0.45-i*0.16)/0.32,0,1));
        chip.style.opacity = String(c);
        chip.style.transform = "translateY(" + (28*(1-c)) + "px)";
      });
      const pIn = ease(clamp((t-5.35)/0.35,0,1));
      const pOut = ease(clamp((t-10.35)/0.35,0,1));
      promise.style.opacity = String(pIn*(1-pOut));
      const l1 = ease(clamp((t-5.45)/0.4,0,1));
      const l2 = ease(clamp((t-6.15)/0.4,0,1));
      p1.style.opacity = String(l1);
      p1.style.transform = "translateY(" + (26*(1-l1)) + "px)";
      p2.style.opacity = String(l2);
      p2.style.transform = "translateY(" + (26*(1-l2)) + "px)";
      const eIn = ease(clamp((t-10.55)/0.4,0,1));
      end.style.opacity = String(eIn);
      end.style.transform = "translateY(" + (18*(1-eIn)) + "px)";
    };
    window.seek(0);
  </script>
</body>`, `
#stage{position:relative;width:100%;height:100%;background:${C.night};color:${C.paper}}
section{position:absolute;inset:0}
.rail{position:absolute;left:0;top:0;bottom:0;width:420px;background:${C.accent};display:grid;place-items:center}
#apart{background:${C.night};z-index:1}
#apart .copy{position:absolute;left:500px;top:180px;width:1280px}
#apart .kicker{color:${C.light}}
#apart h1{font-size:92px;margin-top:16px;color:${C.paper}}
#apart h1 span{color:${C.light}}
#apart .sub{font-size:30px;margin-top:24px;max-width:1100px;color:${C.light}}
.chips{position:absolute;left:500px;right:80px;bottom:120px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.chip{padding:28px 28px 30px;border-radius:16px;background:${C.paper}}
.chip b{display:block;color:${C.accent};font-size:18px;font-weight:500}
.chip span{display:block;margin-top:10px;font-size:36px;font-weight:500;letter-spacing:-.03em;color:${C.ink}}
.chip em{display:block;margin-top:10px;color:${C.mute};font-style:normal;font-size:20px;font-weight:500}
#promise{display:flex;flex-direction:column;justify-content:center;padding:0 120px;opacity:0;background:${C.accent};z-index:2;color:${C.paper}}
#promise .kicker{color:${C.light}}
#promise h1{font-size:96px;margin-top:18px;color:${C.paper}}
#promise h1 span{color:${C.light}}
#end{display:flex;flex-direction:column;justify-content:center;padding:0 120px 0 500px;opacity:0;background:${C.night};z-index:3;color:${C.paper}}
#end .wm{color:${C.paper}}
#end h1{font-size:64px;margin-top:36px;max-width:1280px;color:${C.paper}}
#end h1 span{color:${C.light}}
#end .sub{font-size:32px;margin-top:22px;color:${C.light}}
`);
}

const tmp = join(tmpdir(), "winkpedia-opening");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
mkdirSync(OUT, { recursive: true });

writeFileSync(join(tmp, "open.html"), openHtml());

const capturePy = join(tmp, "capture.py");
writeFileSync(
  capturePy,
  `
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys

site = sys.argv[1]
out = Path(sys.argv[2])
hide = """
(() => {
  const css = 'nextjs-portal,NEXTJS-PORTAL,next-route-announcer,[data-next-badge-root],#__next-build-watcher,[data-nextjs-toast]{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}';
  const put = () => {
    const root = document.documentElement;
    if (!root) return;
    if (!document.getElementById('wink-film-hide')) {
      const s = document.createElement('style');
      s.id = 'wink-film-hide';
      s.textContent = css;
      root.appendChild(s);
    }
    document.querySelectorAll('nextjs-portal, NEXTJS-PORTAL, next-route-announcer').forEach((el) => el.remove());
  };
  put();
  const start = () => {
    put();
    if (document.documentElement) new MutationObserver(put).observe(document.documentElement, {childList:true, subtree:true});
  };
  if (document.documentElement) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
"""
cursor = """
(() => {
  const boot = () => {
    if (window.__winkCursor || !document.documentElement) return;
    const el = document.createElement('div');
    el.id = 'wink-film-cursor';
    el.style.cssText = 'position:fixed;left:48px;top:48px;width:28px;height:28px;z-index:2147483647;pointer-events:none;transform:translate(-2px,-2px)';
    el.innerHTML = '<svg width="28" height="28" viewBox="0 0 22 22"><path d="M3 2.2 L3 17.4 L7.1 13.6 L10.2 20.2 L12.6 19.1 L9.5 12.5 L15.4 12.5 Z" fill="#000" stroke="#fff" stroke-width="1.2"/></svg>';
    const ring = document.createElement('div');
    ring.id = 'wink-film-ring';
    ring.style.cssText = 'position:fixed;left:48px;top:48px;width:34px;height:34px;border:2px solid #7132F5;border-radius:50%;z-index:2147483646;pointer-events:none;opacity:0;transform:translate(-10px,-10px)';
    document.documentElement.appendChild(ring);
    document.documentElement.appendChild(el);
    window.__winkCursor = el;
    window.__winkRing = ring;
    window.addEventListener('mousemove', (e) => {
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
      ring.style.left = e.clientX + 'px';
      ring.style.top = e.clientY + 'px';
    }, true);
    window.addEventListener('mousedown', () => { ring.style.opacity = '1'; }, true);
    window.addEventListener('mouseup', () => { ring.style.opacity = '0'; }, true);
  };
  boot();
  document.addEventListener('DOMContentLoaded', boot);
})();
"""

def ready(page):
    page.evaluate(cursor)
    page.wait_for_selector("text=the builder record on ink", timeout=20000)
    page.wait_for_timeout(400)

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    context = browser.new_context(
        viewport={"width": 1920, "height": 1080},
        record_video_dir=str(out / "live-raw"),
        record_video_size={"width": 1920, "height": 1080},
    )
    context.add_init_script(hide)
    context.add_init_script(cursor)
    page = context.new_page()
    page.goto(site + "/", wait_until="networkidle", timeout=60000)
    page.wait_for_selector("text=the builder record on ink", timeout=20000)
    page.wait_for_function("document.querySelectorAll('.rail-icon').length >= 8", timeout=20000)
    page.evaluate("""async () => {
      const names = ['home','catalog','hookit','releases','lookup','ask','docs','methodology','developers','claim','research','dapp','registry'];
      await Promise.all(names.map((name) => fetch('/brand/rail/' + name + '.svg').then((r) => r.text())));
    }""")
    page.evaluate("document.querySelectorAll('nextjs-portal').forEach((el) => el.remove())")
    page.wait_for_timeout(1200)
    box = page.locator("#shell-q").bounding_box()
    page.mouse.move(box["x"] + 80, box["y"] + box["height"]/2, steps=22)
    page.wait_for_timeout(220)
    page.mouse.click(box["x"] + 80, box["y"] + box["height"]/2)
    page.locator("#shell-q").fill("")
    page.keyboard.type("hookit", delay=110)
    page.wait_for_timeout(360)
    btn = page.locator("form.catalog-search").first.locator("button[type=submit]")
    b = btn.bounding_box()
    page.mouse.move(b["x"] + b["width"]/2, b["y"] + b["height"]/2, steps=16)
    page.wait_for_timeout(140)
    page.mouse.click(b["x"] + b["width"]/2, b["y"] + b["height"]/2)
    page.wait_for_url("**/explore?q=hookit", timeout=20000)
    page.wait_for_selector("text=hookit coins", timeout=20000)
    page.evaluate("document.querySelectorAll('nextjs-portal').forEach((el) => el.remove())")
    page.wait_for_timeout(1600)
    link = page.locator("a[href='/project/hookit']").first
    lb = link.bounding_box()
    page.mouse.move(lb["x"] + 40, lb["y"] + lb["height"]/2, steps=18)
    page.wait_for_timeout(180)
    page.mouse.click(lb["x"] + 40, lb["y"] + lb["height"]/2)
    page.wait_for_url("**/project/hookit", timeout=20000)
    page.wait_for_selector("text=the record", timeout=20000)
    page.evaluate("document.querySelectorAll('nextjs-portal').forEach((el) => el.remove())")
    page.wait_for_timeout(1600)
    page.get_by_role("heading", name="contracts").scroll_into_view_if_needed()
    page.evaluate("document.querySelectorAll('nextjs-portal').forEach((el) => el.remove())")
    page.wait_for_timeout(2800)
    page.wait_for_timeout(6000)
    video = page.video
    context.close()
    browser.close()
    Path(video.path()).replace(out / "live.webm")
print("captured")
`,
);

const recordPy = join(tmp, "record.py");
writeFileSync(
  recordPy,
  `
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

html = Path(sys.argv[1]).resolve()
dest = Path(sys.argv[2])
seconds = float(sys.argv[3])
fps = 30
frames = int(round(seconds * fps))
frame_dir = dest.parent / (dest.stem + "-frames")
frame_dir.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    page.goto(html.as_uri(), wait_until="load")
    page.wait_for_timeout(200)
    for i in range(frames):
        page.evaluate(f"window.seek({i / fps})")
        page.screenshot(path=str(frame_dir / f"f-{i:04d}.png"), full_page=False)
    browser.close()
print(frames)
`,
);

const audioPy = join(tmp, "audio.py");
writeFileSync(
  audioPy,
  `
import math, sys, wave
import numpy as np

dest = sys.argv[1]
seconds = float(sys.argv[2])
sr = 48000
n = int(seconds * sr)
t = np.arange(n) / sr
rng = np.random.default_rng(7)

def env_at(times, length, amp):
    out = np.zeros(n)
    for start in times:
        i0 = int(start * sr)
        i1 = min(n, i0 + int(length * sr))
        if i0 >= n or i1 <= i0:
            continue
        tt = np.arange(i1 - i0) / sr
        out[i0:i1] += amp * np.exp(-tt * (3.2 / length))
    return out

# original bed: quiet fifths, not a borrowed track
pad = (
    0.07 * np.sin(2 * np.pi * 55.0 * t)
    + 0.045 * np.sin(2 * np.pi * 82.41 * t)
    + 0.03 * np.sin(2 * np.pi * 110.0 * t)
    + 0.018 * np.sin(2 * np.pi * 164.81 * t + 0.4)
)
pulse = 0.55 + 0.45 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.0 * t)) ** 1.4
pad *= pulse
# slow high shimmer
shimmer = 0.012 * np.sin(2 * np.pi * 659.25 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t))

kick_times = np.arange(0.4, seconds - 0.4, 0.5)
kick = np.zeros(n)
for start in kick_times:
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.18 * sr))
    tt = np.arange(i1 - i0) / sr
    freq = 92 * np.exp(-tt * 14) + 38
    kick[i0:i1] += 0.22 * np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 16)

hat = np.zeros(n)
for start in np.arange(0.65, seconds - 0.3, 0.25):
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.04 * sr))
    noise = rng.normal(0, 1, i1 - i0)
    hat[i0:i1] += 0.035 * noise * np.linspace(1, 0, i1 - i0)

# typewriter on the open line
type_times = [0.38 + i * 0.12 for i in range(len("open a project."))]
clicks = np.zeros(n)
for start in type_times:
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.028 * sr))
    tt = np.arange(i1 - i0) / sr
    clicks[i0:i1] += 0.16 * np.sin(2 * np.pi * 1850 * tt) * np.exp(-tt * 90)
    clicks[i0:i1] += 0.05 * rng.normal(0, 1, i1 - i0) * np.exp(-tt * 70)

# search typing later in the live section
search_times = [8.15 + i * 0.11 for i in range(6)]
for start in search_times:
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.024 * sr))
    tt = np.arange(i1 - i0) / sr
    clicks[i0:i1] += 0.13 * np.sin(2 * np.pi * 1620 * tt) * np.exp(-tt * 95)

hits = env_at([3.28, 6.4, 10.6, 13.4, 20.4, 25.75, 30.95], 0.28, 1.0)
hit_tone = np.zeros(n)
for start, freq in [(3.28, 196), (6.4, 146.8), (10.6, 174.6), (13.4, 220), (20.4, 164.8), (25.75, 196), (30.95, 130.8)]:
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.42 * sr))
    tt = np.arange(i1 - i0) / sr
    hit_tone[i0:i1] += 0.18 * np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 7)

whoosh = np.zeros(n)
for start in [5.85, 20.15, 25.5, 30.7]:
    i0 = int(start * sr)
    i1 = min(n, i0 + int(0.38 * sr))
    tt = np.arange(i1 - i0) / sr
    noise = rng.normal(0, 1, i1 - i0)
    whoosh[i0:i1] += 0.08 * noise * np.sin(np.pi * tt / 0.38) ** 2

mix = pad + shimmer + kick + hat + clicks + hit_tone * hits + whoosh
# short open silence, matching a clean start
fade_in = np.clip(t / 0.28, 0, 1)
fade_out = np.clip((seconds - t) / 0.7, 0, 1)
mix *= fade_in * fade_out
peak = np.max(np.abs(mix)) or 1
mix = mix / peak * 0.92
# stereo width
delay = int(0.012 * sr)
right = np.concatenate([np.zeros(delay), mix[:-delay]])
left = mix
stereo = np.stack([left, right * 0.96], axis=1)
pcm = np.clip(stereo * 32767, -32767, 32767).astype(np.int16)
with wave.open(dest, "wb") as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(sr)
    wav.writeframes(pcm.tobytes())
print(dest)
`,
);

console.log("capturing live desk");
run("python3", [capturePy, SITE, tmp], { stdio: "inherit" });
if (!statSync(join(tmp, "live.webm")).size) throw new Error("empty live capture");
const liveRaw = join(tmp, "live.webm");
const liveClean = join(tmp, "live-clean.webm");
const liveRawSeconds = Number(probe(liveRaw, "format=duration"));
if (!(liveRawSeconds > 8)) throw new Error(`live capture too short: ${liveRawSeconds}`);
execFileSync(
  FFMPEG,
  ["-y", "-i", liveRaw, "-t", String(Math.max(1, liveRawSeconds - 0.45)), "-c:v", "libvpx", "-b:v", "8M", "-an", liveClean],
  { stdio: "ignore" },
);
if (!statSync(liveClean).size) throw new Error("empty cleaned live capture");
const liveCleanSeconds = Number(probe(liveClean, "format=duration"));
if (!(liveCleanSeconds > LIVE_S)) throw new Error(`cleaned live capture too short: ${liveCleanSeconds}`);

writeFileSync(join(tmp, "close.html"), closeHtml());

console.log("rendering open");
run("python3", [recordPy, join(tmp, "open.html"), join(tmp, "open.mp4"), String(OPEN_S)], { stdio: "inherit" });
console.log("rendering close");
run("python3", [recordPy, join(tmp, "close.html"), join(tmp, "close.mp4"), String(CLOSE_S)], { stdio: "inherit" });

function encodeFrames(stem, seconds) {
  const dest = join(tmp, `${stem}.mp4`);
  execFileSync(
    FFMPEG,
    [
      "-y",
      "-framerate",
      String(FPS),
      "-start_number",
      "0",
      "-i",
      join(tmp, `${stem}-frames`, "f-%04d.png"),
      "-t",
      String(seconds),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "16",
      "-preset",
      "medium",
      dest,
    ],
    { stdio: "ignore" },
  );
  return dest;
}

const openMp4 = encodeFrames("open", OPEN_S);
const closeMp4 = encodeFrames("close", CLOSE_S);

const trimPy = join(tmp, "trim.py");
writeFileSync(
  trimPy,
  `
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
webm, ffmpeg = sys.argv[1], sys.argv[2]
out = Path(tempfile.mkdtemp(prefix="wink-trim-"))
subprocess.check_call([ffmpeg, "-y", "-i", webm, "-vf", "fps=10", str(out / "f-%03d.png")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
frames = sorted(out.glob("f-*.png"))

def is_live(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    pix = im.load()
    purple = dark = total = 0
    for y in range(0, h, 8):
        for x in range(0, w, 8):
            r, g, b = pix[x, y]
            total += 1
            if r > 80 and b > 180 and g < 120:
                purple += 1
            if r < 40 and g < 40 and b < 40:
                dark += 1
    return purple / total > 0.002 and dark / total > 0.001

for i, frame in enumerate(frames):
    if is_live(frame):
        print(i / 10)
        break
else:
    print(0)
`,
);
let liveStart = Number(run("python3", [trimPy, liveClean, FFMPEG]).trim());
if (!Number.isFinite(liveStart)) throw new Error("could not find live start");
liveStart += 0.25;
if (!(liveCleanSeconds - liveStart >= LIVE_S - 0.15)) {
  throw new Error(`live desk after trim too short: start ${liveStart} of ${liveCleanSeconds}`);
}
console.log(`live start ${liveStart.toFixed(2)}s`);

const liveMp4 = join(tmp, "live.mp4");
const liveHead = join(tmp, "live-head.png");
for (let attempt = 0; attempt < 4; attempt += 1) {
  execFileSync(
    FFMPEG,
    [
      "-y",
      "-i",
      liveClean,
      "-ss",
      String(liveStart),
      "-t",
      String(LIVE_S),
      "-vf",
      `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,tpad=stop_mode=clone:stop_duration=0.4,format=yuv420p`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "16",
      "-an",
      liveMp4,
    ],
    { stdio: "ignore" },
  );
  execFileSync(FFMPEG, ["-y", "-i", liveMp4, "-frames:v", "1", "-update", "1", liveHead], { stdio: "ignore" });
  if (statSync(liveHead).size >= 150000) break;
  liveStart += 0.15;
  if (!(liveCleanSeconds - liveStart >= LIVE_S - 0.15)) {
    throw new Error("live desk open is blank");
  }
  console.log(`live start retry ${liveStart.toFixed(2)}s`);
}
if (statSync(liveHead).size < 150000) throw new Error("live desk open is blank");
const liveSeconds = Number(probe(liveMp4, "format=duration"));
if (!(liveSeconds >= LIVE_S - 0.15)) throw new Error(`live desk clip too short: ${liveSeconds}`);
const liveTail = join(tmp, "live-tail.png");
execFileSync(FFMPEG, ["-y", "-sseof", "-0.08", "-i", liveMp4, "-update", "1", liveTail], { stdio: "ignore" });
if (statSync(liveTail).size < 50000) throw new Error("live desk tail is blank");
const closeHead = join(tmp, "close-head.png");
execFileSync(FFMPEG, ["-y", "-i", closeMp4, "-frames:v", "1", "-update", "1", closeHead], { stdio: "ignore" });
if (statSync(closeHead).size < 20000) throw new Error("close open is blank");
execFileSync(
  "python3",
  [
    "-c",
    "from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert('RGB'); left=im.getpixel((40,40)); right=im.getpixel((im.width-40,40)); night=right[0]<18 and right[1]<18 and right[2]<18; accent=left[0]>90 and left[2]>180 and left[1]<90; raise SystemExit(0 if night and accent else 1)",
    closeHead,
  ],
  { stdio: "ignore" },
);

const silent = join(tmp, "silent.mp4");
execFileSync(
  FFMPEG,
  [
    "-y",
    "-i",
    openMp4,
    "-i",
    liveMp4,
    "-i",
    closeMp4,
    "-filter_complex",
    "[0:v][1:v][2:v]concat=n=3:v=1:a=0,format=yuv420p[v]",
    "-map",
    "[v]",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "16",
    silent,
  ],
  { stdio: "ignore" },
);

const wav = join(tmp, "bed.wav");
run("python3", [audioPy, wav, String(TOTAL_S)], { stdio: "inherit" });

const dest = join(OUT, "opening-1920x1080.mp4");
rmSync(dest, { force: true });
execFileSync(
  FFMPEG,
  [
    "-y",
    "-i",
    silent,
    "-i",
    wav,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "16",
    "-preset",
    "medium",
    "-af",
    "loudnorm=I=-14:TP=-1.5:LRA=8",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-shortest",
    "-movflags",
    "+faststart",
    dest,
  ],
  { stdio: "inherit" },
);

const seconds = Number(probe(dest, "format=duration"));
if (!(seconds >= 30)) throw new Error(`opening film too short: ${seconds}`);
const streams = probe(dest, "stream=codec_type");
if (!streams.includes("audio")) throw new Error("opening film has no audio");
const kb = statSync(dest).size / 1024;
if (kb < 800) throw new Error(`opening film too small: ${kb.toFixed(0)} KB`);
console.log(`opening-1920x1080.mp4  ${W}x${H}  ${seconds.toFixed(2)}s  ${kb.toFixed(0)} KB`);
