# Breaking codes with counting

## 1. Letter frequencies

In English, E is about 12.7% of letters, T about 9.1%, A about 8.2%. Substitution and Caesar ciphers rename letters but keep the counts, so the tallest bar in the cipher text is probably E. The chart in the Analyze tab shows your text against typical English.

## 2. Index of coincidence (IC)

IC is the probability that two letters picked at random from the text are the same.

```
IC = Σ n_i (n_i − 1) / (N (N − 1))
```

English is about **0.066**. Letters chosen at random give about **0.038**. A high IC means letters are only renamed or moved (Caesar, substitution, rail fence). A low IC means a polyalphabetic cipher like Vigenère has flattened the counts.

## 3. Scoring a guess with chi-squared

For each of the 26 Caesar shifts, count the letters, compare them with English and add up `(observed − expected)² / expected`. The shift with the lowest score reads most like English. See `crackCaesar` in `js/analysis.js`.

## 4. Breaking Vigenère (Kasiski and Friedman, in modern form)

1. For each possible key length k from 1 to 12, split the text into k columns (letters 1, k+1, 2k+1 … form column 1, and so on) and average their IC.
2. The first k where the average IC is close to the highest value (about 0.066) is the key length, because every column is then a plain Caesar cipher.
3. Break each column with the chi-squared method. The shifts spell the key.

Short texts give noisy answers. Around 100 letters per key letter works reliably, so a 6-letter key wants about 600 letters. The hard challenges are deliberately short, so use the hints.

## Why this matters today

Modern ciphers (AES) are built so that the cipher text looks random: IC about 0.038, no letter patterns, no repeating key. Their strength comes from a secret key, not a secret method.
