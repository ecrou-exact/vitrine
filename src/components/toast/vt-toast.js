// @ts-check
import toastCss from '../../styles/toast.css?raw';
import { cleanLabel, parseBoolean, parseEnum, parseInteger } from '../../core/attributes.js';
import { h } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { icon } from '../../core/icons.js';
import { TYPES, VtFeedback, actionControl, typeIcon } from '../feedback/feedback.js';

const POSITIONS = /** @type {const} */ ([
  'top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end',
]); // prettier-ignore

/**
 * @typedef {object} ToastOptions
 * @property {string} [message] - The text.
 * @property {string} [heading] - A short heading, in bold.
 * @property {"info"|"success"|"warning"|"error"} [type] - Default: `info`.
 * @property {string} [action] - Label of an action button ("Undo", "View").
 * @property {string} [href] - Makes the action a link.
 * @property {number | string} [duration] - Time before it closes (`5s`, `8000`); `0` keeps it until closed. Default: the element's `duration`.
 * @property {boolean} [dismissible] - Show a close button. Default: on.
 * @property {string} [id] - An id of your own; showing a toast with the id of one on screen replaces it.
 */

/**
 * @typedef {object} Toast
 * @property {string} id
 * @property {HTMLElement} node
 * @property {number} duration - Milliseconds, 0 for no timeout.
 * @property {number} left - Milliseconds left before it closes.
 * @property {number} since - When the countdown last (re)started.
 * @property {ReturnType<typeof setTimeout> | undefined} timer
 */

let counter = 0;

/**
 * A duration: milliseconds (`300`), or with a unit (`300ms`, `1.5s`), at most 10 minutes.
 *
 * @param {string | null} value
 * @param {number} fallback
 * @returns {number}
 */
function parseDuration(value, fallback) {
  const match = /^\s*(\d{1,7}(?:\.\d{1,3})?)\s*(ms|s)?\s*$/i.exec(value ?? '');
  if (!match) return fallback;
  return Math.min(Number(match[1]) * (match[2]?.toLowerCase() === 's' ? 1000 : 1), 600000);
}

/**
 * Notifications that stack in a corner of the page: information, success, warning or error,
 * with an action ("Undo") and a close button. Each closes after a timeout, paused while the
 * pointer is over the stack, while it has the focus and while the page is hidden. They are
 * announced by screen readers: errors and warnings at once, the others politely.
 *
 * Flash messages from the server can be written inside it: each child with `data-toast`
 * becomes a toast (`data-type`, `data-heading`, `data-action`, `data-href`, `data-duration`).
 *
 * Put one `<vt-toast>` in the page and call `show()`, or call `VtToast.show()`, which adds
 * one to the page when there is none.
 *
 * @element vt-toast
 * @since 0.16.0
 *
 * @attr {"top-start"|"top-center"|"top-end"|"bottom-start"|"bottom-center"|"bottom-end"} position - Corner of the page. Default: `bottom-end`.
 * @attr {string} duration - Default time before a toast closes (`5s`); `0` keeps them until closed. Default: `5s`.
 * @attr {number} max - Toasts on screen at most; the oldest close first. Default: `5`.
 * @attr {boolean} inline - Stack in place, in the page flow, instead of fixed in a corner.
 * @attr {string} label - Accessible name of the stack. Default: "Notifications".
 * @attr {"auto"|"full"|"reduce"} motion - Animation: follows the reader's reduced-motion setting by default.
 * @attr {"auto"|"light"|"dark"} theme - Color theme.
 * @attr {string} lang-ui - Language of the interface strings.
 *
 * @prop {string[]} toasts - Ids of the toasts on screen, oldest first (read-only).
 *
 * @fires vt-action - A toast's action was chosen; the toast then closes. Detail: `{ id, action: "primary" }`.
 * @fires vt-dismiss - A toast closed. Detail: `{ id, reason: "timeout" | "close" | "action" | "api" | "overflow" }`.
 *
 * @slot - Flash messages: children with `data-toast` become toasts when it connects.
 *
 * @csspart toast - The stack.
 * @csspart item - One toast.
 * @csspart icon - Its icon.
 * @csspart heading - Its heading.
 * @csspart text - Its text.
 * @csspart action - Its action.
 * @csspart close - Its close button.
 *
 * @example
 * <vt-toast id="toasts"></vt-toast>
 * <script type="module">
 *   document.getElementById('toasts').show({ type: 'success', message: 'Invoice sent', action: 'Undo' });
 * </script>
 */
export class VtToast extends VtFeedback {
  static type = 'toast';

  static componentAttributes = ['position', 'duration', 'max', 'inline', 'label'];

  static styles = [toastCss];

  /**
   * Shows a toast in the first `<vt-toast>` of the page, adding one to `<body>` when there is none.
   *
   * @param {ToastOptions | string} options
   * @returns {string} The toast's id.
   */
  static show(options) {
    let stack = /** @type {VtToast | null} */ (document.querySelector('vt-toast'));
    if (!stack) {
      stack = /** @type {VtToast} */ (document.createElement('vt-toast'));
      document.body.append(stack);
    }
    return stack.show(options);
  }

  constructor() {
    super();
    /** @type {Map<string, Toast>} */
    this.items = new Map();
    this.paused = false;
    this.hovered = false;
    this.focused = false;
    this.list = h('ol', { class: 'list' });
    // Live regions exist before anything is said in them, or screen readers miss the first.
    this.polite = h('div', { class: 'sr-only', attrs: { role: 'status', 'aria-live': 'polite' } });
    this.assertive = h('div', { class: 'sr-only', attrs: { role: 'alert', 'aria-live': 'assertive' } }); // prettier-ignore
    this.frame.addEventListener('pointerenter', () => this.setHover(true));
    this.frame.addEventListener('pointerleave', () => this.setHover(false));
    this.frame.addEventListener('focusin', () => this.setFocus(true));
    this.frame.addEventListener('focusout', (event) => {
      if (!this.frame.contains(/** @type {Node | null} */ (event.relatedTarget)))
        this.setFocus(false);
    });
    this.onVisibility = () => this.updatePause();
  }

  connectedCallback() {
    super.connectedCallback();
    this.adoptChildren();
    // The parser may add the children after the element connects.
    const observer = new MutationObserver(() => this.adoptChildren());
    observer.observe(this, { childList: true });
    this.cleanups.push(() => observer.disconnect());
    document.addEventListener('visibilitychange', this.onVisibility);
    this.cleanups.push(() => document.removeEventListener('visibilitychange', this.onVisibility));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    for (const item of this.items.values()) clearTimeout(item.timer);
  }

  /**
   * Flash messages written in the page (`<p data-toast data-type="success">Saved</p>`)
   * become toasts, then leave the light DOM. Their text is read as text.
   */
  adoptChildren() {
    for (const child of /** @type {HTMLElement[]} */ ([
      ...this.querySelectorAll(':scope > [data-toast]'),
    ])) {
      const d = child.dataset;
      this.show({
        message: child.textContent ?? '',
        type: /** @type {any} */ (d.type),
        heading: d.heading,
        action: d.action,
        href: d.href,
        duration: d.duration,
        dismissible: d.dismissible !== 'false',
      });
      child.remove();
    }
  }

  /** Ids of the toasts on screen, oldest first. */
  get toasts() {
    return [...this.items.keys()];
  }

  /**
   * Shows a toast.
   *
   * @param {ToastOptions | string} options - The options, or just the message.
   * @returns {string} The toast's id.
   */
  show(options) {
    const o = typeof options === 'string' ? { message: options } : (options ?? {});
    const id = cleanLabel(o.id ?? '', 100) || `toast-${(counter += 1)}`;
    const type = parseEnum(o.type ?? null, TYPES, 'info');
    const heading = cleanLabel(o.heading ?? '', 200);
    const message = cleanLabel(o.message ?? '', 1000);
    const label = cleanLabel(o.action ?? '', 80);
    const fallback = parseDuration(this.getAttribute('duration'), 5000);
    const duration = o.duration === undefined ? fallback : typeof o.duration === 'number' ? Math.max(0, Math.min(o.duration, 600000)) : parseDuration(o.duration, fallback); // prettier-ignore
    const node = h(
      'li',
      { class: 'item', part: 'item', attrs: { 'data-type': type, 'data-id': id } },
      typeIcon(type),
      h(
        'div',
        { class: 'content' },
        heading ? h('strong', { class: 'heading', part: 'heading', text: heading }) : null,
        message ? h('p', { class: 'body', part: 'text', text: message }) : null,
      ),
      label ? actionControl({ label, href: o.href, onClick: () => { emit(this, EVENTS.ACTION, { id, action: 'primary' }); this.dismiss(id, 'action'); } }) : null, // prettier-ignore
      o.dismissible === false
        ? null
        : h('button', { class: 'close', part: 'close', attrs: { type: 'button', 'aria-label': this.t('feedbackDismiss'), title: this.t('feedbackDismiss') }, on: { click: () => this.dismiss(id, 'close') } }, icon('close')), // prettier-ignore
    );
    const previous = this.items.get(id);
    if (previous) {
      clearTimeout(previous.timer);
      previous.node.replaceWith(node);
      this.items.delete(id);
    } else this.list.append(node);
    /** @type {Toast} */
    const item = { id, node, duration, left: duration, since: performance.now(), timer: undefined };
    this.items.set(id, item);
    if (!this.paused) this.arm(item);
    this.announce(type, [this.t(/** @type {any} */ (`feedbackType_${type}`)), heading, message].filter(Boolean).join('. ')); // prettier-ignore
    const max = parseInteger(this.getAttribute('max'), { min: 1, max: 50, fallback: 5 });
    for (const old of this.toasts.slice(0, Math.max(0, this.items.size - max))) this.dismiss(old, 'overflow'); // prettier-ignore
    return id;
  }

  /**
   * Closes a toast.
   *
   * @param {string} id
   * @param {"timeout" | "close" | "action" | "api" | "overflow"} [reason]
   * @returns {boolean} Whether a toast had this id.
   */
  dismiss(id, reason = 'api') {
    const item = this.items.get(id);
    if (!item) return false;
    clearTimeout(item.timer);
    this.items.delete(id);
    // Keyboard focus inside the closing toast moves to the next one, or leaves the stack.
    const hadFocus = item.node.contains(this.root.activeElement);
    const next = /** @type {HTMLElement | null} */ (item.node.nextElementSibling ?? item.node.previousElementSibling); // prettier-ignore
    item.node.remove();
    if (hadFocus) {
      /** @type {HTMLElement | null | undefined} */ (next?.querySelector('button, a'))?.focus();
      if (!next) this.setFocus(false);
    }
    emit(this, EVENTS.DISMISS, { id, reason });
    return true;
  }

  /** Closes every toast. */
  clear() {
    for (const id of this.toasts) this.dismiss(id, 'api');
  }

  /**
   * @param {string} type
   * @param {string} text
   */
  announce(type, text) {
    const region = type === 'warning' || type === 'error' ? this.assertive : this.polite;
    // Cleared first, then set on the next frame: the same text twice is still announced.
    region.textContent = '';
    setTimeout(() => {
      region.textContent = text;
    }, 50);
  }

  /** @param {Toast} item */
  arm(item) {
    clearTimeout(item.timer);
    if (!item.duration) return;
    item.since = performance.now();
    item.timer = setTimeout(() => this.dismiss(item.id, 'timeout'), Math.max(0, item.left));
  }

  /** @param {boolean} value */
  setHover(value) {
    this.hovered = value;
    this.updatePause();
  }

  /** @param {boolean} value */
  setFocus(value) {
    this.focused = value;
    this.updatePause();
  }

  /** Pauses the countdowns while hovered, focused or the page is hidden; resumes them after. */
  updatePause() {
    const paused = this.hovered || this.focused || document.visibilityState === 'hidden';
    if (paused === this.paused) return;
    this.paused = paused;
    this.frame.dataset.paused = String(paused);
    const now = performance.now();
    for (const item of this.items.values()) {
      if (!item.duration) continue;
      if (paused) {
        clearTimeout(item.timer);
        item.left -= now - item.since;
      } else this.arm(item);
    }
  }

  /** @param {HTMLElement} frame */
  draw(frame) {
    frame.dataset.position = parseEnum(this.getAttribute('position'), POSITIONS, 'bottom-end');
    frame.dataset.inline = String(parseBoolean(this.getAttribute('inline')) ?? false);
    frame.setAttribute('role', 'region');
    frame.setAttribute('aria-label', cleanLabel(this.getAttribute('label')) || this.t('feedbackNotifications')); // prettier-ignore
    if (this.list.parentNode !== frame)
      frame.replaceChildren(this.list, this.polite, this.assertive);
    for (const button of this.list.querySelectorAll('.close')) {
      button.setAttribute('aria-label', this.t('feedbackDismiss'));
      button.setAttribute('title', this.t('feedbackDismiss'));
    }
  }
}
