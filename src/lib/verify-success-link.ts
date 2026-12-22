export type VerifySuccessLinkParams = {
  loginName?: string;
  requestId?: string;
  organization?: string;
  defaultRedirectUri?: string;
};

const LOGINNAME_PATH = "/loginname";

const MAX_PARAM_LENGTH = 256;

/** Trimmed string, or undefined when empty/blank, longer than 256 chars or not a string. */
export function normalizeLinkParam(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_PARAM_LENGTH ? trimmed : undefined;
}

// Only absolute http(s) URLs are accepted; javascript:, data:, relative and
// protocol-relative values are rejected.
function safeHttpUrl(value: unknown): string | undefined {
  const raw = typeof value === "string" ? value.trim() : undefined;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (url.username || url.password) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

/**
 * Destination of the "Continue" button on /verify/success.
 * Internal paths are returned WITHOUT basePath: next/link adds it.
 */
export function getVerifySuccessContinueHref(params: VerifySuccessLinkParams): string {
  const loginName = normalizeLinkParam(params.loginName);
  const requestId = normalizeLinkParam(params.requestId);
  const organization = normalizeLinkParam(params.organization);

  if (!requestId) {
    const redirect = safeHttpUrl(params.defaultRedirectUri);
    if (redirect) return redirect;
  }

  const query = new URLSearchParams();
  if (loginName) query.set("loginName", loginName);
  if (requestId) query.set("requestId", requestId);
  if (organization) query.set("organization", organization);

  const qs = query.toString();
  return qs ? `${LOGINNAME_PATH}?${qs}` : LOGINNAME_PATH;
}
