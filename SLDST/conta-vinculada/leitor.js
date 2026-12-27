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

  async function rescisao(o, avisa = {}) {
    const [m, volta] = await comeca(o, avisa, 'rescisao'); if (!volta) { await m.cvCarregarProad(); m.cvRAtivarSelecao(); } m.CV.parar = false; m.AMB.guiado = true;
    const z0 = sessao(m, avisa), seg = vigia(m, z0), docs = m.CV.documentos.filter(d => d.incluir && m.cvClasse(d) !== 'ignorar'), extra = {}, comp = {}, BC = bancoComp(); let fo = 0, ped = null, W = [];
    const pedDe = d => { try { return m.cvRPedidoExcel(d) || m.cvRPedidoPdf(d); } catch { return null; } }, porNum = (a, b) => Number(b.doc.numero) - Number(a.doc.numero), fecha = w => (extra[w.chave] || []).find(x => x.fecha);
    const umSo = v => W.filter(w => (extra[w.chave] || []).some(x => x.fecha && x.liq === v)).length === 1, provaDe = w => { const x = fecha(w); return x && (x.liq === 0 ? { zero: 1 } : BC.acha(w, x.liq, x.doc, umSo(x.liq))); }, pago = w => !!provaDe(w);
    const acha = (t, d, p, ocr) => { const x = trct(t); if (!x) return null; const Q = W.filter(w => x.cpfs.includes(w.cpf)), q = Q.length ? Q : exatas(W, t).length === 1 ? exatas(W, t) : ocr ? W.filter(w => parecido(w, nk(t).split(' '))) : []; if (q.length !== 1) return { x }; const L = extra[q[0].chave] ??= []; if (!L.some(y => y.doc === d.doc.numero && y.pag === p.numero && y.fecha === x.fecha)) L.push({ ...x, doc: d.doc.numero, pag: p.numero, ocr, porCpf: !!Q.length }); return { x, w: q[0] }; };
    const segundo = async (d, p) => { if (p.forte == null) { fo++; avisa.progresso?.(`Segundo leitor no documento ${d.doc.numero}, página ${p.numero}`); p.forte = await z0.ate(forte(m, d, p)).catch(e => { if (e === FIM || e.tipo === 'parado') throw e; return ''; }); } return p.forte; };
    const usa = async (d, p, ocr) => {
      let t = p.texto || '', n = nk(t), Q = ocr ? pessoas(W, t) : exatas(W, t), a = acha(t, d, p, ocr); p.interesse = !!Q.length && /RESCIS|TRCT|COMPROVANTE|HOMOLOG|QUITACAO|AVISO PREVIO/.test(n);
      if (ocr && !a?.x?.fecha && (p.forte != null || [/VERBAS RESC/, /TOTAL BRUTO/, /TERMO D. (?:RESC|QUIT|HOMOL)/, /CAUSA DO AFAST/, /DEDUCOES/, /AVISO PREVIO INDEN/, /SALDO DE \d+ ?DIAS/].filter(q => q.test(n)).length > 1 && fo < 60 && !(Q.length && Q.every(fecha)))) { const t2 = await segundo(d, p); seg(); const b = acha(t2, d, p, true); if (t2) { if (b?.x?.fecha) p.texto = t = t2; Q = [...new Set([...Q, ...pessoas(W, t2)])]; p.interesse ||= !!Q.length; } }
      BC.poe(t, d, p, ocr);
    };
    const quadro = () => W.map(w => { const x = fecha(w), c = x && provaDe(w); return { nome: w.nome, cpf: w.cpf, v: x ? r2(x.v.fv + x.v.fp + x.v.terco + x.v.d13) : null, itens: [['TRCT', x && { doc: x.doc, pag: x.pag, conf: !x.porCpf }], ['Comprovante', c && (c.zero ? { txt: 'líquido zero' } : { doc: c.doc, pag: c.pag })]] }; });
    const z = { get W() { return W; }, avisa, seg, usa, s: z0, quadro, pronto: () => W.length && W.every(w => fecha(w) && pago(w)), basta: () => W.length && W.every(fecha), bom: /TRCT|RESCIS|HOMOLOG|VERBAS|FALTANTE|DEMISS|AVISO/, ruim: /FGTS|DARF|INSS|DCTF|PONTO/, resto: 150 };
    // 1. o pedido diz quem procurar; por isso ele é aberto antes de todos
    const nomP = docs.filter(d => m.cvRNomePedido(d) || Triagem.tipo({ d: d.doc.descricao }).g === 'pedido').sort(porNum), pega = () => { const k = docs.filter(d => d.lido).map(d => [d, pedDe(d)]).filter(x => x[1]?.linhas?.length).sort((a, b) => porNum(a[0], b[0]))[0]; if (k && k[0] !== ped?.[0]) { ped = k; W = k[1].linhas.filter(l => l.cpf).map(l => ({ cpf: dig(l.cpf), chave: l.cpf, nome: m.cvRSepararIdent(l).nome || (String(l.identificacao || '').match(/^(?:[A-ZÀ-Ú][A-ZÀ-Ú'´`.-]*(?:\s+|$))+/) || [''])[0].trim() || String(l.identificacao || '') })); } };
    await z0.etapa(async () => {
      avisa.estado?.({ fase: 'pedido', W: [] }); for (const d of nomP) { seg(); await abreDoc(m, d, z0); if (!pedDe(d) && m.cvRNomePedido(d)) for (const p of d.paginas || []) if (p.pendente) { seg(); await z0.ate(le1(m, d, p, 0)); refaz(m, d); } } pega();
      // 2. texto pronto de todos os documentos, usando cada um assim que abre
      await textos(m, docs, z, () => { if (!W.length) { pega(); return W.length > 0; } });
      if (!W.length) { pega(); } if (!W.length) return;
      // 3. páginas digitalizadas, da mais promissora para a menos
      await percorre(m, docs, z);
      for (const [d, p] of fracas(docs)) { if (z.basta() || fo >= 60) break; seg(); const t = await segundo(d, p); if (t) { p.texto = t; acha(t, d, p, true); BC.poe(t, d, p, true); avisa.estado?.({ W: quadro() }); } }
    });
    clearTimeout(z0.t); if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); pega(); if (z0.fim && !W.length) throw Object.assign(new Error(z0.fim === 'tempo' ? 'Em 10 minutos, não consegui chegar ao pedido da empresa. O PROAD pode estar lento agora.' : 'Parei antes de achar o pedido da empresa.'), { tipo: 'cedo' });
    if (ped) for (const w of W) { const x = fecha(w), c = x && x.liq > 0 && provaDe(w); if (c) (comp[w.chave] ??= []).push({ doc: c.doc, pag: c.pag, ocr: c.ocr, vals: [x.liq] }); }
    const falta = restam(m, docs); for (const d of docs) if (d.lido) refaz(m, d);
    avisa.progresso?.('Cruzando os documentos…', { percentual: 98 }); avisa.estado?.({ W: quadro(), fase: 'fim' });
    await m.cvRExecutar(false); const r = m.CV.rescisao, uq = String(m.AMB.ultima || '').replace(/^Rescisão:\s*/, ''); if (!r) throw Object.assign(new Error(/solicitação/i.test(uq) ? 'Não consegui ler a planilha de solicitação da empresa neste PROAD. Confira se ela está anexada e legível.' : uq || 'A leitura não terminou.'), { tipo: m.CV.parar ? 'parado' : 'leitura' });
    r.extra = extra; r.comp = comp; r.stat = conta(docs, fo); r.parcial = z0.fim ? { motivo: z0.fim, ...falta } : null; return r;
  }
  // TRCT pelo número de cada campo (63 = 13º, 65 = férias proporcionais, 66 = vencidas, 68 = terço). Só vale se as verbas somam o bruto e o bruto menos as deduções dá o líquido.
  function trct(t) {
    if (!/RESCIS[AÃ]O\s+D[EO]\s+CONTRATO/i.test(t) || !/BRUTO/i.test(t)) return null; const S = {}, ab = []; let bruto = null, ded = null, liq = null, fase = 0;
    for (let l of t.replace(/(,\d{2})(?=\d)/g, '$1 ').split('\n')) {
      if (/VERBAS\s+RESCIS/i.test(l)) { fase = 1; continue; } if (/^\W*DEDU[CÇ][OÕ]ES/i.test(l)) { fase = 2; continue; } if (/^\s*Rubrica|^\s*Desconto\s/i.test(l)) continue;
      const pega = re => { const m = l.match(new RegExp(re + '[^\\d]{0,14}(\\d{1,3}(?:\\.\\d{3})*,\\d{2})', 'i')); if (m) l = l.replace(m[0], ' '); return m ? V(m[1]) : null; };
      bruto ??= pega('TOTAL\\s+BRUTO'); ded ??= pega('TOTAL\\s+(?:DAS\\s+)?DEDU[CÇ][OÕ]ES'); liq ??= pega('L[IÍ]QUIDO'); if (fase !== 1) continue; let ult = null;
      for (const x of l.matchAll(/(?<![\d.,])(\d{1,3}(?:\.\d{3})*,\d{2})(?!\d)|(?<![\d.,\/])([5-9]\d)(?:\.(\d{1,2}))?\s+(?=[A-ZÀ-Ú1]\S*\s*[A-Za-zÀ-ú(])/g)) if (x[1]) { const k = ult ?? ab.shift() ?? 'x'; { S[k] = r2((S[k] || 0) + V(x[1])); const i = ab.indexOf(k); if (i >= 0) ab.splice(i, 1); } ult = null; } else { ult = x[2]; ab.push(ult); }
      if (ult && !ab.includes(ult)) ab.push(ult);
    }
    if (bruto == null) return null; const soma = r2(Object.values(S).reduce((a, b) => a + b, 0)), v = { fv: S[66] || 0, fp: S[65] || 0, terco: S[68] || 0, d13: S[63] || 0 }, cpfs = [...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-\d{2}/g)].map(x => dig(x[0])).filter(cpfOk);
    return { v, bruto, ded, liq, cpfs, fecha: Math.abs(soma - bruto) < .02 && liq != null && Math.abs(bruto - (ded || 0) - liq) < .02, terco: Math.abs(v.terco - (v.fv + v.fp + (S[71] || 0)) / 3) < .04, aviso: r2((S[70] || 0) + (S[71] || 0) + (S[64] || 0)) };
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
    for (const d of L) { z.seg(); i++; z.avisa.progresso?.(`Abrindo o documento ${i} de ${L.length} (nº ${d.doc.numero})`, { percentual: Math.round(35 * i / L.length) }); await abreDoc(m, d, z.s); if (depois?.()) for (const q of docs) if (q.lido) await usaTexto(q, z); if (z.W.length) await usaTexto(d, z); z.avisa.estado?.({ fase: 'texto', W: z.quadro(), docs: [i, L.length] }); await pausa(); }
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
  // Primeira leitura de uma página digitalizada: ampliada, sem as linhas da tabela e, se vier ilegível, girada.
  async function le1(m, d, p, i) {
    const ini = performance.now(), rec = async (cv, psm) => { const w = await m.cvWorker(i); await w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' }); const r = (await w.recognize(cv)).data; return { t: r.text || '', c: Number(r.confidence) || 0 }; }, vale = r => r.c * Math.min(1, (r.t.match(/[A-Za-zÀ-ú]{4,}/g) || []).length / 12); let cv = null;
    try {
      cv = await pinta(m, d, p, 300, 3600, 2000); const tinta = semLinhas(cv), feita = () => { p.metodo = 'ocr'; p.lidaAqui = true; delete p.pendente; }; if (tinta < .0006) { feita(); p.paginaVazia = true; p.metodo = 'pagina_em_branco'; p.texto = ''; p.confianca = 100; return; }
      let r = await rec(cv, '6');
      if (vale(r) < 45) { let bom = null; for (const g of [90, 270, 180]) { const c2 = await pinta(m, d, p, 130, 1700, 1100, g); try { const q = await rec(c2, '6'); if (vale(q) > vale(r) + 15 && (!bom || vale(q) > bom.v)) bom = { g, v: vale(q) }; if (vale(q) > 70) break; } finally { c2.width = c2.height = 0; } } if (bom) { p.rotacaoOcr = bom.g; cv.width = cv.height = 0; cv = await pinta(m, d, p, 300, 3600, 2000); semLinhas(cv); r = await rec(cv, '6'); } }
      feita(); p.texto = r.t; p.confianca = Math.round(r.c); p.fraca = vale(r) < 58;
    } catch (e) { p.erro = e.message; p.metodo = 'falha_ocr'; p.lidaAqui = true; delete p.pendente; p.fraca = true; } finally { if (cv) cv.width = cv.height = 0; p.duracaoOcrMs = Math.round(performance.now() - ini); }
  }
  // Comprovante: página de banco com o valor exato do líquido e pelo menos dois nomes da pessoa (o banco costuma cortar o nome).
  const PGTO = /COMPROVANTE|TRANSFERENCIA|TRANSFERIDO|AUTOATENDIMENTO|\bPIX\b|CREDITO EM CONTA|CREDITO SALARIO|FAVORECIDO|LIBERADO|AUTENTICACAO|PAGAMENTOS? (EFETUAD|REALIZAD|DE SALARIO)|CONTA (DE )?(CREDITO|DEBITO)|RELACAO DE (PAGAMENTOS|CREDITOS)|BENEFICIARIO/, NPG = /RECIBO D[EO] (?:PAGAMENTO D[EO] )?FERIAS|TERMO D. (?:RESC|QUIT|HOMOL)|VERBAS RESC|DEMONSTRATIVO DE PAGAMENTO|RECIBO DE PAGAMENTO/;
  const bancoComp = () => { const L = []; return { poe(t, d, p, ocr) { const n = nk(t); if (!PGTO.test(n) || NPG.test(n)) return; L.push({ doc: d.doc.numero, pag: p.numero, ocr, vals: new Set([...t.matchAll(DIN)].map(z => V(z[0]))), T: new Set(n.split(' ')) }); }, acha(w, v, doc, so) { if (!(v > 0)) return null; const N = nk(w.nome).split(' ').filter(x => x.length > 2), C = L.filter(c => c.vals.has(v)), b = C.find(c => N.filter(x => c.T.has(x) || [...c.T].some(y => perto(x, y))).length >= Math.min(2, N.length) || c.T.has(w.cpf)); if (b) return b; /* o banco nem sempre mostra o nome: vale se o valor é de uma pessoa só e está no mesmo documento do recibo */ const q = so && C.find(c => c.doc === doc); return q ? { ...q, soValor: true } : null; } }; };
  const fracas = docs => docs.flatMap(d => (d.paginas || []).filter(p => p.fraca && !p.paginaVazia).map(p => [d, p])).sort((a, b) => (a[1].nota ?? 0) - (b[1].nota ?? 0));
  // Escolhe sempre a página mais promissora: nome da pessoa no documento, tipo do documento e páginas vizinhas que já interessaram.
  async function percorre(m, docs, z) {
    pesaDocs(docs, z); for (const d of docs) await usaTexto(d, z);
    const F = docs.flatMap(d => (d.paginas || []).map((p, i) => ({ d, p, i })).filter(x => x.p.pendente)), nota = x => { const P = x.d.paginas, v = q => P[x.i + q]?.interesse; return x.d.base + (v(-1) || v(1) ? -22 : v(-2) || v(2) ? -10 : 0) + x.i / 1000; }; let feitas = 0, fracosSeg = 0;
    const tudo = !!z.avisa.tudo, tira = () => { if (!F.length || !tudo && z.pronto()) return null; let j = 0, b = 1e9; F.forEach((x, i) => { const v = nota(x); if (v < b) { b = v; j = i; } }); if (!tudo && b >= 0 && (z.basta() || fracosSeg >= z.resto)) return null; if (b >= 0) fracosSeg++; const x = F.splice(j, 1)[0]; x.p.nota = b; return x; };
    const total = F.length, um = async i => { for (let x; (x = tira());) { z.seg(); await z.s.ate(le1(m, x.d, x.p, i)); z.seg(); feitas++; z.avisa.progresso?.(`Lendo a página ${x.p.numero} do documento ${x.d.doc.numero}, que é digitalizada`, { percentual: 35 + Math.round(60 * feitas / Math.max(1, total)) }); x.p.usada = z.s; await z.usa(x.d, x.p, true); z.avisa.estado?.({ fase: 'ocr', W: z.quadro(), pags: [feitas, total] }); await pausa(); } };
    await Promise.all(Array.from({ length: Math.min(2, m.CV.limiteLeitores || 1) }, (_, i) => um(i)));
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
    const n = nk(t); if (/FERIAS ADIANTADAS|ADTO FERIAS|HORAS NORMAIS|FERIAS NA COMPETENCIA|SALARIO MENSALISTA|DIAS TRABALHADOS/.test(n)) return null; if (!/RECIBO\s+D[EO]\s+(?:PAGAMENTO\s+D[EO]\s+)?FERIAS|AVISO\s+E\s+RECIBO\s+D[EO]\s+FERIAS/.test(n) && !(/FERIAS/.test(n) && /1\s*3/.test(n) && /LIQUIDO/.test(n))) return null;
    const L = []; let tot = null, liq = null, parou = false;
    for (const l of t.split('\n')) {
      const q = nk(l), R = [...l.matchAll(DIN)].map(z => V(z[0])); if (!R.length) continue;
      if (/^\W*TOTA(IS|L)\b/.test(q) || /TOTAIS/.test(q)) { if (!tot) tot = R; parou = true; continue; }
      if (/LIQUIDO/.test(q)) { liq ??= R[0]; parou = true; continue; }
      if (parou) continue; const c = q.match(/^(\d{3,4})\s+(.+)$/); if (!c || !/[A-Z]{3}/.test(c[2])) continue;
      L.push({ d: c[2].replace(/\s*[\d ]+(?:R)?\s*$/, ''), v: R.at(-1), desc: /INSS|IRRF|\bIR\b|PENS|DESC|ADIANT|LIQUIDO|EMPREST|FALTA/.test(c[2]) });
    }
    if (!L.length) return { fecha: false };
    const pv = L.filter(x => !x.desc), sp = r2(pv.reduce((a, x) => a + x.v, 0)), sd = r2(L.filter(x => x.desc).reduce((a, x) => a + x.v, 0)), bruto = tot?.[0] ?? null, desc = tot?.length > 1 ? tot[1] : null;
    const a = bruto != null && Math.abs(sp - bruto) < .02, b = liq != null && (Math.abs(r2((bruto ?? sp) - (desc ?? sd)) - liq) < .02 || bruto != null && bruto > liq && Math.abs(sp - bruto) < .02 && [...t.matchAll(DIN)].some(z => Math.abs(V(z[0]) - r2(bruto - liq)) < .005)), fora = pv.filter(x => !/FERIAS|FER\b|1\s*3|TERCO|ABONO|PECUN|MEDIA|ADIC|INSALUB|PERICUL|NOTURN|GAF|GRATIF|DSR|REFLEX/.test(x.d));
    const mult = q => { const l = pv.filter(x => /ABONO|PECUN/.test(x.d)), u = l.filter(x => /1\s*[3B8]\b|TERCO/.test(x.d)), z = r2(l.reduce((k, x) => k + x.v, 0)); return q && l.length && !u.length ? r2(z * 4 / 3) : z; };
    // Uma verba pode ter saído ilegível. Se bruto, descontos e líquido, lidos em três lugares, confirmam um ao outro e nada de fora aparece, o bruto vale.
    if (!a && b && bruto != null && desc != null && liq != null && desc > 0 && sp <= bruto + .02 && !fora.length && pv.some(x => /F.?RIAS/.test(x.d))) return { fecha: true, dedu: true, pago: bruto, abono: mult(1), liq, bruto, verbas: pv, fora: [], datas: [...t.matchAll(DT)].map(z => iso(z[0])) };
    return { fecha: a && b, parcial: a !== b && (a || b), pago: r2(sp - fora.reduce((q, x) => q + x.v, 0)), abono: r2(pv.filter(x => /ABONO|PECUN/.test(x.d)).reduce((q, x) => q + x.v, 0)), liq: liq ?? r2(sp - sd), bruto, verbas: pv, fora: fora.map(x => x.d), datas: [...t.matchAll(DT)].map(z => iso(z[0])) };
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
  // Segundo leitor, mais forte e mais lento, em um trabalhador separado para não travar a tela.
  let forteW = null, forteN = 0; const forteE = new Map();
  const acertaNum = t => t.replace(/\bR\s*[S5$]\s*(?=\d)/g, 'R$ ').replace(/(?<![\d.,/])\d{1,3}(?:[. ]\d{3})+[., ]\d{2}(?![\d/.])/g, x => { const n = x.replace(/\D/g, ''), i = n.slice(0, -2); return i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + n.slice(-2); }).replace(/(?<![\d.,/])(\d{1,3})[.](\d{2})(?![\d/.,])/g, '$1,$2');
  function pedeForte(msg, tr, ms) {
    if (!forteW) { forteW = new Worker(B + 'ocr-forte.worker.js'); forteW.onmessage = ({ data: r }) => { const e = forteE.get(r.id); if (!e) return; forteE.delete(r.id); clearTimeout(e.t); r.erro ? e.no(new Error(r.erro)) : e.ok(r); }; forteW.onerror = e => { for (const q of forteE.values()) q.no(new Error(e.message || 'O segundo leitor parou.')); forteE.clear(); forteW = null; }; }
    return new Promise((ok, no) => { const id = ++forteN; forteE.set(id, { ok, no, t: setTimeout(() => { forteE.delete(id); forteW?.terminate(); forteW = null; no(new Error('O segundo leitor demorou demais.')); }, ms) }); forteW.postMessage({ id, base: B, ...msg }, tr || []); });
  }
  const fechaForte = () => { forteW?.terminate(); forteW = null; for (const q of forteE.values()) { clearTimeout(q.t); q.no(Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' })); } forteE.clear(); };
  async function forte(m, d, p) { const cv = await pinta(m, d, p, 300, 3600, 3300); try { const b = await createImageBitmap(cv), r = await pedeForte({ bmp: b }, [b], forteW ? 90000 : 180000); return acertaNum(r.texto); } finally { cv.width = cv.height = 0; } }
  const perto = (a, b) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) if (a[i] === b[j]) { i++; j++; } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
  const parecido = (w, T) => { const N = nk(w.nome).split(' ').filter(x => x.length > 2), k = N.filter(x => T.some(y => perto(x, y))).length; return N.length > 1 && k >= Math.max(2, N.length - (N.length > 3 ? 1 : 0)); };
  const pessoas = (W, t) => { const e = exatas(W, t); if (e.length) return e; const T = nk(t).split(' '); return W.filter(w => parecido(w, T)); };
  const exatas = (W, t) => { const n = ' ' + nk(t) + ' ', g = new Set(dig(t).length ? [...t.matchAll(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g)].map(x => dig(x[0])) : []); return W.filter(w => g.has(w.cpf) || n.includes(' ' + nk(w.nome) + ' ') || (() => { const T = nk(w.nome).split(' ').filter(x => x.length > 2); return T.length > 2 && T.every(x => n.includes(' ' + x + ' ')); })()); };
  async function ferias(o, avisa = {}) {
    const [m, volta] = await comeca(o, avisa, 'ferias'); if (!volta) await m.cvCarregarProad(); m.CV.parar = false; if (!volta) m.cvDAtivarSelecao('ferias', '', 'sistema'); m.AMB.guiado = true; const z0 = sessao(m, avisa), seg = vigia(m, z0);
    // 1. o pedido, para saber quem e o que procurar
    const docs = m.CV.documentos, cand = docs.filter(d => { const t = Triagem.tipo({ d: d.doc.descricao }), n = nk(d.doc.descricao); return t.g === 'pedido' || /RESGATE|FERIAS$|FERIAS \d{1,2} \d{4}$/.test(n) && !/DIGEST|SURICATE|MAIL|COMUNICA|ENCAMINHA|CERTIDAO|DEMONSTRATIVO|CI SELD|OFICIO|CONDICIONANTE/.test(n); }).filter(d => !/CONDICIONANTE|CERTIDAO|DIGEST|ENVIA|ENCAMINHA/.test(nk(d.doc.descricao))).sort((a, b) => Number(b.doc.numero) - Number(a.doc.numero));
    let ped = m.pedF?.ped ?? null, dp = m.pedF?.dp ?? null; avisa.estado?.({ fase: 'pedido', W: [] });
    if (!ped) await z0.etapa(async () => { for (const d of cand.slice(0, 8)) { seg(); avisa.progresso?.(`Procurando o pedido da empresa: documento ${d.doc.numero}`); await abreDoc(m, d, z0); if (d.paginas?.length && d.paginas.length <= 12) for (const q of d.paginas) if (q.pendente) await z0.ate(le1(m, d, q, 0)); const p = d.paginas?.length ? await pedidoFerias(m, d) : null; if (p?.w.length) { ped = p; dp = d; m.pedF = { ped, dp, W0: JSON.stringify(p.w) }; break; } } });
    if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); if (!ped && z0.fim) throw Object.assign(new Error(z0.fim === 'tempo' ? 'Em 10 minutos, não consegui chegar ao pedido da empresa. O PROAD pode estar lento agora.' : 'Parei antes de achar o pedido da empresa.'), { tipo: 'cedo' });
    if (!ped) throw Object.assign(new Error('Não achei a planilha de solicitação de férias neste PROAD.'), { tipo: 'pedido' }); ped = { ...ped, w: JSON.parse(m.pedF.W0) };
    // 2. só os documentos que podem comprovar o pedido
    const lib = docs.filter(d => { const t = Triagem.tipo({ d: d.doc.descricao }); return d !== dp && (t.le || cand.includes(d)) && !/DEMONSTRATIVO|CERTIDAO|PLANILHA/.test(nk(d.doc.descricao)); });
    for (const d of docs) d.incluir = lib.includes(d) || d === dp;
    // 3. recibo de cada pessoa; se a conta não fecha, entra o segundo leitor
    const W = ped.w, ev = new Map(W.map(w => [w, { rec: [], aviso: [] }])), av = [], BC = bancoComp(); let fo = 0;
    const segundo = async (d, p) => { if (p.forte == null) { fo++; avisa.progresso?.(`Segundo leitor no documento ${d.doc.numero}, página ${p.numero}`); p.forte = await z0.ate(forte(m, d, p)).catch(e => { if (e === FIM || e.tipo === 'parado') throw e; av.push(e.message); return ''; }); } return p.forte; };
    const usa = async (d, p, ocr) => {
      let t = p.texto || '', n = nk(t), Q = ocr ? pessoas(W, t) : exatas(W, t), r = recibo(t); const f = { doc: d.doc.numero, pag: p.numero, ocr }; if (!Q.length && !ocr && r) Q = pessoas(W, t);
      if (ocr && (r && (!r.fecha || !Q.length) || !r && /F.?RIAS|PER.?ODOS|AQUISI/.test(n) && /RECIBO|L.?QUIDO|ABONO|AQUISI|PROVISAO|GOZO/.test(n)) && (p.forte != null || fo < 40 && !(Q.length && Q.every(w => ev.get(w).rec.some(x => x.fecha) && ev.get(w).aviso.length)))) { const t2 = await segundo(d, p), r3 = recibo(t2), Q2 = pessoas(W, t2); seg(); if (r3 && (r3.fecha && !r?.fecha || !r)) r = r3; if (!Q.length || Q2.length === 1 && r3) Q = Q2.length ? Q2 : Q; t += '\n' + t2; n = nk(t); }
      p.interesse = !!Q.length; if (Q.length === 1 && r) { const w = Q[0]; ev.get(w).rec.push({ ...r, ...f, per: r.datas?.includes(w.aqIni) && r.datas?.includes(w.aqFim), goz: r.datas?.includes(w.gozoIni) }); }
      if (Q.length && /AVISO\s+(PREVIO\s+)?(E\s+RECIBO\s+)?D[EO]\s+FERIAS/.test(n)) for (const w of Q) ev.get(w).aviso.push(f);
      BC.poe(t, d, p, ocr);
    };
    const unico = v => W.filter(w => ev.get(w).rec.some(x => x.fecha && x.liq === v)).length === 1, temRec = w => ev.get(w).rec.some(x => x.fecha), completo = () => W.every(w => { const e = ev.get(w), r = e.rec.find(x => x.fecha); return r && e.aviso.length && BC.acha(w, r.liq, r.doc, unico(r.liq)); });
    const quadro = () => W.map(w => { const e = ev.get(w), r = e.rec.find(x => x.fecha), c = r && BC.acha(w, r.liq, r.doc, unico(r.liq)); return { nome: w.nome, cpf: w.cpf, v: r ? r.pago : null, itens: [['Recibo', r && { doc: r.doc, pag: r.pag }], ['Aviso', e.aviso[0]], ['Comprovante', c && { doc: c.doc, pag: c.pag }]] }; });
    const z = { W, avisa, seg, usa, s: z0, quadro, pronto: completo, basta: () => W.every(temRec), bom: /FERIAS|RECIBO|AVISO|COMPROV|FALTANTE|DOCUMENTACAO/, ruim: /FGTS|DARF|INSS|DCTF|PONTO|PIS|COFINS/, resto: 120 }; avisa.estado?.({ fase: 'texto', W: quadro() });
    await z0.etapa(async () => {
      await textos(m, lib, z); await percorre(m, lib, z);
      for (const [d, p] of fracas(lib)) { if (z.basta() || fo >= 40) break; seg(); const t = await segundo(d, p); if (t) { p.texto = t; p.fraca = false; await usa(d, p, true); avisa.estado?.({ W: quadro() }); } }
      // Quem ficou sem recibo: procura também nos documentos que o nome não indicava.
      const resto = docs.filter(d => !lib.includes(d) && d !== dp && Triagem.tipo({ d: d.doc.descricao }).g !== 'sgcv');
      if (!z.basta() && resto.length) { for (const d of resto) d.incluir = true; lib.push(...resto); await textos(m, resto, z); await percorre(m, resto, z); }
    });
    clearTimeout(z0.t); if (m.CV.parar || M !== m) throw Object.assign(new Error('Leitura interrompida.'), { tipo: 'parado' }); const falta = restam(m, lib); avisa.estado?.({ W: quadro(), fase: 'fim' });
    for (const w of W) {
      const e = ev.get(w), R = e.rec.filter(x => x.pago), bom = R.filter(x => x.fecha && (x.per || x.goz)), un = [...new Map((bom.length ? bom : R.filter(x => x.fecha)).map(x => [x.pago, x])).values()]; w.leit = { causas: [], avisos: [], cand: [], fontes: {} };
      if (un.length === 1) { const x = un[0]; w.pago = x.pago; if (w.abonoDias) w.abonoPago = x.abono || null; w.leit.fontes.pago = x; if (!x.per && !x.goz) w.leit.avisos.push('O recibo foi achado pelo nome, mas as datas não puderam ser conferidas.'); if (x.dedu) w.leit.avisos.push('Uma verba do recibo saiu ilegível. O valor foi confirmado pelo total, pelos descontos e pelo líquido.'); if (x.fora.length) w.leit.avisos.push(`Verbas do recibo fora da conta: ${x.fora.join(', ').toLowerCase()}.`); const c = BC.acha(w, x.liq, x.doc, unico(x.liq)); if (c) { w.leit.fontes.comp = c; if (c.soValor) w.leit.avisos.push('O comprovante foi achado pelo valor exato, mas o nome não aparece nele. Confira.'); } else w.leit.causas.push(`Comprovante de R$ ${x.liq.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (líquido do recibo) não localizado.`); }
      else { w.leit.causas.push(un.length ? 'Há mais de um recibo com valores diferentes. Escolha o certo.' : R.length ? 'O recibo foi achado, mas a soma das verbas não fechou.' : 'Recibo não localizado nas páginas lidas.'); w.leit.cand = [...new Map((un.length ? un : R).map(x => [x.pago, x])).values()].slice(0, 4).map(x => ({ v: { fer: x.pago, abono: x.abono }, doc: x.doc, pag: x.pag, fecha: x.fecha })); }
      if (e.aviso.length) w.leit.fontes.aviso = e.aviso[0]; for (const k in w.leit.fontes) { const x = w.leit.fontes[k]; w.leit.fontes[k] = { doc: x.doc, pag: x.pag, ocr: !!x.ocr }; }
      delete w.somaOk; delete w.onde;
    }
    const ilh = lib.flatMap(d => (d.paginas || []).filter(p => p.erro).map(p => `documento ${d.doc.numero}, página ${p.numero}`));
    return { ped, dp: dp.doc.numero, w: W, falhas: ilh, stat: conta(lib, fo), parcial: z0.fim ? { motivo: z0.fim, ...falta } : null, av: [...new Set(av)] };
  }
  /* ---------- do que foi lido para o pedido do sistema ---------- */
  const c = v => v == null ? null : Math.round(v) / 100, fx = f => f ? { doc: String(f.numero ?? f.doc ?? ''), pag: f.pagina ?? f.pag ?? null, ocr: /ocr/i.test(f.metodo || '') || !!f.ocr } : null, un = l => [...new Set(l.filter(Boolean))], dn = (o, n) => { const d = o.docs.find(d => String(d.n) === String(n)); return iso(d?.data); };
  function paraPedido(op, r, o) {
    const base = { m: op, n: o.n, origem: 'proad', docs: Importar.DOCS[op], real: true, da: Object.fromEntries(o.docs.map(d => [d.n, d.arq])) };
    if (op === 'ferias') return { ...base, t: 'Férias', ct: r.ped.ct, emp: r.ped.emp, tx: r.ped.tx, data: r.ped.data || dn(o, r.dp), cnpj: r.ped.cnpj, req: r.ped.req, w: r.w, leit: { av: un([...r.ped.av, ...r.av]), falhas: r.falhas, st: r.stat, dp: r.dp, parcial: r.parcial } };
    if (op === 'rescisao') {
      const id = r.identificacaoPedido || {}, av = un([...(r.pedido.avisos || []), ...(id.avisos || []), ...(r.saldosSigec?.avisos || [])]);
      const W = r.calculo.map(k => {
        const m = r.matriz.find(x => x.cpf === k.cpf) || {}, R = k.rubricas, dm = (r.pedido.linhas.find(x => x.cpf === k.cpf) || {}).dadosModelo || m.dadosModelo || {}, T = (r.trcts || []).filter(t => t.associado && t.cpf === k.cpf), N = { fv: 'fv', fp: 'fp', terco: 'terco', decimo: 'd13', multa: 'multa' }, rub = {}, sr = {};
        for (const q in N) { if (R[q]?.solicitado) rub[N[q]] = [c(R[q].solicitado), c(R[q].pago)]; if (R[q]) sr[N[q]] = c(R[q].retido); } if (R.encargos?.solicitado != null) rub.enc = [c(R.encargos.solicitado)]; sr.enc = c(R.encargos?.retido);
        const ex = [...new Map((r.extra?.[k.cpf] || []).filter(x => x.fecha).map(x => [JSON.stringify(x.v), x])).values()], um = ex.length === 1 && ex[0].porCpf && ex[0].terco && !(k.causas || []).some(x => /^Identidade/i.test(x)) ? ex[0] : null, liqU = um && um.liq > 0 && (r.comp?.[k.cpf] || []).find(x => x.vals.includes(um.liq)), obs = [];
        if (um) { for (const q in um.v) if (rub[q]) rub[q][1] = um.v[q]; obs.push(`TRCT lido ${um.ocr ? 'pelo segundo leitor' : 'direto do texto'}, com a soma das verbas e o líquido conferidos.`); if (um.liq === 0) obs.push('O líquido do TRCT é zero, então não há comprovante de crédito a procurar.'); if (um.aviso) obs.push('O TRCT tem verbas de aviso prévio indenizado, que não entraram no valor pago.'); }
        if (ex.length > 1) (k.causas ??= []).push(`Há ${ex.length} TRCT com valores diferentes, e todos fecham a conta: ${ex.map(x => `documento ${x.doc}, página ${x.pag}`).join('; ')}. Confira qual vale.`);
        const usou = !!um || R.fp?.pago != null || R.decimo?.pago != null, trct = um || (usou ? T.find(t => t.fecha) : null), miss = []; for (const b of [...(k.bloqueios || []), ...(k.causas || [])]) if (/TRCT não localizado/i.test(b)) { if (!um) miss.push('TRCT assinado'); } else if (/Detalhe da Guia Emitida/i.test(b) && /ausência/i.test(b)) miss.push('Detalhe da guia do FGTS'); else if (/líquido do TRCT não comprovado/i.test(b) && !liqU && !(um && um.liq === 0)) miss.push('Comprovante bancário');
        const cand = usou ? [] : ex.length ? ex.slice(0, 4).map(x => ({ v: x.v, liq: x.liq, doc: String(x.doc), pag: x.pag, ocr: x.ocr, fecha: true })) : [...new Map(T.map(t => ({ v: { fv: c(t.feriasVencidas), fp: c(t.feriasProporcionais), terco: c(t.terco), d13: c(t.decimo) }, liq: c(t.liquido), ...fx(t.fonte), fecha: t.fecha === true })).filter(x => Object.values(x.v).some(v => v != null)).map(x => [JSON.stringify(x.v), x])).values()].slice(0, 4);
        return { real: true, nome: k.nome || m.identificacao || 'Nome não lido', cpf: k.cpf, posto: k.posto || 'Posto não informado', local: k.localidade || '', trtIni: k.inicioTRT || null, trtFim: k.fimTRT && k.afastamento && k.fimTRT < k.afastamento ? k.fimTRT : null, saida: k.afastamento || k.fimTRT || null, adm: iso(m.declarado?.admissao) || null, aqIni: iso(dm.proporcionalInicio) || (k.proporcionalDeduzido ? new Date(k.proporcionalDeduzido).toISOString().slice(0, 10) : null), vencIni: iso(dm.aquisitivoInicio), vencFim: iso(dm.aquisitivoFim), vencDias: rub.fv ? k.avos?.diasFV ?? 30 : 0, remun: c(k.remuneracao), rub, sr, falta: [], miss: un(miss),
          leit: { causas: un((k.causas || []).filter(x => !/^(Remuneração:|Saldo retido por rubrica|Multa FGTS: confirmar)/.test(x) && !(um && /TRCT não (?:extraído|lido|localizado)|TRCT lido sem|Requer conferência das células/i.test(x)))), avisos: [...obs, ...(k.avisos || [])], cand, fontes: Object.fromEntries(Object.entries({ pago: um ? fx(um) : fx(trct?.fonte), comp: fx((m.pagamentosCompativeis || [])[0]?.fonte) || fx(liqU), ateste: fx((m.atestes || [])[0]?.fonte), fgts: fx(m.checklist?.find(x => /FGTS — detalhe/.test(x.tipo))?.fontes?.[0]) }).filter(x => x[1])) } };
      });
      return { ...base, t: 'Rescisão', ct: id.contrato || r.pedido.contrato || '', emp: id.empresa || r.pedido.empresa || '', tx: r.pedido.taxa ?? null, data: dn(o, r.pedido.fonte?.numero), w: W, leit: { av, falhas: un((r.falhas || []).map(f => `documento ${f.doc}${f.pagina ? ', página ' + f.pagina : ''}`)), dp: r.pedido.fonte?.numero, st: r.stat, parcial: r.parcial } };
    }
    const x = r.contexto || {}, parc = /1/.test(x.parcela || '') ? '1' : /2/.test(x.parcela || '') ? '2' : 'integral';
    return { ...base, t: '13º salário, ' + { integral: 'integral', 1: '1ª parcela', 2: '2ª parcela' }[parc], parc, ct: x.contrato || '', emp: x.empresa || x.contratada || '', cnpj: x.cnpj || '', tx: r.pedido?.pct ?? null, data: dn(o, r.pedido?.fonte?.numero),
      w: r.linhas.map(l => ({ real: true, nome: l.nome, cpf: dig(l.cpf), posto: l.posto || String(l.postoLocal || '').split(' / ')[0] || 'Posto não informado', local: l.localidade || '', trtIni: iso(l.inicio) || l.inicio || null, trtFim: iso(l.fim) || null, ano: Number(x.ano) || null, remun: c(l.remuneracao), rub: { d13: [c(l.sol13) || 0, c(l.pago)], ...(parc === '1' ? {} : { enc: [c(l.solEnc) || 0] }) }, sr: { d13: c(l.saldo13), enc: c(l.saldoEnc) }, falta: [], leit: { causas: un(l.pendencias || []), avisos: l.motivo ? [l.motivo] : [], cand: [], fontes: Object.fromEntries(Object.entries({ pago: fx(l.folha?.fonte), comp: fx(l.pagamento?.fonte), fgts: fx(l.fgts?.fonte), saldo: fx(l.saldoFonte) }).filter(q => q[1])) } })), leit: { av: un(r.avisos || []), falhas: [], dp: r.pedido?.fonte?.numero } };
  }
  return { encerra, pode, trct, paraPedido, ferias, rescisao, decimo, para, fecha, abre, get motor() { return M; } };
})();
