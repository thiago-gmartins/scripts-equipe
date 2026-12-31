// Dados FICTÍCIOS do protótipo. Nenhum nome, CPF, contrato, empresa, processo ou PROAD daqui é real.
// No sistema definitivo, este arquivo dá lugar ao robô do PROAD e à base montada toda noite.
const Exemplo = (() => {
  const fer = (id, posto, remun, x) => ({ id, posto, remun, trtIni: '2025-03-01', aqIni: '2025-03-01', aqFim: '2026-02-28', gozoIni: '2026-11-03', aviso: '2026-09-28', pag: '2026-10-30', gozo: 30, abonoDias: 0, abonoPago: 0, falta: [], ...x });
  const res = (id, posto, remun, rub, x) => ({ id, posto, remun, trtIni: '2026-01-12', aqIni: '2026-01-12', saida: '2026-09-18', pag: '2026-09-25', rub, falta: [], ...x });
  const dec = (id, posto, remun, rub, x) => ({ id, posto, remun, trtIni: '2025-03-01', ano: 2025, rub, falta: [], ...x });
  const contratos = [
    { ct: '90001/2026', emp: 'Empresa Alfa', obj: 'Limpeza e recepção', norma: 'Res. CNJ 169/2013', tx: .36, sis: 'SIGEC', fim: '2027-02-28', rend: 1284.55 },
    { ct: '90002/2026', emp: 'Empresa Beta', obj: 'Vigilância', norma: 'Res. CNJ 651/2025', tx: .35, sis: 'Contratos.gov', fim: '2027-06-30', rend: 402.18 },
    { ct: '90003/2026', emp: 'Empresa Gama', obj: 'Copa e apoio', norma: 'Res. CNJ 169/2013', tx: .36, sis: 'SIGEC', fim: '2027-01-11', rend: 311.9 },
    { ct: '90004/2026', emp: 'Empresa Delta', obj: 'Brigada de incêndio', norma: 'Res. CNJ 651/2025', tx: .35, sis: 'Contratos.gov', novo: true, oficio: '2026-12-03', fim: '2028-11-30' },
    { ct: '90009/2022', emp: 'Empresa Ômega', obj: 'Recepção, encerrado', norma: 'Res. CNJ 169/2013', tx: .36, sis: 'SIGEC', encerrado: true, fim: '2026-10-31', rend: 218.4 }];
  // Posição do extrato por trabalhador: férias, 1/3, 13º, multa do FGTS e encargos. null = extrato ainda não anexado.
  const s = (fer, terco, d13, multa, enc) => ({ fer, terco, d13, multa, enc });
  const posicao = '2026-11-30', saldos = {
    '90001/2026': { '01': s(2362.5, 787.5, 1760, 1010, 1774), '02': s(2550, 850, 2050, 1150, 2038), '03': s(1732.88, 577.62, 1700, 980, 1040), '04': s(1237.5, 412.5, 900, 540, 944), '05': null, '06': s(2362.5, 787.5, 1760, 1010, 1774), '15': s(38.2, 12.73, 0, 0, 18.34), '16': s(0, 0, 0, 0, 0), '24': s(1410, 470, 1410, 620, 1184.4) },
    '90002/2026': { '07': s(1650, 550, 1909, 842, 1438), '08': s(818, 272.67, 818, 361, 668), '09': s(1363, 454.33, 1363, 601, 1113), '10': s(1650, 550, 1909, 842, 1438), '17': s(3000, 1000, 270, 1323, 1494.5), '18': s(3000, 1000, 270, 1323, 1494.5), '19': s(2250, 750, 0, 990, 1050) },
    '90003/2026': { '11': s(1500, 500, 1700, 560, 1332), '12': s(1660, 553.33, 1880, 620, 1473.6), '13': s(1500, 500, 1700, 560, 1332), '14': s(1700, 566.67, 1850, 430, 1480), '25': s(4500, 1500, 1700, 1040, 2772), '21': s(589.03, 196.34, 1964, 867, 990), '22': s(589.03, 196.34, 1964, 867, 990) },
    '90009/2022': { '31': s(210.4, 70.13, 0, 88.2, 100.99), '32': s(1240, 413.33, 305.5, 402.1, 705.18), '33': s(96.75, 32.25, 48.1, 0, 63.76) } };
  const dF = ['Aviso de férias', 'Recibo de férias assinado', 'Comprovante bancário', 'Guia e comprovante dos encargos'];
  const dR = ['TRCT assinado', 'Comprovante bancário', 'Detalhe da guia do FGTS', 'Comprovante dos encargos'];
  const d3 = ['Folha do 13º', 'Comprovante bancário', 'Guia e comprovante do FGTS', 'DCTFWeb e DARF'];
  // rubricas: [solicitado, pago]
  const pedidos = [
    { n: '90101/2026', m: 'ferias', t: 'Férias', ct: '90001/2026', data: '2026-12-07', docs: dF, w: [
      fer('01', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, encS: 1008 }),
      fer('02', 'Recepcionista', 2400, { gozo: 20, abonoDias: 10, abonoPago: 1066.67, sol: 3200, pago: 3200, encS: 1152 }),
      fer('03', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, encS: 1008, pag: '2026-11-04' }),
      fer('04', 'Copeiro', 2100, { trtIni: '2025-08-01', sol: 2800, pago: 2800, encS: 1008 }),
      fer('05', 'Contínuo', 1950, { sol: 2600, pago: 2600, encS: 936 }),
      fer('06', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, encS: 1008, falta: ['Comprovante bancário'] })] },
    { n: '90102/2026', m: 'ferias', t: 'Férias coletivas', ct: '90002/2026', data: '2026-12-21', docs: dF, w: [
      ['07', '2026-05-04', 1866.67, 'Vigilante'], ['08', '2026-09-14', 1866.67, 'Vigilante'], ['09', '2026-07-20', 1866.67, 'Vigilante noturno'], ['10', '2026-05-04', 1950, 'Vigilante noturno']]
      .map(([i, a, v, p]) => fer(i, p, 3000, { trtIni: a, aqIni: a, aqFim: '2026-12-20', gozoIni: '2026-12-21', aviso: '2026-11-19', pag: '2026-12-18', gozo: 14, sol: v, pago: v, encS: Math.round(v * 35) / 100 })) },
    { n: '90103/2026', m: 'rescisao', t: 'Rescisão', ct: '90003/2026', data: '2026-10-05', docs: dR, w: [
      res('11', 'Servente de limpeza', 2160, { fp: [1440, 1440], terco: [480, 480], d13: [1620, 1620], multa: [540, 540], enc: [1274.4] }),
      res('12', 'Recepcionista', 2400, { fp: [1600, 1600], terco: [533.33, 533.33], d13: [1800, 1800], multa: [600, 600], enc: [1416] }, { cpf: 1 }),
      res('13', 'Copeiro', 2160, { fp: [1440, 1440], terco: [480, 480], d13: [1620, 1620], multa: [540, 540], enc: [1274.4] }, { falta: ['Detalhe da guia do FGTS'] }),
      res('14', 'Contínuo', 2160, { fp: [1620, 1620], terco: [540, 540], d13: [1800, 1800], multa: [540, 540], enc: [1425.6] }),
      res('25', 'Copeiro', 2160, { fv: [2160, 2160], fp: [1440, 1440], terco: [1200, 1200], d13: [1620, 1620], multa: [1010, 1010], enc: [2311.2] }, { trtIni: '2025-01-12', aqIni: '2026-01-12', vencIni: '2025-01-12', vencFim: '2026-01-11', vencDias: 30, pag: '2026-10-01' })] },
    { n: '90104/2026', m: 'decimo', parc: 'integral', t: '13º salário integral de 2025', ct: '90001/2026', data: '2026-12-14', docs: d3, pag1: '2025-11-28', pag2: '2025-12-19', w: [
      dec('01', 'Servente de limpeza', 2100, { d13: [1750, 1750], enc: [630] }),
      dec('02', 'Recepcionista', 2400, { d13: [2000, 2000], enc: [720] }),
      dec('04', 'Copeiro', 2100, { d13: [1750, 1750], enc: [630] }, { trtIni: '2025-08-01' }),
      dec('06', 'Servente de limpeza', 2100, { d13: [1750, 1700], enc: [630] })] },
    { n: '90105/2026', m: 'decimo', parc: '1', t: '13º salário de 2026, 1ª parcela', ct: '90003/2026', data: '2026-12-09', docs: d3, pag1: '2026-11-30', w: [
      dec('21', 'Copeiro', 2160, { d13: [1080, 1080] }, { trtIni: '2026-01-02', ano: 2026 }),
      dec('22', 'Copeiro', 2160, { d13: [1080, 1080] }, { trtIni: '2026-04-20', ano: 2026 })] },
    { n: '90106/2026', m: 'decimo', parc: '2', t: '13º salário de 2026, 2ª parcela', ct: '90002/2026', data: '2026-12-22', docs: d3, pag1: '2026-11-27', pag2: '2026-12-21', w: [
      dec('07', 'Vigilante', 3000, { d13: [1000, 1000], enc: [700] }, { trtIni: '2026-05-04', ano: 2026 }),
      dec('09', 'Vigilante noturno', 3000, { d13: [625, 625], enc: [437.5] }, { trtIni: '2026-07-20', ano: 2026 })] }];
  // Retenção mensal. cad: já está no cadastro; dif: diferença do valor lançado no sistema em relação ao cálculo
  const a = (id, posto, sal, ini, x) => ({ id, posto, sal, ini, cad: true, dif: 0, ...x });
  const postos = { 'Servente de limpeza': 2100, 'Recepcionista': 2400, 'Copeiro': 2100, 'Contínuo': 1950, 'Vigilante': 3000, 'Vigilante noturno': 3000 };
  const retencoes = [
    { k: '2026-12|90001/2026', proad: '90201/2026', ct: '90001/2026', comp: '2026-12-01', nome: 'Dezembro de 2026', postos, w: [
      a('01', 'Servente de limpeza', 2100, '2025-03-01'), a('02', 'Recepcionista', 2400, '2025-03-01'), a('03', 'Servente de limpeza', 2010, '2025-03-01'), a('04', 'Copeiro', 2100, '2025-08-01'), a('05', 'Contínuo', 1950, '2025-03-01'),
      a('06', 'Servente de limpeza', 2100, '2025-03-01', { dif: -45.5 }), a('24', 'Servente de limpeza', 2100, '2025-03-01', { fim: '2026-12-10' }), a('23', 'Servente de limpeza', 2100, '2026-12-14', { cad: false })] },
    { k: '2026-12|90002/2026', proad: '90202/2026', ct: '90002/2026', comp: '2026-12-01', nome: 'Dezembro de 2026', postos, w: [
      a('07', 'Vigilante', 3000, '2026-05-04'), a('08', 'Vigilante', 3000, '2026-09-14'), a('09', 'Vigilante noturno', 3000, '2026-07-20', { dif: .02 }), a('10', 'Vigilante noturno', 3000, '2026-05-04')] },
    { k: '2026-12|90003/2026', proad: '90203/2026', ct: '90003/2026', comp: '2026-12-01', nome: 'Dezembro de 2026', postos: { ...postos, 'Copeiro': 2160 }, w: [
      a('21', 'Copeiro', 2160, '2026-01-02'), a('22', 'Copeiro', 2160, '2026-04-20')] }];
  // Pedidos já concluídos: [trabalhador, solicitado, liberado, motivo do corte]
  const h = (n, ct, m, t, data, quem, w) => ({ n, ct, m, t, data, quem, w: w.map(([id, sol, lib, mot]) => ({ id, sol, lib, mot: mot || '' })) });
  const historico = [
    h('90021/2026', '90001/2026', 'ferias', 'Férias de 2024/2025', '2026-02-18', 'Analista 1', [['01', 3710, 3710], ['03', 3710, 3422.4, 'Limitado ao saldo'], ['06', 3710, 3710]]),
    h('90034/2026', '90001/2026', 'ferias', 'Férias de 2024/2025', '2026-04-09', 'Analista 2', [['02', 4240, 4240], ['05', 3445, 0, 'Falta o comprovante bancário']]),
    h('90041/2026', '90001/2026', 'ferias', 'Férias de 2024/2025, reapresentado', '2026-05-22', 'Analista 2', [['05', 3445, 3445]]),
    h('90058/2026', '90001/2026', 'rescisao', 'Rescisão', '2026-07-30', 'Analista 1', [['15', 6210.4, 5480.15, 'Limitado ao devido'], ['16', 4980, 4980]]),
    h('90062/2026', '90002/2026', 'decimo', '13º salário integral de 2025', '2026-03-12', 'Analista 1', [['17', 4050, 4050], ['18', 4050, 3780, 'Limitado ao saldo'], ['19', 3375, 3375]]),
    h('90077/2026', '90002/2026', 'rescisao', 'Rescisão', '2026-08-27', 'Analista 3', [['19', 7325.6, 0, 'Falta o detalhe da guia do FGTS']]),
    h('90083/2026', '90003/2026', 'ferias', 'Férias de 2025/2026', '2026-09-16', 'Analista 3', [['21', 3672, 3672], ['22', 3672, 3570, 'Limitado ao devido']])];
  const judicial = [
    { id: 'j1', proc: 'Processo exemplo A', ct: '90002/2026', w: '19', tipo: 'Informar saldo', valor: null, prazo: '2027-01-08', st: 'aberto' },
    { id: 'j2', proc: 'Processo exemplo B', ct: '90009/2022', w: '32', tipo: 'Bloquear valor', valor: 1800, prazo: '2026-12-18', st: 'bloqueado' },
    { id: 'j3', proc: 'Processo exemplo C', ct: '90001/2026', w: '02', tipo: 'Bloquear valor', valor: 1500, prazo: '2026-12-15', st: 'bloqueado' }];
  return { contratos, posicao, saldos, pedidos, retencoes, historico, judicial };
})();
if (typeof module !== 'undefined') module.exports = Exemplo;

// Documentos FICTÍCIOS para mostrar e testar a CI: nomes, CPF, CNPJ, contrato, valores e números são inventados.
Exemplo.ci = (() => {
  const T = {
    9: 'COMUNICAÇÃO INTERNA N. SEGEST/DIGEST/901/2026\nPROAD Providência: 90123/2026 \nBelo Horizonte, 02 de setembro de 2026.\nA Senhora \nMARIANA EXEMPLO DE SOUZA \nSecretária de Liquidação de Despesas. \nSenhora Secretária, \nEncaminha documentação da contratada.\nAtenciosamente,\nJOANA EXEMPLO PEREIRA\nSecretária de Gestão de Serviços e Terceirizados',
    10: 'Contrato:   90123/2026 \nContratada:   10/09/2026 \nCNPJ:   35,30% \nCPF   Terceirizado   Total Solicitado   Total Indeferido   Total a Liberar \n1   000.000.001-00   FULANA EXEMPLO DE TAL   03/07/2024   02/07/2025   1.715,99 R$   12   3.104,13 R$   321,00 R$   2.783,13 R$   O valor do pedido foi ajustado de acordo com o valor retido.\n2   000.000.002-00   BELTRANO EXEMPLO DA SILVA   07/07/2024   06/07/2025   1.772,80 R$   12   1.606,75 R$   1.606,75 R$   - R$   O valor do pedido foi indeferido, porque as férias foram concedidas em desacordo com o Art. 134, §\n3º, da CLT.\n3   000.000.003-00   SICRANA EXEMPLO DOS SANTOS   03/02/2025   02/02/2026   2.364,39 R$   12   1.848,32 R$   - R$   1.848,32 R$\n4\n5\n6.559,20 R$   1.927,75 R$   4.631,45 R$ \nTotal Geral a Resgatar:   4.631,45 R$ \nResgate Conta Vinculada - Férias \nDEMONSTRATIVO DE CÁLCULO N. SELD/SGCV/900/2026 \nordem \n26-90001   PROAD: \nAlfa Serviços Ltda.   Data: \n99.999.999/0001-00   Encargos Prev. e FGTS: ',
    11: 'Empregado   Tipo da movimentação   Mês   Ano   Verba   Valor \nRelatório Analítico de Lançamentos - Contratos.gov \nPROCESSO PROAD Nº: 90123/2026 \nContrato: 90001/2026 \nEmpresa: Alfa Serviços Ltda. \nTotal   4.631,45 -R$',
    12: 'TRIBUNAL REGIONAL DO TRABALHO DA 3ª REGIÃO \nCERTIDÃO SELD/SGCV/900/2026 \nRef.: Contrato 90001/2026   –   Alfa Serviços Ltda. \nAssunto: Resgate conta vinculada   –   Férias \nPROAD: 90123/2026 \nCertifico que a empresa Alfa Serviços Ltda. protocolou, em 01/09/2026, pedido de resgate de recursos da conta vinculada, referente ao pagamento de férias a terceirizados\nrelacionados ao Contrato 90001/2026, com base no art. 12, inciso I, da Resolução CNJ nº\n169/2013. O referido pedido (docs. PROAD 90123-2026-2), no valor de R$6.559,20, foi encaminhado. Constataram-se inconsistências que acarretaram indeferimento no valor de R$1.927,75. Registra-se que a ocorrência identificada foi relatada na Comunicação Interna nº SELD/SGCV/900/2026. Somos pelo deferimento parcial do pedido, com a liberação da conta vinculada no valor de R$4.631,45, por meio do Ofício TRT/SELD/SGCV/900/2026.',
    13: 'TRIBUNAL REGIONAL DO TRABALHO DA 3ª REGIÃO \nOfício TRT/SELD/SGCV/900/2026 \nBelo Horizonte, 16 de setembro de 2026 \nRef.: Resgate de valores da Conta-Depósito Vinculada (CONTRATO 90001/2026) \nPROAD: 90123/2026 \nSolicito DEBITAR, conforme indicado a seguir, a movimentação de \nR$4.631,45 da conta de titularidade da empresa Alfa Serviços Ltda., inscrita no CNPJ sob o nº 99.999.999/0001-00, do Contrato 90001/2026, firmado por este Tribunal.\nAtenciosamente, \nM ARIANA   E XEMPLO   DE   S OUZA \nSecretária de Liquidação de Despesas ',
    14: 'Seção de Gestão de Conta Vinculada \nOfício TRT/SELD/SGCV/900/2026 - Resgate de valores da conta vinculada \nSeção de Gestão de Conta Vinculada   16 de setembro de 2026 às 14:13 \nPrezados, segue, em anexo, ofício no qual se solicita movimentação de valores da conta para a empresa.',
    15: 'A K F T C   S I S T E M A   D E   A U T O   A T E N D I M E N T O   1 8 / 0 9 / 2 0 2 6 \nN O M E :   E M P R E S A   A L F A   S E R V I C O S   C P F / C N P J :   9 9 . 9 9 9 . 9 9 9 / 0 0 0 1 - 0 0 \nD A T A   M O V   N R . D O C   D E S C R I C A O   R E S U M .   T A X A   V A L O R   S A L D O \n_   1 7 / 0 9 / 2 6   0 0 0 6 2 0   D E B   A U T O R   0 , 0 0   4 . 6 3 1 , 4 5 D   6 0 6 . 6 6 9 , 0 9 C \n_   1 7 / 0 9 / 2 6   0 0 0 0 0 0   S A L D O   D I A   0 , 0 0   0 , 0 0 C   6 0 6 . 6 6 9 , 0 9 C ',
    16: 'Data   Movimento.....: 17/09/2026   PV:   620   JUSTICA TRABALHO \nTipo   Transferencia   : STR0007 \nNom Titular1 CRED.   : EMPRESA ALFA   CNPJ-CPF \n99999999000100 \nValor   Transferencia:   4.631,45 \nFinalidade   Transf..: 99999   -   Outros ',
  };
  const D = [[2, 'Ofício da empresa - pedido de resgate - Férias', '01/09/2026'], [9, 'COMUNICAÇÃO INTERNA - 901/2026 - RESG.CV.FÉRIAS-09-CI.SEGEST.901.2026 - Alfa', '02/09/2026'], [10, 'DEMONSTRATIVO DE CÁLCULO N. SELD-SGCV-900-2026', '15/09/2026'], [11, 'Relatório de Liberação Analítico', '15/09/2026'], [12, 'CERTIDÃO-SELD-900-2026 - SGCV - Conta Vinculada - Alfa - 90001-2026 - Férias', '15/09/2026'], [13, 'OF.TRT.SELD.900.2026 - SGCV - Conta vinculada Alfa - 90001-2026 - Férias', '16/09/2026'], [14, 'CE-SELD-900-2026 - SGCV - Encaminha ofício à CEF - Contrato 90001-2026 - Alfa', '16/09/2026'], [15, 'Extrato 09-2026', '18/09/2026'], [16, 'Comprovante da TED 09-2026', '18/09/2026']];
  return { n: '90123/2026', assunto: 'Exemplo fictício', resumo: '', situacao: '', avisos: [], total: D.length, docs: D.map(([n, d, data]) => ({ n: String(n), d, data, arq: 'ex' + n })), textos: Object.fromEntries(Object.entries(T).map(([n, x]) => [n, [{ x, sem: false }]])) };
})();
