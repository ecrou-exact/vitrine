// @ts-check
/**
 * ES module that defines only <vt-toast> (dist/esm/vt-toast.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-toast.js"></script>
 */
import { VtToast } from '../components/toast/vt-toast.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-toast')) customElements.define('vt-toast', VtToast);

export { VtToast };
export * from './api.js';
