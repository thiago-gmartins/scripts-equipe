// Salva o trabalho na subpasta "Sistema Conta Vinculada", dentro da pasta da SGCV. Um arquivo por pedido, retenção e contrato.
const Guarda = (() => {
  const SUB = 'Sistema Conta Vinculada', G = { sub: SUB, trab: null, antiga: null, dir: null, nome: '', pend: null, lidos: new Map(), erro: '', quando: null, conflitos: [] }, RX = /^cv-[\w.-]+\.json$/;
  const idb = f => new Promise((ok, no) => { const r = indexedDB.open('conta-vinculada', 1); r.onupgradeneeded = () => r.result.createObjectStore('pasta'); r.onerror = () => no(r.error); r.onsuccess = () => { try { const t = r.result.transaction('pasta', 'readwrite'), q = f(t.objectStore('pasta')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = t.onabort = () => no(t.error); } catch (e) { r.result.close(); no(e); } }; });
  G.raiz = () => G.dir;
  G.pode = () => typeof window.showDirectoryPicker === 'function';
  // Só a referência da pasta fica no navegador; nenhum dado de trabalhador.
  G.lembra = async () => { try { const v = await idb(s => s.get('h')); if (v) G.antiga = v; const h = await idb(s => s.get('raiz')); if (h) { G.pend = h; return 'pedir'; } } catch {} return null; };
  G.conecta = async nova => { const h = !nova && G.pend || await window.showDirectoryPicker({ id: 'conta-vinculada', mode: 'readwrite' }); if (await h.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new Error('permissão negada'); G.dir = h; G.nome = h.name; G.pend = null; G.trab = null; G.erro = ''; G.lidos.clear(); G.conflitos = []; try { await idb(s => s.put(h, 'raiz')); } catch {} };
  const trab = async criar => { if (!G.trab) try { G.trab = await Freio.um(() => G.dir.getDirectoryHandle(SUB, { create: criar }), true); } catch (e) { if (criar || e.name !== 'NotFoundError') throw e; } return G.trab; };
  // versão 1.0.0 gravava direto na pasta escolhida: traz esses arquivos
  G.traz = async () => { const h = G.antiga, o = []; if (await h.requestPermission({ mode: 'read' }) !== 'granted') throw new Error('permissão negada'); for await (const [n, a] of h.entries()) if (a.kind === 'file' && RX.test(n)) try { o.push([n, JSON.parse(await (await a.getFile()).text())]); } catch {} G.antiga = null; await idb(s => s.delete('h')); return o; };
  // Lê o que é novo ou mudou desde a última leitura. "pula" são arquivos com mudança local ainda não gravada.
  G.carrega = async (pula = new Set()) => { const o = [], vistos = new Set(), ruins = [], d = await trab(false); if (!d) return { novos: [], sumiu: [], ruins }; const L = await Freio.um(async () => { const l = []; for await (const [n, h] of d.entries()) { if (h.kind === 'file' && RX.test(n)) l.push([n, h]); if (l.length >= 1500) break; } return l; }, true); for (const [n, h] of L) { vistos.add(n); const f = await Freio.um(() => h.getFile(), true), a = G.lidos.get(n); if (a && a.mt === f.lastModified || pula.has(n)) continue; const t = await f.text(); try { o.push([n, JSON.parse(t)]); G.lidos.set(n, { mt: f.lastModified, t }); } catch { ruins.push(n); } }
    const sumiu = [...G.lidos.keys()].filter(n => !vistos.has(n)); for (const n of sumiu) G.lidos.delete(n); return { novos: o, sumiu, ruins }; };
  G.mudou = U => [...U].filter(([n, t]) => G.lidos.get(n)?.t !== t).map(x => x[0]);
  async function grava1(n, t, forca) { const dir = await trab(true); let h; try { h = await Freio.um(() => dir.getFileHandle(n), true); } catch (e) { if (e.name !== 'NotFoundError') throw e; } const a = G.lidos.get(n);
    if (h && !forca) { const f = await Freio.um(() => h.getFile(), true); if (!a || a.mt !== f.lastModified) { if (await f.text() !== (a?.t ?? null)) return false; } }
    h ??= await Freio.um(() => dir.getFileHandle(n, { create: true }), true); await Freio.um(async () => { const w = await h.createWritable(); await w.write(t); await w.close(); }, true); G.lidos.set(n, { mt: (await Freio.um(() => h.getFile(), true)).lastModified, t }); return true; }
  let fila = Promise.resolve();
  G.grava = (U, forca) => fila = fila.then(async () => { if (!G.dir) return; try { const c = []; for (const n of G.mudou(U)) if (!await grava1(n, U.get(n), forca?.includes(n))) c.push(n); G.conflitos = c; G.erro = ''; G.quando = new Date(); } catch (e) { G.erro = e.name === 'NotAllowedError' ? 'sem permissão para gravar na pasta' : e.message || 'falha ao gravar'; } });
  // Excluir guarda uma cópia na subpasta "excluidos".
  G.exclui = n => fila = fila.then(async () => { if (!G.dir || !G.lidos.has(n)) return; const d = await G.trab.getDirectoryHandle('excluidos', { create: true }), h = await d.getFileHandle(n.replace('.json', '-' + Date.now() + '.json'), { create: true }), w = await h.createWritable(); await w.write(G.lidos.get(n).t); await w.close(); await G.trab.removeEntry(n); G.lidos.delete(n); });
  return G;
})();
