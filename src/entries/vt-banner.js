// @ts-check
/**
 * ES module that defines only <vt-banner> (dist/esm/vt-banner.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-banner.js"></script>
 */
import { VtBanner } from '../components/alert/vt-banner.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-banner')) customElements.define('vt-banner', VtBanner);

export { VtBanner };
export * from './api.js';
