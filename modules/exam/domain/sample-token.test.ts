import { describe, expect, it } from "vitest";
import { SAMPLE_TOKEN_TTL_MS, scoreSample, signSampleToken, verifySampleToken } from "./sample-token";

const secret = "test-secret";
const ids = ["a", "b", "c"];

describe("sample token", () => {
  it("round-trips the ids", () => {
    expect(verifySampleToken(signSampleToken(ids, secret, 1000), secret, 2000)).toEqual(ids);
  });
  it("rejects a token signed with another secret", () => {
    expect(verifySampleToken(signSampleToken(ids, "other", 1000), secret, 2000)).toBeNull();
  });
  it("rejects a changed payload", () => {
    const [payload, sig] = signSampleToken(ids, secret, 1000).split(".");
    const forged = Buffer.from(JSON.stringify({ ids: ["x"], exp: 9e15 })).toString("base64url");
    expect(verifySampleToken(`${forged}.${sig}`, secret, 2000)).toBeNull();
    expect(payload).toBeTruthy();
  });
  it("rejects an expired token", () => {
    expect(verifySampleToken(signSampleToken(ids, secret, 1000), secret, 1000 + SAMPLE_TOKEN_TTL_MS + 1)).toBeNull();
  });
  it("rejects junk, non-strings and extra parts", () => {
    for (const bad of [undefined, null, 5, "", "abc", "a.b.c", "x.y"]) {
      expect(verifySampleToken(bad, secret, 0)).toBeNull();
    }
  });
  it("rejects an empty id list", () => {
    expect(verifySampleToken(signSampleToken([], secret, 1000), secret, 2000)).toBeNull();
  });
});

describe("scoreSample", () => {
  it("counts correct, wrong and skipped", () => {
    expect(scoreSample({ a: "1", b: "2", c: "3" }, { a: "1", b: "x" })).toEqual({ correct: 1, wrong: 1, skipped: 1 });
  });
  it("ignores answers to questions that were not asked", () => {
    expect(scoreSample({ a: "1" }, { a: "1", z: "9" })).toEqual({ correct: 1, wrong: 0, skipped: 0 });
  });
});
