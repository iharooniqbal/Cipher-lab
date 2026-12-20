"""Generates js/wordlist.js (256 words) and js/sentences.js from the files in data/.  Run:  python build.py"""
import json, pathlib
root = pathlib.Path(__file__).parent
words = sorted({w for w in (root / "data" / "wordlist-source.txt").read_text(encoding="utf-8").split() if w.isalpha() and 4 <= len(w) <= 8})
step = len(words) / 256
picked = [words[int(i * step)] for i in range(256)]               # exactly 256 words = 8 bits of randomness per word
(root / "js" / "wordlist.js").write_text('"use strict";\n/* 256 words for passphrases. Generated from data/wordlist-source.txt by build.py. */\nconst WORDLIST = ' + json.dumps(picked) + ';\n', encoding="utf-8")
lines = [l.strip() for l in (root / "data" / "sentences.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
(root / "js" / "sentences.js").write_text('"use strict";\n/* Sentences for the code-breaking challenge. Generated from data/sentences.txt by build.py. */\nconst SENTENCES = ' + json.dumps(lines, indent=1) + ';\n', encoding="utf-8")
print(f"{len(picked)} passphrase words, {len(lines)} sentences")
