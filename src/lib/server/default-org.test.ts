import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getConfiguredDefaultOrgId, resolveDefaultOrgId } from "./default-org";

const MAP = "auth.sociox.tech:111, auth.netjamgroup.com:222";
const requestHeaders = vi.hoisted(() => ({ current: new Map<string, string>() }));

vi.mock("next/headers", () => ({
  headers: async () => ({ get: (name: string) => requestHeaders.current.get(name) ?? null }),
}));

describe("resolveDefaultOrgId", () => {
  it.each([
    ["the organization of the domain", "auth.sociox.tech", "111"],
    ["another domain, with spaces in the map", "auth.netjamgroup.com", "222"],
    ["a host with port", "auth.sociox.tech:443", "111"],
    ["a host in upper case", "AUTH.SocioX.tech", "111"],
    ["the fallback for a domain that is not in the map", "auth.example.com", "999"],
    ["the fallback for a subdomain of a mapped domain", "x.auth.sociox.tech", "999"],
    ["the fallback without a host", undefined, "999"],
  ])("returns %s", (_label, host, expected) => {
    expect(resolveDefaultOrgId({ host, domainOrgMap: MAP, fallbackOrgId: "999" })).toBe(expected);
  });

  it("keeps the previous behaviour without a map", () => {
    expect(resolveDefaultOrgId({ host: "auth.sociox.tech", fallbackOrgId: "999" })).toBe("999");
    expect(resolveDefaultOrgId({ host: "auth.sociox.tech" })).toBeUndefined();
    expect(resolveDefaultOrgId({ host: "auth.sociox.tech", domainOrgMap: "", fallbackOrgId: "" })).toBeUndefined();
  });

  it("ignores malformed entries and keeps the valid ones", () => {
    const domainOrgMap = "broken,:333,auth.empty.com:,auth.text.com:abc,,auth.sociox.tech:111";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const resolve = (host: string) => resolveDefaultOrgId({ host, domainOrgMap, fallbackOrgId: "999" });

    expect(resolve("auth.sociox.tech")).toBe("111");
    expect(warn.mock.calls.map(([message]) => message)).toEqual(
      ["broken", ":333", "auth.empty.com:", "auth.text.com:abc"].map(
        (entry) => `Skipping malformed DOMAIN_ORG_MAP entry: ${entry}`,
      ),
    );
    expect(resolve("broken")).toBe("999");
    expect(resolve("auth.empty.com")).toBe("999");
    expect(resolve("auth.text.com")).toBe("999");
    warn.mockRestore();
  });
});

describe("getConfiguredDefaultOrgId", () => {
  beforeEach(() => {
    vi.stubEnv("DOMAIN_ORG_MAP", MAP);
    vi.stubEnv("ZITADEL_DEFAULT_ORG_ID", "999");
    requestHeaders.current = new Map();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("uses the domain the user sees", async () => {
    requestHeaders.current = new Map([
      ["host", "sociox-auth-login:3000"],
      ["x-forwarded-host", "auth.sociox.tech"],
    ]);
    expect(await getConfiguredDefaultOrgId()).toBe("111");
  });

  it("falls back when the request has no host", async () => {
    expect(await getConfiguredDefaultOrgId()).toBe("999");
  });
});
