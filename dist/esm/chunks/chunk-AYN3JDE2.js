/*! Vitrine v0.16.1 | MIT License | https://github.com/ecrou-exact/vitrine
 * Includes: highlight.js 11.12.0 (BSD-3-Clause), marked 18.1.3 (MIT), DOMPurify 3.4.17 (Apache-2.0 OR MPL-2.0), Lucide 1.52.0 (ISC; icons derived from Feather: MIT).
 * Full license texts: THIRD_PARTY_NOTICES.md */
import{t as ee}from"./chunk-5JVX4KUL.js";import{r as Q}from"./chunk-RTLORJXS.js";import{O as T,X,_ as Y,ba as J,c as W,e as q,o as i,q as V}from"./chunk-AMKZ2DEI.js";import{h as Z,k as P,l as U,m as G,q as A}from"./chunk-XJ3K7YA2.js";var te=`/*
 * WHOIS: the details view (summary, findings, dates with the registration period, statuses,
 * name servers, contacts, RPSL objects, other fields, notices) and the terminal view.
 */
.whois-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--_space-4);
  padding: var(--_space-4);
  background: var(--_surface);
  font-family: var(--_font-ui);
  font-size: var(--_font-size-ui);
}

.whois-body code,
.whois-mono {
  font-family: var(--_font-mono);
  overflow-wrap: anywhere;
}

.whois-muted {
  color: var(--_fg-muted);
}

.whois-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* ---------------------------------------------------------------- summary */

.whois-summary {
  display: grid;
  gap: var(--_space-3);
  padding-bottom: var(--_space-4);
  border-bottom: 1px solid var(--_border);
}

.whois-title {
  display: grid;
  gap: var(--_space-1);
}

.whois-kind {
  justify-self: start;
  padding: 0 var(--_space-2);
  border-radius: var(--_radius-full);
  background: var(--_accent-soft);
  color: var(--_accent-fg);
  font-size: var(--_font-size-small);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.whois-object {
  margin: 0;
  color: var(--_fg);
  font-family: var(--_font-mono);
  font-size: 1.5em;
  font-weight: 600;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.whois-facts,
.whois-dates,
.whois-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: var(--_space-3) var(--_space-5);
  margin: 0;
}

.whois-facts dt,
.whois-dates dt,
.whois-grid dt,
.whois-contact dt {
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

.whois-facts dd,
.whois-dates dd,
.whois-grid dd,
.whois-contact dd {
  display: grid;
  gap: 2px;
  margin: 0;
  min-width: 0;
}

.whois-abuse {
  display: grid;
}

.whois-country {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-2);
}

.whois-flag {
  font-family:
    'Twemoji Mozilla', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  font-size: 1.25em;
  line-height: 1;
}

.whois-redacted {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-1);
  color: var(--_fg-muted);
  font-style: italic;
}

.whois-redacted svg {
  flex: none;
  width: 14px;
  height: 14px;
}

/* ---------------------------------------------------------------- sections */

.whois-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--_space-2);
  min-width: 0;
}

.whois-h {
  margin: 0;
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.whois-findings {
  display: grid;
  margin: 0;
  padding: 0;
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
  list-style: none;
}

.whois-finding {
  display: grid;
  grid-template-columns: minmax(8.5rem, auto) 1fr;
  gap: var(--_space-3);
  padding: var(--_space-2) var(--_space-3);
  border-bottom: 1px solid var(--_border);
}

.whois-finding:last-child {
  border-bottom: 0;
}

.whois-level {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-1);
  font-weight: 600;
}

.whois-level svg {
  flex: none;
  width: 16px;
  height: 16px;
}

.whois-finding.bad .whois-level {
  color: var(--_danger);
}

.whois-finding.warn .whois-level {
  color: var(--_warning);
}

.whois-finding.info .whois-level {
  color: var(--_fg-muted);
}

.whois-date {
  display: grid;
}

.whois-expiry time {
  font-weight: 600;
}

.whois-life {
  position: relative;
  height: 6px;
  overflow: hidden;
  border-radius: var(--_radius-full);
  background: var(--_surface-sunken);
}

.whois-life-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: var(--_success);
}

.whois-life.warn .whois-life-fill {
  background: var(--_warning);
}

.whois-life.bad .whois-life-fill {
  background: var(--_danger);
}

.whois-statuses,
.whois-ns,
.whois-sources {
  display: grid;
  gap: var(--_space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.whois-status {
  display: grid;
  grid-template-columns: minmax(14rem, max-content) 1fr;
  gap: var(--_space-3);
  align-items: baseline;
}

.whois-chip {
  justify-self: start;
  padding: 1px var(--_space-2);
  border: 1px solid var(--_border-strong);
  border-radius: var(--_radius-full);
  color: var(--_fg);
  font-family: var(--_font-mono);
  font-size: var(--_font-size-small);
  white-space: nowrap;
}

.whois-status.lock .whois-chip {
  border-color: var(--_success);
  color: var(--_success);
}

.whois-status.warn .whois-chip {
  border-color: var(--_warning);
  color: var(--_warning);
}

.whois-status.bad .whois-chip {
  border-color: var(--_danger);
  color: var(--_danger);
  font-weight: 600;
}

.whois-status > span {
  color: var(--_fg-muted);
}

.whois-ns {
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
}

.whois-ns li,
.whois-sources li {
  display: flex;
  flex-wrap: wrap;
  gap: var(--_space-2);
  align-items: baseline;
}

.whois-dnssec {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-2);
  margin: 0;
}

.whois-dnssec svg {
  width: 16px;
  height: 16px;
}

.whois-dnssec.on svg {
  color: var(--_success);
}

.whois-dnssec.off svg {
  color: var(--_warning);
}

/* ---------------------------------------------------------------- contacts and objects */

.whois-contacts,
.whois-objects {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
  gap: var(--_space-3);
}

.whois-contact,
.whois-object-card {
  display: grid;
  align-content: start;
  gap: var(--_space-2);
  min-width: 0;
  padding: var(--_space-3);
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
  background: var(--_surface-raised);
}

.whois-contact.is-redacted {
  border-style: dashed;
}

.whois-contact h4,
.whois-object-card h4 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--_space-2);
  margin: 0;
  font-size: 1em;
  font-weight: 600;
}

.whois-contact h4 svg {
  width: 16px;
  height: 16px;
  color: var(--_fg-muted);
}

.whois-contact dl {
  display: grid;
  gap: var(--_space-2);
  margin: 0;
}

.whois-address {
  display: grid;
}

/* ---------------------------------------------------------------- tables */

.whois-scroll {
  overflow-x: auto;
  border: 1px solid var(--_border);
  border-radius: var(--_radius-sm);
}

.whois-object-card .whois-scroll {
  border: 0;
}

.whois-table {
  width: 100%;
  border-collapse: collapse;
}

.whois-table th,
.whois-table td {
  padding: 4px var(--_space-3);
  border-bottom: 1px solid var(--_border);
  text-align: start;
  vertical-align: top;
}

.whois-object-card .whois-table th,
.whois-object-card .whois-table td {
  padding-inline: 0 var(--_space-3);
}

.whois-table tbody tr:last-child > * {
  border-bottom: 0;
}

.whois-table thead th {
  background: var(--_surface-sunken);
  font-weight: 600;
}

.whois-table tbody th {
  color: var(--_fg-muted);
  font-weight: 500;
  white-space: nowrap;
}

.whois-table td {
  overflow-wrap: anywhere;
}

/* ---------------------------------------------------------------- notices */

.whois-notices summary {
  display: inline-flex;
  align-items: center;
  gap: var(--_space-2);
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
}

.whois-notices summary:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}

.whois-count {
  padding: 0 6px;
  border-radius: var(--_radius-full);
  background: var(--_surface-sunken);
  letter-spacing: 0;
}

.whois-notices ol {
  display: grid;
  gap: var(--_space-1);
  margin: var(--_space-2) 0 0;
  padding-inline-start: 4ch;
  color: var(--_fg-muted);
  font-size: var(--_font-size-small);
}

.whois-notices li::marker {
  font-family: var(--_font-mono);
}

/* ---------------------------------------------------------------- terminal */

.whois-terminal {
  margin: calc(-1 * var(--_space-4));
  padding: var(--_space-3) var(--_space-4);
  overflow: auto;
  background: var(--_code-bg);
  color: var(--_code-fg);
  font-family: var(--_font-mono);
  font-size: var(--_font-size);
  line-height: var(--_line-height);
  tab-size: var(--_tab-size, 8);
}

.whois-row {
  display: block;
  min-height: 1lh;
  white-space: pre;
}

.whois-ln {
  display: inline-block;
  min-width: 4ch;
  margin-inline-end: var(--_space-3);
  color: var(--_code-gutter);
  text-align: end;
  user-select: none;
}

.whois-k {
  color: var(--_syntax-attr);
}

.whois-c,
.whois-t {
  color: var(--_syntax-comment);
}

.whois-s {
  color: var(--_syntax-keyword);
  font-weight: 600;
}

.whois-v.whois-redacted {
  display: inline;
  color: var(--_syntax-comment);
}

.whois-edit > .editor-body {
  max-height: min(35vh, 280px);
  border-bottom: 1px solid var(--_border);
}

@media (max-width: 560px) {
  .whois-finding,
  .whois-status {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
`;var se=Object.freeze({whoisNone:"No WHOIS answer to show. Paste the output of `whois` or RDAP JSON.",whoisViews:"Views",whoisDetails:"Details",whoisTerminal:"Terminal",whoisCopy:"Copy the answer",whoisLines:"{count} lines",whoisKind_domain:"Domain",whoisKind_network:"IP network",whoisKind_asn:"Autonomous system",whoisKind_unknown:"WHOIS",whoisRegistrar:"Registrar",whoisOwner:"Holder",whoisIanaId:"IANA ID {id}",whoisRegistrarUrl:"Registrar website",whoisServer:"WHOIS server",whoisRegistry:"Registry",whoisHandle:"Registry ID",whoisCountry:"Country",whoisDates:"Dates",whoisCreated:"Created",whoisUpdated:"Updated",whoisExpires:"Expires",whoisDbUpdated:"Database updated",whoisLifetime:"Registration period",whoisStatuses:"Statuses",whoisNameServers:"Name servers",whoisDnssec:"DNSSEC",whoisSigned:"Signed",whoisUnsigned:"Not signed",whoisAbuse:"Report abuse",whoisContacts:"Contacts",whoisRole_registrant:"Registrant",whoisRole_admin:"Administrative",whoisRole_tech:"Technical",whoisRole_billing:"Billing",whoisRole_abuse:"Abuse",whoisRole_zone:"Zone",whoisRole_noc:"NOC",whoisRole_role:"Role",whoisRole_person:"Person",whoisRedacted:"Hidden for privacy",whoisName:"Name",whoisOrganization:"Organization",whoisAddress:"Address",whoisPhone:"Phone",whoisFax:"Fax",whoisEmail:"Email",whoisContactHandle:"Handle",whoisNetwork:"Network",whoisRange:"Range",whoisCidr:"Prefixes",whoisNetName:"Name",whoisNetType:"Type",whoisOrigin:"Origin AS",whoisParent:"Parent",whoisObjects:"Objects",whoisOther:"Other fields",whoisNotices:"Notices and terms",whoisSources:"Answers",whoisSource:"Answer {n}",whoisField:"Field",whoisValue:"Value",whoisLine:"Line",whoisFindings:"Findings",whoisLevel_bad:"Problem",whoisLevel_warn:"Warning",whoisLevel_info:"Note",whois_notFound:"The server has no record for this name: it may be free.",whois_expired:"Expired {days} days ago.",whois_expiresSoon:"Expires in {days} days.",whois_young:"Registered {days} days ago: new domains are often used for phishing.",whois_recent:"Registered {days} days ago.",whois_hold:"On hold: the domain is not published in the DNS.",whois_deleting:"Being deleted: the domain will be released.",whois_unlocked:"No transfer lock: the domain can be moved to another registrar.",whois_unsigned:"The zone is not signed with DNSSEC.",whois_redacted:"Some contact details are hidden for privacy.",whoisEpp_ok:"No pending operation and no restriction.",whoisEpp_active:"Registered and in use.",whoisEpp_inactive:"No name servers: the domain does not resolve.",whoisEpp_addperiod:"Grace period after registration.",whoisEpp_autorenewperiod:"Grace period after an automatic renewal.",whoisEpp_renewperiod:"Grace period after a renewal.",whoisEpp_transferperiod:"Grace period after a transfer.",whoisEpp_redemptionperiod:"Deleted; can still be restored by the registrar.",whoisEpp_pendingcreate:"Registration being processed.",whoisEpp_pendingdelete:"Will be deleted and released within days.",whoisEpp_pendingrenew:"Renewal being processed.",whoisEpp_pendingrestore:"Restore being processed.",whoisEpp_pendingtransfer:"Transfer to another registrar in progress.",whoisEpp_pendingupdate:"Change being processed.",whoisEpp_clientdeleteprohibited:"The registrar refuses deletion.",whoisEpp_clienthold:"The registrar removed it from the DNS.",whoisEpp_clientrenewprohibited:"The registrar refuses renewal.",whoisEpp_clienttransferprohibited:"The registrar refuses transfers (lock).",whoisEpp_clientupdateprohibited:"The registrar refuses changes.",whoisEpp_serverdeleteprohibited:"The registry refuses deletion.",whoisEpp_serverhold:"The registry removed it from the DNS.",whoisEpp_serverrenewprohibited:"The registry refuses renewal.",whoisEpp_servertransferprohibited:"The registry refuses transfers.",whoisEpp_serverupdateprohibited:"The registry refuses changes.",whoisEpp_locked:"Locked against changes and transfers.",whoisEpp_transferprohibited:"Transfers refused.",whoisEpp_deleteprohibited:"Deletion refused.",whoisEpp_updateprohibited:"Changes refused.",whoisEpp_renewprohibited:"Renewal refused.",whoisEpp_associated:"Linked to another object.",whoisEpp_removed:"Some data removed by the server.",whoisEpp_obscured:"Some data hidden by the server.",whoisEpp_validated:"Contact data checked.",whoisEpp_proxy:"Registered through a proxy.",whoisEpp_private:"Data kept private.",whoisEpp_reserved:"Reserved by the registry.",whoisEpp_allocated:"Allocated to a registry or a LIR.",whoisEpp_assigned:"Assigned to an end user.",whoisEpp_allocatedpa:"Allocated to a LIR, provider aggregatable.",whoisEpp_allocatedpi:"Allocated, provider independent.",whoisEpp_assignedpa:"Assigned by a LIR to a customer (provider aggregatable).",whoisEpp_assignedpi:"Assigned to an end user, provider independent.",whoisEpp_subassignedpa:"Sub-assigned by a customer of a LIR.",whoisEpp_legacy:"Legacy space, assigned before the RIRs.",whoisEpp_lirpartitionedpa:"Partitioned by a LIR.",whoisEpp_aggregatedbylir:"Aggregated by a LIR."}),ie={whoisNone:"Aucune r\xE9ponse WHOIS \xE0 afficher. Collez la sortie de `whois` ou du JSON RDAP.",whoisViews:"Vues",whoisDetails:"D\xE9tails",whoisTerminal:"Terminal",whoisCopy:"Copier la r\xE9ponse",whoisLines:"{count} lignes",whoisKind_domain:"Domaine",whoisKind_network:"R\xE9seau IP",whoisKind_asn:"Syst\xE8me autonome",whoisRegistrar:"Bureau d\u2019enregistrement",whoisOwner:"Titulaire",whoisRegistrarUrl:"Site du bureau d\u2019enregistrement",whoisServer:"Serveur WHOIS",whoisRegistry:"Registre",whoisHandle:"Identifiant au registre",whoisCountry:"Pays",whoisCreated:"Cr\xE9ation",whoisUpdated:"Mise \xE0 jour",whoisExpires:"Expiration",whoisDbUpdated:"Base mise \xE0 jour",whoisLifetime:"P\xE9riode d\u2019enregistrement",whoisStatuses:"Statuts",whoisNameServers:"Serveurs de noms",whoisSigned:"Sign\xE9e",whoisUnsigned:"Non sign\xE9e",whoisAbuse:"Signaler un abus",whoisContacts:"Contacts",whoisRole_registrant:"Titulaire",whoisRole_admin:"Administratif",whoisRole_tech:"Technique",whoisRole_billing:"Facturation",whoisRole_abuse:"Abus",whoisRole_role:"R\xF4le",whoisRole_person:"Personne",whoisRedacted:"Masqu\xE9 pour la vie priv\xE9e",whoisName:"Nom",whoisOrganization:"Organisation",whoisAddress:"Adresse",whoisPhone:"T\xE9l\xE9phone",whoisEmail:"E-mail",whoisContactHandle:"Identifiant",whoisNetwork:"R\xE9seau",whoisRange:"Plage",whoisCidr:"Pr\xE9fixes",whoisNetName:"Nom",whoisOrigin:"AS d\u2019origine",whoisObjects:"Objets",whoisOther:"Autres champs",whoisNotices:"Avis et conditions",whoisSources:"R\xE9ponses",whoisSource:"R\xE9ponse {n}",whoisField:"Champ",whoisValue:"Valeur",whoisLine:"Ligne",whoisFindings:"Constats",whoisLevel_bad:"Probl\xE8me",whoisLevel_warn:"Attention",whoisLevel_info:"Note",whois_notFound:"Le serveur n\u2019a rien pour ce nom : il est peut-\xEAtre libre.",whois_expired:"Expir\xE9 depuis {days} jours.",whois_expiresSoon:"Expire dans {days} jours.",whois_young:"Enregistr\xE9 il y a {days} jours : les domaines r\xE9cents servent souvent au phishing.",whois_recent:"Enregistr\xE9 il y a {days} jours.",whois_hold:"Suspendu : le domaine n\u2019est plus publi\xE9 dans le DNS.",whois_deleting:"En cours de suppression : le domaine va \xEAtre lib\xE9r\xE9.",whois_unlocked:"Pas de verrou de transfert : le domaine peut changer de bureau d\u2019enregistrement.",whois_unsigned:"La zone n\u2019est pas sign\xE9e avec DNSSEC.",whois_redacted:"Certaines coordonn\xE9es sont masqu\xE9es pour la vie priv\xE9e.",whoisEpp_ok:"Aucune op\xE9ration en cours ni restriction.",whoisEpp_active:"Enregistr\xE9 et utilis\xE9.",whoisEpp_inactive:"Pas de serveurs de noms : le domaine ne se r\xE9sout pas.",whoisEpp_redemptionperiod:"Supprim\xE9 ; le bureau d\u2019enregistrement peut encore le restaurer.",whoisEpp_pendingdelete:"Sera supprim\xE9 et lib\xE9r\xE9 sous quelques jours.",whoisEpp_pendingtransfer:"Transfert vers un autre bureau d\u2019enregistrement en cours.",whoisEpp_clientdeleteprohibited:"Le bureau d\u2019enregistrement refuse la suppression.",whoisEpp_clienthold:"Le bureau d\u2019enregistrement l\u2019a retir\xE9 du DNS.",whoisEpp_clientrenewprohibited:"Le bureau d\u2019enregistrement refuse le renouvellement.",whoisEpp_clienttransferprohibited:"Le bureau d\u2019enregistrement refuse les transferts (verrou).",whoisEpp_clientupdateprohibited:"Le bureau d\u2019enregistrement refuse les modifications.",whoisEpp_serverdeleteprohibited:"Le registre refuse la suppression.",whoisEpp_serverhold:"Le registre l\u2019a retir\xE9 du DNS.",whoisEpp_serverrenewprohibited:"Le registre refuse le renouvellement.",whoisEpp_servertransferprohibited:"Le registre refuse les transferts.",whoisEpp_serverupdateprohibited:"Le registre refuse les modifications.",whoisEpp_assignedpa:"Attribu\xE9 par un LIR \xE0 un client (agr\xE9geable).",whoisEpp_assignedpi:"Attribu\xE9 \xE0 un utilisateur final, ind\xE9pendant du fournisseur.",whoisEpp_allocatedpa:"Allou\xE9 \xE0 un LIR, agr\xE9geable."};var be=new Set(["inetnum","inet6num","autnum","asblock","route","route6","person","role","organisation","organization","irt","mntner","domain","asset","routeset","filterset","peeringset","rtrset","keycert","poeticform","poem","netrange","orgname","orgabusehandle","orgtechhandle","orgnochandle","orgroutinghandle","orgdnshandle","rabusehandle","rtechhandle","rnochandle","asnumber","owner","aut-num"]),F=[["registrant",/^(?:registrant|holder|owner|titulaire|domainholder|registrantcontact)/],["admin",/^(?:admin(?:istrative)?|adminc|admc)/],["tech",/^(?:tech(?:nical)?|techc)/],["billing",/^(?:billing|billingc|bill)/],["abuse",/^(?:abuse|abusec|orgabuse|rabuse)/],["zone",/^(?:zone|zonec)/]],re=[["email",/(?:email|e-?mail|mail|emailaddress)$/],["phone",/(?:phone|telephone|tel|phonenumber)$/],["phoneExt",/(?:phoneext|phoneextension)$/],["fax",/(?:fax|faxno|faxnumber|facsimile)$/],["faxExt",/(?:faxext)$/],["organization",/(?:organi[sz]ation|org|orgname|company)$/],["street",/(?:street\d?|address\d?|addr|streetaddress)$/],["city",/(?:city|town)$/],["state",/(?:state|province|stateprovince|region)$/],["postal",/(?:postalcode|postcode|zip|zipcode)$/],["country",/(?:country|countrycode|cc)$/],["handle",/(?:id|handle|nichandle)$/],["name",/(?:name|contactname|person)$/]],ye=/redacted|not\s+disclosed|withheld|data\s+protected|privacy|non-public|not\s+available\s+from\s+registry|gdpr|statutory\s+masking|please\s+query\s+the\s+rdds|contact\s+privacy/i,xe=/^(?:no\s+match|not\s+found|no\s+data\s+found|no\s+entries\s+found|no\s+object\s+found|object\s+does\s+not\s+exist|domain\s+not\s+found|status:\s*(?:free|available)|the\s+queried\s+object\s+does\s+not\s+exist|%\s*no\s+entries)/i;function y(h){return h.toLowerCase().replace(/[^a-z0-9]/g,"")}function ne(h){let t=h.length-h.trimStart().length,e=h.trim(),s=/^>>>\s*(.+?):\s*(.*?)\s*<<<$/.exec(e);if(s)return{key:s[1],value:s[2],indent:t};let n=/^(?:[a-z]\.\s*)?\[([^\]]{1,60})\]\s+(\S.*)$/i.exec(e);if(n)return{key:n[1].trim(),value:n[2].trim(),indent:t};let o=/^([^:]{1,80}?)[.\s]*:(?:\s+|$)(.*)$/.exec(e)??/^([A-Za-z][\w-]{0,40}):(\S.*)$/.exec(e);if(!o)return null;let a=o[1].replace(/\.{2,}$/,"").trim(),r=o[2].trim();return!a||a.length>60||/^(?:https?|ftp|mailto)$/i.test(a)&&r.startsWith("//")||/^\d{1,2}$/.test(a)||a.split(/\s+/).length>7||/[.!?;]$/.test(a)?null:{key:a,value:r,indent:t}}function _e(h){return/^[%#;]/.test(h)}function ke(h){let t=/^#\s*((?:whois|rdap)\.[\w.-]+\.[a-z]{2,})\s*$/i.exec(h)??/^\[(?:querying\s+)?((?:whois|rdap)?[\w.-]*\.[a-z]{2,})\]$/i.exec(h)??/^(?:querying|redirecting to)\s+((?:whois|rdap)\.[\w.-]+\.[a-z]{2,})(?:\s+for.*)?\.{0,3}$/i.exec(h);return t?t[1].toLowerCase():""}function Ee(h){let t=h.replace(/\r\n?/g,`
`).split(`
`).slice(0,2e4),e=[],s=[],n=[{id:0,server:"",first:1}],o=[],a=[],r=null,c=null,l="",w=0,u=!1,b=(g,x,p,_)=>{if(!r){r={id:o.length,source:w,kind:"",title:"",entries:[]};let N=y(g);be.has(N)&&(r.kind=N,r.title=p),o.push(r)}let R={id:s.length,key:g,group:x,value:p,line:_,source:w,record:r.id};return s.push(R),r.entries.push(R),R};return t.forEach((g,x)=>{let p=x+1,_=g.trim();if(!_){e.push({n:p,kind:"blank",raw:g}),r=null,c=null,l="",u=!1;return}let R=ke(_);if(R){e.push({n:p,kind:"server",raw:g}),w=n.length,n.push({id:w,server:R,first:p}),r=null,c=null;return}if(_e(_)){e.push({n:p,kind:"comment",raw:g});let k=_.replace(/^[%#;]+\s?/,"");k.trim()&&a.push({text:k,line:p,source:w});return}let N=/^\[([^\]]{1,60})\]$/.exec(_);if(N){e.push({n:p,kind:"field",raw:g,key:N[1],value:""}),l=N[1],r=null,c=null;return}let C=g.length-g.trimStart().length;if(c&&C>c.indent){let k=u?null:ne(g);k&&k.value?(e.push({n:p,kind:"field",raw:g,key:k.key,value:k.value}),b(k.key,c.key,k.value,p)):(e.push({n:p,kind:"field",raw:g,value:_}),b(c.key,l,_,p));return}c=null;let E=u?null:ne(g);if(!E){e.push({n:p,kind:"text",raw:g}),a.push({text:_,line:p,source:w}),_.length>60&&(u=!0);return}if(E.value.length>90&&/\s/.test(E.value)&&/^(?:notice|terms|terms of use|disclaimer|note|legal|copyright|access|by submitting|for more information)/i.test(E.key)){e.push({n:p,kind:"text",raw:g}),a.push({text:_,line:p,source:w}),u=!0;return}if(e.push({n:p,kind:"field",raw:g,key:E.key,value:E.value}),!E.value){c={key:E.key,indent:C};let k=t[x+1]??"",j=k.length-k.trimStart().length;(!k.trim()||j<=C)&&b(E.key,l,"",p);return}b(E.key,l,E.value,p)}),{lines:e,entries:s,sources:n,records:o,notices:a}}var oe=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];function ae(h){let t=h.trim(),e=/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2}|UTC|GMT)?)?/i.exec(t);if(e){let s=e[7]&&!/^(?:z|utc|gmt)$/i.test(e[7])?e[7]:"Z",n=`${e[1]}-${e[2].padStart(2,"0")}-${e[3].padStart(2,"0")}T${(e[4]??"00").padStart(2,"0")}:${e[5]??"00"}:${e[6]??"00"}${s.length===5?`${s.slice(0,3)}:${s.slice(3)}`:s}`,o=Date.parse(n);return Number.isNaN(o)?null:o}if(e=/^(\d{1,2})[-\s.]([a-z]{3})[a-z]*[-\s.,]+(\d{4})/i.exec(t),e){let s=oe.indexOf(e[2].toLowerCase());return s<0?null:Date.UTC(Number(e[3]),s,Number(e[1]))}if(e=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(t),e)return Date.UTC(Number(e[3]),Number(e[2])-1,Number(e[1]));if(e=/^(\d{4})(\d{2})(\d{2})(?:\d{6})?$/.exec(t),e)return Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3]));if(e=/^(?:[a-z]{3},?\s+)?([a-z]{3})[a-z]*\s+(\d{1,2}),?\s+(?:(\d{1,2}:\d{2}:\d{2})\s+(?:[A-Z]{2,5}\s+)?)?(\d{4})/i.exec(t),e){let s=oe.indexOf(e[1].toLowerCase());if(s<0)return null;let[n,o,a]=(e[3]??"0:0:0").split(":").map(Number);return Date.UTC(Number(e[4]),s,Number(e[2]),n,o,a)}return null}var L={domain:["domainname","domain","dominio","nomdedomaine","domainnameascii","query","ldhname"],handle:["registrydomainid","domainid","roid","handle","nichdl","nichandle"],registrar:["registrar","registrarname","sponsoringregistrar","registrarorganization","registrarorganisation","sponsoringregistrarorganization","registrarcompany","registrarnamevalue"],registrarId:["registrarianaid","sponsoringregistrarianaid","registrarid","ianaid"],registrarUrl:["registrarurl","referralurl","registrarwebsite","url","www"],whoisServer:["registrarwhoisserver","whoisserver","port43whoisserver","whois","refer","referralserver","resourcelink"],registry:["source","registry","registryoperator"],created:["creationdate","created","createdon","createddate","registered","registeredon","registrationdate","registrationtime","domainregistrationdate","regdate","domaincreatedate","firstregistrationdate","dateofregistration","activated","registeredsince"],updated:["updateddate","lastupdated","lastmodified","updated","changed","lastupdatedon","modified","domainlastupdateddate","lastupdate","modifieddate","updatedate","lastchanged"],expires:["registryexpirydate","registrarregistrationexpirationdate","expirationdate","expirydate","expiry","expires","expireson","expire","paidtill","renewaldate","domainexpirationdate","validity","validuntil","expirationtime","domainexpiredate","renewalday"],dbUpdated:["lastupdateofwhoisdatabase","lastupdateofrdapdatabase","lastupdateofthewhoisdatabase"],status:["domainstatus","status","state","eppstatus","registrationstatus","flags"],nameServer:["nameserver","nameservers","nserver","nsserver","ns","dns","hostname","nameserverhostname","nameserversinlistedorder","primaryserver","secondaryserver"],dnssec:["dnssec","signingkey","dsrecord","dsrdata","dnskey","secdns","dnssecsigned"],country:["country","registrantcountry","countrycode"],abuseEmail:["registrarabusecontactemail","abusemailbox","orgabuseemail","abuseemail","abusecontactemail","rabuseemail"],abusePhone:["registrarabusecontactphone","orgabusephone","abusephone","rabusephone"],range:["inetnum","inet6num","netrange","iprange","network","ipnetwork"],cidr:["cidr","route","route6","prefix"],netName:["netname","networkname","asname","name"],netType:["nettype","status","type"],origin:["originas","origin","autnum","asnumber","aut-num"],parent:["parent"],owner:["orgname","orgname","organization","organisation","owner","descr","org","customer","custname"]},Se=new Set(["adminc","techc","abusec","zonec","mntby","mntlower","mntroutes","mntref","mntirt","mntdomains","orgtechref","orgabuseref"]);function $(h){return ye.test(h)}function Ne(h){let t=/\(?\s*(https?:\/\/\S+?)\s*\)?$/.exec(h)?.[1]??"",e=h.replace(/\(?\s*https?:\/\/\S+\s*\)?$/,"").trim(),s=e.split(/\s*,\s*|\s+(?=[a-z]+[A-Z])/).map(n=>n.trim()).filter(Boolean);return s.length?s.length>1&&s.some(n=>/\s/.test(n))?[{code:e,url:t,raw:h}]:s.map(n=>({code:n,url:s.length===1?t:"",raw:h})):[]}function M(h){let t=y(h);return Re.has(t)?t:""}var Re=new Set(["ok","active","inactive","addperiod","autorenewperiod","renewperiod","transferperiod","redemptionperiod","pendingcreate","pendingdelete","pendingrenew","pendingrestore","pendingtransfer","pendingupdate","clientdeleteprohibited","clienthold","clientrenewprohibited","clienttransferprohibited","clientupdateprohibited","serverdeleteprohibited","serverhold","serverrenewprohibited","servertransferprohibited","serverupdateprohibited","locked","transferprohibited","deleteprohibited","updateprohibited","renewprohibited","associated","removed","obscured","validated","proxy","private","reserved","allocated","assigned","allocatedpa","allocatedpi","assignedpa","assignedpi","subassignedpa","legacy","lirpartitionedpa","aggregatedbylir"]);function $e(h,t){let e=new Map,s=new Set,n=r=>{let c=e.get(r);return c||(c={name:"",organization:"",street:[],city:"",state:"",postal:"",country:"",phone:"",fax:"",email:"",handle:"",redacted:!1,entries:[]},e.set(r,c)),c},o=(r,c,l)=>{let w=l.value;if(r.entries.push(l),s.add(l.id),!!w){if($(w)&&(r.redacted=!0),c==="street")r.street.push(w);else if(c==="phoneExt"||c==="faxExt"){let u=c==="phoneExt"?"phone":"fax";r[u]&&(r[u]+=` ext. ${w}`)}else if(c in r){let u=c;r[u]?(u==="name"||u==="organization")&&r.street.push(w):r[u]=w}}},a=new Set(t.filter(r=>r.kind).map(r=>r.id));for(let r of h){if(a.has(r.record))continue;let c=y(r.group),l=y(r.key),w=F.find(([,p])=>p.test(l))?.[0]??F.find(([,p])=>p.test(c))?.[0];if(!w||Se.has(l)||l.startsWith("registrar"))continue;let u=F.find(([p])=>p===w)?.[1],g=u?.test(l)??!1?l.replace(u,"").replace(/^contact(?=[a-z])/,""):l;if(!g){let p=n(w);r.group&&y(r.group)===l?o(p,p.name?"street":"name",r):o(p,p.name?p.organization?"street":"organization":"name",r);continue}let x=re.find(([,p])=>p.test(g))?.[0];if(!x){let p=n(w);p.entries.push(r),s.add(r.id),$(r.value)&&(p.redacted=!0);continue}o(n(w),x,r)}for(let r of t){if(!["person","role","orgabusehandle","orgtechhandle","orgnochandle","orgroutinghandle","orgdnshandle","rabusehandle","rtechhandle","rnochandle","irt"].includes(r.kind))continue;let c=r.kind.includes("abuse")||r.kind==="irt"||r.entries.some(w=>y(w.key)==="abusemailbox")?"abuse":r.kind.includes("tech")?"tech":r.kind.includes("noc")?"noc":r.kind==="role"?"role":"person",l=n(`${c}:${r.title}`);for(let w of r.entries){let u=y(w.key).replace(/^(?:orgabuse|orgtech|orgnoc|orgrouting|orgdns|rabuse|rtech|rnoc)/,"");if(u===r.kind||u==="person"||u==="role"||u==="irt"||u==="handle")o(l,u==="handle"?"handle":"name",w);else if(u==="nichdl")o(l,"handle",w);else if(u==="abusemailbox")o(l,"email",w);else{let b=re.find(([,g])=>g.test(u))?.[0];b&&b!=="handle"&&b!=="name"&&o(l,b,w)}}}return{list:[...e].map(([r,c])=>({role:r,contact:c})).filter(({contact:r})=>r.entries.length),used:s}}function le(h){let t=Ee(h),{entries:e,records:s}=t,n=new Set,o=d=>{let m=L[d];return e.filter(f=>m.includes(y(f.key))||m.includes(y(`${f.group}${f.key}`))&&f.group)},a=(d,m=()=>!0)=>{let f=o(d).filter(v=>v.value&&m(v)),S=f.find(v=>!$(v.value))??f[0];if(S)for(let v of f)v.value.toLowerCase()===S.value.toLowerCase()&&n.add(v.id);return S?.value??""},r=d=>{let m=o(d).filter(v=>v.value);for(let v of m)n.add(v.id);let f=m.find(v=>ae(v.value)!==null)??m[0];if(!f)return null;let S=f.value.replace(/^\S+@\S+\s+/,"");return{value:S,raw:f.value,time:ae(S),entry:f}},c=s.some(d=>d.kind&&d.kind!=="domain"),l=s.find(d=>["inetnum","inet6num","netrange"].includes(d.kind)),w=s.find(d=>["autnum","aut-num","asnumber","asblock"].includes(d.kind)),u=l?"network":w?"asn":o("domain").length?"domain":c?"network":"unknown",b=(d,m)=>{if(!m)return"";let f=L[d],S=m.entries.find(v=>f.includes(y(v.key))&&v.value);return S&&n.add(S.id),S?.value??""},g=(d,m)=>{if(!m)return[];let f=L[d],S=m.entries.filter(v=>f.includes(y(v.key))&&v.value);for(let v of S)n.add(v.id);return S.map(v=>v.value)},x=l??w,p=u==="domain"?a("domain").toLowerCase():x?x.title:"";x?.entries[0]&&n.add(x.entries[0].id);let _=[];if(u==="domain"||u==="unknown"){for(let d of o("status"))if(!(!d.value||c&&d.record!==s.find(m=>!m.kind||m.kind==="domain")?.id)){n.add(d.id);for(let m of Ne(d.value))_.some(f=>y(f.code)===y(m.code))||_.push(m)}}let R=[];for(let d of o("nameServer"))if(d.value&&!(u!=="domain"&&u!=="unknown"&&d.record!==s.find(m=>m.kind==="domain")?.id)){n.add(d.id);for(let m of d.value.split(/\s*,\s*(?=[a-z0-9-]+\.)/i)){let[f,...S]=m.trim().split(/\s+/);if(!f||/^(?:no|none|not)$/i.test(f))continue;let v=f.replace(/\.$/,"").toLowerCase(),I=R.find(z=>z.name===v),K=S.map(z=>z.replace(/[()[\],]/g,"")).filter(Boolean);I?I.addresses.push(...K.filter(z=>!I.addresses.includes(z))):R.push({name:v,addresses:K})}}let N=a("dnssec");for(let d of o("dnssec"))n.add(d.id);let C=N?/^(?:unsigned|no|false|inactive|not\s+signed|unsigned\s+delegation)/i.test(N)?!1:/^(?:signed|yes|true|active|signeddelegation|signed\s+delegation)/i.test(N)||o("dnssec").some(d=>/^(?:ds|dnskey|dsrecord|dsrdata|signingkey)$/.test(y(d.key))&&d.value)?!0:null:null,E=$e(e,s);for(let d of E.used)n.add(d);let k=E.list.find(({role:d})=>d==="abuse"||d.startsWith("abuse:"))?.contact,j={email:a("abuseEmail")||k?.email||"",phone:a("abusePhone")||k?.phone||""},B=s.filter(d=>d.kind==="route"||d.kind==="route6"),pe=a("registrar",d=>!/^(?:url|whois|iana)/.test(y(d.key).replace(/^registrar/,""))&&!/^https?:/i.test(d.value)),we={range:b("range",l),cidr:[...g("cidr",l),...B.flatMap(d=>g("cidr",d))].filter((d,m,f)=>f.indexOf(d)===m),name:b("netName",x),type:b("netType",l),origin:[...g("origin",l),...B.flatMap(d=>g("origin",d))].filter((d,m,f)=>f.indexOf(d)===m),parent:b("parent",l)},me=u==="domain"?"":b("owner",x)||a("owner"),ge=x?b("country",x):a("country",d=>!/^(?:registrant|admin|tech|billing)/.test(y(d.key))),fe=!e.some(d=>d.value&&!["domain","domainname","status",...L.dbUpdated].includes(y(d.key)))&&[...t.notices.map(d=>d.text),...e.map(d=>`${d.key}: ${d.value}`)].some(d=>xe.test(d.trim()));return{kind:u,...t,object:p,handle:a("handle"),registrar:pe||me,registrarId:a("registrarId"),registrarUrl:a("registrarUrl"),whoisServer:a("whoisServer"),registry:a("registry"),created:r("created"),updated:r("updated"),expires:r("expires"),dbUpdated:r("dbUpdated"),statuses:_,nameServers:R,dnssec:N,signed:C,country:ge,abuse:j,contacts:E.list,network:we,used:n,notFound:fe}}function D(h){let t=h.trim().toUpperCase();return/^[A-Z]{2}$/.test(t)?t:""}function O(h){return!/^[A-Z]{2}$/.test(h)||h==="ZZ"||h==="XX"?"":String.fromCodePoint(...[...h].map(t=>127462+t.charCodeAt(0)-65))}var de=864e5;function H(h,t=Date.now()){let e=[];h.notFound&&e.push({id:"notFound",level:"info"});let s=h.expires?.time;if(s!=null){let r=Math.floor((s-t)/de);r<0?e.push({id:"expired",level:"bad",params:{days:-r}}):r<=30&&e.push({id:"expiresSoon",level:"warn",params:{days:r}})}let n=h.created?.time;if(n!=null&&h.kind==="domain"){let r=Math.floor((t-n)/de);r>=0&&r<30?e.push({id:"young",level:"bad",params:{days:r}}):r>=30&&r<180&&e.push({id:"recent",level:"warn",params:{days:r}})}let o=new Set(h.statuses.map(r=>y(r.code)));(o.has("clienthold")||o.has("serverhold"))&&e.push({id:"hold",level:"bad"}),(o.has("pendingdelete")||o.has("redemptionperiod"))&&e.push({id:"deleting",level:"bad"}),h.kind==="domain"&&h.statuses.length&&!o.has("clienttransferprohibited")&&!o.has("servertransferprohibited")&&!o.has("transferprohibited")&&!o.has("locked")&&e.push({id:"unlocked",level:"info"}),h.kind==="domain"&&h.signed===!1&&e.push({id:"unsigned",level:"info"}),h.contacts.some(({contact:r})=>r.redacted)&&e.push({id:"redacted",level:"info"});let a={bad:0,warn:1,info:2};return e.sort((r,c)=>a[r.level]-a[c.level])}G({en:se,fr:ie});var ce=["details","terminal"],Ce={bad:"shield-alert",warn:"alert",info:"status-circle"},he=864e5,ze=new Set(["registrant","admin","tech","billing","abuse","zone","noc","role","person"]),ue=class extends J{static type="whois";static fromData=ee;static componentAttributes=Object.freeze(["view","checks","notices"]);static presets={simple:{tabs:!0},full:{header:!0,dot:!0,copy:!0,fullscreen:!0,tabs:!0}};static styles=[te];static upgradeProperties=["content","view"];constructor(){super(),this.panelId=V("panel"),this.viewState=null,this.parsed=null,this.editor=null,this.previewTimer=void 0}get whois(){let t=this.text??"";return this.parsed?.text!==t&&(this.parsed={text:t,whois:le(t)}),this.parsed.whois}get findings(){return H(this.whois)}get view(){return this.viewState??q(this.getAttribute("view"),ce,"details")}set view(t){ce.includes(t)&&(this.viewState=t,this._connected&&this.render())}flag(t){return W(this.getAttribute(t))!==!1}selectView(t){t!==this.view&&(this.viewState=t,this.render(),this.root.querySelector(`[data-tab="${t}"]`)?.focus(),U(this,P.TAB_CHANGE,{tab:t}))}renderContent(t){let e=this.t,s=this.whois,n=this.text??"",o=!n.trim(),a=this.view,r=o||!this.feature("tabs")?null:X({tabs:[{id:"details",label:e("whoisDetails"),icon:"list"},{id:"terminal",label:e("whoisTerminal"),icon:"terminal"}],selected:a,label:e("whoisViews"),panelId:this.panelId,onSelect:b=>this.selectView(b)}),c=i("div",{class:"body whois-body",part:"body",attrs:{tabindex:"0",role:"region","aria-label":this.heading||e(a==="terminal"?"whoisTerminal":"whoisDetails")}});o?c.append(Y(e("whoisNone"))):a==="terminal"?c.append(this.terminalView(s)):c.append(...this.detailsView(s));let l=i("div",{class:"panel",attrs:{id:this.panelId,role:r?"tabpanel":null}}),w=[];if(this.editing){let b=this.createEditor();l.classList.add("whois-edit"),l.append(i("div",{class:"body editor-body",part:"body source"},b.element),c),w=this.historyButtons(b)}else l.append(c);let u=[...w,this.editToggleButton(),this.fullscreenButton(),this.feature("copy")&&!o?this.copyButton(()=>n,e("whoisCopy")):null];t.append(...this.chrome({badge:"WHOIS",tabs:r,actions:u}),l),this.editor?.align()}terminalView(t){let e=t.lines.map(s=>{let n=i("span",{class:"whois-ln",attrs:{"aria-hidden":"true"},text:String(s.n)});if(s.kind==="field"&&s.key!==void 0){let a=s.raw.indexOf(s.key),r=s.raw.indexOf(":",a+s.key.length);if(a>=0&&r>=0)return i("span",{class:"whois-row"},n,i("span",{text:s.raw.slice(0,a)}),i("span",{class:"whois-k",text:s.raw.slice(a,r+1)}),i("span",{class:`whois-v${s.value&&$(s.value)?" whois-redacted":""}`,text:s.raw.slice(r+1)}))}let o={comment:"whois-c",server:"whois-s",text:"whois-t",blank:"",field:"whois-v"}[s.kind];return i("span",{class:"whois-row"},n,i("span",{class:o,text:s.raw}))});return i("pre",{class:"whois-terminal",part:"terminal"},i("code",{},...e))}detailsView(t){let e=this.t,s=[this.summaryView(t)];if(this.flag("checks")){let r=H(t);r.length&&s.push(this.findingsView(r))}s.push(this.datesView(t)),(t.kind==="network"||t.kind==="asn")&&s.push(this.networkView(t)),t.statuses.length&&s.push(this.statusesView(t)),(t.nameServers.length||t.dnssec)&&s.push(this.nameServersView(t)),t.contacts.length&&s.push(this.contactsView(t));let n=t.records.filter(r=>r.kind&&r.kind!=="person"&&r.kind!=="role"&&!r.kind.endsWith("handle")&&r.kind!=="irt");n.length&&s.push(this.objectsView(n,t));let o=new Set(n.flatMap(r=>r.entries.map(c=>c.id))),a=t.entries.filter(r=>!t.used.has(r.id)&&!o.has(r.id));return a.length&&s.push(this.section("other",e("whoisOther"),this.fieldsTable(a,t))),t.sources.length>2&&s.push(this.sourcesView(t)),this.flag("notices")&&t.notices.length&&s.push(this.noticesView(t)),s.filter(Boolean)}section(t,e,...s){let n=V("whois-h");return i("section",{class:`whois-section whois-sec-${t}`,part:t,attrs:{"aria-labelledby":n}},i("h3",{class:"whois-h",text:e,attrs:{id:n}}),...s)}country(t){let e=D(t),s=t;if(e)try{let o=new Intl.DisplayNames([this.locale,"en"],{type:"region"}).of(e);o&&o!==e&&(s=`${o} (${e})`)}catch{}let n=O(e);return i("span",{class:"whois-country"},n?i("span",{class:"whois-flag",attrs:{"aria-hidden":"true"},text:n}):null,i("span",{text:s}))}value(t,e=""){return $(t)?i("span",{class:"whois-redacted",attrs:{title:t}},T("eye-off"),i("span",{text:this.t("whoisRedacted")})):i("span",{class:`whois-val ${e}`.trim(),text:t})}summaryView(t){let e=this.t,s=t.contacts.find(({role:a})=>a==="registrant")?.contact,n=t.country||s?.country||"",o=[[t.kind==="domain"?e("whoisRegistrar"):e("whoisOwner"),t.registrar?i("span",{},this.value(t.registrar),t.registrarId?i("span",{class:"whois-muted",text:` \xB7 ${e("whoisIanaId",{id:t.registrarId})}`}):null):null],[e("whoisCountry"),n?this.country(n):null],[e("whoisRegistrarUrl"),t.registrarUrl?i("code",{text:t.registrarUrl}):null],[e("whoisServer"),t.whoisServer?i("code",{text:t.whoisServer}):null],[e("whoisRegistry"),t.registry?i("span",{text:t.registry}):null],[e("whoisHandle"),t.handle?i("code",{text:t.handle}):null],[e("whoisAbuse"),t.abuse.email||t.abuse.phone?i("span",{class:"whois-abuse"},t.abuse.email?this.value(t.abuse.email,"whois-mono"):null,t.abuse.phone?this.value(t.abuse.phone,"whois-mono"):null):null]];return i("header",{class:"whois-summary",part:"summary"},i("div",{class:"whois-title"},i("span",{class:`whois-kind k-${t.kind}`,text:e(`whoisKind_${t.kind}`)}),i("h2",{class:"whois-object",text:t.object||t.network.range||"\u2014"})),i("dl",{class:"whois-facts"},...o.filter(([,a])=>a).map(([a,r])=>i("div",{},i("dt",{text:a}),i("dd",{},r)))))}findingsView(t){let e=this.t;return i("ul",{class:"whois-findings",part:"findings",attrs:{"aria-label":e("whoisFindings")}},...t.map(s=>i("li",{class:`whois-finding ${s.level}`},i("span",{class:"whois-level"},T(Ce[s.level]),i("span",{text:e(`whoisLevel_${s.level}`)})),i("span",{text:e(`whois_${s.id}`,s.params)}))))}relative(t){let e=t-Date.now(),s=Math.round(e/he),[n,o]=Math.abs(s)>=730?["year",Math.round(s/365)]:Math.abs(s)>=60?["month",Math.round(s/30.4)]:["day",s];try{return new Intl.RelativeTimeFormat(this.locale,{numeric:"auto"}).format(o,n)}catch{return`${s} d`}}dateValue(t){if(t.time===null)return i("span",{class:"whois-mono",text:t.raw});let e=t.raw;try{e=new Intl.DateTimeFormat(this.locale,{dateStyle:"medium",timeZone:"UTC"}).format(t.time)}catch{}return i("span",{class:"whois-date"},i("time",{attrs:{datetime:new Date(t.time).toISOString(),title:t.raw},text:e}),i("span",{class:"whois-muted",text:this.relative(t.time)}))}datesView(t){let e=this.t,n=[["whoisCreated",t.created],["whoisUpdated",t.updated],["whoisExpires",t.expires],["whoisDbUpdated",t.dbUpdated]].filter(([,c])=>c);if(!n.length)return null;let o=t.created?.time,a=t.expires?.time,r=null;if(o!=null&&a!=null&&a>o){let c=Math.min(1,Math.max(0,(Date.now()-o)/(a-o))),l=Math.floor((a-Date.now())/he),w=l<0?"bad":l<=30?"warn":"ok",u=i("span",{class:"whois-life-fill"});u.style.width=`${(c*100).toFixed(1)}%`,r=i("div",{class:`whois-life ${w}`,attrs:{role:"img","aria-label":`${e("whoisLifetime")}: ${A(Math.round(c*100),this.locale)} %`}},u)}return this.section("dates",e("whoisDates"),i("dl",{class:"whois-dates"},...n.map(([c,l])=>i("div",{class:c==="whoisExpires"?"whois-expiry":""},i("dt",{text:e(c)}),i("dd",{},this.dateValue(l))))),r)}networkView(t){let e=this.t,s=t.network,n=[["whoisRange",s.range],["whoisCidr",s.cidr.join(", ")],["whoisNetName",s.name],["whoisNetType",s.type],["whoisOrigin",s.origin.join(", ")],["whoisParent",s.parent]],o=M(s.type);return this.section("network",e("whoisNetwork"),i("dl",{class:"whois-grid"},...n.filter(([,a])=>a).map(([a,r])=>i("div",{},i("dt",{text:e(a)}),i("dd",{},i("code",{text:r}),a==="whoisNetType"&&o?i("span",{class:"whois-muted",text:e(`whoisEpp_${o}`)}):null)))))}statusesView(t){let e=this.t;return this.section("statuses",e("whoisStatuses"),i("ul",{class:"whois-statuses"},...t.statuses.map(s=>{let n=M(s.code),o=y(s.code),a=/hold|pendingdelete|redemption/.test(o)?"bad":/prohibited|locked/.test(o)?"lock":/pending|period/.test(o)?"warn":"";return i("li",{class:`whois-status ${a}`},i("code",{class:"whois-chip",text:s.code}),n?i("span",{text:e(`whoisEpp_${n}`)}):null)})))}nameServersView(t){let e=this.t;return this.section("name-servers",e("whoisNameServers"),t.nameServers.length?i("ul",{class:"whois-ns"},...t.nameServers.map(s=>i("li",{},i("code",{text:s.name}),...s.addresses.map(n=>i("code",{class:"whois-muted",text:n}))))):null,t.dnssec?i("p",{class:`whois-dnssec ${t.signed===!0?"on":t.signed===!1?"off":""}`},T(t.signed===!0?"shield-check":t.signed===!1?"shield-alert":"key"),i("span",{text:`${e("whoisDnssec")} \xB7 ${t.signed===!0?e("whoisSigned"):t.signed===!1?e("whoisUnsigned"):t.dnssec}`}),t.signed!==null?i("code",{class:"whois-muted",text:t.dnssec}):null):null)}roleName(t){let[e,s]=t.split(/:(.*)/s),n=ze.has(e)?this.t(`whoisRole_${e}`):e;return s?`${n} \xB7 ${s}`:n}contactsView(t){let e=this.t;return this.section("contacts",e("whoisContacts"),i("div",{class:"whois-contacts"},...t.contacts.map(({role:s,contact:n})=>this.contactCard(s,n))))}contactCard(t,e){let s=this.t,n=[...e.street,[e.postal,e.city].filter(Boolean).join(" "),e.state].filter(Boolean),o=[["whoisName",e.name?this.value(e.name):null],["whoisOrganization",e.organization?this.value(e.organization):null],["whoisAddress",n.length?i("span",{class:"whois-address"},...n.map(l=>this.value(l))):null],["whoisCountry",e.country?this.country(e.country):null],["whoisPhone",e.phone?this.value(e.phone,"whois-mono"):null],["whoisFax",e.fax?this.value(e.fax,"whois-mono"):null],["whoisEmail",e.email?this.value(e.email,"whois-mono"):null],["whoisContactHandle",e.handle?i("code",{text:e.handle}):null]],a=new Set([e.name,e.organization,...e.street,e.city,e.state,e.postal,e.country,e.email,e.handle].filter(Boolean)),r=e.entries.filter(l=>l.value&&!a.has(l.value)&&!e.phone.includes(l.value)&&!e.fax.includes(l.value)),c=D(e.country);return i("article",{class:`whois-contact${e.redacted?" is-redacted":""}`},i("h4",{},c&&O(c)?i("span",{class:"whois-flag",attrs:{"aria-hidden":"true"},text:O(c)}):T("user"),i("span",{text:this.roleName(t)})),i("dl",{},...o.filter(([,l])=>l).map(([l,w])=>i("div",{},i("dt",{text:s(l)}),i("dd",{},w))),...r.map(l=>i("div",{},i("dt",{text:l.key}),i("dd",{},this.value(l.value))))))}objectsView(t,e){return this.section("objects",this.t("whoisObjects"),i("div",{class:"whois-objects"},...t.map(s=>i("article",{class:"whois-object-card"},i("h4",{},i("span",{class:"whois-chip",text:s.entries[0]?.key??s.kind}),i("code",{text:s.title})),this.fieldsTable(s.entries.slice(1),e,!1)))))}fieldsTable(t,e,s=!0){let n=this.t;return i("div",{class:"whois-scroll"},i("table",{class:"whois-table"},i("thead",{class:s?"":"whois-sr"},i("tr",{},i("th",{attrs:{scope:"col"},text:n("whoisField")}),i("th",{attrs:{scope:"col"},text:n("whoisValue")}),s?i("th",{attrs:{scope:"col"},text:n("whoisLine")}):null)),i("tbody",{},...t.map(o=>i("tr",{},i("th",{attrs:{scope:"row"}},o.group?i("span",{class:"whois-muted",text:`${o.group} \u203A `}):null,i("span",{text:o.key})),i("td",{},/country$/i.test(o.key)&&D(o.value)?this.country(o.value):this.value(o.value)),s?i("td",{class:"whois-muted whois-mono",text:String(o.line)}):null)))))}sourcesView(t){let e=this.t,s=t.sources.filter(n=>n.server||t.entries.some(o=>o.source===n.id));return this.section("sources",e("whoisSources"),i("ol",{class:"whois-sources"},...s.map((n,o)=>i("li",{},i("span",{text:e("whoisSource",{n:A(o+1,this.locale)})}),n.server?i("code",{text:n.server}):null,i("span",{class:"whois-muted",text:`${e("whoisLine")} ${n.first}`})))))}noticesView(t){let e=this.t;return i("details",{class:"whois-section whois-notices",part:"notices"},i("summary",{},i("span",{text:e("whoisNotices")}),i("span",{class:"whois-count",text:A(t.notices.length,this.locale)})),i("ol",{},...t.notices.map(s=>i("li",{attrs:{value:String(s.line)}},i("span",{text:s.text})))))}createEditor(){return this.editor?.destroy(),this.editor=new Q({text:this.text??"",language:"plaintext",lineNumbers:!0,wrap:!1,highlightLimit:Z().highlightLimit,label:this.heading||this.t("editor"),placeholder:this.getAttribute("placeholder")??void 0,onInput:t=>this.edited(t),onChange:t=>U(this,P.CHANGE,{value:t}),history:this.editHistory??void 0}),this.editor}contentEdited(){clearTimeout(this.previewTimer),this.previewTimer=setTimeout(()=>this.render(),250)}};export{ue as a};
//# sourceMappingURL=chunk-AYN3JDE2.js.map
