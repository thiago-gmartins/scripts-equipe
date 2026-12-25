// Acha contratos, PROADs e planilhas dentro da pasta da SGCV, como o Sistema de Custos faz. Só lê: nunca altera esses arquivos.
const Pastas = (() => {
  const X = { falhas: 0, contratos: null, lendo: null, proc: new Map() }, nk = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[°º]/g, 'o').replace(/\s+/g, ' ').trim().toUpperCase();
  const PULA = /^(BKP|BACKUP|OLD|ANTIG|LIXEIRA|SISTEMA CONTA VINCULADA|\.|\$)/, RESG = /RESGATE/, RET = /RETEN[CÇ]/;
  const nomeCt = n => { const m = /(\d{2}SR\d{3})(?!\d)/i.exec(n) || /(?:^|[^\d])(\d{2})[ _-]+(\d{5})(?!\d)/.exec(n); if (!m) return null; return { ct: m[2] ? `${m[1]}-${m[2]}` : m[1].toUpperCase(), emp: n.slice(m.index + m[0].length).replace(/^[\s._-]+/, '').trim() }; };
  const pastasDe = async d => { const o = []; for await (const [k, h] of d.entries()) if (h.kind === 'directory' && !PULA.test(nk(k))) o.push([k, h]); return o; };
  X.varre = raiz => X.lendo ??= (async () => { X.falhas = 0; const M = new Map(), poe = (i, h, cam) => { const a = M.get(i.ct) || { ct: i.ct, emp: i.emp, h: [], enc: /ENCERRAD/.test(nk(cam)) }; a.h.push(h); a.emp ||= i.emp; M.set(i.ct, a); };
    const r = nomeCt(raiz.name); if (r && (await pastasDe(raiz)).some(([k]) => RESG.test(nk(k)) || RET.test(nk(k)))) poe(r, raiz, '');
    let nivel = M.size ? [] : [[raiz, '']], n = 0; for (let i = 0; i < 4 && nivel.length && n < 1500; i++) { const px = []; await Promise.all(nivel.map(async ([d, cam]) => { n++; let l = []; try { l = await pastasDe(d); } catch { X.falhas++; } for (const [k, h] of l) { const c = nomeCt(k); if (c) poe(c, h, cam + '/' + k); else if (!RESG.test(nk(k)) && !RET.test(nk(k))) px.push([h, cam + '/' + k]); } })); nivel = px; }
    X.contratos = M; X.proc.clear(); return M; })().finally(() => { X.lendo = null; });
  const TIPO = { ferias: /FERIAS/, rescisao: /RESCIS/, decimo: /^13|DECIMO/ };
  // pastas de PROAD de um contrato para a tarefa
  X.processos = async (ct, op) => { const c = X.contratos?.get(ct); if (!c) return []; const o = [];
    const junta = async (d, cam) => { for (const [k, h] of await pastasDe(d)) { const m = /(20\d\d)[-_. ]?(\d\d)(?!\d)/.exec(k), p = /PROAD\D*(\d{2,6})\s*[-_/ ]+\s*(20\d\d)/i.exec(k); if (!m && !p) continue; o.push({ nome: k, cam: cam + '/' + k, h, mes: m ? `${m[1]}-${m[2]}` : p[2], n: p ? `${p[1]}/${p[2]}` : '' }); } };
    for (const raiz of c.h) for (const [k, h] of await pastasDe(raiz)) { if (op === 'retencao' ? RET.test(nk(k)) : RESG.test(nk(k))) { if (op === 'retencao') await junta(h, k); else for (const [t, g] of await pastasDe(h)) if (TIPO[op].test(nk(t))) await junta(g, k + '/' + t); } }
    return o.sort((a, b) => b.mes.localeCompare(a.mes) || b.nome.localeCompare(a.nome)); };
  const planilhas = async (d, cam = '', nv = 0) => { const o = [], sub = []; for await (const [k, h] of d.entries()) { if (h.kind === 'directory') { if (nv < 2 && !PULA.test(nk(k))) sub.push([h, cam + k + '/']); } else if (/\.xls[mx]$/i.test(k) && !/^~\$/.test(k)) o.push({ nome: cam + k, h }); } for (const [h, c] of sub) o.push(...await planilhas(h, c, nv + 1)); return o; };
  const ordem = (n, op) => { n = nk(n.split('/').pop()); if (/CHECK ?LIST|EXTRATO|CONTROLE SALDO/.test(n)) return 9; if (op === 'retencao') return /ANALISE/.test(n) && RET.test(n) ? 0 : /ANALISE/.test(n) ? 1 : 5; return RET.test(n) ? 9 : /ANALISE/.test(n) ? 0 : /RESGATE|SOLICITA|REQUER|PLANILHA/.test(n) ? 1 : 5; };
  // abre a melhor planilha do PROAD: a análise mais recente; se não houver, o pedido da empresa
  X.abre = async (pr, op, so) => { let l = (await planilhas(pr.h)).map(a => ({ ...a, o: ordem(a.nome, op) })).filter(a => a.o < 9 && (!so || a.nome === so)); for (const a of l) { a.f = await a.h.getFile(); a.mt = a.f.lastModified; } l.sort((a, b) => a.o - b.o || b.mt - a.mt); let x = null, us = null; const alts = [], erros = [];
    for (const a of l) { if (us && a.o >= 5) break; try { const y = await Importar.planilha(a.f), bom = op === 'retencao' ? y.ret : y.m === op; if (!bom) continue; alts.push(a.nome); if (!us) { us = a; x = y; } } catch (e) { erros.push(a.nome + ': ' + e.message); } }
    return { x, alts, erros, fonte: us && { cam: pr.cam, nome: us.nome, mt: us.mt } }; };
  X.mudou = async (pr, f) => { try { const a = (await planilhas(pr.h)).find(a => a.nome === f.nome); return !!a && (await a.h.getFile()).lastModified !== f.mt; } catch { return false; } };
  // extratos oficiais de saldo guardados em qualquer pasta do contrato
  X.extratos = async ct => { const c = X.contratos?.get(ct), l = []; if (!c) return { bom: null, mensais: 0 }; const anda = async (d, cam, nv) => { const s = []; for await (const [k, h] of d.entries()) { if (h.kind === 'directory') { if (nv < 4 && !PULA.test(nk(k))) s.push(anda(h, cam + k + '/', nv + 1)); } else if (/RELATORIO-EXTRATO/.test(nk(k)) && /\.xlsx$/i.test(k)) l.push({ cam: cam + k, f: await h.getFile() }); } await Promise.all(s); }; for (const h of c.h) await anda(h, '', 0);
    l.sort((a, b) => b.f.lastModified - a.f.lastModified); let mensais = 0; const b = []; for (const a of l.slice(0, 40)) try { const x = await Importar.planilha(a.f); if (!x.ext) continue; if (x.meses.length < 2) { mensais++; continue; } const u = x.meses.at(-1).split('-'); x.data ??= new Date(Date.UTC(+u[0], +u[1], 0)).toISOString().slice(0, 10); x.cam = a.cam; b.push(x); } catch {}
    b.sort((p, q) => q.data.localeCompare(p.data)); return { bom: b[0] || null, mensais }; };
  return X;
})();
