# Campagne Meta Hyrox · début 2027

9 stories 1080×1920 : 3 messages × 3 photos. Cible : novices 25-40 ans autour de la salle. Objectif : séance d'essai gratuite. Pubs en français.

Vue d'ensemble : `planche-campagne-2027.jpg`. Fichiers à charger : `story/`. Nom des fichiers : `M<message>__<photo>`. Fondus haut et bas en noir pour garder l'œil sur l'action.

## Les 3 messages

Même surtitre sur les 9 stories : **Cours Hyrox · Débutant, avancé, expert**. Seul le titre change d'un message à l'autre.

| | Titre | Levier | USP portées |
|---|---|---|---|
| **M1** | « 2027, l'année de ton premier Hyrox. » | L'élan de janvier | Coaching, dépassement de soi |
| **M2** | « Hyrox Mechelen. On te prépare. » | Une date et un défi concret | Dépassement de soi, coaching |
| **M3** | « Jamais fait d'Hyrox ? Parfait. » | Lever la peur du débutant | Coaching, communauté (« en groupe, à ton rythme ») |

En pied, sur les 9 stories : **Parking gratuit sur place · Hyrox Training Club officiel**. Le parking rassure, le Training Club prouve qu'on est une vraie salle Hyrox. « Officiel » plutôt que « certifié » : c'est le mot du site (« Partenaire officiel Hyrox Training Club »). Le prix n'apparaît pas : l'offre, c'est l'essai gratuit.

Pas de commune sur les visuels ni dans les textes : la page d'arrivée la donne, et le ciblage à 12 km fait le tri.

**Les bonnes résolutions** : on profite du moment, mais sans le mot. En janvier, toutes les salles parlent de résolutions, et le mot fait penser à l'abandon de février. « 2027, l'année de ton premier Hyrox » donne un objectif précis à la place d'une résolution, et reste valable tout le trimestre.

**Hyrox Mechelen** : du 3 au 7 mars 2027 à la Nekkerhal (dates de la page officielle Hyrox). La date n'est plus sur l'image, elle est dans le texte principal de M2. M2 tourne jusqu'à fin février, puis on la coupe. Certains jours de course sont déjà complets : le message ne promet pas de dossard, il dit « on te prépare ».

## Les 3 photos

Les trois montrent une vraie station Hyrox.

- **A · Le cours** (rameur, la coach à côté, le groupe derrière) : à quoi ressemble un cours, avec un coach qui regarde. Un homme en avant, pour ne pas parler qu'aux femmes.
- **B · Le coach** (wall ball, coach derrière) : la preuve visuelle qu'on est encadré.
- **C · L'énergie** (SkiErg, cheveux au vent) : la plus dynamique, pour arrêter le pouce qui défile. Le SkiErg est la première station d'un Hyrox.

Écartées :
- l'air bike avec le sourire : belle photo, mais l'air bike n'est pas une station Hyrox ;
- la photo de groupe : des enfants sont reconnaissables, à éviter en pub payante, et en story on n'en verrait qu'un tiers ;
- le SkiErg torse nu : impressionnant pour un habitué, intimidant pour un novice ;
- la vidéo du site : abandonnée.

L'air bike et le SkiErg torse nu restent dans `_source/photos/` en réserve.

## Textes Meta

Le texte principal s'affiche en légende des Reels (pas dans les Stories, d'où les textes sur l'image). Bouton : **Réserver**. Ajouter à chaque lien : `?utm_source=meta&utm_medium=paid_social&utm_campaign=hyrox_2027&utm_content=<nom du fichier>`.

**M1 · Objectif 2027** → `https://crossfitxmile.com/hyrox-debutant/`
- Texte principal : 2027, c'est l'année où tu passes la ligne d'arrivée de ton premier Hyrox. Tu pars de zéro ? C'est pour ça qu'on est là : au cours Hyrox, le coach adapte l'allure, les charges et les stations à ton niveau. Ta séance d'essai est gratuite, et le parking aussi.
- Titre : Ton premier Hyrox, c'est cette année

**M2 · Hyrox Mechelen** → `https://crossfitxmile.com/preparation-hyrox/`
- Texte principal : Hyrox Mechelen, du 3 au 7 mars à la Nekkerhal. 8 km de course, 8 stations. En duo ou en relais à quatre, c'est le format idéal pour un premier Hyrox. Au cours, le coach te prépare semaine après semaine, même si tu pars de zéro. Ta séance d'essai est gratuite.
- Titre : Prépare Hyrox Mechelen avec un coach

**M3 · Jamais fait ? Parfait** → `https://crossfitxmile.com/hyrox-debutant/`
- Texte principal : Jamais fait d'Hyrox ? Parfait, tout le monde a commencé là. Le coach t'apprend chaque station, une par une, et adapte l'allure et les charges à ton niveau. Tu t'entraînes en groupe, à ton rythme. Ta séance d'essai est gratuite. Parking gratuit sur place.
- Titre : L'Hyrox pour débutants, essai gratuit

## Réglages conseillés

- **Une campagne, 3 ensembles de publicités** (un par message), mêmes réglages et même budget, chacun avec ses 3 pubs (A, B, C). Tu sais ainsi quel message gagne, puis quelle photo.
- **Audience** : 25-40 ans, rayon d'environ 12 km autour de la salle, langue **français** (sinon les néerlandophones voient une pub en français).
- **Placements** : Stories et Reels seulement, tant qu'on n'a pas les versions carrées. En placements automatiques, Meta recadrerait les stories pour le fil.
- **Calendrier** : lancement le lundi 4 janvier. Après 7 à 10 jours, on coupe le message et la photo les plus faibles. M2 s'arrête fin février.
- Zones de sécurité : tous les textes sont entre 270 px du haut et 380 px du bas.

## À vérifier avant de lancer

- **Droit à l'image** : accord écrit des personnes reconnaissables pour une pub payante (A : le rameur, la coach et le membre à l'haltère ; B : la membre et le coach ; C).
- **Suivi Meta** : toujours pas de pixel Meta dans le code du site. S'il n'est pas dans GTM non plus, Meta optimise à l'aveugle (voir le README du dossier parent).
- **Hyrox** : l'usage du nom « Hyrox Mechelen » et de la mention « Hyrox Training Club officiel » en pub entre dans tes conditions de partenaire Training Club, à vérifier.

## Refaire les visuels

Textes et cadrages dans `_source/campagne-2027.cjs`. Depuis la racine du dépôt :

```
node pubs/meta-hyrox/_source/campagne-2027.cjs
node pubs/meta-hyrox/_source/planche-2027.cjs
```
