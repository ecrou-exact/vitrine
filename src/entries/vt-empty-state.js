// @ts-check
/**
 * ES module that defines only <vt-empty-state> (dist/esm/vt-empty-state.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-empty-state.js"></script>
 */
import { VtEmptyState } from '../components/empty-state/vt-empty-state.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-empty-state')) customElements.define('vt-empty-state', VtEmptyState);

export { VtEmptyState };
export * from './api.js';
