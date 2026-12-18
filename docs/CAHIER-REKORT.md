# Cahier de la refonte Rekort (version 14)

Rédigé le 18 décembre 2026, à la demande de l'animateur pédagogique (AP/HOD) du département.
Mis à jour le 18 décembre 2026 avec les réponses de l'AP aux questions ouvertes (partie 13), puis avec ses réponses aux questions de suivi (report d'une année sur l'autre, branches, Fieldwork). La règle des 70 % est reportée à la fin de l'année scolaire (partie 14).
Statut : **cahier validé dans son principe, code pas encore commencé.** Le codage commence seulement sur le feu vert de l'AP.

Ce cahier est la référence unique de la refonte. En cas de conflit :

1. ce cahier l'emporte sur les maquettes (images de `docs/maquettes/`) ;
2. les règles de calcul (partie 2) l'emportent sur tout le reste ;
3. une question nouvelle ne se tranche pas dans le code : on la pose à l'AP et on l'ajoute à la partie 13.3.

---

## 0. À lire d'abord (pour toute session de Claude Code)

**Règles d'or, à ne jamais casser :**

- **Rien n'est coché d'avance.** Aucune réponse qui compte dans la fiche statistique (présence, type de séance, leçon, durée, digitalisée, leçon terminée, origine d'une leçon, rôle, langue) n'a de valeur par défaut. Le bouton « Suivant » reste grisé tant que la personne n'a pas choisi. C'est un choix par défaut (« leçon terminée » coché) qui a faussé tout le 1er trimestre 2026-2027.
- **Une question par écran** dans la saisie d'une séance, avec Retour et Suivant.
- **Les heures et les leçons sont deux compteurs séparés.** Une séance fait toujours monter les heures. Elle ne fait monter les leçons que si la personne répond « Oui, terminée ».
- **Le prévu vient du programme daté**, saisi par l'AP d'après les fiches de progression du département (2.6), jamais d'un calcul « programme de l'année × part des heures ».
- **Les données des autres enseignants doivent continuer à marcher** à chaque version : pas de migration qui efface ou réécrit des saisies.
- **Services gratuits uniquement** : rien qui exige une carte bancaire (pas de Firebase Blaze, pas d'offre payante).

**Ordre de travail prévu :**

1. L'AP valide ce cahier et répond aux questions (toutes les questions ont une réponse au 18 décembre 2026, partie 13).
2. Code, écran par écran, au plus près des maquettes retenues, avec les corrections de ce cahier.
3. Avant tout essai : sauvegarde des données (fichier), puis essai sur **une seule classe** (partie 11).
4. Mise en ligne seulement sur le feu vert de l'AP.

**Repères techniques (état au 18 décembre 2026, version 13.7.1) :**

- Code de l'app : `easyprof6/`. Seul `easyprof6/site/` est publié en ligne. Ce cahier et ses maquettes sont **hors** de ce dossier.
- PWA sans étape de construction : Preact + htm (`site/js/vendor/`), données sur l'appareil (localStorage) et synchronisées avec une fonction Netlify (`netlify/functions/api.mjs`, stockage Netlify Blobs).
- Calculs actuels : `site/js/calc.js` (`coverCells`, `followUp`, `digitalCount`, `practicalCover`). Saisie actuelle : `site/js/pages/saisir.js` (`newAct`, `withType`, qui proposent la leçon suivante et la marquent terminée par défaut : c'est le défaut à supprimer).
- Navigation actuelle : `site/js/nav.js` (barre du bas à 4 boutons + « ⋮ Plus », sélecteur Enseignant / Espace AP).
- Avant chaque commit de code : changer `site/js/version.js`, lancer `node tools/gen-sw.mjs`, `npm test`, `node tools/extract-strings.mjs --list` (textes anglais manquants dans `site/js/lang-en.js`), `node --check` sur chaque fichier modifié. Le mot `[deploy]` dans le message du commit déclenche la mise en ligne : ne l'utiliser que sur feu vert.

---

## 1. Contexte et objectifs

Rekort sert au suivi pédagogique d'un département de lycée au Cameroun (MINESEC) :

- l'**enseignant** saisit ses séances (leçons, TP, heures) et les notes de ses évaluations ;
- l'**AP** (animateur pédagogique), appelé **HOD** (Head of Department) en anglais, prépare l'année, suit le département et produit la fiche statistique ;
- l'**administration** (censeur, proviseur) reçoit la fiche statistique de chaque trimestre.

2026-2027 est l'année de test dans le département de géographie d'un lycée bilingue. Ensuite, l'app sera présentée à l'administration puis en assemblée générale pour tout l'établissement. Elle doit donc rester simple pour un enseignant pressé, et juste dans ses chiffres.

Contraintes du terrain : coupures d'électricité fréquentes, réseau instable, surtout des téléphones Android, interface bilingue français / anglais.

**Ce que la refonte change :**

1. L'AP saisit en début d'année le **calendrier** (semaines de cours, révisions PIR, évaluations harmonisées, congés) et le **programme daté** de chaque classe, semaine par semaine, d'après la fiche de progression du département (2.6).
2. L'AP **attribue** chaque classe, et en Lower et Upper Sixth chaque branche, à un ou plusieurs enseignants.
3. L'enseignant voit chaque jour la **leçon prévue** et saisit sa séance **écran par écran**, sans rien de coché d'avance.
4. Une leçon non terminée revient à la séance suivante : seules les heures avancent. Le retard est visible par l'enseignant et par l'AP.
5. Le travail de préparation de l'AP se fait confortablement **sur un ordinateur portable** (grand écran) ; la saisie des enseignants reste pensée pour le **téléphone**. Une seule app pour les deux.

---

## 2. Règles de calcul

### 2.1 Les deux compteurs

| Compteur | Prévu | Fait | Taux |
|---|---|---|---|
| **Leçons** | leçons du programme daté dont la dernière semaine prévue est passée (à la date demandée, ou à la fin du trimestre pour la fiche) | leçons distinctes déclarées « terminée » au moins une fois | fait ÷ prévu |
| **Heures** | heures de l'emploi du temps sur les semaines d'école de la période (cours, PIR, évaluation), moins les jours sans cours décidés par l'AP | somme des durées saisies (cours, TP, révisions PIR, évaluation, correction, remise des copies) | fait ÷ prévu |

- **Règle des heures (mots de l'AP)** : dès que l'enseignant est en classe et y mène une activité pédagogique (leçon, TP, révisions, évaluation, correction, remise des copies, briefing des élèves, autre activité), ses heures comptent. S'il n'est pas dans la salle, rien ne compte.
- Les deux taux sont **toujours affichés séparément**. On ne fait jamais de moyenne des deux.
- Une leçon prévue sur plusieurs semaines (« suite ») compte **une seule fois**, dans la semaine où elle doit être finie.
- Une leçon terminée compte une seule fois, même si l'enseignant répond « terminée » à deux séances.
- Le fait est **plafonné au prévu** par classe (et par branche en Sixth) dans les taux. Une classe en avance n'affiche pas plus de 100 %, et l'écran signale « en avance » plutôt que de gonfler le total du département.

### 2.2 Ce qui compte en heures seulement

Les séances de type **Révisions PIR, Évaluation, Correction, Remise des copies, Autre activité en classe** comptent leurs heures, jamais de leçon. Dans la saisie, les écrans « leçon », « digitalisée » et « leçon terminée » sont sautés pour ces types (partie 6).

La **remise des copies** peut être saisie hors de l'emploi du temps (formulaire court, maquette `05b`). Ses heures comptent dans les heures faites.

### 2.3 TP et digitalisation

- **TP prévus** : les éléments du programme daté marqués « TP » dont la semaine est passée. **TP faits** : TP distincts déclarés terminés.
- **Digitalisation prévue** = leçons prévues + TP prévus (règle actuelle de Rekort, gardée).
- **Digitalisation faite** = leçons et TP distincts qui ont eu au moins une séance déclarée « digitalisée : oui ».

### 2.4 Branches (parties de programme)

Une **branche** est une partie du programme d'un niveau, avec sa propre suite de leçons et, souvent, son propre enseignant.

**Premier cycle :**

- Form 1, Form 2, Form 3 : pas de branche. Toutes les classes d'un niveau ont le même programme et la même progression.
- Form 4 : deux branches. **Human Geography** (programme de Form 4, commence en Form 4) et **Physical Geography** (suite du programme de Form 3 qui n'a pas été fini l'année d'avant, voir 2.7).
- Form 5 : **Human Geography** (suite de ce qui n'est pas fini en Form 4), **Cameroon Geography** et **Mapwork** (lecture de cartes). Les deux dernières comptent dans le prévu comme les autres. Rekort a déjà ces parties dans `PARTS` (`site/js/progressions.js`).

**Second cycle (Lower et Upper Sixth)** : chaque sous-branche du syllabus est une branche à part. Liste d'après les mots de l'AP et le syllabus déjà dans Rekort (`site/js/syllabus.js`) :

- Meteorology, Climatology, Hydrology, Geomorphology, Biogeography, Geography of Cameroon ;
- Population Geography, Settlement Geography, Economic Activities (Economic Geography), Contemporary Environmental Issues (Environment and Development) ;
- en Upper Sixth s'ajoutent **Statistics** et **Mapwork** (Map Reading), qui commencent à la leçon 1, et **Fieldwork** (travail sur le terrain), qui compte pour **une seule leçon** dans le prévu (réponse de l'AP).

Les autres branches commencent en Lower Sixth selon la fiche de progression. Une branche finie en Lower Sixth ne revient pas en Upper Sixth ; ce qui n'est pas fini continue en Upper Sixth (2.7). Une branche qui n'a pas été commencée en Lower Sixth commence à la leçon 1 en Upper Sixth (cas cité par l'AP : climatologie, hydrologie, et cette année Economic Activities dans son lycée). Le point de départ de chaque branche dépend donc de la classe et de l'année : il vient des leçons terminées, jamais d'une liste fixe dans le code.

Règles de calcul :

- le programme, les attributions, le prévu et le fait se comptent **par branche**. La ligne de la classe sur la fiche = somme de ses branches ;
- la numérotation recommence à chaque branche. Une leçon se repère donc par **(branche, numéro)**, jamais par son numéro seul ;
- l'AP peut ajouter, renommer ou retirer une branche dans l'écran Programme (5.2).

### 2.5 Notes et réussite

Deux façons de saisir, toutes deux sans blocage :

1. **Par séquence** (évaluation 1, évaluation 2…) : Rekort calcule le trimestre en faisant la **moyenne des séquences saisies** (somme divisée par le nombre de séquences).
2. **Directement le trimestre** : l'enseignant qui n'a plus que les chiffres globaux du trimestre choisit « Trimestre entier » et saisit ses chiffres tels quels. Ils vont directement dans la fiche, sans calcul de moyenne.

Dans les deux cas, pour chaque classe :

- saisie détaillée : effectif, élèves ayant composé, élèves ayant 10 ou plus de moyenne, chacun en **filles / garçons**, le total se calcule seul ;
- ou saisie **total seul** : effectif total, ayant composé, 10 ou plus, **sans filles / garçons**, sans rien inventer ni bloquer. Sur la fiche, les cases filles / garçons sont alors fusionnées (8.1) ;
- **% évalués** = ayant composé ÷ effectif ; **taux de réussite** = 10 ou plus ÷ ayant composé. Ces deux valeurs se calculent seules, en lecture seule ;
- si une classe a à la fois des séquences et une saisie « Trimestre entier », la saisie « Trimestre entier » l'emporte, et l'écran le dit ;
- **bug à ne pas refaire** : le nombre d'élèves évalués ne doit jamais sortir doublé (cas vu : l'effectif évalué sortait ×2 quand on additionnait les séquences au lieu d'en faire la moyenne, ou quand le total était compté en plus des filles et garçons). Un test automatique le vérifie ;
- la saisie des notes ne compte aucune heure.

### 2.6 Le prévu : fiches de progression du département

**Décision de l'AP (18 décembre 2026, 13 h 04)** : pour l'année 2026-2027, le prévu reste celui des **fiches de progression du département**, la base déjà utilisée pour la fiche du 1er trimestre, pour ne pas fausser les données de l'année. La règle des 70 % n'entre pas dans le calcul : elle est à revoir en fin d'année (partie 14).

Prévu du 1er trimestre 2026-2027, d'après ces fiches (leçons jusqu'au 18 décembre 2026) :

| Niveau | Leçons sur l'année | Leçons prévues au 1er trimestre |
|---|---|---|
| Form 1 | 13 | 5 |
| Form 2 | 8 | 4 |
| Form 3 | 42 | 16 |
| Form 4 | 46 | 17 |
| Form 5 | 53 | 24 |
| Lower Sixth | 77 | 46 (34 en climatologie et hydrologie, 12 en géomorphologie) |
| Upper Sixth | 70 | 46 (18 en population, 22 en habitat, 6 en agriculture) |

Ces chiffres servent à vérifier le code : une fois le programme daté saisi, Rekort doit retrouver exactement ces prévus au 18 décembre.

**Programme daté.** L'AP saisit le programme daté de chaque niveau et de chaque branche d'après la fiche de progression du département (5.2). Le prévu de la fiche à une date = les leçons du programme daté dont la semaine est passée.

**Programme déjà dans Rekort.** `site/js/progressions.js` contient déjà les fiches de progression nationales de l'inspection (Forms 1 à 5 avec leur semaine prévue, et les semaines prévues du Sixth par branche), vérifiées avec le syllabus ; `site/js/syllabus.js` contient les leçons de chaque branche du Sixth ; les supports de leçons sont dans `lecons/`. Le programme daté de la refonte est **prérempli à partir de ces données**, puis l'AP le vérifie et l'ajuste aux fiches datées du département. Attention : comptées par trimestre de l'inspection, ces données donnent au 1er trimestre F1 4, F2 3, F3 12, F4 15, F5 19 leçons, et non les chiffres du tableau ci-dessus (comptés jusqu'au 18 décembre sur les fiches du département). Ce sont les fiches datées du département qui font foi ; l'écart doit être expliqué pendant l'essai.

La fiche déposée le 18 décembre 2026 a été faite à part, avec ces prévus. Pour la Sixth, faute de compte fiable des leçons terminées, les leçons faites y ont été estimées au rythme des heures faites. **Cette estimation n'est pas une règle du code** : avec la nouvelle saisie, les leçons faites viennent des réponses « terminée ».

---

### 2.7 Report d'une année sur l'autre

- Form 1 et Form 2 finissent leur programme dans l'année.
- Pour les autres niveaux, le programme continue l'année suivante : ce qui n'est pas fini en **Form 3** continue en **Form 4** (branche Physical Geography), ce qui n'est pas fini en **Form 4** (Human Geography) continue en **Form 5**, ce qui n'est pas fini en **Lower Sixth** continue en **Upper Sixth**. Le niveau de départ, lui, repart à la leçon 1 (la nouvelle Form 3 recommence à zéro).
- Quand l'AP **active la nouvelle année** (bouton dans le Calendrier), Rekort reprend les leçons non terminées de chaque niveau et les place **au début** du programme du niveau suivant, avant les leçons de la nouvelle année. L'AP voit la liste avant de valider et peut la modifier.
- L'année qui se termine reste consultable en lecture (fiches, séances), rien n'est effacé.
- Les leçons reprises gardent leur titre et leur numéro d'origine, avec l'étiquette « suite de l'an dernier ». Elles **comptent dans le prévu** de la nouvelle année : l'AP les place dans le programme daté du niveau suivant, d'après la fiche de progression du département (2.6).

## 3. Rôles et droits

- **AP et HOD sont le même rôle.** Le libellé suit la langue de l'app : « Espace AP » en français, « HOD space » en anglais.
- **Seul l'AP crée le département.** Un enseignant ne crée jamais de département : il rejoint celui de l'AP par invitation (identifiant et lien envoyés par l'AP, par exemple sur WhatsApp, comme aujourd'hui).
- L'**enseignant** voit et saisit ses propres séances et notes, voit ses classes, ses retards, ses alertes. Il ne change pas son rôle lui-même (dans Réglages, le rôle s'affiche en lecture seule).
- L'**AP** voit tout le département, filtre par enseignant, prépare le calendrier, les programmes, les classes, les emplois du temps et les attributions, et produit la fiche. L'AP est aussi enseignant : le sélecteur « Enseignant / Espace AP » (version 13.6) est gardé.
- L'année 2026-2027 est l'année de test du département de géographie ; l'année suivante, d'autres départements de l'établissement doivent pouvoir avoir chacun leur AP et leur espace, sans se voir entre eux. Le code ne doit rien supposer de propre à la géographie (matière, branches et programmes viennent des données).
- Les droits sont vérifiés **par le serveur**, pas seulement cachés à l'écran (voir `easyprof6/SECURITE.md`).

---

## 4. Navigation et deux formats d'écran

### 4.1 Barres du bas (téléphone)

- **Enseignant** : Aujourd'hui · Mes classes · Notes · Historique · ⋮ Plus
- **AP** : Suivi · Calendrier · Équipe · Fiche · ⋮ Plus

La barre de l'enseignant n'a **pas** d'onglet Équipe. La personnalisation de la barre (version 13.6) est gardée.

### 4.2 Téléphone et ordinateur portable : une seule app

- La même PWA s'installe sur le téléphone (icône sur l'écran d'accueil) **et** sur l'ordinateur portable (Chrome ou Edge : bouton « Installer Rekort » dans la barre d'adresse). Sur l'ordinateur, elle s'ouvre **dans sa propre fenêtre**, sans barre d'adresse ni onglets, comme un logiciel.
- À partir de 1024 pixels de large, l'app passe en **mise en page large** : menu à gauche (les onglets de la barre du bas et leurs sous-rubriques), contenu sur toute la largeur, tableaux complets.
- **Écrans de l'AP pensés d'abord pour l'ordinateur** : Calendrier, Programme de la classe, Attributions, Classes et emplois du temps, Fiche statistique. Ils restent utilisables sur téléphone, en lecture et pour de petites corrections.
- **Écrans de l'enseignant pensés d'abord pour le téléphone** : Aujourd'hui, Saisie d'une séance, Notes, Historique. Sur ordinateur, ils s'affichent centrés, largeur de téléphone.
- Dans `manifest.webmanifest` : passer `"orientation"` de `"portrait"` à `"any"` (sinon l'app est forcée en portrait sur tablette), ajouter `"id": "/"`, mettre `theme_color` et `background_color` aux nouvelles couleurs (partie 10), ajouter deux captures d'écran (une étroite, une large) pour une fenêtre d'installation plus claire.

### 4.3 Coller depuis Word ou Excel (ordinateur)

Dans l'écran Programme de la classe en version large, l'AP peut **coller** un tableau copié depuis Word ou Excel. Rekort lit une ligne par leçon, colonnes dans cet ordre :

`Semaine | Numéro | Titre | Type (Leçon, TP, Further study) | Durée prévue`

Avant d'enregistrer, Rekort montre un aperçu ligne par ligne, signale les lignes qu'il ne comprend pas, et demande confirmation. Rien n'est enregistré sans cette confirmation.

---

## 5. Écrans un par un

Légende : 📱 pensé téléphone, 💻 pensé ordinateur (et utilisable sur téléphone).

| N° | Écran | Rôle | Format | Maquette retenue |
|---|---|---|---|---|
| 0 | Logo | tous | | `00-logo.png` |
| 1 | Calendrier de l'année | AP | 💻 | `01-calendrier-annee-AP.png` |
| 2 | Programme de la classe | AP | 💻 | `02a` (logique) + `02b` (mise en page) |
| 2c | Ajouter ou modifier une leçon | AP | 💻 | `02c-ajouter-une-lecon.png` |
| 3 | Classes, effectifs et emplois du temps | AP | 💻 | `03-classes-et-emplois-du-temps.png` |
| 3b | Attributions des classes et des branches | AP | 💻 | aucune (à dessiner) |
| 4 | Aujourd'hui | enseignant | 📱 | `04-aujourdhui-enseignant.png` |
| 5 | Saisie d'une séance (7 étapes) | enseignant | 📱 | `05-saisie-seance-7-etapes.png` |
| 5b | Remise des copies | enseignant | 📱 | `05b-remise-des-copies.png` |
| 6 | Suivi du département | AP | 📱💻 | `06-suivi-departement-AP.png` |
| 6b | Détail d'une classe | AP et enseignant | 📱 | `06b-detail-de-classe.png` |
| 7 | Résultats d'une évaluation | enseignant | 📱 | `07-resultats-evaluation.png` |
| 8 | Mes classes | enseignant | 📱 | aucune (liste simple, voir 5.8) |
| 9 | Historique et correction d'une séance | enseignant | 📱 | `09-historique-et-correction.png` |
| 10 | Fiche statistique | AP | 💻 | `10-fiche-statistique.png` |
| 11 | Premier lancement | tous | 📱 | `11-premier-lancement-A-REFAIRE.png` (à refaire) |
| 12 | Alertes | AP et enseignant | 📱 | `12-alertes.png` |
| 13 | Menu Plus | AP et enseignant | 📱 | `13-menu-plus.png` |
| 14 | Réglages et sauvegarde | tous | 📱 | `14-reglages-et-sauvegarde.png` |
| 15 | Où en êtes-vous ? (une fois) | enseignant | 📱 | aucune (voir 5.15) |

Les noms, chiffres et visages des maquettes sont des exemples inventés. Dans l'app, on affiche les vraies données et **aucune photo de personne**.

### 5.0 Logo

Livre ouvert, barres de progression et coche ambre (maquette `00`). Icônes de l'app à refaire à partir de ce logo : 192 px, 512 px et 512 px « maskable » (`site/icons/`).

### 5.1 Calendrier de l'année (AP)

- **But** : décrire toute l'année scolaire, semaine par semaine, pour que l'app sache ce qui est prévu chaque semaine.
- **Contenu** : année scolaire, trois trimestres (dates de début et de fin), réglage « Nombre de semaines de cours avant chaque évaluation », puis la liste des semaines **sans trou** (S1, S2, S3…), chacune avec son lundi et son étiquette : Cours, Révisions PIR, Évaluation harmonisée, Congés. Compteur par trimestre : semaines de cours, de PIR, d'évaluation.
- **Maquette** : `01`. Changer l'étiquette d'une semaine par une petite fenêtre (Cours, Révisions PIR, Évaluation, Congés).
- **Corrections** :
  - quand le réglage vaut N, la semaine PIR vient **après N semaines de cours**, puis la semaine d'évaluation (la maquette met le PIR après 4 semaines alors que le réglage dit 5) ;
  - les semaines de congés ne comptent pas dans le cycle : après un congé, le compte des semaines de cours reprend où il s'était arrêté ;
  - aucune semaine ne manque entre deux dates (une ancienne maquette sautait du 21 novembre au 22 décembre) ;
  - les dates de la maquette sont des exemples : l'AP saisit les vraies dates de l'année.
- **Version ordinateur** : les trois trimestres côte à côte ou en colonnes, toutes les semaines visibles sans défiler, modification au clic.
- Détails dans la partie 7.

### 5.2 Programme de la classe (AP)

- **But** : saisir le programme daté de chaque niveau et de chaque branche d'après la fiche de progression du département (2.6), à partir de la liste des leçons déjà dans Rekort.
- **Contenu** : choix de la classe (Form 1 à Form 5, Lower Sixth, Upper Sixth) ; pour les niveaux à branches (2.4), une deuxième rangée pour la branche ; rappel « N leçons prévues sur l'année · M au 1er trimestre » ; puis la suite des semaines du calendrier, chacune avec ses leçons (numéro, titre, durée prévue), son type et son origine. Une semaine PIR ou d'évaluation affiche « Pas de nouvelle leçon ».
- **Maquettes** : la **logique** de `02a` (suite des leçons, une leçon peut continuer sur la semaine suivante avec la mention « suite », durée prévue de chaque leçon) et la **mise en page** de `02b` (rangée des classes, rangée des branches, lignes par semaine avec date, origine en étiquette sous la leçon).
- **Corrections** :
  - la rangée des branches n'apparaît que pour les niveaux qui en ont (Form 4, Form 5, Lower et Upper Sixth, voir 2.4) ; Form 1, 2 et 3 n'en ont pas ;
  - le programme est **prérempli** à partir de `progressions.js` et `syllabus.js` (2.6) ; l'AP vérifie et ajuste ;
  - les leçons reprises de l'année d'avant (2.7) apparaissent en tête, avec l'étiquette « suite de l'an dernier » ;
  - le rappel du haut doit dire le vrai nombre (Form 3 : 42 leçons sur l'année, 16 au 1er trimestre d'après la fiche de progression ; une maquette disait « 16 leçons sur l'année ») ;
  - l'origine « Fiche de progression » ou « Ajoutée par l'AP » est choisie à chaque ajout, sans valeur par défaut ;
  - le programme est saisi **par niveau** et vaut pour toutes ses classes : même programme et même progression (réponse de l'AP).
- **Version ordinateur** : tableau large, une ligne par leçon (semaine, numéro, titre, type, durée, origine), modification directe dans les cases, collage depuis Word ou Excel (4.3), déplacer une leçon d'une semaine à l'autre.

### 5.2c Ajouter ou modifier une leçon (AP)

- **Contenu** : classe, branche (niveaux à branches seulement), titre, type (Leçon, TP, Further study), semaine, durée prévue, origine.
- **Maquette** : `02c`.
- **Corrections** : la maquette affiche une branche « Arts » pour Form 3, à retirer ; le champ Branche n'apparaît que pour les niveaux à branches ; aucun champ n'est prérempli sauf la classe d'où l'on vient ; boutons Enregistrer (principal) et Annuler (secondaire, pas un gros bouton gris pleine largeur).

### 5.3 Classes, effectifs et emplois du temps (AP)

- **Contenu** : deux onglets. « Classes et effectifs » : une ligne par classe (Form 1 A, Form 1 B…), effectif filles, garçons, total, bouton modifier, « Ajouter une classe ». « Emplois du temps » : grille du lundi au samedi, par enseignant ou par classe, « Ajouter un créneau ».
- **Maquette** : `03`.
- **Corrections** : une ligne de classe est une classe, jamais une branche (la maquette écrit « Lower Sixth (Climatologie) » comme une classe) ; la barre du bas est celle de l'AP ; couleurs de la grille dans la palette (partie 10).
- **Version ordinateur** : grille de la semaine en entier, ajout d'un créneau au clic sur une case vide.

### 5.3b Attributions (AP)

- **But** : dire qui enseigne quoi.
- **Contenu** : une ligne par classe ; niveaux sans branche : un ou plusieurs enseignants par classe ; niveaux à branches (2.4) : un ou plusieurs enseignants **par branche**. Une branche ou une classe sans enseignant est signalée en ambre « Non attribuée ».
- **Maquette** : aucune retenue. Écran simple, en tableau sur ordinateur (classes en lignes, branches en sous-lignes, enseignants en étiquettes).
- Lien avec l'emploi du temps : un créneau d'emploi du temps rattache déjà l'enseignant à la classe (règle de la version 13.3.1, gardée) ; pour un niveau à branches, l'attribution précise en plus la branche.

### 5.4 Aujourd'hui (enseignant)

- **But** : en ouvrant l'app, l'enseignant voit ses cours du jour et ce qu'il doit saisir.
- **Contenu** : date du jour, semaine (Cours, PIR, Évaluation) avec un bandeau quand ce n'est pas une semaine de cours (« Révisions : les heures comptent, pas de nouvelle leçon ») ; rangée des jours de la semaine ; « N séances prévues aujourd'hui · X saisies · Y restantes » ; une carte par créneau : heure, classe (et branche en Sixth), leçon prévue, état (Séance saisie, Leçon non terminée, Révisions PIR) et bouton « Saisir cette séance » ; en bas « Saisir une séance hors emploi du temps ».
- **Maquette** : `04`.
- **Corrections** :
  - pendant une semaine de révisions ou d'évaluation, le bouton « Saisir cette séance » **reste actif** (une ancienne maquette le grisait) : la séance compte des heures ;
  - une leçon non terminée la dernière fois est affichée comme leçon prévue de la séance, avec l'étiquette « Leçon non terminée » ;
  - les semaines de révisions et d'évaluation sont **affichées clairement chez tous les enseignants** (bandeau de couleur en haut de l'écran et sur chaque carte), pour que personne ne se trompe ;
  - le compteur du haut correspond exactement aux cartes affichées ;
  - pas de photo de profil.

### 5.5 Saisie d'une séance (enseignant)

Voir la partie 6 (déroulé complet). Maquette : `05`.

### 5.5b Remise des copies (enseignant)

- **Contenu** : bandeau « Les heures comptent, pas les leçons », classe, évaluation concernée, date, durée, Enregistrer.
- **Maquette** : `05b`.
- **Corrections** : aucun champ prérempli (la maquette montre déjà Form 3 et 1 h) ; Enregistrer grisé tant que tout n'est pas choisi. On y arrive par le type « Remise des copies » de la saisie, ou par « Saisir une séance hors emploi du temps ».

### 5.6 Suivi du département (AP)

- **But** : en un coup d'œil, savoir où en est chaque classe.
- **Contenu** : choix du trimestre ; quatre chiffres clés (leçons faites %, heures faites %, évalués %, taux de réussite %) ; « Retard global : N leçons » ; une carte par classe avec enseignant(s), barre leçons faites / prévues, barre heures faites / dues, état « À jour » ou « En retard de N leçons » ; en Lower et Upper Sixth, une barre par branche avec son enseignant ; bouton « Voir la fiche statistique ».
- **Maquette** : `06`.
- **Corrections** : retards et « à relancer » en **rouge** (#C0392B), l'orange étant réservé à la semaine PIR ; « En avance » en vert ; une classe à plusieurs enseignants affiche tous les noms.
- **Version ordinateur** : tableau large, une ligne par classe ou branche, tri par retard, filtre par enseignant.

### 5.6b Détail d'une classe (AP et enseignant)

- **Contenu** : classe, enseignant(s) ; progression du trimestre ; leçons non terminées (« En retard ») ; % évalués et taux de réussite de la dernière évaluation ; bouton « Voir les séances ».
- **Maquette** : `06b`.
- **Corrections** : remplacer le graphique en pourcentages par semaine (difficile à lire) par la **courbe cumulée** des leçons prévues et faites semaine par semaine, avec les heures en dessous ; couleurs de la palette (pas de bleu vif) ; en Sixth, un bloc par branche.

### 5.7 Résultats d'une évaluation (enseignant)

- **Contenu** : classe, séquence (Évaluation 1, Évaluation 2… ou « Trimestre entier », voir 2.5), date ; interrupteur « Je n'ai que le total » ; saisie détaillée filles / garçons (effectif, ayant composé, 10 ou plus), totaux calculés ; % évalués et taux de réussite calculés ; « Enregistrer les résultats » ; mention « Cette saisie ne compte pas d'heures ».
- **Maquette** : `07`.
- **Corrections** : en mode « total seul », le tableau filles / garçons est **remplacé** par une colonne Total (les deux blocs ne s'affichent pas ensemble comme sur la maquette) ; tous les champs commencent vides ; contrôles : ayant composé ≤ effectif, 10 ou plus ≤ ayant composé.

### 5.8 Mes classes (enseignant)

Pas de maquette : liste des classes (et branches) de l'enseignant, chacune avec la barre leçons faites / prévues, la barre heures faites / dues et l'état (À jour, En retard). Un toucher ouvre le Détail de la classe (5.6b).

### 5.9 Historique et correction d'une séance (enseignant)

- **Contenu** : filtres (classe, type, mois) ; « N h faites ce trimestre » ; séances de la plus récente à la plus ancienne avec date, classe (et branche), leçon ou type, durée, état (Terminée, Non terminée) et digitalisée. Un toucher ouvre « Corriger la séance » : bandeau « Vous modifiez une séance déjà enregistrée », chaque réponse modifiable, récapitulatif, « Enregistrer la correction ».
- **Maquette** : `09`.
- **Corrections** :
  - barre du bas de l'**enseignant** (la maquette montre celle de l'AP) ;
  - « Terminée / Non terminée » et « Digitalisée » seulement pour Cours et TP (la maquette met « Terminée » sur une évaluation) ;
  - « Supprimer la séance » devient une action **secondaire** (texte rouge sous le récapitulatif, avec confirmation), pas un gros bouton rouge ;
  - pas de photo dans le récapitulatif ;
  - branches justes (la géomorphologie est en Lower Sixth, pas en Upper Sixth) ;
  - c'est ici qu'un enseignant **repasse une leçon en « en cours »** s'il l'avait déclarée terminée par erreur.

### 5.10 Fiche statistique (AP)

Voir la partie 8. Maquette : `10`.

### 5.11 Premier lancement (tous)

Aucune maquette n'est juste ; `11` sert seulement de base visuelle.

- **Écran 1 · Langue** : Français, English. Rien de choisi d'avance.
- **Écran 2 · Comment commencez-vous ?** : « J'ai reçu une invitation de mon AP » (enseignant) ou « Je suis AP/HOD et je crée mon département ».
- **Écran 3** : pour l'enseignant, identifiant ou lien d'invitation, puis mot de passe ; pour l'AP, nom du département, établissement, puis création du compte.
- **Écran 4 · Bienvenue** : un seul bouton « Commencer » (jamais « Commencer » et « Suivant » ensemble).
- **À corriger par rapport aux maquettes** : AP et HOD ne sont **pas deux rôles** (en anglais le bouton dit « I am the HOD », en français « Je suis AP ») ; un enseignant ne crée jamais de département ; pas de photos de personnes ; un écran = une question.

### 5.12 Alertes (AP et enseignant)

- **Contenu** : nombre d'alertes et d'urgentes ; une carte par alerte, avec action directe : Séance non saisie (« Saisir maintenant »), Notes manquantes (« Saisir les notes »), Retard de programme, Fiche prête. Côté AP : filtre « Tous les enseignants » et nom de l'enseignant sur chaque carte. Onglet Historique des alertes.
- **Maquette** : `12`.
- **Corrections** : la vue enseignant ne montre que ses propres alertes ; les alertes ne sont pas une destination de la barre du bas par défaut (elles sont dans Plus et sur Aujourd'hui / Suivi), sauf si la personne l'ajoute en personnalisant sa barre.

### 5.13 Menu Plus

- **Enseignant** : Notes, Réglages, Langue, Aide, Alertes, Sauvegarde.
- **AP** : Classes et emplois du temps, Attributions, Programmes, Réglages du département (établissement, trimestres, en-tête de la fiche), Mode administrateur (tableaux de la version 13.4), Alertes, Sauvegarde.
- « Personnaliser la barre du bas » : 4 destinations au choix + Plus.
- **Maquette** : `13`. Couleurs à passer dans la palette (la maquette est en bleu marine).

### 5.14 Réglages et sauvegarde

- **Contenu** : langue, profil (nom sur les fiches), rôle **en lecture seule**, sauvegarde (« Sauvegarder maintenant » en fichier, « Restaurer une sauvegarde »), date de la dernière sauvegarde, état « Enregistré sur ce téléphone » ou « Hors ligne, sera envoyé plus tard », rappel « Pensez à sauvegarder avant toute mise à jour ».
- **Maquette** : `14`.

---

### 5.15 Où en êtes-vous ? (enseignant, une fois après la mise à jour)

- **But** : remettre la fiche juste sans effacer les saisies du 1er trimestre (9.2).
- **Contenu** : à la première ouverture après la mise à jour, pour chaque classe (et branche) de l'enseignant : « D'après le programme, vous devriez être à la leçon N : titre ». Puis la question « Quelle est la dernière leçon que vous avez terminée dans cette classe ? » avec la liste des leçons du programme. Rien n'est choisi d'avance.
- **Effet** : toutes les leçons jusqu'à celle choisie comptent comme terminées, les suivantes comme non terminées. Les heures déjà saisies ne changent pas. La fiche se corrige d'elle-même.
- L'enseignant peut revenir à cet écran plus tard depuis Mes classes, et l'AP voit qui l'a fait.
- **Maquette** : aucune, écran simple sur le modèle des étapes de la saisie.

## 6. Saisie d'une séance, pas à pas

Écran par-dessus Aujourd'hui, barre de progression « Étape X sur Y », boutons Retour et Suivant. **Suivant est grisé tant que l'étape n'a pas de réponse.** Aucune réponse n'est choisie d'avance, même pas « Oui ».

| Étape | Question | Réponses | Pour quels types |
|---|---|---|---|
| 1 | Étiez-vous en classe avec les élèves ? | Oui · Non (puis raison, pour information) | toutes |
| 2 | Qu'avez-vous fait ? | Cours · TP · Révisions PIR · Évaluation · Correction · Remise des copies · Autre activité en classe (à préciser en quelques mots) | si Oui |
| 3 | Leçon | « Leçon prévue : … » avec « C'est bien celle-ci » ou « Choisir une autre leçon », et « J'ai fait plus d'une leçon » pour en choisir plusieurs | Cours, TP |
| 4 | Durée | 1 h · 2 h · 3 h · 4 h · autre durée | toutes si Oui |
| 5 | Séance digitalisée ? | Oui · Non | Cours, TP |
| 6 | La leçon est-elle terminée ? (une question par leçon choisie) | « Oui, terminée » · « Non, elle continue » (« Elle reviendra la prochaine fois, seules les heures sont comptées ») | Cours, TP |
| 7 | Récapitulatif | chaque réponse avec « Modifier », effet de la séance, Enregistrer | toutes |

- Si l'enseignant n'était pas en classe : raison (pour information), puis récapitulatif. Aucune heure n'est faite, et les heures restent dues (sauf jour sans cours décidé par l'AP dans le Calendrier).
- Pour Révisions PIR, Évaluation, Correction, Remise des copies, Autre activité en classe : étapes 3, 5 et 6 sautées ; le compteur devient « Étape X sur 4 ».
- La leçon proposée à l'étape 3 est, dans l'ordre : la leçon non terminée de la dernière séance de cette classe (et branche), sinon la leçon prévue cette semaine par le programme daté. Elle est **proposée**, jamais validée sans un toucher.
- **Le récapitulatif reflète les réponses** : « +2 h · Leçons terminées : +1 » si l'étape 6 vaut Oui, « +2 h · Leçons terminées : inchangé » si elle vaut Non (la maquette affiche « inchangé » dans les deux cas : à corriger).
- Après Enregistrer : retour à Aujourd'hui, carte marquée « Séance saisie », petit message « Enregistré sur ce téléphone » (ou « sera envoyé plus tard » hors ligne).
- **Plusieurs leçons dans une séance** : si l'enseignant en retard fait deux leçons en deux heures, il les choisit toutes les deux à l'étape 3 ; l'étape 6 pose la question « terminée ? » pour chacune ; la durée compte une seule fois.
- **Tous les types restent proposés chaque semaine**, quelle que soit l'étiquette de la semaine dans le calendrier. Si l'évaluation prévue est repoussée par l'administration, l'enseignant saisit ce qu'il a vraiment fait la semaine prévue (cours, révisions, TP…) et choisit « Évaluation » la semaine où elle a vraiment lieu.
- Doublon : si une séance existe déjà pour ce créneau, Rekort le dit avant d'enregistrer et propose de la corriger.

---

## 7. Calendrier : règles

- Les semaines vont du lundi au dimanche, numérotées S1, S2… sans trou, de la rentrée à la fin de l'année.
- L'AP règle N = nombre de semaines de cours avant chaque évaluation. Rekort propose alors le cycle : N semaines de **Cours**, 1 semaine de **Révisions PIR**, 1 semaine d'**Évaluation harmonisée**, et ainsi de suite.
- L'AP place les **Congés** ; ils ne comptent pas dans le cycle et ne comptent aucune heure due.
- L'AP peut changer l'étiquette de n'importe quelle semaine. Un changement ne déplace pas tout seul les leçons du programme ; Rekort signale les leçons qui tombent dans une semaine sans cours et propose de les décaler.
- **Évaluation repoussée** : quand l'administration repousse l'évaluation d'une semaine, l'AP déplace l'étiquette « Évaluation harmonisée » dans le calendrier, et tous les enseignants voient le changement. Même si l'AP ne l'a pas fait, l'enseignant peut toujours saisir ce qu'il a vraiment fait (6). Le nombre de semaines de cours avant chaque évaluation est le même toute l'année (réponse de l'AP).
- Les **jours sans cours** d'une semaine (fête, examen) restent possibles comme aujourd'hui et retirent leurs heures des heures dues.
- Couleurs : Cours vert, Révisions PIR orange #F2A81D, Évaluation bleu, Congés gris.

---

## 8. Fiche statistique

### 8.1 À l'écran

- Maquette `10` : tableau qui **défile horizontalement**, colonne Classe figée à gauche, sous-totaux 1er cycle et 2nd cycle, grand total, bandeau « Fiche prête » ou bandeau ambre « Certaines données sont en attente : … » qui nomme les classes ou enseignants manquants, boutons « Télécharger en PDF » et « Partager ».
- Quand seul le total a été saisi pour une classe, les cases filles / garçons sont **fusionnées** et montrent le total (comme Form 1 Bilingual et Form 4 Science sur la maquette).

### 8.2 Le PDF : modèle officiel

Le PDF reprend la fiche officielle telle que Rekort l'imprime depuis la version 13.7.1 (A4 paysage, une page) :

- en-tête bilingue République du Cameroun / Republic of Cameroon, armoiries au centre, titre « PEDAGOGIC FOLLOW-UP FORM », trimestre et année, établissement, discipline ;
- colonnes : Class · Subject · Teacher(s) · Lessons (PREV, Done, %) · Practical work (PREV, Done, %) · Digitalisation (PREV, Done, %) · Hours (PREV, Done, %) · Enrolment (G, B) · Number evaluated (G, B) · % evaluated · Number with average ≥ 10 (G, B) · Success rate ;
- lignes : chaque classe, Total 1st cycle, chaque classe du 2nd cycle, Total 2nd cycle, Grand total ;
- note de méthode en bas, neutre ; cases de signature : HOD (nom sur les fiches), Vice-Principal, Principal.

**Écarts entre la maquette `10` et la fiche officielle**, à corriger dans l'aperçu : ajouter les colonnes Subject et Teacher(s) ; Effectif, Évalués et Moyenne ≥ 10 en filles / garçons comme sur la fiche officielle (la colonne Total de la maquette n'apparaît qu'à l'écran, pas sur le PDF) ; un seul % évalués et un seul taux de réussite par ligne.

Le modèle de la fiche refaite à part le 18 décembre 2026 (`fiche.py`, conservé hors du dépôt) a la même mise en page et sert de contrôle visuel.

---

## 9. Données, sauvegarde, reprise de l'existant

### 9.1 Ce qui s'ajoute aux données

- `dept.calendar` : année (avec l'action « activer la nouvelle année », 2.7), trimestres (début, fin), N (semaines de cours avant évaluation), liste des semaines `{ lundi, étiquette }`.
- `programmes` : par niveau, par branche pour les niveaux à branches, liste ordonnée d'éléments `{ id, numéro, titre, type : lecon | tp | further, semaine de début, semaines prévues, durée prévue, origine : progression | ap }`.
- `assign` : rattachement d'un enseignant à une classe, avec la **branche** pour les niveaux à branches.
- Séance (`entries`) : type (cours, tp, pir, evaluation, correction, remise, autre, absence), classe, branche, **liste des id des éléments du programme** (une ou plusieurs leçons), minutes, `digital` (oui / non / non demandé), `finished` (oui / non / non demandé), raison d'absence. Les valeurs « non demandé » restent vides, jamais `true` par défaut.
- Résultats : classe, séquence ou « trimestre », date, mode (détaillé ou total seul), effectif, ayant composé, 10 ou plus.

### 9.2 Reprise de l'existant

- Aucune saisie existante n'est effacée ni réécrite. Les anciennes séances (version 13) gardent leurs heures.
- Les anciennes séances n'ont pas d'id d'élément du programme : elles sont rattachées par leur numéro de leçon quand c'est possible, et restent sinon « hors programme » (heures comptées, leçon non comptée).
- **Saisies du 1er trimestre gardées** (réponse de l'AP). Comme elles ont été faites avec « terminée » coché d'avance, chaque enseignant passe une fois par l'écran « Où en êtes-vous ? » (5.15) : il voit où il devrait être d'après la fiche, indique où il est vraiment, et la fiche se corrige. Tant qu'un enseignant ne l'a pas fait, ses classes sont signalées en ambre « Position à confirmer » chez l'AP.
- **La fiche du 1er trimestre 2026-2027 reste telle qu'elle a été déposée** : grand total des leçons 72,9 % (167 leçons faites sur 229 prévues), chiffre confirmé par l'AP. Rekort la garde en lecture, figée ; la correction faite avec « Où en êtes-vous ? » compte à partir du 2e trimestre.

### 9.3 Sauvegarde

- Avant toute mise à jour et avant l'essai : « Sauvegarder maintenant » produit un fichier que l'AP garde (téléphone et ordinateur).
- « Restaurer une sauvegarde » remet exactement l'état du fichier.
- Les données restent sur l'appareil et partent au serveur quand le réseau revient (fonctionnement actuel, gardé).

---

## 10. Identité visuelle

| Usage | Couleur |
|---|---|
| Principale (en-têtes, boutons principaux, éléments actifs) | vert profond #1B6B3A |
| Fond | blanc cassé #F7FAF8, cartes blanches arrondies, ombre légère |
| Sélection | vert très clair #E8F3EC |
| Texte | gris foncé #1F2937 |
| Semaine PIR | orange #F2A81D (réservé au PIR et aux avertissements de données en attente) |
| Retard, « à relancer », suppression | rouge #C0392B |
| Évaluation harmonisée | bleu |
| Congés | gris |

Grands boutons faciles à toucher, une police sans empattement lisible sur petit écran, icônes simples. Les planches où les icônes sont bleu marine (menu Plus, Réglages, Remise des copies) sont à passer dans cette palette.

---

## 11. Plan d'essai sur une classe

1. **Sauvegarde** : l'AP fait « Sauvegarder maintenant » et garde le fichier.
2. L'AP choisit **une classe à un seul enseignant** (par exemple une Form 3).
3. Sur l'ordinateur : il saisit le calendrier du trimestre et le programme daté de cette classe. Contrôle : le prévu affiché correspond bien à la fiche de progression du département à la même date (2.6).
4. Pendant deux semaines, l'enseignant saisit chaque séance de cette classe sur son téléphone, y compris une séance où la leçon n'est **pas** terminée, une séance de révisions et une séance hors ligne.
5. Contrôles, comparés au cahier de textes de la classe :
   - les heures faites égalent la somme des durées ;
   - les leçons faites n'augmentent qu'aux réponses « Oui, terminée » ;
   - la leçon non terminée revient à la séance suivante ;
   - la semaine de révisions ajoute des heures et aucune leçon ;
   - la séance hors ligne arrive bien sur le serveur au retour du réseau ;
   - la ligne de la classe sur la fiche correspond au calcul fait à la main ;
   - une séance avec deux leçons compte bien deux leçons et une seule durée ;
   - une saisie de résultats « Trimestre entier » en total seul passe sans blocage, et le nombre d'évalués n'est jamais doublé ;
   - l'écran « Où en êtes-vous ? » corrige la ligne de la classe sur la fiche ;
   - l'écran en anglais dit « HOD », pas « AP ».
6. Les autres classes et enseignants continuent à travailler normalement pendant l'essai.
7. En cas de problème : restauration de la sauvegarde.

---

## 12. Play Store (plus tard, rien à faire maintenant)

- **Comment** : la PWA est emballée telle quelle en application Android (« Trusted Web Activity ») avec PWABuilder ou Bubblewrap. L'app du Play Store affiche le site en plein écran, sans barre d'adresse ; une mise à jour du site met à jour l'app sans repasser par le Play Store.
- **À préparer dans le code le moment venu** (sans rien publier) :
  - `site/.well-known/assetlinks.json`, avec l'empreinte SHA-256 de la clé de signature de l'app Android, pour que le Play Store reconnaisse le site comme le sien ;
  - manifeste complet (id, icônes dont maskable, captures d'écran, catégorie « education ») ;
  - une page « Politique de confidentialité » publique (exigée par le Play Store) ;
  - réponses au formulaire « Sécurité des données » (quelles données, où elles vont).
- **Quand (réponse de l'AP)** : pas cette année. 2026-2027 est l'année de test ; l'an prochain, extension à d'autres départements ; la demande au Play Store vient seulement quand l'app sera stable pour tout le monde, avec l'achat d'un nom de domaine à ce moment-là.
- **Conditions de Google** : un compte développeur Google Play coûte 25 dollars une seule fois, payables par carte bancaire ; un compte personnel récent doit faire tester l'app par au moins 12 testeurs pendant 14 jours avant de pouvoir la publier.

---

## 13. Questions à l'AP

### 13.1 Réponses reçues le 18 décembre 2026 (déjà reportées dans ce cahier)

1. **Branches** : chaque sous-branche est séparée ; Statistics and Map Reading et Fieldwork s'ajoutent en Upper Sixth ; une branche finie en Lower Sixth ne revient pas, le reste continue (2.4, 2.7). Form 4 : Human Geography et Physical Geography, suite du Form 3.
2. **Statistiques et lecture de cartes** : c'est une branche de l'Upper Sixth (2.4). La fiche statistique est active dès le premier jour de l'année.
3. **Séance tenue ou non** : en classe avec une activité pédagogique, les heures comptent ; hors de la salle, rien (2.1, 6).
4. **Calendrier** : mêmes semaines de cours avant chaque évaluation toute l'année ; une évaluation repoussée se règle par la vraie semaine choisie par l'enseignant ; révisions et évaluations bien visibles chez tous (7, 5.4).
5. **Saisies du 1er trimestre** : on les garde ; chaque enseignant confirme où il en est (5.15, 9.2) ; possibilité de saisir deux leçons dans une séance (6).
6. **Résultats** : par séquence (moyenne) ou directement le trimestre en total seul, sans blocage ; plus jamais d'évalués doublés (2.5).
7. **Play Store** : plus tard, après l'année de test et l'extension à d'autres départements (12).
8. **Programme** : même programme et même progression pour toutes les classes d'un niveau (5.2).

Le syllabus national et les fiches de progression de l'inspection sont déjà dans le dépôt (2.6).

### 13.2 Réponses aux questions de suivi (18 décembre 2026, déjà reportées)

- **A.** Ce n'était pas « 111,9 % » mais le taux de couverture des leçons de la fiche du 1er trimestre, 72,9 % (167 sur 229), confirmé par l'AP : la fiche du trimestre est gardée telle quelle (9.2).
- **B.** Le prévu reste celui des fiches de progression du département pour 2026-2027, afin de ne pas fausser les données. L'AP était d'abord parti sur 70 % des leçons au 1er trimestre, puis l'a reporté à la fin de l'année (2.6, partie 14).
- **C.** Les leçons reprises comptent dans le prévu de la nouvelle année (2.7).
- **D.** Oui : ce qui n'est pas fini en Form 4 (Human Geography) continue en Form 5, où s'ajoutent Cameroon Geography et Mapwork (2.4, 2.7).
- **E.** Ces branches doivent être enseignées et comptent dans le prévu. En Upper Sixth, Statistics et Mapwork commencent à la leçon 1 ; une branche non commencée en Lower Sixth commence aussi à la leçon 1 (2.4).
- **F.** Le Fieldwork d'Upper Sixth compte pour une seule leçon dans le prévu (2.4).

### 13.3 Questions restantes

Aucune au 18 décembre 2026. Le codage attend le feu vert de l'AP.

## 14. À revoir en fin d'année scolaire (juin à août 2027)

À la demande de l'AP (18 décembre 2026) : lui rappeler ce point à la fin de l'année scolaire 2026-2027, même s'il ne le soulève pas. **Rien de cette partie ne se code avant sa décision.**

**La cible.** D'après l'AP, la couverture du programme vise souvent 70 % à la fin du 1er trimestre ; selon les fiches de progression, c'est parfois 50 % ou 60 %.

**Déjà dans Rekort.** La version 13 affiche déjà une alerte quand la couverture du programme est sous 70 % (« plan de remédiation », article 21 de l'arrêté sur le calendrier 2026-2027, d'après les notes du dépôt). Cette alerte ne change pas le prévu et reste en place.

**Deux façons de l'intégrer :**

1. **Cible du département** : le taux de couverture de tout le département (par exemple la géographie) doit atteindre 70 % au 1er trimestre. Le prévu reste celui des fiches de progression, et on compare le taux du département à cette cible.
2. **Par classe et par leçon** : 70 % des leçons à couvrir de chaque niveau (et de chaque branche) sont placées au 1er trimestre, le reste au 2e, rien de nouveau au 3e. Ce serait alors la base du prévu.

**Risque signalé par l'AP.** Avec l'option 2, les taux de couverture baissent : d'après l'AP, on aurait autour de 67 ou 68 % au lieu de 72,9 % pour le 1er trimestre 2026-2027, ce qui serait difficile à expliquer. Ordre de grandeur des prévus du 1er trimestre :

| Niveau | Leçons sur l'année | Fiche de progression | 70 % des leçons |
|---|---|---|---|
| Form 1 | 13 | 5 | 9 |
| Form 2 | 8 | 4 | 6 |
| Form 3 | 42 | 16 | 29 |
| Form 4 | 46 | 17 | 32 |
| Form 5 | 53 | 24 | 37 |
| Lower Sixth | 77 | 46 | 54 |
| Upper Sixth | 70 | 46 | 49 |

(Pour Form 4, Form 5 et la Sixth, le vrai calcul se ferait par branche et sur les leçons qui restent ; la dernière colonne n'est qu'un ordre de grandeur.)

**Si l'option 2 est retenue**, ce qui est déjà noté reste valable : arrondi à l'entier le plus proche (9 leçons → 6), taux réglable dans les Réglages du département (70 par défaut, 50 ou 60 possibles), programme daté prérempli avec ce taux, alerte quand le 1er trimestre n'en contient plus assez.

## Annexe : maquettes écartées et pourquoi

Les deux packs d'origine (24 images de Claude AI, 10 images complémentaires) sont gardés hors du dépôt. Écartés :

- **Planches de saisie du premier pack** (parcours et écrans, interface, planches A à F) : remplacées par la saisie en 7 étapes du pack complémentaire ; plusieurs montrent « Oui » déjà coloré comme s'il était choisi.
- **Aujourd'hui, première version** : barre du bas de l'enseignant avec l'onglet Équipe, bouton « Saisir » grisé en semaine de révisions, compteur faux (« 3 cours » pour 5 cartes), photo de profil.
- **Programme de la classe, version du premier pack** : « 16 leçons prévues sur l'année » en Form 3 (il y en a 42, dont 16 au 1er trimestre).
- **Programme de la classe, version 1 du pack complémentaire** : remplacée par la logique de la version 2 et la mise en page de la version 3.
- **Calendrier du premier pack** : numéros de semaines faux (deux S1, numéros illisibles).
- **Fiche statistique du premier pack** : mêmes prévus inventés pour toutes les classes, pas de cases fusionnées. Dans le pack complémentaire, le fichier « 02 Aujourd'hui enseignant version 1 » est en réalité cette même fiche (mal nommé).
- **Premier lancement, versions 1 et 2 du pack complémentaire** : AP et HOD présentés comme deux rôles différents, création de département ouverte à l'enseignant, plusieurs étapes sur un seul écran.
