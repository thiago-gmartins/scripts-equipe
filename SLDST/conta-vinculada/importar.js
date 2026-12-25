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
      dir[td.decode(b.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) };
      p += 46 + nl + xl + cl;
    }
    return async nome => {
      const d = dir[nome]; if (!d) return null;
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
    const L = m === 'decimo' ? 4 : 5, tx = n(C, 'I' + (L + 2)) || 0, base = { real: true, m, ct: t(C, 'E' + L), emp: t(C, 'E' + (L + 1)), n: t(C, 'I' + L) || 'Sem PROAD', data: data(C, 'I' + (L + 1)), num: t(C, 'J3'), arq: arq.name, tx, docs: { ferias: ['Aviso de férias', 'Recibo de férias assinado', 'Comprovante bancário', 'Guia e comprovante dos encargos'], rescisao: ['TRCT assinado', 'Comprovante bancário', 'Detalhe da guia do FGTS', 'Comprovante dos encargos'], decimo: ['Folha do 13º', 'Comprovante bancário', 'Guia e comprovante do FGTS', 'DCTFWeb e DARF'] }[m], w: [] };
    if (m === 'decimo') { const p = nz(t(C, 'O9')); base.parc = p.startsWith('1') ? '1' : p.startsWith('2') ? '2' : 'integral'; }
    base.t = { ferias: 'Férias', rescisao: 'Rescisão', decimo: '13º salário, ' + { integral: 'integral', 1: '1ª parcela', 2: '2ª parcela' }[base.parc] }[m];
    const nf = a => C[a] && !C[a].f && C[a].v != null;
    for (let k = 12; k <= 700; k++) {
      const c = cpf(C, 'B' + k); if (!c) continue; const N = x => n(C, x + k), Dt = x => data(C, x + k);
      const w = { real: true, cpf: c, nome: t(C, 'C' + k), posto: t(C, 'D' + k) || 'Posto não informado', trtIni: Dt('F'), trtFim: Dt('G'), falta: [], sr: {} };
      if (m === 'ferias') { Object.assign(w, { aqIni: Dt('J'), aqFim: Dt('K'), gozoIni: Dt('L'), gozo: N('N') || 0, abonoDias: N('O') || 0, remun: N('T'), sol: N('AC') || 0, pago: N('AD') || 0, abonoPago: N('AA') || 0, encS: N('AI') || 0, sgcv: N('AO') || 0, man: ['AH', 'AJ', 'AL'].some(x => nf(x + k)) || /[-+]\s*\d/.test(String(C['AJ' + k]?.f || '').split('),')[1] || ''), fenc: String(C['AJ' + k]?.f || '') }); w.sr.fer = N('AE'); w.encTudo = !/-\s*\$?(AA|Z)\d/.test(w.fenc) && w.abonoPago > 0; w.encSg = N('AL') || 0; }
      else if (m === 'decimo') { Object.assign(w, { ano: +String(C['J' + k]?.v ?? '').slice(0, 4) || null, remun: N('M'), rub: { d13: [N('P') || 0, N('Q') || 0] }, sgcv: N('AC') || 0, man: nf('U' + k) || !C['U' + k] || nf('V' + k), encSg: N('Z') || 0 }); w.sr = { d13: N('R'), enc: N('X') }; if (base.parc !== '1') w.rub.enc = [N('W') || 0]; }
      else {
        Object.assign(w, { saida: Dt('I') || Dt('G'), aqIni: Dt('Y'), vencIni: Dt('N'), vencFim: Dt('O'), vencDias: N('P') || 0, remun: N('M'), rub: {}, sgcv: N('BL') || 0, encSg: N('BD') || 0, fenc: String(C['AZ' + k]?.f || ''), just: t(C, 'BO' + k), man: ['X', 'AG', 'AN', 'AY', 'BI', 'BD', 'BL'].some(x => nf(x + k)) || /\)\s*[-+]\s*\d/.test(String(C['AZ' + k]?.f || '')) });
        for (const [q, a, b, r] of [['fv', 'T', 'U', 'V'], ['fp', 'AC', 'AD', 'AE'], ['terco', 'AJ', 'AK', 'AL'], ['d13', 'AU', 'AV', 'AW'], ['multa', 'BE', 'BF', 'BG']]) { if (N(a)) w.rub[q] = [N(a), N(b) || 0]; w.sr[q] = N(r); }
        w.rub.enc = [N('BA') || 0]; w.sr.enc = N('BB'); w.enc13 = /ROUND\(\$?AY\d+\*/.test(w.fenc);
      }
      base.w.push(w);
    }
    if (!base.w.length) throw new Error('não encontrei trabalhadores na aba Análise Resgate');
    return base;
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
  async function planilha(arq) {
    const w = await abrir(arq);
    if (w.nomes.includes('Análise Resgate')) return resgate(w, arq);
    if (w.nomes.includes('Análise Retenção')) return retencao(w, arq);
    throw new Error('não tem a aba Análise Resgate nem Análise Retenção');
  }
  return { planilha };
})();
