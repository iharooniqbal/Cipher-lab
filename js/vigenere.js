"use strict";
/* Vigenere: a Caesar shift that changes with every letter, following the letters of a key word. */
function vigenere(text, key, decrypt = false) {
  const ks = [...lettersOnly(key)].map(c => c.charCodeAt(0) - 65);
  if (!ks.length) return text;
  return mapLetters(text, (i, k) => i + (decrypt ? -1 : 1) * ks[k % ks.length]);
}
