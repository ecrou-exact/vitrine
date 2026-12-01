import { afterEach, describe, expect, it } from 'vitest';
import { imageSource, parseScreenshot } from '../../src/components/screenshot/screenshot.js';
import { VtScreenshot } from '../../src/components/screenshot/vt-screenshot.js';

if (!customElements.get('vt-screenshot')) customElements.define('vt-screenshot', VtScreenshot);

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('imageSource', () => {
  it('keeps safe addresses and turns raw base64 into a data URL', () => {
    expect(imageSource('/captures/a.png')).toBe('/captures/a.png');
    expect(imageSource(`${PNG.slice(0, 40)}\n${PNG.slice(40)}`)).toBe(
      `data:image/png;base64,${PNG}`,
    );
    expect(imageSource('/9j/4AAQSkZJRg==')).toBe('data:image/jpeg;base64,/9j/4AAQSkZJRg==');
  });

  it('refuses scripts and SVG', () => {
    expect(imageSource('javascript:alert(1)')).toBeNull();
    expect(imageSource('data:image/svg+xml;base64,PHN2Zz4=')).toBeNull();
    expect(imageSource(42)).toBeNull();
  });
});

describe('parseScreenshot', () => {
  it('reads JSON with the page, the date and a capture to compare', () => {
    const result = parseScreenshot(
      JSON.stringify({ screenshot: PNG, compare: '/old.png', page: 'https://x.example/', capture_time: 1790000000, title: 'X' }), // prettier-ignore
    );
    expect(result).toEqual({
      ok: true,
      shot: {
        src: `data:image/png;base64,${PNG}`,
        before: '/old.png',
        url: 'https://x.example/',
        title: 'X',
        date: 1790000000 * 1000,
        alt: '',
      },
    });
  });

  it('reports broken JSON and shows nothing without an image', () => {
    expect(parseScreenshot('{oops').ok).toBe(false);
    expect(parseScreenshot('{"image": "javascript:alert(1)"}')).toEqual({ ok: true, shot: null });
    expect(parseScreenshot('')).toEqual({ ok: true, shot: null });
  });
});

describe('<vt-screenshot>', () => {
  it('blurs, reveals and keeps the page address as text', async () => {
    const el = /** @type {any} */ (document.createElement('vt-screenshot'));
    el.setAttribute('blur', '');
    el.content = JSON.stringify({ image: '/a.png', url: 'https://evil.example/' });
    document.body.append(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const root = el.shadowRoot;
    expect(root.querySelector('.veil')).not.toBeNull();
    expect(root.querySelector('.shot-url').textContent).toBe('https://evil.example/');
    expect(root.querySelector('a[href*="evil"]')).toBeNull();
    expect(root.querySelector('img').getAttribute('alt')).toBe(
      'Screenshot of https://evil.example/',
    );
    root.querySelector('.reveal').click();
    expect(el.blurred).toBe(false);
    expect(root.querySelector('.veil')).toBeNull();
  });

  it('drops images from other origins with images="same-origin"', async () => {
    const el = /** @type {any} */ (document.createElement('vt-screenshot'));
    el.setAttribute('images', 'same-origin');
    el.content = 'https://elsewhere.example/a.png';
    document.body.append(el);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(el.shadowRoot.querySelector('img')).toBeNull();
  });
});
