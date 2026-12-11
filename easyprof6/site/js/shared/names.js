// Nom court affiché sur les fiches (colonne « Enseignant(s) ») : le nom de famille, jamais le prénom.
// Partagé par l'application et par le serveur.
const TITLES = /^(mr|mme|mlle|m|dr|prof|pr|mrs|ms|miss|sir|rev|pasteur|abbé|sœur|soeur|frère|frere)$/i;
// Prénoms courants (Cameroun, francophones et anglophones) : quand le nom est écrit sans majuscules (« Kamdem Emmanuel »),
// ils permettent de savoir de quel côté est le nom de famille.
const FIRST = new Set(('emmanuel jean paul pierre jacques joseph marie anne andré andre françois francois blaise martin daniel david samuel michel ' +
  'christian christophe charles louis luc marc mathieu matthieu thomas simon philippe patrick pascal eric éric alain bernard bruno claude denis ' +
  'didier dominique étienne etienne fabrice franck georges gilbert guy henri hervé herve hilaire isaac jérôme jerome joël joel jules julien laurent ' +
  'léon leon lucien marcel maurice nicolas olivier patrice raphaël raphael richard robert roger serge stéphane stephane sylvain théodore theodore ' +
  'victor vincent yves zacharie elie élie moïse moise abraham aaron gabriel benjamin jonathan nathan eugène eugene rodrigue arnaud boris cédric cedric ' +
  'fidèle fidele innocent justin landry romain roland rené rene thierry valentin william john peter james george henry mary elizabeth grace ' +
  'esther ruth sarah rebecca rachel deborah déborah judith rose jeanne jeannette juliette julienne louise madeleine monique nadine pauline sophie ' +
  'sylvie sylviane suzanne thérèse therese véronique veronique yvonne brigitte catherine cécile cecile christine claire colette chantal denise ' +
  'eugénie eugenie florence françoise francoise geneviève genevieve hélène helene irène irene joséphine josephine laure lucie marthe martine ' +
  'nicole odette patricia solange viviane noura aïcha aicha fatima fatimatou hadja hamadou ibrahim moussa ahmadou amadou oumarou issa ali ' +
  'mohamadou mohammed mohamed abdoulaye aboubakar bouba adamou alhadji alim saïdou saidou yaya ousmane hassan hassana halima mariam mariama').split(/\s+/));
const words = (name) => String(name || '').replace(/[.,]/g, ' ').split(/\s+/).filter(w => w && !TITLES.test(w));
/** « Mr. KAMDEM Emmanuel » → KAMDEM ; « Kamdem Emmanuel » → KAMDEM ; « Jean Dupont » → DUPONT. */
export function shortName(name) {
  const toks = words(name);
  const sur = toks.find(w => /^[A-ZÀ-ÝŒ'’-]{3,}$/.test(w));
  if (sur) return sur.toUpperCase().slice(0, 14);
  const isFirst = (w) => FIRST.has(w.toLowerCase());
  const pick = toks.length > 1 && isFirst(toks[toks.length - 1]) && !isFirst(toks[0]) ? toks[0] : toks[toks.length - 1];
  return (pick || '').toUpperCase().slice(0, 14);
}
/** Nom court à afficher : celui que la personne a choisi, sauf l'ancien calcul automatique qui prenait le prénom (« EMMANUEL » pour « Kamdem Emmanuel »). */
export function displayShort(tc) {
  if (!tc) return '';
  const auto = shortName(tc.name), toks = words(tc.name), last = (toks[toks.length - 1] || '').toUpperCase().slice(0, 14);
  if (!tc.short) return auto;
  if (tc.shortSet) return tc.short;   // choisi à la main
  return String(tc.short).toUpperCase() === last && auto !== last ? auto : tc.short;
}
