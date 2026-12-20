"use strict";
/* Passwords: a generator, a strength estimate and a passphrase maker. Randomness comes from the browser's secure generator. */
const SETS = {lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", symbols: "!@#$%^&*()-_=+[]{};:,.?/"};
const AMBIGUOUS = new Set("Il1O0o|`'\"");
const COMMON = ["password", "123456", "12345678", "123456789", "qwerty", "abc123", "letmein", "welcome", "admin", "iloveyou", "monkey", "dragon", "football", "baseball", "master", "sunshine", "princess", "login", "passw0rd", "shadow", "trustno1", "111111", "000000", "1234", "12345", "qwerty123", "password1", "pakistan", "admin123"];
function generatePassword(opts = {}, randInt = secureInt) {
  const {length = 16, lower = true, upper = true, digits = true, symbols = true, ambiguous = false} = opts;
  const groups = Object.entries({lower, upper, digits, symbols}).filter(([, on]) => on).map(([k]) => [...SETS[k]].filter(c => ambiguous || !AMBIGUOUS.has(c)));
  if (!groups.length) throw new Error("Choose at least one kind of character.");
  const n = Math.max(length, groups.length), pool = groups.flat(), out = groups.map(g => g[randInt(g.length)]);
  while (out.length < n) out.push(pool[randInt(pool.length)]);
  return shuffle(out, randInt).join("");
}
function poolSize(pw) {
  return (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/[0-9]/.test(pw) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pw) ? 33 : 0);
}
const entropyBits = pw => pw ? pw.length * Math.log2(Math.max(poolSize(pw), 2)) : 0;
function hasSequence(pw) {                                          // 3 or more characters in a row: abc, 321, qwe
  const s = pw.toLowerCase(), rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];
  for (let i = 0; i + 2 < s.length; i++) {
    const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
    if ((b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1)) return true;
    const t = s.slice(i, i + 3); if (rows.some(r => r.includes(t) || [...r].reverse().join("").includes(t))) return true;
  }
  return false;
}
const hasRepeats = pw => /(.)\1\1/.test(pw);
const SECONDS = [[31557600, "years"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
function humanTime(sec) {
  if (sec < 1) return "instantly";
  if (sec >= 31557600 * 1e9) return "longer than the age of the universe";
  if (sec >= 31557600 * 1e6) return Math.round(sec / 31557600e6) + " million years";
  for (const [s, name] of SECONDS) if (sec >= s) return Math.round(sec / s).toLocaleString("en-US") + " " + name;
  return "instantly";
}
function strength(pw, guessesPerSecond = 1e10) {                    // an honest estimate: it only knows a few common weaknesses
  const feedback = []; let bits = entropyBits(pw);
  if (!pw) return {bits: 0, score: 0, label: "Empty", crack: "instantly", feedback: ["Type a password to test it."]};
  if (COMMON.includes(pw.toLowerCase())) { bits = Math.min(bits, 8); feedback.push("This is one of the most common passwords. Attackers try it first."); }
  if (hasSequence(pw)) { bits -= 12; feedback.push("It contains a run like abc, 123 or qwe, which attackers try early."); }
  if (hasRepeats(pw)) { bits -= 8; feedback.push("Repeated characters make it easier to guess."); }
  if (pw.length < 12) feedback.push("Make it at least 12 characters. Length matters most.");
  if (poolSize(pw) < 62 && pw.length < 16) feedback.push("Mix upper and lower case letters, digits and symbols, or make it longer.");
  bits = Math.max(0, bits);
  const score = bits < 28 ? 0 : bits < 45 ? 1 : bits < 64 ? 2 : bits < 90 ? 3 : 4;
  return {bits, score, label: ["Very weak", "Weak", "Fair", "Strong", "Very strong"][score], crack: humanTime(Math.pow(2, bits - 1) / guessesPerSecond), feedback};
}
function passphrase(words = 5, sep = "-", randInt = secureInt, list = WORDLIST) {
  return Array.from({length: words}, () => list[randInt(list.length)]).join(sep);
}
const passphraseBits = (words, list = WORDLIST) => words * Math.log2(list.length);
