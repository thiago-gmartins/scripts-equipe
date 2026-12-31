/* Conferência de comprovante bancário, operação por operação.
 * Pessoa, valor, data e situação precisam estar na MESMA operação. A página inteira nunca serve de prova.
 * A regra é uma só para texto e para OCR: o OCR só ganha tolerância para letra trocada, nunca um critério mais fácil.
 * Só confirma o que o banco diz com todas as letras. Palavra desconhecida ao lado de "pagamento" ou "situação" vira dúvida.
 * Resultado: ok (confirmado), conferir (há dúvida, com o motivo) ou nada (com o porquê). */
const Comprovantes = (() => {
  'use strict';
  const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const nk = s => sem(s).replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), dig = s => String(s || '').replace(/\D/g, ''), V = s => Math.round(Number(String(s).replace(/\./g, '').replace(',', '.')) * 100) / 100;
  const DIN = /(?<![\d.,])(?:\d{1,3}(?:\.\d{3})*|\d{4,7}),\d{2}(?!\d|\s?%)/g, DT = /(?<!\d)(\d{2})\/(\d{2})\/(\d{4}|\d{2})(?!\d)/g, RS = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  // Página de banco: um sinal forte, ou dois fracos juntos. Ficha de registro, recibo, demonstrativo, CI e carta da empresa não são comprovante, mesmo que falem em pagamento.
  const FORTE = /COMPROVANTE|\bPIX\b|\bTED\b|\bTEV\b|TRANSFERENCIAS? (?:ENTRE|DE CONTA|EFETUADA|REALIZADA|ENVIADA|BANCARIA|ELETRONICA)|ENTRE CONTAS CORRENTES|TRANSFERID[O0] ?PARA|CREDITO EM CONTA|CREDITO SALARIO|(?:RELACAO|RELATORIO) DE (?:PAGAMENT|CREDITO)|RETORNO DE PROCESSAMENTO|ARQUIVO DE RETORNO|INTERNET BANKING|AUTOATENDIMENTO|SISPAG|CHAVE DE SEGURANCA|PAGAMENTOS? (?:EFETUAD|REALIZAD|DE SALARIO|AGENDAD|CANCELAD)|AGENDAMENTO DE/;
  const FRACO = [/FAVORECIDO|DESTINATARIO|BENEFICIARIO|RECEBEDOR/, /AUTENTICACAO/, /CONTA (?:DE )?(?:CREDITO|DEBITO|DESTINO|CREDITADA|DEBITADA)/, /(?:OPERACAO|TRANSACAO) (?:EFETUADA|REALIZADA)/, /\bLIBERADO\b/], NPG = /RECIBO D[EO] (?:PAGAMENTO D[EO] )?FERIAS|TERMO D. (?:RESC|QUIT|HOMOL)|VERBAS RESC|DEMONSTRATIVO DE (?:PAGAMENTO|CALCULO)|RECIBO DE PAGAMENTO|REGISTRO DE EMPREGAD|COMUNICACAO INTERNA N|CERTIDAO SELD|SOLICITAMOS|PREZADOS SENHORES/;
  const banco = n => (FORTE.test(n) || FRACO.filter(r => r.test(n)).length > 1) && !NPG.test(n);
  const TITULO = /\bCOMPROVANTE\b|^(?:TEV|TED|PIX|DOC) (?:ENVIAD|REALIZAD|AGENDAD|EMITID)|^RELATORIO DE PAGAMENTO|^ENTRE CONTAS CORRENTES|^RELACAO DE (?:PAGAMENTOS|CREDITOS)|^AGENDAMENTO D/, RODAPE = /^(?:SAC\b|OUVIDORIA|CENTRAL DE ATENDIMENTO|EM CASO DE DUVIDA|CASO TENHA DUVIDA|ALO CAIXA|ALO BRADESCO|SERVICO DE ATENDIMENTO|PESSOAS COM DEFICIENCIA|PARA DEFICIENTES|FALE CONOSCO|INFORMACOES RECLAMACOES|DEMAIS LOCALIDADES)/;
  const DEST = /FAVORECID|DESTINATARI|BENEFICIARI|CREDITAD[OA]\b|CONTA (?:DE )?CREDITO|\bDESTINO\b|TRANSFERID[O0]? ?PARA|^PARA\b|RECEBEDOR/, ORIG = /PAGADOR|\bORIGEM\b|DEBITAD[OA]\b|CONTA (?:DE )?DEBITO|EMITENTE|DEPOSITANTE|REMETENTE|^EMPRESA\b|NOME DA EMPRESA|^CONTRATO\b|SOLICITANTE|OPERADOR|USUARIO|(?:AUTORIZAD|APROVAD|ASSINAD|EMITID|CONFERID|INCLUID)[OA] POR|EFETUADA COM SUCESSO POR|^CLIENTE (?!.*PARA)/;
  const DESCR = /^(?:HISTORICO|DESCRICAO|OBSERVACAO|OBSERVACOES|OBS|MENSAGEM|FINALIDADE|REFERENTE|REFERENCIA|COMPLEMENTO|IDENTIFICACAO|MOTIVO|INFORMACOES)\b/, L_ = s => new Set(s.split(' '));
  // palavras de formulário, que nunca são nome de gente
  const FORM = L_('BANCO BRASIL CAIXA ECONOMICA FEDERAL ITAU BRADESCO SANTANDER SICOOB INTER NUBANK PICPAY AGENCIA CONTA CORRENTE POUPANCA SALARIO SALARIOS VALOR TOTAL DATA HORA PAGAMENTO PAGAMENTOS PAGO PAGA CREDITO DEBITO CREDITADO CREDITADA DEBITADO DEBITADA TRANSFERENCIA TRANSFERIDO COMPROVANTE DEPOSITO DEPOSITADO NOME CPF CNPJ FAVORECIDO DESTINATARIO BENEFICIARIO CLIENTE EMPRESA MATRICULA CODIGO TIPO CARGA FERIAS RESCISAO SITUACAO STATUS LIBERADO EFETUADO EFETUADA EFETIVADO EFETIVADA REALIZADO REALIZADA AGENDADO AGENDADA CANCELADO CANCELADA ESTORNADO ESTORNADA PROCESSADO PENDENTE AUTENTICACAO DOCUMENTO NUMERO OPERACAO SISPAG CTRL VIA PIX TED TEV DOC CHAVE INSTITUICAO ORIGEM DESTINO FINALIDADE HISTORICO IDENTIFICACAO EXTRATO LOTE REGISTROS QTD QUANTIDADE LIQUIDO BRUTO REAIS PAGINA RELATORIO RELACAO CONVENIO PARA POR COM EM DO DA DE DOS DAS NO NA E S A SA LTDA EIRELI ME EPP SERVICOS TERCEIRIZADOS TERCEIRIZACAO GESTAO SUCESSO NR AG CC CONTAS ENTRE COBRADO TITULOS VENCIMENTO');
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
  const distam = (a, b) => [...a].filter((x, i) => x !== b[i]).length;

  /* ---------- letras trocadas pelo OCR ---------- */
  // Acerta só palavras do vocabulário do banco, com uma letra de diferença, e separa as que saíram grudadas. Nomes de pessoas não passam por aqui.
  const VOC = 'EFETIVADO EFETIVADA EFETUADO EFETUADA REALIZADO REALIZADA CONCLUIDO CONCLUIDA EXECUTADO EXECUTADA PROCESSADO PROCESSADA PROCESSAMENTO AGENDADO AGENDADA AGENDAMENTO PROGRAMADO PROGRAMADA CANCELADO CANCELADA ESTORNADO ESTORNADA DEVOLVIDO DEVOLVIDA REJEITADO REJEITADA RECUSADO RECUSADA REPROVADO REPROVADA BLOQUEADO BLOQUEADA SUSPENSO SUSPENSA PENDENTE AGUARDANDO SOLICITACAO AUTORIZACAO AUTENTICACAO COMPROVANTE PAGAMENTO TRANSFERENCIA TRANSFERIDO TRANSACAO OPERACAO SITUACAO SUCESSO DEBITO CREDITO DEPOSITO SEGURANCA EMISSAO VENCIMENTO INCLUSAO CADASTRO'.split(' '), VOCP = [...VOC].sort((a, b) => b.length - a.length);
  const NUM = { 0: 'O', 1: 'I', 5: 'S', 8: 'B' };
  function letras(k) {
    return k.split(' ').flatMap(t => {
      if (t.length < 5) return [/^(?:CL|DL|CD)[AEO]S?$/.test(t) ? 'D' + t.slice(2) : t]; if (/\d/.test(t) && t.replace(/\d/g, '').length >= 5 && t.replace(/\D/g, '').length <= 2) { const u = t.replace(/[0158]/g, x => NUM[x]); if (VOC.some(v => v.length > 5 && perto(v, u))) t = u; } if (/\d/.test(t)) return [t];
      const v = t.length > 5 && VOC.find(x => perto(x, t, 6)); if (v) return [v]; if (t.length < 11) return [t];
      const P = []; let r = t; while (r) { let b = null; for (const x of VOCP) { const i = r.indexOf(x); if (i >= 0 && (!b || i < b[0])) b = [i, x]; } if (!b) { P.push(r); break; } if (b[0]) P.push(r.slice(0, b[0])); P.push(b[1]); r = r.slice(b[0] + b[1].length); }
      return P.length > 1 ? P.map(x => x.length > 5 && VOC.find(y => perto(y, x, 6)) || x) : [t];
    }).join(' ');
  }

  /* ---------- situação escrita no comprovante ----------
   * Três perguntas, nesta ordem: há notícia ruim? há palavra que o sistema não conhece perto da operação? o banco disse que pagou? */
  const FEITO = /^(?:EFETIVAD|EFETUAD|REALIZAD|CONCLUID|EXECUTAD|LIQUIDAD|QUITAD|CREDITAD|DEBITAD|DEPOSITAD|TRANSFERID|PROCESSAD|LIBERAD|PAG)[OA]S?$/, SOLTO = /^(?:EFETIVAD|EFETUAD|REALIZAD|CONCLUID|EXECUTAD|LIQUIDAD|QUITAD|LIBERAD|PAG)[OA]S?$/;
  const DESF = /^(?:CANCELAD|ESTORNAD|EXTORNAD|DEVOLVID|REJEITAD|RECUSAD|INVALIDAD|REPROVAD|NEGAD|INDEFERID|EXPIRAD|BLOQUEAD|SUSTAD|IMPEDID|INTERROMPID|ANULAD|REVERTID|ABORTAD|DESFEIT|FRUSTRAD|REVOGAD|SUSPENS)[OA]S?$|^(?:ESTORNO|DEVOLUCAO|SUSPENSAO|FALHA|FALHAS|FALHOU|REJEICAO|RECUSA|INSUFICIENTE)$/, VOLTA = /^(?:CANCELAMENTO|ESTORNO|DEVOLUCAO|REVERSAO|BLOQUEIO|CONTESTACAO|REJEICAO|SUSPENSAO|ANULACAO|EXCLUSAO)$/, AGENDA = /^(?:AGENDAD[OA]S?|AGENDAMENTOS?|PROGRAMAD[OA]S?)$/;
  const OPER = /^(?:PAGAMENTO|PAGTO|PGTO|TRANSFERENCIA|TRANSF|TRANSACAO|OPERACAO|CREDITO|DEBITO|DEPOSITO|PIX|TED|TEV|LANCAMENTO|LIQUIDACAO|QUITACAO)S?$|^(?:TRANSACOES|OPERACOES)$/, PAGAVEL = /^(?:VALOR|VALORES|SALARIOS?|LIQUIDO|FERIAS|RESCISAO|TITULO|BOLETO|GUIA|FOLHA)$/;
  // pedido ao banco, que ainda não é pagamento, e coisas que não dizem nada sobre o pagamento
  const PEDE = /^(?:SOLICITACAO|SOLICITACOES|PEDIDO|REMESSA|ARQUIVO|INCLUSAO|ORDEM|AUTORIZACAO|CADASTRO|CADASTRAMENTO|REGISTRO|PROTOCOLO|PROGRAMACAO|ENVIO|PREVISAO|PROPOSTA|BORDERO|SIMULACAO|AVISO)$/, OUTRA = L_('CONTA CONTAS AGENCIA DATA HORA TOTAL BANCO CLIENTE NOME COMPROVANTE COMPROVANTES IMPRESSAO EMISSAO CONSULTA VIA GERACAO ACESSO LOGIN LEITURA DOWNLOAD PESQUISA PROAD SITUACAO STATUS');
  const PULA = L_('FOI FORAM ESTA ESTAO JA ACIMA ACIM A O AS OS DE DO DA DOS DAS EM VIA COM E SEU SUA TENDO SIDO TEM PIX TED TEV DOC BANCARIA BANCARIO ELETRONICA ELETRONICO INTERNA QUE'), MEIO = L_('PIX TED TEV DOC BANCARIA BANCARIO ELETRONICA ELETRONICO ACIMA PRE FOI ESTA ESTAO FICOU ENCONTRA SE AINDA JA CONSTA COMO');
  const PEND = / (?:PENDENTES?|(?<!SEM )PENDENCIAS?|AGUARD[A-Z]*|SUJEIT[OA]S? A|NA FILA|PREVIST[OA]S?|FUTUR[OA]S?|(?:EM|SOB|PARA) (?:PROCESSAMENTO|ANALISE|APROVACAO|AUTORIZACAO|VALIDACAO|VERIFICACAO|CONFERENCIA|LIBERACAO|CONFIRMACAO|AVALIACAO|ANDAMENTO|ABERTO|TRANSITO|CURSO|FILA|ESPERA|CUSTODIA)|A (?:PROCESSAR|EFETIVAR|CONFIRMAR|LIBERAR|AUTORIZAR|REALIZAR|EFETUAR|COMPENSAR|CREDITAR|EXECUTAR|APROVAR|LIQUIDAR)|NAO (?:FOI |ESTA )?(?:AUTORIZAD|APROVAD|CONFIRMAD|COMPENSAD)[OA]S?) /;
  const MAU = / (?:SIMULACAO|RASCUNHO|MINUTA|PREVIA|SEM VALOR|SEM VALIDADE|SEM EFEITO|INVALID[OA]S?|INEXISTENTES?|INCOMPLET[OA]S?|ERROS?|TENTE NOVAMENTE|NAO FOI POSSIVEL|NAO (?:E |TEM )?(?:VALE|VALID[OA]|VALIDADE|COMPROVA|SUBSTITUI|SERVE)) /;
  const SE = / (?:CASO|SE|QUANDO|PODERA|PODERAO|PODE|PODEM|EVENTUAL|EVENTUAIS|HIPOTESE|DEVERA|DEVERAO) /, ESTADO = L_('SITUACAO STATUS'), CORTA = L_('DATA HORA VALOR CPF NOME N NR NUMERO CONTA AGENCIA BANCO TIPO QTD CNPJ ID CODIGO FAVORECIDO TOTAL MATRICULA DOCUMENTO AUTENTICACAO');
  const PARTIC = /^[A-Z]{2,}(?:AD|ID|UD|EIT|IST|OST|ERT|ORT|ENS|UPT)[OA]S?$|^[A-Z]{3,}[EA]NTES?$/, NEUTRO = L_('AUTENTICADO AUTENTICADA REFERIDO REFERIDA REFERENTE REFERENTES CORRENTE CORRENTES IDENTIFICADO IDENTIFICADA DESTINADO DESTINADA RELACIONADO RELACIONADOS FAVORECIDO TERCEIRIZADO TERCEIRIZADOS EMPREGADO EMPREGADOS CONTRATADO CONTRATADA CONTRATADOS PARCELADO UNIFICADO CONSOLIDADO CONSIGNADO DETALHADO SOMENTE MEDIANTE DURANTE ENVIADO ENVIADA ENVIADOS EMITIDO EMITIDA IMPRESSO GERADO GERADA ASSINADO ASSINADA VISTO SOLUCIONADA SOLUCIONADAS SOLICITADO SOLICITADA');
  const COMQ = L_('QR QRCODE CODIGO CARTAO CHEQUE DESCONTO DESCONTOS JUROS SUCESSO BOLETO PIX CHAVE TARIFA FINALIDADE INCONSISTENCIA INCONSISTENCIAS O'), EMQ = L_('CONTA CONTAS LOTE DINHEIRO ESPECIE CHEQUE FAVOR NOME REAL REAIS TEMPO FOLHA PARCELA PARCELAS ATRASO NOSSO SUA SEU DIA VIRTUDE');
  // título de comprovante de pagamento, e as frases que os bancos imprimem em volta dele sem dizer a situação
  const TIT1 = /COMPROVANTES?(?: D[AEO]S?)?(?: DEPOSITO D[AEO])? ?(?:PAGAMENT|PAGTO|PGTO|TRANSFERENCIA|TRANSAC|PIX|TED|TEV|DOC\b|DEPOSITO|CREDITO|DEBITO|OPERACAO|SALARIO|LIQUIDACAO|QUITACAO|TITULO|BOLETO|RECOLHIMENTO|ARRECADACAO)|(?:PIX|TED|TEV|DOC|TRANSFERENCIA) ENVIAD[OA]|ENTRE CONTAS CORRENTES/, TIT0 = /COMPROVANTES? D[AEO]S? [A-Z]/;
  const CALMA = /^(?:DETALHES|DADOS|INFORMACOES|RESUMO|TIPO|FORMA|MODALIDADE|CANAL|MEIO|CODIGO|COD|ID|IDENTIFICACAO|IDENTIFICADOR|DESCRICAO|FINALIDADE|NATUREZA|DATA|HORA|VALOR|NUMERO|N|NR|CHAVE|INSTITUICAO|CONTA|AGENCIA|NOME|SISTEMA|HISTORICO|LOCAL|USO|PAGUE COM|CONSULTAS?|TRANSFERID[OA]S? PARA|DE CONTA CORRENTE|PRIMEIRA VIA|SEGUNDA VIA) |^(?:PAGAMENTO|PIX|DEBITO|CREDITO|TRANSFERENCIAS?|DEPOSITO|TED|TEV|DOC)$|^PAGAMENTOS? (?:VIA|COM (?:QR|O? ?PIX|CODIGO|CARTAO|CHEQUE|BOLETO)|POR|PIX|DE|INSTANTANEO|ELETRONICO|ONLINE)|^PIX (?:COPIA|QR|PAGAMENTO INSTANTANEO)|^(?:CREDITO|DEBITO) EM CONTA(?: REAL TIME| CORRENTE| SALARIO| POUPANCA)?$|^TRANSFERENCIAS? (?:ENTRE|DE CONTA|PARA|ELETRONICA DISPONIVEL|BANCARIA|INTERNA|PIX|VIA)/;
  const lev = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return false; let L = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const M = [i]; for (let j = 1; j <= b.length; j++) M[j] = Math.min(L[j] + 1, M[j - 1] + 1, L[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); L = M; } return L[b.length] <= max; };
  const quase = t => t.length > 6 && ['PAGAMENTO', 'TRANSFERENCIA', 'TRANSACAO', 'OPERACAO', 'LANCAMENTO', 'DEPOSITO', 'CREDITO'].some(x => lev(t, x, Math.floor(x.length / 4)));
  const QUEBRA = /CANCELAD[OA]|ESTORNAD[OA]|AGENDAD[OA]|DEVOLVID[OA]|REJEITAD[OA]|RECUSAD[OA]|BLOQUEAD[OA]|REPROVAD[OA]|PENDENTE|SUSPENS[OA]|NAO(?:FOI)?(?:EFETIVAD|REALIZAD|EFETUAD|CONCLUID|PROCESSAD)/;
  // rodapé de atendimento do banco: fala em cancelamento, reclamação e comprovante, mas não diz a situação
  const CONTATO = / (?:SAC|OUVIDORIA|0800|FALE CONOSCO|RECLAMACOES|SATISFEIT[OA]|SEU GERENTE|LOCALIDADES|DEFICIENTES?|WWW|HTTPS?|DUVIDAS?) /;
  /* Devolve { s, f, x }: s = efetivado, cancelado, agendado, pendente, duvida ou nada; f = o que está escrito; x = frase desconhecida, que impede confirmar só por título e autenticação.
   * lin = linha de relação de pagamentos: ali o nome vem antes da situação. cod = há código de autenticação. */
  function situa(L, ocr, { lin = false, cod = false } = {}) {
    const R = {}, K = L.map(l => ocr ? letras(nk(l)) : nk(l)), diz = (s, i, a) => { if (R[s]) return; const t = String(L[i]).replace(/\s+/g, ' ').trim(); R[s] = (lin || t.length > 90 ? a || K[i].slice(0, 70) : t) || ' '; };
    K.forEach((k, i) => {
      const T = k.split(' '), l = ` ${k} `, rod = CONTATO.test(l), cond = SE.test(l) || rod, nm = z => T.slice(Math.max(0, z - 1), z + 3).join(' '), curto = !/\d/.test(k) && T.length <= 12;
      // campo "Situação:" ou "Status:": o que está escrito nele manda
      const e = T.findIndex(t => ESTADO.has(t)); let campo = null;
      if (e >= 0) { let q = e + 1; while (/^(?:D[AEO]|ATUAL|NO|NA)$/.test(T[q] || '') || q > e + 1 && /^D[AEO]$/.test(T[q - 1])) q++; if (T[q - 1] === 'PAG' && T[q] === 'AMENTO') q++; let v = T.slice(q); if (!v.length && K[i + 1] && K[i + 1].split(' ').length <= 4) v = K[i + 1].split(' '); const c = v.findIndex(t => CORTA.has(t)); if (c >= 0) v = v.slice(0, c); while (v.length > 1 && /^\d+$/.test(v[0])) v = v.slice(1); if (v.length) campo = v.slice(0, 5); }
      if (campo) { const c = ` ${campo.join(' ')} `, poe = s => { R[s] ??= 'Situação: ' + campo.join(' '); }; poe(campo.some(t => DESF.test(t)) || / NAO | SEM SUCESSO /.test(c) ? 'cancelado' : campo.some(t => AGENDA.test(t)) ? 'agendado' : PEND.test(c) ? 'pendente' : /^LIBERAD/.test(campo[0]) && !cod ? 'duvida' : FEITO.test(campo[0]) || OPER.test(campo[0]) && FEITO.test(campo[1] || '') ? 'efetivado' : 'duvida'); }
      if (!cond && PEND.test(l)) diz('pendente', i, l.match(PEND)[0].trim()); if (/ SEM SUCESSO /.test(l)) diz('cancelado', i, 'SEM SUCESSO'); if (!cond && !lin && MAU.test(l)) diz('duvida', i, l.match(MAU)[0].trim());
      T.forEach((t, z) => {
        const a = T.slice(Math.max(0, z - 4), z), nao = a.slice(-3).includes('NAO'), futuro = /(?:^| )(?:SERA|SERAO|SER|SEJA|SEJAM|FOR|FOREM)$/.test(a.join(' '));
        if (VOLTA.test(t) && !cond && !lin && (/^COMPROVANTE D[EO]$/.test(a.slice(-2).join(' ')) || T.slice(z + 1, z + 5).some(x => FEITO.test(x)) || /^D[EO] (?:PAGAMENTO|TRANSFERENCIA|PIX|TED|CREDITO|OPERACAO|TRANSACAO)/.test(T.slice(z + 1).join(' ')))) return void diz('cancelado', i, nm(z));
        if (DESF.test(t)) { if (cond || a.slice(-2).some(x => /^(?:CONTA|VINCULADA|DEPOSITO)$/.test(x)) && /^BLOQUEAD/.test(t) || futuro) return; if (nao) return void diz('duvida', i, nm(z)); return void diz('cancelado', i, nm(z)); }
        if (AGENDA.test(t)) { const d = T.slice(z + 1).filter(x => !PULA.has(x) || OPER.test(x))[0] || '', op = a.some(x => OPER.test(x)), rot = /^(?:DATA|HORA|NUMERO|COD|CODIGO|N|NR|ID)$/.test(a.filter(x => !PULA.has(x)).at(-1) || ''); if (!rot && (/^AGENDAMENTO/.test(t) ? /COMPROVANTE/.test(a.join(' ')) || !z || FEITO.test(d) || d === 'SUCESSO' || OPER.test(d) || PARTIC.test(d) : op || T.length <= 2 || T[z + 1] === 'PARA' || d === 'SUCESSO')) diz('agendado', i, nm(z)); else diz('agenda', i, nm(z)); return; }
        if (nao && !cond && !FEITO.test(t) && PARTIC.test(t) && !NEUTRO.has(t) && !lin && a.slice(a.lastIndexOf('NAO') + 1).every(x => PULA.has(x))) return void diz('duvida', i, T.slice(Math.max(0, z - 3), z + 1).join(' '));
        if (!FEITO.test(t) || campo && z > e) return; if (nao) { if (!cond) diz('cancelado', i, T.slice(Math.max(0, z - 3), z + 1).join(' ')); return; } if (futuro) { if (!cond && / (?:SERA|SERAO|A SER) /.test(l)) diz('pendente', i, T.slice(Math.max(0, z - 3), z + 1).join(' ')); return; } if (cond) return;
        let u = null; for (let j = z - 1; j >= 0 && j >= z - 5; j--) if (!PULA.has(T[j]) || OPER.test(T[j])) { u = T[j]; break; } if (ocr && u && !OPER.test(u) && quase(u)) u = 'OPERACAO';
        if (u && /^AGENDAMENTO/.test(u)) return; if (u && PEDE.test(u) && !lin) return void diz('pendente', i, nm(z));
        const sol = u == null || /\d/.test(u) || FEITO.test(u), bom = lin ? !u || !/^(?:VALOR|TOTAL|DATA)$/.test(u) : u && OPER.test(u) ? true : u && PAGAVEL.test(u) ? !/^(?:PAG|LIBERAD|PROCESSAD|DEBITAD)/.test(t) : sol && SOLTO.test(t) && (!/^PAG/.test(t) || !z && (T.length < 2 || /^(?:EM|PARA|POR|COM|VIA)$/.test(T[1])));
        if (bom) { if (/^LIBERAD/.test(t) && !cod) diz('duvida', i, nm(z)); else diz('efetivado', i, nm(z)); } else if (u && PAGAVEL.test(u) && /^PAG/.test(t) || u === 'TOTAL' && /^PAG/.test(t)) diz('rotulo', i, nm(z)); else if (!lin && u && !sol && !OUTRA.has(u) && !PAGAVEL.test(u) && !/^(?:CREDITAD|DEBITAD|TRANSFERID|DEPOSITAD|PAG)/.test(t) && curto) diz('duvida', i, nm(z));
      });
      // pedido ao banco ("solicitação enviada", "ordem de pagamento"), que ainda não é pagamento
      if (!lin && / (?:SOLICITACAO|PEDIDO|REMESSA|ARQUIVO|INCLUSAO|ORDEM)(?: DE \w+)? (?:FOI )?(?:ENVIAD|RECEBID|REGISTRAD|TRANSMITID|INCLUID|ACEIT)[OA] /.test(l)) diz('pendente', i, k.slice(0, 60));
      if (!lin && PEDE.test(T[0]) && T[0] !== 'ARQUIVO' && T.length <= 8 && T.slice(1, 4).some(t => OPER.test(t))) diz('pendente', i, k.slice(0, 60)); if (!lin && TIT0.test(k) && !TIT1.test(k) && T.length <= 9) diz(PEDE.test(k.split(/COMPROVANTES? D[AEO]S? /)[1]?.split(' ')[0] || '') ? 'pendente' : 'duvida', i, k.slice(0, 60)); else if (TIT1.test(k) && T.length <= 9 && T.some(t => PEDE.test(t) && t !== 'ARQUIVO') && !/ENTREGA/.test(k)) diz('pendente', i, k.slice(0, 60));
      if (/^(?:A |O )?(?:\w+ ){0,1}COM SUCESSO/.test(k) && OPER.test(T.find(x => x.length > 1) || '')) diz('efetivado', i, k.slice(0, 60));
      // o que vem logo depois de "pagamento", "transferência" etc. e não é uma palavra conhecida
      const p = T.findIndex(t => OPER.test(t) || t === 'COMPROVANTE'); if (!lin && p >= 0 && p <= 1 && (p === 0 || T[0].length <= 4)) {
        let q = p + 1; while (MEIO.has(T[q])) q++; const x = T[q], y = T[q + 1] || ''; if (x && !FEITO.test(x) && !DESF.test(x) && !AGENDA.test(x)) {
          if (x === 'A' && /^[A-Z]{4,}[AEI]R$/.test(y) && y !== 'PAGAR') diz('pendente', i, T.slice(p, q + 2).join(' ')); else if (x === 'EM' && y && !/\d/.test(y) && !EMQ.has(y) && !PEND.test(` ${x} ${y} `) || /^(?:COM|SEM|SOB)$/.test(x) && y && !/\d/.test(y) && !COMQ.has(y)) diz('duvida', i, T.slice(p, q + 2).join(' ')); else if (PARTIC.test(x) && !NEUTRO.has(x)) diz('duvida', i, T.slice(p, q + 1).join(' ')); } }
      // palavra ruim quebrada pelo PDF ("CANCE LADO")
      const junto = T.length <= 8 && QUEBRA.exec(k.replace(/ /g, '')); if (junto && !cond && !QUEBRA.test(k) && !/NAO (?:FOI )?(?:EFE|REA|CON|PRO)/.test(k)) diz('duvida', i, k);
      if (!lin && curto && !rod && !R.x && T.some(t => OPER.test(t) || t === 'COMPROVANTE' || ocr && quase(t)) && !TIT1.test(k) && !CALMA.test(k) && !T.some(t => FEITO.test(t)) && !(T.length > 4 && T.filter(t => !FORM.has(t) && !LIG.has(t)).length < 2)) R.x = String(L[i]).trim().slice(0, 90);
    });
    if (R.agenda && !R.efetivado) R.agendado ??= R.agenda;
    for (const s of ['cancelado', 'agendado', 'pendente', 'duvida', 'efetivado']) if (R[s]) return { s, f: R[s].trim(), x: R.x || '' }; return { s: '', f: '', x: R.x || '', rotulo: !!R.rotulo };
  }

  /* ---------- códigos do banco ---------- */
  const SEMCOD = /INDISPON|GERAD|PENDENT|AUSENT|INEXIST|INFORMAD|LOCALIZAD|MECANICA|DIGITAL|BANCARIA|ELETRONICA|COMPROVANTE|SISBB|ITAU|NENHUM|CONSULT/;
  const cods = [['id', /\bID (?:D[AE] )?(?:TRANSACAO|OPERACAO|PIX)\b|\bID DA TRANSFERENCIA\b|\bE2E\b|END TO END/], ['oper', /CODIGO D[AE] (?:OPERACAO|TRANSACAO)/], ['ctrl', /\bCTRL\b|\bN(?:R|UMERO|O)? (?:DE |DO )?CONTROLE\b/], ['aut', /AUTENTICA ?C ?AO/], ['chave', /CHAVE DE SEGURANCA/]];
  function limpaCod(resto) { let c = ''; for (const t of String(resto).split(/\s+/)) { const u = sem(t).replace(/[^A-Z0-9]/g, ''); if (!u) continue; if (!c && (/^(?:NO|DO|DA|DE|N|NR|E|D)$/.test(u) || /^[A-Z]+$/.test(u) && SEMCOD.test(u))) { if (/INDISPON|GERAD|PENDENT|AUSENT|INEXIST|INFORMAD|LOCALIZAD|NENHUM/.test(u)) return ''; continue; } if (/^NAO$/.test(u)) return ''; if (c && /^[A-Z]{3,}$/.test(u) && u === sem(t) && c.length >= 6 && !/\d/.test(t) && FORM.has(u)) break; c += u; if (c.length >= 40) break; } return c.slice(0, 40); }
  // Código de verdade: tem número e ao menos seis caracteres, ou é uma sequência longa só de letras, que não seja palavra.
  const codOk = c => c.length >= 6 && /\d/.test(c), codLetras = c => c.length >= 10 && !SEMCOD.test(c);
  function codigos(L, ocr) {
    const o = {}; L.forEach((l, i) => { const s = sem(l), k = ocr ? letras(nk(l)) : nk(l); for (const [n, re] of cods) { if (o[n] || !re.test(k)) continue; const pos = (/AUTENTICA\W?C\W?AO/.exec(s) || /CTRL/.exec(s) || /CHAVE DE SEGURANCA|CODIGO D[AE] \w+|\bID\b[^:]*|CONTROLE/.exec(s)), at = n === 'aut' ? /AUT\w*N\w*\W?C\W?AO?/.exec(s) || /AUTENTICA/.exec(s) : n === 'ctrl' ? /CTRL|CONTROLE/.exec(s) : pos; let r = at ? String(l).slice(at.index + at[0].length) : ''; r = r.replace(/^[^:]{0,18}:/, m => /\d/.test(m) ? m : ''); let c = limpaCod(n === 'aut' || n === 'chave' ? r : r.trim().split(/\s+/)[0] || ''); if (!c && n === 'aut') for (let j = i + 1; j <= i + 3 && L[j]; j++) { if (/:/.test(L[j].slice(0, 20)) && !/\d/.test(L[j].slice(0, 20)) || /\s[A-Za-zÀ-ú]{2,}\s[A-Za-zÀ-ú]{2,}\s/.test(' ' + L[j] + ' ') && !/[#*@?!]/.test(L[j])) break; const x = sem(L[j]).replace(/[^A-Z0-9]/g, ''); if (x.length < 6) break; c += x; if (codOk(c)) break; } if (codOk(c) || codLetras(c)) o[n] = c.slice(0, 40); } });
    return o;
  }
  const temProva = c => ['aut', 'chave', 'ctrl', 'id'].some(k => c[k] && codOk(c[k]));

  /* ---------- datas ---------- */
  const DAUX = /EMISS|EMITID|IMPRESS|IMPRIMI|VENC|GERAD|SOLICITA|CONSULTA|CRIAC|AGENDA|VALIDADE|NASC|ADMISS|INCLUS|INCLUI|CADASTR|REGISTR|ENVIO|TRANSMISS|PREVI|LIMITE|COMPETENCIA|REFERENCIA|ASSINA|ATUALIZ|PROTOCOLO|PEDIDO|APURACAO|DEMISS|DESLIG|AFAST|PERIODO|GOZO|INICIO|TERMINO|PRAZO|PARCELA/;
  const DFUT = /PREVI|LIMITE|PROXIM|VENC|AGENDA|SOLICITA|(?:^| )PARA(?: |$)/;
  const DBOA = /(?:DATA(?:E?HORA)?(?:D[AEO]S?)?|^|[^A-Z])(?:PAGAMENTO|PAGTO|PGTO|TRANSFERENCIA|DEBITO|CREDITO|OPERACAO|TRANSACAO|DEPOSITO|EFETIVACAO|LIQUIDACAO|MOVIMENTO|MOVIMENTACAO|LANCAMENTO|PROCESSAMENTO|QUITACAO|PIX|TED|TEV)(?:EM)?$|(?:EFETIVAD|EFETUAD|REALIZAD|CREDITAD|CONCLUID|DEBITAD|TRANSFERID|DEPOSITAD|PROCESSAD|LIBERAD|LIQUIDAD|EXECUTAD|PAG)[OA]S?(?:EM|NODIA|DIA|NADATADE)?$/, DDH = /DATAE?HORA$/, DOUTRA = /DATA(?:D[AEO]S?)?[A-Z]{4,}$/;
  // "Data / Hora" dentro de "Dados do pagamento" é a data do pagamento
  const SECAO = /^(?:DADOS|DETALHES|INFORMACOES) D[AO]S? (?:PAGAMENTO|TRANSACAO|TRANSFERENCIA|OPERACAO)/, OUTSEC = /^(?:ORIGEM|DESTINO|DADOS|DETALHES|INFORMACOES|PAGADOR|FAVORECIDO)\b/, DEMI = /(?:EMISS|EMITID|IMPRESS|IMPRIMI|GERAD)[A-Z]*(?: EM| DO COMPROVANTE)?$/;
  /* { boas: datas do pagamento, dh: "data / hora", soltas: sem rótulo, rot: existe rótulo de data de pagamento, emi: última emissão } */
  function datas(L, ocr) {
    const D = { boas: [], dh: [], soltas: [], rot: false, falsa: '', emi: 0 }; let ant = '', sec = false;
    for (const l of L) {
      const kl = nk(l); if (SECAO.test(kl)) sec = true; else if (OUTSEC.test(kl)) sec = false;
      let fim = 0; const M = [...String(l).matchAll(DT)]; for (const x of M) {
        let r = String(l).slice(fim, x.index).replace(/\d{1,2}[:h.]\d{2}(?:[:m.]\d{2})?\s*[hs]?/g, ' '); fim = x.index + x[0].length; let k = nk(r); if (!k && x === M[0] && /DATA|PAGAMENTO|DEBITO|TRANSFERENCIA/.test(ant) && ant.split(' ').length <= 5) k = ant; if (ocr) k = letras(k);
        const g = k.split(' ').slice(-6).join(''), a = x[3].length === 2 ? 2000 + +x[3] : +x[3], d = new Date(Date.UTC(a, +x[2] - 1, +x[1])), v = d.getUTCMonth() === +x[2] - 1 && d.getUTCDate() === +x[1] ? +d : NaN;
        if (v === v && DEMI.test(k)) D.emi = Math.max(D.emi, v); const boa = DBOA.test(g) || sec && DDH.test(g); if (boa && DFUT.test(k.split(' ').slice(-5).join(' ')) && !/(?:PAGAMENTO|DEBITO|CREDITO)S? (?:EFETUAD|REALIZAD|EFETIVAD)/.test(k)) continue; if (!boa && DAUX.test(k.split(' ').slice(-4).join(' '))) continue; if (boa) { D.rot = true; if (v === v) D.boas.push(v); else D.falsa = x[0]; } else if (DDH.test(g)) { if (v === v) D.dh.push(v); } else if (DOUTRA.test(g) && !/DATA$/.test(g)) continue; else if (v === v) D.soltas.push(v);
      }
      ant = M.length ? '' : kl;
    }
    return D;
  }
  const quais = D => D.rot ? D.boas : D.dh.length ? D.dh : D.soltas;

  /* ---------- valores ---------- */
  const VAUX = /(?:^| )(?:SALDO|TARIFA|JUROS|MULTA|LIMITE|DESCONTOS?|ABATIMENTOS?|IOF|MORA|TAXA|ENCARGOS?|ACRESCIMOS?|DEDUCAO|DEDUCOES|TROCO|IRRF|IMPOSTO|MAXIMO|MINIMO)(?: |$)/, VPAG = /(?:^| )(?:VALOR|TOTAL|QUANTIA|IMPORTANCIA)(?: [A-Z]+){0,3} (?:PAG ?AMENTO|PAGO|PAGA|TRANSFERENCIA|TRANSFERID[OA]|TRANSACAO|CREDITO|CREDITAD[OA]|DEPOSITO|DEPOSITAD[OA]|OPERACAO|DEBITO|DEBITAD[OA]|PIX|TED|TEV|LANCAMENTO|LIQUIDO|EFETIV[A-Z]+|COBRADO|FINAL|LIQUIDADO|ATUALIZADO)$/, VDOC = /(?:^| )(?:A PAGAR|SOLICITAD[OA]|PREVIST[OA]|AGENDAD[OA]|BRUTO|ORIGINAL|NOMINAL|ANTERIOR|DEVIDO|DO DOCUMENTO)$/;
  // p = valor pago, g = "valor" sem mais nada, d = valor de documento, fatura, pedido etc.
  function valores(L, ocr) {
    const O = []; let ant = ''; for (const l of L) {
      const s = String(l), P = [...s.matchAll(DIN)].map(z => [z.index, z[0].length, V(z[0])]); if (ocr) for (const z of sem(s).matchAll(/R ?[$S5] ?(\d[\d.,:;\- ]{2,14}\d)/g)) { const g = dig(z[1]), v = Number(g) / 100; if (g.length > 2 && !P.some(q => Math.abs(q[2] - v) < .005)) P.push([z.index + z[0].length - z[1].length, z[1].length, v]); }
      P.sort((a, b) => a[0] - b[0]); let fim = 0; P.forEach(([i, n, v], q) => { if (!(v > 0)) return; let k = nk(s.slice(fim, i)).replace(/(?: |^)R[S5]?$/, '').replace(/ EM REAIS$| R$/, '').trim(); fim = Math.max(fim, i + n); if (!k && !q && ant && ant.split(' ').length <= 5 && !/\d/.test(ant)) k = ant; const m = /.*(?:^| )((?:VALOR|TOTAL|QUANTIA|IMPORTANCIA)(?: |$).*)$/.exec(k), kk = m ? m[1] : k, c = VAUX.test(' ' + kk) ? 'n' : VPAG.test(kk) ? 'p' : VDOC.test(k) || /^(?:VALOR|TOTAL|QUANTIA)(?: [A-Z]+){1,5}$/.test(kk) && !/^VALOR (?:TOTAL|R|RS)$/.test(kk) ? 'd' : 'g'; O.push({ v, c, r: k.split(' ').slice(-4).join(' ') }); });
      ant = P.length ? '' : nk(l);
    }
    return O;
  }
  const dinheiro = (l, ocr) => [...new Set(valores([l], ocr).filter(x => x.c !== 'n').map(x => x.v))];
  // O valor pago manda. Sem ele, o "valor" sem adjetivo. Só com valor de documento ou fatura, fica a dúvida.
  function escolheV(O) { for (const c of ['p', 'g', 'd']) { const Q = O.filter(x => x.c === c); if (Q.length) return { vals: [...new Set(Q.map(x => x.v))], doc: c === 'd' ? Q[0].r : '', fora: O.filter(x => 'pgd'.includes(x.c) && x.c !== c) }; } return { vals: [], doc: '', fora: [] }; }

  // Uma página pode ter várias operações: uma por comprovante impresso ou uma por linha de relação de pagamentos.
  const maiusc = l => String(l).split(/\s+/).filter(x => /^[A-ZÀ-Ú][A-ZÀ-Úa-zà-ú'.]*$/.test(x) && x.length > 1).length;
  function operacoes(texto, ocr) {
    const L = String(texto || '').split('\n').map(l => l.trim()).filter(Boolean), K = L.map(nk), D = L.map((l, i) => { const O = valores(i && !/[A-Za-z]{3}/.test(l) ? [L[i - 1].replace(DIN, ''), l] : [l], ocr); return [...new Set(O.filter(x => x.c !== 'n').map(x => x.v))]; }), B = []; let b = null, desde = 9, temV = false;
    K.forEach((k, i) => { const tit = TITULO.test(k) && !RODAPE.test(k) && !D[i].length; if (!b || tit && (temV || desde > 6) && b.l.length > 1 && temV) { b = { l: [], rod: false }; B.push(b); temV = false; desde = 0; } if (tit) b.rod = false; else if (RODAPE.test(k)) b.rod = true; if (!b.rod) { b.l.push(i); if (D[i].length) temV = true; } desde++; }); if (B.length > 1 && !temV) B.at(-2).l.push(...B.pop().l);
    const O = []; B.forEach(b => {
      const linhas = b.l.filter(i => D[i].length && gente(L[i]).length >= 2 && (ocr || maiusc(L[i]) >= 2) && !/^(?:VALOR|TOTAL|QTD|CONTRATO|EMPRESA|PAGADOR|DEPOSITANTE)/.test(K[i]) && !DESCR.test(K[i]));
      if (linhas.length) {
        // o que está entre uma linha e a próxima pertence à de cima; o que vale para todas é o cabeçalho e o rodapé da relação
        const p = linhas[0], u = linhas.at(-1), cab = b.l.filter(i => i < p || i > u).map(i => L[i]), cc = codigos(cab, ocr); const sc = situa(cab, ocr, { cod: temProva(cc) }), dc = datas(cab, ocr), ck = ' ' + cab.map(l => ocr ? letras(nk(l)) : nk(l)).join(' ') + ' ', tabela = / AUTENTICACAO /.test(ck) && / (?:COMPROVANTE|RELATORIO DE PAGAMENTO|RELACAO DE PAGAMENTOS?) /.test(ck);
        // Relação em que a coluna de data é a do vencimento: ela não diz quando o dinheiro saiu.
        const venc = cab.some(l => { const k = ocr ? letras(nk(l)) : nk(l); return /(?:^| )VENC(?:IMENTO|TO)?(?: |$)/.test(k) && /(?:^| )(?:NOME|FAVORECIDO|BENEFICIARIO|EMPREGADO|VALOR)(?: |$)/.test(k) && !/(?:^| )(?:DATA(?! D[EO] VENC)|PAGAMENTO|PAGTO|PGTO|CREDITO|DEBITO|MOVIMENTO|LANCAMENTO|EFETIVACAO)(?: |$)/.test(k); });
        linhas.forEach((i, z) => { const seg = b.l.filter(x => x > i && x < (linhas[z + 1] ?? i)).map(x => L[x]), aut = tabela && String(L[i]).replace(DIN, ' ').replace(DT, ' ').split(/\s+/).some(x => codOk(x.replace(/[^A-Za-z0-9]/g, '')) && !/^[\d.-]{11,14}$/.test(x)), cod = temProva(cc) || aut; let s = situa([L[i]], ocr, { lin: true, cod }); if (!s.s && seg.length) s = situa(seg, ocr, { cod }); if (!s.s) s = sc; const dl = datas([L[i]], ocr), sv = venc && !dl.rot && !dl.dh.length && dl.soltas.length > 0; let d = sv ? [] : quais(dl); if (!s.s && aut && d.length) s = sc.x ? { s: 'duvida', f: sc.x } : { s: 'efetivado', f: '' }; if (!d.length && seg.length) d = quais(datas(seg, ocr)); O.push({ i, tipo: 'linha', vals: D[i], fora: [], doc: '', nomes: [L[i]], id: L[i], sit: s.s, fr: s.f, dt: d.length ? d : sv ? dc.boas : quais(dc), venc: sv, falsa: dc.falsa, depois: dc.emi > 0 && (d.length ? d : dc.boas).length > 0 && (d.length ? d : dc.boas).every(x => x > dc.emi), cod: {}, txt: L[i], perto: [L[i - 1], L[i + 1]].filter((x, q) => x && !D[i + (q ? 1 : -1)]?.length) }); }); return;
      }
      const T = b.l.map(i => L[i]), v = escolheV(valores(T, ocr)); if (!v.vals.length) return;
      // de quem recebe em diante, até voltar a falar de quem paga
      let lado = '', P = [], X = [], H = []; for (const i of b.l) { const k = ocr ? K[i].replace(/CL(?!IEN)/g, 'D') : K[i]; if (DEST.test(k) && !/^TRANSFERENCIA|CONTA CORRENTE P CONTA/.test(k)) lado = 'd'; else if (ORIG.test(k) && !(lado === 'd' && /^CLIENTE/.test(k))) lado = 'o'; (DESCR.test(k) ? H : lado === 'o' ? X : lado === 'd' ? P : X.n ??= []).push(L[i]); }
      const cod = codigos(T, ocr), d = datas(T, ocr), dt = quais(d); let s = situa(T, ocr, { cod: temProva(cod) });
      // Vários bancos não escrevem "efetuado": o comprovante deles prova por título, data do pagamento e código de autenticação juntos. Um só não basta.
      const n = ' ' + T.map(l => ocr ? letras(nk(l)) : nk(l)).join(' ') + ' '; if (!s.s && d.boas.length && (temProva(cod) || s.rotulo) && TIT1.test(n)) s = s.x ? { s: 'duvida', f: s.x } : { s: 'efetivado', f: '' };
      O.push({ i: b.l[0], tipo: 'recibo', vals: v.vals, fora: v.fora, doc: v.doc, nomes: P.length ? P : X.n || (ocr ? T.filter(l => !ORIG.test(nk(l)) || /^NOME (?!DA EMPRESA)/.test(nk(l))) : T), destino: P.length > 0, hist: H, id: P.join('\n') || T.filter(l => !X.includes(l)).join('\n'), sit: s.s, fr: s.f, dt, falsa: d.falsa, depois: d.emi > 0 && d.boas.length > 0 && d.boas.every(x => x > d.emi), cod, txt: T.join('\n'), boleto: /PAGAMENTO DE TITULO|BOLETO|DEPOSITO JUDICIAL|GUIA DE DEPOSITO/.test(nk(T.join(' '))) });
    });
    return O;
  }

  /* Para as rotinas do 13º e das guias, que leem o comprovante por conta própria: devolve o que está escrito de ruim na operação ({ s, f }) ou null.
   * Só veta com notícia ruim ou campo "Situação" desconhecido. Na dúvida sobre qual operação é, não opina. */
  function veta(t, ocr, w, v) {
    const O = operacoes(t, ocr), R = o => ['cancelado', 'agendado', 'pendente'].includes(o.sit) || o.sit === 'duvida' && /^Situação: (?!LIBERAD)/.test(o.fr); if (!O.some(R)) return null;
    let Q = v > 0 ? O.filter(o => [...o.vals, ...o.fora.map(x => x.v)].some(x => Math.abs(x - v) < .005)) : O; if (w && Q.length > 1) { const N = Q.filter(o => nome({ nome: w }, o.nomes.join('\n'), ocr) >= 1 || o.nomes.some(l => nome({ nome: w }, l, ocr) >= 1)); if (N.length) Q = N; } if (!Q.length && O.length === 1) Q = O;
    return Q.length && Q.every(R) ? { s: Q[0].sit, f: Q[0].fr } : null;
  }

  /* gente = função que devolve todos os trabalhadores do pedido, para um comprovante não servir a duas pessoas. */
  function cria(todos = () => []) {
    const P = [];
    // nota: 4 CPF igual, 3 nome completo, 2 nome abreviado, 1 nome com dúvida, 0 não é a pessoa, -1 nome igual com CPF de outra. Meio ponto a mais quando o nome está escrito sem letra trocada.
    const jaVi = new WeakMap(), nota = (w, o, ocr) => { let g = jaVi.get(o); if (!g) jaVi.set(o, g = new Map()); const c = w.nome + '|' + w.cpf; if (!g.has(c)) g.set(c, nota0(w, o, ocr)); return g.get(c); };
    const nomeNo = (w, o, ocr) => Math.max(0, ...o.nomes.map(l => nome(w, l, ocr)));
    const nota0 = (w, o, ocr) => {
      const n = nomeNo(w, o, ocr), { C, M } = cpfs(o.id), c = dig(w.cpf);
      if (c.length === 11) { if (C.includes(c)) return 4; if (M.includes(c.slice(3, 9))) return n ? 4 : 2; if (C.length) return n >= (ocr ? 2 : 1) ? -1 : 0; if (M.length) return !n ? 0 : ocr && Math.min(...M.map(x => distam(x, c.slice(3, 9)))) <= 2 ? Math.min(n, 1.9) : -1; }
      return n && ocr && nomeNo(w, o, false) >= Math.min(n, 2) ? n + .5 : n;
    };
    const poe = (t, d, p, ocr) => { const n = nk(t); if (!banco(n) && !(ocr && banco(letras(n)))) return; const k = d.doc.numero + ':' + p.numero; for (let i = P.length - 1; i >= 0; i--) if (P[i].k0 === k) P.splice(i, 1); (Array.isArray(p.L) && ocr ? p.L.map(q => q.t) : [t]).forEach((x, z) => { for (const o of operacoes(x, ocr)) P.push({ k: z ? `${k}/${z}` : k, k0: k, doc: d.doc.numero, pag: p.numero, ocr, o }); }); };
    const outroNome = o => o.nomes.some(l => gente(l.replace(/^[^:]*:/, '')).length >= 2), aspas = f => f ? ` (“${f}”)` : '';
    // situação que o sistema não conhece, escrita sozinha na linha ou no meio da linha da pessoa
    const estranha = (w, o) => { const N = new Set([w, ...todos()].flatMap(x => pal(x.nome))), ruim = t => PARTIC.test(t) && !FEITO.test(t) && !NEUTRO.has(t) && !FORM.has(t) && !N.has(t) && !/^(?:APARECID|CONCEICAO|NASCIMENT|BENEDIT|DEODAT|MACHAD|PRAD|SALGAD|ROSAD|CANDID|DELGAD|FURTAD|HURTAD|CALAD|MOUR|CERQUEIR|AMAD|VALAD|PENHAD|CORTAD|PEIXOT|BARRET|PORT|BRANDA)/.test(t); if (o.tipo === 'linha') return nk(o.txt).split(' ').filter(ruim)[0] || ''; return o.txt.split('\n').map(nk).find(k => { const T = k.split(' '); return T.length === 1 && ruim(k) && !o.nomes.some(l => nk(l) === k); }) || ''; };
    function avalia(w, v, doc, so, ref) {
      const R = [], nao = []; if (!(v > 0)) return { R, nao };
      for (const q of P) {
        const { o } = q, tem = o.vals.some(x => Math.abs(x - v) < .005), n = nota(w, o, q.ocr), onde = `documento ${q.doc}, página ${q.pag}`;
        if (!tem) { if (n >= 2 && o.sit !== 'cancelado') { const f = o.fora.find(x => Math.abs(x.v - v) < .005); nao.push([3, f ? `O valor aparece como “${f.r.toLowerCase()}”, mas o valor pago foi ${o.vals.slice(0, 2).map(RS).join(', ')}: ${onde}.` : `Há comprovante em nome da pessoa com outro valor (${o.vals.slice(0, 2).map(RS).join(', ')}): ${onde}.`]); } continue; }
        if (n === -1) { const { C, M } = cpfs(o.id), c = dig(w.cpf), dif = C.length ? Math.min(...C.map(x => distam(x, c))) : 11; if (o.sit === 'cancelado' || o.sit === 'agendado') continue; if (nomeNo(w, o, q.ocr) >= 2) R.push({ ...q, st: 'divergente', pq: [dif <= 2 ? `O CPF no comprovante tem ${dif === 1 ? 'um algarismo diferente' : 'dois algarismos diferentes'} do CPF do pedido${valido(c) ? '' : ', e o CPF do pedido não é válido'}.` : 'O nome bate, mas o CPF no comprovante é de outra pessoa.'], p: 4 }); continue; }
        const outros = todos().filter(x => x !== w && x.cpf !== w.cpf).map(x => [x, nota(x, o, q.ocr)]).filter(x => x[1] > 0), melhor = Math.max(0, ...outros.map(x => x[1]));
        if (!n) {
          if (melhor > 1.4) nao.push([4, `O valor aparece em comprovante de outra pessoa do pedido: ${onde}.`]);
          if (o.tipo === 'linha' && o.perto?.some(l => nome(w, l, q.ocr) >= 2) && !melhor) { R.push({ ...q, st: 'conferir', pq: ['O nome e o valor estão em linhas vizinhas. Confira se são do mesmo pagamento.'], p: 3 }); continue; }
          if (o.hist?.some(l => nome(w, l, q.ocr) >= 2) && !melhor) { R.push({ ...q, st: 'conferir', pq: ['O nome da pessoa está só na descrição do pagamento. O favorecido é outro.'], p: 3 }); continue; }
          const alguem = outroNome(o); if (so && q.doc === doc && !melhor) { if (o.boleto) R.push({ ...q, st: 'conferir', soValor: true, pq: [/DEPOSITO JUDICIAL/.test(nk(o.txt)) ? 'O valor foi pago por depósito judicial, e o comprovante não mostra o nome do trabalhador. Confira o processo a que ele se refere.' : 'O valor foi pago por boleto ou guia, que não mostra o nome do trabalhador. Confira se é depósito em favor dele.'], p: 5 }); else if (!alguem && !['cancelado', 'agendado'].includes(o.sit)) R.push({ ...q, st: 'conferir', soValor: true, pq: ['O valor é exato, mas o nome da pessoa não aparece no comprovante.'], p: 5 }); else if (alguem) nao.push([2, `O valor aparece em comprovante de outro favorecido: ${onde}.`]); } continue;
        }
        if (o.sit === 'cancelado') { nao.push([1, `O banco informa pagamento cancelado, estornado ou não feito${aspas(o.fr)}: ${onde}.`]); continue; } if (o.sit === 'agendado') { nao.push([1, `O pagamento está só agendado${aspas(o.fr)}, sem prova de que foi feito: ${onde}.`]); continue; }
        if (melhor > n) { nao.push([2, `O comprovante é de outra pessoa do pedido, com nome parecido: ${onde}.`]); continue; }
        const pq = [], nm = nomeNo(w, o, q.ocr), { C, M } = cpfs(o.id), c = dig(w.cpf), inteiro = C.includes(c), parte = !inteiro && M.includes(c.slice(3, 9));
        if ((inteiro || parte) && !nm) pq.push(outroNome(o) ? `O CPF ${parte ? 'parcial ' : ''}é da pessoa, mas o favorecido tem outro nome.` : parte ? 'O comprovante traz só parte do CPF e não mostra o nome.' : ''); if (n < 2 && M.length && !parte && nm >= 2) pq.push('A parte do CPF que aparece no comprovante não é igual à do pedido. Pode ser erro de leitura da imagem.');
        if (n < 4 && cpfRuim(o.id)) pq.push('O CPF escrito no comprovante não é válido.'); if (nm >= 1 && nm < 2 && !inteiro && !parte) pq.push('O nome no comprovante não bate por inteiro.'); if (melhor === n && n < 4) pq.push('Duas pessoas do pedido têm nome que serve para este comprovante.');
        const est = o.sit === 'pendente' || o.sit === 'duvida' ? '' : estranha(w, o); if (o.sit === 'pendente') pq.push(`O banco informa que a operação ainda dependia de análise ou processamento${aspas(o.fr)}.`); else if (o.sit === 'duvida') pq.push(/LIBERAD/.test(sem(o.fr)) ? `O comprovante diz “${o.fr}”, sem autenticação do banco. Pode ser só a programação do pagamento.` : `O comprovante diz “${o.fr}”, que não prova que o pagamento foi feito.`); else if (est) pq.push(`O comprovante diz “${est}”, que não prova que o pagamento foi feito.`); else if (!o.sit) pq.push(temProva(o.cod) ? 'O comprovante tem autenticação do banco, mas não diz que o pagamento foi feito nem traz a data com o nome “data do pagamento”.' : 'O comprovante não diz se o pagamento foi feito.');
        if (o.doc) pq.push(`O valor aparece como “${o.doc.toLowerCase()}”, e não como valor pago.`);
        if (!o.dt.length) pq.push(o.falsa ? `A data do pagamento no comprovante não existe (${o.falsa}).` : o.venc ? 'A única data do comprovante é a do vencimento. Falta a data em que o pagamento foi feito.' : 'Não achei a data do pagamento.'); else if (!(ref ? o.dt.some(d => Math.abs(d - ref) < 200 * 864e5) : o.dt.some(d => d < Date.now() + 2 * 864e5 && d > Date.now() - 730 * 864e5))) pq.push('A data do pagamento está muito longe do período do pedido.'); if (o.depois) pq.push('A data do pagamento é posterior à emissão do comprovante. Pode ser um pagamento agendado.');
        const m = pq.filter(Boolean); R.push({ ...q, st: m.length ? 'conferir' : 'ok', pq: m, p: m.length ? 2 - n / 10 : 0 - n / 10 });
      }
      return { R: R.sort((a, b) => a.p - b.p), nao: nao.sort((a, b) => a[0] - b[0]) };
    }
    const lim = r => r && { doc: r.doc, pag: r.pag, ocr: r.ocr, st: r.st, pq: r.pq, soValor: r.soValor, id: `${r.k}#${r.o.i}`, aut: r.o.cod.aut || '', cod: r.o.cod };
    return { poe, operacoes: P, acha: (w, v, doc, so, ref) => lim(avalia(w, v, doc, so, ref).R[0]) || null, certo: (w, v, doc, so, ref) => avalia(w, v, doc, so, ref).R[0]?.st === 'ok', porque: (w, v, doc, so, ref) => { const { nao } = avalia(w, v, doc, so, ref); return nao.length ? { t: nao[0][1], div: nao[0][2] === 'div', doc: nao[0][3]?.doc, pag: nao[0][3]?.pag } : null; } };
  }
  /* O mesmo comprovante não pode provar o pagamento de duas pessoas.
   * A chave de segurança da Caixa se repete em pagamentos diferentes da mesma empresa: só conta como repetição se nenhum outro código separar os dois. */
  function mesmo(a, b) {
    const i = x => x.id && String(x.id).replace(/\/\d+#/, '#'); if (i(a) && i(a) === i(b)) return true; const A = a.cod || (a.aut ? { aut: a.aut } : {}), B = b.cod || (b.aut ? { aut: b.aut } : {});
for (const k of ['id', 'aut', 'oper', 'ctrl', 'chave']) { const x = A[k], y = B[k]; if (!x || !y || k !== 'oper' && (x.length < 8 || y.length < 8)) continue; return x === y || !!(a.ocr || b.ocr) && x.length > 12 && x.length === y.length && distam(x, y) <= 2; } return false;
  }
  function semRepetir(L) { L = L.filter(Boolean); const R = new Set(); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (mesmo(L[i], L[j])) { R.add(L[i]); R.add(L[j]); } for (const x of R) { x.st = 'conferir'; x.pq = [...(x.pq || []), 'O mesmo comprovante serviu para mais de uma pessoa do pedido.']; } return L; }
  return { cria, operacoes, nome, veta, situacao: (t, ocr) => situa(String(t || '').split('\n'), ocr, { cod: temProva(codigos(String(t || '').split('\n'), ocr)) }), semRepetir, ehPagamento: t => { const n = nk(t); return banco(n); } };
})();
if (typeof module !== 'undefined') module.exports = Comprovantes;
