/*! Vitrine v0.16.0 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as Z}from"./chunk-TW7KD6MJ.js";import{a as B}from"./chunk-XGF7ZOWX.js";import{a as x}from"./chunk-BPU2MCUD.js";import{B as S,D as p,F as g,G as w,W as d,b as y,c as z,e as m,o as r,q as _,t as f}from"./chunk-PDGLAGEG.js";import{k,l as A,m as C}from"./chunk-46AI2FRP.js";var L=`/*
 * <vt-screenshot>: a toolbar, a scrollable stage (zoom and pan), an optional comparison and a
 * veil over a blurred capture.
 */
.screenshot-body {
  display: grid;
  gap: var(--_space-2);
}

.screenshot-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-1);
}

.zoom-value {
  min-width: 4ch;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.screenshot-toolbar .text-btn[aria-pressed='true'] {
  border-color: var(--_accent);
  color: var(--_accent-fg);
}

.compare-modes {
  display: inline-flex;
  gap: var(--_space-1);
  margin-left: auto;
}

.screenshot-view {
  position: relative;
  display: grid;
  gap: var(--_space-2);
}

.screenshot-stage {
  max-height: var(--_max-height, 70vh);
  overflow: auto;
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
  background: repeating-conic-gradient(var(--_surface-sunken) 0 25%, var(--_surface) 0 50%) 0 0 /
    16px 16px;
}

.screenshot-stage:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}

.canvas {
  position: relative;
  width: 100%;
}

.canvas[data-zoom='fixed'] {
  width: var(--_width, 100%);
}

.canvas img {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
}

.canvas img.failed {
  min-height: 80px;
  padding: var(--_space-4);
  color: var(--_fg-muted);
}

.canvas.slider .overlay {
  position: absolute;
  inset: 0 auto auto 0;
  clip-path: inset(0 calc(100% - var(--_position, 50%)) 0 0);
}

.canvas.slider::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 var(--_position, 50%);
  width: 2px;
  margin-left: -1px;
  background: var(--_accent);
  pointer-events: none;
}

.canvas.side {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--_space-2);
}

.canvas.side[data-zoom='fixed'] {
  width: calc(var(--_width, 50%) * 2 + var(--_space-2));
}

.canvas.side figure {
  display: grid;
  gap: var(--_space-1);
  margin: 0;
}

.canvas.side figcaption {
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

.compare-bar {
  display: flex;
  align-items: center;
  gap: var(--_space-2);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

.compare-range {
  flex: 1;
  min-height: 24px;
  accent-color: var(--_accent);
}

.screenshot-stage.blurred .canvas {
  filter: blur(18px);
}

.veil {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--_space-2);
  padding: var(--_space-4);
  text-align: center;
  pointer-events: none;
}

.veil p {
  max-width: 40ch;
  margin: 0;
  padding: var(--_space-2) var(--_space-3);
  border-radius: var(--_radius-sm);
  background: var(--_surface);
  color: var(--_fg);
}

.veil .reveal {
  min-height: 32px;
  padding: 0 var(--_space-3);
  border: 0;
  border-radius: var(--_radius-sm);
  background: var(--_accent);
  color: var(--_on-accent, #fff);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  pointer-events: auto;
}

.veil .reveal:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}

.screenshot-info {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--_space-1) var(--_space-3);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

.shot-title {
  color: var(--_fg);
}

.shot-url {
  overflow-wrap: anywhere;
  font-family: var(--_font-mono);
}

.shot-size:empty {
  display: none;
}
`;var E=Object.freeze([["iVBORw0KGgo","image/png"],["/9j/","image/jpeg"],["R0lGOD","image/gif"],["UklGR","image/webp"]]);function v(u){if(typeof u!="string")return null;let t=u.trim(),e=t.length>64?t.replace(/\s+/g,""):t;for(let[o,s]of E)if(e.startsWith(o)&&/^[A-Za-z0-9+/]+=*$/.test(e))return g(`data:${s};base64,${e}`);return g(t)}function b(u){let t=u.trim();if(!t)return{ok:!0,shot:null};if(!t.startsWith("{")){let s=v(t);return{ok:!0,shot:s?{src:s,before:null,url:"",title:"",date:null,alt:""}:null}}let e;try{e=JSON.parse(t)}catch(s){return{ok:!1,error:"json",message:s.message}}if(!S(e))return{ok:!1,error:"shape",message:"Expected an object."};let o=v(e.src??e.image??e.screenshot??e.png);return o?{ok:!0,shot:{src:o,before:v(e.before??e.compare??e.previous),url:p(e,["url","page","pageUrl","page_url"],2e3),title:p(e,["title"],500),date:w(e.date??e.captured??e.capture_time??e.timestamp),alt:p(e,["alt"],500)}}:{ok:!0,shot:null}}var O=Object.freeze({screenshotAlt:"Screenshot of {url}",screenshotAltPlain:"Screenshot",screenshotBefore:"Before",screenshotAfter:"After",screenshotZoomIn:"Zoom in",screenshotZoomOut:"Zoom out",screenshotFit:"Fit to width",screenshotActual:"Actual size",screenshotZoom:"Zoom {percent}%",screenshotZoomFit:"Fit",screenshotBlur:"Blur the capture",screenshotBlurred:"This capture is blurred: it may show harmful or sensitive content.",screenshotReveal:"Show it",screenshotCompare:"Comparison",screenshotSlider:"Slider",screenshotSideBySide:"Side by side",screenshotPosition:"Position of the comparison",screenshotCaptured:"Captured {date}",screenshotSize:"{width} \xD7 {height} px",screenshotEmpty:"No screenshot to show.",screenshotFailed:"This image could not be loaded."}),F=Object.freeze({screenshotAlt:"Capture d\u2019\xE9cran de {url}",screenshotAltPlain:"Capture d\u2019\xE9cran",screenshotBefore:"Avant",screenshotAfter:"Apr\xE8s",screenshotZoomIn:"Zoomer",screenshotZoomOut:"D\xE9zoomer",screenshotFit:"Ajuster \xE0 la largeur",screenshotActual:"Taille r\xE9elle",screenshotZoom:"Zoom {percent} %",screenshotZoomFit:"Ajust\xE9",screenshotBlur:"Flouter la capture",screenshotBlurred:"Cette capture est flout\xE9e : elle peut montrer un contenu dangereux ou sensible.",screenshotReveal:"L\u2019afficher",screenshotCompare:"Comparaison",screenshotSlider:"Curseur",screenshotSideBySide:"C\xF4te \xE0 c\xF4te",screenshotPosition:"Position de la comparaison",screenshotCaptured:"Captur\xE9e {date}",screenshotSize:"{width} \xD7 {height} px",screenshotEmpty:"Aucune capture \xE0 afficher.",screenshotFailed:"Cette image n\u2019a pas pu \xEAtre charg\xE9e."});C({en:O,fr:F});var l=Object.freeze([.25,.5,.75,1,1.5,2,3,4]),M=["slider","side"],I=["allow","same-origin"],$=class extends B{static type="screenshot";static componentAttributes=Object.freeze(["blur","compare","zoom","images"]);static presets={simple:{},full:{header:!0,dot:!0,fullscreen:!0}};static styles=[y,x,Z,L];constructor(){super(),this.panelId=_("panel"),this.zoomState=null,this.blurState=null,this.position=50,this.compareState=null,this.natural=null}contentChanged(){this.natural=null,this.blurState=null}get zoomLevel(){if(this.zoomState!==null)return this.zoomState;let t=Number(this.getAttribute("zoom"));return Number.isFinite(t)&&t>0?Math.min(Math.max(t,l[0]),l[l.length-1]):"fit"}set zoomLevel(t){this.zoomState=t==="fit"?"fit":Math.min(Math.max(Number(t)||1,l[0]),l[l.length-1]),this.applyZoom()}get blurred(){return this.blurState??z(this.getAttribute("blur"))??!1}set blurred(t){!!t!==this.blurred&&(this.blurState=!!t,this.render(),A(this,k.TOGGLE,{blurred:this.blurState}))}get compareMode(){return this.compareState??m(this.getAttribute("compare"),M,"slider")}get shot(){let t=b(this.text??"");if(!t.ok||!t.shot)return null;let e=t.shot;return m(this.getAttribute("images"),I,"allow")!=="same-origin"?e:f(e.src)?{...e,before:e.before&&f(e.before)?e.before:null}:null}renderContent(t){let e=b(this.text??""),o=r("div",{class:"body data-body screenshot-body",part:"body"}),s=this.shot;e.ok?s?o.append(this.toolbar(s),this.stage(s),this.info(s)):o.append(r("p",{class:"data-none",text:this.t("screenshotEmpty")})):o.append(this.dataNotice(e)),this.frameWith(t,o,this.panelId,{file:"screenshot.json",download:!1,badge:"PNG"}),this.applyZoom()}toolbar(t){let e=this.t,o=this.zoomLevel,s=c=>{let h=this.zoomLevel==="fit"?this.fitFactor():this.zoomLevel,n=c>0?l.find(i=>i>h+.001):[...l].reverse().find(i=>i<h-.001);n&&(this.zoomLevel=n)},a=t.before?r("div",{class:"compare-modes",attrs:{role:"group","aria-label":e("screenshotCompare")}},...M.map(c=>r("button",{class:"text-btn",text:e(c==="slider"?"screenshotSlider":"screenshotSideBySide"),attrs:{type:"button","aria-pressed":String(this.compareMode===c),"data-focus-key":`compare-${c}`},on:{click:()=>{this.compareState=c,this.render()}}}))):null;return r("div",{class:"screenshot-toolbar",part:"toolbar"},d({icon:"minus",label:e("screenshotZoomOut"),key:"zoom-out",onClick:()=>s(-1)}),r("span",{class:"zoom-value",attrs:{"aria-live":"polite"},text:this.zoomText(o)}),d({icon:"plus",label:e("screenshotZoomIn"),key:"zoom-in",onClick:()=>s(1)}),r("button",{class:"text-btn",text:e("screenshotFit"),attrs:{type:"button","aria-pressed":String(o==="fit"),"data-focus-key":"zoom-fit"},on:{click:()=>this.zoomLevel="fit"}}),r("button",{class:"text-btn",text:e("screenshotActual"),attrs:{type:"button","aria-pressed":String(o===1),"data-focus-key":"zoom-actual"},on:{click:()=>this.zoomLevel=1}}),d({icon:this.blurred?"eye-off":"eye",label:e("screenshotBlur"),key:"blur",pressed:this.blurred,onClick:()=>this.blurred=!this.blurred}),a)}zoomText(t){return t==="fit"?this.t("screenshotZoomFit"):`${Math.round(t*100)}%`}stage(t){let e=this.t,o=t.alt||(t.url?e("screenshotAlt",{url:t.url}):e("screenshotAltPlain")),s=this.image(t.src,o,"image"),a;if(!t.before)a=r("div",{class:"canvas"},s);else if(this.compareMode==="side")a=r("div",{class:"canvas side"},r("figure",{},this.image(t.before,`${e("screenshotBefore")}: ${o}`,"before"),r("figcaption",{text:e("screenshotBefore")})),r("figure",{},s,r("figcaption",{text:e("screenshotAfter")})));else{let n=this.image(t.before,`${e("screenshotBefore")}: ${o}`,"before");n.classList.add("overlay"),a=r("div",{class:"canvas slider"},s,n),a.style.setProperty("--_position",`${this.position}%`)}let c=r("div",{class:`screenshot-stage${this.blurred?" blurred":""}`,part:"stage",attrs:{tabindex:"0",role:"region","aria-label":o},on:{wheel:n=>{let i=n;if(!i.ctrlKey&&!i.metaKey)return;i.preventDefault();let P=this.zoomLevel==="fit"?this.fitFactor():this.zoomLevel;this.zoomLevel=Math.min(Math.max(P*(i.deltaY<0?1.15:1/1.15),l[0]),l[l.length-1])},keydown:n=>{let i=n.key;i==="+"||i==="="?this.root.querySelector('[data-focus-key="zoom-in"]')?.click():i==="-"?this.root.querySelector('[data-focus-key="zoom-out"]')?.click():i==="0"&&(this.zoomLevel="fit")}}},a),h=[c];if(t.before&&this.compareMode==="slider"){let n=r("input",{class:"compare-range",part:"range",attrs:{type:"range",min:"0",max:"100",step:"1",value:String(this.position),"aria-label":e("screenshotPosition"),"data-focus-key":"range"},on:{input:()=>{this.position=Number(n.value),a.style.setProperty("--_position",`${this.position}%`)}}});h.push(r("div",{class:"compare-bar"},r("span",{text:e("screenshotBefore")}),n,r("span",{text:e("screenshotAfter")})))}return this.blurred&&(c.setAttribute("aria-describedby",`${this.panelId}-veil`),h.push(r("div",{class:"veil",part:"veil",attrs:{id:`${this.panelId}-veil`}},r("p",{text:e("screenshotBlurred")}),r("button",{class:"reveal",text:e("screenshotReveal"),attrs:{type:"button","data-focus-key":"reveal"},on:{click:()=>this.blurred=!1}})))),r("div",{class:"screenshot-view"},...h)}image(t,e,o){let s=r("img",{part:o,attrs:{src:t,alt:e,decoding:"async",referrerpolicy:"no-referrer",draggable:"false"},on:{load:()=>{if(o!=="image")return;this.natural={width:s.naturalWidth,height:s.naturalHeight};let a=this.root.querySelector(".shot-size");a&&(a.textContent=this.t("screenshotSize",{width:s.naturalWidth,height:s.naturalHeight})),this.applyZoom()},error:()=>{s.classList.add("failed"),s.setAttribute("alt",this.t("screenshotFailed"))}}});return s}info(t){let e=this.t;return r("div",{class:"screenshot-info",part:"info"},t.title?r("strong",{class:"shot-title",text:t.title}):null,t.url?r("code",{class:"shot-url",text:t.url}):null,t.date!==null?r("span",{text:e("screenshotCaptured",{date:this.formatDate(t.date)})}):null,r("span",{class:"shot-size",text:this.natural?e("screenshotSize",this.natural):""}))}fitFactor(){let t=this.root.querySelector(".screenshot-stage");if(!this.natural||!t)return 1;let e=this.compareMode==="side"&&this.shot?.before?2:1;return Math.min(4,t.clientWidth/e/this.natural.width)||1}applyZoom(){let t=this.zoomLevel,e=this.root.querySelector(".screenshot-stage .canvas");if(!e)return;e.dataset.zoom=t==="fit"?"fit":"fixed",t!=="fit"&&this.natural?e.style.setProperty("--_width",`${Math.round(this.natural.width*t)}px`):e.style.removeProperty("--_width");let o=this.root.querySelector(".zoom-value");o&&(o.textContent=this.zoomText(t));for(let[s,a]of[["zoom-fit",t==="fit"],["zoom-actual",t===1]])this.root.querySelector(`[data-focus-key="${s}"]`)?.setAttribute("aria-pressed",String(a))}};export{$ as a};
//# sourceMappingURL=chunk-IZ4AYTUE.js.map
