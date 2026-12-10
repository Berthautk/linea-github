// Animateur : « Aujourd'hui » (le pouls du département en un coup d'œil) et l'onglet « Équipe ».
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Ring, Pace, Bar, num1 } from '../ui.js';
import { state, setUI, myId, me, setScope } from '../store.js';
import { stats, periodOf, coverTotals, activity, dueRange } from '../calc.js';
import { whereAmI, seqResults, cumulate, evalWeeks, termWeek } from '../progress.js';
import { fmt, mondayOf, addDays, minISO } from '../dates.js';
import { THRESHOLDS } from '../consts.js';
import { TodayCourses } from './teacher.js';
import { Setup } from './home.js';

const firstName = (n) => String(n || '').replace(/^(Mr?\.?|Mme|Mlle|Mrs|Miss)\s+/i, '').trim().split(/\s+/).pop();
const initial = (n) => String(n || '?').replace(/^(Mr?\.?|Mme|Mlle|Mrs|Miss)\s+/i, '').trim().slice(0, 1).toUpperCase();
const cname = (ctx, id) => (ctx.cls(id) || {}).name || id;
const classesOf = (ctx, tid) => [...new Set(ctx.assign.filter(a => a.teacherId === tid).map(a => a.classId))].filter(id => ctx.cls(id));
/** Le rythme le plus préoccupant d'un enseignant, toutes classes confondues. */
function worstPace(ctx, tid) {
  const ws = classesOf(ctx, tid).map(c => whereAmI(ctx, tid, c)).filter(w => w && w.status !== 'none');
  return ws.sort((a, b) => (b.status === 'late' ? b.gap : -1) - (a.status === 'late' ? a.gap : -1))[0] || null;
}

/** Dernière séquence qui a des résultats de remédiation : taux de réussite du département. */
function lastSuccess(ctx) {
  const R = seqResults(ctx); let best = 0;
  for (const c of Object.values(R)) for (const [s, r] of Object.entries(c)) if (r.remed && +s > best) best = +s;
  if (!best) return null;
  const c = cumulate(Object.values(R).map(x => x[best]).filter(r => r && r.remed));
  return c.rate == null ? null : { seq: best, rate: c.rate };
}

function Kpi({ ic, label, value, sub, thr, alt }) {
  const tone = value == null ? '' : value < thr ? 'bad' : value < thr + 10 ? 'warn' : 'ok';
  return html`<div class=${'kpi2 ' + tone}><div class="k-h"><${Icon} n=${ic} size="18" /><span>${label}</span></div><div class="k-b"><b>${value == null ? '—' : num1(value) + ' %'}</b>${value == null ? null : html`<${Ring} value=${value} tone=${tone} size=${46} label="" />`}</div><small>${value == null ? alt : sub}</small></div>`;
}

/** « À regarder » : les retards, les silences et les résultats qui manquent, du plus urgent au moins urgent. */
function watchList(ctx) {
  const out = [], me0 = myId();
  for (const tc of ctx.teachers) for (const cid of classesOf(ctx, tc.id)) {
    const w = whereAmI(ctx, tc.id, cid); if (w && w.status === 'late' && w.gap >= 2) out.push({ score: 10 + w.gap, ic: 'alert', tone: 'bad', href: '#/classes/' + cid + '/' + tc.id, text: html`<b>${tc.name}</b> · ${cname(ctx, cid)} : <em>${t('{n} leçons de retard', { n: w.gap })}</em>` });
  }
  const from = addDays(ctx.today, -7);
  for (const tc of ctx.teachers) {
    if (tc.id === me0 || !(tc.slots || []).length || !(dueRange(ctx, tc.id, from, ctx.today).due > 0)) continue;
    const A = activity(ctx, tc.id); if (A.since == null || A.since >= 6) out.push({ score: 8 + (A.since || 30) / 10, ic: 'clock', tone: 'warn', href: '#/settings/team/' + tc.id, text: A.since == null ? html`<b>${tc.name}</b> : ${t('aucune saisie depuis la rentrée')}` : html`<b>${tc.name}</b> ${t('n’a rien saisi depuis')} <em>${t('{n} jours', { n: A.since })}</em>` });
  }
  const ev = evalWeeks(ctx).filter(w => w.f && w.f <= ctx.today).pop();
  if (ev) {
    const R = seqResults(ctx), cls = [...new Set(ctx.assign.map(a => a.classId))].filter(id => ctx.cls(id)), got = cls.filter(c => R[c] && R[c][ev.seq] && R[c][ev.seq].remed).length;
    if (cls.length && got < cls.length) out.push({ score: 5, ic: 'chart', tone: 'warn', href: '#/report', onClick: () => setUI({ rtab: 'recap' }), text: html`${t('Séquence {s}', { s: ev.seq })} : <em>${t('{a} classes sur {b}', { a: got, b: cls.length })}</em> ${t('ont leurs résultats')}` });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Accueil de l'animateur. */
export function ApToday({ live, extras }) {
  const lang = getLang(), m = me(), p = periodOf(live, 'term'), C = coverTotals(live, p.ps, p.pe), S = stats(live, null, p.ps, p.pe), suc = lastSuccess(live), tw = termWeek(live, live.today);
  const watch = watchList(live), mon = mondayOf(live.today), sat = addDays(mon, 5);
  return html`<div class="page tpage cockpit">
    <div class="hello"><h1>${t('Bonjour')}${m ? ', ' + firstName(m.name) : ''}</h1><p class="sub cap"><${Icon} n="calendar" size="16" /> ${fmt(live.today, lang, { weekday: true })}${tw ? ' · ' + t('Trimestre {k}, semaine {w}', { k: tw.term, w: tw.week }) : ''}</p></div>
    <div class="kpis3"><${Kpi} ic="book" label=${t('Programme')} value=${C.planL ? C.rateL : null} thr=${THRESHOLDS.lessons} sub=${t('seuil : {s} %', { s: THRESHOLDS.lessons })} alt=${t('leçons prévues non renseignées')} />
      <${Kpi} ic="clock" label=${t('Heures')} value=${S.due ? S.rate : null} thr=${THRESHOLDS.hours} sub=${t('seuil : {s} %', { s: THRESHOLDS.hours })} alt=${t('emplois du temps à saisir')} />
      <${Kpi} ic="chart" label=${suc ? t('Réussite S{s}', { s: suc.seq }) : t('Réussite')} value=${suc ? suc.rate : null} thr=${THRESHOLDS.success} sub=${t('seuil : {s} %', { s: THRESHOLDS.success })} alt=${t('pas encore de remédiation')} /></div>
    <${Setup} ctx=${live} />
    ${watch.length ? html`<div class="tc-title out"><${Icon} n="eye" size="20" /><h2>${t('À regarder')}</h2><span class="sub">${watch.length}</span></div>
      <div class="tcard rows">${watch.slice(0, 5).map(x => html`<a class="wrow" href=${x.href} onClick=${x.onClick}><span class=${'w-ic ' + x.tone}><${Icon} n=${x.ic} size="18" /></span><span class="grow">${x.text}</span><${Icon} n="right" size="18" /></a>`)}</div>`
      : html`<div class="okbox big"><span class="ok-ic">✓</span><div><b>${t('Rien d’urgent dans le département.')}</b><p>${t('Aucun retard marquant, tout le monde saisit.')}</p></div></div>`}
    <${TodayCourses} live=${live} tid=${myId()} />
    <div class="tc-title out"><${Icon} n="users" size="20" /><h2>${t('L’équipe cette semaine')}</h2><span class="sub">${t('heures saisies / prévues')}</span></div>
    <div class="tcard rows">${live.teachers.map(tc => { const W = stats(live, tc.id, mon, minISO(live.today, sat)), w = worstPace(live, tc.id), cl = classesOf(live, tc.id);
      return html`<a class="wrow team" href=${'#/settings/team/' + tc.id}><span class="t-av">${initial(tc.name)}</span><span class="grow"><b>${tc.name}</b><small>${cl.map(c => cname(live, c)).join(', ') || t('aucune classe')}</small>
        ${W.due ? html`<span class="tbar"><${Bar} value=${Math.min(100, W.hours / W.due * 100)} /><small>${num1(W.hours)} / ${num1(W.due)} h</small></span>` : html`<small>${num1(W.hours)} h ${t('saisies')}</small>`}</span>${w ? html`<${Pace} w=${w} />` : null}</a>`; })}</div>
    <div class="shortcuts"><a class="sc teal" href="#/week"><${Icon} n="users" size="24" /><b>${t('Faire la ronde en classe')}</b><${Icon} n="right" size="18" /></a>
      <a class="sc apri" href="#/report" onClick=${() => setUI({ rtab: 'recap' })}><${Icon} n="file" size="24" /><b>${t('Préparer la fiche du Censorat')}</b><${Icon} n="right" size="18" /></a></div>
    <a class="tcard link-row" href="#/stats" onClick=${() => setScope('dept')}><${Icon} n="chart" size="20" /><b class="grow">${t('Tableau de bord complet du département')}</b><${Icon} n="right" size="20" /></a>
    ${extras}
  </div>`;
}

/** Onglet « Équipe » de l'animateur. */
export function TeamTab({ live }) {
  const [q, setQ] = useState(''), p = periodOf(live, 'term');
  const list = live.teachers.filter(tc => !q || (tc.name + ' ' + classesOf(live, tc.id).map(c => cname(live, c)).join(' ')).toLowerCase().includes(q.toLowerCase()));
  return html`<div class="page tpage">
    <div class="search"><${Icon} n="eye2" size="18" /><input class="input" type="search" placeholder=${t('Rechercher un collègue (nom, classe…)')} value=${q} onInput=${(e) => setQ(e.target.value)} aria-label=${t('Rechercher un collègue')} /></div>
    ${list.map(tc => { const C = coverTotals(live, p.ps, p.pe, tc.id), A = activity(live, tc.id), w = worstPace(live, tc.id);
      return html`<a class="ccard" href=${'#/settings/team/' + tc.id}><div class="cc-top"><span class="t-av big">${initial(tc.name)}</span><div class="grow"><b class="cc-name">${tc.name}${tc.id === myId() ? ' (' + t('moi') + ')' : ''}</b><span class="sub">${classesOf(live, tc.id).map(c => cname(live, c)).join(', ') || t('aucune classe attribuée')}</span></div>${w ? html`<${Pace} w=${w} />` : null}</div>
        <div class="cc-lines row"><span><${Icon} n="book" size="16" /><b>${C.planL ? num1(C.rateL) + ' %' : '—'}</b> ${t('du programme ce trimestre')}</span><span><${Icon} n="calendar" size="16" />${A.last ? (A.since === 0 ? t('Dernière saisie : aujourd’hui') : t('Dernière saisie : il y a {n} j', { n: A.since })) : t('Aucune saisie')}</span></div></a>`; })}
    <div class="shortcuts"><a class="sc teal" href="#/week"><${Icon} n="users" size="24" /><b>${t('Faire la ronde en classe')}</b><${Icon} n="right" size="18" /></a>
      <a class="sc apri" href="#/settings/team"><${Icon} n="plus" size="24" /><b>${t('Ajouter un collègue, identifiants')}</b><${Icon} n="right" size="18" /></a></div>
  </div>`;
}
