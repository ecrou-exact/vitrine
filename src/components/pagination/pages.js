// @ts-check
/**
 * Page arithmetic of `<vt-pagination>`, without the DOM.
 *
 * @module components/pagination/pages
 */

/** @typedef {number | 'gap-start' | 'gap-end'} PageItem */

/**
 * The page numbers to show, with gaps: boundaries at both ends, siblings around the current
 * page. The list has a constant length when there are gaps, so the controls do not jump.
 *
 * @param {number} page - Current page, from 1.
 * @param {number} count - Number of pages.
 * @param {number} [siblings] - Pages on each side of the current one.
 * @param {number} [boundaries] - Pages always shown at each end.
 * @returns {PageItem[]}
 *
 * @example
 * pageItems(6, 20, 1, 1) // [1, 'gap-start', 5, 6, 7, 'gap-end', 20]
 */
export function pageItems(page, count, siblings = 1, boundaries = 1) {
  if (count <= 0) return [];
  const p = Math.min(Math.max(1, page), count);
  // Boundaries, siblings, the current page and two gaps.
  const slots = boundaries * 2 + siblings * 2 + 3;
  if (count <= slots) return range(1, count);
  const leftSibling = Math.max(p - siblings, boundaries + 2);
  const rightSibling = Math.min(p + siblings, count - boundaries - 1);
  const showLeftGap = leftSibling > boundaries + 2;
  const showRightGap = rightSibling < count - boundaries - 1;
  /** @type {PageItem[]} */
  const items = [];
  if (!showLeftGap && showRightGap) {
    items.push(...range(1, slots - boundaries - 1), 'gap-end', ...range(count - boundaries + 1, count)); // prettier-ignore
  } else if (showLeftGap && !showRightGap) {
    items.push(...range(1, boundaries), 'gap-start', ...range(count - (slots - boundaries - 1) + 1, count)); // prettier-ignore
  } else {
    items.push(...range(1, boundaries), 'gap-start', ...range(leftSibling, rightSibling), 'gap-end', ...range(count - boundaries + 1, count)); // prettier-ignore
  }
  return items;
}

/**
 * Number of pages for a total and a page size (at least 1).
 *
 * @param {number} total
 * @param {number} size
 * @returns {number}
 */
export function pageCount(total, size) {
  if (!(total > 0) || !(size > 0)) return 1;
  return Math.max(1, Math.ceil(total / size));
}

/**
 * Items shown on a page: first and last, from 1; `{ from: 0, to: 0 }` when there are none.
 *
 * @param {number} page
 * @param {number} size
 * @param {number} total
 * @returns {{ from: number, to: number }}
 */
export function pageRange(page, size, total) {
  if (!(total > 0)) return { from: 0, to: 0 };
  const from = (page - 1) * size + 1;
  return { from: Math.min(from, total), to: Math.min(page * size, total) };
}

/**
 * Link of a page from a template: `{page}`, `{offset}` and `{size}` are replaced.
 *
 * @param {string} template
 * @param {number} page
 * @param {number} size
 * @returns {string}
 */
export function pageHref(template, page, size) {
  return template
    .replaceAll('{page}', String(page))
    .replaceAll('{offset}', String((page - 1) * size))
    .replaceAll('{size}', String(size));
}

/**
 * Page sizes from a list such as `10, 25, 50`: positive integers, deduplicated, sorted.
 *
 * @param {string | null} value
 * @returns {number[]}
 */
export function parsePageSizes(value) {
  if (!value) return [];
  const sizes = new Set();
  for (const part of value.slice(0, 200).split(/[\s,;]+/)) {
    if (/^\d{1,5}$/.test(part) && Number(part) > 0) sizes.add(Number(part));
  }
  return [...sizes].sort((a, b) => a - b).slice(0, 12);
}

/**
 * @param {number} from
 * @param {number} to
 * @returns {number[]}
 */
function range(from, to) {
  return to < from ? [] : Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
