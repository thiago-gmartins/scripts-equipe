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
