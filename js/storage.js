"use strict";
/* Saves your challenge score and settings in the browser. */
const KEY = "cipher:v1";
let memory = null;
const blank = () => ({solved: {easy: 0, medium: 0, hard: 0}, streak: {current: 0, best: 0}, daily: {}, settings: {cipher: "caesar", length: 16, lower: true, upper: true, digits: true, symbols: true, ambiguous: false, words: 5}});
function load() {
  try { const t = localStorage.getItem(KEY); if (t) { const s = JSON.parse(t), b = blank(); return {...b, ...s, solved: {...b.solved, ...s.solved}, settings: {...b.settings, ...s.settings}}; } } catch (e) { /* ignore */ }
  return memory || blank();
}
function save(s) { memory = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
function recordSolve(S, level, usedHints) {
  S.solved[level] = (S.solved[level] || 0) + 1;
  if (usedHints === 0) { S.streak.current++; S.streak.best = Math.max(S.streak.best, S.streak.current); } else S.streak.current = 0;
}
const recordFail = S => { S.streak.current = 0; };
function importJSON(text) {
  const s = JSON.parse(text);
  if (!s || typeof s.solved !== "object" || !s.streak) throw new Error("This file is not a Cipher Lab backup.");
  const b = blank(); return {...b, ...s, solved: {...b.solved, ...s.solved}, settings: {...b.settings, ...s.settings}};
}
const exportJSON = s => JSON.stringify(s, null, 2);
