"use strict";
/* Letter frequency chart: bars are your text, the line marks typical English. */
function freqChart(text, w = 640, h = 220) {
  const f = frequencies(text);
  if (!f.total) return `<p class="muted">Type some text to see its letter frequencies.</p>`;
  const L = 34, R = 8, T = 12, B = 26, max = Math.max(14, Math.ceil(Math.max(...f.pct, ...ENGLISH) / 2) * 2), bw = (w - L - R) / 26;
  const Y = v => T + (1 - v / max) * (h - T - B);
  const grid = [0, .5, 1].map(k => `<line x1="${L}" x2="${w - R}" y1="${Y(max * k)}" y2="${Y(max * k)}" class="gl"/><text x="${L - 4}" y="${Y(max * k) + 4}" text-anchor="end">${Math.round(max * k)}%</text>`).join("");
  const bars = f.pct.map((v, i) => `<rect x="${L + i * bw + 2}" y="${Y(v)}" width="${bw - 4}" height="${Math.max(0, h - B - Y(v))}" rx="2" class="bar"><title>${ALPHA[i]}: ${v.toFixed(1)}%</title></rect><text x="${L + i * bw + bw / 2}" y="${h - 8}" text-anchor="middle">${ALPHA[i]}</text>`).join("");
  const eng = ENGLISH.map((v, i) => `<line x1="${L + i * bw + 1}" x2="${L + (i + 1) * bw - 1}" y1="${Y(v)}" y2="${Y(v)}" class="eng"/>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="Letter frequency chart">${grid}${bars}${eng}</svg><p class="legend"><span class="sq bar"></span> your text <span class="sq eng"></span> typical English</p>`;
}
