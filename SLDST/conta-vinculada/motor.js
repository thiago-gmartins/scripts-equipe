// Motor de cálculo da conta vinculada (férias, rescisão, 13º e retenção mensal). Funções puras: recebem dados, devolvem valores e motivos.
const Motor = (() => {
  const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
  const dt = s => { const [a, m, d] = s.split('-').map(Number); return Date.UTC(a, m - 1, d); };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  // Avos: meses completos entre as datas, mais um se sobrarem 15 dias ou mais (contagem inclusiva).
  function avos(ini, fim) {
    if (!ini || !fim || dt(fim) < dt(ini)) return 0;
    const f = new Date(dt(fim) + 864e5), i = new Date(dt(ini));
    let m = (f.getUTCFullYear() - i.getUTCFullYear()) * 12 + f.getUTCMonth() - i.getUTCMonth();
    const passo = n => Date.UTC(i.getUTCFullYear(), i.getUTCMonth() + n, i.getUTCDate());
    if (passo(m) > f.getTime()) m--;
    if ((f.getTime() - passo(m)) / 864e5 >= 15) m++;
    return Math.min(m, 12);
  }
  const maxd = (a, b) => dt(a) > dt(b) ? a : b, mind = (a, b) => dt(a) < dt(b) ? a : b;
  // Parte do período que correu no Tribunal
  function avosTRT(ini, fim, trtIni, trtFim) {
    return avos(maxd(ini, trtIni), trtFim ? mind(fim, trtFim) : fim);
  }
  // Devido de férias + 1/3: dias a que tem direito, pela fração do período que correu no Tribunal.
  function devidoFerias(t, teto = true) {
    const tot = avos(t.aqIni, t.aqFim), trt = Math.min(avosTRT(t.aqIni, t.aqFim, t.trtIni, t.trtFim), tot);
    const direito = tot * 2.5, dias = t.gozo + (t.abonoDias || 0), pagos = teto ? Math.min(dias, direito) : dias;
    const gozo = Math.min(t.gozo, pagos), ab = pagos - gozo, fr = tot ? trt / tot : 0;
    const v = d => { const b = r2(t.remun / 30 * d * fr); return r2(b + r2(b / 3)); };
    return { tot, trt, direito, excedente: dias - pagos, ferias: v(gozo), abono: v(ab), total: r2(v(gozo) + v(ab)) };
  }
  // 13º: meses do ano do desligamento com 15 dias ou mais trabalhados no Tribunal.
  function avos13(trtIni, saida) {
    const a = +saida.slice(0, 4); let n = 0;
    for (let m = 0; m < 12; m++) {
      const i = Math.max(Date.UTC(a, m, 1), dt(trtIni)), f = Math.min(Date.UTC(a, m + 1, 0), dt(saida));
      if ((f - i) / 864e5 + 1 >= 15) n++;
    }
    return n;
  }
  // Devido na rescisão: férias proporcionais, terço e 13º pela fração que correu no Tribunal.
  function devidoRescisao(t) {
    const af = avosTRT(t.aqIni, t.saida, t.trtIni, t.trtFim), a13 = avos13(t.trtIni, t.trtFim ? mind(t.saida, t.trtFim) : t.saida);
    const fp = r2(t.remun / 12 * af);
    // Férias vencidas: período completo não gozado, também pela fração que correu no Tribunal.
    const avv = t.vencIni ? avosTRT(t.vencIni, t.vencFim, t.trtIni, t.trtFim) : 0, fv = r2(t.remun / 12 * avv / 30 * (t.vencDias || 0));
    return { af, a13, avv, fp, fv, terco: r2((fv + fp) / 3), d13: r2(t.remun / 12 * a13) };
  }
  // Devido de 13º num ano, só com os meses que correram no Tribunal. Parcela: 'integral', '1' ou '2'.
  function devido13(t, parcela = 'integral') {
    const fim = t.trtFim && t.trtFim < t.ano + '-12-31' ? t.trtFim : t.ano + '-12-31', a13 = avos13(t.trtIni, fim);
    const cheio = r2(t.remun / 12 * a13);
    return { a13, cheio, d13: parcela === 'integral' ? cheio : r2(cheio / 2) };
  }
  // Dias a reter na competência (mês de 30 dias). Quem saiu só conta nos contratos lançados no SIGEC.
  function diasReter(t, comp, sistema) {
    const c = dt(comp) / 864e5, d = x => dt(x) / 864e5;
    const n = t.fim ? (sistema === 'SIGEC' && d(t.fim) > c ? d(t.fim) - c + 1 : 0) : t.ini && d(t.ini) > c ? c + 30 - d(t.ini) : 30;
    return Math.min(30, Math.max(0, n));
  }
  const PCT = { d13: .0909, fer: .0909, terco: .0303, multa: .0401 };
  // Retenção mensal: percentuais sobre a remuneração; encargos sobre 13º, férias e 1/3; proporcional aos dias.
  function retencao(remun, taxa, dias, pct = PCT) {
    const m = {}; for (const k in PCT) m[k] = r2(remun * (pct[k] ?? PCT[k]));
    m.enc = r2(r2(m.d13 + m.fer + m.terco) * taxa);
    const unit = r2(m.d13 + m.fer + m.terco + m.enc + m.multa), total = r2(unit / 30 * dias), rub = {};
    for (const k in m) rub[k] = r2(m[k] / 30 * dias);
    rub.enc = r2(rub.enc + total - (rub.d13 + rub.fer + rub.terco + rub.enc + rub.multa)); // centavos do arredondamento
    return { unit, total, rub };
  }
  // Menor valor entre os limites conhecidos. Limite ausente (null) nunca é ignorado: deixa a rubrica pendente.
  function limitar(l) {
    const falta = Object.keys(l).filter(k => l[k] == null), k = Object.keys(l).filter(k => l[k] != null);
    const base = k.reduce((a, b) => l[b] < l[a] - 0.004 ? b : a, k[0]);
    return { valor: l[base], base, falta };
  }
  // Férias não podem começar nos dois dias antes de feriado ou do descanso semanal (CLT, art. 134, § 3º). Feriados nacionais, Sexta-feira da Paixão, Corpus Christi e os de Belo Horizonte.
  function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3), h = (19 * a + b - d - g + 15) % 30, l = (32 + 2 * e + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114; return Date.UTC(y, Math.floor(q / 31) - 1, q % 31 + 1); }
  const FIXOS = { '01-01': 'Confraternização Universal', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '08-15': 'Assunção de Nossa Senhora, em Belo Horizonte', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-08': 'Imaculada Conceição, em Belo Horizonte', '12-25': 'Natal' };
  function feriado(t) { const d = new Date(t), y = d.getUTCFullYear(), k = d.toISOString().slice(5, 10), p = pascoa(y); return FIXOS[k] || (t === p - 2 * 864e5 ? 'Sexta-feira da Paixão' : t === p + 60 * 864e5 ? 'Corpus Christi' : ''); }
  function inicioVedado(iso) { const t = Date.parse(String(iso || '').slice(0, 10) + 'T00:00Z'); if (!t) return null; for (const n of [1, 2]) { const f = feriado(t + n * 864e5); if (f) return { dias: n, nome: f, data: new Date(t + n * 864e5).toISOString().slice(0, 10) }; } const s = new Date(t).getUTCDay(); return s === 5 || s === 6 ? { dias: 7 - s, nome: 'domingo', data: new Date(t + (7 - s) * 864e5).toISOString().slice(0, 10) } : null; }
  return { inicioVedado, r2, avos, avosTRT, devidoFerias, avos13, devidoRescisao, devido13, diasReter, retencao, PCT, limitar, iso };
})();
if (typeof module !== 'undefined') module.exports = Motor;
