// Planche de la campagne 2027 : messages en lignes, photos en colonnes.
// node pubs/meta-hyrox/_source/planche-2027.cjs          (version sombre)
// node pubs/meta-hyrox/_source/planche-2027.cjs clair    (version claire)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.resolve(__dirname, '..', 'campagne-2027');
const CLAIR = process.argv[2] === 'clair';
const STORY = CLAIR ? 'story-clair' : 'story';
const F = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);

const MSG = [
  ['M1-objectif-2027', 'M1 · Objectif 2027', "L'élan de janvier, sans le mot « résolution »"],
  ['M2-mechelen-mars', 'M2 · Hyrox Mechelen', 'Une date, un défi concret. Jusqu\'à fin février'],
  ['M3-jamais-fait', 'M3 · Jamais fait\u00a0? Parfait', 'Lever la peur du débutant'],
];
const PH = [
  ['A-sled-pull-course', 'A · La course'],
  ['B-sled-push', 'B · Le traîneau'],
  ['C-skierg', 'C · Le SkiErg'],
  ['D-wallball-coach', 'D · Le coach'],
  ['E-airbike', 'E · Le sourire'],
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${F('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${F('barlow-latin-500-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${F('barlow-condensed-latin-600-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:2010px;background:#FBF8F2;color:#11261F;font-family:Barlow,sans-serif;padding:56px 56px 64px}
h1{font:400 80px/1 Bebas;text-transform:uppercase}
h1 span{color:#E0610A}
.lead{font-size:24px;margin:12px 0 36px;color:#2A3B35;font-weight:500}
table{border-collapse:separate;border-spacing:22px 0;margin-left:-22px}
th{font:600 22px/1 BarlowC;text-transform:uppercase;letter-spacing:.12em;color:#E0610A;text-align:left;padding:0 0 14px}
td{vertical-align:top;padding-bottom:30px}
.m{width:250px;padding-top:6px}
.m b{display:block;font:400 40px/1 Bebas;text-transform:uppercase}
.m span{display:block;font-size:20px;color:#5E6D67;margin-top:8px;font-weight:500}
img{width:310px;height:551px;border-radius:14px;display:block${CLAIR ? ';box-shadow:0 0 0 1px #E8DFD0,0 6px 18px rgba(17,38,31,.08)' : ''}}
</style></head><body>
<h1>Hyrox début 2027 · <span>15 stories${CLAIR ? ' · version claire' : ''}</span></h1>
<p class="lead">3 messages × 5 photos. Cible : novices 25-40 ans autour de la salle. Objectif : séance d'essai gratuite.</p>
<table><tr><th></th>${PH.map((p) => `<th>${p[1]}</th>`).join('')}</tr>
${MSG.map((m) => `<tr><td class="m"><b>${m[1]}</b><span>${m[2]}</span></td>${PH.map((p) => `<td><img src="file://${path.join(DIR, STORY, `${m[0]}__${p[0]}-1080x1920.jpg`)}" alt=""></td>`).join('')}</tr>`).join('')}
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
  const out = CLAIR ? 'planche-campagne-2027-clair.jpg' : 'planche-campagne-2027.jpg';
  execFileSync('convert', [png, '-quality', '88', path.join(DIR, out)]);
  console.log('campagne-2027/' + out);
})();
