import { describe, it, expect, vi, afterEach } from "vitest";
import { copyText, encodeShareData, decodeShareData } from "./share";

describe("share helpers", () => {
  it("round-trips non-Latin text and emoji (plain btoa throws on these)", () => {
    const v = { label: "नमस्ते ✓ Café 😀", n: 3 };
    expect(() => btoa(JSON.stringify(v))).toThrow();
    expect(decodeShareData(encodeShareData(v))).toEqual(v);
  });
  it("still reads links made before the fix", () => {
    expect(decodeShareData(btoa(JSON.stringify({ label: "Café" })))).toEqual({ label: "Café" });
    expect(decodeShareData(btoa(JSON.stringify({ variant: "outline" })))).toEqual({ variant: "outline" });
  });
  it("throws on bad data so callers can ignore it", () => {
    expect(() => decodeShareData("%%%")).toThrow();
  });
  describe("copyText", () => {
    afterEach(() => vi.unstubAllGlobals());
    it("resolves true on success", async () => {
      vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
      expect(await copyText("x")).toBe(true);
    });
    it("resolves false when the browser refuses or there is no clipboard", async () => {
      vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
      expect(await copyText("x")).toBe(false);
      vi.stubGlobal("navigator", {});
      expect(await copyText("x")).toBe(false);
    });
  });
});
