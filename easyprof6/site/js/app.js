// Coque de l'application : navigation, barre du haut, fenêtres, messages.
import { html, useState, useEffect } from './vendor/preact-htm.js';
import { t, getLang } from './i18n.js';
import { fmt } from './dates.js';
import { Icon } from './icons.js';
import { useStore, state, logout, isAP, apView } from './store.js';
import { BottomNav, SpaceSwitch, navModel, locate } from './nav.js';
import { Toast } from './ui.js';
import { syncText } from './pages/me.js';
import { AuthScreen, RecoverySheet } from './auth.js';
import { Home } from './pages/home.js';
import { Saisir, ResultsPage } from './pages/saisir.js';
import { MyCourses } from './pages/teacher.js';
import { makeCtx } from './calc.js';
import { viewData } from './widgets.js';
import { ClassesList, ClassPage } from './pages/classes.js';
import { MorePage, AboutPage, PrivacyPage } from './pages/me.js';
import { ProgressPage } from './pages/classes.js';
import { TeamTab } from './pages/cockpit.js';
import { Lessons } from './pages/lessons.js';
import { Report } from './pages/report.js';
import { Settings } from './pages/settings.js';
import { Week } from './pages/week.js';
import { syncNow } from './sync.js';
import { HodHome, Hub, Admin } from './pages/hod.js';

function useRoute() {
  const [r, setR] = useState(location.hash.slice(1) || '/home');
  useEffect(() => { const f = () => { setR(location.hash.slice(1) || '/home'); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return r;
}

export function App() {
  useStore();
  const route = useRoute();
  if (!state.session) return html`<${AuthScreen} />`;
  const parts = route.split('/'), page = parts[1] || 'home';
  const realAP = isAP(), ap = apView();   // l'animateur passe de « Enseignant » à « Espace AP » par le sélecteur en haut à droite
  const model = navModel(ap), here = locate(model, route);
  const live = makeCtx(state.data), d = state.data.dept;
  const deptTitle = d.discipline ? t('Département de {d}', { d: d.discipline }) : d.abbr ? t('Département de {d}', { d: d.abbr }) : (d.name || t('Mon département'));
  const title = { classes: t('Classes'), log: t('Saisir un cours'), report: t('Fiches'), me: t('Plus'), more: t('Tous les réglages'), progression: t('Progression'), about: t('À propos'), privacy: t('Confidentialité'), team: t('Équipe'), week: t('Ronde en classe'), mine: t('Ma semaine'), stats: t('Évolution'), lessons: t('Historique'), settings: ap ? deptTitle : t('Réglages'), admin: t('Tableaux admin'), today: t('Aujourd’hui'), results: t('Résultats'),
    hub: ({ fiche: t('Fiche à imprimer'), reglages: t('Réglages'), avance: t('Avancé') })[parts[2]] || deptTitle }[page] || 'Rekort';
  const st = state.sync.status, okSync = st !== 'offline' && st !== 'error' && st !== 'auth';
  const hodBody = !ap ? null : page === 'home' ? html`<${HodHome} />` : page === 'today' ? html`<${Home} />` : page === 'hub' ? html`<${Hub} kind=${['fiche', 'reglages', 'avance'].includes(parts[2]) ? parts[2] : 'avance'} />` : page === 'admin' ? html`<${Admin} tab=${parts[2]} />` : null;
  // en-tête des écrans de la barre du bas : le « R », une petite ligne, le titre de la sous-rubrique ; ailleurs : retour et titre
  const rootLabel = ap ? t('Animateur pédagogique') : fmt(live.today, getLang(), { weekday: true });
  const rootTitle = here ? (page === 'home' ? (ap ? deptTitle : (d.name || t('Aujourd’hui'))) : here.sub.label) : title;
  const body = hodBody ? hodBody : page === 'week' ? html`<${Week} />` : page === 'log' ? html`<${Saisir} ctx=${live} />` : page === 'results' ? html`<${ResultsPage} ctx=${live} />` : page === 'mine' ? html`<${MyCourses} ctx=${live} />` : page === 'stats' ? html`<${Home} full />` : page === 'lessons' ? html`<${Lessons} view=${parts[2]} />` : page === 'report' ? html`<${Report} sub=${parts[2]} />` : page === 'progression' ? html`<${ProgressPage} />` : page === 'about' ? html`<${AboutPage} />` : page === 'privacy' ? html`<${PrivacyPage} />` : page === 'settings' ? html`<${Settings} route=${route} />`
    : page === 'classes' ? (parts[2] ? html`<${ClassPage} ctx=${makeCtx(viewData())} classId=${parts[2]} tid=${parts[3]} />` : html`<${ClassesList} ctx=${makeCtx(viewData())} />`)
    : page === 'me' || page === 'more' ? html`<${MorePage} />` : page === 'team' && realAP ? html`<${TeamTab} live=${live} />` : html`<${Home} />`;
  return html`<div class=${'shell bshell' + (ap ? ' is-ap' : '')}>
    <${BottomNav} route=${route} />
    <div class="main"><header class="top">
        <div class="top-row">${here ? html`<span class="top-logo" aria-hidden="true">R</span><div class="who root"><span>${rootLabel}</span><b>${rootTitle}</b></div>`
            : html`<button class="top-back" onClick=${() => (history.length > 1 ? history.back() : (location.hash = '#/home'))} aria-label=${t('Retour')}><${Icon} n="left" /></button><div class="who"><b>${title}</b></div>`}
          <button class=${'sync tb-sync ' + (okSync ? 'ok' : 'warn') + (realAP ? ' compact' : '')} onClick=${() => syncNow()} title=${syncText()} aria-label=${syncText()}><${Icon} n=${okSync ? 'cloud' : 'cloudoff'} size="16" /><span class="t">${st === 'syncing' ? t('Synchronisation…') : okSync ? t('Synchronisé') : st === 'offline' ? t('Hors ligne') : t('À synchroniser')}</span></button>
          <${SpaceSwitch} /></div>
        ${st === 'offline' && (page === 'log' || page === 'results') ? html`<div class="st-offline" role="status"><${Icon} n="cloudoff" size="18" /><span>${t('Mode hors ligne actif : votre saisie est enregistrée sur le téléphone et sera envoyée dès le retour du réseau.')}</span></div>` : null}</header>
      ${state.sync.status === 'auth' ? html`<div class="page" style="padding-bottom:0"><div class="banner"><${Icon} n="lock" size="18" /><span class="grow">${t('Votre session a expiré. Reconnectez-vous pour continuer à synchroniser (vos données sont conservées).')}</span><button class="btn sm" onClick=${() => logout()}>${t('Se reconnecter')}</button></div></div>` : null}
      ${body}</div>
    ${state.modal ? state.modal() : null}${state.recovery ? html`<${RecoverySheet} />` : null}<${Toast} /></div>`;
}
