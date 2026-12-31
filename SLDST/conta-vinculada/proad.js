// Ligação com o PROAD pelo conector (Tampermonkey), separação dos documentos por tipo e leitura do texto que já vem no PDF.
const Conector = (() => {
  const PROAD = 'https://proad.trt3.jus.br'; let seq = 0, versao = null, aoLigar = () => {}; const esp = new Map();
  addEventListener('message', e => {
    const m = e.data; if (!m?.cv) return;
    const daqui = e.source === window && e.origin === location.origin, doProad = e.origin === PROAD && window.opener && e.source === window.opener; if (!daqui && !doProad) return;
    if (m.cv === 'pronto' && daqui) { const novo = !versao; versao = String(m.versao || '?'); if (novo) aoLigar(); return; }
    if (m.cv === 'responde' && esp.has(m.id)) { const q = esp.get(m.id); if (q.via === 'proad' ? !doProad : !daqui) return; esp.delete(m.id); clearTimeout(q.t); if (m.ok) q.ok(m.dados); else q.no(Object.assign(new Error(String(m.erro || 'Falha no conector.')), { tipo: m.tipo })); }
  });
  function manda(op, extra, via, ms) {
    return new Promise((ok, no) => {
      const id = 'c' + (++seq) + '-' + Math.random().toString(36).slice(2, 8), t = setTimeout(() => { esp.delete(id); no(Object.assign(new Error('O conector não respondeu.'), { tipo: 'mudo' })); }, ms);
      esp.set(id, { ok, no, t, via });
      try { if (via === 'proad') window.opener.postMessage({ cv: 'pede', para: 'proad', id, op, ...extra }, PROAD); else window.postMessage({ cv: 'pede', para: 'direto', id, op, ...extra }, location.origin); } catch (e) { clearTimeout(t); esp.delete(id); no(e); }
    });
  }
  // Primeiro direto; se o PROAD não aceitar por esse caminho e a tela veio do botão CV, pede à aba do PROAD.
  let caminho = null;
  async function pede(op, extra = {}, ms = 400000) {
    const V = caminho ? [caminho] : [...(versao ? ['direto'] : []), ...(window.opener ? ['proad'] : [])]; let erro = Object.assign(new Error('O robô CV deste navegador ainda não é a versão 0.9.0.'), { tipo: 'sem' });
    for (const via of V) try { const r = await manda(op, extra, via, ms); caminho = via; return r; } catch (e) { erro = e; if (!['sessao', 'rede', 'tempo', 'mudo', 'http', 'ficha'].includes(e.tipo)) throw e; }
    caminho = null; throw erro;
  }
  manda('oi', {}, 'direto', 2500).then(d => { if (!versao) { versao = String(d.versao); aoLigar(); } }).catch(() => {});
  return { get versao() { return versao; }, get pode() { return !!versao || !!window.opener; }, get via() { return caminho; }, set aoLigar(f) { aoLigar = f; },
    lista: n => pede('lista', { n }), arquivo: arq => pede('arquivo', { arq }), para: () => { for (const v of ['direto', ...(window.opener ? ['proad'] : [])]) manda('para', {}, v, 1500).catch(() => {}); } };
})();

const Triagem = (() => {
  const n = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
  const evento = t => { t = n(t); return /saldo\s+remanescente|saldo\s+final|encerramento\s+d[oe]\s+contrato/.test(t) ? 'remanescente' : /\btrct\b|\btrtc\b|rescis|verbas rescisorias/.test(t) ? 'rescisao' : /\bferias\b|cv\s*\.?\s*fer\b/.test(t) ? 'ferias' : /\bcv\.?\s*13\b|\b13\s*[º°ªo]|decimo\s+terceiro|\b13\s*(?:o\s*)?sal/.test(t) ? 'decimo' : ''; };
  // [grupo, o que é, lê?, teste] — a ordem importa: vale o primeiro que combinar.
  const G = [
    ['sgcv', 'Produzido pela SGCV', 0, /demonstrativo\s+(de\s+)?calculo|\bcertidao\b|\bce\s*[/ .-]*\s*seld|\bci\s*[/ .-]*\s*(seld|sgcv)|\bof(icio)?\b[^a-z]*(trt|seld|cef)|relatorio\s+(de\s+)?liberacao|encaminha\s+oficio/],
    ['encargos', 'Documentos condicionantes', 1, /condicionante/],
    ['banco', 'Extrato, saldo ou TED', 0, /^(?!.*documentos).*(?:\bextrato\b|\bted\b|\bcef\b|sigec|analitico|\bsaldo\b)/],
    ['pedido', 'Pedido da empresa', 1, /planilha|solicitacao\s+(de\s+)?resgate|pedido\s+(de\s+)?resgate|requerimento/],
    ['ateste', 'Ateste do gestor', 1, /ateste|\bgestor\b/],
    ['encargos', 'FGTS e INSS', 1, /fgts|\bgfd\b|\bgrrf\b|\binss\b|\bdarf\b|dctf|esocial|\bgps\b/],
    ['pagto', 'Comprovante de pagamento', 1, /comprovante|pagamento|\bpix\b/],
    ['folha', 'Folha ou recibo', 1, /\bfolha\b|recibo|contracheque|holerite/],
    ['andamento', 'Andamento', 0, /comunica|contagem|prazo|suricate|providencia|pendencia|despacho|reconsideracao|exclusao|digest\s+(informa|solicita|encaminha)|segest/],
    ['trab', 'Documentos dos trabalhadores', 1, /documenta|documentos|\btrct\b|\btrtc\b|ferias|rescis|aviso|empresa\s+envia|digest\s+envia|13/],
    ['andamento', 'Andamento', 0, /e-?mail|encaminha|informa|digest|\bci\b|\bof\b/],
  ];
  const ORD = ['pedido', 'trab', 'pagto', 'folha', 'encargos', 'ateste', 'outros', 'banco', 'sgcv', 'andamento'];
  const tipo = d => { const t = n(d.d), g = G.find(g => g[3].test(t)); return g ? { g: g[0], nome: g[1], le: !!g[2] } : { g: 'outros', nome: 'Não identificado', le: true }; };
  function sugere(o) {
    const a = evento(o.resumo) || evento(o.assunto); if (a) return a;
    const c = {}; for (const d of o.docs) { const e = evento(d.d); if (e) c[e] = (c[e] || 0) + (tipo(d).g === 'pedido' ? 5 : 1); }
    return Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0] || '';
  }
  return { tipo, evento, sugere, ORD };
})();

// Texto que já vem no PDF, página por página, sem OCR. Página com menos de 40 letras e números conta como digitalizada.
const LeitorPDF = (() => {
  let lib = null; const base = document.baseURI.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  const abre = async () => { if (!lib) { lib = await import(base + 'lib/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = base + 'lib/pdf.worker.min.mjs'; } return lib; };
  const ehPDF = b => new TextDecoder('latin1').decode(new Uint8Array(b, 0, Math.min(1024, b.byteLength))).includes('%PDF-');
  async function le(buf, segue, passo, max) {
    const L = await abre(), t = L.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 });
    try {
      const d = await t.promise, P = [];
      for (let i = 1, n = Math.min(d.numPages, max || 1e9); i <= n; i++) { segue(); const p = await d.getPage(i), c = await p.getTextContent(), x = c.items.map(z => z.str + (z.hasEOL ? '\n' : ' ')).join(''); P.push({ x, sem: x.replace(/[^\p{L}\p{N}]/gu, '').length < 40 }); p.cleanup(); passo?.(i, d.numPages); if (i % 5 === 0) await new Promise(r => setTimeout(r)); }
      return P;
    } finally { await t.destroy().catch(() => {}); }
  }
  return { le, ehPDF };
})();
