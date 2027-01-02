/** An IPv4 address as everybody writes it: no leading zeros, no missing part. */
export const V4 =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

// No user name before the host: it would hide where the link goes.
const LINK =
  /^https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*)(?::(\d{1,5}))?(?:[/?#][^\s\\]*)?$/i;

/** A link a person can open. The worker has no URL to ask. */
export function isLink(text: string): boolean {
  const [, host, port = "443"] = LINK.exec(text) ?? [];
  if (!host || text.length > 2048 || Number(port) > 65535) return false;
  // A host that ends in a number is read as an address.
  return !/(^|\.)(\d+|0x[0-9a-f]*)$/i.test(host) || V4.test(host);
}

/** The folder of the module in WHMCS. */
export const MODULE_FOLDER = "modules/servers/origin";
const ANSWERS_AT = `/${MODULE_FOLDER}/callback.php`;
// Up to 0.3.0 the folder was `deplo`, and integrations saved then still say so.
const MODULE = /\/modules\/servers\/(origin|deplo)\/callback\.php$/;

/** The address of WHMCS, from the one its module answers at. */
export const siteOfModule = (callback: string) => callback.replace(MODULE, "");

/** The address its module answers at, from the one of WHMCS. */
export const moduleOf = (site: string) =>
  siteOfModule(site).replace(/\/+$/, "") + ANSWERS_AT;

/** A saved address, with the folder the module has now. */
export const moduleNow = (callback: string) =>
  callback.replace(MODULE, ANSWERS_AT);
