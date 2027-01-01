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

// Consulta somente anexos do próprio processo. Um lançamento individual não é um saldo.
const SaldoProad=(()=>{
  const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
  const data=s=>{
    const m=/(\d{2})\/(\d{2})\/(20\d\d)/.exec(s);
    const v=m?m[3]+'-'+m[2]+'-'+m[1]:String(s||'').slice(0,10);
    return /^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:'';
  };
  const numero=s=>String(s||'').replace(/^0+(?=\d)/,'').replace(/\s*[-/]\s*/,'/').replace(/ \(\d+\)$/,'');
  const tipo=d=>/ANALITIC[OA].*LANCAMENTO|EXTRATO.*(?:CONTRATO|RUBRICA|SIGEC|VINCULADA)|SALDOS? POR RUBRICA|CONTRATOS[. ]GOV|SIGEC|RELATORIO.*(?:SALDO|RETENCOES)|SALDO.*(?:FERIAS|RETIDO)/.test(norm(d.d))&&!/COMPROVANTE BANCARIO|OFICIO|COMUNICACAO INTERNA/.test(norm(d.d));
  function pdf(p,pags){
    if(pags.length>150||pags.some(q=>q.sem))throw Error('PDF incompleto ou digitalizado. Confira o original');
    const linhas=pags.flatMap((q,i)=>q.x.split(/\r?\n/).map(s=>({t:norm(s),pag:i+1})));
    const texto=linhas.map(l=>l.t).join('\n');
    const contratos=[...new Set([...texto.matchAll(/\bCONTRATO(?:\s+N[.°ºO]*)?\s*[:#-]?\s*(\d{5}\s*[-/]\s*20\d{2}|\d\d-\d{5}|\d\dSR\d{3})\b/g)].map(m=>m[1].replace(/\s/g,'')))];
    if(contratos.length!==1)throw Error('Contrato ausente ou ambíguo no PDF');
    const datas=[...new Set([...texto.matchAll(/(?:GERADO EM|EMISSAO|POSICAO EM|DATA DO EXTRATO)\s*:?\s*(\d\d\/\d\d\/20\d\d)/g)].map(m=>data(m[1])))];
    const per=/(?:PERIODO|COMPETENCIAS?)\s*:?\s*(?:DE )?(?:\d\d\/)?(\d\d)\/(20\d\d)\s*(?:A|ATE|-)\s*(?:\d\d\/)?(\d\d)\/(20\d\d)/.exec(texto);
    const meses=per?[per[2]+'-'+per[1],per[4]+'-'+per[3]]:[];
    const saldos=new Map();
    let porRubrica=false;
    for(const {t,pag} of linhas){
      if(/SALDOS? POR RUBRICA/.test(t))porRubrica=true;
      else if(/LANCAMENTOS|MOVIMENTACOES|HISTORICO DE/.test(t))porRubrica=false;
      if(!t||/TOTAL GERAL|SUBTOTAL|LANCAMENTO|PAGAMENTO|RESGATE|LIBERADO/.test(t))continue;
      const valor=/(?:^|\s)(?:R\$\s*)?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})$/.exec(t);
      if(!valor||!porRubrica&&!/\bSALDO\b/.test(t)||t.match(/,\d{2}\b/g)?.length!==1)continue;
      const pessoas=p.w.filter(w=>norm(w.nome)&&t.startsWith(norm(w.nome)+' '));
      if(pessoas.length!==1)continue;
      const w=pessoas[0],desc=t.slice(norm(w.nome).length,valor.index).trim();
      if(/[-−]\s*(?:R\$)?$|\b(?:DEBITO|CREDITO|MOVIMENTO)\b/.test(desc))continue;
      const rot=desc.replace(/\bSALDO(?: DISPONIVEL| ATUAL| FINAL)?\b/g,'').replace(/[:|]/g,'').trim();
      const k=/^FERIAS (?:E |\+ |COM |MAIS )(?:1\/3|TERCO(?: CONSTITUCIONAL)?)$/.test(rot)?'fer':
        /^(?:INCIDENCIA (?:DOS )?ENCARGOS|ENCARGOS PREV(?:IDENCIARIOS|\.)? E FGTS|ENCARGOS)(?: SOBRE FERIAS)?$/.test(rot)?'enc':null;
      if(!k)continue;
      const v=Number(valor[1].replace(/\./g,'').replace(',','.'));
      if(!Number.isSafeInteger(Math.round(v*100)))continue;
      const registro=saldos.get(w.id)||{};
      registro[k]=k in registro?null:{v,pag};
      saldos.set(w.id,registro);
    }
    return {ct:contratos[0],data:datas.length===1?datas[0]:'',meses,saldos};
  }
  function planilha(p,x){
    if(!x.ext||x.ruins)throw Error('Extrato ausente ou rubricas não identificadas');
    const saldos=new Map();
    for(const w of p.w){
      const nomes=Object.keys(x.s).filter(n=>norm(w.nome)===norm(n));
      if(nomes.length!==1||p.w.filter(q=>norm(q.nome)===norm(w.nome)).length!==1)continue;
      const n=nomes[0],s=x.s[n],r=x.presenca?.[n];
      if(r?.fer===1&&r.enc===1&&[s.fer,s.terco,s.enc].every(v=>Number.isFinite(v)&&v>=0))
        saldos.set(w.id,{fer:{v:Math.round((s.fer+s.terco)*100)/100},enc:{v:s.enc}});
    }
    return {...x,saldos};
  }
  async function ler(p,o,normaliza,hoje,segue,nota,log){
    const n=numero(p.n);
    if(!/^\d{1,7}\/20\d{2}$/.test(n))return [];
    if(!o||numero(o.n)!==n)o=await Conector.lista(n);
    segue();
    if(numero(o.n)!==n)throw Error('Processo divergente');
    const docs=o.docs.filter(d=>d.arq&&(log.docEscolhido?String(d.n)===log.docEscolhido:tipo(d))).reverse(),opcoes=[];
    if(log.docEscolhido&&docs.length!==1){log.candidatosProad=0;return []}
    log.candidatosProad=docs.length;
    for(const d of docs.slice(0,6)){
      segue();
      const item={doc:String(d.n),arquivo:'PROAD · documento '+d.n,resultado:'leitura em andamento'};
      log.arquivos.push(item);
      nota('Lendo o documento '+d.n+' do PROAD');
      try{
        const a=await Conector.arquivo(d.arq);segue();
        if(!a.buf?.byteLength||a.buf.byteLength>25*1048576){item.resultado='arquivo vazio ou acima de 25 MB';continue}
        const bytes=new Uint8Array(a.buf);
        let r;
        if(LeitorPDF.ehPDF(a.buf)){
          const pags=await LeitorPDF.le(a.buf,segue,i=>nota('Documento '+d.n+' · página '+i),151);
          r=pdf(p,pags);
        }else if(bytes[0]===80&&bytes[1]===75){
          r=planilha(p,await Importar.planilha(new File([bytes],a.nome||d.d||'extrato.xlsx')));
        }else {item.resultado='formato não reconhecido';continue}
        segue();
        const de=r.meses[0],ate=r.meses.at(-1),dt=data(r.data);
        Object.assign(item,{de,ate,data:dt});
        const inicio=data(p.data)||p.w.map(w=>data(w.gozoIni)).filter(Boolean).sort()[0];
        const problema=!r.ct?'contrato ausente':normaliza(r.ct)!==p.ct?'contrato divergente':
          ![de,ate].every(m=>/^20\d\d-(0[1-9]|1[0-2])$/.test(m))||de>=ate?'período incompleto ou mensal':
          !dt||dt>hoje||dt.slice(0,7)<ate?'data ausente ou incompatível':
          inicio&&dt<inicio?'relatório anterior ao pedido':
          inicio&&ate<inicio.slice(0,7)?'período anterior ao pedido':'';
        if(problema){item.resultado=problema;continue}
        const linhas=p.w.map(w=>({id:w.id,nome:w.nome,...r.saldos.get(w.id)})).filter(q=>q.fer&&q.enc);
        if(!linhas.length){item.resultado='sem pares inequívocos de saldo de férias com terço e encargos';continue}
        item.resultado=linhas.length+' de '+p.w.length+' com saldos para conferir';
        opcoes.push({doc:item.doc,arq:d.arq,de,ate,dt,linhas});
      }catch(e){segue();item.resultado=/^(Contrato ausente|PDF incompleto|Extrato ausente)/.test(e.message)?e.message:'não foi possível ler o anexo'}
    }
    return opcoes;
  }
  return {ler,pdf,planilha};
})();
