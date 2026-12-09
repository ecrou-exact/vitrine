// @ts-check
/**
 * ES module that defines only <vt-whois> (dist/esm/vt-whois.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-whois.js"></script>
 */
import { VtWhois } from '../components/whois/vt-whois.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-whois')) customElements.define('vt-whois', VtWhois);

export { VtWhois };
export * from './api.js';
