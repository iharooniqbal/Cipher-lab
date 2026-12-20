"use strict";
/* Simple substitution: every letter is replaced by another letter. A key word builds the substitute alphabet. */
function keyedAlphabet(keyword) {
  const raw = lettersOnly(keyword);
  if (raw.length === 26 && new Set(raw).size === 26) return raw;      // a full custom alphabet
  const seen = new Set(); let s = "";
  for (const c of raw + ALPHA) if (!seen.has(c)) { seen.add(c); s += c; }
  return s;
}
function substitute(text, keyword, decrypt = false) {
  const alpha = keyedAlphabet(keyword);
  return mapLetters(text, i => decrypt ? alpha.indexOf(ALPHA[i]) : ALPHA.indexOf(alpha[i]));
}
