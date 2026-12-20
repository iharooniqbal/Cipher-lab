"use strict";
/* Letter helpers shared by the ciphers. mapLetters changes only A-Z letters and keeps case, spaces and punctuation. */
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const mod = (n, m) => ((n % m) + m) % m;
const lettersOnly = t => String(t).toUpperCase().replace(/[^A-Z]/g, "");
function mapLetters(text, fn) {
  let k = 0;
  return String(text).replace(/[a-z]/gi, ch => {
    const up = ch <= "Z", out = ALPHA[mod(fn(ch.toUpperCase().charCodeAt(0) - 65, k++), 26)];
    return up ? out : out.toLowerCase();
  });
}
