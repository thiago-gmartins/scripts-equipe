// ==UserScript==
// @name         Conta Vinculada - Conector (teste)
// @namespace    https://github.com/thiago-gmartins/scripts-equipe
// @version      0.2.1
// @description  Liga o Sistema Conta Vinculada ao PROAD: mostra o botão CV no PROAD e busca a lista e os arquivos com o login de quem está usando. Só lê: não altera, assina nem junta nada no PROAD. No navegador de quem o instala, o botão do robô antigo fica escondido.
// @updateURL    https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/CV-Conector-Teste.user.js
// @downloadURL  https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/CV-Conector-Teste.user.js
// @match        https://proad.trt3.jus.br/*
// @match        https://thiago-gmartins.github.io/scripts-equipe/SLDST/conta-vinculada/*
// @noframes
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @connect      proad.trt3.jus.br
// ==/UserScript==

/* O conector só sabe fazer três coisas: abrir a ficha de um PROAD, listar os documentos e buscar um arquivo.
 * Não há endereço livre nos pedidos: o sistema manda o número do PROAD ou do arquivo, e o conector monta o endereço.
 * Um pedido por vez, com pausa entre eles. Nada é gravado aqui. */
(() => {
  'use strict';
  if (window !== window.top || document.documentElement.hasAttribute('data-cv-conector')) return;
  document.documentElement.setAttribute('data-cv-conector', '');
  const VERSAO = '0.2.1', PROAD = 'https://proad.trt3.jus.br', SITE = 'https://thiago-gmartins.github.io', SISTEMA = SITE + '/scripts-equipe/SLDST/conta-vinculada/';
  const noProad = location.origin === PROAD, PAUSA = 150, T_FICHA = 60000, T_ARQ = 180000, MAX = 80 * 1048576;
  const espera = ms => new Promise(r => setTimeout(r, ms)), limpa = s => String(s ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
  const norm = s => limpa(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  class Falha extends Error { constructor(tipo, msg) { super(msg); this.tipo = tipo; } }
  const SESSAO = () => new Falha('sessao', 'O PROAD pediu login. Entre no PROAD em outra aba e tente de novo.');

  /* ---------- pedidos ao PROAD ---------- */
  const ativos = new Set(); let geracao = 0;
  function pedeFetch(url, o, tempo) {
    const c = new AbortController(), t = setTimeout(() => c.abort('tempo'), tempo), a = { abort: () => c.abort('parar') }; ativos.add(a);
    return fetch(url, { method: o.method || 'GET', headers: o.headers, body: o.body, credentials: 'include', signal: c.signal })
      .then(async r => ({ status: r.status, url: r.url, tipo: r.headers.get('content-type') || '', nome: r.headers.get('content-disposition') || '', buf: await r.arrayBuffer() }))
      .catch(e => { throw c.signal.reason === 'tempo' ? new Falha('tempo', 'O PROAD demorou demais para responder.') : c.signal.reason === 'parar' ? new Falha('parado', 'Leitura interrompida.') : new Falha('rede', 'Não consegui falar com o PROAD: ' + (e?.message || 'falha de rede') + '.'); })
      .finally(() => { clearTimeout(t); ativos.delete(a); });
  }
  function pedeGM(url, o, tempo) {
    return new Promise((ok, no) => {
      let q; const a = { abort: () => { try { q.abort(); } catch { /* já acabou */ } fim(no, new Falha('parado', 'Leitura interrompida.')); } }, fim = (f, v) => { ativos.delete(a); f(v); }; ativos.add(a);
      const cab = (h, n) => (String(h || '').match(new RegExp('^' + n + '\\s*:\\s*(.*)$', 'im')) || [])[1]?.trim() || '';
      q = GM_xmlhttpRequest({ method: o.method || 'GET', url, headers: o.headers, data: o.body, responseType: 'arraybuffer', timeout: tempo, anonymous: false,
        onload: r => fim(ok, { status: r.status, url: r.finalUrl || url, tipo: cab(r.responseHeaders, 'content-type'), nome: cab(r.responseHeaders, 'content-disposition'), buf: r.response || new ArrayBuffer(0) }),
        ontimeout: () => fim(no, new Falha('tempo', 'O PROAD demorou demais para responder.')), onabort: () => fim(no, new Falha('parado', 'Leitura interrompida.')),
        onerror: () => fim(no, new Falha('rede', 'Não consegui falar com o PROAD. Confira se você está logado e se o Tampermonkey tem permissão para acessar o PROAD.')) });
    });
  }
  async function pede(url, o = {}, tempo = T_FICHA) {
    const g = geracao, vezes = (o.method || 'GET') === 'GET' ? 2 : 1;
    for (let i = 1; ; i++) {
      try {
        const r = await (noProad ? pedeFetch : pedeGM)(url, o, tempo);
        if (g !== geracao) throw new Falha('parado', 'Leitura interrompida.');
        if ([408, 429, 500, 502, 503, 504].includes(r.status) && i < vezes) { await espera(2000); continue; }
        try { if (new URL(r.url).origin !== PROAD) throw SESSAO(); } catch (e) { if (e instanceof Falha) throw e; }
        if (r.status < 200 || r.status > 299) throw new Falha('http', `O PROAD respondeu com erro ${r.status}.`);
        return r;
      } catch (e) { if (e.tipo === 'rede' && i < vezes && g === geracao) { await espera(2000); continue; } throw e; }
    }
  }
  const texto = r => { const c = (r.tipo.match(/charset=([^;]+)/i)?.[1] || 'utf-8').trim().replace(/"/g, ''); try { return new TextDecoder(c).decode(r.buf); } catch { return new TextDecoder().decode(r.buf); } };
  const html = t => new DOMParser().parseFromString(t, 'text/html');

  /* ---------- ficha e lista de documentos (mesmo caminho do robô da equipe) ---------- */
  const lerNumero = t => { const m = String(t ?? '').match(/(?<![\d/])(\d{1,6})\s*[/-]\s*((?:19|20)\d{2})(?![\d/])/); return m ? `${Number(m[1])}/${m[2]}` : ''; };
  const endereco = (n, aba) => { const [a, b] = n.split('/'); return `${PROAD}/proad/pages/fichadoprocesso.xhtml?faces-redirect=true&numeroProtocolo=${a}&numeroAno=${b}${aba ? '&tab=tabFichaDocumento' : ''}`; };
  async function abreFicha(n, aba) {
    const t = texto(await pede(endereco(n, aba))), d = html(t), v = d.querySelector('input[name$="faces.ViewState"]');
    if (!v) throw d.querySelector('input[type="password"]') || /\b(login|entrar|autentica)/i.test(d.title || '') ? SESSAO() : new Falha('ficha', `A ficha do PROAD ${n} não abriu. Confira o número.`);
    return { t, d, vs: v.getAttribute('value') || '', pf: v.getAttribute('name').replace(/\.ViewState$/, ''), post: endereco(n, false) };
  }
  function tabela(d) {
    const T = new Map(); for (const tr of d.querySelectorAll('tr[data-rk]')) { const t = tr.closest('table'); if (t) T.set(t, [...(T.get(t) || []), tr]); }
    let m = null;
    for (const [t, l] of T) {
      const c = t.closest('.ui-datatable[id]'), h = t.querySelector('thead') || c?.querySelector('thead'), x = norm(h?.textContent);
      const p = (/descri/.test(x) ? 2 : 0) + (/juntada/.test(x) ? 2 : 0) + (/cadastro/.test(x) ? 1 : 0) + (l.some(tr => tr.querySelector('[id$="docDescricao"],[id$="descricaoDocumento"]')) ? 3 : 0);
      if (!m || p > m.p || p === m.p && l.length > m.l.length) m = { t, l, h, p, id: c?.id || t.closest('[id]')?.id || '', form: t.closest('form')?.id || '' };
    }
    return m;
  }
  function colunas(h) {
    const m = {}, l = h && ([...h.querySelectorAll('tr')].find(tr => tr.querySelectorAll('th').length > 2) || h.querySelector('tr')); if (!l) return m; let i = 0;
    for (const th of l.querySelectorAll('th')) {
      const t = norm(th.textContent).replace(/[°º]/g, 'o');
      if (m.n == null && (/^no?\.?$/.test(t) || /^numero\b/.test(t) || /^n\.? ?o\b/.test(t))) m.n = i; else if (m.d == null && /^descri/.test(t)) m.d = i; else if (m.dt == null && /juntada|^data\b/.test(t)) m.dt = i;
      i += Number(th.getAttribute('colspan') || 1);
    }
    return m;
  }
  function linha(tr, m) {
    const id = tr.getAttribute('data-rk') || ''; if (!/^\d+$/.test(id)) return null;
    const x = [...tr.children].filter(c => c.tagName === 'TD').map(c => limpa(c.textContent)), p = k => m[k] != null && x[m[k]] || '';
    let n = limpa(tr.querySelector('[id$="docNumero"],[id$="numeroDocumento"]')?.textContent) || p('n'); if (!/^\d{1,6}$/.test(n)) n = x.find(v => /^\d{1,6}$/.test(v)) || '';
    const d = limpa(tr.querySelector('[id$="docDescricao"],[id$="descricaoDocumento"]')?.textContent) || p('d') || x.filter(v => v && !/^\d+$/.test(v) && !/^\d{2}\/\d{2}\/\d{4}/.test(v)).sort((a, b) => b.length - a.length)[0] || '';
    return { arq: id, n, d, data: (p('dt') + ' ' + x.join(' ')).match(/\d{2}\/\d{2}\/\d{4}/)?.[0] || '' };
  }
  const blocos = x => [...String(x).matchAll(/<update\s+id="([^"]*)"\s*>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/update>/g)];
  async function maisPaginas(f, a, m, total, por) {
    if (!a.id || !a.form) throw new Falha('lista', 'Não consegui pedir as outras páginas da lista.');
    const pg = async (ini, qtd) => {
      const p = new URLSearchParams(), s = (k, v) => p.set(k, v), j = f.pf;
      s(`${j}.partial.ajax`, 'true'); s(`${j}.source`, a.id); s(`${j}.partial.execute`, a.id); s(`${j}.partial.render`, a.id); s(a.id, a.id);
      s(`${a.id}_pagination`, 'true'); s(`${a.id}_first`, ini); s(`${a.id}_rows`, qtd); s(`${a.id}_skipChildren`, 'true'); s(`${a.id}_encodeFeature`, 'true'); s(a.form, a.form); s(`${j}.ViewState`, f.vs);
      const x = texto(await pede(f.post, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest' }, body: p.toString() }));
      if (/<error>/i.test(x)) throw new Falha('lista', 'O PROAD recusou o pedido das outras páginas da lista.');
      const B = blocos(x), v = B.find(b => /ViewState/i.test(b[1])); if (v?.[2].trim()) f.vs = v[2].trim();
      const d = html('<table><tbody>' + B.filter(b => !/ViewState|ClientWindow/i.test(b[1])).map(b => b[2]).join('') + '</tbody></table>');
      return [...d.querySelectorAll('tr[data-rk]')].map(tr => linha(tr, m)).filter(Boolean);
    };
    const V = new Map(); for (const d of await pg(0, Math.max(total, 500))) V.set(d.arq, d);
    for (let i = 0; V.size < total && i < total + por; i += por) { const l = await pg(i, por), q = V.size; for (const d of l) V.set(d.arq, d); if (!l.length || i > 0 && V.size === q) break; await espera(PAUSA); }
    return [...V.values()];
  }
  async function lista(n) {
    let f = await abreFicha(n, true), a = tabela(f.d); const cab = f.d, av = [];
    if (!a) { f = await abreFicha(n, false); a = tabela(f.d); }
    const id = s => limpa((cab.querySelector(`[id$="${s}"]`) || f.d.querySelector(`[id$="${s}"]`))?.textContent), corpo = limpa(cab.body?.textContent);
    const o = { n, assunto: id('topoAssunto').replace(/^Protocolo\s*:\s*/i, ''), resumo: id('topoResumo'), situacao: id('topoSituacaoAtualProcesso'), original: lerNumero(corpo.match(/PROAD\s+ORIGINAL\s+n[º°o.]*\s*(\d{1,6}\s*\/\s*\d{4})/i)?.[1]), docs: [], total: 0, avisos: av };
    if (!a) { av.push('A ficha abriu, mas não trouxe a lista de documentos.'); return o; }
    const m = colunas(a.h), D = new Map(); for (const d of a.l.map(tr => linha(tr, m)).filter(Boolean)) D.set(d.arq, d);
    let total = D.size, por = a.l.length || 10; const i = a.id ? f.t.search(new RegExp(`id\\s*:\\s*["']${a.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`)) : -1;
    if (i >= 0) { const s = f.t.slice(i, i + 5000); total = Math.max(total, Number(s.match(/rowCount\s*:\s*(\d+)/)?.[1] || 0)); por = Number(s.match(/[{,]\s*rows\s*:\s*(\d+)/)?.[1]) || por; }
    if (total > D.size) try { for (const d of await maisPaginas(f, a, m, total, por)) if (!D.has(d.arq)) D.set(d.arq, d); } catch (e) { if (['sessao', 'parado'].includes(e.tipo)) throw e; av.push(e.message); }
    if (D.size < total) av.push(`A lista pode estar incompleta: ${D.size} de ${total} documentos.`);
    o.docs = [...D.values()].sort((x, y) => (Number(x.n) || 1e9) - (Number(y.n) || 1e9)); o.total = Math.max(total, D.size); return o;
  }
  async function arquivo(id) {
    const r = await pede(`${PROAD}/proad/pages/exibirarquivo?idArquivo=${id}`, {}, T_ARQ), ini = new TextDecoder('latin1').decode(r.buf.slice(0, 6000));
    if (!r.buf.byteLength) throw new Falha('arquivo', 'O PROAD devolveu um arquivo vazio.');
    if (r.buf.byteLength > MAX) throw new Falha('grande', 'Arquivo grande demais para esta versão.');
    if (/text\/html/i.test(r.tipo) && !r.nome && !ini.includes('%PDF-')) throw /type=["']?password|login|sess[aã]o expirada/i.test(ini) ? SESSAO() : new Falha('arquivo', 'O PROAD devolveu uma página em vez do arquivo.');
    return { buf: r.buf, tipo: r.tipo, nome: r.nome };
  }

  /* ---------- atendimento, um pedido por vez ---------- */
  let fila = Promise.resolve();
  const OPS = {
    oi: async () => ({ versao: VERSAO, via: noProad ? 'aba do PROAD' : 'direto' }),
    lista: async m => { const n = lerNumero(m.n); if (!n) throw new Falha('numero', 'Número de PROAD inválido.'); return lista(n); },
    arquivo: async m => { if (!/^\d{1,15}$/.test(String(m.arq))) throw new Falha('arquivo', 'Arquivo inválido.'); return arquivo(String(m.arq)); },
  };
  function atende(m, responde) {
    if (m.op === 'para') { geracao++; for (const a of [...ativos]) a.abort(); return responde({ ok: true }); }
    if (!Object.hasOwn(OPS, m.op)) return;
    if (m.op === 'oi') return OPS.oi().then(dados => responde({ ok: true, dados }));
    const g = geracao;
    fila = fila.then(async () => {
      try { if (g !== geracao) throw new Falha('parado', 'Leitura interrompida.'); const dados = await OPS[m.op](m); responde({ ok: true, dados }, dados.buf ? [dados.buf] : []); }
      catch (e) { responde({ ok: false, tipo: e.tipo || 'interno', erro: e.message || 'Falha no conector.' }); }
      await espera(PAUSA);
    });
  }

  if (!noProad) {
    /* página do sistema: atende só a própria página */
    addEventListener('message', e => { const m = e.data; if (e.origin !== location.origin || m?.cv !== 'pede' || m.para !== 'direto') return; atende(m, (r, t = []) => window.postMessage({ cv: 'responde', id: m.id, ...r }, location.origin, t)); });
    window.postMessage({ cv: 'pronto', versao: VERSAO }, location.origin);
    return;
  }

  /* página do PROAD: botão e, se for preciso, atendimento à aba do sistema aberta por ele */
  let aba = null;
  addEventListener('message', e => { const m = e.data; if (e.origin !== SITE || !aba || e.source !== aba || m?.cv !== 'pede' || m.para !== 'proad') return; atende(m, (r, t = []) => aba.postMessage({ cv: 'responde', id: m.id, ...r }, SITE, t)); });
  function numeroDaTela() {
    const u = new URL(location.href), n = u.searchParams.get('numeroProtocolo'), a = u.searchParams.get('numeroAno');
    if (/^\d{1,6}$/.test(n || '') && /^\d{4}$/.test(a || '')) return `${Number(n)}/${a}`;
    return lerNumero(limpa(document.body?.textContent).match(/(?:^|\s)PROAD\s+n[º°o.]*\s*(\d{1,6}\s*\/\s*\d{4})/i)?.[1]);
  }
  function abre() { const n = numeroDaTela(); aba = window.open(SISTEMA + (n ? '#proad=' + n : ''), 'conta_vinculada_teste'); if (!aba) alerta('O navegador bloqueou a nova aba. Libere os pop-ups do PROAD e clique de novo.'); }
  let h = null, av = null;
  function alerta(t) { av.textContent = t; av.hidden = false; setTimeout(() => { av.hidden = true; }, 8000); }
  function botao() {
    if (!document.body) return;
    if (!h) {
      h = document.createElement('div'); h.id = 'cv-conector-host'; const r = h.attachShadow({ mode: 'open' }), f = new CSSStyleSheet();
      f.replaceSync(':host{all:initial}div{position:fixed;right:18px;bottom:18px;z-index:2147482998;display:flex;gap:8px;align-items:center;font:600 13px/1.3 "Segoe UI",system-ui,sans-serif}button{width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #9cc0ea;background:#2b6cb5;color:#fff;font:inherit;cursor:pointer}button:hover{background:#1b4f8a}button:focus-visible{outline:3px solid #f2b705;outline-offset:2px}span{background:#fff;color:#1c2733;border:1px solid #c9d0d9;border-radius:8px;padding:8px 10px;max-width:280px}');
      r.adoptedStyleSheets = [f]; const d = document.createElement('div'), b = document.createElement('button'); av = document.createElement('span'); av.hidden = true; av.setAttribute('role', 'status');
      b.type = 'button'; b.textContent = 'CV'; b.title = 'Abrir este PROAD no Sistema Conta Vinculada'; b.addEventListener('click', abre); d.append(av, b); r.append(d);
    }
    if (!h.isConnected) document.body.append(h);
    // Um botão CV só: esconde o do robô antigo, sem desligá-lo (ele continua no menu do Tampermonkey).
    const v = document.getElementById('cv-icone-host'); if (v && v.style.visibility !== 'hidden') v.style.visibility = 'hidden';
  }
  botao(); setInterval(botao, 2000);
})();
