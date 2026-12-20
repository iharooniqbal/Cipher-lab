"use strict";
/* Code breaking by counting letters. English has a recognisable fingerprint; most classical ciphers do not hide it well enough. */
const ENGLISH = [8.167, 1.492, 2.782, 4.253, 12.702, 2.228, 2.015, 6.094, 6.966, 0.153, 0.772, 4.025, 2.406, 6.749, 7.507, 1.929, 0.095, 5.987, 6.327, 9.056, 2.758, 0.978, 2.36, 0.15, 1.974, 0.074];
function frequencies(text) {
  const counts = Array(26).fill(0); let total = 0;
  for (const ch of lettersOnly(text)) { counts[ch.charCodeAt(0) - 65]++; total++; }
  return {counts, total, pct: counts.map(c => total ? c / total * 100 : 0)};
}
function indexOfCoincidence(text) {                                // chance that two random letters match: English about 0.066, random text about 0.038
  const {counts, total} = frequencies(text);
  return total < 2 ? 0 : counts.reduce((s, c) => s + c * (c - 1), 0) / (total * (total - 1));
}
function chiSquared(counts, total) {                               // how far a letter count is from English (smaller is more English-like)
  let x = 0;
  for (let i = 0; i < 26; i++) { const e = ENGLISH[i] / 100 * total; x += (counts[i] - e) ** 2 / e; }
  return x;
}
function crackCaesar(text) {
  const L = lettersOnly(text);
  return Array.from({length: 26}, (_, s) => {
    const f = frequencies(caesar(L, -s));
    return {shift: s, chi: chiSquared(f.counts, f.total), text: caesar(text, -s)};
  }).sort((a, b) => a.chi - b.chi);
}
function keyLengthScores(text, max = 12) {
  const L = lettersOnly(text);
  return Array.from({length: max}, (_, i) => {
    const k = i + 1; let s = 0;
    for (let j = 0; j < k; j++) { let col = ""; for (let p = j; p < L.length; p += k) col += L[p]; s += indexOfCoincidence(col); }
    return {length: k, ic: s / k};
  });
}
function crackVigenere(text, max = 12) {
  if (lettersOnly(text).length < 30) return null;
  const scores = keyLengthScores(text, max), best = Math.max(...scores.map(s => s.ic));
  const pick = scores.find(s => s.ic >= best * 0.92 && s.ic > 0.05) || scores.reduce((a, b) => b.ic > a.ic ? b : a);
  const L = lettersOnly(text); let key = "";
  for (let j = 0; j < pick.length; j++) {
    let col = ""; for (let p = j; p < L.length; p += pick.length) col += L[p];
    key += ALPHA[crackCaesar(col)[0].shift];
  }
  return {key, length: pick.length, text: vigenere(text, key, true), scores};
}
