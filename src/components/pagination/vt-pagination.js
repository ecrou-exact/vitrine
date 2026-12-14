// @ts-check
import paginationCss from '../../styles/pagination.css?raw';
import { parseBoolean, parseEnum, parseInteger } from '../../core/attributes.js';
import { h } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { defineStrings, formatNumber } from '../../core/i18n.js';
import { isSafeUrl } from '../../core/urls.js';
import { VtFeedback } from '../feedback/feedback.js';
import { pageCount, pageHref, pageItems, pageRange, parsePageSizes } from './pages.js';
import { en as strings, fr as stringsFr } from './strings.js';

defineStrings({ en: strings, fr: stringsFr });

const VARIANTS = /** @type {const} */ (['numbers', 'simple', 'compact', 'dots', 'more', 'bar', 'full']); // prettier-ignore
const SHAPES = /** @type {const} */ (['rounded', 'pill', 'square', 'circle']);
const SIZES = /** @type {const} */ (['small', 'medium', 'large']);
const ALIGNS = /** @type {const} */ (['start', 'center', 'end', 'between']);
const APPEARANCES = /** @type {const} */ (['outline', 'ghost', 'solid', 'underline']);
const MAX_PAGES = 1_000_000;

/** @typedef {typeof VARIANTS[number]} Variant */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * A chevron, single or double, pointing left or right.
 *
 * @param {"left" | "right"} direction
 * @param {boolean} [double]
 * @returns {SVGSVGElement}
 */
function chevron(direction, double = false) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'chevron');
  svg.setAttribute('aria-hidden', 'true');
  const paths = direction === 'left'
    ? double ? ['m11 17-5-5 5-5', 'm18 17-5-5 5-5'] : ['m15 18-6-6 6-6']
    : double ? ['m6 17 5-5-5-5', 'm13 17 5-5-5-5'] : ['m9 18 6-6-6-6']; // prettier-ignore
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

/**
 * A pager on its own: it knows the current page and the number of pages, draws the
 * controls and fires `vt-page-change`; your code loads the page. Seven variants, from page
 * numbers with gaps to "Previous / Next", a page field, dots, a "Show more" button, a slider
 * and a full bar with the range, the page size and a jump to a page. With `href`, the pages
 * are real links (server-rendered lists).
 *
 * @element vt-pagination
 * @since 0.17.0
 *
 * @attr {number} total - Number of items. With `page-size`, gives the number of pages.
 * @attr {number} pages - Number of pages, when there is no `total`.
 * @attr {number} page - Current page, from 1. Default: `1`.
 * @attr {number} page-size - Items per page. Default: `10`.
 * @attr {string} page-sizes - Page sizes to choose from (`10, 25, 50`): shows a "Per page" menu.
 * @attr {"numbers"|"simple"|"compact"|"dots"|"more"|"bar"|"full"} variant - The kind of pager. Default: `numbers`.
 * @attr {number} siblings - Pages shown on each side of the current one. Default: `1`.
 * @attr {number} boundaries - Pages always shown at each end. Default: `1`.
 * @attr {boolean} first-last - Buttons to the first and last pages.
 * @attr {boolean} prev-next - Previous and next buttons. Default: on.
 * @attr {boolean} labels - Text on the previous and next buttons, not only arrows.
 * @attr {boolean} jump - A field to go to a page.
 * @attr {boolean} show-range - The items shown, as "11–20 of 243".
 * @attr {boolean} loop - Next on the last page goes to the first one, and back.
 * @attr {string} href - Makes every page a link: `{page}`, `{offset}` and `{size}` are replaced (`?page={page}`).
 * @attr {"rounded"|"pill"|"square"|"circle"} shape - Shape of the buttons. Default: `rounded`.
 * @attr {"outline"|"ghost"|"solid"|"underline"} appearance - Look of the buttons. Default: `outline`.
 * @attr {"small"|"medium"|"large"} size - Size of the buttons. Default: `medium`.
 * @attr {"start"|"center"|"end"|"between"} align - Where the pager sits in its line. Default: `center`.
 * @attr {string} prev-text - Text of the previous button (with `labels`).
 * @attr {string} next-text - Text of the next button (with `labels`).
 * @attr {string} label - Accessible name of the navigation. Default: "Pagination".
 * @attr {boolean} disabled - Every control disabled.
 * @attr {boolean} hide-single - Hidden when there is only one page.
 * @attr {"auto"|"light"|"dark"} theme - Color theme.
 * @attr {string} lang-ui - Language of the interface strings.
 * @attr {"auto"|"full"|"reduce"} motion - Animation: follows the reader's reduced-motion setting by default.
 *
 * @prop {number} page - The current page (read and write); clamped to the pages.
 * @prop {number} pageSize - Items per page (read and write).
 * @prop {number} pageCount - Number of pages (read-only).
 * @prop {number} total - Number of items (read and write); `0` when only `pages` is set.
 * @prop {number} offset - Index of the first item of the page, from 0 (read-only).
 *
 * @fires vt-page-change - The reader chose a page (cancelable). Detail: `{ page, previous, pageSize, offset, pageCount }`.
 *
 * @csspart pagination - The wrapper.
 * @csspart nav - The navigation landmark.
 * @csspart list - The list of controls.
 * @csspart button - Every page and arrow control.
 * @csspart page - A page number.
 * @csspart current - The current page.
 * @csspart first - The first page button.
 * @csspart previous - The previous page button.
 * @csspart next - The next page button.
 * @csspart last - The last page button.
 * @csspart gap - The "…" between page numbers.
 * @csspart status - The "Page 3 of 10" text.
 * @csspart range - The "11–20 of 243" text.
 * @csspart page-size - The "Per page" menu.
 * @csspart jump - The "Go to page" field.
 * @csspart more - The "Show more" button.
 * @csspart slider - The slider of the `bar` variant.
 * @csspart dot - A dot of the `dots` variant.
 *
 * @cssprop --vt-pagination-gap - Space between the controls.
 * @cssprop --vt-pagination-size - Height of the controls.
 *
 * @example
 * <vt-pagination total="243" page="3" page-size="20" first-last></vt-pagination>
 */
export class VtPagination extends VtFeedback {
  static type = 'pagination';

  static componentAttributes = ['total', 'pages', 'page', 'page-size', 'page-sizes', 'variant', 'siblings', 'boundaries', 'first-last', 'prev-next', 'labels', 'jump', 'show-range', 'loop', 'href', 'shape', 'appearance', 'size', 'align', 'prev-text', 'next-text', 'label', 'disabled', 'hide-single']; // prettier-ignore

  static styles = [paginationCss];

  constructor() {
    super();
    /** Live region for the page announcements: kept across renders. */
    this.live = h('div', { class: 'sr-only', attrs: { 'aria-live': 'polite', 'aria-atomic': 'true' } }); // prettier-ignore
  }

  connectedCallback() {
    for (const name of ['page', 'pageSize', 'total']) this.upgradeProperty(name);
    super.connectedCallback();
  }

  /** @returns {number} */
  get total() {
    return parseInteger(this.getAttribute('total'), { min: 0, max: Number.MAX_SAFE_INTEGER, fallback: 0 }); // prettier-ignore
  }

  set total(value) {
    this.setAttribute('total', String(Math.max(0, Math.floor(Number(value) || 0))));
  }

  /** @returns {number} */
  get pageSize() {
    return parseInteger(this.getAttribute('page-size'), { min: 1, max: 100_000, fallback: 10 });
  }

  set pageSize(value) {
    this.setAttribute('page-size', String(Math.max(1, Math.floor(Number(value) || 10))));
  }

  /** @returns {number} */
  get pageCount() {
    if (this.hasAttribute('total')) return Math.min(MAX_PAGES, pageCount(this.total, this.pageSize)); // prettier-ignore
    return parseInteger(this.getAttribute('pages'), { min: 1, max: MAX_PAGES, fallback: 1 });
  }

  /** @returns {number} */
  get page() {
    const page = parseInteger(this.getAttribute('page'), { min: 1, max: MAX_PAGES, fallback: 1 });
    return Math.min(page, this.pageCount);
  }

  set page(value) {
    const page = Math.min(Math.max(1, Math.floor(Number(value) || 1)), this.pageCount);
    this.setAttribute('page', String(page));
  }

  /** @returns {number} */
  get offset() {
    return (this.page - 1) * this.pageSize;
  }

  /** @returns {Variant} */
  get variant() {
    return parseEnum(this.getAttribute('variant'), VARIANTS, 'numbers');
  }

  /**
   * A boolean attribute.
   *
   * @param {string} name
   * @param {boolean} [fallback]
   * @returns {boolean}
   */
  flag(name, fallback = false) {
    return parseBoolean(this.getAttribute(name)) ?? fallback;
  }

  /** Goes to the next page (fires `vt-page-change`). */
  next() {
    const count = this.pageCount;
    this.goTo(this.page < count ? this.page + 1 : this.flag('loop') ? 1 : count);
  }

  /** Goes to the previous page (fires `vt-page-change`). */
  previous() {
    this.goTo(this.page > 1 ? this.page - 1 : this.flag('loop') ? this.pageCount : 1);
  }

  first() {
    this.goTo(1);
  }

  last() {
    this.goTo(this.pageCount);
  }

  /**
   * Goes to a page as the reader would: fires `vt-page-change`, and changes the page unless
   * the event is canceled.
   *
   * @param {number} target
   * @returns {boolean} Whether the page changed.
   */
  goTo(target) {
    const count = this.pageCount;
    const page = Math.min(Math.max(1, Math.floor(Number(target) || 1)), count);
    const previous = this.page;
    if (page === previous || this.flag('disabled')) return false;
    const size = this.pageSize;
    const detail = { page, previous, pageSize: size, offset: (page - 1) * size, pageCount: count };
    if (!emit(this, EVENTS.PAGE_CHANGE, detail)) return false;
    this.page = page;
    this.live.textContent = this.t('pgChanged', { page: this.num(page), count: this.num(count) });
    return true;
  }

  /**
   * Changes the page size and keeps the first item of the page in view.
   *
   * @param {number} size
   */
  setPageSize(size) {
    const first = this.offset;
    const previous = this.page;
    this.pageSize = size;
    const page = Math.floor(first / size) + 1;
    const count = this.pageCount;
    const clamped = Math.min(page, count);
    const detail = { page: clamped, previous, pageSize: size, offset: (clamped - 1) * size, pageCount: count }; // prettier-ignore
    if (emit(this, EVENTS.PAGE_CHANGE, detail)) this.page = clamped;
    else this.requestRender();
  }

  /**
   * A number in the interface language.
   *
   * @param {number} value
   * @returns {string}
   */
  num(value) {
    return formatNumber(value, this.locale);
  }

  /** @param {HTMLElement} frame */
  draw(frame) {
    const focused = /** @type {HTMLElement | null} */ (this.root.activeElement);
    const focusKey = focused?.dataset.key ?? null;
    const variant = this.variant;
    const count = this.pageCount;
    const page = this.page;
    const full = variant === 'full';
    frame.dataset.variant = variant;
    frame.dataset.shape = parseEnum(this.getAttribute('shape'), SHAPES, variant === 'dots' ? 'circle' : 'rounded'); // prettier-ignore
    frame.dataset.appearance = parseEnum(this.getAttribute('appearance'), APPEARANCES, 'outline');
    frame.dataset.size = parseEnum(this.getAttribute('size'), SIZES, 'medium');
    frame.dataset.align = parseEnum(this.getAttribute('align'), ALIGNS, full ? 'between' : 'center'); // prettier-ignore
    this.hidden = this.flag('hide-single') && count <= 1 && variant !== 'more';

    /** @type {(Node | null)[]} */
    const parts = [];
    if (this.flag('show-range', full) && this.hasAttribute('total')) parts.push(this.rangeText());
    if (variant === 'more') parts.push(this.moreButton());
    else {
      const nav = h('nav', {
        class: 'nav',
        part: 'nav',
        attrs: { 'aria-label': this.text('label', 120) || this.t('pgLabel') },
        on: { keydown: (event) => this.onKey(/** @type {KeyboardEvent} */ (event)) },
      });
      nav.append(this.controls(variant, page, count));
      parts.push(nav);
    }
    const sizes = parsePageSizes(this.getAttribute('page-sizes') ?? (full ? '10, 25, 50, 100' : null)); // prettier-ignore
    if (sizes.length && this.hasAttribute('total')) parts.push(this.sizeMenu(sizes));
    if (this.flag('jump', full) && variant !== 'compact' && variant !== 'more' && count > 1)
      parts.push(this.jumpField(count));
    frame.replaceChildren(...parts.filter((part) => part !== null), this.live);
    if (focusKey) {
      const again = /** @type {HTMLElement | null} */ (frame.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)); // prettier-ignore
      const target = again && !again.hasAttribute('disabled') ? again : frame.querySelector('[aria-current="page"]'); // prettier-ignore
      /** @type {HTMLElement | null} */ (target)?.focus();
    }
  }

  /**
   * The list of controls of a variant.
   *
   * @param {Variant} variant
   * @param {number} page
   * @param {number} count
   * @returns {HTMLElement}
   */
  controls(variant, page, count) {
    const list = h('ul', { class: 'list', part: 'list' });
    const add = (/** @type {Node | null} */ node) => {
      if (node) list.append(h('li', {}, node));
    };
    const loop = this.flag('loop') && count > 1;
    const atStart = page <= 1 && !loop;
    const atEnd = page >= count && !loop;
    const arrows = this.flag('prev-next', true) || variant === 'simple' || variant === 'compact';
    const ends = this.flag('first-last', variant === 'full');
    const labels = this.flag('labels', variant === 'simple');

    if (ends && variant !== 'dots') add(this.arrow('first', 1, atStart && page <= 1, labels));
    if (arrows) add(this.arrow('previous', page > 1 ? page - 1 : count, atStart, labels));

    if (variant === 'simple') {
      add(h('span', { class: 'status', part: 'status', text: this.t('pgPageOf', { page: this.num(page), count: this.num(count) }) })); // prettier-ignore
    } else if (variant === 'compact') {
      add(this.pageField(page, count, 'compact'));
    } else if (variant === 'bar') {
      add(this.slider(page, count));
    } else if (variant === 'dots') {
      for (const item of pageItems(page, count, 2, 0).filter((item) => typeof item === 'number')) {
        add(this.dot(/** @type {number} */ (item), page));
      }
    } else {
      const siblings = parseInteger(this.getAttribute('siblings'), { min: 0, max: 5, fallback: 1 });
      const boundaries = parseInteger(this.getAttribute('boundaries'), { min: 0, max: 5, fallback: 1 }); // prettier-ignore
      for (const item of pageItems(page, count, siblings, boundaries)) {
        add(typeof item === 'number' ? this.pageControl(item, page) : this.gap(item, page, count, siblings)); // prettier-ignore
      }
    }

    if (arrows) add(this.arrow('next', page < count ? page + 1 : 1, atEnd, labels));
    if (ends && variant !== 'dots') add(this.arrow('last', count, atEnd && page >= count, labels));
    return list;
  }

  /**
   * A link when `href` gives a safe URL, a button otherwise.
   *
   * @param {object} options
   * @param {number} options.target - Page it goes to.
   * @param {string} options.key - Stable key, to keep the focus across renders.
   * @param {string} options.className
   * @param {string} options.part
   * @param {string} [options.text]
   * @param {string} [options.label] - Accessible name, when the text is not enough.
   * @param {boolean} [options.disabled]
   * @param {boolean} [options.current]
   * @returns {HTMLElement}
   */
  control({ target, key, className, part, text, label, disabled = false, current = false }) {
    const off = disabled || this.flag('disabled');
    const template = this.getAttribute('href');
    const url = template ? pageHref(template, target, this.pageSize) : null;
    const attrs = {
      'aria-label': label,
      'aria-current': current ? 'page' : undefined,
      'data-key': key,
      'data-page': String(target),
    };
    const onClick = (/** @type {Event} */ event) => {
      if (current) {
        event.preventDefault();
        return;
      }
      // A link still follows its href unless vt-page-change is canceled.
      if (!this.goTo(target) && url) event.preventDefault();
    };
    if (url && isSafeUrl(url) && !off) {
      return h('a', { class: className, part, text, attrs: { ...attrs, href: url }, on: { click: onClick } }); // prettier-ignore
    }
    return h('button', {
      class: className,
      part,
      text,
      attrs: { ...attrs, type: 'button', disabled: off },
      on: { click: onClick },
    });
  }

  /**
   * @param {number} target
   * @param {number} page
   * @returns {HTMLElement}
   */
  pageControl(target, page) {
    const current = target === page;
    return this.control({
      target,
      key: current ? 'current' : `p${target}`,
      className: `btn page${current ? ' current' : ''}`,
      part: current ? 'button page current' : 'button page',
      text: this.num(target),
      label: this.t('pgPage', { page: this.num(target) }),
      current,
    });
  }

  /**
   * The "…" between numbers: a button that jumps over the hidden pages.
   *
   * @param {'gap-start' | 'gap-end'} side
   * @param {number} page
   * @param {number} count
   * @param {number} siblings
   * @returns {HTMLElement}
   */
  gap(side, page, count, siblings) {
    const step = siblings * 2 + 3;
    const target = side === 'gap-start' ? Math.max(1, page - step) : Math.min(count, page + step);
    const button = this.control({
      target,
      key: side,
      className: 'btn gap',
      part: 'button gap',
      text: '…',
      label: `${this.t('pgGap')}: ${this.t('pgPage', { page: this.num(target) })}`,
    });
    return button;
  }

  /**
   * @param {"first" | "previous" | "next" | "last"} kind
   * @param {number} target
   * @param {boolean} disabled
   * @param {boolean} labels - Visible text besides the arrow.
   * @returns {HTMLElement}
   */
  arrow(kind, target, disabled, labels) {
    const names = { first: 'pgFirst', previous: 'pgPrevious', next: 'pgNext', last: 'pgLast' };
    const name = this.t(/** @type {any} */ (names[kind]));
    const left = kind === 'first' || kind === 'previous';
    const double = kind === 'first' || kind === 'last';
    const visible = labels && (kind === 'previous' || kind === 'next')
      ? (kind === 'previous' ? this.text('prev-text', 40) || this.t('pgPrev') : this.text('next-text', 40) || this.t('pgNextShort')) // prettier-ignore
      : ''; // prettier-ignore
    const control = this.control({
      target,
      key: kind,
      className: `btn arrow ${kind}${visible ? ' with-text' : ''}`,
      part: `button ${kind}`,
      label: visible ? undefined : name,
      disabled,
    });
    const icon = chevron(left ? 'left' : 'right', double);
    const text = visible ? h('span', { class: 'arrow-text', text: visible }) : null;
    if (left) control.append(icon, ...(text ? [text] : []));
    else control.append(...(text ? [text] : []), icon);
    return control;
  }

  /**
   * @param {number} target
   * @param {number} page
   * @returns {HTMLElement}
   */
  dot(target, page) {
    const current = target === page;
    return this.control({
      target,
      key: current ? 'current' : `p${target}`,
      className: `dot${current ? ' current' : ''}`,
      part: current ? 'dot current' : 'dot',
      label: this.t('pgPage', { page: this.num(target) }),
      current,
    });
  }

  /**
   * A number field for the page: "[ 3 ] of 10".
   *
   * @param {number} page
   * @param {number} count
   * @param {string} key
   * @returns {HTMLElement}
   */
  pageField(page, count, key) {
    const input = h('input', {
      class: 'page-input',
      part: 'jump',
      attrs: {
        type: 'number',
        inputmode: 'numeric',
        min: 1,
        max: count,
        value: String(page),
        'aria-label': this.t('pgGo'),
        'data-key': key,
        disabled: this.flag('disabled'),
      },
    });
    input.style.setProperty('--_digits', String(String(count).length));
    const commit = () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 1) this.goTo(value);
      input.value = String(this.page);
    };
    input.addEventListener('change', commit);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
    });
    return h('span', { class: 'field' }, input, h('span', { class: 'of', text: this.t('pgOf', { count: this.num(count) }) })); // prettier-ignore
  }

  /**
   * @param {number} page
   * @param {number} count
   * @returns {HTMLElement}
   */
  slider(page, count) {
    const input = h('input', {
      class: 'slider',
      part: 'slider',
      attrs: {
        type: 'range',
        min: 1,
        max: count,
        step: 1,
        value: String(page),
        'aria-label': this.text('label', 120) || this.t('pgLabel'),
        'aria-valuetext': this.t('pgPageOf', { page: this.num(page), count: this.num(count) }),
        'data-key': 'slider',
        disabled: this.flag('disabled') || count <= 1,
      },
    });
    const status = h('span', { class: 'status', part: 'status', text: this.t('pgPageOf', { page: this.num(page), count: this.num(count) }) }); // prettier-ignore
    input.style.setProperty('--_fill', String(count > 1 ? (page - 1) / (count - 1) : 1));
    input.addEventListener('input', () => {
      const value = Number(input.value);
      status.textContent = this.t('pgPageOf', { page: this.num(value), count: this.num(count) });
      input.style.setProperty('--_fill', String(count > 1 ? (value - 1) / (count - 1) : 1));
    });
    input.addEventListener('change', () => {
      if (!this.goTo(Number(input.value))) this.requestRender();
    });
    return h('span', { class: 'bar' }, input, status);
  }

  /** @returns {HTMLElement} */
  rangeText() {
    const total = this.total;
    const { from, to } = pageRange(this.variant === 'more' ? 1 : this.page, this.pageSize, total);
    const end = this.variant === 'more' ? Math.min(total, this.page * this.pageSize) : to;
    const text = total === 0 ? this.t('pgRangeEmpty') : this.t('pgRange', { from: this.num(from), to: this.num(end), total: this.num(total) }); // prettier-ignore
    return h('span', { class: 'range', part: 'range', text });
  }

  /** @returns {HTMLElement} */
  moreButton() {
    const count = this.pageCount;
    const page = this.page;
    const total = this.total;
    if (page >= count) {
      return h('span', { class: 'status done', part: 'status', text: total ? this.t('pgAllShown', { total: this.num(total) }) : '' }); // prettier-ignore
    }
    const shown = Math.min(total, page * this.pageSize);
    return this.control({
      target: page + 1,
      key: 'more',
      className: 'btn more',
      part: 'button more',
      text: total ? this.t('pgMoreCount', { shown: this.num(shown), total: this.num(total) }) : this.t('pgMore'), // prettier-ignore
    });
  }

  /**
   * @param {number[]} sizes
   * @returns {HTMLElement}
   */
  sizeMenu(sizes) {
    const current = this.pageSize;
    const all = sizes.includes(current) ? sizes : [...sizes, current].sort((a, b) => a - b);
    const select = h(
      'select',
      { class: 'size-select', attrs: { 'data-key': 'size', disabled: this.flag('disabled') } },
      ...all.map((size) => h('option', { text: this.num(size), attrs: { value: String(size), selected: size === current } })), // prettier-ignore
    );
    select.addEventListener('change', () => this.setPageSize(Number(select.value)));
    return h('label', { class: 'page-size', part: 'page-size' }, h('span', { text: this.t('pgPerPage') }), select); // prettier-ignore
  }

  /**
   * @param {number} count
   * @returns {HTMLElement}
   */
  jumpField(count) {
    const input = h('input', {
      class: 'page-input',
      attrs: { type: 'number', inputmode: 'numeric', min: 1, max: count, placeholder: '#', 'data-key': 'jump', 'aria-label': this.t('pgGo'), disabled: this.flag('disabled') }, // prettier-ignore
    });
    input.style.setProperty('--_digits', String(String(count).length));
    const form = h(
      'form',
      { class: 'jump', part: 'jump' },
      h('span', { class: 'jump-label', attrs: { 'aria-hidden': 'true' }, text: this.t('pgGo') }),
      input,
      h('button', { class: 'btn go', part: 'button', text: this.t('pgGoButton'), attrs: { type: 'submit', 'data-key': 'go', disabled: this.flag('disabled') } }), // prettier-ignore
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 1) this.goTo(value);
      input.value = '';
    });
    return form;
  }

  /**
   * Arrow keys move between the controls; Home and End go to the ends of the list;
   * Page Up and Page Down change the page.
   *
   * @param {KeyboardEvent} event
   */
  onKey(event) {
    const target = /** @type {HTMLElement} */ (event.target);
    if (target instanceof HTMLInputElement) return;
    if (event.key === 'PageDown') {
      event.preventDefault();
      this.next();
      return;
    }
    if (event.key === 'PageUp') {
      event.preventDefault();
      this.previous();
      return;
    }
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const nav = /** @type {HTMLElement} */ (event.currentTarget);
    const items = /** @type {HTMLElement[]} */ ([...nav.querySelectorAll('a, button:not([disabled])')]); // prettier-ignore
    const index = items.indexOf(target);
    if (index < 0 || !items.length) return;
    event.preventDefault();
    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward = (event.key === 'ArrowRight') !== rtl;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : forward ? Math.min(items.length - 1, index + 1) : Math.max(0, index - 1); // prettier-ignore
    items[next].focus();
  }
}
