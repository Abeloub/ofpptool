import { FREE_STORAGE_QUOTA_BYTES, MAX_FILE_BYTES } from "@/lib/constants";
import { checkQuota, formatStorage } from "@/modules/storage/quota";
import { describe, expect, it } from "vitest";

const MB = 1024 * 1024;

describe("free storage quota", () => {
  it("is exactly 150 MiB", () => {
    expect(FREE_STORAGE_QUOTA_BYTES).toBe(150 * MB);
  });

  it("allows an upload that lands exactly on the quota", () => {
    expect(checkQuota({ usedBytes: 149 * MB, incomingBytes: MB })).toEqual({ allowed: true });
  });

  it("refuses one byte over the quota", () => {
    const result = checkQuota({ usedBytes: 149 * MB, incomingBytes: MB + 1 });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toBe("quota_exceeded");
  });

  it("uses a granted quota instead of the free default", () => {
    const result = checkQuota({ usedBytes: 200 * MB, incomingBytes: MB, quotaBytes: 1024 * MB });
    expect(result.allowed).toBe(true);
  });

  it("rejects negative or unsafe values", () => {
    expect(() => checkQuota({ usedBytes: -1, incomingBytes: 1 })).toThrow(RangeError);
    expect(() => checkQuota({ usedBytes: 0, incomingBytes: 1.5 })).toThrow(RangeError);
    expect(() => checkQuota({ usedBytes: 0, incomingBytes: Number.MAX_SAFE_INTEGER + 1 })).toThrow(
      RangeError,
    );
  });

  it("keeps the per-file limit below the quota", () => {
    expect(MAX_FILE_BYTES).toBeLessThan(FREE_STORAGE_QUOTA_BYTES);
  });
});

describe("formatStorage", () => {
  it("formats French units", () => {
    expect(formatStorage(512)).toBe("512 o");
    expect(formatStorage(1536)).toBe("1,5 Ko");
    expect(formatStorage(5 * MB)).toBe("5 Mo");
    expect(formatStorage(150 * MB)).toBe("150 Mo");
    expect(formatStorage(1536 * MB)).toBe("1,5 Go");
  });

  it("rejects invalid input", () => {
    expect(() => formatStorage(-1)).toThrow(RangeError);
  });
});
