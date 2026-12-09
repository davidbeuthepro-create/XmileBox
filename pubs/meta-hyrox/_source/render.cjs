// Génère les visuels Meta Ads Hyrox (carré 1080x1080 et story 1080x1920).
// Lancer depuis la racine du dépôt : node pubs/meta-hyrox/_source/render.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(__dirname, '..');
const SRC = path.join(__dirname);
const IMG = (f) => 'file://' + path.join(ROOT, 'src/assets/img', f);
const FONT = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
const LOGO_W = 'file://' + path.join(SRC, 'logo-white.png');
const LOGO_O = 'file://' + path.join(SRC, 'logo-orange.png');

const C = { orange: '#F97316', orange600: '#E0610A', green: '#11261F', green900: '#183429', cream: '#FBF8F2', ink: '#0B1A15' };

const CTA = "Réserve ta séance d'essai gratuite";
const FOOT = "Woluwe, à l'est de Bruxelles · Parking privé gratuit";

// h : titre, <acc>…</acc> = mot en orange. sub : phrase sous le titre.
const CONCEPTS = [
  {
    id: '02-ligne-darrivee', layout: 'photo', photo: 'crossfit-cours.jpg',
    pos: { sq: '50% 32%', st: '62% 50%' }, zoom: { st: 1.15 },
    eyebrow: 'Cours Hyrox · Woluwe',
    h: "8 km. 8 stations.<br><acc>Ta première<br>ligne d'arrivée.</acc>",
    sub: 'On te prépare à ta première course Hyrox, en groupe et avec un coach.',
  },
  {
    id: '01-pas-besoin-detre-coureur', layout: 'photo', photo: 'hyrox-sourire.jpg',
    pos: { sq: '50% 22%', st: '50% 40%' }, zoom: { st: 1.08 },
    eyebrow: 'Hyrox · tous niveaux',
    h: "Pas besoin<br>d'être <acc>coureur.</acc>",
    sub: "Débutant ou confirmé, le coach adapte l'allure, les charges et les stations à ton niveau.",
  },
  {
    id: '03-un-coach-pas-une-appli', layout: 'photo', photo: 'hyrox-cours.jpg',
    pos: { sq: '50% 45%', st: '58% 50%' }, zoom: { st: 1.15 },
    eyebrow: 'Partenaire officiel Hyrox Training Club',
    h: 'Un coach.<br><acc>Pas une appli.</acc>',
    sub: 'Programmation officielle Hyrox. Le coach règle ton allure et corrige tes passages aux stations.',
  },
  {
    id: '04-binome', layout: 'photo', photo: 'duo-high-five.jpg',
    pos: { sq: '50% 12%', st: '50% 50%' },
    eyebrow: 'Hyrox en duo',
    h: { sq: "Ton <acc>binôme</acc><br>s'entraîne déjà ici.", st: "Ton <acc>binôme</acc><br>s'entraîne<br>déjà ici." },
    sub: 'Au cours, tout le monde prépare une course. Le meilleur endroit pour trouver ton partenaire de duo.',
  },
  {
    id: '06-parking-retargeting', layout: 'green', photo: 'hyrox-prep.jpg',
    pos: { sq: '50% 30%', st: '50% 0%' },
    eyebrow: 'Cours Hyrox · Woluwe',
    h: { sq: 'Tu te gares<br>devant.<br><acc>Le coach<br>gère le reste.</acc>', st: 'Tu te gares devant.<br><acc>Le coach gère<br>le reste.</acc>' },
    list: ['Parking privé gratuit', 'Vestiaires et douches nickel', 'Cours le midi, le soir et le dimanche'],
    foot: 'Avenue du Péage 63, Sint-Stevens-Woluwe',
  },
  {
    id: '05-la-box-crie', layout: 'cream', photo: 'photos/home-competition.webp',
    pos: { sq: '50% 14%', st: '52% 40%' },
    eyebrow: 'Hyrox · la communauté Xmile',
    h: 'Le jour J,<br><acc>la box crie<br>plus fort que toi.</acc>',
    sub: { sq: "Quand tu t'inscris à un Hyrox, tu n'y vas pas seul.", st: "Quand tu t'inscris à un Hyrox, tu n'y vas pas seul. On s'entraîne ensemble, on y va ensemble." },
  },
];

const chevron = (c) => `<svg width="0.9em" height="0.9em" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"/></svg>`;
const pick = (v, f) => (v && typeof v === 'object' ? v[f] : v);
const acc = (s) => s.replace(/<acc>/g, '<span class="acc">').replace(/<\/acc>/g, '</span>');

function base(w, h) {
  return `
@font-face{font-family:Bebas;src:url(${FONT('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${FONT('barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(${FONT('barlow-latin-600-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:700;src:url(${FONT('barlow-latin-700-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${FONT('barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:700;src:url(${FONT('barlow-condensed-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:Barlow,sans-serif;-webkit-font-smoothing:antialiased;position:relative}
.eyebrow{font-family:BarlowC;font-weight:600;text-transform:uppercase;letter-spacing:.14em;display:flex;align-items:center;gap:.55em}
.eyebrow::before{content:"";width:.5em;height:.5em;border-radius:50%;background:${C.orange};flex:none}
.h{font-family:Bebas;font-weight:400;text-transform:uppercase;line-height:.9;letter-spacing:.005em;text-wrap:balance}
.acc{color:${C.orange}}
.cta{display:inline-flex;align-items:center;gap:.4em;background:${C.orange};color:${C.green};font-family:BarlowC;font-weight:700;text-transform:uppercase;letter-spacing:.04em;border-radius:999px;white-space:nowrap}
.foot{font-weight:500;letter-spacing:.01em}
`;
}

function photoLayout(c, f) {
  const sq = f === 'sq';
  const W = 1080, H = sq ? 1080 : 1920;
  // Story : rien d'important dans les 250 px du haut ni sous 1540 px (barre de progression, bouton Meta, légende Reels).
  const s = sq
    ? { pad: 64, logo: 140, top: 52, eb: 25, h: 104, sub: 28, cta: 28, foot: 21, bottom: 56, fade: 200 }
    : { pad: 72, logo: 150, top: 0, eb: 30, h: 150, sub: 37, cta: 34, foot: 26, bottom: 380, fade: 300 };
  return `<!doctype html><html><head><meta charset="utf-8"><style>${base(W, H)}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${c.pos[f]};filter:contrast(1.04) saturate(.96)${c.zoom && c.zoom[f] ? `;transform:scale(${c.zoom[f]});transform-origin:${c.pos[f].split(' ')[0]} 100%` : ''}}
.topveil{position:absolute;left:0;right:0;top:0;height:${sq ? 260 : 420}px;background:linear-gradient(180deg,rgba(11,26,21,.5),rgba(11,26,21,0))}
.logo{position:absolute;left:${s.pad}px;top:${s.top}px;width:${s.logo}px}
.txt{position:absolute;z-index:1;left:${s.pad}px;right:${s.pad}px;bottom:${s.bottom}px;color:#fff;display:flex;flex-direction:column;align-items:flex-start}
.txt::before{content:"";position:absolute;z-index:-1;left:-${s.pad}px;right:-${s.pad}px;top:-${s.fade}px;bottom:-${s.bottom}px;
  background:linear-gradient(180deg,rgba(11,26,21,0) 0,rgba(11,26,21,.72) ${s.fade}px,rgba(11,26,21,.9) calc(${s.fade}px + 40%),rgba(11,26,21,.9) calc(100% - ${s.bottom}px),rgba(11,26,21,${sq ? '.9' : '.5'}) 100%)}
.eyebrow{font-size:${s.eb}px;color:${C.orange};margin-bottom:${sq ? 16 : 24}px}
.h{font-size:${s.h}px;color:#fff}
.sub{font-size:${s.sub}px;line-height:1.3;color:rgba(255,255,255,.92);margin-top:${sq ? 18 : 28}px;max-width:${sq ? 900 : 920}px;font-weight:500}
.row{display:flex;align-items:center;justify-content:space-between;align-self:stretch;margin-top:${sq ? 26 : 40}px}
.cta{font-size:${s.cta}px;padding:${sq ? '18px 28px' : '24px 36px'}}
.row .logo{position:static;width:${s.logo}px}
.foot{font-size:${s.foot}px;color:rgba(255,255,255,.8);margin-top:${sq ? 18 : 24}px}
</style></head><body>
<img class="bg" src="${IMG(c.photo)}" alt="">
${sq ? `<div class="topveil"></div><img class="logo" src="${LOGO_W}" alt="Xmile CrossFit">` : ''}
<div class="txt">
  <div class="eyebrow">${c.eyebrow}</div>
  <div class="h">${acc(pick(c.h, f))}</div>
  ${c.sub ? `<p class="sub">${pick(c.sub, f)}</p>` : ''}
  <div class="row"><span class="cta">${CTA}${chevron(C.green)}</span>${sq ? '' : `<img class="logo" src="${LOGO_W}" alt="Xmile CrossFit">`}</div>
  <div class="foot">${c.foot || FOOT}</div>
</div>
</body></html>`;
}

function greenLayout(c, f) {
  const sq = f === 'sq';
  const W = 1080, H = sq ? 1080 : 1920;
  const listHtml = c.list.map((t) => `<li>${t}</li>`).join('');
  if (sq) {
    return `<!doctype html><html><head><meta charset="utf-8"><style>${base(W, H)}
body{background:${C.green};color:#fff}
.photo{position:absolute;right:0;top:0;height:100%;width:430px;object-fit:cover;object-position:${c.pos.sq}}
.logo{position:absolute;left:64px;top:56px;width:150px}
.col{position:absolute;left:64px;top:240px;width:540px;bottom:56px;display:flex;flex-direction:column}
.eyebrow{font-size:25px;color:${C.orange};margin-bottom:16px}
.h{font-size:92px;color:#fff}
ul{list-style:none;margin-top:30px;display:flex;flex-direction:column;gap:12px}
li{font-size:28px;font-weight:600;display:flex;align-items:center;gap:16px}
li::before{content:"";width:12px;height:12px;border-radius:50%;background:${C.orange};flex:none}
.cta{font-size:26px;padding:18px 24px;margin-top:auto;align-self:flex-start}
.foot{font-size:22px;color:rgba(255,255,255,.72);margin-top:20px}
</style></head><body>
<img class="photo" src="${IMG(c.photo)}" alt="">
<img class="logo" src="${LOGO_W}" alt="Xmile CrossFit">
<div class="col">
  <div class="eyebrow">${c.eyebrow}</div>
  <div class="h">${acc(pick(c.h, f))}</div>
  <ul>${listHtml}</ul>
  <span class="cta">${CTA}${chevron(C.green)}</span>
  <div class="foot">${c.foot}</div>
</div>
</body></html>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${base(W, H)}
body{background:${C.green};color:#fff}
.photo{position:absolute;left:0;right:0;top:0;height:820px;width:100%;object-fit:cover;object-position:${c.pos.st}}
.fade{position:absolute;left:0;right:0;top:600px;height:220px;background:linear-gradient(180deg,rgba(17,38,31,0),${C.green})}
.logo{position:absolute;left:72px;top:270px;width:170px}
.col{position:absolute;left:72px;right:72px;top:730px;display:flex;flex-direction:column;align-items:flex-start}
.eyebrow{font-size:30px;color:${C.orange};margin-bottom:24px}
.h{font-size:138px;color:#fff}
ul{list-style:none;margin-top:40px;display:flex;flex-direction:column;gap:18px}
li{font-size:38px;font-weight:600;display:flex;align-items:center;gap:20px}
li::before{content:"";width:14px;height:14px;border-radius:50%;background:${C.orange};flex:none}
.cta{font-size:34px;padding:24px 36px;margin-top:44px}
.foot{font-size:26px;color:rgba(255,255,255,.72);margin-top:24px}
.veil{position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(180deg,rgba(11,26,21,.55),rgba(11,26,21,0))}
</style></head><body>
<img class="photo" src="${IMG(c.photo)}" alt="">
<div class="fade"></div><div class="veil"></div>
<img class="logo" src="${LOGO_W}" alt="Xmile CrossFit">
<div class="col">
  <div class="eyebrow">${c.eyebrow}</div>
  <div class="h">${acc(pick(c.h, f))}</div>
  <ul>${listHtml}</ul>
  <span class="cta">${CTA}${chevron(C.green)}</span>
  <div class="foot">${c.foot}</div>
</div>
</body></html>`;
}

function creamLayout(c, f) {
  const sq = f === 'sq';
  const W = 1080, H = sq ? 1080 : 1920;
  const s = sq
    ? { photoH: 470, pad: 64, logo: 110, eb: 25, h: 100, sub: 29, cta: 28, foot: 21, top: 516 }
    : { photoH: 760, pad: 72, logo: 140, eb: 30, h: 136, sub: 36, cta: 34, foot: 26, top: 800 };
  return `<!doctype html><html><head><meta charset="utf-8"><style>${base(W, H)}
body{background:${C.cream};color:${C.green}}
.photo{position:absolute;left:0;right:0;top:0;width:100%;height:${s.photoH}px;object-fit:cover;object-position:${c.pos[f]}}
.row{display:flex;align-items:center;justify-content:space-between;align-self:stretch;margin-top:${sq ? 24 : 40}px}
.logo{width:${s.logo}px}
.col{position:absolute;left:${s.pad}px;right:${s.pad}px;top:${s.top}px;display:flex;flex-direction:column;align-items:flex-start}
.eyebrow{font-size:${s.eb}px;color:${C.orange600};margin-bottom:${sq ? 16 : 24}px}
.h{font-size:${s.h}px;color:${C.green}}
.h .acc{color:${C.orange600}}
.sub{font-size:${s.sub}px;line-height:1.3;color:#2A3B35;margin-top:${sq ? 18 : 28}px;font-weight:500;max-width:${sq ? 820 : 900}px}
.cta{font-size:${s.cta}px;padding:${sq ? '18px 28px' : '24px 36px'}}
.foot{font-size:${s.foot}px;color:#5E6D67;margin-top:${sq ? 16 : 24}px}
</style></head><body>
<img class="photo" src="${IMG(c.photo)}" alt="">
<div class="col">
  <div class="eyebrow">${c.eyebrow}</div>
  <div class="h">${acc(pick(c.h, f))}</div>
  ${c.sub ? `<p class="sub">${pick(c.sub, f)}</p>` : ''}
  <div class="row"><span class="cta">${CTA}${chevron(C.green)}</span><img class="logo" src="${LOGO_O}" alt="Xmile CrossFit"></div>
  <div class="foot">${c.foot || FOOT}</div>
</div>
</body></html>`;
}

const LAYOUTS = { photo: photoLayout, green: greenLayout, cream: creamLayout };

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  const tmp = path.join(SRC, '.html');
  fs.mkdirSync(tmp, { recursive: true });
  for (const c of CONCEPTS) {
    if (only && !c.id.startsWith(only)) continue;
    for (const f of ['sq', 'st']) {
      const W = 1080, H = f === 'sq' ? 1080 : 1920;
      const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      const file = path.join(tmp, `${c.id}-${f}.html`);
      fs.writeFileSync(file, LAYOUTS[c.layout](c, f));
      await page.goto('file://' + file);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const png = path.join(tmp, `${c.id}-${f}.png`);
      await page.screenshot({ path: png });
      await page.close();
      const dir = f === 'sq' ? 'carre' : 'story';
      const jpg = path.join(OUT, dir, `${c.id}-${f === 'sq' ? '1080x1080' : '1080x1920'}.jpg`);
      execFileSync('convert', [png, '-quality', '92', '-sampling-factor', '4:4:4', jpg]);
      console.log(path.relative(ROOT, jpg));
    }
  }
  await browser.close();
})();
