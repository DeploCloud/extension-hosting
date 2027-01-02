import { attempt } from "../shared/host";
import type { IntegrationRow } from "../shared/types";
import { moduleNow } from "../shared/url";
import { signature } from "./sign";

export interface Delivery {
  /** The billing answered with a 2xx, and with WHMCS it was the module that did. */
  received: boolean;
  /** The HTTP status, or the code of a request that had no answer. */
  why: string;
  /** What the billing wrote, for staff alone: it may repeat the body, so it is never stored. */
  said: string;
}

/** One attempt. An address Deplo has not approved is FORBIDDEN, and nothing leaves. */
export async function deliver(
  { type, callback_url, callback_secret }: IntegrationRow,
  body: string,
  timeoutMs?: number,
): Promise<Delivery> {
  const r = await attempt("net.fetch", {
    url: type === "whmcs" ? moduleNow(callback_url!) : callback_url!,
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-deplo-signature": await signature(callback_secret, body),
    },
    body,
    timeoutMs,
  });
  if (r.code !== undefined) return { received: false, why: r.code, said: "" };
  const { status, headers, body: text } = r.value;
  const plain = headers["content-type"]?.startsWith("text/plain") ?? false;
  const received = status >= 200 && status < 300;
  // WHMCS answers 200 with its own page during an update, before the module runs.
  if (received && !plain && type === "whmcs")
    return { received: false, why: "not_the_module", said: "" };
  return {
    received,
    why: String(status),
    said: plain ? text.replace(/\s+/g, " ").trim().slice(0, 200) : "",
  };
}
