import { afterEach, describe, expect, it } from 'vitest';
import { VtPagination } from '../../src/components/pagination/vt-pagination.js';
import {
  pageCount,
  pageHref,
  pageItems,
  pageRange,
  parsePageSizes,
} from '../../src/components/pagination/pages.js';

if (!customElements.get('vt-pagination')) customElements.define('vt-pagination', VtPagination);

/**
 * @param {string} html
 * @returns {any}
 */
function mount(html) {
  document.body.innerHTML = html;
  return document.body.firstElementChild;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('pageItems', () => {
  it('lists every page when they fit', () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it('puts gaps around the current page with a constant length', () => {
    expect(pageItems(1, 20)).toEqual([1, 2, 3, 4, 5, 'gap-end', 20]);
    expect(pageItems(10, 20)).toEqual([1, 'gap-start', 9, 10, 11, 'gap-end', 20]);
    expect(pageItems(20, 20)).toEqual([1, 'gap-start', 16, 17, 18, 19, 20]);
    for (let page = 1; page <= 20; page++) expect(pageItems(page, 20)).toHaveLength(7);
  });
  it('follows siblings and boundaries', () => {
    expect(pageItems(10, 20, 2, 2)).toEqual([1, 2, 'gap-start', 8, 9, 10, 11, 12, 'gap-end', 19, 20]); // prettier-ignore
    expect(pageItems(10, 20, 0, 0)).toEqual(['gap-start', 10, 'gap-end']);
  });
  it('clamps the page and handles no pages', () => {
    expect(pageItems(99, 3)).toEqual([1, 2, 3]);
    expect(pageItems(1, 0)).toEqual([]);
  });
});

describe('page helpers', () => {
  it('counts pages and ranges', () => {
    expect(pageCount(243, 20)).toBe(13);
    expect(pageCount(0, 20)).toBe(1);
    expect(pageRange(13, 20, 243)).toEqual({ from: 241, to: 243 });
    expect(pageRange(1, 20, 0)).toEqual({ from: 0, to: 0 });
  });
  it('fills link templates and parses page sizes', () => {
    expect(pageHref('?page={page}&from={offset}&n={size}', 3, 20)).toBe('?page=3&from=40&n=20');
    expect(parsePageSizes('50, 10;25 10 x -5 0')).toEqual([10, 25, 50]);
    expect(parsePageSizes(null)).toEqual([]);
  });
});

describe('<vt-pagination>', () => {
  it('draws numbers with the current page and fires vt-page-change', async () => {
    const el = mount('<vt-pagination total="243" page-size="20" page="3"></vt-pagination>');
    await flush();
    expect(el.pageCount).toBe(13);
    const current = el.shadowRoot.querySelector('[aria-current="page"]');
    expect(current.textContent).toBe('3');
    /** @type {any[]} */
    const seen = [];
    el.addEventListener('vt-page-change', (/** @type {CustomEvent} */ e) => seen.push(e.detail));
    el.shadowRoot.querySelector('[data-page="4"]').click();
    expect(seen[0]).toMatchObject({
      page: 4,
      previous: 3,
      pageSize: 20,
      offset: 60,
      pageCount: 13,
    });
    expect(el.page).toBe(4);
  });

  it('does not change the page when the event is canceled', async () => {
    const el = mount('<vt-pagination pages="5"></vt-pagination>');
    await flush();
    el.addEventListener('vt-page-change', (/** @type {Event} */ e) => e.preventDefault());
    el.next();
    expect(el.page).toBe(1);
  });

  it('disables previous on the first page, and loops when asked', async () => {
    const el = mount('<vt-pagination pages="5"></vt-pagination>');
    await flush();
    expect(el.shadowRoot.querySelector('.previous').disabled).toBe(true);
    el.setAttribute('loop', '');
    el.previous();
    expect(el.page).toBe(5);
  });

  it('renders every variant', async () => {
    for (const variant of ['numbers', 'simple', 'compact', 'dots', 'more', 'bar', 'full']) {
      const el = mount(`<vt-pagination variant="${variant}" total="100" page="2"></vt-pagination>`); // prettier-ignore
      await flush();
      expect(el.shadowRoot.querySelector('.pagination').dataset.variant).toBe(variant);
    }
    const simple = mount('<vt-pagination variant="simple" pages="12" page="4"></vt-pagination>');
    await flush();
    expect(simple.shadowRoot.querySelector('.status').textContent).toBe('Page 4 of 12');
    const more = mount('<vt-pagination variant="more" total="45" page-size="20"></vt-pagination>');
    await flush();
    expect(more.shadowRoot.querySelector('.more').textContent).toBe('Show more (20 of 45)');
    more.shadowRoot.querySelector('.more').click();
    await flush();
    more.shadowRoot.querySelector('.more').click();
    await flush();
    expect(more.shadowRoot.querySelector('.more')).toBeNull();
    expect(more.shadowRoot.querySelector('.status').textContent).toBe('All 45 shown');
  });

  it('makes pages links only for safe URLs', async () => {
    const el = mount('<vt-pagination pages="3" href="?page={page}"></vt-pagination>');
    await flush();
    expect(el.shadowRoot.querySelector('a[data-page="2"]').getAttribute('href')).toBe('?page=2');
    const bad = mount('<vt-pagination pages="3" href="javascript:alert({page})"></vt-pagination>');
    await flush();
    expect(bad.shadowRoot.querySelector('a')).toBeNull();
  });

  it('keeps the first item in view when the page size changes', async () => {
    const el = mount('<vt-pagination total="100" page-size="10" page="5" page-sizes="10,25"></vt-pagination>'); // prettier-ignore
    await flush();
    el.setPageSize(25);
    expect(el.page).toBe(2);
    expect(el.shadowRoot.querySelector('select')).not.toBeNull();
  });

  it('jumps to a page from the field', async () => {
    const el = mount('<vt-pagination pages="40" jump></vt-pagination>');
    await flush();
    const input = el.shadowRoot.querySelector('.jump input');
    input.value = '33';
    el.shadowRoot.querySelector('.jump').requestSubmit();
    expect(el.page).toBe(33);
  });

  it('speaks French', async () => {
    const el = mount('<vt-pagination variant="simple" pages="3" lang-ui="fr"></vt-pagination>');
    await flush();
    expect(el.shadowRoot.querySelector('.status').textContent).toBe('Page 1 sur 3');
  });
});
