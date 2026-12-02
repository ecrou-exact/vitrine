/*! Vitrine v0.16.0 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as u,b as T,d as A,e as N,f as E,g as M}from"./chunk-R4CYIG46.js";import{e as L}from"./chunk-C7H4I6G7.js";import{b as F}from"./chunk-YR66MZHD.js";import{r as I}from"./chunk-YITWL5AX.js";import{O as _,X as H,_ as b,ba as z,c as q,d as C,e as k,o as e,q as x}from"./chunk-PDGLAGEG.js";import{h as P,k as m,l as g,m as $,q as y}from"./chunk-46AI2FRP.js";var D=`/*
 * Network waterfall: summary, filters, a table of requests whose last column is a time lane
 * with each request's bar split into phases, opened requests, the domains, and the legend.
 * Each phase has a color, always named in the legend, the bar label and the details.
 */
.wf-body {
  display: grid;
  align-content: start;
  gap: var(--_space-3);
  padding: var(--_space-4);
  background: var(--_surface);
  font-family: var(--_font-ui);
  font-size: var(--_font-size-ui);
}

.ph-blocked {
  --_ph: var(--_border-strong);
}

.ph-dns {
  --_ph: var(--_syntax-type);
}

.ph-connect {
  --_ph: var(--_warning);
}

.ph-ssl {
  --_ph: var(--_syntax-keyword);
}

.ph-send {
  --_ph: var(--_success);
}

.ph-wait {
  --_ph: var(--_accent);
}

.ph-receive {
  --_ph: var(--_info);
}

.wf-summary {
  display: grid;
  gap: var(--_space-2);
}

.wf-summary p {
  margin: 0;
}

.wf-title code {
  font-family: var(--_font-mono);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.wf-facts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-1) var(--_space-4);
}

.wf-muted,
.wf-host {
  color: var(--_fg-muted);
}

.wf-bad {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-1);
  color: var(--_danger);
  font-weight: 600;
}

.wf-bad svg {
  width: 14px;
  height: 14px;
}

.wf-dcl-text::before,
.wf-load-text::before {
  content: '';
  display: inline-block;
  width: 3px;
  height: 0.9em;
  margin-inline-end: var(--_space-1);
  vertical-align: -0.1em;
  background: var(--_info);
}

.wf-load-text::before {
  background: var(--_danger);
}

.wf-label {
  margin: 0;
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  font-weight: 600;
}

.wf-redirects ol {
  margin: var(--_space-1) 0 0;
  padding-inline-start: var(--_space-5);
}

.wf-redirects code {
  font-family: var(--_font-mono);
  overflow-wrap: anywhere;
}

.wf-page {
  display: flex;
  align-items: center;
  gap: var(--_space-2);
}

.wf-page label {
  font-weight: 600;
}

.wf-page select,
.wf-query {
  min-height: 30px;
  padding: 2px var(--_space-2);
  border: 1px solid var(--_border-strong);
  border-radius: var(--_radius-sm);
  background: var(--_surface-sunken);
  color: var(--_fg);
  font: inherit;
}

.wf-page select {
  min-width: 0;
  max-width: 100%;
}

.wf-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-1);
}

.wf-chip {
  min-height: 28px;
  padding: 2px var(--_space-2);
  border: 1px solid var(--_border-strong);
  border-radius: var(--_radius-full);
  background: transparent;
  color: var(--_fg);
  font: inherit;
  cursor: pointer;
}

.wf-chip:hover {
  background: var(--_accent-soft);
}

.wf-chip.on {
  border-color: var(--_accent);
  background: var(--_accent-soft);
  color: var(--_accent-fg);
  font-weight: 600;
}

.wf-chip:focus-visible,
.wf-query:focus-visible,
.wf-name:focus-visible,
.wf-page select:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 1px;
}

.wf-query {
  flex: 1 1 160px;
  min-width: 0;
}

.wf-scroll {
  overflow-x: auto;
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
}

.wf-table,
.wf-domains {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
}

.wf-table {
  table-layout: fixed;
}

.wf-table th,
.wf-table td,
.wf-domains th,
.wf-domains td {
  padding: 4px var(--_space-2);
  border-bottom: 1px solid color-mix(in srgb, var(--_border) 70%, transparent);
  text-align: start;
  vertical-align: middle;
}

.wf-table thead th,
.wf-domains thead th {
  background: var(--_surface-sunken);
  font-weight: 600;
  white-space: nowrap;
}

.wf-c-name {
  width: var(--vt-waterfall-name-width, 34%);
}

.wf-c-status {
  width: 64px;
}

.wf-c-type {
  width: 84px;
}

.wf-c-size,
.wf-c-time {
  width: 76px;
  text-align: end !important;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.wf-table tbody th {
  font-weight: 400;
}

.wf-row.failed > * {
  background: color-mix(in srgb, var(--_danger) 6%, transparent);
}

.wf-row:hover > * {
  background: color-mix(in srgb, var(--_accent-soft) 60%, transparent);
}

.wf-name {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-1);
  max-width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.wf-chevron {
  display: inline-flex;
  flex: none;
  transition: transform var(--_duration-fast) var(--_easing);
}

.wf-chevron svg {
  width: 14px;
  height: 14px;
}

.wf-chevron.open {
  transform: rotate(90deg);
}

.wf-file {
  display: grid;
  min-width: 0;
}

.wf-path,
.wf-host {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf-path {
  font-family: var(--_font-mono);
}

.wf-host {
  font-size: var(--_font-size-small);
}

.wf-tag {
  display: inline-block;
  margin-inline-start: var(--_space-1);
  padding: 0 6px;
  border: 1px solid var(--_border-strong);
  border-radius: var(--_radius-full);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  white-space: nowrap;
}

.wf-tag.bad {
  border-color: var(--_danger);
  color: var(--_danger);
}

.wf-c-status {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.st-0,
.st-4,
.st-5 {
  color: var(--_danger);
}

.st-3 {
  color: var(--_warning);
}

.st-2 {
  color: var(--_success);
}

.wf-c-lane {
  position: relative;
}

.wf-ruler {
  position: relative;
  height: 1.5em;
}

.wf-tick {
  position: absolute;
  top: 0;
  padding-inline-start: 3px;
  border-inline-start: 1px solid var(--_border-strong);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  font-weight: 400;
  white-space: nowrap;
}

.wf-lane {
  position: relative;
  height: 14px;
}

.wf-bar {
  position: absolute;
  top: 2px;
  bottom: 2px;
  display: flex;
  min-width: 2px;
  overflow: hidden;
  border-radius: 2px;
  background: var(--_border);
}

.wf-seg {
  height: 100%;
  background: var(--_ph);
}

.wf-mark {
  position: absolute;
  top: -4px;
  bottom: -4px;
  width: 1px;
  background: var(--_info);
}

.wf-mark.load {
  background: var(--_danger);
}

.wf-detail-row > td {
  padding: var(--_space-3);
  background: var(--_surface-sunken);
}

.wf-details {
  display: grid;
  gap: var(--_space-3);
}

.wf-facts-list,
.wf-headers dl {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 2px var(--_space-3);
  margin: 0;
}

.wf-facts-list dt,
.wf-headers dt {
  color: var(--_fg-muted);
}

.wf-facts-list dd,
.wf-headers dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.wf-facts-list code,
.wf-headers dl,
.wf-domains code {
  font-family: var(--_font-mono);
}

.wf-timings table {
  border-collapse: collapse;
}

.wf-timings th,
.wf-timings td {
  padding: 1px var(--_space-3) 1px 0;
  border: 0;
  font-weight: 400;
}

.wf-timings td {
  text-align: end;
  font-variant-numeric: tabular-nums;
}

.wf-timings th {
  display: flex;
  align-items: center;
  gap: var(--_space-1);
}

.wf-headers summary {
  cursor: pointer;
  font-weight: 600;
}

.wf-headers[open] summary {
  margin-bottom: var(--_space-1);
}

.wf-num {
  text-align: end !important;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.wf-domains tbody th {
  font-weight: 400;
}

.wf-domains code {
  overflow-wrap: anywhere;
}

.wf-legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--_space-1) var(--_space-3);
  margin: 0;
  padding: 0;
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  list-style: none;
}

.wf-legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-1);
}

.wf-swatch {
  display: inline-block;
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: var(--_ph);
}

.wf-swatch-line {
  display: inline-block;
  width: 3px;
  height: 12px;
  background: var(--_info);
}

.wf-swatch-line.load {
  background: var(--_danger);
}

.wf-more {
  justify-self: start;
  margin-top: var(--_space-2);
}

.wf-edit > .editor-body {
  max-height: min(35vh, 280px);
  border-bottom: 1px solid var(--_border);
}

@media (prefers-reduced-motion: reduce) {
  .wf-chevron {
    transition: none;
  }
}
`;var V=Object.freeze({wfRequests:"{count} requests",wfDomains:"{count} domains",wfThirdParty:"{count} third-party",wfTransferred:"{size} transferred",wfResources:"{size} resources",wfDcl:"DOMContentLoaded {time}",wfLoad:"Load {time}",wfFinish:"Finish {time}",wfFailed:"{count} failed",wfMixed:"{count} over HTTP on an HTTPS page",wfRedirectChain:"Redirects before the page",wfPage:"Page",wfCapped:"Only the first {count} requests are read.",wfTabs:"Views",wfTabRequests:"Requests ({count})",wfTabDomains:"Domains ({count})",wfFilters:"Filters",wfAll:"All",wfType_document:"Document",wfType_script:"Script",wfType_style:"CSS",wfType_image:"Image",wfType_font:"Font",wfType_xhr:"Fetch/XHR",wfType_media:"Media",wfType_other:"Other",wfThirdOnly:"Third party only",wfFilterUrl:"Filter URLs",wfNone:"No request matches.",wfName:"Name",wfStatus:"Status",wfType:"Type",wfSize:"Size",wfTime:"Time",wfWaterfall:"Waterfall",wfPhase_blocked:"Queued",wfPhase_dns:"DNS",wfPhase_connect:"Connection",wfPhase_ssl:"TLS",wfPhase_send:"Request sent",wfPhase_wait:"Waiting (TTFB)",wfPhase_receive:"Download",wfBarLabel:"Starts at {start}, lasts {time}",wfFailedStatus:"Failed",wfCached:"cache",wfTag_third:"Third party",wfTag_mixed:"HTTP",wfTag_redirect:"Redirect",wfUrl:"URL",wfIp:"Server IP",wfProtocol:"Protocol",wfMime:"Content type",wfRedirectTo:"Redirects to",wfStart:"Start",wfTimings:"Timings",wfRequestHeaders:"Request headers ({count})",wfResponseHeaders:"Response headers ({count})",wfHost:"Host",wfRequestsCol:"Requests",wfIps:"IP addresses",wfTypes:"Types",wfShowMore:"Show {count} more",wfCopyCsv:"CSV",wfCopyUrls:"Copy the URLs",wfInvalidEmpty:"No HAR file.",wfInvalidJson:"The HAR file is not valid JSON: {detail}",wfInvalidFormat:'Not a HAR file: expected { "log": { "entries": [...] } }.',wfNoEntries:"The HAR file has no request."}),U={wfRequests:"{count} requ\xEAtes",wfDomains:"{count} domaines",wfThirdParty:"{count} tiers",wfTransferred:"{size} transf\xE9r\xE9s",wfResources:"{size} de ressources",wfFinish:"Fin {time}",wfLoad:"Chargement {time}",wfFailed:"{count} en \xE9chec",wfMixed:"{count} en HTTP sur une page HTTPS",wfRedirectChain:"Redirections avant la page",wfPage:"Page",wfCapped:"Seules les {count} premi\xE8res requ\xEAtes sont lues.",wfTabs:"Vues",wfTabRequests:"Requ\xEAtes ({count})",wfTabDomains:"Domaines ({count})",wfFilters:"Filtres",wfAll:"Toutes",wfType_document:"Document",wfType_script:"Script",wfType_style:"CSS",wfType_image:"Image",wfType_font:"Police",wfType_xhr:"Fetch/XHR",wfType_media:"M\xE9dia",wfType_other:"Autre",wfThirdOnly:"Tiers seulement",wfFilterUrl:"Filtrer les URL",wfNone:"Aucune requ\xEAte ne correspond.",wfName:"Nom",wfStatus:"Statut",wfType:"Type",wfSize:"Taille",wfTime:"Dur\xE9e",wfWaterfall:"Cascade",wfPhase_blocked:"En attente",wfPhase_dns:"DNS",wfPhase_connect:"Connexion",wfPhase_ssl:"TLS",wfPhase_send:"Requ\xEAte envoy\xE9e",wfPhase_wait:"Attente (TTFB)",wfPhase_receive:"T\xE9l\xE9chargement",wfBarLabel:"Commence \xE0 {start}, dure {time}",wfFailedStatus:"\xC9chec",wfCached:"cache",wfTag_third:"Tiers",wfTag_mixed:"HTTP",wfTag_redirect:"Redirection",wfUrl:"URL",wfIp:"IP du serveur",wfProtocol:"Protocole",wfMime:"Type de contenu",wfRedirectTo:"Redirige vers",wfStart:"D\xE9but",wfTimings:"Dur\xE9es",wfRequestHeaders:"En-t\xEAtes de la requ\xEAte ({count})",wfResponseHeaders:"En-t\xEAtes de la r\xE9ponse ({count})",wfHost:"H\xF4te",wfRequestsCol:"Requ\xEAtes",wfIps:"Adresses IP",wfTypes:"Types",wfShowMore:"Afficher {count} de plus",wfCopyCsv:"CSV",wfCopyUrls:"Copier les URL",wfInvalidEmpty:"Aucun fichier HAR.",wfInvalidJson:"Le fichier HAR n\u2019est pas du JSON valide : {detail}",wfInvalidFormat:'Ce n\u2019est pas un fichier HAR : attendu { "log": { "entries": [...] } }.',wfNoEntries:"Le fichier HAR ne contient aucune requ\xEAte."};$({en:V,fr:U});var v=300,j=Object.freeze(["requests","domains"]),O=class extends z{static type="waterfall";static componentAttributes=Object.freeze(["view","page","filters","defang","tabs"]);static presets={simple:{tabs:!0},full:{header:!0,dot:!0,copy:!0,fullscreen:!0,tabs:!0}};static styles=[D];static upgradeProperties=["content"];constructor(){super(),this.panelId=x("panel"),this.ids={query:x("query"),page:x("page")},this.viewState=null,this.pageState=null,this.types=new Set,this.thirdOnly=!1,this.query="",this.opened=new Set,this.limit=v,this.parsed=null,this.editor=null,this.previewTimer=void 0}read(){let t=this.text??"";return this.parsed?.text!==t&&(this.parsed={text:t,result:A(t)}),this.parsed.result}get har(){let t=this.read();return t.ok?t.har:null}get view(){return this.viewState??k(this.getAttribute("view"),j,"requests")}pageIndex(t){let s=this.pageState??C(this.getAttribute("page"),{min:1,max:1e3,fallback:1})-1;return Math.min(Math.max(0,s),Math.max(0,t.pages.length-1))}flag(t,s){return q(this.getAttribute(t))??s}shown(t){return this.flag("defang",!1)?L(t):t}ms(t){return t<0?"\u2014":t<1e3?`${y(Math.round(t),this.locale)} ms`:`${new Intl.NumberFormat(this.locale,{maximumFractionDigits:2}).format(t/1e3)} s`}bytes(t){return t<0?"\u2014":F(t,this.locale)}filtered(t){let s=this.query.trim().toLowerCase();return t.filter(r=>(!this.types.size||this.types.has(r.type))&&(!this.thirdOnly||r.thirdParty)&&(!s||r.url.toLowerCase().includes(s)||String(r.status)===s))}renderContent(t){let s=this.t,r=this.read(),a=e("div",{class:"body wf-body",part:"body"}),i=null,n=null;if(r.ok)if(!r.har.pages.length||!r.har.pages.some(l=>l.entries.length))a.append(b(s("wfNoEntries")));else{let l=r.har;i=l.pages[this.pageIndex(l)];let f=E(i.entries);n=this.feature("tabs")?H({tabs:[{id:"requests",label:s("wfTabRequests",{count:i.entries.length})},{id:"domains",label:s("wfTabDomains",{count:f.length})}],selected:this.view,label:s("wfTabs"),panelId:this.panelId,onSelect:p=>this.selectView(p)}):null,l.pages.length>1&&a.append(this.pagePicker(l)),a.append(this.summaryView(i)),l.capped&&a.append(b(s("wfCapped",{count:i.entries.length}))),this.view==="domains"&&n?a.append(this.domainsView(f)):(this.flag("filters",!0)&&a.append(this.filtersView(i.entries)),a.append(this.requestsView(i)),a.append(this.legend()))}else{let l=`wfInvalid${r.error[0].toUpperCase()}${r.error.slice(1)}`;a.append(b(s(l,{detail:r.detail??""})))}let o=e("div",{class:"panel",attrs:{id:this.panelId,role:n?"tabpanel":null}}),w=[];if(this.editing){let l=this.createEditor();o.classList.add("wf-edit"),o.append(e("div",{class:"body editor-body",part:"body source"},l.element),a),w=this.historyButtons(l)}else o.append(a);let c=i?this.filtered(i.entries):[],h=this.feature("copy")&&c.length>0,d=[...w,this.editToggleButton(),this.fullscreenButton(),h?this.copyTextButton(()=>M(c),s("wfCopyCsv"),"copy-csv"):null,h?this.copyButton(()=>c.map(l=>this.shown(l.url)).join(`
`),s("wfCopyUrls")):null];t.append(...this.chrome({badge:"HAR",tabs:n,actions:d}),o),this.editor?.align()}selectView(t){t!==this.view&&(this.viewState=t,this.render(),this.root.querySelector(`[data-tab="${t}"]`)?.focus(),g(this,m.TAB_CHANGE,{tab:t}))}pagePicker(t){let s=this.t,r=this.pageIndex(t),a=e("select",{attrs:{id:this.ids.page,"data-focus-key":"page"},on:{change:()=>{this.pageState=Number(a.value),this.opened.clear(),this.limit=v,this.render()}}},...t.pages.map((i,n)=>e("option",{text:`${n+1}. ${i.title||i.url||i.id}`.slice(0,160),attrs:{value:String(n),selected:n===r}})));return e("div",{class:"wf-page"},e("label",{attrs:{for:this.ids.page},text:s("wfPage")}),a)}summaryView(t){let s=this.t,r=N(t.entries),a=[e("strong",{text:s("wfRequests",{count:y(r.requests,this.locale)})}),e("span",{text:s("wfDomains",{count:r.domains})}),r.thirdParty?e("span",{text:s("wfThirdParty",{count:r.thirdParty})}):null,e("span",{text:s("wfTransferred",{size:this.bytes(r.transfer)})}),r.size?e("span",{class:"wf-muted",text:s("wfResources",{size:this.bytes(r.size)})}):null,t.onContentLoad>=0?e("span",{class:"wf-dcl-text",text:s("wfDcl",{time:this.ms(t.onContentLoad)})}):null,t.onLoad>=0?e("span",{class:"wf-load-text",text:s("wfLoad",{time:this.ms(t.onLoad)})}):null,e("span",{class:"wf-muted",text:s("wfFinish",{time:this.ms(t.duration)})}),r.failed?e("span",{class:"wf-bad"},_("alert"),e("span",{text:s("wfFailed",{count:r.failed})})):null,r.mixed?e("span",{class:"wf-bad"},_("alert"),e("span",{text:s("wfMixed",{count:r.mixed})})):null];return e("div",{class:"wf-summary",part:"summary"},t.title||t.url?e("p",{class:"wf-title"},e("code",{text:t.title&&t.title!==t.url?t.title:this.shown(t.url)})):null,e("p",{class:"wf-facts"},...a),t.redirects.length?e("div",{class:"wf-redirects",part:"redirects"},e("p",{class:"wf-label",text:s("wfRedirectChain")}),e("ol",{},...t.redirects.map(i=>e("li",{},e("code",{text:this.shown(i)}))))):null)}filtersView(t){let s=this.t,r=new Map(T.map(n=>[n,t.filter(o=>o.type===n).length])),a=(n,o,w,c)=>e("button",{class:`wf-chip${w?" on":""}`,text:o,attrs:{type:"button","aria-pressed":String(w),"data-focus-key":`filter-${n}`},on:{click:c}}),i=e("input",{class:"wf-query",attrs:{id:this.ids.query,type:"search",value:this.query,placeholder:s("wfFilterUrl"),"aria-label":s("wfFilterUrl"),"data-focus-key":"query",spellcheck:"false"},on:{input:()=>{this.query=i.value.slice(0,200),this.filtersChanged(t)}}});return e("div",{class:"wf-filters",part:"filters",attrs:{role:"group","aria-label":s("wfFilters")}},a("all",s("wfAll"),!this.types.size,()=>{this.types.clear(),this.filtersChanged(t)}),...T.filter(n=>r.get(n)).map(n=>a(n,`${s(`wfType_${n}`)} ${r.get(n)}`,this.types.has(n),()=>{this.types.has(n)?this.types.delete(n):this.types.add(n),this.types.size===T.filter(o=>r.get(o)).length&&this.types.clear(),this.filtersChanged(t)})),t.some(n=>n.thirdParty)?a("third",s("wfThirdOnly"),this.thirdOnly,()=>{this.thirdOnly=!this.thirdOnly,this.filtersChanged(t)}):null,i)}filtersChanged(t){this.limit=v,this.render(),g(this,m.FILTER_CHANGE,{types:[...this.types],query:this.query,thirdParty:this.thirdOnly,shown:this.filtered(t).length})}requestsView(t){let s=this.t,r=this.filtered(t.entries);if(!r.length)return b(s("wfNone"));let a=t.duration||1,i=[["dcl",t.onContentLoad],["load",t.onLoad]].filter(([,d])=>Number(d)>=0),n=e("div",{class:"wf-ruler",attrs:{"aria-hidden":"true"}}),o=W(a);for(let d=0;d<=a&&o>0;d+=o){let l=e("span",{class:"wf-tick",text:this.ms(d)});l.style.insetInlineStart=`${d/a*100}%`,n.append(l)}let w=e("thead",{},e("tr",{},e("th",{class:"wf-c-name",attrs:{scope:"col"},text:s("wfName")}),e("th",{class:"wf-c-status",attrs:{scope:"col"},text:s("wfStatus")}),e("th",{class:"wf-c-type",attrs:{scope:"col"},text:s("wfType")}),e("th",{class:"wf-c-size",attrs:{scope:"col"},text:s("wfSize")}),e("th",{class:"wf-c-time",attrs:{scope:"col"},text:s("wfTime")}),e("th",{class:"wf-c-lane",attrs:{scope:"col"}},e("span",{class:"sr-only",text:s("wfWaterfall")}),n))),c=r.slice(0,this.limit).flatMap(d=>this.requestRows(d,a,i)),h=r.length>this.limit?e("button",{class:"text-btn wf-more",text:s("wfShowMore",{count:y(Math.min(v,r.length-this.limit),this.locale)}),attrs:{type:"button","data-focus-key":"more"},on:{click:()=>{this.limit+=v,this.render()}}}):null;return e("div",{class:"wf-requests"},e("div",{class:"wf-scroll"},e("table",{class:"wf-table",part:"requests"},w,e("tbody",{},...c))),h)}requestRows(t,s,r){let a=this.t,i=this.opened.has(t.index),n=`${this.panelId}-r${t.index}`,o=t.url;try{let f=new URL(t.url);o=`${f.pathname.split("/").filter(Boolean).at(-1)??""}${f.search}`.slice(0,120)||f.host}catch{}let w=t.status>=300&&t.status<400&&t.redirect,c=e("div",{class:"wf-lane"}),h=e("span",{class:"wf-bar",part:"bar",attrs:{role:"img","aria-label":`${a("wfBarLabel",{start:this.ms(t.start),time:this.ms(t.time)})}. ${this.phaseText(t)}`}});h.style.insetInlineStart=`${t.start/s*100}%`,h.style.width=`${Math.max(.2,t.time/s*100)}%`;let d=u.reduce((f,p)=>f+t.timings[p],0)||1;for(let f of u){if(!t.timings[f])continue;let p=e("span",{class:`wf-seg ph-${f}`});p.style.width=`${t.timings[f]/d*100}%`,h.append(p)}c.append(h);for(let[f,p]of r){let R=e("span",{class:`wf-mark ${f}`,attrs:{"aria-hidden":"true"}});R.style.insetInlineStart=`${p/s*100}%`,c.append(R)}let l=e("tr",{class:`wf-row${t.failed?" failed":""}${i?" open":""}`,attrs:{"data-index":t.index}},e("th",{class:"wf-c-name",attrs:{scope:"row"}},e("button",{class:"wf-name",attrs:{type:"button","aria-expanded":String(i),"aria-controls":i?n:null,title:this.shown(t.url),"data-focus-key":`row-${t.index}`},on:{click:()=>this.toggle(t)}},e("span",{class:`wf-chevron${i?" open":""}`,attrs:{"aria-hidden":"true"}},_("chevron-right")),e("span",{class:"wf-file"},e("span",{class:"wf-path",text:this.flag("defang",!1)?o.replace(/\./g,"[.]"):o}),e("span",{class:"wf-host",text:this.flag("defang",!1)?t.host.replace(/\./g,"[.]"):t.host}))),t.thirdParty?e("span",{class:"wf-tag",text:a("wfTag_third")}):null,t.mixed?e("span",{class:"wf-tag bad",text:a("wfTag_mixed")}):null,w?e("span",{class:"wf-tag",text:a("wfTag_redirect")}):null),e("td",{class:`wf-c-status st-${Math.floor(t.status/100)}`},e("span",{text:t.status?String(t.status):a("wfFailedStatus")})),e("td",{class:"wf-c-type",text:a(`wfType_${t.type}`)}),e("td",{class:"wf-c-size",text:t.cached&&t.transfer<=0?a("wfCached"):this.bytes(t.transfer>=0?t.transfer:t.size)}),e("td",{class:"wf-c-time",text:this.ms(t.time)}),e("td",{class:"wf-c-lane"},c));return i?[l,e("tr",{class:"wf-detail-row"},e("td",{attrs:{colspan:6,id:n}},this.detailsView(t)))]:[l]}phaseText(t){return u.filter(s=>t.timings[s]).map(s=>`${this.t(`wfPhase_${s}`)} ${this.ms(t.timings[s])}`).join(", ")}toggle(t){this.opened.has(t.index)?this.opened.delete(t.index):(this.opened.add(t.index),g(this,m.SELECT,{index:t.index,url:t.url,status:t.status})),this.render()}detailsView(t){let s=this.t,r=[["wfUrl",this.shown(t.url)],["wfIp",t.ip],["wfProtocol",t.httpVersion],["wfMime",t.mime],["wfRedirectTo",t.redirect?this.shown(t.redirect):""],["wfStart",this.ms(t.start)]],a=(i,n)=>n.length?e("details",{class:"wf-headers"},e("summary",{text:s(i,{count:n.length})}),e("dl",{},...n.flatMap(o=>[e("dt",{text:o.name}),e("dd",{text:o.value})]))):null;return e("div",{class:"wf-details",part:"details"},e("dl",{class:"wf-facts-list"},...r.filter(([,i])=>i).flatMap(([i,n])=>[e("dt",{text:s(i)}),e("dd",{},e("code",{text:n}))])),e("div",{class:"wf-timings"},e("p",{class:"wf-label",text:s("wfTimings")}),e("table",{},e("tbody",{},...u.filter(i=>t.timings[i]).map(i=>e("tr",{},e("th",{attrs:{scope:"row"}},e("span",{class:`wf-swatch ph-${i}`,attrs:{"aria-hidden":"true"}}),e("span",{text:s(`wfPhase_${i}`)})),e("td",{text:this.ms(t.timings[i])})))))),a("wfRequestHeaders",t.requestHeaders),a("wfResponseHeaders",t.responseHeaders))}domainsView(t){let s=this.t,r=a=>this.flag("defang",!1)?a.replace(/\./g,"[.]"):a;return e("div",{class:"wf-scroll"},e("table",{class:"wf-domains",part:"domains"},e("thead",{},e("tr",{},...[s("wfHost"),s("wfRequestsCol"),s("wfSize"),s("wfIps"),s("wfTypes")].map(a=>e("th",{attrs:{scope:"col"},text:a})))),e("tbody",{},...t.map(a=>e("tr",{},e("th",{attrs:{scope:"row"}},e("code",{text:r(a.host)}),a.thirdParty?e("span",{class:"wf-tag",text:s("wfTag_third")}):null),e("td",{class:"wf-num",text:y(a.requests,this.locale)}),e("td",{class:"wf-num",text:this.bytes(a.transfer)}),e("td",{},e("code",{text:a.ips.join(", ")})),e("td",{text:a.types.map(i=>s(`wfType_${i}`)).join(", ")}))))))}legend(){let t=this.t;return e("ul",{class:"wf-legend",part:"legend"},...u.map(s=>e("li",{},e("span",{class:`wf-swatch ph-${s}`,attrs:{"aria-hidden":"true"}}),e("span",{text:t(`wfPhase_${s}`)}))),e("li",{},e("span",{class:"wf-swatch-line dcl",attrs:{"aria-hidden":"true"}}),e("span",{text:"DOMContentLoaded"})),e("li",{},e("span",{class:"wf-swatch-line load",attrs:{"aria-hidden":"true"}}),e("span",{text:"Load"})))}createEditor(){return this.editor?.destroy(),this.editor=new I({text:this.text??"",language:"json",lineNumbers:!0,wrap:!1,highlightLimit:P().highlightLimit,label:this.heading||this.t("editor"),placeholder:this.getAttribute("placeholder")??void 0,onInput:t=>this.edited(t),onChange:t=>g(this,m.CHANGE,{value:t}),history:this.editHistory??void 0}),this.editor}contentEdited(){clearTimeout(this.previewTimer),this.previewTimer=setTimeout(()=>this.render(),400)}};function W(S){let t=S/5;if(t<=0)return 0;let s=10**Math.floor(Math.log10(t));return[1,2,5,10].map(a=>a*s).find(a=>a>=t)??t}export{O as a};
//# sourceMappingURL=chunk-7RAMIVDU.js.map
