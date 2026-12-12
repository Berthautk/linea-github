// Navigation 13.6 (maquette « style KuCoin ») : 4 boutons en bas + ⋮, une petite barre de sous-rubriques
// au-dessus du bouton actif (on la tire vers le haut ou le bas), une grille Plus / Configuration, et
// pour l'animateur un sélecteur « Enseignant / Espace AP » (HOD Space en anglais) en haut à droite.
import { html, useState, useEffect, useRef } from './vendor/preact-htm.js';
import { t } from './i18n.js';
import { Icon } from './icons.js';
import { state, logout, setLanguage, getTheme, setTheme, setTeacherView, setToast, apView, isAP } from './store.js';
import { askLogout } from './ui.js';
import { syncNow } from './sync.js';

// sous-rubrique : [id, libellé, icône, explication, adresse, autres adresses qui l'allument]
const S = (id, label, ic, d, href, also = []) => ({ id, label, ic, d, href, r: [href.slice(1), ...also] });

export function navModel(ap) {
  if (ap) return {
    tabs: [
      { id: 'dash', ic: 'dash', label: t('Bilan'), subs: [
        S('over', t('Aperçu'), 'dash', t('Couverture, heures, réussite, alertes'), '#/home'),
        S('today', t('Aujourd’hui'), 'calendar', t('Qui a saisi, ce qui reste à saisir'), '#/today'),
        S('evo', t('Évolution'), 'chart', t('Heures et leçons du département, semaine après semaine'), '#/stats'),
        S('prog', t('Progression'), 'target', t('Retard ou avance, classe par classe'), '#/progression')] },
      { id: 'team', ic: 'users', label: t('Équipe'), subs: [
        S('list', t('Enseignants'), 'users', t('Ajouter, identifiants, mots de passe oubliés'), '#/team', ['/settings/team']),
        S('tt', t('Emplois du temps'), 'clock', t('Les cours de la semaine de chacun'), '#/admin/edt'),
        S('round', t('Ronde en classe'), 'eye', t('Contrôler et saisir pour un collègue'), '#/week')] },
      { id: 'cls', ic: 'board', label: t('Classes'), subs: [
        S('prog', t('Programmes'), 'book', t('Classes, effectifs, leçons et TP prévus'), '#/settings/classes'),
        S('follow', t('Suivi'), 'layers', t('Heures et leçons faites, classe par classe'), '#/classes'),
        S('eff', t('Effectifs'), 'users', t('Filles et garçons par classe'), '#/admin/eff'),
        S('res', t('Résultats'), 'medal', t('Résultats de toutes les séquences'), '#/admin/res')] },
      { id: 'rep', ic: 'filetext', label: t('Fiches'), subs: [
        S('cens', t('Pour le censeur'), 'filetext', t('Fiche pédagogique à imprimer'), '#/hub/fiche', ['/report/recap']),
        S('insp', t('Inspection'), 'file', t('Un enseignant ou tout le département'), '#/report/sheet'),
        S('bilan', t('Bilan'), 'chart', t('Le département en une page'), '#/report/bilan'),
        S('evals', t('Évaluations'), 'evalcal', t('Résultats par séquence, assiduité'), '#/report/evals')] }],
    more: { title: t('Configuration'), items: [
      ['reglages', 'gear', t('Réglages'), '#/hub/reglages'],
      ['school', 'school', t('Établissement'), '#/settings/school'],
      ['terms', 'calendar', t('Trimestres'), '#/settings/terms'],
      ['seq', 'evalcal', t('Séquences'), '#/settings/evals'],
      ['time', 'clock', t('Durée et pauses'), '#/settings/timing'],
      ['off', 'calendar', t('Jours sans cours'), '#/settings/calendar'],
      ['head', 'file', t('En-tête des fiches'), '#/settings/header'],
      ['reasons', 'list', t('Motifs d’absence'), '#/settings/reasons'],
      ['tp', 'flask', t('TP sur les fiches'), '#/settings/tp'],
      ['regul', 'clock', t('Heures hors appli'), '#/settings/regul'],
      ['year', 'refresh', t('Fin d’année'), '#/settings/newyear'],
      ['data', 'download', t('Sauvegarde'), '#/settings/data'],
      ['tables', 'grid', t('Tableaux admin'), '#/admin'],
      ['adv', 'sliders', t('Avancé'), '#/hub/avance'],
      ['all', 'list', t('Tous les réglages'), '#/more'],
      ['out', 'logout', t('Se déconnecter'), 'logout']] } };
  return {
    tabs: [
      { id: 'home', ic: 'house', label: t('Accueil'), subs: [
        S('today', t('Aujourd’hui'), 'calendar', t('Cours du jour, « C’est fait »'), '#/home'),
        S('week', t('Ma semaine'), 'list', t('Mes cours jour par jour, jour sans cours'), '#/mine'),
        S('evo', t('Mon évolution'), 'chart', t('Mes heures et leçons, semaine après semaine'), '#/stats')] },
      { id: 'entry', ic: 'pen', label: t('Saisie'), subs: [
        S('log', t('Séance'), 'plus', t('Enregistrer un cours'), '#/log'),
        S('res', t('Résultats'), 'medal', t('Résultats d’une séquence'), '#/results'),
        S('hist', t('Historique'), 'book', t('Toutes mes saisies depuis la rentrée'), '#/lessons'),
        S('todo', t('À compléter'), 'alert', t('Les cours pas encore enregistrés'), '#/lessons/gaps')] },
      { id: 'cls', ic: 'board', label: t('Classes'), subs: [
        S('mine', t('Mes classes'), 'board', t('Heures et leçons faites par classe'), '#/classes'),
        S('prog', t('Progression'), 'target', t('Retard ou avance sur la fiche de progression'), '#/progression')] },
      { id: 'rep', ic: 'filetext', label: t('Fiches'), subs: [
        S('insp', t('Inspection'), 'file', t('Ma fiche de suivi pour l’inspecteur'), '#/report/sheet'),
        S('cens', t('Censorat'), 'filetext', t('Leçons, heures, TP, digitalisation'), '#/report/recap'),
        S('evals', t('Évaluations'), 'evalcal', t('Résultats par séquence, assiduité'), '#/report/evals')] }],
    more: { title: t('Plus'), items: [
      ['profil', 'user', t('Mon profil'), '#/settings/profile'],
      ['pwd', 'key', t('Mot de passe'), '#/settings/password'],
      ['rem', 'bell', t('Rappel du soir'), '#/settings/reminders'],
      ['dev', 'phone', t('Cet appareil'), '#/settings/device'],
      ['data', 'download', t('Sauvegarde'), '#/settings/data'],
      ['sync', 'refresh', t('Synchroniser'), 'sync'],
      ['lang', 'globe', state.lang === 'en' ? 'Français' : 'English', 'lang'],
      ['theme', 'moon', t('Thème'), 'theme'],
      ['guide', 'help', t('Mode d’emploi'), '#/settings/guide'],
      ['about', 'info', t('À propos'), '#/about'],
      ['priv', 'shield', t('Confidentialité'), '#/privacy'],
      ['all', 'list', t('Tous les réglages'), '#/more'],
      ['out', 'logout', t('Se déconnecter'), 'logout']] } };
}

// la sous-rubrique qui correspond le mieux à l'adresse (le préfixe le plus long)
export function locate(model, route) {
  let best = null, len = -1;
  for (const tab of model.tabs) for (const sub of tab.subs) for (const r of sub.r) {
    if ((route === r || route.startsWith(r + '/')) && r.length > len) { best = { tab, sub }; len = r.length; }
  }
  return best;
}

const DEF = { t: ['home', 'entry', 'cls', 'rep'], ap: ['dash', 'team', 'cls', 'rep'] };
const barKey = (sp) => 'rekort.bar.' + sp;
function readBar(sp, model) {
  try { const v = JSON.parse(localStorage.getItem(barKey(sp)) || 'null'); if (Array.isArray(v) && v.length === 4 && v.every(id => findItem(model, id))) return v; } catch { }
  return DEF[sp];
}
function findItem(model, id) {
  const tab = model.tabs.find(x => x.id === id); if (tab) return tab;
  const m = model.more.items.find(x => x[0] === id); return m ? { id, ic: m[1], label: m[2], href: m[3], single: true } : null;
}

function act(href) {
  if (href === 'logout') return askLogout(logout);
  if (href === 'sync') { syncNow(); return setToast(t('Synchronisation…')); }
  if (href === 'lang') return setLanguage(state.lang === 'en' ? 'fr' : 'en');
  if (href === 'theme') { const n = { auto: 'light', light: 'dark', dark: 'auto' }[getTheme()] || 'auto'; setTheme(n); return setToast(t('Thème') + ' : ' + ({ light: t('Clair'), dark: t('Sombre'), auto: t('Auto') })[n]); }
  if (location.hash === href) window.scrollTo(0, 0); else location.hash = href;
}

/** Barre du bas, petite barre des sous-rubriques et grille Plus. */
export function BottomNav({ route }) {
  const ap = apView(), sp = ap ? 'ap' : 't', model = navModel(ap), here = locate(model, route);
  const [bar, setBar] = useState(() => readBar(sp, model));
  const [sheet, setSheet] = useState('line');           // 'hid' | 'line' | 'open'
  const [plus, setPlus] = useState(false), [edit, setEdit] = useState(false), [slot, setSlot] = useState(0);
  const stackRef = useRef(null), drag = useRef(null), skipClick = useRef(0), sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  useEffect(() => { setBar(readBar(sp, model)); setPlus(false); setEdit(false); }, [sp]);
  useEffect(() => { if (sheet === 'open') setSheet('line'); }, [route]);
  // la petite barre s'ouvre toujours sur sa première sous-rubrique, et montre celle où l'on est sans avoir à faire défiler
  const subsRef = useRef(null);
  useEffect(() => {
    const box = subsRef.current; if (!box) return;
    const on = box.querySelector('button.on');
    if (!on || on === box.firstElementChild) { box.scrollLeft = 0; return; }
    const l = on.offsetLeft, r = l + on.offsetWidth;
    if (l < box.scrollLeft) box.scrollLeft = Math.max(0, l - 8); else if (r > box.scrollLeft + box.clientWidth) box.scrollLeft = r - box.clientWidth + 8;
  }, [route, sheet, sp]);
  useEffect(() => {   // la hauteur réelle de la pile du bas sert au bas des pages et aux messages
    const el = stackRef.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => { if (sheetRef.current === 'open') return; if (window.innerWidth < 900) document.documentElement.style.setProperty('--nav-h', Math.round(el.getBoundingClientRect().height) + 'px'); else document.documentElement.style.removeProperty('--nav-h'); });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const items = bar.map(id => findItem(model, id)).filter(Boolean);
  const singleOn = (it) => it.single && (route === it.href.slice(1));
  const tab = here && here.tab;
  const save = (v) => { setBar(v); try { localStorage.setItem(barKey(sp), JSON.stringify(v)); } catch { } };
  const tapTab = (it) => {
    if (it.single) return act(it.href);
    if (tab && tab.id === it.id) return setSheet(sheet === 'hid' ? 'line' : sheet === 'line' ? 'open' : 'line');
    setSheet('line'); act(it.subs[0].href);
  };
  const go = (sub) => { if (Date.now() < skipClick.current) return; setSheet('line'); act(sub.href); };
  const down = (e) => { drag.current = { y: e.clientY, x: e.clientX, id: e.pointerId, on: false }; };
  const move = (e) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y, dx = e.clientX - d.x;
    if (!d.on && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { d.on = true; try { e.currentTarget.setPointerCapture(d.id); } catch { } }
    if (d.on) e.currentTarget.style.transform = `translateY(${Math.max(-40, Math.min(40, dy / 3))}px)`;
  };
  const up = (e) => {
    const d = drag.current; drag.current = null; if (!d) return; e.currentTarget.style.transform = '';
    if (d.on) {
      const order = ['hid', 'line', 'open'], dy = e.clientY - d.y; let i = order.indexOf(sheet);
      if (dy < -30) i = Math.min(2, i + 1); else if (dy > 30) i = Math.max(0, i - 1);
      setSheet(order[i]); skipClick.current = Date.now() + 350;
    } else if (sheet === 'hid') setSheet('line');
  };
  const cur = here && here.sub;
  return html`<div class=${'bstack' + (ap ? ' ap' : '')} ref=${stackRef}>
    ${tab ? html`<div class=${'subsheet ' + sheet} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${(e) => { drag.current = null; e.currentTarget.style.transform = ''; }}>
      <div class="sh-handle" aria-hidden="true"><i></i></div>
      ${sheet !== 'hid' ? html`<div class="sh-line">
        ${sheet === 'line' ? html`<div class="sh-subs" key=${tab.id} ref=${subsRef} role="tablist" aria-label=${tab.label}>${tab.subs.map(s => html`<button role="tab" aria-selected=${s === cur} class=${s === cur ? 'on' : ''} onClick=${() => go(s)}>${s.label}</button>`)}</div>` : html`<b class="sh-title">${tab.label}</b>`}
        <button class="sh-chev" onClick=${() => setSheet(sheet === 'open' ? 'line' : 'open')} aria-label=${sheet === 'open' ? t('Réduire') : t('Tout afficher')} aria-expanded=${sheet === 'open'}><${Icon} n="up" size="20" /></button></div>` : null}
      ${sheet === 'open' ? html`<div class="sh-panel"><div class="sh-grid">${tab.subs.map(s => html`<button class=${s === cur ? 'on' : ''} onClick=${() => go(s)}><${Icon} n=${s.ic} size="22" /><b>${s.label}</b><small>${s.d}</small></button>`)}</div>
        <p class="sh-hint">${t('Tirez vers le bas pour réduire')}</p></div>` : null}
    </div>` : null}
    <nav class="bnav" aria-label=${t('Navigation')}><div class="brand"><img src="/icons/icon-192.png" alt="" />Rekort</div>
      ${items.map(it => { const on = it.single ? singleOn(it) : tab && tab.id === it.id; return html`<button class=${on ? 'on' : ''} aria-current=${on ? 'page' : null} onClick=${() => tapTab(it)}><span class="bn-ic"><${Icon} n=${it.ic} size="22" /></span><span class="bn-l">${it.label}</span></button>
        ${it.single ? null : html`<div class="bn-subs">${it.subs.map(s => html`<a href=${s.href} class=${s === cur ? 'on' : ''} aria-current=${s === cur ? 'page' : null}>${s.label}</a>`)}</div>`}`; })}
      <button class="bn-more" onClick=${() => setPlus(true)} aria-label=${model.more.title}><span class="bn-ic"><${Icon} n="dots" size="22" /></span><span class="bn-l">${model.more.title}</span></button></nav>
    ${plus ? html`<div class="overlay plus-ov" onClick=${(e) => { if (e.target === e.currentTarget) { setPlus(false); setEdit(false); } }}><div class="sheet plus-sheet" role="dialog" aria-modal="true" aria-label=${model.more.title}>
      <div class="sh-handle"><i></i></div>
      <div class="plus-h"><h2>${model.more.title}</h2>${edit ? null : html`<button class="plus-edit" onClick=${() => { setEdit(true); setSlot(0); }}><${Icon} n="edit" size="18" />${t('Personnaliser la barre inférieure')}</button>`}
        <button class="plus-x" onClick=${() => { setPlus(false); setEdit(false); }} aria-label=${t('Fermer')}><${Icon} n="x" size="20" /></button></div>
      ${edit ? html`<div class="plus-cust"><p>${t('Touchez une case, puis un élément ci-dessous pour l’y mettre.')}</p>
        <div class="plus-slots">${items.map((it, i) => html`<button class=${slot === i ? 'on' : ''} onClick=${() => setSlot(i)}><${Icon} n=${it.ic} size="20" />${it.label}</button>`)}</div>
        <div class="plus-btns"><button class="btn soft" onClick=${() => save(DEF[sp])}>${t('Rétablir')}</button><button class="btn" onClick=${() => setEdit(false)}>${t('Terminé')}</button></div></div>` : null}
      <div class="plus-grid">
        ${edit ? model.tabs.filter(x => !bar.includes(x.id)).map(x => html`<button class="pick" onClick=${() => { const v = bar.slice(); v[slot] = x.id; save(v); setSlot(Math.min(3, slot + 1)); }}><span class="pg-ic"><${Icon} n=${x.ic} size="24" /></span>${x.label}</button>`) : null}
        ${model.more.items.filter(x => !edit || (!bar.includes(x[0]) && x[3].startsWith('#'))).map(([id, ic, label, href]) => html`<button class=${edit ? 'pick' : ''} onClick=${() => { if (edit) { const v = bar.slice(); v[slot] = id; save(v); setSlot(Math.min(3, slot + 1)); return; } setPlus(false); act(href); }}><span class="pg-ic"><${Icon} n=${ic} size="24" /></span>${label}</button>`)}
      </div></div></div>` : null}
  </div>`;
}

/** Sélecteur « Enseignant / Espace AP » (comme le bouton « Pro ▾ »), seulement pour l'animateur. */
export function SpaceSwitch() {
  const [open, setOpen] = useState(false), ap = apView();
  useEffect(() => { if (!open) return; const f = (e) => { if (!e.target.closest || !e.target.closest('.sp-sw')) setOpen(false); }; document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, [open]);
  if (!isAP()) return null;
  const pick = (toAP) => { setOpen(false); if (toAP !== ap) setTeacherView(!toAP); };
  const opt = (toAP, ic, label, d) => html`<button role="menuitemradio" aria-checked=${toAP === ap} class=${toAP === ap ? 'on' : ''} onClick=${() => pick(toAP)}><${Icon} n=${ic} size="22" /><b>${label}</b><small>${d}</small>${toAP === ap ? html`<span class="ck"><${Icon} n="check" size="20" /></span>` : null}</button>`;
  return html`<div class=${'sp-sw' + (ap ? ' ap' : '')}>
    <button class="sp-btn" onClick=${() => setOpen(!open)} aria-haspopup="menu" aria-expanded=${open}><i></i><span>${ap ? t('Espace AP') : t('Enseignant')}</span><${Icon} n="down" size="16" /></button>
    ${open ? html`<div class="sp-menu" role="menu">${opt(false, 'user', t('Enseignant'), t('Vos cours à vous, comme tout enseignant'))}${opt(true, 'shield', t('Espace AP'), t('Données du département, réglages, emplois du temps'))}</div>` : null}
  </div>`;
}

