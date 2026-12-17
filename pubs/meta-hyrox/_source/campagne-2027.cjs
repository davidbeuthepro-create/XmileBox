// Campagne Hyrox début 2027 : 3 messages x 5 photos = 15 stories 1080x1920.
// Lancer depuis la racine du dépôt : node pubs/meta-hyrox/_source/campagne-2027.cjs
// Version claire (couleurs du site) : node pubs/meta-hyrox/_source/campagne-2027.cjs clair
// Aperçu d'un seul message : ONLY=M1 node pubs/meta-hyrox/_source/campagne-2027.cjs
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../../..');
const CLAIR = process.argv[2] === 'clair';
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.resolve(__dirname, '..', 'campagne-2027', CLAIR ? 'story-clair' : 'story');
// marge sous le bouton, en px depuis le bas de la story : juste au-dessus du bouton de Meta (BAS=… pour un essai)
const BAS = Number(process.env.BAS || 250);
const TMP = path.join(__dirname, '.html');
const FONT = (f) => 'file://' + path.join(ROOT, 'src/assets/fonts', f);
// photo : chemin depuis la racine du dépôt s'il contient un /, sinon fichier de _source/photos
const PHOTO_PATH = (f) => (f.includes('/') ? path.join(ROOT, f) : path.join(__dirname, 'photos', f));
const PHOTO = (f) => 'file://' + PHOTO_PATH(f);
// logo en haut à gauche : blanc en sombre, orange en clair (comme l'en-tête du site)
const LOGO_W = 'file://' + path.join(__dirname, 'logo-white.png');
const LOGO_O = 'file://' + path.join(__dirname, 'logo-orange.png');
// le X de Xmile en puce, comme sur le site (xm-x.png)
// en data URI : Chromium refuse un masque CSS chargé en file://
const DATA = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');
const XM_X = DATA('xm-x.png');
const X = (size, color) => `width:${size};height:${size};background:${color};-webkit-mask:url("${XM_X}") center/contain no-repeat;mask:url("${XM_X}") center/contain no-repeat;flex:none`;
const C = { orange: '#F97316', orangeFonce: '#E0610A', green: '#11261F', texte: '#2A3B35', creme: '#FBF8F2' };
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
// But : l'exercice tombe entre le titre et les textes du bas ; ni visage ni machine sous le bouton, centré en bas.
// mask : détourage du sujet et de sa machine (_source/masks/), posé au-dessus du fondu latéral.
// scrim : voile sombre doux qui suit le titre, pour une machine qui passe derrière les lettres.
// cl : cadrage de la version claire (mêmes clés x, y, w). Le sujet commence juste sous les textes.
//      vig : [x, y, rx, ry, opacité] ombre posée sous le sujet, pour éteindre un premier plan gênant.
//      cut : [début, fin] du fondu du sujet détouré sous les textes (défaut [10, 40]) ; plus long quand
//      une machine ou le ballon monte plus haut que la tête (C, D), pour qu'il se fonde dans le crème au lieu d'être coupé net.
const PHOTOS = [
  { id: 'A-sled-pull-course', file: 'sled-pull-course-x2.jpg', mask: 'sled-pull-course-x2.png', ratio: 2000 / 1125, x: 0, y: 85, w: 1420, cl: { x: 0, y: 425, w: 1420, vig: [0, 1875, 560, 900, 0.8] } },
  { id: 'B-sled-push', file: 'sled-push.jpg', mask: 'sled-push.png', x: 1, y: 37, w: 1380, cl: { x: 1, y: 303, w: 1380 } },
  { id: 'C-skierg', file: 'src/assets/img/crossfit-cours.jpg', mask: 'crossfit-cours.png', x: 1, y: 330, w: 1300, scrim: 0.55, cl: { x: 1, y: 571, w: 1550, cut: [10, 220] } },
  { id: 'D-wallball-coach', file: 'wallball-coach-2.jpg', mask: 'wallball-coach-2.png', x: 0, y: -127, w: 1200, scrim: 0.5, cl: { x: 0, y: 306, w: 1080, cut: [10, 80] } },
  { id: 'E-airbike', file: 'airbike-sourire.jpg', mask: 'airbike-sourire.png', x: 0, y: 55, w: 1300, cl: { x: 0, y: 340, w: 1400 } },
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
  const ox = Math.round((w - 1080) * p.x);
  const stops = [p.y > 0 ? `transparent 0,#000 ${p.y > 100 ? 300 : 120}px` : '#000 0'];
  stops.push(p.y + h < 1920 ? `#000 ${h - 240}px,transparent ${h}px` : '#000 100%');
  const mask = `linear-gradient(180deg,${stops.join(',')})`;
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
/* le sujet n'apparaît qu'en dessous du titre : au-dessus, le fondu passe aussi sur lui */
.cutwrap{position:absolute;inset:0;-webkit-mask-image:linear-gradient(180deg,transparent calc(var(--hb) - 10px),#000 calc(var(--hb) + 70px));mask-image:linear-gradient(180deg,transparent calc(var(--hb) - 10px),#000 calc(var(--hb) + 70px))}
.side{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.86) 0,rgba(0,0,0,.74) 34%,rgba(0,0,0,.46) 58%,rgba(0,0,0,.14) 80%,rgba(0,0,0,0) 100%)}
.scrim{position:absolute;inset:0;background:${p.scrim ? `radial-gradient(ellipse 820px calc((var(--hb) - 250px) * .95) at 400px calc((290px + var(--hb)) / 2),rgba(0,0,0,${p.scrim}) 0,rgba(0,0,0,${p.scrim * 0.75}) 50%,rgba(0,0,0,0) 100%)` : 'none'}}
.top{position:absolute;inset:0 0 auto 0;height:520px;background:linear-gradient(180deg,rgba(0,0,0,.65) 0,rgba(0,0,0,.28) 260px,rgba(0,0,0,0) 520px)}
.bot{position:absolute;inset:auto 0 0 0;height:780px;background:linear-gradient(0deg,rgba(0,0,0,.88) 0,rgba(0,0,0,.66) 380px,rgba(0,0,0,.42) 620px,rgba(0,0,0,0) 780px)}
.head{position:absolute;left:72px;right:72px;top:290px}
.eyebrow{text-shadow:0 1px 10px rgba(0,0,0,.7);font:600 30px/1 BarlowC;text-transform:uppercase;letter-spacing:.14em;color:${C.orange};display:flex;align-items:center;gap:.55em;margin-bottom:22px}
.eyebrow::before{content:"";${X('1.05em', C.orange)}}
.h{text-shadow:0 2px 24px rgba(0,0,0,.5),0 0 3px rgba(0,0,0,.3);font-family:Bebas;text-transform:uppercase;line-height:.9;font-size:${m.size || 134}px;letter-spacing:.005em}
.ln{display:block}
.acc{color:${C.orange}}
.brand{display:flex;align-items:center;gap:26px;margin-bottom:30px}
.brand .eyebrow{margin:0;padding-left:26px;border-left:2px solid rgba(255,255,255,.35)}
.brand .eyebrow::before{display:none}
.go{margin-top:30px;align-self:center}
.foot{position:absolute;left:72px;right:72px;bottom:${BAS}px;display:flex;flex-direction:column;align-items:flex-start}
.sub{text-shadow:0 1px 12px rgba(0,0,0,.8),0 0 2px rgba(0,0,0,.5);font-size:36px;line-height:1.3;font-weight:500;color:rgba(255,255,255,.94);max-width:760px;text-wrap:balance}
.cta{display:inline-flex;align-items:center;gap:.45em;color:#fff;font:700 26px/1 BarlowC;text-transform:uppercase;letter-spacing:.05em;border:2px solid rgba(255,255,255,.72);border-radius:999px;padding:16px 24px;white-space:nowrap;background:rgba(17,38,31,.32);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.logo{width:116px;flex:none;filter:drop-shadow(0 1px 10px rgba(0,0,0,.6))}
.strip{text-shadow:0 1px 10px rgba(0,0,0,.8);display:flex;flex-direction:column;gap:12px;margin-top:26px;font-size:28px;font-weight:600;color:rgba(255,255,255,.86)}
.strip span{display:flex;align-items:center;gap:10px}
.strip span::before{content:"";${X('26px', C.orange)}}
</style></head><body>
<img class="ph" src="${PHOTO(p.file)}" alt="">
<div class="side"></div><div class="top"></div><div class="scrim"></div>
${cut ? `<div class="cutwrap"><img class="cut" src="file://${cut}" alt=""></div>` : ''}
<div class="bot"></div>
<div class="head">
  <div class="brand"><img class="logo" src="${LOGO_W}" alt="Xmile CrossFit"><div class="eyebrow">${EYEBROW}</div></div>
  <div class="h">${lines(m.h).map((l) => `<span class="ln${l.acc ? ' acc' : ''}">${l.t}</span>`).join('')}</div>
</div>
<div class="foot">
  <p class="sub">${m.sub}</p>
  <div class="strip">${STRIP.map((s) => `<span>${s}</span>`).join('')}</div>
  <div class="go"><span class="cta">${CTA}${chevron.replace(C.green, C.orange)}</span></div>
</div>
</body></html>`;
}

// Version claire. Un fondu crème sur une photo sombre la voile ; ici les textes sont sur du crème
// plein, la photo reste intacte en bas, et le sujet détouré déborde sur le crème au-dessus d'elle.
// --tb (bas des textes du haut) est mesuré dans la page.
function htmlClair(m, p, cut) {
  const c = p.cl;
  const h = Math.round(c.w * (p.ratio || 1.5));
  const ox = Math.round((c.w - 1080) * c.x);
  // fondu progressif (courbe douce, sans palier visible) entre le crème et la photo, de a à b px sous les textes
  const fade = (a, b) => {
    const st = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((t) => `rgba(0,0,0,${(t * t * (3 - 2 * t)).toFixed(3)}) calc(var(--tb) + ${Math.round(a + (b - a) * t)}px)`);
    const g = `linear-gradient(180deg,${st.join(',')})`;
    return `-webkit-mask-image:${g};mask-image:${g}`;
  };
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bebas;src:url(${FONT('bebas-neue-latin-400-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:500;src:url(${FONT('barlow-latin-500-normal.woff2')})}
@font-face{font-family:Barlow;font-weight:600;src:url(${FONT('barlow-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:600;src:url(${FONT('barlow-condensed-latin-600-normal.woff2')})}
@font-face{font-family:BarlowC;font-weight:700;src:url(${FONT('barlow-condensed-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{--tb:880px;background:${C.creme};font-family:Barlow,sans-serif;-webkit-font-smoothing:antialiased;position:relative;color:${C.green}}
.phwrap,.cutwrap{position:absolute;inset:0}
.phwrap{${fade(20, 460)}}
/* sujet détouré : opaque dès 40 px sous les textes ; les têtes sont cadrées plus bas, le fondu ne passe sur aucun crâne */
.cutwrap{${fade(...(c.cut || [10, 40]))}}
.ph,.cut{position:absolute;left:${-ox}px;top:${c.y}px;height:${h}px;width:${c.w}px;object-fit:cover;filter:contrast(1.04) saturate(.98)}
.vig{position:absolute;inset:0;background:${c.vig ? `radial-gradient(ellipse ${c.vig[2]}px ${c.vig[3]}px at ${c.vig[0]}px ${c.vig[1]}px,rgba(0,0,0,${c.vig[4]}) 0,rgba(0,0,0,${c.vig[4] * 0.6}) 55%,rgba(0,0,0,0) 100%)` : 'none'};${fade(20, 460)}}
.bot{position:absolute;inset:auto 0 0 0;height:560px;background:linear-gradient(0deg,rgba(0,0,0,.34) 0,rgba(0,0,0,.18) 300px,rgba(0,0,0,0) 560px)}
.head{position:absolute;left:72px;right:72px;top:290px}
.eyebrow{font:600 30px/1 BarlowC;text-transform:uppercase;letter-spacing:.14em;color:${C.orangeFonce};display:flex;align-items:center;gap:.55em;margin-bottom:22px}
.eyebrow::before{content:"";${X('1.05em', C.orange)}}
.h{font-family:Bebas;text-transform:uppercase;line-height:.9;font-size:${m.size || 134}px;letter-spacing:.005em}
.ln{display:block}
.acc{color:${C.orange}}
.sub{margin-top:26px;font-size:36px;line-height:1.3;font-weight:500;color:${C.texte};max-width:820px;text-wrap:balance}
.strip{display:flex;flex-wrap:wrap;gap:8px 28px;margin-top:36px;font-size:28px;font-weight:600;color:${C.texte}}
.strip span{display:flex;align-items:center;gap:10px}
.strip span::before{content:"";${X('26px', C.orange)}}
.brand{display:flex;align-items:center;gap:26px;margin-bottom:30px}
.brand .eyebrow{margin:0;padding-left:26px;border-left:2px solid rgba(42,59,53,.22)}
.brand .eyebrow::before{display:none}
.logo{width:116px;flex:none}
.foot{position:absolute;left:72px;right:72px;bottom:${BAS}px;display:flex;justify-content:center}
.cta{display:inline-flex;align-items:center;gap:.45em;color:#fff;font:700 26px/1 BarlowC;text-transform:uppercase;letter-spacing:.05em;border:2px solid rgba(255,255,255,.72);border-radius:999px;padding:16px 24px;white-space:nowrap;background:rgba(17,38,31,.32);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
</style></head><body>
<div class="phwrap"><img class="ph" src="${PHOTO(p.file)}" alt=""></div>
<div class="vig"></div><div class="bot"></div>
${cut ? `<div class="cutwrap"><img class="cut" src="file://${cut}" alt=""></div>` : ''}
<div class="head">
  <div class="brand"><img class="logo" src="${LOGO_O}" alt="Xmile CrossFit"><div class="eyebrow">${EYEBROW}</div></div>
  <div class="h">${lines(m.h).map((l) => `<span class="ln${l.acc ? ' acc' : ''}">${l.t}</span>`).join('')}</div>
  <p class="sub">${m.sub}</p>
  <div class="strip">${STRIP.map((s) => `<span>${s}</span>`).join('')}</div>
</div>
<div class="foot"><span class="cta">${CTA}${chevron.replace(C.green, C.orange)}</span></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(TMP, { recursive: true });
  // sujet détouré : la photo avec le masque comme transparence
  const cuts = {};
  for (const p of PHOTOS) {
    if (!p.mask) continue;
    cuts[p.id] = path.join(TMP, `cut-${CLAIR ? 'clair-' : ''}${p.id}.png`);
    const mk = path.join(__dirname, 'masks', p.mask);
    // version claire : masque resserré d'un ou deux px, sinon un liseré du décor se voit sur le crème
    const mask = CLAIR ? ['(', mk, '-morphology', 'Erode', 'Disk:2', '-blur', '0x1.2', ')'] : [mk];
    execFileSync('convert', [PHOTO_PATH(p.file), ...mask, '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', cuts[p.id]]);
  }
  const browser = await chromium.launch();
  // ONLY=M1 (variable d'environnement) : aperçu d'un seul message
  for (const m of MESSAGES.filter((x) => !process.env.ONLY || x.id.startsWith(process.env.ONLY))) {
    for (const p of PHOTOS) {
      const name = `${m.id}__${p.id}`;
      const file = path.join(TMP, name + '.html');
      fs.writeFileSync(file, (CLAIR ? htmlClair : html)(m, p, cuts[p.id]));
      const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
      await page.goto('file://' + file);
      await page.evaluate(() => document.fonts.ready);
      // bas du bloc du haut (logo, surtitre, titre) mesuré dans la page : le sujet détouré commence juste en dessous
      await page.evaluate(() => document.body.style.setProperty('--hb', Math.round(document.querySelector('.head').getBoundingClientRect().bottom) + 'px'));
      // version claire : bas des textes du haut, la photo commence juste en dessous
      await page.evaluate(() => document.body.style.setProperty('--tb', Math.round(document.querySelector('.head').getBoundingClientRect().bottom) + 'px'));
      await page.waitForTimeout(150);
      const png = path.join(TMP, name + '.png');
      await page.screenshot({ path: png });
      const dims = await page.evaluate(() => { const r = document.querySelector('.cta').getBoundingClientRect(); return `--hb ${document.body.style.getPropertyValue('--hb')}, bouton ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
      await page.close();
      const jpg = path.join(OUT, `${name}-1080x1920.jpg`);
      execFileSync('convert', [png, '-quality', '92', '-sampling-factor', '4:4:4', jpg]);
      console.log(path.relative(ROOT, jpg), dims);
    }
  }
  await browser.close();
})();
