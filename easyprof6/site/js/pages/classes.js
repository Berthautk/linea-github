// Onglet « Classes » : une carte par classe, puis la page d'une classe (progression, journal, résultats, programme).
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Ring, Pace, Seg, num1 } from '../ui.js';
import { state, setUI, isAP, apView, myId } from '../store.js';
import { whereAmI, levelOfName, planOf, doneOf, seqResults, cumulate, evalWeeks } from '../progress.js';
import { typeOf } from '../consts.js';
import { fmt, mondayOf, addDays } from '../dates.js';
import { entryText } from './teacher.js';
import { openQuickLog } from './saisir.js';

const LEVEL_FR = { 'form 1': 'Form 1', 'form 2': 'Form 2', 'form 3': 'Form 3', 'form 4': 'Form 4', 'form 5': 'Form 5', 'lower sixth': 'Lower Sixth', 'upper sixth': 'Upper Sixth' };
const eff = (c) => { const e = (c && c.effectif) || {}; return { total: +e.total || 0, f: +e.girls || 0, g: +e.boys || 0 }; };
const effText = (c) => { const e = eff(c); return e.total ? t('{n} élèves', { n: e.total }) + (e.f || e.g ? ' (' + t('F : {f} · G : {g}', { f: e.f, g: e.g }) + ')' : '') : t('Effectif non renseigné'); };
const lab = (x) => (x ? (x.branch ? x.branch + ' · ' : '') + x.n : '—');
const tone = (w) => (!w ? '' : w.status === 'late' ? 'bad' : w.status === 'ahead' ? 'info' : w.status === 'ok' ? 'ok' : '');

/** Les couples (classe, enseignant) visibles : les miens, ou tout le département pour l'animateur. */
function pairs(ctx, all) {
  const me = myId(), seen = new Set(), out = [];
  for (const a of ctx.assign) {
    if (!ctx.cls(a.classId) || (!all && a.teacherId !== me)) continue;
    const k = a.classId + '|' + a.teacherId; if (seen.has(k)) continue; seen.add(k); out.push({ classId: a.classId, tid: a.teacherId });
  }
  if (!all) for (const sl of ((ctx.teacher(me) || {}).slots || [])) if (ctx.cls(sl.c) && !out.some(p => p.classId === sl.c)) out.push({ classId: sl.c, tid: me });
  return out.sort((x, y) => { const a = (ctx.cls(x.classId) || {}).name || '', b = (ctx.cls(y.classId) || {}).name || ''; return a < b ? -1 : a > b ? 1 : 0; });
}

function ClassCard({ ctx, p, all }) {
  const c = ctx.cls(p.classId), w = whereAmI(ctx, p.tid, p.classId), tc = ctx.teacher(p.tid);
  const pctDone = w && w.total ? (w.done / w.total) * 100 : 0;
  return html`<a class="ccard" href=${'#/classes/' + p.classId + '/' + p.tid}>
    <div class="cc-top"><span class="cc-ic"><${Icon} n="book" /></span><div class="grow"><b class="cc-name">${c.name}</b><span class="sub">${all && tc ? tc.name + ' · ' : ''}${effText(c)}</span></div>
      ${w ? html`<${Ring} value=${pctDone} tone=${tone(w)} label=${Math.round(pctDone) + '%'} />` : null}</div>
    ${w ? html`<div class="cc-lines"><span><${Icon} n="book" size="16" />${t('{d} leçons terminées sur {n}', { d: w.done, n: w.total })}</span>
      ${w.expected ? html`<span><${Icon} n="target" size="16" />${t('Attendue à ce jour : leçon {n}', { n: lab(w.expected) })}</span>` : null}</div>
      <div class="cc-foot"><${Pace} w=${w} /><${Icon} n="right" size="20" /></div>`
      : html`<div class="cc-foot"><span class="sub">${t('Aucune fiche de progression attribuée pour cette classe.')}</span><${Icon} n="right" size="20" /></div>`}</a>`;
}

/** Onglet « Classes ». */
export function ClassesList({ ctx }) {
  const ap = apView(), all = ap && state.ui.call === 'all', list = pairs(ctx, all), mineN = pairs(ctx, false).length;
  return html`<div class="page tpage">
    ${ap ? html`<div class="scope-big sm"><${Seg} full options=${[{ id: 'mine', label: t('Mes classes ({n})', { n: mineN }) }, { id: 'all', label: t('Toutes ({n})', { n: pairs(ctx, true).length }) }]} value=${all ? 'all' : 'mine'} onChange=${(v) => setUI({ call: v })} /></div>` : null}
    ${list.length ? list.map(p => html`<${ClassCard} ctx=${ctx} p=${p} all=${all} />`)
      : html`<div class="emptyx"><div class="em-ic"><${Icon} n="book" size="40" /></div><b>${ap && !all ? t('Vous n’avez pas encore de classe à vous.') : t('Votre animateur ne vous a pas encore attribué de classe.')}</b>
        <p class="sub">${ap ? t('Attribuez les classes dans Réglages › Classes et leçons prévues.') : t('Dès qu’une classe vous sera attribuée, sa progression s’affichera ici.')}</p>
        ${ap ? html`<a class="btn" href="#/settings/classes">${t('Attribuer les classes')}</a>` : null}</div>`}
  </div>`;
}

/** Frise des 10 dernières semaines : leçons attendues (cumul) et terminées (cumul). */
function Weeks({ ctx, plan, d }) {
  const end = mondayOf(ctx.today), weeks = [], ev = evalWeeks(ctx);
  for (let k = 9; k >= 0; k--) weeks.push(addDays(end, -7 * k));
  const doneDates = [...d.done].map(n => d.last[n]).filter(Boolean);
  const rows = weeks.map(w => { const e = addDays(w, 6); return { w, exp: plan.filter(x => x.date && x.date <= e).length, done: doneDates.filter(x => x <= e).length, ev: ev.find(x => x.f && x.f <= e && (x.t || x.f) >= w) }; });
  const max = Math.max(1, ...rows.map(r => Math.max(r.exp, r.done)));
  return html`<div class="card"><div class="card-h"><h3>${t('Progression semaine par semaine')}</h3><div class="legend"><span><i style="background:var(--chart-plan)"></i>${t('attendues')}</span><span><i style="background:var(--teal)"></i>${t('terminées')}</span></div></div>
    <div class="wbars">${rows.map(r => html`<div class=${'wb' + (r.w === end ? ' now' : '')} title=${fmt(r.w, getLang(), { noYear: true }) + ' : ' + r.done + ' / ' + r.exp}>
      <span class="wb-ev">${r.ev ? 'S' + r.ev.seq : ''}</span><div class="wb-col"><i class="p" style=${{ height: (r.exp / max * 100) + '%' }}></i><i class="d" style=${{ height: (r.done / max * 100) + '%' }}></i></div><span class="wb-l">${fmt(r.w, getLang(), { noYear: true }).replace(/\s\S+$/, '')}</span></div>`)}</div>
    ${rows.some(r => r.ev) ? html`<p class="sub">${t('S1, S2… : semaines d’évaluation (séquences).')}</p>` : null}</div>`;
}

function Journal({ ctx, tid, classId }) {
  const lang = getLang(), mine = tid === myId();
  const es = (ctx.byTeacher[tid] || []).filter(e => e.classId === classId && e.type !== 'absence').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.u || 0) - (a.u || 0)));
  if (!es.length) return html`<p class="sub" style="padding:8px 4px">${t('Aucun cours saisi dans cette classe pour le moment.')}</p>`;
  const groups = []; for (const e of es) { const w = mondayOf(e.date), g = groups[groups.length - 1]; if (g && g.w === w) g.es.push(e); else groups.push({ w, es: [e] }); }
  return html`${groups.map(g => html`<div class="jgroup"><div class="jg-h">${t('Semaine du {a} au {b}', { a: fmt(g.w, lang, { noYear: true }), b: fmt(addDays(g.w, 5), lang, { noYear: true }) })}</div>
    ${g.es.map(e => html`<button class="jrow" disabled=${!mine} onClick=${() => mine && openQuickLog(ctx, tid, { entry: e })}><span class="jd cap">${fmt(e.date, lang, { weekday: true, noYear: true })}</span><span class="grow">${e.type === 'lesson' ? t('Leçon {n}', { n: e.n }) + (e.title ? ' · ' + e.title : '') + ' · ' + (Math.round((+e.minutes || 0) / 60) > 1 ? t('{n} périodes', { n: Math.round(e.minutes / 60) }) : t('1 période')) : entryText(ctx, e)}</span>
      ${e.type === 'lesson' ? html`<span class=${'pace ' + (e.done === false ? 'warn' : 'ok')}>${e.done === false ? t('En cours') : t('Terminée')}</span>` : html`<span class="pace none">${typeOf(e.type).icon}</span>`}${mine ? html`<${Icon} n="right" size="18" />` : null}</button>`)}</div>`)}`;
}

function Results({ ctx, classId }) {
  const R = seqResults(ctx)[classId] || {};
  const row = (label, r) => html`<tr><th>${label}</th><td>${r ? r.pf : '—'}</td><td>${r && r.remed ? r.rf : '—'}</td><td>${r ? r.pg : '—'}</td><td>${r && r.remed ? r.rg : '—'}</td><td>${r ? r.pf + r.pg : '—'}</td><td>${r && r.remed ? r.rf + r.rg : '—'}</td><td class="b">${r && r.remed && (r.pf + r.pg) ? num1((r.rf + r.rg) / (r.pf + r.pg) * 100) + ' %' : '—'}</td></tr>`;
  const term = (k) => { const list = [R[2 * k - 1], R[2 * k]].filter(Boolean); if (!list.length) return null; const c = cumulate(list); return { pf: c.pf, pg: c.pg, rf: c.rf, rg: c.rg, remed: c.remed > 0 }; };
  return html`<div class="tscroll"><table class="rtab"><thead><tr><th rowspan="2">${t('Séq.')}</th><th colspan="2">${t('Filles')}</th><th colspan="2">${t('Garçons')}</th><th colspan="3">${t('Total')}</th></tr>
    <tr><th>${t('Comp.')}</th><th>${t('Réuss.')}</th><th>${t('Comp.')}</th><th>${t('Réuss.')}</th><th>${t('Comp.')}</th><th>${t('Réuss.')}</th><th>${t('Taux')}</th></tr></thead>
    <tbody>${[1, 2, 3, 4, 5, 6].map(s => row(String(s), R[s]))}</tbody>
    <tbody class="cum">${[1, 2, 3].map(k => row(t('T{k} (S{a}–S{b})', { k, a: 2 * k - 1, b: 2 * k }), term(k)))}</tbody></table></div>
    <p class="sub">${t('« Comp. » : ont composé · « Réuss. » : ont réussi (≥ 10/20), saisis le jour de la remédiation. Une case vide (—) : rien n’est encore saisi.')}</p>`;
}

function Programme({ ctx, plan, d }) {
  const lang = getLang();
  if (!plan.length) return html`<p class="sub" style="padding:8px 4px">${t('Aucune fiche de progression attribuée pour cette classe.')}</p>`;
  return html`<div class="tscroll"><table class="ptab"><thead><tr><th>${t('N°')}</th><th>${t('Leçon')}</th><th>${t('Prévue')}</th><th>${t('Faite le')}</th><th>${t('État')}</th></tr></thead>
    <tbody>${plan.map(x => { const done = d.done.has(x.n), cur = d.inProgress === x.n;
      return html`<tr class=${cur ? 'cur' : ''}><td>${x.n}</td><td>${x.branch ? html`<small>${x.branch}</small> ` : null}${x.t}</td><td>${x.date ? fmt(x.date, lang, { noYear: true }) : x.code || '—'}</td><td>${done ? fmt(d.last[x.n], lang, { noYear: true }) : '—'}</td>
        <td>${done ? html`<span class="st ok" title=${t('Terminée')}>✓</span>` : cur ? html`<span class="st warn" title=${t('En cours')}>…</span>` : html`<span class="st" title=${t('Pas encore faite')}>○</span>`}</td></tr>`; })}</tbody></table></div>
    <p class="sub">✓ ${t('Terminée')} · … ${t('En cours')} · ○ ${t('Pas encore faite')}</p>`;
}

/** Page d'une classe pour un enseignant. */
export function ClassPage({ ctx, classId, tid }) {
  const lang = getLang(), c = ctx.cls(classId); tid = tid || myId();
  const [tab, setTab] = useState('journal');
  if (!c) return html`<div class="page"><a class="btn soft" href="#/classes">${t('Retour aux classes')}</a></div>`;
  const tc = ctx.teacher(tid), a = ctx.assign.find(x => x.teacherId === tid && x.classId === classId), w = whereAmI(ctx, tid, classId);
  const plan = planOf(ctx, a, c).filter(x => x.k === 'l'), d = doneOf(ctx, tid, classId), e = eff(c);
  const lvl = (a && a.level) || '', start = a && a.start;
  return html`<div class="page tpage">
    <div class="cp-h"><a class="icon-btn" href="#/classes" aria-label=${t('Retour')}><${Icon} n="left" /></a><div class="grow"><h1>${c.name}</h1>
      <p class="sub">${tc ? tc.name : ''}${e.total ? ' · ' + t('{n} élèves', { n: e.total }) + (e.f || e.g ? ' (' + t('F : {f} · G : {g}', { f: e.f, g: e.g }) + ')' : '') : ''}</p></div></div>
    ${plan.length ? html`<div class="infobox left"><${Icon} n="book" size="18" /> ${t('Fiche de progression')} : <b>${LEVEL_FR[lvl] || LEVEL_FR[levelOfName(c.name)] || c.name}</b> · ${t('{n} leçons', { n: plan.length })}${start ? ' · ' + t('début le {d}', { d: fmt(start, lang) }) : ''}</div>` : null}
    ${w ? html`<div class="cp-hero"><div class="grow"><div class="cp-big">${t('{d} sur {n}', { d: w.done, n: w.total })}</div><div class="sub">${t('leçons terminées')}</div>
        <p>${w.expected ? t('Attendue à ce jour : leçon {n}', { n: lab(w.expected) }) : t('Pas encore de leçon attendue à cette date.')}${w.current ? ' · ' + t('en cours : leçon {n}', { n: lab(w.current) }) : ''}</p><${Pace} w=${w} /></div>
        <${Ring} value=${w.total ? w.done / w.total * 100 : 0} tone=${tone(w)} size=${84} /></div>
      <${Weeks} ctx=${ctx} plan=${plan} d=${d} />` : null}
    <div class="scope-big sm"><${Seg} full options=${[{ id: 'journal', label: t('Journal') }, { id: 'res', label: t('Résultats') }, { id: 'prog', label: t('Programme') }]} value=${tab} onChange=${setTab} /></div>
    <div class="card">${tab === 'journal' ? html`<${Journal} ctx=${ctx} tid=${tid} classId=${classId} />` : tab === 'res' ? html`<${Results} ctx=${ctx} classId=${classId} />` : html`<${Programme} ctx=${ctx} plan=${plan} d=${d} />`}</div>
    ${tid === myId() && !state.ui.year ? html`<button class="btn accent block big sticky-cta" onClick=${() => openQuickLog(ctx, tid, { classId, date: ctx.today })}><${Icon} n="plus" />${t('Saisir pour cette classe')}</button>` : null}
  </div>`;
}
