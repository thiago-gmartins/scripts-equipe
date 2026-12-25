// Motor de cálculo da conta vinculada (férias, rescisão e 13º). Funções puras: recebem dados, devolvem valores e motivos.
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
    return { af, a13, fp, terco: r2(fp / 3), d13: r2(t.remun / 12 * a13) };
  }
  // Devido de 13º integral num ano, só com os meses que correram no Tribunal.
  function devido13(t) {
    const fim = t.trtFim && t.trtFim < t.ano + '-12-31' ? t.trtFim : t.ano + '-12-31', a13 = avos13(t.trtIni, fim);
    return { a13, d13: r2(t.remun / 12 * a13) };
  }
  // Menor valor entre os limites conhecidos. Limite ausente (null) nunca é ignorado: deixa a rubrica pendente.
  function limitar(l) {
    const falta = Object.keys(l).filter(k => l[k] == null), k = Object.keys(l).filter(k => l[k] != null);
    const base = k.reduce((a, b) => l[b] < l[a] - 0.004 ? b : a, k[0]);
    return { valor: l[base], base, falta };
  }
  return { r2, avos, avosTRT, devidoFerias, avos13, devidoRescisao, devido13, limitar, iso };
})();
if (typeof module !== 'undefined') module.exports = Motor;
