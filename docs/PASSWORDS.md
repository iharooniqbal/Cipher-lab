# Password strength

**Entropy** measures how many guesses an attacker needs. A password with `b` bits needs about 2^b guesses at worst, 2^(b−1) on average.

```
bits = length × log2(size of the character pool)
```

| Characters used | Pool size | Bits per character |
|---|---|---|
| lowercase | 26 | 4.7 |
| lower + upper | 52 | 5.7 |
| + digits | 62 | 5.95 |
| + symbols (33) | 95 | 6.6 |

**What the tester subtracts.** A password from the top common list is capped at 8 bits. A run like `abc`, `123` or `qwe` costs 12 bits and a character repeated three times costs 8 bits, because attackers try those patterns first.

**Crack time.** The tester divides the average guesses by 10 billion per second, a realistic figure for an offline attack on a fast hash with graphics cards. Slow password hashes (bcrypt, Argon2) cut that rate enormously, so treat the number as a worst case.

**Passphrases.** The word list has exactly 256 words, so each word adds 8 bits. Five random words give 40 bits, seven give 56 bits, eight give 64 bits. Words must be chosen by the computer: words people pick themselves are far more predictable.

**Randomness.** `secureInt` uses `crypto.getRandomValues` and rejects values that would bias the result, so every character is equally likely.
