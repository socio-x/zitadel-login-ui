import { getOriginalHost } from "./host";

interface DefaultOrgInput {
  /** Domain of the login page the user sees, with or without port */
  host?: string;
  /** `DOMAIN_ORG_MAP`: comma separated `domain:organizationId` pairs */
  domainOrgMap?: string;
  /** `ZITADEL_DEFAULT_ORG_ID`: organization for every domain that is not in the map */
  fallbackOrgId?: string;
}

const DOMAIN_ORG_ENTRY = /^([^:\s]+):(\d+)$/;

function parseEntry(entry: string): [string, string][] {
  const match = DOMAIN_ORG_ENTRY.exec(entry);
  if (!match) {
    // Without this the domain silently shows the fallback organization
    console.warn(`Skipping malformed DOMAIN_ORG_MAP entry: ${entry}`);
    return [];
  }
  return [[match[1].toLowerCase(), match[2]]];
}

function parseDomainOrgMap(domainOrgMap: string): ReadonlyMap<string, string> {
  const entries = domainOrgMap.split(",").map((entry) => entry.trim());

  return new Map(entries.filter(Boolean).flatMap(parseEntry));
}

export function resolveDefaultOrgId({ host, domainOrgMap, fallbackOrgId }: DefaultOrgInput): string | undefined {
  const domain = host?.split(":")[0].toLowerCase();
  const orgId = domain && domainOrgMap ? parseDomainOrgMap(domainOrgMap).get(domain) : undefined;

  return orgId ?? (fallbackOrgId || undefined);
}

/**
 * Organization whose branding and login settings apply when the request names none.
 *
 * Do not add it to the URL as the `organization` of the flow: the login name and password pages
 * search users only in that organization, which would lock out everybody else (e.g. from the console).
 * The registration and identity provider pages do create new users in this organization.
 */
export async function getConfiguredDefaultOrgId(): Promise<string | undefined> {
  // getOriginalHost throws when the request has no host: that only means "no domain to look up".
  const host = await getOriginalHost().catch(() => undefined);

  return resolveDefaultOrgId({
    host,
    domainOrgMap: process.env.DOMAIN_ORG_MAP,
    fallbackOrgId: process.env.ZITADEL_DEFAULT_ORG_ID,
  });
}
