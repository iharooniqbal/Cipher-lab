"use strict";
/* Morse code. Letters are separated by a space and words by " / ". */
const MORSE = {A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "'": ".----.", "/": "-..-.", "-": "-....-"};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const morseEncode = t => String(t).toUpperCase().split(/\s+/).filter(Boolean).map(w => [...w].filter(c => MORSE[c]).map(c => MORSE[c]).join(" ")).join(" / ");
const morseDecode = t => String(t).trim().split(/\s*\/\s*/).map(w => w.split(/\s+/).filter(Boolean).map(c => MORSE_REV[c] || "?").join("")).join(" ");
