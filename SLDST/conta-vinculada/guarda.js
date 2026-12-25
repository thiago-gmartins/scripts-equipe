// Salva o trabalho numa pasta escolhida pelo usuário (rede, Google Drive ou computador). Um arquivo por pedido, retenção e contrato.
const Guarda = (() => {
  const G = { dir: null, nome: '', pend: null, lidos: new Map(), erro: '', quando: null, conflitos: [] }, RX = /^cv-[\w.-]+\.json$/;
  const idb = f => new Promise((ok, no) => { const r = indexedDB.open('conta-vinculada', 1); r.onupgradeneeded = () => r.result.createObjectStore('pasta'); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('pasta', 'readwrite'), q = f(t.objectStore('pasta')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => no(t.error); }; });
  G.pode = () => typeof window.showDirectoryPicker === 'function';
  // Só a referência da pasta fica no navegador; nenhum dado de trabalhador.
  G.lembra = async () => { try { const h = await idb(s => s.get('h')); if (!h) return null; if (await h.queryPermission({ mode: 'readwrite' }) === 'granted') { G.dir = h; G.nome = h.name; return 'ok'; } G.pend = h; return 'pedir'; } catch { return null; } };
  G.conecta = async nova => { const h = !nova && G.pend || await window.showDirectoryPicker({ id: 'conta-vinculada', mode: 'readwrite' }); if (await h.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new Error('permissão negada'); G.dir = h; G.nome = h.name; G.pend = null; G.lidos.clear(); G.conflitos = []; try { await idb(s => s.put(h, 'h')); } catch {} };
  G.esquece = async () => { G.dir = null; G.pend = null; G.nome = ''; G.lidos.clear(); try { await idb(s => s.delete('h')); } catch {} };
  // Lê o que é novo ou mudou desde a última leitura. "pula" são arquivos com mudança local ainda não gravada.
  G.carrega = async (pula = new Set()) => { const o = [], vistos = new Set(), ruins = []; for await (const [n, h] of G.dir.entries()) { if (h.kind !== 'file' || !RX.test(n)) continue; vistos.add(n); const f = await h.getFile(), a = G.lidos.get(n); if (a && a.mt === f.lastModified || pula.has(n)) continue; const t = await f.text(); try { o.push([n, JSON.parse(t)]); G.lidos.set(n, { mt: f.lastModified, t }); } catch { ruins.push(n); } }
    const sumiu = [...G.lidos.keys()].filter(n => !vistos.has(n)); for (const n of sumiu) G.lidos.delete(n); return { novos: o, sumiu, ruins }; };
  G.mudou = U => [...U].filter(([n, t]) => G.lidos.get(n)?.t !== t).map(x => x[0]);
  async function grava1(n, t, forca) { let h; try { h = await G.dir.getFileHandle(n); } catch (e) { if (e.name !== 'NotFoundError') throw e; } const a = G.lidos.get(n);
    if (h && !forca) { const f = await h.getFile(); if (!a || a.mt !== f.lastModified) { if (await f.text() !== (a?.t ?? null)) return false; } }
    h ??= await G.dir.getFileHandle(n, { create: true }); const w = await h.createWritable(); await w.write(t); await w.close(); G.lidos.set(n, { mt: (await h.getFile()).lastModified, t }); return true; }
  let fila = Promise.resolve();
  G.grava = (U, forca) => fila = fila.then(async () => { if (!G.dir) return; try { const c = []; for (const n of G.mudou(U)) if (!await grava1(n, U.get(n), forca?.includes(n))) c.push(n); G.conflitos = c; G.erro = ''; G.quando = new Date(); } catch (e) { G.erro = e.name === 'NotAllowedError' ? 'o navegador perdeu a permissão da pasta' : e.message || 'falha ao gravar'; } });
  // Excluir guarda uma cópia na subpasta "excluidos".
  G.exclui = n => fila = fila.then(async () => { if (!G.dir || !G.lidos.has(n)) return; const d = await G.dir.getDirectoryHandle('excluidos', { create: true }), h = await d.getFileHandle(n.replace('.json', '-' + Date.now() + '.json'), { create: true }), w = await h.createWritable(); await w.write(G.lidos.get(n).t); await w.close(); await G.dir.removeEntry(n); G.lidos.delete(n); });
  return G;
})();
