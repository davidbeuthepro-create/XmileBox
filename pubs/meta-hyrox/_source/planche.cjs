// Planche de revue : toutes les pistes côte à côte. node pubs/meta-hyrox/_source/planche.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(__dirname, '..');
const F = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
const P = (d, f) => 'file://' + path.join(OUT, d, f);

const COLS = [
  { id: '01-pas-besoin-detre-coureur', vague: 'Vague 1', usp: 'Coaching · peur du débutant', nom: "Pas besoin d'être coureur" },
  { id: '02-ligne-darrivee', vague: 'Vague 1', usp: 'Dépassement de soi', nom: "8 km. 8 stations." },
  { id: '03-un-coach-pas-une-appli', vague: 'Vague 1', usp: 'Coaching · expertise', nom: 'Un coach. Pas une appli.' },
  { id: '07-video', vague: 'Vague 1', usp: 'Dépassement · vidéo 15 s', nom: 'Story vidéo', video: true },
  { id: '04-binome', vague: 'Vague 2', usp: 'Communauté · duo', nom: 'Ton binôme' },
  { id: '05-la-box-crie', vague: 'Vague 2', usp: 'Communauté · jour de course', nom: 'La box crie plus fort' },
  { id: '06-parking-retargeting', vague: 'Retargeting', usp: 'Parking · propreté · horaires', nom: 'Tu te gares devant' },
];

const col = (c) => `<div class="col">
  <span class="tag ${c.vague === 'Vague 1' ? 'v1' : c.vague === 'Vague 2' ? 'v2' : 'rt'}">${c.vague}</span>
  <div class="nom">${c.nom}</div>
  <div class="usp">${c.usp}</div>
  ${c.video
    ? `<div class="vid"><img src="${'file://' + path.join(__dirname, '.video/thumb.jpg')}" alt=""><span class="play"><svg width="60" height="60" viewBox="0 0 24 24"><polygon points="8 5 19 12 8 19" fill="#11261F"/></svg></span></div><div class="note">1080×1920 · 15 s · sans son</div>`
    : `<img class="sq" src="${P('carre', c.id + '-1080x1080.jpg')}" alt=""><img class="st" src="${P('story', c.id + '-1080x1920.jpg')}" alt="">`}
</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${F('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${F('barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:700;src:url(${F('barlow-latin-700-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${F('barlow-condensed-latin-600-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
body{width:2600px;background:#FBF8F2;color:#11261F;font-family:Barlow,sans-serif;padding:64px 60px 70px}
h1{font:400 96px/1 Bebas;text-transform:uppercase}
h1 span{color:#E0610A}
.lead{font-size:28px;margin-top:14px;color:#2A3B35;font-weight:500}
.usps{display:flex;gap:20px;margin:36px 0 48px}
.u{background:#fff;border:2px solid #E8DFD0;border-radius:18px;padding:20px 26px;flex:1}
.u b{display:block;font:600 22px/1 BarlowC;text-transform:uppercase;letter-spacing:.12em;color:#E0610A;margin-bottom:10px}
.u p{font-size:25px;line-height:1.3;font-weight:500}
.grid{display:flex;gap:28px;align-items:flex-start}
.col{width:330px;display:flex;flex-direction:column;gap:12px}
.tag{align-self:flex-start;font:600 20px/1 BarlowC;text-transform:uppercase;letter-spacing:.12em;padding:9px 14px;border-radius:999px}
.v1{background:#F97316;color:#11261F}.v2{background:#11261F;color:#fff}.rt{background:#E8DFD0;color:#11261F}
.nom{font:400 44px/0.95 Bebas;text-transform:uppercase;min-height:84px;display:flex;align-items:flex-end}
.usp{font-size:21px;color:#5E6D67;font-weight:500;margin-bottom:4px}
.sq{width:330px;height:330px;border-radius:14px;display:block}
.st{width:330px;height:587px;border-radius:14px;display:block}
.vid{position:relative;width:330px;height:587px;border-radius:14px;overflow:hidden}
.vid img{width:100%;height:100%;object-fit:cover;display:block}
.play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;background:#F97316;display:flex;align-items:center;justify-content:center;padding-left:8px}
.note{font-size:21px;color:#5E6D67;font-weight:500}
</style></head><body>
<h1>Pubs Meta Hyrox · <span>brainstorm 1</span></h1>
<p class="lead">Objectif : séance d'essai gratuite. Cible 25-40 ans autour de Woluwe. Formats carré 1080×1080 et story 1080×1920.</p>
<div class="usps">
  <div class="u"><b>En accroche</b><p>Coaching, dépassement de soi, communauté (le duo, le jour de course)</p></div>
  <div class="u"><b>En réassurance sur chaque pub</b><p>Parking privé gratuit, Woluwe à l'est de Bruxelles</p></div>
  <div class="u"><b>En retargeting seulement</b><p>Propreté des vestiaires, horaires, puis le prix</p></div>
</div>
<div class="grid">${COLS.map(col).join('')}</div>
</body></html>`;

(async () => {
  const file = path.join(__dirname, '.html', 'planche.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2600, height: 1200 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  const png = path.join(__dirname, '.html', 'planche.png');
  await page.screenshot({ path: png, fullPage: true });
  await browser.close();
  execFileSync('convert', [png, '-quality', '88', path.join(OUT, 'planche-brainstorm-1.jpg')]);
  console.log('planche-brainstorm-1.jpg');
})();
