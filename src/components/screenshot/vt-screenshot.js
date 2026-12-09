// @ts-check
import syntaxCss from '../../styles/syntax.css?raw';
import codeCss from '../../styles/code.css?raw';
import dataCss from '../../styles/data.css?raw';
import screenshotCss from '../../styles/screenshot.css?raw';
import { parseBoolean, parseEnum } from '../../core/attributes.js';
import { VtDataElement } from '../../core/data-element.js';
import { h, uid } from '../../core/dom.js';
import { EVENTS, emit } from '../../core/events.js';
import { defineStrings } from '../../core/i18n.js';
import { iconButton } from '../../core/ui.js';
import { isSameOrigin } from '../../core/urls.js';
import { parseScreenshot } from './screenshot.js';
import { en as strings, fr as stringsFr } from './strings.js';

defineStrings({ en: strings, fr: stringsFr });

/** @typedef {import('./screenshot.js').Screenshot} Screenshot */

/** Zoom steps; `fit` fills the width. */
export const ZOOMS = Object.freeze([0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4]);
const COMPARES = /** @type {const} */ (['slider', 'side']);
const POLICIES = /** @type {const} */ (['allow', 'same-origin']);

/**
 * Shows a capture of a web page (a Lookyloo, Playwright or browser screenshot): zoom from
 * "fit to width" to 400 %, panning by scrolling, an optional blur for captures that may show
 * harmful or sensitive content, and a before / after comparison with a slider or side by
 * side. The page address and the capture date are shown as text, never as links.
 *
 * The content is an image address, a data URL, raw base64 (PNG, JPEG, GIF, WebP), or JSON:
 * `{ "image", "before", "url", "title", "date", "alt" }`. SVG is refused.
 *
 * @element vt-screenshot
 * @since 0.16.0
 *
 * @attr {boolean} blur - Start blurred, with a button to show it.
 * @attr {"slider"|"side"} compare - With a `before` image: slider over the capture (default) or side by side.
 * @attr {string} zoom - Starting zoom: `fit` (default) or a factor (`1`, `2`).
 * @attr {"allow"|"same-origin"} images - Images from any origin (default), or only this one.
 *
 * @prop {string} content - The address, base64 or JSON text.
 * @prop {number | "fit"} zoomLevel - The zoom (read and write).
 * @prop {boolean} blurred - Blurred now (read and write).
 *
 * @fires vt-ready - Rendered. Detail: `{ type: "screenshot" }`.
 * @fires vt-toggle - The blur was turned on or off. Detail: `{ blurred }`.
 * @fires vt-error - Loading failure. Detail: `{ message, cause }`.
 *
 * @csspart toolbar - Zoom, blur and comparison controls.
 * @csspart stage - The scrollable area.
 * @csspart image - The capture.
 * @csspart before - The earlier capture.
 * @csspart range - The comparison slider.
 * @csspart veil - The notice over a blurred capture.
 * @csspart info - Page address, date and size.
 *
 * @example
 * <vt-screenshot variant="full" blur>
 *   {"image": "/captures/login.png", "url": "https://login.example.net/", "date": "2026-11-28T10:00:00Z"}
 * </vt-screenshot>
 */
export class VtScreenshot extends VtDataElement {
  static type = 'screenshot';

  static componentAttributes = Object.freeze(['blur', 'compare', 'zoom', 'images']);

  static presets = {
    simple: {},
    full: { header: true, dot: true, fullscreen: true },
  };

  static styles = [syntaxCss, codeCss, dataCss, screenshotCss];

  constructor() {
    super();
    this.panelId = uid('panel');
    /** @type {number | 'fit' | null} Set by the reader; `null` follows `zoom`. */
    this.zoomState = null;
    /** @type {boolean | null} Set by the reader; `null` follows `blur`. */
    this.blurState = null;
    /** Position of the comparison, 0 to 100. */
    this.position = 50;
    /** @type {'slider' | 'side' | null} */
    this.compareState = null;
    /** @type {{ width: number, height: number } | null} */
    this.natural = null;
  }

  contentChanged() {
    this.natural = null;
    this.blurState = null;
  }

  /** @returns {number | 'fit'} */
  get zoomLevel() {
    if (this.zoomState !== null) return this.zoomState;
    const value = Number(this.getAttribute('zoom'));
    return Number.isFinite(value) && value > 0 ? Math.min(Math.max(value, ZOOMS[0]), ZOOMS[ZOOMS.length - 1]) : 'fit'; // prettier-ignore
  }

  set zoomLevel(value) {
    this.zoomState = value === 'fit' ? 'fit' : Math.min(Math.max(Number(value) || 1, ZOOMS[0]), ZOOMS[ZOOMS.length - 1]); // prettier-ignore
    this.applyZoom();
  }

  get blurred() {
    return this.blurState ?? parseBoolean(this.getAttribute('blur')) ?? false;
  }

  set blurred(value) {
    if (Boolean(value) === this.blurred) return;
    this.blurState = Boolean(value);
    this.render();
    emit(this, EVENTS.TOGGLE, { blurred: this.blurState });
  }

  /** @returns {'slider' | 'side'} */
  get compareMode() {
    return this.compareState ?? parseEnum(this.getAttribute('compare'), COMPARES, 'slider');
  }

  /** @returns {Screenshot | null} */
  get shot() {
    const result = parseScreenshot(this.text ?? '');
    if (!result.ok || !result.shot) return null;
    const shot = result.shot;
    if (parseEnum(this.getAttribute('images'), POLICIES, 'allow') !== 'same-origin') return shot;
    if (!isSameOrigin(shot.src)) return null;
    return { ...shot, before: shot.before && isSameOrigin(shot.before) ? shot.before : null };
  }

  /** @param {HTMLElement} frame */
  renderContent(frame) {
    const result = parseScreenshot(this.text ?? '');
    const body = h('div', { class: 'body data-body screenshot-body', part: 'body' });
    const shot = this.shot;
    if (!result.ok) body.append(this.dataNotice(result));
    else if (!shot) body.append(h('p', { class: 'data-none', text: this.t('screenshotEmpty') }));
    else body.append(this.toolbar(shot), this.stage(shot), this.info(shot));
    this.frameWith(frame, body, this.panelId, { file: 'screenshot.json', download: false, badge: 'PNG' }); // prettier-ignore
    this.applyZoom();
  }

  /**
   * @param {Screenshot} shot
   * @returns {HTMLElement}
   */
  toolbar(shot) {
    const t = this.t;
    const zoom = this.zoomLevel;
    const step = (/** @type {number} */ direction) => {
      const current = this.zoomLevel === 'fit' ? this.fitFactor() : /** @type {number} */ (this.zoomLevel); // prettier-ignore
      const next = direction > 0 ? ZOOMS.find((z) => z > current + 0.001) : [...ZOOMS].reverse().find((z) => z < current - 0.001); // prettier-ignore
      if (next) this.zoomLevel = next;
    };
    const compare = shot.before
      ? h(
          'div',
          {
            class: 'compare-modes',
            attrs: { role: 'group', 'aria-label': t('screenshotCompare') },
          },
          ...COMPARES.map((mode) =>
            h('button', {
              class: 'text-btn',
              text: mode === 'slider' ? t('screenshotSlider') : t('screenshotSideBySide'),
              attrs: { type: 'button', 'aria-pressed': String(this.compareMode === mode), 'data-focus-key': `compare-${mode}` }, // prettier-ignore
              on: {
                click: () => {
                  this.compareState = mode;
                  this.render();
                },
              },
            }),
          ),
        )
      : null;
    return h(
      'div',
      { class: 'screenshot-toolbar', part: 'toolbar' },
      iconButton({ icon: 'minus', label: t('screenshotZoomOut'), key: 'zoom-out', onClick: () => step(-1) }), // prettier-ignore
      h('span', {
        class: 'zoom-value',
        attrs: { 'aria-live': 'polite' },
        text: this.zoomText(zoom),
      }),
      iconButton({ icon: 'plus', label: t('screenshotZoomIn'), key: 'zoom-in', onClick: () => step(1) }), // prettier-ignore
      h('button', { class: 'text-btn', text: t('screenshotFit'), attrs: { type: 'button', 'aria-pressed': String(zoom === 'fit'), 'data-focus-key': 'zoom-fit' }, on: { click: () => (this.zoomLevel = 'fit') } }), // prettier-ignore
      h('button', { class: 'text-btn', text: t('screenshotActual'), attrs: { type: 'button', 'aria-pressed': String(zoom === 1), 'data-focus-key': 'zoom-actual' }, on: { click: () => (this.zoomLevel = 1) } }), // prettier-ignore
      iconButton({ icon: this.blurred ? 'eye-off' : 'eye', label: t('screenshotBlur'), key: 'blur', pressed: this.blurred, onClick: () => (this.blurred = !this.blurred) }), // prettier-ignore
      compare,
    );
  }

  /**
   * @param {number | 'fit'} zoom
   * @returns {string}
   */
  zoomText(zoom) {
    return zoom === 'fit' ? this.t('screenshotZoomFit') : `${Math.round(zoom * 100)}%`;
  }

  /**
   * @param {Screenshot} shot
   * @returns {HTMLElement}
   */
  stage(shot) {
    const t = this.t;
    const alt = shot.alt || (shot.url ? t('screenshotAlt', { url: shot.url }) : t('screenshotAltPlain')); // prettier-ignore
    const after = this.image(shot.src, alt, 'image');
    /** @type {HTMLElement} */
    let canvas;
    if (!shot.before) canvas = h('div', { class: 'canvas' }, after);
    else if (this.compareMode === 'side') {
      canvas = h(
        'div',
        { class: 'canvas side' },
        h('figure', {}, this.image(shot.before, `${t('screenshotBefore')}: ${alt}`, 'before'), h('figcaption', { text: t('screenshotBefore') })), // prettier-ignore
        h('figure', {}, after, h('figcaption', { text: t('screenshotAfter') })),
      );
    } else {
      const before = this.image(shot.before, `${t('screenshotBefore')}: ${alt}`, 'before');
      before.classList.add('overlay');
      canvas = h('div', { class: 'canvas slider' }, after, before);
      canvas.style.setProperty('--_position', `${this.position}%`);
    }
    const stage = h(
      'div',
      {
        class: `screenshot-stage${this.blurred ? ' blurred' : ''}`,
        part: 'stage',
        // Scrollable when zoomed in: reachable with the keyboard to pan with the arrows.
        attrs: { tabindex: '0', role: 'region', 'aria-label': alt },
        on: {
          wheel: (event) => {
            const wheel = /** @type {WheelEvent} */ (event);
            if (!wheel.ctrlKey && !wheel.metaKey) return;
            wheel.preventDefault();
            const current = this.zoomLevel === 'fit' ? this.fitFactor() : /** @type {number} */ (this.zoomLevel); // prettier-ignore
            this.zoomLevel = Math.min(Math.max(current * (wheel.deltaY < 0 ? 1.15 : 1 / 1.15), ZOOMS[0]), ZOOMS[ZOOMS.length - 1]); // prettier-ignore
          },
          keydown: (event) => {
            const key = /** @type {KeyboardEvent} */ (event).key;
            if (key === '+' || key === '=')
              /** @type {HTMLElement} */ (this.root.querySelector('[data-focus-key="zoom-in"]'))?.click(); // prettier-ignore
            else if (key === '-')
              /** @type {HTMLElement} */ (this.root.querySelector('[data-focus-key="zoom-out"]'))?.click(); // prettier-ignore
            else if (key === '0') this.zoomLevel = 'fit';
          },
        },
      },
      canvas,
    );
    const parts = [stage];
    if (shot.before && this.compareMode === 'slider') {
      const range = h('input', {
        class: 'compare-range',
        part: 'range',
        attrs: { type: 'range', min: '0', max: '100', step: '1', value: String(this.position), 'aria-label': t('screenshotPosition'), 'data-focus-key': 'range' }, // prettier-ignore
        on: {
          input: () => {
            this.position = Number(/** @type {HTMLInputElement} */ (range).value);
            canvas.style.setProperty('--_position', `${this.position}%`);
          },
        },
      });
      parts.push(
        h(
          'div',
          { class: 'compare-bar' },
          h('span', { text: t('screenshotBefore') }),
          range,
          h('span', { text: t('screenshotAfter') }),
        ),
      );
    }
    if (this.blurred) {
      stage.setAttribute('aria-describedby', `${this.panelId}-veil`);
      parts.push(
        h(
          'div',
          { class: 'veil', part: 'veil', attrs: { id: `${this.panelId}-veil` } },
          h('p', { text: t('screenshotBlurred') }),
          h('button', { class: 'reveal', text: t('screenshotReveal'), attrs: { type: 'button', 'data-focus-key': 'reveal' }, on: { click: () => (this.blurred = false) } }), // prettier-ignore
        ),
      );
    }
    return h('div', { class: 'screenshot-view' }, ...parts);
  }

  /**
   * @param {string} src - Already checked.
   * @param {string} alt
   * @param {string} part
   * @returns {HTMLImageElement}
   */
  image(src, alt, part) {
    const img = /** @type {HTMLImageElement} */ (
      h('img', {
        part,
        attrs: { src, alt, decoding: 'async', referrerpolicy: 'no-referrer', draggable: 'false' },
        on: {
          load: () => {
            if (part !== 'image') return;
            this.natural = { width: img.naturalWidth, height: img.naturalHeight };
            const size = this.root.querySelector('.shot-size');
            if (size) size.textContent = this.t('screenshotSize', { width: img.naturalWidth, height: img.naturalHeight }); // prettier-ignore
            this.applyZoom();
          },
          error: () => {
            img.classList.add('failed');
            img.setAttribute('alt', this.t('screenshotFailed'));
          },
        },
      })
    );
    return img;
  }

  /**
   * @param {Screenshot} shot
   * @returns {HTMLElement}
   */
  info(shot) {
    const t = this.t;
    return h(
      'div',
      { class: 'screenshot-info', part: 'info' },
      shot.title ? h('strong', { class: 'shot-title', text: shot.title }) : null,
      shot.url ? h('code', { class: 'shot-url', text: shot.url }) : null,
      shot.date !== null
        ? h('span', { text: t('screenshotCaptured', { date: this.formatDate(shot.date) }) })
        : null,
      h('span', {
        class: 'shot-size',
        text: this.natural ? t('screenshotSize', this.natural) : '',
      }),
    );
  }

  /** The zoom factor that fits the width (1 when the image is not loaded yet). */
  fitFactor() {
    const stage = this.root.querySelector('.screenshot-stage');
    if (!this.natural || !stage) return 1;
    const columns = this.compareMode === 'side' && this.shot?.before ? 2 : 1;
    return Math.min(4, stage.clientWidth / columns / this.natural.width) || 1;
  }

  /** Sizes the images for the zoom, without rebuilding them (the scroll position stays). */
  applyZoom() {
    const zoom = this.zoomLevel;
    const canvas = /** @type {HTMLElement | null} */ (this.root.querySelector('.screenshot-stage .canvas')); // prettier-ignore
    if (!canvas) return;
    canvas.dataset.zoom = zoom === 'fit' ? 'fit' : 'fixed';
    if (zoom !== 'fit' && this.natural)
      canvas.style.setProperty('--_width', `${Math.round(this.natural.width * zoom)}px`); // prettier-ignore
    else canvas.style.removeProperty('--_width');
    const value = this.root.querySelector('.zoom-value');
    if (value) value.textContent = this.zoomText(zoom);
    for (const [key, on] of /** @type {[string, boolean][]} */ ([
      ['zoom-fit', zoom === 'fit'],
      ['zoom-actual', zoom === 1],
    ]))
      // prettier-ignore
      this.root.querySelector(`[data-focus-key="${key}"]`)?.setAttribute('aria-pressed', String(on));
  }
}
