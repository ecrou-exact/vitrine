/*! Vitrine v0.16.1 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as b,c as g,d as m,e as f}from"./chunk-IHSJMQJP.js";import{O as u,c as n,e as i,o as e}from"./chunk-AMKZ2DEI.js";import{k as l,l as c}from"./chunk-XJ3K7YA2.js";var v=`/* <vt-alert>: icon, heading and text, actions, close button. */
.alert,
.banner {
  display: flex;
  align-items: flex-start;
  gap: var(--_space-3);
  padding: var(--_space-3) var(--_space-4);
  border: 1px solid color-mix(in srgb, var(--_tone) 35%, var(--_border));
  border-left: 4px solid var(--_tone);
  border-radius: var(--_radius, 8px);
  background: color-mix(in srgb, var(--_tone) 9%, var(--_surface));
}

.alert[data-variant='full'] {
  border-color: var(--_tone);
  background: color-mix(in srgb, var(--_tone) 18%, var(--_surface));
}

.type-icon {
  padding-top: 2px;
}

.content {
  display: grid;
  flex: 1;
  gap: var(--_space-1);
  min-width: 0;
}

.body {
  overflow-wrap: anywhere;
}

.actions {
  margin-top: var(--_space-1);
}

.close {
  margin: -4px -6px -4px 0;
}
`;var k=["simple","full"],I=["auto","polite","assertive","off"],x=class extends f{static type="alert";static componentAttributes=["type","heading","text","dismissible","action","action-href","icon","variant","live"];static styles=[v];show(){this.hidden=!1}dismiss(t="api"){return this.hidden||!c(this,l.DISMISS,{reason:t})?!1:(this.hidden=!0,!0)}get open(){return!this.hidden}set open(t){t?this.show():this.dismiss()}draw(t){let s=i(this.getAttribute("type"),b,"info");t.dataset.type=s,t.dataset.variant=i(this.getAttribute("variant"),k,"simple");let o=i(this.getAttribute("live"),I,"auto"),d=o==="off"?null:o==="assertive"||o==="auto"&&(s==="warning"||s==="error")?"alert":"status";d?t.setAttribute("role",d):t.removeAttribute("role");let p=this.text("heading",200),r=this.text("action",80),y=n(this.getAttribute("icon"))??!0,a=e("div",{class:"content"},e("span",{class:"sr-only",text:`${this.t(`feedbackType_${s}`)}: `}),p?e("strong",{class:"heading",part:"heading",text:p}):null,e("div",{class:"body",part:"text"},e("slot",{},this.text("text",2e3)||null)),e("div",{class:"actions"},r?g({label:r,href:this.getAttribute("action-href"),onClick:()=>c(this,l.ACTION,{action:"primary"})}):null,e("slot",{attrs:{name:"actions"}}))),_=n(this.getAttribute("dismissible"))?e("button",{class:"close",part:"close",attrs:{type:"button","aria-label":this.t("feedbackDismiss"),title:this.t("feedbackDismiss")},on:{click:()=>this.dismiss("close")}},u("close")):null;t.replaceChildren(...[y?m(s):null,a,_].filter(w=>w!==null));let A=a.querySelector(".actions"),h=()=>{A.hidden=!r&&!this.querySelector(':scope > [slot="actions"]')};a.querySelector('slot[name="actions"]')?.addEventListener("slotchange",h),h()}};export{x as a};
//# sourceMappingURL=chunk-2K2RRRJ2.js.map
