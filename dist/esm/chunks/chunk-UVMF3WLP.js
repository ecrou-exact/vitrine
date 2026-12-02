/*! Vitrine v0.16.3 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{N as k,O as d,aa as a,e as p,j as h,l as f,o as s,s as u}from"./chunk-NN4Y6D5V.js";import{h as l,k as m,l as g,m as b,o as y,p as c,r as v,w as x,x as _}from"./chunk-G7A2ZWHF.js";var w=`/*
 * Shared by the feedback components (<vt-empty-state>, <vt-alert>, <vt-banner>, <vt-toast>):
 * host display, type colors, icons, action buttons and the close button.
 */
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

.feedback {
  --_tone: var(--_info);
  color: var(--_fg);
  font-family: var(--_font-ui);
  font-size: var(--_font-size-ui);
  line-height: 1.5;
}

[data-type='success'] {
  --_tone: var(--_success);
}

[data-type='warning'] {
  --_tone: var(--_warning);
}

[data-type='error'] {
  --_tone: var(--_danger);
}

.type-icon {
  display: inline-flex;
  flex: none;
  color: var(--_tone);
}

.icon {
  width: 20px;
  height: 20px;
}

.heading {
  margin: 0;
  font-size: inherit;
  font-weight: 650;
}

.body {
  margin: 0;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-2);
}

.action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 var(--_space-3);
  border: 1px solid transparent;
  border-radius: var(--_radius-sm, 6px);
  background: var(--_accent);
  color: var(--_on-accent, #fff);
  font: inherit;
  font-weight: 600;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
}

.action:hover {
  background: color-mix(in srgb, var(--_accent) 88%, var(--_fg));
}

.secondary-action {
  border-color: var(--_border-strong, var(--_border));
  background: transparent;
  color: var(--_fg);
}

.secondary-action:hover {
  background: var(--_surface-sunken);
}

.close {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--_radius-sm, 6px);
  background: transparent;
  color: var(--_fg-muted);
  cursor: pointer;
}

.close .icon {
  width: 16px;
  height: 16px;
}

.close:hover {
  background: color-mix(in srgb, var(--_fg) 10%, transparent);
  color: var(--_fg);
}

:is(.action, .secondary-action, .close):focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

::slotted(*) {
  margin: 0;
}

[hidden] {
  display: none !important;
}
`;var T=Object.freeze({feedbackDismiss:"Dismiss",feedbackNotifications:"Notifications",feedbackEmpty:"Nothing here yet",feedbackType_info:"Information",feedbackType_success:"Success",feedbackType_warning:"Warning",feedbackType_error:"Error"}),S=Object.freeze({feedbackDismiss:"Fermer",feedbackNotifications:"Notifications",feedbackEmpty:"Rien pour l\u2019instant",feedbackType_info:"Information",feedbackType_success:"Succ\xE8s",feedbackType_warning:"Avertissement",feedbackType_error:"Erreur"});b({en:T,fr:S});var K=["info","success","warning","error"],M="http://www.w3.org/2000/svg",A=Object.freeze({info:[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]],success:[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]],warning:[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]],error:[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]],inbox:[["path",{d:"M22 12h-6l-2 3h-4l-2-3H2"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}]]});function N(r){let e=A[r];if(!Object.hasOwn(A,r))return k(r)?d(r):null;let t=d("__none");for(let[o,n]of e){let i=document.createElementNS(M,o);for(let[C,O]of Object.entries(n))i.setAttribute(C,O);t.append(i)}return t}var I=["auto","full","reduce"],j=Object.freeze(["theme","lang-ui","motion"]);function V({label:r,href:e,className:t="action",part:o="action",onClick:n}){let i=e?.trim();return i&&u(i)?s("a",{class:t,part:o,text:r,attrs:{href:i},on:n?{click:n}:{}}):s("button",{class:t,part:o,text:r,attrs:{type:"button"},on:n?{click:n}:{}})}function Z(r){return s("span",{class:"type-icon",part:"icon"},N(r))}var E=class extends HTMLElement{static type="feedback";static componentAttributes=[];static styles=[];static get observedAttributes(){return[...j,...this.componentAttributes]}constructor(){super(),this.root=this.attachShadow({mode:"open"});let e=this.constructor;this.root.adoptedStyleSheets=[a(f),v,a(w),...e.styles.map(a)],this.frame=s("div",{class:`vt feedback ${e.type}`,part:e.type}),this.root.append(this.frame),this.t=c("en"),this.cleanups=[],this.renderQueued=!1,this.readyFired=!1}connectedCallback(){this.upgradeProperty("content"),this.cleanups.push(x(()=>this.applyTheme()),y(()=>this.requestRender())),this.render(),this.readyFired||(this.readyFired=!0,g(this,m.READY,{type:this.constructor.type}))}disconnectedCallback(){for(let e of this.cleanups.splice(0))e()}upgradeProperty(e){if(Object.prototype.hasOwnProperty.call(this,e)){let t=this[e];delete this[e],this[e]=t}}attributeChangedCallback(e,t,o){t===o||!this.isConnected||(e==="theme"?this.applyTheme():this.requestRender())}get content(){return this.textContent??""}set content(e){this.textContent=e==null?"":String(e)}get locale(){let e=this.getAttribute("lang-ui")?.trim();return e&&/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(e)?e:l().lang}get motion(){let e=p(this.getAttribute("motion"),I,"auto");return e!=="auto"?e:typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"reduce":"full"}text(e,t=500){return h(this.getAttribute(e),t)}requestRender(){this.renderQueued||(this.renderQueued=!0,queueMicrotask(()=>{this.renderQueued=!1,this.isConnected&&this.render()}))}applyTheme(){this.frame.dataset.theme=_(this.getAttribute("theme"))}render(){this.t=c(this.locale),this.applyTheme(),this.frame.dataset.motion=this.motion,this.draw(this.frame)}draw(e){}};export{K as a,N as b,V as c,Z as d,E as e};
//# sourceMappingURL=chunk-UVMF3WLP.js.map
