// @ts-check
/**
 * ES module that defines only <vt-domains> (dist/esm/vt-domains.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-domains.js"></script>
 */
import { VtDomains } from '../components/domains/vt-domains.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-domains')) customElements.define('vt-domains', VtDomains);

export { VtDomains };
export * from './api.js';
