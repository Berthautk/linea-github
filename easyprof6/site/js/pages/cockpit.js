// Animateur : « Aujourd'hui » (le pouls du département en un coup d'œil) et l'onglet « Équipe ».
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Ring, Pace, Bar, num1 } from '../ui.js';
import { state, setUI, myId, me, setScope } from '../store.js';
import { stats, periodOf, coverTotals, activity, dueRange, gapReport } from '../calc.js';
import { whereAmI, seqResults, cumulate, evalWeeks, termWeek } from '../progress.js';
import { fmt, mondayOf, addDays, minISO, dayName, normTime, endFor } from '../dates.js';
import { openModal } from '../ui.js';
import { AddTeacher } from './team.js';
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
    if (cls.length && got < cls.length) out.push({ score: 5, ic: 'chart', tone: 'warn', href: '#/report/recap', onClick: () => setUI({ rtab: 'recap' }), text: html`${t('Séquence {s}', { s: ev.seq })} : <em>${got > 1 ? t('{a} classes sur {b}', { a: got, b: cls.length }) : t('{a} classe sur {b}', { a: got, b: cls.length })}</em> ${t('ont leurs résultats')}` });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Accueil de l'animateur. */
export function ApToday({ live, extras }) {
  const lang = getLang(), p = periodOf(live, 'term'), C = coverTotals(live, p.ps, p.pe), suc = lastSuccess(live), tw = termWeek(live, live.today);
  const watch = watchList(live), mon = mondayOf(live.today), sat = addDays(mon, 5);
  const miss = gapReport(live, myId()).missing.filter(x => x.iso >= addDays(live.today, -13) && x.iso < live.today);
  if (miss.length) watch.unshift({ score: 99, ic: 'calendar', tone: 'bad', href: '#/mine', text: html`<b>${t('Vous')}</b> : <em>${miss.length > 1 ? t('{n} de vos cours ne sont pas saisis', { n: miss.length }) : t('1 de vos cours n’est pas saisi')}</em>` });
  return html`<div class="page tpage cockpit">
    <p class="sub cap dateline"><${Icon} n="calendar" size="16" /> ${fmt(live.today, lang, { weekday: true, noYear: true })}${tw ? ' · ' + t('Trimestre {k}, semaine {w}', { k: tw.term, w: tw.week }) : ''}</p>
    <div class="kpis3"><${Kpi} ic="book" label=${t('Programme')} value=${C.planL ? C.rateL : null} thr=${THRESHOLDS.lessons} sub=${t('(Seuil : {s} %)', { s: THRESHOLDS.lessons })} alt=${t('leçons prévues non renseignées')} />
      <${Kpi} ic="clock" label=${t('Heures')} value=${C.planH ? C.rateH : null} thr=${THRESHOLDS.hours} sub=${t('(Seuil : {s} %)', { s: THRESHOLDS.hours })} alt=${t('emplois du temps à saisir')} />
      <${Kpi} ic="chart" label=${suc ? t('Réussite S{s}', { s: suc.seq }) : t('Réussite')} value=${suc ? suc.rate : null} thr=${THRESHOLDS.success} sub=${t('(Seuil : {s} %)', { s: THRESHOLDS.success })} alt=${t('pas encore de remédiation')} /></div>
    <p class="kpi-note">${t('{p} · prévu à ce jour · mêmes chiffres que les fiches', { p: p.term ? t(TERM[p.term] || p.term) : '' })}</p>
    <div class="tcard rows titled"><div class="tc-title"><${Icon} n="eye" size="20" /><h2>${t('À regarder')}</h2></div>
      ${watch.length ? watch.slice(0, 5).map(x => html`<a class="wrow" href=${x.href} onClick=${x.onClick}><span class=${'w-ic ' + x.tone}><${Icon} n=${x.ic} size="18" /></span><span class="grow">${x.text}</span><${Icon} n="right" size="18" /></a>`)
        : html`<div class="wrow"><span class="w-ic ok"><${Icon} n="check" size="18" /></span><span class="grow">${t('Rien d’urgent : aucun retard marquant, tout le monde saisit.')}</span></div>`}</div>
    <${TodayCourses} live=${live} tid=${myId()} />
    <div class="tcard rows titled"><div class="tc-title"><${Icon} n="users" size="20" /><h2>${t('L’équipe cette semaine')}</h2><span class="sub">${t('Périodes saisies / prévues')}</span></div>
      ${live.teachers.map(tc => { const W = stats(live, tc.id, mon, minISO(live.today, sat)), w = worstPace(live, tc.id), cl = classesOf(live, tc.id), A = activity(live, tc.id), idle = tc.id !== myId() && A.since != null && A.since >= 6;
      return html`<a class="wrow team" href=${'#/settings/team/' + tc.id}><span class="t-av">${initial(tc.name)}</span><span class="tm-n"><b>${tc.name}</b><small>${cl.map(c => cname(live, c)).join(', ') || t('aucune classe')}</small></span>
        <span class="tbar">${W.due ? html`<${Bar} value=${Math.min(100, W.hours / W.due * 100)} /><small>${num1(W.hours)} / ${num1(W.due)}</small>` : html`<small>${num1(W.hours)} h</small>`}</span>${idle ? html`<span class="pace bad"><${Icon} n="calendar" size="14" />${t('Inactif ({n} j)', { n: A.since })}</span>` : w ? shortPace(w) : html`<span></span>`}</a>`; })}</div>
    <div class="tcard titled"><div class="tc-title"><${Icon} n="bolt" size="20" /><h2>${t('Raccourcis')}</h2></div>
      <div class="shortcuts"><a class="sc teal" href="#/week"><${Icon} n="users" size="24" /><b>${t('Faire la ronde en classe')}</b><${Icon} n="right" size="18" /></a>
      <a class="sc apri" href="#/report/recap" onClick=${() => setUI({ rtab: 'recap' })}><${Icon} n="file" size="24" /><b>${t('Préparer la fiche du Censorat')}</b><${Icon} n="right" size="18" /></a></div></div>
    <a class="tcard link-row" href="#/stats" onClick=${() => setScope('dept')}><${Icon} n="chart" size="20" /><b class="grow">${t('Tableau de bord complet du département')}</b><${Icon} n="right" size="20" /></a>
    ${extras}
    <${Setup} ctx=${live} />
  </div>`;
}
/** Pastille courte pour la ligne d'équipe (la place manque sur téléphone). */
function shortPace(w) {
  if (w.status === 'late') return html`<span class="pace bad">− ${w.gap > 1 ? t('{n} leçons', { n: w.gap }) : t('1 leçon')}</span>`;
  if (w.status === 'ahead') return html`<span class="pace info">+ ${w.gap > 1 ? t('{n} leçons', { n: w.gap }) : t('1 leçon')}</span>`;
  if (w.status === 'none') return html`<span></span>`;
  return html`<span class="pace ok">✓ ${t('À jour')}</span>`;
}
const TERM = { T1: '1er trimestre', T2: '2e trimestre', T3: '3e trimestre' };

/** Onglet « Équipe » de l'animateur (maquette 13.5) : ajouter, la liste des enseignants, l'emploi du temps de celui qu'on touche. */
export function TeamTab({ live }) {
  const lang = getLang(), [q, setQ] = useState(''), [sel, setSel] = useState(null), from = addDays(live.today, -6);
  const list = live.teachers.filter(tc => !q || (tc.name + ' ' + classesOf(live, tc.id).map(c => cname(live, c)).join(' ')).toLowerCase().includes(q.toLowerCase()));
  const hw = (tc) => num1((tc.slots || []).reduce((s, sl) => s + (+sl.h || 0), 0));
  const idleOf = (tc) => (tc.slots || []).some(sl => +sl.h > 0) && dueRange(live, tc.id, from, live.today).due > 0 && !(live.byTeacher[tc.id] || []).some(e => e.date >= from && e.date <= live.today);
  const cur = live.teacher(sel) || list.find(idleOf) || list[0];
  const slots = cur ? (cur.slots || []).filter(sl => +sl.h > 0).slice().sort((a, b) => ((+a.d || 7) - (+b.d || 7)) || String(a.st || '').localeCompare(String(b.st || ''))) : [];
  const P = live.dept.period || 60, br = live.dept.breaks;
  return html`<div class="page tpage st-team">
    <button class="btn block st-add" onClick=${() => openModal(() => html`<${AddTeacher} />`)}><${Icon} n="plus" size="20" />${t('Ajouter un collègue')}</button>
    ${live.teachers.length > 6 ? html`<div class="search"><${Icon} n="eye2" size="18" /><input class="input" type="search" placeholder=${t('Rechercher un collègue (nom, classe…)')} value=${q} onInput=${(e) => setQ(e.target.value)} aria-label=${t('Rechercher un collègue')} /></div>` : null}
    <section class="st-today"><h2 class="st-t">${t('Enseignants du département ({n})', { n: live.teachers.length })}</h2>
    ${list.map((tc, i) => { const A = activity(live, tc.id), idle = idleOf(tc), on = cur && cur.id === tc.id;
      const seen = !A.last ? t('Aucune saisie') : A.since === 0 ? t('Saisi aujourd’hui') : A.since === 1 ? t('Saisi hier') : idle ? t('Rien saisi cette semaine') : t('Saisi il y a {n} j', { n: A.since });
      const tone = idle || !A.last ? 'warn' : A.since <= 1 ? 'ok' : '';
      return html`<article class=${'st-mem' + (idle ? ' warn' : '') + (on ? ' on' : '')}><button class="st-mem-b" onClick=${() => setSel(tc.id)} aria-pressed=${on}><span class=${'st-av ' + (idle ? 'warn' : i % 2 ? 'sc' : 'pc')}>${initial(tc.name)}</span>
        <span class="grow"><b>${tc.name}${tc.id === myId() ? ' (' + t('moi') + ')' : ''}</b><span class="st-mem-c">${classesOf(live, tc.id).map(c => cname(live, c)).join(', ') || t('aucune classe attribuée')}</span>
        <small class=${'num ' + tone}>${t('{h} h/sem', { h: hw(tc) })} · ${seen}</small></span></button>
        <a class="st-chev" href=${'#/settings/team/' + tc.id} aria-label=${t('Ouvrir la fiche de {n}', { n: tc.name })}><${Icon} n="right" size="22" /></a></article>`; })}</section>
    ${cur ? html`<section class="st-tt"><div class="st-sh"><h2 class="st-t">${t('Emploi du temps · {n}', { n: cur.name })}</h2><span class="tab">${t('{h} h', { h: hw(cur) })}</span></div>
      ${slots.length ? slots.map(sl => { const st = normTime(sl.st), en = normTime(sl.en) || (st ? endFor(st, sl.h, br, P) : '');
        return html`<div class="st-slot"><span class="num">${dayName((+sl.d || 0) % 7, lang)} · ${cname(live, sl.c)}${st ? ' · ' + st + ' → ' + en : ''}</span><b class="num">${num1(+sl.h)} h</b></div>`; })
        : html`<p class="sub">${t('Pas encore d’emploi du temps.')}</p>`}
      <a class="btn soft block" href=${'#/settings/team/' + cur.id}><${Icon} n="edit" size="18" />${t('Modifier l’emploi du temps')}</a></section>` : null}
    <a class="hod-adv" href="#/week">${t('Faire la ronde en classe')}</a>
  </div>`;
}
