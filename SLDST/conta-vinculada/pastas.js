// Acesso à pasta da SGCV no Google Drive. Regras de segurança, para nunca sobrecarregar o computador:
// 1) UMA operação de cada vez, com pausa entre elas; 2) nada é lido sem um clique; 3) nenhuma varredura: abre só a pasta escolhida;
// 4) limite de itens, de tempo e de tamanho; 5) botão Parar. Os arquivos da SGCV só são lidos, nunca alterados.
const Freio = (() => {
  const F = { agora: 0, max: 0, total: 0, vez: 0, avisa: () => {} }; let fila = Promise.resolve(), preso = false;
  const PAUSA = 40, LIMITE = 25000;
  // "salvar" não é cancelado pelo botão Parar
  F.um = (f, salvar) => { const vez = F.vez, p = fila.then(async () => { if (!salvar && F.vez !== vez) throw new Error('leitura interrompida'); if (preso) throw new Error('a pasta parou de responder. Recarregue a página para tentar de novo'); F.agora++; F.total++; F.max = Math.max(F.max, F.agora); F.avisa(); let tm;
      try { return await Promise.race([f(), new Promise((_, no) => { tm = setTimeout(() => { preso = true; no(new Error('a pasta demorou demais e a leitura foi interrompida')); }, LIMITE); })]); }
      finally { clearTimeout(tm); F.agora--; await new Promise(r => setTimeout(r, PAUSA)); F.avisa(); } }); fila = p.catch(() => {}); return p; };
  F.para = () => { F.vez++; };
  // devolve uma função que interrompe a tarefa se o usuário apertar Parar
  F.tarefa = () => { const vez = F.vez; return () => { if (F.vez !== vez) throw new Error('leitura interrompida'); }; };
  return F;
})();
const Pastas = (() => {
  const X = { contratos: null, lendo: null, proc: new Map(), subs: null, tipos: new Map(), onde: '', enc: null, encLido: false }, MAXI = 800, MAXT = 25 * 1048576;
  const nk = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[°º]/g, 'o').replace(/\s+/g, ' ').trim().toUpperCase();
  const PULA = /^(BKP|BACKUP|OLD|ANTIG|LIXEIRA|SISTEMA CONTA VINCULADA|\.|\$)/, RESG = /RESGATE/, RET = /RETEN[CÇ]/;
  const nomeCt = n => { const m = /(\d{2}SR\d{3})(?!\d)/i.exec(n) || /(?:^|[^\d])(\d{2})[ _-]+(\d{5})(?!\d)/.exec(n); if (!m) return null; return { ct: m[2] ? `${m[1]}-${m[2]}` : m[1].toUpperCase(), emp: n.slice(m.index + m[0].length).replace(/^[\s._-]+/, '').trim() }; };
  // lista UMA pasta, sem entrar nas de dentro
  const lista = d => Freio.um(async () => { const o = []; for await (const [k, h] of d.entries()) { o.push([k, h]); if (o.length >= MAXI) break; } return o; });
  const dirs = async d => (await lista(d)).filter(([k, h]) => h.kind === 'directory' && !PULA.test(nk(k)));
  const arq = h => Freio.um(() => h.getFile());
  const junta = (l, enc) => { let n = 0; for (const [k, h] of l) { const i = nomeCt(k); if (!i) continue; n++; const a = X.contratos.get(i.ct) || { ct: i.ct, emp: i.emp, h: [], enc }; a.h.push(h); a.emp ||= i.emp; X.contratos.set(i.ct, a); } return n; };
  // no máximo duas listagens: a pasta escolhida e "CONTRATOS VIGENTES" dentro dela
  X.varre = (raiz, sub) => X.lendo ??= (async () => { X.contratos = new Map(); X.proc.clear(); X.subs = null; X.enc = null; X.encLido = false; const eu = nomeCt(raiz.name), l = await dirs(sub || raiz); X.onde = (sub || raiz).name;
    if (!sub && eu && l.some(([k]) => RESG.test(nk(k)) || RET.test(nk(k)))) { X.contratos.set(eu.ct, { ...eu, h: [raiz], enc: false }); return; }
    X.enc = l.find(([k]) => /CONTRATOS? ENCERRAD/.test(nk(k)))?.[1] || null; if (junta(l, false)) return;
    const v = l.find(([k]) => /CONTRATOS? VIGENTE/.test(nk(k))); if (v) { const m = await dirs(v[1]); X.onde = v[0]; if (junta(m, false)) return; X.subs = m; } else X.subs = l; })().catch(e => { X.contratos = null; throw e; }).finally(() => { X.lendo = null; });
  X.encerrados = async () => { if (!X.enc) return; junta(await dirs(X.enc), true); X.encLido = true; };
  const TIPO = { ferias: /FERIAS/, rescisao: /RESCIS/, decimo: /^13|DECIMO/ };
  // contrato > RETENÇÃO ou contrato > RESGATE > tipo: duas ou três listagens
  X.processos = async (ct, op) => { const c = X.contratos?.get(ct); if (!c) return []; const o = [];
    const le = async (d, cam) => { for (const [k, h] of await dirs(d)) { const m = /(20\d\d)[-_. ]?(\d\d)(?!\d)/.exec(k), p = /PROAD\D*(\d{2,6})\s*[-_/ ]+\s*(20\d\d)/i.exec(k); if (!m && !p) continue; o.push({ nome: k, cam: cam + '/' + k, h, mes: m ? `${m[1]}-${m[2]}` : p[2], n: p ? `${p[1]}/${p[2]}` : '' }); } };
    for (const raiz of c.h) for (const [k, h] of await dirs(raiz)) { if (op === 'retencao') { if (RET.test(nk(k))) await le(h, k); } else if (RESG.test(nk(k))) { const T = await dirs(h); X.tipos.set(ct, T.map(([t]) => ({ nome: t, op: Object.keys(TIPO).find(q => TIPO[q].test(nk(t))) || null }))); for (const [t, g] of T) if (TIPO[op].test(nk(t))) await le(g, k + '/' + t); } }
    return o.sort((a, b) => b.mes.localeCompare(a.mes) || b.nome.localeCompare(a.nome)); };
  const xls = (l, cam) => l.filter(([k, h]) => h.kind === 'file' && /\.xls[mx]$/i.test(k) && !/^~\$/.test(k)).map(([k, h]) => ({ nome: cam + k, h }));
  const planilhas = async d => { const l = await lista(d), o = xls(l, ''); for (const [k, h] of l.filter(([k, h]) => h.kind === 'directory' && /ANALISE/.test(nk(k)) && !PULA.test(nk(k))).slice(0, 3)) o.push(...xls(await lista(h), k + '/')); return o; };
  const ordem = (n, op) => { n = nk(n.split('/').pop()); if (/CHECK ?LIST|EXTRATO|CONTROLE SALDO/.test(n)) return 9; if (op === 'retencao') return /ANALISE/.test(n) && RET.test(n) ? 0 : /ANALISE/.test(n) ? 1 : 9; return RET.test(n) ? 9 : /ANALISE/.test(n) ? 0 : /RESGATE|SOLICITA|REQUER|PLANILHA/.test(n) ? 1 : 9; };
  // abre UMA planilha: a análise mais recente; se não houver, o pedido da empresa. Tenta no máximo quatro arquivos.
  X.abre = async (pr, op, so) => { const L = (await planilhas(pr.h)).map(a => ({ ...a, o: ordem(a.nome, op) })).filter(a => a.o < 9), alts = L.map(a => a.nome), erros = [], segue = Freio.tarefa(); let c = so ? L.filter(a => a.nome === so) : L.sort((a, b) => a.o - b.o).slice(0, 6); if (c.filter(a => a.o === c[0]?.o).length > 1) for (const a of c) if (a.o === c[0].o) { a.f = await arq(a.h); a.mt = a.f.lastModified; } c.sort((a, b) => a.o - b.o || (b.mt || 0) - (a.mt || 0));
    for (const a of c.slice(0, 4)) { segue(); try { const f = a.f || await arq(a.h); a.mt = f.lastModified; if (f.size > MAXT) throw new Error('arquivo grande demais para abrir com segurança'); const y = await Importar.planilha(f); if (op === 'retencao' ? y.ret : y.m === op) return { x: y, alts, erros, fonte: { cam: pr.cam, nome: a.nome, mt: a.mt } }; } catch (e) { if (/interrompida|responder/.test(e.message)) throw e; erros.push(a.nome + ': ' + e.message); } }
    return { x: null, alts, erros, fonte: null }; };
  // só por clique: procura o extrato nas pastas mais recentes do contrato, uma por vez
  X.extratos = async (ct, anda) => { const c = X.contratos?.get(ct), l = []; if (!c) return { bom: null, mensais: 0 }; const P = [], segue = Freio.tarefa(); for (const op of ['retencao', 'decimo', 'ferias', 'rescisao']) P.push(...(X.proc.get(ct + '|' + op)?.length ? X.proc.get(ct + '|' + op) : await X.processos(ct, op))); P.sort((a, b) => b.mes.localeCompare(a.mes)); const Q = P.slice(0, 30);
    for (const [i, p] of Q.entries()) { segue(); anda(i + 1, Q.length); for (const [k, h] of await lista(p.h)) if (h.kind === 'file' && /RELATORIO-EXTRATO/.test(nk(k)) && /\.xlsx$/i.test(k)) l.push({ cam: p.cam + '/' + k, h }); }
    let mensais = 0; const b = []; for (const a of l.slice(0, 8)) { segue(); const f = await arq(a.h); if (f.size > MAXT) continue; let x; try { x = await Importar.planilha(f); } catch { continue; } if (!x.ext) continue; if (x.meses.length < 2) { mensais++; continue; } const u = x.meses.at(-1).split('-'); x.data ??= new Date(Date.UTC(+u[0], +u[1], 0)).toISOString().slice(0, 10); x.cam = a.cam; b.push(x); }
    b.sort((p, q) => q.data.localeCompare(p.data)); return { bom: b[0] || null, mensais, vistas: Q.length, total: P.length }; };
  return X;
})();
