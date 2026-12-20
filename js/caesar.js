"use strict";
/* Caesar (shift), ROT13 (shift by 13) and Atbash (reverse the alphabet). */
const caesar = (t, shift) => mapLetters(t, i => i + shift);
const rot13 = t => caesar(t, 13);
const atbash = t => mapLetters(t, i => 25 - i);
