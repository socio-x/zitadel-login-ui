import { describe, expect, it } from "vitest";
import { getVerifySuccessContinueHref, normalizeLinkParam } from "./verify-success-link";

describe("getVerifySuccessContinueHref", () => {
  it("goes to loginname keeping the OIDC requestId", () => {
    expect(getVerifySuccessContinueHref({ loginName: "ana@example.com", requestId: "oidc_123" })).toBe(
      "/loginname?loginName=ana%40example.com&requestId=oidc_123",
    );
  });

  it("adds organization when present", () => {
    expect(
      getVerifySuccessContinueHref({ loginName: "ana@example.com", requestId: "oidc_123", organization: "org-1" }),
    ).toBe("/loginname?loginName=ana%40example.com&requestId=oidc_123&organization=org-1");
  });

  it("prefers the requestId flow over defaultRedirectUri", () => {
    expect(
      getVerifySuccessContinueHref({
        loginName: "ana@example.com",
        requestId: "oidc_123",
        defaultRedirectUri: "https://app.example.com",
      }),
    ).toBe("/loginname?loginName=ana%40example.com&requestId=oidc_123");
  });

  it("uses defaultRedirectUri when there is no requestId and it is https", () => {
    expect(
      getVerifySuccessContinueHref({ loginName: "ana@example.com", defaultRedirectUri: "https://app.example.com/home" }),
    ).toBe("https://app.example.com/home");
  });

  it("accepts http defaultRedirectUri", () => {
    expect(getVerifySuccessContinueHref({ defaultRedirectUri: "http://localhost:3000/cb" })).toBe(
      "http://localhost:3000/cb",
    );
  });

  it.each(["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "  JavaScript:alert(1)", "vbscript:x", "//evil.com", "/relative"])(
    "ignores unsafe or non-http(s) defaultRedirectUri %s",
    (defaultRedirectUri) => {
      expect(getVerifySuccessContinueHref({ loginName: "ana", defaultRedirectUri })).toBe("/loginname?loginName=ana");
    },
  );

  it("falls back to /loginname with nothing", () => {
    expect(getVerifySuccessContinueHref({})).toBe("/loginname");
  });

  it("includes organization in the fallback", () => {
    expect(getVerifySuccessContinueHref({ organization: "org-1" })).toBe("/loginname?organization=org-1");
  });

  it("encodes odd characters in loginName and cannot inject params", () => {
    const href = getVerifySuccessContinueHref({ loginName: "a b&x=1#f?/ñ", requestId: "r&q=2" });
    const url = new URL(href, "http://x");
    expect(url.pathname).toBe("/loginname");
    expect(url.searchParams.get("loginName")).toBe("a b&x=1#f?/ñ");
    expect(url.searchParams.get("requestId")).toBe("r&q=2");
    expect(url.searchParams.has("x")).toBe(false);
    expect(url.searchParams.has("q")).toBe(false);
    expect(url.hash).toBe("");
  });

  it("ignores empty and non-string values", () => {
    expect(getVerifySuccessContinueHref({ loginName: "", requestId: "", organization: "" })).toBe("/loginname");
    expect(getVerifySuccessContinueHref({ loginName: ["a", "b"] as any, requestId: 5 as any })).toBe("/loginname");
  });

  it("rejects defaultRedirectUri carrying credentials", () => {
    expect(
      getVerifySuccessContinueHref({ loginName: "ana", defaultRedirectUri: "https://user:pw@evil.com/" }),
    ).toBe("/loginname?loginName=ana");
    expect(getVerifySuccessContinueHref({ defaultRedirectUri: "https://user@evil.com/" })).toBe("/loginname");
  });

  it("normalizes an origin without path with a trailing slash", () => {
    expect(getVerifySuccessContinueHref({ defaultRedirectUri: "https://app.example.com" })).toBe(
      "https://app.example.com/",
    );
  });

  it("trims params and treats whitespace-only requestId as absent", () => {
    expect(getVerifySuccessContinueHref({ loginName: "  ana  ", requestId: " r1 " })).toBe(
      "/loginname?loginName=ana&requestId=r1",
    );
    expect(
      getVerifySuccessContinueHref({ requestId: "   ", defaultRedirectUri: "https://app.example.com/x" }),
    ).toBe("https://app.example.com/x");
  });

  it("discards params longer than 256 chars", () => {
    const long = "a".repeat(257);
    expect(getVerifySuccessContinueHref({ loginName: long, requestId: long, organization: long })).toBe("/loginname");
    const ok = "a".repeat(256);
    expect(getVerifySuccessContinueHref({ loginName: ok })).toBe(`/loginname?loginName=${ok}`);
  });

  it("a too long requestId does not block defaultRedirectUri", () => {
    expect(
      getVerifySuccessContinueHref({ requestId: "r".repeat(300), defaultRedirectUri: "https://app.example.com/x" }),
    ).toBe("https://app.example.com/x");
  });
});

describe("normalizeLinkParam", () => {
  it("returns trimmed value, or undefined for empty, blank, long or non-string", () => {
    expect(normalizeLinkParam(" x ")).toBe("x");
    expect(normalizeLinkParam("   ")).toBeUndefined();
    expect(normalizeLinkParam("")).toBeUndefined();
    expect(normalizeLinkParam("a".repeat(257))).toBeUndefined();
    expect(normalizeLinkParam(undefined)).toBeUndefined();
    expect(normalizeLinkParam(["a"])).toBeUndefined();
  });
});
