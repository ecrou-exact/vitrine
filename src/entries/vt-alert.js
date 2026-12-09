// @ts-check
/**
 * ES module that defines only <vt-alert> (dist/esm/vt-alert.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-alert.js"></script>
 */
import { VtAlert } from '../components/alert/vt-alert.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-alert')) customElements.define('vt-alert', VtAlert);

export { VtAlert };
export * from './api.js';
