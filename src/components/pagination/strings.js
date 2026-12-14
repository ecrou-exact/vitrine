// @ts-check
/**
 * Interface strings of `<vt-pagination>`, registered with `defineStrings()`.
 *
 * @module components/pagination/strings
 */

export const en = Object.freeze({
  pgLabel: 'Pagination',
  pgFirst: 'First page',
  pgPrevious: 'Previous page',
  pgNext: 'Next page',
  pgLast: 'Last page',
  pgPrev: 'Previous',
  pgNextShort: 'Next',
  pgPage: 'Page {page}',
  pgPageOf: 'Page {page} of {count}',
  pgOf: 'of {count}',
  pgRange: '{from}–{to} of {total}',
  pgRangeEmpty: 'No results',
  pgMore: 'Show more',
  pgMoreCount: 'Show more ({shown} of {total})',
  pgAllShown: 'All {total} shown',
  pgPerPage: 'Per page',
  pgGo: 'Go to page',
  pgGoButton: 'Go',
  pgGap: 'More pages',
  pgChanged: 'Page {page} of {count}',
});

/** @type {Readonly<Record<keyof typeof en, string>>} */
export const fr = Object.freeze({
  pgLabel: 'Pagination',
  pgFirst: 'Première page',
  pgPrevious: 'Page précédente',
  pgNext: 'Page suivante',
  pgLast: 'Dernière page',
  pgPrev: 'Précédent',
  pgNextShort: 'Suivant',
  pgPage: 'Page {page}',
  pgPageOf: 'Page {page} sur {count}',
  pgOf: 'sur {count}',
  pgRange: '{from}–{to} sur {total}',
  pgRangeEmpty: 'Aucun résultat',
  pgMore: 'Afficher plus',
  pgMoreCount: 'Afficher plus ({shown} sur {total})',
  pgAllShown: 'Les {total} sont affichés',
  pgPerPage: 'Par page',
  pgGo: 'Aller à la page',
  pgGoButton: 'OK',
  pgGap: 'Autres pages',
  pgChanged: 'Page {page} sur {count}',
});
