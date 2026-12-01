// @ts-check
import emptyCss from '../../styles/empty-state.css?raw';
import { parseEnum } from '../../core/attributes.js';
import { h } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { VtFeedback, actionControl, feedbackIcon } from '../feedback/feedback.js';

const VARIANTS = /** @type {const} */ (['simple', 'full']);
const SIZES = /** @type {const} */ (['compact', 'normal', 'large']);

/**
 * What to show when there is nothing yet: an icon, a heading, a short text and an action
 * ("No invoices yet" / "Create an invoice"). The text can be written inside the element,
 * with its own markup; buttons of your own go in the `actions` slot.
 *
 * @element vt-empty-state
 * @since 0.16.0
 *
 * @attr {string} heading - The heading. Default: "Nothing here yet".
 * @attr {string} text - The text under the heading. Or write it inside the element.
 * @attr {string} icon - A built-in icon (`inbox`, `search`, `folder`, `file`, `upload`, `user`, `calendar`, `alert`, `info`…), or `none`. Default: `inbox`.
 * @attr {string} action - Label of the main action button.
 * @attr {string} action-href - Makes the main action a link to this URL.
 * @attr {string} secondary-action - Label of a second, quieter action.
 * @attr {string} secondary-href - Makes the second action a link.
 * @attr {"simple"|"full"} variant - `full` draws a dashed panel around it. Default: `simple`.
 * @attr {"compact"|"normal"|"large"} size - Spacing and icon size. Default: `normal`.
 * @attr {"auto"|"light"|"dark"} theme - Color theme.
 * @attr {string} lang-ui - Language of the interface strings.
 *
 * @prop {string} content - The text inside the element (read and write), set as text.
 *
 * @fires vt-action - An action was chosen. Detail: `{ action: "primary" | "secondary" }`.
 *
 * @slot - The text, with your own markup (replaces `text`).
 * @slot icon - An icon or illustration of your own.
 * @slot actions - Buttons or links of your own, after the built-in ones.
 *
 * @csspart empty-state - The wrapper.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart text - The text.
 * @csspart actions - The row of actions.
 * @csspart action - The main action.
 * @csspart secondary-action - The second action.
 *
 * @example
 * <vt-empty-state heading="No invoices yet" action="Create an invoice">
 *   Invoices you create or import appear here.
 * </vt-empty-state>
 */
export class VtEmptyState extends VtFeedback {
  static type = 'empty-state';

  static componentAttributes = ['heading', 'text', 'icon', 'action', 'action-href', 'secondary-action', 'secondary-href', 'variant', 'size']; // prettier-ignore

  static styles = [emptyCss];

  /** @param {HTMLElement} frame */
  draw(frame) {
    frame.dataset.variant = parseEnum(this.getAttribute('variant'), VARIANTS, 'simple');
    frame.dataset.size = parseEnum(this.getAttribute('size'), SIZES, 'normal');
    const iconName = this.getAttribute('icon')?.trim() || 'inbox';
    const art = h(
      'div',
      { class: 'art', part: 'icon', attrs: { 'aria-hidden': 'true' } },
      h('slot', { attrs: { name: 'icon' } }, iconName === 'none' ? null : feedbackIcon(iconName)), // prettier-ignore
    );
    const heading = h('h2', { class: 'heading', part: 'heading', text: this.text('heading', 200) || this.t('feedbackEmpty') }); // prettier-ignore
    const body = h(
      'div',
      { class: 'body', part: 'text' },
      h('slot', {}, this.text('text') || null),
    );
    const label = this.text('action', 80);
    const second = this.text('secondary-action', 80);
    const actions = h(
      'div',
      { class: 'actions', part: 'actions' },
      label ? actionControl({ label, href: this.getAttribute('action-href'), onClick: () => this.choose('primary') }) : null, // prettier-ignore
      second ? actionControl({ label: second, href: this.getAttribute('secondary-href'), className: 'secondary-action', part: 'secondary-action', onClick: () => this.choose('secondary') }) : null, // prettier-ignore
      h('slot', { attrs: { name: 'actions' } }),
    );
    frame.replaceChildren(art, heading, body, actions);
    const sync = () => {
      art.hidden = !art.querySelector('.icon') && !this.querySelector(':scope > [slot="icon"]');
      body.hidden = !this.text('text') && !this.hasOwnText();
    };
    for (const slot of frame.querySelectorAll('slot')) slot.addEventListener('slotchange', sync);
    sync();
  }

  /** Whether the element has text or elements of its own for the default slot. */
  hasOwnText() {
    return [...this.childNodes].some((node) =>
      node.nodeType === Node.TEXT_NODE
        ? Boolean(node.textContent?.trim())
        : node.nodeType === Node.ELEMENT_NODE &&
          !(/** @type {Element} */ (node).hasAttribute('slot')),
    );
  }

  /** @param {"primary" | "secondary"} action */
  choose(action) {
    emit(this, EVENTS.ACTION, { action });
  }
}
