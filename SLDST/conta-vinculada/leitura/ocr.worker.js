// Leitor de páginas digitalizadas (PP-OCRv6, com ONNX Runtime Web), em dois níveis: o rápido lê tudo; o cuidadoso só entra onde a conta não fechou.
// O reconhecedor foi reduzido ao alfabeto latino, números e sinais: menos conta e nenhuma troca por letra de outro alfabeto.
const S = {}; let dic, B = '', ini;
const pega = async f => { const r = await fetch(B + f); if (!r.ok) throw Error('O leitor de páginas não carregou.'); return r; };
const prepara = b => ini ??= (async () => { B = b; importScripts(B + 'ort.wasm.min.js'); ort.env.wasm.wasmPaths = B; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; dic = await (await pega('ocr3-letras.json')).json(); })().catch(e => { ini = null; throw e; });
const modelo = f => S[f] ??= (async () => ort.InferenceSession.create(new Uint8Array(await (await pega(f)).arrayBuffer()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }))().catch(e => { delete S[f]; throw e; });
const tela = (w, h) => new OffscreenCanvas(w, h);
function tensor(c, w, h) { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 127.5 - 1; a[i] = v; a[n + i] = v; a[2 * n + i] = v; } return a; }
// Caixas de texto: componentes ligados no mapa do detector. A inclinação é a da página inteira (mediana das linhas compridas), para as colunas continuarem alinhadas.
function caixas(m, w, h) {
  const b = new Uint8Array(w * h), vis = new Uint8Array(w * h), C = [], P = new Int32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (m[i] > .3) { b[i] = 1; if (x + 1 < w) b[i + 1] = 1; if (y + 1 < h) { b[i + w] = 1; if (x + 1 < w) b[i + w + 1] = 1; } } }
  let q0 = 0; for (let s = 0; s < w * h; s++) {
    if (!b[s] || vis[s]) continue; let n = q0, k = q0, x0 = w, x1 = 0, y0 = h, y1 = 0, S = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; P[n++] = s; vis[s] = 1;
    while (k < n) { const i = P[k++], x = i % w, y = (i - x) / w; S += m[i]; sx += x; sy += y; sxx += x * x; sxy += x * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x && b[i - 1] && !vis[i - 1]) { vis[i - 1] = 1; P[n++] = i - 1; } if (x < w - 1 && b[i + 1] && !vis[i + 1]) { vis[i + 1] = 1; P[n++] = i + 1; } if (y && b[i - w] && !vis[i - w]) { vis[i - w] = 1; P[n++] = i - w; } if (y < h - 1 && b[i + w] && !vis[i + w]) { vis[i + w] = 1; P[n++] = i + w; } }
    const N = n - q0; if (N < 12 || S / N < .4) continue; const mx = sx / N, my = sy / N, vx = sxx / N - mx * mx, L = x1 - x0 + 1; C.push({ q: q0, n, x0, x1, mx, my, L, a: vx > 60 && L > 3 * (y1 - y0 + 1) ? Math.max(-.12, Math.min(.12, (sxy / N - mx * my) / vx)) : 0 }); q0 = n;
  }
  const lg = C.filter(c => c.L > w * .06 && c.a).sort((a, b) => a.a - b.a), tot = lg.reduce((t, c) => t + c.L, 0); let am = 0, ac = 0; for (const c of lg) { ac += c.L; if (ac >= tot / 2) { am = c.a; break; } } if (Math.abs(am) < .002) am = 0;
  return C.map(c => { const a = c.L > w * .06 && Math.abs(c.a - am) < .01 ? c.a : am; let u = 1e9, d = -1e9; for (let q = c.q; q < c.n; q++) { const x = P[q] % w, y = (P[q] - x) / w - a * (x - c.mx); if (y < u) u = y; if (y > d) d = y; } const A = d - u + 1; if (c.L < 4 || A < 3) return null; const f = c.L * A * 1.6 / (2 * (c.L + A)); return { x: c.x0 - f, w: c.L + 2 * f, cy: (u + d) / 2 + a * ((c.x0 + c.x1) / 2 - c.mx), h: A + 2 * f, a, am }; }).filter(Boolean);
}
// Na releitura (nível cuidadoso), as caixas já achadas são aproveitadas e só voltam ao reconhecedor as que têm número, rótulo de total ou leitura incerta.
const RELER = /\d|R ?[$S5]\b|BRUT|L.QUI|DEDU|TOTA|VALO/i;
async function le(bmp, forte, antes) {
  const t0 = performance.now(), W0 = bmp.width, H0 = bmp.height; let T, am = 0;
  if (antes?.C?.length) { const e = W0 / antes.W; am = antes.am; T = antes.C.map(([x, w, cy, h, a, s, c]) => ({ x: x * e, w: w * e, cy: cy * e, h: h * e, a, s, c, fica: c > .93 && !RELER.test(s) || c > .995 && !/\d[.,]\d|\d{2}/.test(s) })); }
  else {
    const det = await modelo(forte ? 'ocr3-det-p.onnx' : 'ocr3-det-r.onnx'), es = Math.min(1, 1760 / Math.max(W0, H0)), w = Math.max(32, Math.round(W0 * es / 32) * 32), h = Math.max(32, Math.round(H0 * es / 32) * 32), c = tela(w, h), g0 = c.getContext('2d', { willReadFrequently: true }); g0.imageSmoothingQuality = 'high'; g0.drawImage(bmp, 0, 0, w, h);
    const r = await det.run({ x: new ort.Tensor('float32', tensor(c, w, h), [1, 3, h, w]) }), fx = W0 / w, fy = H0 / h, C = caixas(Object.values(r)[0].data, w, h); am = (C[0]?.am || 0) * fy / fx; T = C.map(k => ({ x: k.x * fx, w: k.w * fx, cy: k.cy * fy, h: k.h * fy, a: k.a * fy / fx }));
  }
  const t1 = performance.now(), rec = await modelo(forte ? 'ocr3-rec-p.onnx' : 'ocr3-rec-r.onnx'), F = T.filter(k => !k.fica);
  for (const k of F) k.lw = Math.min(3200, Math.max(16, Math.ceil(48 * k.w / k.h)));
  F.sort((a, b) => a.lw - b.lw);
  for (let i = 0; i < F.length;) {
    const l = []; let mw = 0; while (i < F.length && l.length < 6 && (!l.length || F[i].lw < mw * 1.35 + 20)) { l.push(F[i]); mw = Math.max(mw, F[i].lw); i++; }
    mw = Math.ceil(mw / 8) * 8; const a = new Float32Array(l.length * 3 * 48 * mw);
    l.forEach((k, n) => { const t = tela(k.lw, 48), g = t.getContext('2d', { willReadFrequently: true }), e = 48 / k.h; g.fillStyle = '#fff'; g.fillRect(0, 0, k.lw, 48); g.imageSmoothingQuality = 'high'; g.setTransform(e, 0, 0, e, k.lw / 2, 24); g.rotate(-Math.atan(k.a)); g.drawImage(bmp, -(k.x + k.w / 2), -k.cy); const z = tensor(t, k.lw, 48); for (let ch = 0; ch < 3; ch++) for (let y = 0; y < 48; y++) a.set(z.subarray((ch * 48 + y) * k.lw, (ch * 48 + y + 1) * k.lw), ((n * 3 + ch) * 48 + y) * mw); });
    const o = Object.values(await rec.run({ x: new ort.Tensor('float32', a, [l.length, 3, 48, mw]) }))[0], [, N, K] = o.dims, D = o.data;
    l.forEach((q, n) => { let s = '', ant = 0, p = 0, z = 0; for (let j = 0; j < N; j++) { const b = (n * N + j) * K; let m = 0, v = -1; for (let k = 0; k < K; k++) if (D[b + k] > v) { v = D[b + k]; m = k; } if (m && m !== ant) { s += dic[m] ?? ''; p += v; z++; } ant = m; } s = s.trim(); const c = z ? p / z : 0; if (q.s === undefined || s && c > .5) { q.s = s; q.c = c; } });
  }
  const y0 = q => q.cy - am * (q.x + q.w / 2), B = T.filter(q => q.s && q.c > .5).sort((a, b) => a.cy - b.cy), L = []; for (const q of B) { const y = y0(q), u = L.at(-1); if (u && Math.abs(u.y - y) < Math.min(q.h, u.h) * .5) { u.q.push(q); u.y = (u.y * (u.q.length - 1) + y) / u.q.length; } else L.push({ y, h: q.h, q: [q] }); }
  const r1 = v => Math.round(v * 10) / 10;
  return { ms: [Math.round(t1 - t0), Math.round(performance.now() - t1)], lidas: F.length, P: B.map(q => [q.s, Math.round(q.x), Math.round(y0(q)), Math.round(q.w), Math.round(q.h * .6)]), volta: { W: W0, am, C: T.map(q => [r1(q.x), r1(q.w), r1(q.cy), r1(q.h), q.a, q.s, Math.round(q.c * 1e3) / 1e3]) },
    alta: T.length ? T.filter(q => q.h > q.w * 1.8).length / T.length : 0, texto: L.map(l => l.q.sort((a, b) => a.x - b.x).map(q => q.s).join('  ')).join('\n'), confianca: T.length ? Math.round(100 * T.reduce((t, q) => t + q.c, 0) / T.length) : 0, caixas: T.length };
}
onmessage = async ({ data: d }) => { try { await prepara(d.base); if (d.aquece) { await modelo('ocr3-det-r.onnx'); await modelo('ocr3-rec-r.onnx'); return; } const r = await le(d.bmp, d.forte, d.antes); d.bmp.close(); postMessage({ id: d.id, ...r }); } catch (e) { postMessage({ id: d.id, erro: e.message || String(e) }); } };
