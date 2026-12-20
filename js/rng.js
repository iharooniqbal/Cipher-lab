"use strict";
/* mulberry32 gives repeatable numbers (daily challenge, tests). secureInt gives unpredictable numbers for passwords. */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function secureInt(max) {                                         // uniform whole number from 0 to max-1, without bias
  if (typeof crypto === "undefined" || !crypto.getRandomValues) throw new Error("This browser has no secure random generator.");
  const limit = Math.floor(4294967296 / max) * max, buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}
function shuffle(arr, randInt) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const hashString = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
