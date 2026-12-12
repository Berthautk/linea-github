// Onglet « Plus » : toutes les rubriques, classées, à plat. Chaque ligne ouvre une page qui ne fait qu'une chose.
import { html } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Seg, askLogout, openModal } from '../ui.js';
import { state, isAP, apView, setTeacherView, setToast, me, logout, setLanguage, getTheme, setTheme, setUI } from '../store.js';
import { makeCtx } from '../calc.js';
import { Transfer } from './team.js';
import { syncNow } from '../sync.js';
import { APP_VERSION } from '../version.js';
import { fmt } from '../dates.js';
import { resetOnboard } from './onboard.js';
import { backTo } from '../back.js';

export const Row = ({ href, ic, title, sub, onClick, tone = '' }) => (href
  ? html`<a class="mrow" href=${href} onClick=${onClick}><span class=${'m-ic ' + tone}><${Icon} n=${ic} /></span><span class="grow"><b>${title}</b>${sub ? html`<small>${sub}</small>` : null}</span><${Icon} n="right" size="18" /></a>`
  : html`<button class="mrow" onClick=${onClick}><span class=${'m-ic ' + tone}><${Icon} n=${ic} /></span><span class="grow"><b>${title}</b>${sub ? html`<small>${sub}</small>` : null}</span><${Icon} n="right" size="18" /></button>`);
export const Group = ({ title, children }) => html`<h3 class="grp">${title}</h3><div class="mgroup">${children}</div>`;

export function syncText() {
  const st = state.sync.status, last = state.sync.last;
  if (st === 'syncing') return t('Synchronisation en cours…');
  if (st === 'offline') return t('Hors ligne : vos saisies sont gardées sur ce téléphone et partiront dès que la connexion reviendra.');
  if (st === 'error') return t('La dernière synchronisation a échoué. Touchez pour réessayer.');
  if (st === 'auth') return t('Session expirée : reconnectez-vous.');
  if (!last) return t('Pas encore synchronisé.');
  const d = new Date(last), mins = Math.round((Date.now() - d.getTime()) / 60000);
  return mins < 1 ? t('Tout est synchronisé · à l’instant') : mins < 60 ? t('Tout est synchronisé · il y a {n} min', { n: mins }) : t('Tout est synchronisé · le {d}', { d: fmt(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), getLang(), { noYear: true }) });
}

export function MorePage() {
  const m = me(), ap = isAP(), view = apView(), name = (m && m.name) || state.session.username, d = state.data.dept;
  const init = name.replace(/^(Mr?\.?|Mme|Mlle)\s+/i, '').trim().slice(0, 1).toUpperCase();
  const ok = state.sync.status !== 'offline' && state.sync.status !== 'error' && state.sync.status !== 'auth' && state.sync.last;
  const sheet = (tab) => () => setUI({ rtab: tab });
  const transfer = () => { const c = makeCtx(state.data); if (c.teachers.length < 2) return setToast(t('Ajoutez d’abord le collègue dans Équipe.')); openModal(() => html`<${Transfer} ctx=${c} />`); };
  return html`<div class="page tpage mepage">
    <a class="mecard" href="#/settings/profile"><span class="me-av">${init}</span><span class="grow"><b>${name}</b><small>${t('Identifiant')} : ${state.session.username}</small>
      <span class="pace info">${ap ? t('Animateur pédagogique') : t('Enseignant')}</span><small>${d.name || ''}${d.discipline ? ' · ' + d.discipline : ''}</small></span><${Icon} n="right" size="20" /></a>
    ${ap ? html`<div class="mrole"><b>${t('Afficher Rekort comme')}</b><${Seg} full options=${[{ id: 'ap', label: t('Animateur') }, { id: 't', label: t('Enseignant') }]} value=${view ? 'ap' : 't'} onChange=${(v) => setTeacherView(v === 't')} />
      <small>${view ? t('Vous voyez tout le département. « Enseignant » : seulement vos cours, vos classes et vos fiches, comme vos collègues.') : t('Vous voyez Rekort comme vos collègues : vos cours, vos classes, vos fiches. Vos droits d’animateur restent actifs.')}</small></div>` : null}

    <${Group} title=${t('Fiches')}>
      <${Row} href="#/report/sheet" onClick=${sheet('sheet')} ic="file" title=${t('Fiche d’inspection')} sub=${view ? t('Pour un enseignant ou tout le département') : t('Ma fiche de suivi pour l’inspecteur')} />
      <${Row} href="#/report/recap" onClick=${sheet('recap')} ic="file" title=${t('Fiche pédagogique (Censorat)')} sub=${t('Leçons, heures, TP, digitalisation, évaluations par classe')} />
      ${view ? html`<${Row} href="#/report/bilan" onClick=${sheet('bilan')} ic="chart" title=${t('Bilan du département')} sub=${t('Le département sur la période, en une page')} />` : null}
      <${Row} href="#/report/evals" onClick=${sheet('evals')} ic="evalcal" title=${t('Évaluations et assiduité')} sub=${t('Résultats par séquence, présence des élèves')} />
      <${Row} href="#/progression" ic="target" title=${t('Fiches de progression : où en est-on ?')} sub=${t('Retard ou avance par classe, le calcul expliqué, la position dans la fiche')} />
      ${ap ? html`<${Row} href="#/settings/header" ic="school" title=${t('En-tête des fiches')} sub=${t('Région, département, texte français et anglais, armoiries')} />
        <${Row} href="#/settings/tp" ic="flask" title=${t('Travaux pratiques sur les fiches')} sub=${d.noPr ? t('Retirés des fiches') : t('Comptés d’après la fiche de progression')} />` : null}<//>

    <${Group} title=${t('Mon travail')}>
      <${Row} href="#/mine" ic="calendar" title=${t('Ma semaine')} sub=${t('Mes cours jour par jour : saisir, modifier, déclarer un jour sans cours')} />
      <${Row} href="#/stats" ic="chart" title=${view ? t('Tableau de bord du département') : t('Mon évolution')} sub=${t('Mes heures et mes leçons semaine après semaine')} />
      <${Row} href="#/lessons" ic="list" title=${t('Tout mon journal')} sub=${t('Toutes mes saisies depuis la rentrée')} /><//>

    <${Group} title=${t('Mon compte')}>
      <${Row} href="#/settings/profile" ic="user" title=${t('Mon profil')} sub=${t('Nom, téléphone WhatsApp, matricule, identifiant')} />
      <${Row} href="#/settings/password" ic="key" title=${t('Mot de passe')} sub=${ap ? t('Changer mon mot de passe, code de secours') : t('Changer mon mot de passe')} />
      <${Row} href="#/settings/reminders" ic="bell" title=${t('Rappel du soir')} sub=${t('Le téléphone vous rappelle de saisir vos cours')} />
      <div class="mrow static"><span class="m-ic"><${Icon} n="globe" /></span><span class="grow"><b>${t('Langue')}</b></span><${Seg} options=${[{ id: 'fr', label: 'Français' }, { id: 'en', label: 'English' }]} value=${getLang()} onChange=${setLanguage} /></div>
      <div class="mrow static wrap"><span class="m-ic"><${Icon} n="moon" /></span><span class="grow"><b>${t('Thème')}</b></span><${Seg} options=${[{ id: 'light', label: t('Clair') }, { id: 'dark', label: t('Sombre') }, { id: 'auto', label: t('Auto') }]} value=${getTheme()} onChange=${setTheme} /></div>
      <${Row} href="#/settings/device" ic="phone" title=${t('Cet appareil')} sub=${t('Installer Rekort sur l’écran d’accueil, effacer les données du téléphone')} /><//>

    ${ap ? html`<${Group} title=${t('Département (animateur)')}>
      <${Row} href="#/settings/school" ic="school" title=${t('Établissement')} sub=${t('Nom, discipline, abréviation, système, année')} />
      <${Row} href="#/settings/timing" ic="clock" title=${t('Durée des cours et pauses')} sub=${t('Heure de 60 ou 50 minutes, pauses de la journée')} />
      <${Row} href="#/settings/terms" ic="calendar" title=${t('Trimestres')} sub=${t('Dates de début et de fin')} />
      <${Row} href="#/settings/evals" ic="evalcal" title=${t('Semaines d’évaluation (séquences)')} sub=${t('Les six séquences de l’année')} />
      <${Row} href="#/settings/calendar" ic="calendar" title=${t('Jours sans cours de l’établissement')} sub=${t('Vacances, jours fériés, fermetures')} />
      <${Row} href="#/settings/reasons" ic="list" title=${t('Motifs d’absence')} sub=${t('Lesquels retirent les heures dues, lesquels comptent comme absence')} />
      <${Row} href="#/settings/classes" ic="layers" title=${t('Classes et programmes')} sub=${t('Effectifs, fiche de progression suivie, sous-branches, leçons prévues')} />
      <${Row} href="#/settings/team" ic="users" title=${t('Collègues et emplois du temps')} sub=${t('Identifiants, mots de passe oubliés, cours de la semaine')} />
      <${Row} href="#/settings/regul" ic="clock" title=${t('Heures hors application')} sub=${t('Heures et leçons faites avant Rekort')} />
      <${Row} href="#/settings/newyear" ic="calendar" title=${t('Fin d’année scolaire')} sub=${t('Passer à l’année suivante sans rien perdre')} />
      <${Row} ic="swap" title=${t('Passer la main')} sub=${t('Transférer le rôle d’animateur à un collègue du département')} onClick=${transfer} /><//>` : null}

    <${Group} title=${t('Données')}>
      <button class="mrow" onClick=${() => syncNow()}><span class=${'m-ic ' + (ok ? 'ok' : 'warn')}><${Icon} n=${ok ? 'check' : 'cloud'} /></span><span class="grow"><b>${t('Synchronisation')}</b><small>${syncText()}</small></span><span class="sub">${t('Synchroniser')}</span></button>
      <${Row} href="#/settings/data" ic="download" title=${t('Sauvegarde et import')} sub=${ap ? t('Exporter, importer une sauvegarde, tableau Excel') : t('Exporter vos données')} /><//>

    <${Group} title=${t('Aide')}>
      <${Row} href="#/settings/guide" ic="info" title=${t('Mode d’emploi pas à pas')} />
      ${ap ? null : html`<${Row} ic="refresh" title=${t('Revoir la présentation de Rekort')} onClick=${() => { resetOnboard(); location.hash = '#/home'; }} />`}
      ${ap ? null : html`<div class="mrow static wrap"><span class="m-ic"><${Icon} n="info" /></span><span class="grow"><b>${t('Devenir animateur, changer d’animateur')}</b><small>${t('Seul l’animateur actuel peut passer la main : dans Rekort, Plus › Passer la main, il choisit le nouveau. Vous deviendrez alors animateur sur ce téléphone, sans rien perdre.')}</small></span></div>`}<//>

    <${Group} title="Rekort">
      <${Row} href="#/about" ic="info" title=${t('À propos de Rekort')} sub=${t('Ce qu’est Rekort, à quoi il sert')} />
      <${Row} href="#/privacy" ic="shield" title=${t('Politique de confidentialité')} sub=${t('Quelles données, où elles sont gardées, qui les voit')} /><//>

    <button class="mrow out" onClick=${() => askLogout(logout)}><span class="m-ic"><${Icon} n="logout" /></span><span class="grow"><b>${t('Se déconnecter')}</b></span></button>
    <p class="sub" style="text-align:center;margin:10px 0 4px">Rekort · ${t('version')} ${APP_VERSION}</p>
  </div>`;
}
export const MePage = MorePage;

const Back = ({ title }) => html`<div class="page-h"><div class="row"><a class="icon-btn" href=${backTo()} aria-label=${t('Retour')}><${Icon} n="left" /></a><h1>${title}</h1></div></div>`;

export function AboutPage() {
  return html`<div class="page tpage textpage"><${Back} title=${t('À propos de Rekort')} />
    <div class="card stack">
      <p><b>Rekort</b> ${t('est le cahier de suivi des enseignements d’un département : chaque enseignant note, en quelques gestes, les cours qu’il a faits (leçon, TP, évaluation, remédiation…), et Rekort en tire tout seul les chiffres demandés.')}</p>
      <p>${t('Il sert à :')}</p>
      <ul><li>${t('savoir, chaque jour, quels cours ont été faits et lesquels restent à saisir ;')}</li>
        <li>${t('suivre la couverture des heures et des leçons de chaque classe, par rapport à la fiche de progression nationale ;')}</li>
        <li>${t('préparer sans recopier la fiche d’inspection, la fiche pédagogique du Censorat et le bilan du département ;')}</li>
        <li>${t('permettre à l’animateur pédagogique de suivre et d’accompagner son équipe.')}</li></ul>
      <p>${t('Rekort marche aussi sans Internet : les saisies sont gardées sur le téléphone et partent dès que la connexion revient.')}</p>
      <p class="sub">${t('Rekort a été conçu avec et pour les enseignants du secondaire au Cameroun, en suivant l’arrêté conjoint MINEDUB/MINESEC du 14/08/2026 (calendrier et seuils de couverture).')}</p>
      <p class="sub">${t('Version')} ${APP_VERSION}</p></div></div>`;
}

export function PrivacyPage() {
  const S = (title, body) => html`<div class="card stack"><h3>${title}</h3>${body.map(p => html`<p>${p}</p>`)}</div>`;
  return html`<div class="page tpage textpage"><${Back} title=${t('Politique de confidentialité')} />
    ${S(t('Ce que Rekort enregistre'), [t('Pour chaque compte : le nom, l’identifiant, le téléphone et le matricule s’ils sont donnés, l’emploi du temps.'), t('Pour le département : le nom de l’établissement, les classes et leurs effectifs (des nombres, jamais de noms d’élèves), les programmes.'), t('Les saisies : date, classe, durée, leçon, type d’activité, résultats chiffrés des évaluations, jours sans cours et leur motif.')])}
    ${S(t('Où ces données sont gardées'), [t('Sur votre téléphone, pour que Rekort marche sans Internet.'), t('Sur le serveur de Rekort (hébergé chez Netlify), pour la synchronisation entre les téléphones du département. Chaque département est séparé des autres.'), t('Les mots de passe ne sont jamais gardés en clair : seule une empreinte chiffrée est conservée.')])}
    ${S(t('Qui voit quoi'), [t('Les saisies sont partagées à l’intérieur du département : chacun ne peut modifier que les siennes ; l’animateur pédagogique les voit toutes et peut les corriger, pour les fiches et le suivi.'), t('Les identifiants et numéros de téléphone des collègues ne sont visibles que de l’animateur.'), t('Personne en dehors du département n’y a accès. Rekort ne vend rien, n’affiche pas de publicité et ne transmet vos données à personne.')])}
    ${S(t('Vos droits'), [t('Vous pouvez à tout moment télécharger vos données (Plus › Sauvegarde et import).'), t('Pour corriger ou faire supprimer des données, adressez-vous à l’animateur pédagogique de votre département.'), t('Sur un téléphone prêté ou partagé : Plus › Cet appareil › Effacer les données de cet appareil, puis se déconnecter.')])}
    <p class="sub" style="text-align:center">Rekort ${APP_VERSION}</p></div>`;
}
