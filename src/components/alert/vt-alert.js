// @ts-check
import alertCss from '../../styles/alert.css?raw';
import { parseBoolean, parseEnum } from '../../core/attributes.js';
import { h } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { icon } from '../../core/icons.js';
import { TYPES, VtFeedback, actionControl, typeIcon } from '../feedback/feedback.js';

const VARIANTS = /** @type {const} */ (['simple', 'full']);
const LIVE = /** @type {const} */ (['auto', 'polite', 'assertive', 'off']);

/**
 * An inline message: information, success, warning or error, with a heading, a text, an
 * action and a close button. Errors and warnings are announced at once, the others politely;
 * `live="off"` for a message that is part of the page from the start.
 *
 * @element vt-alert
 * @since 0.16.0
 *
 * @attr {"info"|"success"|"warning"|"error"} type - Kind of message. Default: `info`.
 * @attr {string} heading - A short heading, in bold.
 * @attr {string} text - The message. Or write it inside the element, with your own markup.
 * @attr {boolean} dismissible - Show a close button.
 * @attr {string} action - Label of an action button.
 * @attr {string} action-href - Makes the action a link to this URL.
 * @attr {boolean} icon - Show the type's icon. Default: on (`icon="false"` hides it).
 * @attr {"simple"|"full"} variant - `simple`: a tinted box with a colored edge. `full`: a filled, bolder box. Default: `simple`.
 * @attr {"auto"|"polite"|"assertive"|"off"} live - How screen readers announce it. Default: `auto` (assertive for warnings and errors).
 * @attr {"auto"|"light"|"dark"} theme - Color theme.
 * @attr {string} lang-ui - Language of the interface strings.
 *
 * @prop {boolean} open - Shown, or dismissed (read and write).
 *
 * @prop {string} content - The text inside the element (read and write), set as text.
 *
 * @fires vt-action - The action was chosen. Detail: `{ action: "primary" }`.
 * @fires vt-dismiss - Closed with the button or `dismiss()`. Cancelable. Detail: `{ reason: "close" | "api" }`.
 *
 * @slot - The message, with your own markup (replaces `text`).
 * @slot actions - Buttons or links of your own.
 *
 * @csspart alert - The box.
 * @csspart icon - The type's icon.
 * @csspart heading - The heading.
 * @csspart text - The message.
 * @csspart action - The action.
 * @csspart close - The close button.
 *
 * @example
 * <vt-alert type="warning" heading="Card expiring" dismissible>
 *   Your card ends in March. Update it to keep your plan.
 * </vt-alert>
 */
export class VtAlert extends VtFeedback {
  static type = 'alert';

  static componentAttributes = ['type', 'heading', 'text', 'dismissible', 'action', 'action-href', 'icon', 'variant', 'live']; // prettier-ignore

  static styles = [alertCss];

  /** Shows the element again after `dismiss()`. */
  show() {
    this.hidden = false;
  }

  /**
   * Closes the message, unless a `vt-dismiss` listener cancels it.
   *
   * @param {"close" | "api"} [reason]
   * @returns {boolean} Whether it was closed.
   */
  dismiss(reason = 'api') {
    if (this.hidden) return false;
    if (!emit(this, EVENTS.DISMISS, { reason })) return false;
    this.hidden = true;
    return true;
  }

  get open() {
    return !this.hidden;
  }

  set open(value) {
    if (value) this.show();
    else this.dismiss();
  }

  /** @param {HTMLElement} frame */
  draw(frame) {
    const type = parseEnum(this.getAttribute('type'), TYPES, 'info');
    frame.dataset.type = type;
    frame.dataset.variant = parseEnum(this.getAttribute('variant'), VARIANTS, 'simple');
    const live = parseEnum(this.getAttribute('live'), LIVE, 'auto');
    const urgent = type === 'warning' || type === 'error';
    const role = live === 'off' ? null : live === 'assertive' || (live === 'auto' && urgent) ? 'alert' : 'status'; // prettier-ignore
    if (role) frame.setAttribute('role', role);
    else frame.removeAttribute('role');

    const heading = this.text('heading', 200);
    const label = this.text('action', 80);
    const showIcon = parseBoolean(this.getAttribute('icon')) ?? true;
    const content = h(
      'div',
      { class: 'content' },
      // The type is said in words for screen readers: the color and icon only show it.
      h('span', { class: 'sr-only', text: `${this.t(/** @type {any} */ (`feedbackType_${type}`))}: ` }), // prettier-ignore
      heading ? h('strong', { class: 'heading', part: 'heading', text: heading }) : null,
      h('div', { class: 'body', part: 'text' }, h('slot', {}, this.text('text', 2000) || null)),
      h(
        'div',
        { class: 'actions' },
        label ? actionControl({ label, href: this.getAttribute('action-href'), onClick: () => emit(this, EVENTS.ACTION, { action: 'primary' }) }) : null, // prettier-ignore
        h('slot', { attrs: { name: 'actions' } }),
      ),
    );
    const close = parseBoolean(this.getAttribute('dismissible'))
      ? h('button', { class: 'close', part: 'close', attrs: { type: 'button', 'aria-label': this.t('feedbackDismiss'), title: this.t('feedbackDismiss') }, on: { click: () => this.dismiss('close') } }, icon('close')) // prettier-ignore
      : null;
    frame.replaceChildren(...[showIcon ? typeIcon(type) : null, content, close].filter((n) => n !== null)); // prettier-ignore
    const actions = /** @type {HTMLElement} */ (content.querySelector('.actions'));
    const sync = () => {
      actions.hidden = !label && !this.querySelector(':scope > [slot="actions"]');
    };
    content.querySelector('slot[name="actions"]')?.addEventListener('slotchange', sync);
    sync();
  }
}
