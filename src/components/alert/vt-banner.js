// @ts-check
import bannerCss from '../../styles/banner.css?raw';
import { VtAlert } from './vt-alert.js';

/**
 * A message across the page or a section: maintenance, a new version, an expiring trial. The
 * same attributes as `<vt-alert>`, laid out edge to edge with the text centered; `position`
 * keeps it at the top while the page scrolls.
 *
 * @element vt-banner
 * @since 0.16.0
 *
 * @attr {"info"|"success"|"warning"|"error"} type - Kind of message. Default: `info`.
 * @attr {string} heading - A short heading, in bold, before the text.
 * @attr {string} text - The message. Or write it inside the element, with your own markup.
 * @attr {boolean} dismissible - Show a close button.
 * @attr {string} action - Label of an action button.
 * @attr {string} action-href - Makes the action a link to this URL.
 * @attr {boolean} icon - Show the type's icon. Default: on.
 * @attr {"simple"|"full"} variant - `simple`: tinted. `full`: a stronger tint and a bold text. Default: `simple`.
 * @attr {"static"|"sticky"} position - `sticky` keeps it at the top while the page scrolls. Default: `static`.
 * @attr {"auto"|"polite"|"assertive"|"off"} live - How screen readers announce it. Default: `auto`.
 * @attr {"auto"|"light"|"dark"} theme - Color theme.
 * @attr {string} lang-ui - Language of the interface strings.
 *
 * @prop {boolean} open - Shown, or dismissed (read and write).
 *
 * @fires vt-action - The action was chosen. Detail: `{ action: "primary" }`.
 * @fires vt-dismiss - Closed. Cancelable. Detail: `{ reason: "close" | "api" }`.
 *
 * @slot - The message, with your own markup.
 * @slot actions - Buttons or links of your own.
 *
 * @csspart banner - The bar.
 * @csspart icon - The type's icon.
 * @csspart heading - The heading.
 * @csspart text - The message.
 * @csspart action - The action.
 * @csspart close - The close button.
 *
 * @example
 * <vt-banner type="warning" action="See the status page" action-href="/status" dismissible>
 *   Scheduled maintenance on Sunday from 02:00 to 04:00 UTC.
 * </vt-banner>
 */
export class VtBanner extends VtAlert {
  static type = 'banner';

  static componentAttributes = [...VtAlert.componentAttributes, 'position'];

  static styles = [...VtAlert.styles, bannerCss];
}
