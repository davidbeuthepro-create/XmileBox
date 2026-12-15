// Campagne Hyrox début 2027 : 3 messages x 5 photos = 15 stories 1080x1920.
// Lancer depuis la racine du dépôt : node pubs/meta-hyrox/_source/campagne-2027.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(__dirname, '..', 'campagne-2027', 'story');
const TMP = path.join(__dirname, '.html');
const FONT = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
// photo : chemin depuis la racine du dépôt s'il contient un /, sinon fichier de _source/photos
const PHOTO_PATH = (f) => (f.includes('/') ? path.join(ROOT, f) : path.join(__dirname, 'photos', f));
const PHOTO = (f) => 'file://' + PHOTO_PATH(f);
const LOGO_W = 'file://' + path.join(__dirname, 'logo-white.png');
const C = { orange: '#F97316', green: '#11261F' };
const NB = ' '; // espace insécable avant ? et :

const MESSAGES = [
  {
    id: 'M1-objectif-2027',
    h: "2027,<br><acc>l'année de ton<br>premier Hyrox.</acc>",
    sub: `Tu pars de zéro${NB}? Le coach adapte l'allure, les charges et les stations à ton niveau.`,
  },
  {
    id: 'M2-mechelen-mars',
    h: 'Hyrox Mechelen.<br><acc>On te prépare.</acc>', size: 156,
    sub: 'Même si tu pars de zéro, le coach te prépare semaine après semaine, en groupe.',
  },
  {
    id: 'M3-jamais-fait',
    h: `Jamais fait<br>d'Hyrox${NB}?<br><acc>Parfait.</acc>`,
    sub: "Le coach t'apprend chaque station, une par une. Tu t'entraînes en groupe, à ton rythme.",
  },
];

// Même surtitre pour les 3 messages : seul le titre change.
const EYEBROW = 'Cours Hyrox · Débutant, avancé, expert';

// x : cadrage horizontal (0 = bord gauche, 1 = bord droit) ; y : décalage vertical en px
// (négatif = photo remontée) ; w : largeur de la photo en px, la hauteur suit son format.
// But : l'exercice tombe entre le titre et le bouton.
// mask : détourage du sujet et de sa machine (_source/masks/), posé au-dessus du fondu latéral.
// dx : décale la photo vers la droite. Sous le fondu, la photo est prolongée par un reflet
// flouté de son bord gauche : le fondu reste de la même taille mais laisse passer l'image.
// spot : [x, y] centre d'un halo qui laisse le sujet dans la lumière et assombrit les bords.
// fade : force de tous les fondus et du halo (1 = normal, 0.75 = 25 % plus léger).
// scrim : voile sombre doux qui suit le titre, pour une machine qui passe derrière les lettres.
const PHOTOS = [
  { id: 'A-sled-pull-course', file: 'sled-pull-course.jpg', mask: 'sled-pull-course.png', ratio: 2000 / 1125, x: 0, y: 200, w: 1080, dx: 135, spot: [620, 1000], fade: 0.75 },
  { id: 'B-sled-push', file: 'sled-push.jpg', mask: 'sled-push.png', x: 0.5, y: 110, w: 1080 },
  { id: 'C-skierg', file: 'src/assets/img/crossfit-cours.jpg', mask: 'crossfit-cours.png', x: 0, y: 260, w: 1250, scrim: 0.55 },
  { id: 'D-wallball-coach', file: 'wallball-coach.jpg', mask: 'wallball-coach.png', x: 1, y: 230, w: 1280 },
  { id: 'E-airbike', file: 'airbike-sourire.jpg', mask: 'airbike-sourire.png', x: 0.7, y: -40, w: 1280 },
];

const STRIP = ['Parking gratuit sur place', 'Hyrox Training Club officiel'];
const CTA = "Réserve ta séance d'essai gratuite";

const chevron = `<svg width="0.9em" height="0.9em" viewBox="0 0 24 24" fill="none" stroke="${C.green}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"/></svg>`;
// Découpe le titre en lignes (<br>) ; <acc>…</acc> met les lignes concernées en orange.
const lines = (h) => {
  let on = false;
  return h.split('<br>').map((t) => {
    if (t.includes('<acc>')) on = true;
    const l = { t: t.replace(/<\/?acc>/g, ''), acc: on };
    if (t.includes('</acc>')) on = false;
    return l;
  });
};

// Calques, de bas en haut : photo, fondus latéral et haut, sujet détouré (pas assombri),
// fondu du bas (sous le bouton), textes.
function html(m, p, cut) {
  // photo mise à w px de large, recadrée à 1080. Bords fondus en noir s'ils tombent dans le cadre.
  const w = p.w || 1280;
  const h = Math.round(w * (p.ratio || 1.5));
  const k = p.fade || 1;
  const a = (v) => `rgba(0,0,0,${+(v * k).toFixed(3)})`;
  const ox = Math.round((w - 1080) * p.x) - (p.dx || 0);
  const stops = [p.y > 0 ? `transparent 0,#000 ${p.y > 100 ? 300 : 120}px` : '#000 0'];
  stops.push(p.y + h < 1920 ? `#000 ${h - 240}px,transparent ${h}px` : '#000 100%');
  let mask = `linear-gradient(180deg,${stops.join(',')})`;
  if (p.dx) mask += `,linear-gradient(90deg,transparent ${p.dx}px,#000 ${p.dx + Math.round(220 * k)}px)`;
  const vext = [p.y > 0 ? `transparent ${p.y}px,#000 ${p.y + (p.y > 100 ? 300 : 120)}px` : '#000 0', p.y + h < 1920 ? `#000 ${p.y + h - 240}px,transparent ${p.y + h}px` : '#000 100%'].join(',');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${FONT('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${FONT('barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(${FONT('barlow-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${FONT('barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:700;src:url(${FONT('barlow-condensed-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{--hb:700px;background:#000;font-family:Barlow,sans-serif;-webkit-font-smoothing:antialiased;position:relative;color:#fff}
.ph,.cut{position:absolute;left:${-ox}px;top:${p.y}px;height:${h}px;width:${w}px;object-fit:cover;filter:contrast(1.04) saturate(.96);-webkit-mask-image:${mask};mask-image:${mask};-webkit-mask-composite:source-in;mask-composite:intersect}
.ext{position:absolute;inset:0;filter:blur(40px) brightness(.85);-webkit-mask-image:linear-gradient(180deg,${vext});mask-image:linear-gradient(180deg,${vext})}
.ext img{position:absolute;top:${p.y}px;height:${h}px;width:${w}px;object-fit:cover}
.ext .m{left:${-ox - w}px;transform:scaleX(-1)}
.ext .n{left:${-ox}px}
.spot{position:absolute;inset:0;background:${p.spot ? `radial-gradient(ellipse 560px 760px at ${p.spot[0]}px ${p.spot[1]}px,rgba(0,0,0,0) 35%,${a(0.6)} 100%)` : 'none'}}
/* le sujet n'apparaît qu'en dessous du titre : au-dessus, le fondu passe aussi sur lui */
.cutwrap{position:absolute;inset:0;-webkit-mask-image:linear-gradient(180deg,transparent calc(var(--hb) - 10px),#000 calc(var(--hb) + 70px));mask-image:linear-gradient(180deg,transparent calc(var(--hb) - 10px),#000 calc(var(--hb) + 70px))}
.side{position:absolute;inset:0;background:linear-gradient(90deg,${a(0.86)} 0,${a(0.74)} 34%,${a(0.46)} 58%,${a(0.14)} 80%,rgba(0,0,0,0) 100%)}
.scrim{position:absolute;inset:0;background:${p.scrim ? `radial-gradient(ellipse 820px calc((var(--hb) - 250px) * .95) at 400px calc((290px + var(--hb)) / 2),rgba(0,0,0,${p.scrim}) 0,rgba(0,0,0,${p.scrim * 0.75}) 50%,rgba(0,0,0,0) 100%)` : 'none'}}
.top{position:absolute;inset:0 0 auto 0;height:520px;background:linear-gradient(180deg,${a(0.65)} 0,${a(0.28)} 260px,rgba(0,0,0,0) 520px)}
.bot{position:absolute;inset:auto 0 0 0;height:780px;background:linear-gradient(0deg,${a(0.88)} 0,${a(0.66)} 380px,${a(0.42)} 620px,rgba(0,0,0,0) 780px)}
.head{position:absolute;left:72px;right:72px;top:290px}
.eyebrow{text-shadow:0 1px 10px rgba(0,0,0,.7);font:600 30px/1 BarlowC;text-transform:uppercase;letter-spacing:.14em;color:${C.orange};display:flex;align-items:center;gap:.55em;margin-bottom:22px}
.eyebrow::before{content:"";width:.5em;height:.5em;border-radius:50%;background:${C.orange};flex:none}
.h{text-shadow:0 2px 24px rgba(0,0,0,.5),0 0 3px rgba(0,0,0,.3);font-family:Bebas;text-transform:uppercase;line-height:.9;font-size:${m.size || 134}px;letter-spacing:.005em}
.ln{display:block}
.acc{color:${C.orange}}
.foot{position:absolute;left:72px;right:72px;bottom:380px;display:flex;flex-direction:column;align-items:flex-start}
.sub{text-shadow:0 1px 12px rgba(0,0,0,.8),0 0 2px rgba(0,0,0,.5);font-size:36px;line-height:1.3;font-weight:500;color:rgba(255,255,255,.94);max-width:760px;text-wrap:balance}
.row{display:flex;align-items:center;justify-content:space-between;align-self:stretch;margin-top:30px}
.cta{display:inline-flex;align-items:center;gap:.4em;background:${C.orange};color:${C.green};font:700 34px/1 BarlowC;text-transform:uppercase;letter-spacing:.04em;border-radius:999px;padding:24px 34px;white-space:nowrap}
.logo{width:124px;filter:drop-shadow(0 1px 10px rgba(0,0,0,.6))}
.strip{text-shadow:0 1px 10px rgba(0,0,0,.8);display:flex;flex-wrap:wrap;gap:8px 28px;margin-top:26px;font-size:28px;font-weight:600;color:rgba(255,255,255,.86)}
.strip span{display:flex;align-items:center;gap:10px}
.strip span::before{content:"";width:9px;height:9px;border-radius:50%;background:${C.orange}}
</style></head><body>
${p.dx ? `<div class="ext"><img class="m" src="${PHOTO(p.file)}" alt=""><img class="n" src="${PHOTO(p.file)}" alt=""></div>` : ''}
<img class="ph" src="${PHOTO(p.file)}" alt="">
<div class="side"></div><div class="spot"></div><div class="top"></div><div class="scrim"></div>
${cut ? `<div class="cutwrap"><img class="cut" src="file://${cut}" alt=""></div>` : ''}
<div class="bot"></div>
<div class="head"><div class="eyebrow">${EYEBROW}</div><div class="h">${lines(m.h).map((l) => `<span class="ln${l.acc ? ' acc' : ''}">${l.t}</span>`).join('')}</div></div>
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
  // sujet détouré : la photo avec le masque comme transparence
  const cuts = {};
  for (const p of PHOTOS) {
    if (!p.mask) continue;
    cuts[p.id] = path.join(TMP, `cut-${p.id}.png`);
    execFileSync('convert', [PHOTO_PATH(p.file), path.join(__dirname, 'masks', p.mask), '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', cuts[p.id]]);
  }
  const browser = await chromium.launch();
  for (const m of MESSAGES) {
    for (const p of PHOTOS) {
      const name = `${m.id}__${p.id}`;
      const file = path.join(TMP, name + '.html');
      fs.writeFileSync(file, html(m, p, cuts[p.id]));
      const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
      await page.goto('file://' + file);
      await page.evaluate(() => document.fonts.ready);
      // bas du titre mesuré dans la page : le sujet détouré commence juste en dessous
      await page.evaluate(() => document.body.style.setProperty('--hb', Math.round(document.querySelector('.h').getBoundingClientRect().bottom) + 'px'));
      await page.waitForTimeout(150);
      const png = path.join(TMP, name + '.png');
      await page.screenshot({ path: png });
      await page.close();
      const jpg = path.join(OUT, `${name}-1080x1920.jpg`);
      execFileSync('convert', [png, '-quality', '92', '-sampling-factor', '4:4:4', jpg]);
      console.log(path.relative(ROOT, jpg));
    }
  }
  await browser.close();
})();
