import { describe, expect, it } from "vitest";
import { isAlreadyExistsError } from "./is-already-exists-error";

describe("isAlreadyExistsError", () => {
  it("is true for a Connect error with code ALREADY_EXISTS (6)", () => {
    expect(isAlreadyExistsError({ code: 6, rawMessage: "User already exists (V3-DKcYh)" })).toBe(true);
  });

  it.each([
    ["another gRPC code (9 = FAILED_PRECONDITION)", { code: 9 }],
    ["a plain Error", new Error("boom")],
    ["a string", "already_exists"],
    ["null", null],
    ["undefined", undefined],
  ])("is false for %s", (_label, value) => {
    expect(isAlreadyExistsError(value)).toBe(false);
  });
});
