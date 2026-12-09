import { describe, expect, it } from "vitest";

import { decideSignIn } from "@/src/domain/auth";

const allowlist = ["raihanfh305@gmail.com", "putrisakti32@gmail.com"];

describe("decideSignIn", () => {
  it("allows a verified account on the allowlist", () => {
    expect(decideSignIn({ email: "raihanfh305@gmail.com", emailVerified: true }, allowlist)).toBe(
      "ALLOW",
    );
  });

  it("rejects a verified account that is not on the allowlist", () => {
    expect(decideSignIn({ email: "stranger@gmail.com", emailVerified: true }, allowlist)).toBe(
      "NOT_REGISTERED",
    );
  });

  it("rejects an allowlisted account whose email is not verified", () => {
    expect(decideSignIn({ email: "raihanfh305@gmail.com", emailVerified: false }, allowlist)).toBe(
      "EMAIL_NOT_VERIFIED",
    );
    expect(
      decideSignIn({ email: "raihanfh305@gmail.com", emailVerified: undefined }, allowlist),
    ).toBe("EMAIL_NOT_VERIFIED");
  });

  it("matches emails case-insensitively and ignores surrounding whitespace", () => {
    expect(
      decideSignIn({ email: "  RaihanFH305@Gmail.com ", emailVerified: true }, allowlist),
    ).toBe("ALLOW");
  });

  it("rejects a missing or empty email", () => {
    expect(decideSignIn({ email: null, emailVerified: true }, allowlist)).toBe("NOT_REGISTERED");
    expect(decideSignIn({ email: "", emailVerified: true }, allowlist)).toBe("NOT_REGISTERED");
    expect(decideSignIn({ email: "   ", emailVerified: true }, allowlist)).toBe("NOT_REGISTERED");
  });

  it("reports an unverified stranger before revealing the allowlist", () => {
    expect(decideSignIn({ email: "stranger@gmail.com", emailVerified: false }, allowlist)).toBe(
      "EMAIL_NOT_VERIFIED",
    );
  });
});
