// Espace « Moi » : profil, mon activité, langue, thème, aide, données, synchronisation, déconnexion.
import { html } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Seg, askLogout, openModal } from '../ui.js';
import { state, isAP, apView, setTeacherView, setToast, me, logout, setLanguage, getTheme, setTheme } from '../store.js';
import { makeCtx } from '../calc.js';
import { Transfer } from './team.js';
import { openEvening } from './home.js';
import { syncNow } from '../sync.js';
import { APP_VERSION } from '../version.js';
import { fmt } from '../dates.js';
import { resetOnboard } from './onboard.js';

const Row = ({ href, ic, title, sub, onClick }) => (href
  ? html`<a class="mrow" href=${href}><span class="m-ic"><${Icon} n=${ic} /></span><span class="grow"><b>${title}</b>${sub ? html`<small>${sub}</small>` : null}</span><${Icon} n="right" size="18" /></a>`
  : html`<button class="mrow" onClick=${onClick}><span class="m-ic"><${Icon} n=${ic} /></span><span class="grow"><b>${title}</b>${sub ? html`<small>${sub}</small>` : null}</span><${Icon} n="right" size="18" /></button>`);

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

export function MePage() {
  const m = me(), ap = isAP(), name = (m && m.name) || state.session.username;
  const init = name.replace(/^(Mr?\.?|Mme|Mlle)\s+/i, '').trim().slice(0, 1).toUpperCase();
  const ok = state.sync.status !== 'offline' && state.sync.status !== 'error' && state.sync.status !== 'auth' && state.sync.last;
  return html`<div class="page tpage mepage">
    <a class="mecard" href="#/settings/profile"><span class="me-av">${init}</span><span class="grow"><b>${name}</b><small>${t('Identifiant')} : ${state.session.username}</small>
      <span class="pace info">${ap ? t('Animateur pédagogique') : t('Enseignant')}</span><small>${state.data.dept.name || ''}${state.data.dept.discipline ? ' · ' + state.data.dept.discipline : ''}</small></span><${Icon} n="right" size="20" /></a>
    ${ap ? html`<div class="mrole"><b>${t('Afficher Rekort comme')}</b><${Seg} full options=${[{ id: 'ap', label: t('Animateur') }, { id: 't', label: t('Enseignant') }]} value=${apView() ? 'ap' : 't'} onChange=${(v) => setTeacherView(v === 't')} />
      <small>${apView() ? t('Vous voyez tout le département. « Enseignant » : seulement vos cours, vos classes et vos fiches, comme vos collègues.') : t('Vous voyez Rekort comme vos collègues : vos cours, vos classes, vos fiches. Vos droits d’animateur restent actifs.')}</small></div>` : null}
    <h3 class="grp">${t('Mon activité')}</h3>
    <div class="mgroup"><${Row} href="#/stats" ic="chart" title=${t('Mon évolution')} sub=${t('Mes heures et mes leçons semaine après semaine')} />
      <${Row} href="#/mine" ic="calendar" title=${t('Ma semaine')} sub=${t('Mes cours de la semaine : voir, modifier, compléter')} />
      <${Row} href="#/lessons" ic="list" title=${t('Tout mon journal')} sub=${t('Toutes mes saisies depuis la rentrée')} /></div>
    <h3 class="grp">${t('Mon compte')}</h3>
    <div class="mgroup"><${Row} href="#/settings/profile" ic="user" title=${t('Mon profil')} sub=${t('Nom, téléphone, matricule, mot de passe')} />
      <${Row} ic="bell" title=${t('Rappel du soir')} sub=${t('Le téléphone vous rappelle de saisir vos cours')} onClick=${() => openEvening(makeCtx(state.data))} />
      <div class="mrow static"><span class="m-ic"><${Icon} n="globe" /></span><span class="grow"><b>${t('Langue')}</b></span><${Seg} options=${[{ id: 'fr', label: 'Français' }, { id: 'en', label: 'English' }]} value=${getLang()} onChange=${setLanguage} /></div>
      <div class="mrow static wrap"><span class="m-ic"><${Icon} n="moon" /></span><span class="grow"><b>${t('Thème')}</b></span><${Seg} options=${[{ id: 'light', label: t('Clair') }, { id: 'dark', label: t('Sombre') }, { id: 'auto', label: t('Auto') }]} value=${getTheme()} onChange=${setTheme} /></div></div>
    <h3 class="grp">${t('Aide')}</h3>
    <div class="mgroup"><${Row} href="#/settings/guide" ic="info" title=${t('Mode d’emploi pas à pas')} />
      ${ap ? null : html`<${Row} ic="refresh" title=${t('Revoir la présentation de Rekort')} onClick=${() => { resetOnboard(); location.hash = '#/home'; }} />`}</div>
    <h3 class="grp">${t('Données')}</h3>
    <div class="mgroup"><button class="mrow" onClick=${() => syncNow()}><span class=${'m-ic ' + (ok ? 'ok' : 'warn')}><${Icon} n=${ok ? 'check' : 'cloud'} /></span><span class="grow"><b>${t('État de la synchronisation')}</b><small>${syncText()}</small></span><span class="sub">${t('Synchroniser')}</span></button>
      <${Row} href="#/settings/data" ic="download" title=${t('Sauvegarde')} sub=${ap ? t('Exporter, importer une sauvegarde') : t('Exporter vos données')} />
      <${Row} href="#/settings" ic="gear" title=${t('Autres réglages')} sub=${t('Rappels, installation sur le téléphone')} /></div>
    <h3 class="grp">${t('Rôle d’animateur pédagogique')}</h3>
    <div class="mgroup">${ap ? html`<${Row} ic="swap" title=${t('Passer la main')} sub=${t('Transférer le rôle d’animateur à un collègue du département')} onClick=${() => { const c = makeCtx(state.data); if (c.teachers.length < 2) return setToast(t('Ajoutez d’abord le collègue dans Équipe.')); openModal(() => html`<${Transfer} ctx=${c} />`); }} />`
      : html`<div class="mrow static wrap"><span class="m-ic"><${Icon} n="info" /></span><span class="grow"><b>${t('Devenir animateur, changer d’animateur')}</b><small>${t('Seul l’animateur actuel peut passer la main : dans Rekort, Moi › Passer la main, il choisit le nouveau. Vous deviendrez alors animateur sur ce téléphone, sans rien perdre.')}</small></span></div>`}</div>
    ${ap ? html`<a class="mrow cfg" href="#/settings"><span class="m-ic"><${Icon} n="gear" /></span><span class="grow"><b>${t('Configuration du département')}</b><small>${t('Établissement, année et semaines d’évaluation, classes, collègues, emplois du temps')}</small></span><${Icon} n="right" size="18" /></a>` : null}
    <button class="mrow out" onClick=${() => askLogout(logout)}><span class="m-ic"><${Icon} n="logout" /></span><span class="grow"><b>${t('Se déconnecter')}</b></span><span class="sub">Rekort ${APP_VERSION}</span></button>
  </div>`;
}
