"use strict";
/* The list of ciphers and encodings shown in the Ciphers tab, with the settings each one needs. */
const num = (id, label, value, min, max) => ({id, label, type: "number", value, min, max});
const CIPHERS = [
  {id: "caesar", name: "Caesar", kind: "Cipher", desc: "Moves every letter along the alphabet by a fixed shift. Julius Caesar used a shift of 3.", params: [num("shift", "Shift", 3, -25, 25)], enc: (t, p) => caesar(t, +p.shift), dec: (t, p) => caesar(t, -p.shift)},
  {id: "rot13", name: "ROT13", kind: "Cipher", desc: "A Caesar shift of 13. Applying it twice gives back the original, so one button does both.", params: [], enc: t => rot13(t), dec: t => rot13(t)},
  {id: "atbash", name: "Atbash", kind: "Cipher", desc: "Reverses the alphabet: A becomes Z, B becomes Y. It has no key at all.", params: [], enc: t => atbash(t), dec: t => atbash(t)},
  {id: "vigenere", name: "Vigenère", kind: "Cipher", desc: "Uses a key word. Each letter of the key gives the shift for the next letter of the message.", params: [{id: "key", label: "Key word", type: "text", value: "LEMON"}], enc: (t, p) => vigenere(t, p.key), dec: (t, p) => vigenere(t, p.key, true)},
  {id: "affine", name: "Affine", kind: "Cipher", desc: "Each letter x becomes a·x + b, counted modulo 26. It is a little maths in the form of a cipher.", params: [{id: "a", label: "a (coprime with 26)", type: "select", value: 5, options: VALID_A}, num("b", "b", 8, 0, 25)], enc: (t, p) => affine(t, +p.a, +p.b), dec: (t, p) => affine(t, +p.a, +p.b, true)},
  {id: "rail", name: "Rail fence", kind: "Cipher", desc: "Writes the text in a zigzag over several rails and reads it row by row. Letters keep their identity but change places.", params: [num("rails", "Rails", 3, 2, 10)], enc: (t, p) => railEncrypt(t, +p.rails), dec: (t, p) => railDecrypt(t, +p.rails)},
  {id: "subst", name: "Substitution", kind: "Cipher", desc: "Replaces each letter by a different letter. A key word moves its letters to the front of the new alphabet.", params: [{id: "word", label: "Key word (or 26 letters)", type: "text", value: "ZEBRAS"}], enc: (t, p) => substitute(t, p.word), dec: (t, p) => substitute(t, p.word, true)},
  {id: "morse", name: "Morse code", kind: "Encoding", desc: "Dots and dashes. Letters are separated by spaces and words by a slash.", params: [], enc: t => morseEncode(t), dec: t => morseDecode(t)},
  {id: "base64", name: "Base64", kind: "Encoding", desc: "Writes any bytes using 64 safe characters. Used in email, images inside web pages and tokens. It is not secret.", params: [], enc: t => b64Encode(t), dec: t => b64Decode(t)},
  {id: "hex", name: "Hexadecimal", kind: "Encoding", desc: "Each byte as two digits from 0 to f.", params: [], enc: t => hexEncode(t), dec: t => hexDecode(t)},
  {id: "binary", name: "Binary", kind: "Encoding", desc: "Each byte as eight digits of 0 and 1.", params: [], enc: t => binEncode(t), dec: t => binDecode(t)}
];
const findCipher = id => CIPHERS.find(c => c.id === id) || CIPHERS[0];
