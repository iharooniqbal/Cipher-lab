"use strict";
/* Rail fence: write the text in a zigzag over several rails, then read it off rail by rail. */
function railPattern(rails, len) {
  const p = []; let r = 0, d = 1;
  for (let i = 0; i < len; i++) { p.push(r); if (rails > 1) { if (r === 0) d = 1; else if (r === rails - 1) d = -1; r += d; } }
  return p;
}
function railOrder(rails, len) {
  const p = railPattern(rails, len), order = [];
  for (let r = 0; r < rails; r++) for (let i = 0; i < len; i++) if (p[i] === r) order.push(i);
  return order;
}
function railEncrypt(text, rails) {
  if (rails < 2 || rails >= text.length) return text;
  return railOrder(rails, text.length).map(i => text[i]).join("");
}
function railDecrypt(text, rails) {
  if (rails < 2 || rails >= text.length) return text;
  const out = new Array(text.length);
  railOrder(rails, text.length).forEach((pos, k) => { out[pos] = text[k]; });
  return out.join("");
}
