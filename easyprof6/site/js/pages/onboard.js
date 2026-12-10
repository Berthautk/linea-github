// Prise en main : trois cartes montrées une seule fois, à la première ouverture (enseignant).
import { html, useState } from '../vendor/preact-htm.js';
import { t } from '../i18n.js';
import { Icon } from '../icons.js';
import { update } from '../store.js';

const KEY = 'ep6:onboard-done';
export const onboardDone = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return true; } };
export const resetOnboard = () => { try { localStorage.removeItem(KEY); } catch { /* rien */ } update(() => { }); };
const finish = () => { try { localStorage.setItem(KEY, '1'); } catch { /* rien */ } update(() => { }); };

export function Onboarding() {
  const [i, setI] = useState(0);
  const cards = [
    { title: t('Après chaque cours, touchez ＋'), text: t('En quelques secondes, vous enregistrez le cours que vous venez de donner.'),
      pic: html`<div class="ob-nav"><span><${Icon} n="home" />${t('Aujourd’hui')}</span><span><${Icon} n="layers" />${t('Classes')}</span><span class="add"><i><${Icon} n="plus" /></i></span><span><${Icon} n="calendar" />${t('Ma semaine')}</span><span><${Icon} n="grid" />${t('Plus')}</span></div>` },
    { title: t('Rekort sait déjà ce que vous enseignez'), text: t('Vos classes, votre emploi du temps et la fiche de progression nationale sont déjà en place : la leçon du jour vous est proposée.'),
      pic: html`<div class="ob-card"><b>Form 3 B</b><span><${Icon} n="clock" size="16" /> 2 ${t('périodes')}</span><span><${Icon} n="book" size="16" /> ${t('Leçon 18')}</span><span class="pace ok"><b>✓</b>${t('Prêt à être enregistré')}</span></div>` },
    { title: t('Vos fiches se font toutes seules'), text: t('Fiche de l’Inspection et fiche du Censorat (VP office) : prêtes à imprimer, sans rien recopier.'),
      pic: html`<div class="ob-paper"><b>${t('FICHE DE L’INSPECTION')}</b><i></i><i></i><i></i><i class="s"></i></div>` },
  ];
  const c = cards[i], last = i === cards.length - 1;
  return html`<div class="onboard" role="dialog" aria-modal="true" aria-label=${t('Prise en main')}><div class="ob-box">
    <div class="ob-top"><img src="/icons/icon-192.png" alt="" /><b>Rekort</b><button class="btn ghost sm" onClick=${finish}>${t('Passer')}</button></div>
    <h2>${c.title}</h2><p class="sub">${c.text}</p><div class="ob-pic">${c.pic}</div>
    <div class="ob-dots">${cards.map((_, k) => html`<i class=${k === i ? 'on' : ''}></i>`)}</div>
    ${last ? html`<button class="btn accent block big" onClick=${finish}>${t('C’est parti')} <${Icon} n="check" /></button>` : html`<button class="btn block big" onClick=${() => setI(i + 1)}>${t('Suivant')} <${Icon} n="right" /></button>`}
  </div></div>`;
}
