// Coque de l'application : navigation, barre du haut, fenêtres, messages.
import { html, useState, useEffect } from './vendor/preact-htm.js';
import { t, getLang } from './i18n.js';
import { fmt } from './dates.js';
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
  const realAP = isAP(), ap = apView();   // l'animateur peut passer en « vue enseignant » (ses cours à lui), et revenir
  // vue animateur : trois boutons seulement ; tout le reste part de l'accueil (Fiche à imprimer, Équipe, Classes et programmes, Réglages, Avancé)
  const items = ap ? [['home', 'home', t('Accueil')], ['log', 'plus', t('Saisir')], ['admin', 'shield', t('Admin')]]
    : [['home', 'home', t('Aujourd’hui')], ['classes', 'layers', t('Classes')], ['log', 'plus', t('Saisir')], ['mine', 'calendar', t('Ma semaine')], ['more', 'grid', t('Plus')]];
  const active = ap ? (page === 'log' || page === 'admin' ? page : 'home') : { week: 'home', mine: 'mine', stats: 'more', lessons: 'more', me: 'more', report: 'more', progression: 'more', about: 'more', privacy: 'more', settings: 'more' }[page] || page;
  const m = me(), init = ((m && m.name) || state.session.username).replace(/^(Mr?\.?|Mme|Mlle)\s+/i, '').trim().slice(0, 1).toUpperCase();
  const live = makeCtx(state.data), d = state.data.dept;
  const deptTitle = d.discipline ? t('Département de {d}', { d: d.discipline }) : d.abbr ? t('Département de {d}', { d: d.abbr }) : (d.name || t('Mon département'));
  const title = { home: ap ? deptTitle : t('Aujourd’hui'), classes: t('Classes'), log: t('Saisir un cours'), report: t('Fiches'), me: t('Plus'), more: t('Plus'), progression: t('Plus'), about: t('Plus'), privacy: t('Plus'), team: t('Équipe'), week: t('Ronde en classe'), mine: t('Ma semaine'), stats: ap ? t('Tableau de bord') : t('Mon évolution'), lessons: t('Tout mon journal'), settings: ap ? deptTitle : t('Plus'), admin: t('Mode administrateur'), today: t('Aujourd’hui'),
    hub: ({ fiche: t('Fiche à imprimer'), reglages: t('Réglages'), avance: t('Avancé') })[parts[2]] || deptTitle }[page] || 'Rekort';
  const sub = page === 'home' && ap ? (m ? m.name : '') + ' (' + t('Animateur') + ')' : page === 'home' ? '' : (d.name || '') + (d.discipline ? ' · ' + d.discipline : '');
  const st = state.sync.status, okSync = st !== 'offline' && st !== 'error' && st !== 'auth';
  const hodBody = !ap ? null : page === 'home' ? html`<${HodHome} />` : page === 'today' ? html`<${Home} />` : page === 'hub' ? html`<${Hub} kind=${['fiche', 'reglages', 'avance'].includes(parts[2]) ? parts[2] : 'avance'} />` : page === 'admin' ? html`<${Admin} />` : null;
  const meHref = ap ? '#/hub/reglages' : '#/more';
  // en-tête des écrans principaux (maquette) : le « R », une petite ligne, le titre ; ailleurs : retour et titre
  const root = page === 'home' || (ap && page === 'admin');
  const homeBack = ['hub', 'admin', 'log', 'mine', 'more', 'me', 'team', 'week', 'today', 'stats', 'lessons'].includes(page) || (page === 'classes' && !parts[2]);
  const rootLabel = ap ? t('Animateur pédagogique') : fmt(live.today, getLang(), { weekday: true });
  const rootTitle = ap ? (page === 'admin' ? t('Administration') : deptTitle) : (d.name || 'Rekort');
  const body = hodBody ? hodBody : page === 'week' ? html`<${Week} />` : page === 'log' ? html`<${Saisir} ctx=${live} />` : page === 'mine' ? html`<${MyCourses} ctx=${live} />` : page === 'stats' ? html`<${Home} full />` : page === 'lessons' ? html`<${Lessons} />` : page === 'report' ? html`<${Report} sub=${parts[2]} />` : page === 'progression' ? html`<${ProgressPage} />` : page === 'about' ? html`<${AboutPage} />` : page === 'privacy' ? html`<${PrivacyPage} />` : page === 'settings' ? html`<${Settings} route=${route} />`
    : page === 'classes' ? (parts[2] ? html`<${ClassPage} ctx=${makeCtx(viewData())} classId=${parts[2]} tid=${parts[3]} />` : html`<${ClassesList} ctx=${makeCtx(viewData())} />`)
    : page === 'me' || page === 'more' ? html`<${MorePage} />` : page === 'team' && realAP ? html`<${TeamTab} live=${live} />` : html`<${Home} />`;
  return html`<div class="shell">
    <nav class=${'nav' + (ap ? ' n3' : '')} aria-label=${t('Navigation')}><div class="brand"><img src="/icons/icon-192.png" alt="" />Rekort</div>
      ${items.map(([id, ic, label]) => html`<a href=${'#/' + id} onPointerDown=${(e) => { if (e.pointerType === 'touch' && location.hash !== '#/' + id) location.hash = '#/' + id; }} class=${(active === id ? 'on ' : '') + (id === 'log' ? 'add' : '')} aria-current=${active === id ? 'page' : null}>${id === 'log' ? html`<i><${Icon} n=${ic} /></i>` : html`<${Icon} n=${ic} />`}<span>${label}</span></a>`)}
      <a class="nav-me" href=${meHref}><span class="avatar">${init}</span><span class="grow"><b>${m ? m.name : state.session.username}</b><small>${realAP ? (ap ? t('Animateur pédagogique') : t('Animateur · vue enseignant')) : t('Enseignant')}</small></span></a></nav>
    <div class="main"><header class="top">
        ${realAP && ap && page === 'home' ? html`<div class="top-mode"><button class="mode-btn" onClick=${() => setTeacherView(true)} title=${t('Passer en vue enseignant : vos cours, vos classes, vos fiches')}><${Icon} n="swap" size="15" /><span>${t('Vue enseignant')}</span></button></div>` : null}
        <div class="top-row">${root ? html`<a class="top-logo" href=${meHref} aria-label=${t('Plus : profil, fiches, réglages, se déconnecter')}>R</a><div class="who root"><span>${rootLabel}</span><b>${rootTitle}</b></div>`
            : html`${homeBack ? html`<a class="top-back" href="#/home" aria-label=${t('Retour')}><${Icon} n="left" /></a>` : html`<button class="top-back" onClick=${() => history.back()} aria-label=${t('Retour')}><${Icon} n="left" /></button>`}<div class="who"><b>${title}</b></div>`}
          <button class=${'sync tb-sync ' + (okSync ? 'ok' : 'warn')} onClick=${() => syncNow()} title=${syncText()}><${Icon} n=${okSync ? 'cloud' : 'cloudoff'} size="16" /><span class="t">${st === 'syncing' ? t('Synchronisation…') : okSync ? t('Synchronisé') : st === 'offline' ? t('Hors ligne') : t('À synchroniser')}</span></button></div>
        ${st === 'offline' && page === 'log' ? html`<div class="st-offline" role="status"><${Icon} n="cloudoff" size="18" /><span>${t('Mode hors ligne actif : votre saisie est enregistrée sur le téléphone et sera envoyée dès le retour du réseau.')}</span></div>` : null}
        ${realAP && !ap ? html`<div class="tview-bar"><${Icon} n="swap" size="16" /><span class="grow">${t('Vous êtes en vue enseignant : vos cours à vous.')}</span><button onClick=${() => setTeacherView(false)}>${t('Vue animateur')}</button></div>` : null}</header>
      ${state.sync.status === 'auth' ? html`<div class="page" style="padding-bottom:0"><div class="banner"><${Icon} n="lock" size="18" /><span class="grow">${t('Votre session a expiré. Reconnectez-vous pour continuer à synchroniser (vos données sont conservées).')}</span><button class="btn sm" onClick=${() => logout()}>${t('Se reconnecter')}</button></div></div>` : null}
      ${body}</div>
    ${state.modal ? state.modal() : null}${state.recovery ? html`<${RecoverySheet} />` : null}<${Toast} /></div>`;
}
