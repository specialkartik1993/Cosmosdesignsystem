/** Copies text to the clipboard. Resolves false (instead of throwing) when the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Base64 of the UTF-8 bytes of a JSON value, so any language or emoji survives (plain `btoa` throws above Latin-1). */
export function encodeShareData(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Inverse of `encodeShareData`. Also reads links made before the UTF-8 fix (plain Latin-1 base64). Throws on bad data. */
export function decodeShareData(encoded: string): unknown {
  const bin = atob(encoded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return JSON.parse(bin);
  }
}
