/*! Vitrine v0.15.0 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as F,b as m,c as J,d as f,e as Z,f as Q,g as W,j as K,k as L}from"./chunk-MD4SSWZ6.js";import{a as T,c as O}from"./chunk-XXLME334.js";import{a as N}from"./chunk-ZQU2L7LP.js";import{h as R,i as D,p as A,q as U,r as M}from"./chunk-T767UGSW.js";import{U as P,W as $,X as _,_ as V,b as I,ba as G,e as j,o as l,q as z}from"./chunk-QGCWMASM.js";import{h as y,k as v,l as w,q as b}from"./chunk-3YDF4A5L.js";var X=`/*
 * HTTP exchange: request and response sections, each with a start line (method and URL,
 * or status), small section tabs, and a headers table or a formatted body.
 */
.http-body {
  background: var(--_surface);
}

.http.stacked,
.http.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.vt {
  container-type: inline-size;
}

@container (min-width: 760px) {
  .http.columns {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .http.columns > .response {
    border-top: 0;
    border-left: 1px solid var(--_border);
  }
}

.http-message {
  min-width: 0;
}

.http-message + .http-message {
  border-top: 1px solid var(--_border);
}

/* ---------- Start lines ---------- */

.start-line {
  display: flex;
  align-items: center;
  gap: var(--_space-2);
  min-height: 44px;
  padding: var(--_space-2) var(--_space-2) var(--_space-2) var(--_space-3);
}

.method,
.status {
  flex: none;
  padding: 2px 8px;
  border-radius: var(--_radius-sm);
  font-family: var(--_font-mono);
  font-size: var(--_font-size-small);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.5;
  --_tone: var(--_fg-muted);
  background: color-mix(in srgb, var(--_tone) 16%, transparent);
  /* Mixed toward the text color: the tone stays recognizable and the label keeps AA
     contrast on its tinted background, in light and dark themes. */
  color: color-mix(in srgb, var(--_tone) 62%, var(--_fg));
}

.method-get,
.method-head,
.method-options {
  --_tone: var(--_info);
}

.method-post {
  --_tone: var(--_success);
}

.method-put,
.method-patch {
  --_tone: var(--_warning);
}

.method-delete {
  --_tone: var(--_danger);
}

.status-1xx,
.status-3xx {
  --_tone: var(--_info);
}

.status-2xx {
  --_tone: var(--_success);
}

.status-4xx {
  --_tone: var(--_warning);
}

.status-5xx {
  --_tone: var(--_danger);
}

.url {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--_fg);
  font-family: var(--_font-mono);
  font-size: var(--_font-size);
  overflow-wrap: anywhere;
}

.url .origin {
  color: var(--_fg-muted);
}

.url .origin.implied::after {
  content: ' ';
}

.url .param {
  border-radius: 3px;
  background: var(--_accent-soft);
  color: var(--_accent-fg);
}

.url .query {
  color: var(--_syntax-string);
}

.meta {
  margin-left: auto;
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  font-variant-numeric: tabular-nums;
}

.line-copy {
  flex: none;
  margin-left: auto;
}

/* ---------- Section tabs ---------- */

.section-tabs {
  min-height: 32px;
  padding: 0 var(--_space-2);
  border-bottom: 1px solid var(--_border);
  font-size: var(--_font-size-small);
}

.section-panel {
  min-width: 0;
}

/* ---------- Tables and bodies ---------- */

.pairs {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--_font-mono);
  font-size: var(--_font-size-small);
}

.pairs th,
.pairs td {
  padding: 5px var(--_space-3);
  border-bottom: 1px solid color-mix(in srgb, var(--_border) 70%, transparent);
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.pairs th {
  width: 32%;
  max-width: 260px;
  color: var(--_fg-muted);
  font-weight: 600;
}

.pairs tr:last-child > * {
  border-bottom: 0;
}

.none {
  margin: 0;
  padding: var(--_space-3);
  color: var(--_fg-muted);
  font-style: italic;
}

.message-body,
.snippet {
  background: var(--_code-bg);
}

.message-body .code,
.snippet .code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Copy and download of a body: top right, above the code */
.message-body {
  position: relative;
}

.body-actions {
  position: absolute;
  top: var(--_space-1);
  right: var(--_space-1);
  z-index: 1;
  display: flex;
  gap: var(--_space-1);
}

.body-actions:empty {
  display: none;
}

/* ---------- Code view ---------- */

.code-head {
  display: flex;
  align-items: center;
  gap: var(--_space-2);
  border-bottom: 1px solid var(--_border);
}

.code-head .section-tabs {
  flex: 1 1 auto;
  border-bottom: 0;
}

.snippet-copy {
  flex: none;
  margin-right: var(--_space-2);
}

.code-panel .note {
  margin: 0;
  padding: var(--_space-2) var(--_space-3);
  border-top: 1px solid var(--_border);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

/* ---------- Edit mode: editor above, live preview below ---------- */

.http-edit > .editor-body {
  max-height: min(40vh, 360px);
  border-bottom: 1px solid var(--_border);
}

.vt[data-fullscreen] .http-edit {
  display: grid;
  flex: 1 1 auto;
  grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 0;
}

.vt[data-fullscreen] .http-edit > .editor-body {
  max-height: none;
}

.connection tr.expired td {
  color: var(--_danger);
}

.connection .badge {
  font-weight: 600;
}

.image-body {
  margin: 0;
  padding: var(--_space-3);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--_space-2, 8px);
}

.image-body .meta {
  margin-left: 0;
}

.body-image {
  max-width: 100%;
  max-height: 320px;
  min-width: 16px;
  min-height: 16px;
  image-rendering: auto;
  background: repeating-conic-gradient(
      color-mix(in srgb, var(--_border) 60%, transparent) 0 25%,
      transparent 0 50%
    )
    0 0 / 12px 12px;
}

.entries {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-2);
  padding: var(--_space-2) var(--_space-3);
  border-bottom: 1px solid var(--_border);
  font-family: var(--_font-ui);
  font-size: var(--_font-size-small);
}

.entries-label {
  color: var(--_fg-muted);
  font-weight: 600;
}

.entry-select {
  flex: 1 1 240px;
  min-width: 0;
  max-width: 100%;
  padding: 4px var(--_space-2);
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
  background: var(--_surface);
  color: inherit;
  font: inherit;
  font-family: var(--_font-mono);
  text-overflow: ellipsis;
}

.entries .btn:disabled {
  opacity: 0.4;
  cursor: default;
}
`;var B=["curl","fetch","python","httpie"],Y={curl:"bash",fetch:"javascript",python:"python",httpie:"bash"},rt=new Set(["host","content-length","connection","transfer-encoding"]),it=/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/,ot=new Set(["accept-charset","accept-encoding","access-control-request-headers","access-control-request-method","connection","content-length","cookie","cookie2","date","dnt","expect","host","keep-alive","origin","referer","te","trailer","transfer-encoding","upgrade","via"]);function x(s){return/^[\w@%+=:,./-]+$/.test(s)?s:`'${s.replace(/'/g,"'\\''")}'`}function u(s){return JSON.stringify(s).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029")}function C(s){return s.headers.filter(([t])=>it.test(t)&&!rt.has(t.toLowerCase()))}function q(s){let t=f(s);return x(t.startsWith("-")?`/${t}`:t)}function lt(s,t){return`${s}:${t.replace(/^[=@]/,"\\$&")}`}function tt(s){if(!s.body)return null;let t=(m(s.headers,"content-type")??"").toLowerCase();if(t&&!t.includes("json"))return null;let e=T(s.body,{maxDepth:512});return e.ok?e.value:null}function S(s,t,e=""){let r=e+(t==="python"?"    ":"  ");switch(s.type){case"string":return u(s.value);case"number":return s.raw;case"boolean":return t==="python"?s.value?"True":"False":String(s.value);case"null":return t==="python"?"None":"null";case"array":return s.items.length?`[
${s.items.map(a=>`${r}${S(a,t,r)},`).join(`
`)}
${e}]`:"[]";case"object":{if(!s.entries.length)return"{}";let a=i=>t==="js"&&/^[A-Za-z_$][\w$]*$/.test(i)?i:u(i);return`{
${s.entries.map(i=>`${r}${a(i.key)}: ${S(i.value,t,r)},`).join(`
`)}
${e}}`}default:return"null"}}function ct(s){let t=["curl"],e=!!s.body;s.method==="HEAD"?t.push("--head"):!(s.method==="GET"&&!e)&&!(s.method==="POST"&&e)&&t.push(`-X ${s.method}`),t.push(q(s));let n=[t.join(" ")];for(let[r,a]of C(s))n.push(`-H ${x(`${r}: ${a}`)}`);return e&&n.push(`--data-raw ${x(s.body)}`),n.join(` \\
  `)}function ht(s,t={}){let e=[];s.method!=="GET"&&e.push(`  method: ${u(s.method)},`);let n=C(s).filter(([i])=>!ot.has(i.toLowerCase()));if(n.length){let i=n.map(([h,c])=>`    ${u(h)}: ${u(c)},`);e.push(`  headers: {
${i.join(`
`)}
  },`)}if(m(s.headers,"cookie")&&e.push("  credentials: 'include',"),s.body&&s.method!=="GET"&&s.method!=="HEAD"){let i=tt(s);e.push(i?`  body: JSON.stringify(${S(i,"js","  ")}),`:`  body: ${u(s.body)},`)}let r=u(f(s)),a=e.length?`fetch(${r}, {
${e.join(`
`)}
})`:`fetch(${r})`,o=t.responseType==="json"?"json":"text";return`const response = await ${a};
const data = await response.${o}();`}function dt(s){let t=s.method.toLowerCase(),e=["get","post","put","patch","delete","head","options"].includes(t),n=e?[`    ${u(f(s))},`]:[`    ${u(s.method)},`,`    ${u(f(s))},`],r=tt(s),a=C(s).filter(([i,h])=>!(r&&i.toLowerCase()==="content-type"&&/json/i.test(h)));if(a.length){let i=a.map(([h,c])=>`        ${u(h)}: ${u(c)},`);n.push(`    headers={
${i.join(`
`)}
    },`)}return s.body&&n.push(r?`    json=${S(r,"python","    ")},`:`    data=${u(s.body)},`),`import requests

response = ${e?`requests.${t}`:"requests.request"}(
${n.join(`
`)}
)
response.raise_for_status()`}function pt(s){let t=[`http ${s.method} ${q(s)}`];for(let[e,n]of C(s))t.push(x(lt(e,n)));return s.body&&t.push(`--raw ${x(s.body)}`),t.join(` \\
  `)}function et(s,t,e={}){switch(t){case"fetch":return ht(s,e);case"python":return dt(s);case"httpie":return pt(s);default:return ct(s)}}var ut=["exchange","code"],mt=["stacked","columns"],gt={curl:"curl",fetch:"fetch",python:"Python",httpie:"HTTPie"},st=class extends G{static type="http";static componentAttributes=Object.freeze(["view","tabs","snippets","mask-secrets","layout","entry"]);static presets={simple:{"mask-secrets":!0},full:{header:!0,dot:!0,copy:!0,search:!0,download:!0,fullscreen:!0,tabs:!0,"mask-secrets":!0}};static styles=[I,N,X];static upgradeProperties=["content","exchange"];constructor(){super(),this.parsed=null,this.viewState=null,this.requestTab=null,this.responseTab=null,this.language=null,this.revealed=!1,this.panelId=z("panel"),this.entryState=null,this.editor=null,this.previewHost=null,this.previewTimer=void 0}disconnectedCallback(){clearTimeout(this.previewTimer),this.editor?.destroy(),super.disconnectedCallback()}contentChanged(){this.parsed=null,this.entryState=null,this.requestTab=null,this.responseTab=null}attributeChangedCallback(t,e,n){t==="view"&&(this.viewState=null),t==="snippets"&&(this.language=null),t==="entry"&&(this.entryState=null),super.attributeChangedCallback(t,e,n)}parse(){let t=this.text??"",e=this.entryState??this.getAttribute("entry");if(this.parsed?.text!==t||this.parsed.entry!==e)try{this.parsed={text:t,entry:e,exchange:J(t,{entry:e}),error:null}}catch(n){this.parsed={text:t,entry:e,exchange:null,error:n instanceof Error?n:new F(String(n))}}return this.parsed}get exchange(){let t=this.parse().exchange;return{request:t?.request?structuredClone(t.request):null,response:t?.response?structuredClone(t.response):null}}get entryIndex(){return this.parse().exchange?.entry??null}set entryIndex(t){this.entryState=Number.isInteger(t)&&Number(t)>=0?Number(t):null,this.render()}set exchange(t){let e;try{e=JSON.stringify(t??{})}catch{e="{}"}this.content=e}get masking(){return this.feature("mask-secrets")&&!this.revealed}shown(){let t=this.parse().exchange;return t?this.masking?K(t):t:null}get languages(){let t=this.getAttribute("snippets");if(t===null)return[...B];let e=t.toLowerCase().split(/[\s,]+/).filter(n=>B.includes(n));return[...new Set(e)]}get view(){return(this.viewState??j(this.getAttribute("view"),ut,"exchange"))==="code"&&this.parse().exchange?.request&&this.languages.length?"code":"exchange"}renderContent(t){let e=this.t,{exchange:n,error:r}=this.parse(),a=l("div",{class:"panel",attrs:{id:this.panelId}}),o=[];if(this.editing){let g=this.createEditor();this.previewHost=l("div",{class:"body http-body http-preview",part:"body preview"}),a.classList.add("http-edit"),a.append(l("div",{class:"body editor-body",part:"body source"},g.element),this.previewHost),this.renderPreview(),o=this.historyButtons(g)}else this.previewHost=null,a.append(l("div",{class:"body http-body",part:"body",attrs:{tabindex:"0",role:"region","aria-label":this.heading||this.t("httpExchange")}},...this.renderView()));let i=this.view,h=!!n?.request&&this.languages.length>0,c=this.feature("tabs")&&!this.editing&&h?_({tabs:[{id:"exchange",label:e("httpExchange"),icon:"list"},{id:"code",label:e("code"),icon:"code"}],selected:i,label:e("tabs"),panelId:this.panelId,onSelect:g=>this.select("view",g)}):null;c&&a.setAttribute("role","tabpanel");let d=null,p={run:g=>{let H=this.root.querySelector(".http");return d=H?new P(H,{skip:"button, .sr-only"}):null,d?d.run(g):{total:0,capped:!1}},go:g=>U(d?.go(g)??null),clear:()=>d?.clear()},k=this.feature("mask-secrets")&&n&&!r&&L(n),nt=[this.searchButton(p),...o,k?$({icon:this.revealed?"eye-off":"eye",label:e(this.revealed?"hideSecrets":"showSecrets"),key:"secrets",part:"secrets-button",pressed:this.revealed,onClick:()=>{this.revealed=!this.revealed,this.render(),this.announce(e(this.revealed?"secretsShown":"secretsHidden"))}}):null,this.editToggleButton(),this.fullscreenButton(),this.feature("download")?this.downloadButton(()=>this.rawText(),this.downloadName("exchange.http"),"text/plain"):null,this.feature("copy")?this.copyButton(()=>this.rawText(),e("copy")):null];t.append(...this.chrome({badge:c?"":"HTTP",tabs:c,actions:nt}),a),this.editor?.align()}rawText(){let t=this.shown();return t?W(t):this.text??""}select(t,e){t==="view"?this.viewState=e:t==="request"?this.requestTab=e:t==="response"?this.responseTab=e:this.language=e,this.render(),w(this,v.TAB_CHANGE,{tab:e})}renderView(){let{error:t}=this.parse(),e=this.shown();if(t)return[V(this.t("invalidHttp",{message:t.message}))];if(!e||!e.request&&!e.response)return[l("div",{class:"empty",part:"empty",text:this.t("empty")})];let n=e.entries?this.entriesBar(e.entries,e.entry??0):null;if(this.view==="code"&&e.request)return n?[n,this.codeView(e)]:[this.codeView(e)];let r=j(this.getAttribute("layout"),mt,"stacked"),a=l("div",{class:`http ${r}`});return e.request&&a.append(this.requestSection(e.request)),e.response?a.append(this.responseSection(e.response,e.connection??null)):e.connection&&a.append(this.connectionTable(e.connection)),n?[n,a]:[a]}entriesBar(t,e){let n=this.t,r=`${this.panelId}-entry`,a=c=>{c<0||c>=t.length||c===e||(this.entryState=c,this.requestTab=null,this.responseTab=null,this.render(),this.shadowRoot?.getElementById(r)?.focus(),w(this,v.TAB_CHANGE,{tab:`entry-${c}`}))},o=l("select",{class:"entry-select",attrs:{id:r},on:{change:c=>a(Number(c.target.value))}},...t.map((c,d)=>l("option",{text:`${d+1}. ${c.status??"\u2026"} ${c.method} ${wt(c.url)}${c.mimeType?` (${c.mimeType})`:""}`,attrs:{value:String(d),selected:d===e}}))),i=$({icon:"chevron-left",label:n("httpEntryPrevious"),key:"entry-previous",onClick:()=>a(e-1)}),h=$({icon:"chevron-right",label:n("httpEntryNext"),key:"entry-next",onClick:()=>a(e+1)});return i.disabled=e===0,h.disabled=e===t.length-1,l("div",{class:"entries",part:"entries"},l("label",{class:"entries-label",text:n("httpEntry"),attrs:{for:r}}),i,o,h,l("span",{class:"meta",text:n("httpEntryCount",{index:b(e+1,this.locale),total:b(t.length,this.locale)})}))}requestSection(t){let e=this.t,n=Z(t.url),r=[t.body?{id:"body",label:e("httpBody")}:null,{id:"headers",label:`${e("httpHeaders")} ${t.headers.length}`},n.length?{id:"query",label:`${e("httpQuery")} ${n.length}`}:null].filter(d=>d!==null),a=r.some(d=>d.id===this.requestTab)?this.requestTab:r[0].id,o=l("div",{class:"start-line"},l("span",{class:`method method-${t.method.toLowerCase()}`,part:"method",text:t.method}),this.urlNode(t)),i=f(t),h=this.copyButton(()=>i,e("copyUrl"),"copy-url");h.classList.add("line-copy"),o.append(h);let c;return a==="headers"?c=this.table(t.headers,e("httpHeaders")):a==="query"?c=this.table(n,e("httpQuery")):c=this.bodyView(t.body,m(t.headers,"content-type")),l("section",{class:"http-message request",part:"request",attrs:{"aria-label":e("httpRequest")}},o,this.sectionTabs("request",r,a,e("httpRequest")),l("div",{class:"section-panel",attrs:{id:`${this.panelId}-request`}},c))}responseSection(t,e){let n=this.t,r=[{id:"body",label:n("httpBody")},{id:"headers",label:`${n("httpHeaders")} ${t.headers.length}`}];e&&r.push({id:"connection",label:n("httpConnection")});let a=this.responseTab==="headers"||this.responseTab==="connection"&&e?this.responseTab:"body",o=`${Math.floor(t.status/100)}xx`,i=l("div",{class:"start-line"},l("span",{class:`status status-${o}`,part:`status status-${o}`,text:`${t.status}${t.statusText?` ${t.statusText}`:""}`})),h=[];t.time!==null&&h.push(`${b(Math.round(t.time),this.locale)} ms`);let c=e?.contentSize??(t.body?xt(t):null);c!==null&&h.push(E(c,this.locale)),e?.tls?.protocol&&h.push(e.tls.protocol),h.length&&i.append(l("span",{class:"meta",text:h.join(", ")}));let d=m(t.headers,"content-type")??e?.mimeType??null,p;return a==="headers"?p=this.table(t.headers,n("httpHeaders")):a==="connection"&&e?p=this.connectionTable(e):t.encoding==="base64"?p=this.binaryView(t.body,d):p=this.bodyView(t.body,d),l("section",{class:"http-message response",part:"response",attrs:{"aria-label":n("httpResponse")}},i,this.sectionTabs("response",r,a,n("httpResponse")),l("div",{class:"section-panel",attrs:{id:`${this.panelId}-response`}},p))}sectionTabs(t,e,n,r){let a=_({tabs:e.map(o=>({id:`${t}-${o.id}`,label:o.label})),selected:`${t}-${n}`,label:r,panelId:`${this.panelId}-${t}`,onSelect:o=>this.select(t,o.slice(t.length+1))});return a.classList.add("section-tabs"),a.setAttribute("part","section-tabs"),a}urlNode(t){let e=l("code",{class:"url",part:"url"}),{origin:n,path:r,rest:a}=ft(t.url),o=m(t.headers,"host");n?e.append(l("span",{class:"origin",text:n})):o&&e.append(l("span",{class:"origin implied",text:o}));for(let i of bt(r))e.append(i.param?l("span",{class:"param",text:i.text}):i.text);return a&&e.append(l("span",{class:"query",text:a})),e}table(t,e){return t.length?l("table",{class:"pairs",part:"headers",attrs:{"aria-label":e}},l("tbody",{},...t.map(([n,r],a)=>l("tr",{},l("th",{attrs:{scope:"row"},text:n}),l("td",{},r,this.rowCopy(()=>r,`row-copy-${e}-${a}`)))))):l("p",{class:"none",text:this.t("httpNone")})}connectionTable(t){let e=this.t,n=this.locale,r=[],a=(d,p)=>{p&&r.push([d,p])},o=d=>d===null?null:`${E(d,n)} (${b(d,n)} B)`,i=d=>d?vt(d,n):null;a(e("httpServerIp"),t.serverIp),a(e("httpVersion"),t.httpVersion),a(e("httpMimeType"),t.mimeType),a(e("httpBodySize"),o(t.bodySize)),a(e("httpContentSize"),o(t.contentSize)),a(e("httpTransferSize"),o(t.transferSize));let h=t.tls;h&&(a(e("httpTlsProtocol"),h.protocol),a(e("httpTlsCipher"),h.cipher),a(e("httpTlsSubject"),h.subject),a(e("httpTlsSans"),h.sans.join(", ")),a(e("httpTlsIssuer"),h.issuer),a(e("httpTlsValidFrom"),i(h.validFrom)),a(e("httpTlsValidTo"),i(h.validTo)));let c=this.table(r,e("httpConnection"));if(c.setAttribute("part","connection"),c.classList.add("connection"),h?.validTo&&h.validTo.getTime()<Date.now()){let p=[...c.querySelectorAll("th")].find(k=>k.textContent===e("httpTlsValidTo"))?.parentElement;p?.classList.add("expired"),p?.lastElementChild?.append(l("span",{class:"badge",text:` ${e("httpTlsExpired")}`}))}return c}binaryView(t,e){if(!t)return l("p",{class:"none",text:this.t("httpNoBody")});let n=(e??"").toLowerCase().split(";")[0].trim(),r=t.replace(/\s+/g,"");if(!/^[a-z0-9+/]*={0,2}$/i.test(r))return l("p",{class:"none",text:this.t("httpBinary",{type:n||"?"})});if(n==="image/svg+xml"||/(?:xml|html|css|javascript|json|text)/.test(n)){let o;try{o=new TextDecoder().decode(Uint8Array.from(atob(r),i=>i.charCodeAt(0)))}catch{o=""}if(o)return this.bodyView(o,n)}let a=Math.floor(r.length*3/4)-(r.match(/=+$/)?.[0].length??0);if(yt.has(n)){let o=l("img",{class:"body-image",part:"body-image",attrs:{alt:this.t("httpImage",{type:n}),src:`data:${n};base64,${r}`}});return l("figure",{class:"message-body image-body",part:"message-body"},o,l("figcaption",{class:"meta",text:`${n}, ${E(a,this.locale)}`}))}return l("p",{class:"none",text:`${this.t("httpBinary",{type:n||"?"})} (${E(a,this.locale)})`})}bodyView(t,e){if(!t)return l("p",{class:"none",text:this.t("httpNoBody")});let n=(e??"").toLowerCase();if(n.includes("x-www-form-urlencoded"))return this.table(Q(t),this.t("httpBody"));let r=t,a="plaintext";if(n.includes("json")||!n&&/^\s*[[{]/.test(t)){let d=T(t,{maxDepth:y().maxDepth});d.ok&&(r=O(d.value,{indent:2,sortKeys:!1}),a="json")}else/xml|html|svg/.test(n)||!n&&/^\s*</.test(t)?a="xml":/javascript|ecmascript/.test(n)?a="javascript":/yaml/.test(n)?a="yaml":/\bcss\b/.test(n)&&(a="css");let o=a;a!=="plaintext"&&!R(a)&&(D(a).then(d=>d&&this.requestRender()),o="plaintext");let i=A(r,{language:o,lineNumbers:!1,startLine:1,highlightRanges:[],diff:!1,highlightLimit:y().highlightLimit}),h={json:"json",xml:/html/.test(n)?"html":"xml",javascript:"js",yaml:"yaml",css:"css"}[a]??"txt",c=l("div",{class:"body-actions",part:"body-actions"},this.feature("download")?this.downloadButton(()=>r,this.downloadName(`body.${h}`),"text/plain"):null,this.feature("copy")?this.copyButton(()=>r,this.t("copy"),"copy-body"):null);return l("div",{class:"message-body",part:"message-body"},c,i.element)}codeView(t){let e=this.t,n=this.languages,r=this.language&&n.includes(this.language)?this.language:n[0],a=t.request,o=/json/i.test(m(t.response?.headers??[],"content-type")??m(a.headers,"accept")??"")?"json":"text",i=et(a,r,{responseType:o}),h=_({tabs:n.map(p=>({id:`code-${p}`,label:gt[p]})),selected:`code-${r}`,label:e("codeLanguage"),panelId:`${this.panelId}-code`,onSelect:p=>this.select("language",p.slice(5))});h.classList.add("section-tabs"),h.setAttribute("part","section-tabs");let c=A(i,{language:Y[r],lineNumbers:!1,startLine:1,highlightRanges:[],diff:!1,highlightLimit:y().highlightLimit}),d=this.copyButton(()=>i,e("copyCode"),"copy-snippet");return d.classList.add("snippet-copy"),l("div",{class:"http code-panel"},l("div",{class:"code-head"},h,d),l("div",{class:"snippet",part:"snippet",attrs:{id:`${this.panelId}-code`,role:"tabpanel"}},c.element),this.masking&&L(this.parse().exchange)?l("p",{class:"note",text:e("secretsInCode")}):null)}createEditor(){return this.editor?.destroy(),this.editor=new M({text:this.text??"",language:"plaintext",lineNumbers:!1,wrap:!0,highlightLimit:y().highlightLimit,label:this.heading||this.t("editor"),placeholder:this.getAttribute("placeholder")??void 0,onInput:t=>this.edited(t),onChange:t=>w(this,v.CHANGE,{value:t}),history:this.editHistory??void 0}),this.editor}contentEdited(){clearTimeout(this.previewTimer),this.previewTimer=setTimeout(()=>this.renderPreview(),150)}renderPreview(){let t=this.previewHost;if(!t)return;let e=t.scrollTop;t.replaceChildren(...this.renderView()),t.scrollTop=e,this.searchOpen&&this.searchQuery&&this.searchBar?.run()}};function ft(s){let t=0,e=s.indexOf("://");if(e>0&&/^[a-z][a-z0-9+.-]*$/i.test(s.slice(0,e))){let r=e+3;for(;r<s.length&&!"/?#".includes(s[r]);)r+=1;t=r}let n=t;for(;n<s.length&&s[n]!=="?"&&s[n]!=="#";)n+=1;return{origin:s.slice(0,t),path:s.slice(t,n),rest:s.slice(n)}}function bt(s){let t=[],e=new Array(s.length+1).fill(-1);for(let o=s.length-1;o>=0;o-=1)e[o]=s[o]==="}"||s[o]==="/"?o:e[o+1];let n="",r=0,a=()=>{n&&t.push({text:n,param:!1}),n=""};for(;r<s.length;){let o=s[r];if(o==="{"){let i=e[r+1]??-1;if(i>r+1&&s[i]==="}"){a(),t.push({text:s.slice(r,i+1),param:!0}),r=i+1;continue}}else if(o===":"&&s[r-1]==="/"&&/[A-Za-z_]/.test(s[r+1]??"")){let i=r+2;for(;i<s.length&&/\w/.test(s[i]);)i+=1;a(),t.push({text:s.slice(r,i),param:!0}),r=i;continue}n+=o,r+=1}return a(),t}function E(s,t){if(s<1e3)return`${b(s,t)} B`;let e=["kB","MB","GB"],n=s/1e3,r=0;for(;n>=1e3&&r<e.length-1;)n/=1e3,r+=1;return`${new Intl.NumberFormat(t,{maximumFractionDigits:1}).format(n)} ${e[r]}`}var yt=new Set(["image/png","image/gif","image/jpeg","image/jpg","image/webp","image/avif","image/bmp","image/x-icon","image/vnd.microsoft.icon"]);function xt(s){if(s.encoding==="base64"){let t=s.body.replace(/\s+/g,"");return Math.max(0,Math.floor(t.length*3/4)-(t.match(/=+$/)?.[0].length??0))}return new TextEncoder().encode(s.body).length}function vt(s,t){return new Intl.DateTimeFormat(t,{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"UTC",timeZoneName:"short"}).format(s)}function wt(s){let t=s.replace(/^https?:\/\//i,"");return t.length>90?`${t.slice(0,60)}\u2026${t.slice(-28)}`:t}export{st as a};
//# sourceMappingURL=chunk-32SHGE62.js.map
