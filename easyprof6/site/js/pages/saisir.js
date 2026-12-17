// « Saisir un cours » : une seule page qui se lit de haut en bas, avec des questions numérotées.
// 1 Quelle classe ? 2 Quel jour, combien de périodes ? 3 Qu'avez-vous fait ? 4 Quelle leçon / quelle séquence ? 5 Leçon terminée ?
// Plusieurs activités possibles dans un même cours (leçon + évaluation…). Chaque activité devient une séance enregistrée.
import { html, useState } from '../vendor/preact-htm.js';
import { t, getLang } from '../i18n.js';
import { Icon } from '../icons.js';
import { Modal, closeModal, openModal, confirmDialog, num1 } from '../ui.js';
import { todaySlots, checkEntry, nextNumber } from '../calc.js';
import { state, myId, setToast, isAP } from '../store.js';
import { saveEntry, deleteEntry, restoreEntry } from '../actions.js';
import { openAbsence } from '../widgets.js';
import { isLessonType, isResOnly } from '../consts.js';
import { addDays, fmt, endFor } from '../dates.js';
import { planOf, suggestLesson, doneOf, seqResults, evalWeekOf, titleOf } from '../progress.js';

const ACTS = [['lesson', 'book', 'Leçon'], ['practical', 'flask', 'Travaux pratiques'], ['further', 'search', 'Further study / TD'], ['revision', 'layers', 'Intégration des ressources'], ['assessment', 'evalcal', 'Évaluation'], ['correction', 'refresh', 'Remédiation']];
const WIDE = ['orientation', 'cap', 'Première rencontre / orientation'];
const DIGI = ['lesson', 'practical', 'further'];   // ce qui peut être « digitalisé »
const RESOURCES = ['Carte projetée', 'Vidéo', 'Diaporama', 'Tableau interactif', 'Smartphone', 'Salle multimédia'];
const Q = ({ n, children, sub }) => html`<div class="q"><i>${n}</i><span>${children}${sub ? html`<small>${sub}</small>` : null}</span></div>`;

/** Tableau filles / garçons / total pour une évaluation (2 lignes) ou une remédiation (3 lignes).
 *  Le sexe des élèves n'est pas toujours connu : on peut ne remplir que la colonne « Total » (clés ct, pt, rt). Si filles ou garçons sont remplis, le total se calcule tout seul. */
const rtot = (res, r) => { const s = (+res[r + 'f'] || 0) + (+res[r + 'g'] || 0); return s || +res[r + 't'] || 0; };
function ResTable({ res, rows, onChange, cap }) {
  const lab = { c: cap ? t('Effectif') : t('Élèves de la classe'), p: t('Ont composé'), r: t('Ont réussi (≥ 10/20)') };
  const setv = (k, v) => { const n = v === '' ? '' : Math.max(0, +v), r = k[0], next = { ...res, [k]: n };
    if (k[1] === 't') { next[r + 'f'] = ''; next[r + 'g'] = ''; }   // un total saisi remplace filles + garçons de cette ligne
    else next[r + 't'] = '';                                          // filles / garçons : le total se calcule
    onChange(next); };
  const val = (k) => (k[1] === 't' ? (rtot(res, k[0]) || (res[k] == null ? '' : res[k])) : res[k] == null ? '' : res[k]);
  const cur = (k) => (k[1] === 't' ? rtot(res, k[0]) : +res[k] || 0);
  const cell = (k) => html`<td><div class="stepper"><button type="button" aria-label=${t('Moins')} onClick=${() => setv(k, Math.max(0, cur(k) - 1))}><${Icon} n="minus" size="16" /></button>
    <input class="input num" type="number" min="0" inputmode="numeric" value=${val(k)} onInput=${(e) => setv(k, e.target.value)} /><button type="button" aria-label=${t('Plus')} onClick=${() => setv(k, cur(k) + 1)}><${Icon} n="plus" size="16" /></button></div></td>`;
  return html`<div class="st-res">${cap ? html`<div class="st-res-cap"><span>${cap}</span><span>${t('Taper un chiffre ou − / +')}</span></div>` : null}
    <p class="hint" style="margin:6px 2px">${t('Vous n’avez pas le sexe des élèves ? Remplissez seulement la colonne « Total ». Sinon remplissez filles et garçons : le total se calcule seul.')}</p>
    <div class="tscroll"><table class="restab"><thead><tr><th>${t('Indicateur')}</th><th class="fcol">${t('Filles')}</th><th class="gcol">${t('Garçons')}</th><th class="tcol">${t('Total')}</th></tr></thead><tbody>
    ${rows.map(r => html`<tr><th>${lab[r]}</th>${cell(r + 'f')}${cell(r + 'g')}${cell(r + 't')}</tr>`)}</tbody></table></div></div>`;
}
const pc = (a, b) => (b ? num1(a / b * 100) + ' %' : '—');

/** Une activité à l'intérieur du cours. */
function Activity({ ctx, tid, classId, date, act, set, idx, many, total, onRemove, onNoClass, onResOnly }) {
  const lang = getLang(), a = ctx.assign.find(x => x.teacherId === tid && x.classId === classId), cls = ctx.cls(classId);
  const plan = planOf(ctx, a, cls), kind = act.type === 'practical' ? 'p' : act.type === 'further' ? 'f' : 'l';
  const [pick, setPick] = useState(false), d = doneOf(ctx, tid, classId);
  const items = plan.filter(x => x.k === kind);
  const title = act.n != null ? titleOf(ctx, a, cls, kind, act.n) : '';
  const res = act.res || {}, isEval = act.type === 'assessment', isRem = act.type === 'correction';
  const qn = (k) => k;
  const rate = rtot(res, 'p') ? rtot(res, 'r') / rtot(res, 'p') * 100 : null;
  const term = Math.ceil((+act.seq || 1) / 2);
  return html`<div class=${'act-card' + (many ? ' many' : '')}>
    ${many ? html`<div class="row" style="flex-wrap:nowrap"><b class="grow">${t('Activité {n}', { n: idx + 1 })}</b>${idx > 0 ? html`<button type="button" class="icon-btn" onClick=${onRemove} aria-label=${t('Retirer')}><${Icon} n="trash" /></button>` : null}</div>` : null}
    <${Q} n=${4}>${t('Qu’avez-vous fait ?')}<//>
    <div class="tiles3">${ACTS.map(([id, ic, fr]) => { const on = act.type === id; return html`<button type="button" class=${on ? 'on' : ''} aria-pressed=${on} onClick=${() => set({ type: id })}>${on ? html`<span class="tk"><${Icon} n="check" size="14" /></span>` : null}<${Icon} n=${ic} size="26" /><span>${t(fr)}</span></button>`; })}</div>
    <span class="st-cas">${many ? t('Cas particulier') : t('Cas particuliers (0 h comptée pour absence ou résultats seuls)')}</span>
    <div class="tiles3 cas">
      <button type="button" class=${act.type === WIDE[0] ? 'on' : ''} aria-pressed=${act.type === WIDE[0]} onClick=${() => set({ type: WIDE[0] })}>${act.type === WIDE[0] ? html`<span class="tk"><${Icon} n="check" size="14" /></span>` : null}<${Icon} n=${WIDE[1]} size="26" /><span>${t(WIDE[2])}</span></button>
      ${!many && onNoClass ? html`<button type="button" class="other" onClick=${onNoClass}><${Icon} n="x" size="26" /><span>${t('Pas de cours')}<small>${t('absence, jour férié…')}</small></span></button>` : null}
      ${!many && onResOnly ? html`<button type="button" class="other" onClick=${onResOnly}><${Icon} n="chart" size="26" /><span>${t('Résultats seuls')}<small>${t('aucune heure comptée')}</small></span></button>` : null}</div>
    ${act.type === 'revision' ? html`<p class="hint">${t('Intégration partielle des ressources : les heures comptent, aucune leçon n’est comptée. Vous pouvez noter les leçons concernées ci-dessous.')}</p><input class="input" placeholder=${t('Ex. leçons 5 à 8')} value=${act.title || ''} onInput=${(e) => set({ title: e.target.value })} />` : null}
    ${act.type === 'orientation' ? html`<p class="hint">${t('Premier cours avec la classe : les heures comptent, aucune leçon n’est comptée.')}</p>` : null}

    ${isLessonType(act.type) || act.type === 'further' ? html`<${Q} n=${qn(5)}>${act.type === 'practical' ? t('Quel TP ?') : act.type === 'further' ? t('Quel further study ?') : t('Quelle leçon ?')}<//>
      <div class="lessonbox"><b>${act.type === 'practical' ? t('TP') : act.type === 'further' ? 'FS' : t('Leçon')} ${act.n != null ? act.n : '?'}${title ? ' · ' + title : ''}</b>
        <small>${[act.type === 'lesson' && d.inProgress === act.n && d.first[act.n] ? t('En cours · commencée le {d}', { d: fmt(d.first[act.n], lang, { noYear: true }) }) : '', (items.find(x => x.n === act.n) || {}).date ? t('prévue le {d}', { d: fmt(items.find(x => x.n === act.n).date, lang, { noYear: true }) }) : ''].filter(Boolean).join(' · ')}</small>
        ${pick ? html`<div class="picklist">${items.length ? items.map(x => html`<button type="button" class=${x.n === act.n ? 'on' : ''} onClick=${() => { set({ n: x.n }); setPick(false); }}><b>${x.n}</b> ${x.branch ? x.branch + ' · ' : ''}${x.t}${act.type === 'lesson' && d.done.has(x.n) ? ' ✓' : act.type === 'lesson' && d.inProgress === x.n ? ' …' : ''}</button>`)
          : html`<div class="row"><span class="lab">${t('N°')}</span><input class="input num" type="number" min="1" inputmode="numeric" value=${act.n == null ? '' : act.n} onInput=${(e) => set({ n: e.target.value === '' ? null : +e.target.value })} /></div>`}</div>`
          : html`<button type="button" class="link" onClick=${() => setPick(true)}>${t('Changer de leçon ›')}</button>`}</div>
      ${act.type === 'lesson' ? html`<${Q} n=${qn(6)}>${t('La leçon est-elle terminée ?')}<//>
        <div class="yn"><button type="button" class=${act.done !== false ? 'y' : ''} onClick=${() => set({ done: true })}>✓ ${t('Oui, terminée')}</button><button type="button" class=${act.done === false ? 'y warn' : ''} onClick=${() => set({ done: false })}>${t('Non, je continue')}</button></div>
        ${act.done === false ? html`<p class="hint">${t('Les heures comptent dès aujourd’hui. La leçon comptera dans le programme quand vous la marquerez terminée.')}</p>` : null}` : null}
      <${Q} n=${qn(act.type === 'lesson' ? 7 : 6)} sub=${t('Vidéoprojecteur, vidéo, diaporama, smartphone…')}>${act.type === 'practical' ? t('Ce TP était-il digitalisé ?') : act.type === 'further' ? t('Ce further study était-il digitalisé ?') : t('La leçon était-elle digitalisée ?')}<//>
      <div class="yn"><button type="button" class=${act.digital ? 'y' : ''} onClick=${() => set({ digital: true })}><${Icon} n="monitor" size="18" /> ${t('Oui, digitalisée')}</button><button type="button" class=${act.digital === false ? 'y plain' : ''} onClick=${() => set({ digital: false, resource: '' })}>${t('Non')}</button></div>
      ${act.digital ? html`<span class="lab">${t('Avec quoi ? (facultatif)')}</span><div class="chips sm">${RESOURCES.map(r => html`<button type="button" class=${act.resource === t(r) ? 'on' : ''} onClick=${() => set({ resource: act.resource === t(r) ? '' : t(r) })}>${t(r)}</button>`)}</div>` : null}` : null}

    ${isEval || isRem ? html`<${Q} n=${qn(5)}>${t('Quelle séquence ?')}<//>
      <div class="infobox left"><${Icon} n="info" size="18" /> ${t('Trimestre {k} = séquences {a} et {b}', { k: term, a: 2 * term - 1, b: 2 * term })}</div>
      <div class="chips num6">${[1, 2, 3, 4, 5, 6].map(s => html`<button type="button" class=${+act.seq === s ? 'on' : ''} onClick=${() => set({ seq: s, ...(isRem ? { res: prefill(ctx, classId, s, res) } : {}) })}>${+act.seq === s ? html`<${Icon} n="check" size="16" />` : null}${s}</button>`)}</div>
      <${Q} n=${qn(6)}>${isEval ? t('Les élèves de la classe') : t('Résultats de la classe')}<//>
      <${ResTable} res=${res} rows=${isEval ? ['c', 'p'] : ['c', 'p', 'r']} onChange=${(r) => set({ res: r })} />
      ${isRem && rate != null ? html`<div class=${'ratebox ' + (rate >= 40 ? 'ok' : 'bad')}><div class="rb-top"><span class="rb-ic"><${Icon} n=${rate >= 40 ? 'check' : 'alert'} size="22" /></span><div><b>${t('Taux de réussite : {r}', { r: pc((+res.rf || 0) + (+res.rg || 0), (+res.pf || 0) + (+res.pg || 0)) })}</b><span class="pace ${rate >= 40 ? 'ok' : 'bad'}">${rate >= 40 ? t('≥ 40 % (seuil atteint)') : t('sous le seuil de 40 %')}</span></div></div>
        <div class="rb-fg" hidden=${!((+res.pf || 0) + (+res.pg || 0))}><span class="f">♀ ${t('Filles')} : ${pc(+res.rf || 0, +res.pf || 0)} <small>(${+res.rf || 0} / ${+res.pf || 0})</small></span><span class="g">♂ ${t('Garçons')} : ${pc(+res.rg || 0, +res.pg || 0)} <small>(${+res.rg || 0} / ${+res.pg || 0})</small></span></div></div>` : null}
      <p class="hint">${isEval ? t('« Élèves de la classe » est rempli avec l’effectif de la classe : vérifiez. Vous avez seulement surveillé une salle ? Laissez le tableau vide : vos heures comptent quand même.') : t('Remédiation = correction de l’évaluation et remise des copies. Les deux premières lignes reprennent le jour de l’évaluation.')}</p>` : null}

    ${many ? html`<div class="row" style="gap:6px"><span class="lab">${t('Périodes de cette activité')}</span>${[1, 2, 3, 4].filter(x => x <= total).map(x => html`<button type="button" class=${'btn sm ' + (+act.per === x ? '' : 'soft')} onClick=${() => set({ per: x })}>${x}</button>`)}</div>` : null}
  </div>`;
}

function prefill(ctx, classId, seq, cur) {
  const r = (seqResults(ctx)[classId] || {})[seq], c = ctx.cls(classId) || {}, e = c.effectif || {};
  const onlyTot = !(+e.girls || 0) && !(+e.boys || 0) && +e.total > 0 ? +e.total : '';
  return { ct: cur.ct != null && cur.ct !== '' ? cur.ct : r && r.ct ? r.ct : !(r && (r.cf || r.cg)) ? onlyTot : '', pt: cur.pt != null && cur.pt !== '' ? cur.pt : r && r.pt ? r.pt : '', rt: cur.rt != null ? cur.rt : r && r.remed && r.rt ? r.rt : '', cf: cur.cf != null && cur.cf !== '' ? cur.cf : r ? r.cf : +e.girls || '', cg: cur.cg != null && cur.cg !== '' ? cur.cg : r ? r.cg : +e.boys || '', pf: cur.pf != null && cur.pf !== '' ? cur.pf : r ? r.pf : '', pg: cur.pg != null && cur.pg !== '' ? cur.pg : r ? r.pg : '', rf: cur.rf != null ? cur.rf : r && r.remed ? r.rf : '', rg: cur.rg != null ? cur.rg : r && r.remed ? r.rg : '' };
}

function newAct(ctx, tid, classId, date, type) {
  const w = evalWeekOf(ctx, date), ty = type || (w ? 'assessment' : 'lesson'), act = { type: ty, done: true, per: 1 };
  return withType(ctx, tid, classId, act, ty, w);
}
function withType(ctx, tid, classId, act, type, w) {
  const out = { ...act, type };
  if (type === 'lesson') { const s = suggestLesson(ctx, tid, classId); out.n = s.n; out.done = true; }
  else if (type === 'practical' || type === 'further') {
    const a = ctx.assign.find(x => x.teacherId === tid && x.classId === classId), k = type === 'practical' ? 'p' : 'f';
    const did = new Set((ctx.byTeacher[tid] || []).filter(e => e.classId === classId && e.type === type && e.n != null).map(e => e.n));
    const next = planOf(ctx, a, ctx.cls(classId)).find(x => x.k === k && !did.has(x.n)); out.n = next ? next.n : nextNumber(ctx, tid, classId, type);
  } else out.n = null;
  if (type === 'assessment' || type === 'correction') { const seq = out.seq || (w ? w.seq : lastSeq(ctx, classId)); out.seq = seq || ''; out.res = type === 'correction' ? prefill(ctx, classId, seq, {}) : prefill(ctx, classId, seq, {}); if (type === 'assessment') { delete out.res.rf; delete out.res.rg; } }
  return out;
}
const lastSeq = (ctx, classId) => { const r = seqResults(ctx)[classId] || {}; const ks = Object.keys(r).map(Number); return ks.length ? Math.max(...ks) : ''; };
const fromEntry = (e) => ({ type: e.type, n: e.n, done: e.done !== false, seq: e.seq || '', res: e.res || {}, digital: !!e.digital, resource: e.resource || '', prac: !!e.prac, present: e.present == null ? '' : e.present, title: e.type === 'revision' ? e.title || '' : '', per: Math.max(1, Math.round((+e.minutes || 60) / 60)) });

/** Le formulaire. `init` : { classId, date, start, entry } ; `onDone(saved)` après l'enregistrement. */
export function QuickLog({ ctx, tid, init = {}, onDone, inModal }) {
  const lang = getLang(), editing = !!init.entry;
  const mine = [...new Set(ctx.assign.filter(a => a.teacherId === tid).map(a => a.classId))].filter(id => ctx.cls(id));
  const slotFor = (cid, iso) => todaySlots(ctx, tid, iso).rows.find(r => r.c === cid);
  const firstSlot = todaySlots(ctx, tid, init.date || ctx.today).rows.find(r => !r.done);
  const [classId, setClassId] = useState(init.classId || (init.entry && init.entry.classId) || (firstSlot && firstSlot.c) || mine[0] || '');
  const [date, setDate] = useState(init.date || (init.entry && init.entry.date) || ctx.today);
  const [total, setTotal] = useState(() => { if (init.entry) return Math.max(1, Math.round((+init.entry.minutes || 60) / 60)); const r = slotFor(classId, date); return r ? Math.max(1, Math.min(4, Math.round(r.h))) : 2; });
  const [acts, setActs] = useState(() => (init.entry ? [fromEntry(init.entry)] : [newAct(ctx, tid, classId, date, init.type)]));
  const [more, setMore] = useState(false), [err, setErr] = useState(''), [open3, setOpen3] = useState(false);
  const many = acts.length > 1, used = acts.reduce((s, a) => s + (+a.per || 0), 0), left = total - used;
  const setAct = (i, patch) => setActs(list => list.map((a, j) => (j !== i ? a : patch.type && patch.type !== a.type ? withType(ctx, tid, classId, { ...a, ...patch }, patch.type, evalWeekOf(ctx, date)) : { ...a, ...patch })));
  const changeClass = (cid) => { setClassId(cid); const r = slotFor(cid, date); if (r && !editing) setTotal(Math.max(1, Math.min(4, Math.round(r.h)))); setActs(list => list.map(a => withType(ctx, tid, cid, a, a.type, evalWeekOf(ctx, date)))); };
  const changeDate = (iso) => { setDate(iso); const r = slotFor(classId, iso); if (r && !editing) setTotal(Math.max(1, Math.min(4, Math.round(r.h)))); };
  const other = ctx.classes.filter(c => !mine.includes(c.id));
  const yest = addDays(ctx.today, -1), dayKind = date === ctx.today ? 'today' : date === yest ? 'yest' : 'other';
  const warns = classId ? checkEntry(ctx, tid, { id: init.entry && init.entry.id, classId, date, start: (slotFor(classId, date) || {}).st || '07:30', end: (slotFor(classId, date) || {}).en || '09:30' }).filter(w => w.kind !== 'dup' || !editing) : [];

  const save = () => {
    setErr('');
    if (!classId) return setErr(t('Choisissez la classe.'));
    for (const a of acts) {
      if (isLessonType(a.type) && !(+a.n > 0)) return setErr(t('Indiquez le numéro de la leçon (touchez « Changer de leçon »).'));
      if (DIGI.includes(a.type) && a.digital == null && tid === myId()) return setErr(t('Répondez à la question : la leçon était-elle digitalisée ? (Oui ou Non)'));
      if (a.res && rtot(a.res, 'r') > rtot(a.res, 'p')) return setErr(t('Plus d’élèves ont réussi que d’élèves ont composé : vérifiez le tableau.'));
    }
    const P = ctx.dept.period || 60, slot = slotFor(classId, date), a0 = ctx.assign.find(x => x.teacherId === tid && x.classId === classId), cls = ctx.cls(classId);
    let cur = (init.entry && init.entry.start) || (slot && slot.st) || '07:30'; const saved = [];
    acts.forEach((a, i) => {
      const per = many ? Math.max(1, +a.per || 1) : total, end = endFor(cur, per, ctx.dept.breaks, P), kind = a.type === 'practical' ? 'p' : a.type === 'further' ? 'f' : 'l';
      const res = a.res && Object.values(a.res).some(v => v !== '' && v != null) ? a.res : null;
      saved.push(saveEntry({ id: i === 0 && init.entry ? init.entry.id : undefined, teacherId: tid, type: a.type, classId, date, start: cur, end, minutes: per * 60,
        n: isLessonType(a.type) || (a.type === 'further' && +a.n > 0) ? +a.n : null, title: a.type === 'revision' ? a.title || '' : isLessonType(a.type) || a.type === 'further' ? titleOf(ctx, a0, cls, kind, a.n) : '',
        done: a.type === 'lesson' ? a.done !== false : undefined, seq: a.seq || undefined, res,
        eval: res && (a.type === 'correction' || a.type === 'assessment') ? { evaluated: rtot(res, 'p'), passed: rtot(res, 'r') } : null,
        digital: DIGI.includes(a.type) && !!a.digital, resource: a.digital ? a.resource || '' : '', prac: !!a.prac || a.type === 'practical', present: a.present, note: tid === myId() ? '' : t('Saisi par l’animateur pédagogique') }));
      cur = end;
    });
    const c = (cls || {}).name || '', l = acts.find(a => a.type === 'lesson');
    setToast(l ? t('{c} · leçon {n} enregistrée', { c, n: l.n }) : t('{c} · séance enregistrée', { c }), '', editing ? null : { label: t('Annuler'), run: () => saved.forEach(r => deleteEntry(r.id)) });
    onDone && onDone(saved);
  };

  const det = !editing && slotFor(classId, date);
  const detTxt = classId ? [(ctx.cls(classId) || {}).name, dayKind === 'today' ? t('Aujourd’hui') : dayKind === 'yest' ? t('Hier') : fmt(date, lang, { noYear: true }), total > 1 ? t('{n} périodes', { n: total }) : t('1 période')].join(' · ') : '';
  return html`<div class="quick">
    <section class=${'st-det' + (det && !open3 ? ' shut' : '')}>${det ? html`<div class="st-det-h"><div><span>${t('Séance détectée (emploi du temps)')}</span><b class="num">${detTxt}</b></div><button type="button" class="st-addbtn" onClick=${() => setOpen3(!open3)}>${open3 ? t('Fermer') : t('Modifier')}</button></div>` : null}
    ${det && !open3 ? null : html`<div class="st-det-q">
    <${Q} n=${1}>${t('Quelle classe ?')}<//>
    <div class="chips">${mine.map(id => html`<button type="button" class=${classId === id ? 'on' : ''} onClick=${() => changeClass(id)}>${classId === id ? html`<${Icon} n="check" size="16" />` : null}${ctx.cls(id).name}</button>`)}
      ${other.length ? html`<select class="input" style="width:auto;min-height:48px" value=${mine.includes(classId) ? '' : classId} onChange=${(e) => e.target.value && changeClass(e.target.value)}><option value="">${mine.length ? t('Autre classe…') : t('Choisir la classe…')}</option>${other.map(c => html`<option value=${c.id}>${c.name}</option>`)}</select>` : null}</div>
    <${Q} n=${2}>${t('Quel jour ?')}<//>
    <div class="chips"><button type="button" class=${dayKind === 'today' ? 'on' : ''} onClick=${() => changeDate(ctx.today)}>${dayKind === 'today' ? html`<${Icon} n="check" size="16" />` : null}${t('Aujourd’hui')}</button><button type="button" class=${dayKind === 'yest' ? 'on' : ''} onClick=${() => changeDate(yest)}>${dayKind === 'yest' ? html`<${Icon} n="check" size="16" />` : null}${t('Hier')}</button>
      <label class=${'datechip' + (dayKind === 'other' ? ' on' : '')}><${Icon} n="calendar" size="18" /> <input type="date" value=${date} max=${ctx.today} onInput=${(e) => e.target.value && changeDate(e.target.value)} aria-label=${t('Autre date')} /></label></div>
    ${dayKind === 'other' ? html`<p class="hint" style="margin-top:-6px">${fmt(date, lang, { weekday: true })}</p>` : null}
    <${Q} n=${3} sub=${t('(1 période = 1 heure)')}>${t('Combien de périodes ?')}<//>
    <div class="chips num4">${[1, 2, 3, 4].map(x => html`<button type="button" class=${total === x ? 'on' : ''} onClick=${() => setTotal(x)}>${total === x ? html`<${Icon} n="check" size="16" />` : null}${x}</button>`)}</div></div>`}</section>
    ${acts.map((a, i) => html`<${Activity} key=${i} ctx=${ctx} tid=${tid} classId=${classId} date=${date} act=${a} idx=${i} many=${many} total=${total} set=${(p) => setAct(i, p)} onRemove=${() => setActs(acts.filter((_, j) => j !== i))} onNoClass=${() => { if (inModal) closeModal(); openAbsence(ctx, tid, { from: date, to: date, reason: 'unknown' }); }} onResOnly=${editing ? null : () => { if (inModal) closeModal(); openResults(ctx, tid, { classId, seq: a.seq }); }} />`)}
    ${many ? html`<div class=${left === 0 ? 'okbox' : 'warnbox'}>${t('Périodes restantes')} : <b>${left}</b>${left === 0 ? ' ✓' : left > 0 ? ' · ' + t('il reste des périodes à répartir') : ' · ' + t('trop de périodes')}</div>` : null}
    ${editing ? null : html`<button type="button" class="link" onClick=${() => { const first = { ...acts[0], per: Math.max(1, total - 1) }; setActs([first, ...acts.slice(1), { ...newAct(ctx, tid, classId, date, acts.some(a => a.type === 'lesson') ? 'assessment' : 'lesson'), per: 1 }]); }}>＋ ${t('J’ai fait une autre activité dans ce cours')}</button>`}
    <button type="button" class="morebtn" onClick=${() => setMore(!more)}><${Icon} n=${more ? 'down' : 'right'} size="18" /> <b>${t('Plus de détails')}</b> <span class="sub">${t('(facultatif)')}</span></button>
    ${more ? html`<div class="act-card">${acts.map((a, i) => html`${many ? html`<b>${t('Activité {n}', { n: i + 1 })}</b>` : null}
      <div><span class="lab">${t('Leçon pratique (sur le terrain, en salle de TP) ?')}</span><div class="yn sm"><button type="button" class=${a.prac || a.type === 'practical' ? 'y' : ''} onClick=${() => setAct(i, { prac: true })}>${t('Oui')}</button><button type="button" class=${!(a.prac || a.type === 'practical') ? 'y' : ''} onClick=${() => setAct(i, { prac: false })}>${t('Non')}</button></div></div>
      <span class="lab">${t('Élèves présents (facultatif)')}</span><input class="input num" type="number" min="0" inputmode="numeric" value=${a.present} onInput=${(e) => setAct(i, { present: e.target.value })} />`)}</div>` : null}
    ${warns.map(w => html`<div class="warnbox">${w.kind === 'noday' ? t('Ce jour n’est pas un jour de cours (dimanche, jour férié ou vacances). Vérifiez la date.') : w.kind === 'noslot' ? t('Cette classe n’est pas dans votre emploi du temps ce jour-là. Vérifiez, ou continuez s’il s’agit d’un cours exceptionnel.') : t('Un cours est déjà saisi dans cette classe ce jour-là. Est-ce un doublon ?')}</div>`)}
    ${err ? html`<div class="err" role="alert">${err}</div>` : null}
    <div class=${inModal ? 'quick-foot' : 'quick-foot page-foot'}><button type="button" class="btn block big" onClick=${save}><${Icon} n="check" />${editing ? t('Enregistrer les modifications') : t('Enregistrer')}</button></div>
    ${editing ? html`<button type="button" class="btn ghost block" style="color:var(--coral)" onClick=${() => confirmDialog({ title: t('Supprimer ce cours ?'), message: t('Il sera retiré de vos heures et de vos leçons. Vous pourrez annuler juste après.'), confirm: t('Supprimer'), danger: true, onConfirm: () => { const old = deleteEntry(init.entry.id); setToast(t('Cours supprimé.'), '', { label: t('Annuler'), run: () => old && restoreEntry(old) }); } })}><${Icon} n="trash" />${t('Supprimer ce cours')}</button>` : null}
  </div>`;
}

/** Résultats d'une évaluation, saisis n'importe où (salle des professeurs, maison) : classe, séquence, chiffres. Aucune heure n'est comptée.
 *  Une seule fiche par classe et par séquence : la ressaisir la corrige au lieu d'en ajouter une. */
function ResultsForm({ ctx, tid, init = {}, onDone }) {
  const e0 = init.entry, mine = [...new Set(ctx.assign.filter(a => a.teacherId === tid).map(a => a.classId))].filter(id => ctx.cls(id));
  const w = evalWeekOf(ctx, ctx.today);
  const [classId, setClassId] = useState((e0 && e0.classId) || init.classId || mine[0] || '');
  const [seq, setSeq] = useState(() => +((e0 && e0.seq) || init.seq || (w && w.seq) || lastSeq(ctx, (e0 && e0.classId) || init.classId || mine[0]) || 1));
  const [res, setRes] = useState(() => (e0 && e0.res) || prefill(ctx, classId, seq, {}));
  const [err, setErr] = useState('');
  const pick = (cid, s) => { setClassId(cid); setSeq(s); setRes(prefill(ctx, cid, s, {})); };
  const old = (cid, s) => (e0 && e0.classId === cid && +e0.seq === +s ? e0 : (ctx.byTeacher[tid] || []).find(e => e.classId === cid && +e.seq === +s && isResOnly(e)));
  const T = (k) => rtot(res, k), split = (+res.pf || 0) + (+res.pg || 0) > 0;
  const save = () => {
    setErr('');
    if (!classId) return setErr(t('Choisissez la classe.'));
    if (!T('p')) return setErr(t('Indiquez combien d’élèves ont composé.'));
    if (T('c') && T('p') > T('c')) return setErr(t('Plus d’élèves ont composé qu’il n’y en a dans la classe : vérifiez le tableau.'));
    if (T('r') > T('p')) return setErr(t('Plus d’élèves ont réussi que d’élèves ont composé : vérifiez le tableau.'));
    const prev = old(classId, seq), clean = Object.fromEntries(Object.entries(res).filter(([, v]) => v !== '' && v != null));
    const rec = saveEntry({ id: prev ? prev.id : undefined, teacherId: tid, type: 'correction', classId, date: prev ? prev.date : ctx.today, start: '', end: '', minutes: 0, seq, res: clean,
      eval: { evaluated: T('p'), passed: T('r') }, note: tid === myId() ? '' : t('Saisi par l’animateur pédagogique') });
    setToast(t('{c} · résultats de la séquence {s} enregistrés', { c: (ctx.cls(classId) || {}).name || '', s: seq }));
    onDone && onDone(rec);
  };
  const rate = T('p') ? T('r') / T('p') * 100 : null;
  const rf = +res.pf ? (+res.rf || 0) / +res.pf * 100 : null, rg = +res.pg ? (+res.rg || 0) / +res.pg * 100 : null, cname = (ctx.cls(classId) || {}).name || '';
  const others = ctx.classes.filter(c => !mine.includes(c.id));
  return html`<div class="quick st-results">
    <label class="st-f"><span>${t('Classe')}</span><select class="input" value=${classId} onChange=${(e) => pick(e.target.value, seq)}>${!classId ? html`<option value="">${t('Choisir la classe…')}</option>` : null}${mine.map(id => html`<option value=${id}>${ctx.cls(id).name}</option>`)}${others.length && tid !== myId() ? others.map(c => html`<option value=${c.id}>${c.name}</option>`) : null}</select></label>
    <div class="st-f"><span>${t('Séquence')}</span><div class="st-seqs">${[1, 2, 3, 4, 5, 6].map(x => html`<button type="button" class=${+seq === x ? 'on' : ''} aria-pressed=${+seq === x} onClick=${() => pick(classId, x)}>${t('Séquence {s}', { s: x })}</button>`)}</div></div>
    <${ResTable} res=${res} rows=${['c', 'p', 'r']} onChange=${setRes} cap=${cname ? t('Effectif pré-rempli depuis {c}', { c: cname }) : ''} />
    ${rate != null ? html`<section class=${'st-rate ' + (rate >= 40 ? 'ok' : 'bad')}><div class="st-rate-h"><span>${t('Taux de réussite global')}</span><b class="st-pill">${rate >= 40 ? '≥ 40 %' : '< 40 %'}</b></div>
      <p class="st-rate-v num">${pc(T('r'), T('p'))}</p>
      <div class="st-rate-g" hidden=${!split}><div><span>${t('Filles')}</span><b class="num">${rf == null ? '—' : num1(rf) + ' % (' + (+res.rf || 0) + '/' + res.pf + ')'}</b></div><div><span>${t('Garçons')}</span><b class="num">${rg == null ? '—' : num1(rg) + ' % (' + (+res.rg || 0) + '/' + res.pg + ')'}</b></div></div></section>` : null}
    ${old(classId, seq) ? html`<p class="hint">${t('Des résultats existent déjà pour cette classe et cette séquence : ils seront remplacés.')}</p>` : null}
    ${err ? html`<div class="err" role="alert">${err}</div>` : null}
    <div class="quick-foot"><button type="button" class="btn block big" onClick=${save}><${Icon} n="check" />${t('Enregistrer les résultats')}</button></div>
    ${e0 ? html`<button type="button" class="btn ghost block" style="color:var(--coral)" onClick=${() => confirmDialog({ title: t('Supprimer ces résultats ?'), message: t('Vous pourrez annuler juste après.'), confirm: t('Supprimer'), danger: true, onConfirm: () => { const o = deleteEntry(e0.id); closeModal(); setToast(t('Résultats supprimés.'), '', { label: t('Annuler'), run: () => o && restoreEntry(o) }); } })}><${Icon} n="trash" />${t('Supprimer ces résultats')}</button>` : null}
  </div>`;
}
export function openResults(ctx, tid, init = {}) {
  openModal(() => html`<${Modal} title=${t('Résultats d’évaluation')} onClose=${closeModal}><${ResultsForm} ctx=${ctx} tid=${tid} init=${init} onDone=${() => closeModal()} /><//>`);
}

/** Ouvre le formulaire dans une fenêtre (accueil, « Mes cours »). */
export function openQuickLog(ctx, tid, init) {
  if (init && isResOnly(init.entry)) return openResults(ctx, tid, init);
  openModal(() => html`<${Modal} title=${init && init.entry ? t('Modifier le cours') : t('Saisir un cours')} onClose=${closeModal}><${QuickLog} ctx=${ctx} tid=${tid} init=${init} inModal onDone=${() => closeModal()} /><//>`);
}

/** Page « Résultats » (barre du bas : Saisie › Résultats) : le même formulaire que la fenêtre, en pleine page. */
export function ResultsPage({ ctx }) {
  const tid = myId(), [k, setK] = useState(0);
  return html`<div class="page">${!ctx.classes.length ? html`<div class="card"><p class="sub">${t('L’animateur pédagogique doit d’abord créer les classes du département.')}</p></div>`
    : html`<div class="card"><${ResultsForm} key=${k} ctx=${ctx} tid=${tid} onDone=${() => setK(k + 1)} /></div>`}</div>`;
}

/** Page « Saisir ». */
export function Saisir({ ctx }) {
  const tid = myId(), [k, setK] = useState(0);
  return html`<div class="page">${isAP() ? html`<div class="row" style="justify-content:flex-end;margin-bottom:10px"><a class="btn soft sm" href="#/week">${t('Ronde en classe')}</a></div>` : null}
    ${!ctx.classes.length ? html`<div class="card"><p class="sub">${t('L’animateur pédagogique doit d’abord créer les classes du département.')}</p></div>`
      : html`<div class="card"><${QuickLog} key=${k} ctx=${ctx} tid=${tid} onDone=${() => { setK(k + 1); location.hash = '#/home'; }} /></div>`}
</div>`;
}
