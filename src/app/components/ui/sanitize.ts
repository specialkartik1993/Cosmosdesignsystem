/**
 * sanitizeHtml: allowlist HTML sanitizer for untrusted rich text.
 *
 * Keeps basic formatting, lists, links, images and tables. Removes scripts, styles, iframes,
 * event-handler attributes and `javascript:` / `data:` URLs (except data:image). In environments
 * without a DOM (SSR) it returns escaped text, so it never emits unsafe markup.
 */
const ALLOWED_TAGS = new Set([
  "a", "b", "strong", "i", "em", "u", "s", "strike", "p", "br", "hr", "div", "span", "blockquote", "code", "pre",
  "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td", "img", "sub", "sup",
]);
const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "title", "width", "height"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan"],
};
const SAFE_URL = /^(https?:|mailto:|tel:|#|\/|data:image\/(png|jpe?g|gif|webp);)/i;

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function sanitizeHtml(html: string): string {
  if (typeof DOMParser === "undefined") return escapeHtml(html);
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");

  const clean = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) {
        // Drop dangerous containers entirely; unwrap harmless unknown ones to keep their text.
        if (["script", "style", "iframe", "object", "embed", "link", "meta", "form", "input", "textarea", "button", "svg", "math", "template", "noscript"].includes(tag)) {
          child.remove();
        } else {
          clean(child);
          child.replaceWith(...Array.from(child.childNodes));
        }
        continue;
      }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        const allowed = ALLOWED_ATTRS[tag]?.includes(name);
        const urlAttr = name === "href" || name === "src";
        if (!allowed || (urlAttr && !SAFE_URL.test(attr.value.trim().replace(/[\u0000-\u001f\s]+/g, "")))) child.removeAttribute(attr.name);
      }
      if (tag === "a" && child.getAttribute("target") === "_blank") child.setAttribute("rel", "noopener noreferrer");
      clean(child);
    }
  };
  clean(doc.body);
  return doc.body.innerHTML;
}
