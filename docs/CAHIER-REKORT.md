# Cahier de la refonte Rekort (version 14)

Rédigé le 18 décembre 2026, à la demande de l'animateur pédagogique (AP/HOD) du département.
Statut : **cahier validé dans son principe, code pas encore commencé.** Le codage commence seulement sur le feu vert de l'AP.

Ce cahier est la référence unique de la refonte. En cas de conflit :

1. ce cahier l'emporte sur les maquettes (images de `docs/maquettes/`) ;
2. les règles de calcul (partie 2) l'emportent sur tout le reste ;
3. une question de la partie 13 (questions ouvertes) ne se tranche pas dans le code : on la pose à l'AP.

---

## 0. À lire d'abord (pour toute session de Claude Code)

**Règles d'or, à ne jamais casser :**

- **Rien n'est coché d'avance.** Aucune réponse qui compte dans la fiche statistique (présence, type de séance, leçon, durée, digitalisée, leçon terminée, origine d'une leçon, rôle, langue) n'a de valeur par défaut. Le bouton « Suivant » reste grisé tant que la personne n'a pas choisi. C'est un choix par défaut (« leçon terminée » coché) qui a faussé tout le 1er trimestre 2026-2027.
- **Une question par écran** dans la saisie d'une séance, avec Retour et Suivant.
- **Les heures et les leçons sont deux compteurs séparés.** Une séance fait toujours monter les heures. Elle ne fait monter les leçons que si la personne répond « Oui, terminée ».
- **Le prévu vient du programme daté** saisi par l'AP d'après les fiches de progression officielles, jamais d'un calcul « programme de l'année × part des heures ».
- **Les données des autres enseignants doivent continuer à marcher** à chaque version : pas de migration qui efface ou réécrit des saisies.
- **Services gratuits uniquement** : rien qui exige une carte bancaire (pas de Firebase Blaze, pas d'offre payante).

**Ordre de travail prévu :**

1. L'AP valide ce cahier et répond aux questions ouvertes (partie 13).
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

1. L'AP saisit en début d'année le **calendrier** (semaines de cours, révisions PIR, évaluations harmonisées, congés) et le **programme daté** de chaque classe, semaine par semaine, d'après la fiche de progression.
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

- Les deux taux sont **toujours affichés séparément**. On ne fait jamais de moyenne des deux.
- Une leçon prévue sur plusieurs semaines (« suite ») compte **une seule fois**, dans la semaine où elle doit être finie.
- Une leçon terminée compte une seule fois, même si l'enseignant répond « terminée » à deux séances.
- Le fait est **plafonné au prévu** par classe (et par branche en Sixth) dans les taux. Une classe en avance n'affiche pas plus de 100 %, et l'écran signale « en avance » plutôt que de gonfler le total du département.

### 2.2 Ce qui compte en heures seulement

Les séances de type **Révisions PIR, Évaluation, Correction, Remise des copies** comptent leurs heures, jamais de leçon. Dans la saisie, les écrans « leçon », « digitalisée » et « leçon terminée » sont sautés pour ces types (partie 6).

La **remise des copies** peut être saisie hors de l'emploi du temps (formulaire court, maquette `05b`). Ses heures comptent dans les heures faites.

### 2.3 TP et digitalisation

- **TP prévus** : les éléments du programme daté marqués « TP » dont la semaine est passée. **TP faits** : TP distincts déclarés terminés.
- **Digitalisation prévue** = leçons prévues + TP prévus (règle actuelle de Rekort, gardée).
- **Digitalisation faite** = leçons et TP distincts qui ont eu au moins une séance déclarée « digitalisée : oui ».

### 2.4 Lower et Upper Sixth : par branche

- En Sixth, le programme, les attributions, le prévu et le fait se comptent **par branche**. La ligne de la classe sur la fiche = somme de ses branches.
- La numérotation recommence à chaque partie dans les fiches de progression. Une leçon se repère donc par **(branche, numéro)**, jamais par son numéro seul.

### 2.5 Notes et réussite

Pour chaque classe et chaque séquence (évaluation) :

- saisie détaillée : effectif, élèves ayant composé, élèves ayant 10 ou plus de moyenne, chacun en **filles / garçons**, le total se calcule seul et ne se modifie pas ;
- ou saisie **total seul** : une seule valeur par ligne, sans inventer de répartition filles / garçons ;
- **% évalués** = ayant composé ÷ effectif ; **taux de réussite** = 10 ou plus ÷ ayant composé. Ces deux valeurs se calculent seules, en lecture seule ;
- pour le trimestre (deux séquences), la règle actuelle est gardée : **moyenne des séquences** (correction de la version 13.3, qui additionnait les deux séquences). Voir la question ouverte 6.
- La saisie des notes ne compte aucune heure.

### 2.6 Le prévu officiel du 1er trimestre 2026-2027 (référence)

D'après les fiches de progression officielles du département (leçons jusqu'au 18 décembre 2026) :

| Niveau | Leçons sur l'année | Leçons prévues au 1er trimestre |
|---|---|---|
| Form 1 | 13 | 5 |
| Form 2 | 8 | 4 |
| Form 3 | 42 | 16 |
| Form 4 | 46 | 17 |
| Form 5 | 53 | 24 |
| Lower Sixth | 77 | 46 (34 en climatologie et hydrologie, 12 en géomorphologie) |
| Upper Sixth | 70 | 46 (18 en population, 22 en habitat, 6 en agriculture) |

Chaque fiche de progression rappelle : couvrir au moins 50 % du programme au premier trimestre administratif. Ces chiffres servent à vérifier le code : une fois le programme daté saisi, Rekort doit retrouver exactement ces prévus au 18 décembre.

La fiche déposée le 18 décembre 2026 a été faite à part, avec ces prévus. Pour la Sixth, faute de compte fiable des leçons terminées, les leçons faites y ont été estimées au rythme des heures faites. **Cette estimation n'est pas une règle du code** : avec la nouvelle saisie, les leçons faites viennent des réponses « terminée ».

---

## 3. Rôles et droits

- **AP et HOD sont le même rôle.** Le libellé suit la langue de l'app : « Espace AP » en français, « HOD space » en anglais.
- **Seul l'AP crée le département.** Un enseignant ne crée jamais de département : il rejoint celui de l'AP par invitation (identifiant et lien envoyés par l'AP, par exemple sur WhatsApp, comme aujourd'hui).
- L'**enseignant** voit et saisit ses propres séances et notes, voit ses classes, ses retards, ses alertes. Il ne change pas son rôle lui-même (dans Réglages, le rôle s'affiche en lecture seule).
- L'**AP** voit tout le département, filtre par enseignant, prépare le calendrier, les programmes, les classes, les emplois du temps et les attributions, et produit la fiche. L'AP est aussi enseignant : le sélecteur « Enseignant / Espace AP » (version 13.6) est gardé.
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
  - les dates de la maquette sont des exemples : l'AP saisit les vraies (question ouverte 4).
- **Version ordinateur** : les trois trimestres côte à côte ou en colonnes, toutes les semaines visibles sans défiler, modification au clic.
- Détails dans la partie 7.

### 5.2 Programme de la classe (AP)

- **But** : saisir le programme daté de chaque niveau d'après la fiche de progression, et y ajouter ce qui manque (statistiques, lecture de cartes).
- **Contenu** : choix de la classe (Form 1 à Form 5, Lower Sixth, Upper Sixth) ; en Sixth seulement, une deuxième rangée pour la branche ; rappel « N leçons prévues sur l'année · M au 1er trimestre » ; puis la suite des semaines du calendrier, chacune avec ses leçons (numéro, titre, durée prévue), son type et son origine. Une semaine PIR ou d'évaluation affiche « Pas de nouvelle leçon ».
- **Maquettes** : la **logique** de `02a` (suite des leçons, une leçon peut continuer sur la semaine suivante avec la mention « suite », durée prévue de chaque leçon) et la **mise en page** de `02b` (rangée des classes, rangée des branches, lignes par semaine avec date, origine en étiquette sous la leçon).
- **Corrections** :
  - **Form 1 à Form 5 n'ont pas de branches** : la rangée des branches n'apparaît qu'en Lower et Upper Sixth ;
  - branches proposées par défaut, modifiables par l'AP : Lower Sixth : climatologie, hydrologie, géomorphologie, statistiques et lecture de cartes ; Upper Sixth : population, habitat, agriculture (question ouverte 1) ;
  - le rappel du haut doit dire le vrai nombre (Form 3 : 42 leçons sur l'année, 16 au 1er trimestre ; une maquette disait « 16 leçons sur l'année ») ;
  - l'origine « Fiche de progression » ou « Ajoutée par l'AP » est choisie à chaque ajout, sans valeur par défaut ;
  - le programme est saisi **par niveau** (Form 3) et vaut pour toutes ses classes (Form 3 A, Form 3 B), sauf décision contraire (question ouverte 8).
- **Version ordinateur** : tableau large, une ligne par leçon (semaine, numéro, titre, type, durée, origine), modification directe dans les cases, collage depuis Word ou Excel (4.3), déplacer une leçon d'une semaine à l'autre.

### 5.2c Ajouter ou modifier une leçon (AP)

- **Contenu** : classe, branche (Sixth seulement), titre, type (Leçon, TP, Further study), semaine, durée prévue, origine.
- **Maquette** : `02c`.
- **Corrections** : le champ Branche n'apparaît **pas** pour Form 1 à Form 5 (la maquette l'affiche pour Form 3 avec « Arts ») ; aucun champ n'est prérempli sauf la classe d'où l'on vient ; boutons Enregistrer (principal) et Annuler (secondaire, pas un gros bouton gris pleine largeur).

### 5.3 Classes, effectifs et emplois du temps (AP)

- **Contenu** : deux onglets. « Classes et effectifs » : une ligne par classe (Form 1 A, Form 1 B…), effectif filles, garçons, total, bouton modifier, « Ajouter une classe ». « Emplois du temps » : grille du lundi au samedi, par enseignant ou par classe, « Ajouter un créneau ».
- **Maquette** : `03`.
- **Corrections** : une ligne de classe est une classe, jamais une branche (la maquette écrit « Lower Sixth (Climatologie) » comme une classe) ; la barre du bas est celle de l'AP ; couleurs de la grille dans la palette (partie 10).
- **Version ordinateur** : grille de la semaine en entier, ajout d'un créneau au clic sur une case vide.

### 5.3b Attributions (AP)

- **But** : dire qui enseigne quoi.
- **Contenu** : une ligne par classe ; premier cycle : un ou plusieurs enseignants par classe ; Lower et Upper Sixth : un ou plusieurs enseignants **par branche**. Une branche ou une classe sans enseignant est signalée en ambre « Non attribuée ».
- **Maquette** : aucune retenue. Écran simple, en tableau sur ordinateur (classes en lignes, branches en sous-lignes, enseignants en étiquettes).
- Lien avec l'emploi du temps : un créneau d'emploi du temps rattache déjà l'enseignant à la classe (règle de la version 13.3.1, gardée) ; en Sixth, l'attribution précise en plus la branche.

### 5.4 Aujourd'hui (enseignant)

- **But** : en ouvrant l'app, l'enseignant voit ses cours du jour et ce qu'il doit saisir.
- **Contenu** : date du jour, semaine (Cours, PIR, Évaluation) avec un bandeau quand ce n'est pas une semaine de cours (« Révisions : les heures comptent, pas de nouvelle leçon ») ; rangée des jours de la semaine ; « N séances prévues aujourd'hui · X saisies · Y restantes » ; une carte par créneau : heure, classe (et branche en Sixth), leçon prévue, état (Séance saisie, Leçon non terminée, Révisions PIR) et bouton « Saisir cette séance » ; en bas « Saisir une séance hors emploi du temps ».
- **Maquette** : `04`.
- **Corrections** :
  - pendant une semaine de révisions ou d'évaluation, le bouton « Saisir cette séance » **reste actif** (une ancienne maquette le grisait) : la séance compte des heures ;
  - une leçon non terminée la dernière fois est affichée comme leçon prévue de la séance, avec l'étiquette « Leçon non terminée » ;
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

- **Contenu** : classe, séquence, date ; interrupteur « Je n'ai que le total » ; saisie détaillée filles / garçons (effectif, ayant composé, 10 ou plus), totaux calculés ; % évalués et taux de réussite calculés ; « Enregistrer les résultats » ; mention « Cette saisie ne compte pas d'heures ».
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

## 6. Saisie d'une séance, pas à pas

Écran par-dessus Aujourd'hui, barre de progression « Étape X sur Y », boutons Retour et Suivant. **Suivant est grisé tant que l'étape n'a pas de réponse.** Aucune réponse n'est choisie d'avance, même pas « Oui ».

| Étape | Question | Réponses | Pour quels types |
|---|---|---|---|
| 1 | La séance a-t-elle eu lieu ? | Oui · Non (puis raison : absence de l'enseignant, jour férié, coupure d'électricité, autre) | toutes |
| 2 | Type de séance | Cours · TP · Révisions PIR · Évaluation · Correction · Remise des copies | si Oui |
| 3 | Leçon | « Leçon prévue : … » avec « C'est bien celle-ci » ou « Choisir une autre leçon » | Cours, TP |
| 4 | Durée | 1 h · 2 h · 3 h · 4 h · autre durée | toutes si Oui |
| 5 | Séance digitalisée ? | Oui · Non | Cours, TP |
| 6 | La leçon est-elle terminée ? | « Oui, terminée » · « Non, elle continue » (« Elle reviendra la prochaine fois, seules les heures sont comptées ») | Cours, TP |
| 7 | Récapitulatif | chaque réponse avec « Modifier », effet de la séance, Enregistrer | toutes |

- Si la séance n'a pas eu lieu : raison, puis récapitulatif (0 heure faite). Quelles raisons retirent ces heures des heures dues : question ouverte 3.
- Pour Révisions PIR, Évaluation, Correction, Remise des copies : étapes 3, 5 et 6 sautées ; le compteur devient « Étape X sur 4 ».
- La leçon proposée à l'étape 3 est, dans l'ordre : la leçon non terminée de la dernière séance de cette classe (et branche), sinon la leçon prévue cette semaine par le programme daté. Elle est **proposée**, jamais validée sans un toucher.
- **Le récapitulatif reflète les réponses** : « +2 h · Leçons terminées : +1 » si l'étape 6 vaut Oui, « +2 h · Leçons terminées : inchangé » si elle vaut Non (la maquette affiche « inchangé » dans les deux cas : à corriger).
- Après Enregistrer : retour à Aujourd'hui, carte marquée « Séance saisie », petit message « Enregistré sur ce téléphone » (ou « sera envoyé plus tard » hors ligne).
- Doublon : si une séance existe déjà pour ce créneau, Rekort le dit avant d'enregistrer et propose de la corriger.

---

## 7. Calendrier : règles

- Les semaines vont du lundi au dimanche, numérotées S1, S2… sans trou, de la rentrée à la fin de l'année.
- L'AP règle N = nombre de semaines de cours avant chaque évaluation. Rekort propose alors le cycle : N semaines de **Cours**, 1 semaine de **Révisions PIR**, 1 semaine d'**Évaluation harmonisée**, et ainsi de suite.
- L'AP place les **Congés** ; ils ne comptent pas dans le cycle et ne comptent aucune heure due.
- L'AP peut changer l'étiquette de n'importe quelle semaine. Un changement ne déplace pas tout seul les leçons du programme ; Rekort signale les leçons qui tombent dans une semaine sans cours et propose de les décaler.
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

- `dept.calendar` : année, trimestres (début, fin), N (semaines de cours avant évaluation), liste des semaines `{ lundi, étiquette }`.
- `programmes` : par niveau, par branche en Sixth, liste ordonnée d'éléments `{ id, numéro, titre, type : lecon | tp | further, semaine de début, semaines prévues, durée prévue, origine : progression | ap }`.
- `assign` : rattachement d'un enseignant à une classe, avec la **branche** en Sixth.
- Séance (`entries`) : type (cours, tp, pir, evaluation, correction, remise, absence), classe, branche, **id de l'élément du programme**, minutes, `digital` (oui / non / non demandé), `finished` (oui / non / non demandé), raison d'absence. Les valeurs « non demandé » restent vides, jamais `true` par défaut.
- Résultats : classe, séquence, date, mode (détaillé ou total seul), effectif, ayant composé, 10 ou plus.

### 9.2 Reprise de l'existant

- Aucune saisie existante n'est effacée ni réécrite. Les anciennes séances (version 13) gardent leurs heures.
- Les anciennes séances n'ont pas d'id d'élément du programme : elles sont rattachées par leur numéro de leçon quand c'est possible, et restent sinon « hors programme » (heures comptées, leçon non comptée).
- Ce qu'on fait des leçons « terminées » du 1er trimestre, saisies avec l'ancien défaut : question ouverte 5.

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
3. Sur l'ordinateur : il saisit le calendrier du trimestre et le programme daté de cette classe d'après la fiche de progression. Contrôle : Rekort retrouve le nombre de leçons prévues de la fiche de progression à la date (tableau 2.6).
4. Pendant deux semaines, l'enseignant saisit chaque séance de cette classe sur son téléphone, y compris une séance où la leçon n'est **pas** terminée, une séance de révisions et une séance hors ligne.
5. Contrôles, comparés au cahier de textes de la classe :
   - les heures faites égalent la somme des durées ;
   - les leçons faites n'augmentent qu'aux réponses « Oui, terminée » ;
   - la leçon non terminée revient à la séance suivante ;
   - la semaine de révisions ajoute des heures et aucune leçon ;
   - la séance hors ligne arrive bien sur le serveur au retour du réseau ;
   - la ligne de la classe sur la fiche correspond au calcul fait à la main ;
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
- **Conditions de Google** : un compte développeur Google Play coûte 25 dollars une seule fois, payables par carte bancaire ; un compte personnel récent doit faire tester l'app par au moins 12 testeurs pendant 14 jours avant de pouvoir la publier. Voir la question ouverte 7.

---

## 13. Questions ouvertes pour l'AP

À trancher avant ou pendant le code. Tant qu'une question n'a pas de réponse, le code ne la tranche pas tout seul.

1. **Branches de la Sixth.** Lower Sixth : climatologie et hydrologie sont-elles deux branches, ou une seule comme dans la fiche de progression (leçons 1 à 34 ensemble) ? Où va la météorologie ? Upper Sixth : population, habitat, agriculture, et faut-il d'autres branches pour les trimestres suivants (activités économiques, environnement, géographie pratique) ?
2. **Statistiques et lecture de cartes.** Elles manquent dans les fiches de progression. À quelles semaines les placer, et comptent-elles dans les leçons prévues de la fiche officielle ? (Il faudra le programme national pour les saisir.)
3. **Séance qui n'a pas eu lieu.** Quelles raisons retirent ces heures des heures dues (jour férié, coupure d'électricité, absence de l'enseignant, autre), et lesquelles restent des heures dues non faites ?
4. **Calendrier 2026-2027.** Dates exactes des trois trimestres et des congés, et nombre de semaines de cours avant chaque évaluation : le même toute l'année, ou différent selon le trimestre ?
5. **Données du 1er trimestre déjà dans Rekort**, saisies avec « terminée » coché par défaut : les garder telles quelles, ou remplacer les leçons faites par les chiffres de la fiche déposée le 18 décembre ?
6. **Élèves évalués sur le trimestre** : moyenne des deux séquences (règle actuelle), ou seulement la dernière séquence ?
7. **Play Store** : les 25 dollars de Google se paient seulement par carte bancaire. Qui les paie, ou faut-il rester sur l'installation depuis le site (gratuite, déjà possible) ?
8. **Programme par niveau ou par classe** : Form 3 A et Form 3 B suivent-elles toujours le même programme daté, ou une classe peut-elle avoir son propre rythme ?

---

## Annexe : maquettes écartées et pourquoi

Les deux packs d'origine (24 images de Claude AI, 10 images complémentaires) sont gardés hors du dépôt. Écartés :

- **Planches de saisie du premier pack** (parcours et écrans, interface, planches A à F) : remplacées par la saisie en 7 étapes du pack complémentaire ; plusieurs montrent « Oui » déjà coloré comme s'il était choisi.
- **Aujourd'hui, première version** : barre du bas de l'enseignant avec l'onglet Équipe, bouton « Saisir » grisé en semaine de révisions, compteur faux (« 3 cours » pour 5 cartes), photo de profil.
- **Programme de la classe, version du premier pack** : « 16 leçons prévues sur l'année » en Form 3 (il y en a 42, dont 16 au 1er trimestre).
- **Programme de la classe, version 1 du pack complémentaire** : remplacée par la logique de la version 2 et la mise en page de la version 3.
- **Calendrier du premier pack** : numéros de semaines faux (deux S1, numéros illisibles).
- **Fiche statistique du premier pack** : mêmes prévus inventés pour toutes les classes, pas de cases fusionnées. Dans le pack complémentaire, le fichier « 02 Aujourd'hui enseignant version 1 » est en réalité cette même fiche (mal nommé).
- **Premier lancement, versions 1 et 2 du pack complémentaire** : AP et HOD présentés comme deux rôles différents, création de département ouverte à l'enseignant, plusieurs étapes sur un seul écran.
