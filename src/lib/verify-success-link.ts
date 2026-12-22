export type VerifySuccessLinkParams = {
  loginName?: string;
  requestId?: string;
  organization?: string;
  defaultRedirectUri?: string;
};

const LOGINNAME_PATH = "/loginname";

function clean(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

// Only absolute http(s) URLs are accepted; javascript:, data:, relative and
// protocol-relative values are rejected.
function safeHttpUrl(value: unknown): string | undefined {
  const raw = clean(value)?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Destination of the "Continue" button on /verify/success.
 * Internal paths are returned WITHOUT basePath: next/link adds it.
 */
export function getVerifySuccessContinueHref(params: VerifySuccessLinkParams): string {
  const loginName = clean(params.loginName);
  const requestId = clean(params.requestId);
  const organization = clean(params.organization);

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
