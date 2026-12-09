// @ts-check
/**
 * Reads what `<vt-screenshot>` shows: an image address, a data URL, raw base64, or JSON
 * with the capture and its context (page address, date, an earlier capture to compare).
 *
 * @module components/screenshot/screenshot
 */
import { firstText, isObject, safeImage, toTime } from '../../core/data.js';

/**
 * @typedef {object} Screenshot
 * @property {string} src - The capture (checked address).
 * @property {string | null} before - An earlier capture to compare with.
 * @property {string} url - The page captured, as text (never a link).
 * @property {string} title - Title of the page.
 * @property {number | null} date - When it was captured (ms).
 * @property {string} alt - Text alternative.
 */

/** Image types recognized from the first bytes of raw base64. */
const MAGIC = Object.freeze([
  ['iVBORw0KGgo', 'image/png'],
  ['/9j/', 'image/jpeg'],
  ['R0lGOD', 'image/gif'],
  ['UklGR', 'image/webp'],
]);

/**
 * An image address: a URL or data URL kept when safe, or raw base64 of a PNG, JPEG, GIF or
 * WebP turned into a data URL. SVG is refused: it could carry scripts.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function imageSource(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const compact = trimmed.length > 64 ? trimmed.replace(/\s+/g, '') : trimmed;
  for (const [magic, type] of MAGIC) {
    if (compact.startsWith(magic) && /^[A-Za-z0-9+/]+=*$/.test(compact)) return safeImage(`data:${type};base64,${compact}`); // prettier-ignore
  }
  return safeImage(trimmed);
}

/**
 * @param {string} source
 * @returns {{ ok: true, shot: Screenshot | null } | { ok: false, error: 'json' | 'shape', message: string }}
 */
export function parseScreenshot(source) {
  const text = source.trim();
  if (!text) return { ok: true, shot: null };
  if (!text.startsWith('{')) {
    const src = imageSource(text);
    return { ok: true, shot: src ? { src, before: null, url: '', title: '', date: null, alt: '' } : null }; // prettier-ignore
  }
  /** @type {unknown} */
  let value;
  try {
    value = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: 'json', message: /** @type {Error} */ (error).message };
  }
  if (!isObject(value)) return { ok: false, error: 'shape', message: 'Expected an object.' };
  const src = imageSource(value.src ?? value.image ?? value.screenshot ?? value.png);
  if (!src) return { ok: true, shot: null };
  return {
    ok: true,
    shot: {
      src,
      before: imageSource(value.before ?? value.compare ?? value.previous),
      url: firstText(value, ['url', 'page', 'pageUrl', 'page_url'], 2000),
      title: firstText(value, ['title'], 500),
      date: toTime(value.date ?? value.captured ?? value.capture_time ?? value.timestamp),
      alt: firstText(value, ['alt'], 500),
    },
  };
}
