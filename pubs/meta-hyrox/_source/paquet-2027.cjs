// Paquet à envoyer : les 15 stories, la planche et les textes Meta, dans un zip.
// node pubs/meta-hyrox/_source/paquet-2027.cjs          (version sombre)
// node pubs/meta-hyrox/_source/paquet-2027.cjs clair    (version claire)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const clair = process.argv[2] === 'clair';
const DIR = path.resolve(__dirname, '..', 'campagne-2027');
const NOM = clair ? 'Xmile-Hyrox-2027-stories-clair' : 'Xmile-Hyrox-2027-stories-sombre';
const TMP = path.join(__dirname, '.html', 'paquet', NOM);
const STORY = path.join(DIR, clair ? 'story-clair' : 'story');
const PLANCHE = path.join(DIR, clair ? 'planche-campagne-2027-clair.jpg' : 'planche-campagne-2027.jpg');

fs.rmSync(path.dirname(TMP), { recursive: true, force: true });
fs.mkdirSync(path.join(TMP, 'stories'), { recursive: true });
const stories = fs.readdirSync(STORY).filter((f) => f.endsWith('.jpg')).sort();
if (stories.length !== 15) throw new Error(`15 stories attendues, ${stories.length} trouvées`);
for (const f of stories) fs.copyFileSync(path.join(STORY, f), path.join(TMP, 'stories', f));
fs.copyFileSync(PLANCHE, path.join(TMP, 'planche.jpg'));
fs.copyFileSync(path.join(DIR, 'textes-meta.txt'), path.join(TMP, 'textes-meta.txt'));
const zip = path.join(DIR, NOM + '.zip');
fs.rmSync(zip, { force: true });
execFileSync('zip', ['-qr', zip, NOM], { cwd: path.dirname(TMP) });
console.log(path.relative(process.cwd(), zip));
