"use strict";
/* Affine: E(x) = a*x + b (mod 26). "a" must share no factor with 26, otherwise two letters would collide. */
const VALID_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];
function modInverse(a, m) {
  for (let x = 1; x < m; x++) if (mod(a * x, m) === 1) return x;
  return null;
}
function affine(text, a, b, decrypt = false) {
  a = mod(a, 26); b = mod(b, 26);
  if (!VALID_A.includes(a)) throw new Error("a must be one of " + VALID_A.join(", ") + " (no common factor with 26).");
  const inv = modInverse(a, 26);
  return mapLetters(text, i => decrypt ? inv * (i - b) : a * i + b);
}
