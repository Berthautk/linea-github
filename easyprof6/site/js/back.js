// Bouton « retour » des pages de réglages et de fiches : l'enseignant revient à « Plus » ;
// l'animateur revient à l'endroit d'où il est parti (accueil, Fiche à imprimer, Réglages ou Avancé).
import { apView } from './store.js';
const KEY = 'rk-back';
export function setBack(h) { try { sessionStorage.setItem(KEY, h); } catch { } }
export function backTo() {
  if (!apView()) return '#/more';
  try { return sessionStorage.getItem(KEY) || '#/home'; } catch { return '#/home'; }
}
