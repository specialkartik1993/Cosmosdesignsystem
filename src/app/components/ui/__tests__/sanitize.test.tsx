import { describe, it, expect } from "vitest";
import { sanitizeHtml, escapeHtml } from "../sanitize";

describe("sanitizeHtml", () => {
  it("keeps basic formatting and safe links", () => {
    const out = sanitizeHtml('<p>Hi <strong>there</strong> <a href="https://x.dev" target="_blank">link</a></p>');
    expect(out).toContain("<strong>there</strong>");
    expect(out).toContain('href="https://x.dev"');
    expect(out).toContain('rel="noopener noreferrer"');
  });
  it("removes scripts, handlers and dangerous URLs", () => {
    const out = sanitizeHtml('<img src="x" onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">x</a><iframe src="//evil"></iframe><a href=" java\nscript:alert(1)">y</a>');
    expect(out).not.toMatch(/onerror|<script|javascript|iframe/i);
  });
  it("drops inline styles and unknown attributes", () => {
    const out = sanitizeHtml('<p style="position:fixed" class="x" data-a="1">t</p>');
    expect(out).toBe("<p>t</p>");
  });
  it("unwraps unknown harmless tags but keeps their text", () => {
    expect(sanitizeHtml("<custom-el>kept</custom-el>")).toBe("kept");
  });
  it("allows data:image but not other data URLs", () => {
    expect(sanitizeHtml('<img src="data:image/png;base64,AAAA">')).toContain("data:image/png");
    expect(sanitizeHtml('<a href="data:text/html;base64,AAAA">x</a>')).not.toContain("data:text");
  });
  it("escapes text", () => {
    expect(escapeHtml('<a href="x">&')).toBe("&lt;a href=&quot;x&quot;&gt;&amp;");
  });
});
