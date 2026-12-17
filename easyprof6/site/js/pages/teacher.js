// Écrans simplifiés de l'enseignant : Accueil (mes cours d'aujourd'hui, où j'en suis) et « Mes cours » (semaine par semaine).
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { num1, Bar, Pace } from '../ui.js';
import { todaySlots, stats, periodOf, coverTotals, gapReport } from '../calc.js';
import { state, myId, me, setToast, isAP } from '../store.js';
import { saveEntry, deleteEntry } from '../actions.js';
import { openAbsence, openDayOff } from '../widgets.js';
import { typeOf, reasonOf } from '../consts.js';
import { addDays, mondayOf, fmt, endFor } from '../dates.js';
import { whereAmI, evalWeekOf, suggestLesson, termWeek } from '../progress.js';
import { Onboarding, onboardDone } from './onboard.js';
import { openQuickLog } from './saisir.js';
import { record, askDone } from './week.js';

const firstName = (n) => String(n || '').replace(/^(Mr?\.?|Mme|Mlle|Mrs|Miss)\s+/i, '').trim().split(/\s+/).pop();
const cname = (ctx, id) => (ctx.cls(id) || {}).name || id;

/** Résumé d'une séance enregistrée, en mots simples. */
export function entryText(ctx, e) {
  const ty = typeOf(e.type), per = Math.max(1, Math.round((+e.minutes || 0) / 60)), P = per > 1 ? t('{n} périodes', { n: per }) : t('1 période');
  if (e.type === 'lesson') return t('Leçon {n}', { n: e.n }) + (e.title ? ' · ' + e.title : '') + ' · ' + P + ' · ' + (e.done === false ? t('en cours') : t('terminée'));
  if (e.type === 'practical' || e.type === 'further') return t(ty.fr) + ' ' + (e.n != null ? e.n : '') + (e.title ? ' · ' + e.title : '') + ' · ' + P;
  if (e.type === 'assessment' || e.type === 'correction') { const r = e.res || {}, comp = (+r.pf || 0) + (+r.pg || 0) || +r.pt || 0, pass = (+r.rf || 0) + (+r.rg || 0) || +r.rt || 0;
    return t(ty.fr) + (e.seq ? ' · ' + t('séquence {s}', { s: e.seq }) : '') + (e.type === 'correction' && comp ? ' · ' + t('{p} ont réussi sur {c}', { p: pass, c: comp }) : comp ? ' · ' + t('{c} ont composé', { c: comp }) : '') + ' · ' + P; }
  return t(ty.fr) + (e.title ? ' · ' + e.title : '') + ' · ' + P;
}
const icon = (e) => (e.type === 'lesson' ? (e.done === false ? '½' : '✓') : typeOf(e.type).icon);

/** Met tous les cours de la semaine (jusqu'à aujourd'hui) non saisis en « Évaluation » de la séquence. */
function markWeekAsEval(ctx, tid, w) {
  const mon = mondayOf(ctx.today); let n = 0;
  for (let k = 0; k < 6; k++) {
    const iso = addDays(mon, k); if (iso > ctx.today || iso < w.f || iso > (w.t || w.f)) continue;
    for (const r of todaySlots(ctx, tid, iso).rows) {
      if (r.done || r.absent) continue;
      const st = r.st || '07:30'; saveEntry({ teacherId: tid, type: 'assessment', classId: r.c, date: iso, start: st, end: r.en || endFor(st, r.h, ctx.dept.breaks, ctx.dept.period), minutes: Math.round(r.h * 60), seq: w.seq, title: '' }); n++;
    }
  }
  setToast(n ? t('{n} cours enregistrés en évaluation (séquence {s}).', { n, s: w.seq }) : t('Rien à ajouter : vos cours de la semaine sont déjà saisis.'));
}

const hm = (x) => String(x || '').replace(/^0?(\d{1,2}):(\d\d)$/, (_, h, m) => (getLang() === 'en' ? h + ':' + m : h + 'h' + m));
/** « Cours du jour » (maquette 13.5) : une carte par cours, avec la leçon proposée, « Modifier les détails » et « C'est fait ». */
export function TodayCourses({ live, tid, compact }) {
  const td = todaySlots(live, tid, live.today), w = evalWeekOf(live, live.today), lang = getLang();
  if (!td.teaching || !td.rows.length) return null;
  const head = html`<div class="st-sh"><h2>${t('Cours du jour')}</h2><span class="tab">${fmt(live.today, lang, { noYear: true })}</span></div>`;
  if (td.reason) return html`<section class="st-today">${head}<div class="st-course done"><div class="st-ch"><div><h3>${reasonOf(td.reason).icon} ${t('Pas de cours aujourd’hui')}</h3><p>${t(reasonOf(td.reason).fr)}</p></div></div>
    <div class="st-cf"><span></span><button class="st-link" onClick=${() => openDayOff(live, tid, live.today)}>${t('Modifier')}</button></div></div></section>`;
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), toM = (x) => { const m = /^(\d{1,2}):(\d\d)$/.exec(String(x || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const order = (r) => (r.done || r.absent ? 1 : 0);
  const rows = td.rows.map((r, i) => ({ r, i })).sort((a, b) => order(a.r) - order(b.r) || a.i - b.i).map(x => x.r);
  let first = true;
  return html`<section class="st-today">${head}
    ${rows.map(r => { const es = td.entries.filter(e => e.classId === r.c), sg = suggestLesson(live, tid, r.c), per = Math.max(1, Math.round(r.h));
      const when = (r.st ? hm(r.st) + ' → ' + hm(r.en) + ' · ' : '') + (per > 1 ? t('{n} périodes', { n: per }) : t('1 période'));
      if (r.done) return html`<article class="st-course done"><div class="st-ch"><div><h3>${cname(live, r.c)}</h3><p class="num">${when}</p></div><span class="st-pill ok"><${Icon} n="check" size="14" />${t('Enregistré')}</span></div>
        ${es.map(e => html`<p class="st-cl">${entryText(live, e)}</p>`)}<div class="st-cf"><span></span><button class="st-link" onClick=${() => openQuickLog(live, tid, { entry: es[0] })}>${t('Modifier')}</button></div></article>`;
      if (r.absent) return html`<article class="st-course done"><div class="st-ch"><div><h3>${cname(live, r.c)}</h3><p class="num">${when}</p></div><span class="st-pill">${t('Absent')}</span></div><p class="st-cl">${t(reasonOf(r.absent).fr)}</p></article>`;
      const later = r.st && toM(r.st) != null && toM(r.st) > nowM, cur = first && !later; if (cur) first = false;
      const pill = later ? (toM(r.st) >= 12 * 60 && nowM < 12 * 60 ? t('Cet après-midi') : t('À venir')) : t('À valider');
      const what = w ? t('Semaine de la séquence {s}', { s: w.seq }) : sg && sg.t ? t('Leçon {n}', { n: sg.n }) + ' : ' + sg.t : sg ? t('Leçon {n}', { n: sg.n }) : '';
      const ok = () => (w || !sg) ? askDone(live, tid, live.today, r) : (record(live, tid, live.today, r, { type: 'lesson', n: sg.n }), setToast(t('Enregistré ✓')));
      return html`<article class=${'st-course' + (cur ? ' cur' : '')}><div class="st-ch"><div><h3>${cname(live, r.c)}</h3><p class="num">${when}</p></div><span class=${'st-pill ' + (later ? '' : 'pri')}>${pill}</span></div>
        ${what && !compact ? html`<p class="st-cl">${what}</p>` : null}
        <div class="st-cf"><button class="st-link" onClick=${() => openQuickLog(live, tid, { classId: r.c, date: live.today })}>${t('Modifier les détails')}</button>
          <button class="btn st-done" onClick=${ok}><${Icon} n="check" size="18" />${t('C’est fait')}</button></div></article>`; })}</section>`;
}

/** « Avancement par classe » : une carte par classe, leçons faites sur le total, barre, et le retard s'il y en a ; on touche pour ouvrir la classe. */
export function WhereRows({ live, tid }) {
  const mine = [...new Set(live.assign.filter(a => a.teacherId === tid).map(a => a.classId))].filter(id => live.cls(id));
  const rows = mine.map(cid => ({ cid, w: whereAmI(live, tid, cid) })).filter(x => x.w);
  if (!rows.length) return null;
  return html`<section class="st-today"><div class="st-sh"><h2>${t('Avancement par classe')}</h2></div>
    ${rows.map(({ cid, w }) => { const p = w.total ? Math.round(w.done / w.total * 100) : 0, late = w.status === 'late';
      return html`<a class=${'st-prog' + (late ? ' late' : '')} href=${'#/classes/' + cid + '/' + tid}><div class="st-ph"><h3>${cname(live, cid)}</h3>
        ${late ? html`<span class="st-pill warn"><${Icon} n="clock" size="14" />${w.gap > 1 ? t('{n} leçons de retard', { n: w.gap }) : t('1 leçon de retard')}</span>`
          : w.status === 'ahead' ? html`<span class="num st-pv">${t('{d} / {n} leçons ({p} %)', { d: w.done, n: w.total, p })} · ${w.gap > 1 ? t('{n} leçons d’avance', { n: w.gap }) : t('1 leçon d’avance')}</span>`
          : html`<span class="num st-pv">${t('{d} / {n} leçons ({p} %)', { d: w.done, n: w.total, p })}</span>`}</div>
        <div class="st-bar"><i style=${{ width: p + '%' }}></i></div>${late ? html`<p class="num st-ps">${t('{d} / {n} leçons faites ({p} %)', { d: w.done, n: w.total, p })}</p>` : null}</a>`; })}</section>`;
}

/** Accueil de l'enseignant. */
export function TeacherHome({ ctx, live, extras }) {
  const lang = getLang(), tid = myId(), m = me(), td = todaySlots(live, tid, live.today), w = evalWeekOf(live, live.today), tw = termWeek(live, live.today);
  const mine = [...new Set(live.assign.filter(a => a.teacherId === tid).map(a => a.classId))].filter(id => live.cls(id));
  const left = td.rows.filter(r => !r.done && !r.absent).length, hasTT = !!(m && (m.slots || []).some(sl => +sl.h > 0));
  const p = periodOf(live, 'term'), S = stats(live, tid, p.ps, p.pe), C = coverTotals(live, p.ps, p.pe, tid);
  const missing = hasTT ? gapReport(live, tid).missing.filter(x => x.iso >= addDays(live.today, -13) && x.iso < live.today) : [];
  return html`<div class="page tpage">
    ${!onboardDone() && !isAP() ? html`<${Onboarding} />` : null}
    <div class="hello st-hello"><h1>${t('Bonjour')}${m ? ', ' + m.name : ''}</h1><p class="sub">${[state.data.dept.discipline, td.rows.length && !td.reason ? (td.rows.length > 1 ? t('{n} séances prévues aujourd’hui', { n: td.rows.length }) : t('1 séance prévue aujourd’hui')) : '', tw ? t('Trimestre {k}, semaine {w}', { k: tw.term, w: tw.week }) : ''].filter(Boolean).join(' · ')}</p></div>
    ${w ? html`<div class="tcard evalw"><div class="row" style="flex-wrap:nowrap;gap:12px;align-items:flex-start"><span class="ev-ic"><${Icon} n="calendar" size="26" /></span><div><b>${t('Semaine de la séquence {s}', { s: w.seq })}</b><p>${t('Du {a} au {b} : vos heures comptent, mais pas l’avancement du programme.', { a: fmt(w.f, lang, { noYear: true }), b: fmt(w.t || w.f, lang, { noYear: true }) })}</p></div></div>
      <button class="btn accent block big" onClick=${() => markWeekAsEval(live, tid, w)}>${t('Mettre tous mes cours de la semaine en « Évaluation »')}</button><p class="hint">${t('Un seul geste pour la semaine (jusqu’à aujourd’hui). Vous pouvez corriger un cours à part dans « Ma semaine ».')}</p></div>` : null}
    ${td.rows.length && !left ? html`<div class="okbox big"><span class="ok-ic">✓</span><div><b>${t('Tous les cours du jour sont saisis !')}</b><p>${t('Merci. Vous avez enregistré tous vos cours d’aujourd’hui.')}</p></div></div>` : null}
    <${TodayCourses} live=${live} tid=${tid} />
    ${!td.teaching || !td.rows.length ? (!mine.length && !hasTT
      ? html`<div class="emptyx"><div class="em-ic"><${Icon} n="book" size="44" /></div><b>${t('Votre animateur ne vous a pas encore attribué de classe.')}</b><p class="sub">${t('Vous pouvez quand même saisir un cours.')}</p>
          <button class="btn accent big" onClick=${() => openQuickLog(live, tid, {})}><${Icon} n="plus" />${t('Saisir un cours')}</button><div class="infobox left"><${Icon} n="info" size="18" /> ${t('Dès qu’une classe vous sera attribuée, vos cours et votre progression s’afficheront ici.')}</div></div>`
      : html`<div class="emptyx"><div class="em-ic"><${Icon} n="calendar" size="44" /></div><b>${td.reason ? reasonOf(td.reason).icon + ' ' + t(reasonOf(td.reason).fr) : t('Pas de cours aujourd’hui.')}</b>
          <p class="sub">${hasTT ? t('Profitez-en pour compléter vos cours en retard et consulter votre progression.') : t('Votre emploi du temps n’est pas encore renseigné : demandez-le à votre animateur.')}</p>
          <button class="btn soft" onClick=${() => openQuickLog(live, tid, {})}><${Icon} n="plus" />${t('Saisir un autre cours')}</button></div>`) : null}
    ${missing.length ? html`<a class="badbox link" href="#/mine"><span class="ok-ic bad">!</span><div class="grow"><b>${missing.length > 1 ? t('{n} cours de ces derniers jours ne sont pas saisis.', { n: missing.length }) : t('1 cours de ces derniers jours n’est pas saisi.')}</b><span>${missing.slice(0, 3).map(x => cname(live, x.row.c) + ' · ' + fmt(x.iso, lang, { weekday: true, noYear: true })).join(' ; ')}</span></div><${Icon} n="right" size="20" /></a>` : null}
    <${WhereRows} live=${live} tid=${tid} />
    <div class="tc-title out"><${Icon} n="target" size="20" /><h2>${t('Mon résumé du trimestre')}</h2></div>
    <div class="sum2"><div class="tile"><span class="tl"><${Icon} n="clock" size="18" /> ${t('Heures faites')}</span><span class="tv">${num1(C.doneH)} h<small> / ${num1(C.planH)} h</small></span>
        ${C.planH ? html`<div class="tbarp"><${Bar} value=${C.rateH} tone=${C.rateH < 80 ? 'warn' : ''} /><span class="pc">${num1(C.rateH)} %</span></div>` : null}</div>
      <div class="tile soft"><span class="tl"><${Icon} n="book" size="18" /> ${t('Leçons faites')}</span><span class="tv big">${C.planL ? num1(C.rateL) + ' %' : S.lessonsDone}</span>${C.planL ? html`<span class="sub">${t('{h} sur {f} prévues à ce jour', { h: num1(C.doneL), f: num1(C.planL) })}</span>` : null}</div></div>
    <a class="tcard link-row" href="#/stats"><${Icon} n="chart" size="20" /><b class="grow">${t('Voir mon évolution')}</b><${Icon} n="right" size="20" /></a>
    ${extras}
  </div>`;
}

/** « Mes cours » : une semaine à la fois, jour par jour. */
export function MyCourses({ ctx }) {
  const lang = getLang(), tid = myId(), [mon, setMon] = useState(mondayOf(ctx.today));
  const days = [0, 1, 2, 3, 4, 5].map(k => addDays(mon, k)); let due = 0, done = 0;
  const blocks = days.map(iso => {
    const td = todaySlots(ctx, tid, iso), past = iso <= ctx.today, extra = td.entries.filter(e => !td.rows.some(r => r.c === e.classId));
    if (!td.rows.length && !td.entries.length && !td.reason) return null;
    const rows = td.rows.map(r => { const es = td.entries.filter(e => e.classId === r.c); if (past && !td.reason) { due++; if (r.done) done++; }
      if (r.done) return es.map(e => html`<div class="crow"><div class=${'ck ' + (e.type === 'lesson' && e.done === false ? 'half' : 'ok')}>${icon(e)}</div><div class="grow"><b>${cname(ctx, e.classId)}</b><span>${entryText(ctx, e)}</span></div><button class="btn ghost sm" onClick=${() => openQuickLog(ctx, tid, { entry: e })}>${t('Modifier')}</button></div>`);
      if (r.absent) return html`<div class="crow"><div class="ck bad">✗</div><div class="grow"><b>${cname(ctx, r.c)}</b><span>${t('Absent')} · ${t(reasonOf(r.absent).fr)}</span></div></div>`;
      if (td.reason) return html`<div class="crow"><div class="ck off">—</div><div class="grow"><b>${cname(ctx, r.c)}${r.st ? ' · ' + r.st : ''}</b><span>${t('Pas de cours ce jour-là')}</span></div></div>`;
      return html`<div class=${'crow' + (past ? ' miss' : '')}><div class=${'ck ' + (past ? 'bad' : '')}>${past ? '!' : '·'}</div><div class="grow"><b>${cname(ctx, r.c)}${r.st ? ' · ' + r.st : ''}</b><span>${past ? t('Pas encore saisi') : t('À venir')}</span></div>${past ? html`<button class="btn sm" onClick=${() => openQuickLog(ctx, tid, { classId: r.c, date: iso })}>${t('Saisir')}</button>` : null}</div>`; });
    const miss = past && !td.reason && td.rows.some(r => !r.done && !r.absent);
    return html`<div class="dayblk"><div class="day cap">${fmt(iso, lang, { weekday: true, noYear: true })}${td.reason ? ' · ' + reasonOf(td.reason).icon + ' ' + t(reasonOf(td.reason).fr) : ''}</div>
      ${td.reason ? html`<div class="dayoff"><span class="grow">${t('Journée déclarée sans cours : rien à saisir ce jour-là.')}</span><button class="btn ghost sm" onClick=${() => openDayOff(ctx, tid, iso)}>${t('Modifier')}</button></div>` : null}${rows}
      ${miss ? html`<button class="btn ghost sm noclass" onClick=${() => openAbsence(ctx, tid, { from: iso, to: iso, reason: 'unknown' })}><${Icon} n="calendar" size="16" />${t('Je n’ai pas fait cours ce jour-là')}</button>` : null}
      ${extra.map(e => html`<div class="crow"><div class="ck ok">${icon(e)}</div><div class="grow"><b>${cname(ctx, e.classId)}</b><span>${entryText(ctx, e)}</span></div><button class="btn ghost sm" onClick=${() => openQuickLog(ctx, tid, { entry: e })}>${t('Modifier')}</button></div>`)}</div>`;
  });
  return html`<div class="page tpage">
    <div class="weeknav"><button class="icon-btn" onClick=${() => setMon(addDays(mon, -7))} aria-label=${t('Semaine précédente')}><${Icon} n="left" /></button><b>${t('Semaine du {a} au {b}', { a: fmt(mon, lang, { noYear: true }), b: fmt(addDays(mon, 5), lang, { noYear: true }) })}</b><button class="icon-btn" onClick=${() => setMon(addDays(mon, 7))} aria-label=${t('Semaine suivante')}><${Icon} n="right" /></button></div>
    ${due ? html`<div class=${done === due ? 'okbox' : 'warnbox'}>${t('Cette semaine : {d} cours saisis sur {n}', { d: done, n: due })}${done < due ? ' · ' + t('{k} à compléter', { k: due - done }) : ' ✓'}</div>` : null}
    ${blocks.some(Boolean) ? blocks : html`<p class="sub">${t('Aucun cours prévu cette semaine dans votre emploi du temps.')}</p>`}
    <button class="btn block big" onClick=${() => openQuickLog(ctx, tid, {})}><${Icon} n="plus" />${t('Saisir un autre cours')}</button>
    <button class="btn ghost block" onClick=${() => openAbsence(ctx, tid, { from: ctx.today, to: ctx.today, reason: 'unknown', ask: true })}>${t('Je n’ai pas eu cours (absence, jour férié, sortie…)')}</button></div>`;
}
