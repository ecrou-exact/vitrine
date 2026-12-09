// @ts-check
/**
 * Interface strings of <vt-screenshot>, registered by its module with `defineStrings()`
 * so other modules do not carry them.
 *
 * @module components/screenshot/strings
 */

export const en = Object.freeze({
  screenshotAlt: 'Screenshot of {url}',
  screenshotAltPlain: 'Screenshot',
  screenshotBefore: 'Before',
  screenshotAfter: 'After',
  screenshotZoomIn: 'Zoom in',
  screenshotZoomOut: 'Zoom out',
  screenshotFit: 'Fit to width',
  screenshotActual: 'Actual size',
  screenshotZoom: 'Zoom {percent}%',
  screenshotZoomFit: 'Fit',
  screenshotBlur: 'Blur the capture',
  screenshotBlurred: 'This capture is blurred: it may show harmful or sensitive content.',
  screenshotReveal: 'Show it',
  screenshotCompare: 'Comparison',
  screenshotSlider: 'Slider',
  screenshotSideBySide: 'Side by side',
  screenshotPosition: 'Position of the comparison',
  screenshotCaptured: 'Captured {date}',
  screenshotSize: '{width} × {height} px',
  screenshotEmpty: 'No screenshot to show.',
  screenshotFailed: 'This image could not be loaded.',
});

/** @type {Readonly<Record<keyof typeof en, string>>} */
export const fr = Object.freeze({
  screenshotAlt: 'Capture d’écran de {url}',
  screenshotAltPlain: 'Capture d’écran',
  screenshotBefore: 'Avant',
  screenshotAfter: 'Après',
  screenshotZoomIn: 'Zoomer',
  screenshotZoomOut: 'Dézoomer',
  screenshotFit: 'Ajuster à la largeur',
  screenshotActual: 'Taille réelle',
  screenshotZoom: 'Zoom {percent} %',
  screenshotZoomFit: 'Ajusté',
  screenshotBlur: 'Flouter la capture',
  screenshotBlurred:
    'Cette capture est floutée : elle peut montrer un contenu dangereux ou sensible.',
  screenshotReveal: 'L’afficher',
  screenshotCompare: 'Comparaison',
  screenshotSlider: 'Curseur',
  screenshotSideBySide: 'Côte à côte',
  screenshotPosition: 'Position de la comparaison',
  screenshotCaptured: 'Capturée {date}',
  screenshotSize: '{width} × {height} px',
  screenshotEmpty: 'Aucune capture à afficher.',
  screenshotFailed: 'Cette image n’a pas pu être chargée.',
});
