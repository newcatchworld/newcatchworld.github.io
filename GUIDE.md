# Site NCW : mise en ligne gratuite et administration

Ce dossier contient tout le site NCW recopié depuis e-monsite (276 pages, images, actualités, agenda, roster), avec :

- **GitHub** pour stocker le site (gratuit) ;
- **GitHub Pages** pour l'héberger (gratuit) ;
- **Pages CMS** pour l'interface d'administration en ligne (gratuit).

Coût total : **0 €**. Si vous voulez votre propre adresse (par ex. `ncw.fr`), seul le nom de domaine se paie, environ 10 €/an.

---

## 1. Créer un compte GitHub

1. Allez sur https://github.com et créez un compte gratuit.
2. Notez votre nom d'utilisateur, par exemple `titorup`.

## 2. Mettre le site sur GitHub

1. Sur GitHub, cliquez sur **New repository**.
2. Nom du dépôt : `ncw` (ou ce que vous voulez). Cochez **Public**, puis cliquez sur **Create repository**.
3. Sur la page du dépôt vide, cliquez sur **uploading an existing file**.
4. Glissez **tout le contenu de ce dossier**, en incluant les dossiers `.github` et le fichier `.pages.yml`. Ne mettez **pas** les dossiers `node_modules` et `_site` : ils sont recréés automatiquement.
   > Astuce : les fichiers qui commencent par un point sont masqués sous Windows. Dans l'Explorateur, cochez **Affichage → Afficher → Éléments masqués**. Si l'envoi par glisser-déposer pose problème, installez **GitHub Desktop** (https://desktop.github.com), qui envoie tout le dossier en un clic.
5. Cliquez sur **Commit changes**.

## 3. Activer l'hébergement (GitHub Pages)

1. Dans le dépôt, ouvrez **Settings → Pages**.
2. Sous **Build and deployment → Source**, choisissez **GitHub Actions**.
3. Ouvrez l'onglet **Actions** : la publication « Publier le site » démarre. Après environ une minute, elle passe au vert.
4. Votre site est en ligne à l'adresse `https://VOTRE-NOM.github.io/ncw/`.

À chaque modification, le site se met à jour tout seul en une à deux minutes.

## 4. L'interface d'administration (Pages CMS)

1. Allez sur https://app.pagescms.org et cliquez sur **Sign in with GitHub**.
2. Autorisez l'application et installez-la sur votre dépôt `ncw` quand on vous le demande.
3. Ouvrez le dépôt `ncw`. Le menu de gauche propose :
   - **Actualités** : ajouter ou modifier une news. La plus récente apparaît automatiquement sur l'accueil.
   - **Évènements (agenda)** : les évènements passés disparaissent automatiquement de la page Évènements.
   - **Roster** : les fiches des catcheurs et catcheuses.
   - **Toutes les pages** : résultats, shows, championnats… rangés par rubrique, comme sur e-monsite.
   - **Page d'accueil** et **Réglages du site** (menu, liens Twitch / YouTube / Instagram).
4. Après chaque modification, cliquez sur **Save**. Le site en ligne se met à jour une à deux minutes plus tard.

### Comment est organisée une page

Chaque page est une suite de **sections**, comme les « lignes » d'e-monsite :

- une section peut avoir un **titre** (par ex. `JUILLET 2026`) et une **couleur de fond** ;
- chaque section contient une ou plusieurs **colonnes** côte à côte ;
- chaque colonne contient des **blocs**, les uns sous les autres. Cliquez sur **+** pour ajouter un bloc et choisissez son type.

| Bloc | À quoi il sert |
|---|---|
| **Texte** | Du texte, comme dans un traitement de texte (gras, liens…). Tapez **/** pour insérer un modèle. |
| **Image(s)** | Une ou plusieurs images côte à côte. Pour chaque image : le fichier, la **largeur en pixels** (ex. `300`), un lien au clic si vous voulez. L'alignement (centré, à gauche, à droite) se choisit pour tout le bloc. |
| **Tableau** | Une ligne de tableau = une ligne de texte, avec les cases séparées par `\|`. Ex. : `4 \| Jason X def. Lockdown \| Match simple`. Cliquez sur **+** pour ajouter une ligne ; faites glisser une ligne pour la déplacer. `**texte**` met en gras. |
| **Liste automatique** | Les dernières actualités (comme sur l'accueil) ou la liste des pages de la rubrique. |
| **Code HTML** | Réservé aux vidéos YouTube et blocs spéciaux repris de l'ancien site. Vous pouvez le laisser tel quel. |

**Ajouter une ligne à un tableau de résultats** : ouvrez le bloc Tableau, cliquez sur **+** sous la dernière ligne et tapez par exemple `8 | Antho def. Djow | Ladder Match`. Si une ligne a moins de cases que les autres, sa dernière case s'étend jusqu'au bout du tableau (pratique pour une ligne « TOTAL » ou un titre).

**Changer la taille d'une image** : ouvrez le bloc Image(s) et modifiez **Largeur en pixels**. Pour remplacer l'image, cliquez sur l'image puis **Upload**.

**Image en ligne (DeviantArt…)** : au lieu d'envoyer un fichier, vous pouvez coller son adresse dans le champ **OU adresse d'une image en ligne** (sur DeviantArt : clic droit sur l'image → *Copier l'adresse de l'image*). Laissez alors le champ Image vide. Attention : ces adresses DeviantArt peuvent cesser de fonctionner un jour ; une image envoyée depuis votre ordinateur, elle, reste toujours.

Pour changer l'ordre des pages dans une rubrique, modifiez **Position dans la liste** (10, 20, 30…).

### Les modèles déjà remplis

**Nouvelle fiche roster** (menu **Roster → Nouveau catcheur / nouvelle catcheuse**) : remplissez simplement les cases.
- Photo, Prise de finition, Ville d'origine, Carrière et Palmarès (une ligne par titre) : elles sont déjà préremplies avec « - » et « 2026-... ».
- Biographie.
- Parcours à la NCW : ajoutez une partie par période, par ex. « Débuts avec The Acolytes (2026) ».

La fiche s'affiche avec le nom en grand en haut, une carte à gauche (photo, nom, icônes des réseaux, ceinture si la superstar est championne) et l'onglet **Bio** à droite : le **petit texte de présentation** (facultatif), puis Surnom, Prise de finition, Ville d'origine, les **autres infos** (taille, poids…), Palmarès et Carrière, et enfin la biographie et le parcours. Pensez ensuite à ajouter sa photo sur la page **Rosters**, qui est faite à la main.

**Nouvelle actualité** : titre, date, image de vignette, puis le **Contenu** : ajoutez un bloc Texte (et des blocs Image(s) ou Tableau si besoin). Elle apparaît automatiquement en tête de l'accueil.

**Statistiques et accomplissements des fiches** : tout est calculé automatiquement à partir des pages de résultats et des pages de championnats, rien n'est à saisir dans la fiche. Pour qu'un match compte, écrivez `X def. Y` ou `Match nul entre X et Y`, sous une ligne avec le nom du show et la date (ex. `UPRISING - 24/12/2026`). Mettez `(c)` après le champion en titre et, pour une équipe, ses membres entre parenthèses. Seule la **Date de fin de contrat** se remplit dans la fiche : les semaines restantes se calculent ensuite toutes seules.

**Nouvel évènement** : nom, date et heure, affiche, lieu, adresse et, si vous voulez, une présentation.

**Modèles de texte** : dans n'importe quelle zone de texte, tapez **/** puis choisissez un modèle :

| Modèle | Ce qu'il insère |
|---|---|
| Résultats d'un show | `NOM DU SHOW - JJ/MM/AAAA` en gras, puis des lignes de matchs à compléter |
| Ligne de match | `- Gagnant def. Perdant` |
| Match de championnat | `- Nom du titre Championship : Gagnant (c) def. Perdant` |
| Match à stipulation | `- Type de match : Gagnant def. Perdant` |
| Infos d'une fiche roster | Prise de finition, Ville d'origine, Carrière, Palmarès |
| Bouton orange / bouton rouge | Un bouton centré, comme « Résultats » ou « PLUS DE NEWS » |
| Annonce d'évènement | Un texte d'annonce type à compléter |

Pour ajouter un **nouveau mois de résultats** : ouvrez la page de résultats de l'année, ajoutez une section, mettez le mois en titre (`JANVIER 2027`), ajoutez une colonne, puis un bloc **Texte**, tapez **/** et choisissez « Résultats d'un show ».

---

## 5. (Facultatif) Votre propre nom de domaine

1. Achetez un domaine, par exemple chez Cloudflare, OVH ou Porkbun.
2. Dans GitHub, ouvrez **Settings → Pages → Custom domain**, saisissez votre domaine (par ex. `www.ncw.fr`), puis cliquez sur **Save**.
3. Chez le vendeur du domaine, ajoutez l'enregistrement DNS indiqué par GitHub :
   - pour `www` : un enregistrement **CNAME** `www` qui pointe vers `VOTRE-NOM.github.io` ;
   - la page d'aide de GitHub donne aussi les adresses à utiliser pour le domaine sans `www`.
4. Cochez **Enforce HTTPS** quand l'option apparaît.

Le site s'adapte tout seul à la nouvelle adresse.

---

## La version anglaise

Le drapeau à droite du menu ouvre la même page en anglais. Ces pages se fabriquent toutes seules à chaque publication : vous n'écrivez qu'en français.

- Les menus, dates, statistiques, types de matchs et règnes se traduisent automatiquement.
- Les Bios et les articles sont traduits dans le dossier `traductions`. Un texte nouveau ou modifié s'affiche en français sur la version anglaise tant que sa traduction n'y est pas ajoutée.
- Pour lister ce qui reste à traduire : `npm run traductions`.

---

## Pour les curieux : voir le site sur son ordinateur

Il faut installer Node.js (https://nodejs.org), puis lancer dans ce dossier :

```
npm install
npm start
```

Ouvrez ensuite http://localhost:8080.

## À savoir

- Les 12 images suivantes étaient **déjà cassées sur l'ancien site** (introuvables chez e-monsite). Remplacez-les si vous les avez encore : `chatgpt-image-4-janv.-2026-16-41-52.png`, `logo-sans-fond.png`, `revolution.png`, `carre-pour-le-site.png`, `carre-pour-le-site-1.png`, `wallpaper-logo.png`, `wallpaper-1.png`, `wallpaper-site.png`, `wallpaper-site-1.png`, `wallpaper-site-2.png`, `wallpaper-site-3.png`, `wallpaper-site-4.png`.
- Une trentaine de liens internes pointaient vers d'anciennes adresses qui n'existaient plus. Ils ont été corrigés vers les bonnes pages.
- La plupart des images restent hébergées sur DeviantArt, comme avant. Les images qui étaient stockées chez e-monsite ont été récupérées dans `src/medias`.
- Gardez l'ancien site e-monsite ouvert quelques jours, le temps de vérifier que tout vous convient.
