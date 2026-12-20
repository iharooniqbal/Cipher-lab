"use strict";
/* Hash functions from the browser's built-in crypto. SHA-256 also has the hand-written version above as a fallback. */
const HASHES = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
async function digest(algo, text) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  if (algo === "SHA-256") return sha256Hex(text);
  throw new Error("Needs a secure browser context");
}
const sameHash = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim() !== "";
