// @ts-check
/**
 * Base class of the feedback components (`<vt-empty-state>`, `<vt-alert>`, `<vt-banner>`,
 * `<vt-toast>`).
 *
 * Light, like the loading indicators: no frame, header or content loading. It brings themes
 * (`theme`), the interface language (`lang-ui`), reduced motion (`motion`), a render queued
 * once per microtask and `vt-ready`; each component only draws itself.
 *
 * @module components/feedback/feedback
 */
import tokensCss from '../../styles/tokens.css?raw';
import feedbackCss from '../../styles/feedback.css?raw';
import { cleanLabel, parseEnum } from '../../core/attributes.js';
import { sheet } from '../../core/base-element.js';
import { getConfig } from '../../core/config.js';
import { h } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { defineStrings, onLocaleChange, translator } from '../../core/i18n.js';
import { hasIcon, icon } from '../../core/icons.js';
import { onThemeChange, resolveTheme, themeSheet } from '../../core/themes.js';
import { isSafeUrl } from '../../core/urls.js';
import { en as strings, fr as stringsFr } from './strings.js';

defineStrings({ en: strings, fr: stringsFr });

/** The message types, from the mildest. */
export const TYPES = /** @type {const} */ (['info', 'success', 'warning', 'error']);

/** @typedef {typeof TYPES[number]} FeedbackType */

const SVG_NS = 'http://www.w3.org/2000/svg';

/** @type {Readonly<Record<string, [string, Record<string, string>][]>>} Icons of the feedback components, besides the shared set (kept here, out of other modules). */
const OWN_ICONS = Object.freeze({
  info: [['circle', { cx: '12', cy: '12', r: '10' }], ['path', { d: 'M12 16v-4' }], ['path', { d: 'M12 8h.01' }]],
  success: [['circle', { cx: '12', cy: '12', r: '10' }], ['path', { d: 'm9 12 2 2 4-4' }]],
  warning: [['path', { d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' }], ['path', { d: 'M12 9v4' }], ['path', { d: 'M12 17h.01' }]],
  error: [['circle', { cx: '12', cy: '12', r: '10' }], ['path', { d: 'm15 9-6 6' }], ['path', { d: 'm9 9 6 6' }]],
  inbox: [['path', { d: 'M22 12h-6l-2 3h-4l-2-3H2' }], ['path', { d: 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z' }]],
}); // prettier-ignore

/**
 * A decorative icon: one of the feedback icons (`info`, `success`, `warning`, `error`,
 * `inbox`) or of the shared set; `null` for an unknown name.
 *
 * @param {string} name
 * @returns {SVGSVGElement | null}
 */
export function feedbackIcon(name) {
  const own = OWN_ICONS[name];
  if (!Object.hasOwn(OWN_ICONS, name)) return hasIcon(name) ? icon(name) : null;
  const svg = icon('__none');
  for (const [tag, attrs] of own) {
    const shape = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, value);
    svg.append(shape);
  }
  return svg;
}

const MOTIONS = /** @type {const} */ (['auto', 'full', 'reduce']);

/** Attributes every feedback component observes. */
export const FEEDBACK_ATTRIBUTES = Object.freeze(['theme', 'lang-ui', 'motion']);

/**
 * A link or a button for an action: a link when `href` is a safe URL, a button otherwise.
 *
 * @param {object} options
 * @param {string} options.label - Visible text (already cleaned).
 * @param {string | null | undefined} [options.href]
 * @param {string} [options.className]
 * @param {string} [options.part]
 * @param {() => void} [options.onClick]
 * @returns {HTMLElement}
 */
export function actionControl({ label, href, className = 'action', part = 'action', onClick }) {
  const url = href?.trim();
  if (url && isSafeUrl(url)) {
    return h('a', { class: className, part, text: label, attrs: { href: url }, on: onClick ? { click: onClick } : {} }); // prettier-ignore
  }
  return h('button', { class: className, part, text: label, attrs: { type: 'button' }, on: onClick ? { click: onClick } : {} }); // prettier-ignore
}

/**
 * The type's icon in a span.
 *
 * @param {FeedbackType} type
 * @returns {HTMLElement}
 */
export function typeIcon(type) {
  return h('span', { class: 'type-icon', part: 'icon' }, feedbackIcon(type));
}

export class VtFeedback extends HTMLElement {
  /** Name given in `vt-ready`. */
  static type = 'feedback';

  /** @type {string[]} Attributes of the component, besides the shared ones. */
  static componentAttributes = [];

  /** @type {string[]} Stylesheets of the component. */
  static styles = [];

  static get observedAttributes() {
    return [...FEEDBACK_ATTRIBUTES, ...this.componentAttributes];
  }

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    const ctor = /** @type {typeof VtFeedback} */ (this.constructor);
    this.root.adoptedStyleSheets = [sheet(tokensCss), themeSheet, sheet(feedbackCss), ...ctor.styles.map(sheet)]; // prettier-ignore
    this.frame = h('div', { class: `vt feedback ${ctor.type}`, part: ctor.type });
    this.root.append(this.frame);
    this.t = translator('en');
    /** @type {(() => void)[]} */
    this.cleanups = [];
    this.renderQueued = false;
    this.readyFired = false;
  }

  connectedCallback() {
    this.upgradeProperty('content');
    this.cleanups.push(
      onThemeChange(() => this.applyTheme()),
      onLocaleChange(() => this.requestRender()),
    );
    this.render();
    if (!this.readyFired) {
      this.readyFired = true;
      emit(this, EVENTS.READY, { type: /** @type {typeof VtFeedback} */ (this.constructor).type });
    }
  }

  disconnectedCallback() {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }

  /**
   * A property set before the element was defined shadows the class accessor: move it.
   *
   * @param {string} name
   */
  upgradeProperty(name) {
    if (Object.prototype.hasOwnProperty.call(this, name)) {
      const value = /** @type {any} */ (this)[name];
      delete (/** @type {any} */ (this)[name]);
      /** @type {any} */ (this)[name] = value;
    }
  }

  /**
   * @param {string} name
   * @param {string | null} oldValue
   * @param {string | null} newValue
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.isConnected) return;
    if (name === 'theme') this.applyTheme();
    else this.requestRender();
  }

  /** The text inside the element (read and write); set as text, never as HTML. */
  get content() {
    return this.textContent ?? '';
  }

  set content(value) {
    this.textContent = value === null || value === undefined ? '' : String(value);
  }

  get locale() {
    const value = this.getAttribute('lang-ui')?.trim();
    return value && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(value) ? value : getConfig().lang;
  }

  /** Whether animations should run: `full` or `reduce`. */
  get motion() {
    const value = parseEnum(this.getAttribute('motion'), MOTIONS, 'auto');
    if (value !== 'auto') return value;
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; // prettier-ignore
    return reduce ? 'reduce' : 'full';
  }

  /**
   * A text attribute, cleaned.
   *
   * @param {string} name
   * @param {number} [max]
   * @returns {string}
   */
  text(name, max = 500) {
    return cleanLabel(this.getAttribute(name), max);
  }

  requestRender() {
    if (this.renderQueued) return;
    this.renderQueued = true;
    queueMicrotask(() => {
      this.renderQueued = false;
      if (this.isConnected) this.render();
    });
  }

  applyTheme() {
    this.frame.dataset.theme = resolveTheme(this.getAttribute('theme'));
  }

  render() {
    this.t = translator(this.locale);
    this.applyTheme();
    this.frame.dataset.motion = this.motion;
    this.draw(this.frame);
  }

  /**
   * Draws the component. Implemented by subclasses.
   *
   * @param {HTMLElement} frame
   */
  // eslint-disable-next-line no-unused-vars
  draw(frame) {}
}
