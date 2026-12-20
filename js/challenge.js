"use strict";
/* The code-breaking challenge: pick a sentence, hide it with a cipher and give the player hints. */
const KEYS = {medium: ["CAT", "SUN", "KEY", "BOX", "FOX", "MAP"], hard: ["LEMON", "CIPHER", "SECRET", "ORANGE", "PLANET", "MARKER"]};
const LEVELS = {easy: "Easy", medium: "Medium", hard: "Hard"};
const pickFrom = (arr, r) => arr[Math.floor(r() * arr.length)];
function makeChallenge(level, rng, sentences = SENTENCES) {
  const plain = pickFrom(sentences, rng); let type, cipher, hints;
  if (level === "easy") {
    if (rng() < 0.7) { const s = 1 + Math.floor(rng() * 25); type = "Caesar"; cipher = caesar(plain, s); hints = ["This is a Caesar cipher: every letter is moved the same number of places.", "In English the most common letter is E. Find the most common letter in the code and work out the shift.", "Try the Analyze tab: it lists all 26 shifts and puts the most English-like one first."]; }
    else { type = "Atbash"; cipher = atbash(plain); hints = ["Atbash swaps A with Z, B with Y and so on.", "Atbash is its own reverse: encrypting twice gives the original.", "Paste the code into the Ciphers tab, choose Atbash and press Decrypt."]; }
  } else if (level === "medium") {
    const r = rng();
    if (r < 0.34) { const a = pickFrom(VALID_A.filter(x => x !== 1), rng), b = 1 + Math.floor(rng() * 25); type = "Affine"; cipher = affine(plain, a, b); hints = ["This is an Affine cipher: each letter x becomes a·x + b.", "Only 12 values of a are possible and 26 values of b, so 312 keys in total. A computer can try them all.", "Guess that the most common letter is E and the second most common is T, then solve for a and b."]; }
    else if (r < 0.67) { const k = 3 + Math.floor(rng() * 2); type = "Rail fence"; cipher = railEncrypt(plain, k); hints = ["This is a rail fence: the letters are the same, only their order changed.", "The letter frequencies look exactly like English, which tells you nothing was substituted.", `Try between 2 and 5 rails. The answer uses ${k}.`]; }
    else { const key = pickFrom(KEYS.medium, rng); type = "Vigenère"; cipher = vigenere(plain, key); hints = ["This is a Vigenère cipher: the shift changes with every letter.", `The key is a short word with ${key.length} letters.`, `The key starts with ${key[0]}.`]; }
  } else {
    const key = pickFrom(KEYS.hard, rng); type = "Vigenère"; cipher = vigenere(plain, key);
    hints = ["This is a Vigenère cipher with a longer key. Letters repeated far apart can be the same plain letter.", `The key has ${key.length} letters. The Analyze tab can estimate the key length from the index of coincidence.`, `The key starts with ${key[0]} and ends with ${key[key.length - 1]}.`];
  }
  return {level, type, plain, cipher, hints};
}
const checkAnswer = (ch, guess) => lettersOnly(guess) === lettersOnly(ch.plain);
function dailySeed(day) { return hashString("cipher-daily-" + day); }
