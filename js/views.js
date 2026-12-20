"use strict";
/* HTML for each screen. */
const TABS = [["ciphers", "Ciphers"], ["analyze", "Analyze"], ["hash", "Hash"], ["passwords", "Passwords"], ["challenge", "Challenge"], ["learn", "Learn"]];
const SAMPLE_CODE = caesar("The quick brown fox jumps over the lazy dog. This message will become readable after about ten minutes of patient counting.", 23);

function paramHTML(p, val) {
  if (p.type === "select") return `<label>${esc(p.label)}<select data-p="${p.id}">${p.options.map(o => `<option ${+o === +val ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  if (p.type === "number") return `<label>${esc(p.label)}<input data-p="${p.id}" type="number" min="${p.min}" max="${p.max}" value="${val}"></label>`;
  return `<label>${esc(p.label)}<input data-p="${p.id}" type="text" value="${esc(val)}" maxlength="40" autocomplete="off" spellcheck="false"></label>`;
}
function ciphersView(ui) {
  const c = findCipher(ui.cipher), groups = ["Cipher", "Encoding"];
  return `<div class="grid2"><section class="card">
    <label>Method<select id="cipher">${groups.map(g => `<optgroup label="${g === "Cipher" ? "Ciphers (secret key)" : "Encodings (not secret)"}">${CIPHERS.filter(x => x.kind === g).map(x => `<option value="${x.id}" ${x.id === c.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</optgroup>`).join("")}</select></label>
    <p class="muted">${esc(c.desc)}</p>
    <div class="params">${c.params.map(p => paramHTML(p, ui.params[p.id] ?? p.value)).join("")}</div>
    <div class="seg" role="group" aria-label="Direction"><button data-act="dir" data-v="enc" aria-pressed="${ui.dir === "enc"}">${c.kind === "Cipher" ? "Encrypt" : "Encode"}</button><button data-act="dir" data-v="dec" aria-pressed="${ui.dir === "dec"}">${c.kind === "Cipher" ? "Decrypt" : "Decode"}</button></div>
    <label>Your text<textarea id="cin" rows="7" spellcheck="false">${esc(ui.text)}</textarea></label></section>
  <section class="card"><h2>Result</h2><pre class="out" id="cout" aria-live="polite"></pre><p class="msg" id="cerr"></p>
    <div class="row"><button class="btn pri" data-act="copyout">Copy</button><button class="btn" data-act="reuse">Use result as input</button><button class="btn" data-act="toanalyze">Analyze this</button></div></section></div>`;
}
function analyzeView(ui) {
  return `<section class="card"><label>Text to analyze<textarea id="ain" rows="5" spellcheck="false" placeholder="Paste a coded message here">${esc(ui.atext)}</textarea></label>
    <div class="row"><button class="btn" data-act="sample">Load a sample code</button></div></section><div id="ares"></div>`;
}
function analysisResult(text) {
  const f = frequencies(text), ic = indexOfCoincidence(text);
  if (f.total < 10) return `<section class="card"><p class="muted">Enter at least 10 letters to analyze.</p></section>`;
  const reading = ic >= 0.06 ? "Close to English (about 0.066). The letters are probably just swapped or moved: Caesar, Atbash, a substitution, a rail fence, or plain language." : ic <= 0.047 ? "Close to random (about 0.038). This looks like a polyalphabetic cipher such as Vigenère, or something stronger." : "In between. The text may be short, or a mix of methods.";
  const cc = crackCaesar(text).slice(0, 3);
  const vg = crackVigenere(text);
  return `<section class="card"><h2>Letter fingerprint</h2><div class="tiles"><div class="tile"><b>${f.total}</b><span>letters</span></div><div class="tile"><b>${ic.toFixed(3)}</b><span>index of coincidence</span></div></div>
    <p>${esc(reading)}</p>${freqChart(text)}</section>
  <section class="card"><h2>If it is a Caesar cipher</h2><p class="muted">All 26 shifts are compared with English. The lowest score is the best match.</p>
    ${cc.map((r, i) => `<div class="cand ${i === 0 ? "top" : ""}"><b>Shift ${r.shift}</b><span class="score">score ${r.chi.toFixed(0)}</span><code>${esc(r.text.slice(0, 90))}${r.text.length > 90 ? "…" : ""}</code></div>`).join("")}</section>
  <section class="card"><h2>If it is a Vigenère cipher</h2>${vg ? `<p>Best key length: <b>${vg.length}</b>. Likely key: <b class="key">${esc(vg.key)}</b></p>
    <div class="chips">${vg.scores.map(s => `<span class="chip ${s.length === vg.length ? "on" : ""}" title="index of coincidence ${s.ic.toFixed(3)}">${s.length}: ${s.ic.toFixed(3)}</span>`).join("")}</div>
    <div class="cand top"><b>Decrypted</b><code>${esc(vg.text.slice(0, 160))}${vg.text.length > 160 ? "…" : ""}</code></div>
    <p class="muted">The right key length makes every column look like English (about 0.066). Short texts can fool this, so check that the result reads well.</p>` : `<p class="muted">Needs at least 30 letters to estimate a key.</p>`}</section>`;
}
function hashView(ui) {
  return `<section class="card"><label>Text to hash<textarea id="hin" rows="3" spellcheck="false">${esc(ui.htext)}</textarea></label>
    <div id="hres" class="hashes"></div></section>
  <section class="card"><h2>Do two hashes match?</h2><label>Paste a hash you were given<input id="hcmp" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. ba7816bf8f01cfea…"></label><p id="hmatch" class="muted"></p></section>
  <details class="help"><summary>What is a hash?</summary><p>A hash function turns any text into a fixed-length fingerprint. The same text always gives the same fingerprint, but you cannot work backwards from the fingerprint to the text, and changing one letter changes everything. Websites use hashes to check passwords without storing them, and download pages publish hashes so you can check a file was not changed. A hash is <b>not</b> encryption: there is nothing to decrypt.</p></details>`;
}
function meter(st) {
  return `<div class="meter s${st.score}" role="img" aria-label="Strength: ${st.label}"><i></i><i></i><i></i><i></i><i></i></div>
    <p><b>${st.label}</b> · about ${Math.round(st.bits)} bits · a fast attacker needs <b>${esc(st.crack)}</b></p>${st.feedback.length ? `<ul class="fb">${st.feedback.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="good">No obvious weaknesses found.</p>`}`;
}
function passwordsView(S, ui) {
  const s = S.settings, box = (id, label, on) => `<label class="chk"><input type="checkbox" id="${id}" ${on ? "checked" : ""}> ${label}</label>`;
  return `<div class="grid2"><section class="card"><h2>Password generator</h2>
    <div class="pwout"><code id="pwout"></code><button class="btn sm" data-act="copypw">Copy</button></div>
    <label>Length: <b id="plenv">${s.length}</b><input type="range" id="plen" min="8" max="64" value="${s.length}"></label>
    <div class="checks">${box("plower", "a–z", s.lower)}${box("pupper", "A–Z", s.upper)}${box("pdigits", "0–9", s.digits)}${box("psymbols", "Symbols", s.symbols)}${box("pamb", "Allow look-alikes (l 1 I O 0)", s.ambiguous)}</div>
    <div class="row"><button class="btn pri" data-act="genpw">Generate new</button></div><div id="pwmeter"></div></section>
  <section class="card"><h2>Test a password</h2><label>Type or paste a password<input id="ptest" type="text" autocomplete="off" spellcheck="false" placeholder="Nothing leaves this page"></label><div id="tmeter"></div>
    <p class="muted">The estimate assumes 10 billion guesses a second. It knows a few common weaknesses but is no substitute for a long random password.</p></section></div>
  <section class="card"><h2>Passphrase</h2><p class="muted">Several random words are easy to remember and hard to guess.</p>
    <div class="pwout"><code id="ppout"></code><button class="btn sm" data-act="copypp">Copy</button></div>
    <div class="row"><label>Words: <b id="pwv">${s.words}</b><input type="range" id="pwords" min="3" max="8" value="${s.words}"></label><button class="btn pri" data-act="genpp">Generate new</button></div>
    <p class="muted" id="ppbits"></p></section>`;
}
function challengeView(S, ui) {
  const c = ui.ch, st = S.solved, tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  const hints = c ? c.hints.slice(0, ui.hints).map((h, i) => `<li><b>Hint ${i + 1}.</b> ${esc(h)}</li>`).join("") : "";
  return `<div class="tiles">${tile(st.easy, "easy solved")}${tile(st.medium, "medium solved")}${tile(st.hard, "hard solved")}${tile(S.streak.current, "no-hint streak")}</div>
  <section class="card"><div class="row"><label>Level<select id="lvl">${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${ui.level === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <button class="btn pri" data-act="newch">New challenge</button><button class="btn" data-act="dailych">Today's challenge ${S.daily[dayNum()] ? "✓" : ""}</button></div>
    ${c ? `<h2>${ui.daily ? "Today's challenge" : LEVELS[c.level] + " challenge"}</h2><pre class="out big" id="chcode">${esc(c.cipher)}</pre>
      ${ui.hints ? `<ul class="hints">${hints}</ul>` : ""}
      <label>Your answer (the original sentence)<textarea id="chans" rows="3" spellcheck="false" ${ui.solved ? "disabled" : ""}>${esc(ui.answer)}</textarea></label>
      <div class="row"><button class="btn pri" data-act="check" ${ui.solved ? "disabled" : ""}>Check</button><button class="btn" data-act="hint" ${ui.solved || ui.hints >= 3 ? "disabled" : ""}>Hint (${ui.hints}/3)</button><button class="btn" data-act="toanalyzech">Open in Analyze</button><button class="btn" data-act="giveup" ${ui.solved ? "disabled" : ""}>Give up</button></div>
      <p class="status ${ui.solved ? "good" : ""}" id="chstatus" aria-live="polite">${esc(ui.status)}</p>` : `<p class="muted">Press <b>New challenge</b>. A sentence is hidden with a cipher, and you work out the original. Use the Analyze and Ciphers tabs as tools.</p>`}</section>`;
}
function learnView() {
  const card = (t, how, ex, weak) => `<article class="card"><h2>${t}</h2><p>${how}</p><p class="ex">${ex}</p><p><b>Weakness:</b> ${weak}</p></article>`;
  return `<div class="grid2">${card("Caesar", "Move every letter the same number of places along the alphabet.", "HELLO with shift 3 → KHOOR", "Only 25 possible keys. Try them all, or match the most common letter to E.")}
  ${card("Atbash", "Reverse the alphabet. A↔Z, B↔Y, C↔X.", "HELLO → SVOOL", "There is no key, so anyone who knows the method can read it.")}
  ${card("Vigenère", "A repeating key word sets a different Caesar shift for each letter.", "ATTACKATDAWN with key LEMON → LXFOPVEFRNHR", "The key repeats. Find the key length with the index of coincidence, then crack each column as a Caesar cipher.")}
  ${card("Affine", "Each letter number x becomes (a·x + b) mod 26. The number a must have no common factor with 26.", "a=5, b=8: AFFINE → IHHWVC", "Only 312 keys. Two known letter pairs let you solve for a and b.")}
  ${card("Rail fence", "Write the message in a zigzag across rails, then read it row by row.", "WEAREDISCOVERED with 3 rails → WECRERDSOEEDAIVD", "The letters are unchanged, so the frequency chart looks like normal English. Just try a few rail counts.")}
  ${card("Substitution", "Replace each letter by another letter using a scrambled alphabet.", "Key ZEBRAS: FLEE AT ONCE → SIAA ZQ LKBA", "About 4 × 10²⁶ keys, but English letter patterns still show through. Frequency analysis breaks it.")}
  ${card("Hashes", "A one-way fingerprint of any text, such as SHA-256.", "“abc” → ba7816bf…15ad", "Cannot be reversed, but weak passwords can be guessed by hashing millions of candidates.")}
  ${card("Modern encryption", "AES, RSA and similar systems protect web traffic, messages and banking.", "Used every time you see the padlock in your browser.", "They are not broken by counting letters. Real attacks target bad passwords, old software and people.")}</div>
  <details class="help" open><summary>The big idea</summary><p>Every cipher on this site can be broken because language has patterns. Modern encryption works because it is designed to leave no pattern behind, and because its security rests on a secret key, not on keeping the method secret. This is called <b>Kerckhoffs's principle</b>.</p></details>`;
}
