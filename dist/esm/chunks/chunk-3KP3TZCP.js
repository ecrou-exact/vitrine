/*! Vitrine v0.16.0 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{b as g,c as b,d as H}from"./chunk-R4CYIG46.js";import{b as F}from"./chunk-YR66MZHD.js";import{a as P}from"./chunk-TW7KD6MJ.js";import{a as I}from"./chunk-XGF7ZOWX.js";import{a as v}from"./chunk-BPU2MCUD.js";import{b as w,c as _,e as T,o as r,q as h,u as f}from"./chunk-PDGLAGEG.js";import{k as S,l as C,m as A,q as y}from"./chunk-46AI2FRP.js";var R=`/* <vt-domains>: totals, filters, then a table for the site and one for third parties. */
.domains-body {
  display: grid;
  gap: var(--_space-3);
}

.domains-summary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--_space-1) var(--_space-3);
  margin: 0;
  color: var(--_fg-muted);
}

.domains-summary code {
  color: var(--_fg);
}

.third-count {
  color: var(--_warning);
}

.domains-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-2);
}

.domains-query {
  flex: 1 1 220px;
  min-height: 32px;
  padding: 0 var(--_space-2);
  border: 1px solid var(--_border-strong, var(--_border));
  border-radius: var(--_radius-sm);
  background: var(--_surface);
  color: var(--_fg);
  font: inherit;
}

.domains-query:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 1px;
}

.party {
  display: inline-flex;
  gap: var(--_space-1);
}

.party .text-btn[aria-pressed='true'] {
  border-color: var(--_accent);
  color: var(--_accent-fg);
}

.domains-group h3 {
  margin: 0 0 var(--_space-1);
  font-size: var(--_font-size-ui);
}

.domains-group.third h3 {
  color: var(--_warning);
}

.domains-scroll {
  max-height: var(--_max-height, none);
  overflow: auto;
}

.domains-table {
  width: 100%;
  min-width: 560px;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: var(--_font-size-small);
}

.domains-table th,
.domains-table td {
  padding: var(--_space-1) var(--_space-2);
  border-bottom: 1px solid var(--_border);
  text-align: left;
  vertical-align: top;
}

.domains-table thead th {
  color: var(--_fg-muted);
  font-weight: 600;
}

.domains-table .num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.domain-row th code {
  font-weight: 650;
}

.host-row th {
  padding-left: calc(var(--_space-2) + 1.25em);
  font-weight: normal;
}

.domains-table code {
  overflow-wrap: anywhere;
  font-family: var(--_font-mono);
}

.ips {
  color: var(--_fg-muted);
}

.tag.insecure {
  margin-left: var(--_space-1);
  padding: 0 4px;
  border: 1px solid var(--_danger);
  border-radius: var(--_radius-sm);
  color: var(--_danger);
  font-size: 0.85em;
  font-weight: 600;
}

.domains-table :is(th, td):nth-child(1) {
  width: 36%;
}

.domains-table :is(th, td):nth-child(2),
.domains-table :is(th, td):nth-child(3) {
  width: 10%;
}

.domains-table :is(th, td):nth-child(4) {
  width: 26%;
}

.no-data .domains-table :is(th, td):nth-child(3) {
  display: none;
}
`;var j=2e4,k=/^(?:\d{1,3}(?:\.\d{1,3}){3}|\[?[0-9a-f:]*:[0-9a-f:.]*\]?)$/i;function z(c){try{let o=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(c)?c:`https://${c}`);return o.hostname?{host:o.hostname.replace(/^\[|\]$/g,"").toLowerCase(),scheme:o.protocol.slice(0,-1)}:null}catch{return null}}function x(c){let o=c.trim();if(!o)return{ok:!0,requests:[],site:""};if(/^[[{]/.test(o)){let s;try{s=JSON.parse(o)}catch(t){return{ok:!1,error:"json",message:t.message}}if(s&&typeof s=="object"&&!Array.isArray(s)&&(s.log||s.entries)){let t=H(o);if(!t.ok)return{ok:!1,error:"shape",message:t.error};let a=t.har.pages[0];return{ok:!0,requests:t.har.pages.flatMap(l=>l.entries).map(l=>({url:l.url,ip:l.ip,type:l.type,transfer:Math.max(0,l.transfer)})),site:a?.domain??""}}let i=Array.isArray(s)?s:Array.isArray(s?.requests)?s.requests:Array.isArray(s?.urls)?s.urls:null;if(!i)return{ok:!1,error:"shape",message:"Expected a HAR file or a list of requests."};let d=typeof s?.site=="string"?s.site:"",p=[];for(let t of i.slice(0,j)){let a=typeof t=="string"?t:String(t?.url??t?.host??t?.domain??"");if(!a)continue;let e=typeof t=="object"&&t?String(t.ip??t.address??""):"",l=typeof t=="object"&&t?String(t.type??""):"",m=g.includes(l)?l:b(l,"",a),u=Number(typeof t=="object"&&t?t.size??t.transfer??0:0);p.push({url:a.slice(0,4e3),ip:k.test(e)?e:"",type:m,transfer:Number.isFinite(u)&&u>0?u:0})}return{ok:!0,requests:p,site:d}}let n=[];for(let s of o.split(/\r?\n/).slice(0,j)){let[i="",d=""]=s.trim().split(/\s+/);!i||i.startsWith("#")||n.push({url:i.slice(0,4e3),ip:k.test(d)?d:"",type:b("","",i),transfer:0})}return{ok:!0,requests:n,site:""}}function q(c,o=""){let n=new Map,s="";for(let t of c){let a=z(t.url);if(!a)continue;s||(s=a.host);let e=n.get(a.host)??{host:a.host,ips:new Set,requests:0,transfer:0,types:new Set,insecure:!1};e.requests+=1,e.transfer+=t.transfer,t.ip&&e.ips.add(t.ip.replace(/^\[|\]$/g,"")),e.types.add(t.type),(a.scheme==="http"||a.scheme==="ws")&&(e.insecure=!0),n.set(a.host,e)}let i=f((z(o)?.host??o)||s),d=new Map;for(let t of n.values()){let a=f(t.host),e=d.get(a)??{domain:a,thirdParty:!!i&&a!==i,hosts:[],requests:0,transfer:0,ips:[]};e.hosts.push({host:t.host,ips:[...t.ips],requests:t.requests,transfer:t.transfer,types:g.filter(l=>t.types.has(l)),insecure:t.insecure}),e.requests+=t.requests,e.transfer+=t.transfer,d.set(a,e)}let p=[...d.values()];for(let t of p)t.hosts.sort((a,e)=>e.requests-a.requests||a.host.localeCompare(e.host)),t.ips=[...new Set(t.hosts.flatMap(a=>a.ips))];return p.sort((t,a)=>Number(t.thirdParty)-Number(a.thirdParty)||a.requests-t.requests||t.domain.localeCompare(a.domain)),{site:i,groups:p,totals:{domains:p.length,hosts:n.size,ips:new Set(p.flatMap(t=>t.ips)).size,requests:p.reduce((t,a)=>t+a.requests,0),thirdParty:p.filter(t=>t.thirdParty).length}}}function O(c){let o=/^[=+\-@\t\r]/.test(c)?`'${c}`:c;return/[",\n]/.test(o)?`"${o.replace(/"/g,'""')}"`:o}function N(c){let o=[["domain","host","party","requests","bytes","ips","types"]];for(let n of c.groups)for(let s of n.hosts)o.push([n.domain,s.host,n.thirdParty?"third":"first",String(s.requests),String(s.transfer),s.ips.join(" "),s.types.join(" ")]);return o.map(n=>n.map(O).join(",")).join(`
`)+`
`}var E=Object.freeze({domainsCount:"{count} domains",domainsHosts:"{count} hosts",domainsIps:"{count} IP addresses",domainsRequests:"{count} requests",domainsThirdCount:"{count} third-party",domainsSite:"Site: {domain}",domainsFirst:"First party",domainsThird:"Third parties",domainsHost:"Host",domainsRequestsCol:"Requests",domainsData:"Data",domainsIpsCol:"IP addresses",domainsTypes:"Resources",domainsFilter:"Filter hosts and IPs",domainsParty:"Show",domainsAll:"All",domainsInsecure:"HTTP",domainsInsecureTitle:"Some requests to this host were not encrypted.",domainsNone:"No host matches.",domainsEmpty:"No request to show.",domainsCopyHosts:"Copy the hosts",domainsType_document:"Document",domainsType_script:"Script",domainsType_style:"CSS",domainsType_image:"Image",domainsType_font:"Font",domainsType_xhr:"Fetch/XHR",domainsType_media:"Media",domainsType_other:"Other"}),D=Object.freeze({domainsCount:"{count} domaines",domainsHosts:"{count} h\xF4tes",domainsIps:"{count} adresses IP",domainsRequests:"{count} requ\xEAtes",domainsThirdCount:"{count} tiers",domainsSite:"Site : {domain}",domainsFirst:"Le site lui-m\xEAme",domainsThird:"Tiers",domainsHost:"H\xF4te",domainsRequestsCol:"Requ\xEAtes",domainsData:"Donn\xE9es",domainsIpsCol:"Adresses IP",domainsTypes:"Ressources",domainsFilter:"Filtrer les h\xF4tes et les IP",domainsParty:"Afficher",domainsAll:"Tous",domainsInsecure:"HTTP",domainsInsecureTitle:"Des requ\xEAtes vers cet h\xF4te n\u2019\xE9taient pas chiffr\xE9es.",domainsNone:"Aucun h\xF4te ne correspond.",domainsEmpty:"Aucune requ\xEAte \xE0 afficher.",domainsCopyHosts:"Copier les h\xF4tes",domainsType_document:"Document",domainsType_script:"Script",domainsType_style:"CSS",domainsType_image:"Image",domainsType_font:"Police",domainsType_xhr:"Fetch/XHR",domainsType_media:"M\xE9dia",domainsType_other:"Autre"});A({en:E,fr:D});var M=["all","first","third"],$=class extends I{static type="domains";static componentAttributes=Object.freeze(["site","party","defang","filters"]);static presets={simple:{},full:{header:!0,dot:!0,copy:!0,download:!0,fullscreen:!0}};static styles=[w,v,P,R];constructor(){super(),this.panelId=h("panel"),this.query="",this.partyState=null}get party(){return this.partyState??T(this.getAttribute("party"),M,"all")}get domains(){let o=x(this.text??"");return o.ok?q(o.requests,this.getAttribute("site")?.trim()||o.site):null}shown(o){return _(this.getAttribute("defang"))?o.replace(/\./g,"[.]"):o}renderContent(o){let n=this.t,s=x(this.text??""),i=r("div",{class:"body data-body domains-body",part:"body"}),d=s.ok?q(s.requests,this.getAttribute("site")?.trim()||s.site):null;if(!s.ok)i.append(this.dataNotice(s));else if(!d?.groups.length)i.append(r("p",{class:"data-none",text:n("domainsEmpty")}));else{i.classList.toggle("no-data",d.groups.every(e=>e.transfer===0)),i.append(this.summary(d)),this.flag("filters")&&i.append(this.filters());for(let e of[!1,!0]){let l=d.groups.filter(m=>m.thirdParty===e);l.length&&i.append(this.table(l,e))}i.append(r("p",{class:"data-none domains-none",text:n("domainsNone"),attrs:{hidden:!0,role:"status"}}))}let{panel:p,history:t}=this.previewPanel(i,this.panelId),a=()=>(d?.groups??[]).flatMap(e=>e.hosts.map(l=>this.shown(l.host))).join(`
`);o.append(...this.chrome({badge:"HOSTS",actions:[...t,this.editToggleButton(),this.fullscreenButton(),this.feature("download")&&d?this.downloadButton(()=>N(d),this.downloadName("domains.csv"),"text/csv"):null,this.feature("copy")&&d?this.copyButton(a,n("domainsCopyHosts")):null]}),p),this.editor?.align(),this.applyFilter(!1)}summary(o){let n=this.t,s=i=>y(i,this.locale);return r("p",{class:"domains-summary",part:"summary"},o.site?r("span",{},n("domainsSite",{domain:""}),r("code",{text:this.shown(o.site)})):null,r("span",{text:n("domainsCount",{count:s(o.totals.domains)})}),r("span",{text:n("domainsHosts",{count:s(o.totals.hosts)})}),r("span",{text:n("domainsIps",{count:s(o.totals.ips)})}),r("span",{text:n("domainsRequests",{count:s(o.totals.requests)})}),o.totals.thirdParty?r("strong",{class:"third-count",text:n("domainsThirdCount",{count:s(o.totals.thirdParty)})}):null)}filters(){let o=this.t,n=r("input",{class:"domains-query",attrs:{type:"search",value:this.query,placeholder:o("domainsFilter"),"aria-label":o("domainsFilter"),spellcheck:"false","data-focus-key":"query"},on:{input:()=>{this.query=n.value,this.applyFilter(!0)}}}),s={all:o("domainsAll"),first:o("domainsFirst"),third:o("domainsThird")};return r("div",{class:"domains-filters",part:"filters"},n,r("div",{class:"party",attrs:{role:"group","aria-label":o("domainsParty")}},...M.map(i=>r("button",{class:"text-btn",text:s[i],attrs:{type:"button","aria-pressed":String(this.party===i),"data-party":i,"data-focus-key":`party-${i}`},on:{click:()=>{this.partyState=i;for(let d of this.root.querySelectorAll("[data-party]"))d.setAttribute("aria-pressed",String(d.getAttribute("data-party")===i));this.applyFilter(!0)}}}))))}table(o,n){let s=this.t,i=h(n?"third":"first"),d=e=>y(e,this.locale),p=e=>e>0?F(e,this.locale):"\u2014",t=e=>e.map(l=>s(`domainsType_${l}`)).join(", "),a=[];for(let e of o){let l=e.hosts.length===1&&e.hosts[0].host===e.domain,m=[e.domain,...e.hosts.flatMap(u=>[u.host,...u.ips])].join(" ").toLowerCase();if(a.push(r("tr",{class:"domain-row",part:"domain",attrs:{"data-search":m}},r("th",{attrs:{scope:"rowgroup"}},r("code",{text:this.shown(e.domain)}),l&&e.hosts[0].insecure?this.insecure():null),r("td",{class:"num",text:d(e.requests)}),r("td",{class:"num",text:p(e.transfer)}),r("td",{},r("code",{class:"ips",text:e.ips.join(", ")})),r("td",{text:l?t(e.hosts[0].types):""}))),!l)for(let u of e.hosts)a.push(r("tr",{class:"host-row",part:"host",attrs:{"data-search":m}},r("th",{attrs:{scope:"row"}},r("code",{text:this.shown(u.host)}),u.insecure?this.insecure():null),r("td",{class:"num",text:d(u.requests)}),r("td",{class:"num",text:p(u.transfer)}),r("td",{},r("code",{class:"ips",text:u.ips.join(", ")})),r("td",{text:t(u.types)})))}return r("section",{class:`domains-group ${n?"third":"first"}`,part:"group",attrs:{"aria-labelledby":i,"data-party":n?"third":"first"}},r("h3",{attrs:{id:i},text:`${s(n?"domainsThird":"domainsFirst")} (${d(o.length)})`}),r("div",{class:"domains-scroll"},r("table",{class:"domains-table",attrs:{"aria-labelledby":i}},r("thead",{},r("tr",{},...[s("domainsHost"),s("domainsRequestsCol"),s("domainsData"),s("domainsIpsCol"),s("domainsTypes")].map(e=>r("th",{attrs:{scope:"col"},text:e})))),r("tbody",{},...a))))}insecure(){return r("span",{class:"tag insecure",text:this.t("domainsInsecure"),attrs:{title:this.t("domainsInsecureTitle")}})}applyFilter(o){let n=this.query.trim().toLowerCase(),s=this.party,i=0;for(let p of this.root.querySelectorAll(".domains-group")){let t=0;for(let a of p.querySelectorAll("tbody tr")){let e=!n||(a.dataset.search??"").includes(n);a.hidden=!e,e&&a.classList.contains("domain-row")&&(t+=1)}p.hidden=t===0||s!=="all"&&p.dataset.party!==s,p.hidden||(i+=t)}let d=this.root.querySelector(".domains-none");d&&(d.hidden=i>0),o&&C(this,S.FILTER_CHANGE,{query:this.query,party:s,shown:i})}};export{$ as a};
//# sourceMappingURL=chunk-3KP3TZCP.js.map
