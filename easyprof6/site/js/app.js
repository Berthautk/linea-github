// Coque de l'application : navigation, barre du haut, fenêtres, messages.
import { html, useState, useEffect } from './vendor/preact-htm.js';
import { t } from './i18n.js';
import { Icon } from './icons.js';
import { useStore, state, logout, isAP, apView, setTeacherView, me } from './store.js';
import { Toast } from './ui.js';
import { syncText } from './pages/me.js';
import { AuthScreen, RecoverySheet } from './auth.js';
import { Home } from './pages/home.js';
import { Saisir } from './pages/saisir.js';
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
  const realAP = isAP(), ap = apView();   // l'animateur peut passer en « vue enseignant » (ses cours à lui), et revenir
  const items = ap ? [['home', 'home', t('Aujourd’hui')], ['classes', 'layers', t('Classes')], ['log', 'plus', t('Saisir')], ['team', 'users', t('Équipe')], ['more', 'grid', t('Plus')]]
    : [['home', 'home', t('Aujourd’hui')], ['classes', 'layers', t('Classes')], ['log', 'plus', t('Saisir')], ['mine', 'calendar', t('Ma semaine')], ['more', 'grid', t('Plus')]];
  const active = { week: ap ? 'team' : 'home', mine: ap ? 'more' : 'mine', stats: ap ? 'home' : 'more', lessons: 'more', me: 'more', report: 'more', progression: 'more', about: 'more', privacy: 'more', settings: parts[2] === 'team' && ap ? 'team' : 'more' }[page] || page;
  const m = me(), init = ((m && m.name) || state.session.username).replace(/^(Mr?\.?|Mme|Mlle)\s+/i, '').trim().slice(0, 1).toUpperCase();
  const live = makeCtx(state.data), d = state.data.dept;
  const deptTitle = d.discipline ? t('Département de {d}', { d: d.discipline }) : d.abbr ? t('Département de {d}', { d: d.abbr }) : (d.name || t('Mon département'));
  const title = { home: ap ? deptTitle : t('Aujourd’hui'), classes: t('Classes'), log: t('Saisir un cours'), report: t('Fiches'), me: t('Plus'), more: t('Plus'), progression: t('Plus'), about: t('Plus'), privacy: t('Plus'), team: t('Équipe'), week: t('Ronde en classe'), mine: t('Ma semaine'), stats: ap ? t('Tableau de bord') : t('Mon évolution'), lessons: t('Tout mon journal'), settings: t('Plus') }[page] || 'Rekort';
  const sub = page === 'home' && ap ? (m ? m.name : '') + ' (' + t('Animateur') + ')' : page === 'home' ? '' : (d.name || '') + (d.discipline ? ' · ' + d.discipline : '');
  const st = state.sync.status, okSync = st !== 'offline' && st !== 'error' && st !== 'auth';
  const body = page === 'week' ? html`<${Week} />` : page === 'log' ? html`<${Saisir} ctx=${live} />` : page === 'mine' ? html`<${MyCourses} ctx=${live} />` : page === 'stats' ? html`<${Home} full />` : page === 'lessons' ? html`<${Lessons} />` : page === 'report' ? html`<${Report} sub=${parts[2]} />` : page === 'progression' ? html`<${ProgressPage} />` : page === 'about' ? html`<${AboutPage} />` : page === 'privacy' ? html`<${PrivacyPage} />` : page === 'settings' ? html`<${Settings} route=${route} />`
    : page === 'classes' ? (parts[2] ? html`<${ClassPage} ctx=${makeCtx(viewData())} classId=${parts[2]} tid=${parts[3]} />` : html`<${ClassesList} ctx=${makeCtx(viewData())} />`)
    : page === 'me' || page === 'more' ? html`<${MorePage} />` : page === 'team' && realAP ? html`<${TeamTab} live=${live} />` : html`<${Home} />`;
  return html`<div class="shell">
    <nav class="nav" aria-label=${t('Navigation')}><div class="brand"><img src="/icons/icon-192.png" alt="" />Rekort</div>
      ${items.map(([id, ic, label]) => html`<a href=${'#/' + id} onPointerDown=${(e) => { if (e.pointerType === 'touch' && location.hash !== '#/' + id) location.hash = '#/' + id; }} class=${(active === id ? 'on ' : '') + (id === 'log' ? 'add' : '')} aria-current=${active === id ? 'page' : null}>${id === 'log' ? html`<i><${Icon} n=${ic} /></i>` : html`<${Icon} n=${ic} />`}<span>${label}</span></a>`)}
      <a class="nav-me" href="#/more"><span class="avatar">${init}</span><span class="grow"><b>${m ? m.name : state.session.username}</b><small>${realAP ? (ap ? t('Animateur pédagogique') : t('Animateur · vue enseignant')) : t('Enseignant')}</small></span></a></nav>
    <div class="main"><header class="top">
        <div class="top-brand">${realAP ? html`<button class=${'mode-btn' + (ap ? '' : ' t')} onClick=${() => setTeacherView(ap)} title=${ap ? t('Passer en vue enseignant : vos cours, vos classes, vos fiches') : t('Revenir en vue animateur : tout le département')}><${Icon} n="swap" size="15" /><span>${ap ? t('Vue enseignant') : t('Vue animateur')}</span></button>` : html`<span></span>`}<span class="tb-logo"><img src="/icons/icon-192.png" alt="" />Rekort</span>
          <button class=${'sync tb-sync ' + (okSync ? 'ok' : 'warn')} onClick=${() => syncNow()} title=${syncText()}><i></i><span class="t">${st === 'syncing' ? t('Synchronisation…') : okSync ? t('Synchronisé') : st === 'offline' ? t('Hors ligne') : t('À synchroniser')}</span></button></div>
        <div class="top-row"><a class="me-btn" href="#/more" aria-label=${t('Plus : profil, fiches, réglages, se déconnecter')}><span class="avatar">${init}</span>${realAP ? html`<small>${t('Moi')}</small>` : null}</a>
          <div class="who"><b>${title}</b>${sub ? html`<span>${sub}</span>` : null}</div></div>
        <svg class="top-wave" viewBox="0 0 400 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C 110 16, 200 4, 400 1 L400 7 C 220 9, 120 18, 0 18 Z" /></svg></header>
      ${state.sync.status === 'auth' ? html`<div class="page" style="padding-bottom:0"><div class="banner"><${Icon} n="lock" size="18" /><span class="grow">${t('Votre session a expiré. Reconnectez-vous pour continuer à synchroniser (vos données sont conservées).')}</span><button class="btn sm" onClick=${() => logout()}>${t('Se reconnecter')}</button></div></div>` : null}
      ${body}</div>
    ${state.modal ? state.modal() : null}${state.recovery ? html`<${RecoverySheet} />` : null}<${Toast} /></div>`;
}
