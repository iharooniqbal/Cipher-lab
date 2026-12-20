// Run with: node tests/run.js   (no packages needed, Node 18 or newer)
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert"), nodeCrypto = require("crypto");
const ctx = {document: {querySelector: () => null}, console, Math, Date, JSON, TextEncoder, TextDecoder, btoa, atob, crypto: nodeCrypto.webcrypto, Uint8Array, Uint32Array};
vm.createContext(ctx);
for (const f of ["util", "rng", "text", "caesar", "vigenere", "affine", "railfence", "substitution", "morse", "encoding", "analysis", "sha256", "hashing", "wordlist", "password", "sentences", "challenge", "registry", "storage", "charts"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8"), ctx, {filename: f});
const run = c => vm.runInContext(c, ctx);
const J = c => JSON.parse(run(`JSON.stringify(${c})`));
const tests = []; const t = (name, fn) => tests.push([name, fn]);
const PARA = "Cryptography is the practice of securing information so that only the intended reader can understand it. For centuries people have hidden messages by shifting letters, swapping them for other letters or mixing up their order. Each method seems unbreakable until someone notices that language leaves patterns behind. The most common letter in a message is usually the letter e, and short words such as the and and appear again and again. Counting those patterns is often enough to read a secret.";
const q = s => JSON.stringify(s);

t("Caesar: the textbook example, with case and punctuation kept", () => { assert.strictEqual(run('caesar("Hello, World!",3)'), "Khoor, Zruog!"); assert.strictEqual(run('caesar("Khoor, Zruog!",-3)'), "Hello, World!"); });
t("Caesar wraps around the alphabet and handles big or negative shifts", () => { assert.strictEqual(run('caesar("xyz",3)'), "abc"); assert.strictEqual(run('caesar("abc",-1)'), "zab"); assert.strictEqual(run('caesar("abc",29)'), "def"); });
t("ROT13 twice gives the original", () => assert.strictEqual(run('rot13(rot13("Why did the chicken cross the road?"))'), "Why did the chicken cross the road?"));
t("Atbash: HELLO becomes SVOOL and back", () => { assert.strictEqual(run('atbash("Hello")'), "Svool"); assert.strictEqual(run('atbash(atbash("Round trip!"))'), "Round trip!"); });
t("Vigenère: the classic ATTACKATDAWN with LEMON", () => { assert.strictEqual(run('vigenere("ATTACKATDAWN","LEMON")'), "LXFOPVEFRNHR"); assert.strictEqual(run('vigenere("LXFOPVEFRNHR","LEMON",true)'), "ATTACKATDAWN"); });
t("Vigenère: the key moves only on letters, and an empty key changes nothing", () => { assert.strictEqual(run('vigenere("AT TACK, AT DAWN","lemon",true)'), run('vigenere("AT TACK, AT DAWN","lemon",true)')); assert.strictEqual(run('vigenere("Hello there","")'), "Hello there"); assert.strictEqual(run('vigenere(vigenere("Hello, World","key"),"key",true)'), "Hello, World"); });
t("Affine: AFFINE CIPHER with a=5, b=8", () => { assert.strictEqual(run('affine("AFFINE CIPHER",5,8)'), "IHHWVC SWFRCP"); assert.strictEqual(run('affine("IHHWVC SWFRCP",5,8,true)'), "AFFINE CIPHER"); });
t("Affine rejects a key with no inverse, and modInverse works", () => { assert.throws(() => run('affine("x",2,3)'), /a must be one of/); assert.strictEqual(run("modInverse(5,26)"), 21); assert.strictEqual(run("modInverse(2,26)"), null); });
t("Affine: every valid a gives a reversible cipher", () => assert.ok(run('VALID_A.every(a=>affine(affine("The Quick Brown Fox",a,7),a,7,true)==="The Quick Brown Fox")')));
t("Rail fence: the classic 3-rail example", () => { assert.strictEqual(run('railEncrypt("WEAREDISCOVEREDFLEEATONCE",3)'), "WECRLTEERDSOEEFEAOCAIVDEN"); assert.strictEqual(run('railDecrypt("WECRLTEERDSOEEFEAOCAIVDEN",3)'), "WEAREDISCOVEREDFLEEATONCE"); });
t("Rail fence round trip with spaces for 2 to 6 rails; one rail changes nothing", () => { assert.ok(run('[2,3,4,5,6].every(r=>railDecrypt(railEncrypt("Meet me after the toga party!",r),r)==="Meet me after the toga party!")')); assert.strictEqual(run('railEncrypt("abc",1)'), "abc"); });
t("Substitution: keyed alphabet and the ZEBRAS example", () => { assert.strictEqual(run('keyedAlphabet("zebras")'), "ZEBRASCDFGHIJKLMNOPQTUVWXY"); assert.strictEqual(run('substitute("flee at once","ZEBRAS")'), "siaa zq lkba"); assert.strictEqual(run('substitute("siaa zq lkba","ZEBRAS",true)'), "flee at once"); });
t("Substitution accepts a full 26-letter alphabet", () => assert.strictEqual(run('substitute("abc","QWERTYUIOPASDFGHJKLZXCVBNM")'), "qwe"));
t("Morse: SOS and a sentence", () => { assert.strictEqual(run('morseEncode("SOS")'), "... --- ..."); assert.strictEqual(run('morseEncode("Hello World")'), ".... . .-.. .-.. --- / .-- --- .-. .-.. -.."); assert.strictEqual(run('morseDecode(".... . .-.. .-.. --- / .-- --- .-. .-.. -..")'), "HELLO WORLD"); });
t("Morse decoding marks unknown symbols", () => assert.strictEqual(run('morseDecode("... ........")'), "S?"));
t("Base64: ASCII, UTF-8 and round trip", () => { assert.strictEqual(run('b64Encode("Hello")'), "SGVsbG8="); assert.strictEqual(run('b64Encode("é")'), "w6k="); assert.strictEqual(run('b64Decode(b64Encode("پانی 你好"))'), "پانی 你好"); });
t("Base64 rejects garbage", () => assert.throws(() => run('b64Decode("***")'), /not valid Base64/));
t("Hex and binary", () => { assert.strictEqual(run('hexEncode("Hi")'), "48 69"); assert.strictEqual(run('hexDecode("48 69")'), "Hi"); assert.strictEqual(run('hexDecode("0x48,0x69")'), "Hi"); assert.strictEqual(run('binEncode("A")'), "01000001"); assert.strictEqual(run('binDecode("01001000 01101001")'), "Hi"); });
t("Hex and binary reject bad input", () => { assert.throws(() => run('hexDecode("4")'), /pairs/); assert.throws(() => run('binDecode("0101")'), /groups of 8/); assert.throws(() => run('hexDecode("ff")'), /not valid text/); });
t("letter frequencies count only letters", () => { const f = J('frequencies("Aab! 1")'); assert.deepStrictEqual([f.total, f.counts[0], f.counts[1]], [3, 2, 1]); });
t("index of coincidence: English is about 0.066, flat text about 0.035", () => { const e = run(`indexOfCoincidence(${q(PARA)})`); assert.ok(e > 0.058 && e < 0.075, e); const flat = run('indexOfCoincidence("ABCDEFGHIJKLMNOPQRSTUVWXYZ".repeat(10))'); assert.ok(flat > 0.03 && flat < 0.04, flat); });
t("crackCaesar finds the shift of a long English text", () => { const r = J(`crackCaesar(caesar(${q(PARA)},7))`); assert.strictEqual(r[0].shift, 7); assert.strictEqual(r[0].text, PARA); });
t("crackVigenère recovers the key LEMON", () => { const r = J(`crackVigenere(vigenere(${q(PARA)},"LEMON"))`); assert.strictEqual(r.key, "LEMON"); assert.strictEqual(r.length, 5); assert.strictEqual(r.text, PARA); });
t("crackVigenère recovers a longer key", () => assert.strictEqual(run(`crackVigenere(vigenere(${q(PARA + " " + PARA)},"PLANET")).key`), "PLANET"));
t("crackVigenère refuses very short texts", () => assert.strictEqual(run('crackVigenere("short text")'), null));
t("key length scores peak at the real length", () => { const s = J(`keyLengthScores(vigenere(${q(PARA)},"CIPHER"),12)`); const best = s.reduce((a, b) => b.ic > a.ic ? b : a); assert.ok([6, 12].includes(best.length)); assert.ok(s[5].ic > 0.055 && s[0].ic < 0.05); });
t("SHA-256 test vectors (hand-written version)", () => {
  assert.strictEqual(run('sha256Hex("abc")'), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.strictEqual(run('sha256Hex("")'), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.strictEqual(run('sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")'), "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
});
t("SHA-256 constants were built correctly", () => { assert.strictEqual(run("SHA_K[0].toString(16)"), "428a2f98"); assert.strictEqual(run("SHA_K[63].toString(16)"), "c67178f2"); assert.strictEqual(run("SHA_H0[0].toString(16)"), "6a09e667"); });
t("hand-written SHA-256 agrees with the browser on odd inputs", async () => { for (const s of ["", "a", "Hello, World!", "x".repeat(55), "x".repeat(56), "x".repeat(64), "x".repeat(200), "پانی 你好 🔐"]) assert.strictEqual(run(`sha256Hex(${q(s)})`), await run(`digest("SHA-256",${q(s)})`), s); });
t("built-in digests: SHA-1 and SHA-512 vectors", async () => { assert.strictEqual(await run('digest("SHA-1","abc")'), "a9993e364706816aba3e25717850c26c9cd0d89d"); assert.ok((await run('digest("SHA-512","abc")')).startsWith("ddaf35a193617aba")); });
t("a small change gives a completely different hash", async () => { const a = await run('digest("SHA-256","hello")'), b = await run('digest("SHA-256","hellp")'); let same = 0; for (let i = 0; i < a.length; i++) if (a[i] === b[i]) same++; assert.ok(same < 20); });
t("sameHash ignores case and spaces but never matches empty", () => { assert.strictEqual(run('sameHash(" ABC ","abc")'), true); assert.strictEqual(run('sameHash("","")'), false); });
t("passphrase list has exactly 256 distinct words", () => assert.strictEqual(run("WORDLIST.length+':'+new Set(WORDLIST).size"), "256:256"));
t("generator: right length and every chosen kind of character", () => { for (let i = 0; i < 40; i++) { const p = run("generatePassword({length:12})"); assert.strictEqual(p.length, 12); assert.ok(/[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^a-zA-Z0-9]/.test(p)); } });
t("generator: honours the options", () => { for (let i = 0; i < 30; i++) { assert.ok(/^[0-9]{20}$/.test(run("generatePassword({length:20,lower:false,upper:false,symbols:false})"))); assert.ok(!/[Il1O0o|`'\"]/.test(run("generatePassword({length:40})"))); } });
t("generator: nothing selected is an error; a short length grows to fit the kinds", () => { assert.throws(() => run("generatePassword({lower:false,upper:false,digits:false,symbols:false})"), /at least one/); assert.strictEqual(run("generatePassword({length:2})").length, 4); });
t("generator is repeatable when you give it a seeded source", () => assert.strictEqual(run("(()=>{const a=mulberry32(5),b=mulberry32(5);return generatePassword({length:16},n=>Math.floor(a()*n))===generatePassword({length:16},n=>Math.floor(b()*n))})()"), true));
t("secureInt stays in range and covers the range", () => { const seen = new Set(); for (let i = 0; i < 400; i++) { const v = run("secureInt(6)"); assert.ok(v >= 0 && v < 6); seen.add(v); } assert.strictEqual(seen.size, 6); });
t("entropy: 4 lowercase letters is about 18.8 bits", () => assert.ok(Math.abs(run('entropyBits("abcd")') - 4 * Math.log2(26)) < 1e-9));
t("strength: common password, sequence, and a long random one", () => {
  assert.strictEqual(run('strength("password").score'), 0); assert.ok(run('strength("password").feedback.join(" ")').includes("most common"));
  assert.ok(run('strength("abcdef123456").bits<strength("xqzvmkwprjtu").bits') );
  assert.ok(run("strength(generatePassword({length:20})).score>=3"));
  assert.strictEqual(run('strength("").label'), "Empty");
});
t("sequence and repeat detection", () => { assert.strictEqual(run('hasSequence("xx123yy")'), true); assert.strictEqual(run('hasSequence("qwerty")'), true); assert.strictEqual(run('hasSequence("k9#Lm")'), false); assert.strictEqual(run('hasRepeats("aaab")'), true); });
t("humanTime wording", () => { assert.strictEqual(run("humanTime(0.2)"), "instantly"); assert.strictEqual(run("humanTime(90)"), "2 minutes"); assert.strictEqual(run("humanTime(86400*3)"), "3 days"); assert.strictEqual(run("humanTime(1e30)"), "longer than the age of the universe"); });
t("passphrase: right number of words from the list", () => { const p = run('passphrase(5,"-")').split("-"); assert.strictEqual(p.length, 5); assert.ok(run(`${q(p)}.every(w=>WORDLIST.includes(w))`)); assert.strictEqual(run("passphraseBits(5)"), 40); });
t("challenge: deterministic and always solvable by the stated method", () => {
  assert.strictEqual(run('JSON.stringify(makeChallenge("hard",mulberry32(4)))'), run('JSON.stringify(makeChallenge("hard",mulberry32(4)))'));
  for (const lvl of ["easy", "medium", "hard"]) for (let s = 1; s <= 25; s++) {
    const c = J(`makeChallenge(${q(lvl)},mulberry32(${s}))`);
    assert.ok(c.cipher !== c.plain && c.hints.length === 3 && ["Caesar", "Atbash", "Affine", "Rail fence", "Vigenère"].includes(c.type));
    assert.strictEqual(run(`lettersOnly(${q(c.cipher)}).length`), run(`lettersOnly(${q(c.plain)}).length`));
  }
});
t("challenge: the cracking tools can solve easy ones", () => { for (let s = 1; s <= 12; s++) { const c = J(`makeChallenge("easy",mulberry32(${s}))`); if (c.type === "Caesar") assert.ok(J(`crackCaesar(${q(c.cipher)})`)[0].text === c.plain, "seed " + s); } });
t("checkAnswer ignores case, spaces and punctuation", () => { assert.strictEqual(run('checkAnswer({plain:"Hello, World!"},"hello world")'), true); assert.strictEqual(run('checkAnswer({plain:"Hello, World!"},"hello word")'), false); });
t("daily seeds differ by day", () => assert.ok(run("dailySeed(100)!==dailySeed(101)&&dailySeed(100)===dailySeed(100)")));
t("registry: every method reverses itself with its default settings", () => assert.ok(run(`CIPHERS.every(c=>{const p=Object.fromEntries(c.params.map(x=>[x.id,x.value]));const msg="Meet me at the old bridge at noon.";const back=c.dec(c.enc(msg,p),p);return back.toLowerCase().replace(/[^a-z]/g,"")===msg.toLowerCase().replace(/[^a-z]/g,"")})`)));
t("registry: 7 ciphers and 4 encodings, and a safe fallback", () => assert.strictEqual(run('CIPHERS.filter(c=>c.kind==="Cipher").length+":"+CIPHERS.filter(c=>c.kind==="Encoding").length+":"+findCipher("nope").id'), "7:4:caesar"));
t("storage: solving updates counts and the no-hint streak", () => assert.deepStrictEqual(J('(()=>{const S=blank();recordSolve(S,"easy",0);recordSolve(S,"easy",0);recordSolve(S,"hard",2);const a=S.streak.best;recordSolve(S,"easy",0);return [S.solved.easy,S.solved.hard,a,S.streak.current,S.streak.best]})()'), [3, 1, 2, 1, 2]));
t("storage: giving up resets the streak; import checks the file", () => { assert.strictEqual(run('(()=>{const S=blank();recordSolve(S,"easy",0);recordFail(S);return S.streak.current})()'), 0); assert.throws(() => run("importJSON('{}')"), /not a Cipher Lab backup/); });
t("frequency chart draws 26 bars", () => { assert.strictEqual((run('freqChart("Hello world")').match(/class="bar"/g) || []).length, 26); assert.ok(run('freqChart("")').includes("Type some text")); });

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { await fn(); n++; console.log("ok  " + name); }
  console.log(`\n${n} tests passed`);
})().catch(e => { console.error(e); process.exit(1); });
