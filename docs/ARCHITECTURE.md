# Architecture

Plain HTML, CSS and JavaScript with no build step. `python build.py` only regenerates `js/wordlist.js` and `js/sentences.js` from `data/`. Scripts load in the order listed in `index.html` and share globals, so the app also opens straight from the folder.

```
text, caesar, vigenere, affine, railfence, substitution, morse, encoding   the methods (pure functions)
analysis, sha256, hashing, password, challenge                             tools built on them
registry.js                                                                one list describing every method for the UI
storage.js, charts.js, views.js, main.js                                   saving, SVG, HTML strings, events
```

`registry.js` is what keeps the Ciphers tab small: each method declares its name, its settings and an `enc` and `dec` function, and the screen is built from that list.
