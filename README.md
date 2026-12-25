# Site de présentation, Arnaud Herr

Site statique servi par GitHub Pages. Aucune étape de build : les pages sont
du HTML écrit tel quel, avec une feuille de style et un script partagés.

```
index.html            accueil : les trois niveaux d'intervention, rien de plus
consultance/          palier 1, cadrage et architecture avant de coder
agents-metier/        palier 2, agents IA branchés sur les outils existants
sites-web-ia/         palier 3, sites statiques et WordPress conçus avec l'IA
saas-sur-mesure/      palier 3, applications métier et SaaS sur mesure
sous-traitance/       renfort aux couleurs de l'agence, pour les agences
pilotage-donnees/     le produit : tableau de bord et croisement de données
ia-maitrisee/         page pilier : sortir du générique, performance, SEO et GEO
a-propos/             parcours, façon de travailler, ce qui est refusé
contact/              contact
consultant-ia-*/      pages locales : Bruxelles, Brabant wallon, Liège, Namur
consultant-geo/       page métier : référencement dans les moteurs génératifs
developpeur-wordpress/ page métier : WordPress, IA et MCP
questions-a-poser/    grille de questions à poser à un prestataire IA
articles/             sommaire et un dossier par article
contact/merci/        confirmation d'envoi du formulaire (noindex)
medecins-esthetiques/ page sectorielle, cible du QR code de la pub magazine
en/aesthetic-clinics/ sa version anglaise (IMCAS Paris), reliée par hreflang
mentions-legales/     éditeur, hébergement, données personnelles
404.html              page d'erreur (autonome, styles en ligne)
robots.txt            indexation + déclaration du sitemap
sitemap.xml           généré, ne pas éditer à la main
llms.txt              résumé du site pour les moteurs génératifs
tools/sitemap.py      régénère sitemap.xml, daté par page selon son contenu
tools/dates.py        date les articles : dateModified et date visible
tools/verif.py        audit structurel, à lancer avant toute mise en ligne
tools/faq-sync.py     recopie les questions visibles dans le balisage FAQPage
tools/interdits.py    traque les formulations écartées, tous formats confondus
tools/contraste.js    audit de contraste sur toutes les pages
tools/set-domain.py   bascule l'URL de base vers un domaine propre
tools/indexnow.py     signale les pages modifiees a IndexNow (Bing et autres)
tools/theme.py        applique une palette enregistrée
tools/images.js       recadre, réencode et traite les images sources
                      (--bichromie applique la palette, --dose 0-100 la nuance)
tools/og.js           régénère assets/og.jpg et une image par article
tools/variantes.js    déclinaisons 800 et 1200 px des images, pour srcset
assets/site.css       styles partagés par toutes les pages
assets/site.js        révélation au scroll, en-tête, méga-menu, accordéons
assets/mesure.js      Google Tag Manager différé, consentement, bandeau
assets/og.jpg         image de partage Open Graph (1200×630)
assets/og/            une image de partage par article, au titre de l'article
assets/logo.svg       logo « Arnaud Herr. » vectorisé, encre sur fond clair
assets/logo-blanc.svg le même, blanc pour fond sombre ; PNG 3000 px transparents à côté
assets/fonts/         Schibsted Grotesk (variable, woff2, latin + latin-ext)
.nojekyll             désactive le traitement Jekyll de GitHub Pages
```

## Architecture éditoriale

L'offre est rangée en **trois paliers**, qui décrivent un parcours et non un
catalogue : on décide avant de construire, on fait tourner l'IA dans les outils
existants, on construit ce qui manque encore.

1. **L'accueil** ne vend aucun palier en particulier. Il pose le positionnement,
   présente les trois niveaux avec de la matière (trois points concrets et un
   lien chacun) et porte ce qui vaut pour les trois : les garanties sur les
   données, le cadre commercial, le manifeste. Il a longtemps fait doublon avec
   la page agents ; c'est corrigé.
2. **Les pages de palier** portent le détail : `consultance/` (palier 1),
   `agents-metier/` (palier 2), puis `sites-web-ia/` et `saas-sur-mesure/`, qui
   sont les deux livrables du palier 3.
3. **Hors paliers** : `sous-traitance/` s'adresse aux agences et non au client
   final, donc même rang commercial mais pas de numéro. `pilotage-donnees/` est
   un produit et non une prestation. `ia-maitrisee/` n'est pas une offre mais la
   méthode qui vaut pour toutes, d'où son type `Article` et non `Service`.

Les **pages locales** (`consultant-ia-bruxelles/`, `-brabant-wallon/`,
`-liege/`, `-namur/`) visent les recherches « consultant IA + zone ». Elles ne
sont pas dans la barre ni dans le méga-menu, seulement dans la colonne « Zones
d'intervention » du pied de page de chaque page. Chacune a un paragraphe et
trois questions propres à sa zone, et une section « Trois situations
fréquentes » écrite pour elle seule ; les prix, le déroulement et le cadre sur
les données sont communs. Elles gardent l'en-tête et le pied de page de la
page consultance.

**Ces pages ne doivent pas redevenir des copies.** Avec un seul paragraphe
propre chacune, elles partageaient 80 % de leur texte, le profil que Google
traite comme des pages satellites et n'indexe pas. Elles sont à environ 55 %.
Toute phrase ajoutée à l'une doit parler de sa zone ; ce qui vaut pour les
quatre va sur `consultance/`, pas ici. Une nouvelle zone demande sa propre
section et ses propres questions, pas un rechercher-remplacer sur le nom.

La navigation reflète cette distinction. Le méga-menu sépare deux audiences sous
deux intertitres, « Pour les entreprises » et « Pour les agences », au lieu d'une
liste unique qui laissait croire à quatre paliers. Le palier 3 n'a pas de page à
lui : sa ligne n'est donc pas cliquable et porte ses deux livrables en retrait,
dans un `.mega-sub`. Le créneau du numéro a une largeur figée pour que la ligne
sans numéro garde son titre aligné sur les autres.

L'échelle typographique du menu encode la profondeur : 44 px pour un palier,
28 px pour un livrable, 22 px pour une page d'appui. Ne la resserrez pas sans
raison, c'est elle qui rend la hiérarchie lisible avant lecture.

`pilotage-donnees/` occupe un bloc `.mega-apart` avec son propre intitulé
« Notre produit », sans numéro, et une pastille à la couleur de la plateforme.
Cette pastille verte est le code couleur du produit : ne la réutilisez pas
ailleurs.

`a-propos/` est balisée `AboutPage` et pointe vers `#person`, défini une seule
fois sur l'accueil. C'est la page qui consolide l'entité aux yeux des moteurs :
un nom, une zone, un métier, des partenaires nommés.

## Images

**Les photos ne sont plus servies.** Les en-têtes affichent un dégradé choisi
par `data-fond="v1"` à `"v6"` (voir « Dégradé des en-têtes »). Les panneaux
décoratifs qui portaient une photo à côté d'un texte ont été retirés : ces
sections passent en pleine largeur (constat en trois colonnes `.prose--cols`,
garanties sur trois colonnes `.benefits--large`). Dans la grille « Ce qui ne
change pas », les deux tuiles photo sont devenues des tuiles d'information sur
dégradé (`.b-fond`) : le prix de départ et les données en Europe. Les fichiers de
`assets/img/` et les outils ci-dessous restent dans le dépôt au cas où une photo
reviendrait.


Les images servies par le site vivent dans `assets/img/`. Elles sont produites
à partir des fichiers bruts déposés dans `assets/img-src/`, qui restent dans le
dépôt pour pouvoir tout regénérer sans repasser par le générateur d'images.

```
NODE_PATH=/opt/node22/lib/node_modules node tools/images.js
NODE_PATH=/opt/node22/lib/node_modules node tools/images.js --jpeg
NODE_PATH=/opt/node22/lib/node_modules node tools/images.js --qualite 85
NODE_PATH=/opt/node22/lib/node_modules node tools/variantes.js
```

`tools/variantes.js` décline ensuite chaque image en 800 et 1200 px de large,
servies par `srcset` et `sizes`. Le hero de l'accueil n'a que la 1200, servie
aux écrans de 640 px et moins par un `<picture>` et préchargée dans le
`<head>` : sur téléphone la photo est rognée et voilée, la 1900 n'apporte rien
et pesait quatre fois plus. À relancer après chaque passage de `images.js`.

Aucun utilitaire d'image n'est installé sur la machine, l'outil passe donc par
le moteur de rendu de Chromium : recadrage centré au rapport attendu, réduction
par paliers pour éviter les escaliers, réencodage en WebP. La table des noms et
des dimensions est en tête de `tools/images.js`, et elle doit rester alignée
sur les attributs `width` et `height` du HTML, qui réservent la place et
évitent le décalage au chargement.

Un fichier dont le nom n'est pas dans la table est ignoré et signalé.

Les fichiers bruts restent dans l'historique git une fois commités. Si le poids
du dépôt devient gênant, c'est `assets/img-src/` qu'il faut sortir, pas
`assets/img/`.

## Version des fichiers partagés

Chaque page appelle `assets/site.css?v=AAAA-MM-JJ` et `assets/site.js?v=…`.
GitHub Pages et les navigateurs gardent ces fichiers en cache : sans ce
numéro, un visiteur peut voir l'ancienne mise en forme plusieurs minutes, voire
plus. **Après toute modification de `site.css` ou `site.js`, changer la date sur
toutes les pages** (un remplacement global suffit).

## Changer les couleurs

Toute la palette découle de **huit variables** groupées en haut de
`assets/site.css`, sous le bandeau « LES SEULES VALEURS À CHANGER ». Le reste
en dérive par `color-mix()` : gris de texte, filets, teintes de survol,
échelle d'opacité sur fond sombre.

```css
--brand-ink     /* sombre : texte, aplats, pied de page */
--brand-accent  /* accent : boutons, liens, pastilles   */
--brand-second  /* secondaire : tuile de chiffre        */
--brand-tint    /* teinte claire : cartes               */
--brand-tint-2  /* teinte très claire : sections        */
--brand-page    /* fond de page                         */
--brand-light   /* texte sur fond sombre                */
--brand-shade   /* voile posé sur les photos            */
```

Ne modifiez pas les variables situées sous « dérivés » : elles sont
recalculées à partir des huit précédentes.

Trois registres de texte courant, à ne pas confondre. `.lead` est une accroche
de section. Le paragraphe nu est du corps de texte. `.mention` est une
précision ou un renvoi posé sous une grille de cartes : plus petit, plus gris,
et nettement détaché du bloc qui le précède, pour qu'il se lise comme une
légende et non comme la suite du propos.

### Palettes enregistrées

Les palettes complètes sont stockées dans `tools/palettes.json`, dont celle en
place. `tools/theme.py` les applique sans toucher au CSS à la main :

```
python3 tools/theme.py --liste      # toutes, et celle en place
python3 tools/theme.py --actuelle   # les huit couleurs du moment
python3 tools/theme.py coolors-brut # appliquer
python3 tools/theme.py corail       # revenir à l'ancienne palette
```

Trente-deux palettes sont enregistrées. `craie` est celle en place. Toutes
passent l'audit de contraste sauf `coolors-brut`, gardée telle quelle parce
que c'est la palette d'origine. Pour en ajouter une, copiez un bloc dans
`tools/palettes.json`.

Un essayeur en ligne permet de manipuler les huit couleurs sur un aperçu du
site et d'en tirer au hasard : voir le lien partagé en conversation.

**Après tout changement de palette, le rapport de contraste dit où on en est.**
Il est informatif : il affiche les écarts sans rien bloquer. Ajoutez `--strict`
pour qu'il sorte en erreur, par exemple dans une vérification automatisée.

```
npx http-server . -p 8099 -s &
node tools/contraste.js
```

Le script parcourt toutes les pages listées en tête du fichier, composite les textes semi-transparents sur
leur fond réel et signale tout rapport inférieur au niveau AA (4,5 pour le
texte courant, 3 pour le texte large). Il sort en code d'erreur s'il trouve
quelque chose, ce qui permet de le brancher sur une intégration continue.

Une exception est volontairement ignorée : le blanc sur l'accent, qui plafonne
vers 2,7. C'est le parti pris de la référence, assumé.

### Dégradé des en-têtes

Les en-têtes, le hero de l'accueil et les panneaux qui portaient des photos
reprennent le dégradé de la publicité magazine, recette exacte : une lueur
lavande, un assombrissement vers le bas, des bandes violettes verticales
(`--brand-hero`, et la règle `[data-fond]` en fin de `site.css`).

Six variantes, `data-fond="v1"` à `"v6"`. Mêmes couleurs partout : seules la
position de la lueur, l'angle et le décalage des bandes changent, pour un rendu
organique. Chaque page et chaque panneau a la sienne, deux voisins n'ont jamais
la même, et `v1` est le dégradé exact de la pub. La page `pilotage-donnees/`
garde l'encre unie, pour son vert.

Sur ces fonds, l'accent des titres passe en `--brand-second` et les textes
secondaires à 88 % de blanc. `tools/contraste.js` ne lit que les couleurs unies
et ne voit pas les dégradés : `tools/contraste-degrades.js` mesure les vrais
pixels derrière chaque texte (pire cas, pixel le plus clair).

```
npx http-server . -p 8099 -s &
NODE_PATH=/opt/node22/lib/node_modules node tools/contraste-degrades.js
```

Il a besoin du paquet `pngjs`. À relancer après toute modification d'un
dégradé ou d'une couleur de texte posée dessus.

### Accent propre à une page

Une page peut porter son propre accent sans quitter l'identité du site.
`pilotage-donnees/index.html` le fait dans un bloc `<style>` en tête de page :
l'accent, le secondaire, les deux teintes claires et le fond de page sont
redéfinis avec les couleurs de la plateforme. L'encre, les fonds sombres et la
typographie ne bougent pas, donc la navigation, le pied de page et le hero
restent ceux du reste du site.

Cet accent est clair, donc du texte blanc dessus serait illisible. C'est le
rôle de `--brand-on-accent`, la neuvième variable de marque : blanc partout
ailleurs, sombre sur cette page. Elle alimente `--on-coral` et `--on-coral-88`,
utilisées partout où du texte se pose sur un aplat d'accent (boutons, bandeau
de rappel, tuile d'accent, pastilles).

`--coral-t`, la teinte de lien sur fond clair, est calculée en assombrissant
l'accent de 35 %. Sur un accent déjà clair ça ne suffit pas : la page fixe donc
sa propre valeur, un vert profond de la même teinte.

Toutes les valeurs dérivées suivent automatiquement, y compris la couleur de
lien `--coral-t`. Relancer `node tools/contraste.js` après changement : le
script parcourt toutes les pages et voit cet accent comme les autres.

## Données structurées

Le JSON-LD forme un seul graphe à l'échelle du site, relié par `@id` :

- `#person` et `#service` sont définis une seule fois, sur l'accueil
- chaque page interne les référence par `{"@id": "..."}` au lieu de les
  redéclarer, sinon les moteurs voient plusieurs entités « Arnaud Herr »
- chaque page a son `WebPage`, son `BreadcrumbList` et, s'il y a lieu, son
  `FAQPage`, tous identifiés par `@id`

En ajoutant une page, référencez `#person` par identifiant. Ne recopiez jamais
le nœud Person.

### Questions fréquentes et balisage

Le balisage `FAQPage` doit dire exactement ce que la page affiche. Google
considère un `FAQPage` qui ne correspond pas au contenu visible comme
trompeur, et la désynchronisation arrive dès qu'on édite le HTML sans penser
au schema. `tools/faq-sync.py` recopie les `<details>` visibles dans le
balisage, ce qui fait de la page la seule source de vérité :

```
python3 tools/faq-sync.py            corrige toutes les pages
python3 tools/faq-sync.py --verifie  signale sans écrire, sortie non nulle
```

À lancer après toute modification d'une question ou d'une réponse.

## Mentions légales

La page porte l'éditeur, le numéro d'entreprise, le numéro de TVA, l'adresse,
l'hébergement et le traitement des données personnelles.

## Mesure d'audience

La fréquentation est mesurée par Google Analytics via Google Tag Manager
(`GTM-PJQDG24R`). Tout passe par `assets/mesure.js`, appelé dans le `<head>`
de chaque page, 404 comprise. **Ne recollez pas l'extrait GTM fourni par
Google dans une page** : il chargerait le conteneur avant le consentement et
avant l'affichage, et ferait doublon avec le script.

- **Consentement.** GA dépose des cookies, un accord préalable est donc
  obligatoire. Le mode consentement de Google démarre sur « refusé »
  (`analytics_storage` et les trois signaux publicitaires). Le bandeau
  propose Accepter et Refuser au même niveau ; le choix est gardé dans
  `localStorage` (`consentement-mesure`). Les signaux publicitaires restent
  refusés dans tous les cas. Un lien portant `data-consentement` rouvre le
  bandeau : c'est le cas dans les mentions légales.
- **Chargement différé.** gtm.js est chargé au premier geste du visiteur
  (défilement, toucher, clic, touche) ou quatre secondes après la fin du
  chargement. Chargé dans le `<head>`, il était le premier poste perdu dans
  PageSpeed sur mobile (temps de blocage, « ancien JavaScript »).
- **Pas de `<noscript>`.** L'iframe GTM sans JavaScript contournerait le
  consentement et GA4 n'y fonctionne pas.

- **Demandes de contact.** À l'envoi réussi du formulaire, la page
  `contact/merci/` envoie l'événement `generate_lead` (une seule fois : ni une
  visite directe ni un rechargement ne comptent). Pour qu'il soit suivi comme
  conversion, le marquer « événement clé » dans Google Analytics.

Dans GTM, les balises GA4 n'ont rien de particulier à faire : elles lisent
l'état du consentement. Tout nouvel outil qui pose un cookie doit être
mentionné dans les mentions légales.

## Formulaire de contact

Le formulaire de `contact/index.html` poste vers Formspree
(`https://formspree.io/f/mrpgbwey`). Il fonctionne sans JavaScript, en POST
natif. Le champ `_gotcha` est un piège à robots : invisible pour l'utilisateur,
rempli par les robots, ce qui permet au service de rejeter l'envoi.

Le premier envoi demande une confirmation par mail côté Formspree. Le plan
gratuit est limité à quelques dizaines d'envois par mois ; au-delà, les
messages sont retenus jusqu'au mois suivant.

## Articles : réponse directe et auteur

Chaque article commence par un encadré `<p class="cle bref"><b>En bref.</b> …</p>`
qui répond à la question du titre en deux ou trois phrases autonomes, avec les
chiffres. C'est le passage que les moteurs génératifs reprennent en priorité ;
le même texte est recopié dans le champ `abstract` du nœud `Article`.

Chaque article a sa propre image de partage, `assets/og/<dossier>.jpg`, qui
porte son titre. `tools/og.js` les régénère toutes à partir du `<h1>` de chaque
page ; les balises `og:image`, `twitter:image` et l'image du nœud `Article`
pointent dessus. Pour un nouvel article, lancer le script puis remplacer
`assets/og.jpg` par cette adresse dans la page.

`tools/dates.py` tient `dateModified` et la mention « mis à jour le » : il ne
retient que les commits qui ont changé le texte de l'article. La date de
publication inscrite dans la page fait foi et n'est jamais réécrite, parce que
l'historique git commence après la mise en ligne des premiers articles. Pour
un nouvel article, écrire `datePublished` à la main, puis lancer le script
après chaque modification de texte.

La signature (« Par Arnaud Herr ») précède la date sous le titre, et un encadré
`.auteur` clôt le corps de l'article. Les deux renvoient vers `a-propos/`, la
page qui consolide l'entité. Un nouvel article doit reprendre les trois.

## IndexNow

`tools/indexnow.py` signale les pages modifiées à IndexNow, le protocole
commun à Bing, Yandex, Seznam et quelques autres. Bing alimente aussi les
réponses de ChatGPT et de Copilot. Google ne l'utilise pas : pour lui, c'est le
sitemap et la Search Console.

Le workflow `.github/workflows/indexnow.yml` le lance à chaque publication sur
`gh-pages`, deux minutes après le push pour laisser Pages publier. Il ne signale
que les pages dont le `index.html` a changé depuis la publication précédente.
Depuis l'onglet Actions, « Run workflow » resoumet tout le sitemap.

```
python3 tools/indexnow.py --depuis HEAD~1 --essai   liste sans envoyer
python3 tools/indexnow.py --tout                    tout le sitemap
```

Le fichier `244006c990804a8bd334c15eb1f93118.txt` à la racine est la clé : son
contenu est son propre nom. Les moteurs le lisent sur le site pour vérifier
que la notification vient du propriétaire du domaine. **Ne pas le supprimer
ni le renommer.**

## Sitemap

`sitemap.xml` est généré par `tools/sitemap.py`. Le `lastmod` d'une page est
la date du dernier commit qui a changé son **contenu** : le `<main>`, le titre
ou la description. Un commit qui ne touche que la navigation, le pied de page,
une animation ou le numéro de version du CSS ne compte pas. Sans cette règle,
chaque retouche globale donnait la même date aux 33 URL, et un `lastmod` qui
bouge partout en même temps n'apprend rien aux moteurs. À lancer après avoir
commité une modification de contenu :

```
python3 tools/sitemap.py
```

`changefreq` et `priority` ne sont pas émis : Google a confirmé les ignorer et
Bing fait de même. Seul `lastmod` est exploité, et uniquement s'il est exact.

## Ajouter une page

1. Copier une page interne existante et adapter le contenu.
2. Mettre à jour la navigation dans **chaque** page : la barre du haut
   (`nav-links`), le méga-menu (`mega-nav`, et `mega-sub` s'il s'agit d'un
   livrable de palier) et le pied de page. Il n'y a pas de gabarit partagé.
3. Ajouter l'URL dans `tools/sitemap.py` et dans `tools/contraste.js`, puis
   relancer le script de sitemap.
4. Ajouter l'entrée dans `llms.txt`.
5. Renseigner `title`, `meta description`, `link canonical`, les balises
   Open Graph et le JSON-LD (`BreadcrumbList` au minimum).

L'en-tête et le pied de page sont dupliqués dans chaque fichier. C'est
soutenable à cette échelle ; au-delà d'une dizaine de pages, il faudra passer
à un générateur.

## Changer de nom de domaine

L'URL de base apparaît à plus de cent endroits : adresses canoniques, Open
Graph, identifiants du graphe JSON-LD, sitemap, robots.txt, llms.txt. Un `@id`
oublié casse la consolidation d'entité sans que rien ne le signale.

```
python3 tools/set-domain.py arnaudherr.be --dry-run   # simulation
python3 tools/set-domain.py arnaudherr.be             # migration + CNAME
python3 tools/sitemap.py
```

Le script lit l'URL actuelle dans l'adresse canonique de l'accueil, il reste
donc utilisable pour un changement ultérieur.

Ensuite, côté GitHub : Settings, Pages, Custom domain, puis Enforce HTTPS une
fois le certificat émis.

Côté registrar : **OVH n'implémente ni ALIAS ni ANAME**, il faut donc les quatre
enregistrements A publiés par GitHub sur l'apex, plus un CNAME sur `www` vers
`paperstrip.github.io.` Penser à supprimer d'abord l'enregistrement A que OVH
crée par défaut vers sa page de parking (`213.186.33.5`) : laissé en place, il
cohabite avec les quatre autres et une visite sur cinq atterrit sur le parking.
Ne jamais toucher aux NS ni aux MX, ces derniers portant l'adresse de contact.

Après la bascule, déclarer la nouvelle propriété dans la Search Console (type
Domaine, vérification par TXT) et y déposer le sitemap.

L'adresse de contact est `contact@arnaudherr.be` : le domaine portant déjà le
nom, le répéter devant l'arobase ne rachetait rien.

GitHub Pages ne permet pas de rediriger les anciennes URL en 301. Si elles ont
été indexées, demander leur retrait depuis la Search Console de l'ancienne
propriété.

## URL canonique

L'URL du site apparaît dans chaque page (canonical, Open Graph, JSON-LD),
dans `sitemap.xml` et dans `robots.txt`. En cas de changement de domaine,
remplacer partout `https://arnaudherr.be/`.

Depuis la bascule sur `arnaudherr.be`, `robots.txt` est servi à la racine du
domaine et donc lu normalement par les moteurs. La réserve qui valait du temps
de `paperstrip.github.io` ne s'applique plus.

## Développement

```
npx http-server . -p 8080
```

Ouvrir les fichiers en `file://` fonctionne pour une vérification rapide, à
ceci près que la fonte locale est bloquée par CORS : le rendu retombe alors
sur la police système.

## Points ouverts

- GitHub Pages impose un cache de dix minutes sur tous les fichiers, et
  PageSpeed le signale. Seul un CDN devant le site (Cloudflare en proxy, par
  exemple) permettrait d'allonger cette durée.
- Les pages internes n'ont aucune image ; en ajouter une par page aiderait au
  partage social et à la lecture.
