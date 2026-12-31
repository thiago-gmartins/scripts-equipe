/* Conferência de comprovante bancário, operação por operação.
 * Pessoa, valor e situação precisam estar na MESMA operação. A página inteira nunca serve de prova.
 * Resultado: ok (confirmado), conferir (há dúvida, com o motivo) ou nada (com o porquê). */
const Comprovantes = (() => {
  'use strict';
  const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), dig = s => String(s || '').replace(/\D/g, ''), V = s => Math.round(Number(String(s).replace(/\./g, '').replace(',', '.')) * 100) / 100;
  const DIN = /(?<![\d.,])\d{1,3}(?:\.\d{3})*,\d{2}(?!\d)|(?<![\d.,])\d{4,7},\d{2}(?!\d)/g, DT = /(?<!\d)(\d{2})\/(\d{2})\/(\d{4}|\d{2})(?!\d)/g, RS = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  const PGTO = /COMPROVANTE|TRANSFERENCIA|TRANSFERIDO|AUTOATENDIMENTO|\bPIX\b|CREDITO EM CONTA|CREDITO SALARIO|FAVORECIDO|LIBERADO|AUTENTICACAO|PAGAMENTOS? (EFETUAD|REALIZAD|DE SALARIO|AGENDAD|CANCELAD)|CONTA (DE )?(CREDITO|DEBITO)|RELACAO DE (PAGAMENTOS|CREDITOS)|BENEFICIARIO|\bTEV\b|\bTED\b|CONTA DESTINO|DESTINATARIO|OPERACAO REALIZADA|TRANSACAO EFETUADA|ENTRE CONTAS CORRENTES|RELATORIO DE PAGAMENTO|INTERNET BANKING/, NPG = /RECIBO D[EO] (?:PAGAMENTO D[EO] )?FERIAS|TERMO D. (?:RESC|QUIT|HOMOL)|VERBAS RESC|DEMONSTRATIVO DE PAGAMENTO|RECIBO DE PAGAMENTO/;
  const TITULO = /\bCOMPROVANTE\b|^(?:TEV|TED|PIX|DOC) (?:ENVIAD|REALIZAD|AGENDAD|EMITID)|^RELATORIO DE PAGAMENTO|^ENTRE CONTAS CORRENTES|^RELACAO DE (?:PAGAMENTOS|CREDITOS)|^AGENDAMENTO D/, RODAPE = /^(?:SAC\b|OUVIDORIA|CENTRAL DE ATENDIMENTO|EM CASO DE DUVIDA|CASO TENHA DUVIDA|ALO CAIXA|ALO BRADESCO|SERVICO DE ATENDIMENTO|PESSOAS COM DEFICIENCIA|PARA DEFICIENTES|FALE CONOSCO|INFORMACOES RECLAMACOES|DEMAIS LOCALIDADES)/;
  const DEST = /FAVORECID|DESTINATARI|BENEFICIARI|CREDITAD[OA]\b|CONTA (?:DE )?CREDITO|\bDESTINO\b|TRANSFERID[O0]? ?PARA|^PARA\b|RECEBEDOR/, ORIG = /PAGADOR|\bORIGEM\b|DEBITAD[OA]\b|CONTA (?:DE )?DEBITO|EMITENTE|DEPOSITANTE|REMETENTE|^EMPRESA\b|NOME DA EMPRESA|^CONTRATO\b|SOLICITANTE|EFETUADA COM SUCESSO POR|^CLIENTE (?!.*PARA)/;
  // palavras de formulário, que nunca são nome de gente
  const FORM = new Set('BANCO BRASIL CAIXA ECONOMICA FEDERAL ITAU BRADESCO SANTANDER SICOOB INTER NUBANK PICPAY AGENCIA CONTA CORRENTE POUPANCA SALARIO SALARIOS VALOR TOTAL DATA HORA PAGAMENTO PAGAMENTOS PAGO PAGA CREDITO DEBITO CREDITADO CREDITADA DEBITADO DEBITADA TRANSFERENCIA TRANSFERIDO COMPROVANTE DEPOSITO DEPOSITADO NOME CPF CNPJ FAVORECIDO DESTINATARIO BENEFICIARIO CLIENTE EMPRESA MATRICULA CODIGO TIPO CARGA FERIAS RESCISAO SITUACAO STATUS LIBERADO EFETUADO EFETUADA EFETIVADO EFETIVADA REALIZADO REALIZADA AGENDADO AGENDADA CANCELADO CANCELADA ESTORNADO ESTORNADA PROCESSADO PENDENTE AUTENTICACAO DOCUMENTO NUMERO OPERACAO SISPAG CTRL VIA PIX TED TEV DOC CHAVE INSTITUICAO ORIGEM DESTINO FINALIDADE HISTORICO IDENTIFICACAO EXTRATO LOTE REGISTROS QTD QUANTIDADE LIQUIDO BRUTO REAIS PAGINA RELATORIO RELACAO CONVENIO PARA POR COM EM DO DA DE DOS DAS NO NA E S A SA LTDA EIRELI ME EPP SERVICOS TERCEIRIZADOS TERCEIRIZACAO GESTAO SUCESSO NR AG CC CONTAS ENTRE COBRADO TITULOS VENCIMENTO'.split(' '));
  const perto = (a, b, min = 5) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < min) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) if (a[i] === b[j]) { i++; j++; } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
  const LIG = new Set(['DE', 'DA', 'DO', 'DOS', 'DAS', 'E']), pal = s => nk(s).split(' ').filter(x => x && !LIG.has(x)), gente = l => pal(l).filter(x => /^[A-Z]{2,}$/.test(x) && !FORM.has(x));
  /* Nome na linha: o primeiro nome precisa bater e nenhum sobrenome pode contradizer.
   * "YASMIN S PEREIRA" serve para Yasmin Souza Pereira; "ANA LIMA SOUZA" não serve para Bruna Lima Souza. */
  function nome(w, linha, ocr) {
    const N = pal(w.nome).filter(x => /^[A-Z]/.test(x)), T = pal(linha); if (!N.length) return 0; const ig = (a, b) => a === b || ocr && perto(a, b); let m = 0;
    T.forEach((t, i) => {
      if (!ig(t, N[0])) return; let bons = 0, ini = 0, maus = 0, k = 1; for (let j = i + 1; j < T.length && j < i + 9; j++) { const x = T[j]; if (/\d/.test(x) || x.length > 2 && FORM.has(x)) break; const q = N.findIndex((n, z) => z >= k && (n === x || ocr && perto(n, x, 4) || x.length >= 3 && n.startsWith(x) || n.length >= 3 && z === N.length - 1 && x.startsWith(n))); if (q > 0) { bons++; k = q + 1; } else if (x.length <= 2 && N.some((n, z) => z >= k && n.startsWith(x))) ini++; else if (x.length > 2) maus++; }
      const v = N.length === 1 ? (maus ? 0 : 2) : bons >= N.length - 1 && !maus ? 3 : bons && !maus ? 2 : bons || ini >= N.length - 1 && maus < 2 ? 1 : 0; if (v > m) m = v;
    });
    if (!m && ocr && N.length > 2) { const r = N.slice(1).filter(n => n.length > 3 && T.some(t => perto(n, t))).length; if (r >= 2 && !T.some(t => t.length > 2 && !FORM.has(t) && /^[A-Z]+$/.test(t) && !N.some(n => perto(n, t)))) m = 1; }
    return m;
  }
  function cpfs(t) { const C = [], M = []; for (const x of String(t).matchAll(/(?<![\d.\/-])(\d{3})\.?(\d{3})\.?(\d{3})-?(\d{2})(?![\d\/.-])/g)) C.push(x[1] + x[2] + x[3] + x[4]); for (const x of String(t).matchAll(/[*xX•]{3}\.?(\d{3})\.?(\d{3})-?[*xX•]{2}/g)) M.push(x[1] + x[2]); return { C: C.filter(valido), M }; }
  // CPF escrito no comprovante, com rótulo ou pontuação, que não passa na conta do dígito
  const cpfRuim = t => [...String(t).matchAll(/(?<![\d.\/-])(\d{3}\.\d{3}\.\d{3}-\d{2})(?![\d\/.-])|CPF[^\d*\n]{0,8}(\d{11})(?!\d)/gi)].some(x => !valido(dig(x[1] || x[2])));
  function valido(c) { if (/^(\d)\1+$/.test(c)) return false; for (const n of [9, 10]) { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); if ((s * 10) % 11 % 10 !== +c[n]) return false; } return true; }
  // Vários bancos não escrevem "efetuado": o comprovante deles prova por título, data rotulada e código de autenticação juntos. Um só não basta.
  const FORMAL = n => /COMPROVANTE/.test(n) && / DATA (?:D[AEO] )?(?:TRANSFERENCIA|PAG ?AMENTO|DEBITO|DEPOSITO|OPERACAO|CREDITO|TRANSACAO) /.test(n) && / AUTENTICA ?C ?AO | CHAVE DE SEGURANCA | CTRL /.test(n);
  const SIT = t => { const n = ' ' + nk(t) + ' '; if (/ NAO (?:FOI )?(?:EFETIVAD|EFETUAD|REALIZAD|PROCESSAD|PAG[OA] |CONCLUID)| CANCELAD[OA] | ESTORNAD[OA] | ESTORNO | DEVOLVID[OA] | REJEITAD[OA] | RECUSAD[OA] | INVALIDAD[OA] /.test(n)) return 'cancelado'; const bom = / EFETIVAD[OA] | SITUACAO (?:PAG[OA]|LIBERAD[OA]|EFETUAD[OA]|PROCESSAD[OA]) | STATUS (?:DO PAG ?AMENTO )?PAG[OA] /.test(n); if (!bom && / AGENDAD[OA]S? | AGENDAMENTO | PROGRAMAD[OA] | A EFETIVAR /.test(n)) return 'agendado'; if (/ PENDENTE | EM PROCESSAMENTO | AGUARDANDO | SUJEIT[OA] A ANALISE | EM ANALISE | (?:SOLICITACAO|PEDIDO|REMESSA|ARQUIVO|INCLUSAO)(?: DE \w+)? (?:FOI )?(?:REALIZAD|ENVIAD|RECEBID|REGISTRAD|TRANSMITID|EFETUAD|INCLUID|CONCLUID)[OA] | NAO (?:FOI )?AUTORIZAD[OA] /.test(n)) return 'pendente'; return bom || / EFETUAD[OA]S? | REALIZAD[OA]S? | PAG[OA] | LIBERAD[OA] | COM SUCESSO /.test(n) || FORMAL(n) ? 'efetivado' : ''; };
  // Página digitalizada: aceita um erro de letra nas palavras de situação e palavras grudadas. Na dúvida, fica sem situação.
  const RUINS = ['AGENDADO', 'AGENDADA', 'AGENDAMENTO', 'CANCELADO', 'CANCELADA', 'ESTORNADO', 'ESTORNADA', 'REJEITADO', 'DEVOLVIDO', 'PROGRAMADO'], SITO = t => { const T = nk(t).split(' ').map(x => x.length > 6 && RUINS.find(r => perto(r, x)) || x), a = SIT(T.join(' ')); if (a) return a; const g = T.join(''); return /AGENDAD|CANCELAD[OA]|ESTORN|DEVOLVID|REJEITAD|PROGRAMAD|PENDENTE|NAOEFE|NAOREAL/.test(g) ? '' : /EFETUAD[AO]|REALIZAD[AO]|TRANSFERID[O0]PARA|COMSUCESSO|SISPAG|A[UR]*TENTICACAO/.test(g) ? 'efetivado' : ''; };
  const AUXD = /(?:EMISS|EMITID|IMPRESS|IMPRIMI|VENCIMENTO|GERAD|SOLICITA|CONSULTA|CRIACAO|AGENDAD|VALIDADE|NASCIMENTO|ADMISS)[^\d]{0,22}$/;
  const datas = t => String(t).split('\n').flatMap(l => [...l.matchAll(DT)].map(x => { if (AUXD.test(sem(l.slice(0, x.index)))) return NaN; const a = x[3].length === 2 ? 2000 + +x[3] : +x[3], d = new Date(Date.UTC(a, +x[2] - 1, +x[1])); return d.getUTCMonth() === +x[2] - 1 && d.getUTCDate() === +x[1] ? +d : NaN; })).filter(Number.isFinite);
  const AUXV = /(?<![A-Z])(?:SALDO|TARIFA|JUROS|MULTA|LIMITE|DESCONTOS?|ABATIMENTOS?|IOF|MORA)(?![A-Z])[^\d\n]{0,24}(?:\d{1,3}(?:\.\d{3})*|\d+),\d{2}/g, SOAUX = /^(?:SALDO|TARIFA|JUROS|MULTA|LIMITE|DESCONTOS?|ABATIMENTOS?|IOF|MORA)\b[^\d]{0,30}$/;
  const dinheiro = (l, ocr) => { l = sem(l).replace(AUXV, ' '); const S = new Set([...l.matchAll(DIN)].map(z => V(z[0]))); if (ocr) for (const z of l.matchAll(/R ?[$S5] ?(\d[\d.,:;\- ]{2,14}\d)/g)) { const g = dig(z[1]); if (g.length > 2) S.add(Number(g) / 100); } return [...S].filter(v => v > 0); };

  // Uma página pode ter várias operações: uma por comprovante impresso ou uma por linha de relação de pagamentos.
  function operacoes(texto, ocr) {
    const L = String(texto || '').split('\n').map(l => l.trim()).filter(Boolean).map((l, i, A) => i && /^(?:R\$ ?)?[\d.]+,\d{2}$/.test(l) && SOAUX.test(sem(A[i - 1])) ? '-' : l), K = L.map(nk), B = []; let b = null, desde = 9, temV = false;
    K.forEach((k, i) => { const tit = TITULO.test(k) && !dinheiro(L[i], false).length; if (!b || tit && (temV || desde > 6) && b.l.length > 1 && temV) { b = { l: [], rod: false }; B.push(b); temV = false; desde = 0; } if (tit) b.rod = false; else if (RODAPE.test(k)) b.rod = true; if (!b.rod) { b.l.push(i); if (dinheiro(L[i], ocr).length) temV = true; } desde++; });
    // o que vem antes do primeiro valor de um bloco sem valor pertence ao seguinte
    const O = []; B.forEach((b, bi) => {
      const linhas = b.l.filter(i => { const v = dinheiro(L[i], ocr); return v.length && gente(L[i]).length >= 2 && !/^(?:VALOR|TOTAL|QTD|CONTRATO|EMPRESA|PAGADOR|DEPOSITANTE)/.test(K[i]); });
      if (linhas.length) { const cab = b.l.filter(i => !linhas.includes(i)).map(i => L[i]).join('\n'); for (const i of linhas) O.push({ i, tipo: 'linha', vals: dinheiro(L[i], ocr), nomes: [L[i]], id: L[i], sit: (ocr ? SITO : SIT)(L[i]) || (ocr ? SITO : SIT)(cab), dt: datas(L[i]).length ? datas(L[i]) : datas(cab), txt: L[i], perto: [L[i - 1], L[i + 1]].filter(x => x && !dinheiro(x, ocr).length) }); return; }
      const T = b.l.map(i => L[i]), vals = [...new Set(T.flatMap(l => dinheiro(l, ocr)))]; if (!vals.length) return;
      // de quem recebe em diante, até voltar a falar de quem paga
      let lado = '', D = [], X = []; for (const i of b.l) { const k = ocr ? K[i].replace(/CL(?!IEN)/g, 'D') : K[i]; if (DEST.test(k) && !/^TRANSFERENCIA|CONTA CORRENTE P CONTA/.test(k)) lado = 'd'; else if (ORIG.test(k) && !(lado === 'd' && /^CLIENTE/.test(k))) lado = 'o'; (lado === 'o' ? X : lado === 'd' ? D : X.n ??= []).push(L[i]); }
      O.push({ i: b.l[0], tipo: 'recibo', vals, nomes: D.length ? D : X.n || (ocr ? T.filter(l => !ORIG.test(nk(l)) || /^NOME (?!DA EMPRESA)/.test(nk(l))) : T), destino: D.length > 0, id: D.join('\n') || T.filter(l => !X.includes(l)).join('\n'), sit: (ocr ? SITO : SIT)(T.join('\n')), dt: datas(T.join('\n')), txt: T.join('\n'), boleto: /PAGAMENTO DE TITULO|BOLETO|DEPOSITO JUDICIAL|GUIA DE DEPOSITO/.test(nk(T.join(' '))) });
    });
    return O;
  }
  const aut = o => o.tipo === 'linha' ? '' : (nk(o.txt).match(/AUTENTICA ?C ?AO(?: \w+)?? ((?:[A-Z0-9]*\d[A-Z0-9]*(?: |$)){1,8})/) || [])[1]?.replace(/ /g, '').slice(0, 40) || '';

  /* gente = função que devolve todos os trabalhadores do pedido, para um comprovante não servir a duas pessoas. */
  function cria(todos = () => []) {
    const P = [];
    // nota: 4 CPF igual, 3 nome completo, 2 nome abreviado, 1 nome com dúvida, 0 não é a pessoa, -1 nome igual com CPF de outra
    const jaVi = new WeakMap(), nota = (w, o, ocr) => { let g = jaVi.get(o); if (!g) jaVi.set(o, g = new Map()); const c = w.nome + '|' + w.cpf; if (!g.has(c)) g.set(c, nota0(w, o, ocr)); return g.get(c); };
    const nota0 = (w, o, ocr) => { const n = Math.max(0, ...o.nomes.map(l => nome(w, l, ocr))), { C, M } = cpfs(o.id), c = dig(w.cpf); if (c.length === 11) { if (C.includes(c)) return 4; if (M.includes(c.slice(3, 9))) return n ? 4 : 2; if ((C.length || M.length) && !ocr) return n ? -1 : 0; if (C.length && ocr) return n >= 2 ? -1 : 0; } return n; };
    const poe = (t, d, p, ocr) => { const n = nk(t); if (!PGTO.test(n) || NPG.test(n)) return; const k = d.doc.numero + ':' + p.numero; for (let i = P.length - 1; i >= 0; i--) if (P[i].k0 === k) P.splice(i, 1); (Array.isArray(p.L) && ocr ? p.L.map(q => q.t) : [t]).forEach((x, z) => { for (const o of operacoes(x, ocr)) P.push({ k: z ? `${k}/${z}` : k, k0: k, doc: d.doc.numero, pag: p.numero, ocr, o }); }); };
    function avalia(w, v, doc, so, ref) {
      const R = [], nao = []; if (!(v > 0)) return { R, nao };
      for (const q of P) {
        const { o } = q, tem = o.vals.some(x => Math.abs(x - v) < .005), n = nota(w, o, q.ocr), onde = `documento ${q.doc}, página ${q.pag}`;
        if (!tem) { if (n >= 2 && o.sit !== 'cancelado') nao.push([3, `Há comprovante em nome da pessoa com outro valor (${o.vals.slice(0, 2).map(RS).join(', ')}): ${onde}.`]); continue; }
        if (n === -1) { const ps = cpfs(o.id).C, c = dig(w.cpf), dif = ps.length ? Math.min(...ps.map(x => [...x].filter((a, i) => a !== c[i]).length)) : 11; if (o.sit === 'cancelado' || o.sit === 'agendado') continue; if (Math.max(...o.nomes.map(l => nome(w, l, q.ocr))) >= 2) R.push({ ...q, st: 'divergente', pq: [dif <= 2 ? `O CPF no comprovante tem ${dif === 1 ? 'um algarismo diferente' : 'dois algarismos diferentes'} do CPF do pedido${valido(c) ? '' : ', e o CPF do pedido não é válido'}.` : 'O nome bate, mas o CPF no comprovante é de outra pessoa.'], p: 4 }); continue; }
        const outros = todos().filter(x => x !== w && x.cpf !== w.cpf).map(x => [x, nota(x, o, q.ocr)]).filter(x => x[1] > 0), melhor = Math.max(0, ...outros.map(x => x[1]));
        if (!n) {
          if (melhor > 1) nao.push([4, `O valor aparece em comprovante de outra pessoa do pedido: ${onde}.`]);
          if (o.tipo === 'linha' && o.perto?.some(l => nome(w, l, q.ocr) >= 2) && !melhor) { R.push({ ...q, st: 'conferir', pq: ['O nome e o valor estão em linhas vizinhas. Confira se são do mesmo pagamento.'], p: 3 }); continue; }
          const alguem = o.nomes.some(l => gente(l.replace(/^[^:]*:/, '')).length >= 2); if (so && q.doc === doc && !melhor) { if (o.boleto) R.push({ ...q, st: 'conferir', soValor: true, pq: [/DEPOSITO JUDICIAL/.test(nk(o.txt)) ? 'O valor foi pago por depósito judicial, e o comprovante não mostra o nome do trabalhador. Confira o processo a que ele se refere.' : 'O valor foi pago por boleto ou guia, que não mostra o nome do trabalhador. Confira se é depósito em favor dele.'], p: 5 }); else if (!alguem && (o.sit === 'efetivado' || !o.sit)) R.push({ ...q, st: 'conferir', soValor: true, pq: ['O valor é exato, mas o nome da pessoa não aparece no comprovante.'], p: 5 }); else if (alguem) nao.push([2, `O valor aparece em comprovante de outro favorecido: ${onde}.`]); } continue;
        }
        if (o.sit === 'cancelado') { nao.push([1, `O comprovante está cancelado, estornado ou devolvido: ${onde}.`]); continue; } if (o.sit === 'agendado') { nao.push([1, `O pagamento está só agendado, sem prova de que foi feito: ${onde}.`]); continue; }
        if (melhor > n) { nao.push([2, `O comprovante é de outra pessoa do pedido, com nome parecido: ${onde}.`]); continue; }
        const pq = [], nm = Math.max(0, ...o.nomes.map(l => nome(w, l, q.ocr))); if (n === 4 && !nm && o.nomes.some(l => gente(l.replace(/^[^:]*:/, '')).length >= 2)) pq.push('O CPF é da pessoa, mas o favorecido tem outro nome.'); if (n !== 4 && cpfRuim(o.id)) pq.push('O CPF escrito no comprovante não é válido.'); if (n === 1) pq.push('O nome no comprovante não bate por inteiro.'); if (melhor === n && n < 4) pq.push('Duas pessoas do pedido têm nome que serve para este comprovante.'); if (o.sit === 'pendente') pq.push('O banco informa que a operação ainda dependia de análise ou processamento.'); if (!o.sit) pq.push('O comprovante não diz se o pagamento foi feito.'); if (!o.dt.length) pq.push('Não achei a data do pagamento.'); else if (!(ref ? o.dt.some(d => Math.abs(d - ref) < 200 * 864e5) : o.dt.some(d => d < Date.now() + 2 * 864e5 && d > Date.now() - 730 * 864e5))) pq.push('A data do pagamento está muito longe do período do pedido.');
        R.push({ ...q, st: pq.length ? 'conferir' : 'ok', pq, p: pq.length ? 2 - n / 10 : 0 - n / 10 });
      }
      return { R: R.sort((a, b) => a.p - b.p), nao: nao.sort((a, b) => a[0] - b[0]) };
    }
    const lim = r => r && { doc: r.doc, pag: r.pag, ocr: r.ocr, st: r.st, pq: r.pq, soValor: r.soValor, id: `${r.k}#${r.o.i}`, aut: aut(r.o) };
    return { poe, operacoes: P, acha: (w, v, doc, so, ref) => lim(avalia(w, v, doc, so, ref).R[0]) || null, certo: (w, v, doc, so, ref) => avalia(w, v, doc, so, ref).R[0]?.st === 'ok', porque: (w, v, doc, so, ref) => { const { nao } = avalia(w, v, doc, so, ref); return nao.length ? { t: nao[0][1], div: nao[0][2] === 'div', doc: nao[0][3]?.doc, pag: nao[0][3]?.pag } : null; } };
  }
  // O mesmo comprovante não pode provar o pagamento de duas pessoas.
  function semRepetir(L) { L = L.filter(Boolean); const G = new Map(); for (const x of L) for (const k of new Set([x.id && 'i' + String(x.id).replace(/\/\d+#/, '#'), x.aut?.length >= 8 && 'a' + x.aut])) if (k) (G.get(k) || G.set(k, new Set()).get(k)).add(x); const R = new Set([...G.values()].filter(g => g.size > 1).flatMap(g => [...g])); for (const x of R) { x.st = 'conferir'; x.pq = [...(x.pq || []), 'O mesmo comprovante serviu para mais de uma pessoa do pedido.']; } return L; }
  return { cria, operacoes, nome, situacao: SIT, semRepetir, ehPagamento: t => { const n = nk(t); return PGTO.test(n) && !NPG.test(n); } };
})();
if (typeof module !== 'undefined') module.exports = Comprovantes;
