// Mode d'emploi : en quelques étapes simples, comment démarrer et utiliser Rekort au quotidien.
import { html } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { isAP } from '../store.js';
import { backTo } from '../back.js';

const AP = [
  { h: ['Une fois, au départ (une dizaine de minutes)', 'Once, at the start (about ten minutes)'], steps: [
    ['Accueil › Réglages › Établissement, puis Accueil › Fiche à imprimer › En-tête des fiches : le nom de l’école et le texte imprimé en haut des fiches (français à gauche, anglais à droite).', 'Home › Settings › School, then Home › Sheet to print › Sheet header: the school name and the text printed at the top of the sheets (French left, English right).'],
    ['Accueil › Classes et programmes : ajoutez les classes du département avec leur effectif. Pour chaque classe, ajoutez l’enseignant qui la prend et indiquez les leçons de théorie et de TP, et les heures de théorie et de TP prévues pour l’année (le bouton « Remplir avec le programme du niveau » reprend les chiffres officiels du niveau : à vérifier) : tout est au même endroit, et c’est ce qui remplit la colonne « prévues » de la fiche pédagogique.', 'Home › Classes and syllabuses: add the department’s classes with their enrolment. For each class, add the teacher and enter the theory and practical lessons and the theory and practical hours planned for the year (the “Fill with the level syllabus” button applies the official figures of the level: please check them): everything is in one place, and it fills the “planned” column of the pedagogic sheet.'],
    ['Accueil › Équipe › « Ajouter un collègue, identifiants » : créez un compte par collègue. L’identifiant est son nom de famille ; vous choisissez son mot de passe (« Définir le mot de passe ») puis vous lui envoyez l’accès par WhatsApp. Ouvrez ensuite chaque collègue pour saisir ses cours de la semaine.', 'Home › Team › “Add a colleague, usernames”: create one account per colleague. The username is their surname; you choose their password (“Set the password”) then send the access by WhatsApp.'],
    ['Dans la fiche d’un collègue : ajoutez ses cours de la semaine (un cours = un jour + une classe + de telle heure à telle heure). Si les périodes durent 50 minutes dans votre établissement, réglez-le d’abord dans Accueil › Réglages › Durée des cours et pauses.', 'In a colleague’s page: add their weekly lessons (one lesson = a day + a class + from this time to that time). If periods last 50 minutes in your school, set this first in More › Header, lesson length and breaks.'],
    ['Accueil › Réglages › Trimestres et Jours sans cours : vérifiez les dates des trimestres et des vacances (le calendrier officiel est déjà rempli).', 'Home › Settings › Terms and School-wide days off: check the term and holiday dates (the official calendar is already filled in).'],
    ['Vous avez déjà des semaines passées ? Accueil › Avancé › Heures hors application › « Démarrer sans être en retard » : indiquez la date jusqu’à laquelle tout était à jour.', 'Already have past weeks? Home › Advanced › Hours outside the app › “Start without being late”: enter the date until which everything was up to date.'],
  ] },
  { h: ['Chaque jour', 'Every day'], steps: [
    ['Vous : touchez « Saisir » en bas de l’écran, ou Accueil › Avancé › Ma semaine, et appuyez sur « Fait » à côté de votre cours du jour. Une seconde par cours.', 'You: tap “Log” at the bottom of the screen, or Home › Advanced › My week, and tap “Done” next to your lesson of the day. One second per lesson.'],
    ['Vos collègues font pareil sur leur téléphone. Ce qu’ils saisissent arrive chez vous tout seul, dès qu’ils ont du réseau.', 'Your colleagues do the same on their phone. What they enter reaches you by itself as soon as they have a signal.'],
    ['Un collègue ne saisit pas ? Faites la « Ronde en classe » (bouton dans Équipe ou dans « Saisir »). Devant une classe, demandez le nom de l’enseignant, appuyez sur son nom : vous voyez son emploi du temps de la semaine, avec les heures de début et de fin. Pour chaque cours, d’après ce que disent les élèves : Présent, Absent, ou Détails (en retard de combien de minutes, nombre et numéro de leçons). C’est enregistré à son nom.', 'A colleague does not enter? Do the “Class round” (button in Team or in “Log”). In front of a class, ask the teacher’s name and tap it: you see their weekly timetable with start and end times. For each lesson, from what the students say: Present, Absent, or Details (how many minutes late, number and numbering of lessons). It is recorded in their name.'],
  ] },
  { h: ['Voir les résultats et imprimer', 'See the results and print'], steps: [
    ['Accueil › Avancé › Tableau de bord du département : heures et leçons faites, retard ou avance, par semaine, mois, trimestre, année ou dates libres.', 'Home › Advanced › Department dashboard: hours and lessons done, late or ahead, by week, month, term, year or custom dates.'],
    ['Accueil › Fiche à imprimer : « Fiche de l’inspection » (celle de l’inspecteur) et « Fiche pédagogique (censorat) » (celle du censeur et de la délégation). Choisissez les dates, puis « Imprimer / PDF » ou « Word ». Les deux fiches utilisent exactement les mêmes données.', 'Home › Sheet to print: “Inspection sheet” (for the inspector) and “Pedagogic follow-up (VP office)” (for the vice-principal and the delegation). Choose the dates, then “Print / PDF” or “Word”. Both sheets use exactly the same data.'],
  ] },
  { h: ['Corriger une donnée en un toucher', 'Fix any figure in one tap'], steps: [
    ['Admin (en bas de l’écran) : enseignants, emplois du temps, classes, leçons prévues, effectifs et résultats, chacun dans un tableau. Touchez le crayon d’une ligne, corrigez, « Enregistrer » : la correction part chez toute l’équipe.', 'Admin (at the bottom of the screen): teachers, timetables, classes, planned lessons, class sizes and results, each in a table. Tap the pencil on a row, fix it, “Save”: the fix reaches the whole team.'],
  ] },
  { h: ['Questions fréquentes', 'Frequently asked questions'], steps: [
    ['« Emploi du temps manquant » : sans les cours de la semaine d’un collègue, l’application ne peut pas savoir combien d’heures il devait faire, donc elle n’affiche pas de pourcentage.', '“Timetable missing”: without a colleague’s weekly lessons the app cannot know how many hours they owed, so it shows no percentage.'],
    ['Un cours qui n’a lieu que certains jours (par exemple deux samedis) : dans le cours de la semaine, utilisez « Seulement à ces dates » et ajoutez ces dates. Les autres semaines ne comptent pas.', 'A lesson held only on certain days (for example two Saturdays): in the weekly lesson, use “Only on these dates” and add those dates. The other weeks do not count.'],
    ['Un jour férié ou une activité de l’école : Accueil › Réglages › « Jours sans cours de l’établissement ». Ces heures ne sont plus dues, pour tout le monde.', 'A public holiday or school activity: Home › Settings › “School-wide days off”. Those hours are no longer due, for everyone.'],
    ['Seuils d’alerte (arrêté conjoint du 14/08/2026) : couverture horaire sous 80 %, programme sous 70 %, réussite sous 40 %.', 'Alert thresholds (joint order of 14/08/2026): hours coverage under 80%, syllabus under 70%, success rate under 40%.'],
    ['Plus d’Internet ? Vous pouvez saisir quand même : tout est gardé sur le téléphone et envoyé plus tard.', 'No Internet? You can still enter: everything is kept on the phone and sent later.'],
  ] },
];
const TEACHER = [
  { h: ['Chaque jour', 'Every day'], steps: [
    ['« Saisir » sert à enregistrer un cours ; « Historique » sert à retrouver, corriger ou supprimer ce qui est déjà enregistré. Le plus rapide : sur l’Accueil, appuyez sur « Fait » à côté de votre cours du jour. Si la séance a duré moins longtemps, utilisez « Saisir autrement ».', '“Log” is for recording a lesson; “History” is for finding, correcting or deleting what is already recorded. Fastest: on Home, tap “Done” next to your lesson of the day. If the session was shorter, use “Log differently”.'],
    ['Pas de cours aujourd’hui ? « Pas de cours », avec le motif : vous ne recevrez plus de rappel.', 'No lesson today? “No lesson”, with the reason: you will not get a reminder.'],
    ['Une saisie fausse ? Onglet « Historique » : modifier ou supprimer.', 'A wrong entry? “History” tab: edit or delete.'],
  ] },
  { h: ['Voir où vous en êtes', 'See where you stand'], steps: [
    ['Accueil : vos heures et vos leçons faites, et le retard ou l’avance dans chaque classe, par semaine, mois, trimestre ou année.', 'Home: your hours and lessons done, and how late or ahead you are in each class, by week, month, term or year.'],
    ['Fiche : votre fiche personnelle, à imprimer si on vous la demande.', 'Sheet: your personal sheet, to print if asked.'],
  ] },
];

export function Guide() {
  const lang = getLang() === 'en' ? 1 : 0, parts = isAP() ? AP : TEACHER;
  return html`<div class="page"><div class="page-h"><div class="row"><a class="icon-btn" href=${backTo()} aria-label=${t('Retour')}><${Icon} n="left" /></a><h1>${t('Mode d’emploi')}</h1></div></div>
    <p class="sub">${t('Rekort suit les heures et les leçons de chaque enseignant, et remplit les fiches pour vous. Voici comment l’utiliser, pas à pas.')}</p>
    ${parts.map(p => html`<div class="card"><div class="card-h"><h3>${p.h[lang]}</h3></div><ol class="guide">${p.steps.map(s => html`<li>${s[lang]}</li>`)}</ol></div>`)}</div>`;
}
