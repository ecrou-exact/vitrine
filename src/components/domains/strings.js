// @ts-check
/**
 * Interface strings of <vt-domains>, registered by its module with `defineStrings()`
 * so other modules do not carry them.
 *
 * @module components/domains/strings
 */

export const en = Object.freeze({
  domainsCount: '{count} domains',
  domainsHosts: '{count} hosts',
  domainsIps: '{count} IP addresses',
  domainsRequests: '{count} requests',
  domainsThirdCount: '{count} third-party',
  domainsSite: 'Site: {domain}',
  domainsFirst: 'First party',
  domainsThird: 'Third parties',
  domainsHost: 'Host',
  domainsRequestsCol: 'Requests',
  domainsData: 'Data',
  domainsIpsCol: 'IP addresses',
  domainsTypes: 'Resources',
  domainsFilter: 'Filter hosts and IPs',
  domainsParty: 'Show',
  domainsAll: 'All',
  domainsInsecure: 'HTTP',
  domainsInsecureTitle: 'Some requests to this host were not encrypted.',
  domainsNone: 'No host matches.',
  domainsEmpty: 'No request to show.',
  domainsCopyHosts: 'Copy the hosts',
  domainsType_document: 'Document',
  domainsType_script: 'Script',
  domainsType_style: 'CSS',
  domainsType_image: 'Image',
  domainsType_font: 'Font',
  domainsType_xhr: 'Fetch/XHR',
  domainsType_media: 'Media',
  domainsType_other: 'Other',
});

/** @type {Readonly<Record<keyof typeof en, string>>} */
export const fr = Object.freeze({
  domainsCount: '{count} domaines',
  domainsHosts: '{count} hôtes',
  domainsIps: '{count} adresses IP',
  domainsRequests: '{count} requêtes',
  domainsThirdCount: '{count} tiers',
  domainsSite: 'Site : {domain}',
  domainsFirst: 'Le site lui-même',
  domainsThird: 'Tiers',
  domainsHost: 'Hôte',
  domainsRequestsCol: 'Requêtes',
  domainsData: 'Données',
  domainsIpsCol: 'Adresses IP',
  domainsTypes: 'Ressources',
  domainsFilter: 'Filtrer les hôtes et les IP',
  domainsParty: 'Afficher',
  domainsAll: 'Tous',
  domainsInsecure: 'HTTP',
  domainsInsecureTitle: 'Des requêtes vers cet hôte n’étaient pas chiffrées.',
  domainsNone: 'Aucun hôte ne correspond.',
  domainsEmpty: 'Aucune requête à afficher.',
  domainsCopyHosts: 'Copier les hôtes',
  domainsType_document: 'Document',
  domainsType_script: 'Script',
  domainsType_style: 'CSS',
  domainsType_image: 'Image',
  domainsType_font: 'Police',
  domainsType_xhr: 'Fetch/XHR',
  domainsType_media: 'Média',
  domainsType_other: 'Autre',
});
