/*! Vitrine v0.16.4 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{b as l,c as i,e as m}from"./chunk-5YXU4A7O.js";import{e as s,o as e}from"./chunk-U4GICBOC.js";import{k as p,l as h}from"./chunk-XF62IG4E.js";var g=`/* <vt-empty-state>: a centered column, icon, heading, text and actions. */
.empty-state {
  display: grid;
  justify-items: center;
  gap: var(--_space-3);
  padding: var(--_space-6, 32px) var(--_space-4);
  text-align: center;
}

.empty-state[data-variant='full'] {
  border: 1px dashed var(--_border-strong, var(--_border));
  border-radius: var(--_radius-lg, 12px);
  background: var(--_surface);
}

.empty-state[data-size='compact'] {
  gap: var(--_space-2);
  padding: var(--_space-4) var(--_space-3);
}

.empty-state[data-size='large'] {
  gap: var(--_space-4);
  padding: 64px var(--_space-5);
}

.art {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--_accent-soft);
  color: var(--_accent-fg);
}

.art .icon {
  width: 28px;
  height: 28px;
}

.empty-state[data-size='compact'] .art {
  width: 40px;
  height: 40px;
}

.empty-state[data-size='compact'] .art .icon {
  width: 20px;
  height: 20px;
}

.empty-state[data-size='large'] .art {
  width: 80px;
  height: 80px;
}

.empty-state[data-size='large'] .art .icon {
  width: 40px;
  height: 40px;
}

.heading {
  font-size: 1.1em;
}

.empty-state[data-size='large'] .heading {
  font-size: 1.3em;
}

.body {
  max-width: 48ch;
  color: var(--_fg-muted);
}

.actions {
  justify-content: center;
  margin-top: var(--_space-1);
}
`;var f=["simple","full"],_=["compact","normal","large"],x=class extends m{static type="empty-state";static componentAttributes=["heading","text","icon","action","action-href","secondary-action","secondary-href","variant","size"];static styles=[g];draw(t){t.dataset.variant=s(this.getAttribute("variant"),f,"simple"),t.dataset.size=s(this.getAttribute("size"),_,"normal");let r=this.getAttribute("icon")?.trim()||"inbox",a=e("div",{class:"art",part:"icon",attrs:{"aria-hidden":"true"}},e("slot",{attrs:{name:"icon"}},r==="none"?null:l(r))),y=e("h2",{class:"heading",part:"heading",text:this.text("heading",200)||this.t("feedbackEmpty")}),o=e("div",{class:"body",part:"text"},e("slot",{},this.text("text")||null)),n=this.text("action",80),c=this.text("secondary-action",80),u=e("div",{class:"actions",part:"actions"},n?i({label:n,href:this.getAttribute("action-href"),onClick:()=>this.choose("primary")}):null,c?i({label:c,href:this.getAttribute("secondary-href"),className:"secondary-action",part:"secondary-action",onClick:()=>this.choose("secondary")}):null,e("slot",{attrs:{name:"actions"}}));t.replaceChildren(a,y,o,u);let d=()=>{a.hidden=!a.querySelector(".icon")&&!this.querySelector(':scope > [slot="icon"]'),o.hidden=!this.text("text")&&!this.hasOwnText()};for(let v of t.querySelectorAll("slot"))v.addEventListener("slotchange",d);d()}hasOwnText(){return[...this.childNodes].some(t=>t.nodeType===Node.TEXT_NODE?!!t.textContent?.trim():t.nodeType===Node.ELEMENT_NODE&&!t.hasAttribute("slot"))}choose(t){h(this,p.ACTION,{action:t})}};export{x as a};
//# sourceMappingURL=chunk-B5DQS3DR.js.map
