// @ts-check
/**
 * ES module that defines only <vt-pagination> (dist/esm/vt-pagination.js). Code shared with other
 * components is split into common chunks and loaded once.
 *
 * @example
 * <script type="module" src="https://cdn.jsdelivr.net/gh/ecrou-exact/vitrine@0/dist/esm/vt-pagination.js"></script>
 */
import { VtPagination } from '../components/pagination/vt-pagination.js';
import { useAssetsFrom } from './assets.js';

useAssetsFrom(new URL('../', import.meta.url));
if (!customElements.get('vt-pagination')) customElements.define('vt-pagination', VtPagination);

export { VtPagination };
export * from './api.js';
