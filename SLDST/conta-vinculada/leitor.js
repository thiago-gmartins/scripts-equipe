// Põe o motor de leitura (antes dentro do robô) para trabalhar no sistema: entrega a ele os documentos que o conector busca e devolve os valores lidos.
const Leitor = (() => {
  const PROAD = 'https://proad.trt3.jus.br', base = document.baseURI.replace(/[#?].*$/, '').replace(/[^/]*$/, ''), B = base + 'leitura/';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const script = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => no(new Error('Não consegui carregar o leitor. Atualize a página e tente de novo.')); document.head.append(e); });
  let carga = null, ocrad = '';
  const carrega = () => carga ??= (async () => {
    for (const f of ['pdf3.min.js', 'tesseract.min.js', 'xlsx.full.min.js', 'motor-leitura.js']) await script(B + f);
    fetch('https://raw.githubusercontent.com/antimatter15/ocrad.js/41daf0d2c2d0fc46db0633a6c6516af779b9f0bc/ocrad.js').then(r => r.ok ? r.text() : '').then(t => { ocrad = t; }).catch(() => {});
  })().catch(e => { carga = null; throw e; });
  // A lista já lida pelo conector volta ao motor no formato da ficha, sem nova consulta.
  const ficha = o => `<html><body><div id="x:topoAssunto">${esc(o.assunto)}</div><div id="x:topoResumo">${esc(o.resumo)}</div><div id="x:topoSituacaoAtualProcesso">${esc(o.situacao)}</div><p>PROAD n. ${esc(o.n)}</p><form id="f"><input name="jakarta.faces.ViewState" value="local"><div class="ui-datatable" id="f:t"><table><thead><tr><th>Tipo</th><th>Nº</th><th>Descrição</th><th>Data da Juntada</th></tr></thead><tbody>${o.docs.map(d => `<tr data-rk="${esc(d.arq)}"><td></td><td><span id="d:docNumero">${esc(d.n)}</span></td><td><span id="d:docDescricao">${esc(d.d)}</span></td><td>${esc(d.data)}</td></tr>`).join('')}</tbody></table></div></form></body></html>`;
  let M = null, atual = null;
  async function abre(o, avisa = {}) {
    await carrega(); fecha();
    const mem = new Map(), url = `${PROAD}/proad/pages/fichadoprocesso.xhtml?numeroProtocolo=${o.n.split('/')[0]}&numeroAno=${o.n.split('/')[1]}`;
    const resp = (corpo, tipo, u, extra = {}) => { const buf = typeof corpo === 'string' ? new TextEncoder().encode(corpo).buffer : corpo, h = { 'content-type': tipo, ...extra }; return { ok: true, status: 200, url: u, headers: { get: k => h[k.toLowerCase()] ?? null }, arrayBuffer: async () => buf }; };
    const busca = async (u, q = {}) => {
      const x = new URL(u); if ((q.method || 'GET') !== 'GET') throw new Error('indisponível no sistema');
      if (x.pathname.endsWith('fichadoprocesso.xhtml')) return resp(ficha(o), 'text/html;charset=UTF-8', u);
      if (x.pathname.endsWith('exibirarquivo')) { const a = await Conector.arquivo(x.searchParams.get('idArquivo')); avisa.arquivo?.(); return resp(a.buf, a.tipo, u, { 'content-disposition': a.nome || null }); }
      throw new Error('endereço fora do permitido');
    };
    const AMB = { proad: { numero: o.n, original: o.original || '', protocolo: o.assunto || '', situacao: o.situacao || '' }, baixa: f => fetch(B + f), pdfWorker: B + 'pdf3.worker.min.js',
      tesseract: { workerPath: B + 'tesseract.worker.min.js', corePath: B + 'tesseract-core-simd-lstm.wasm.js', langPath: B.replace(/\/$/, ''), gzip: true }, progresso: (t, i) => avisa.progresso?.(t, i), mensagem: t => { AMB.ultima = t; } };
    const xw = await fetch(B + 'xlsx.full.min.js').then(r => r.text());
    M = window.MotorLeitura(AMB, { origin: PROAD, href: url, hash: '' }, busca, (k, d) => mem.get(k) ?? d, (k, v) => { mem.set(k, v); }, k => { mem.delete(k); }, n => n === 'CV_OCRAD' ? ocrad : n === 'CV_XLSX_WORKER' ? xw : '', undefined, undefined, undefined);
    M.AMB = AMB; M.montarPainel(); const h = document.getElementById('cv-host'); if (h) h.style.display = 'none';
    // Nunca ocupar a máquina toda: no máximo dois leitores ao mesmo tempo.
    M.CV.limiteLeitores = Math.min(M.CV.limiteLeitores || 1, 2); atual = o; return M;
  }
  function fecha() { clearTimeout(S?.t); S = null; fechaForte(); fechaPdfs(); if (M) { try { M.CV.parar = true; for (const w of M.CV.workers || []) w?.terminate?.(); M.cvZerarConferencia(); } catch { /* já encerrado */ } document.getElementById('cv-host')?.remove(); M = null; } }
  const para = () => { fechaForte(); if (M) { M.CV.parar = true; M.CV.cancelarPlanilha?.(); } };
  // Encerrar não é cancelar: o que já foi achado é entregue, e a leitura pode continuar depois do ponto em que parou.
  let S = null; const FIM = { tipo: 'encerra' };
  function sessao(m, avisa) { let solta; const s = S = { fim: '', sinal: new Promise(r => { solta = r; }) }; s.encerra = q => { if (s.fim) return; s.fim = q; solta(FIM); setTimeout(() => { if (S === s) fechaForte(); }); }; s.t = avisa.limite ? setTimeout(() => s.encerra('tempo'), avisa.limite) : 0; s.ate = pr => { pr.catch(() => {}); return Promise.race([pr, s.sinal.then(e => { throw e; })]); }; s.etapa = async f => { if (s.fim) return; try { await f(); } catch (e) { if (e !== FIM && !(s.fim && e?.tipo === 'parado')) throw e; } }; return s; }
  const encerra = () => { S?.encerra('pedido'); };
  // Reaproveita o leitor aberto se for o mesmo PROAD; senão, começa de novo.
  const pode = (o, op) => !!(M && o && atual === o && !M.CV.parar && M.opL === op);
  async function comeca(o, avisa, op) { if (pode(o, op)) { M.AMB.progresso = (t, i) => avisa.progresso?.(t, i); for (const d of M.CV.documentos) if (d.naoLido) { d.incluir = true; delete d.naoLido; } return [M, true]; } await abre(o, avisa); M.opL = op; return [M, false]; }
  // No fim de cada rodada: os documentos que não deu tempo de abrir saem da conta, sem serem dados como lidos.
  const restam = (m, docs) => { let nd = 0; for (const d of docs) if (!d.lido) { nd++; d.incluir = false; d.naoLido = true; } return { docs: nd, pags: docs.reduce((n, d) => n + (d.paginas || []).filter(p => p.pendente).length, 0) }; };

  // Planilha da empresa com tudo em uma coluna só: o nome vai até o cargo ou a lotação.
  const CORTE = /\s+(?:TRT\b|TRIBUNAL\b|(?:AUXILIAR|SERVENTE|PORTEIR[OA]|COPEIR[OA]|RECEPCIONISTA|MOTORISTA|VIGILANTE|VIGIA|OPERADORA?|T[EÉ]CNIC[OA]|ENCARREGAD[OA]|SUPERVISORA?|GAR[CÇ]O[MN]|CONT[IÍ]NU[OA]|JARDINEIR[OA]|ELETRICISTA|ASSISTENTE|ASCENSORISTA|COZINHEIR[OA]|LIMPADORA?|AJUDANTE|OFICIAL|ANALISTA)\b)[\s\S]*$/i, soNome = t => String(t || '').replace(CORTE, '').trim();
  // Situações do TRCT em que os números fecham, mas a verba precisa do olho de alguém. Nada aqui muda valor.
  const sa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // Aviso prévio proporcional (Lei 12.506/2011): na dispensa pelo empregador, os dias que passam de 30 são indenizados e aparecem no campo 69 do TRCT (ou descritos no campo 95).
  function fatosTrct(t, x) {
    const n = sa(t).toUpperCase().replace(/\s+/g, ' '), q = [...t.matchAll(/(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})(?!\s+\d{2}\/\d{2}\/)/g)].map(m => m.slice(1).map(iso)).find(([a, b, c]) => a && b && c && a <= b && b <= c) || [];
    const i95 = n.search(/(?:^| )95(?:\.\d+)? OUTRAS? VERBAS?/), v95 = i95 < 0 ? '' : n.slice(i95, i95 + 600).split(/ 99 AJUSTE| TOTAL BRUTO| DEDU/)[0];
    return { sj: /SEM JUSTA CAUSA/.test(n) || /\bSJ2\b/.test(n), av69: (x.S?.[69] || 0) > 0 || (x.S?.[95] || 0) > 0 && /AVISO/.test(v95), adm: q[0] || null, afa: q[2] || null };
  }
  // Anos completos entre duas datas (aaaa-mm-dd).
  const anosDe = (a, b) => { if (!a || !b || b <= a) return 0; const [x, y] = [a, b].map(s => s.split('-').map(Number)); return y[0] - x[0] - (y[1] < x[1] || y[1] === x[1] && y[2] < x[2] ? 1 : 0); };
  // L: todos os TRCT fechados da pessoa. Devolve quantos dias, no mínimo, faltam provar, ou 0.
  const diasAviso = (L, um, multa, ini, fim) => !um || !(um.sj || multa > 0) || L.some(x => x.av69) ? 0 : 3 * Math.min(20, anosDe(um.adm || ini, um.afa || fim));
  // O robô antigo pedia a planilha de custos de cada contrato. Aqui, o que interessa é saber que o período passa de um contrato para outro.
  const doisCt = L => { const R = /^Remuneração do contrato (\S+) \(([^)]*)\): Sem planilha de custos/, C = L.map(x => R.exec(x)).filter(Boolean), S = L.filter(x => !R.test(x)); if (C.length > 1) S.push(`O período está dividido entre os contratos ${C.map(c => `${c[1]} (${c[2]})`).join(' e ')}. Confira a remuneração e o saldo de cada um.`); return S; };
  // Datas dos avisos no formato brasileiro.
  const dBR = L => L.map(x => x.replace(/\b(20\d\d)-(\d\d)-(\d\d)\b/g, '$3/$2/$1'));
  function riscosTrct(t, x) {
    const n = sa(t).toUpperCase().replace(/\s+/g, ' '), R = [], i = n.search(/(?:^| )95(?:\.\d)? OUTRAS? VERBAS?/), b = i < 0 ? '' : n.slice(i, (j => j < 0 ? i + 700 : j)(n.indexOf('TOTAL BRUTO', i))).replace(/\([^)]*INSS[^)]*\)/g, ' ');
    if (/\bF.?RIAS\b|\bABONO\b/.test(b)) R.push(`O campo 95 do TRCT (outras verbas) também traz férias. Elas não foram somadas às do campo 65.${(d => /ADIANTAMENTO/.test(d) && /F.?RIAS/.test(d))(n.slice(Math.max(0, n.search(/DEDUC/)))) ? ' O próprio TRCT desconta um adiantamento de férias, sinal de que já tinham sido pagas antes.' : ''} Confira se entram no pedido.`);
    if (/(?:^| )6[56](?:\.\d+)? (?:M.?DIAS?\b|[^\d]{0,24}\(? ?M.?DIAS?\b)/.test(n) && /\bM.?DIAS?\b/.test(n)) R.push('O valor das férias inclui médias, que no TRCT vêm em campo separado. Confira se a análise deve somá-las.');
    return R;
  }
  const refSaida = l => { const L = (l.datas || []).slice(0, 4).flatMap(x => { if (x instanceof Date) return [+x]; const q = String(x).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!q) { const z = Date.parse(String(x).slice(0, 10) + 'T00:00:00Z'); return z ? [z] : []; } const [a, b, y] = q.slice(1).map(Number); return b <= 12 ? [Date.UTC(y, b - 1, a)] : a <= 12 ? [Date.UTC(y, a - 1, b)] : []; }).filter(z => z > Date.UTC(2010, 0, 1) && z < Date.now() + 120 * 864e5); return L.length ? Math.max(...L) : undefined; };

  async function rescisao(o, avisa = {}) {
    const [m, volta] = await comeca(o, avisa, 'rescisao'); if (!volta) { await m.cvCarregarProad(); m.cvRAtivarSelecao(); } m.CV.parar = false; m.AMB.guiado = true; aquece();
    const z0 = sessao(m, avisa), seg = vigia(m, z0), docs = m.CV.documentos.filter(d => d.incluir && m.cvClasse(d) !== 'ignorar'), extra = {}, comp = {}; let fo = 0, ped = null, W = []; const BC = Comprovantes.cria(() => W);
    const pedDe = d => { try { return m.cvRPedidoExcel(d) || m.cvRPedidoPdf(d); } catch { return null; } }, porNum = (a, b) => Number(b.doc.numero) - Number(a.doc.numero), fecha = w => { const L = (extra[w.chave] || []).filter(x => x.fecha); const tem = x => Object.values(x.v).some(v => v > 0); return L.find(x => tem(x) && !x.compl) || L.find(tem) || L[0]; }, soCompl = w => { const x = fecha(w); return !!x?.compl; };
    const umSo = v => W.filter(w => (extra[w.chave] || []).some(x => x.fecha && x.liq === v)).length === 1, provaDe = w => { const x = fecha(w); return x && (x.liq === 0 ? { zero: 1 } : BC.acha(w, x.liq, x.doc, umSo(x.liq), w.ref)); }, pago = w => { const c = provaDe(w); return !!c && (!!c.zero || c.st === 'ok'); }, sem = w => !provaDe(w) || naPag(provaDe(w));
    const acha = (x, t, d, p, ocr) => { if (!x) return null; const Q = W.filter(w => x.cpfs.includes(w.cpf)), q = Q.length ? Q : exatas(W, t).length === 1 ? exatas(W, t) : ocr ? W.filter(w => parecido(w, nk(t).split(' '))) : []; if (q.length !== 1) return { x }; const L = extra[q[0].chave] ??= []; if (!L.some(y => y.doc === d.doc.numero && y.pag === p.numero && y.fecha === x.fecha)) L.push({ ...x, doc: d.doc.numero, pag: p.numero, ocr, porCpf: !!Q.length, compl: /\bCOMPLEMENTAR\b/.test(nk(t)), riscos: riscosTrct(t, x), ...fatosTrct(t, x) }); return { x, w: q[0] }; };
    const mais = async (d, p, n) => { while ((p.nL || 1) < n) { const k = (p.nL || 1) + 1; if (k === 2) fo++; avisa.progresso?.(`Conferindo de novo a página ${p.numero} do documento ${d.doc.numero}`); await z0.ate([ler2, lerNovo, ler3][k - 2](m, d, p)).catch(e => { if (e === FIM || e.tipo === 'parado') throw e; }); p.nL = k; } };
    const usa = async (d, p, ocr) => {
      let t = p.texto || '', n = nk(t), Q = ocr ? pessoas(W, t) : exatas(W, t), x = lidoTrct(p), cara = /BRUTO|VERBAS ?RESC|AVOS/.test(n) && /\d,\d\d/.test(t) && (!!x || /TERMO ?DE ?RESCIS|VERBAS ?RESCIS/.test(n) && /BRUTO/.test(n) || !!(p.L || [{ P: p.P }]).some(q => q.P && trctPos(q.P)));
      // Também relê pela imagem o TRCT que veio com texto, mas de uma digitalização mal lida por quem fez o PDF.
      if (cara && (!x?.fecha || x.via === 'soma') && !(Q.length && Q.every(fecha)) && (ocr || Q.length)) for (const k of [2, 3, 4]) { if (x?.fecha && x.via !== 'soma' || k > 2 && meioTrct(x) && d.paginas[d.paginas.indexOf(p) + 1] || z.pronto() || (p.nL || 1) < k && fo >= 60) break; await mais(d, p, k); seg(); x = lidoTrct(p); Q = [...new Set([...Q, ...pessoas(W, p.L?.at(-1)?.t || '')])]; }
      let ta = (p.L || []).map(q => q.t).join('\n') || t;
      if (cara && meioTrct(x)) { const q = d.paginas[d.paginas.indexOf(p) + 1]; if (q?.pendente && (ocr || Q.length)) { await z0.ate(le1(m, d, q)); seg(); } if (restoTrct(q)) { let y = juntaTrct(p, q); if (p.L || q.L) for (const k of [2, 3]) { if (y || fo >= 60) break; await mais(d, p, k); if (q.L) await mais(d, q, k); seg(); y = juntaTrct(p, q); } if (y) { x = y; ta = y.t; } } }
      acha(x, ta, d, p, ocr || !!p.L); p.quem = Q; p.interesse = !!Q.length && /RESCIS|TRCT|COMPROVANTE|HOMOLOG|QUITACAO|AVISO PREVIO/.test(n); if (x?.fecha && p.L?.length > 1) p.texto = p.L.find(q => trctOcr(q.t, q.P)?.fecha)?.t || p.L[1].t || t;
      BC.poe(ta, d, p, ocr);
    };
    const quadro = () => W.map(w => { const x = fecha(w), c = x && provaDe(w); return { nome: w.nome, cpf: w.cpf, v: x ? r2(x.v.fv + x.v.fp + x.v.terco + x.v.d13) : null, itens: [['TRCT', x && { doc: x.doc, pag: x.pag, conf: !x.porCpf }], ['Comprovante', c && (c.zero ? { txt: 'líquido zero' } : { doc: c.doc, pag: c.pag, conf: c.st !== 'ok' })]] }; });
    const falta1 = w => sem(w) || soCompl(w), duvida = () => { const x = fo < 60 && fracas(docs, W.filter(falta1)).find(([d, p]) => !p.vez && p.quem?.some(w => soCompl(w) || vale(provaDe(w), d, p))); if (!x) return null; const [d, p] = x; p.vez = 1; return async () => { await mais(d, p, 2); p.fraca = false; await usa(d, p, true); }; };
    const z = { duvida, get W() { return W; }, avisa, seg, usa, s: z0, quadro, pronto: () => W.length && (W.every(w => fecha(w) && !soCompl(w) && pago(w)) || chega(z, W.every(w => fecha(w) && !soCompl(w) && provaDe(w)))), basta: () => W.length && W.every(w => fecha(w) && !soCompl(w)), bom: /TRCT|RESCIS|HOMOLOG|VERBAS|FALTANTE|DEMISS|AVISO/, ruim: /FGTS|DARF|INSS|DCTF|PONTO/, resto: 150 };
    // 1. o pedido diz quem procurar; por isso ele é aberto antes de todos
    const nomP = docs.filter(d => m.cvRNomePedido(d) || Triagem.tipo({ d: d.doc.descricao }).g === 'pedido').sort(porNum), pega = () => { const k = docs.filter(d => d.lido).map(d => [d, pedDe(d)]).filter(x => x[1]?.linhas?.length).sort((a, b) => porNum(a[0], b[0]))[0]; if (k && k[0] !== ped?.[0]) { ped = k; W = k[1].linhas.filter(l => l.cpf).map(l => ({ cpf: dig(l.cpf), chave: l.cpf, ref: refSaida(l), nome: soNome(m.cvRSepararIdent(l).nome) || soNome((String(l.identificacao || '').match(/^(?:[A-ZÀ-Ú][A-ZÀ-Ú'´`.-]*(?:\s+|$))+/) || [''])[0].trim()) || String(l.identificacao || '') })); } };
    await z0.etapa(async () => {
      avisa.estado?.({ fase: 'pedido', W: [] }); for (const d of nomP) { seg(); await abreDoc(m, d, z0); if (!pedDe(d) && m.cvRNomePedido(d)) for (const p of d.paginas || []) if (p.pendente) { seg(); await z0.ate(le1(m, d, p)); refaz(m, d); } } pega();
      // 2. texto pronto de todos os documentos, usando cada um assim que abre
      await textos(m, docs, z, () => { if (!W.length) { pega(); return W.length > 0; } });
      if (!W.length) { pega(); } if (!W.length) return;
      // 3. páginas digitalizadas, da mais promissora para a menos
      await percorre(m, docs, z);
      for (const [d, p] of fracas(docs, W.filter(falta1))) { if (z.pronto() || fo >= 60) break; seg(); if (!p.quem?.length && z.basta() || p.quem?.length && !p.quem.some(w => soCompl(w) || vale(provaDe(w), d, p))) continue; await mais(d, p, 2); p.fraca = false; await usa(d, p, true); avisa.estado?.({ W: quadro() }); }
      await reve(m, docs, W, provaDe, BC, z0, seg, mais, usa);
    });
    clearTimeout(z0.t); if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); pega(); if (z0.fim && !W.length) throw Object.assign(new Error(z0.fim === 'tempo' ? 'Em 10 minutos, não consegui chegar ao pedido da empresa. O PROAD pode estar lento agora.' : 'Parei antes de achar o pedido da empresa.'), { tipo: 'cedo' });
    if (ped) for (const w of W) { const x = fecha(w), c = x && x.liq > 0 && provaDe(w); if (c) (comp[w.chave] ??= []).push({ ...c, vals: [x.liq] }); else if (x && x.liq > 0) (comp[w.chave] ??= []).push({ nada: BC.porque(w, x.liq, x.doc, umSo(x.liq), w.ref) || { t: '' }, vals: [x.liq] }); } Comprovantes.semRepetir(Object.values(comp).flat().filter(c => !c.nada));
    const falta = restam(m, docs); for (const d of docs) if (d.lido) refaz(m, d);
    avisa.progresso?.('Cruzando os documentos…', { percentual: 98 }); avisa.estado?.({ W: quadro(), fase: 'fim' });
    await m.cvRExecutar(false); const r = m.CV.rescisao, uq = String(m.AMB.ultima || '').replace(/^Rescisão:\s*/, ''); if (!r) throw Object.assign(new Error(/solicitação/i.test(uq) ? 'Não consegui ler a planilha de solicitação da empresa neste PROAD. Confira se ela está anexada e legível.' : uq || 'A leitura não terminou.'), { tipo: m.CV.parar ? 'parado' : 'leitura' });
    r.extra = extra; r.comp = comp; r.stat = conta(docs, fo); r.parcial = z0.fim ? { motivo: z0.fim, ...falta } : null; return r;
  }
  // TRCT pelo número de cada campo (63 = 13º, 65 = férias proporcionais, 66 = vencidas, 68 = terço). Só vale se as verbas somam o bruto e o bruto menos as deduções dá o líquido.
  // Carimbo ou assinatura por cima do total: vale o valor que falta se ele aparecer escrito na página e fechar a conta com os outros dois.
  const totais = (b, d, l, vs) => { if (l != null && Math.abs(b - (d || 0) - l) < .02) return [d, l]; const tem = x => x >= 0 && vs.some(v => Math.abs(v - x) < .005); if (d != null && tem(r2(b - d))) return [d, r2(b - d)]; if (l != null && l > 0 && l < b && tem(r2(b - l))) return [r2(b - l), l]; return [d, l]; };
  // Soma certa prova os números, mas não o campo de cada um: o código e o nome do campo também precisam combinar.
  const CAMPO = { 50: /SALDO|SALAR/, 51: /COMIS/, 52: /GRATIF/, 53: /INSAL|ADIC/, 54: /PERIC|ADIC/, 55: /NOT|ADIC/, 56: /H[O0]RAS|EXTRA/, 57: /GORJ/, 58: /DESC|DSR|REPOUSO/, 59: /REFL|DSR/, 60: /MULT|477/, 61: /MULT|479/, 62: /FAM/, 63: /13|DECIMO/, 64: /13|DECIMO/, 65: /F.?RIAS|PROP/, 66: /F.?RIAS|VENC/, 67: /./, 68: /T.?R[CGO]|CONST|1 3/, 69: /AVISO/, 70: /13|DECIMO|AVISO/, 71: /F.?RIAS|AVISO/, 95: /./, 99: /AJUS|SALDO/ };
  // Percentual e quantidade de horas que vêm no nome do campo ("28,00 horas a 40,000%") não são valor.
  const semPct = t => t.replace(/\d{1,3}(?:[.,]\d{1,4})?[^\S\n]*%/g, ' % ').replace(/(?<![\d.,])\d{1,3}(?:[.,:]\d{2})?[^\S\n]*(horas?)\b(?=[^\S\n]*(?:a\b|%|$))/gim, ' $1');
  function trct(t, ocr) {
    if (!/RESCIS[AÃ]O\s+D[EO]\s+CONTRATO/i.test(t) || !/BRUTO/i.test(t)) return null; const S = {}, ab = [], N = {}; let bruto = null, ded = null, liq = null, fase = 0, amb = false;
    for (let l of semPct(t).replace(/(,\d{2})(?=\d)/g, '$1 ').split('\n')) {
      if (/VERBAS\s+RESCIS/i.test(l)) { fase = 1; continue; } if (/^\W*DEDU[CÇ][OÕ]ES/i.test(l)) { fase = 2; continue; } if (/^\s*Rubrica|^\s*Desconto\s/i.test(l)) continue;
      const pega = re => { const m = l.match(new RegExp(re + '[^\\d]{0,14}(\\d{1,3}(?:\\.\\d{3})*,\\d{2})', 'i')); if (m) l = l.replace(m[0], ' '); return m ? V(m[1]) : null; };
      bruto ??= pega('TOTAL\\s+BRUTO'); ded ??= pega('TOTAL\\s+(?:DAS\\s+)?DEDU[CÇ][OÕ]ES'); liq ??= pega('L[IÍ]QUIDO'); if (fase !== 1) continue; let ult = null;
      for (const x of l.matchAll(/(?<![\d.,])(\d{1,3}(?:\.\d{3})*,\d{2})(?!\d)|(?<![\d.,\/])([5-9]\d)(?:\.(\d{1,2}))?\s+(?:-\s*)?(?=[A-ZÀ-Ú1]\S*\s*[A-Za-zÀ-ú(])/g)) if (x[1]) { if (ult == null && ab.length > 1) amb = true; const k = ult ?? ab.shift() ?? 'x'; { S[k] = r2((S[k] || 0) + V(x[1])); const i = ab.indexOf(k); if (i >= 0) ab.splice(i, 1); } ult = null; } else { ult = x[2]; (N[ult] ??= []).push(nk(l.slice(x.index + x[0].length - 1, x.index + x[0].length + 34))); ab.push(ult); }
      if (ult && !ab.includes(ult)) ab.push(ult);
    }
    if (bruto == null) return null; [ded, liq] = totais(bruto, ded, liq, [...t.slice(Math.max(0, t.search(/BRUTO/i) + 40)).matchAll(DIN)].map(x => V(x[0]))); const certo = Object.keys(S).every(k => !S[k] || (k === 'x' ? S[63] > 0 || !ocr && !/1\s*3\D{0,4}SAL/i.test(t) : CAMPO[k]) && (!N[k] || N[k].some(q => CAMPO[k].test(q)))) && (!(S[65] || S[66] || S[68]) || Math.abs((S[68] || 0) - ((S[66] || 0) + (S[65] || 0) + (S[71] || 0)) / 3) < .04 || Math.abs((S[68] || 0) - ((S[66] || 0) + (S[65] || 0)) / 3) < .04), soma = r2(Object.values(S).reduce((a, b) => a + b, 0)), v = { fv: S[66] || 0, fp: S[65] || 0, terco: S[68] || 0, d13: S[63] || 0 }, cpfs = [...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-\d{2}/g)].map(x => dig(x[0])).filter(cpfOk);
    return { v, bruto, ded, liq, cpfs, S, amb, fecha: certo && Math.abs(soma - bruto) < .02 && liq != null && Math.abs(bruto - (ded || 0) - liq) < .02, terco: Math.abs(v.terco - (v.fv + v.fp + (S[71] || 0)) / 3) < .04, aviso: r2((S[70] || 0) + (S[71] || 0) + (S[64] || 0)) };
  }
  /* ---------- leitura guiada: primeiro todo o texto pronto, depois só as páginas digitalizadas que interessam ---------- */
  const vigia = (m, s) => () => { if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); if (s?.fim) throw FIM; }, pausa = () => new Promise(r => setTimeout(r));
  const refaz = (m, d) => { if (!d.paginas?.some(p => p.lidaAqui) || d.refeito === d.paginas.filter(p => p.lidaAqui).length) return; d.refeito = d.paginas.filter(p => p.lidaAqui).length; d.texto = d.paginas.map(p => p.texto).join('\n'); d.papel = m.cvPapel(d); m.cvMarcarMisto(d); };
  const conta = (docs, fo) => { const P = docs.flatMap(d => d.paginas || []); return { paginas: P.length, ocr: P.filter(p => p.lidaAqui).length, poupadas: P.filter(p => p.pendente).length, reler: 0, forte: fo }; };
  async function abreDoc(m, d, s) { if (d.lido && !d.erro) return; const v = Conector.via; await s.ate(m.cvLerDoc(d, () => {})).catch(e => { if (e === FIM) { Conector.para(); throw e; } if (M !== m || m.CV.parar) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); throw e; }); }
  const pesaDocs = (docs, z) => { for (const d of docs) { const n = nk(d.doc.descricao); d.base = (z.W.some(w => nk(w.nome).split(' ').filter(x => x.length > 3 && n.includes(x)).length > 1) ? -30 : 0) + (z.bom.test(n) ? -15 : 0) + (z.ruim.test(n) ? 15 : 0) + (/CONDICIONANTE/.test(n) ? 8 : 0); } };
  async function usaTexto(d, z) { let k = 0; for (const p of d.paginas || []) if (!p.pendente && p.usada !== z.s) { p.usada = z.s; await z.usa(d, p, p.lidaAqui || false); if (++k % 25 === 0) { z.seg(); await pausa(); } } }
  async function textos(m, docs, z, depois) {
    pesaDocs(docs, z); const L = [...docs].sort((a, b) => a.base - b.base); let i = 0;
    for (const d of L) { z.seg(); i++; z.avisa.progresso?.(`Abrindo o documento ${i} de ${L.length} (nº ${d.doc.numero})`, { percentual: Math.round(35 * i / L.length) }); m.AMB.leve = !!z.pronto(); await abreDoc(m, d, z.s); if (depois?.()) for (const q of docs) if (q.lido) await usaTexto(q, z); if (z.W.length) await usaTexto(d, z); z.avisa.estado?.({ fase: 'texto', W: z.quadro(), docs: [i, L.length] }); await pausa(); }
  }
  // PDFs abertos: no máximo dois por vez, para não ocupar memória.
  const abertos = new Map(); const fechaPdfs = () => { for (const a of abertos.values()) a.t.destroy().catch(() => {}); abertos.clear(); };
  async function pdfDe(m, d) {
    let a = abertos.get(d.id ?? d.doc.numero); const k = d.id ?? d.doc.numero; if (a) { abertos.delete(k); abertos.set(k, a); return a.t.promise; }
    await m.cvGarantirBytes(d); if ((a = abertos.get(k))) return a.t.promise; a = { t: pdfjsLib.getDocument({ data: d.bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 }), uso: 0 }; abertos.set(k, a);
    for (const [q, v] of abertos) { if (abertos.size <= 3) break; if (!v.uso && q !== k) { abertos.delete(q); v.t.destroy().catch(() => {}); } } return a.t.promise;
  }
  async function pinta(m, d, p, dpi, mxL, mnL, rot) {
    const k = d.id ?? d.doc.numero, pdf = await pdfDe(m, d), a = abertos.get(k), cv = document.createElement('canvas'); if (a) a.uso++;
    try { const pg = await pdf.getPage(p.numero), R = ((pg.rotate || 0) + (rot ?? p.rotacaoOcr ?? 0)) % 360, b = pg.getViewport({ scale: 1, rotation: R }), L = Math.max(b.width, b.height), e = Math.max(mnL / L, Math.min(mxL / L, dpi / 72)), vp = pg.getViewport({ scale: e, rotation: R }); cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height); await pg.render({ canvasContext: cv.getContext('2d', { willReadFrequently: true }), viewport: vp, intent: 'print' }).promise; pg.cleanup(); return cv; }
    catch (e) { cv.width = cv.height = 0; throw e; } finally { if (a) a.uso--; }
  }
  // Primeira leitura de uma página digitalizada, no nível rápido; se o texto vier de lado ou de cabeça para baixo, gira.
  async function le1(m, d, p) {
    const ini = performance.now(), nota = r => r ? r.c * Math.min(1, (r.t.match(/[A-Za-zÀ-ú]{4,}/g) || []).length / 12) * (r.alta > .5 ? .3 : 1) : 0;
    try {
      let r = await imagem(m, d, p); if (!r) Object.assign(p, { paginaVazia: true, metodo: 'pagina_em_branco', texto: '', confianca: 100 });
      else {
        if (r.alta > .5 || nota(r) < 55 && r.n > 8) { let bom = null; for (const g of r.alta > .5 ? [90, 270] : [180]) { const q = await imagem(m, d, p, false, g, 150); if (nota(q) > nota(r) + 12 && (!bom || nota(q) > bom.v)) bom = { g, v: nota(q) }; } if (bom) { p.rotacaoOcr = bom.g; r = await imagem(m, d, p) || r; } }
        Object.assign(p, { metodo: 'ocr', texto: r.t, confianca: Math.round(r.c), fraca: nota(r) < 68, L: [{ t: r.t, P: r.P }], volta: r.volta });
      }
      p.lidaAqui = true; delete p.pendente;
    } catch (e) { if (e.tipo === 'parado') throw e; try { const r = await outro(m, d, p); Object.assign(p, { metodo: 'ocr', texto: r.t, confianca: 60, fraca: false, L: [r], forte: '' }); } catch (e2) { p.erro = e.message; p.metodo = 'falha_ocr'; p.fraca = true; } p.lidaAqui = true; delete p.pendente; } finally { p.duracaoOcrMs = Math.round(performance.now() - ini); }
  }
  // Leituras seguintes da mesma página: nível cuidadoso nas caixas já achadas; se ainda faltar campo, nível cuidadoso achando as caixas de novo; por fim, o outro leitor. Cada texto fica guardado, para um conferir o outro.
  const ler2 = async (m, d, p) => { p.jaNova = !p.volta; const r = await imagem(m, d, p, true, undefined, 300, p.volta); delete p.volta; (p.L ??= []).push({ t: r?.t || '', P: r?.P || [] }); return r?.t || ''; }, lerNovo = async (m, d, p) => { if (p.jaNova) return ''; const r = await imagem(m, d, p, true); (p.L ??= []).push({ t: r?.t || '', P: r?.P || [] }); return r?.t || ''; }, ler3 = async (m, d, p) => { const r = await outro(m, d, p); (p.L ??= []).push(r); return r.t; };
  // TRCT de uma página: vale a primeira leitura que fecha; se nenhuma fecha sozinha, a única combinação de campos entre elas que fecha.
  const ehAviso = t => /AVISO(?:PREVIO)?(?:ERECIBO)?D[EO]FERIAS|DIREITOAFERIASRELATIVASAOPERIODO/.test(nk(t).replace(/ /g, '').replace(/0/g, 'O').replace(/1/g, 'I'));
  // Valor impresso na linha de baixo pode cair no campo errado mesmo com a soma certa. Nesse caso (amb) quem decide é a posição na página; sem ela, só vale se o 1/3 confirma as férias.
  const terco68 = x => x.S[68] > 0 && Math.abs(x.S[68] - ((x.S[66] || 0) + (x.S[65] || 0)) / 3) < .04, firme = x => !x?.fecha || !x.amb || terco68(x) ? x : { ...x, fecha: false };
  const lidoTrct = p => { if (!p.L) { const x = trct(p.texto || ''); if (x?.fecha && !x.amb) return x; const y = p.P && trctPos(p.P); return y?.fecha && y.terco ? { ...y, via: 'pos' } : firme(x); } let ult = null; for (let i = 0; i < p.L.length; i++) { const q = p.L[i], x = trctOcr(q.t, q.P); if (x?.fecha) return x; if (i) { const k = trctMix(p.L.slice(0, i + 1).map(z => [z.t, z.P])); if (k) return k; } ult = x || ult; } for (const q of p.L) { const u = trctUm(trctPos(q.P)); if (u) return u; } return ult; };
  // TRCT que continua na página seguinte: as verbas e o bruto numa, as deduções e o líquido na outra. Só vale se a conta das duas juntas fecha e o CPF é o mesmo.
  const meioTrct = x => !!x && x.bruto != null && x.liq == null, restoTrct = p => { const t = p?.texto || ''; return /L[IÍ]QUIDO/i.test(t) && !/BRUTO/i.test(t) && /DEDU|DESCONTO/i.test(t); };
  function juntaTrct(a, b) {
    const L = p => p.L?.length ? p.L : [{ t: p.texto || '', P: p.P }], cpf = t => new Set([...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-\d{2}/g)].map(x => dig(x[0])).filter(cpfOk));
    for (const x of L(a)) for (const y of L(b)) { const ca = cpf(x.t), cb = cpf(y.t); if (ca.size && cb.size && ![...cb].some(c => ca.has(c))) continue; const i = y.t.search(/^[^\n]*DEDU[CÇ]?[OÕ]?/im), t = x.t + '\n' + (i < 0 ? y.t : y.t.slice(i)), h = Math.max(0, ...(x.P || []).map(q => q[2])) + 60, P = x.P && y.P ? [...x.P, ...y.P.map(q => [q[0], q[1], q[2] + h, q[3], q[4]])] : null, r = a.L || b.L ? trctOcr(t, P) : (q => q?.fecha && !q.amb ? q : P && (z => z?.fecha && z.terco ? z : null)(trctPos(P)) || firme(q))(trct(t)); if (r?.fecha) return { ...r, cpfs: [...new Set([...ca, ...cb])], duas: true, t }; }
    return null;
  }
  // Antes de entregar uma dúvida, a página do próprio comprovante ganha mais uma leitura: a cuidadosa, se é digitalizada; a da imagem, se o texto do PDF veio com letras trocadas ("3aJa" no lugar de "Paga").
  async function reve(m, docs, W, provaDe, BC, z0, seg, mais, usa) {
    for (const w of W) { const c = provaDe(w); if (!c || c.zero || c.st === 'ok') continue; const d = docs.find(d => d.doc.numero === c.doc), p = d?.paginas?.find(p => p.numero === c.pag); if (!p || p.revista) continue;
      if (c.ocr) { if ((p.nL || 1) > 1) continue; p.revista = 1; seg(); await mais(d, p, 2); await usa(d, p, true); }
      else if (/“[^”]*(?:\d\p{L}|\p{L}\d)/u.test((c.pq || []).join(' '))) { p.revista = 1; seg(); const r = await z0.ate(imagem(m, d, p, true)); if (r?.t) BC.poe(r.t, d, p, true); } }
  }
  // Páginas que merecem segunda leitura: as de leitura ruim e as que citam quem ainda está sem prova.
  // Prova achada, mas a conferir: ainda vale reler a própria página dela (uma vez) e olhar mais 6 páginas; depois disso, a dúvida é da pessoa, não da leitura.
  const naPag = c => !!c && !c.zero && c.st !== 'ok' && !!c.ocr, vale = (c, d, p) => !c || naPag(c) && c.doc === d.doc.numero && c.pag === p.numero, chega = (z, todos) => { if (!todos) { z.ja = null; return false; } z.ja ??= z.vistas || 0; return (z.vistas || 0) - z.ja >= 6; };
  const fracas = (docs, sem = []) => docs.flatMap(d => (d.paginas || []).filter(p => p.lidaAqui && !p.paginaVazia && (p.nL || 1) < 2 && (p.fraca || p.quem?.some(w => sem.includes(w)))).map(p => [d, p])).sort((a, b) => (a[1].nota ?? 0) - (b[1].nota ?? 0));
  // Escolhe sempre a página mais promissora: nome da pessoa no documento, tipo do documento e páginas vizinhas que já interessaram.
  async function percorre(m, docs, z) {
    pesaDocs(docs, z); for (const d of docs) await usaTexto(d, z);
    const F = docs.flatMap(d => (d.paginas || []).map((p, i) => ({ d, p, i })).filter(x => x.p.pendente)), nota = x => { const P = x.d.paginas, v = q => P[x.i + q]?.interesse; return x.d.base + (v(-1) || v(1) ? -22 : v(-2) || v(2) ? -10 : 0) + x.i / 1000; }; let feitas = 0, fracosSeg = 0;
    const tudo = !!z.avisa.tudo, tira = () => { if (!F.length || !tudo && z.pronto()) return null; let j = 0, b = 1e9; F.forEach((x, i) => { const v = nota(x); if (v < b) { b = v; j = i; } }); if (!tudo && b >= 0 && (z.basta() || fracosSeg >= z.resto)) return null; if (b >= 0) fracosSeg++; const x = F.splice(j, 1)[0]; x.p.nota = b; z.vistas = (z.vistas || 0) + 1; return x; };
    const total = F.length, um = async i => { for (let x;;) { z.seg(); const q = !tudo && F.length && !z.pronto() && Math.min(...F.map(nota)) > -12 ? z.duvida?.() : null; if (q) { await q(); z.olha?.(); z.avisa.estado?.({ fase: 'ocr', W: z.quadro(), pags: [feitas, total] }); await pausa(); continue; } if (!(x = tira())) break; z.seg(); if (x.p.pendente) await z.s.ate(le1(m, x.d, x.p)); z.seg(); feitas++; z.avisa.progresso?.(`Lendo a página ${x.p.numero} do documento ${x.d.doc.numero}, que é digitalizada`, { percentual: 35 + Math.round(60 * feitas / Math.max(1, total)) }); x.p.usada = z.s; await z.usa(x.d, x.p, true); z.olha?.(); z.avisa.estado?.({ fase: 'ocr', W: z.quadro(), pags: [feitas, total] }); await pausa(); } };
    let solta; const feito = new Promise(r => { solta = r; }), olha = () => { if (!tudo && z.pronto()) solta(); }; z.olha = olha; olha(); const T = Promise.all(Array.from({ length: nLeitores() }, (_, i) => um(i))); T.catch(() => {}); await Promise.race([T, feito]);
  }
  async function decimo(o, avisa = {}) {
    const m = await abre(o, avisa); await m.cvCarregarProad(); m.cvDefinirEvento('13', '', 'sistema'); m.CV.parar = false;
    await m.cvConferir(true); const r = m.CV.resultado; if (!r || r.erro) throw Object.assign(new Error(r?.erro || m.AMB.ultima || 'A leitura não terminou.'), { tipo: m.CV.parar ? 'parado' : 'leitura' }); return r;
  }

  /* ---------- férias: pedido da empresa, recibos e comprovantes ---------- */
  const V = s => Math.round(Number(String(s).replace(/\./g, '').replace(',', '.')) * 100) / 100, nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const iso = s => { if (/^\d{4}-\d{2}-\d{2}/.test(String(s || ''))) return String(s).slice(0, 10); const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m && +m[2] <= 12 && +m[1] <= 31 ? `${m[3]}-${m[2]}-${m[1]}` : null; }, DIN = /(?<![\d.,])\d{1,3}(?:\.\d{3})*,\d{2}(?!\d)/g, DT = /(?<!\d)\d{2}\/\d{2}\/\d{4}(?!\d)/g, r2 = v => Math.round(v * 100) / 100, dig = s => String(s || '').replace(/\D/g, '');
  const cpfOk = c => { if (!/^\d{11}$/.test(c) || /^(\d)\1+$/.test(c)) return false; for (const k of [9, 10]) { let t = 0; for (let i = 0; i < k; i++) t += +c[i] * (k + 1 - i); if (t * 10 % 11 % 10 !== +c[k]) return false; } return true; };
  const pes = (d, pag, x) => ({ nome: x.nome, cpf: x.cpf ? x.cpf.padStart(11, '0') : '', posto: x.posto || 'Posto não informado', local: x.local, trtIni: x.i > 4 ? x.dt[0] : null, trtFim: null, adm: x.i > 5 ? x.dt[x.i - 5] : x.i > 4 ? x.dt[0] : null, aqIni: x.dt[x.i - 4], aqFim: x.dt[x.i - 3], gozoIni: x.dt[x.i - 2], gozoFim: x.dt[x.i - 1], gozo: x.gozo, abonoDias: x.abD, solF: x.fer, solA: x.ab, sol: r2(x.fer + x.ab), encS: x.enc, pago: null, abonoPago: x.abD ? null : 0, somaOk: Math.abs(x.fer + x.ab + x.enc - x.tot) < .03, falta: [], sr: { fer: null, enc: null }, real: true, onde: { doc: d.doc.numero, pag } });
  // Tabela da "Solicitação de Resgate - Férias": uma linha por pessoa, com as quatro últimas datas = período aquisitivo e fruição.
  // Primeiro pela posição de cada célula na página (aguenta nome quebrado em duas linhas); se não der, linha por linha.
  async function tabelaFerias(m, d) {
    if (d.formato !== 'pdf' && !d.paginas?.length) return []; await m.cvGarantirBytes(d); const t = pdfjsLib.getDocument({ data: d.bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 }), W = [];
    try {
      const pdf = await t.promise;
      for (const p of d.paginas) {
        if (!/frui[cç][aã]o/i.test(p.texto || '') || !/R\s*\$/.test(p.texto || '')) continue; const pg = await pdf.getPage(p.numero), vp = pg.getViewport({ scale: 1 }), c = await pg.getTextContent(), I = [];
        for (const z of c.items) { const s = z.str.trim(); if (!s) continue; const q = pdfjsLib.Util.transform(vp.transform, z.transform), ang = Math.abs(q[1]) > Math.abs(q[0]) * .5; if (ang) continue; const h = Math.hypot(q[2], q[3]) || 6; I.push({ s, x: q[4], x2: q[4] + z.width * vp.scale, y: q[5] - h / 2, h }); }
        const cen = z => (z.x + z.x2) / 2, H = re => I.filter(z => re.test(z.s)).sort((a, b) => a.y - b.y)[0], hT = H(/^terceirizado/i), hP = H(/^posto/i), hL = H(/^localidade/i); if (!hT || !hP || !hL) continue;
        const din = I.filter(z => /\d,\d{2}$/.test(z.s) && z.y > hT.y), A = I.filter(z => /^\d{1,3}$/.test(z.s) && z.x2 < hT.x && z.y > hT.y && z.x < vp.width * .12).sort((a, b) => a.y - b.y); if (!A.length) continue;
        A.forEach((a, k) => {
          const sup = k ? (A[k - 1].y + a.y) / 2 : a.y - (A[1] ? (A[1].y - a.y) / 2 : 14), inf = A[k + 1] ? (a.y + A[k + 1].y) / 2 : a.y + (k ? (a.y - A[k - 1].y) / 2 : 14), L = I.filter(z => z !== a && z.y > sup && z.y <= inf).sort((x, y) => x.x - y.x), R = din.filter(z => z.y > sup && z.y <= inf).sort((x, y) => x.x - y.x).map(z => V(z.s.match(DIN)?.at(-1) || '0')); if (R.length < 2) return;
          const jt = l => l.sort((x, y) => Math.abs(x.y - y.y) > 3 ? x.y - y.y : x.x - y.x).map(z => z.s).join(' ').replace(/\s+/g, ' ').trim(), cp = L.find(z => z.x2 < hP.x && /^(?:\d{3}\.?\d{3}\.?\d{3}-?\d{2}|\d{9,11})$/.test(z.s.replace(/\s/g, ''))), Dd = L.filter(z => /^\d{2}\/\d{2}\/\d{4}$/.test(z.s)), x1 = Dd[0]?.x ?? hL.x2 + 40, tx = L.filter(z => z !== cp && z.x < x1 - 1 && !/^\d{2}\/\d{2}\/\d{4}$/.test(z.s) && !/^R?\s*\$/.test(z.s)), bP = (cen(hT) + cen(hP)) / 2, bL = (cen(hP) + cen(hL)) / 2;
          const n = L.filter(z => /^\d{1,2}$/.test(z.s) && Dd.length && z.x > Dd.at(-1).x2 - 2).map(z => +z.s), cel = f => jt(tx.filter(z => f(cen(z)))); W.push({ pg: p.numero, cpf: dig(cp?.s), nome: cel(x => x < bP), posto: cel(x => x >= bP && x < bL), local: cel(x => x >= bL), dt: Dd.map(z => iso(z.s)), n, R, trac: L.filter(z => /^(?:R\$\s*)?-$/.test(z.s) && z.x > (Dd.at(-1)?.x2 || 0)).length });
        });
      }
    } finally { await t.destroy().catch(() => {}); }
    return W.filter(w => w.nome && w.dt.length >= 4);
  }
  async function pedidoFerias(m, d) {
    const T = d.paginas.map(p => p.texto || '').join('\n'), W = [], av = [], tb = await tabelaFerias(m, d).catch(() => []);
    for (const x of tb) { const i = x.dt.length, tot = x.R.at(-1), enc = x.R.length > 2 ? x.R.at(-2) : 0, ab = x.R.length > 3 ? x.R[1] : 0, abD = x.n.length > 2 ? x.n[1] : 0; W.push(pes(d, x.pg, { nome: x.nome, cpf: x.cpf, posto: x.posto, local: x.local, dt: x.dt, i, fer: x.R[0], ab, enc, tot, gozo: x.n[0] || 0, abD })); }
    if (!W.length) for (const p of d.paginas) for (const l of (p.texto || '').split('\n')) {
      const x = l.match(/^\s*\d{1,3}\s+(?=\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)|\d{9,11}\s)(\d{3}\.?\d{3}\.?\d{3}-?\d{2}|\d{9,11})\s+(.+)$/); if (!x) continue;
      const D = [...x[2].matchAll(DT)], R = [...x[2].matchAll(DIN)].map(z => V(z[0])); if (D.length < 5 || R.length < 2) continue;
      const cab = x[2].slice(0, D[0].index).trim(), dt = D.map(z => iso(z[0])), i = dt.length, meio = x[2].slice(D.at(-1).index + 10).split(/R\s*\$|(?=\d{1,3}(?:\.\d{3})*,\d{2})/)[0], n = (meio.match(/\d+/g) || []).map(Number);
      const nome = (cab.match(/^(?:[A-ZÀ-Ú][A-ZÀ-Ú'´`.-]*(?:\s+|$))+/) || [cab])[0].trim(), resto = cab.slice(nome.length).trim(), fp = [...resto.matchAll(/\d+\s*h\b|%\s*insalubridade|insalubridade|\bGAF\b|periculosidade|noturno|diurno|\b(?:I{1,3}|IV|[A-D])\b/gi)].at(-1), cp = fp ? fp.index + fp[0].length : resto.lastIndexOf('  ') > 0 ? resto.lastIndexOf('  ') : resto.length;
      const tot = R.at(-1), enc = R.length > 2 ? R.at(-2) : 0, ab = R.length > 3 ? R[1] : 0, fer = R[0], gozo = n[0] || 0, abD = n.length > 2 ? n[1] : 0;
      W.push(pes(d, p.numero, { nome, cpf: dig(x[1]), posto: resto.slice(0, cp).trim(), local: resto.slice(cp).trim(), dt, i, fer, ab, enc, tot, gozo, abD }));
    }
    W.forEach((w, k) => { if (!w.somaOk) av.push(`Na pessoa ${k + 1} do pedido, a soma não bate com o total. Confira.`); if (!cpfOk(w.cpf)) av.push(`O CPF da pessoa ${k + 1} do pedido está incompleto ou inválido. Confira.`); });
    const c = T.match(/contrato\s*:?\s*(?:n[º°o.]*\s*)?(\d{2}SR\d{3}|\d{2,4}\s*-\s*\d{3,5}(?:\/\d{4})?|\d{1,5}\/\d{4})/i), tx = T.slice(0, 200000).match(/contratada\s*:?[^\n]*?(\d{1,2},\d{2})\s*%/i) || T.match(/encargos\s+prev[^%]{0,160}?(\d{2},\d{2})\s*%/i), emp = T.match(/contratada\s*:\s*([^\n]+?)\s*(?:\d{1,2},\d{2}\s*%|\n|$)/i), dp = T.match(/\bdata\s*:\s*(\d{2}\/\d{2}\/\d{4})/i), rq = T.match(/requerimento\s*:\s*([^\n]{2,24}?)(?:\s{2,}|\n|$)/i), cn = T.match(/cnpj\s*:?\s*(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/i);
    return { w: W, ct: c?.[1]?.replace(/\s/g, '') || '', tx: tx ? V(tx[1]) / 100 : null, emp: emp?.[1]?.trim() || '', data: iso(dp?.[1]), req: rq?.[1]?.trim() || '', cnpj: cn?.[1] || '', av };
  }
  // Recibo: as verbas precisam somar o total, e total menos descontos precisa dar o líquido. Sem isso, o valor não entra sozinho.
  function recibo(t) {
    const n = nk(t); if (/FERIAS ADIANTADAS|ADTO FERIAS|HORAS NORMAIS|FERIAS NA COMPETENCIA|SALARIO MENSALISTA|DIAS TRABALHADOS/.test(n)) return null; if (!/RECIB[OI]?D[EO](?:PAGAMENTOD[EO])?FER.{0,2}AS/.test(nk(t.replace(/[|\][]/g, 'I').replace(/1(?=[A-Za-zÀ-ú])/g, 'I')).replace(/ /g, '').replace(/0/g, 'O')) && !(/FERIAS/.test(n) && /1\s*3/.test(n) && /LIQUIDO/.test(n))) return null;
    const L = []; let tot = null, liq = null, parou = false;
    for (const l of t.split('\n')) {
      const q = nk(l), R = [...l.matchAll(DIN)].map(z => V(z[0])); if (!R.length) continue;
      if (/^\W*T[O0]TA[IL1]/.test(q) || /TOTAIS/.test(q)) { if (!tot) tot = R; parou = true; continue; }
      if (/LIQUIDO/.test(q)) { liq ??= R[0]; parou = true; continue; }
      if (parou) continue; const c = q.match(/^(\d{3,4}|\d \d{3})\s+(.+)$/); if (!c || !/[A-Z]{3}/.test(c[2])) continue;
      L.push({ c: c[1].replace(' ', ''), d: c[2].replace(/\s*[\d ]+(?:R)?\s*$/, ''), v: R.at(-1), desc: /INSS|IRRF|\bIR\b|PENS|DESC|ADIANT|LIQUIDO|EMPREST|FALTA/.test(c[2]) });
    }
    if (!L.length) return { fecha: false };
    const pv = L.filter(x => !x.desc), sp = r2(pv.reduce((a, x) => a + x.v, 0)), sd = r2(L.filter(x => x.desc).reduce((a, x) => a + x.v, 0)), bruto = tot?.[0] ?? null, desc = tot?.length > 1 ? tot[1] : null;
    const a = bruto != null && Math.abs(sp - bruto) < .02, b = liq != null && (Math.abs(r2((bruto ?? sp) - (desc ?? sd)) - liq) < .02 || bruto != null && bruto > liq && Math.abs(sp - bruto) < .02 && [...t.matchAll(DIN)].some(z => Math.abs(V(z[0]) - r2(bruto - liq)) < .005)), fora = pv.filter(x => !/FERIAS|FER\b|1\s*3|TERCO|ABONO|PECUN|MEDIA|ADIC|INSALUB|PERICUL|NOTURN|GAF|GRATIF|DSR|REFLEX/.test(x.d));
    // Com uma verba ilegível, o abono só vale se for provado: pelo terço dele, ou pelo que sobra do total depois das férias e do terço delas.
    const abonoProvado = () => { const ab = x => /[AO]B[O0]N|AEON|PECUN/.test(x.d), te = x => /1\s*[3B8]\s*(?:D|S|F|$)|TERC/.test(x.d), so = f => r2(pv.filter(f).reduce((k, x) => k + x.v, 0)), A = so(x => ab(x) && !te(x)), TA = so(x => ab(x) && te(x)), F = so(x => !ab(x) && !te(x)), TF = so(x => !ab(x) && te(x)); if (!A && !TA) return 0; if (F && Math.abs(TF - F / 3) < .02) return r2(bruto - F - TF); return A && Math.abs(TA - A / 3) < .02 ? r2(A + TA) : null; };
    // Uma verba pode ter saído ilegível. Se bruto, descontos e líquido, lidos em três lugares, confirmam um ao outro e nada de fora aparece, o bruto vale.
    if (!a && b && bruto != null && desc != null && liq != null && desc > 0 && sp <= bruto + .02 && !fora.length && pv.some(x => /F.?RIAS/.test(x.d))) return { fecha: true, dedu: true, pago: bruto, abono: abonoProvado(), liq, bruto, verbas: pv, fora: [], datas: [...t.matchAll(DT)].map(z => iso(z[0])) };
    return { fecha: a && b, parcial: a !== b && (a || b), pago: r2(sp - fora.reduce((q, x) => q + x.v, 0)), abono: r2(pv.filter(x => /ABONO|PECUN/.test(x.d)).reduce((q, x) => q + x.v, 0)), liq: liq ?? r2(sp - sd), bruto, verbas: pv, fora: fora.map(x => x.d), datas: [...t.matchAll(DT)].map(z => iso(z[0])) };
  }
  /* Cada leitura pode ter perdido uma verba diferente. Junta pelo código da verba e só aceita se houver uma única combinação de valores LIDOS
   * que feche com o total, os descontos e o líquido. Nada é deduzido. */
  function juntaRec(R) {
    const X = R.filter(r => r.verbas?.length && r.bruto != null && r.liq != null && r.fecha); if (R.length < 2 || !X.length) return null; const br = X[0].bruto; if (X.some(r => r.bruto !== br || r.liq !== X[0].liq || r.fora.length)) return null;
    const G = new Map(); for (const r of R) for (const v of r.verbas || []) { if (!v.c) return null; const g = G.get(v.c) || G.set(v.c, { d: [], v: new Set() }).get(v.c); g.d.push(v.d); g.v.add(v.v); } const K = [...G.values()]; if (K.length > 10 || K.reduce((a, g) => a * g.v.size, 1) > 4096) return null;
    const S = []; const f = (i, t, V) => { if (t > br + .02) return; if (i === K.length) { if (Math.abs(t - br) < .02) S.push([...V]); return; } for (const v of K[i].v) f(i + 1, r2(t + v), [...V, v]); }; f(0, 0, []); if (S.length !== 1) return null;
    const vb = K.map((g, i) => ({ c: '', d: g.d.sort((a, b) => b.length - a.length)[0], v: S[0][i], desc: false })), ab = r2(vb.filter((_, i) => /[AO]B[O0]N|AEON|PECUN/.test(K[i].d.join(' '))).reduce((a, x) => a + x.v, 0)); return { ...X[0], fecha: true, dedu: false, via: 'mix', pago: br, abono: ab, verbas: vb };
  }
  /* Contracheque com "diferença de férias": complemento pago na folha, em geral por reajuste. Só vale o contracheque de uma única pessoa, com o mês escrito.
   * Em cada linha: código, nome da verba, índice e valor. Desconto e INSS sobre a diferença ficam de fora. */
  function difFerias(t) {
    const n = nk(t); if (!/DEMONSTRATIVO DE PAGAMENTO|RECIBO DE PAGAMENTO|CONTRA ?CHEQUE|HOLERITE/.test(n) || /RECIBO D[EO] (?:PAGAMENTO D[EO] )?FERIAS/.test(n)) return null;
    const C = [...new Set([...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-\d{2}/g)].map(x => dig(x[0])).filter(cpfOk))], mes = t.match(/(?:Refer[eê]ncia|Compet[eê]ncia|M[eê]s)[^\d\n]{0,12}(\d{2})\/(\d{4})/i); if (C.length !== 1 || !mes) return null; let fer = 0, abono = 0;
    for (const l of t.split('\n')) for (const x of l.matchAll(/(INSS\s+|IRRF?\s+|DESC\S*\s+(?:DE\s+)?)?DIFEREN[CÇ]A\s+(?:D[EAO]S?\s+)?([^\d\n]*?(?:1\/3)?[^\d\n]*?(?:F[EÉ]RIAS|ABONO)[^\d\n]*?)\s+(\d[\d.]*,\d{2,3})(?:\s+(\d[\d.]*,\d{2})(?!\d))?/gi)) { if (x[1]) continue; const c = x[4] ?? (/,\d{2}$/.test(x[3]) ? x[3] : null); if (c) /ABONO/i.test(x[2]) ? abono = r2(abono + V(c)) : fer = r2(fer + V(c)); }
    if (!(fer + abono > 0)) return null; const q = t.match(/(?:Valor\s+l[ií]quido|l[ií]quido(?:\s+a\s+receber)?)[^\d\n]{0,8}(\d[\d.]*,\d{2})/i); return { cpf: C[0], mes: `${mes[2]}-${mes[1]}`, fer, abono, liq: q ? V(q[1]) : null };
  }
  // Apaga as linhas da tabela, que atrapalham a leitura dos números, em uma cópia ampliada da página.
  function semLinhas(cv) {
    const c = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height, im = c.getImageData(0, 0, W, H), p = im.data, esc = new Uint8Array(W * H), ap = new Uint8Array(W * H); let s = 0;
    for (let i = 0; i < W * H; i++) s += p[i * 4]; const lim = Math.min(170, s / (W * H) * .72); for (let i = 0; i < W * H; i++) { const y = .299 * p[i * 4] + .587 * p[i * 4 + 1] + .114 * p[i * 4 + 2]; esc[i] = y < lim ? 1 : 0; }
    let tinta = 0; for (let i = 0; i < W * H; i++) tinta += esc[i];
    const hor = Math.round(W * .035), ver = Math.round(H * .02);
    for (let y = 0; y < H; y++) for (let x = 0, k = 0; x <= W; x++) if (x < W && esc[y * W + x]) k++; else { if (k > hor) ap.fill(1, y * W + x - k, y * W + x); k = 0; }
    for (let x = 0; x < W; x++) for (let y = 0, k = 0; y <= H; y++) if (y < H && esc[y * W + x]) k++; else { if (k > ver) for (let q = y - k; q < y; q++) ap[q * W + x] = 1; k = 0; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (ap[i] || x && ap[i - 1] || x < W - 1 && ap[i + 1] || y && ap[i - W] || y < H - 1 && ap[i + W]) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255; }
    c.putImageData(im, 0, 0); return tinta / (W * H);
  }
  // Leitores de página digitalizada, fora da tela para nada travar: no máximo dois (três em máquina com 12 núcleos ou mais), cada um com o nível rápido e o cuidadoso.
  const LT = []; let pedidoN = 0; const nLeitores = () => (h => h >= 12 ? 3 : h >= 2 ? Math.min(2, h) : 1)(navigator.hardwareConcurrency || 2);
  const acertaNum = t => t.replace(/(R ?[$S5] ?\d{1,3}(?:\.\d{3})*):(?=\d\d(?!\d))/g, '$1,').replace(/(?<![\d.,:;/])(\d{1,3})[:;](?=\d{3},\d\d(?!\d))/g, '$1.').replace(/(?<![\d.,:;/])(\d{1,3})(\d{3}),(\d\d)(?![\d.,])/g, '$1.$2,$3').replace(/\bR\s*[S5$]\s*(?=\d)/g, 'R$ ').replace(/(?<![\d.,/])\d{1,3}(?:[. ]\d{3})+[., ]\d{2}(?![\d/.])/g, x => { const n = x.replace(/\D/g, ''), i = n.slice(0, -2); return i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + n.slice(-2); }).replace(/(?<![\d.,/])(\d{1,3})[.](\d{2})(?![\d/.,])/g, '$1,$2');
  function trabalhador(i) {
    if (LT[i]) return LT[i]; const e = new Map(), w = new Worker(B + 'ocr.worker.js'), o = LT[i] = { w, e, n: 0, quente: {} }, cai = m => { for (const q of e.values()) { clearTimeout(q.t); q.no(m); } e.clear(); w.terminate(); if (LT[i] === o) LT[i] = null; }; o.cai = cai;
    w.onmessage = ({ data: r }) => { const q = e.get(r.id); if (!q) return; e.delete(r.id); clearTimeout(q.t); o.n--; o.quente[q.nivel] = true; r.erro ? q.no(new Error(r.erro)) : q.ok(r); }; w.onerror = x => cai(new Error(x.message || 'O leitor de páginas parou.')); return o;
  }
  function pede(bmp, forte, antes) {
    let i = 0; for (let k = 0; k < nLeitores(); k++) if ((LT[k]?.n || 0) < (LT[i]?.n || 0)) i = k; const o = trabalhador(i), nivel = forte ? 'p' : 'r'; o.n++;
    return new Promise((ok, no) => { const id = ++pedidoN; o.e.set(id, { ok, no, nivel, t: setTimeout(() => o.cai(new Error('O leitor de páginas demorou demais.')), o.quente[nivel] ? 90000 : 180000) }); o.w.postMessage({ id, base: B, bmp, forte: !!forte, antes }, [bmp]); });
  }
  // Carrega o leitor enquanto os documentos ainda estão sendo abertos.
  const aquece = () => { for (let i = 0; i < nLeitores(); i++) trabalhador(i).w.postMessage({ id: 0, base: B, aquece: 1 }); };
  const fechaForte = () => { for (const o of LT) o?.cai(Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' })); LT.length = 0; };
  async function imagem(m, d, p, forte, rot, dpi = 300, antes = null) { const cv = await pinta(m, d, p, dpi, 3600, dpi < 200 ? 1300 : 3000, rot); try { if (tinta(cv) < .0004) return null; const r = await pede(await createImageBitmap(cv), forte, antes); return { t: acertaNum(r.texto), P: r.P, c: r.confianca, alta: r.alta, n: r.caixas, volta: r.volta }; } finally { cv.width = cv.height = 0; } }
  // Página avulsa, sem abrir o motor de análise: usada na CI para o e-mail à Caixa e para os comprovantes que vêm como imagem.
  async function avulsa(buf, pags, alto = 1) {
    // O leitor de texto (pdf.js 4) ocupa o mesmo nome na página: aqui precisa ser o 3, que também abre imagem JBIG2 e JPEG 2000.
    if (!/^3\./.test(window.pdfjsLib?.version || '')) await script(B + 'pdf3.min.js'); const J = window.pdfjsLib; J.GlobalWorkerOptions.workerSrc = B + 'pdf3.worker.min.js'; const t = J.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, verbosity: 0 }), X = [];
    try { const d = await t.promise; for (const i of pags.filter(i => i <= d.numPages)) { const p = await d.getPage(i), a = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: Math.min(3.5, 2200 / Math.max(a.width, a.height)) }), cv = document.createElement('canvas'); cv.width = Math.round(v.width); cv.height = Math.round(v.height * alto); try { await p.render({ canvasContext: cv.getContext('2d', { willReadFrequently: true }), viewport: v, background: '#fff' }).promise; X.push(tinta(cv) < .0004 ? '' : acertaNum((await pede(await createImageBitmap(cv), false, null)).texto)); } finally { cv.width = cv.height = 0; p.cleanup(); } } return X; } finally { await t.destroy().catch(() => {}); }
  }
  // Página em branco, medida em miniatura.
  function tinta(cv) { const e = 500 / Math.max(cv.width, cv.height), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cv.width * e)); c.height = Math.max(1, Math.round(cv.height * e)); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, c.width, c.height); const q = g.getImageData(0, 0, c.width, c.height).data; let s = 0, k = 0; for (let i = 0; i < q.length; i += 4) s += q[i + 1]; const m = s / (q.length / 4) - 18; for (let i = 0; i < q.length; i += 4) if (q[i + 1] < m) k++; return k / (q.length / 4); }
  // Terceira opinião, de outra família de leitor (Tesseract, sem as linhas da tabela). Só entra quando os dois níveis não fecham a conta.
  async function outro(m, d, p, i = 0) { const cv = await pinta(m, d, p, 300, 3600, 2000); try { semLinhas(cv); const w = await m.cvWorker(i); await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }); const r = (await w.recognize(cv)).data; return { t: r.text || '', P: (r.words || []).map(q => [q.text, q.bbox.x0, (q.bbox.y0 + q.bbox.y1) / 2, q.bbox.x1 - q.bbox.x0, q.bbox.y1 - q.bbox.y0]) }; } finally { cv.width = cv.height = 0; } }
  const perto = (a, b) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) if (a[i] === b[j]) { i++; j++; } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
  const parecido = (w, T) => { const N = nk(w.nome).split(' ').filter(x => x.length > 2), k = N.filter(x => T.some(y => perto(x, y))).length; return N.length > 1 && k >= Math.max(2, N.length - (N.length > 3 ? 1 : 0)); };
  const pessoas = (W, t) => { const e = exatas(W, t); if (e.length) return e; const T = nk(t).split(' '); return W.filter(w => parecido(w, T)); };
  const exatas = (W, t) => { const n = ' ' + nk(t) + ' ', g = new Set(dig(t).length ? [...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g)].map(x => dig(x[0])) : []); return W.filter(w => g.has(w.cpf) || n.includes(' ' + nk(w.nome) + ' ') || (() => { const T = nk(w.nome).split(' ').filter(x => x.length > 2); return T.length > 2 && T.every(x => n.includes(' ' + x + ' ')); })()); };
  // TRCT pela posição: cada valor pertence ao campo que está acima ou à esquerda dele, na mesma coluna. O campo é reconhecido pelo nome, com tolerância a letras trocadas; o código impresso só ajuda.
  // P = [[texto, x, y (centro), largura, altura], ...]
  const solta=s=>acertaNum(String(s)).replace(/(\d,\d\d)(?=\d)/g,'$1 ').replace(/([a-zà-ú])(?=\d)/g,'$1 ').replace(/([a-zà-ú]{3})(?=[A-ZÀ-Ú][a-zà-ú])/g,'$1 ').replace(/([A-ZÀ-Úa-zà-ú]{3,}[.:]?)(?=(?:R\$)?\d{1,3}(?:\.\d{3})*,\d\d)/g,'$1 ').replace(/\b(T[O0]TAL|VAL[O0]R)(?=[A-ZÀ-Ú]{4})/gi,'$1 ').replace(/(,\d\d)(?=[|A-Za-z]{2})/g,'$1 ');
  function palavras(I){const O=[];for(let[s,x,y,w,h]of I){s=solta(s);const n=s.length||1;for(const m of s.matchAll(/\S+/g))O.push({s:m[0],x:x+w*m.index/n,w:w*m[0].length/n,y,h:h||8})}return O}
  const DV=/^(?:R[$S5])?(\d{1,3}(?:\.\d{3})*,\d{2})$/;
  const junto=s=>nk(s).replace(/ /g,'').replace(/0/g,'O').replace(/[1|L]/g,'I').replace(/5/g,'S').replace(/8/g,'B');
  const NOME=[[63,'13 SALARIO PROPORC'],[63,'13O SALARIO PROPORC'],[63,'PERICULOSIDADE 13O PROP'],[64,'13 SALARIO EXERC'],[64,'13O SALARIO EXERC'],[70,'13 SALARIO AVISO'],[70,'13O SALARIO AVISO'],[65,'FERIAS PROPORC'],[65,'PERIC FERIAS RESCISAO'],[66,'FERIAS VENC'],[71,'FERIAS AVISO PREVIO'],[68,'TERCO CONSTITUC'],[69,'AVISO PREVIO INDENIZADO'],[62,'SALARIO FAMILIA'],[99,'AJUSTE DO SALDO DEVEDOR'],[99,'AJUSTE DE SALDO DEVEDOR'],[50,'SALDO DE'],[51,'COMISSOES'],[52,'GRATIFICACAO'],[53,'ADIC DE INSALUBRIDADE'],[54,'ADIC DE PERICULOSIDADE'],[55,'ADIC NOTURNO'],[56,'HORAS EXTRAS'],[57,'GORJETAS'],[58,'DESCANSO SEMANAL'],[59,'REFLEXO DO DSR'],[60,'MULTA ART 477'],[61,'MULTA ART 479'],[95,'OUTRAS VERBAS'],['B','TOTAL BRUTO'],['D','TOTAL DEDUCOES'],['D','TOTAL DAS DEDUCOES'],['L','VALOR LIQUIDO']].map(([c,n])=>[c,junto(n)]);
  // distância até o melhor começo de b, que pode ser mais comprido que a
  function dist(a,b){let u=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const v=[i];for(let j=1;j<=b.length;j++)v[j]=Math.min(u[j]+1,v[j-1]+1,u[j-1]+(a[i-1]===b[j-1]?0:1));u=v}return Math.min(...u)}
  function rotulo(t){let m=[9,null],s=9;for(const[c,n]of NOME){if(t.length<n.length*.72)continue;const d=dist(n,t.slice(0,n.length+4))/n.length;if(d<m[0]){if(m[1]!==c)s=m[0];m=[d,c,n.length]}else if(c!==m[1]&&d<s)s=d}return m[0]<=.26&&s-m[0]>.08?[m[1],m[2]]:null}
  // Primeiro, o campo é reconhecido pelo nome. Se a conta não fecha, uma segunda passada confia no código impresso ("65.1 Médias Ad.Not Férias Resc"), desde que o nome ao lado combine com ele.
  function trctPos(I){const a=trctPos1(I);if(!a||a.fecha&&a.terco)return a;const b=trctPos1(I,true);return b?.fecha&&b.terco?b:a}
  function codCel(l,H){const O=[];for(let i=0;i<l.q.length-1;i++){const p=l.q[i],m=DV.test(p.s)?null:/^\D?([5-9]\d)(?:[.,:]\d{1,2})?\D?$/.exec(p.s);if(!m)continue;let f=p.x+p.w,j=i+1;const W=[];while(j<l.q.length&&!DV.test(l.q[j].s)&&l.q[j].x-f<H*2.8&&!(W.length&&/^[5-9]\d[.,]\d{1,2}$/.test(l.q[j].s))){W.push(l.q[j]);f=l.q[j].x+l.q[j].w;j++}
    const t=nk(W.map(q=>q.s).join(' '));if(!/[A-Z]{3}/.test(t))continue;const F=/F.?RIAS/.test(t),T=/(?:^| )13|DECIMO/.test(t),e=/AVISO/.test(t)?(F?'71':T?'70':'69'):F?(/PROPORC/.test(t)?'65':/VENC/.test(t)?'66':''):T?(/EXERC/.test(t)?'64':/PROPORC/.test(t)?'63':''):'';if(e&&e!==m[1]||!CAMPO[m[1]]?.test(t))continue;O.push({c:m[1],p,W});i=j-1}return O}
  function trctPos1(I,cel){
    const P=palavras(I.map(q=>/\d[^\S\n]*(?:%|horas?\b)/i.test(q[0])?[semPct(q[0]),...q.slice(1)]:q));if(P.length<40)return null;const hs=P.map(p=>p.h).sort((a,b)=>a-b),H=hs[hs.length>>1]||8;
    const val=P.map(p=>({p,m:p.s.match(DV)})).filter(q=>q.m).map(q=>({...q.p,v:V(q.m[1])}));if(val.length<4)return null;
    // nomes de campo: começam em qualquer palavra e seguem na mesma linha até um vão ou um valor
    const Y=[...P].sort((a,b)=>a.y-b.y),L=[];for(const p of Y){const u=L.at(-1);if(u&&Math.abs(u.y-p.y)<H*.7){u.q.push(p);u.y=u.q.reduce((t,q)=>t+q.y,0)/u.q.length}else L.push({y:p.y,q:[p]})}
    const cod=[],us=new Set();for(const l of L){l.q.sort((a,b)=>a.x-b.x);if(cel)for(const o of codCel(l,H)){cod.push({c:o.c,x:o.p.x,y:l.y,ok:true});for(const q of[o.p,...o.W])us.add(q)}for(let i=0;i<l.q.length;i++){if(us.has(l.q[i]))continue;let t='',f=l.q[i].x;const pos=[];for(let j=i;j<l.q.length&&t.length<30;j++){const q=l.q[j];if(DV.test(q.s)||j>i&&q.x-f>H*2.8)break;t+=junto(q.s);pos.push([t.length,j]);f=q.x+q.w}if(t.length<5)continue;const R=rotulo(t);if(!R)continue;const c=R[0],i0=i;const a=l.q[i-1],u=cod.at(-1),x=a&&!DV.test(a.s)&&l.q[i].x-a.x-a.w<H*1.6&&/^\D?\d{2}\D?[\d.:\-|]*$/.test(a.s)&&!/^\D?[5-9]\d\D?[\d.:\-|]*$/.test(l.q[i].s)?a.x:l.q[i].x;if(u&&u.c===String(c)&&u.y===l.y&&x-u.x<H*8)continue;cod.push({c:String(c),x,y:l.y,ok:true});i=Math.max(i0,(pos.find(p=>p[0]>=R[1]-1)||pos.at(-1))[1])}}
    const br=cod.filter(c=>c.c==='B').at(-1);if(!br)return null;
    // código impresso com nome desconhecido também ocupa lugar: o valor dele não pode cair no vizinho
    for(const l of L)for(let i=0;i<l.q.length-1;i++){const p=l.q[i],m=p.s.match(/^([5-9]\d)(?:[.,]\d{1,2})?$/);if(!m||!/[A-Za-zÀ-ú(]{3}/.test(l.q[i+1].s)||l.q[i+1].x-p.x-p.w>H*2.2||cod.some(c=>Math.abs(c.y-l.y)<H*.5&&Math.abs(c.x-p.x)<H*4))continue;cod.push({c:m[1],x:p.x,y:l.y,ok:false})}
    const C=cod.filter(c=>/^\d/.test(c.c)&&c.y<br.y+H*.6),top=Math.min(...C.filter(c=>c.ok).map(c=>c.y));if(C.filter(c=>c.ok).length<4)return null;
    const tot=a=>{if(!a)return null;const d=val.filter(v=>v.x>a.x&&Math.abs(v.y-a.y)<H*1.1).sort((x,y)=>x.x-y.x)[0]||val.filter(v=>v.x+v.w>a.x-H*2&&v.x<a.x+H*24&&v.y>a.y&&v.y-a.y<H*3).sort((x,y)=>x.y-y.y||Math.abs(x.x-a.x)-Math.abs(y.x-a.x))[0];return d?(d.tot=1,d.v):null};
    const bruto=tot(br);let ded=tot(cod.filter(c=>c.c==='D').at(-1)),liq=tot(cod.filter(c=>c.c==='L'&&c.y>br.y+H).at(-1));if(bruto==null)return null;
    [ded,liq]=totais(bruto,ded,liq,val.filter(v=>v.y>br.y+H*.5).map(v=>v.v));
    const xs=[];for(const c of[...C].sort((a,b)=>a.x-b.x)){const u=xs.at(-1);if(u&&c.x-u.m<H*5){u.L.push(c);u.m=u.L.reduce((s,q)=>s+q.x,0)/u.L.length}else xs.push({m:c.x,L:[c]})}
    const col=xs.filter(c=>c.L.length>1||C.length<8),S={};let sobra=0;const pq=[];
    for(const v of val){if(v.tot||v.y<top-H*.8||v.y>br.y+H*.3||v.y>br.y-H*.6&&v.x>br.x)continue;if(P.some(q=>/^(?:%|horas?$)/i.test(q.s)&&Math.abs(q.y-v.y)<H*.7&&q.x>=v.x+v.w-1&&q.x-v.x-v.w<H*(/^%/.test(q.s)?1:1.4)))continue;
      const c=col.filter(c=>c.m<v.x+v.w*.3).at(-1),k=c&&c.L.filter(q=>q.y<v.y+H*.8).sort((a,b)=>b.y-a.y)[0];if(!k||v.y-k.y>H*4.5||C.some(q=>q.y>k.y+H*1.2&&q.y<v.y+H*.75)){if(v.v){sobra++;pq.push([v.v,k?.c])}continue}S[k.c]=r2((S[k.c]||0)+v.v);if(v.v&&!k.ok)pq.push([v.v,k.c]);k.us=1}
    const rot=!C.some(k=>S[k.c]&&k.us&&!k.ok),estr=Object.keys(S).some(c=>S[c]&&!CAMPO[c]);
    const soma=r2(Object.values(S).reduce((a,b)=>a+b,0)),v={fv:S[66]||0,fp:S[65]||0,terco:S[68]||0,d13:S[63]||0},t=P.map(p=>p.s).join(' '),cpfs=[...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-\d{2}/g)].map(x=>dig(x[0])).filter(cpfOk);
    return{v,bruto,ded,liq,cpfs,fecha:!sobra&&rot&&!estr&&Math.abs(soma-bruto)<.02&&liq!=null&&Math.abs(bruto-(ded||0)-liq)<.02,terco:Math.abs(v.terco-(v.fv+v.fp+(S[71]||0))/3)<.04||Math.abs(v.terco-(v.fv+v.fp)/3)<.04,aviso:r2((S[70]||0)+(S[71]||0)+(S[64]||0)),S,soma,sobra,rot,estr,pq};
  }
  function trctOcr(t,P){const a=trct(solta(semPct(t)),true),b=P&&trctPos(P),bb=b&&b.fecha&&b.terco;const K=['fv','fp','terco','d13'],K2=[50,63,65,66,68];
    if(a?.fecha&&a.terco!==false){
    // valor que a posição não conseguiu encaixar e o texto pôs em outro campo: dúvida
    if(b?.pq?.some(q=>!K2.some(k=>a.S[k]===q[0])))return{...a,fecha:false};if(!b)return{...firme(a),via:'texto'};if(K.every(k=>b.v[k]===a.v[k]||!b.v[k]&&!b.fecha&&a.v[k]&&!(a.S.x>0)))return{...a,via:'texto'};if(!bb)return{...a,fecha:false}}
    if(bb&&!(a?.fecha))return{...b,via:'pos'};return bb?{...b,fecha:false}:a}
  // Um único algarismo trocado (6 por 8, por exemplo): se só um campo pode absorver a diferença e tudo passa a fechar, o valor certo está provado pela soma.
  const TROCA=new Set(['68','86','38','83','56','65','17','71','08','80','06','60','89','98','35','53','39','93','14','41','09','90','27','72']);
  function trctUm(x){if(!x||x.bruto==null||x.liq==null||Math.abs(x.bruto-(x.ded||0)-x.liq)>=.02||x.S.x>0||x.sobra||x.rot===false)return null;const dif=r2(x.bruto-Object.values(x.S).reduce((a,b)=>a+b,0));if(Math.abs(dif)<.02)return null;const C=[],f3=S=>{const f=k=>S[k]||0;return Math.abs(f(68)-(f(65)+f(66))/3)<.04||Math.abs(f(68)-(f(65)+f(66)+f(71))/3)<.04};
    for(const k in x.S){const a=x.S[k].toFixed(2),n=r2(x.S[k]+dif),b=n.toFixed(2);if(!(x.S[k]>0)||n<=0||a.length!==b.length||!CAMPO[k])continue;const d=[...a].map((c,i)=>c===b[i]?'':c+b[i]).filter(Boolean);if(d.length===1&&TROCA.has(d[0])){const S={...x.S,[k]:n};C.push([S,f3(S)])}}
    const ok=C.filter(c=>c[1]);if(ok.length!==1)return null;const S=ok[0][0];return{...x,S,v:{fv:S[66]||0,fp:S[65]||0,terco:S[68]||0,d13:S[63]||0},fecha:true,terco:true,via:'soma'}}
  function trctMix(L){
    const R=[];for(const[t,P]of L){const a=trct(solta(semPct(t)),true),b=P&&trctPos(P);for(const x of[a,b])if(x)R.push(x)}if(R.length<2)return null;
    const pos=R.filter(x=>x.pq),B0=pos.length>1?pos:R,op=k=>[...new Set(B0.map(x=>x.S[k]||0))],ch=[...new Set(B0.flatMap(x=>Object.keys(x.S)))].filter(k=>k!=='x'&&CAMPO[k]),uni=f=>[...new Set(R.map(f).filter(v=>v!=null))],bs=uni(x=>x.bruto),ds=uni(x=>x.ded),ls=uni(x=>x.liq);
    const tot=[];for(const b of bs)for(const d of ds.length?ds:[0])for(const l of ls)if(Math.abs(b-d-l)<.02)tot.push([b,d,l]);if(!tot.length)return null;
    const vs=ch.map(op);if(vs.reduce((a,v)=>a*v.length,1)>4096)return null;const sol=new Map();
    for(const[b,d,l]of tot){const rec=(i,som,S)=>{if(som>b+.02)return;if(i===ch.length){if(Math.abs(som-b)<.02){const f=k=>S[k]||0,t=Math.abs(f(68)-(f(65)+f(66))/3)<.04||Math.abs(f(68)-(f(65)+f(66)+f(71))/3)<.04;if(t)sol.set([f(63),f(65),f(66),f(68)].join(),{S:{...S},b,d,l})}return}for(const v of vs[i]){S[ch[i]]=v;rec(i+1,r2(som+v),S)}delete S[ch[i]]};rec(0,0,{})}
    if(sol.size!==1)return null;const{S,b,d,l}=[...sol.values()][0];return{v:{fv:S[66]||0,fp:S[65]||0,terco:S[68]||0,d13:S[63]||0},bruto:b,ded:d,liq:l,cpfs:[...new Set(R.flatMap(x=>x.cpfs))],S,fecha:true,terco:true,aviso:r2((S[70]||0)+(S[71]||0)+(S[64]||0)),via:'mix'};
  }
  async function ferias(o, avisa = {}) {
    const [m, volta] = await comeca(o, avisa, 'ferias'); if (!volta) await m.cvCarregarProad(); m.CV.parar = false; if (!volta) m.cvDAtivarSelecao('ferias', '', 'sistema'); m.AMB.guiado = true; aquece(); const z0 = sessao(m, avisa), seg = vigia(m, z0);
    // 1. o pedido, para saber quem e o que procurar
    const docs = m.CV.documentos, cand = docs.filter(d => { const t = Triagem.tipo({ d: d.doc.descricao }), n = nk(d.doc.descricao); return t.g === 'pedido' || /RESGATE|FERIAS$|FERIAS \d{1,2} \d{4}$/.test(n) && !/DIGEST|SURICATE|MAIL|COMUNICA|ENCAMINHA|CERTIDAO|DEMONSTRATIVO|CI SELD|OFICIO|CONDICIONANTE/.test(n); }).filter(d => !/CONDICIONANTE|CERTIDAO|DIGEST|ENVIA|ENCAMINHA/.test(nk(d.doc.descricao))).sort((a, b) => Number(b.doc.numero) - Number(a.doc.numero));
    let ped = m.pedF?.ped ?? null, dp = m.pedF?.dp ?? null; avisa.estado?.({ fase: 'pedido', W: [] });
    if (!ped) await z0.etapa(async () => { for (const d of cand.slice(0, 8)) { seg(); avisa.progresso?.(`Procurando o pedido da empresa: documento ${d.doc.numero}`); await abreDoc(m, d, z0); if (d.paginas?.length && d.paginas.length <= 12) for (const q of d.paginas) if (q.pendente) await z0.ate(le1(m, d, q)); const p = d.paginas?.length ? await pedidoFerias(m, d) : null; if (p?.w.length) { ped = p; dp = d; m.pedF = { ped, dp, W0: JSON.stringify(p.w) }; break; } } });
    if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); if (!ped && z0.fim) throw Object.assign(new Error(z0.fim === 'tempo' ? 'Em 10 minutos, não consegui chegar ao pedido da empresa. O PROAD pode estar lento agora.' : 'Parei antes de achar o pedido da empresa.'), { tipo: 'cedo' });
    if (!ped) throw Object.assign(new Error('Não achei a planilha de solicitação de férias neste PROAD.'), { tipo: 'pedido' }); ped = { ...ped, w: JSON.parse(m.pedF.W0) };
    // 2. só os documentos que podem comprovar o pedido
    const lib = docs.filter(d => { const t = Triagem.tipo({ d: d.doc.descricao }); return d !== dp && (t.le || cand.includes(d)) && !/DEMONSTRATIVO|CERTIDAO|PLANILHA/.test(nk(d.doc.descricao)); });
    for (const d of docs) d.incluir = lib.includes(d) || d === dp;
    // 3. recibo de cada pessoa; se a conta não fecha, entra o segundo leitor
    const W = ped.w, ev = new Map(W.map(w => [w, { rec: [], aviso: [] }])), av = [], BC = Comprovantes.cria(() => W), DF = []; let fo = 0;
    const mais = async (d, p, n) => { while ((p.nL || 1) < n) { const k = (p.nL || 1) + 1; if (k === 2) fo++; avisa.progresso?.(`Conferindo de novo a página ${p.numero} do documento ${d.doc.numero}`); await z0.ate([ler2, lerNovo, ler3][k - 2](m, d, p)).catch(e => { if (e === FIM || e.tipo === 'parado') throw e; av.push(e.message); }); p.nL = k; } };
    // Recibo: vale a leitura que fecha com todas as verbas; depois, a única mistura de verbas entre as leituras que fecha; por último, a provada pelos totais.
    const lidoRec = p => { const R0 = (p.L || []).map(q => recibo(q.t)).filter(Boolean); if (!R0.some(r => r.fecha && !r.dedu)) { const j = juntaRec(R0); if (j) return j; } const R = (p.L ? p.L.map(q => q.t) : [p.texto || '']).map(recibo).filter(Boolean), b = R.find(r => r.fecha && !r.dedu); if (b) return b; const X = R.filter(r => r.verbas?.length && r.bruto != null), n = X[0]?.verbas.length; if (X.length > 1 && n <= 9 && X.every(r => r.verbas.length === n)) { const S = new Map(), op = X[0].verbas.map((_, i) => [...new Set(X.map(r => r.verbas[i].v))]); for (const br of new Set(X.map(r => r.bruto))) { const f = (i, t, V) => { if (i === n) { if (Math.abs(t - br) < .02) S.set(V.join(), { V: [...V], br }); return; } for (const v of op[i]) f(i + 1, r2(t + v), [...V, v]); }; f(0, 0, []); } const l = X.find(r => r.liq != null && r.liq < r.bruto + .01); if (S.size === 1 && l && !l.fora.length) { const { V, br } = [...S.values()][0], ab = r2(V.filter((_, i) => /[AO]B[O0]N|AEON|PECUN/.test(X.map(r => r.verbas[i].d).join(' '))).reduce((a, v) => a + v, 0)); return { ...l, fecha: true, dedu: false, pago: br, bruto: br, abono: ab, verbas: V.map((v, i) => ({ ...X[0].verbas[i], v })) }; } } return R.find(r => r.fecha) || R[0] || null; };
    const usa = async (d, p, ocr) => {
      const tem = w => ev.get(w).rec.some(x => x.fecha) && ev.get(w).aviso.length, junta = () => (p.L || []).map(q => q.t).join('\n') || p.texto || ''; let t = junta(), n = nk(t), Q = ocr ? pessoas(W, t) : exatas(W, t), r = lidoRec(p); const f = { doc: d.doc.numero, pag: p.numero, ocr }; if (!Q.length && !ocr && r) Q = pessoas(W, t);
      const cara = () => r && (!r.fecha || r.dedu || !Q.length) || !r && /F.?RIAS|PER.?ODOS|AQUISI/.test(n) && /RECIBO|L.?QUIDO|ABONO|PROVENTO/.test(n) && (t.match(DIN) || []).length > 2 && !ehAviso(t);
      if (ocr || Q.length && r) for (const k of [2, 3, 4]) { if (!cara() || completo() || !r?.dedu && Q.length && Q.every(tem) || k >= 3 && !r || (p.nL || 1) < k && fo >= 40) break; await mais(d, p, k); seg(); r = lidoRec(p); t = junta(); n = nk(t); const Q2 = pessoas(W, p.L?.at(-1)?.t || ''); if (!Q.length || Q2.length === 1 && r) Q = Q2.length ? Q2 : Q; }
      p.quem = Q; p.interesse = !!Q.length; if (Q.length === 1 && r) { const w = Q[0]; ev.get(w).rec.push({ ...r, ...f, per: r.datas?.includes(w.aqIni) && r.datas?.includes(w.aqFim), goz: r.datas?.includes(w.gozoIni) }); }
      const h = difFerias(t), hw = h && (W.find(w => dig(w.cpf) === h.cpf) || (E => E.length === 1 && [...h.cpf].filter((a, i) => a !== dig(E[0].cpf)[i]).length === 1 ? E[0] : null)(exatas(W, t))); if (hw && !DF.some(x => x.w === hw && x.mes === h.mes && x.fer === h.fer && x.abono === h.abono)) DF.push({ ...h, ...f, w: hw });
      if (Q.length && ehAviso(t)) for (const w of Q) ev.get(w).aviso.push(f);
      BC.poe(t, d, p, ocr);
    };
    const refF = w => w.gozoIni ? Date.parse(w.gozoIni + 'T00:00:00Z') || null : null;
    const unico = v => W.filter(w => ev.get(w).rec.some(x => x.fecha && x.liq === v)).length === 1, temRec = w => ev.get(w).rec.some(x => x.fecha), completo = () => W.every(w => { const e = ev.get(w), r = e.rec.find(x => x.fecha); return r && !r.dedu && e.aviso.length && BC.certo(w, r.liq, r.doc, unico(r.liq), refF(w)); });
    const quadro = () => W.map(w => { const e = ev.get(w), r = e.rec.find(x => x.fecha), c = r && BC.acha(w, r.liq, r.doc, unico(r.liq), refF(w)); return { nome: w.nome, cpf: w.cpf, v: r ? r.pago : null, itens: [['Recibo', r && { doc: r.doc, pag: r.pag, conf: !!r.dedu }], ['Aviso', e.aviso[0]], ['Comprovante', c && { doc: c.doc, pag: c.pag, conf: c.st !== 'ok' }]] }; });
    const provaF = w => { const r = ev.get(w).rec.find(x => x.fecha); return r && BC.acha(w, r.liq, r.doc, unico(r.liq), refF(w)); }, semProva = w => { const e = ev.get(w), r = e.rec.find(x => x.fecha), c = provaF(w); return !r || r.dedu || !e.aviso.length || !c || naPag(c); }, valeF = (w, d, p) => { const e = ev.get(w), r = e.rec.find(x => x.fecha); return !r || r.dedu || !e.aviso.length || vale(provaF(w), d, p); };
    const duvida = () => { const x = fo < 40 && fracas(lib, W.filter(semProva)).find(([d, p]) => !p.vez && p.quem?.some(w => valeF(w, d, p))); if (!x) return null; const [d, p] = x; p.vez = 1; return async () => { await mais(d, p, 2); p.fraca = false; await usa(d, p, true); }; };
    const z = { duvida, W, avisa, seg, usa, s: z0, quadro, pronto: () => completo() || chega(z, W.every(w => { const e = ev.get(w); return e.rec.some(x => x.fecha) && e.aviso.length && provaF(w); })), basta: () => W.every(temRec), bom: /FERIAS|RECIBO|AVISO|COMPROV|FALTANTE|DOCUMENTACAO/, ruim: /FGTS|DARF|INSS|DCTF|PONTO|PIS|COFINS/, resto: 120 }; avisa.estado?.({ fase: 'texto', W: quadro() });
    await z0.etapa(async () => {
      await textos(m, lib, z); await percorre(m, lib, z);
      const releFracas = async () => { for (const [d, p] of fracas(lib, W.filter(semProva))) { if (z.pronto() || fo >= 40) break; seg(); if (!p.quem?.length && z.basta() || p.quem?.length && !p.quem.some(w => valeF(w, d, p))) continue; await mais(d, p, 2); p.fraca = false; await usa(d, p, true); avisa.estado?.({ W: quadro() }); } }; await releFracas();
      // Quem ficou sem recibo: procura também nos documentos que o nome não indicava.
      const resto = docs.filter(d => !lib.includes(d) && d !== dp && Triagem.tipo({ d: d.doc.descricao }).g !== 'sgcv');
      if (!z.basta() && resto.length) { for (const d of resto) d.incluir = true; lib.push(...resto); await textos(m, resto, z); await percorre(m, resto, z); }
      await reve(m, docs, W, provaF, BC, z0, seg, mais, usa);
    });
    clearTimeout(z0.t); if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); const falta = restam(m, lib); avisa.estado?.({ W: quadro(), fase: 'fim' });
    for (const w of W) {
      const e = ev.get(w), R = e.rec.filter(x => x.pago), bom = R.filter(x => x.fecha && (x.per || x.goz)), un = [...new Map((bom.length ? bom : R.filter(x => x.fecha)).sort((a, b) => (a.dedu ? a.abono == null ? 2 : 1 : 0) - (b.dedu ? b.abono == null ? 2 : 1 : 0)).reverse().map(x => [x.pago, x])).values()]; w.leit = { causas: [], avisos: [], cand: [], fontes: {}, duv: [], div: [] };
      if (un.length === 1) { const x = un[0]; w.pago = x.pago; if (w.abonoDias) { w.abonoPago = x.abono || null; if (x.dedu && x.abono == null) w.leit.causas.push('O valor do abono saiu ilegível no recibo. Digite olhando a página.'); } w.leit.fontes.pago = x; if (!x.per && !x.goz) w.leit.duv.push('O recibo foi achado pelo nome, mas as datas não puderam ser conferidas.'); if (x.dedu) w.leit.duv.push('Uma verba do recibo continua ilegível. O valor pago veio do total do recibo, não da soma das verbas.'); if (x.fora.length) w.leit.avisos.push(`Verbas do recibo fora da conta: ${x.fora.join(', ').toLowerCase()}.`); const c = BC.acha(w, x.liq, x.doc, unico(x.liq), refF(w)); if (c) { w.leit.fontes.comp = c; w.leit[c.st === 'divergente' ? 'div' : 'duv'].push(...c.pq); } else { const q = BC.porque(w, x.liq, x.doc, unico(x.liq), refF(w)); w.leit.causas.push(`Comprovante de R$ ${x.liq.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (líquido do recibo) não localizado.${q ? ' ' + q.t : ''}`); } }
      else { w.leit.causas.push(un.length ? 'Há mais de um recibo com valores diferentes. Escolha o certo.' : R.length ? 'O recibo foi achado, mas a soma das verbas não fechou.' : 'Recibo não localizado nas páginas lidas.'); w.leit.cand = [...new Map((un.length ? un : R).map(x => [x.pago, x])).values()].slice(0, 4).map(x => ({ v: { fer: x.pago, abono: x.abono }, doc: x.doc, pag: x.pag, fecha: x.fecha })); }
      if (e.aviso.length) w.leit.fontes.aviso = e.aviso[0]; for (const k in w.leit.fontes) { const x = w.leit.fontes[k]; w.leit.fontes[k] = { doc: x.doc, pag: x.pag, ocr: !!x.ocr, ...(k === 'comp' ? { st: x.st, id: x.id, aut: x.aut } : {}) }; }
      // Complemento pago na folha do mês das férias, ou nos dois seguintes.
      if (w.pago != null && w.gozoIni) { const mz = (d, k = 0) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + k); return x.toISOString().slice(0, 7); }, L = DF.filter(x => x.w === w && x.mes >= mz(w.gozoIni) && x.mes <= mz(w.gozoFim || w.gozoIni, 2)), G = Map.groupBy ? [...Map.groupBy(L, x => x.mes).values()] : Object.values(L.reduce((o, x) => ((o[x.mes] ??= []).push(x), o), {}));
        for (const g of G) { const x = g[0], tot = r2(x.fer + x.abono), rs = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 }), ref = x.mes.split('-').reverse().join('/'), on = `documento ${x.doc}, página ${x.pag}`; if (tot < .02) continue; if (g.length > 1 || tot > w.pago * .5 || x.ocr) { w.leit.duv.push(`O contracheque de ${ref} traz diferença de férias (${rs(tot)}), que não foi somada. Confira: ${on}.`); continue; }
          w.pago = r2(w.pago + tot); if (w.abonoDias && w.abonoPago != null) w.abonoPago = r2(w.abonoPago + x.abono); w.leit.fontes.dif = { doc: x.doc, pag: x.pag, ocr: !!x.ocr }; w.leit.avisos.push(`Somei ${rs(tot)} de diferença de férias paga no contracheque de ${ref}: ${on}.`); const c = x.liq && BC.acha(w, x.liq, x.doc, false, refF(w)); if (c && c.st !== 'ok') w.leit.duv.push(`Comprovante do contracheque de ${ref} (documento ${c.doc}, página ${c.pag}): ${c.pq.join(' ')}`); else if (!c) w.leit.duv.push(`Não confirmei o comprovante do contracheque de ${ref} (${x.liq ? 'líquido de ' + rs(x.liq) : 'líquido não lido'}), que pagou a diferença de férias.`); } }
      delete w.somaOk; delete w.onde;
    }
    Comprovantes.semRepetir(W.map(w => w.leit.fontes.comp)); for (const w of W) { const q = w.leit.fontes.comp; if (q?.pq) { w.leit.duv.push(...q.pq); delete q.pq; } }
    const ilh = lib.flatMap(d => (d.paginas || []).filter(p => p.erro).map(p => `documento ${d.doc.numero}, página ${p.numero}`));
    return { ped, dp: dp.doc.numero, w: W, falhas: ilh, stat: conta(lib, fo), parcial: z0.fim ? { motivo: z0.fim, ...falta } : null, av: [...new Set(av)] };
  }
  // E-mail da unidade gestora dizendo que a empresa mudou o percentual de encargos do pedido. É indício, não prova: a tela mostra de onde veio.
  function mudouTaxa() {
    for (const d of M?.CV?.documentos || []) for (const p of d.paginas || []) { const m = /percentual[^.%]{0,160}?\bde\s+(\d{2}[.,]\d{1,2})\s*%\s+para\s+(?:o\s+de\s+)?(\d{2}[.,]\d{1,2})\s*%/i.exec((p.texto || '').replace(/\s+/g, ' ')); if (m) { const n = s => Math.round(parseFloat(s.replace(',', '.')) * 100) / 1e4; return { v: n(m[1]), para: n(m[2]), doc: String(d.doc.numero), pag: p.numero }; } }
    return null;
  }
  /* ---------- do que foi lido para o pedido do sistema ---------- */
  const c = v => v == null ? null : Math.round(v) / 100, fx = f => f ? { doc: String(f.numero ?? f.doc ?? ''), pag: f.pagina ?? f.pag ?? null, ocr: /ocr/i.test(f.metodo || '') || !!f.ocr } : null, un = l => [...new Set(l.filter(Boolean))], dn = (o, n) => { const d = o.docs.find(d => String(d.n) === String(n)); return iso(d?.data); };
  function paraPedido(op, r, o) {
    const base = { m: op, n: o.n, origem: 'proad', docs: Importar.DOCS[op], real: true, da: Object.fromEntries(o.docs.map(d => [d.n, d.arq])), txp: mudouTaxa() || undefined };
    if (op === 'ferias') return { ...base, t: 'Férias', ct: r.ped.ct, emp: r.ped.emp, tx: r.ped.tx, data: r.ped.data || dn(o, r.dp), cnpj: r.ped.cnpj, req: r.ped.req, w: r.w, leit: { av: un([...r.ped.av, ...r.av]), falhas: r.falhas, st: r.stat, dp: r.dp, parcial: r.parcial } };
    if (op === 'rescisao') {
      const id = r.identificacaoPedido || {}, av = un([...(r.pedido.avisos || []), ...(id.avisos || []), ...(r.saldosSigec?.avisos || [])]);
      const W = r.calculo.map(k => {
        const m = r.matriz.find(x => x.cpf === k.cpf) || {}, R = k.rubricas, dm = (r.pedido.linhas.find(x => x.cpf === k.cpf) || {}).dadosModelo || m.dadosModelo || {}, T = (r.trcts || []).filter(t => t.associado && t.cpf === k.cpf), N = { fv: 'fv', fp: 'fp', terco: 'terco', decimo: 'd13', multa: 'multa' }, rub = {}, sr = {};
        for (const q in N) { if (R[q]?.solicitado) rub[N[q]] = [c(R[q].solicitado), c(R[q].pago)]; if (R[q]) sr[N[q]] = c(R[q].retido); } if (R.encargos?.solicitado != null) rub.enc = [c(R.encargos.solicitado)]; sr.enc = c(R.encargos?.retido);
        const ex0 = [...new Map((r.extra?.[k.cpf] || []).filter(x => x.fecha).map(x => [JSON.stringify(x.v), x])).values()], nz = x => Object.values(x.v).some(v => v > 0), compl = ex0.some(nz) ? ex0.filter(x => !nz(x)) : [], ex = compl.length ? ex0.filter(nz) : ex0, um = ex.length === 1 && ex[0].porCpf && ex[0].terco && !(k.causas || []).some(x => /^Identidade/i.test(x)) ? ex[0] : null, liqU = um && um.liq > 0 && (r.comp?.[k.cpf] || []).find(x => !x.nada && x.vals.includes(um.liq)), semC = um && um.liq > 0 && !liqU && (r.comp?.[k.cpf] || []).find(x => x.nada)?.nada, duv = [], div = [], mot = fx((m.pagamentosCompativeis || [])[0]?.fonte), obs = compl.map(x => `Há outro TRCT da pessoa (documento ${x.doc}, página ${x.pag}) sem férias nem 13º. ${x.S?.[69] > 0 ? 'Ele paga aviso prévio indenizado e não' : 'Ele não'} entrou na conta.`);
        if (um) { for (const q in um.v) if (rub[q]) rub[q][1] = um.v[q]; obs.push(`TRCT lido ${um.ocr ? 'pelo segundo leitor' : 'direto do texto'}, com a soma das verbas e o líquido conferidos.`); if (um.via === 'soma') duv.push('Um algarismo do TRCT foi deduzido pela soma, não lido. Confira o valor na página.'); if (um.via === 'mix') obs.push('Os campos do TRCT foram confirmados juntando duas leituras da mesma página.'); if (um.liq === 0) obs.push('O líquido do TRCT é zero, então não há comprovante de crédito a procurar.'); if (um.aviso) obs.push('O TRCT tem verbas de aviso prévio indenizado, que não entraram no valor pago.'); }
        if (ex.length > 1) (k.causas ??= []).push(`Há ${ex.length} TRCT com valores diferentes, e todos fecham a conta: ${ex.map(x => `documento ${x.doc}, página ${x.pag}`).join('; ')}. Confira qual vale.`);
        if (um) { duv.push(...(um.riscos || [])); if (um.compl) duv.push('Só achei o TRCT complementar. Localize o TRCT principal antes de usar os valores.'); const zr = Object.entries({ fv: 'férias vencidas', fp: 'férias proporcionais', terco: '1/3 de férias', d13: '13º' }).filter(([q]) => rub[q]?.[0] > 0 && um.v[q] === 0).map(q => q[1]); if (zr.length) duv.push(`O pedido traz ${zr.join(', ')}, mas o TRCT usado está zerado nesse campo.`); }
        { const n = diasAviso((r.extra?.[k.cpf] || []).filter(x => x.fecha), um, rub.multa?.[0] || 0, iso(m.declarado?.admissao) || k.inicioTRT, [k.afastamento, k.fimTRT].filter(Boolean).sort().at(-1)); if (n) duv.push(`Pelo tempo de contrato, o aviso prévio tem pelo menos ${n} dias além dos 30, e o TRCT não traz aviso prévio indenizado (campo 69). A SGCV tem indeferido quando falta essa prova.`); }
        if (um?.afa && k.afastamento && um.afa !== k.afastamento) duv.push(`O TRCT traz afastamento em ${um.afa.split('-').reverse().join('/')}, e o pedido diz ${k.afastamento.split('-').reverse().join('/')}. Confira qual é a data certa.`);
        if (liqU) (liqU.st === 'divergente' ? div : duv).push(...(liqU.pq || [])); const zero = um && um.liq === 0, compM = !liqU && !zero && mot && !/agendado|cancelado|outra pessoa|outro favorecido/.test(semC?.t || '') ? { ...mot, st: 'conferir' } : null; if (compM) duv.push('Achei um pagamento com o valor exato, mas não confirmei o nome e a situação na mesma operação.'); else if (semC?.t) (k.causas ??= []).push(semC.t); if (ex.length && !um) duv.push('Escolha o TRCT certo antes de usar o valor.'); if ((k.causas || []).some(x => /^Identidade/i.test(x))) div.push('O CPF ou o nome do TRCT não bate com o pedido.');
        const usou = !!um || R.fp?.pago != null || R.decimo?.pago != null, trct = um || (usou ? T.find(t => t.fecha) : null), miss = []; for (const b of [...(k.bloqueios || []), ...(k.causas || [])]) if (/TRCT não localizado/i.test(b)) { if (!um) miss.push('TRCT assinado'); } else if (/Detalhe da Guia Emitida/i.test(b) && /ausência/i.test(b)) miss.push('Detalhe da guia do FGTS'); else if (/líquido do TRCT não comprovado/i.test(b) && !liqU && !compM && !zero) miss.push('Comprovante bancário');
        const cand = usou ? [] : ex.length ? ex.slice(0, 4).map(x => ({ v: x.v, liq: x.liq, doc: String(x.doc), pag: x.pag, ocr: x.ocr, fecha: true })) : [...new Map(T.map(t => ({ v: { fv: c(t.feriasVencidas), fp: c(t.feriasProporcionais), terco: c(t.terco), d13: c(t.decimo) }, liq: c(t.liquido), ...fx(t.fonte), fecha: t.fecha === true })).filter(x => Object.values(x.v).some(v => v != null)).map(x => [JSON.stringify(x.v), x])).values()].slice(0, 4);
        return { real: true, nome: soNome(k.nome) || soNome(m.identificacao) || 'Nome não lido', cpf: k.cpf, posto: k.posto || 'Posto não informado', local: k.localidade || '', trtIni: k.inicioTRT || null, trtFim: k.fimTRT && k.afastamento && k.fimTRT < k.afastamento ? k.fimTRT : null, saida: k.afastamento || k.fimTRT || null, adm: iso(m.declarado?.admissao) || null, aqIni: iso(dm.proporcionalInicio) || (k.proporcionalDeduzido ? new Date(k.proporcionalDeduzido).toISOString().slice(0, 10) : null), vencIni: iso(dm.aquisitivoInicio), vencFim: iso(dm.aquisitivoFim), vencDias: rub.fv ? k.avos?.diasFV ?? 30 : 0, remun: c(k.remuneracao), rub, sr, falta: [], miss: un(miss),
          leit: { causas: dBR(un(doisCt(k.causas || []).filter(x => !(um && liqU && /^Revisar o pagamento, a data de afastamento/.test(x)) && !(um && /^(?:Há TRCTs divergentes|Mais de um TRCT com totais fechados)/.test(x)) && !/^(Remuneração:|Saldo retido por rubrica|Multa FGTS: confirmar)/.test(x) && !(um && /TRCT não (?:extraído|lido|localizado)|TRCT lido sem|Requer conferência das células/i.test(x))))), avisos: dBR([...obs, ...(k.avisos || []).filter(x => !(um?.afa && /^Afastamento não lido no TRCT/.test(x)))]), duv: un(duv), div: un(div), zero: !!zero, cand, fontes: Object.fromEntries(Object.entries({ pago: um ? fx(um) : fx(trct?.fonte), comp: liqU ? { ...fx(liqU), st: liqU.st, id: liqU.id } : compM, ateste: fx((m.atestes || [])[0]?.fonte), fgts: fx(m.checklist?.find(x => /FGTS — detalhe/.test(x.tipo))?.fontes?.[0]) }).filter(x => x[1])) } };
      });
      return { ...base, t: 'Rescisão', ct: id.contrato || r.pedido.contrato || '', emp: id.empresa || r.pedido.empresa || '', tx: r.pedido.taxa ?? null, data: dn(o, r.pedido.fonte?.numero), w: W, leit: { av, falhas: un((r.falhas || []).map(f => `documento ${f.doc}${f.pagina ? ', página ' + f.pagina : ''}`)), dp: r.pedido.fonte?.numero, st: r.stat, parcial: r.parcial } };
    }
    // Avisos que só fazem sentido no robô antigo (seleção de documentos, planilhas de custos) ou que a tela já mostra de outro jeito (saldo não informado).
    const RUIDO = /^(?:Posto\/localidade não associados|Não consegui conferir o saldo retido|Saldo retido não conferido|Leitura do SIGEC não confirmada\. Saldo retido|Nenhuma planilha de custos aplicável|Não há relatório de saldo legível|Tipos não identificados na seleção)/, claro = L => un((L || []).filter(a => !RUIDO.test(a)).map(a => a.replace(/^Revisar a natureza\/incidência de (\d+) rubrica.*$/, (m, n) => `A folha tem ${n} ${n === '1' ? 'verba' : 'verbas'} em que a incidência de INSS e FGTS merece conferência.`)));
    const x = r.contexto || {}, parc = /1/.test(x.parcela || '') ? '1' : /2/.test(x.parcela || '') ? '2' : 'integral';
    return { ...base, t: '13º salário, ' + { integral: 'integral', 1: '1ª parcela', 2: '2ª parcela' }[parc], parc, ct: x.contrato || '', emp: x.empresa || x.contratada || '', cnpj: x.cnpj || '', tx: r.pedido?.pct ?? null, data: dn(o, r.pedido?.fonte?.numero),
      w: r.linhas.map(l => ({ real: true, nome: l.nome, cpf: dig(l.cpf), posto: l.posto || String(l.postoLocal || '').split(' / ')[0] || 'Posto não informado', local: l.localidade || '', trtIni: iso(l.inicio) || l.inicio || null, trtFim: iso(l.fim) || null, ano: Number(x.ano) || null, remun: c(l.remuneracao), rub: { d13: [c(l.sol13) || 0, c(l.pago)], ...(parc === '1' ? {} : { enc: [c(l.solEnc) || 0] }) }, sr: { d13: c(l.saldo13), enc: c(l.saldoEnc) }, falta: [], leit: { causas: claro(l.pendencias), avisos: l.motivo ? [l.motivo] : [], cand: [], fontes: Object.fromEntries(Object.entries({ pago: fx(l.folha?.fonte), comp: fx(l.pagamento?.fonte), fgts: fx(l.fgts?.fonte), saldo: fx(l.saldoFonte) }).filter(q => q[1])) } })), leit: { av: claro(r.avisos), falhas: [], dp: r.pedido?.fonte?.numero } };
  }
  return { avulsa, solta: () => { if (!M) fechaForte(); }, encerra, pode, provas: { riscosTrct, fatosTrct, diasAviso, doisCt, soNome, refSaida, juntaRec, difFerias, lidoTrct, trct, trctPos, trctOcr, trctUm, trctMix, juntaTrct, recibo }, trct, paraPedido, ferias, rescisao, decimo, para, fecha, abre, get motor() { return M; } };
})();
