import { describe, expect, it } from "vitest";
import { getVerifySuccessContinueHref } from "./verify-success-link";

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
});
