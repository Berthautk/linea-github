// Espace de l'animateur pédagogique (vue animateur) : accueil à quatre gros boutons, pages « Fiche à imprimer »,
// « Réglages » et « Avancé », et le mode administrateur (toutes les données du département en tableaux, modifiables d'un toucher).
// La vue enseignant ne passe jamais par ici.
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Seg, Field, Modal, openModal, closeModal, confirmDialog, askLogout, num1 } from '../ui.js';
import { state, setUI, setToast, setTeacherView, logout, setLanguage, getTheme, setTheme } from '../store.js';
import { makeCtx } from '../calc.js';
import { saveTeacher, saveClass, saveAssign, saveEntry } from '../actions.js';
import { shortName, displayShort } from '../shared/names.js';
import { dayName, normTime, endFor, fixSlot } from '../dates.js';
import { viewData } from '../widgets.js';
import { Setup } from './home.js';
import { Row, Group, syncText } from './me.js';
import { AddTeacher, Transfer } from './team.js';
import { syncNow } from '../sync.js';
import { setBack } from '../back.js';
import { APP_VERSION } from '../version.js';

const Head = ({ title }) => html`<div class="page-h"><div class="row"><a class="icon-btn" href="#/home" aria-label=${t('Retour')}><${Icon} n="left" /></a><h1>${title}</h1></div></div>`;

/* Où est passée chaque rubrique de l'ancien menu « Plus » */
const MAP = () => [
  [t('Fiche à imprimer'), t('Fiche d’inspection, Fiche pédagogique (Censorat), Bilan du département, Évaluations et assiduité, En-tête des fiches, Travaux pratiques sur les fiches.')],
  [t('Équipe'), t('Collègues et emplois du temps : ajouter un collègue, nom sur les fiches, cours de la semaine, mot de passe oublié.')],
  [t('Classes et programmes'), t('Classes, effectifs, programme de l’année et leçons prévues.')],
  [t('Réglages'), t('Mon profil, Mot de passe, Langue, Thème, Établissement, Trimestres, Séquences, Jours sans cours, Durée des cours et pauses, Se déconnecter.')],
  [t('Avancé'), t('Le département aujourd’hui, Suivi des classes, Fiches de progression, Tableau de bord, Ma semaine, Tout mon journal, Motifs d’absence, Heures hors application, Rappel du soir, Sauvegarde et import, Fin d’année, Passer la main, Cet appareil, Mode d’emploi, À propos, Confidentialité.')],
  [t('Mode administrateur'), t('Enseignants, emplois du temps, classes, leçons prévues, effectifs et résultats en tableaux, modifiables d’un toucher.')],
];
const showMap = () => openModal(() => html`<${Modal} title=${t('Où va chaque section ?')} onClose=${closeModal}><div class="stack">
  <p class="sub">${t('Rien n’a été supprimé : chaque rubrique de l’ancien menu « Plus » a seulement changé de place.')}</p>
  ${MAP().map(([a, b]) => html`<div class="card flat"><b>${a}</b><p class="sub" style="margin-top:4px">${b}</p></div>`)}</div><//>`);

export function HodHome() {
  setBack('#/home');
  const live = makeCtx(state.data);
  const tiles = [['#/hub/fiche', 'file', t('Fiche à imprimer'), t('Fiche du département en PDF')], ['#/team', 'users', t('Équipe'), t('Collègues et emplois du temps')],
    ['#/settings/classes', 'layers', t('Classes et programmes'), t('Effectifs et leçons prévues')], ['#/hub/reglages', 'gear', t('Réglages'), t('Profil, établissement, année')]];
  return html`<div class="page tpage hod">
    <${Setup} ctx=${live} />
    <div class="hod-tiles">${tiles.map(([href, ic, title, sub]) => html`<a class="hod-tile" href=${href}><span class="hod-ic"><${Icon} n=${ic} size="22" /></span><b>${title}</b><small>${sub}</small></a>`)}</div>
    <a class="hod-admin" href="#/admin"><span class="grow"><b>${t('Mode administrateur')}</b><small>${t('Toutes les données du département en tableaux. Un toucher pour modifier.')}</small></span><${Icon} n="right" size="20" /></a>
    <a class="hod-adv" href="#/hub/avance">${t('Avancé : le reste des réglages et outils')} ›</a>
    <div class="row hod-links"><button class="linkbtn" onClick=${showMap}>${t('Où va chaque section ?')}</button><button class="linkbtn" onClick=${() => setTeacherView(true)}>${t('Vue enseignant')}</button></div>
  </div>`;
}

export function Hub({ kind }) {
  setBack('#/hub/' + kind);
  const d = state.data.dept, sheet = (tab) => () => setUI({ rtab: tab });
  const transfer = () => { const c = makeCtx(state.data); if (c.teachers.length < 2) return setToast(t('Ajoutez d’abord le collègue dans Équipe.')); openModal(() => html`<${Transfer} ctx=${c} />`); };
  if (kind === 'fiche') return html`<div class="page tpage mepage"><${Head} title=${t('Fiche à imprimer')} />
    <p class="sub">${t('Toutes les fiches au même endroit. Choisissez, vérifiez, imprimez.')}</p>
    <${Group} title=${t('Fiches')}>
      <${Row} href="#/report/recap" onClick=${sheet('recap')} ic="file" title=${t('Fiche pédagogique (Censorat)')} sub=${t('Leçons, heures, TP, digitalisation, évaluations par classe')} />
      <${Row} href="#/report/bilan" onClick=${sheet('bilan')} ic="chart" title=${t('Bilan du département')} sub=${t('Le département sur la période, en une page')} />
      <${Row} href="#/report/sheet" onClick=${sheet('sheet')} ic="file" title=${t('Fiche d’inspection')} sub=${t('Pour un enseignant ou tout le département')} />
      <${Row} href="#/report/evals" onClick=${sheet('evals')} ic="evalcal" title=${t('Évaluations et assiduité')} sub=${t('Résultats par séquence, présence des élèves')} /><//>
    <${Group} title=${t('Présentation des fiches')}>
      <${Row} href="#/settings/header" ic="school" title=${t('En-tête des fiches')} sub=${t('Région, département, texte français et anglais, armoiries')} />
      <${Row} href="#/settings/tp" ic="flask" title=${t('Travaux pratiques sur les fiches')} sub=${d.noPr ? t('Retirés des fiches') : t('Comptés d’après la fiche de progression')} /><//>
    <a class="btn block apri" href="#/report/recap" onClick=${sheet('recap')}><${Icon} n="print" />${t('Imprimer la fiche du département')}</a></div>`;
  if (kind === 'reglages') return html`<div class="page tpage mepage"><${Head} title=${t('Réglages')} />
    <${Group} title=${t('Mon compte')}>
      <${Row} href="#/settings/profile" ic="user" title=${t('Mon profil')} sub=${t('Nom, téléphone WhatsApp, matricule, identifiant')} />
      <${Row} href="#/settings/password" ic="key" title=${t('Mot de passe')} sub=${t('Changer mon mot de passe, code de secours')} />
      <div class="mrow static"><span class="m-ic"><${Icon} n="globe" /></span><span class="grow"><b>${t('Langue')}</b></span><${Seg} options=${[{ id: 'fr', label: 'Français' }, { id: 'en', label: 'English' }]} value=${getLang()} onChange=${setLanguage} /></div>
      <div class="mrow static wrap"><span class="m-ic"><${Icon} n="moon" /></span><span class="grow"><b>${t('Thème')}</b></span><${Seg} options=${[{ id: 'light', label: t('Clair') }, { id: 'dark', label: t('Sombre') }, { id: 'auto', label: t('Auto') }]} value=${getTheme()} onChange=${setTheme} /></div><//>
    <${Group} title=${t('L’établissement et l’année')}>
      <${Row} href="#/settings/school" ic="school" title=${t('Établissement')} sub=${t('Nom, discipline, abréviation, système, année')} />
      <${Row} href="#/settings/terms" ic="calendar" title=${t('Trimestres')} sub=${t('Dates de début et de fin')} />
      <${Row} href="#/settings/evals" ic="evalcal" title=${t('Semaines d’évaluation (séquences)')} sub=${t('Les six séquences de l’année')} />
      <${Row} href="#/settings/calendar" ic="calendar" title=${t('Jours sans cours de l’établissement')} sub=${t('Vacances, jours fériés, fermetures')} />
      <${Row} href="#/settings/timing" ic="clock" title=${t('Durée des cours et pauses')} sub=${t('Heure de 60 ou 50 minutes, pauses de la journée')} /><//>
    <${Group} title=${t('Données')}>
      <button class="mrow" onClick=${() => syncNow()}><span class="m-ic"><${Icon} n="cloud" /></span><span class="grow"><b>${t('Synchronisation')}</b><small>${syncText()}</small></span><span class="sub">${t('Synchroniser')}</span></button><//>
    <button class="mrow out" onClick=${() => askLogout(logout)}><span class="m-ic"><${Icon} n="logout" /></span><span class="grow"><b>${t('Se déconnecter')}</b></span></button>
    <p class="sub" style="text-align:center;margin:10px 0 4px">Rekort · ${t('version')} ${APP_VERSION}</p></div>`;
  return html`<div class="page tpage mepage"><${Head} title=${t('Avancé')} />
    <p class="sub">${t('Utile de temps en temps. Rien n’a disparu : c’est seulement rangé ici.')}</p>
    <${Group} title=${t('Suivi')}>
      <${Row} href="#/today" ic="home" title=${t('Le département aujourd’hui')} sub=${t('Qui a saisi, ce qui reste à saisir, la ronde en classe')} />
      <${Row} href="#/classes" ic="layers" title=${t('Suivi des classes')} sub=${t('Heures et leçons faites, classe par classe')} />
      <${Row} href="#/progression" ic="target" title=${t('Fiches de progression : où en est-on ?')} sub=${t('Retard ou avance par classe, le calcul expliqué, la position dans la fiche')} />
      <${Row} href="#/stats" ic="chart" title=${t('Tableau de bord du département')} sub=${t('Les heures et les leçons semaine après semaine')} /><//>
    <${Group} title=${t('Mon travail')}>
      <${Row} href="#/mine" ic="calendar" title=${t('Ma semaine')} sub=${t('Mes cours jour par jour : saisir, modifier, déclarer un jour sans cours')} />
      <${Row} href="#/lessons" ic="list" title=${t('Tout mon journal')} sub=${t('Toutes mes saisies depuis la rentrée')} />
      <${Row} href="#/settings/reminders" ic="bell" title=${t('Rappel du soir')} sub=${t('Le téléphone vous rappelle de saisir vos cours')} /><//>
    <${Group} title=${t('Département')}>
      <${Row} href="#/settings/reasons" ic="list" title=${t('Motifs d’absence')} sub=${t('Lesquels retirent les heures dues, lesquels comptent comme absence')} />
      <${Row} href="#/settings/regul" ic="clock" title=${t('Heures hors application')} sub=${t('Heures et leçons faites avant Rekort')} />
      <${Row} href="#/settings/data" ic="download" title=${t('Sauvegarde et import')} sub=${t('Exporter, importer une sauvegarde, tableau Excel')} />
      <${Row} href="#/settings/newyear" ic="calendar" title=${t('Fin d’année scolaire')} sub=${t('Passer à l’année suivante sans rien perdre')} />
      <${Row} ic="swap" title=${t('Passer la main')} sub=${t('Transférer le rôle d’animateur à un collègue du département')} onClick=${transfer} /><//>
    <${Group} title=${t('Aide et appareil')}>
      <${Row} href="#/settings/device" ic="phone" title=${t('Cet appareil')} sub=${t('Installer Rekort sur l’écran d’accueil, effacer les données du téléphone')} />
      <${Row} href="#/settings/guide" ic="info" title=${t('Mode d’emploi pas à pas')} />
      <${Row} href="#/about" ic="info" title=${t('À propos de Rekort')} sub=${t('Ce qu’est Rekort, à quoi il sert')} />
      <${Row} href="#/privacy" ic="shield" title=${t('Politique de confidentialité')} sub=${t('Quelles données, où elles sont gardées, qui les voit')} /><//>
    <button class="linkbtn" style="align-self:center" onClick=${showMap}>${t('Où va chaque section ?')}</button></div>`;
}

/* ---------- Mode administrateur ---------- */

/** Fenêtre de modification d'une ligne : un champ par donnée, « Enregistrer », et parfois « Supprimer ». */
function EditSheet({ title, fields, onSave, onDelete, delLabel }) {
  const [v, setV] = useState(() => Object.fromEntries(fields.map(f => [f.k, f.value == null ? '' : String(f.value)])));
  const [err, setErr] = useState('');
  const go = (e) => { e.preventDefault(); setErr(''); const r = onSave(v); if (typeof r === 'string') return setErr(r); closeModal(); setToast(t('Enregistré ✓')); };
  return html`<${Modal} title=${title} onClose=${closeModal}><form class="stack" onSubmit=${go}>
    ${fields.map(f => html`<${Field} label=${f.label} hint=${f.hint}>${f.options
      ? html`<select class="input" value=${v[f.k]} onChange=${(e) => setV({ ...v, [f.k]: e.target.value })}>${f.options.map(([id, lab]) => html`<option value=${id}>${lab}</option>`)}</select>`
      : html`<input class="input" type=${f.type || 'text'} inputmode=${f.type === 'number' ? 'decimal' : f.type === 'tel' ? 'tel' : null} min=${f.type === 'number' ? '0' : null} step=${f.type === 'number' ? 'any' : null} value=${v[f.k]} onInput=${(e) => setV({ ...v, [f.k]: e.target.value })} />`}<//>`)}
    ${err ? html`<div class="err" role="alert">${err}</div>` : null}
    <button class="btn block">${t('Enregistrer')}</button>
    ${onDelete ? html`<button type="button" class="btn danger block" onClick=${() => confirmDialog({ title: delLabel, message: t('Cette ligne sera retirée.'), confirm: t('Supprimer'), danger: true, onConfirm: () => { onDelete(); setToast(t('Supprimé.')); } })}><${Icon} n="trash" />${delLabel}</button>` : null}</form><//>`;
}
const edit = (p) => openModal(() => html`<${EditSheet} ...${p} />`);
const n0 = (x) => (x === '' || x == null ? 0 : Math.max(0, +x || 0));

function tables(ctx) {
  const lang = getLang(), P = ctx.dept.period || 60, br = ctx.dept.breaks;
  const cn = (id) => (ctx.cls(id) || {}).name || '?';
  const tn = (id) => { const x = ctx.teacher(id); return x ? displayShort(x) || x.name : '?'; };
  const tOpts = ctx.teachers.map(x => [x.id, x.name]), cOpts = ctx.classes.map(c => [c.id, c.name]);
  const dOpts = [1, 2, 3, 4, 5, 6].map(d => [String(d), dayName(d % 7, lang)]);
  const endOf = (s) => normTime(s.en) || (s.st ? endFor(s.st, s.h, br, P) : '');
  const rawClass = (id) => state.data.classes.find(c => c.id === id) || ctx.cls(id);

  const slotFields = (s) => [{ k: 'd', label: t('Jour'), options: dOpts, value: s.d || 1 }, { k: 'c', label: t('Classe'), options: [['', t('Choisir la classe…')], ...cOpts], value: s.c || '' },
    { k: 'st', label: t('De (heure de début)'), type: 'time', value: s.st || '' }, { k: 'en', label: t('À (heure de fin)'), type: 'time', value: s.st ? endOf(s) : '' },
    { k: 'h', label: t('Durée (h)'), type: 'number', value: s.h || '', hint: t('Calculée toute seule quand le début et la fin sont remplis.') }];
  // comme dans l'emploi du temps d'un collègue : début changé = la durée reste ; fin changée = la durée est recalculée ; durée changée = la fin suit
  const slotFrom = (s, v) => {
    const st = normTime(v.st) || '', en = normTime(v.en) || '', h = n0(v.h), oldEn = s.st ? endOf(s) : '';
    let n = { ...s, d: +v.d || 1, c: v.c, h, st, en };
    if (st && en && en !== oldEn) n = { ...n, ...fixSlot(n, br, P) };
    else if (st) n.en = endFor(st, h, br, P);
    else n.en = '';
    return n;
  };
  const slotErr = (n) => (!n.c ? t('Choisissez la classe.') : !(n.h > 0) ? t('Indiquez la durée, ou les heures de début et de fin.') : '');

  const ens = {
    cols: [t('Nom complet'), t('Nom sur les fiches'), t('Téléphone'), t('H/sem')],
    rows: ctx.teachers.map(tc => ({ cells: [tc.name, displayShort(tc), tc.phone || '—', num1((tc.slots || []).reduce((s, x) => s + (+x.h || 0), 0))],
      open: () => edit({ title: tc.name, fields: [{ k: 'name', label: t('Nom complet'), value: tc.name }, { k: 'short', label: t('Nom sur les fiches'), value: displayShort(tc), hint: t('Le nom de famille, écrit dans la colonne « Enseignant(s) ».') }, { k: 'phone', label: t('Téléphone WhatsApp'), type: 'tel', value: tc.phone || '' }],
        onSave: (v) => { const name = v.name.trim(); if (!name) return t('Le nom ne peut pas être vide.');
          const short = v.short.trim().toUpperCase().slice(0, 14), patch = { name, phone: v.phone.trim() };
          if (short && short !== displayShort(tc)) Object.assign(patch, { short, shortSet: true }); else if (!tc.shortSet) patch.short = shortName(name);
          saveTeacher(tc.id, patch); } }) })),
    add: [t('Ajouter un collègue'), () => openModal(() => html`<${AddTeacher} />`)],
  };

  const slots = [];
  for (const tc of ctx.teachers) (tc.slots || []).forEach((s, i) => slots.push({ tc, s, i }));
  slots.sort((a, b) => (a.s.d - b.s.d) || String(a.s.st || '').localeCompare(String(b.s.st || '')) || tn(a.tc.id).localeCompare(tn(b.tc.id)));
  const edt = {
    cols: [t('Jour'), t('Heure'), t('Classe'), t('Enseignant')],
    rows: slots.map(({ tc, s, i }) => ({ cells: [dayName(s.d % 7, lang, true), s.st ? s.st + '–' + endOf(s) : num1(s.h) + ' h', cn(s.c), tn(tc.id)],
      open: () => edit({ title: t('Cours de {n}', { n: tc.name }), fields: slotFields(s),
        onSave: (v) => { const n = slotFrom(s, v), e = slotErr(n); if (e) return e; saveTeacher(tc.id, { slots: (tc.slots || []).map((x, j) => (j === i ? n : x)) }); },
        onDelete: () => saveTeacher(tc.id, { slots: (tc.slots || []).filter((_, j) => j !== i) }), delLabel: t('Supprimer ce cours') }) })),
    add: [t('Ajouter un cours'), () => edit({ title: t('Nouveau cours'), fields: [{ k: 'tid', label: t('Enseignant'), options: tOpts, value: (ctx.teachers[0] || {}).id }, ...slotFields({ d: 1, c: (ctx.classes[0] || {}).id || '', h: 1 })],
      onSave: (v) => { const tc = ctx.teacher(v.tid); if (!tc) return t('Choisissez l’enseignant.'); const n = slotFrom({ tm: '' }, v), e = slotErr(n); if (e) return e; saveTeacher(tc.id, { slots: [...(tc.slots || []), n] }); } })],
  };

  const cycOpts = [['1er', t('1er cycle')], ['2nd', t('2nd cycle')]];
  const classFields = (c) => [{ k: 'name', label: t('Nom de la classe'), value: c.name || '' }, { k: 'level', label: t('Niveau'), value: c.level || '', hint: t('Form 3 / 3e / Lower Sixth…') }, { k: 'cycle', label: t('Cycle'), options: cycOpts, value: c.cycle || '1er' }];
  const cla = {
    cols: [t('Classe'), t('Niveau'), t('Cycle')],
    rows: ctx.classes.map(c => ({ cells: [c.name, c.level || '—', c.cycle === '2nd' ? t('2nd cycle') : t('1er cycle')],
      open: () => edit({ title: c.name, fields: classFields(c), onSave: (v) => { if (!v.name.trim()) return t('Le nom ne peut pas être vide.'); const r = rawClass(c.id); saveClass({ ...r, name: v.name.trim(), level: v.level.trim(), cycle: v.cycle }); } }) })),
    add: [t('Nouvelle classe'), () => edit({ title: t('Nouvelle classe'), fields: classFields({}), onSave: (v) => { if (!v.name.trim()) return t('Le nom ne peut pas être vide.'); saveClass({ name: v.name.trim(), level: v.level.trim(), cycle: v.cycle }); } })],
  };

  const planFields = (a) => [{ k: 'th', label: t('Leçons de théorie'), type: 'number', value: a.th || '' }, { k: 'pr', label: t('Leçons de TP'), type: 'number', value: a.pr || '' },
    { k: 'hth', label: t('Heures de théorie'), type: 'number', value: a.hth || '' }, { k: 'hpr', label: t('Heures de TP'), type: 'number', value: a.hpr || '' }];
  const planSave = (a, tid, cid) => (v) => { const hth = n0(v.hth), hpr = n0(v.hpr);
    saveAssign({ teacherId: tid, classId: cid, th: n0(v.th), pr: n0(v.pr), fs: a.fs || 0, hth, hpr, hours: hth + hpr ? 0 : a.hours || 0, n0: a.n0 || 0 }); };
  const assigns = ctx.assign.slice().sort((a, b) => cn(a.classId).localeCompare(cn(b.classId)) || tn(a.teacherId).localeCompare(tn(b.teacherId)));
  const lec = {
    cols: [t('Classe'), t('Enseignant'), t('Leçons'), t('Heures')],
    rows: assigns.map(a => ({ cells: [cn(a.classId), tn(a.teacherId), String((+a.th || 0) + (+a.pr || 0)), num1((+a.hth || 0) + (+a.hpr || 0) || +a.hours || 0)],
      open: () => edit({ title: cn(a.classId) + ' · ' + tn(a.teacherId), fields: planFields(a), onSave: planSave(a, a.teacherId, a.classId) }) })),
    add: [t('Ajouter une classe à un collègue'), () => edit({ title: t('Leçons prévues'), fields: [{ k: 'tid', label: t('Enseignant'), options: tOpts, value: (ctx.teachers[0] || {}).id }, { k: 'cid', label: t('Classe'), options: cOpts, value: (ctx.classes[0] || {}).id }, ...planFields({})],
      onSave: (v) => { if (!v.tid || !v.cid) return t('Choisissez l’enseignant et la classe.'); const a = ctx.assign.find(x => x.teacherId === v.tid && x.classId === v.cid) || {}; planSave(a, v.tid, v.cid)(v); } })],
  };

  const eff = {
    cols: [t('Classe'), t('Filles'), t('Garçons'), t('Total')],
    rows: ctx.classes.map(c => { const e = c.effectif || {};
      return { cells: [c.name, String(e.girls || 0), String(e.boys || 0), String(e.total || 0)],
        open: () => edit({ title: t('Effectif de {c}', { c: c.name }), fields: [{ k: 'girls', label: t('Filles'), type: 'number', value: e.girls || '' }, { k: 'boys', label: t('Garçons'), type: 'number', value: e.boys || '' }, { k: 'total', label: t('Total'), type: 'number', value: e.total || '', hint: t('Rempli tout seul quand les filles et les garçons sont indiqués.') }],
          onSave: (v) => { const g = n0(v.girls), b = n0(v.boys), tot = g + b || n0(v.total); saveClass({ ...rawClass(c.id), effectif: { total: tot, girls: g, boys: b } }); } }) }; }),
  };

  const withRes = (viewData().entries || []).filter(e => !e.deleted && e.res && ctx.cls(e.classId))
    .sort((a, b) => cn(a.classId).localeCompare(cn(b.classId)) || (+a.seq || 0) - (+b.seq || 0) || tn(a.teacherId).localeCompare(tn(b.teacherId)));
  const T = (r, k) => (+r[k + 'f'] || 0) + (+r[k + 'g'] || 0);
  const RES = [['cf', t('Élèves de la classe · filles')], ['cg', t('Élèves de la classe · garçons')], ['pf', t('Ont composé · filles')], ['pg', t('Ont composé · garçons')], ['rf', t('Ont réussi (≥ 10/20) · filles')], ['rg', t('Ont réussi (≥ 10/20) · garçons')]];
  const res = {
    cols: [t('Classe'), t('Séq.'), t('Enseignant'), t('Ont composé'), t('≥ 10')],
    rows: withRes.map(e => ({ cells: [cn(e.classId), e.seq ? String(e.seq) : '—', tn(e.teacherId), String(T(e.res, 'p')), String(T(e.res, 'r'))],
      open: () => edit({ title: cn(e.classId) + (e.seq ? ' · ' + t('séquence {s}', { s: e.seq }) : ''), fields: RES.map(([k, label]) => ({ k, label, type: 'number', value: e.res[k] == null ? '' : e.res[k] })),
        onSave: (v) => { const r = Object.fromEntries(RES.map(([k]) => [k, v[k] === '' ? '' : n0(v[k])]).filter(([, x]) => x !== ''));
          if (!T(r, 'p')) return t('Indiquez combien d’élèves ont composé.');
          if (T(r, 'c') && T(r, 'p') > T(r, 'c')) return t('Plus d’élèves ont composé qu’il n’y en a dans la classe : vérifiez le tableau.');
          if (T(r, 'r') > T(r, 'p')) return t('Plus d’élèves ont réussi que d’élèves ont composé : vérifiez le tableau.');
          saveEntry({ ...e, res: r, eval: { ...(e.eval || {}), evaluated: T(r, 'p'), passed: T(r, 'r') } }); } }) })),
    link: [t('Saisir de nouveaux résultats'), '#/log'],
  };
  return { ens, edt, cla, lec, eff, res };
}

export function Admin() {
  const ctx = makeCtx(state.data), tab = ['ens', 'edt', 'cla', 'lec', 'eff', 'res'].includes(state.ui.atab) ? state.ui.atab : 'ens';
  const all = tables(ctx), T = all[tab];
  const tabs = [['ens', t('Enseignants')], ['edt', t('Emplois du temps')], ['cla', t('Classes')], ['lec', t('Leçons prévues')], ['eff', t('Effectifs')], ['res', t('Résultats')]];
  return html`<div class="page tpage adm">
    <div class="adm-tabs" role="tablist">${tabs.map(([id, label]) => html`<button role="tab" aria-selected=${tab === id} class=${tab === id ? 'on' : ''} onClick=${() => setUI({ atab: id })}>${label}</button>`)}</div>
    <p class="sub">${t('Touchez le crayon d’une ligne pour la modifier. Chaque changement part chez toute l’équipe à la synchronisation.')}</p>
    ${T.rows.length ? html`<div class="card adm-card"><div class="tbl-wrap"><table class="tbl adm-tbl"><thead><tr>${T.cols.map(c => html`<th scope="col">${c}</th>`)}<th scope="col"><span class="sr">${t('Modifier')}</span></th></tr></thead>
      <tbody>${T.rows.map(r => html`<tr>${r.cells.map(c => html`<td>${c}</td>`)}<td class="adm-ed"><button class="icon-btn" onClick=${r.open} aria-label=${t('Modifier cette ligne')}><${Icon} n="edit" size="18" /></button></td></tr>`)}</tbody></table></div></div>`
      : html`<div class="card"><p class="sub">${t('Rien pour l’instant dans ce tableau.')}</p></div>`}
    ${T.add ? html`<button class="btn soft block" onClick=${T.add[1]}><${Icon} n="plus" />${T.add[0]}</button>` : null}
    ${T.link ? html`<a class="btn soft block" href=${T.link[1]}><${Icon} n="plus" />${T.link[0]}</a>` : null}
  </div>`;
}
