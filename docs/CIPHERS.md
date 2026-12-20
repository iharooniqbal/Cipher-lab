# The ciphers

| Cipher | How it works | Number of keys | Why it breaks |
|---|---|---|---|
| Caesar | Shift every letter by k places | 25 | Try all 25, or match the commonest letter to E |
| ROT13 | Caesar with k = 13 | 1 | There is no secret. It hides spoilers, not secrets |
| Atbash | A↔Z, B↔Y … | 1 | No key at all |
| Affine | x → a·x + b (mod 26), gcd(a, 26) = 1 | 12 × 26 = 312 | Brute force, or two known letter pairs |
| Vigenère | A key word gives a Caesar shift per letter | 26^length | The key repeats, so each column is a Caesar cipher |
| Rail fence | Zigzag over r rails, read by rail | few | Letters are unchanged; try a few rail counts |
| Substitution | One fixed replacement for each letter | 26! ≈ 4 × 10²⁶ | Letter frequencies and common words still show |

## Modular arithmetic in two lines

Letters become numbers A=0 … Z=25 and arithmetic wraps around at 26. Decrypting an affine cipher needs the inverse of a modulo 26, the number a⁻¹ with a·a⁻¹ ≡ 1 (mod 26). That is why a must share no factor with 26: otherwise two letters would map to the same ciphertext letter. `modInverse` in `js/affine.js` finds it.

## Encodings are not ciphers

Base64, hexadecimal, binary and Morse code are just other ways to write the same information. They have no key, so they give no secrecy.
