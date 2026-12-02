/*! Vitrine v0.16.1 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as t}from"./chunk-2K2RRRJ2.js";var e=`/* <vt-banner>: edge to edge, centered, heading and text on one line when they fit. */
:host([position='sticky']) {
  position: sticky;
  top: 0;
  z-index: 50;
}

.banner {
  align-items: center;
  justify-content: center;
  padding: var(--_space-2) var(--_space-4);
  border-width: 0 0 1px;
  border-radius: 0;
  text-align: center;
}

.banner[data-variant='full'] {
  border-bottom: 2px solid var(--_tone);
  background: color-mix(in srgb, var(--_tone) 22%, var(--_surface));
  font-weight: 550;
}

.banner .content {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  column-gap: var(--_space-2);
}

.banner .actions {
  margin-top: 0;
}

.banner .close {
  margin: -4px -8px -4px auto;
}
`;var n=class extends t{static type="banner";static componentAttributes=[...t.componentAttributes,"position"];static styles=[...t.styles,e]};export{n as a};
//# sourceMappingURL=chunk-ZJIPRD3A.js.map
