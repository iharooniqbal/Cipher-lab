"use strict";
/* Switches tabs, reads your input and updates the results. */
let S = load();
const ui = {cipher: S.settings.cipher, dir: "enc", text: "Meet me at the old bridge at noon.", params: {shift: 3, key: "LEMON", a: 5, b: 8, rails: 3, word: "ZEBRAS"}, result: "",
  atext: "", htext: "hello", pwOut: "", ppOut: "", ch: null, level: "easy", hints: 0, answer: "", status: "", solved: false, daily: false};
const app = $("#app");
const route = () => location.hash.replace(/^#\/?/, "") || "ciphers";
const persist = () => { if (!save(S) && !persist.warned) { persist.warned = true; toast("Your browser blocks saving. Your score will reset when you leave."); } };

function render() {
  const rt = route();
  document.querySelectorAll(".nav a").forEach(a => a.setAttribute("aria-current", String(a.dataset.r === rt)));
  app.innerHTML = rt === "analyze" ? analyzeView(ui) : rt === "hash" ? hashView(ui) : rt === "passwords" ? passwordsView(S, ui) : rt === "challenge" ? challengeView(S, ui) : rt === "learn" ? learnView() : ciphersView(ui);
  if (rt === "ciphers") updateCipher(); else if (rt === "analyze") updateAnalysis(); else if (rt === "hash") updateHash(); else if (rt === "passwords") { if (!ui.pwOut) newPassword(); else showPassword(); if (!ui.ppOut) newPassphrase(); else showPassphrase(); showTest(); }
}
function updateCipher() {
  const c = findCipher(ui.cipher), out = $("#cout"), err = $("#cerr"); if (!out) return;
  try { ui.result = (ui.dir === "enc" ? c.enc : c.dec)(ui.text, ui.params); out.textContent = ui.result; err.textContent = ""; }
  catch (e) { ui.result = ""; out.textContent = ""; err.textContent = e.message; }
}
const updateAnalysis = () => { const r = $("#ares"); if (r) r.innerHTML = analysisResult(ui.atext); };
let hashToken = 0;
async function updateHash() {
  const box = $("#hres"); if (!box) return;
  const token = ++hashToken, text = ui.htext;
  const rows = await Promise.all(HASHES.map(async a => [a, await digest(a, text).catch(() => "Not available in this browser")]));
  if (token !== hashToken || !$("#hres")) return;
  box.innerHTML = rows.map(([a, h]) => `<div class="hash"><b>${a}</b><code data-hash="${h}">${h}</code><button class="btn sm" data-act="copyhash" data-v="${h}">Copy</button></div>`).join("");
  ui.hashes = rows.map(r => r[1]); compareHash();
}
function compareHash() {
  const el = $("#hcmp"), out = $("#hmatch"); if (!el || !out) return;
  const v = el.value.trim();
  if (!v) { out.textContent = ""; out.className = "muted"; return; }
  const i = (ui.hashes || []).findIndex(h => sameHash(h, v));
  out.textContent = i >= 0 ? `Match. This is the ${HASHES[i]} hash of your text.` : "No match with any of the hashes above.";
  out.className = i >= 0 ? "good" : "msg";
}
function newPassword() { try { ui.pwOut = generatePassword(S.settings); } catch (e) { ui.pwOut = ""; toast(e.message); } showPassword(); }
function showPassword() { const o = $("#pwout"); if (o) { o.textContent = ui.pwOut; $("#pwmeter").innerHTML = ui.pwOut ? meter(strength(ui.pwOut)) : ""; } }
function newPassphrase() { ui.ppOut = passphrase(S.settings.words); showPassphrase(); }
function showPassphrase() { const o = $("#ppout"); if (o) { o.textContent = ui.ppOut; $("#ppbits").textContent = `${S.settings.words} words from a list of ${WORDLIST.length} give about ${Math.round(passphraseBits(S.settings.words))} bits.`; } }
function showTest() { const t = $("#ptest"); if (t) $("#tmeter").innerHTML = meter(strength(t.value)); }
function newChallenge(daily) {
  const day = dayNum();
  ui.daily = daily; ui.level = daily ? ["easy", "medium", "hard"][day % 3] : ui.level;
  ui.ch = makeChallenge(ui.level, daily ? mulberry32(dailySeed(day)) : Math.random);
  Object.assign(ui, {hints: 0, answer: "", status: "", solved: false}); render();
}
addEventListener("hashchange", render);

app.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  if (a === "dir") { ui.dir = v; render(); }
  else if (a === "copyout") copyText(ui.result || "");
  else if (a === "reuse") { if (ui.result) { ui.text = ui.result; render(); } }
  else if (a === "toanalyze") { ui.atext = ui.result || ui.text; location.hash = "#/analyze"; }
  else if (a === "sample") { ui.atext = SAMPLE_CODE; render(); }
  else if (a === "copyhash") copyText(v);
  else if (a === "genpw") newPassword();
  else if (a === "copypw") copyText(ui.pwOut);
  else if (a === "genpp") newPassphrase();
  else if (a === "copypp") copyText(ui.ppOut);
  else if (a === "newch") newChallenge(false);
  else if (a === "dailych") newChallenge(true);
  else if (a === "hint") { ui.hints = Math.min(3, ui.hints + 1); render(); }
  else if (a === "toanalyzech") { ui.atext = ui.ch.cipher; location.hash = "#/analyze"; }
  else if (a === "check") {
    const ans = $("#chans").value; ui.answer = ans;
    if (checkAnswer(ui.ch, ans)) { ui.solved = true; ui.status = `Correct! It was a ${ui.ch.type} cipher.` + (ui.hints ? " (Hints used, so your no-hint streak restarts.)" : ""); recordSolve(S, ui.ch.level, ui.hints); if (ui.daily) S.daily[dayNum()] = true; persist(); }
    else ui.status = "Not quite. Check each word, then try a hint if you are stuck.";
    render();
  } else if (a === "giveup") { ui.solved = true; ui.status = `The answer was: ${ui.ch.plain} (${ui.ch.type})`; recordFail(S); persist(); render(); }
});
app.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset.p) { ui.params[t.dataset.p] = t.value; updateCipher(); }
  else if (t.id === "cin") { ui.text = t.value; updateCipher(); }
  else if (t.id === "ain") { ui.atext = t.value; updateAnalysis(); }
  else if (t.id === "hin") { ui.htext = t.value; updateHash(); }
  else if (t.id === "hcmp") compareHash();
  else if (t.id === "ptest") showTest();
  else if (t.id === "plen") { S.settings.length = +t.value; $("#plenv").textContent = t.value; persist(); newPassword(); }
  else if (t.id === "pwords") { S.settings.words = +t.value; $("#pwv").textContent = t.value; persist(); newPassphrase(); }
  else if (t.id === "chans") ui.answer = t.value;
});
app.addEventListener("change", e => {
  const t = e.target, s = S.settings, map = {plower: "lower", pupper: "upper", pdigits: "digits", psymbols: "symbols", pamb: "ambiguous"};
  if (t.id === "cipher") { ui.cipher = t.value; s.cipher = t.value; persist(); render(); }
  else if (map[t.id]) { s[map[t.id]] = t.checked; persist(); newPassword(); }
  else if (t.id === "lvl") ui.level = t.value;
});
try { const t = localStorage.getItem("cipher:theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* ignore */ }
$("#tg").addEventListener("click", () => {
  const el = document.documentElement, dark = el.dataset.theme === "dark" || (!el.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches), n = dark ? "light" : "dark";
  el.dataset.theme = n; try { localStorage.setItem("cipher:theme", n); } catch (e) { /* ignore */ }
});
render();
