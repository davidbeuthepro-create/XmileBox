// Story vidéo Hyrox 1080x1920, 15 s, sans son (ajouter une musique libre de droits dans le Gestionnaire de publicités).
// Lancer depuis la racine du dépôt : node pubs/meta-hyrox/_source/video.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(__dirname, '..', 'story');
const TMP = path.join(__dirname, '.video');
const VID = (f) => path.join(ROOT, 'src/assets/video', f);
const FONT = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
const LOGO_W = 'file://' + path.join(__dirname, 'logo-white.png');
const C = { orange: '#F97316', green: '#11261F' };

// Plans : source, début, fin (secondes dans la source)
const CLIPS = [
  { src: 'hyrox.mp4', a: 0.0, b: 1.2 },     // course dehors
  { src: 'hyrox.mp4', a: 1.45, b: 2.05 },   // chaussures
  { src: 'ambiance.mp4', a: 7.0, b: 9.2 },  // wall balls
  { src: 'ambiance.mp4', a: 32.6, b: 34.8 },// sandbag lunges
  { src: 'hyrox.mp4', a: 3.7, b: 4.9 },     // le coach donne le départ
  { src: 'hyrox.mp4', a: 5.0, b: 5.95 },    // effort
  { src: 'ambiance.mp4', a: 39.2, b: 41.8 },// SkiErg
  { src: 'ambiance.mp4', a: 42.0, b: 45.6 },// SkiErg, fond du carton final
];

// Textes : de t0 à t1 (secondes dans la vidéo finale)
const dur = CLIPS.map((c) => c.b - c.a);
const at = (i) => dur.slice(0, i).reduce((x, y) => x + y, 0);
const END = at(CLIPS.length);
const BEATS = [
  { t0: 0, t1: at(2), h: '<span class="acc">8 km</span><br>de course.' },
  { t0: at(2), t1: at(4), h: '<span class="acc">8 stations.</span>' },
  { t0: at(4), t1: at(6), h: 'Un <span class="acc">coach</span><br>avec toi.' },
  { t0: at(6), t1: at(7), h: "Jusqu'à ta première<br><span class=\"acc\">ligne d'arrivée.</span>" },
  { t0: at(7), t1: END, end: true },
];

const css = `
@font-face{font-family:Bebas;src:url(${FONT('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${FONT('barlow-latin-500-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${FONT('barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:700;src:url(${FONT('barlow-condensed-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
body{font-family:Barlow,sans-serif;position:relative;color:#fff}
.scrim{position:absolute;left:0;right:0;top:820px;bottom:0;background:linear-gradient(180deg,rgba(11,26,21,0),rgba(11,26,21,.78) 45%,rgba(11,26,21,.6))}
.txt{position:absolute;left:72px;right:72px;bottom:430px}
.eyebrow{font:600 30px/1 BarlowC;text-transform:uppercase;letter-spacing:.14em;color:${C.orange};display:flex;align-items:center;gap:.55em;margin-bottom:24px}
.eyebrow::before{content:"";width:.5em;height:.5em;border-radius:50%;background:${C.orange}}
.h{font-family:Bebas;text-transform:uppercase;line-height:.9;font-size:176px;text-shadow:0 4px 30px rgba(0,0,0,.35)}
.acc{color:${C.orange}}
.end{position:absolute;inset:0;background:rgba(17,38,31,.86)}
.endtxt{position:absolute;left:72px;right:72px;top:520px;display:flex;flex-direction:column;align-items:flex-start}
.endtxt .logo{width:220px;margin-bottom:70px}
.endtxt .h{font-size:150px}
.sub{font-size:38px;line-height:1.3;font-weight:500;margin-top:30px;color:rgba(255,255,255,.92)}
.cta{display:inline-flex;align-items:center;gap:.4em;background:${C.orange};color:${C.green};font:700 36px/1 BarlowC;text-transform:uppercase;letter-spacing:.04em;border-radius:999px;padding:26px 38px;margin-top:48px}
.foot{font-size:27px;font-weight:500;color:rgba(255,255,255,.8);margin-top:28px}
`;
const chevron = `<svg width="0.9em" height="0.9em" viewBox="0 0 24 24" fill="none" stroke="${C.green}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5 16 12 9 19"/></svg>`;

function beatHtml(b) {
  const body = b.end
    ? `<div class="end"></div><div class="endtxt">
        <img class="logo" src="${LOGO_W}" alt="">
        <div class="eyebrow">Cours Hyrox · Woluwe</div>
        <div class="h">Ta séance d'essai<br><span class="acc">est gratuite.</span></div>
        <p class="sub">Débutant ou confirmé, le coach adapte l'allure, les charges et les stations à ton niveau.</p>
        <span class="cta">Réserve ta séance${chevron}</span>
        <div class="foot">Woluwe, à l'est de Bruxelles · Parking privé gratuit</div></div>`
    : `<div class="scrim"></div><div class="txt"><div class="eyebrow">Cours Hyrox · Woluwe</div><div class="h">${b.h}</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch();
  const overlays = [];
  for (const [i, b] of BEATS.entries()) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const file = path.join(TMP, `beat${i}.html`);
    fs.writeFileSync(file, beatHtml(b));
    await page.goto('file://' + file);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const png = path.join(TMP, `beat${i}.png`);
    await page.screenshot({ path: png, omitBackground: true });
    await page.close();
    overlays.push(png);
  }
  await browser.close();

  // ffmpeg : découpe, recadrage 9:16, 30 i/s, enchaînement, puis textes posés aux bons moments
  const args = ['-y', '-v', 'error'];
  CLIPS.forEach((c) => args.push('-ss', String(c.a), '-t', String(c.b - c.a), '-i', VID(c.src)));
  overlays.forEach((o) => args.push('-loop', '1', '-t', END.toFixed(2), '-i', o));
  let fc = '';
  CLIPS.forEach((c, i) => {
    fc += `[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v${i}];`;
  });
  fc += CLIPS.map((_, i) => `[v${i}]`).join('') + `concat=n=${CLIPS.length}:v=1:a=0[base];`;
  let last = 'base';
  BEATS.forEach((b, i) => {
    const inp = CLIPS.length + i;
    const fadeIn = b.end ? `,fade=t=in:st=${b.t0.toFixed(2)}:d=0.35:alpha=1` : '';
    fc += `[${inp}:v]format=rgba${fadeIn}[o${i}];[${last}][o${i}]overlay=0:0:enable='between(t,${b.t0.toFixed(2)},${(b.t1 - 0.001).toFixed(3)})'[s${i}];`;
    last = `s${i}`;
  });
  fc = fc.replace(/;$/, '');
  const out = path.join(OUT, '07-video-hyrox-15s-1080x1920.mp4');
  args.push('-filter_complex', fc, '-map', `[${last}]`, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', '30', '-t', END.toFixed(2), out);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  console.log(path.relative(ROOT, out), END.toFixed(2) + ' s');
})();
