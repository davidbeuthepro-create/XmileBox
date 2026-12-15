// Planche de la campagne 2027 : messages en lignes, photos en colonnes.
// node pubs/meta-hyrox/_source/planche-2027.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.resolve(__dirname, '..', 'campagne-2027');
const F = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);

const MSG = [
  ['M1-objectif-2027', 'M1 · Objectif 2027', "L'élan de janvier, sans le mot « résolution »"],
  ['M2-mechelen-mars', 'M2 · Hyrox Mechelen', 'Une date, un défi concret. Jusqu\'à fin février'],
  ['M3-jamais-fait', 'M3 · Jamais fait ? Parfait', 'Lever la peur du débutant'],
];
const PH = [
  ['A-airbike', 'A · Le sourire'],
  ['B-wallball-coach', 'B · Le coach'],
  ['C-skierg', "C · L'énergie"],
  ['D-video-hero', 'D · La vidéo du site'],
];

// vignette de la version vidéo : une image prise à 0,5 s
const thumb = (id) => {
  const out = path.join(__dirname, '.html', `thumb-${id}.jpg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '0.5', '-i', path.join(DIR, 'story', `${id}__D-video-hero-1080x1920.mp4`), '-frames:v', '1', out]);
  return out;
};

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${F('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${F('barlow-latin-500-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${F('barlow-condensed-latin-600-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1880px;background:#FBF8F2;color:#11261F;font-family:Barlow,sans-serif;padding:56px 56px 64px}
h1{font:400 80px/1 Bebas;text-transform:uppercase}
h1 span{color:#E0610A}
.lead{font-size:24px;margin:12px 0 36px;color:#2A3B35;font-weight:500}
table{border-collapse:separate;border-spacing:22px 0;margin-left:-22px}
th{font:600 22px/1 BarlowC;text-transform:uppercase;letter-spacing:.12em;color:#E0610A;text-align:left;padding:0 0 14px}
td{vertical-align:top;padding-bottom:30px}
.m{width:250px;padding-top:6px}
.m b{display:block;font:400 40px/1 Bebas;text-transform:uppercase}
.m span{display:block;font-size:20px;color:#5E6D67;margin-top:8px;font-weight:500}
img{width:340px;height:604px;border-radius:14px;display:block}
.vid{position:relative}
.play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:110px;height:110px;border-radius:50%;background:#F97316;display:flex;align-items:center;justify-content:center;padding-left:8px}
.dur{position:absolute;right:12px;top:12px;background:rgba(0,0,0,.7);color:#fff;font:600 20px/1 BarlowC;letter-spacing:.08em;padding:8px 10px;border-radius:8px}
</style></head><body>
<h1>Hyrox début 2027 · <span>12 stories</span></h1>
<p class="lead">3 messages × 3 photos + la vidéo du site. Cible : novices 25-40 ans autour de Woluwe. Objectif : séance d'essai gratuite.</p>
<table><tr><th></th>${PH.map((p) => `<th>${p[1]}</th>`).join('')}</tr>
${MSG.map((m) => `<tr><td class="m"><b>${m[1]}</b><span>${m[2]}</span></td>${PH.map((p) => p[0].startsWith('D') ? `<td class="vid"><img src="file://${thumb(m[0])}" alt=""><span class="play"><svg width="54" height="54" viewBox="0 0 24 24"><polygon points="8 5 19 12 8 19" fill="#11261F"/></svg></span><span class="dur">VIDÉO 7 S</span></td>` : `<td><img src="file://${path.join(DIR, 'story', `${m[0]}__${p[0]}-1080x1920.jpg`)}" alt=""></td>`).join('')}</tr>`).join('')}
</table></body></html>`;

(async () => {
  const file = path.join(__dirname, '.html', 'planche-2027.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  const png = path.join(__dirname, '.html', 'planche-2027.png');
  await page.screenshot({ path: png, fullPage: true });
  await browser.close();
  execFileSync('convert', [png, '-quality', '88', path.join(DIR, 'planche-campagne-2027.jpg')]);
  console.log('campagne-2027/planche-campagne-2027.jpg');
})();
