/*! Vitrine v0.16.2 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{a as w,c as k,d as C,e as S}from"./chunk-2ADCNDNR.js";import{O as y,c as g,d as x,e as d,j as n,o as i}from"./chunk-7OMOKK5N.js";import{k as h,l as u}from"./chunk-XWQZX5JC.js";var _=`/* <vt-toast>: a stack fixed in a corner (or inline), each toast a card with a colored edge. */
:host {
  display: contents;
}

:host([inline]) {
  display: block;
}

.toast {
  position: fixed;
  z-index: 2147483000;
  width: min(380px, calc(100vw - 32px));
  margin: var(--_space-4);
  pointer-events: none;
}

.toast[data-inline='true'] {
  position: static;
  width: auto;
  max-width: 380px;
  margin: 0;
}

.toast[data-position^='top'] {
  top: 0;
}

.toast[data-position^='bottom'] {
  bottom: 0;
}

.toast[data-position$='start'] {
  left: 0;
}

.toast[data-position$='end'] {
  right: 0;
}

.toast[data-position$='center'] {
  left: 50%;
  transform: translateX(-50%);
  margin-inline: 0;
}

.list {
  display: flex;
  flex-direction: column;
  gap: var(--_space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* New toasts come in nearest the edge of the screen they sit on. */
.toast[data-position^='bottom'] .list {
  flex-direction: column-reverse;
}

.item {
  display: flex;
  align-items: flex-start;
  gap: var(--_space-3);
  padding: var(--_space-3);
  border: 1px solid var(--_border);
  border-left: 4px solid var(--_tone);
  border-radius: var(--_radius, 8px);
  background: var(--_surface-raised, var(--_surface));
  box-shadow: var(--_shadow, 0 8px 24px rgb(0 0 0 / 15%));
  pointer-events: auto;
  animation: vt-toast-in 0.2s ease-out;
}

@keyframes vt-toast-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

.toast[data-motion='reduce'] .item {
  animation: none;
}

.type-icon {
  padding-top: 2px;
}

.content {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.action {
  align-self: center;
  min-height: 28px;
  border-color: var(--_border-strong, var(--_border));
  background: transparent;
  color: var(--_accent-fg);
}

.action:hover {
  background: var(--_accent-soft);
}

.close {
  margin: -4px -4px -4px 0;
}
`;var I=["top-start","top-center","top-end","bottom-start","bottom-center","bottom-end"],N=0;function E(m,t){let e=/^\s*(\d{1,7}(?:\.\d{1,3})?)\s*(ms|s)?\s*$/i.exec(m??"");return e?Math.min(Number(e[1])*(e[2]?.toLowerCase()==="s"?1e3:1),6e5):t}var A=class extends S{static type="toast";static componentAttributes=["position","duration","max","inline","label"];static styles=[_];static show(t){let e=document.querySelector("vt-toast");return e||(e=document.createElement("vt-toast"),document.body.append(e)),e.show(t)}constructor(){super(),this.items=new Map,this.paused=!1,this.hovered=!1,this.focused=!1,this.list=i("ol",{class:"list"}),this.polite=i("div",{class:"sr-only",attrs:{role:"status","aria-live":"polite"}}),this.assertive=i("div",{class:"sr-only",attrs:{role:"alert","aria-live":"assertive"}}),this.frame.addEventListener("pointerenter",()=>this.setHover(!0)),this.frame.addEventListener("pointerleave",()=>this.setHover(!1)),this.frame.addEventListener("focusin",()=>this.setFocus(!0)),this.frame.addEventListener("focusout",t=>{this.frame.contains(t.relatedTarget)||this.setFocus(!1)}),this.onVisibility=()=>this.updatePause()}connectedCallback(){super.connectedCallback(),this.adoptChildren();let t=new MutationObserver(()=>this.adoptChildren());t.observe(this,{childList:!0}),this.cleanups.push(()=>t.disconnect()),document.addEventListener("visibilitychange",this.onVisibility),this.cleanups.push(()=>document.removeEventListener("visibilitychange",this.onVisibility))}disconnectedCallback(){super.disconnectedCallback();for(let t of this.items.values())clearTimeout(t.timer)}adoptChildren(){for(let t of[...this.querySelectorAll(":scope > [data-toast]")]){let e=t.dataset;this.show({message:t.textContent??"",type:e.type,heading:e.heading,action:e.action,href:e.href,duration:e.duration,dismissible:e.dismissible!=="false"}),t.remove()}}get toasts(){return[...this.items.keys()]}show(t){let e=typeof t=="string"?{message:t}:t??{},s=n(e.id??"",100)||`toast-${N+=1}`,o=d(e.type??null,w,"info"),a=n(e.heading??"",200),r=n(e.message??"",1e3),p=n(e.action??"",80),f=E(this.getAttribute("duration"),5e3),b=e.duration===void 0?f:typeof e.duration=="number"?Math.max(0,Math.min(e.duration,6e5)):E(e.duration,f),l=i("li",{class:"item",part:"item",attrs:{"data-type":o,"data-id":s}},C(o),i("div",{class:"content"},a?i("strong",{class:"heading",part:"heading",text:a}):null,r?i("p",{class:"body",part:"text",text:r}):null),p?k({label:p,href:e.href,onClick:()=>{u(this,h.ACTION,{id:s,action:"primary"}),this.dismiss(s,"action")}}):null,e.dismissible===!1?null:i("button",{class:"close",part:"close",attrs:{type:"button","aria-label":this.t("feedbackDismiss"),title:this.t("feedbackDismiss")},on:{click:()=>this.dismiss(s,"close")}},y("close"))),c=this.items.get(s);c?(clearTimeout(c.timer),c.node.replaceWith(l),this.items.delete(s)):this.list.append(l);let v={id:s,node:l,duration:b,left:b,since:performance.now(),timer:void 0};this.items.set(s,v),this.paused||this.arm(v),this.announce(o,[this.t(`feedbackType_${o}`),a,r].filter(Boolean).join(". "));let T=x(this.getAttribute("max"),{min:1,max:50,fallback:5});for(let L of this.toasts.slice(0,Math.max(0,this.items.size-T)))this.dismiss(L,"overflow");return s}dismiss(t,e="api"){let s=this.items.get(t);if(!s)return!1;clearTimeout(s.timer),this.items.delete(t);let o=s.node.contains(this.root.activeElement),a=s.node.nextElementSibling??s.node.previousElementSibling;return s.node.remove(),o&&(a?.querySelector("button, a")?.focus(),a||this.setFocus(!1)),u(this,h.DISMISS,{id:t,reason:e}),!0}clear(){for(let t of this.toasts)this.dismiss(t,"api")}announce(t,e){let s=t==="warning"||t==="error"?this.assertive:this.polite;s.textContent="",setTimeout(()=>{s.textContent=e},50)}arm(t){clearTimeout(t.timer),t.duration&&(t.since=performance.now(),t.timer=setTimeout(()=>this.dismiss(t.id,"timeout"),Math.max(0,t.left)))}setHover(t){this.hovered=t,this.updatePause()}setFocus(t){this.focused=t,this.updatePause()}updatePause(){let t=this.hovered||this.focused||document.visibilityState==="hidden";if(t===this.paused)return;this.paused=t,this.frame.dataset.paused=String(t);let e=performance.now();for(let s of this.items.values())s.duration&&(t?(clearTimeout(s.timer),s.left-=e-s.since):this.arm(s))}draw(t){t.dataset.position=d(this.getAttribute("position"),I,"bottom-end"),t.dataset.inline=String(g(this.getAttribute("inline"))??!1),t.setAttribute("role","region"),t.setAttribute("aria-label",n(this.getAttribute("label"))||this.t("feedbackNotifications")),this.list.parentNode!==t&&t.replaceChildren(this.list,this.polite,this.assertive);for(let e of this.list.querySelectorAll(".close"))e.setAttribute("aria-label",this.t("feedbackDismiss")),e.setAttribute("title",this.t("feedbackDismiss"))}};export{A as a};
//# sourceMappingURL=chunk-AKQWGU2A.js.map
