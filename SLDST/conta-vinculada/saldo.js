// Saldo somado com as planilhas da pasta do contrato, quando não há extrato oficial em uso:
// ponto de partida (extrato completo ou "Controle Saldo CV") + retenções mensais - resgates já analisados.
// A soma serve como mínimo comprovado: mostra que há saldo suficiente, mas nunca corta um valor sozinha.
// Aqui só há contas. Nenhum arquivo é lido ou alterado.
const Saldo = (() => {
  const K = ['fer', 'terco', 'd13', 'multa', 'enc'], r2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
  const nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
  const mm = m => m.slice(5) + '/' + m.slice(0, 4), prox = m => { const [a, b] = m.split('-').map(Number); return b === 12 ? `${a + 1}-01` : `${a}-${String(b + 1).padStart(2, '0')}`; };
  const numero = n => String(n || '').replace(/\s/g, '').replace(/\(\d+\)$/, '').replace(/^0+(?=\d)/, '').replace(/^(\d+)[-_](20\d\d)$/, '$1/$2');
  const zero = () => ({ fer: 0, terco: 0, d13: 0, multa: 0, enc: 0 }), mais = (a, b, s = 1) => { for (const k of K) a[k] = r2(a[k] + s * (b[k] || 0)); };
  // O nome confirma o CPF: há planilha com o CPF de outra pessoa na linha.
  const partes = n => nk(n).split(' ').filter(x => !/^(DE|DA|DO|DAS|DOS|E)$/.test(x));
  const parecido = (a, b) => { const x = partes(a), y = partes(b), t = y.map(s => s.slice(0, 3)); let q = 0; for (const s of x) { const i = t.indexOf(s.slice(0, 3)); if (i >= 0) { q++; t.splice(i, 1); } } return q >= 2 || q === 1 && !!x[0] && x[0].slice(0, 2) === (y[0] || '').slice(0, 2); };
  // mesma pessoa escrita de outro jeito (LUIS e LUIZ, com ou sem DE). Só vale quando há um candidato só.
  const som = n => partes(n).map(x => x.replace(/Z/g, 'S').replace(/Y/g, 'I').replace(/W/g, 'V').replace(/PH/g, 'F').replace(/(?!^)H/g, '').replace(/(.)\1+/g, '$1')).join(' ');
  const umaLetra = (a, b) => { if (a === b) return true; if (a.length < 12 || b.length < 12 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1; };
  // retenção de uma pessoa no mês. Vale o total da planilha da SGCV, repartido pelos percentuais da própria planilha.
  function retido(w, r) {
    const dias = w.diasS || 0, t = w.calcS; if (!dias && !t) return t === 0 || w.diasS === 0 || w.fim ? zero() : null; if (w.pc == null && !t) return null;
    const q = Motor.retencao(w.pc ?? 1000, r.tx || 0, dias || 30, r.pct), v = t ?? q.total; if (!q.total) return null;
    if (Math.abs(q.total - v) <= .05) return q.rub; const o = {}; for (const k of K) o[k] = r2(q.rub[k] * v / q.total); return o;
  }
  // valores liberados na análise de resgate, por verba
  function liberado(m, s) {
    const o = zero(); if (!s) return o; if (m === 'ferias') { o.terco = r2((s.fer || 0) / 4); o.fer = r2((s.fer || 0) - o.terco); } else { o.fer = r2((s.fv || 0) + (s.fp || 0)); o.terco = s.terco || 0; o.d13 = s.d13 || 0; o.multa = s.multa || 0; }
    o.enc = s.enc || 0; return o;
  }
  const mesesDe = b => b.ext ? b.mret?.length ? b.mret : b.meses : Object.keys(b.meses).sort();
  // O ponto de partida é o que vai até o mês mais recente; no empate, o extrato, que é o documento oficial.
  const partida = L => L.filter(b => b && (b.ctrl || b.ext && !b.ruins && mesesDe(b).length > 1)).sort((a, b) => (mesesDe(b).at(-1) || '').localeCompare(mesesDe(a).at(-1) || '') || !!b.ext - !!a.ext)[0] || null;
  /* e = { base, rets, resg: [{ n, m, x, cam }], numero, falhas, ano } — ano: no 13º, só conta o que foi retido para aquele ano */
  function monta(e) {
    const B = e.base || null, num = numero(e.numero), avisos = [...e.falhas || []], fontes = [], mes = r => r.comp.slice(0, 7);
    const rets = [], visto = new Set(); for (const r of [...e.rets].sort((a, b) => a.comp.localeCompare(b.comp))) { if (visto.has(mes(r))) { avisos.push(`Há duas planilhas de retenção de ${mm(mes(r))}. Usei só a primeira.`); continue; } visto.add(mes(r)); rets.push(r); }
    /* quem é quem: o CPF vale quando o nome também combina */
    const I = new Map(), conta = (c, n) => { if (!c || !n) return; const a = I.get(c) || new Map(); a.set(n, (a.get(n) || 0) + 1); I.set(c, a); };
    if (B?.ctrl) for (const c in B.p) if (/^\d{11}$/.test(c)) conta(c, nk(B.p[c].nome)); for (const r of rets) for (const w of r.w) conta(w.cpf, nk(w.nome));
    const dono = new Map(), donos = new Map(); for (const [c, a] of I) { const n = [...a].sort((x, y) => y[1] - x[1])[0][0]; dono.set(c, n); for (const [q] of a) if (parecido(q, n)) { const s = donos.get(q) || new Set(); s.add(c); donos.set(q, s); } }
    // mesmo nome completo com dois CPFs, sem nenhum mês em comum: o CPF foi corrigido no meio do caminho
    const igual = new Map(); for (const [n, s] of donos) if (s.size === 2 && partes(n).length > 2) { const [a, b] = [...s], M = c => new Set([...(B?.ctrl && B.p[c] ? ['base'] : []), ...rets.filter(r => r.w.some(w => w.cpf === c)).map(mes)]), x = M(a), y = M(b); if (![...x].some(m => y.has(m))) igual.set(b, a); }
    const chave = (c, nome) => { const n = nk(nome); let k = null; if (c && dono.has(c) && (!n || parecido(n, dono.get(c)))) k = c; else { let s = [...new Set([...donos.get(n) || []].map(q => igual.get(q) || q))]; if (!s.length && n) { const m = som(n); s = [...new Set([...donos].filter(([q]) => umaLetra(som(q), m)).flatMap(([, z]) => [...z]).map(q => igual.get(q) || q))]; } if (s.length === 1) k = s[0]; else if (s.length > 1) return 'AMB:' + n; } return k ? igual.get(k) || k : 'N:' + n; };
    const G = new Map(), gente = (c, nome) => { const k = chave(c, nome); let g = G.get(k); if (!g) G.set(k, g = { k, nome: nome || '', ini: null, b: null, r: zero(), nr: 0, l: zero(), pr: [], and: [], falho: k.startsWith('AMB:') }); return g; };
    for (const r of rets) for (const w of r.w) { const g = gente(w.cpf, w.nome); if (w.ini && (!g.ini || w.ini < g.ini)) g.ini = w.ini; }
    /* ponto de partida */
    const meses = new Set(), faltam = [], fimB = B ? mesesDe(B).at(-1) : ''; let desde = null, ate = null;
    if (B) { const M = mesesDe(B); M.forEach(m => meses.add(m)); desde = M[0]; ate = M.at(-1);
      if (B.ctrl) for (const c in B.p) { const x = B.p[c], g = gente(/^\d{11}$/.test(c) ? c : null, x.nome); g.b ??= zero(); mais(g.b, x); } else for (const n in B.s) { const g = gente(null, n); g.b ??= zero(); mais(g.b, B.s[n]); }
      fontes.push({ t: B.ext ? 'Extrato completo' : 'Controle Saldo CV', d: B.cam || B.arq || '', de: desde, ate });
      if (B.ctrl && B.meses[ate] < 28) faltam.push(ate); for (let m = desde, i = 0; m < ate && i < 240; m = prox(m), i++) if (!meses.has(m)) faltam.push(m); }
    /* retenções mensais depois dele */
    const novas = rets.filter(r => !B || mes(r) > ate); let u = ate;
    for (const r of novas) { const m = mes(r); if (u) for (let q = prox(u), i = 0; q < m && i < 240; q = prox(q), i++) faltam.push(q); u = m; desde ??= m; meses.add(m);
      for (const w of r.w) { const v = retido(w, r), g = gente(w.cpf, w.nome); if (!v) { g.falho = true; continue; } mais(g.r, v); g.nr++; } fontes.push({ t: 'Retenção de ' + mm(m), d: r.cam || '', m }); }
    if (!B && !novas.length) return null; ate = u;
    // percentual de encargos usado nas retenções; meses seguidos com o mesmo percentual viram uma linha só
    const txs = B?.ext ? (B.txs || []).map(x => ({ ...x })) : []; for (const r of novas) { const v = Math.round((r.tx || 0) * 1e4) / 1e4, m = mes(r), x = txs.at(-1); if (!v || e.ano && m > e.ano + '-12' && txs.length) continue; if (x && Math.abs(x.v - v) < 2e-4) x.ate = m; else txs.push({ v, de: m, ate: m }); }
    /* resgates: desconta o que ainda não está no ponto de partida */
    const feitos = [], dentro = [];
    const jaNoExtrato = (q, V) => B?.ext && V.length && V.filter(({ w, v }) => { const L = Object.keys(B.lib || {}).filter(x => nk(x) === nk(w.nome)).flatMap(x => B.lib[x]), tem = a => a > .05 && L.some(z => Math.abs(z - a) <= .05); return tem(r2(v.fer + v.terco)) || tem(v.d13) || tem(v.fer); }).length * 2 >= V.length;
    for (const q of e.resg) { const n = numero(q.n || q.x.n), eu = !!n && n === num, V = q.x.w.map(w => ({ w, v: liberado(q.m, w.sgr) })).filter(o => K.some(k => o.v[k] > 0));
      // este mesmo PROAD já estava descontado do extrato: devolve, para não descontar duas vezes
      if (eu) { if (jaNoExtrato(q, V)) for (const { w, v } of V) mais(gente(w.cpf, w.nome).l, v, -1); continue; }
      if (!q.x.w.some(w => w.sgr)) { for (const w of q.x.w) { const g = gente(w.cpf, w.nome); if (!g.and.includes(n || 'sem número')) g.and.push(n || 'sem número'); } continue; }
      if (B?.ctrl && n && B.libs?.[n] || jaNoExtrato(q, V)) { dentro.push(n); continue; }
      // no 13º de um ano, o 13º pago por outro ano (rescisão posterior, por exemplo) não sai deste saldo
      if (e.ano) for (const o of V) if ((q.m === 'rescisao' ? +(o.w.saida || '').slice(0, 4) : o.w.ano || 0) > e.ano) o.v.d13 = 0;
      for (const { w, v } of V) { const g = gente(w.cpf, w.nome); mais(g.l, v); g.pr.push(n || 'sem número'); } if (V.length) { feitos.push(n || 'sem número'); fontes.push({ t: `Resgate do PROAD ${n || 'sem número'}`, d: q.cam || '', menos: true, q: V.length }); } }
    if (B?.ctrl && B.libs?.[num]) for (const c in B.libs[num]) mais(gente(/^\d{11}$/.test(c) ? c : null, B.p[c]?.nome).l, B.libs[num][c], -1);
    /* resultado por pessoa */
    if (e.ano) for (const r of rets) if (mes(r) > e.ano + '-12') for (const w of r.w) { const v = retido(w, r); if (v?.d13) { const g = gente(w.cpf, w.nome); g.r.d13 = r2(g.r.d13 - v.d13); } }
    for (const g of G.values()) { const s = {}; let neg = false; for (const k of K) { s[k] = r2((g.b?.[k] || 0) + g.r[k] - g.l[k]); if (s[k] < -1) neg = true; if (s[k] < 0) s[k] = 0; } g.s = s; g.vazio = !g.b && !g.nr;
      // histórico completo: a pessoa entrou no período coberto, sem mês faltando e sem dúvida no cadastro
      g.completo = !g.vazio && !faltam.length && !neg && !g.falho && !(B && !g.b && g.ini && g.ini.slice(0, 7) < fimB) && (g.ini ? g.ini.slice(0, 7) >= desde : !!B); }
    if (faltam.length) avisos.push(`Falta a retenção de ${[...new Set(faltam)].map(mm).join(', ')}. Por isso, a soma pode estar abaixo do saldo real.`);
    return { acha: (c, nome) => { const g = G.get(chave(c, nome)); return g && !g.vazio && !g.k.startsWith('AMB:') ? g : null; }, G, desde, ate, base: B ? B.ext ? 'extrato' : 'controle' : null, faltam, fontes, avisos, txs, feitos, dentro, retencoes: novas.length };
  }
  // remuneração da pessoa na planilha de retenção de um mês. Com mais de um valor, não escolhe.
  const remun = (r, cpf, nome) => { const n = nk(nome), v = [...new Set(r.w.filter(w => w.pc > 0 && (cpf && w.cpf === cpf && parecido(w.nome, nome) || n && nk(w.nome) === n)).map(w => r2(w.pc)))]; return v.length === 1 ? v[0] : null; };
  return { monta, partida, numero, parecido, mm, remun };
})();
