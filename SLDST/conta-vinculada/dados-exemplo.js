// Dados FICTÍCIOS do protótipo. Nenhum nome, CPF, contrato, empresa ou PROAD daqui é real.
// No sistema definitivo, este arquivo dá lugar ao robô do PROAD e à base montada toda noite.
const Exemplo = (() => {
  const fer = (id, posto, remun, x) => ({ id, posto, remun, trtIni: '2025-03-01', aqIni: '2025-03-01', aqFim: '2026-02-28', gozo: 30, abonoDias: 0, abonoPago: 0, falta: [], ...x });
  const res = (id, posto, remun, rub, x) => ({ id, posto, remun, trtIni: '2026-01-12', aqIni: '2026-01-12', saida: '2026-09-18', rub, falta: [], ...x });
  const dec = (id, posto, remun, rub, x) => ({ id, posto, remun, trtIni: '2025-03-01', ano: 2025, rub, falta: [], ...x });
  const contratos = [
    { ct: '90001/2026', emp: 'Empresa Alfa', obj: 'Limpeza e recepção', saldo: 186420.35, pos: '2026-11-30', norma: 'Res. CNJ 169/2013', tx: .36 },
    { ct: '90002/2026', emp: 'Empresa Beta', obj: 'Vigilância', saldo: 94310.8, pos: '2026-11-30', norma: 'Res. CNJ 651/2025', tx: .35 },
    { ct: '90003/2026', emp: 'Empresa Gama', obj: 'Copa e apoio', saldo: 41875.12, pos: '2026-10-31', norma: 'Res. CNJ 169/2013', tx: .36 }];
  const dF = ['Aviso de férias', 'Recibo de férias assinado', 'Comprovante bancário', 'Guia e comprovante dos encargos'];
  const dR = ['TRCT assinado', 'Comprovante bancário', 'Detalhe da guia do FGTS', 'Comprovante dos encargos'];
  const d3 = ['Folha do 13º', 'Comprovante bancário', 'Guia e comprovante do FGTS', 'DCTFWeb e DARF'];
  // rubricas: [solicitado, pago, saldo]
  const pedidos = [
    { n: '90101/2026', m: 'ferias', t: 'Férias', ct: '90001/2026', data: '2026-12-07', docs: dF, w: [
      fer('01', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, sal: 3150, encS: 1008, encSal: 1134 }),
      fer('02', 'Recepcionista', 2400, { gozo: 20, abonoDias: 10, abonoPago: 1066.67, sol: 3200, pago: 3200, sal: 3400, encS: 1152, encSal: 1300 }),
      fer('03', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, sal: 2310.5, encS: 1008, encSal: 1040 }),
      fer('04', 'Copeiro', 2100, { trtIni: '2025-08-01', sol: 2800, pago: 2800, sal: 1650, encS: 1008, encSal: 620 }),
      fer('05', 'Contínuo', 1950, { sol: 2600, pago: 2600, sal: null, encS: 936, encSal: null }),
      fer('06', 'Servente de limpeza', 2100, { sol: 2800, pago: 2800, sal: 3150, encS: 1008, encSal: 1134, falta: ['Comprovante bancário'] })] },
    { n: '90102/2026', m: 'ferias', t: 'Férias coletivas', ct: '90002/2026', data: '2026-12-21', docs: dF, w: [
      ['07', '2026-05-04', 1866.67, 'Vigilante'], ['08', '2026-09-14', 1866.67, 'Vigilante'], ['09', '2026-07-20', 1866.67, 'Vigilante noturno'], ['10', '2026-05-04', 1950, 'Vigilante noturno']]
      .map(([i, a, s, p]) => fer(i, p, 3000, { trtIni: a, aqIni: a, aqFim: '2026-12-20', gozo: 14, sol: s, pago: s, sal: 2200, encS: Math.round(s * 35) / 100, encSal: 800 })) },
    { n: '90103/2026', m: 'rescisao', t: 'Rescisão', ct: '90003/2026', data: '2026-10-05', docs: dR, w: [
      res('11', 'Servente de limpeza', 2160, { fp: [1440, 1440, 1500], terco: [480, 480, 500], d13: [1620, 1620, 1700], multa: [540, 540, 560], enc: [1274.4, null, 1332] }),
      res('12', 'Recepcionista', 2400, { fp: [1600, 1600, 1660], terco: [533.33, 533.33, 553.33], d13: [1800, 1800, 1880], multa: [600, 600, 620], enc: [1416, null, 1473.6] }, { cpf: 1 }),
      res('13', 'Copeiro', 2160, { fp: [1440, 1440, 1500], terco: [480, 480, 500], d13: [1620, 1620, 1700], multa: [540, 540, 560], enc: [1274.4, null, 1332] }, { falta: ['Detalhe da guia do FGTS'] }),
      res('14', 'Contínuo', 2160, { fp: [1620, 1620, 1700], terco: [540, 540, 566.67], d13: [1800, 1800, 1850], multa: [540, 540, 430], enc: [1425.6, null, 1480] })] },
    { n: '90104/2026', m: 'decimo', t: '13º salário integral de 2025', ct: '90001/2026', data: '2026-12-14', docs: d3, w: [
      dec('01', 'Servente de limpeza', 2100, { d13: [1750, 1750, 1760], enc: [630, null, 640] }),
      dec('02', 'Recepcionista', 2400, { d13: [2000, 2000, 2050], enc: [720, null, 738] }),
      dec('04', 'Copeiro', 2100, { d13: [1750, 1750, 900], enc: [630, null, 324] }, { trtIni: '2025-08-01' }),
      dec('06', 'Servente de limpeza', 2100, { d13: [1750, 1700, 1760], enc: [630, null, 640] })] }];
  // Pedidos já concluídos: [trabalhador, solicitado, liberado, motivo do corte]
  const h = (n, ct, m, t, data, quem, w) => ({ n, ct, m, t, data, quem, w: w.map(([id, sol, lib, mot]) => ({ id, sol, lib, mot: mot || '' })) });
  const historico = [
    h('90021/2026', '90001/2026', 'ferias', 'Férias de 2024/2025', '2026-02-18', 'Analista 1', [['01', 3710, 3710], ['03', 3710, 3422.4, 'Limitado ao saldo'], ['06', 3710, 3710]]),
    h('90034/2026', '90001/2026', 'ferias', 'Férias de 2024/2025', '2026-04-09', 'Analista 2', [['02', 4240, 4240], ['05', 3445, 0, 'Falta o comprovante bancário']]),
    h('90041/2026', '90001/2026', 'ferias', 'Férias de 2024/2025, reapresentado', '2026-05-22', 'Analista 2', [['05', 3445, 3445]]),
    h('90058/2026', '90001/2026', 'rescisao', 'Rescisão', '2026-07-30', 'Analista 1', [['15', 6210.4, 5480.15, 'Limitado ao devido'], ['16', 4980, 4980]]),
    h('90062/2026', '90002/2026', 'decimo', '13º salário integral de 2025', '2026-03-12', 'Analista 1', [['17', 4050, 4050], ['18', 4050, 3780, 'Limitado ao saldo'], ['19', 3375, 3375]]),
    h('90077/2026', '90002/2026', 'rescisao', 'Rescisão', '2026-08-27', 'Analista 3', [['19', 7325.6, 0, 'Falta o detalhe da guia do FGTS'], ['20', 5160, 5012.3, 'Limitado ao pago']]),
    h('90083/2026', '90003/2026', 'ferias', 'Férias de 2025/2026', '2026-09-16', 'Analista 3', [['21', 3672, 3672], ['22', 3672, 3570, 'Limitado ao devido']]),
    h('90090/2026', '90003/2026', 'decimo', '13º salário integral de 2025', '2026-03-25', 'Analista 2', [['21', 2937.6, 2937.6], ['22', 2937.6, 2937.6]])];
  return { contratos, pedidos, historico };
})();
if (typeof module !== 'undefined') module.exports = Exemplo;
