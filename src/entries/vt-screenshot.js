// @ts-check
/**
 * ES module that defines only <vt-screenshot> (dist/esm/vt-screenshot.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-screenshot.js"></script>
 */
import { VtScreenshot } from '../components/screenshot/vt-screenshot.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-screenshot')) customElements.define('vt-screenshot', VtScreenshot);

export { VtScreenshot };
export * from './api.js';
