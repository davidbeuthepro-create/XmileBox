// Campagne Hyrox début 2027 : 3 messages x 3 photos = 9 stories 1080x1920.
// Lancer depuis la racine du dépôt : node pubs/meta-hyrox/_source/campagne-2027.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(__dirname, '..', 'campagne-2027', 'story');
const TMP = path.join(__dirname, '.html');
const FONT = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
const PHOTO = (f) => 'file://' + path.join(__dirname, 'photos', f);
const LOGO_W = 'file://' + path.join(__dirname, 'logo-white.png');
const C = { orange: '#F97316', green: '#11261F' };
const NB = ' '; // espace insécable avant ? et :

const MESSAGES = [
  {
    id: 'M1-objectif-2027',
    eyebrow: 'Cours Hyrox · Woluwe',
    h: "2027,<br><acc>l'année de ton<br>premier Hyrox.</acc>",
    sub: `Tu pars de zéro${NB}? Le coach adapte l'allure, les charges et les stations à ton niveau.`,
  },
  {
    id: 'M2-mechelen-mars',
    eyebrow: 'Nekkerhal, du 3 au 7 mars 2027',
    h: 'Hyrox Mechelen.<br><acc>On te prépare.</acc>', size: 156,
    sub: 'Même si tu pars de zéro, le coach te prépare semaine après semaine, en groupe.',
  },
  {
    id: 'M3-jamais-fait',
    eyebrow: 'Cours Hyrox · débutants bienvenus',
    h: `Jamais fait<br>d'Hyrox${NB}?<br><acc>Parfait.</acc>`,
    sub: "Le coach t'apprend chaque station, une par une. Tu t'entraînes en groupe, à ton rythme.",
  },
];

// x : cadrage horizontal (0 = bord gauche, 1 = bord droit) ; y : décalage vers le bas en px
// pour que le visage tombe entre le titre et le bouton.
const PHOTOS = [
  { id: 'A-airbike', file: 'airbike-sourire.jpg', x: 0.7, y: 70 },
  { id: 'B-wallball-coach', file: 'wallball-coach.jpg', x: 1, y: 280 },
  { id: 'C-skierg', file: 'skierg-femme.jpg', x: 0.55, y: 140 },
];

// Version D : la vidéo du hero de l'accueil, mise à 1080 px de large et posée à y px du haut.
const VIDEO = { id: 'D-video-hero', file: path.join(ROOT, 'src/assets/video/hero-accueil.mp4'), y: 260 };

const STRIP = ['Parking gratuit sur place', 'Locaux nickel', "Woluwe, à l'est de Bruxelles"];
const CTA = "Réserve ta séance d'essai gratuite";

const chevron = `<svg width="0.9em" height="0.9em" viewBox="0 0 24 24" fill="none" stroke="${C.green}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"/></svg>`;
const acc = (s) => s.replace(/<acc>/g, '<span class="acc">').replace(/<\/acc>/g, '</span>');

function html(m, p, video = false) {
  // photo 1333x2000 mise à 1920 px de haut = 1280 px de large, recadrée à 1080
  const ox = video ? 0 : Math.round((1280 - 1080) * p.x);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${FONT('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${FONT('barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(${FONT('barlow-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${FONT('barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:700;src:url(${FONT('barlow-condensed-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{background:${video ? 'transparent' : '#000'};font-family:Barlow,sans-serif;-webkit-font-smoothing:antialiased;position:relative;color:#fff}
.ph{position:absolute;left:${-ox}px;top:${p.y}px;height:1920px;width:1280px;object-fit:cover;filter:contrast(1.04) saturate(.96);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 ${p.y > 100 ? 300 : 120}px);mask-image:linear-gradient(180deg,transparent 0,#000 ${p.y > 100 ? 300 : 120}px)}
.top{position:absolute;inset:0 0 auto 0;height:900px;background:linear-gradient(180deg,rgba(0,0,0,.95) 0,rgba(0,0,0,.9) ${p.y}px,rgba(0,0,0,.72) 640px,rgba(0,0,0,0) 900px)}
.bot{position:absolute;inset:auto 0 0 0;height:940px;background:linear-gradient(0deg,rgba(0,0,0,.95) 0,rgba(0,0,0,.9) 500px,rgba(0,0,0,.68) 680px,rgba(0,0,0,0) 940px)}
.head{position:absolute;left:72px;right:72px;top:290px}
.eyebrow{font:600 30px/1 BarlowC;text-transform:uppercase;letter-spacing:.14em;color:${C.orange};display:flex;align-items:center;gap:.55em;margin-bottom:22px}
.eyebrow::before{content:"";width:.5em;height:.5em;border-radius:50%;background:${C.orange};flex:none}
.h{font-family:Bebas;text-transform:uppercase;line-height:.9;font-size:${m.size || 134}px;letter-spacing:.005em}
.acc{color:${C.orange}}
.foot{position:absolute;left:72px;right:72px;bottom:380px;display:flex;flex-direction:column;align-items:flex-start}
.sub{font-size:36px;line-height:1.3;font-weight:500;color:rgba(255,255,255,.94);max-width:930px}
.row{display:flex;align-items:center;justify-content:space-between;align-self:stretch;margin-top:30px}
.cta{display:inline-flex;align-items:center;gap:.4em;background:${C.orange};color:${C.green};font:700 34px/1 BarlowC;text-transform:uppercase;letter-spacing:.04em;border-radius:999px;padding:24px 34px;white-space:nowrap}
.logo{width:124px}
.strip{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:26px;font-size:25px;font-weight:600;color:rgba(255,255,255,.86)}
.strip span{display:flex;align-items:center;gap:10px}
.strip span::before{content:"";width:9px;height:9px;border-radius:50%;background:${C.orange}}
</style></head><body>
${video ? '' : `<img class="ph" src="${PHOTO(p.file)}" alt="">`}
<div class="top"></div><div class="bot"></div>
<div class="head"><div class="eyebrow">${m.eyebrow}</div><div class="h">${acc(m.h)}</div></div>
<div class="foot">
  <p class="sub">${m.sub}</p>
  <div class="row"><span class="cta">${CTA}${chevron}</span><img class="logo" src="${LOGO_W}" alt="Xmile CrossFit"></div>
  <div class="strip">${STRIP.map((s) => `<span>${s}</span>`).join('')}</div>
</div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch();
  for (const m of MESSAGES) {
    for (const p of PHOTOS) {
      const name = `${m.id}__${p.id}`;
      const file = path.join(TMP, name + '.html');
      fs.writeFileSync(file, html(m, p));
      const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
      await page.goto('file://' + file);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const png = path.join(TMP, name + '.png');
      await page.screenshot({ path: png });
      await page.close();
      const jpg = path.join(OUT, `${name}-1080x1920.jpg`);
      execFileSync('convert', [png, '-quality', '92', '-sampling-factor', '4:4:4', jpg]);
      console.log(path.relative(ROOT, jpg));
    }
    // Version D : textes et fondus en calque transparent, posés sur la vidéo par ffmpeg
    const name = `${m.id}__${VIDEO.id}`;
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, html(m, VIDEO, true));
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto('file://' + file);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const png = path.join(TMP, name + '.png');
    await page.screenshot({ path: png, omitBackground: true });
    await page.close();
    const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VIDEO.file]).toString().trim();
    const mp4 = path.join(OUT, `${name}-1080x1920.mp4`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', VIDEO.file, '-loop', '1', '-i', png,
      '-filter_complex', `color=c=black:s=1080x1920:r=30:d=${dur}[bg];[0:v]scale=1080:-2:flags=lanczos,fps=30,setsar=1[v];[bg][v]overlay=0:${VIDEO.y}:shortest=1[b];[1:v]format=rgba[o];[b][o]overlay=0:0:shortest=1,format=yuv420p[out]`,
      '-map', '[out]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-movflags', '+faststart', '-t', dur, mp4]);
    console.log(path.relative(ROOT, mp4));
  }
  await browser.close();
})();
