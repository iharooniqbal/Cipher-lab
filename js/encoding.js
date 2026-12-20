"use strict";
/* Encodings (not secret, just a different way to write the same bytes): Base64, hexadecimal and binary. They work with any language through UTF-8. */
const utf8 = t => Array.from(new TextEncoder().encode(t));
const fromUtf8 = bytes => new TextDecoder("utf-8", {fatal: true}).decode(new Uint8Array(bytes));
const b64Encode = t => btoa(utf8(t).map(b => String.fromCharCode(b)).join(""));
function b64Decode(s) {
  try { return fromUtf8([...atob(s.replace(/\s+/g, ""))].map(c => c.charCodeAt(0))); }
  catch (e) { throw new Error("That is not valid Base64 text."); }
}
const hexEncode = t => utf8(t).map(b => b.toString(16).padStart(2, "0")).join(" ");
function hexDecode(s) {
  const h = s.replace(/[\s,]|0x/gi, "");
  if (!/^[0-9a-f]*$/i.test(h) || h.length % 2) throw new Error("Use pairs of hexadecimal digits, like 48 65 6c 6c 6f.");
  try { return fromUtf8(h.match(/../g)?.map(x => parseInt(x, 16)) || []); } catch (e) { throw new Error("Those bytes are not valid text."); }
}
const binEncode = t => utf8(t).map(b => b.toString(2).padStart(8, "0")).join(" ");
function binDecode(s) {
  const b = s.replace(/\s+/g, "");
  if (!/^[01]*$/.test(b) || b.length % 8) throw new Error("Use groups of 8 binary digits (0 and 1).");
  try { return fromUtf8(b.match(/.{8}/g)?.map(x => parseInt(x, 2)) || []); } catch (e) { throw new Error("Those bytes are not valid text."); }
}
