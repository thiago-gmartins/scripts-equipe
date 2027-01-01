// Lê as planilhas da SGCV (.xlsx/.xlsm) no próprio navegador. Nada é enviado nem gravado: fica só na memória da aba.
const Importar = (() => {
  const nz = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const xml = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, (_, h, n) => String.fromCodePoint(parseInt(n, h ? 16 : 10))).replace(/&amp;/g, '&');
  const colN = c => [...c].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0);
  /* ---- pacote ZIP: lê o índice e descompacta só as partes pedidas ---- */
  async function abrirZip(arq) {
    const b = new Uint8Array(await arq.arrayBuffer()), v = new DataView(b.buffer), dir = {};
    let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('o arquivo não é uma planilha .xlsx ou .xlsm');
    let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), td = new TextDecoder();
    for (let i = 0; i < n; i++) {
      const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true);
      dir[td.decode(b.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), u: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) };
      p += 46 + nl + xl + cl;
    }
    return async nome => {
      const d = dir[nome]; if (!d) return null; if (d.u > 150 * 1048576) throw new Error('planilha grande demais para abrir com segurança');
      const i = d.o + 30 + v.getUint16(d.o + 26, true) + v.getUint16(d.o + 28, true), z = b.subarray(i, i + d.t);
      return d.m ? new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : td.decode(z);
    };
  }
  async function abrir(arq) {
    const ler = await abrirZip(arq), wb = await ler('xl/workbook.xml'), rel = await ler('xl/_rels/workbook.xml.rels');
    if (!wb || !rel) throw new Error('o arquivo não é uma planilha .xlsx ou .xlsm');
    const alvo = {}; for (const m of rel.matchAll(/<Relationship\b[^>]*>/g)) alvo[/\bId="([^"]+)"/.exec(m[0])[1]] = /Target="([^"]+)"/.exec(m[0])[1];
    const abas = {}; for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) { const t = alvo[/r:id="([^"]+)"/.exec(m[0])[1]]; abas[xml(/name="([^"]*)"/.exec(m[0])[1])] = t.startsWith('/') ? t.slice(1) : 'xl/' + t; }
    let ss = null;
    const textos = async () => { if (!ss) { ss = []; const s = await ler('xl/sharedStrings.xml') || ''; for (const m of s.matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)) ss.push(xml([...(m[1] || '').replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join(''))); } return ss; };
    return { nomes: Object.keys(abas), async aba(nome, ate = 1500) {
      const s = await ler(abas[nome]), T = await textos(), C = {};
      for (const m of s.matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        if (+m[2] > ate) break; if (!m[4]) continue;
        const tp = /\bt="(\w+)"/.exec(m[3])?.[1], v = /<v>([\s\S]*?)<\/v>/.exec(m[4])?.[1], f = /<f\b[^>]*?(?:\/>|>([\s\S]*?)<\/f>)/.exec(m[4]);
        const val = tp === 's' ? T[+v] : tp === 'inlineStr' ? xml(/<t\b[^>]*>([\s\S]*?)<\/t>/.exec(m[4])?.[1] || '') : tp === 'str' ? xml(v || '') : tp === 'e' ? null : v === undefined ? null : Number(v);
        if (val !== null && val !== '' || f) C[m[1] + m[2]] = { v: val === '' ? null : val, f: f ? xml(f[1] || '') || true : null };
      }
      return C;
    } };
  }
  const n = (C, a) => { const v = C[a]?.v; return typeof v === 'number' ? v : null; }, t = (C, a) => { const v = C[a]?.v; return v == null ? '' : String(v).trim(); };
  const data = (C, a) => { const v = n(C, a); return v && v > 20000 && v < 80000 ? new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10) : null; };
  const cpf = (C, a) => { const s = t(C, a).replace(/\D/g, ''); return s.length >= 8 && s.length <= 11 ? s.padStart(11, '0') : null; };
  /* ---- análise de resgate: férias, rescisão ou 13º ---- */
  async function resgate(w, arq) {
    const C = await w.aba('Análise Resgate', 700), m = w.nomes.some(x => /Demonst\. F/.test(x)) ? 'ferias' : w.nomes.some(x => /Demonst\. R/.test(x)) ? 'rescisao' : w.nomes.some(x => /Demonst\. 13/.test(x)) ? 'decimo' : null;
    if (!m) throw new Error('não reconheci se é férias, rescisão ou 13º');
    const conf = { ferias: [['W10', 'solicitados'], ['AE10', 'retido'], ['AH10', 'liberados'], ['AO10', 'total liberado']], rescisao: [['T10', 'vencidas solicitado'], ['AE10', 'proporcionais retido'], ['AY10', '13o salario liberado'], ['BL10', 'total liberado']], decimo: [['P10', 'solicitado'], ['R10', 'retido'], ['U10', 'liberado'], ['AC9', 'total a liberar']] }[m];
    for (const [a, s] of conf) if (!nz(t(C, a)).replace(/º/g, 'o').includes(s)) throw new Error(`o modelo é diferente do esperado (célula ${a})`);
    const L = m === 'decimo' ? 4 : 5, tx = n(C, 'I' + (L + 2)) || 0, base = { real: true, m, ct: t(C, 'E' + L), emp: t(C, 'E' + (L + 1)), n: t(C, 'I' + L) || 'Sem PROAD', data: data(C, 'I' + (L + 1)), num: t(C, 'J3'), cnpj: t(C, 'E' + (L + 2)), arq: arq.name, tx, docs: { ferias: ['Aviso de férias', 'Recibo de férias assinado', 'Comprovante bancário', 'Guia e comprovante dos encargos'], rescisao: ['TRCT assinado', 'Comprovante bancário', 'Detalhe da guia do FGTS', 'Comprovante dos encargos'], decimo: ['Folha do 13º', 'Comprovante bancário', 'Guia e comprovante do FGTS', 'DCTFWeb e DARF'] }[m], w: [] };
    if (m === 'decimo') { const p = nz(t(C, 'O9')); base.parc = p.startsWith('1') ? '1' : p.startsWith('2') ? '2' : 'integral'; }
    base.t = { ferias: 'Férias', rescisao: 'Rescisão', decimo: '13º salário, ' + { integral: 'integral', 1: '1ª parcela', 2: '2ª parcela' }[base.parc] }[m];
    base.numD = base.num; delete base.num;
    const nf = a => C[a] && !C[a].f && C[a].v != null;
    for (let k = 12; k <= 700; k++) {
      const c = cpf(C, 'B' + k); if (!c) continue; const N = x => n(C, x + k), Dt = x => data(C, x + k);
      const w = { real: true, cpf: c, nome: t(C, 'C' + k), posto: t(C, 'D' + k) || 'Posto não informado', local: t(C, 'E' + k), trtIni: Dt('F'), trtFim: Dt('G'), adm: Dt('H'), falta: [], sr: {} };
      if (m === 'ferias') { Object.assign(w, { aqIni: Dt('J'), aqFim: Dt('K'), gozoIni: Dt('L'), gozo: N('N') || 0, abonoDias: N('O') || 0, remun: N('T'), sol: N('AC') || 0, pago: N('AD') || 0, abonoPago: N('AA') || 0, solF: N('W'), solA: N('Z'), encS: N('AI') || 0, sgcv: N('AO') || 0, man: ['AH', 'AJ', 'AL'].some(x => nf(x + k)) || /[-+]\s*\d/.test(String(C['AJ' + k]?.f || '').split('),')[1] || ''), fenc: String(C['AJ' + k]?.f || '') }); w.sr.fer = N('AE'); w.encTudo = !/-\s*\$?(AA|Z)\d/.test(w.fenc) && w.abonoPago > 0; w.encSg = N('AL') || 0; w.sgr = { fer: N('AH') || 0, enc: w.encSg }; }
      else if (m === 'decimo') { Object.assign(w, { ano: +String(C['J' + k]?.v ?? '').slice(0, 4) || null, remun: N('M'), rub: { d13: [N('P') || 0, N('Q') || 0] }, sgcv: N('AC') || 0, man: nf('U' + k) || !C['U' + k] || nf('V' + k), encSg: N('Z') || 0 }); w.sr = { d13: N('R'), enc: N('X') }; if (base.parc !== '1') w.rub.enc = [N('W') || 0]; w.sgr = { d13: N('U') || 0, enc: w.encSg }; }
      else {
        Object.assign(w, { saida: Dt('I') || Dt('G'), aqIni: Dt('Y'), vencIni: Dt('N'), vencFim: Dt('O'), vencDias: N('P') || 0, avos: N('Z'), remun: N('M'), rub: {}, sgcv: N('BL') || 0, encSg: N('BD') || 0, fenc: String(C['AZ' + k]?.f || ''), just: t(C, 'BO' + k), man: ['X', 'AG', 'AN', 'AY', 'BI', 'BD', 'BL'].some(x => nf(x + k)) || /\)\s*[-+]\s*\d/.test(String(C['AZ' + k]?.f || '')) });
        for (const [q, a, b, r] of [['fv', 'T', 'U', 'V'], ['fp', 'AC', 'AD', 'AE'], ['terco', 'AJ', 'AK', 'AL'], ['d13', 'AU', 'AV', 'AW'], ['multa', 'BE', 'BF', 'BG']]) { if (N(a)) w.rub[q] = [N(a), N(b) || 0]; w.sr[q] = N(r); }
        w.rub.enc = [N('BA') || 0]; w.sr.enc = N('BB'); w.sgr = { fv: N('X') || 0, fp: N('AG') || 0, terco: N('AN') || 0, d13: N('AY') || 0, multa: N('BI') || 0, enc: w.encSg }; w.enc13 = /ROUND\(\$?AY\d+\*/.test(w.fenc);
      }
      base.w.push(w);
    }
    if (!base.w.length) return null;
    return base;
  }
  /* ---- pedido enviado pela empresa: aba Solicitação de Resgate ---- */
  const DOCS = { ferias: ['Aviso de férias', 'Recibo de férias assinado', 'Comprovante bancário', 'Guia e comprovante dos encargos'], rescisao: ['TRCT assinado', 'Comprovante bancário', 'Detalhe da guia do FGTS', 'Comprovante dos encargos'], decimo: ['Folha do 13º', 'Comprovante bancário', 'Guia e comprovante do FGTS', 'DCTFWeb e DARF'] };
  const SEQ = { ferias: 'cpf nome posto local trtIni trtFim adm saida aqIni aqFim gozoIni gozoFim gozo abonoDias dias solF solA encS total', rescisao: 'cpf nome posto local trtIni trtFim adm saida vencIni vencFim vencDias fv aqIni avos fp terco d13 multa encS total', decimo: 'cpf nome posto local trtIni trtFim adm saida ano remun p1 p2 int tot13 encS total' };
  async function pedido(w, arq, aba) {
    const C = await w.aba(aba, 700); let L = 0, c0 = 0;
    for (const a in C) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (+m[2] < 16 && /^cpf/.test(nz(C[a].v)) && !/informar/.test(nz(C[a].v))) { L = +m[2]; c0 = colN(m[1]); break; } }
    if (!L) return null;
    const cl = n => { let s = ''; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; }, cab = []; for (let i = 0; i < 24; i++) cab.push(nz(t(C, cl(c0 + i) + L)));
    const jt = cab.join('|'), m = /multa fgts/.test(jt) ? 'rescisao' : /ano de refer/.test(jt) ? 'decimo' : /abono/.test(jt) ? 'ferias' : null; if (!m) return null;
    const q = SEQ[m].split(' '), ver = { ferias: [['gozo', /gozo/], ['abonoDias', /abono/], ['solF', /ferias/], ['solA', /abono/], ['encS', /encargos/]], rescisao: [['vencDias', /vencidas/], ['fv', /vencidas/], ['fp', /proporcionais/], ['terco', /terco/], ['d13', /13/], ['multa', /multa/], ['encS', /encargos/]], decimo: [['ano', /ano/], ['remun', /remun/], ['p1', /1/], ['p2', /2/], ['int', /integral/], ['encS', /encargos/]] }[m];
    for (const [k, r] of ver) if (!r.test(cab[q.indexOf(k)])) throw new Error('o pedido da empresa tem colunas fora do modelo (' + k + ')');
    const mt = {}; for (const a in C) { const x = /^([A-Z]+)(\d+)$/.exec(a); if (+x[2] >= L - 1 || typeof C[a].v !== 'string') continue; const s = nz(C[a].v), k = /^contrato/.test(s) ? 'ct' : /^(empresa|contratada)/.test(s) ? 'emp' : /proad/.test(s) ? 'n' : /^data/.test(s) ? 'data' : /encargos/.test(s) ? 'tx' : /^cnpj/.test(s) ? 'cnpj' : /requer/.test(s) ? 'req' : null; if (!k || mt[k] != null) continue;
      for (let i = 1; i < (k === 'tx' ? 11 : 4); i++) { const b = cl(colN(x[1]) + i) + x[2], v = k === 'data' ? data(C, b) : k === 'tx' ? n(C, b) : t(C, b); if (v || v === 0) { if (/:$|^n\S* do requer|^requer/i.test(String(v))) break; mt[k] = v; break; } } }
    if (mt.tx > 1) mt.tx /= 100;
    const o = { m, ct: mt.ct || '', emp: mt.emp || '', n: (/\d{2,6}\s*\/\s*20\d\d/.exec(mt.n || '') || [''])[0].replace(/\s/g, ''), data: mt.data || null, cnpj: mt.cnpj || '', req: mt.req || '', tx: mt.tx ?? null, arq: arq.name, docs: DOCS[m], origem: 'empresa', w: [] };
    for (let k = L + 1; k <= 700; k++) { const at = x => cl(c0 + q.indexOf(x)) + k, N = x => n(C, at(x)), Dt = x => data(C, at(x)), nome = t(C, at('nome')), c = cpf(C, at('cpf')); if (!nome || !(N('total') || N('encS') || N('solF') || N('d13') || N('tot13'))) continue;
      const w = { cpf: c, nome, posto: t(C, at('posto')) || 'Posto não informado', local: t(C, at('local')), trtIni: Dt('trtIni'), trtFim: Dt('trtFim'), adm: Dt('adm'), saida: Dt('saida') || Dt('trtFim'), falta: [], sr: {}, remun: null };
      if (m === 'ferias') Object.assign(w, { aqIni: Dt('aqIni'), aqFim: Dt('aqFim'), gozoIni: Dt('gozoIni'), gozo: N('gozo') || 0, abonoDias: N('abonoDias') || 0, solF: N('solF') || 0, solA: N('solA') || 0, sol: Math.round(((N('solF') || 0) + (N('solA') || 0)) * 100) / 100, pago: null, abonoPago: N('abonoDias') ? null : 0, encS: N('encS') || 0 });
      else if (m === 'rescisao') { Object.assign(w, { aqIni: Dt('aqIni'), vencIni: Dt('vencIni'), vencFim: Dt('vencFim'), vencDias: N('vencDias') || 0, avos: N('avos'), rub: {} }); for (const x of ['fv', 'fp', 'terco', 'd13', 'multa']) if (N(x)) w.rub[x] = [N(x), null]; w.rub.enc = [N('encS') || 0]; }
      else { const a = N('p1'), b = N('p2'), i = N('int'); w.p = [!!a, !!b, !!i]; Object.assign(w, { ano: N('ano'), remun: N('remun') || null, rub: { d13: [N('tot13') || (a || 0) + (b || 0) + (i || 0), null] } }); w.encS = N('encS') || 0; }
      o.w.push(w); }
    if (!o.w.length) return null;
    if (m === 'decimo') { const e = i => o.w.some(w => w.p[i]); o.parc = e(2) || e(0) && e(1) ? 'integral' : e(1) ? '2' : '1'; for (const w of o.w) { delete w.p; if (o.parc !== '1') w.rub.enc = [w.encS]; delete w.encS; } }
    o.t = { ferias: 'Férias', rescisao: 'Rescisão', decimo: '13º salário, ' + { integral: 'integral', 1: '1ª parcela', 2: '2ª parcela' }[o.parc] }[m]; return o;
  }
  // Linha do cabeçalho: na maioria dos extratos é a 7; em cópias trabalhadas à mão, pode ser outra. Começar na linha errada perderia as primeiras pessoas.
  const cabeca = (X, pad) => { for (let k = 1; k < 16; k++) if (/^(?:empregado|terceirizado|trabalhador)/.test(nz(t(X, 'A' + k)))) return k; return pad; };
  // Percentual de encargos usado nas retenções: encargos ÷ (13º + férias com 1/3), mês a mês, pela soma de todos. Meses seguidos com o mesmo percentual viram uma linha só.
  function taxas(L) {
    const ini = cabeca(L, 7) + 1, M = {}, num = a => { const v = L[a]?.v; return typeof v === 'number' ? v : typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : null; };
    for (const a in L) { const m = /^B(\d+)$/.exec(a); if (!m || +m[1] < ini || !/^(?:provis|reten)/.test(nz(t(L, a)))) continue; const k = m[1], v = num('F' + k) ?? num('G' + k), me = t(L, 'C' + k).padStart(2, '0'), an = t(L, 'D' + k), s = nz(t(L, 'E' + k)); if (v == null || !/^\d\d$/.test(me) || !/^20\d\d$/.test(an)) continue; const x = M[an + '-' + me] ??= [0, 0]; if (/^incidencia/.test(s)) x[0] += v; else if (/^(?:13|ferias|abono)/.test(s)) x[1] += v; }
    const T = []; for (const k of Object.keys(M).sort()) { const [e, b] = M[k]; if (b < 50 || e <= 0) continue; const v = Math.round(e / b * 1e4) / 1e4, u = T.at(-1); if (u && u.v === v) u.ate = k; else T.push({ v, de: k, ate: k }); }
    return T;
  }
  /* ---- extrato por trabalhador e rubrica (SIGEC e Contratos.gov) ---- */
  async function extrato(w, arq) {
    const C = await w.aba('Saldos por rubrica', 60000), L = w.nomes.includes('Lançamentos') ? await w.aba('Lançamentos', 200000) : {}, P = {}, presenca = Object.create(null), meses = new Set(), mret = new Set(), lib = {}, tipos = {}, mt = { ct: '', emp: '' }; let ruins = 0;
    for (const X of [C, L]) for (let k = 1; k < 9; k++) for (const c of 'ABCD') { const s = t(X, c + k), pr = c < 'D' ? t(X, String.fromCharCode(c.charCodeAt(0) + 1) + k) : ''; let g; if (!mt.ct && (g = /^contrato:\s*(.*)$/i.exec(s))) mt.ct = g[1] || (/:$/.test(pr) ? '' : pr); if (!mt.emp && (g = /^empresa:\s*(.*)$/i.exec(s))) mt.emp = g[1] || pr; }
    const val = a => { const v = C[a]?.v; return typeof v === 'number' ? v : typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : null; };
    const i0 = cabeca(C, 6) + 1, i1 = cabeca(L, 7) + 1; for (const a in C) { const m = /^A(\d+)$/.exec(a); if (!m || +m[1] < i0) continue; const nome = t(C, a).toUpperCase().replace(/\s+/g, ' '), s = nz(t(C, 'B' + m[1])), v = val('C' + m[1]); if (v == null || !s || s === 'total' || nome === 'TOTAL') continue;
      const k = /^13/.test(s) ? 'd13' : /^incidencia/.test(s) ? 'enc' : /^multa/.test(s) ? 'multa' : /^(ferias|abono)/.test(s) ? 'fer' : null; if (!k) { ruins++; continue; } const cont=presenca[nome]??={}; cont[k]=(cont[k]||0)+1; (P[nome] ??= { fer: 0, d13: 0, multa: 0, enc: 0 })[k] += v; }
    if (!Object.keys(P).length) throw new Error('não encontrei saldos no extrato');
    const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100, o = {}; for (const n in P) { const f = r2(P[n].fer), tc = r2(P[n].fer / 4); o[n] = { fer: r2(f - tc), terco: tc, d13: r2(P[n].d13), multa: r2(P[n].multa), enc: r2(P[n].enc) }; }
    for (const a in L) { const m = /^C(\d+)$/.exec(a); if (!m || +m[1] < i1) continue; const me = t(L, a).padStart(2, '0'), an = t(L, 'D' + m[1]); if (/^\d\d$/.test(me) && /^20\d\d$/.test(an)) meses.add(an + '-' + me); const tp = t(L, 'B' + m[1]); if (tp) tipos[tp] = (tipos[tp] || 0) + 1; const ntp = nz(tp), bom = /^\d\d$/.test(me) && /^20\d\d$/.test(an); if (bom && /^(?:provis|reten)/.test(ntp)) mret.add(an + '-' + me);
      if (/^libera/.test(ntp)) { const bruto = L['F' + m[1]]?.v ?? L['G' + m[1]]?.v, v = Math.abs(Number(bruto)); if (v) (lib[t(L, 'A' + m[1]).toUpperCase().replace(/\s+/g, ' ')] ??= []).push(r2(v)); } }
    const g = /(20\d\d)(\d\d)(\d\d)T\d{6}/.exec(arq.name); const gn = /contrato[-_ ]+(\d{5})[-_ ]+(20\d\d)(?!\d)/i.exec(arq.name), pelo = !mt.ct && gn ? gn[1] + '/' + gn[2] : '';
    return { ext: true, mret: [...mret].sort(), lib, ctNome: !!pelo, presenca, ct: mt.ct || pelo, emp: mt.emp, data: g ? `${g[1]}-${g[2]}-${g[3]}` : null, meses: [...meses].sort(), tipos, ruins, txs: taxas(L), s: o, arq: arq.name };
  }
  /* ---- "Controle Saldo CV": retenções e liberações lançadas pela SGCV, somadas por pessoa ---- */
  async function controle(w, arq) {
    const C = await w.aba('Dados CV', 30000), H = {}; let lin = 0;
    const rx = [['comp', /^competencia reten/], ['proc', /^processo/], ['mov', /^movimento$/], ['nome', /^funcionario cv/], ['nome2', /^funcionario conforme/], ['cpf', /^cpf/], ['d13', /^13/], ['fer', /^ferias$/], ['terco', /^1\/3/], ['enc', /^encargos/], ['multa', /^multa/]];
    for (const a in C) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (+m[2] > 10) break; if (typeof C[a].v !== 'string') continue; const s = nz(C[a].v); for (const [k, r] of rx) if (!H[k] && r.test(s)) { H[k] = m[1]; if (k === 'mov') lin = +m[2]; } }
    for (const k of ['comp', 'mov', 'cpf', 'd13', 'fer', 'terco', 'enc', 'multa']) if (!H[k]) throw new Error('o controle de saldo é diferente do esperado (coluna ' + k + ')');
    const p = {}, meses = {}, libs = {}, r2 = v => Math.round((v + Number.EPSILON) * 100) / 100; let linhas = 0, outros = 0, fim = lin;
    for (const a in C) { const m = /^[A-Z]+(\d+)$/.exec(a); if (+m[1] > fim) fim = +m[1]; }
    for (let k = lin + 1; k <= fim; k++) { const mv = nz(t(C, H.mov + k)), ret = /^reten/.test(mv), lb = /^libera/.test(mv); if (!mv) continue; const c = cpf(C, H.cpf + k), nome = t(C, (H.nome || 'ZZZ') + k) || t(C, (H.nome2 || 'ZZZ') + k); if (!c && !nome) continue; if (!ret && !lb) { outros++; continue; }
      const q = p[c || 'N:' + nome.toUpperCase()] ??= { nome, fer: 0, terco: 0, d13: 0, multa: 0, enc: 0 }; const g = lb && /(\d{1,7})\s*\/\s*(20\d\d)/.exec(t(C, H.proc + k)), b = g && ((libs[Number(g[1]) + '/' + g[2]] ??= {})[c || 'N:' + nome.toUpperCase()] ??= {});
      for (const x of ['fer', 'terco', 'd13', 'multa', 'enc']) { const v = n(C, H[x] + k) || 0; q[x] += lb ? -Math.abs(v) : v; if (b) b[x] = r2((b[x] || 0) + Math.abs(v)); } linhas++;
      if (!lb) { const s = t(C, H.comp + k), ms = []; for (const g of s.matchAll(/(20\d\d)-(\d\d)(?!\d)((?:\s*e\s*\d\d(?!\s*a\s))*)/g)) { ms.push(g[1] + '-' + g[2]); for (const z of g[3].matchAll(/\d\d/g)) ms.push(g[1] + '-' + z[0]); } const par = /\(?\s*\d{1,2}\s*a\s*(\d{1,2})/.exec(s); ms.forEach((x, i) => { const f = par && i === ms.length - 1 ? +par[1] : 31; meses[x] = Math.max(meses[x] || 0, f); }); } }
    if (!linhas || !Object.keys(meses).length) throw new Error('o controle de saldo está vazio');
    for (const c in p) for (const x of ['fer', 'terco', 'd13', 'multa', 'enc']) p[c][x] = r2(p[c][x]);
    return { ctrl: true, p, meses, libs, linhas, outros, emp: t(await w.aba('Cadastro Terceirizados', 3).catch(() => ({})), 'D1'), arq: arq.name };
  }
  /* ---- análise de retenção mensal ---- */
  async function retencao(w, arq) {
    const C = await w.aba('Análise Retenção', 900), P = await w.aba('Planilha de Custos', 300), H = {}, rx = [['cpf', /^cpf/], ['nome', /^nome completo/], ['un', /^unidade/], ['sal', /^salario mensal bruto \(r/], ['ini', /^data inicio/], ['fim', /^data termino/], ['sit', /^situacao/], ['cargo', /^cargo$/], ['dias', /quantidade de dias/], ['calc', /^calculo valor/], ['cad', /^confere cpf/]];
    let comp = null, lin = 0;
    for (const a in C) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (+m[2] > 13 || typeof C[a].v !== 'string') continue; const s = nz(C[a].v);
      for (const [k, r] of rx) if (!H[k] && r.test(s)) { H[k] = m[1]; if (k === 'cpf') lin = +m[2]; }
      if (/^(sistema|total calculado)/.test(s) && !H.sis) H.sis = m[1];
      if (/^inicio da compet/.test(s)) for (const b in C) { const q = /^([A-Z]+)(\d+)$/.exec(b); if (q[2] === m[2] && colN(q[1]) > colN(m[1]) && colN(q[1]) <= colN(m[1]) + 4 && data(C, b)) comp ??= data(C, b); } }
    const mes = /(20\d\d)-(\d\d)/.exec(arq.name) || /(\d\d)-(20\d\d)/.exec(arq.name); if (!comp && mes) comp = mes[1].length === 4 ? `${mes[1]}-${mes[2]}-01` : `${mes[2]}-${mes[1]}-01`;
    for (const k of ['cpf', 'cargo', 'un', 'dias', 'calc']) if (!H[k]) throw new Error('o modelo de retenção é diferente do esperado (coluna ' + k + ')');
    if (!comp) throw new Error('não encontrei a competência');
    const h = {}; for (const a in P) { const m = /^([A-Z]+)2$/.exec(a); if (!m) continue; const s = nz(P[a].v); for (const [k, r] of [['mun', /^municipio/], ['posto', /^posto/], ['rem', /^total da remun/], ['d13', /^13/], ['fer', /^ferias/], ['terco', /^adicional de fer/], ['enc', /^encargos/], ['multa', /^multa/]]) if (!h[k] && r.test(s)) h[k] = m[1]; }
    const pc = {}; for (let r = 3; r <= 300; r++) { const v = n(P, h.rem + r), k = nz(t(P, h.mun + r)) + '|' + nz(t(P, h.posto + r)); if (v && k !== '|') pc[k] ??= v; }
    const pct = {}; for (const k of ['d13', 'fer', 'terco', 'enc', 'multa']) pct[k] = n(P, h[k] + '3');
    const sis = Object.values(C).some(c => c.v === 'SIGEC') ? 'SIGEC' : 'Contratos.gov', acha = x => { for (const a in C) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (+m[2] < 9 && nz(C[a].v).startsWith(x)) for (let i = 1; i < 4; i++) { const v = t(C, String.fromCharCode(m[1].charCodeAt(0) + i) + m[2]); if (v) return v; } } return ''; };
    const L = []; for (let k = lin + 1; k <= 900; k++) { const c = cpf(C, H.cpf + k); if (!c) continue; const ina = /^inativ/.test(nz(t(C, H.sit + k))), fim = data(C, (H.fim || 'ZZ') + k);
      L.push({ real: true, cpf: c, nome: t(C, H.nome + k), posto: t(C, H.cargo + k), mun: t(C, H.un + k), sal: n(C, H.sal + k), ini: data(C, H.ini + k), fim: ina ? fim || comp : null, cad: !/nao cadastrado/.test(nz(t(C, (H.cad || 'ZZ') + k))), pc: pc[nz(t(C, H.un + k)) + '|' + nz(t(C, H.cargo + k))] ?? null, diasS: n(C, H.dias + k), calcS: n(C, H.calc + k), dig: [H.dias, H.calc].some(x => C[x + k] && !C[x + k].f),  sisS: H.sis ? n(C, H.sis + k) : null }); }
    if (!L.length) throw new Error('não encontrei trabalhadores na aba Análise Retenção');
    return { real: true, ret: true, ct: acha('contrato'), emp: acha('empresa'), comp, tx: pct.enc, pct, sis, arq: arq.name, w: L };
  }
  async function direta(arq) {
    const w = await abrir(arq), sol = w.nomes.filter(x => /^solicita..o de resgate$/.test(nz(x).replace(/ç|ã/g, '.')) || /^solicitacao de resgate/.test(nz(x)) && !/antiga/.test(nz(x)));
    if (w.nomes.includes('Saldos por rubrica')) return extrato(w, arq);
    if (w.nomes.includes('Dados CV')) return controle(w, arq);
    if (w.nomes.includes('Análise Resgate')) { const x = await resgate(w, arq); if (x) return x; }
    if (w.nomes.includes('Análise Retenção')) return retencao(w, arq);
    for (const a of [...sol, ...(w.nomes.length <= 2 ? w.nomes : [])]) { const x = await pedido(w, arq, a); if (x) return x; }
    if (sol.length || w.nomes.includes('Análise Resgate')) throw new Error('não há trabalhadores preenchidos');
    throw new Error('não reconheci como pedido, análise de resgate, retenção ou extrato');
  }
  // no navegador, a leitura roda em segundo plano: a tela não trava, e um arquivo problemático é interrompido
  let W = null, fila = Promise.resolve();
  const fundo = arq => new Promise((ok, no) => { if (W === false) return direta(arq).then(ok, no); try { W ??= new Worker('importar.js'); } catch { W = false; return direta(arq).then(ok, no); }
    const fim = f => { clearTimeout(tm); W.onmessage = W.onerror = null; f(); }, tm = setTimeout(() => { W.terminate(); W = null; no(new Error('a planilha demorou demais para abrir')); }, 60000);
    W.onmessage = e => fim(() => e.data.erro ? no(new Error(e.data.erro)) : ok(e.data.x)); W.onerror = e => { e.preventDefault?.(); fim(() => { W.terminate(); W = false; direta(arq).then(ok, no); }); }; W.postMessage(arq); });
  const planilha = arq => { const p = fila.then(() => fundo(arq)); fila = p.catch(() => {}); return p; };
  return { planilha, direta, DOCS };
})();
if (typeof document === 'undefined' && typeof self !== 'undefined' && self.postMessage) self.onmessage = e => Importar.direta(e.data).then(x => self.postMessage({ x }), q => self.postMessage({ erro: q.message || 'erro ao ler' }));
