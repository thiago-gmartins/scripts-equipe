// Segundo leitor (PP-OCRv6 pequeno, ONNX Runtime Web). Só entra nas páginas em que o primeiro não fechou a conta.
let det, rec, dic, B = '';
const prepara = (() => { let p; return b => p ??= (async () => {
  B = b; importScripts(B + 'ort.wasm.min.js'); ort.env.wasm.wasmPaths = B; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(2, navigator.hardwareConcurrency || 1) : 1; ort.env.logLevel = 'error';
  const op = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }, pega = async f => { const r = await fetch(B + f); if (!r.ok) throw Error('Modelo de leitura não carregou.'); return new Uint8Array(await r.arrayBuffer()); };
  det = await ort.InferenceSession.create(await pega('ocr3-det.onnx'), op); rec = await ort.InferenceSession.create(await pega('ocr3-rec.onnx'), op);
  dic = ['', ...(await (await fetch(B + 'ocr3-letras.txt')).text()).split('\n'), ' '];
})().catch(e => { p = null; throw e; }); })();
const tela = (w, h) => new OffscreenCanvas(w, h);
function tensor(c, w, h) { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 127.5 - 1; a[i] = v; a[n + i] = v; a[2 * n + i] = v; } return a; }
// Caixas de texto: componentes ligados no mapa do detector, com a inclinação da linha estimada pelos próprios pontos.
function caixas(m, w, h) {
  const b = new Uint8Array(w * h), vis = new Uint8Array(w * h), O = [], P = new Int32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (m[i] > .3) { b[i] = 1; if (x + 1 < w) b[i + 1] = 1; if (y + 1 < h) { b[i + w] = 1; if (x + 1 < w) b[i + w + 1] = 1; } } }
  for (let s = 0; s < w * h; s++) {
    if (!b[s] || vis[s]) continue; let n = 0, k = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, S = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; P[n++] = s; vis[s] = 1;
    while (k < n) { const i = P[k++], x = i % w, y = (i - x) / w; S += m[i]; sx += x; sy += y; sxx += x * x; sxy += x * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x && b[i - 1] && !vis[i - 1]) { vis[i - 1] = 1; P[n++] = i - 1; } if (x < w - 1 && b[i + 1] && !vis[i + 1]) { vis[i + 1] = 1; P[n++] = i + 1; } if (y && b[i - w] && !vis[i - w]) { vis[i - w] = 1; P[n++] = i - w; } if (y < h - 1 && b[i + w] && !vis[i + w]) { vis[i + w] = 1; P[n++] = i + w; } }
    if (n < 12 || S / n < .4) continue; const mx = sx / n, my = sy / n, vx = sxx / n - mx * mx, a = vx > 60 && (x1 - x0) > 3 * (y1 - y0) ? Math.max(-.12, Math.min(.12, (sxy / n - mx * my) / vx)) : 0; let u = 1e9, d = -1e9; for (let q = 0; q < n; q++) { const x = P[q] % w, y = (P[q] - x) / w - a * (x - mx); if (y < u) u = y; if (y > d) d = y; }
    const L = x1 - x0 + 1, A = d - u + 1; if (L < 4 || A < 3) continue; const f = L * A * 1.6 / (2 * (L + A)); O.push({ x: x0 - f, w: L + 2 * f, cy: (u + d) / 2 + a * ((x0 + x1) / 2 - mx), h: A + 2 * f, a });
  }
  return O;
}
async function le(bmp) {
  const W0 = bmp.width, H0 = bmp.height, es = Math.min(1, 1760 / Math.max(W0, H0)), w = Math.max(32, Math.round(W0 * es / 32) * 32), h = Math.max(32, Math.round(H0 * es / 32) * 32), c = tela(w, h), g0 = c.getContext('2d', { willReadFrequently: true }); g0.imageSmoothingQuality = 'high'; g0.drawImage(bmp, 0, 0, w, h);
  const r = await det.run({ x: new ort.Tensor('float32', tensor(c, w, h), [1, 3, h, w]) }), C = caixas(Object.values(r)[0].data, w, h), fx = W0 / w, fy = H0 / h, T = [];
  for (const k of C) {
    const cw = k.w * fx, ch = k.h * fy, lw = Math.max(16, Math.ceil(48 * cw / ch)), t = tela(lw, 48), g = t.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, lw, 48); g.imageSmoothingQuality = 'high'; const e = 48 / ch; g.setTransform(e, 0, 0, e, lw / 2, 24); g.rotate(-Math.atan(k.a * fy / fx)); g.drawImage(bmp, -(k.x + k.w / 2) * fx, -k.cy * fy);
    T.push({ ...k, x: k.x * fx, w: cw, cy: k.cy * fy, h: ch, t, lw });
  }
  T.sort((a, b) => a.lw - b.lw); let conf = 0;
  for (let i = 0; i < T.length;) {
    const l = []; let mw = 0; while (i < T.length && l.length < 6 && (!l.length || T[i].lw < mw * 1.35 + 20)) { l.push(T[i]); mw = Math.max(mw, T[i].lw); i++; }
    mw = Math.min(3200, Math.ceil(mw / 8) * 8); const a = new Float32Array(l.length * 3 * 48 * mw); l.forEach((q, n) => { const lw = Math.min(q.lw, mw), z = tensor(q.t, lw, 48); for (let ch = 0; ch < 3; ch++) for (let y = 0; y < 48; y++) a.set(z.subarray((ch * 48 + y) * lw, (ch * 48 + y + 1) * lw), ((n * 3 + ch) * 48 + y) * mw); });
    const o = Object.values(await rec.run({ x: new ort.Tensor('float32', a, [l.length, 3, 48, mw]) }))[0], [, N, K] = o.dims, D = o.data;
    l.forEach((q, n) => { let s = '', ant = 0, p = 0, z = 0; for (let j = 0; j < N; j++) { const b = (n * N + j) * K; let m = 0, v = -1; for (let k = 0; k < K; k++) if (D[b + k] > v) { v = D[b + k]; m = k; } if (m && m !== ant) { s += dic[m] ?? ''; p += v; z++; } ant = m; } q.s = s.trim(); q.c = z ? p / z : 0; conf += q.c; q.t = null; });
  }
  const L = []; for (const q of T.filter(q => q.s && q.c > .5).sort((a, b) => a.cy - b.cy)) { const y = q.cy - q.a * q.x, u = L.at(-1); if (u && Math.abs(u.y - y) < Math.min(q.h, u.h) * .5) { u.q.push(q); u.y = (u.y * (u.q.length - 1) + y) / u.q.length; } else L.push({ y, h: q.h, q: [q] }); }
  return { texto: L.map(l => l.q.sort((a, b) => a.x - b.x).map(q => q.s).join('  ')).join('\n'), confianca: T.length ? Math.round(100 * conf / T.length) : 0, caixas: T.length };
}
onmessage = async ({ data: d }) => { try { await prepara(d.base); if (d.bmp) { const r = await le(d.bmp); d.bmp.close(); postMessage({ id: d.id, ...r }); } else postMessage({ id: d.id, pronto: true }); } catch (e) { postMessage({ id: d.id, erro: e.message || String(e) }); } };
