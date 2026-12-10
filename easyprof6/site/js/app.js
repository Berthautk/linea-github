// Coque de l'application : navigation, barre du haut, fenêtres, messages.
import { html, useState, useEffect } from './vendor/preact-htm.js';
import { t } from './i18n.js';
import { Icon } from './icons.js';
import { useStore, state, logout, isAP, me } from './store.js';
import { Toast, SyncChip } from './ui.js';
import { AuthScreen, RecoverySheet } from './auth.js';
import { Home } from './pages/home.js';
import { Saisir } from './pages/saisir.js';
import { MyCourses } from './pages/teacher.js';
import { makeCtx } from './calc.js';
import { viewData } from './widgets.js';
import { ClassesList, ClassPage } from './pages/classes.js';
import { MePage } from './pages/me.js';
import { TeamTab } from './pages/cockpit.js';
import { Lessons } from './pages/lessons.js';
import { Report } from './pages/report.js';
import { Settings } from './pages/settings.js';
import { Week } from './pages/week.js';
import { syncNow } from './sync.js';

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
  const ap = isAP();   // mêmes places pour tous : Aujourd'hui · Classes · ＋ Saisir · (Équipe pour l'animateur) · Fiches · (Moi pour l'enseignant)
  const items = ap ? [['home', 'home', t('Aujourd’hui')], ['classes', 'layers', t('Classes')], ['log', 'plus', t('Saisir')], ['team', 'users', t('Équipe')], ['report', 'file', t('Fiches')]]
    : [['home', 'home', t('Aujourd’hui')], ['classes', 'layers', t('Classes')], ['log', 'plus', t('Saisir')], ['report', 'file', t('Fiches')], ['me', 'user', t('Moi')]];
  const active = { week: ap ? 'team' : 'home', mine: ap ? 'me' : 'me', stats: 'home', lessons: 'me', settings: parts[2] === 'team' && ap ? 'team' : 'me' }[page] || page;
  const m = me(), init = ((m && m.name) || state.session.username).replace(/^(Mr?\.?|Mme|Mlle)\s+/i, '').trim().slice(0, 1).toUpperCase();
  const live = makeCtx(state.data);
  const title = { home: t('Aujourd’hui'), classes: t('Classes'), log: t('Saisir un cours'), report: t('Fiches'), me: t('Moi'), team: t('Équipe'), week: t('Ronde en classe'), mine: t('Ma semaine'), stats: ap ? t('Tableau de bord') : t('Mon évolution'), lessons: t('Tout mon journal'), settings: t('Réglages') }[page] || 'Rekort';
  const body = page === 'week' ? html`<${Week} />` : page === 'log' ? html`<${Saisir} ctx=${live} />` : page === 'mine' ? html`<${MyCourses} ctx=${live} />` : page === 'stats' ? html`<${Home} full />` : page === 'lessons' ? html`<${Lessons} />` : page === 'report' ? html`<${Report} />` : page === 'settings' ? html`<${Settings} route=${route} />`
    : page === 'classes' ? (parts[2] ? html`<${ClassPage} ctx=${makeCtx(viewData())} classId=${parts[2]} tid=${parts[3]} />` : html`<${ClassesList} ctx=${makeCtx(viewData())} />`)
    : page === 'me' ? html`<${MePage} />` : page === 'team' && ap ? html`<${TeamTab} live=${live} />` : html`<${Home} />`;
  return html`<div class="shell">
    <nav class="nav" aria-label=${t('Navigation')}><div class="brand"><img src="/icons/icon-192.png" alt="" />Rekort</div>
      ${items.map(([id, ic, label]) => html`<a href=${'#/' + id} onPointerDown=${(e) => { if (e.pointerType === 'touch' && location.hash !== '#/' + id) location.hash = '#/' + id; }} class=${(active === id ? 'on ' : '') + (id === 'log' ? 'add' : '')} aria-current=${active === id ? 'page' : null}>${id === 'log' ? html`<i><${Icon} n=${ic} /></i>` : html`<${Icon} n=${ic} />`}<span>${label}</span></a>`)}
      <a class="nav-me" href="#/me"><span class="avatar">${init}</span><span class="grow"><b>${m ? m.name : state.session.username}</b><small>${ap ? t('Animateur pédagogique') : t('Enseignant')}</small></span></a></nav>
    <div class="main"><header class="top"><a class="avatar" href="#/me" aria-label=${t('Moi : profil et réglages')}>${init}</a><div class="who"><b>${title}</b><span>${state.data.dept.name || 'Rekort'}${state.data.dept.discipline ? ' · ' + state.data.dept.discipline : ''}</span></div><${SyncChip} onClick=${() => syncNow()} /></header>
      ${state.sync.status === 'auth' ? html`<div class="page" style="padding-bottom:0"><div class="banner"><${Icon} n="lock" size="18" /><span class="grow">${t('Votre session a expiré. Reconnectez-vous pour continuer à synchroniser (vos données sont conservées).')}</span><button class="btn sm" onClick=${() => logout()}>${t('Se reconnecter')}</button></div></div>` : null}
      ${body}</div>
    ${state.modal ? state.modal() : null}${state.recovery ? html`<${RecoverySheet} />` : null}<${Toast} /></div>`;
}
