// ==UserScript==
// @name         SIGEO - Gerador de CI
// @namespace    sigeo-trt3
// @version      0.6.2
// @description  Gera a Comunicação Interna da SELD em Word (.docx) já no padrão, reconhecendo o tipo do PROAD e sugerindo os campos a partir dos documentos (decisão, despacho, demonstrativo). Modelos: multa de terceirização (SLDST), multa de fornecimento/custeio (SLDC) e apuração retroativa de repactuação/revisão (SRCT), que lê também o PROAD da repactuação. Também busca esses documentos para o robô Dif Repac.
// @match        https://proad.trt3.jus.br/*
// @match        https://thiago-gmartins.github.io/scripts-equipe/SLDST/dif-repac/*
// @match        https://thiago-gmartins.github.io/scripts-equipe/SLDST/planilha-custos/*
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
// @grant        GM_getValue
// @grant        GM_setValue
// @homepageURL  https://github.com/thiago-gmartins/scripts-equipe
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/gerador-ci.user.js
// @downloadURL  https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/gerador-ci.user.js
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @connect      proad.trt3.jus.br
// ==/UserScript==

(function () {
    'use strict';
        // ---------- Aviso de nova versão ----------
    const NO_PROAD = location.hostname === 'proad.trt3.jus.br', ORIGEM_PROAD = 'https://proad.trt3.jus.br';
    (function verificarAtualizacao() {
      const url = GM_info.script.downloadURL;
      if (!url || !NO_PROAD || window.top !== window.self) return;
      // roda em todas as telas do PROAD: consulta o GitHub no máximo a cada 30 minutos e guarda a última versão vista
      const CHAVE = 'ci_versao_github', agora = Date.now();
      let salvo = null; try { salvo = JSON.parse(GM_getValue(CHAVE, 'null')); } catch (_) { salvo = null; }
      const avisar = (nova) => {
          const atual = GM_info.script.version;
          const maior = (a, b) => {
            const x = a.split('.').map(Number), y = b.split('.').map(Number);
            for (let i = 0; i < Math.max(x.length, y.length); i++) {
              if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
            }
            return false;
          };
          if (!maior(nova, atual)) return;
          const faixa = document.createElement('div');
          faixa.innerHTML = `<b>${GM_info.script.name}</b>: nova versão ${nova} disponível (você está na ${atual}). <u>Clique aqui para atualizar.</u>`;
          faixa.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#d97706;color:#fff;padding:8px 12px;font:14px sans-serif;z-index:999999;cursor:pointer;text-align:center';
          faixa.onclick = () => window.open(url, '_blank');
          const por = () => document.body.appendChild(faixa);
          document.body ? por() : addEventListener("DOMContentLoaded", por);
      };
      if (salvo && agora - salvo.em < 30 * 60 * 1000) { if (salvo.versao) avisar(salvo.versao); return; }
      GM_xmlhttpRequest({
        method: 'GET',
        url: url + '?t=' + agora,
        onload: (r) => {
          const m = r.responseText.match(/@version\s+([\d.]+)/);
          try { GM_setValue(CHAVE, JSON.stringify({ em: agora, versao: m ? m[1] : null })); } catch (_) { /* sem armazenamento */ }
          if (m) avisar(m[1]);
        }
      });
    })();
    const VERSAO = GM_info.script.version;
    // Modelo-base: a CI 366 da SELD sem o corpo (cabeçalho com brasão, margens, estilos e fontes originais).

    // ---------- Utilidades ----------
    const $ = (s, r = document) => r.querySelector(s);
    const limpar = s => String(s ?? '').replace(/\s+/g, ' ').trim();
    const escXml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const centavos = s => { const t = String(s ?? '').replace(/[R$\s]/g, ''); if (!t) return null; const n = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t; const v = Math.round(Number(n) * 100); return Number.isFinite(v) ? v : null; };
    const reais = c => (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // Valor por extenso no estilo das CIs da SELD (sem "e" entre milhares e centenas: "duzentos e dezessete mil noventa e nove reais").
    function extenso(c, estilo = 'seld') {
        const U = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
        const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
        const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
        const ate999 = n => {
            if (n === 100) return 'cem';
            const partes = [], h = Math.floor(n / 100), r = n % 100;
            if (h) partes.push(C[h]);
            if (r) partes.push(r < 20 ? U[r] : (r % 10 ? `${D[Math.floor(r / 10)]} e ${U[r % 10]}` : D[r / 10]));
            return partes.join(' e ');
        };
        const inteiro = Math.floor(c / 100), cent = c % 100, grupos = [];
        for (let n = inteiro; n > 0; n = Math.floor(n / 1000)) grupos.push(n % 1000);
        const escalas = [['', ''], ['mil', 'mil'], ['milhão', 'milhões'], ['bilhão', 'bilhões']], partes = [];
        for (let i = grupos.length - 1; i >= 0; i--) {
            const g = grupos[i]; if (!g) continue;
            partes.push(i === 0 ? ate999(g) : i === 1 && g === 1 ? (estilo === 'sldc' ? 'um mil' : 'mil') : `${ate999(g)} ${escalas[i][g === 1 ? 0 : 1]}`);
        }
        // Estilo da SLDC: vírgula depois do milhar ("seis mil, trezentos e setenta e dois reais").
        let txt = estilo === 'sldc' ? partes.join(', ') : partes.join(' ');
        if (inteiro) txt += inteiro === 1 ? ' real' : inteiro >= 1e6 && inteiro % 1e6 === 0 ? ' de reais' : ' reais';
        const tc = cent ? `${ate999(cent)} ${cent === 1 ? 'centavo' : 'centavos'}` : '';
        return txt && tc ? `${txt} e ${tc}` : txt || tc || 'zero real';
    }

    // ---------- Lista de documentos do PROAD: mesmo código do Robô Conta Vinculada (pede a ficha com a aba de documentos e pagina) ----------
    // No PROAD, fetch com a sessão da página. Na página da Dif Repac, GM_xmlhttpRequest (@connect proad.trt3.jus.br),
    // que leva o login do PROAD aberto neste navegador.
    function pedirHttp(url, opcoes = {}, sinal) {
        if (NO_PROAD || typeof GM_xmlhttpRequest !== 'function')
            return fetch(url, { credentials: 'include', ...opcoes, signal: sinal }).then(async r => ({ ok: r.ok, status: r.status, url: r.url, headers: r.headers, buf: await r.arrayBuffer() }));
        return new Promise((resolve, rejeita) => {
            const erro = (m, nome) => rejeita(Object.assign(new Error(m), nome ? { name: nome } : {}));
            const req = GM_xmlhttpRequest({
                method: opcoes.method || 'GET', url, headers: opcoes.headers || {}, data: opcoes.body, responseType: 'arraybuffer', anonymous: false,
                onload: r => {
                    const h = {};
                    String(r.responseHeaders || '').split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0) h[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); });
                    resolve({ ok: r.status >= 200 && r.status < 300, status: r.status, url: r.finalUrl || url, headers: { get: k => h[String(k).toLowerCase()] ?? null }, buf: r.response || new ArrayBuffer(0) });
                },
                onerror: () => erro('falha de comunicação com o PROAD'), ontimeout: () => erro('tempo esgotado', 'AbortError'), onabort: () => erro('interrompido', 'AbortError'),
            });
            if (sinal) sinal.addEventListener('abort', () => { try { req.abort(); } catch (_) { /* já terminou */ } });
        });
    }
    const ListaProad = (() => {
        const CONFIG = { tempoFichaMs: 45000, tempoArquivoMs: 120000, linhasPorPedido: 1000 };
        const CV = { ocupado: false, parar: false, ciclo: 0 };   // o Gerador não tem conferência para interromper
    const esperar = (ms) => new Promise(r => setTimeout(r, ms));
    const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const limparTexto = (s) => String(s ?? '').replace(/[\uE000-\uF8FF]/g, ' ').replace(/[\s\u00a0]+/g, ' ').trim();
    const normalizar = (s) => limparTexto(semAcento(s)).toLowerCase();
    function lerDataBr(s) {
        const m = String(s ?? '').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
        if (!m) return null;
        const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0));
        return Number.isNaN(d.getTime()) ? null : d;
    }
    function csvCampo(v) {
        const s = String(v ?? '');
        return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }
    // Separador ";" e BOM: abre direto no Excel em português.
    const paraCsv = (linhas) => '\ufeff' + linhas.map(l => l.map(csvCampo).join(';')).join('\r\n');

    // "20722/2026", "20722-2026", "PROAD n. 20722 / 2026" -> "20722/2026". Datas (19/08/2026) não casam.
    function lerNumeroProad(texto) {
        const m = String(texto ?? '').match(/(?<![\d/])(\d{1,6})\s*[/-]\s*((?:19|20)\d{2})(?![\d/])/);
        return m ? `${Number(m[1])}/${m[2]}` : '';
    }
    function latin1(bytes, max = Infinity) {
        const fim = Math.min(bytes.length, max);
        let s = '';
        for (let i = 0; i < fim; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(fim, i + 0x8000)));
        return s;
    }
    function decodificar(buf, contentType = '') {
        const charset = (String(contentType).match(/charset=([^;]+)/i)?.[1] || 'utf-8').trim().replace(/"/g, '');
        try { return new TextDecoder(charset).decode(buf); } catch (_) { return new TextDecoder('utf-8').decode(buf); }
    }
    function baixarBlob(blob, nome) {
        const url = URL.createObjectURL(blob);
        const doc=cvDocumentoPainel(),a = doc.createElement('a');
        a.href = url; a.download = nome; a.style.display = 'none';
        doc.body.appendChild(a); a.click(); a.remove();
        // Revogar na hora cancela o download em alguns navegadores.
        setTimeout(() => URL.revokeObjectURL(url), 120000);
    }
    function lerJson(chave, padrao) {
        try { const v = GM_getValue(chave, null); return v ? JSON.parse(v) : padrao; } catch (_) { return padrao; }
    }
    function gravarJson(chave, valor) {
        try { GM_setValue(chave, JSON.stringify(valor)); } catch (e) { console.warn(LOG, `não gravou ${chave}:`, e); }
    }

    class ErroSessao extends Error {
        constructor() { super('O PROAD pediu login: a sessão expirou. Entre de novo no PROAD em outra aba e tente outra vez.'); this.name = 'ErroSessao'; }
    }
    class ErroInterrompido extends Error {
        constructor() { super('Coleta interrompida.'); this.name = 'ErroInterrompido'; }
    }

    /* =====================================================================================
     * 3. PROAD — FICHA, LISTA DE DOCUMENTOS, ABAS E ARQUIVOS
     *
     * Caminho validado pelo robô Terceirizados: GET da ficha (fichadoprocesso.xhtml), linhas
     * tr[data-rk] da lista (o data-rk é o idArquivo), arquivo em /proad/pages/exibirarquivo,
     * troca de aba por POST parcial (componente "selecionarAba"). Novidades aqui: leitura das
     * colunas pelo título, páginas extras da lista (paginação do PrimeFaces) e outros formatos.
     * ===================================================================================== */
    const CABECALHOS_AJAX = {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Faces-Request': 'partial/ajax',
        'X-Requested-With': 'XMLHttpRequest',
    };

    async function buscar(url, opcoes = {}, rotulo = 'requisição', tempo = CONFIG.tempoFichaMs) {
        return buscarCom(pedirHttp, url, opcoes, rotulo, tempo);
    }
    async function buscarCom(pedir, url, opcoes, rotulo, tempo) {
        if(CV.ocupado&&CV.parar)throw new ErroInterrompido();
        const ehGet = String(opcoes.method || 'GET').toUpperCase() === 'GET';
        const tentativas = ehGet ? 2 : 1; // só leituras podem ser repetidas
        let erro = null;
        for (let t = 1; t <= tentativas; t++) {
            const ctrl = new AbortController();
            const conferencia=CV.ocupado,ciclo=CV.ciclo||0;
            if(conferencia)(CV.requisicoes||=new Set()).add(ctrl);
            const timer = setTimeout(() => ctrl.abort(), tempo);
            try {
                const r = await pedir(url, opcoes, ctrl.signal);
                const buf = r.buf;
                if ([408, 429, 500, 502, 503, 504].includes(r.status) && t < tentativas) { await esperar(2000 * t); continue; }
                return { ok: r.ok, status: r.status, url: r.url, headers: r.headers, buf, texto: () => decodificar(buf, r.headers.get('content-type')) };
            } catch (e) {
                if(conferencia&&(CV.parar||ciclo!==(CV.ciclo||0)))throw new ErroInterrompido();
                erro = e;
                if (t < tentativas) { await esperar(2000 * t); continue; }
            } finally { clearTimeout(timer);if(conferencia)CV.requisicoes?.delete(ctrl); }
        }
        throw new Error(erro?.name === 'AbortError'
            ? `${rotulo}: o PROAD não respondeu em ${Math.round(tempo / 1000)} s`
            : `${rotulo}: ${erro?.message || 'falha de comunicação'}`);
    }

    function saiuDoProad(r) {
        try { return !!r.url && new URL(r.url).origin !== ORIGEM_PROAD; } catch (_) { return false; }
    }
    function pareceLogin(doc) {
        return !!doc.querySelector('input[type="password"]') || /\b(login|entrar|autentica)/i.test(doc.title || '');
    }
    function campoViewState(doc) {
        const el = doc.querySelector('input[name$="faces.ViewState"]');
        return el ? { nome: el.getAttribute('name'), valor: el.value || el.getAttribute('value') || '' } : null;
    }
    // Sem o parâmetro da aba: é o endereço que o robô Terceirizados usa nos POSTs (validado).
    function urlFicha(numero, comAba = false) {
        const [n, a] = String(numero).split('/');
        return `${ORIGEM_PROAD}/proad/pages/fichadoprocesso.xhtml?faces-redirect=true&numeroProtocolo=${Number(n)}&numeroAno=${a}${comAba ? '&tab=tabFichaDocumento' : ''}`;
    }

    async function abrirDocumentoFicha(numero, comAba) {
        const r = await buscar(urlFicha(numero, comAba), {}, `ficha do PROAD ${numero}`);
        if (saiuDoProad(r)) throw new ErroSessao();
        if (!r.ok) throw new Error(`ficha do PROAD ${numero}: HTTP ${r.status}`);
        const html = r.texto();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const vs = campoViewState(doc);
        if (!vs) {
            if (pareceLogin(doc)) throw new ErroSessao();
            throw new Error(`a ficha do PROAD ${numero} não abriu (confira o número)`);
        }
        return { html, doc, vs };
    }

    async function lerFicha(numero) {
        const { html, doc, vs } = await abrirDocumentoFicha(numero, true);
        return {
            numero, html, doc,
            urlPost: urlFicha(numero, false),
            viewState: vs.valor,
            prefixo: vs.nome.replace(/\.ViewState$/, ''), // "jakarta.faces" no PROAD atual
        };
    }

    // Texto legível de uma página: uma linha por bloco, células de tabela separadas por " | ".
    const BLOCOS = new Set(['ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DIV', 'DL', 'DT', 'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'TBODY', 'THEAD', 'TFOOT', 'UL', 'LABEL', 'LEGEND']);
    const SELETOR_BLOCO = [...BLOCOS].map(t => t.toLowerCase()).concat(['tr', 'br']).join(',');
    function htmlParaTexto(raiz) {
        const base = raiz.body || raiz.documentElement || raiz;
        const corpo = base.cloneNode(true);
        corpo.querySelectorAll('script,style,noscript,template,svg,iframe,object,embed,input,select,button').forEach(n => n.remove());
        const linhas = [];
        let buf = '';
        const fechar = () => { const t = limparTexto(buf); if (t) linhas.push(t); buf = ''; };
        const andar = (no) => {
            for (const f of no.childNodes) {
                if (f.nodeType === 3) { buf += f.nodeValue; continue; }
                if (f.nodeType !== 1) continue;
                if (f.tagName === 'TR') {
                    fechar();
                    const celulas = [...f.children].map(c => limparTexto(c.textContent)).filter(Boolean);
                    if (celulas.length) linhas.push(celulas.join(' | '));
                    continue;
                }
                if (f.tagName === 'BR') { fechar(); continue; }
                if (BLOCOS.has(f.tagName) || f.querySelector(SELETOR_BLOCO)) { fechar(); andar(f); fechar(); }
                else buf += ` ${f.textContent} `;
            }
        };
        andar(corpo);
        fechar();
        return linhas.filter((l, i) => l !== linhas[i - 1]).join('\n');
    }

    function dadosDaFicha(doc) {
        const texto = htmlParaTexto(doc);
        const linhas = texto.split('\n');
        const achar = (re) => { for (const l of linhas) { const m = l.match(re); if (m) return limparTexto(m[1]); } return ''; };
        // v0.1.1: o cabeçalho da ficha tem ids próprios; o texto solto pegava itens do menu
        // ("Protocolos aguardando autorização/assinatura") no lugar da situação.
        const porId = (sufixo) => limparTexto(doc.querySelector(`[id$="${sufixo}"]`)?.textContent || '');
        return {
            atual: lerNumeroProad(achar(/(?:^|\s)PROAD\s+n[º°o.]*\s*(\d{1,6}\s*\/\s*\d{4})/i)),
            original: lerNumeroProad(achar(/PROAD\s+ORIGINAL\s+n[º°o.]*\s*(\d{1,6}\s*\/\s*\d{4})/i)),
            protocoladoPor: achar(/Protocolado\s+por:\s*(.+)$/i),
            protocolo: porId('topoAssunto').replace(/^Protocolo\s*:\s*/i, '') || achar(/^Protocolo:\s*(.+)$/i),
            resumo: porId('topoResumo'),
            situacao: porId('topoSituacaoAtualProcesso')
                || achar(/^((?:Em an[aá]lise|Arquivad[oa]|Conclu[ií]d[oa]|Encerrad[oa]|Em tramita[cç][aã]o|Sobrestad[oa])\b.*)$/i),
            texto,
        };
    }

    // Texto de uma aba sem o menu e o rodapé do PROAD (fica só o conteúdo da aba).
    function limparTextoAba(texto) {
        let linhas = String(texto || '').split('\n');
        const inicio = linhas.findIndex(l => /^Abas da Ficha do Processo/i.test(l));
        if (inicio >= 0) linhas = linhas.slice(inicio + 1);
        const ROTULOS = /^(Ficha do Processo|Documentos|Participantes|Hist[oó]rico de Eventos|Altera[cç][oõ]es)$/i;
        const vazia = (l) => !limparTexto(l);
        while (linhas.length && (vazia(linhas[0]) || ROTULOS.test(limparTexto(linhas[0])))) linhas.shift();
        const fim = linhas.findIndex((l, k) => /^Confirma[cç][aã]o$/i.test(limparTexto(l)) && /Tribunal Regional do Trabalho/i.test(linhas[k + 1] || ''));
        if (fim >= 0) linhas = linhas.slice(0, fim);
        return linhas.join('\n').trim();
    }

    // Entre as tabelas com linhas data-rk, escolhe a de documentos pelo cabeçalho e pelos ids.
    function localizarTabelaDocumentos(raiz) {
        const tabelas = new Map();
        for (const tr of raiz.querySelectorAll('tr[data-rk]')) {
            const tabela = tr.closest('table');
            if (!tabela) continue;
            if (!tabelas.has(tabela)) tabelas.set(tabela, []);
            tabelas.get(tabela).push(tr);
        }
        let melhor = null;
        for (const [tabela, linhas] of tabelas) {
            const container = tabela.closest('.ui-datatable[id]');
            const thead = tabela.querySelector('thead') || container?.querySelector('thead');
            const cab = normalizar(thead?.textContent || '');
            let pontos = 0;
            if (/descri/.test(cab)) pontos += 2;
            if (/juntada/.test(cab)) pontos += 2;
            if (/cadastro/.test(cab)) pontos += 1;
            if (linhas.some(tr => tr.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]'))) pontos += 3;
            if (!melhor || pontos > melhor.pontos || (pontos === melhor.pontos && linhas.length > melhor.linhas.length)) {
                melhor = { tabela, linhas, pontos, container, thead };
            }
        }
        if (!melhor) return null;
        const idTabela = melhor.container?.id || melhor.tabela.closest('[id]')?.id || '';
        return { tabela: melhor.tabela, linhas: melhor.linhas, thead: melhor.thead, idTabela, idForm: melhor.tabela.closest('form')?.id || '' };
    }

    // Índice de cada coluna pelo título (Tipo, Nº, Descrição, Cadastro, Data da Juntada).
    function mapearColunas(thead) {
        const mapa = {};
        if (!thead) return mapa;
        const linhaCab = [...thead.querySelectorAll('tr')].find(tr => tr.querySelectorAll('th').length > 2) || thead.querySelector('tr');
        if (!linhaCab) return mapa;
        let i = 0;
        for (const th of linhaCab.querySelectorAll('th')) {
            const t = normalizar(th.textContent).replace(/[°º]/g, 'o');
            if (mapa.tipo == null && /^tipo\b/.test(t)) mapa.tipo = i;
            else if (mapa.numero == null && (/^no?\.?$/.test(t) || /^numero\b/.test(t) || /^n\.? ?o\b/.test(t))) mapa.numero = i;
            else if (mapa.descricao == null && /^descri/.test(t)) mapa.descricao = i;
            else if (mapa.cadastro == null && /cadastr|usuario|responsavel/.test(t)) mapa.cadastro = i;
            else if (mapa.data == null && /juntada|^data\b/.test(t)) mapa.data = i;
            i += Number(th.getAttribute('colspan') || 1);
        }
        return mapa;
    }

    function lerLinhaDocumento(tr, mapa = {}) {
        const idArquivo = tr.getAttribute('data-rk') || '';
        if (!/^\d+$/.test(idArquivo)) return null;
        const tds = [...tr.children].filter(c => c.tagName === 'TD');
        const txt = tds.map(td => limparTexto(td.textContent));
        const pega = (k) => (mapa[k] != null && mapa[k] < txt.length ? txt[mapa[k]] : '');
        const elNum = tr.querySelector('[id$="docNumero"], [id$="numeroDocumento"]');
        const elDesc = tr.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]');
        let numero = limparTexto(elNum?.textContent) || pega('numero');
        if (!/^\d{1,6}$/.test(numero)) numero = txt.find(v => /^\d{1,6}$/.test(v)) || '';
        let descricao = limparTexto(elDesc?.textContent) || pega('descricao');
        if (!descricao) descricao = txt.filter(v => v && !/^\d+$/.test(v) && !/^\d{2}\/\d{2}\/\d{4}/.test(v)).sort((a, b) => b.length - a.length)[0] || '';
        let data = pega('data');
        if (!/\d{2}\/\d{2}\/\d{4}/.test(data)) data = txt.find(v => /^\d{2}\/\d{2}\/\d{4}/.test(v)) || '';
        let cadastro = pega('cadastro');
        if (!cadastro) cadastro = txt.find(v => v && v !== descricao && /^[A-ZÀ-Ú][A-ZÀ-Ú .'-]{4,}$/.test(v)) || '';
        const celTipo = mapa.tipo != null ? tds[mapa.tipo] : null;
        const icone = celTipo?.querySelector('img, [title], [alt]');
        const tipo = limparTexto(icone?.getAttribute('title') || icone?.getAttribute('alt') || celTipo?.textContent || '');
        return { idArquivo, numero, descricao, cadastro, data, tipo, dataJuntada: lerDataBr(data) };
    }

    // Lista paginada? O PrimeFaces escreve "rowCount" e "rows" no script do widget da tabela.
    function infoPaginacao(html, alvo, raiz) {
        const info = { paginado: false, total: alvo.linhas.length, porPagina: alvo.linhas.length, estimado: false };
        const container = alvo.idTabela ? raiz.querySelector(`[id="${alvo.idTabela.replace(/"/g, '\\"')}"]`) : null;
        const paginador = container?.querySelector('.ui-paginator') || alvo.tabela.parentElement?.querySelector('.ui-paginator');
        if (alvo.idTabela && html) {
            const idRe = alvo.idTabela.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const m = html.match(new RegExp(`id\\s*:\\s*["']${idRe}["']`));
            if (m) {
                const trecho = html.slice(m.index, m.index + 5000);
                const rc = trecho.match(/rowCount\s*:\s*(\d+)/), rows = trecho.match(/[{,]\s*rows\s*:\s*(\d+)/);
                if (rc) { info.total = Number(rc[1]); info.paginado = info.total > alvo.linhas.length; }
                if (rows) info.porPagina = Number(rows[1]);
            }
        }
        if (!info.paginado && paginador) {
            const atual = limparTexto(paginador.querySelector('.ui-paginator-current')?.textContent || '');
            const reg = atual.match(/(?:de|of)\s+(\d+)\s*(?:registros|itens|documentos|records)/i);
            const pag = atual.match(/\(?\s*\d+\s*(?:de|of)\s*(\d+)\s*\)?/i);
            if (reg) { info.total = Number(reg[1]); info.paginado = info.total > alvo.linhas.length; }
            else if (pag && Number(pag[1]) > 1) {
                info.total = Number(pag[1]) * Math.max(1, alvo.linhas.length);
                info.paginado = true; info.estimado = true;
            }
        }
        return info;
    }

    function extrairUpdates(xml) {
        const saida = [];
        for (const m of String(xml).matchAll(/<update\s+id="([^"]*)"\s*>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/update>/g)) {
            if (/ViewState|ClientWindow/i.test(m[1])) continue;
            saida.push(m[2]);
        }
        return saida;
    }
    function atualizarViewState(ficha, xml) {
        const m = String(xml).match(/<update\s+id="[^"]*ViewState[^"]*"\s*>\s*<!\[CDATA\[([\s\S]*?)\]\]>/);
        if (m && m[1].trim()) ficha.viewState = m[1].trim();
    }

    async function postParcial(ficha, parametros, rotulo) {
        const r = await buscar(ficha.urlPost, { method: 'POST', headers: CABECALHOS_AJAX, body: parametros.toString() }, rotulo);
        if (saiuDoProad(r)) throw new ErroSessao();
        if (!r.ok) throw new Error(`${rotulo}: HTTP ${r.status}`);
        const xml = r.texto();
        if (/<error>/i.test(xml)) throw new Error(`${rotulo}: o PROAD recusou o pedido`);
        atualizarViewState(ficha, xml);
        return xml;
    }

    // Pede as outras páginas da lista como o próprio paginador do PrimeFaces faz.
    async function paginarDocumentos(ficha, alvo, mapa, info) {
        const id = alvo.idTabela, pf = ficha.prefixo;
        if (!id || !alvo.idForm) throw new Error('não identifiquei a tabela para pedir as outras páginas');
        const pedir = async (first, rows) => {
            const p = new URLSearchParams();
            p.set(`${pf}.partial.ajax`, 'true');
            p.set(`${pf}.source`, id);
            p.set(`${pf}.partial.execute`, id);
            p.set(`${pf}.partial.render`, id);
            p.set(id, id);
            p.set(`${id}_pagination`, 'true');
            p.set(`${id}_first`, String(first));
            p.set(`${id}_rows`, String(rows));
            p.set(`${id}_skipChildren`, 'true');
            p.set(`${id}_encodeFeature`, 'true');
            p.set(alvo.idForm, alvo.idForm);
            p.set(`${pf}.ViewState`, ficha.viewState);
            const xml = await postParcial(ficha, p, 'outra página da lista de documentos');
            const html = extrairUpdates(xml).join('\n');
            const d = new DOMParser().parseFromString(`<table><tbody>${html}</tbody></table>`, 'text/html');
            return [...d.querySelectorAll('tr[data-rk]')].map(tr => lerLinhaDocumento(tr, mapa)).filter(Boolean);
        };
        const vistos = new Map();
        for (const d of await pedir(0, Math.max(info.total, CONFIG.linhasPorPedido))) vistos.set(d.idArquivo, d);
        // Se o servidor limitar o tamanho da página, segue página a página.
        const passo = Math.max(1, info.porPagina || alvo.linhas.length || 10);
        for (let first = 0; vistos.size < info.total && first < info.total + passo; first += passo) {
            const pagina = await pedir(first, passo);
            if (!pagina.length) break;
            let novos = 0;
            for (const d of pagina) if (!vistos.has(d.idArquivo)) { vistos.set(d.idArquivo, d); novos++; }
            if (!novos && first > 0) break;
            await esperar(200);
        }
        return [...vistos.values()];
    }

    const ordenarDocs = (a, b) => ((Number(a.numero) || 1e9) - (Number(b.numero) || 1e9))
        || ((a.dataJuntada?.getTime() || 0) - (b.dataJuntada?.getTime() || 0));

    async function listarDocumentos(ficha) {
        const avisos = [];
        let alvo = localizarTabelaDocumentos(ficha.doc);
        if (!alvo) {
            // Plano B: a ficha sem o parâmetro da aba, como o robô Terceirizados abre.
            const outra = await abrirDocumentoFicha(ficha.numero, false);
            const alvo2 = localizarTabelaDocumentos(outra.doc);
            if (alvo2) { Object.assign(ficha, { doc: outra.doc, html: outra.html, viewState: outra.vs.valor }); alvo = alvo2; }
        }
        if (!alvo) return { docs: [], total: 0, avisos: ['A ficha não trouxe a lista de documentos.'], mapa: {} };
        const mapa = mapearColunas(alvo.thead);
        const porId = new Map();
        for (const d of alvo.linhas.map(tr => lerLinhaDocumento(tr, mapa)).filter(Boolean)) porId.set(d.idArquivo, d);
        const info = infoPaginacao(ficha.html, alvo, ficha.doc);
        let total = Math.max(info.total, porId.size);
        if (info.paginado && info.total > porId.size) {
            let falhou = false;
            try {
                for (const d of await paginarDocumentos(ficha, alvo, mapa, info)) if (!porId.has(d.idArquivo)) porId.set(d.idArquivo, d);
            } catch (e) {
                if (e instanceof ErroSessao) throw e;
                falhou = true;
                avisos.push(`Não consegui pedir as outras páginas da lista (${e.message}).`);
            }
            if (info.estimado && !falhou) total = porId.size;
            if (porId.size < total) avisos.push(`Lista possivelmente incompleta: ${porId.size} de ${total}${info.estimado ? ' (estimado)' : ''} documentos.`);
        }
        const docs = [...porId.values()].sort(ordenarDocs);
        return { docs, total: Math.max(total, docs.length), avisos, mapa };
    }

    // Documentos visíveis na própria tela (serve de reforço quando o PROAD coletado é o aberto).
    function documentosDaTela() {
        const alvo = localizarTabelaDocumentos(document);
        if (!alvo) return [];
        const mapa = mapearColunas(alvo.thead);
        return alvo.linhas.map(tr => lerLinhaDocumento(tr, mapa)).filter(Boolean);
    }

        // Listas "Estou tratando" e "Alguém de minhas áreas tratando": só a primeira leitura da página (GET), sem postar nada.
        // Lê qualquer tabela cujas linhas tenham o número do PROAD; as colunas vêm pelo cabeçalho (Desde, Nº Processo,
        // Assunto, Resumo, Tratando), com a posição como reserva.
        function lerTabelaTratando(doc) {
            const linhas = [], vistos = new Set();
            for (const tab of doc.querySelectorAll('table')) {
                const ths = [...tab.querySelectorAll('thead th')].map(th => normalizar(th.textContent));
                const col = re => ths.findIndex(t => re.test(t));
                const mapa = { desde: col(/^desde/), proad: col(/processo/), assunto: col(/^assunto/), resumo: col(/^resumo/), tratando: col(/^tratando|respons/) };
                for (const tr of tab.querySelectorAll('tbody > tr')) {
                    const tds = [...tr.children].filter(x => x.tagName === 'TD'); if (tds.length < 3) continue;
                    const tx = tds.map(td => limparTexto(htmlParaTextoSimples(td)).replace(/^(\d{1,3})\.(\d{3})(?=\s*\/\s*\d{4})/, '$1$2'));
                    let iP = mapa.proad >= 0 && tds.length === ths.length ? mapa.proad : tx.findIndex(t => /^\d{1,6}\s*\/\s*\d{4}\b/.test(t));
                    const proad = lerNumeroProad(tx[iP] || ''); if (!proad || vistos.has(proad)) continue;
                    const pega = (k, desl) => tds.length === ths.length && mapa[k] >= 0 ? tx[mapa[k]] : (tx[iP + desl] || '');
                    let desde = pega('desde', -1); if (!/\d{2}\/\d{2}\/\d{4}/.test(desde)) desde = tx.find(t => /^\d{2}\/\d{2}\/\d{4}$/.test(t)) || '';
                    const tratando = pega('tratando', 3);
                    vistos.add(proad);
                    linhas.push({ proad, desde, assunto: pega('assunto', 1), resumo: pega('resumo', 2), tratando: tratando.slice(0, 600),
                        responsavel: (tratando.match(/Respons[aá]vel atual:\s*(.+)$/i) || [])[1] || '' });
                }
            }
            const total = +((limparTexto(doc.body ? doc.body.textContent : '').match(/Total de processos:\s*(\d+)/i) || [])[1] || 0) || linhas.length;
            return { linhas, total };
        }
        function htmlParaTextoSimples(el) { const c = el.cloneNode(true); c.querySelectorAll('script,style,input,button').forEach(x => x.remove()); c.querySelectorAll('br,p,div,li').forEach(x => x.append('\n')); return c.textContent; }
        async function listaTratando(pagina) {
            const r = await buscar(`${ORIGEM_PROAD}/proad/pages/${pagina}`, {}, 'lista de PROADs');
            if (saiuDoProad(r)) throw new ErroSessao();
            if (!r.ok) throw new Error(`lista de PROADs: HTTP ${r.status}`);
            const doc = new DOMParser().parseFromString(r.texto(), 'text/html');
            if (!campoViewState(doc) && pareceLogin(doc)) throw new ErroSessao();
            return lerTabelaTratando(doc);
        }

        return { lerFicha, listarDocumentos, documentosDaTela, listaTratando, lerTabelaTratando };
    })();

    // ---------- Dados do PROAD aberto ----------
    // A lista vem da ficha com a aba de documentos (como no Robô Conta Vinculada), porque a página aberta
    // nem sempre traz a tabela de documentos; os links visíveis na tela ficam como reforço.
    let erroLista = '';
    async function dadosDoProad() {
        const u = new URL(location.href);
        let num = u.searchParams.get('numeroProtocolo'), ano = u.searchParams.get('numeroAno');
        if (!num) { const m = (document.body?.innerText || document.body?.textContent || '').match(/PROAD\s*n\.?\s*(\d+)\s*\/\s*(\d{4})/i); if (m) { num = m[1]; ano = m[2]; } }
        num = num ? String(Number(num)) : num;
        let docs = [];
        if (num && ano) {
            try {
                const ficha = await ListaProad.lerFicha(`${num}/${ano}`), lista = await ListaProad.listarDocumentos(ficha);
                docs = lista.docs.filter(d => /^\d+$/.test(String(d.numero))).map(d => ({ seq: Number(d.numero), nome: limpar(String(d.descricao || '').replace(/^DOCUMENTO\s*-\s*/i, '')), url: `${location.origin}/proad/pages/exibirarquivo?idArquivo=${d.idArquivo}`, data: String(d.data || '').slice(0, 10) }));
                erroLista = docs.length ? '' : (lista.avisos || []).join(' ') || 'a ficha não trouxe a lista de documentos';
            } catch (e) { erroLista = e.message || String(e); }
        }
        if (!docs.length) {
            
            for (const a of document.querySelectorAll('a[href*="exibirarquivo/"]')) {
                const href = a.getAttribute('href') || '';
                let texto = href; try { texto = decodeURIComponent(href); } catch (_) { /* href já sem codificação */ }
                const m = texto.match(/exibirarquivo\/(\d{4})\/(\d+)\/(\d+)\s*-\s*(.+?)\.[A-Za-z0-9]{2,5}\?idArquivo=(\d+)/);
                if (!m || docs.some(d => d.seq === +m[3])) continue;
                // A descrição completa está na linha da tabela; o nome do arquivo no link vem cortado (ex.: "DOF.. Aplicação…", sem "Multa").
                const celulas = [...(a.closest('tr')?.querySelectorAll('td') || [])].map(td => limpar(td.textContent));
                const iSeq = celulas.findIndex(c => c === m[3]);
                const descricao = (iSeq >= 0 && celulas[iSeq + 1] && !/PrimeFaces/.test(celulas[iSeq + 1]) ? celulas[iSeq + 1] : '') || limpar(m[4]);
                const data = celulas.map(c => c.match(/^\d{2}\/\d{2}\/\d{4}/)?.[0]).find(Boolean) || '';
                docs.push({ seq: +m[3], nome: limpar(descricao.replace(/^DOCUMENTO\s*-\s*/i, '')), url: new URL(href, location.href).href, data });
            }
        }
        docs.sort((a, b) => a.seq - b.seq);
        const texto = document.body?.innerText || document.body?.textContent || '';
        const contrato = texto.match(/\b\d{2}SR\d{3}\b/)?.[0] || texto.match(/\b\d{2}-\d{3}-\d{4}\b/)?.[0] || '';
        return { num, ano, docs, contrato, erroLista };
    }
    const acharDoc = (docs, re) => [...docs].reverse().find(d => re.test(d.nome))?.seq ?? '';
    // ---------- Leitura dos documentos do PROAD (pdf.js, só o texto do PDF) ----------
    const textos = new Map();
    function montarLinhas(items) {
        const rows = [];
        for (const it of items) {
            const y = Math.round(it.transform[5]);
            let r = rows.find(x => Math.abs(x.y - y) <= 2);
            if (!r) rows.push(r = { y, its: [] });
            r.its.push(it);
        }
        return rows.sort((a, b) => b.y - a.y).map(r => r.its.sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
    }
    // Leitura igual à do Robô Conta Vinculada: arquivo pelo idArquivo e pdf.js sem eval e sem fontes.
    const leituras = {};
    if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    let informarLeitura = () => {};
    let lerTexto = async (doc, maxPaginas = Infinity) => {
        if (!doc) return '';
        if (textos.has(doc.seq) && (leituras[doc.seq]?.completa || (leituras[doc.seq]?.paginasLidas || 0) >= maxPaginas)) return textos.get(doc.seq);
        let t = '';
        const id = (doc.url.match(/idArquivo=(\d+)/) || [])[1];
        try {
            if (!window.pdfjsLib) throw new Error('o pdf.js não carregou (biblioteca @require)');
            const r = await pedirHttp(id ? `${ORIGEM_PROAD}/proad/pages/exibirarquivo?idArquivo=${id}` : doc.url, {});
            if (!r.ok) throw new Error(`o PROAD respondeu HTTP ${r.status}`);
            const bytes = new Uint8Array(r.buf);
            const inicio = String.fromCharCode(...bytes.slice(0, 1024));
            if (!inicio.includes('%PDF-')) throw new Error(/login|senha|sess/i.test(inicio) ? 'a sessão do PROAD expirou' : 'o PROAD devolveu uma página em vez do PDF');
            const pdf = await pdfjsLib.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
            const partes = [];
            for (let i = 1; i <= Math.min(pdf.numPages, maxPaginas); i++) {
                informarLeitura(doc, i, pdf.numPages);
                partes.push('=== Página ' + i + ' ===\n' + montarLinhas((await (await pdf.getPage(i)).getTextContent()).items));
            }
            t = partes.join('\n');
            leituras[doc.seq] = { ok: true, caracteres: t.length, paginas: pdf.numPages, paginasLidas: partes.length, completa: partes.length === pdf.numPages, ...(t.replace(/\s/g, '').length < 40 ? { aviso: 'PDF sem texto (digitalizado)' } : {}) };
        } catch (e) { leituras[doc.seq] = { ok: false, erro: e.message || String(e) }; t = ''; }
        textos.set(doc.seq, t);
        return t;
    };

    // ---------- Tipo do PROAD e documentos que alimentam a CI ----------
    const UNIDADES = {
        SINPJ: 'Secretaria de Inteligência e Polícia Judicial (SINPJ)', SEML: 'Secretaria de Material e Logística (SEML)', SEJ: 'Secretaria da Escola Judicial (SEJ)',
        SEGPRE: 'Secretaria de Gestão Predial (SEGPRE)', SEGEST: 'Secretaria de Gestão de Serviços e Terceirizados (SEGEST)', DOF: 'Diretoria de Orçamento e Finanças (DOF)',
        SEPEOC: 'Secretaria de Planejamento, Execução Orçamentária e Contabilidade (SEPEOC)', SESA: 'Secretaria de Suporte e Atendimento (SESA)', SENG: 'Secretaria de Engenharia (SENG)', SETIC: 'Secretaria de Tecnologia da Informação e Comunicações (SETIC)',
    };
    const nomeUnidade = sigla => UNIDADES[String(sigla || '').toUpperCase()] || sigla || '';
    function documentosChaveLegado(docs) {
        const valido = d => !/exclus[aã]o/i.test(d.nome);
        // Despacho "DOF. Multa" ainda sem CI da SELD depois dele (o pedido em aberto); se todos já têm, o mais recente.
        const despachos = docs.filter(d => valido(d) && /DOF\.?\s*Multa/i.test(d.nome) && !/Recolher/i.test(d.nome));
        const ciSeld = docs.filter(d => valido(d) && /CI-SELD-\d+|COMUNICA[CÇ][AÃ]O\s+INTERNA\s+N\.\s*SELD/i.test(d.nome));
        const despacho = [...despachos].reverse().find(d => !ciSeld.some(c => c.seq > d.seq)) || despachos[despachos.length - 1];
        const limite = despacho ? despacho.seq : Infinity;
        const decisao = [...docs].reverse().find(d => valido(d) && d.seq <= limite && /^DECIS[AÃ]O\b|Decis[aã]o\s+(da\s+)?DG/i.test(d.nome) && !/presid|retrata|notifica|recurso/i.test(d.nome));
        const demonstrativo = [...docs].reverse().find(d => valido(d) && /DEMONSTRATIVO\s+DE\s+C[AÁ]LCULO/i.test(d.nome));
        const semTramite = d => !/termo|aditiv|notifica|e-mail|of[ií]cio|despacho|DOF|multa|decis|proposi|formul[aá]rio|parecer|demonstrativo/i.test(d.nome);
        const contrato = docs.find(d => valido(d) && semTramite(d) && /^(\d+\s*-\s*)?contrato\b|contrato.*assinad|assinad.*\d{4}/i.test(d.nome)) || docs.find(d => valido(d) && semTramite(d) && /\bcontrato\b/i.test(d.nome));
        const ta = [...docs].reverse().find(d => valido(d) && /termos?\s+aditivos?/i.test(d.nome));
        const ciAnterior = [...docs].reverse().find(d => valido(d) && /CI-SELD-\d+|COMUNICA[CÇ][AÃ]O\s+INTERNA\s+N\.\s*SELD/i.test(d.nome));
        const empenho = docs.find(d => valido(d) && /nota\s+(de\s+)?empenho|\d{4}N?E\d{4,}/i.test(d.nome));
        const proposicao = [...docs].reverse().find(d => valido(d) && d.seq < (decisao?.seq || Infinity) && /proposi[cç][aã]o|promo[cç][aã]o/i.test(d.nome));
        return { despacho, decisao, demonstrativo, contrato, ta, ciAnterior, empenho, proposicao };
    }
    function classificarLegado(docs) {
        const k = documentosChave(docs);
        const nomes = docs.map(d => d.nome).join('\n');
        if (!k.despacho && !(k.decisao && /penalidade|multa/i.test(nomes))) return { tipo: '', motivo: 'não encontrei o despacho "DOF. Multa" nem a decisão de penalidade', k };
        const sldst = /SLDST/i.test(k.demonstrativo?.nome || '') || /PROPOSI[CÇ][AÃ]O\.\d+\.\d{4}|SEGEST\/DIGEST|\b\d{2}SR\d{3}\b/i.test(nomes) && !/SLDC/i.test(k.demonstrativo?.nome || '');
        const motivo = [k.decisao && `decisão da DG (doc. ${k.decisao.seq})`, k.despacho && `despacho da DOF (doc. ${k.despacho.seq})`, k.demonstrativo && `demonstrativo (doc. ${k.demonstrativo.seq})`].filter(Boolean).join(', ');
        return { tipo: sldst ? 'multa_sldst' : 'multa_sldc', motivo, k };
    }

    // ---------- Sugestões tiradas dos documentos ----------
    async function sugerirLegado(p, k) {
        const s = {}, fonte = {};
        const por = (campo, valor, doc, origem) => { if (valor == null || valor === '' || s[campo] != null) return; s[campo] = typeof valor === 'string' ? limpar(valor) : valor; fonte[campo] = origem || (doc ? `doc. ${doc.seq}` : 'PROAD'); };
        // A decisão que vale é a que APLICA a penalidade (uma decisão que indefere prorrogação, por exemplo, não serve).
        const aplica = t => /APLIC(?:O|A|OU)\s+à\s+(?:contratada|empresa)|aplicando\s+à\s+empresa|penalidades?\s+de\s+(?:\(i\)\s*)?multa/i.test(limpar(t));
        const decisoes = p.docs.filter(d => !/exclus[aã]o/i.test(d.nome) && /^DECIS[AÃ]O\b|Decis[aã]o\s+(da\s+)?DG/i.test(d.nome) && !/notifica|recurso/i.test(d.nome) && (!k.despacho || d.seq <= k.despacho.seq)).reverse();
        let decisaoMulta = null;
        for (const d of decisoes) if (aplica(await lerTexto(d))) { decisaoMulta = d; break; }
        if (decisaoMulta) k.decisao = decisaoMulta;
        else { s.__fase = `${k.decisao ? `A decisão da DG encontrada (doc. ${k.decisao.seq}) não aplica multa. ` : 'Não há decisão da DG aplicando multa. '}A CI de cálculo de multa só cabe depois da decisão que aplica a penalidade${k.despacho ? '' : ' e do despacho da DOF pedindo o cálculo'}.`; k.decisao = null; }
        if (!k.despacho) s.__semDespacho = true;
        const [tDec, tDesp, tDem] = await Promise.all([lerTexto(k.decisao), lerTexto(k.despacho), lerTexto(k.demonstrativo)]);
        const dec = limpar(tDec), desp = limpar(tDesp), dem = limpar(tDem);
        // Decisão da Diretoria-Geral
        // "APLICO à contratada [empresa] a(s) penalidade(s) de …" (a empresa pode vir antes: "firmado com a empresa …").
        const apl = dec.match(/APLIC[OA]\s+à\s+contratada\s+(?:(.+?)\s+)?(as?\s+penalidades?\s+de\s+.+?)\.(?=\s+[A-ZÀ-Ú]|\s*$)/);
        if (apl) {
            por('empresa', (apl[1] || dec.match(/firmado\s+com\s+a\s+empresa\s+(.+?(?:Ltda|S\.?A|EIRELI|ME)\.?)/i)?.[1] || '').replace(/[,;]$/, ''), k.decisao);
            por('penalidade', apl[2].replace(/^as?\s+penalidades?\s+de\s+/i, '').replace(/,?\s*equivalente\s+a\s+R\$\s*[\d.,]+\s*\([^)]*\)/i, '').replace(/\s+,/g, ','), k.decisao);
        }
        por('proposicao', dec.match(/Proposi[cç][aã]o\s+n\.?\s*([A-Z]+\/[A-Z]+\/\d+\/\d{4})/i)?.[1], k.decisao);
        por('contrato', (dec.match(/Contrato\s+n[º°.]*\s*(\d{2}SR\d{3}|\d{2}\.?\d{3}[-/]\d{4})/i) || desp.match(/Contrato\s+n[º°.]*\s*(\d{2}SR\d{3}|\d{2}\.?\d{3}[-/]\d{4})/i) || [])[1], k.decisao);
        por('unidadeCiencia', dec.match(/Ap[oó]s,?\s+à\s+([A-Z]{3,7})\s+para\s+cientificar/)?.[1], k.decisao);
        por('assuntoDecisao', dec.match(/Assunto\s*:\s*(.+?)\s*(?:Defesa\s+pr[eé]via\s*)?Decis[aã]o\s*\.?\s*Visto/i)?.[1], k.decisao);
        por('dataDecisao', k.decisao?.data, k.decisao, k.decisao ? `data de juntada do doc. ${k.decisao.seq}` : '');
        // Despacho da DOF
        por('despacho', desp.match(/DESPACHO\s*\/\s*DOF\s*\/\s*(\d+\s*\/\s*\d{4})/i)?.[1]?.replace(/\s/g, ''), k.despacho);
        por('assuntoDespacho', desp.match(/Assunto\s*:\s*(.+?)\s*(?:Considerando|Encaminhe|Trata-se)/i)?.[1], k.despacho);
        if (desp) por('pedidoCredito', /valor\s+retido\s+administrativamente,?\s+garantia\s+ou\s+cr[eé]dito/i.test(desp), k.despacho);
        // Proposição da unidade: quantidade fornecida e dias de atraso, para descrever a base de cálculo.
        const prop = limpar(await lerTexto(k.proposicao, 12));
        const dias = prop.match(/(\d+\s*\([^)]{3,40}\)\s*dias?\s+de\s+atraso)/i)?.[1];
        const qtd = prop.match(/(?:aquisi[cç][aã]o|fornecimento|entrega)\s+de\s+(\d+\s*\([^)]{3,40}\)\s+(?:unidades?|itens|kits?|ve[ií]culos?|pe[cç]as?|caixas?|pacotes?|equipamentos?)(?:\s+(?:de|novos?)\s+[a-zà-ú\- ]{3,40}?)?)(?=\s*(?:[,.;:]|Marca|modelo|,|\s+destinad|\s+decorrente|\s+zero))/i)?.[1];
        if (qtd && dias) por('descricaoBase', `correspondente ao fornecimento de ${qtd.trim()}, cuja entrega ocorreu com ${dias}`, k.proposicao);
        else if (dias) por('descricaoBase', `correspondente ao objeto entregue com ${dias}`, k.proposicao);
        // Cláusula do contrato citada na decisão ("item b.4 da Cláusula Onze"): percentual e base da multa.
        const item = dec.match(/(?:item|al[ií]nea)\s+[“"]?([a-z]\.\d+)[”"]?\s+da\s+Cl[aá]usula/i)?.[1];
        if (item && k.contrato) {
            const cont = limpar(await lerTexto(k.contrato, 40));
            const trecho = cont.match(new RegExp(item.replace('.', '\\.') + '\\)\\s*(.{10,260}?)(?=;\\s*[a-z]\\.\\d+\\)|\\.\\s|$)', 'i'))?.[1] || '';
            const pc = trecho.match(/(\d+(?:,\d+)?\s*%\s*\([^)]{3,40}\))\s+sobre\s+o\s+(valor[^,;]{5,80})/i);
            if (pc) {
                por('percentualPenalidade', `no percentual de ${pc[1]} do ${pc[2].replace(/^valor\s+total\s+d[oa]\s+/i, 'valor do ')}`, k.contrato);
                por('sobreBase', `sobre o ${pc[2]}`, k.contrato);
            }
        }
        // Demonstrativo de cálculo
        por('demonstrativo', dem.match(/DEMONSTRATIVO\s+DE\s+C[AÁ]LCULO\s+N\.?\s*SELD\s*\/\s*\w+\s*\/\s*(\d+\s*\/\s*\d{4})/i)?.[1]?.replace(/\s/g, '') || k.demonstrativo?.nome.match(/SELD-\w+-(\d+)-(\d{4})/)?.slice(1).join('/'), k.demonstrativo);
        por('valorMulta', dem.match(/Total\s+R\$\s*([\d.]+,\d{2})/i)?.[1], k.demonstrativo);
        const linha = dem.match(/R\$\s*([\d.]+,\d{2})\s+([\d,]+)\s*%\s+R\$\s*([\d.]+,\d{2})/);
        if (linha) { por('valorBase', linha[1], k.demonstrativo); por('percentual', linha[2].replace(/,00$/, ''), k.demonstrativo); }
        por('unidadeProponente', (dem.match(/proposi[cç][aã]o\s+da\s+multa\s*:\s*([A-Z]{3,7})/i) || dem.match(/Unidade\s+respons[aá]vel\s+pela\s+([A-Z]{3,7})/) || [])[1], k.demonstrativo);
        por('taOrdinal', dem.match(/(\d+º)\s*Termo(?:\s*Aditivo)?/i)?.[1], k.demonstrativo);
        // Base de cálculo descrita no demonstrativo (nota de empenho, parcela inadimplida, valor do contrato).
        const empenho = dem.match(/(?:Nota\s+de\s+)?Empenho\s+n\.?[\s\S]{0,60}?(\d{1,6}\/20\d{2})/i)?.[1];
        if (/parcela\s+inadimplida/i.test(dem)) { por('descricaoBase', 'correspondente ao valor da parcela inadimplida', k.demonstrativo); por('sobreBase', 'sobre o valor da parcela inadimplida', k.demonstrativo); }
        else if (empenho) { por('descricaoBase', `referente ao valor da nota de empenho ${empenho}`, k.demonstrativo); por('sobreBase', 'sobre o valor total da nota de empenho', k.demonstrativo); }
        else if (/valor\s+(global|total)\s+do\s+contrato/i.test(dem + ' ' + dec)) por('sobreBase', 'sobre o valor total do contrato', k.demonstrativo);
        if (/valor\s+total\s+anual/i.test(dem)) por('baseDescricao', 'valor total anual do contrato atualizado', k.demonstrativo);
        else if (/valor\s+mensal/i.test(dem)) por('baseDescricao', 'valor atualizado', k.demonstrativo);
        if (!s.contrato) por('contrato', dem.match(/Contrato\s*:\s*([\w./-]+)/i)?.[1], k.demonstrativo);
        if (!s.empresa) por('empresa', dem.match(/Contratad[oa](?:\(a\))?\s*:\s*(.+?)\s+(?:PROAD|Multa|b\)|CNPJ)/i)?.[1], k.demonstrativo);
        // Unidade que cientifica a contratada: na falta da frase "Após, à …", a que propôs a multa.
        if (!s.unidadeCiencia) { const nome = dec.match(/Ap[oó]s,?\s+à\s+(.+?)\s+para\s+cientificar/)?.[1] || ''; const sigla = Object.entries(UNIDADES).find(([, n]) => nome && n.toLowerCase().startsWith(nome.toLowerCase().slice(0, 25)))?.[0]; por('unidadeCiencia', sigla || s.unidadeProponente, k.decisao, sigla ? `doc. ${k.decisao.seq}` : fonte.unidadeProponente); }
        // Nome curto da empresa, para o nome do arquivo.
        if (s.empresa) por('empresaCurta', limpar(s.empresa).split(/\s+/).find(w => !/^(a|o|de|da|do|e)$/i.test(w))?.replace(/[^\wÀ-ú]/g, '').toUpperCase(), null, 'nome da empresa');
        if (!s.unidadeProponente) { const ciUnidade = [...p.docs].reverse().find(d => /penalidade|multa/i.test(d.nome) && /\bCI[\s.-]+([A-Z]{3,7})\b/.test(d.nome)); const sig = ciUnidade?.nome.match(/\bCI[\s.-]+([A-Z]{3,7})\b/)?.[1]; if (sig && UNIDADES[sig]) por('unidadeProponente', sig, ciUnidade); }
        // Unidade que recebe a CI
        const unidade = s.unidadeCiencia || s.unidadeProponente;
        if (unidade) { por('destinatario', `À ${nomeUnidade(unidade)}`, null, s.unidadeCiencia ? fonte.unidadeCiencia : fonte.unidadeProponente); }
        // Documentos citados
        for (const [campo, doc] of [['decisao', k.decisao], ['despacho', k.despacho], ['demonstrativo', k.demonstrativo], ['contrato', k.contrato], ['ta', k.ta], ['ciRetificada', k.ciAnterior]]) if (doc) por('doc_' + campo, String(doc.seq), doc);
        // Memória do contrato: o que a última CI deste contrato informou (termo aditivo, objeto, valor-base)
        const mem = (() => { try { return JSON.parse(GM_getValue('ci_contratos', '{}'))[s.contrato] || null; } catch (_) { return null; } })();
        if (mem) for (const [campo, valor] of Object.entries(mem)) por(campo, valor, null, `memória do contrato ${s.contrato}`);
        return { s, fonte };
    }

    // ---------- Aprimoramento de multas v0.4.0 ----------
    // As CIs prontas ficam fora das fontes de cálculo. A emissão a retificar pode
    // ser citada pelo número, sem copiar seus valores ou o crédito nela declarado.
    const MultasCI = (() => {
        const norm = t => limpar(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const nome = d => norm(d?.nome);
        const dinheiro = '(\\d{1,3}(?:\\.\\d{3})*,\\d{2}|\\d+,\\d{2})';
        const moeda = v => v == null ? '' : reais(v);
        const unico = xs => [...new Set(xs)];
        const ciSeld = d => /(?:\bci[\s./_-]*seld\b|comunicacao\s+interna\s+(?:n[ºo.]?\s*)?seld\s*[/.-])/i.test(nome(d));
        const excluido = d => /exclusao|excluido/.test(nome(d));
        const validos = docs => {
            const excluidos = new Set();
            for (const d of docs) {
                const m = nome(d).match(/exclusao\s*:?\s*documento\s+(\d+)/);
                if (m) excluidos.add(Number(m[1]));
            }
            return docs.filter(d => !excluido(d) && !excluidos.has(Number(d.seq))).sort((a, b) => a.seq - b.seq);
        };
        const ehDespacho = d => /\bdespacho\b/.test(nome(d)) && /multa|penalidade/.test(nome(d));
        const ehRecolhimento = d => /recolh|cobranca|para pagar/.test(nome(d));
        const ehDecisao = d => /^decisao\b|decisao\s+(?:da\s+)?dg/.test(nome(d)) && !/recurso|presid|retrata|notifica/.test(nome(d));
        function chaves(docs) {
            const ds = validos(docs), despachos = ds.filter(d => ehDespacho(d) && !ehRecolhimento(d));
            const despacho = despachos.at(-1);
            // O demonstrativo é posterior ao pedido de cálculo, mas não pertence
            // a um novo pedido que eventualmente venha depois dele.
            const demos = ds.filter(d => /demonstrativo\s+de\s+calculo/.test(nome(d)));
            const demonstrativo = demos.filter(d => !despacho || d.seq >= despacho.seq).at(-1) || demos.at(-1);
            const teto = despacho?.seq || demonstrativo?.seq || Infinity;
            const decisao = ds.filter(d => ehDecisao(d) && d.seq <= teto).at(-1);
            const comuns = ds.filter(d => !ciSeld(d));
            const contrato = comuns.filter(d => !/aditiv|apostil|propos|decis|parecer|despacho|notifica|email|e-mail/.test(nome(d))
                && /^(?:contrato\b|\d+\s*-\s*contrato\b)|contrato.*(?:assinad|epAD)/i.test(d.nome)).at(-1)
                || comuns.find(d => /^contrato\b/.test(nome(d)));
            const ta = comuns.filter(d => /termos?\s+aditivos?/.test(nome(d))).at(-1);
            const ciAnterior = ds.filter(ciSeld).at(-1);
            const empenho = comuns.find(d => /nota\s+(?:de\s+)?empenho|\d{4}ne\d{4,}/.test(nome(d)));
            const proposicao = comuns.filter(d => d.seq < (decisao?.seq || Infinity) && /proposicao|promocao|aplicacao\s+de\s+penalidade/.test(nome(d))).at(-1);
            const parecer = comuns.filter(d => d.seq < (decisao?.seq || Infinity) && /parecer/.test(nome(d))).at(-1);
            return { despacho, decisao, demonstrativo, contrato, ta, ciAnterior, empenho, proposicao, parecer };
        }
        function limiteAutomatico(docs) {
            const ds = validos(docs), demo = ds.filter(d => /demonstrativo\s+de\s+calculo/.test(nome(d))).at(-1);
            const resposta = demo && ds.find(d => d.seq > demo.seq && ciSeld(d));
            return resposta ? resposta.seq - 1 : Infinity;
        }
        function totalExplicito(t) {
            const grupos = [
                new RegExp('(?:^|\\n)\\s*Total\\s+Geral\\s+R\\$\\s*' + dinheiro, 'gim'),
                new RegExp('(?:^|\\n)\\s*Total\\s+R\\$\\s*' + dinheiro, 'gim'),
                new RegExp('TOTAL\\s+DA\\s+MULTA\\s+R\\$\\s*' + dinheiro, 'gim')
            ];
            for (const re of grupos) {
                const valores = unico([...t.matchAll(re)].map(m => centavos(m[1])));
                if (valores.length === 1) return { valor: valores[0] };
                if (valores.length > 1) return { conflito: valores };
            }
            return {};
        }
        function demonstrativo(t) {
            const linhas = t.split(/===\s*P[aá]gina\s+3\s*===/i)[0].replace(/\r/g, '').split('\n');
            // O quadro principal antecede os parâmetros e cláusulas do contrato.
            const resumo = t.split(/===\s*P[aá]gina\s+3\s*===/i)[0];
            const quadro = resumo.split(/Par[aâ]metros\s*(?:utilizados)?\s*:/i)[0];
            const re = new RegExp('R\\$\\s*' + dinheiro + '\\s+([\\d.,]+)\\s*%\\s+R\\$\\s*' + dinheiro, 'g');
            let itens = [...quadro.matchAll(re)].map(m => ({ base: centavos(m[1]), percentual: m[2], valor: centavos(m[3]) }));
            const total = totalExplicito(resumo);
            // Um demonstrativo com resumo em duas páginas pode trazer o total
            // geral apenas na segunda, seguido de centenas de linhas de detalhe.
            if (!itens.length || itens.reduce((a, x) => a + x.valor, 0) !== total.valor) {
                const subtotais = [];
                const sr = new RegExp('^\\s*Sub[\\s-]*total\\s+R\\$\\s*' + dinheiro + '\\s+R\\$\\s*' + dinheiro, 'im');
                for (const l of linhas) {
                    const m = l.match(sr);
                    if (m) subtotais.push({ base: centavos(m[1]), valor: centavos(m[2]), percentual: '' });
                }
                if (subtotais.length > 1 && subtotais.reduce((a, x) => a + x.valor, 0) === total.valor) itens = subtotais;
            }
            const comparacoes = itens.map(x => {
                const p = Number(String(x.percentual).replace(',', '.'));
                return { ...x, calculado: x.percentual ? Math.round(x.base * p / 100) : null };
            });
            return { total: total.valor ?? null, conflito: total.conflito, itens: comparacoes,
                soma: itens.reduce((a, x) => a + x.valor, 0), detalhado: itens.length > 1 || !itens.length };
        }
        function decisao(t) {
            const limpo = limpar(t);
            const trecho = limpo.match(/APLICO\s+(?:à\s+(?:contratada|empresa)|ao\s+contratado)\s+([\s\S]+?)(?=\s+À\s+Diretoria|\s+À\s+DOF|\s+Belo\s+Horizonte|$)/i)?.[1] || '';
            const empresa = trecho.match(/^(.+?)(?=\s+(?:a\s+penalidade|as\s+penalidades|as\s+seguintes\s+penalidades)|\s*,?\s*em\s+raz[aã]o)/i)?.[1]?.replace(/\s+[,;]$/, '').trim();
            let pen = trecho.replace(/^.*?(?=(?:\([ivx]+\)\s*)?multa\b)/i, '');
            if (!/^(?:\([ivx]+\)\s*)?multa\b/i.test(pen)) pen = '';
            const partes = pen.split(/\s*;\s*(?:e\s+(?:de\s+)?)?(?=\([ivx]+\))/i).filter(x => /\bmulta\b/i.test(x) && !/^\([ivx]+\)\s*(?:advert[eê]ncia|suspens[aã]o)/i.test(x));
            pen = partes.map(x => x.replace(/^\([ivx]+\)\s*/i, '').replace(/[.;,]$/, '')).join('; e ');
            pen = pen.replace(/;\s*e\s+de\s+\([ivx]+\)\s*suspens[aã]o[\s\S]*$/i, '');
            // Referências da decisão continuam como citação textual, sem trocar
            // um documento externo pelo documento de mesmo número deste PROAD.
            return { empresa, penalidade: pen, aplicou: !!trecho };
        }
        function ta(t, ordinal) {
            const paginas = t.split(/===\s*P[aá]gina\s+(\d+)\s*===/i);
            const ordinais = { '11': 'DÉCIMO PRIMEIRO', '10': 'DÉCIMO', '9': 'NONO', '8': 'OITAVO', '7': 'SÉTIMO', '6': 'SEXTO' };
            const n = String(ordinal || '').replace(/\D/g, ''), titulo = ordinais[n];
            const reTitulo = titulo ? new RegExp(titulo.replace(/É/g, '[ÉE]').split(' ').join('\\s+') + '\\s+TERMO\\s+ADITIVO', 'i') : null;
            let inicio = reTitulo ? (t.match(reTitulo)?.index ?? -1) : -1;
            let segmento = inicio >= 0 ? t.slice(inicio, inicio + 19000) : t;
            const proximo = segmento.slice(60).match(/\n(?:D[ÉE]CIMO|VIG[ÉE]SIMO|PRIMEIRO|SEGUNDO|TERCEIRO|QUARTO|QUINTO|SEXTO|S[ÉE]TIMO|OITAVO|NONO)[A-ZÁÉÍÓÚÃÕÇ\s]{0,35}\sTERMO\sADITIVO/);
            if (proximo) segmento = segmento.slice(0, proximo.index + 60);
            const codigo = segmento.match(/\b\d{2}TA\d{3}\b/)?.[0] || '';
            const datas = [...segmento.matchAll(/(?:(?:Date|Dados):\s*(\d{4})[.-](\d{2})[.-](\d{2})|Data:\s*(\d{2})\/(\d{2})\/(\d{4})|(\d{2})\/(\d{2})\/(\d{4})\s+\d{2}:\d{2})/g)]
                .map(m => m[1] ? m[3] + '/' + m[2] + '/' + m[1] : m[4] ? m[4] + '/' + m[5] + '/' + m[6] : m[7] + '/' + m[8] + '/' + m[9]);
            const ds = unico(datas), data = ds.length === 1 ? ds[0] : '';
            let paginasDoTermo = '';
            if (inicio >= 0) {
                const antes = t.slice(0, inicio), ult = [...antes.matchAll(/===\s*P[aá]gina\s+(\d+)\s*===/gi)].at(-1);
                if (ult) paginasDoTermo = ult[1];
            }
            return { codigo, data, paginas: paginasDoTermo };
        }
        function referenciasExternas(t, p) {
            const r = t.match(/Contrato[\s\S]{0,100}?\(PROAD\s*n[ºo.]?\s*([\d.]+)\s*\/\s*(\d{4})\s*-\s*doc\.\s*(\d+)/i);
            return r ? { texto: Number(r[1].replace(/\./g, '')) + '-' + r[2] + '-' + r[3], url: '' } : null;
        }
        function validar(v, refs, m) {
            const erros = [];
            const req = (k, r) => { if (!limpar(v[k])) erros.push(r); };
            req('empresa', 'empresa'); req('penalidade', 'penalidade aplicada'); req('despacho', 'número do despacho da DOF');
            req('demonstrativo', 'número do demonstrativo'); req('valorMulta', 'valor total da multa');
            if (m === 'multa_sldst') req('proposicao', 'número da proposição');
            if (v.modoCredito === 'credito' || v.modoCredito === 'retificacao') {
                req('objeto', 'serviço a que se refere o crédito'); req('periodoCredito', 'competência do crédito');
                if (v.modoCredito === 'retificacao') {
                    req('ciRetificada', 'número da CI retificada');
                    if (!refs.ciRetificada?.texto) erros.push('documento da CI retificada');
                }
            }
            if (v.modoCredito === 'sem' && (v.retencao === 'glosa' || v.garantiaSituacao === 'ha' || v.creditoFuturo === 'ha'))
                erros.push('a opção de ausência de retenção, garantia e crédito contradiz os campos preenchidos');
            if (v.__divergenciaDecisao) req('consideracoes', 'esclarecimento da diferença entre decisão e demonstrativo');
            const total = centavos(v.valorMulta);
            if (v.valorMulta && (total == null || total <= 0)) erros.push('valor da multa válido');
            if (v.calculoDetalhado) req('memoriaCalculo', 'detalhamento das parcelas');
            else {
                req('valorBase', 'valor da base'); req('percentual', 'percentual aplicado');
                const base = centavos(v.valorBase), pct = Number(String(v.percentual).replace(',', '.'));
                if (base != null && Number.isFinite(pct) && total != null && Math.abs(Math.round(base * pct / 100) - total) > 1)
                    erros.push('conferir base × percentual: o resultado difere da multa informada');
            }
            if (v.percentualDiario && v.diasAtraso && !v.calculoDetalhado) {
                const diario = Number(String(v.percentualDiario).replace(',', '.')), dias = Number(v.diasAtraso);
                const acumulado = Number(String(v.percentual).replace(',', '.'));
                if (!Number.isFinite(diario) || !Number.isInteger(dias) || dias < 1 || Math.abs(diario * dias - acumulado) > 0.005)
                    erros.push('conferir percentual diário × dias de atraso');
            }
            for (const [k, rotulo] of [['decisao', 'documento da decisão'], ['despacho', 'documento do despacho'], ['demonstrativo', 'documento do demonstrativo']])
                if (!refs[k]?.texto) erros.push(rotulo);
            if (v.retencao === 'glosa' && !v.notaFiscal && !v.documentoFiscal) erros.push('nota fiscal ou documento da retenção');
            if (v.garantiaSituacao === 'ha' && !v.garantiaDescricao) erros.push('descrição da garantia');
            return unico(erros);
        }
        return { norm, validos, ciSeld, ehDespacho, ehDecisao, ehRecolhimento, chaves, limiteAutomatico,
            demonstrativo, decisao, ta, referenciasExternas, validar, moeda };
    })();

    // ---------- Modelo: CI de apuração retroativa (repactuação, revisão e reajuste — SRCT) ----------
    // Usado no PROAD da apuração, depois de juntar a correspondência eletrônica, as Planilhas Demonstrativas e o
    // DEMONSTRATIVO DE CÁLCULO N. SELD/SRCT (gerados pelo robô Dif Repac). A decisão, o parecer e o termo aditivo
    // vêm do PROAD da repactuação, lido aqui mesmo pelo número citado na solicitação (CIs 272 e 561).
    const Retroativa = (() => {
        const norm = t => limpar(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        const nome = d => norm(d?.nome);
        const dinheiro = /R\$\s*(-?\d{1,3}(?:\.\d{3})*,\d{2}|-?\d+,\d{2})/g;
        const ehDemonstrativo = d => /demonstrativo\s+de\s+calculo/.test(nome(d)) && /srct/.test(nome(d));
        const ehPlanilhas = d => /planilhas?\s+demonstrativas?/.test(nome(d));
        const ehCorrespondencia = d => /correspondencia\s+eletronica/.test(nome(d)) && /seld/.test(nome(d));
        const ehDecisao = d => /^decisao\b/.test(nome(d)) && !/certidao|recurso|retifica/.test(nome(d));
        const ehParecer = d => /^parecer\b/.test(nome(d));
        const ehTermo = d => /termos?\s+aditivos?|\b\d{1,2}\s*[ºo°]\s*ta\b/.test(nome(d)) && !/minuta|e-?mail|certid|despacho|analise|aprova|registro|pncp|publica|extrato|solicita|comunicacao/.test(nome(d));
        const ORD = { primeiro: 1, segundo: 2, terceiro: 3, quarto: 4, quinto: 5, sexto: 6, setimo: 7, oitavo: 8, nono: 9 };
        const DEZ = { decimo: 10, vigesimo: 20, trigesimo: 30, quadragesimo: 40 };
        const validosDe = docs => {
            const fora = new Set(docs.map(d => nome(d).match(/exclusao\s*:?\s*documento\s+(\d+)/)?.[1]).filter(Boolean).map(Number));
            return docs.filter(d => !/exclusao|excluido/.test(nome(d)) && !fora.has(Number(d.numero ?? d.seq)));
        };
        // Documentos deste PROAD que alimentam a CI.
        function chaves(docs) {
            const ds = MultasCI.validos(docs);
            const demonstrativo = ds.filter(ehDemonstrativo).at(-1);
            const antes = d => !demonstrativo || d.seq <= demonstrativo.seq + 3;
            return {
                demonstrativo,
                planilhas: ds.filter(d => ehPlanilhas(d) && antes(d)).at(-1),
                correspondencia: ds.filter(d => ehCorrespondencia(d) && antes(d)).at(-1),
                solicitacao: ds.find(d => /solicita/.test(nome(d))) || ds[0],
                ciAnterior: ds.filter(d => MultasCI.ciSeld(d) && (!demonstrativo || d.seq > demonstrativo.seq)).at(0),
                __retroativa: true,
            };
        }
        const compacto = s => String(s || '').replace(/(\d)\s+(?=\d)/g, '$1').replace(/\s*\/\s*/g, '/');
        const ultimoValor = l => { const v = [...l.matchAll(dinheiro)].map(m => centavos(m[1])); return v.length ? v.at(-1) : null; };
        function demonstrativo(t) {
            const p1 = String(t || '').split(/===\s*P[aá]gina\s+2\s*===/i)[0];
            const linhas = p1.split('\n').map(limpar).filter(Boolean);
            const achar = re => { for (const l of linhas) { const m = l.match(re); if (m) return limpar(m[1]); } return ''; };
            const id = compacto(p1).match(/DEMONSTRATIVO\s+DE\s+C[AÁ]LCULO\s+N[ºo°.]*\s*SELD\/SRCT\/(\d{1,4})\/(\d{4})/i);
            const per = compacto(achar(/Per[ií]odo(?:\s+de)?\s+Refer[eê]ncia\s*:\s*(.+)$/i)).match(/(\d{2}\/\d{2}\/\d{4})\s*a\s*(\d{2}\/\d{2}\/\d{4})/);
            const totais = linhas.filter(l => /^(?:\d+\s+)?Total\b/i.test(l) && ultimoValor(l) != null);
            const geral = totais.filter(l => /Total\s+Geral/i.test(l)).at(-1);
            let total = null;
            if (geral) total = ultimoValor(geral);
            else if (totais.length === 1) total = ultimoValor(totais[0]);
            else if (totais.length) total = totais.filter(l => /Total\s+(Capital|Interior)/i.test(l)).reduce((a, l) => a + ultimoValor(l), 0) || ultimoValor(totais.at(-1));
            return {
                numero: id ? id[1] + '/' + id[2] : '', contrato: achar(/^Contrato\s*:\s*(.+)$/i), contratada: achar(/^Contratada\s*:\s*(.+)$/i),
                proad: lerNumeroProadTexto(achar(/^PROAD\s*:\s*(.+)$/i)), periodo: per ? per[1] + ' a ' + per[2] : '', total,
            };
        }
        const lerNumeroProadTexto = s => { const m = compacto(s).replace(/(\d)\.(\d{3})/g, '$1$2').match(/(\d{1,6})\/(20\d{2})/); return m ? Number(m[1]) + '/' + m[2] : ''; };
        // PROADs citados na solicitação ("21º TA (PROAD 2223/2026) e do 22º (PROAD 9393/2026)").
        function proadsCitados(texto, proprio) {
            const t = limpar(texto), achados = [];
            for (const m of t.matchAll(/PROAD\s*(?:n[ºo°.]*\s*)?(\d{1,3}(?:\.\d{3})+|\d{1,6})\s*[/_-]\s*(20\d{2})/gi)) {
                const numero = Number(m[1].replace(/\./g, '')) + '/' + m[2];
                if (numero === proprio || achados.some(a => a.numero === numero)) continue;
                const antes = t.slice(Math.max(0, m.index - 45), m.index), ord = [...antes.matchAll(/(\d{1,2})\s*[ºo°]/g)].at(-1)?.[1];
                achados.push({ numero, ordinal: ord ? ord + 'º' : '' });
            }
            return achados;
        }
        function ordinalDoTermo(t) {
            const s = norm(t).slice(0, 3000);
            const dig = s.match(/(\d{1,2})\s*[ºo°]\s*termo\s+aditivo/);
            if (dig) return dig[1] + 'º';
            const m = s.match(/\b(?:(decimo|vigesimo|trigesimo|quadragesimo)\s+)?(primeiro|segundo|terceiro|quarto|quinto|sexto|setimo|oitavo|nono)?\s*termo\s+aditivo/);
            if (m && (m[1] || m[2])) return ((DEZ[m[1]] || 0) + (ORD[m[2]] || 0)) + 'º';
            return '';
        }
        function numeroDoTermo(t, nomeDoc) {
            const s = limpar(t).slice(0, 3000);
            const codigo = s.match(/\b\d{2}TA\d{3}\b/)?.[0] || String(nomeDoc || '').match(/\b\d{2}TA\d{3}\b/)?.[0];
            if (codigo) return codigo;
            const n = s.match(/TERMO\s+ADITIVO\s+N[ºo°.]*\s*([\d.\s-]{3,12})\s*\/\s*(20\d{2})/i);
            if (n) return n[1].replace(/[\s.-]/g, '') + '/' + n[2];
            const nn = String(nomeDoc || '').match(/termo\s+aditivo\s+(\d{3,6})\s*[-/]\s*(20\d{2})/i);
            return nn ? nn[1] + '/' + nn[2] : '';
        }
        // "AUTORIZO a repactuação e a revisão do Contrato" → assunto e texto do corpo.
        function alteracoes(textos) {
            const itens = [];
            for (const t of textos) {
                const m = limpar(t).match(/AUTORIZ[OA]\w*\s+((?:[ao]s?\s+)?(?:repactua|revis|reajust|reequil)[\s\S]{0,120}?)\s+(?:do|dos)\s+Contratos?\b/i);
                if (!m) continue;
                const n = norm(m[1]);
                for (const [re, rot, art, ass] of [[/repactua/, 'repactuação', 'a', 'Repactuação'], [/revis/, 'revisão', 'a', 'Revisão'], [/reajust/, 'reajuste', 'o', 'Reajuste'], [/reequil/, 'reequilíbrio econômico-financeiro', 'o', 'Reequilíbrio Econômico-Financeiro']])
                    if (re.test(n) && !itens.some(x => x.rot === rot)) itens.push({ rot, art, ass });
            }
            if (!itens.length) return null;
            const lista = itens.map(x => x.rot), juntar = l => l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
            return { assunto: juntar(itens.map(x => x.ass)) + ' Contratual', corpo: itens[0].art + ' ' + juntar(lista), plural: itens.length > 1 };
        }
        function empresaDaDecisao(t) {
            const m = limpar(t).match(/firmad[oa]\s+com\s+a\s+(?:sociedade\s+)?(?:empres[aá]ria|empresa)\s+(.{3,120}?(?:Ltda|LTDA|S\.\s?A|S\/A|EIRELI|Eireli|EPP|ME)\.?)(?=\s*[,.;]|\s+[A-ZÀ-Ú]|$)/);
            if (!m) return '';
            const e = m[1].replace(/\s+([.,])/g, '$1').replace(/\s*\.$/, '');
            return e + '.';
        }
        // Lê um PROAD candidato e confere: decisão que autoriza a alteração, parecer (o citado na decisão ou o anterior a ela)
        // e termo aditivo assinado do ordinal esperado. ok = a decisão ou o termo citam o contrato da Dif/demonstrativo.
        const soAlnum = x => norm(x).replace(/[^a-z0-9]/g, '');
        async function lerOrigem(numero, pendencias, opcoes = {}) {
            const [n, a] = numero.split('/');
            let lista;
            try { const ficha = await ListaProad.lerFicha(numero); lista = await ListaProad.listarDocumentos(ficha); }
            catch (e) { pendencias.push('Não consegui abrir o PROAD ' + numero + ': ' + (e.message || e) + '.'); return null; }
            const docs = validosDe(lista.docs.filter(d => /^\d+$/.test(String(d.numero))).map(d => ({
                seq: n + '-' + a + '-' + Number(d.numero), numero: Number(d.numero), proad: numero,
                nome: limpar(String(d.descricao || '').replace(/^DOCUMENTO\s*-\s*/i, '')), data: String(d.data || '').slice(0, 10),
                url: ORIGEM_PROAD + '/proad/pages/exibirarquivo?idArquivo=' + d.idArquivo,
            }))).sort((x, y) => x.numero - y.numero);
            const res = { numero, docs, textos: {} };
            const ler = async (d, pags) => { if (res.textos[d.seq] != null) return res.textos[d.seq]; const t = await lerTexto(d, pags); res.textos[d.seq] = t; return t; };
            const contrato = soAlnum(opcoes.contrato || ''), citaContrato = t => !!contrato && soAlnum(t).includes(contrato);
            const ordinais = (opcoes.ordinais || []).map(x => parseInt(x, 10)).filter(Boolean);
            const decisoes = docs.filter(ehDecisao);
            for (const d of decisoes) await ler(d, 3);
            const autoriza = decisoes.filter(d => /AUTORIZ[OA]\w*\s+(?:[ao]s?\s+)?(?:repactua|revis|reajust|reequil)/i.test(limpar(res.textos[d.seq])));
            res.decisao = [...autoriza].reverse().find(d => citaContrato(res.textos[d.seq])) || autoriza.at(-1) || null;
            if (!res.decisao) { pendencias.push('PROAD ' + numero + ': não há decisão que autorize repactuação, revisão ou reajuste.'); return res; }
            const tDec = limpar(res.textos[res.decisao.seq]);
            // parecer: o citado na decisão ("parecer … (doc. 62)") ou o último antes dela
            const citado = tDec.match(/parecer[^.;]{0,200}?\(\s*docs?\.\s*(\d+)/i)?.[1];
            res.parecer = (citado && docs.find(d => d.numero === Number(citado))) || docs.filter(d => ehParecer(d) && d.numero < res.decisao.numero).at(-1) || null;
            if (!res.parecer) pendencias.push('PROAD ' + numero + ': não achei o parecer jurídico da decisão (doc. ' + res.decisao.numero + ').');
            // termo aditivo assinado depois da decisão, do ordinal esperado
            const termos = docs.filter(ehTermo), depois = termos.filter(d => d.numero > res.decisao.numero);
            const cands = [...(depois.length ? depois : termos)].reverse().sort((x, y) => (/assinad/.test(nome(y)) ? 1 : 0) - (/assinad/.test(nome(x)) ? 1 : 0));
            for (const d of cands) {
                let ord = ordinalDoTermo(d.nome);
                const t = await ler(d, 2);
                if (!ord) ord = ordinalDoTermo(t);
                if (ordinais.length && !ordinais.includes(parseInt(ord, 10))) continue;
                res.termo = d; res.ordinal = ord; res.numeroTa = numeroDoTermo(t, d.nome); res.termoCitaContrato = citaContrato(t); break;
            }
            if (!res.termo) pendencias.push('PROAD ' + numero + ': não achei o ' + (ordinais.length ? ordinais.map(o => o + 'º').join(' ou ') + ' ' : '') + 'termo aditivo assinado.');
            else if (!res.numeroTa) pendencias.push('PROAD ' + numero + ': conferir o número do termo aditivo (doc. ' + res.termo.numero + ').');
            res.ok = !contrato || citaContrato(tDec) || !!res.termoCitaContrato;
            if (!res.ok) pendencias.push('PROAD ' + numero + ': a decisão e o termo aditivo não citam o contrato ' + opcoes.contrato + '.');
            return res;
        }
        async function sugerir(p, k) {
            const s = {}, fonte = {}, pendencias = [], links = {}, lidos = [];
            const por = (campo, valor, origem) => { if (valor == null || valor === '') return; s[campo] = valor; fonte[campo] = origem; };
            const proprio = p.num + '/' + p.ano;
            // 0. qual demonstrativo é o da apuração: o número informado (Dif Repac) ou o último com assunto de apuração retroativa.
            // Um PROAD pode ter demonstrativos SRCT de outro assunto (impacto orçamentário, planilha de repactuação).
            const cands = MultasCI.validos(p.docs).filter(ehDemonstrativo).reverse();
            const numDoNome = d => { const m = compacto(d.nome).match(/SRCT\D{0,3}(\d{1,4})/i); return m ? Number(m[1]) : null; };
            if (p.demonstrativoEsperado) {
                const nE = Number(String(p.demonstrativoEsperado).split('/')[0]);
                k.demonstrativo = cands.find(d => numDoNome(d) === nE) || null;
            } else if (cands.length) {
                let achou = null;
                for (const d of cands.slice(0, 4)) { const t = await lerTexto(d, 1); if (/Assunto\s*:[^\n]*(retroativ|apura[cç][aã]o)/i.test(t)) { achou = d; break; } }
                if (!achou) pendencias.push('Os demonstrativos SRCT deste PROAD (doc. ' + cands.map(d => d.seq).join(', ') + ') não são de apuração retroativa.');
                k.demonstrativo = achou;
            }
            {
                const ds = MultasCI.validos(p.docs), antes = d => !k.demonstrativo || d.seq <= k.demonstrativo.seq + 3;
                k.planilhas = ds.filter(d => ehPlanilhas(d) && antes(d)).at(-1);
                k.correspondencia = ds.filter(d => ehCorrespondencia(d) && antes(d)).at(-1);
                k.ciAnterior = k.demonstrativo ? ds.find(d => MultasCI.ciSeld(d) && d.seq > k.demonstrativo.seq) : null;
            }
            // 1. demonstrativo deste PROAD (só a 1ª página: o resumo do período)
            if (k.demonstrativo) {
                const t = await lerTexto(k.demonstrativo, 1); lidos.push(k.demonstrativo.seq);
                const dm = demonstrativo(t), o = 'doc. ' + k.demonstrativo.seq;
                por('demonstrativo', dm.numero || (nome(k.demonstrativo).match(/srct\D*(\d{1,4})\D+(20\d{2})/) || []).slice(1).join('/'), o);
                por('contrato', dm.contrato, o); por('empresa', dm.contratada, o); por('periodo', dm.periodo, o);
                if (dm.total != null) por('valor', reais(dm.total), o); else pendencias.push('Não achei o total no demonstrativo (doc. ' + k.demonstrativo.seq + ').');
                if (dm.proad && dm.proad !== proprio) pendencias.push('O demonstrativo cita o PROAD ' + dm.proad + ', e este é o ' + proprio + '. Conferir.');
                if (!dm.periodo) pendencias.push('Não achei o período de referência no demonstrativo.');
                por('doc_demonstrativo', String(k.demonstrativo.seq), o);
            } else pendencias.push('Não achei o DEMONSTRATIVO DE CÁLCULO N. SELD/SRCT neste PROAD. Junte o demonstrativo antes de gerar a CI.');
            if (k.planilhas) por('doc_planilhas', String(k.planilhas.seq), 'doc. ' + k.planilhas.seq);
            else pendencias.push('Não achei as Planilhas Demonstrativas da Memória de Cálculo neste PROAD.');
            if (k.correspondencia) {
                const m = compacto(k.correspondencia.nome).match(/SELD[\s/._-]*(\d{1,4})[\s/._-]+(20\d{2})/i);
                if (m) por('correspondencia', m[1].padStart(3, '0') + '/' + m[2], 'título do doc. ' + k.correspondencia.seq);
                por('doc_correspondencia', String(k.correspondencia.seq), 'doc. ' + k.correspondencia.seq);
            } else pendencias.push('Não achei a CORRESPONDÊNCIA ELETRÔNICA N. SELD neste PROAD.');
            // 2. PROAD(s) da repactuação, nesta ordem: os informados (planilha de custos dos TAs, na Dif Repac, ou o campo do
            //    formulário), os citados na solicitação e este mesmo PROAD. Cada um só entra se passar na conferência.
            const opcoesOrigem = { contrato: s.contrato || p.contrato || '', ordinais: p.ordinaisEsperados || [] };
            const aceitos = [], motivos = [], tentados = new Set();
            const tentar = async (lista, fonte) => {
                for (const o of lista) {
                    if (tentados.has(o.numero)) continue; tentados.add(o.numero);
                    const pend = [], r = await lerOrigem(o.numero, pend, opcoesOrigem);
                    if (r && r.decisao && r.ok && (r.termo || !opcoesOrigem.ordinais.length)) { aceitos.push({ ...o, r, fonte: o.fonte || fonte }); pendencias.push(...pend); } else motivos.push(...pend);
                }
            };
            await tentar((p.origensInformadas || []).map(numero => ({ numero, ordinal: '' })), p.fonteOrigens || 'informado');
            if (!aceitos.length) {
                const citadas = [];
                const fontes = [k.solicitacao, ...MultasCI.validos(p.docs).filter(d => !MultasCI.ciSeld(d) && d !== k.solicitacao && d.seq < (k.demonstrativo?.seq || Infinity) && /solicita|segest|digest|apura|retroativ|dif/.test(nome(d)) && !ehDemonstrativo(d) && !ehPlanilhas(d) && !ehCorrespondencia(d)).slice(0, 4)].filter(Boolean);
                for (const d of fontes) {
                    const t = await lerTexto(d, 2); lidos.push(d.seq);
                    for (const o of proadsCitados(t, proprio)) if (!citadas.some(x => x.numero === o.numero)) citadas.push({ ...o, fonte: 'citado no doc. ' + d.seq });
                    if (citadas.length) break;
                }
                await tentar(citadas, 'solicitação');
            }
            if (!aceitos.length) await tentar([{ numero: proprio, ordinal: '', fonte: 'este PROAD' }], 'este PROAD');
            if (aceitos.length && motivos.length) pendencias.push('Descartado na conferência: ' + [...new Set(motivos)].join(' '));
            if (!aceitos.length) pendencias.push('Não achei a decisão da repactuação' + (motivos.length ? ' (' + [...new Set(motivos)].join(' ') + ')' : '') + '. Informe o PROAD da repactuação e busque de novo.');
            // 3. decisão, parecer e termo de cada PROAD aceito
            const decs = [], pars = [], termos = [], textosDec = [];
            for (const o of aceitos) {
                const r = o.r, ref = d => { links[d.seq] = d.url; return d.seq; };
                decs.push(ref(r.decisao)); textosDec.push(r.textos[r.decisao.seq] || '');
                if (r.parecer) pars.push(ref(r.parecer));
                if (r.termo) termos.push({ ordinal: r.ordinal || o.ordinal || '', numero: r.numeroTa || '', doc: ref(r.termo) });
                if (r.termo && !r.ordinal && !o.ordinal) pendencias.push('PROAD ' + o.numero + ': conferir o ordinal do termo aditivo.');
            }
            if (aceitos.length) por('proadsOrigem', aceitos.map(o => o.numero).join(', '), aceitos[0].fonte);
            por('decisoes', decs.join(', '), 'PROAD da repactuação (conferido)'); por('pareceres', pars.join(', '), 'PROAD da repactuação');
            s.__termos = termos; if (termos.length) fonte.termos = 'PROAD da repactuação (conferido)';
            const alt = alteracoes(textosDec);
            if (alt) { por('alteracao', alt.assunto, 'decisão'); por('alteracaoCorpo', alt.corpo, 'decisão'); }
            const emp = textosDec.map(empresaDaDecisao).find(Boolean);
            if (emp) por('empresa', emp, 'decisão');
            else if (s.empresa && !/ltda|s\.?\/?a\b|eireli/i.test(s.empresa)) pendencias.push('Conferir a razão social da empresa (o demonstrativo traz "' + s.empresa + '").');
            if (s.empresa) por('nomeCurto', limpar(s.empresa.replace(/\b(Ltda|S\.?\/?A|EIRELI|EPP|ME)\b\.?/gi, '')).split(/\s+/).slice(0, 2).join(' '), 'nome da empresa');
            if (k.ciAnterior) pendencias.push('Já há uma CI da SELD depois do demonstrativo (doc. ' + k.ciAnterior.seq + '). Para reproduzi-la, escolha "Antes do doc. ' + k.ciAnterior.seq + '" em Documentos considerados.');
            s.__links = links; s.__pendencias = [...new Set(pendencias)]; s.__documentosFonte = lidos;
            return { s, fonte };
        }
        const GLOSAS = [['gVT', 'ao vale-transporte'], ['gVA', 'ao vale-alimentação'], ['gCesta', 'à cesta básica'], ['gIMR', 'ao Instrumento de Medição de Resultado (IMR)']];
        const lista = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
        // v.decRefs, v.parRefs: chaves das referências; v.termos: [{ ordinal, numero, chave }]
        function texto(v) {
            const numero = v.numero ? String(v.numero).padStart(3, '0') : '___';
            const termos = (v.termos || []).filter(t => t.ordinal || t.numero || t.chave);
            const plural = termos.length > 1;
            const formalizadas = plural || / e /.test(v.alteracaoCorpo || '') ? 'formalizadas' : 'formalizada';
            const tx = termos.map(t => (t.ordinal || '⟪xxº⟫') + ' Termo Aditivo, ' + (t.numero || '⟪xx⟫') + ' (⟦' + (t.chave || 'semdoc') + '⟧)');
            const glosas = GLOSAS.filter(([k]) => v[k]).map(([, t]) => t);
            const nPar = (v.parRefs || []).length;
            const empresa = limpar(v.empresa);
            const corpo = [
                'Considerando que a Diretora-Geral deste Tribunal (⟦' + ((v.decRefs || []).join(',') || 'semdoc') + '⟧), adotando ' + (nPar > 1 ? 'os pareceres exarados' : 'o parecer exarado') + ' pela Assessoria Jurídica de Licitações e Contratos (⟦' + ((v.parRefs || []).join(',') || 'semdoc') + '⟧), autorizou ' + limpar(v.alteracaoCorpo) + ' do Contrato ' + v.contrato + ', firmado com a empresa ' + empresa + ', ' + formalizadas + ' por meio do ' + (tx.length ? lista(tx) : '⟪xxº Termo Aditivo⟫') + ', coube a esta Secretaria de Liquidação de Despesas (SELD), por meio da Seção de Reajuste e Repactuação de Contratos de Terceirizados (SRCT), apurar as diferenças retroativas entre os preços praticados antes e depois ' + (plural ? 'das referidas alterações contratuais' : 'da referida alteração contratual') + '.',
                'Assim, com o intuito de demonstrar, de forma analítica, as diferenças entre os novos valores formalizados e aqueles já executados no período de ' + (v.periodo || '⟪xx⟫') + ', foram elaboradas Planilhas Demonstrativas da Memória de Cálculo (⟦planilhas⟧). Tais planilhas apresentam os valores mensais atualizados dos postos, considerando a frequência efetiva no período e todos os descontos apurados ao longo da execução contratual por essa unidade gestora, decorrentes das glosas referentes ' + (glosas.length ? lista(glosas) : '⟪xx⟫') + '.' + (limpar(v.extra) ? ' ' + comPonto(v.extra) : ''),
                'Registra-se que os valores foram discriminados por município e tipo de serviço, para fins de emissão das notas fiscais, conforme consta no DEMONSTRATIVO DE CÁLCULO N. SELD/SRCT/' + (v.demonstrativo || '⟪xx⟫') + ' (⟦demonstrativo⟧), totalizando o valor de **R$' + (centavos(v.valor) != null ? reais(centavos(v.valor)) + ' (' + extenso(centavos(v.valor)) + ').' : '[valor] ([extenso]).') + '**',
                'A fim de amparar a análise e a conferência, as planilhas em formato ‹Excel› foram devidamente enviadas por correio eletrônico, por meio da CORRESPONDÊNCIA ELETRÔNICA N. SELD/' + (v.correspondencia || '⟪xx⟫') + ' (⟦correspondencia⟧) para apreciação dos cálculos e manifestação pela empresa.',
                'Isso posto, encaminha-se este expediente para ciência, notificação da empresa ' + empresa + ' acerca dos cálculos apresentados, referentes ao Contrato ' + v.contrato + ', e demais providências cabíveis.',
                'Feitas essas considerações, esta SELD coloca-se à disposição para outros esclarecimentos que se fizerem necessários.',
            ];
            return {
                numero: 'SELD/ATSELD/' + numero + '/' + v.ano, destinatario: v.destinatario, vocativo: v.vocativo, proad: v.proadNum + '/' + v.proadAno,
                assunto: 'Contrato ' + v.contrato + '. ' + comPonto(empresa) + ' ' + comPonto(v.alteracao) + ' Apuração de valores retroativos.',
                corpo, signatario: v.signatario, cargo: v.cargo,
                arquivo: 'CI-SELD-' + numero + '-' + v.ano + ' - SRCT - Apuração Retroativa - ' + limpar(v.nomeCurto || String(v.empresa).split(/\s+/).slice(0, 2).join(' ')) + ' - ' + String(v.contrato).replace(/\//g, '-') + ' - PROAD ' + v.proadNum + '-' + v.proadAno + '.docx',
            };
        }
        function validar(v, refs) {
            const e = [], req = (k, r) => { if (!limpar(v[k])) e.push(r); };
            req('numero', 'número da CI'); req('contrato', 'contrato'); req('empresa', 'empresa'); req('alteracao', 'alteração (assunto)'); req('alteracaoCorpo', 'alteração (texto)');
            req('periodo', 'período'); req('demonstrativo', 'número do demonstrativo'); req('valor', 'valor total'); req('correspondencia', 'número da correspondência eletrônica');
            if (v.valor && !(centavos(v.valor) > 0)) e.push('valor total válido');
            if (!(v.decRefs || []).length) e.push('documento da decisão');
            if (!(v.parRefs || []).length) e.push('documento do parecer');
            const termos = (v.termos || []).filter(t => t.ordinal || t.numero || t.chave);
            if (!termos.length) e.push('termo aditivo');
            for (const t of termos) { if (!t.ordinal) e.push('ordinal do termo aditivo'); if (!t.numero) e.push('número do termo aditivo'); if (!t.chave) e.push('documento do termo aditivo'); }
            for (const [k, r] of [['planilhas', 'documento das Planilhas Demonstrativas'], ['demonstrativo', 'documento do demonstrativo'], ['correspondencia', 'documento da correspondência eletrônica']]) if (!refs[k]?.texto) e.push(r);
            if (!GLOSAS.some(([k]) => v[k])) e.push('glosas citadas');
            return [...new Set(e)];
        }
        return { chaves, demonstrativo, proadsCitados, ordinalDoTermo, numeroDoTermo, alteracoes, empresaDaDecisao, lerOrigem, sugerir, texto, validar, GLOSAS, ehDemonstrativo };
    })();

    function documentosChave(docs) { return MultasCI.chaves(docs); }
    function classificar(docs) {
        const kr = Retroativa.chaves(docs);
        if (kr.demonstrativo && !MultasCI.validos(docs).some(d => MultasCI.ehDespacho(d)))
            return { tipo: 'retroativa', motivo: [['demonstrativo SRCT', kr.demonstrativo], ['planilhas', kr.planilhas], ['correspondência', kr.correspondencia]].filter(([, d]) => d).map(([r, d]) => r + ' (doc. ' + d.seq + ')').join(', '), k: kr };
        const k = documentosChave(docs), sldst = /SLDST/i.test(k.demonstrativo?.nome || '') ||
            /SEGEST|PROPOSI[CÇ][AÃ]O\.\d+|\b\d{2}SR\d{3}\b/i.test(docs.map(d => d.nome).join(' ')) && !/SLDC/i.test(k.demonstrativo?.nome || '');
        const tipo = k.despacho || k.demonstrativo || k.decisao ? (sldst ? 'multa_sldst' : 'multa_sldc') : '';
        return { tipo, motivo: [['decisão', k.decisao], ['despacho de cálculo', k.despacho], ['demonstrativo', k.demonstrativo]]
            .filter(([, d]) => d).map(([r, d]) => r + ' (doc. ' + d.seq + ')').join(', '), k };
    }
    async function sugerir(p, k) {
        if (k && k.__retroativa) return Retroativa.sugerir(p, k);
        const ds = MultasCI.validos(p.docs), norm = MultasCI.norm;
        const fontesLidas = new Map(), pendencias = [];
        const ler = async (d, limite = Infinity) => {
            if (!d || MultasCI.ciSeld(d)) return '';
            const t = await lerTexto(d, limite);
            fontesLidas.set(d.seq, { doc: d, texto: t });
            return t;
        };
        // Confirma o remetente pelo conteúdo quando o título não informa DOF.
        if (!k.despacho) {
            for (const d of [...ds].reverse().filter(d => MultasCI.ehDespacho(d) && !MultasCI.ehRecolhimento(d))) {
                const t = await ler(d);
                if (/DESPACHO\s*\/\s*DOF\s*\//i.test(t)) { k.despacho = d; break; }
            }
        }
        const dec = await ler(k.decisao), desp = await ler(k.despacho), dem = await ler(k.demonstrativo);
        // O leitor legado é reaproveitado sobre a seleção atual. Não recebe CIs.
        const semCi = { ...p, docs: ds.filter(d => !MultasCI.ciSeld(d)) };
        const leitorOriginal = lerTexto;
        let resultado;
        try {
            lerTexto = async (d, n) => ler(d, n);
            // Evita recursão: ler chama o leitor original neste trecho.
            const cache = new Map([...fontesLidas].map(([n, r]) => [n, r.texto]));
            lerTexto = async (d, n) => {
                if (!d || MultasCI.ciSeld(d)) return '';
                const t = cache.has(d.seq) ? cache.get(d.seq) : await leitorOriginal(d, n);
                fontesLidas.set(d.seq, { doc: d, texto: t }); return t;
            };
            resultado = await sugerirLegado(semCi, { ...k, ciAnterior: undefined });
        } finally { lerTexto = leitorOriginal; }
        const s = resultado.s, fonte = resultado.fonte;
        // Campos de um termo aditivo guardados em outro teste não substituem
        // a leitura dos documentos incluídos no ponto histórico escolhido.
        for (const campo of ['taOrdinal','taCodigo','taData','objeto'])
            if (/^mem[oó]ria\s+do\s+contrato/i.test(fonte[campo] || '')) { delete s[campo]; delete fonte[campo]; }
        const por = (campo, valor, d, origem) => {
            if (valor == null || valor === '') return;
            s[campo] = valor; fonte[campo] = origem || (d ? 'doc. ' + d.seq : 'conferência');
        };
        const aplicado = MultasCI.decisao(dec);
        if (aplicado.aplicou) { delete s.__fase; delete s.__semDespacho; }
        if (aplicado.empresa) por('empresa', aplicado.empresa, k.decisao);
        if (aplicado.penalidade) por('penalidade', aplicado.penalidade, k.decisao);
        if (!aplicado.aplicou) pendencias.push('Não foi confirmada uma decisão que aplica a multa. Selecione a decisão correta.');
        if (!s.penalidade) pendencias.push('Conferir a penalidade e o fundamento na decisão.');
        const despacho = limpar(desp).match(/DESPACHO\s*\/\s*DOF\s*\/\s*(\d+)\s*\/\s*(\d{4}|\d{2})/i);
        if (despacho) por('despacho', despacho[1].padStart(3, '0') + '/' + (despacho[2].length === 2 ? '20' : '') + despacho[2], k.despacho);
        if (!s.despacho) pendencias.push('Não foi possível ler o número do despacho da DOF.');
        const idDem = limpar(dem).match(/DEMONSTRATIVO\s+DE\s+C[AÁ]LCULO\s+N[ºo.]?\s*SELD\s*[/.-]\s*(?:SLDC|SLDST)\s*[/.-]\s*(\d+)\s*[/.-]\s*(\d{4})/i);
        if (idDem) por('demonstrativo', idDem[1].padStart(3, '0') + '/' + idDem[2], k.demonstrativo);
        const calc = MultasCI.demonstrativo(dem);
        s.__calculo = calc;
        // O total só é sugerido quando identificado como total, nunca pelo
        // primeiro valor monetário depois de um "Sub-total".
        delete s.valorMulta; delete fonte.valorMulta;
        if (calc.total != null) por('valorMulta', reais(calc.total), k.demonstrativo);
        else pendencias.push(calc.conflito ? 'O demonstrativo contém totais diferentes. Conferir qual total se aplica à emissão.' : 'O total da multa não foi identificado no demonstrativo.');
        if (calc.itens.length === 1 && calc.soma === calc.total) {
            por('valorBase', reais(calc.itens[0].base), k.demonstrativo);
            por('percentual', calc.itens[0].percentual.replace(/,00$/, ''), k.demonstrativo);
        } else {
            delete s.valorBase; delete s.percentual;
            if (calc.total != null) {
                por('calculoDetalhado', true, k.demonstrativo);
                const memoria = calc.itens.map((x, i) => 'Parcela ' + (i + 1) + ': base de cálculo de R$' + reais(x.base) +
                    (x.percentual ? ', com incidência de ' + x.percentual + '%' : ', conforme os critérios e ocorrências individualizados na memória de cálculo') +
                    ', resultando em multa de R$' + reais(x.valor) + '.');
                if (memoria.length && calc.soma === calc.total) por('memoriaCalculo', memoria.join('\n\n'), k.demonstrativo);
                else pendencias.push('Conferir e descrever as parcelas da multa: a memória não permite uma única base e alíquota.');
            }
        }
        const valoresDaDecisao = [...(aplicado.penalidade || '').matchAll(/R\$\s*([\d.]+,\d{2})/g)].map(m=>centavos(m[1]));
        if (valoresDaDecisao.length && calc.total != null && Math.abs(valoresDaDecisao.reduce((a,b)=>a+b,0)-calc.total)>1) {
            s.__divergenciaDecisao = true;
            pendencias.push('Os valores monetários de multa transcritos da decisão diferem do demonstrativo. Conferir e explicar as diferenças.');
            const observacao = limpar(dem).match(/(?:as\s+)?linhas\s+destacadas\s+em\s+vermelho[^.]{15,420}\./i)?.[0];
            if (observacao) por('consideracoes', 'Conforme registrado no demonstrativo, '+observacao.charAt(0).toLowerCase()+observacao.slice(1), k.demonstrativo);
        }
        if (/valor\s+mensal\s+vigente/i.test(dem)) por('baseDescricao','valor mensal atualizado',k.demonstrativo);
        for (const x of calc.itens)
            if (x.calculado != null && Math.abs(x.calculado - x.valor) > 1) pendencias.push('Diferença entre base × percentual e multa de uma parcela. Pode decorrer do arredondamento por item; conferir o detalhamento.');
        // A proposição pode vir nomeada como CI da unidade. Usa a referência da
        // decisão para encontrá-la, sem buscar uma CI de resposta da SELD.
        const propRef = limpar(dec).match(/(?:Proposi[cç][aã]o|Comunica[cç][aã]o\s+Interna)[\s\S]{0,240}?doc\.\s*(\d+)/i);
        if (!k.proposicao && propRef) k.proposicao = ds.find(d => d.seq === Number(propRef[1]) && !MultasCI.ciSeld(d));
        const prop = await ler(k.proposicao), parecer = k.parecer ? await ler(k.parecer) : '';
        const textosBase = [prop, dec, parecer].map(limpar);
        const diario = limpar(dec).match(/(\d+(?:,\d+)?)\s*%\s*(?:\([^)]*\))?\s*(?:por|ao)\s*dia/i);
        if (diario && calc.itens.length === 1) {
            por('percentualDiario', diario[1], k.decisao);
            const pdiario = Number(diario[1].replace(',', '.')), pefetivo = Number(String(s.percentual).replace(',', '.'));
            const dias = pefetivo / pdiario;
            const diaTexto = textosBase.join(' ').match(/(?:com|perfazendo\s+um\s+atraso\s+de)\s+(\d+)\s*(?:\([^)]*\))?\s*dias?\s+de\s+atraso/i);
            if (diaTexto) por('diasAtraso', diaTexto[1], k.proposicao || k.parecer || k.decisao);
            else if (Number.isFinite(dias) && Math.abs(dias - Math.round(dias)) < 0.00001)
                por('diasAtraso', String(Math.round(dias)), k.demonstrativo, 'inferido do percentual acumulado ÷ diário; conferir');
        }
        if (k.proposicao) por('doc_proposicao', String(k.proposicao.seq), k.proposicao);
        // A indicação de rescisão precisa constar da decisão ou do despacho.
        if (/rescis[aã]o/i.test(dec + desp) && /SFIC|Formaliza[cç][aã]o\s+de\s+Instrumentos/i.test(dec + desp)) por('fechoRescisao', true, k.decisao);
        const ct = limpar(dem).match(/Contrato\s*:\s*([\s\S]+?)(?=\s+Contratad|\s+PROAD|\s+Fornecedor)/i)?.[1];
        const identificacao = ct?.match(/\b\d{2}SR\d{3}\b|\b\d{4}NE\d{6}\b|\b\d{2}[.-]?\d{3}[/-]\d{4}\b|\b(?:ARP\s*)\d+\/\d{4}\b/i)?.[0];
        if (identificacao) por('contrato', identificacao, k.demonstrativo);
        if (s.contrato === 'ARP') {
            const arp = limpar(dec + desp).match(/(?:ARP|Registro\s+de\s+Pre[cç]os)\s*(?:n[ºo.]?\s*)?(\d+\/\d{4})/i);
            if (arp) por('contrato', 'ARP ' + arp[1], k.decisao);
            else delete s.contrato;
        }
        if (/contrata[cç][aã]o\s+que\s+seria\s+firmada/i.test(dec + dem)) {
            por('descricaoBase', 'correspondente ao valor da contratação que seria firmada em decorrência da ' + (s.contrato || 'ata de registro de preços'), k.demonstrativo);
            por('sobreBase', 'sobre o valor total da contratação prevista', k.decisao);
        }
        const externa = MultasCI.referenciasExternas(dec, p);
        if (externa) { s.__refs = { contrato: externa }; fonte.ref_contrato = 'referência expressa na decisão'; }
        if (k.empenho && !k.contrato && /NE\d+/.test(s.contrato || '')) por('doc_contrato', String(k.empenho.seq), k.empenho);
        if (k.ta) {
            const textota = await ler(k.ta), dadosTa = MultasCI.ta(textota, s.taOrdinal);
            if (dadosTa.codigo) por('taCodigo', dadosTa.codigo, k.ta);
            if (dadosTa.data) por('taData', dadosTa.data, k.ta);
            if (dadosTa.paginas) por('pag_ta', dadosTa.paginas, k.ta);
            if (!dadosTa.data) pendencias.push('Conferir a data de assinatura do termo aditivo no documento indicado.');
        }
        if (k.contrato) await ler(k.contrato);
        // Documentos de informação financeira, somente até o corte selecionado.
        const adicionais = [...ds].reverse().filter(d => !MultasCI.ciSeld(d) && !fontesLidas.has(d.seq) &&
            /glosa|reten[cç]|cr[eé]dito|garantia|ap[oó]lice|nota\s+fiscal|NF\s+restantes|pagamento|liquida[cç][aã]o/i.test(d.nome)).slice(0, 6);
        for (const d of adicionais) await ler(d);
        for (const {doc, texto} of fontesLidas.values()) {
            const n = norm(texto), t = limpar(texto);
            // Boilerplate sobre retenção possível não comprova retenção feita.
            const instrumento = doc.seq === k.contrato?.seq || doc.seq === k.ta?.seq;
            const ret = t.match(/j[aá]\s+(?:se\s+encontra|foi|houve|h[aá])[\s\S]{0,90}(?:retid|glosa)|glosa\s+(?:encontra-se|foi\s+(?:efetuada|realizada))|(?:foi|efetuou-se)\s+(?:a\s+)?glosa/i);
            const contextoRet = ret ? t.slice(Math.max(0, ret.index - 260), ret.index + 280) : '';
            const valorNoContexto = calc.total != null && contextoRet.includes(reais(calc.total));
            if (!instrumento && ret && !/\bIMR\b/i.test(contextoRet) && (/provis[oó]ri/i.test(contextoRet) || valorNoContexto)) {
                por('retencao', 'glosa', doc);
                const np = t.match(/\b20\d{2}NP\d{6}\b/);
                if (np) por('documentoFiscal', np[0], doc);
                const nf = t.match(/nota\s+fiscal\s*(?:n[ºo.°]*\s*)?(\d+)/i);
                if (nf) por('notaFiscal', nf[1], doc);
            }
            if (!instrumento && /n[aã]o\s+h[aá]\s+valores?\s+retidos?\s+administrativamente/i.test(t)) por('retencao', 'nao', doc);
            if (!instrumento && /n[aã]o\s+h[aá]\s+cr[eé]dito\s+futuro/i.test(t)) por('creditoFuturo', 'nao', doc);
            if (!instrumento && /previs[aã]o\s+de\s+cr[eé]dito\s+em\s+favor|parcelas\s+restantes\s+ainda\s+n[aã]o\s+pagas/i.test(t)) {
                por('creditoFuturo', 'ha', doc);
                por('informacaoCredito', 'Há crédito previsto em favor da contratada, conforme informação constante do doc. ' + doc.seq + '.', doc);
                por('doc_credito', String(doc.seq), doc);
            }
            // Garantia do produto (onsite, prazo de meses) não é seguro-garantia.
            const seg = t.match(/(?:Ap[oó]lice\s+(?:de\s+)?Seguro[\s-]*Garantia|seguro[\s-]*garantia|garantia\s+(?:de|à)\s+execu[cç][aã]o)/i);
            const clausula = t.match(/(?:DA\s+GARANTIA(?:\s+(?:DE|À)\s+EXECU[CÇ][AÃ]O)?\s*:)([\s\S]{30,2800})/i);
            if (seg || clausula) {
                const trecho = clausula?.[1] || t.slice(Math.max(0, seg.index - 20), seg.index + 280);
                const pct = trecho.match(/(\d+(?:,\d+)?)\s*%\s*(?:\([^)]*\))?[\s\S]{0,100}(?:valor|contrato)/i)?.[1];
                por('garantiaSituacao', 'ha', doc);
                if (pct || !s.garantiaDescricao) {
                    por('garantiaDescricao', pct ? 'Há previsão de garantia contratual de ' + pct + '% (doc. ' + doc.seq + ').' :
                        'Há referência a seguro-garantia de execução (doc. ' + doc.seq + ').', doc);
                    por('doc_garantia', String(doc.seq), doc);
                }
                if (!pct && !/%/.test(s.garantiaDescricao || '')) pendencias.push('A fonte menciona seguro-garantia, mas é necessário conferir a apólice e o valor vigente.');
            }
            if (/n[aã]o\s+(?:ser[aá]\s+exigida|h[aá]|existe)\s+garantia\s+(?:contratual|de\s+execu[cç][aã]o)/i.test(t)) {
                por('garantiaSituacao', 'nao', doc); por('garantiaDescricao', 'Não há garantia contratual, conforme doc. ' + doc.seq + '.', doc);
            }
        }
        if (s.pedidoCredito) {
            if (!s.retencao) pendencias.push('Informar a situação da retenção. A ausência de informação não significa inexistência.');
            if (!s.garantiaSituacao) pendencias.push('Informar se existe garantia contratual e sua fonte.');
            if (!s.creditoFuturo) pendencias.push('Informar a previsão de crédito futuro e sua fonte.');
        }
        if (s.retencao === 'glosa' && !s.documentoFiscal && !s.notaFiscal) pendencias.push('Informar a nota fiscal ou NP que comprova a glosa; o documento lido não traz a identificação.');
        if (s.empresa) por('empresaCurta', limpar(s.empresa).split(/\s+/)[0].toUpperCase(), null, 'nome da empresa');
        for (const [campo, d] of [['decisao', k.decisao], ['despacho', k.despacho], ['demonstrativo', k.demonstrativo], ['contrato', k.contrato], ['ta', k.ta]])
            if (d) por('doc_' + campo, String(d.seq), d);
        if (k.ciAnterior) {
            const numero = k.ciAnterior.nome.match(/SELD(?:\s*[/.-]\s*(?:SLDST|SLDC|SRCT))?\s*[/.-]\s*(\d{1,4})\s*[/.-]\s*20\d{2}/i)?.[1];
            if (numero) por('ciRetificada', numero, k.ciAnterior, 'número no título da CI anterior; conteúdo não usado');
            por('doc_ciRetificada', String(k.ciAnterior.seq), k.ciAnterior);
        }
        s.__pendencias = [...new Set(pendencias)];
        s.__documentosFonte = [...fontesLidas.keys()].sort((a,b)=>a-b);
        s.__limite = p.limite ?? null;
        return { s, fonte };
    }

    function assuntoCiMulta(texto) {
        const s = limpar(texto).replace(/\s+([.,;:])/g,'$1');
        const finalidades = /(?:\.?\s*(?:Para\s+(?:c[aá]lculo\s+e\s+)?confer[eê]ncia|C[aá]lculo\s+(?:de\s+multa\s+e\s+)?(?:e\s+)?confer[eê]ncia|Confer[eê]ncia\s+(?:do\s+valor|de\s+multa|de\s+c[aá]lculo)(?:\s+e\s+demais\s+informa[cç][oõ]es)?)\.?\s*)+$/i;
        if (finalidades.test(s)) {
            const inicio = s.replace(finalidades,'').replace(/[.\s]+$/,'');
            return (inicio ? inicio+'. ' : '')+'Conferência do valor e demais informações.';
        }
        return comPonto(s);
    }
    function paragrafosFinanceiros(v) {
        const ps = [], retido = v.retencao;
        if (retido === 'glosa') ps.push('Há retenção administrativa por glosa provisória' +
            (v.notaFiscal ? ' referente à nota fiscal ' + v.notaFiscal : '') +
            (v.documentoFiscal ? ', registrada no documento ' + v.documentoFiscal : '') + '.');
        if (retido === 'nao') ps.push('Não há valor retido administrativamente.');
        if (v.garantiaSituacao === 'ha' || v.garantiaSituacao === 'nao') {
            const descricao = v.garantiaDescricao || 'Não há garantia contratual.';
            if(v.docGarantiaInformado) ps.push(descricao.replace(/\s*\(doc\.\s*\d+\)\.?\s*$/i,'').replace(/[.\s]+$/,'')+' (⟦garantia⟧).');
            else ps.push(comPonto(descricao));
        }
        if (v.creditoFuturo === 'nao') ps.push('Não há crédito futuro em favor da empresa decorrente da contratação.');
        if (v.creditoFuturo === 'ha') ps.push(comPonto(v.informacaoCredito || 'Há previsão de crédito futuro em favor da empresa.') +
            (v.docCreditoInformado ? ' (⟦credito⟧).' : ''));
        return ps;
    }
    function textoMultaSldc(v) {
        const est = v.estiloExtenso || 'sldc', R = x => {
            const c = centavos(x); return c == null ? 'R$[valor]' : 'R$' + reais(c) + ' (' + extenso(c, est) + ')';
        };
        const empresa = limpar(v.empresa).replace(/[,;]$/, '');
        const plural = !!v.calculoDetalhado;
        const corpo = [
            'Foi proferida decisão pela Diretoria-Geral deste Regional (⟦decisao⟧), aplicando à empresa ' + empresa +
                ', ' + (plural ? 'as penalidades de ' : 'a penalidade de ') + comPonto(comPercentual(limpar(v.penalidade).replace(/[.;,]$/, ''), v.percentualPenalidade)),
            'Nesse contexto, o presente expediente foi encaminhado a esta Secretaria de Liquidação de Despesas (SELD) para conferência ' +
                (plural ? 'dos valores das penalidades mencionadas' : 'do valor da penalidade mencionada') + ' e demais providências cabíveis.'
        ];
        if (v.calculoDetalhado) {
            corpo.push('Em conformidade com os parâmetros estabelecidos na decisão administrativa e na memória de cálculo, esta SELD, por meio da Seção de Liquidação de Despesas de Custeio (SLDC), apurou as seguintes parcelas:');
            corpo.push(...String(v.memoriaCalculo || '').split(/\n\s*\n/).map(limpar).filter(Boolean));
            corpo.push('As multas apuradas totalizam ' + R(v.valorMulta) + ', conforme detalhado no DEMONSTRATIVO DE CÁLCULO N. SELD/SLDC/' + v.demonstrativo + ' (⟦demonstrativo⟧).');
        } else {
            corpo.push('Em conformidade com os parâmetros estabelecidos na decisão administrativa, esta SELD, por meio da Seção de Liquidação de Despesas de Custeio (SLDC), realizou a apuração solicitada com base no valor de ' +
                R(v.valorBase) + (v.descricaoBase ? ', ' + limpar(v.descricaoBase).replace(/[.]$/, '') : '') + '.');
            const incid = v.percentualDiario && v.diasAtraso ?
                'o percentual diário de ' + v.percentualDiario + '% durante ' + v.diasAtraso + ' dias de atraso, equivalente a ' + v.percentual + '%' :
                'o percentual de ' + (v.percentual ? porCento(v.percentual) : '[percentual]');
            corpo.push('Aplicando-se ' + incid + (v.sobreBase ? ' ' + limpar(v.sobreBase).replace(/[.]$/, '') : '') +
                ', apurou-se a multa de ' + R(v.valorMulta) + ', conforme detalhado no DEMONSTRATIVO DE CÁLCULO N. SELD/SLDC/' + v.demonstrativo + ' (⟦demonstrativo⟧).');
        }
        if (v.consideracoes) corpo.push(...String(v.consideracoes).split(/\n\s*\n/).map(limpar).filter(Boolean));
        corpo.push(...paragrafosFinanceiros(v));
        corpo.push('Feitas essas considerações, em atendimento ao DESPACHO/DOF/' + v.despacho + ' (⟦despacho⟧), encaminhe-se o expediente à ' + nomeUnidade(v.unidadeCiencia) +
            ' para tomar ciência do valor calculado e, em caso de concordância, cientificar a contratada da decisão e do parecer jurídico correspondente, concedendo-lhe o prazo legal para, querendo, interpor recurso.');
        corpo.push(v.fechoRescisao ? 'Não havendo interposição de recurso, encaminhe-se o processo à Seção de Formalização de Instrumentos Contratuais (SFIC) para elaboração do termo de rescisão; em seguida, à DOF para recolhimento da multa e, por fim, à SELC para lançamento da penalidade no SICAF.' :
            'Não havendo interposição de recurso, retorne o feito à DOF para recolhimento da multa e, por fim, à SELC para lançamento da penalidade no SICAF.');
        return {
            numero: v.unidade + '/' + (v.numero ? String(v.numero).padStart(3, '0') : '___') + '/' + v.ano,
            destinatario: v.destinatario, vocativo: v.vocativo, proad: v.proadNum + '/' + v.proadAno,
            assunto: assuntoCiMulta(v.assunto), corpo, signatario: v.signatario, cargo: v.cargo,
            arquivo: 'CI-SELD-' + (v.numero ? String(v.numero).padStart(3, '0') : '___') + '-' + v.ano + ' - SLDC - Cálculo de multa - ' + limpar(v.empresaCurta || empresa.split(/\s+/)[0]) + ' - PROAD ' + v.proadNum + '-' + v.proadAno + '.docx'
        };
    }
    function textoMulta(v) {
        const ci = textoMultaLegado(v);
        // Mantém a redação original de terceirizados, com citação do termo
        // quando seu código e data foram efetivamente informados.
        if (v.calculoDetalhado) {
            ci.corpo[2] = 'Em conformidade com os parâmetros da decisão administrativa, a SLDST conferiu as parcelas constantes do demonstrativo de cálculo (⟦demonstrativo⟧):';
            const valor = centavos(v.valorMulta);
            ci.corpo.splice(3, 1, ...String(v.memoriaCalculo || '').split(/\n\s*\n/).map(limpar).filter(Boolean),
                'As multas apuradas totalizam R$' + (valor == null ? '[valor]' : reais(valor) + ' (' + extenso(valor) + ')') +
                ', conforme o DEMONSTRATIVO DE CÁLCULO N. SELD/SLDST/' + v.demonstrativo + ' (⟦demonstrativo⟧).');
        } else if (!(v.taOrdinal && v.taCodigo && v.taData)) {
            const base = centavos(v.valorBase);
            ci.corpo[3] = 'Ressalta-se que a SLDST tomou como base ' + (v.baseDescricao || 'o valor contratual') + ' de R$' +
                (base == null ? '[valor]' : reais(base) + ' (' + extenso(base) + ')') + ', conforme o demonstrativo de cálculo (⟦demonstrativo⟧).';
        }
        if (v.modoCredito !== 'sem') ci.corpo.splice(ci.corpo.length - 1, 0, ...paragrafosFinanceiros(v));
        return ci;
    }

    // ---------- Modelo: multa de fornecimento e custeio (SLDC) — CIs 111, 114, 233 e 388 ----------
    const porCento = p => { const n = Number(String(p).replace(',', '.')); return Number.isInteger(n) && n > 0 && n < 1000 ? `${n}% (${extenso(n * 100).replace(/ reais?$/, '')} por cento)` : `${p}%`; };
    // Põe "no percentual de …" antes de "nos termos" (como nas CIs da SLDC), quando houver.
    const comPercentual = (pen, pct) => !limpar(pct) || /no\s+percentual/i.test(pen) ? pen : /,?\s+nos\s+termos/i.test(pen) ? pen.replace(/,?\s+nos\s+termos/i, `, ${limpar(pct)}, nos termos`) : `${pen}, ${limpar(pct)}`;
    function textoMultaSldcLegado(v) {
        const est = v.estiloExtenso || 'sldc', base = centavos(v.valorBase), total = centavos(v.valorMulta);
        const R = c => c != null ? `R$${reais(c)} (${extenso(c, est)})` : 'R$[valor] ([extenso])';
        const empresa = limpar(v.empresa).replace(/\.$/, '');
        const num = `${v.unidade}/${(v.numero ? String(v.numero).padStart(3, '0') : '___')}/${v.ano}`;
        const corpo = [
            `Foi proferida decisão, pela Diretoria-Geral deste Regional (⟦decisao⟧), aplicando à empresa ${empresa}., a penalidade de ${comPercentual(limpar(v.penalidade).replace(/[.;,]$/, ''), v.percentualPenalidade)}${v.citarContrato ? ' (⟦contrato⟧)' : ''}.`,
            'Nesse contexto, o presente expediente foi encaminhado a esta Secretaria de Liquidação de Despesas (SELD) para conferência do valor da penalidade mencionada e demais providências cabíveis.',
            `Assim, em conformidade com os parâmetros estabelecidos na decisão administrativa e nos pareceres expedidos, esta SELD, por meio da Seção de Liquidação de Despesas de Custeio (SLDC), realizou a apuração solicitada com base no valor de ${R(base)}${v.descricaoBase ? ', ' + limpar(v.descricaoBase).replace(/\.$/, '') : ''}.`,
            `Dessa forma, aplicando-se o percentual estabelecido de ${v.percentual ? porCento(v.percentual) : '[percentual]'}${v.sobreBase ? ' ' + limpar(v.sobreBase).replace(/\.$/, '') : ''}, chegou-se ao valor de ${R(total)}, conforme detalhado no DEMONSTRATIVO DE CÁLCULO N. SELD/SLDC/${v.demonstrativo} (⟦demonstrativo⟧).`,
        ];
        if (v.retencao === 'glosa') corpo.push(`Cumpre ratificar a informação de que o valor inicialmente proposto pela unidade gestora, referente à multa, correspondente ao montante de ${R(total)}, já se encontra retido administrativamente em razão de glosa provisória aplicada sobre o valor da nota fiscal ${v.notaFiscal || '[nota fiscal]'} no documento fiscal ${v.documentoFiscal || '[documento fiscal]'}.`);
        if (v.retencao === 'nao') corpo.push('Cumpre ratificar a informação de que não há valor retido administrativamente e tampouco existência de garantia.');
        if (v.creditoFuturo === 'nao') corpo.push(`Acrescenta-se, ainda, que não há crédito futuro em favor da empresa decorrente do contrato nº ${v.contrato} e nem garantia contratual prevista para ser acionada nesse caso.`);
        corpo.push(`Feitas essas considerações, em atendimento ao DESPACHO/DOF/${v.despacho} (⟦despacho⟧), encaminhe-se o expediente à ${nomeUnidade(v.unidadeCiencia)} para cientificar a contratada desta decisão e do parecer jurídico correspondente, concedendo-lhe o prazo legal para, querendo, interpor recurso.`);
        corpo.push(v.fechoRescisao ? 'Não havendo interposição de recurso, encaminhe-se o processo à Seção de Formalização de Instrumentos Contratuais (SFIC) para elaboração do termo de rescisão; em seguida, à DOF para recolhimento do valor correspondente à multa e, por fim, à SELC para lançamento da penalidade no SICAF.'
            : 'Não havendo interposição de recurso, retorne o feito à DOF para recolhimento do valor correspondente à multa e, por fim, encaminhe-se o processo à SELC para lançamento da penalidade no SICAF.');
        const assunto = `${limpar(v.assunto).replace(/\.?$/, '.')}`;
        return {
            numero: num, destinatario: v.destinatario, vocativo: v.vocativo, proad: `${v.proadNum}/${v.proadAno}`, assunto, corpo, signatario: v.signatario, cargo: v.cargo,
            arquivo: `CI-SELD-${(v.numero ? String(v.numero).padStart(3, '0') : '___')}-${v.ano} - SLDC - Cálculo de multa - ${limpar(v.empresaCurta || empresa.split(/\s+/)[0])} - PROAD ${v.proadNum}-${v.proadAno}.docx`,
        };
    }

    // ---------- Montagem do Word ----------
    const RPR = b => `<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${b ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>`;
    const P = {   // formatação dos parágrafos, igual à da CI 366
        titulo: '', justo: '<w:jc w:val="both"/>',
        corpo: '<w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLine="1418"/><w:jc w:val="both"/>',
        fecho: '<w:ind w:firstLine="1418"/><w:jc w:val="both"/>', centro: '<w:jc w:val="center"/>',
    };
    // Texto com marcas: **negrito**, ‹itálico›, ⟪destaque amarelo⟫ e ⟦chave⟧ (ou ⟦chave1,chave2⟧) para a referência
    // "doc. PROAD 0000-0000-00" (ou "docs. PROAD … e …") com link.
    const RPRX = ({ b, i, h, link } = {}) => `<w:rPr>${link ? '<w:rStyle w:val="Hyperlink"/>' : ''}<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${b ? '<w:b/><w:bCs/>' : ''}${i ? '<w:i/><w:iCs/>' : ''}<w:sz w:val="24"/><w:szCs w:val="24"/>${h ? '<w:highlight w:val="yellow"/>' : ''}</w:rPr>`;
    const runX = (t, f) => `<w:r>${RPRX(f)}<w:t xml:space="preserve">${escXml(t)}</w:t></w:r>`;
    function paragrafo(fmt, texto, refs, relId) {
        let xml = '';
        for (const parte of String(texto || '').split(/(\*\*[^*]+\*\*|⟦[^⟧]+⟧|‹[^›]+›|⟪[^⟫]+⟫)/)) {
            if (!parte) continue;
            if (parte.startsWith('**')) { xml += `<w:r>${RPR(true)}<w:t xml:space="preserve">${escXml(parte.slice(2, -2))}</w:t></w:r>`; continue; }
            if (parte.startsWith('‹')) { xml += runX(parte.slice(1, -1), { i: true }); continue; }
            if (parte.startsWith('⟪')) { xml += runX(parte.slice(1, -1), { h: true }); continue; }
            if (parte.startsWith('⟦')) {
                const chaves = parte.slice(1, -1).split(','), validas = chaves.map(k => refs[k]).filter(r => r?.texto);
                if (!validas.length) {
                    xml += refs.__destacarFaltas ? runX('doc. PROAD ', {}) + runX('xx', { h: true }) : `<w:r>${RPR(false)}<w:t xml:space="preserve">[documento não indicado]</w:t></w:r>`;
                    continue;
                }
                xml += `<w:r>${RPR(false)}<w:t xml:space="preserve">${validas.length > 1 ? 'docs.' : 'doc.'} PROAD </w:t></w:r>`;
                validas.forEach((r, n) => {
                    if (n) xml += runX(n === validas.length - 1 ? ' e ' : ', ', {});
                    const corpoLink = `<w:r><w:rPr><w:rStyle w:val="Hyperlink"/><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escXml(r.texto)}</w:t></w:r>`;
                    xml += r.url ? `<w:hyperlink r:id="${relId(r.url)}" w:history="1">${corpoLink}</w:hyperlink>` : corpoLink.replace('<w:rStyle w:val="Hyperlink"/>', '');
                    if (r.paginas) xml += `<w:r>${RPR(false)}<w:t xml:space="preserve">, p. ${escXml(r.paginas)}</w:t></w:r>`;
                });
                continue;
            }
            xml += `<w:r>${RPR(false)}<w:t xml:space="preserve">${escXml(parte)}</w:t></w:r>`;
        }
        return `<w:p><w:pPr>${P[fmt]}</w:pPr>${xml}</w:p>`;
    }
    // O mesmo texto, sem marcas, para a prévia.
    function textoPlano(t, refs) {
        return String(t || '').replace(/\*\*/g, '').replace(/[‹›⟪⟫]/g, '').replace(/⟦([^⟧]+)⟧/g, (_, ks) => {
            const v = ks.split(',').map(k => refs[k]).filter(r => r?.texto);
            if (!v.length) return refs.__destacarFaltas ? 'doc. PROAD xx' : '[documento não indicado]';
            const l = v.map(r => r.texto + (r.paginas ? ', p. ' + r.paginas : ''));
            return (l.length > 1 ? 'docs. PROAD ' + l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : 'doc. PROAD ' + l[0]);
        });
    }

    // ---------- Modelo: CI de cálculo de multa (CIs 079, 335 e 341) ----------
    // Junta texto e ponto final sem duplicar ("Ltda." + "." vira "Ltda.").
    const comPonto = t => { t = limpar(t); return /[.!?]$/.test(t) ? t : t + '.'; };
    function textoMultaLegado(v) {
        const valor = centavos(v.valorMulta), base = centavos(v.valorBase), credito = centavos(v.valorCredito);
        const num = `${v.unidade}/${(v.numero ? String(v.numero).padStart(3, '0') : '___')}/${v.ano}`;
        const ret = v.modoCredito === 'retificacao' ? ` Retificação da Comunicação Interna N. ${v.unidade}/${String(v.ciRetificada).padStart(3, '0')}/${v.ano}.` : '';
        const motivo = limpar(v.motivo).replace(/\.?$/, '.');
        const corpo = [
            `Tendo em vista a decisão da Diretoria-Geral deste Regional (⟦decisao⟧), que aplicou, à empresa ${v.empresa}, a penalidade de ${limpar(v.penalidade).replace(/[.,;]$/, '')}, apresentam-se as informações necessárias para subsidiar o processo.`,
            `O presente expediente foi enviado à Diretoria de Orçamento e Finanças (DOF), que, por meio do Despacho/DOF/${v.despacho} (⟦despacho⟧), encaminhou a esta Secretaria de Liquidação de Despesas (SELD) para conferência do cálculo do valor da multa aplicada${v.pedidoCredito ? ', bem como informar se há valor retido administrativamente, garantia ou crédito previsto para os próximos 30 dias' : ''}.`,
            `Em conformidade com os parâmetros estabelecidos na decisão administrativa, exarada em ${v.dataDecisao} (⟦decisao⟧), esta SELD, por meio da Seção de Liquidação de Despesas de Serviços Terceirizados (SLDST), procedeu à conferência do cálculo da penalidade, conforme DEMONSTRATIVO DE CÁLCULO N. SELD/SLDST/${v.demonstrativo} (⟦demonstrativo⟧), totalizando o montante de **R$${valor != null ? reais(valor) : '[valor]'} (${valor != null ? extenso(valor) : '[extenso]'})**, a título de multa administrativa a ser aplicada à empresa ${comPonto(v.empresa)}`,
            `Ressalta-se que a SLDST tomou como base o ${v.baseDescricao} de R$${base != null ? reais(base) : '[valor]'} (${base != null ? extenso(base) : '[extenso]'}), pactuado por meio do ${v.taOrdinal} Termo Aditivo – ${v.taCodigo} (⟦ta⟧), assinado em ${v.taData}.`,
        ];
        if (v.modoCredito === 'credito') corpo.push(`Informa-se, ainda, que há previsão de crédito em favor da contratada em razão da prestação de ${v.objeto}, referente ao período de ${v.periodoCredito}${credito != null ? `, perfazendo o valor total de R$${reais(credito)} (${extenso(credito)})` : ''}.`);
        if (v.modoCredito === 'retificacao') corpo.push(`Em relação à previsão de créditos, diante da possibilidade de interposição de recurso pela contratada no prazo legal, retifica-se a Comunicação Interna N.${v.unidade}/${String(v.ciRetificada).padStart(3, '0')}/${v.ano} (⟦ciRetificada⟧), consignando-se que há previsão de crédito em favor da contratada, em razão da prestação de ${v.objeto}, referente ao **período de ${v.periodoCredito}.**`);
        if (v.modoCredito === 'sem') corpo.push('Informa-se, ainda, que não há valor retido administrativamente, garantia ou crédito previsto em favor da contratada para os próximos 30 dias.');
        corpo.push('Feitas essas considerações, em atendimento à decisão exarada pela Diretoria-Geral, encaminhe-se o expediente à SEGEST para cientificar a contratada da decisão e do referido parecer jurídico, inclusive no tocante ao valor da penalidade, concedendo-lhe o prazo legal para, querendo, interpor recurso.');
        return {
            numero: num, destinatario: v.destinatario, vocativo: v.vocativo, proad: `${v.proadNum}/${v.proadAno}`,
            assunto: `Proposição N. ${v.proposicao}. Contrato nº ${v.contrato}. ${comPonto(v.empresa)} Aplicação de multa por descumprimento contratual. ${motivo} Conferência de multa e demais informações.${ret}`,
            corpo, signatario: v.signatario, cargo: v.cargo,
            arquivo: `CI-SELD-${(v.numero ? String(v.numero).padStart(3, '0') : '___')}-${v.ano} - SLDST - Cálculo de multa${ret ? ' Retificação' : ''} - ${limpar(v.empresaCurta || v.empresa.split(/\s+/)[0]).toUpperCase()} - ${v.contrato} - PROAD ${v.proadNum}-${v.proadAno}.docx`,
        };
    }

    function corpoXml(ci, refs, relId) {
        const ps = [
            paragrafo('titulo', `**COMUNICAÇÃO INTERNA N. ${ci.numero}**`), paragrafo('justo', ''),
            paragrafo('justo', ci.destinatario), paragrafo('justo', ''),
            paragrafo('justo', `**Assunto:** ${ci.assunto}`), paragrafo('justo', ''),
            paragrafo('titulo', `**PROAD:** ${ci.proad}`), paragrafo('titulo', ''), paragrafo('titulo', ''),
            paragrafo('corpo', `**${ci.vocativo}**`), paragrafo('corpo', ''),
            ...ci.corpo.map(t => paragrafo('corpo', t, refs, relId)),
            paragrafo('corpo', ''), paragrafo('fecho', 'Atenciosamente,'), paragrafo('fecho', ''), paragrafo('titulo', ''),
            paragrafo('centro', 'Belo Horizonte, data da assinatura eletrônica.'), paragrafo('centro', ''), paragrafo('centro', ''), paragrafo('titulo', ''),
            paragrafo('centro', `**${ci.signatario}**`), paragrafo('centro', ci.cargo),
        ];
        return ps.join('');
    }

    // ---------- .docx montado aqui mesmo (ZIP sem compressão) ----------
    // Dentro do Tampermonkey o JSZip pode ficar parado em "Gerando o Word…"; este caminho não depende dele.
    const MODELO_ARQUIVOS = {"[Content_Types].xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFR5cGVzIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L2NvbnRlbnQtdHlwZXMiPjxEZWZhdWx0IEV4dGVuc2lvbj0iZW1mIiBDb250ZW50VHlwZT0iaW1hZ2UveC1lbWYiLz48RGVmYXVsdCBFeHRlbnNpb249InBuZyIgQ29udGVudFR5cGU9ImltYWdlL3BuZyIvPjxEZWZhdWx0IEV4dGVuc2lvbj0icmVscyIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1wYWNrYWdlLnJlbGF0aW9uc2hpcHMreG1sIi8+PERlZmF1bHQgRXh0ZW5zaW9uPSJ4bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi94bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii93b3JkL2RvY3VtZW50LnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLmRvY3VtZW50Lm1haW4reG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvY3VzdG9tWG1sL2l0ZW1Qcm9wczEueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LmN1c3RvbVhtbFByb3BlcnRpZXMreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvY3VzdG9tWG1sL2l0ZW1Qcm9wczIueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LmN1c3RvbVhtbFByb3BlcnRpZXMreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvd29yZC9udW1iZXJpbmcueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LndvcmRwcm9jZXNzaW5nbWwubnVtYmVyaW5nK3htbCIvPjxPdmVycmlkZSBQYXJ0TmFtZT0iL3dvcmQvc3R5bGVzLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLnN0eWxlcyt4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii93b3JkL3NldHRpbmdzLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLnNldHRpbmdzK3htbCIvPjxPdmVycmlkZSBQYXJ0TmFtZT0iL3dvcmQvd2ViU2V0dGluZ3MueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LndvcmRwcm9jZXNzaW5nbWwud2ViU2V0dGluZ3MreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvd29yZC9mb290bm90ZXMueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LndvcmRwcm9jZXNzaW5nbWwuZm9vdG5vdGVzK3htbCIvPjxPdmVycmlkZSBQYXJ0TmFtZT0iL3dvcmQvZW5kbm90ZXMueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LndvcmRwcm9jZXNzaW5nbWwuZW5kbm90ZXMreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvd29yZC9oZWFkZXIxLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLmhlYWRlcit4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii93b3JkL2Zvb3RlcjEueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LndvcmRwcm9jZXNzaW5nbWwuZm9vdGVyK3htbCIvPjxPdmVycmlkZSBQYXJ0TmFtZT0iL3dvcmQvZm9udFRhYmxlLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLmZvbnRUYWJsZSt4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii93b3JkL3RoZW1lL3RoZW1lMS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQudGhlbWUreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvZG9jUHJvcHMvY29yZS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtcGFja2FnZS5jb3JlLXByb3BlcnRpZXMreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIvZG9jUHJvcHMvYXBwLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC5leHRlbmRlZC1wcm9wZXJ0aWVzK3htbCIvPjxPdmVycmlkZSBQYXJ0TmFtZT0iL2RvY1Byb3BzL2N1c3RvbS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuY3VzdG9tLXByb3BlcnRpZXMreG1sIi8+PC9UeXBlcz4=","_rels/.rels":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMyIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9leHRlbmRlZC1wcm9wZXJ0aWVzIiBUYXJnZXQ9ImRvY1Byb3BzL2FwcC54bWwiLz48UmVsYXRpb25zaGlwIElkPSJySWQyIiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L3JlbGF0aW9uc2hpcHMvbWV0YWRhdGEvY29yZS1wcm9wZXJ0aWVzIiBUYXJnZXQ9ImRvY1Byb3BzL2NvcmUueG1sIi8+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9vZmZpY2VEb2N1bWVudCIgVGFyZ2V0PSJ3b3JkL2RvY3VtZW50LnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDQiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvY3VzdG9tLXByb3BlcnRpZXMiIFRhcmdldD0iZG9jUHJvcHMvY3VzdG9tLnhtbCIvPjwvUmVsYXRpb25zaGlwcz4=","customXml/_rels/item1.xml.rels":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9jdXN0b21YbWxQcm9wcyIgVGFyZ2V0PSJpdGVtUHJvcHMxLnhtbCIvPjwvUmVsYXRpb25zaGlwcz4=","customXml/_rels/item2.xml.rels":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9jdXN0b21YbWxQcm9wcyIgVGFyZ2V0PSJpdGVtUHJvcHMyLnhtbCIvPjwvUmVsYXRpb25zaGlwcz4=","customXml/item1.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/PjxnbzpnRG9jc0N1c3RvbVhtbERhdGFTdG9yYWdlIHhtbG5zOmdvPSJodHRwOi8vY3VzdG9tb294bWxzY2hlbWFzLmdvb2dsZS5jb20vIiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIiB1cmk9Ikdvb2dsZURvY3NDdXN0b21EYXRhVmVyc2lvbjIiPjxnbzpkb2NzQ3VzdG9tRGF0YSB4bWxuczpnbz0iaHR0cDovL2N1c3RvbW9veG1sc2NoZW1hcy5nb29nbGUuY29tLyIgcm91bmR0cmlwRGF0YVNpZ25hdHVyZT0iQU10eDdtaFJRL1pYVEZPTHVkUGN3bkF3NktGTC9aUW9KQT09Ij5DZ014TGpBeUNHZ3VaMnBrWjNoek1nbG9MakZtYjJJNWRHVTRBSEloTVhOMVFqZENNMUZQYjFGTFMzUTJjWEZuYUhkRVJESTRVQzFvUkd3dGIwcE88L2dvOmRvY3NDdXN0b21EYXRhPjwvZ286Z0RvY3NDdXN0b21YbWxEYXRhU3RvcmFnZT4=","customXml/item2.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBzdGFuZGFsb25lPSJubyI/PjxiOlNvdXJjZXMgeG1sbnM6Yj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvYmlibGlvZ3JhcGh5IiB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvYmlibGlvZ3JhcGh5IiBTZWxlY3RlZFN0eWxlPSJcQVBBU2l4dGhFZGl0aW9uT2ZmaWNlT25saW5lLnhzbCIgU3R5bGVOYW1lPSJBUEEiIFZlcnNpb249IjYiPjwvYjpTb3VyY2VzPg==","customXml/itemProps1.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8ZHM6ZGF0YXN0b3JlSXRlbSBkczppdGVtSUQ9InsxMTExMTExMS0xMjM0LTEyMzQtMTIzNC0xMjM0MTIzNDEyMzR9IiB4bWxuczpkcz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvY3VzdG9tWG1sIj48ZHM6c2NoZW1hUmVmcz48ZHM6c2NoZW1hUmVmIGRzOnVyaT0iaHR0cDovL2N1c3RvbW9veG1sc2NoZW1hcy5nb29nbGUuY29tLyIvPjxkczpzY2hlbWFSZWYgZHM6dXJpPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIi8+PC9kczpzY2hlbWFSZWZzPjwvZHM6ZGF0YXN0b3JlSXRlbT4=","customXml/itemProps2.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8ZHM6ZGF0YXN0b3JlSXRlbSBkczppdGVtSUQ9Ins2MERDRjYyNy0zMjQ3LTRBRUEtOUU1Ri0xMTQyQzI5QkQzOTV9IiB4bWxuczpkcz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvY3VzdG9tWG1sIj48ZHM6c2NoZW1hUmVmcz48ZHM6c2NoZW1hUmVmIGRzOnVyaT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvYmlibGlvZ3JhcGh5Ii8+PC9kczpzY2hlbWFSZWZzPjwvZHM6ZGF0YXN0b3JlSXRlbT4=","docProps/app.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFByb3BlcnRpZXMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L2V4dGVuZGVkLXByb3BlcnRpZXMiIHhtbG5zOnZ0PSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9kb2NQcm9wc1ZUeXBlcyI+PFRlbXBsYXRlPk5vcm1hbC5kb3RtPC9UZW1wbGF0ZT48VG90YWxUaW1lPjg5PC9Ub3RhbFRpbWU+PFBhZ2VzPjI8L1BhZ2VzPjxXb3Jkcz4zNTM8L1dvcmRzPjxDaGFyYWN0ZXJzPjE5MDc8L0NoYXJhY3RlcnM+PEFwcGxpY2F0aW9uPk1pY3Jvc29mdCBPZmZpY2UgV29yZDwvQXBwbGljYXRpb24+PERvY1NlY3VyaXR5PjA8L0RvY1NlY3VyaXR5PjxMaW5lcz4xNTwvTGluZXM+PFBhcmFncmFwaHM+NDwvUGFyYWdyYXBocz48U2NhbGVDcm9wPmZhbHNlPC9TY2FsZUNyb3A+PEhlYWRpbmdQYWlycz48dnQ6dmVjdG9yIHNpemU9IjIiIGJhc2VUeXBlPSJ2YXJpYW50Ij48dnQ6dmFyaWFudD48dnQ6bHBzdHI+VMOtdHVsbzwvdnQ6bHBzdHI+PC92dDp2YXJpYW50Pjx2dDp2YXJpYW50Pjx2dDppND4xPC92dDppND48L3Z0OnZhcmlhbnQ+PC92dDp2ZWN0b3I+PC9IZWFkaW5nUGFpcnM+PFRpdGxlc09mUGFydHM+PHZ0OnZlY3RvciBzaXplPSIxIiBiYXNlVHlwZT0ibHBzdHIiPjx2dDpscHN0cj48L3Z0Omxwc3RyPjwvdnQ6dmVjdG9yPjwvVGl0bGVzT2ZQYXJ0cz48Q29tcGFueT48L0NvbXBhbnk+PExpbmtzVXBUb0RhdGU+ZmFsc2U8L0xpbmtzVXBUb0RhdGU+PENoYXJhY3RlcnNXaXRoU3BhY2VzPjIyNTY8L0NoYXJhY3RlcnNXaXRoU3BhY2VzPjxTaGFyZWREb2M+ZmFsc2U8L1NoYXJlZERvYz48SHlwZXJsaW5rc0NoYW5nZWQ+ZmFsc2U8L0h5cGVybGlua3NDaGFuZ2VkPjxBcHBWZXJzaW9uPjE2LjAwMDA8L0FwcFZlcnNpb24+PC9Qcm9wZXJ0aWVzPg==","docProps/core.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPGNwOmNvcmVQcm9wZXJ0aWVzIHhtbG5zOmNwPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L21ldGFkYXRhL2NvcmUtcHJvcGVydGllcyIgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIiB4bWxuczpkY3Rlcm1zPSJodHRwOi8vcHVybC5vcmcvZGMvdGVybXMvIiB4bWxuczpkY21pdHlwZT0iaHR0cDovL3B1cmwub3JnL2RjL2RjbWl0eXBlLyIgeG1sbnM6eHNpPSJodHRwOi8vd3d3LnczLm9yZy8yMDAxL1hNTFNjaGVtYS1pbnN0YW5jZSI+PGRjOmNyZWF0b3I+Uk9TRU1BWVJFIERBUyBHUkFDQVMgTU9SRUlSQTwvZGM6Y3JlYXRvcj48Y3A6bGFzdE1vZGlmaWVkQnk+TWljaGVsZSBNZW5kZXMgQmF0aXN0YTwvY3A6bGFzdE1vZGlmaWVkQnk+PGNwOnJldmlzaW9uPjk8L2NwOnJldmlzaW9uPjxjcDpsYXN0UHJpbnRlZD4yMDI2LTAyLTI2VDE4OjE0OjAwWjwvY3A6bGFzdFByaW50ZWQ+PGRjdGVybXM6Y3JlYXRlZCB4c2k6dHlwZT0iZGN0ZXJtczpXM0NEVEYiPjIwMjYtMDctMDZUMjA6MTI6MDBaPC9kY3Rlcm1zOmNyZWF0ZWQ+PGRjdGVybXM6bW9kaWZpZWQgeHNpOnR5cGU9ImRjdGVybXM6VzNDRFRGIj4yMDI2LTA3LTA4VDE5OjM3OjAwWjwvZGN0ZXJtczptb2RpZmllZD48L2NwOmNvcmVQcm9wZXJ0aWVzPg==","docProps/custom.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFByb3BlcnRpZXMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L2N1c3RvbS1wcm9wZXJ0aWVzIiB4bWxuczp2dD0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvZG9jUHJvcHNWVHlwZXMiPjxwcm9wZXJ0eSBmbXRpZD0ie0Q1Q0RENTA1LTJFOUMtMTAxQi05Mzk3LTA4MDAyQjJDRjlBRX0iIHBpZD0iMiIgbmFtZT0iSW5mb3JtYcOnw7VlcyA0Ij48dnQ6bHB3c3RyPkluZm9ybWHDp8O1ZXMgNDwvdnQ6bHB3c3RyPjwvcHJvcGVydHk+PHByb3BlcnR5IGZtdGlkPSJ7RDVDREQ1MDUtMkU5Qy0xMDFCLTkzOTctMDgwMDJCMkNGOUFFfSIgcGlkPSIzIiBuYW1lPSJJbmZvcm1hw6fDtWVzIDIiPjx2dDpscHdzdHI+SW5mb3JtYcOnw7VlcyAyPC92dDpscHdzdHI+PC9wcm9wZXJ0eT48cHJvcGVydHkgZm10aWQ9IntENUNERDUwNS0yRTlDLTEwMUItOTM5Ny0wODAwMkIyQ0Y5QUV9IiBwaWQ9IjQiIG5hbWU9IkluZm9ybWHDp8O1ZXMgMyI+PHZ0Omxwd3N0cj5JbmZvcm1hw6fDtWVzIDM8L3Z0Omxwd3N0cj48L3Byb3BlcnR5Pjxwcm9wZXJ0eSBmbXRpZD0ie0Q1Q0RENTA1LTJFOUMtMTAxQi05Mzk3LTA4MDAyQjJDRjlBRX0iIHBpZD0iNSIgbmFtZT0iSW5mb3JtYcOnw7VlcyAxIj48dnQ6bHB3c3RyPkluZm9ybWHDp8O1ZXMgMTwvdnQ6bHB3c3RyPjwvcHJvcGVydHk+PC9Qcm9wZXJ0aWVzPg==","word/_rels/document.xml.rels":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pgo8UmVsYXRpb25zaGlwcyB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3BhY2thZ2UvMjAwNi9yZWxhdGlvbnNoaXBzIj48UmVsYXRpb25zaGlwIElkPSJySWQ4IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL2VuZG5vdGVzIiBUYXJnZXQ9ImVuZG5vdGVzLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDEzIiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL2Zvb3RlciIgVGFyZ2V0PSJmb290ZXIxLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDMiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvbnVtYmVyaW5nIiBUYXJnZXQ9Im51bWJlcmluZy54bWwiLz48UmVsYXRpb25zaGlwIElkPSJySWQ3IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL2Zvb3Rub3RlcyIgVGFyZ2V0PSJmb290bm90ZXMueG1sIi8+PFJlbGF0aW9uc2hpcCBJZD0icklkMTIiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvaGVhZGVyIiBUYXJnZXQ9ImhlYWRlcjEueG1sIi8+PFJlbGF0aW9uc2hpcCBJZD0icklkMiIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9jdXN0b21YbWwiIFRhcmdldD0iLi4vY3VzdG9tWG1sL2l0ZW0yLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDEiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvY3VzdG9tWG1sIiBUYXJnZXQ9Ii4uL2N1c3RvbVhtbC9pdGVtMS54bWwiLz48UmVsYXRpb25zaGlwIElkPSJySWQ2IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL3dlYlNldHRpbmdzIiBUYXJnZXQ9IndlYlNldHRpbmdzLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDExIiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL2ltYWdlIiBUYXJnZXQ9Im1lZGlhL2ltYWdlMS5lbWYiLz48UmVsYXRpb25zaGlwIElkPSJySWQ1IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL3NldHRpbmdzIiBUYXJnZXQ9InNldHRpbmdzLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDE1IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL3RoZW1lIiBUYXJnZXQ9InRoZW1lL3RoZW1lMS54bWwiLz48UmVsYXRpb25zaGlwIElkPSJySWQ0IiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL3N0eWxlcyIgVGFyZ2V0PSJzdHlsZXMueG1sIi8+PFJlbGF0aW9uc2hpcCBJZD0icklkMTQiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvZm9udFRhYmxlIiBUYXJnZXQ9ImZvbnRUYWJsZS54bWwiLz48L1JlbGF0aW9uc2hpcHM+","word/_rels/header1.xml.rels":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9pbWFnZSIgVGFyZ2V0PSJtZWRpYS9pbWFnZTIucG5nIi8+PC9SZWxhdGlvbnNoaXBzPg==","word/document.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pgo8dzpkb2N1bWVudCB4bWxuczp3cGM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0NhbnZhcyIgeG1sbnM6Y3g9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNC9jaGFydGV4IiB4bWxuczpjeDE9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNS85LzgvY2hhcnRleCIgeG1sbnM6Y3gyPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTUvMTAvMjEvY2hhcnRleCIgeG1sbnM6Y3gzPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS85L2NoYXJ0ZXgiIHhtbG5zOmN4ND0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTAvY2hhcnRleCIgeG1sbnM6Y3g1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMS9jaGFydGV4IiB4bWxuczpjeDY9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzEyL2NoYXJ0ZXgiIHhtbG5zOmN4Nz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTMvY2hhcnRleCIgeG1sbnM6Y3g4PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xNC9jaGFydGV4IiB4bWxuczptYz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL21hcmt1cC1jb21wYXRpYmlsaXR5LzIwMDYiIHhtbG5zOmFpbms9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi9pbmsiIHhtbG5zOmFtM2Q9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNy9tb2RlbDNkIiB4bWxuczpvPSJ1cm46c2NoZW1hcy1taWNyb3NvZnQtY29tOm9mZmljZTpvZmZpY2UiIHhtbG5zOm9lbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvMjAxOS9leHRsc3QiIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiIHhtbG5zOm09Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L21hdGgiIHhtbG5zOnY9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206dm1sIiB4bWxuczp3cDE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdEcmF3aW5nIiB4bWxuczp3cD0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL2RyYXdpbmdtbC8yMDA2L3dvcmRwcm9jZXNzaW5nRHJhd2luZyIgeG1sbnM6dzEwPSJ1cm46c2NoZW1hcy1taWNyb3NvZnQtY29tOm9mZmljZTp3b3JkIiB4bWxuczp3PSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvd29yZHByb2Nlc3NpbmdtbC8yMDA2L21haW4iIHhtbG5zOncxND0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRtbCIgeG1sbnM6dzE1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTIvd29yZG1sIiB4bWxuczp3MTZjZXg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwvY2V4IiB4bWxuczp3MTZjaWQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNi93b3JkbWwvY2lkIiB4bWxuczp3MTY9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwiIHhtbG5zOncxNmR1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjMvd29yZG1sL3dvcmQxNmR1IiB4bWxuczp3MTZzZHRkaD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDIwL3dvcmRtbC9zZHRkYXRhaGFzaCIgeG1sbnM6dzE2c2R0Zmw9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyNC93b3JkbWwvc2R0Zm9ybWF0bG9jayIgeG1sbnM6dzE2c2U9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNS93b3JkbWwvc3ltZXgiIHhtbG5zOndwZz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nR3JvdXAiIHhtbG5zOndwaT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nSW5rIiB4bWxuczp3bmU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAwNi93b3JkbWwiIHhtbG5zOndwcz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nU2hhcGUiIG1jOklnbm9yYWJsZT0idzE0IHcxNSB3MTZzZSB3MTZjaWQgdzE2IHcxNmNleCB3MTZzZHRkaCB3MTZzZHRmbCB3MTZkdSB3cDE0Ij48dzpib2R5PjwhLS1DT1JQTy0tPjx3OnNlY3RQciB3OnJzaWRSPSIwMEI4MDRCNyI+PHc6aGVhZGVyUmVmZXJlbmNlIHc6dHlwZT0iZGVmYXVsdCIgcjppZD0icklkMTIiLz48dzpmb290ZXJSZWZlcmVuY2Ugdzp0eXBlPSJkZWZhdWx0IiByOmlkPSJySWQxMyIvPjx3OnBnU3ogdzp3PSIxMTkwNiIgdzpoPSIxNjgzOCIvPjx3OnBnTWFyIHc6dG9wPSIxMTM0IiB3OnJpZ2h0PSIxMTM0IiB3OmJvdHRvbT0iMTEzNCIgdzpsZWZ0PSIxNDE4IiB3OmhlYWRlcj0iNDI1IiB3OmZvb3Rlcj0iNzIwIiB3Omd1dHRlcj0iMCIvPjx3OnBnTnVtVHlwZSB3OnN0YXJ0PSIxIi8+PHc6Y29scyB3OnNwYWNlPSI3MjAiLz48L3c6c2VjdFByPjwvdzpib2R5Pjwvdzpkb2N1bWVudD4=","word/endnotes.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6ZW5kbm90ZXMgeG1sbnM6d3BjPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdDYW52YXMiIHhtbG5zOmN4PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTQvY2hhcnRleCIgeG1sbnM6Y3gxPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTUvOS84L2NoYXJ0ZXgiIHhtbG5zOmN4Mj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE1LzEwLzIxL2NoYXJ0ZXgiIHhtbG5zOmN4Mz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvOS9jaGFydGV4IiB4bWxuczpjeDQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzEwL2NoYXJ0ZXgiIHhtbG5zOmN4NT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTEvY2hhcnRleCIgeG1sbnM6Y3g2PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMi9jaGFydGV4IiB4bWxuczpjeDc9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzEzL2NoYXJ0ZXgiIHhtbG5zOmN4OD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTQvY2hhcnRleCIgeG1sbnM6bWM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9tYXJrdXAtY29tcGF0aWJpbGl0eS8yMDA2IiB4bWxuczphaW5rPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvaW5rIiB4bWxuczphbTNkPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTcvbW9kZWwzZCIgeG1sbnM6bz0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTpvZmZpY2U6b2ZmaWNlIiB4bWxuczpvZWw9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlLzIwMTkvZXh0bHN0IiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIiB4bWxuczptPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9tYXRoIiB4bWxuczp2PSJ1cm46c2NoZW1hcy1taWNyb3NvZnQtY29tOnZtbCIgeG1sbnM6d3AxND0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nRHJhd2luZyIgeG1sbnM6d3A9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9kcmF3aW5nbWwvMjAwNi93b3JkcHJvY2Vzc2luZ0RyYXdpbmciIHhtbG5zOncxMD0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTpvZmZpY2U6d29yZCIgeG1sbnM6dz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3dvcmRwcm9jZXNzaW5nbWwvMjAwNi9tYWluIiB4bWxuczp3MTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkbWwiIHhtbG5zOncxNT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEyL3dvcmRtbCIgeG1sbnM6dzE2Y2V4PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTgvd29yZG1sL2NleCIgeG1sbnM6dzE2Y2lkPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTYvd29yZG1sL2NpZCIgeG1sbnM6dzE2PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTgvd29yZG1sIiB4bWxuczp3MTZkdT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDIzL3dvcmRtbC93b3JkMTZkdSIgeG1sbnM6dzE2c2R0ZGg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMC93b3JkbWwvc2R0ZGF0YWhhc2giIHhtbG5zOncxNnNkdGZsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjQvd29yZG1sL3NkdGZvcm1hdGxvY2siIHhtbG5zOncxNnNlPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTUvd29yZG1sL3N5bWV4IiB4bWxuczp3cGc9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0dyb3VwIiB4bWxuczp3cGk9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0luayIgeG1sbnM6d25lPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMDYvd29yZG1sIiB4bWxuczp3cHM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ1NoYXBlIiBtYzpJZ25vcmFibGU9IncxNCB3MTUgdzE2c2UgdzE2Y2lkIHcxNiB3MTZjZXggdzE2c2R0ZGggdzE2c2R0ZmwgdzE2ZHUgd3AxNCI+PHc6ZW5kbm90ZSB3OnR5cGU9InNlcGFyYXRvciIgdzppZD0iLTEiPjx3OnAgdzE0OnBhcmFJZD0iMjkwMDI1OEQiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDBFNzgzNSIgdzpyc2lkUkRlZmF1bHQ9IjAwMEU3ODM1Ij48dzpyPjx3OnNlcGFyYXRvci8+PC93OnI+PC93OnA+PC93OmVuZG5vdGU+PHc6ZW5kbm90ZSB3OnR5cGU9ImNvbnRpbnVhdGlvblNlcGFyYXRvciIgdzppZD0iMCI+PHc6cCB3MTQ6cGFyYUlkPSI2OTRFMTEwNiIgdzE0OnRleHRJZD0iNzc3Nzc3NzciIHc6cnNpZFI9IjAwMEU3ODM1IiB3OnJzaWRSRGVmYXVsdD0iMDAwRTc4MzUiPjx3OnI+PHc6Y29udGludWF0aW9uU2VwYXJhdG9yLz48L3c6cj48L3c6cD48L3c6ZW5kbm90ZT48L3c6ZW5kbm90ZXM+","word/fontTable.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6Zm9udHMgeG1sbnM6bWM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9tYXJrdXAtY29tcGF0aWJpbGl0eS8yMDA2IiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIiB4bWxuczp3PSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvd29yZHByb2Nlc3NpbmdtbC8yMDA2L21haW4iIHhtbG5zOncxND0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRtbCIgeG1sbnM6dzE1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTIvd29yZG1sIiB4bWxuczp3MTZjZXg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwvY2V4IiB4bWxuczp3MTZjaWQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNi93b3JkbWwvY2lkIiB4bWxuczp3MTY9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwiIHhtbG5zOncxNmR1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjMvd29yZG1sL3dvcmQxNmR1IiB4bWxuczp3MTZzZHRkaD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDIwL3dvcmRtbC9zZHRkYXRhaGFzaCIgeG1sbnM6dzE2c2R0Zmw9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyNC93b3JkbWwvc2R0Zm9ybWF0bG9jayIgeG1sbnM6dzE2c2U9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNS93b3JkbWwvc3ltZXgiIG1jOklnbm9yYWJsZT0idzE0IHcxNSB3MTZzZSB3MTZjaWQgdzE2IHcxNmNleCB3MTZzZHRkaCB3MTZzZHRmbCB3MTZkdSI+PHc6Zm9udCB3Om5hbWU9IlRpbWVzIE5ldyBSb21hbiI+PHc6cGFub3NlMSB3OnZhbD0iMDIwMjA2MDMwNTA0MDUwMjAzMDQiLz48dzpjaGFyc2V0IHc6dmFsPSIwMCIvPjx3OmZhbWlseSB3OnZhbD0icm9tYW4iLz48dzpwaXRjaCB3OnZhbD0idmFyaWFibGUiLz48dzpzaWcgdzp1c2IwPSJFMDAwMkVGRiIgdzp1c2IxPSJDMDAwNzg1QiIgdzp1c2IyPSIwMDAwMDAwOSIgdzp1c2IzPSIwMDAwMDAwMCIgdzpjc2IwPSIwMDAwMDFGRiIgdzpjc2IxPSIwMDAwMDAwMCIvPjwvdzpmb250Pjx3OmZvbnQgdzpuYW1lPSJTeW1ib2wiPjx3OnBhbm9zZTEgdzp2YWw9IjA1MDUwMTAyMDEwNzA2MDIwNTA3Ii8+PHc6Y2hhcnNldCB3OnZhbD0iMDIiLz48dzpmYW1pbHkgdzp2YWw9InJvbWFuIi8+PHc6cGl0Y2ggdzp2YWw9InZhcmlhYmxlIi8+PHc6c2lnIHc6dXNiMD0iMDAwMDAwMDAiIHc6dXNiMT0iMTAwMDAwMDAiIHc6dXNiMj0iMDAwMDAwMDAiIHc6dXNiMz0iMDAwMDAwMDAiIHc6Y3NiMD0iODAwMDAwMDAiIHc6Y3NiMT0iMDAwMDAwMDAiLz48L3c6Zm9udD48dzpmb250IHc6bmFtZT0iQ291cmllciBOZXciPjx3OnBhbm9zZTEgdzp2YWw9IjAyMDcwMzA5MDIwMjA1MDIwNDA0Ii8+PHc6Y2hhcnNldCB3OnZhbD0iMDAiLz48dzpmYW1pbHkgdzp2YWw9Im1vZGVybiIvPjx3OnBpdGNoIHc6dmFsPSJmaXhlZCIvPjx3OnNpZyB3OnVzYjA9IkUwMDAyRUZGIiB3OnVzYjE9IkMwMDA3ODQzIiB3OnVzYjI9IjAwMDAwMDA5IiB3OnVzYjM9IjAwMDAwMDAwIiB3OmNzYjA9IjAwMDAwMUZGIiB3OmNzYjE9IjAwMDAwMDAwIi8+PC93OmZvbnQ+PHc6Zm9udCB3Om5hbWU9IldpbmdkaW5ncyI+PHc6cGFub3NlMSB3OnZhbD0iMDUwMDAwMDAwMDAwMDAwMDAwMDAiLz48dzpjaGFyc2V0IHc6dmFsPSIwMiIvPjx3OmZhbWlseSB3OnZhbD0iYXV0byIvPjx3OnBpdGNoIHc6dmFsPSJ2YXJpYWJsZSIvPjx3OnNpZyB3OnVzYjA9IjAwMDAwMDAwIiB3OnVzYjE9IjEwMDAwMDAwIiB3OnVzYjI9IjAwMDAwMDAwIiB3OnVzYjM9IjAwMDAwMDAwIiB3OmNzYjA9IjgwMDAwMDAwIiB3OmNzYjE9IjAwMDAwMDAwIi8+PC93OmZvbnQ+PHc6Zm9udCB3Om5hbWU9Ikdlb3JnaWEiPjx3OnBhbm9zZTEgdzp2YWw9IjAyMDQwNTAyMDUwNDA1MDIwMzAzIi8+PHc6Y2hhcnNldCB3OnZhbD0iMDAiLz48dzpmYW1pbHkgdzp2YWw9InJvbWFuIi8+PHc6cGl0Y2ggdzp2YWw9InZhcmlhYmxlIi8+PHc6c2lnIHc6dXNiMD0iMDAwMDAyODciIHc6dXNiMT0iMDAwMDAwMDAiIHc6dXNiMj0iMDAwMDAwMDAiIHc6dXNiMz0iMDAwMDAwMDAiIHc6Y3NiMD0iMDAwMDAwOUYiIHc6Y3NiMT0iMDAwMDAwMDAiLz48L3c6Zm9udD48dzpmb250IHc6bmFtZT0iU2Vnb2UgVUkiPjx3OnBhbm9zZTEgdzp2YWw9IjAyMEIwNTAyMDQwMjA0MDIwMjAzIi8+PHc6Y2hhcnNldCB3OnZhbD0iMDAiLz48dzpmYW1pbHkgdzp2YWw9InN3aXNzIi8+PHc6cGl0Y2ggdzp2YWw9InZhcmlhYmxlIi8+PHc6c2lnIHc6dXNiMD0iRTQwMDJFRkYiIHc6dXNiMT0iQzAwMEU0N0YiIHc6dXNiMj0iMDAwMDAwMDkiIHc6dXNiMz0iMDAwMDAwMDAiIHc6Y3NiMD0iMDAwMDAxRkYiIHc6Y3NiMT0iMDAwMDAwMDAiLz48L3c6Zm9udD48dzpmb250IHc6bmFtZT0iQXJpYWwiPjx3OnBhbm9zZTEgdzp2YWw9IjAyMEIwNjA0MDIwMjAyMDIwMjA0Ii8+PHc6Y2hhcnNldCB3OnZhbD0iMDAiLz48dzpmYW1pbHkgdzp2YWw9InN3aXNzIi8+PHc6cGl0Y2ggdzp2YWw9InZhcmlhYmxlIi8+PHc6c2lnIHc6dXNiMD0iRTAwMDJFRkYiIHc6dXNiMT0iQzAwMDc4NUIiIHc6dXNiMj0iMDAwMDAwMDkiIHc6dXNiMz0iMDAwMDAwMDAiIHc6Y3NiMD0iMDAwMDAxRkYiIHc6Y3NiMT0iMDAwMDAwMDAiLz48L3c6Zm9udD48dzpmb250IHc6bmFtZT0iQ2FsaWJyaSI+PHc6cGFub3NlMSB3OnZhbD0iMDIwRjA1MDIwMjAyMDQwMzAyMDQiLz48dzpjaGFyc2V0IHc6dmFsPSIwMCIvPjx3OmZhbWlseSB3OnZhbD0ic3dpc3MiLz48dzpwaXRjaCB3OnZhbD0idmFyaWFibGUiLz48dzpzaWcgdzp1c2IwPSJFNDAwMkVGRiIgdzp1c2IxPSJDMjAwMjQ3QiIgdzp1c2IyPSIwMDAwMDAwOSIgdzp1c2IzPSIwMDAwMDAwMCIgdzpjc2IwPSIwMDAwMDFGRiIgdzpjc2IxPSIwMDAwMDAwMCIvPjwvdzpmb250Pjx3OmZvbnQgdzpuYW1lPSJDYW1icmlhIj48dzpwYW5vc2UxIHc6dmFsPSIwMjA0MDUwMzA1MDQwNjAzMDIwNCIvPjx3OmNoYXJzZXQgdzp2YWw9IjAwIi8+PHc6ZmFtaWx5IHc6dmFsPSJyb21hbiIvPjx3OnBpdGNoIHc6dmFsPSJ2YXJpYWJsZSIvPjx3OnNpZyB3OnVzYjA9IkUwMDAwNkZGIiB3OnVzYjE9IjQyMDAyNEZGIiB3OnVzYjI9IjAyMDAwMDAwIiB3OnVzYjM9IjAwMDAwMDAwIiB3OmNzYjA9IjAwMDAwMTlGIiB3OmNzYjE9IjAwMDAwMDAwIi8+PC93OmZvbnQ+PC93OmZvbnRzPg==","word/footer1.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6ZnRyIHhtbG5zOndwYz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nQ2FudmFzIiB4bWxuczpjeD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE0L2NoYXJ0ZXgiIHhtbG5zOmN4MT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE1LzkvOC9jaGFydGV4IiB4bWxuczpjeDI9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNS8xMC8yMS9jaGFydGV4IiB4bWxuczpjeDM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzkvY2hhcnRleCIgeG1sbnM6Y3g0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMC9jaGFydGV4IiB4bWxuczpjeDU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzExL2NoYXJ0ZXgiIHhtbG5zOmN4Nj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTIvY2hhcnRleCIgeG1sbnM6Y3g3PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMy9jaGFydGV4IiB4bWxuczpjeDg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzE0L2NoYXJ0ZXgiIHhtbG5zOm1jPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvbWFya3VwLWNvbXBhdGliaWxpdHkvMjAwNiIgeG1sbnM6YWluaz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2L2luayIgeG1sbnM6YW0zZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE3L21vZGVsM2QiIHhtbG5zOm89InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOm9mZmljZSIgeG1sbnM6b2VsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS8yMDE5L2V4dGxzdCIgeG1sbnM6cj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcyIgeG1sbnM6bT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvbWF0aCIgeG1sbnM6dj0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTp2bWwiIHhtbG5zOndwMTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0RyYXdpbmciIHhtbG5zOndwPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvZHJhd2luZ21sLzIwMDYvd29yZHByb2Nlc3NpbmdEcmF3aW5nIiB4bWxuczp3MTA9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOndvcmQiIHhtbG5zOnc9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy93b3JkcHJvY2Vzc2luZ21sLzIwMDYvbWFpbiIgeG1sbnM6dzE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZG1sIiB4bWxuczp3MTU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMi93b3JkbWwiIHhtbG5zOncxNmNleD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbC9jZXgiIHhtbG5zOncxNmNpZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE2L3dvcmRtbC9jaWQiIHhtbG5zOncxNj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbCIgeG1sbnM6dzE2ZHU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMy93b3JkbWwvd29yZDE2ZHUiIHhtbG5zOncxNnNkdGRoPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjAvd29yZG1sL3NkdGRhdGFoYXNoIiB4bWxuczp3MTZzZHRmbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDI0L3dvcmRtbC9zZHRmb3JtYXRsb2NrIiB4bWxuczp3MTZzZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE1L3dvcmRtbC9zeW1leCIgeG1sbnM6d3BnPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdHcm91cCIgeG1sbnM6d3BpPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdJbmsiIHhtbG5zOnduZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDA2L3dvcmRtbCIgeG1sbnM6d3BzPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdTaGFwZSIgbWM6SWdub3JhYmxlPSJ3MTQgdzE1IHcxNnNlIHcxNmNpZCB3MTYgdzE2Y2V4IHcxNnNkdGRoIHcxNnNkdGZsIHcxNmR1IHdwMTQiPjx3OnAgdzE0OnBhcmFJZD0iMThGMjJCNjQiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDk5MzdDNSIgdzpyc2lkUkRlZmF1bHQ9IjAwOTkzN0M1Ij48dzpwUHI+PHc6cEJkcj48dzp0b3Agdzp2YWw9Im5pbCIvPjx3OmxlZnQgdzp2YWw9Im5pbCIvPjx3OmJvdHRvbSB3OnZhbD0ibmlsIi8+PHc6cmlnaHQgdzp2YWw9Im5pbCIvPjx3OmJldHdlZW4gdzp2YWw9Im5pbCIvPjwvdzpwQmRyPjx3OnRhYnM+PHc6dGFiIHc6dmFsPSJjZW50ZXIiIHc6cG9zPSI0MjUyIi8+PHc6dGFiIHc6dmFsPSJyaWdodCIgdzpwb3M9Ijg1MDQiLz48L3c6dGFicz48dzpyUHI+PHc6Y29sb3Igdzp2YWw9IjAwMDAwMCIvPjwvdzpyUHI+PC93OnBQcj48L3c6cD48dzpwIHcxNDpwYXJhSWQ9IjFENzc2NTgyIiB3MTQ6dGV4dElkPSI3Nzc3Nzc3NyIgdzpyc2lkUj0iMDA5OTM3QzUiIHc6cnNpZFJEZWZhdWx0PSIwMDk5MzdDNSI+PHc6cFByPjx3OnBCZHI+PHc6dG9wIHc6dmFsPSJuaWwiLz48dzpsZWZ0IHc6dmFsPSJuaWwiLz48dzpib3R0b20gdzp2YWw9Im5pbCIvPjx3OnJpZ2h0IHc6dmFsPSJuaWwiLz48dzpiZXR3ZWVuIHc6dmFsPSJuaWwiLz48L3c6cEJkcj48dzp0YWJzPjx3OnRhYiB3OnZhbD0iY2VudGVyIiB3OnBvcz0iNDI1MiIvPjx3OnRhYiB3OnZhbD0icmlnaHQiIHc6cG9zPSI4NTA0Ii8+PC93OnRhYnM+PHc6clByPjx3OmNvbG9yIHc6dmFsPSIwMDAwMDAiLz48L3c6clByPjwvdzpwUHI+PC93OnA+PC93OmZ0cj4=","word/footnotes.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6Zm9vdG5vdGVzIHhtbG5zOndwYz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nQ2FudmFzIiB4bWxuczpjeD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE0L2NoYXJ0ZXgiIHhtbG5zOmN4MT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE1LzkvOC9jaGFydGV4IiB4bWxuczpjeDI9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNS8xMC8yMS9jaGFydGV4IiB4bWxuczpjeDM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzkvY2hhcnRleCIgeG1sbnM6Y3g0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMC9jaGFydGV4IiB4bWxuczpjeDU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzExL2NoYXJ0ZXgiIHhtbG5zOmN4Nj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTIvY2hhcnRleCIgeG1sbnM6Y3g3PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMy9jaGFydGV4IiB4bWxuczpjeDg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzE0L2NoYXJ0ZXgiIHhtbG5zOm1jPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvbWFya3VwLWNvbXBhdGliaWxpdHkvMjAwNiIgeG1sbnM6YWluaz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2L2luayIgeG1sbnM6YW0zZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE3L21vZGVsM2QiIHhtbG5zOm89InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOm9mZmljZSIgeG1sbnM6b2VsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS8yMDE5L2V4dGxzdCIgeG1sbnM6cj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcyIgeG1sbnM6bT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvbWF0aCIgeG1sbnM6dj0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTp2bWwiIHhtbG5zOndwMTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0RyYXdpbmciIHhtbG5zOndwPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvZHJhd2luZ21sLzIwMDYvd29yZHByb2Nlc3NpbmdEcmF3aW5nIiB4bWxuczp3MTA9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOndvcmQiIHhtbG5zOnc9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy93b3JkcHJvY2Vzc2luZ21sLzIwMDYvbWFpbiIgeG1sbnM6dzE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZG1sIiB4bWxuczp3MTU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMi93b3JkbWwiIHhtbG5zOncxNmNleD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbC9jZXgiIHhtbG5zOncxNmNpZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE2L3dvcmRtbC9jaWQiIHhtbG5zOncxNj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbCIgeG1sbnM6dzE2ZHU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMy93b3JkbWwvd29yZDE2ZHUiIHhtbG5zOncxNnNkdGRoPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjAvd29yZG1sL3NkdGRhdGFoYXNoIiB4bWxuczp3MTZzZHRmbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDI0L3dvcmRtbC9zZHRmb3JtYXRsb2NrIiB4bWxuczp3MTZzZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE1L3dvcmRtbC9zeW1leCIgeG1sbnM6d3BnPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdHcm91cCIgeG1sbnM6d3BpPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdJbmsiIHhtbG5zOnduZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDA2L3dvcmRtbCIgeG1sbnM6d3BzPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdTaGFwZSIgbWM6SWdub3JhYmxlPSJ3MTQgdzE1IHcxNnNlIHcxNmNpZCB3MTYgdzE2Y2V4IHcxNnNkdGRoIHcxNnNkdGZsIHcxNmR1IHdwMTQiPjx3OmZvb3Rub3RlIHc6dHlwZT0ic2VwYXJhdG9yIiB3OmlkPSItMSI+PHc6cCB3MTQ6cGFyYUlkPSI1RUU2NEIzMSIgdzE0OnRleHRJZD0iNzc3Nzc3NzciIHc6cnNpZFI9IjAwMEU3ODM1IiB3OnJzaWRSRGVmYXVsdD0iMDAwRTc4MzUiPjx3OnI+PHc6c2VwYXJhdG9yLz48L3c6cj48L3c6cD48L3c6Zm9vdG5vdGU+PHc6Zm9vdG5vdGUgdzp0eXBlPSJjb250aW51YXRpb25TZXBhcmF0b3IiIHc6aWQ9IjAiPjx3OnAgdzE0OnBhcmFJZD0iNkQ2Q0RCMzIiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDBFNzgzNSIgdzpyc2lkUkRlZmF1bHQ9IjAwMEU3ODM1Ij48dzpyPjx3OmNvbnRpbnVhdGlvblNlcGFyYXRvci8+PC93OnI+PC93OnA+PC93OmZvb3Rub3RlPjwvdzpmb290bm90ZXM+","word/header1.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6aGRyIHhtbG5zOndwYz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nQ2FudmFzIiB4bWxuczpjeD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE0L2NoYXJ0ZXgiIHhtbG5zOmN4MT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE1LzkvOC9jaGFydGV4IiB4bWxuczpjeDI9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNS8xMC8yMS9jaGFydGV4IiB4bWxuczpjeDM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzkvY2hhcnRleCIgeG1sbnM6Y3g0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMC9jaGFydGV4IiB4bWxuczpjeDU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzExL2NoYXJ0ZXgiIHhtbG5zOmN4Nj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTIvY2hhcnRleCIgeG1sbnM6Y3g3PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMy9jaGFydGV4IiB4bWxuczpjeDg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzE0L2NoYXJ0ZXgiIHhtbG5zOm1jPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvbWFya3VwLWNvbXBhdGliaWxpdHkvMjAwNiIgeG1sbnM6YWluaz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2L2luayIgeG1sbnM6YW0zZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE3L21vZGVsM2QiIHhtbG5zOm89InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOm9mZmljZSIgeG1sbnM6b2VsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS8yMDE5L2V4dGxzdCIgeG1sbnM6cj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcyIgeG1sbnM6bT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvbWF0aCIgeG1sbnM6dj0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTp2bWwiIHhtbG5zOndwMTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0RyYXdpbmciIHhtbG5zOndwPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvZHJhd2luZ21sLzIwMDYvd29yZHByb2Nlc3NpbmdEcmF3aW5nIiB4bWxuczp3MTA9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOndvcmQiIHhtbG5zOnc9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy93b3JkcHJvY2Vzc2luZ21sLzIwMDYvbWFpbiIgeG1sbnM6dzE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZG1sIiB4bWxuczp3MTU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMi93b3JkbWwiIHhtbG5zOncxNmNleD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbC9jZXgiIHhtbG5zOncxNmNpZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE2L3dvcmRtbC9jaWQiIHhtbG5zOncxNj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbCIgeG1sbnM6dzE2ZHU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMy93b3JkbWwvd29yZDE2ZHUiIHhtbG5zOncxNnNkdGRoPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjAvd29yZG1sL3NkdGRhdGFoYXNoIiB4bWxuczp3MTZzZHRmbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDI0L3dvcmRtbC9zZHRmb3JtYXRsb2NrIiB4bWxuczp3MTZzZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE1L3dvcmRtbC9zeW1leCIgeG1sbnM6d3BnPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdHcm91cCIgeG1sbnM6d3BpPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdJbmsiIHhtbG5zOnduZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDA2L3dvcmRtbCIgeG1sbnM6d3BzPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdTaGFwZSIgbWM6SWdub3JhYmxlPSJ3MTQgdzE1IHcxNnNlIHcxNmNpZCB3MTYgdzE2Y2V4IHcxNnNkdGRoIHcxNnNkdGZsIHcxNmR1IHdwMTQiPjx3OnAgdzE0OnBhcmFJZD0iNTMyRTUxMEYiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDk5MzdDNSIgdzpyc2lkUkRlZmF1bHQ9IjAwOTkzN0M1Ij48dzpwUHI+PHc6cEJkcj48dzp0b3Agdzp2YWw9Im5pbCIvPjx3OmxlZnQgdzp2YWw9Im5pbCIvPjx3OmJvdHRvbSB3OnZhbD0ibmlsIi8+PHc6cmlnaHQgdzp2YWw9Im5pbCIvPjx3OmJldHdlZW4gdzp2YWw9Im5pbCIvPjwvdzpwQmRyPjx3OnRhYnM+PHc6dGFiIHc6dmFsPSJjZW50ZXIiIHc6cG9zPSI0ODE4Ii8+PHc6dGFiIHc6dmFsPSJyaWdodCIgdzpwb3M9Ijk2MzciLz48L3c6dGFicz48dzpqYyB3OnZhbD0iY2VudGVyIi8+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJBcmlhbCIgdzplYXN0QXNpYT0iQXJpYWwiIHc6aEFuc2k9IkFyaWFsIiB3OmNzPSJBcmlhbCIvPjx3OmNvbG9yIHc6dmFsPSIwMDAwMDAiLz48dzpzeiB3OnZhbD0iMjAiLz48dzpzekNzIHc6dmFsPSIyMCIvPjwvdzpyUHI+PC93OnBQcj48L3c6cD48dzpwIHcxNDpwYXJhSWQ9IjMyRTg5OEE2IiB3MTQ6dGV4dElkPSI3Nzc3Nzc3NyIgdzpyc2lkUj0iMDA5OTM3QzUiIHc6cnNpZFJEZWZhdWx0PSIwMDk5MzdDNSI+PHc6cFByPjx3OnBCZHI+PHc6dG9wIHc6dmFsPSJuaWwiLz48dzpsZWZ0IHc6dmFsPSJuaWwiLz48dzpib3R0b20gdzp2YWw9Im5pbCIvPjx3OnJpZ2h0IHc6dmFsPSJuaWwiLz48dzpiZXR3ZWVuIHc6dmFsPSJuaWwiLz48L3c6cEJkcj48dzp0YWJzPjx3OnRhYiB3OnZhbD0iY2VudGVyIiB3OnBvcz0iNDgxOCIvPjx3OnRhYiB3OnZhbD0icmlnaHQiIHc6cG9zPSI5NjM3Ii8+PC93OnRhYnM+PHc6amMgdzp2YWw9ImNlbnRlciIvPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iQXJpYWwiIHc6ZWFzdEFzaWE9IkFyaWFsIiB3OmhBbnNpPSJBcmlhbCIgdzpjcz0iQXJpYWwiLz48dzpjb2xvciB3OnZhbD0iMDAwMDAwIi8+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpwUHI+PHc6cj48dzpyUHI+PHc6ckZvbnRzIHc6YXNjaWk9IkFyaWFsIiB3OmVhc3RBc2lhPSJBcmlhbCIgdzpoQW5zaT0iQXJpYWwiIHc6Y3M9IkFyaWFsIi8+PHc6bm9Qcm9vZi8+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjx3OmRyYXdpbmc+PHdwOmlubGluZSBkaXN0VD0iMCIgZGlzdEI9IjAiIGRpc3RMPSIwIiBkaXN0Uj0iMCIgd3AxNDphbmNob3JJZD0iMjIyRkEzMTAiIHdwMTQ6ZWRpdElkPSIxODhGNkZCMCI+PHdwOmV4dGVudCBjeD0iNzA0ODUwIiBjeT0iNjg1ODAwIi8+PHdwOmVmZmVjdEV4dGVudCBsPSIwIiB0PSIwIiByPSIwIiBiPSIwIi8+PHdwOmRvY1ByIGlkPSIxMDM0NDIzMjgyIiBuYW1lPSJpbWFnZTEucG5nIi8+PHdwOmNOdkdyYXBoaWNGcmFtZVByLz48YTpncmFwaGljIHhtbG5zOmE9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9kcmF3aW5nbWwvMjAwNi9tYWluIj48YTpncmFwaGljRGF0YSB1cmk9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9kcmF3aW5nbWwvMjAwNi9waWN0dXJlIj48cGljOnBpYyB4bWxuczpwaWM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9kcmF3aW5nbWwvMjAwNi9waWN0dXJlIj48cGljOm52UGljUHI+PHBpYzpjTnZQciBpZD0iMCIgbmFtZT0iaW1hZ2UxLnBuZyIvPjxwaWM6Y052UGljUHIgcHJlZmVyUmVsYXRpdmVSZXNpemU9IjAiLz48L3BpYzpudlBpY1ByPjxwaWM6YmxpcEZpbGw+PGE6YmxpcCByOmVtYmVkPSJySWQxIi8+PGE6c3JjUmVjdCBsPSItNzkiIHQ9Ii02OSIgcj0iLTc4IiBiPSItNjciLz48YTpzdHJldGNoPjxhOmZpbGxSZWN0Lz48L2E6c3RyZXRjaD48L3BpYzpibGlwRmlsbD48cGljOnNwUHI+PGE6eGZybT48YTpvZmYgeD0iMCIgeT0iMCIvPjxhOmV4dCBjeD0iNzA0ODUwIiBjeT0iNjg1ODAwIi8+PC9hOnhmcm0+PGE6cHJzdEdlb20gcHJzdD0icmVjdCI+PGE6YXZMc3QvPjwvYTpwcnN0R2VvbT48YTpsbi8+PC9waWM6c3BQcj48L3BpYzpwaWM+PC9hOmdyYXBoaWNEYXRhPjwvYTpncmFwaGljPjwvd3A6aW5saW5lPjwvdzpkcmF3aW5nPjwvdzpyPjwvdzpwPjx3OnAgdzE0OnBhcmFJZD0iMjAzNEQ2REYiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDk5MzdDNSIgdzpyc2lkUkRlZmF1bHQ9IjAwOTkzN0M1Ij48dzpwUHI+PHc6cEJkcj48dzp0b3Agdzp2YWw9Im5pbCIvPjx3OmxlZnQgdzp2YWw9Im5pbCIvPjx3OmJvdHRvbSB3OnZhbD0ibmlsIi8+PHc6cmlnaHQgdzp2YWw9Im5pbCIvPjx3OmJldHdlZW4gdzp2YWw9Im5pbCIvPjwvdzpwQmRyPjx3OnRhYnM+PHc6dGFiIHc6dmFsPSJjZW50ZXIiIHc6cG9zPSI0ODE4Ii8+PHc6dGFiIHc6dmFsPSJyaWdodCIgdzpwb3M9Ijk2MzciLz48L3c6dGFicz48dzpqYyB3OnZhbD0iY2VudGVyIi8+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJBcmlhbCIgdzplYXN0QXNpYT0iQXJpYWwiIHc6aEFuc2k9IkFyaWFsIiB3OmNzPSJBcmlhbCIvPjx3OmNvbG9yIHc6dmFsPSIwMDAwMDAiLz48dzpzeiB3OnZhbD0iMjAiLz48dzpzekNzIHc6dmFsPSIyMCIvPjwvdzpyUHI+PC93OnBQcj48L3c6cD48dzpwIHcxNDpwYXJhSWQ9IjI2MjNGNjMxIiB3MTQ6dGV4dElkPSI3Nzc3Nzc3NyIgdzpyc2lkUj0iMDA5OTM3QzUiIHc6cnNpZFJEZWZhdWx0PSIwMDk5MzdDNSI+PHc6cFByPjx3OnBCZHI+PHc6dG9wIHc6dmFsPSJuaWwiLz48dzpsZWZ0IHc6dmFsPSJuaWwiLz48dzpib3R0b20gdzp2YWw9Im5pbCIvPjx3OnJpZ2h0IHc6dmFsPSJuaWwiLz48dzpiZXR3ZWVuIHc6dmFsPSJuaWwiLz48L3c6cEJkcj48dzp0YWJzPjx3OnRhYiB3OnZhbD0iY2VudGVyIiB3OnBvcz0iNDgxOCIvPjx3OnRhYiB3OnZhbD0icmlnaHQiIHc6cG9zPSI5NjM3Ii8+PC93OnRhYnM+PHc6amMgdzp2YWw9ImNlbnRlciIvPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iQXJpYWwiIHc6ZWFzdEFzaWE9IkFyaWFsIiB3OmhBbnNpPSJBcmlhbCIgdzpjcz0iQXJpYWwiLz48dzpiLz48dzpjb2xvciB3OnZhbD0iMDAwMDAwIi8+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpwUHI+PHc6cj48dzpyUHI+PHc6ckZvbnRzIHc6YXNjaWk9IkFyaWFsIiB3OmVhc3RBc2lhPSJBcmlhbCIgdzpoQW5zaT0iQXJpYWwiIHc6Y3M9IkFyaWFsIi8+PHc6Yi8+PHc6Y29sb3Igdzp2YWw9IjAwMDAwMCIvPjx3OnN6IHc6dmFsPSIyMCIvPjx3OnN6Q3Mgdzp2YWw9IjIwIi8+PC93OnJQcj48dzp0PlRSSUJVTkFMIFJFR0lPTkFMIERPIFRSQUJBTEhPIERBIDPCqiBSRUdJw4NPPC93OnQ+PC93OnI+PC93OnA+PHc6cCB3MTQ6cGFyYUlkPSI0Q0E4NkNCOSIgdzE0OnRleHRJZD0iNzc3Nzc3NzciIHc6cnNpZFI9IjAwOTkzN0M1IiB3OnJzaWRSRGVmYXVsdD0iMDA5OTM3QzUiPjx3OnBQcj48dzpwQmRyPjx3OnRvcCB3OnZhbD0ibmlsIi8+PHc6bGVmdCB3OnZhbD0ibmlsIi8+PHc6Ym90dG9tIHc6dmFsPSJuaWwiLz48dzpyaWdodCB3OnZhbD0ibmlsIi8+PHc6YmV0d2VlbiB3OnZhbD0ibmlsIi8+PC93OnBCZHI+PHc6dGFicz48dzp0YWIgdzp2YWw9ImNlbnRlciIgdzpwb3M9IjQ4MTgiLz48dzp0YWIgdzp2YWw9InJpZ2h0IiB3OnBvcz0iOTYzNyIvPjwvdzp0YWJzPjx3OmpjIHc6dmFsPSJjZW50ZXIiLz48dzpyUHI+PHc6ckZvbnRzIHc6YXNjaWk9IkFyaWFsIiB3OmVhc3RBc2lhPSJBcmlhbCIgdzpoQW5zaT0iQXJpYWwiIHc6Y3M9IkFyaWFsIi8+PHc6Y29sb3Igdzp2YWw9IjAwMDAwMCIvPjx3OnN6IHc6dmFsPSIyMCIvPjx3OnN6Q3Mgdzp2YWw9IjIwIi8+PC93OnJQcj48L3c6cFByPjx3OnI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJBcmlhbCIgdzplYXN0QXNpYT0iQXJpYWwiIHc6aEFuc2k9IkFyaWFsIiB3OmNzPSJBcmlhbCIvPjx3OmNvbG9yIHc6dmFsPSIwMDAwMDAiLz48dzpzeiB3OnZhbD0iMjAiLz48dzpzekNzIHc6dmFsPSIyMCIvPjwvdzpyUHI+PHc6dD5TZWNyZXRhcmlhIGRlIExpcXVpZGHDp8OjbyBkZSBEZXNwZXNhczwvdzp0PjwvdzpyPjwvdzpwPjx3OnAgdzE0OnBhcmFJZD0iNzQ1RkQ0ODMiIHcxNDp0ZXh0SWQ9Ijc3Nzc3Nzc3IiB3OnJzaWRSPSIwMDk5MzdDNSIgdzpyc2lkUkRlZmF1bHQ9IjAwOTkzN0M1Ij48dzpwUHI+PHc6cEJkcj48dzp0b3Agdzp2YWw9Im5pbCIvPjx3OmxlZnQgdzp2YWw9Im5pbCIvPjx3OmJvdHRvbSB3OnZhbD0ibmlsIi8+PHc6cmlnaHQgdzp2YWw9Im5pbCIvPjx3OmJldHdlZW4gdzp2YWw9Im5pbCIvPjwvdzpwQmRyPjx3OnRhYnM+PHc6dGFiIHc6dmFsPSJjZW50ZXIiIHc6cG9zPSI0ODE4Ii8+PHc6dGFiIHc6dmFsPSJyaWdodCIgdzpwb3M9Ijk2MzciLz48L3c6dGFicz48dzpqYyB3OnZhbD0iY2VudGVyIi8+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJBcmlhbCIgdzplYXN0QXNpYT0iQXJpYWwiIHc6aEFuc2k9IkFyaWFsIiB3OmNzPSJBcmlhbCIvPjx3OmNvbG9yIHc6dmFsPSIwMDAwMDAiLz48dzpzeiB3OnZhbD0iMjAiLz48dzpzekNzIHc6dmFsPSIyMCIvPjwvdzpyUHI+PC93OnBQcj48L3c6cD48L3c6aGRyPg==","word/media/image1.emf":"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IQAAAAgAAAAlAAAADAAAAAIAAAAlAAAADAAAAAEAAAAZAAAADAAAAP///wAYAAAADAAAAB8fHwAeAAAAGAAAAEADAAABAAAAnQMAADMAAAASAAAADAAAAAEAAABUAAAAkAAAAEkDAAAJAAAAkgMAABgAAAACAAAAAAAAAAAAAABJAwAACQAAAAsAAABMAAAAAAAAAAAAAAAAAAAA//////////9kAAAAUwBhAGwAZABvACAAcABhAHIAYQAgAAAACQAAAAgAAAAEAAAACAAAAAgAAAAEAAAACAAAAAgAAAAFAAAACAAAAAQAAABUAAAAkAAAAEYDAAAaAAAAlQMAACkAAAACAAAAAAAAAAAAAABGAwAAGgAAAAsAAABMAAAAAAAAAAAAAAAAAAAA//////////9kAAAARABlAHMAYgBsAG8AcQB1AGUAYQByAAAACQAAAAgAAAAGAAAACAAAAAQAAAAIAAAACAAAAAgAAAAIAAAACAAAAAUAAAAlAAAADAAAAA0AAIAlAAAADAAAAAIAAAAYAAAADAAAAAAAAABLAAAAEAAAAAAAAAAFAAAAJQAAAAwAAAADAAAAJQAAAAwAAAANAACAIgAAAAwAAAD/////IQAAAAgAAAAlAAAADAAAAAIAAAAlAAAADAAAAAEAAAAZAAAADAAAAP///wAYAAAADAAAAAAAAAAeAAAAGAAAAAEAAAABAAAAngMAAMEAAABSAAAAcAEAAAQAAADz////AAAAAAAAAAAAAAAAkAEAAAAAAAAAAAAgQQByAGkAYQBsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABkdgAIAAAAACUAAAAMAAAABAAAABgAAAAMAAAAHx8fAEsAAAAQAAAAAAAAAAUAAAAlAAAADAAAAAMAAAAlAAAADAAAAA0AAIAiAAAADAAAAP////8hAAAACAAAACUAAAAMAAAABAAAACUAAAAMAAAAAQAAABkAAAAMAAAA////ABgAAAAMAAAAHx8fAB4AAAAYAAAAAQAAADQAAACeAwAARAAAABIAAAAMAAAAAQAAAFQAAAC4AAAABQAAADQAAAB2AAAAQwAAAAIAAAAAAAAAAAAAAAUAAAA0AAAAEgAAAEwAAAAAAAAAAAAAAAAAAAD//////////3AAAAAwADUALgA5ADYAOQAuADAANwAxAC8AMAAwADAAMQAtADEAMAAHAAAABwAAAAQAAAAHAAAABwAAAAcAAAAEAAAABwAAAAcAAAAHAAAABAAAAAcAAAAHAAAABwAAAAcAAAAEAAAABwAAAAcAAAAlAAAADAAAAA0AAIAlAAAADAAAAAQAAABUAAAARAEAAIQAAAA0AAAAxgEAAEMAAAACAAAAAAAAAAAAAACEAAAANAAAACkAAABMAAAAAAAAAAAAAAAAAAAA//////////+gAAAAQQBQAFAAQQAgAFMARQBSAFYASQBDAE8AUwAgAFQARQBNAFAATwBSAEEAUgBJAE8AUwAgAEUAIABFAEYARQBUAEkAVgBPAFMAIABMAFQARABBAAAACQAAAAkAAAAJAAAACQAAAAQAAAAJAAAACQAAAAkAAAAJAAAAAwAAAAkAAAAKAAAACQAAAAQAAAAHAAAACQAAAAsAAAAJAAAACgAAAAkAAAAJAAAACQAAAAMAAAAKAAAACQAAAAQAAAAJAAAABAAAAAkAAAAIAAAACQAAAAcAAAADAAAACQAAAAoAAAAJAAAABAAAAAcAAAAHAAAACQAAAAkAAABUAAAAlAAAANQBAAA0AAAAKwIAAEMAAAACAAAAAAAAAAAAAADUAQAANAAAAAwAAABMAAAAAAAAAAAAAAAAAAAA//////////9kAAAAMgAwADIANABOAEUAMAAwADAAMAA2ADEABwAAAAcAAAAHAAAABwAAAAkAAAAJAAAABwAAAAcAAAAHAAAABwAAAAcAAAAHAAAAJQAAAAwAAAANAACAJQAAAAwAAAAEAAAAVAAAAHwAAABAAgAANAAAAHcCAABDAAAAAgAAAAAAAAAAAAAAQAIAADQAAAAIAAAATAAAAAAAAAAAAAAAAAAAAP//////////XAAAADMAMwA5ADAAMwA3ADAAMQAHAAAABwAAAAcAAAAHAAAABwAAAAcAAAAHAAAABwAAACUAAAAMAAAADQAAgCUAAAAMAAAABAAAAFQAAACEAAAAmAIAADQAAADQAgAAQwAAAAIAAAAAAAAAAAAAAJgCAAA0AAAACQAAAEwAAAAAAAAAAAAAAAAAAAD//////////2AAAAAxADUALgAzADkAMQAsADgANAAAAAcAAAAHAAAABAAAAAcAAAAHAAAABwAAAAQAAAAHAAAABwAAACUAAAAMAAAADQAAgCUAAAAMAAAABAAAAFQAAACEAAAA9AIAADQAAAAsAwAAQwAAAAIAAAAAAAAAAAAAAPQCAAA0AAAACQAAAEwAAAAAAAAAAAAAAAAAAAD//////////2AAAAAxADUALgAzADkAMQAsADgANAAAAAcAAAAHAAAABAAAAAcAAAAHAAAABwAAAAQAAAAHAAAABwAAACUAAAAMAAAADQAAgCUAAAAMAAAABAAAABgAAAAMAAAAAAAAAEsAAAAQAAAAAAAAAAUAAAAlAAAADAAAAAMAAAAlAAAADAAAAA0AAIAiAAAADAAAAP////8hAAAACAAAACUAAAAMAAAABAAAACUAAAAMAAAAAQAAABkAAAAMAAAA////ABgAAAAMAAAAAAAAAB4AAAAYAAAAAQAAAAEAAACeAwAAwQAAAEsAAAAQAAAAAAAAAAUAAAAlAAAADAAAAAMAAAAlAAAADAAAAA0AAIAiAAAADAAAAP////8hAAAACAAAACUAAAAMAAAABAAAACUAAAAMAAAAAQAAABkAAAAMAAAA////ABgAAAAMAAAAAAAAAB4AAAAYAAAAAQAAAEUAAACeAwAAVQAAABgAAAAMAAAAHx8fABIAAAAMAAAAAQAAAFQAAAC4AAAABQAAAEUAAAB2AAAAVAAAAAIAAAAAAAAAAAAAAAUAAABFAAAAEgAAAEwAAAAAAAAAAAAAAAAAAAD//////////3AAAAAwADUALgA5ADYAOQAuADAANwAxAC8AMAAwADAAMQAtADEAMAAHAAAABwAAAAQAAAAHAAAABwAAAAcAAAAEAAAABwAAAAcAAAAHAAAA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JQAAAAwAAAANAACAIgAAAAwAAAD/////IQAAAAgAAAAlAAAADAAAAAUAAAAlAAAADAAAAAEAAAAZAAAADAAAAP///wAYAAAADAAAAAAAAAAeAAAAGAAAAAEAAAABAAAAngMAAMEAAAAlAAAADAAAAAMAAAAlAAAADAAAAA0AAIAiAAAADAAAAP////8hAAAACAAAACUAAAAMAAAABQAAACUAAAAMAAAAAQAAABkAAAAMAAAA////ABgAAAAMAAAAAAAAAB4AAAAYAAAAAAAAAAAAAACeAwAAwQAAACcAAAAYAAAABgAAAAAAAADg4OAAAAAAACUAAAAMAAAABgAAACgAAAAMAAAAAQAAABgAAAAMAAAA4ODgABkAAAAMAAAA4ODgACYAAAAcAAAAAQAAAAAAAAAAAAAAAAAAAODg4AAlAAAADAAAAAEAAAAmAAAAHAAAAAcAAAAAAAAAAQAAAAAAAAAAAAAAJQAAAAwAAAAHAAAATAAAAGQAAAAAAAAAAAAAAP//////////AAAAAAAAAAABAAAAAAAAACEA8AAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUAAAAMAAAAAQAAACUAAAAMAAAABwAAAEwAAABkAAAAAAAAAAAAAAD//////////3sAAAAAAAAAAQAAAAAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA///////////OAQAAAAAAAAEAAAAAAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAJQAAAAwAAAAHAAAATAAAAGQAAAAAAAAAAAAAAP//////////MgIAAAAAAAABAAAAAAAAACEA8AAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUAAAAMAAAAAQAAACUAAAAMAAAABwAAAEwAAABkAAAAAAAAAAAAAAD//////////4YCAAAAAAAAAQAAAAAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA///////////iAgAAAAAAAAEAAAAAAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAJQAAAAwAAAAHAAAATAAAAGQAAAAAAAAAAAAAAP//////////PwMAAAAAAAABAAAAAAAAACEA8AAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcAAAAYAAAACAAAAAAAAAAAAAAAAAAAACUAAAAMAAAACAAAABgAAAAMAAAAAAAAABkAAAAMAAAA////ACgAAAAMAAAAAQAAACYAAAAcAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAAAAAAAANgAAABAAAACeAwAAAAAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAAAAAACdAwAAAAAAAAEAAAAAAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAYAAAAoAAAADAAAAAgAAAAYAAAADAAAAODg4AAZAAAADAAAAODg4AAoAAAADAAAAAEAAAAmAAAAHAAAAAEAAAAAAAAAAAAAAAAAAADg4OAAJQAAAAwAAAABAAAAJQAAAAwAAAAHAAAATAAAAGQAAAAAAAAAAAAAAP//////////nQMAAAAAAAABAAAAAAAAACEA8AAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcAAAAYAAAACAAAAAAAAAAAAAAAAAAAACUAAAAMAAAACAAAABgAAAAMAAAAAAAAABkAAAAMAAAA////ACgAAAAMAAAAAQAAACYAAAAcAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAAAzAAAANgAAABAAAACeAwAAMwAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAADMAAACdAwAAMwAAAAEAAAAzAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAABEAAAANgAAABAAAACeAwAARAAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAEQAAACdAwAARAAAAAEAAABEAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAABVAAAANgAAABAAAACeAwAAVQAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAFUAAACdAwAAVQAAAAEAAABVAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAABmAAAANgAAABAAAACeAwAAZgAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAGYAAACdAwAAZgAAAAEAAABmAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAAB3AAAANgAAABAAAACeAwAAdwAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAHcAAACdAwAAdwAAAAEAAAB3AAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAACIAAAANgAAABAAAACeAwAAiAAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAIgAAACdAwAAiAAAAAEAAACIAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAACZAAAANgAAABAAAACeAwAAmQAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAJkAAACdAwAAmQAAAAEAAACZAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAACqAAAANgAAABAAAACeAwAAqgAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAKoAAACdAwAAqgAAAAEAAACqAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAAAAAAAAAAANgAAABAAAAAAAAAAwQAAACUAAAAMAAAABwAAAEwAAABkAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAQAAAMEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAHsAAAABAAAANgAAABAAAAB7AAAAqwAAACUAAAAMAAAABwAAAEwAAABkAAAAewAAAAEAAAB7AAAAqgAAAHsAAAABAAAAAQAAAKoAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAM4BAAABAAAANgAAABAAAADOAQAAqwAAACUAAAAMAAAABwAAAEwAAABkAAAAzgEAAAEAAADOAQAAqgAAAM4BAAABAAAAAQAAAKoAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAADICAAABAAAANgAAABAAAAAyAgAAqwAAACUAAAAMAAAABwAAAEwAAABkAAAAMgIAAAEAAAAyAgAAqgAAADICAAABAAAAAQAAAKoAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAIYCAAABAAAANgAAABAAAACGAgAAwQAAACUAAAAMAAAABwAAAEwAAABkAAAAhgIAAAEAAACGAgAAwAAAAIYCAAABAAAAAQAAAMAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAOICAAABAAAANgAAABAAAADiAgAAwQAAACUAAAAMAAAABwAAAEwAAABkAAAA4gIAAAEAAADiAgAAwAAAAOICAAABAAAAAQAAAMAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAD8DAAABAAAANgAAABAAAAA/AwAAwQAAACUAAAAMAAAABwAAAEwAAABkAAAAPwMAAAEAAAA/AwAAwAAAAD8DAAABAAAAAQAAAMAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAAEAAADAAAAANgAAABAAAACeAwAAwAAAACUAAAAMAAAABwAAAEwAAABkAAAAAQAAAMAAAACdAwAAwAAAAAEAAADAAAAAnQMAAAEAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAEAAAAbAAAAEAAAAJ0DAAABAAAANgAAABAAAACdAwAAwQAAACUAAAAMAAAABwAAAEwAAABkAAAAnQMAAAEAAACdAwAAwAAAAJ0DAAABAAAAAQAAAMAAAAAhAPAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlAAAADAAAAAYAAAAoAAAADAAAAAgAAAAYAAAADAAAAODg4AAZAAAADAAAAODg4AAoAAAADAAAAAEAAAAmAAAAHAAAAAEAAAAAAAAAAAAAAAAAAADg4OAAJQAAAAwAAAABAAAAGwAAABAAAAAAAAAAwQAAADYAAAAQAAAAAAAAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////8AAAAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAAB7AAAAwQAAADYAAAAQAAAAewAAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////97AAAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAADOAQAAwQAAADYAAAAQAAAAzgEAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA///////////OAQAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAAAyAgAAwQAAADYAAAAQAAAAMgIAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////8yAgAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACGAgAAwQAAADYAAAAQAAAAhgIAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+GAgAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAADiAgAAwQAAADYAAAAQAAAA4gIAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA///////////iAgAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAAA/AwAAwQAAADYAAAAQAAAAPwMAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////8/AwAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACdAwAAwQAAADYAAAAQAAAAnQMAAMIAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+dAwAAwQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAAAAAADYAAAAQAAAAnwMAAAAAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAAAAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAMwAAADYAAAAQAAAAnwMAADMAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAMwAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAARAAAADYAAAAQAAAAnwMAAEQAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAARAAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAVQAAADYAAAAQAAAAnwMAAFUAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAVQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAZgAAADYAAAAQAAAAnwMAAGYAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAZgAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAdwAAADYAAAAQAAAAnwMAAHcAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAdwAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAiAAAADYAAAAQAAAAnwMAAIgAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAiAAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAmQAAADYAAAAQAAAAnwMAAJkAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAmQAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAqgAAADYAAAAQAAAAnwMAAKoAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAqgAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAABAAAAGwAAABAAAACeAwAAwAAAADYAAAAQAAAAnwMAAMAAAAAlAAAADAAAAAcAAABMAAAAZAAAAAAAAAAAAAAA//////////+eAwAAwAAAAAEAAAABAAAAIQDwAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJwAAABgAAAAIAAAAAAAAAAAAAAAAAAAAJQAAAAwAAAAIAAAAJQAAAAwAAAANAACAIgAAAAwAAAD/////IQAAAAgAAAAlAAAADAAAAAUAAAAZAAAADAAAAODg4AAYAAAADAAAAODg4AAeAAAAGAAAAAEAAAABAAAAngMAAMEAAAAeAAAAGAAAAAEAAAABAAAAngMAAMEAAABGAAAAQAAAADQAAABFTUYrKkAAACQAAAAYAAAAAACAPwAAAIAAAACAAACAPwAAAIAAAACABEAAAAwAAAAAAAAARgAAAKQAAACYAAAARU1GKypAAAAkAAAAGAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAADJAAAEcAAAAEAAAAAAAgD8AAIA/AEBnRAAAQEMqQAAAJAAAABgAAAAAAIA/AAAAgAAAAIAAAIA/AAAAgAAAAIAIQAAEGAAAAAwAAAACEMDbAAAAAAMAABA0QAAADAAAAAAAAAAEQAAADAAAAAAAAABLAAAAEAAAAAAAAAAFAAAAIgAAAAwAAAD/////RgAAADQAAAAoAAAARU1GKypAAAAkAAAAGAAAAAAAgD8AAACAAAAAgAAAgD8AAACAAAAAgEYAAAAcAAAAEAAAAEVNRisCQAAADAAAAAAAAAAOAAAAFAAAAAAAAAAQAAAAFAAAAA==","word/media/image2.png":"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","word/numbering.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6bnVtYmVyaW5nIHhtbG5zOndwYz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRwcm9jZXNzaW5nQ2FudmFzIiB4bWxuczpjeD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE0L2NoYXJ0ZXgiIHhtbG5zOmN4MT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE1LzkvOC9jaGFydGV4IiB4bWxuczpjeDI9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNS8xMC8yMS9jaGFydGV4IiB4bWxuczpjeDM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzkvY2hhcnRleCIgeG1sbnM6Y3g0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMC9jaGFydGV4IiB4bWxuczpjeDU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzExL2NoYXJ0ZXgiIHhtbG5zOmN4Nj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2LzUvMTIvY2hhcnRleCIgeG1sbnM6Y3g3PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS9kcmF3aW5nLzIwMTYvNS8xMy9jaGFydGV4IiB4bWxuczpjeDg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL2RyYXdpbmcvMjAxNi81LzE0L2NoYXJ0ZXgiIHhtbG5zOm1jPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvbWFya3VwLWNvbXBhdGliaWxpdHkvMjAwNiIgeG1sbnM6YWluaz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE2L2luayIgeG1sbnM6YW0zZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2UvZHJhd2luZy8yMDE3L21vZGVsM2QiIHhtbG5zOm89InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOm9mZmljZSIgeG1sbnM6b2VsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS8yMDE5L2V4dGxzdCIgeG1sbnM6cj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcyIgeG1sbnM6bT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvbWF0aCIgeG1sbnM6dj0idXJuOnNjaGVtYXMtbWljcm9zb2Z0LWNvbTp2bWwiIHhtbG5zOndwMTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkcHJvY2Vzc2luZ0RyYXdpbmciIHhtbG5zOndwPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvZHJhd2luZ21sLzIwMDYvd29yZHByb2Nlc3NpbmdEcmF3aW5nIiB4bWxuczp3MTA9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOndvcmQiIHhtbG5zOnc9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy93b3JkcHJvY2Vzc2luZ21sLzIwMDYvbWFpbiIgeG1sbnM6dzE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZG1sIiB4bWxuczp3MTU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMi93b3JkbWwiIHhtbG5zOncxNmNleD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbC9jZXgiIHhtbG5zOncxNmNpZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE2L3dvcmRtbC9jaWQiIHhtbG5zOncxNj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbCIgeG1sbnM6dzE2ZHU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMy93b3JkbWwvd29yZDE2ZHUiIHhtbG5zOncxNnNkdGRoPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjAvd29yZG1sL3NkdGRhdGFoYXNoIiB4bWxuczp3MTZzZHRmbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDI0L3dvcmRtbC9zZHRmb3JtYXRsb2NrIiB4bWxuczp3MTZzZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE1L3dvcmRtbC9zeW1leCIgeG1sbnM6d3BnPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdHcm91cCIgeG1sbnM6d3BpPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdJbmsiIHhtbG5zOnduZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDA2L3dvcmRtbCIgeG1sbnM6d3BzPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZHByb2Nlc3NpbmdTaGFwZSIgbWM6SWdub3JhYmxlPSJ3MTQgdzE1IHcxNnNlIHcxNmNpZCB3MTYgdzE2Y2V4IHcxNnNkdGRoIHcxNnNkdGZsIHcxNmR1IHdwMTQiPjx3OmFic3RyYWN0TnVtIHc6YWJzdHJhY3ROdW1JZD0iMCIgdzE1OnJlc3RhcnROdW1iZXJpbmdBZnRlckJyZWFrPSIwIj48dzpuc2lkIHc6dmFsPSIwNjE4MDBEQiIvPjx3Om11bHRpTGV2ZWxUeXBlIHc6dmFsPSJoeWJyaWRNdWx0aWxldmVsIi8+PHc6dG1wbCB3OnZhbD0iREQ1ODA5MjgiLz48dzpsdmwgdzppbHZsPSIwIiB3OnRwbGM9IkYyN0MyRDNBIj48dzpzdGFydCB3OnZhbD0iMiIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiUxKSIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjE3NzgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48dzpyUHI+PHc6ckZvbnRzIHc6aGludD0iZGVmYXVsdCIvPjwvdzpyUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSIxIiB3OnRwbGM9IjA0MTYwMDE5IiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTIuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMTQ0MCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMiIgdzp0cGxjPSIwNDE2MDAxQiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTMuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjIxNjAiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjMiIHc6dHBsYz0iMDQxNjAwMEYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiU0LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjI4ODAiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjQiIHc6dHBsYz0iMDQxNjAwMTkiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlNS4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzNjAwIiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI1IiB3OnRwbGM9IjA0MTYwMDFCIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlNi4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNDMyMCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNiIgdzp0cGxjPSIwNDE2MDAwRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJkZWNpbWFsIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTcuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNTA0MCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNyIgdzp0cGxjPSIwNDE2MDAxOSIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiU4LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjU3NjAiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjgiIHc6dHBsYz0iMDQxNjAwMUIiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiU5LiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI2NDgwIiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48L3c6YWJzdHJhY3ROdW0+PHc6YWJzdHJhY3ROdW0gdzphYnN0cmFjdE51bUlkPSIxIiB3MTU6cmVzdGFydE51bWJlcmluZ0FmdGVyQnJlYWs9IjAiPjx3Om5zaWQgdzp2YWw9IjBDMDEyM0REIi8+PHc6bXVsdGlMZXZlbFR5cGUgdzp2YWw9Imh5YnJpZE11bHRpbGV2ZWwiLz48dzp0bXBsIHc6dmFsPSI0ODQwMTgxQSIvPjx3Omx2bCB3Omlsdmw9IjAiIHc6dHBsYz0iNTMwQzU0ODAiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJkZWNpbWFsIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTEpIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMTc3OCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpyRm9udHMgdzpoaW50PSJkZWZhdWx0Ii8+PC93OnJQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjEiIHc6dHBsYz0iMDQxNjAwMTkiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlMi4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIyNDk4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSIyIiB3OnRwbGM9IjA0MTYwMDFCIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlMy4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMzIxOCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMyIgdzp0cGxjPSIwNDE2MDAwRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJkZWNpbWFsIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTQuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMzkzOCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNCIgdzp0cGxjPSIwNDE2MDAxOSIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiU1LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjQ2NTgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjUiIHc6dHBsYz0iMDQxNjAwMUIiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiU2LiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI1Mzc4IiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI2IiB3OnRwbGM9IjA0MTYwMDBGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlNy4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI2MDk4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI3IiB3OnRwbGM9IjA0MTYwMDE5IiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTguIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNjgxOCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iOCIgdzp0cGxjPSIwNDE2MDAxQiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTkuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9Ijc1MzgiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjwvdzphYnN0cmFjdE51bT48dzphYnN0cmFjdE51bSB3OmFic3RyYWN0TnVtSWQ9IjIiIHcxNTpyZXN0YXJ0TnVtYmVyaW5nQWZ0ZXJCcmVhaz0iMCI+PHc6bnNpZCB3OnZhbD0iMUQzODFCRjYiLz48dzptdWx0aUxldmVsVHlwZSB3OnZhbD0iaHlicmlkTXVsdGlsZXZlbCIvPjx3OnRtcGwgdzp2YWw9IjQ4NDAxODFBIi8+PHc6bHZsIHc6aWx2bD0iMCIgdzp0cGxjPSJGRkZGRkZGRiI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlMSkiLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIxNzc4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmhpbnQ9ImRlZmF1bHQiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMSIgdzp0cGxjPSJGRkZGRkZGRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiUyLiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjI0OTgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjIiIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiUzLiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzMjE4IiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSIzIiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlNC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzOTM4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI0IiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTUuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNDY1OCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNSIgdzp0cGxjPSJGRkZGRkZGRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTYuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjUzNzgiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjYiIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiU3LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjYwOTgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjciIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlOC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI2ODE4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI4IiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlOS4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNzUzOCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PC93OmFic3RyYWN0TnVtPjx3OmFic3RyYWN0TnVtIHc6YWJzdHJhY3ROdW1JZD0iMyIgdzE1OnJlc3RhcnROdW1iZXJpbmdBZnRlckJyZWFrPSIwIj48dzpuc2lkIHc6dmFsPSIzNDdFMTQxMCIvPjx3Om11bHRpTGV2ZWxUeXBlIHc6dmFsPSJoeWJyaWRNdWx0aWxldmVsIi8+PHc6dG1wbCB3OnZhbD0iQTI5RTM0MzQiLz48dzpsdmwgdzppbHZsPSIwIiB3OnRwbGM9IjA0MTYwMDAxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iYnVsbGV0Ii8+PHc6bHZsVGV4dCB3OnZhbD0i74K3Ii8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMjEzOCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iU3ltYm9sIiB3OmhBbnNpPSJTeW1ib2wiIHc6aGludD0iZGVmYXVsdCIvPjwvdzpyUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSIxIiB3OnRwbGM9IjA0MTYwMDAzIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImJ1bGxldCIvPjx3Omx2bFRleHQgdzp2YWw9Im8iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIyODU4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJDb3VyaWVyIE5ldyIgdzpoQW5zaT0iQ291cmllciBOZXciIHc6Y3M9IkNvdXJpZXIgTmV3IiB3OmhpbnQ9ImRlZmF1bHQiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMiIgdzp0cGxjPSIwNDE2MDAwNSIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJidWxsZXQiLz48dzpsdmxUZXh0IHc6dmFsPSLvgqciLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzNTc4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJXaW5nZGluZ3MiIHc6aEFuc2k9IldpbmdkaW5ncyIgdzpoaW50PSJkZWZhdWx0Ii8+PC93OnJQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjMiIHc6dHBsYz0iMDQxNjAwMDEiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iYnVsbGV0Ii8+PHc6bHZsVGV4dCB3OnZhbD0i74K3Ii8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNDI5OCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iU3ltYm9sIiB3OmhBbnNpPSJTeW1ib2wiIHc6aGludD0iZGVmYXVsdCIvPjwvdzpyUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI0IiB3OnRwbGM9IjA0MTYwMDAzIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImJ1bGxldCIvPjx3Omx2bFRleHQgdzp2YWw9Im8iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI1MDE4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJDb3VyaWVyIE5ldyIgdzpoQW5zaT0iQ291cmllciBOZXciIHc6Y3M9IkNvdXJpZXIgTmV3IiB3OmhpbnQ9ImRlZmF1bHQiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNSIgdzp0cGxjPSIwNDE2MDAwNSIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJidWxsZXQiLz48dzpsdmxUZXh0IHc6dmFsPSLvgqciLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI1NzM4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJXaW5nZGluZ3MiIHc6aEFuc2k9IldpbmdkaW5ncyIgdzpoaW50PSJkZWZhdWx0Ii8+PC93OnJQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjYiIHc6dHBsYz0iMDQxNjAwMDEiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iYnVsbGV0Ii8+PHc6bHZsVGV4dCB3OnZhbD0i74K3Ii8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNjQ1OCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iU3ltYm9sIiB3OmhBbnNpPSJTeW1ib2wiIHc6aGludD0iZGVmYXVsdCIvPjwvdzpyUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI3IiB3OnRwbGM9IjA0MTYwMDAzIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImJ1bGxldCIvPjx3Omx2bFRleHQgdzp2YWw9Im8iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI3MTc4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJDb3VyaWVyIE5ldyIgdzpoQW5zaT0iQ291cmllciBOZXciIHc6Y3M9IkNvdXJpZXIgTmV3IiB3OmhpbnQ9ImRlZmF1bHQiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iOCIgdzp0cGxjPSIwNDE2MDAwNSIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJidWxsZXQiLz48dzpsdmxUZXh0IHc6dmFsPSLvgqciLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI3ODk4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJXaW5nZGluZ3MiIHc6aEFuc2k9IldpbmdkaW5ncyIgdzpoaW50PSJkZWZhdWx0Ii8+PC93OnJQcj48L3c6bHZsPjwvdzphYnN0cmFjdE51bT48dzphYnN0cmFjdE51bSB3OmFic3RyYWN0TnVtSWQ9IjQiIHcxNTpyZXN0YXJ0TnVtYmVyaW5nQWZ0ZXJCcmVhaz0iMCI+PHc6bnNpZCB3OnZhbD0iNTgwNzRGRDAiLz48dzptdWx0aUxldmVsVHlwZSB3OnZhbD0ibXVsdGlsZXZlbCIvPjx3OnRtcGwgdzp2YWw9IjY0NEFFRTU0Ii8+PHc6bHZsIHc6aWx2bD0iMCI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTEpIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMTQ5NCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTIuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMjIxNCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMiI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlMy4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMjkzNCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMyI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlNC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzNjU0IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI0Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlNS4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI0Mzc0IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI1Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiU2LiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI1MDk0IiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI2Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiU3LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjU4MTQiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjciPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiU4LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjY1MzQiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjgiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTkuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjcyNTQiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjwvdzphYnN0cmFjdE51bT48dzphYnN0cmFjdE51bSB3OmFic3RyYWN0TnVtSWQ9IjUiIHcxNTpyZXN0YXJ0TnVtYmVyaW5nQWZ0ZXJCcmVhaz0iMCI+PHc6bnNpZCB3OnZhbD0iNjFDNTExNTUiLz48dzptdWx0aUxldmVsVHlwZSB3OnZhbD0ibXVsdGlsZXZlbCIvPjx3OnRtcGwgdzp2YWw9IjU1MTQ0M0VBIi8+PHc6bHZsIHc6aWx2bD0iMCI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTEpIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMTQ5NCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjx3OnJQcj48dzpiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTIuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMjIxNCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMiI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlMy4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iMjkzNCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMyI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlNC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzNjU0IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI0Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlNS4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI0Mzc0IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI1Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiU2LiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI1MDk0IiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI2Ij48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiU3LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjU4MTQiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjciPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiU4LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjY1MzQiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjgiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTkuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjcyNTQiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjwvdzphYnN0cmFjdE51bT48dzphYnN0cmFjdE51bSB3OmFic3RyYWN0TnVtSWQ9IjYiIHcxNTpyZXN0YXJ0TnVtYmVyaW5nQWZ0ZXJCcmVhaz0iMCI+PHc6bnNpZCB3OnZhbD0iNzQ2QjA5QTgiLz48dzptdWx0aUxldmVsVHlwZSB3OnZhbD0iaHlicmlkTXVsdGlsZXZlbCIvPjx3OnRtcGwgdzp2YWw9IjQ4NDAxODFBIi8+PHc6bHZsIHc6aWx2bD0iMCIgdzp0cGxjPSJGRkZGRkZGRiI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlMSkiLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIxNzc4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PHc6clByPjx3OnJGb250cyB3OmhpbnQ9ImRlZmF1bHQiLz48L3c6clByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iMSIgdzp0cGxjPSJGRkZGRkZGRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlckxldHRlciIvPjx3Omx2bFRleHQgdzp2YWw9IiUyLiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjI0OTgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjIiIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJSb21hbiIvPjx3Omx2bFRleHQgdzp2YWw9IiUzLiIvPjx3Omx2bEpjIHc6dmFsPSJyaWdodCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzMjE4IiB3Omhhbmdpbmc9IjE4MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSIzIiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9ImRlY2ltYWwiLz48dzpsdmxUZXh0IHc6dmFsPSIlNC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSIzOTM4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI0IiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyTGV0dGVyIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTUuIi8+PHc6bHZsSmMgdzp2YWw9ImxlZnQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNDY1OCIgdzpoYW5naW5nPSIzNjAiLz48L3c6cFByPjwvdzpsdmw+PHc6bHZsIHc6aWx2bD0iNSIgdzp0cGxjPSJGRkZGRkZGRiIgdzp0ZW50YXRpdmU9IjEiPjx3OnN0YXJ0IHc6dmFsPSIxIi8+PHc6bnVtRm10IHc6dmFsPSJsb3dlclJvbWFuIi8+PHc6bHZsVGV4dCB3OnZhbD0iJTYuIi8+PHc6bHZsSmMgdzp2YWw9InJpZ2h0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjUzNzgiIHc6aGFuZ2luZz0iMTgwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjYiIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0iZGVjaW1hbCIvPjx3Omx2bFRleHQgdzp2YWw9IiU3LiIvPjx3Omx2bEpjIHc6dmFsPSJsZWZ0Ii8+PHc6cFByPjx3OmluZCB3OmxlZnQ9IjYwOTgiIHc6aGFuZ2luZz0iMzYwIi8+PC93OnBQcj48L3c6bHZsPjx3Omx2bCB3Omlsdmw9IjciIHc6dHBsYz0iRkZGRkZGRkYiIHc6dGVudGF0aXZlPSIxIj48dzpzdGFydCB3OnZhbD0iMSIvPjx3Om51bUZtdCB3OnZhbD0ibG93ZXJMZXR0ZXIiLz48dzpsdmxUZXh0IHc6dmFsPSIlOC4iLz48dzpsdmxKYyB3OnZhbD0ibGVmdCIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI2ODE4IiB3Omhhbmdpbmc9IjM2MCIvPjwvdzpwUHI+PC93Omx2bD48dzpsdmwgdzppbHZsPSI4IiB3OnRwbGM9IkZGRkZGRkZGIiB3OnRlbnRhdGl2ZT0iMSI+PHc6c3RhcnQgdzp2YWw9IjEiLz48dzpudW1GbXQgdzp2YWw9Imxvd2VyUm9tYW4iLz48dzpsdmxUZXh0IHc6dmFsPSIlOS4iLz48dzpsdmxKYyB3OnZhbD0icmlnaHQiLz48dzpwUHI+PHc6aW5kIHc6bGVmdD0iNzUzOCIgdzpoYW5naW5nPSIxODAiLz48L3c6cFByPjwvdzpsdmw+PC93OmFic3RyYWN0TnVtPjx3Om51bSB3Om51bUlkPSIxIiB3MTZjaWQ6ZHVyYWJsZUlkPSIxNzM3NzA1NTU2Ij48dzphYnN0cmFjdE51bUlkIHc6dmFsPSIzIi8+PC93Om51bT48dzpudW0gdzpudW1JZD0iMiIgdzE2Y2lkOmR1cmFibGVJZD0iMTc3NjE2NjM0NiI+PHc6YWJzdHJhY3ROdW1JZCB3OnZhbD0iMSIvPjwvdzpudW0+PHc6bnVtIHc6bnVtSWQ9IjMiIHcxNmNpZDpkdXJhYmxlSWQ9IjE5MjY1MDAzNTAiPjx3OmFic3RyYWN0TnVtSWQgdzp2YWw9IjQiLz48L3c6bnVtPjx3Om51bSB3Om51bUlkPSI0IiB3MTZjaWQ6ZHVyYWJsZUlkPSIyMDY2NDQ0NDUxIj48dzphYnN0cmFjdE51bUlkIHc6dmFsPSI2Ii8+PC93Om51bT48dzpudW0gdzpudW1JZD0iNSIgdzE2Y2lkOmR1cmFibGVJZD0iMTM3Mjg4MDcyOCI+PHc6YWJzdHJhY3ROdW1JZCB3OnZhbD0iMCIvPjwvdzpudW0+PHc6bnVtIHc6bnVtSWQ9IjYiIHcxNmNpZDpkdXJhYmxlSWQ9IjYyMjY2ODI5Ij48dzphYnN0cmFjdE51bUlkIHc6dmFsPSI1Ii8+PC93Om51bT48dzpudW0gdzpudW1JZD0iNyIgdzE2Y2lkOmR1cmFibGVJZD0iMTc3Mzc0MDUxMSI+PHc6YWJzdHJhY3ROdW1JZCB3OnZhbD0iMiIvPjwvdzpudW0+PC93Om51bWJlcmluZz4=","word/settings.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6c2V0dGluZ3MgeG1sbnM6bWM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9tYXJrdXAtY29tcGF0aWJpbGl0eS8yMDA2IiB4bWxuczpvPSJ1cm46c2NoZW1hcy1taWNyb3NvZnQtY29tOm9mZmljZTpvZmZpY2UiIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiIHhtbG5zOm09Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L21hdGgiIHhtbG5zOnY9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206dm1sIiB4bWxuczp3MTA9InVybjpzY2hlbWFzLW1pY3Jvc29mdC1jb206b2ZmaWNlOndvcmQiIHhtbG5zOnc9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy93b3JkcHJvY2Vzc2luZ21sLzIwMDYvbWFpbiIgeG1sbnM6dzE0PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTAvd29yZG1sIiB4bWxuczp3MTU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMi93b3JkbWwiIHhtbG5zOncxNmNleD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbC9jZXgiIHhtbG5zOncxNmNpZD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE2L3dvcmRtbC9jaWQiIHhtbG5zOncxNj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE4L3dvcmRtbCIgeG1sbnM6dzE2ZHU9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMy93b3JkbWwvd29yZDE2ZHUiIHhtbG5zOncxNnNkdGRoPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjAvd29yZG1sL3NkdGRhdGFoYXNoIiB4bWxuczp3MTZzZHRmbD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDI0L3dvcmRtbC9zZHRmb3JtYXRsb2NrIiB4bWxuczp3MTZzZT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDE1L3dvcmRtbC9zeW1leCIgeG1sbnM6c2w9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9zY2hlbWFMaWJyYXJ5LzIwMDYvbWFpbiIgbWM6SWdub3JhYmxlPSJ3MTQgdzE1IHcxNnNlIHcxNmNpZCB3MTYgdzE2Y2V4IHcxNnNkdGRoIHcxNnNkdGZsIHcxNmR1Ij48dzp6b29tIHc6cGVyY2VudD0iMTIwIi8+PHc6ZGVmYXVsdFRhYlN0b3Agdzp2YWw9IjcyMCIvPjx3Omh5cGhlbmF0aW9uWm9uZSB3OnZhbD0iNDI1Ii8+PHc6Y2hhcmFjdGVyU3BhY2luZ0NvbnRyb2wgdzp2YWw9ImRvTm90Q29tcHJlc3MiLz48dzpmb290bm90ZVByPjx3OmZvb3Rub3RlIHc6aWQ9Ii0xIi8+PHc6Zm9vdG5vdGUgdzppZD0iMCIvPjwvdzpmb290bm90ZVByPjx3OmVuZG5vdGVQcj48dzplbmRub3RlIHc6aWQ9Ii0xIi8+PHc6ZW5kbm90ZSB3OmlkPSIwIi8+PC93OmVuZG5vdGVQcj48dzpjb21wYXQ+PHc6Y29tcGF0U2V0dGluZyB3Om5hbWU9ImNvbXBhdGliaWxpdHlNb2RlIiB3OnVyaT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZCIgdzp2YWw9IjE1Ii8+PHc6Y29tcGF0U2V0dGluZyB3Om5hbWU9Im92ZXJyaWRlVGFibGVTdHlsZUZvbnRTaXplQW5kSnVzdGlmaWNhdGlvbiIgdzp1cmk9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQiIHc6dmFsPSIxIi8+PHc6Y29tcGF0U2V0dGluZyB3Om5hbWU9ImVuYWJsZU9wZW5UeXBlRmVhdHVyZXMiIHc6dXJpPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkIiB3OnZhbD0iMSIvPjx3OmNvbXBhdFNldHRpbmcgdzpuYW1lPSJkb05vdEZsaXBNaXJyb3JJbmRlbnRzIiB3OnVyaT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZCIgdzp2YWw9IjEiLz48dzpjb21wYXRTZXR0aW5nIHc6bmFtZT0iZGlmZmVyZW50aWF0ZU11bHRpcm93VGFibGVIZWFkZXJzIiB3OnVyaT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZCIgdzp2YWw9IjEiLz48dzpjb21wYXRTZXR0aW5nIHc6bmFtZT0idXNlV29yZDIwMTNUcmFja0JvdHRvbUh5cGhlbmF0aW9uIiB3OnVyaT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZCIgdzp2YWw9IjEiLz48L3c6Y29tcGF0Pjx3OnJzaWRzPjx3OnJzaWRSb290IHc6dmFsPSIwMEVBN0I1NCIvPjx3OnJzaWQgdzp2YWw9IjAwMDAwMDYxIi8+PHc6cnNpZCB3OnZhbD0iMDAwMDI5MjkiLz48dzpyc2lkIHc6dmFsPSIwMDAwNDY4NSIvPjx3OnJzaWQgdzp2YWw9IjAwMDA1QTIwIi8+PHc6cnNpZCB3OnZhbD0iMDAwMDVEMTUiLz48dzpyc2lkIHc6dmFsPSIwMDAxNDMxRCIvPjx3OnJzaWQgdzp2YWw9IjAwMDE1RjM2Ii8+PHc6cnNpZCB3OnZhbD0iMDAwMjFDOTMiLz48dzpyc2lkIHc6dmFsPSIwMDAyNDI1RSIvPjx3OnJzaWQgdzp2YWw9IjAwMDI0QUM0Ii8+PHc6cnNpZCB3OnZhbD0iMDAwMjUzMkUiLz48dzpyc2lkIHc6dmFsPSIwMDAyNkUzOSIvPjx3OnJzaWQgdzp2YWw9IjAwMDI3QTI5Ii8+PHc6cnNpZCB3OnZhbD0iMDAwMzIzMjQiLz48dzpyc2lkIHc6dmFsPSIwMDAzMkYwRCIvPjx3OnJzaWQgdzp2YWw9IjAwMDMzQjFCIi8+PHc6cnNpZCB3OnZhbD0iMDAwMzU0NTUiLz48dzpyc2lkIHc6dmFsPSIwMDAzNzdGNCIvPjx3OnJzaWQgdzp2YWw9IjAwMDQyNTI1Ii8+PHc6cnNpZCB3OnZhbD0iMDAwNDUxNTIiLz48dzpyc2lkIHc6dmFsPSIwMDA0Njk2QyIvPjx3OnJzaWQgdzp2YWw9IjAwMDUyNDhFIi8+PHc6cnNpZCB3OnZhbD0iMDAwNTI4ODgiLz48dzpyc2lkIHc6dmFsPSIwMDA1NDlCOSIvPjx3OnJzaWQgdzp2YWw9IjAwMDU3MEQ4Ii8+PHc6cnNpZCB3OnZhbD0iMDAwNjA3NDgiLz48dzpyc2lkIHc6dmFsPSIwMDA2MjVENyIvPjx3OnJzaWQgdzp2YWw9IjAwMDY2MTYxIi8+PHc6cnNpZCB3OnZhbD0iMDAwNjY0NTIiLz48dzpyc2lkIHc6dmFsPSIwMDA2NjZERCIvPjx3OnJzaWQgdzp2YWw9IjAwMDc3M0NBIi8+PHc6cnNpZCB3OnZhbD0iMDAwODBERDQiLz48dzpyc2lkIHc6dmFsPSIwMDA5MjMxOSIvPjx3OnJzaWQgdzp2YWw9IjAwMDkzMUE2Ii8+PHc6cnNpZCB3OnZhbD0iMDAwOTU3OUMiLz48dzpyc2lkIHc6dmFsPSIwMDA5NkI2OSIvPjx3OnJzaWQgdzp2YWw9IjAwMEEwMTgzIi8+PHc6cnNpZCB3OnZhbD0iMDAwQTE3RDAiLz48dzpyc2lkIHc6dmFsPSIwMDBBMUMwNyIvPjx3OnJzaWQgdzp2YWw9IjAwMEE1OEI0Ii8+PHc6cnNpZCB3OnZhbD0iMDAwQTU5RDYiLz48dzpyc2lkIHc6dmFsPSIwMDBBNUI5RiIvPjx3OnJzaWQgdzp2YWw9IjAwMEE1RkYyIi8+PHc6cnNpZCB3OnZhbD0iMDAwQTY0RUYiLz48dzpyc2lkIHc6dmFsPSIwMDBBNjk5NSIvPjx3OnJzaWQgdzp2YWw9IjAwMEE2QThCIi8+PHc6cnNpZCB3OnZhbD0iMDAwQjA4RjAiLz48dzpyc2lkIHc6dmFsPSIwMDBCMkU4OSIvPjx3OnJzaWQgdzp2YWw9IjAwMEI1MTU3Ii8+PHc6cnNpZCB3OnZhbD0iMDAwQjUzQUYiLz48dzpyc2lkIHc6dmFsPSIwMDBCNjUwNSIvPjx3OnJzaWQgdzp2YWw9IjAwMEMwMUU4Ii8+PHc6cnNpZCB3OnZhbD0iMDAwQzFGRjEiLz48dzpyc2lkIHc6dmFsPSIwMDBDMzVCQSIvPjx3OnJzaWQgdzp2YWw9IjAwMEM0REQ0Ii8+PHc6cnNpZCB3OnZhbD0iMDAwRDQwNDAiLz48dzpyc2lkIHc6dmFsPSIwMDBENDA2RSIvPjx3OnJzaWQgdzp2YWw9IjAwMEQ3Q0JFIi8+PHc6cnNpZCB3OnZhbD0iMDAwRTFFMTkiLz48dzpyc2lkIHc6dmFsPSIwMDBFNUJCOCIvPjx3OnJzaWQgdzp2YWw9IjAwMEU3ODM1Ii8+PHc6cnNpZCB3OnZhbD0iMDAwRjAzNzciLz48dzpyc2lkIHc6dmFsPSIwMDBGMENEQSIvPjx3OnJzaWQgdzp2YWw9IjAwMEYyQUYyIi8+PHc6cnNpZCB3OnZhbD0iMDAwRjJFN0EiLz48dzpyc2lkIHc6dmFsPSIwMDBGMzdGNSIvPjx3OnJzaWQgdzp2YWw9IjAwMEY1MDBFIi8+PHc6cnNpZCB3OnZhbD0iMDAwRjY0M0QiLz48dzpyc2lkIHc6dmFsPSIwMDEwMTM4MCIvPjx3OnJzaWQgdzp2YWw9IjAwMTA1MjY2Ii8+PHc6cnNpZCB3OnZhbD0iMDAxMDY2MTUiLz48dzpyc2lkIHc6dmFsPSIwMDExMDI4MSIvPjx3OnJzaWQgdzp2YWw9IjAwMTEwQ0E4Ii8+PHc6cnNpZCB3OnZhbD0iMDAxMTJEMjQiLz48dzpyc2lkIHc6dmFsPSIwMDExNDM4QSIvPjx3OnJzaWQgdzp2YWw9IjAwMTE3OTREIi8+PHc6cnNpZCB3OnZhbD0iMDAxMTdFOEUiLz48dzpyc2lkIHc6dmFsPSIwMDEyMEExRiIvPjx3OnJzaWQgdzp2YWw9IjAwMTIxN0FEIi8+PHc6cnNpZCB3OnZhbD0iMDAxMjUwMkQiLz48dzpyc2lkIHc6dmFsPSIwMDEzMUJBMCIvPjx3OnJzaWQgdzp2YWw9IjAwMTMzQTVGIi8+PHc6cnNpZCB3OnZhbD0iMDAxMzY5ODAiLz48dzpyc2lkIHc6dmFsPSIwMDE0MDU4NiIvPjx3OnJzaWQgdzp2YWw9IjAwMTQyNTFEIi8+PHc6cnNpZCB3OnZhbD0iMDAxNDI1NjUiLz48dzpyc2lkIHc6dmFsPSIwMDE0NEEyNyIvPjx3OnJzaWQgdzp2YWw9IjAwMTQ1QjU0Ii8+PHc6cnNpZCB3OnZhbD0iMDAxNDZFQzQiLz48dzpyc2lkIHc6dmFsPSIwMDE1MTdCRCIvPjx3OnJzaWQgdzp2YWw9IjAwMTUyQjJGIi8+PHc6cnNpZCB3OnZhbD0iMDAxNTc1NkEiLz48dzpyc2lkIHc6dmFsPSIwMDE2MkVBOCIvPjx3OnJzaWQgdzp2YWw9IjAwMTY2QTI3Ii8+PHc6cnNpZCB3OnZhbD0iMDAxNjcwNjUiLz48dzpyc2lkIHc6dmFsPSIwMDE2NzI1OCIvPjx3OnJzaWQgdzp2YWw9IjAwMTc0MDZDIi8+PHc6cnNpZCB3OnZhbD0iMDAxNzRDNTIiLz48dzpyc2lkIHc6dmFsPSIwMDE3NENEQSIvPjx3OnJzaWQgdzp2YWw9IjAwMTgwQkUzIi8+PHc6cnNpZCB3OnZhbD0iMDAxODU3MDciLz48dzpyc2lkIHc6dmFsPSIwMDE4NTkzNSIvPjx3OnJzaWQgdzp2YWw9IjAwMTg1RTI3Ii8+PHc6cnNpZCB3OnZhbD0iMDAxOTBCQTgiLz48dzpyc2lkIHc6dmFsPSIwMDE5M0JCOSIvPjx3OnJzaWQgdzp2YWw9IjAwMUExMEU5Ii8+PHc6cnNpZCB3OnZhbD0iMDAxQTIwMDEiLz48dzpyc2lkIHc6dmFsPSIwMDFBMjFGMCIvPjx3OnJzaWQgdzp2YWw9IjAwMUEyMzc3Ii8+PHc6cnNpZCB3OnZhbD0iMDAxQTJEMTAiLz48dzpyc2lkIHc6dmFsPSIwMDFBMzgyMiIvPjx3OnJzaWQgdzp2YWw9IjAwMUE1OUNDIi8+PHc6cnNpZCB3OnZhbD0iMDAxQTVDRkMiLz48dzpyc2lkIHc6dmFsPSIwMDFBNjBBQyIvPjx3OnJzaWQgdzp2YWw9IjAwMUE2MUJEIi8+PHc6cnNpZCB3OnZhbD0iMDAxQjIyMkEiLz48dzpyc2lkIHc6dmFsPSIwMDFCMjkxNSIvPjx3OnJzaWQgdzp2YWw9IjAwMUIyRUI3Ii8+PHc6cnNpZCB3OnZhbD0iMDAxQjY1NDAiLz48dzpyc2lkIHc6dmFsPSIwMDFCNjU4OSIvPjx3OnJzaWQgdzp2YWw9IjAwMUI3MzFCIi8+PHc6cnNpZCB3OnZhbD0iMDAxQzJFQ0UiLz48dzpyc2lkIHc6dmFsPSIwMDFDN0U4MSIvPjx3OnJzaWQgdzp2YWw9IjAwMUQwOEVDIi8+PHc6cnNpZCB3OnZhbD0iMDAxRDY5QTEiLz48dzpyc2lkIHc6dmFsPSIwMDFEN0ZBOCIvPjx3OnJzaWQgdzp2YWw9IjAwMUUwRTBEIi8+PHc6cnNpZCB3OnZhbD0iMDAxRTIwOEUiLz48dzpyc2lkIHc6dmFsPSIwMDFFNDFFMCIvPjx3OnJzaWQgdzp2YWw9IjAwMUU0QjE0Ii8+PHc6cnNpZCB3OnZhbD0iMDAxRTUxMUIiLz48dzpyc2lkIHc6dmFsPSIwMDFFNUM0QyIvPjx3OnJzaWQgdzp2YWw9IjAwMUYyMjcyIi8+PHc6cnNpZCB3OnZhbD0iMDAxRjUwNUUiLz48dzpyc2lkIHc6dmFsPSIwMDFGNzQ5MiIvPjx3OnJzaWQgdzp2YWw9IjAwMjAwQ0RFIi8+PHc6cnNpZCB3OnZhbD0iMDAyMDNCN0MiLz48dzpyc2lkIHc6dmFsPSIwMDIwM0Q0MiIvPjx3OnJzaWQgdzp2YWw9IjAwMjAzREZGIi8+PHc6cnNpZCB3OnZhbD0iMDAyMDQ5NzgiLz48dzpyc2lkIHc6dmFsPSIwMDIwNUMzNSIvPjx3OnJzaWQgdzp2YWw9IjAwMjA3OEZCIi8+PHc6cnNpZCB3OnZhbD0iMDAyMDdDOUYiLz48dzpyc2lkIHc6dmFsPSIwMDIxMTlBQSIvPjx3OnJzaWQgdzp2YWw9IjAwMjE2MTgxIi8+PHc6cnNpZCB3OnZhbD0iMDAyMjAzNTMiLz48dzpyc2lkIHc6dmFsPSIwMDIyMkRGNCIvPjx3OnJzaWQgdzp2YWw9IjAwMjIzNzczIi8+PHc6cnNpZCB3OnZhbD0iMDAyMjYxRTgiLz48dzpyc2lkIHc6dmFsPSIwMDIyNzM0OCIvPjx3OnJzaWQgdzp2YWw9IjAwMjMxMTYxIi8+PHc6cnNpZCB3OnZhbD0iMDAyMzJFRjMiLz48dzpyc2lkIHc6dmFsPSIwMDIzNTk1QyIvPjx3OnJzaWQgdzp2YWw9IjAwMjQ0RjlFIi8+PHc6cnNpZCB3OnZhbD0iMDAyNDYwNDgiLz48dzpyc2lkIHc6dmFsPSIwMDI0NjZENyIvPjx3OnJzaWQgdzp2YWw9IjAwMjUwQTcyIi8+PHc6cnNpZCB3OnZhbD0iMDAyNTE5MTEiLz48dzpyc2lkIHc6dmFsPSIwMDI1MjNCOCIvPjx3OnJzaWQgdzp2YWw9IjAwMjUyNEYwIi8+PHc6cnNpZCB3OnZhbD0iMDAyNTM3QjAiLz48dzpyc2lkIHc6dmFsPSIwMDI1NTI5RSIvPjx3OnJzaWQgdzp2YWw9IjAwMjYwMkIwIi8+PHc6cnNpZCB3OnZhbD0iMDAyNjA1NDAiLz48dzpyc2lkIHc6dmFsPSIwMDI2NDkyNyIvPjx3OnJzaWQgdzp2YWw9IjAwMjY2RkVFIi8+PHc6cnNpZCB3OnZhbD0iMDAyNjczQjIiLz48dzpyc2lkIHc6dmFsPSIwMDI3MTZEQyIvPjx3OnJzaWQgdzp2YWw9IjAwMjc0NERCIi8+PHc6cnNpZCB3OnZhbD0iMDAyNzU4NjIiLz48dzpyc2lkIHc6dmFsPSIwMDI3NjQzRCIvPjx3OnJzaWQgdzp2YWw9IjAwMjc3RTNFIi8+PHc6cnNpZCB3OnZhbD0iMDAyODExRDUiLz48dzpyc2lkIHc6dmFsPSIwMDI4MzIyRSIvPjx3OnJzaWQgdzp2YWw9IjAwMjgzNDBCIi8+PHc6cnNpZCB3OnZhbD0iMDAyODVGRkQiLz48dzpyc2lkIHc6dmFsPSIwMDI4NzA3NiIvPjx3OnJzaWQgdzp2YWw9IjAwMjg3ODlBIi8+PHc6cnNpZCB3OnZhbD0iMDAyOTIzQjMiLz48dzpyc2lkIHc6dmFsPSIwMDI5MkNDMSIvPjx3OnJzaWQgdzp2YWw9IjAwMjk2NkI5Ii8+PHc6cnNpZCB3OnZhbD0iMDAyQTBFMUQiLz48dzpyc2lkIHc6dmFsPSIwMDJBNEM2RiIvPjx3OnJzaWQgdzp2YWw9IjAwMkE1NTM1Ii8+PHc6cnNpZCB3OnZhbD0iMDAyQTVGMTQiLz48dzpyc2lkIHc6dmFsPSIwMDJCMDFERCIvPjx3OnJzaWQgdzp2YWw9IjAwMkIwM0EyIi8+PHc6cnNpZCB3OnZhbD0iMDAyQjBBODEiLz48dzpyc2lkIHc6dmFsPSIwMDJCMTY5NSIvPjx3OnJzaWQgdzp2YWw9IjAwMkIzMEIxIi8+PHc6cnNpZCB3OnZhbD0iMDAyQjUxQjAiLz48dzpyc2lkIHc6dmFsPSIwMDJCNTlCNiIvPjx3OnJzaWQgdzp2YWw9IjAwMkMwNEQyIi8+PHc6cnNpZCB3OnZhbD0iMDAyQzE0ODMiLz48dzpyc2lkIHc6dmFsPSIwMDJDMkI4RCIvPjx3OnJzaWQgdzp2YWw9IjAwMkQyNUJGIi8+PHc6cnNpZCB3OnZhbD0iMDAyRDM5NjYiLz48dzpyc2lkIHc6dmFsPSIwMDJENTQxQSIvPjx3OnJzaWQgdzp2YWw9IjAwMkUzNzU5Ii8+PHc6cnNpZCB3OnZhbD0iMDAyRTQxOUYiLz48dzpyc2lkIHc6dmFsPSIwMDJFNjVBOSIvPjx3OnJzaWQgdzp2YWw9IjAwMkU2Rjk4Ii8+PHc6cnNpZCB3OnZhbD0iMDAyRjMwNTQiLz48dzpyc2lkIHc6dmFsPSIwMDJGMzU2MSIvPjx3OnJzaWQgdzp2YWw9IjAwMkYzN0U2Ii8+PHc6cnNpZCB3OnZhbD0iMDAyRjQzMDkiLz48dzpyc2lkIHc6dmFsPSIwMDJGNEQ3RiIvPjx3OnJzaWQgdzp2YWw9IjAwMkY2NTVDIi8+PHc6cnNpZCB3OnZhbD0iMDAzMDQ5NjYiLz48dzpyc2lkIHc6dmFsPSIwMDMxMTI5NyIvPjx3OnJzaWQgdzp2YWw9IjAwMzEzM0ExIi8+PHc6cnNpZCB3OnZhbD0iMDAzMTRCOTAiLz48dzpyc2lkIHc6dmFsPSIwMDMxNTQ1MyIvPjx3OnJzaWQgdzp2YWw9IjAwMzIwQTQ3Ii8+PHc6cnNpZCB3OnZhbD0iMDAzMjU4M0UiLz48dzpyc2lkIHc6dmFsPSIwMDMyN0UwNyIvPjx3OnJzaWQgdzp2YWw9IjAwMzMwMEFDIi8+PHc6cnNpZCB3OnZhbD0iMDAzMzAyMzEiLz48dzpyc2lkIHc6dmFsPSIwMDMzMDNFOCIvPjx3OnJzaWQgdzp2YWw9IjAwMzMyMkU4Ii8+PHc6cnNpZCB3OnZhbD0iMDAzMzNGMDAiLz48dzpyc2lkIHc6dmFsPSIwMDMzNTFBMSIvPjx3OnJzaWQgdzp2YWw9IjAwMzM1NjczIi8+PHc6cnNpZCB3OnZhbD0iMDAzNDVERjMiLz48dzpyc2lkIHc6dmFsPSIwMDM0NjMyNSIvPjx3OnJzaWQgdzp2YWw9IjAwMzQ2QjM0Ii8+PHc6cnNpZCB3OnZhbD0iMDAzNDdFMkIiLz48dzpyc2lkIHc6dmFsPSIwMDM1MUUxQSIvPjx3OnJzaWQgdzp2YWw9IjAwMzU0Q0U2Ii8+PHc6cnNpZCB3OnZhbD0iMDAzNTc3MDEiLz48dzpyc2lkIHc6dmFsPSIwMDM1Nzc2NCIvPjx3OnJzaWQgdzp2YWw9IjAwMzU3Rjk3Ii8+PHc6cnNpZCB3OnZhbD0iMDAzNjJBQjYiLz48dzpyc2lkIHc6dmFsPSIwMDM2MkREMyIvPjx3OnJzaWQgdzp2YWw9IjAwMzY1NDI0Ii8+PHc6cnNpZCB3OnZhbD0iMDAzNzEwNzMiLz48dzpyc2lkIHc6dmFsPSIwMDM3MTRFQyIvPjx3OnJzaWQgdzp2YWw9IjAwMzczMTQ5Ii8+PHc6cnNpZCB3OnZhbD0iMDAzNzMxNUQiLz48dzpyc2lkIHc6dmFsPSIwMDM3NjI5MiIvPjx3OnJzaWQgdzp2YWw9IjAwMzg3NTEwIi8+PHc6cnNpZCB3OnZhbD0iMDAzOTI4MUUiLz48dzpyc2lkIHc6dmFsPSIwMDNBMjlFQSIvPjx3OnJzaWQgdzp2YWw9IjAwM0EyQkJDIi8+PHc6cnNpZCB3OnZhbD0iMDAzQTNDMTEiLz48dzpyc2lkIHc6dmFsPSIwMDNCMDQyNyIvPjx3OnJzaWQgdzp2YWw9IjAwM0IyNzc0Ii8+PHc6cnNpZCB3OnZhbD0iMDAzQjRDMTciLz48dzpyc2lkIHc6dmFsPSIwMDNCNzIxRCIvPjx3OnJzaWQgdzp2YWw9IjAwM0MxQzNGIi8+PHc6cnNpZCB3OnZhbD0iMDAzQzMxRUMiLz48dzpyc2lkIHc6dmFsPSIwMDNDNTE4RSIvPjx3OnJzaWQgdzp2YWw9IjAwM0M1QjNGIi8+PHc6cnNpZCB3OnZhbD0iMDAzRDZEOTQiLz48dzpyc2lkIHc6dmFsPSIwMDNFMjZFRCIvPjx3OnJzaWQgdzp2YWw9IjAwM0UyQTIzIi8+PHc6cnNpZCB3OnZhbD0iMDAzRTM1M0YiLz48dzpyc2lkIHc6dmFsPSIwMDNFNDMzOCIvPjx3OnJzaWQgdzp2YWw9IjAwM0U0RkI2Ii8+PHc6cnNpZCB3OnZhbD0iMDAzRTU3REEiLz48dzpyc2lkIHc6dmFsPSIwMDNGMDI5MSIvPjx3OnJzaWQgdzp2YWw9IjAwM0YxNEUwIi8+PHc6cnNpZCB3OnZhbD0iMDAzRjFEQkEiLz48dzpyc2lkIHc6dmFsPSIwMDNGMjc2NiIvPjx3OnJzaWQgdzp2YWw9IjAwM0Y0NTA4Ii8+PHc6cnNpZCB3OnZhbD0iMDAzRjY1REEiLz48dzpyc2lkIHc6dmFsPSIwMDQwM0RERiIvPjx3OnJzaWQgdzp2YWw9IjAwNDA0MzBCIi8+PHc6cnNpZCB3OnZhbD0iMDA0MTQxQTYiLz48dzpyc2lkIHc6dmFsPSIwMDQxNTg3QyIvPjx3OnJzaWQgdzp2YWw9IjAwNDE2MUVDIi8+PHc6cnNpZCB3OnZhbD0iMDA0MTc3NTciLz48dzpyc2lkIHc6dmFsPSIwMDQyMDE5RCIvPjx3OnJzaWQgdzp2YWw9IjAwNDIwMjdBIi8+PHc6cnNpZCB3OnZhbD0iMDA0MjA5NjQiLz48dzpyc2lkIHc6dmFsPSIwMDQyMjVBRiIvPjx3OnJzaWQgdzp2YWw9IjAwNDIzNjk2Ii8+PHc6cnNpZCB3OnZhbD0iMDA0MjQyMDEiLz48dzpyc2lkIHc6dmFsPSIwMDQyNDJCMCIvPjx3OnJzaWQgdzp2YWw9IjAwNDI0NkFCIi8+PHc6cnNpZCB3OnZhbD0iMDA0MjRBRjEiLz48dzpyc2lkIHc6dmFsPSIwMDQyNzc2MyIvPjx3OnJzaWQgdzp2YWw9IjAwNDMwQjY2Ii8+PHc6cnNpZCB3OnZhbD0iMDA0MzJBN0YiLz48dzpyc2lkIHc6dmFsPSIwMDQzNjcyNCIvPjx3OnJzaWQgdzp2YWw9IjAwNDQwMzBDIi8+PHc6cnNpZCB3OnZhbD0iMDA0NDE2NUMiLz48dzpyc2lkIHc6dmFsPSIwMDQ0MjY2NiIvPjx3OnJzaWQgdzp2YWw9IjAwNDQ1NTMzIi8+PHc6cnNpZCB3OnZhbD0iMDA0NDZGNDQiLz48dzpyc2lkIHc6dmFsPSIwMDQ1MDhCNiIvPjx3OnJzaWQgdzp2YWw9IjAwNDUxMDEzIi8+PHc6cnNpZCB3OnZhbD0iMDA0NTUyNEEiLz48dzpyc2lkIHc6dmFsPSIwMDQ1Njg5RiIvPjx3OnJzaWQgdzp2YWw9IjAwNDYwRDAxIi8+PHc6cnNpZCB3OnZhbD0iMDA0NjMzREMiLz48dzpyc2lkIHc6dmFsPSIwMDQ2NDVBNCIvPjx3OnJzaWQgdzp2YWw9IjAwNDY0RDZBIi8+PHc6cnNpZCB3OnZhbD0iMDA0Njc3QzIiLz48dzpyc2lkIHc6dmFsPSIwMDQ3MjdBMCIvPjx3OnJzaWQgdzp2YWw9IjAwNDgwODMzIi8+PHc6cnNpZCB3OnZhbD0iMDA0ODQxNkQiLz48dzpyc2lkIHc6dmFsPSIwMDQ4NjkxMCIvPjx3OnJzaWQgdzp2YWw9IjAwNDkwNjRBIi8+PHc6cnNpZCB3OnZhbD0iMDA0OTA5M0YiLz48dzpyc2lkIHc6dmFsPSIwMDQ5MTE3QyIvPjx3OnJzaWQgdzp2YWw9IjAwNDkyMUNBIi8+PHc6cnNpZCB3OnZhbD0iMDA0OTRDNDgiLz48dzpyc2lkIHc6dmFsPSIwMDQ5NTY4QiIvPjx3OnJzaWQgdzp2YWw9IjAwNDk3Q0UzIi8+PHc6cnNpZCB3OnZhbD0iMDA0QTc4RDYiLz48dzpyc2lkIHc6dmFsPSIwMDRBN0NEMCIvPjx3OnJzaWQgdzp2YWw9IjAwNEI3MkY5Ii8+PHc6cnNpZCB3OnZhbD0iMDA0Qjc4NkEiLz48dzpyc2lkIHc6dmFsPSIwMDRDMUEwRCIvPjx3OnJzaWQgdzp2YWw9IjAwNEMyMDlEIi8+PHc6cnNpZCB3OnZhbD0iMDA0QzIxREUiLz48dzpyc2lkIHc6dmFsPSIwMDRDMjlENCIvPjx3OnJzaWQgdzp2YWw9IjAwNEMzMzA3Ii8+PHc6cnNpZCB3OnZhbD0iMDA0QzZFMDciLz48dzpyc2lkIHc6dmFsPSIwMDRENDAwQiIvPjx3OnJzaWQgdzp2YWw9IjAwNEQ0MTRBIi8+PHc6cnNpZCB3OnZhbD0iMDA0RDQzRjQiLz48dzpyc2lkIHc6dmFsPSIwMDRENjM4MiIvPjx3OnJzaWQgdzp2YWw9IjAwNEYxMDRGIi8+PHc6cnNpZCB3OnZhbD0iMDA0RjNCRUEiLz48dzpyc2lkIHc6dmFsPSIwMDRGNDg4QiIvPjx3OnJzaWQgdzp2YWw9IjAwNTAxMkY4Ii8+PHc6cnNpZCB3OnZhbD0iMDA1MDUyRkUiLz48dzpyc2lkIHc6dmFsPSIwMDUwNTVGMSIvPjx3OnJzaWQgdzp2YWw9IjAwNTA3M0Q4Ii8+PHc6cnNpZCB3OnZhbD0iMDA1MTA0MDkiLz48dzpyc2lkIHc6dmFsPSIwMDUxNkJBQiIvPjx3OnJzaWQgdzp2YWw9IjAwNTE3QUMwIi8+PHc6cnNpZCB3OnZhbD0iMDA1MjJGQkYiLz48dzpyc2lkIHc6dmFsPSIwMDUyNUUzQSIvPjx3OnJzaWQgdzp2YWw9IjAwNTI2N0QxIi8+PHc6cnNpZCB3OnZhbD0iMDA1Mjc1RDQiLz48dzpyc2lkIHc6dmFsPSIwMDUyN0NGMyIvPjx3OnJzaWQgdzp2YWw9IjAwNTI3REQzIi8+PHc6cnNpZCB3OnZhbD0iMDA1MzNDQzMiLz48dzpyc2lkIHc6dmFsPSIwMDUzNTQ2NCIvPjx3OnJzaWQgdzp2YWw9IjAwNTM1QTBDIi8+PHc6cnNpZCB3OnZhbD0iMDA1NDVBREUiLz48dzpyc2lkIHc6dmFsPSIwMDU0NUU1NCIvPjx3OnJzaWQgdzp2YWw9IjAwNTUyNzA3Ii8+PHc6cnNpZCB3OnZhbD0iMDA1NTMxNzkiLz48dzpyc2lkIHc6dmFsPSIwMDU1NDE4QiIvPjx3OnJzaWQgdzp2YWw9IjAwNTU1MzVDIi8+PHc6cnNpZCB3OnZhbD0iMDA1NTVCMTUiLz48dzpyc2lkIHc6dmFsPSIwMDU1NjI4MCIvPjx3OnJzaWQgdzp2YWw9IjAwNTYxMDVBIi8+PHc6cnNpZCB3OnZhbD0iMDA1NjExNTIiLz48dzpyc2lkIHc6dmFsPSIwMDU2NzczNSIvPjx3OnJzaWQgdzp2YWw9IjAwNTczNDIzIi8+PHc6cnNpZCB3OnZhbD0iMDA1NzM2MkMiLz48dzpyc2lkIHc6dmFsPSIwMDU3NDFFNyIvPjx3OnJzaWQgdzp2YWw9IjAwNTc1NkZCIi8+PHc6cnNpZCB3OnZhbD0iMDA1NzY1NjUiLz48dzpyc2lkIHc6dmFsPSIwMDU4MkI1NCIvPjx3OnJzaWQgdzp2YWw9IjAwNTgzOUMzIi8+PHc6cnNpZCB3OnZhbD0iMDA1ODQwNjgiLz48dzpyc2lkIHc6dmFsPSIwMDU5MTkxNCIvPjx3OnJzaWQgdzp2YWw9IjAwNTkxRTE4Ii8+PHc6cnNpZCB3OnZhbD0iMDA1OTQxMEEiLz48dzpyc2lkIHc6dmFsPSIwMDU5NDRDNiIvPjx3OnJzaWQgdzp2YWw9IjAwNUEwRTFBIi8+PHc6cnNpZCB3OnZhbD0iMDA1QTIwQjAiLz48dzpyc2lkIHc6dmFsPSIwMDVBNTEwMCIvPjx3OnJzaWQgdzp2YWw9IjAwNUE1MkNGIi8+PHc6cnNpZCB3OnZhbD0iMDA1QTU2MkYiLz48dzpyc2lkIHc6dmFsPSIwMDVCMUYzMCIvPjx3OnJzaWQgdzp2YWw9IjAwNUIyRkZEIi8+PHc6cnNpZCB3OnZhbD0iMDA1QjM2NTgiLz48dzpyc2lkIHc6dmFsPSIwMDVCMzdEMiIvPjx3OnJzaWQgdzp2YWw9IjAwNUI2Qzc0Ii8+PHc6cnNpZCB3OnZhbD0iMDA1QzFDQkUiLz48dzpyc2lkIHc6dmFsPSIwMDVDM0MwQSIvPjx3OnJzaWQgdzp2YWw9IjAwNUM2MzZGIi8+PHc6cnNpZCB3OnZhbD0iMDA1QzY5M0UiLz48dzpyc2lkIHc6dmFsPSIwMDVDNkMyOSIvPjx3OnJzaWQgdzp2YWw9IjAwNUM3QzEyIi8+PHc6cnNpZCB3OnZhbD0iMDA1RDMyRkEiLz48dzpyc2lkIHc6dmFsPSIwMDVEM0IxNiIvPjx3OnJzaWQgdzp2YWw9IjAwNUQzQjg5Ii8+PHc6cnNpZCB3OnZhbD0iMDA1RDUxMUUiLz48dzpyc2lkIHc6dmFsPSIwMDVENjcyNCIvPjx3OnJzaWQgdzp2YWw9IjAwNUUyQjNFIi8+PHc6cnNpZCB3OnZhbD0iMDA1RTQ1ODQiLz48dzpyc2lkIHc6dmFsPSIwMDVFNjc5RiIvPjx3OnJzaWQgdzp2YWw9IjAwNUU2RTU0Ii8+PHc6cnNpZCB3OnZhbD0iMDA1RjAxQTAiLz48dzpyc2lkIHc6dmFsPSIwMDVGMDNERCIvPjx3OnJzaWQgdzp2YWw9IjAwNUYyMTQ4Ii8+PHc6cnNpZCB3OnZhbD0iMDA1RjVGN0UiLz48dzpyc2lkIHc6dmFsPSIwMDVGN0EwRCIvPjx3OnJzaWQgdzp2YWw9IjAwNjAwREEwIi8+PHc6cnNpZCB3OnZhbD0iMDA2MDJBMUYiLz48dzpyc2lkIHc6dmFsPSIwMDYwMzFCRSIvPjx3OnJzaWQgdzp2YWw9IjAwNjExNTk5Ii8+PHc6cnNpZCB3OnZhbD0iMDA2MTI5OUQiLz48dzpyc2lkIHc6dmFsPSIwMDYxMzZBRCIvPjx3OnJzaWQgdzp2YWw9IjAwNjIyQUE0Ii8+PHc6cnNpZCB3OnZhbD0iMDA2MzAyOTkiLz48dzpyc2lkIHc6dmFsPSIwMDYzMTM5NSIvPjx3OnJzaWQgdzp2YWw9IjAwNjMxNzUxIi8+PHc6cnNpZCB3OnZhbD0iMDA2MzY5RjAiLz48dzpyc2lkIHc6dmFsPSIwMDYzNzM2QiIvPjx3OnJzaWQgdzp2YWw9IjAwNjQwN0Y2Ii8+PHc6cnNpZCB3OnZhbD0iMDA2NDA4QzgiLz48dzpyc2lkIHc6dmFsPSIwMDY0MTE5MSIvPjx3OnJzaWQgdzp2YWw9IjAwNjQxNjBEIi8+PHc6cnNpZCB3OnZhbD0iMDA2NDE3MTUiLz48dzpyc2lkIHc6dmFsPSIwMDY0MkFGNSIvPjx3OnJzaWQgdzp2YWw9IjAwNjQ0NUU0Ii8+PHc6cnNpZCB3OnZhbD0iMDA2NDYyOUUiLz48dzpyc2lkIHc6dmFsPSIwMDY0NjZEMiIvPjx3OnJzaWQgdzp2YWw9IjAwNjQ2OEIwIi8+PHc6cnNpZCB3OnZhbD0iMDA2NTA3ODkiLz48dzpyc2lkIHc6dmFsPSIwMDY1MEEwRCIvPjx3OnJzaWQgdzp2YWw9IjAwNjU3RDQ4Ii8+PHc6cnNpZCB3OnZhbD0iMDA2NjNBNzIiLz48dzpyc2lkIHc6dmFsPSIwMDY3MDJFRiIvPjx3OnJzaWQgdzp2YWw9IjAwNjcyN0YwIi8+PHc6cnNpZCB3OnZhbD0iMDA2NzU3OEEiLz48dzpyc2lkIHc6dmFsPSIwMDY4NTY2NSIvPjx3OnJzaWQgdzp2YWw9IjAwNjg1RDVBIi8+PHc6cnNpZCB3OnZhbD0iMDA2OTBCQUIiLz48dzpyc2lkIHc6dmFsPSIwMDY5NEE3MCIvPjx3OnJzaWQgdzp2YWw9IjAwNjk3MjI1Ii8+PHc6cnNpZCB3OnZhbD0iMDA2QTA2MDciLz48dzpyc2lkIHc6dmFsPSIwMDZBMUQyRSIvPjx3OnJzaWQgdzp2YWw9IjAwNkEzN0JFIi8+PHc6cnNpZCB3OnZhbD0iMDA2QTY4ODQiLz48dzpyc2lkIHc6dmFsPSIwMDZCM0MxRCIvPjx3OnJzaWQgdzp2YWw9IjAwNkI3NTcxIi8+PHc6cnNpZCB3OnZhbD0iMDA2Qjc3RkEiLz48dzpyc2lkIHc6dmFsPSIwMDZDNUU3NyIvPjx3OnJzaWQgdzp2YWw9IjAwNkM2NzdDIi8+PHc6cnNpZCB3OnZhbD0iMDA2RDEyNDAiLz48dzpyc2lkIHc6dmFsPSIwMDZEM0VGMyIvPjx3OnJzaWQgdzp2YWw9IjAwNkQ0OEUxIi8+PHc6cnNpZCB3OnZhbD0iMDA2RDUzMkIiLz48dzpyc2lkIHc6dmFsPSIwMDZENjYyMyIvPjx3OnJzaWQgdzp2YWw9IjAwNkUwQzdFIi8+PHc6cnNpZCB3OnZhbD0iMDA2RTE0ODAiLz48dzpyc2lkIHc6dmFsPSIwMDZFMzg4RSIvPjx3OnJzaWQgdzp2YWw9IjAwNkU3MkI4Ii8+PHc6cnNpZCB3OnZhbD0iMDA2RjJCQUEiLz48dzpyc2lkIHc6dmFsPSIwMDZGM0I2NyIvPjx3OnJzaWQgdzp2YWw9IjAwNkY2NUYwIi8+PHc6cnNpZCB3OnZhbD0iMDA2RjZDNjgiLz48dzpyc2lkIHc6dmFsPSIwMDcwMTlDMCIvPjx3OnJzaWQgdzp2YWw9IjAwNzA2MURDIi8+PHc6cnNpZCB3OnZhbD0iMDA3MTA5MUYiLz48dzpyc2lkIHc6dmFsPSIwMDcxMTRGNCIvPjx3OnJzaWQgdzp2YWw9IjAwNzExNTE1Ii8+PHc6cnNpZCB3OnZhbD0iMDA3MTMxQ0EiLz48dzpyc2lkIHc6dmFsPSIwMDcxNjhFNCIvPjx3OnJzaWQgdzp2YWw9IjAwNzE3NTk4Ii8+PHc6cnNpZCB3OnZhbD0iMDA3MTdGOUEiLz48dzpyc2lkIHc6dmFsPSIwMDcyMEIzMiIvPjx3OnJzaWQgdzp2YWw9IjAwNzIxQkE3Ii8+PHc6cnNpZCB3OnZhbD0iMDA3MjJCQUIiLz48dzpyc2lkIHc6dmFsPSIwMDcyMzUzNiIvPjx3OnJzaWQgdzp2YWw9IjAwNzI3MjIwIi8+PHc6cnNpZCB3OnZhbD0iMDA3MzBDMDkiLz48dzpyc2lkIHc6dmFsPSIwMDczMUQ4OSIvPjx3OnJzaWQgdzp2YWw9IjAwNzMzMUIyIi8+PHc6cnNpZCB3OnZhbD0iMDA3MzYyM0YiLz48dzpyc2lkIHc6dmFsPSIwMDc0MUUxQSIvPjx3OnJzaWQgdzp2YWw9IjAwNzQzQTA1Ii8+PHc6cnNpZCB3OnZhbD0iMDA3NDRCOEEiLz48dzpyc2lkIHc6dmFsPSIwMDc0NEY0MiIvPjx3OnJzaWQgdzp2YWw9IjAwNzQ1RDBBIi8+PHc6cnNpZCB3OnZhbD0iMDA3NDdBNDgiLz48dzpyc2lkIHc6dmFsPSIwMDc1MDM5RSIvPjx3OnJzaWQgdzp2YWw9IjAwNzUxNzVGIi8+PHc6cnNpZCB3OnZhbD0iMDA3NTI3QUEiLz48dzpyc2lkIHc6dmFsPSIwMDc1NDVFQiIvPjx3OnJzaWQgdzp2YWw9IjAwNzU1NjQyIi8+PHc6cnNpZCB3OnZhbD0iMDA3NjI5RTMiLz48dzpyc2lkIHc6dmFsPSIwMDc2M0I2NiIvPjx3OnJzaWQgdzp2YWw9IjAwNzY0ODlCIi8+PHc6cnNpZCB3OnZhbD0iMDA3NjY2MTciLz48dzpyc2lkIHc6dmFsPSIwMDc2NzYwRiIvPjx3OnJzaWQgdzp2YWw9IjAwNzcwMEUwIi8+PHc6cnNpZCB3OnZhbD0iMDA3NzAyOEMiLz48dzpyc2lkIHc6dmFsPSIwMDc3MTc5NSIvPjx3OnJzaWQgdzp2YWw9IjAwNzc0RjNDIi8+PHc6cnNpZCB3OnZhbD0iMDA3ODBDRkUiLz48dzpyc2lkIHc6dmFsPSIwMDc4MThDRiIvPjx3OnJzaWQgdzp2YWw9IjAwNzgzQzYzIi8+PHc6cnNpZCB3OnZhbD0iMDA3ODNDOEQiLz48dzpyc2lkIHc6dmFsPSIwMDc5MTU2MSIvPjx3OnJzaWQgdzp2YWw9IjAwNzk0MEEwIi8+PHc6cnNpZCB3OnZhbD0iMDA3OTZDM0MiLz48dzpyc2lkIHc6dmFsPSIwMDdBMTRDQiIvPjx3OnJzaWQgdzp2YWw9IjAwN0ExODlDIi8+PHc6cnNpZCB3OnZhbD0iMDA3QTU1NEUiLz48dzpyc2lkIHc6dmFsPSIwMDdBNTg0MiIvPjx3OnJzaWQgdzp2YWw9IjAwN0E2QjVGIi8+PHc6cnNpZCB3OnZhbD0iMDA3QTc0QjkiLz48dzpyc2lkIHc6dmFsPSIwMDdBN0IwNSIvPjx3OnJzaWQgdzp2YWw9IjAwN0IwNTI3Ii8+PHc6cnNpZCB3OnZhbD0iMDA3QjQxNUUiLz48dzpyc2lkIHc6dmFsPSIwMDdCNDM5MyIvPjx3OnJzaWQgdzp2YWw9IjAwN0I0M0E4Ii8+PHc6cnNpZCB3OnZhbD0iMDA3QjQ3REUiLz48dzpyc2lkIHc6dmFsPSIwMDdCNUQ4NCIvPjx3OnJzaWQgdzp2YWw9IjAwN0MxRDM2Ii8+PHc6cnNpZCB3OnZhbD0iMDA3QzcyQzAiLz48dzpyc2lkIHc6dmFsPSIwMDdEMUZERSIvPjx3OnJzaWQgdzp2YWw9IjAwN0UyNjA1Ii8+PHc6cnNpZCB3OnZhbD0iMDA3RTJGODciLz48dzpyc2lkIHc6dmFsPSIwMDdFNjEyNCIvPjx3OnJzaWQgdzp2YWw9IjAwN0U2OUJCIi8+PHc6cnNpZCB3OnZhbD0iMDA3RjQwOTUiLz48dzpyc2lkIHc6dmFsPSIwMDdGNkRGQSIvPjx3OnJzaWQgdzp2YWw9IjAwODAyREU5Ii8+PHc6cnNpZCB3OnZhbD0iMDA4MDU5N0IiLz48dzpyc2lkIHc6dmFsPSIwMDgwNjM1QyIvPjx3OnJzaWQgdzp2YWw9IjAwODEwNUM0Ii8+PHc6cnNpZCB3OnZhbD0iMDA4MTMxMTciLz48dzpyc2lkIHc6dmFsPSIwMDgxNDk2QSIvPjx3OnJzaWQgdzp2YWw9IjAwODE1MUFCIi8+PHc6cnNpZCB3OnZhbD0iMDA4MTYzQTQiLz48dzpyc2lkIHc6dmFsPSIwMDgyM0E0NCIvPjx3OnJzaWQgdzp2YWw9IjAwODI1OUM4Ii8+PHc6cnNpZCB3OnZhbD0iMDA4MjdCNTMiLz48dzpyc2lkIHc6dmFsPSIwMDgzMDlDRiIvPjx3OnJzaWQgdzp2YWw9IjAwODMxMjRFIi8+PHc6cnNpZCB3OnZhbD0iMDA4MzE5RjciLz48dzpyc2lkIHc6dmFsPSIwMDgzMjExRCIvPjx3OnJzaWQgdzp2YWw9IjAwODM3RjE3Ii8+PHc6cnNpZCB3OnZhbD0iMDA4NDJBQzciLz48dzpyc2lkIHc6dmFsPSIwMDg0NDQyNiIvPjx3OnJzaWQgdzp2YWw9IjAwODQ0ODM3Ii8+PHc6cnNpZCB3OnZhbD0iMDA4NDUwNDAiLz48dzpyc2lkIHc6dmFsPSIwMDg0NzBGNSIvPjx3OnJzaWQgdzp2YWw9IjAwODUxQkVBIi8+PHc6cnNpZCB3OnZhbD0iMDA4NTMzNEUiLz48dzpyc2lkIHc6dmFsPSIwMDg1Mzg2RiIvPjx3OnJzaWQgdzp2YWw9IjAwODYyMzZFIi8+PHc6cnNpZCB3OnZhbD0iMDA4NjRGNzIiLz48dzpyc2lkIHc6dmFsPSIwMDg2NTM5OCIvPjx3OnJzaWQgdzp2YWw9IjAwODY1Q0IzIi8+PHc6cnNpZCB3OnZhbD0iMDA4NjczMjQiLz48dzpyc2lkIHc6dmFsPSIwMDg3MDRBRSIvPjx3OnJzaWQgdzp2YWw9IjAwODcxN0UxIi8+PHc6cnNpZCB3OnZhbD0iMDA4NzJFRkEiLz48dzpyc2lkIHc6dmFsPSIwMDg3NDNBQyIvPjx3OnJzaWQgdzp2YWw9IjAwODc0NkM5Ii8+PHc6cnNpZCB3OnZhbD0iMDA4NzU0MzQiLz48dzpyc2lkIHc6dmFsPSIwMDg4MkM5RiIvPjx3OnJzaWQgdzp2YWw9IjAwODkxMTRDIi8+PHc6cnNpZCB3OnZhbD0iMDA4OTM4NkMiLz48dzpyc2lkIHc6dmFsPSIwMDg5NDZFRSIvPjx3OnJzaWQgdzp2YWw9IjAwODk1RUVBIi8+PHc6cnNpZCB3OnZhbD0iMDA4QjE0OUUiLz48dzpyc2lkIHc6dmFsPSIwMDhCNDk1MiIvPjx3OnJzaWQgdzp2YWw9IjAwOEQwNTRBIi8+PHc6cnNpZCB3OnZhbD0iMDA4RDA5N0QiLz48dzpyc2lkIHc6dmFsPSIwMDhEMEJDNCIvPjx3OnJzaWQgdzp2YWw9IjAwOEQyOTlBIi8+PHc6cnNpZCB3OnZhbD0iMDA4RDJEN0IiLz48dzpyc2lkIHc6dmFsPSIwMDhENkExMyIvPjx3OnJzaWQgdzp2YWw9IjAwOEQ2Q0Q5Ii8+PHc6cnNpZCB3OnZhbD0iMDA4RTM5REUiLz48dzpyc2lkIHc6dmFsPSIwMDhGMEFEQSIvPjx3OnJzaWQgdzp2YWw9IjAwOEYxNjkyIi8+PHc6cnNpZCB3OnZhbD0iMDA4RjQwOUYiLz48dzpyc2lkIHc6dmFsPSIwMDhGNDEwMCIvPjx3OnJzaWQgdzp2YWw9IjAwOEY1NzE1Ii8+PHc6cnNpZCB3OnZhbD0iMDA5MDRFNTEiLz48dzpyc2lkIHc6dmFsPSIwMDkwNjE1QyIvPjx3OnJzaWQgdzp2YWw9IjAwOTA2RThEIi8+PHc6cnNpZCB3OnZhbD0iMDA5MTBGNDkiLz48dzpyc2lkIHc6dmFsPSIwMDkxMTJFRiIvPjx3OnJzaWQgdzp2YWw9IjAwOTEzQ0ExIi8+PHc6cnNpZCB3OnZhbD0iMDA5MTcwOUYiLz48dzpyc2lkIHc6dmFsPSIwMDkxNzQzQSIvPjx3OnJzaWQgdzp2YWw9IjAwOTI0ODZEIi8+PHc6cnNpZCB3OnZhbD0iMDA5MjY2NUIiLz48dzpyc2lkIHc6dmFsPSIwMDkyNzBDRSIvPjx3OnJzaWQgdzp2YWw9IjAwOTMzM0Y1Ii8+PHc6cnNpZCB3OnZhbD0iMDA5MzU1RjgiLz48dzpyc2lkIHc6dmFsPSIwMDk0NDNCNCIvPjx3OnJzaWQgdzp2YWw9IjAwOTQ1NEZCIi8+PHc6cnNpZCB3OnZhbD0iMDA5NTBCNjUiLz48dzpyc2lkIHc6dmFsPSIwMDk1MEY0MCIvPjx3OnJzaWQgdzp2YWw9IjAwOTUxNEQwIi8+PHc6cnNpZCB3OnZhbD0iMDA5NTU1NkMiLz48dzpyc2lkIHc6dmFsPSIwMDk1NkJCQiIvPjx3OnJzaWQgdzp2YWw9IjAwOTYxRDlGIi8+PHc6cnNpZCB3OnZhbD0iMDA5NjIwODgiLz48dzpyc2lkIHc6dmFsPSIwMDk2Mjc5OSIvPjx3OnJzaWQgdzp2YWw9IjAwOTYzMTFCIi8+PHc6cnNpZCB3OnZhbD0iMDA5NjM3ODQiLz48dzpyc2lkIHc6dmFsPSIwMDk2M0NCRCIvPjx3OnJzaWQgdzp2YWw9IjAwOTY0NzlFIi8+PHc6cnNpZCB3OnZhbD0iMDA5NjZFNkMiLz48dzpyc2lkIHc6dmFsPSIwMDk2NzNGNiIvPjx3OnJzaWQgdzp2YWw9IjAwOTcyMDU3Ii8+PHc6cnNpZCB3OnZhbD0iMDA5NzI5M0QiLz48dzpyc2lkIHc6dmFsPSIwMDk3NTNCNSIvPjx3OnJzaWQgdzp2YWw9IjAwOTc1RjU2Ii8+PHc6cnNpZCB3OnZhbD0iMDA5Nzc5N0MiLz48dzpyc2lkIHc6dmFsPSIwMDk4MEJGOSIvPjx3OnJzaWQgdzp2YWw9IjAwOTgxOEE2Ii8+PHc6cnNpZCB3OnZhbD0iMDA5ODJDQTYiLz48dzpyc2lkIHc6dmFsPSIwMDk4NEUyMiIvPjx3OnJzaWQgdzp2YWw9IjAwOTg2NDk5Ii8+PHc6cnNpZCB3OnZhbD0iMDA5ODZGRkYiLz48dzpyc2lkIHc6dmFsPSIwMDk5MDIyNCIvPjx3OnJzaWQgdzp2YWw9IjAwOTkxRkExIi8+PHc6cnNpZCB3OnZhbD0iMDA5OTM3QzUiLz48dzpyc2lkIHc6dmFsPSIwMDk5M0QzOSIvPjx3OnJzaWQgdzp2YWw9IjAwOTk2MzZEIi8+PHc6cnNpZCB3OnZhbD0iMDA5OTY0NTEiLz48dzpyc2lkIHc6dmFsPSIwMDk5NkFFQyIvPjx3OnJzaWQgdzp2YWw9IjAwOTk3QjAwIi8+PHc6cnNpZCB3OnZhbD0iMDA5QTA0MjIiLz48dzpyc2lkIHc6dmFsPSIwMDlBMzMxQiIvPjx3OnJzaWQgdzp2YWw9IjAwOUE1N0I2Ii8+PHc6cnNpZCB3OnZhbD0iMDA5QTVGNEEiLz48dzpyc2lkIHc6dmFsPSIwMDlCMTc2NSIvPjx3OnJzaWQgdzp2YWw9IjAwOUIxRTk5Ii8+PHc6cnNpZCB3OnZhbD0iMDA5QjJENDYiLz48dzpyc2lkIHc6dmFsPSIwMDlCMzgwNSIvPjx3OnJzaWQgdzp2YWw9IjAwOUI1QjMxIi8+PHc6cnNpZCB3OnZhbD0iMDA5QjVEMDciLz48dzpyc2lkIHc6dmFsPSIwMDlCN0EwMSIvPjx3OnJzaWQgdzp2YWw9IjAwOUM1NUFCIi8+PHc6cnNpZCB3OnZhbD0iMDA5QzVDQUIiLz48dzpyc2lkIHc6dmFsPSIwMDlEMTVGRSIvPjx3OnJzaWQgdzp2YWw9IjAwOUUwNTg2Ii8+PHc6cnNpZCB3OnZhbD0iMDA5RTBDMzUiLz48dzpyc2lkIHc6dmFsPSIwMDlFMzlCMiIvPjx3OnJzaWQgdzp2YWw9IjAwOUUzRkM5Ii8+PHc6cnNpZCB3OnZhbD0iMDA5RTVEODYiLz48dzpyc2lkIHc6dmFsPSIwMDlFNkZBQiIvPjx3OnJzaWQgdzp2YWw9IjAwOUU3ODBDIi8+PHc6cnNpZCB3OnZhbD0iMDA5RjJGNzgiLz48dzpyc2lkIHc6dmFsPSIwMDlGNEFGQiIvPjx3OnJzaWQgdzp2YWw9IjAwOUY2MURFIi8+PHc6cnNpZCB3OnZhbD0iMDA5Rjc3MUQiLz48dzpyc2lkIHc6dmFsPSIwMDlGN0U4RiIvPjx3OnJzaWQgdzp2YWw9IjAwQTAyMjE4Ii8+PHc6cnNpZCB3OnZhbD0iMDBBMDNFRjAiLz48dzpyc2lkIHc6dmFsPSIwMEEwNDYzMyIvPjx3OnJzaWQgdzp2YWw9IjAwQTA0QTI3Ii8+PHc6cnNpZCB3OnZhbD0iMDBBMTEyM0UiLz48dzpyc2lkIHc6dmFsPSIwMEExMkU1NSIvPjx3OnJzaWQgdzp2YWw9IjAwQTEzOUU0Ii8+PHc6cnNpZCB3OnZhbD0iMDBBMjE4QzciLz48dzpyc2lkIHc6dmFsPSIwMEEyMUEzQyIvPjx3OnJzaWQgdzp2YWw9IjAwQTIyOTk2Ii8+PHc6cnNpZCB3OnZhbD0iMDBBMjNGRjUiLz48dzpyc2lkIHc6dmFsPSIwMEEyN0Q5OCIvPjx3OnJzaWQgdzp2YWw9IjAwQTM0NjdDIi8+PHc6cnNpZCB3OnZhbD0iMDBBMzQ3ODAiLz48dzpyc2lkIHc6dmFsPSIwMEEzNURDRiIvPjx3OnJzaWQgdzp2YWw9IjAwQTM2RTA4Ii8+PHc6cnNpZCB3OnZhbD0iMDBBNDBBMjciLz48dzpyc2lkIHc6dmFsPSIwMEE0MjVDMCIvPjx3OnJzaWQgdzp2YWw9IjAwQTQzQTVFIi8+PHc6cnNpZCB3OnZhbD0iMDBBNDQ5MzYiLz48dzpyc2lkIHc6dmFsPSIwMEE0NTdERCIvPjx3OnJzaWQgdzp2YWw9IjAwQTQ1REExIi8+PHc6cnNpZCB3OnZhbD0iMDBBNTFDMDgiLz48dzpyc2lkIHc6dmFsPSIwMEE1MkMwMSIvPjx3OnJzaWQgdzp2YWw9IjAwQTU0OEZBIi8+PHc6cnNpZCB3OnZhbD0iMDBBNTU0MEEiLz48dzpyc2lkIHc6dmFsPSIwMEE1NjgxRiIvPjx3OnJzaWQgdzp2YWw9IjAwQTYwNDUxIi8+PHc6cnNpZCB3OnZhbD0iMDBBNjExOUIiLz48dzpyc2lkIHc6dmFsPSIwMEE2NTBGMSIvPjx3OnJzaWQgdzp2YWw9IjAwQTcwRDc0Ii8+PHc6cnNpZCB3OnZhbD0iMDBBNzQ5MkEiLz48dzpyc2lkIHc6dmFsPSIwMEE4MUQwMyIvPjx3OnJzaWQgdzp2YWw9IjAwQTgyMEQ4Ii8+PHc6cnNpZCB3OnZhbD0iMDBBODRCQkEiLz48dzpyc2lkIHc6dmFsPSIwMEE4NEU0MCIvPjx3OnJzaWQgdzp2YWw9IjAwQTg3QkU5Ii8+PHc6cnNpZCB3OnZhbD0iMDBBOTJBQ0MiLz48dzpyc2lkIHc6dmFsPSIwMEE5M0M1MyIvPjx3OnJzaWQgdzp2YWw9IjAwQTk0M0U2Ii8+PHc6cnNpZCB3OnZhbD0iMDBBQTIzMTgiLz48dzpyc2lkIHc6dmFsPSIwMEFBMzQ4MiIvPjx3OnJzaWQgdzp2YWw9IjAwQUEzQjM3Ii8+PHc6cnNpZCB3OnZhbD0iMDBBQTQwRDIiLz48dzpyc2lkIHc6dmFsPSIwMEFCMkQ3OCIvPjx3OnJzaWQgdzp2YWw9IjAwQUM0QTc1Ii8+PHc6cnNpZCB3OnZhbD0iMDBBQzc3NkIiLz48dzpyc2lkIHc6dmFsPSIwMEFENTU5QyIvPjx3OnJzaWQgdzp2YWw9IjAwQUQ3QjA4Ii8+PHc6cnNpZCB3OnZhbD0iMDBBRTEyQzMiLz48dzpyc2lkIHc6dmFsPSIwMEFFMjBCMCIvPjx3OnJzaWQgdzp2YWw9IjAwQUUzMzIyIi8+PHc6cnNpZCB3OnZhbD0iMDBBRjE3QjIiLz48dzpyc2lkIHc6dmFsPSIwMEIwMDhFNSIvPjx3OnJzaWQgdzp2YWw9IjAwQjAxQzdCIi8+PHc6cnNpZCB3OnZhbD0iMDBCMDIxMjAiLz48dzpyc2lkIHc6dmFsPSIwMEIwNTI1QyIvPjx3OnJzaWQgdzp2YWw9IjAwQjA1NzBBIi8+PHc6cnNpZCB3OnZhbD0iMDBCMDY3QzciLz48dzpyc2lkIHc6dmFsPSIwMEIxM0UyMiIvPjx3OnJzaWQgdzp2YWw9IjAwQjE1NzgwIi8+PHc6cnNpZCB3OnZhbD0iMDBCMTVDNDciLz48dzpyc2lkIHc6dmFsPSIwMEIxNkM4MyIvPjx3OnJzaWQgdzp2YWw9IjAwQjIwRDgwIi8+PHc6cnNpZCB3OnZhbD0iMDBCMjFBMEEiLz48dzpyc2lkIHc6dmFsPSIwMEIyMkZEOCIvPjx3OnJzaWQgdzp2YWw9IjAwQjI3QTM2Ii8+PHc6cnNpZCB3OnZhbD0iMDBCMzIwMTAiLz48dzpyc2lkIHc6dmFsPSIwMEIzMkMxQyIvPjx3OnJzaWQgdzp2YWw9IjAwQjM2MkVBIi8+PHc6cnNpZCB3OnZhbD0iMDBCNDA2NjUiLz48dzpyc2lkIHc6dmFsPSIwMEI0MTk0NCIvPjx3OnJzaWQgdzp2YWw9IjAwQjQzOUY3Ii8+PHc6cnNpZCB3OnZhbD0iMDBCNDRBN0EiLz48dzpyc2lkIHc6dmFsPSIwMEI1MzQwNSIvPjx3OnJzaWQgdzp2YWw9IjAwQjUzREZBIi8+PHc6cnNpZCB3OnZhbD0iMDBCNTc5MDAiLz48dzpyc2lkIHc6dmFsPSIwMEI2MDhEMiIvPjx3OnJzaWQgdzp2YWw9IjAwQjcxQzI1Ii8+PHc6cnNpZCB3OnZhbD0iMDBCODAxMUEiLz48dzpyc2lkIHc6dmFsPSIwMEI4MDRCNyIvPjx3OnJzaWQgdzp2YWw9IjAwQjg0RTM2Ii8+PHc6cnNpZCB3OnZhbD0iMDBCOTM4MDAiLz48dzpyc2lkIHc6dmFsPSIwMEI5M0Y4RCIvPjx3OnJzaWQgdzp2YWw9IjAwQjk0NjUzIi8+PHc6cnNpZCB3OnZhbD0iMDBCQTI3OTMiLz48dzpyc2lkIHc6dmFsPSIwMEJBMzRDMiIvPjx3OnJzaWQgdzp2YWw9IjAwQkE1Njg2Ii8+PHc6cnNpZCB3OnZhbD0iMDBCQTc1MUUiLz48dzpyc2lkIHc6dmFsPSIwMEJBN0E1OCIvPjx3OnJzaWQgdzp2YWw9IjAwQkIwMTUyIi8+PHc6cnNpZCB3OnZhbD0iMDBCQjA2OUMiLz48dzpyc2lkIHc6dmFsPSIwMEJCMDk4MCIvPjx3OnJzaWQgdzp2YWw9IjAwQkMxODg3Ii8+PHc6cnNpZCB3OnZhbD0iMDBCQzFCMUMiLz48dzpyc2lkIHc6dmFsPSIwMEJDMzlFMCIvPjx3OnJzaWQgdzp2YWw9IjAwQkM0M0E1Ii8+PHc6cnNpZCB3OnZhbD0iMDBCQzY4NzMiLz48dzpyc2lkIHc6dmFsPSIwMEJEMEIyMSIvPjx3OnJzaWQgdzp2YWw9IjAwQkQyRTc3Ii8+PHc6cnNpZCB3OnZhbD0iMDBCRDNEQUUiLz48dzpyc2lkIHc6dmFsPSIwMEJENDI0OSIvPjx3OnJzaWQgdzp2YWw9IjAwQkQ2NERFIi8+PHc6cnNpZCB3OnZhbD0iMDBCRDY2QTMiLz48dzpyc2lkIHc6dmFsPSIwMEJEN0EzOSIvPjx3OnJzaWQgdzp2YWw9IjAwQkYxMDBBIi8+PHc6cnNpZCB3OnZhbD0iMDBDMDVBNjQiLz48dzpyc2lkIHc6dmFsPSIwMEMwNzQyMyIvPjx3OnJzaWQgdzp2YWw9IjAwQzEwRjhGIi8+PHc6cnNpZCB3OnZhbD0iMDBDMTEzMjYiLz48dzpyc2lkIHc6dmFsPSIwMEMxMjBCMyIvPjx3OnJzaWQgdzp2YWw9IjAwQzE2NjExIi8+PHc6cnNpZCB3OnZhbD0iMDBDMTc4NjgiLz48dzpyc2lkIHc6dmFsPSIwMEMxN0Y3QiIvPjx3OnJzaWQgdzp2YWw9IjAwQzIwNzY4Ii8+PHc6cnNpZCB3OnZhbD0iMDBDMjIzNzgiLz48dzpyc2lkIHc6dmFsPSIwMEMyNEUxQiIvPjx3OnJzaWQgdzp2YWw9IjAwQzI3OTdEIi8+PHc6cnNpZCB3OnZhbD0iMDBDMzI0MjgiLz48dzpyc2lkIHc6dmFsPSIwMEMzNTlCQiIvPjx3OnJzaWQgdzp2YWw9IjAwQzM2ODk1Ii8+PHc6cnNpZCB3OnZhbD0iMDBDMzdGOEEiLz48dzpyc2lkIHc6dmFsPSIwMEM0MjUxQSIvPjx3OnJzaWQgdzp2YWw9IjAwQzQ1RjAwIi8+PHc6cnNpZCB3OnZhbD0iMDBDNDY1QTEiLz48dzpyc2lkIHc6dmFsPSIwMEM0NkU3MyIvPjx3OnJzaWQgdzp2YWw9IjAwQzUzRjQ4Ii8+PHc6cnNpZCB3OnZhbD0iMDBDNTQ5M0UiLz48dzpyc2lkIHc6dmFsPSIwMEM1NEMzNiIvPjx3OnJzaWQgdzp2YWw9IjAwQzYyRDNFIi8+PHc6cnNpZCB3OnZhbD0iMDBDNjMzMTEiLz48dzpyc2lkIHc6dmFsPSIwMEM2MzgwOSIvPjx3OnJzaWQgdzp2YWw9IjAwQzY0MjBDIi8+PHc6cnNpZCB3OnZhbD0iMDBDNjVDREMiLz48dzpyc2lkIHc6dmFsPSIwMEM3MEZCMCIvPjx3OnJzaWQgdzp2YWw9IjAwQzc0MTkxIi8+PHc6cnNpZCB3OnZhbD0iMDBDNzU0REEiLz48dzpyc2lkIHc6dmFsPSIwMEM3NUZFNiIvPjx3OnJzaWQgdzp2YWw9IjAwQzgwRkVFIi8+PHc6cnNpZCB3OnZhbD0iMDBDODM3RjYiLz48dzpyc2lkIHc6dmFsPSIwMEM4NTI2QyIvPjx3OnJzaWQgdzp2YWw9IjAwQzg2MDFFIi8+PHc6cnNpZCB3OnZhbD0iMDBDOTIxOTEiLz48dzpyc2lkIHc6dmFsPSIwMEM5NDU1OCIvPjx3OnJzaWQgdzp2YWw9IjAwQ0E0QjkwIi8+PHc6cnNpZCB3OnZhbD0iMDBDQTZFNTkiLz48dzpyc2lkIHc6dmFsPSIwMENCMkM4QSIvPjx3OnJzaWQgdzp2YWw9IjAwQ0IyRTZFIi8+PHc6cnNpZCB3OnZhbD0iMDBDQjU1NDciLz48dzpyc2lkIHc6dmFsPSIwMENCNTk3QSIvPjx3OnJzaWQgdzp2YWw9IjAwQ0I2RTg4Ii8+PHc6cnNpZCB3OnZhbD0iMDBDQjc2QzkiLz48dzpyc2lkIHc6dmFsPSIwMENDMDQwMyIvPjx3OnJzaWQgdzp2YWw9IjAwQ0MyMjc1Ii8+PHc6cnNpZCB3OnZhbD0iMDBDQzQ0QjEiLz48dzpyc2lkIHc6dmFsPSIwMENDNzNDMCIvPjx3OnJzaWQgdzp2YWw9IjAwQ0M3OThGIi8+PHc6cnNpZCB3OnZhbD0iMDBDRDEyMzMiLz48dzpyc2lkIHc6dmFsPSIwMENEMzYyNCIvPjx3OnJzaWQgdzp2YWw9IjAwQ0Q0OTZEIi8+PHc6cnNpZCB3OnZhbD0iMDBDRDU1NzMiLz48dzpyc2lkIHc6dmFsPSIwMENENjlFNSIvPjx3OnJzaWQgdzp2YWw9IjAwQ0UxRUY4Ii8+PHc6cnNpZCB3OnZhbD0iMDBDRTQ0QTQiLz48dzpyc2lkIHc6dmFsPSIwMENFNEJDMiIvPjx3OnJzaWQgdzp2YWw9IjAwQ0U1RDc3Ii8+PHc6cnNpZCB3OnZhbD0iMDBDRTZFMDciLz48dzpyc2lkIHc6dmFsPSIwMENFNkU0QyIvPjx3OnJzaWQgdzp2YWw9IjAwQ0YwRTk3Ii8+PHc6cnNpZCB3OnZhbD0iMDBDRjBFRDAiLz48dzpyc2lkIHc6dmFsPSIwMENGNDE2NSIvPjx3OnJzaWQgdzp2YWw9IjAwQ0Y0QkQzIi8+PHc6cnNpZCB3OnZhbD0iMDBEMDQ4QUIiLz48dzpyc2lkIHc6dmFsPSIwMEQwNjIzRSIvPjx3OnJzaWQgdzp2YWw9IjAwRDEwMEEwIi8+PHc6cnNpZCB3OnZhbD0iMDBEMTAyMzYiLz48dzpyc2lkIHc6dmFsPSIwMEQxMEI1OCIvPjx3OnJzaWQgdzp2YWw9IjAwRDEwQkRCIi8+PHc6cnNpZCB3OnZhbD0iMDBEMTZCREEiLz48dzpyc2lkIHc6dmFsPSIwMEQxN0I4OSIvPjx3OnJzaWQgdzp2YWw9IjAwRDIwN0NFIi8+PHc6cnNpZCB3OnZhbD0iMDBEMjcxNjgiLz48dzpyc2lkIHc6dmFsPSIwMEQzMDQ2NyIvPjx3OnJzaWQgdzp2YWw9IjAwRDMwNkVEIi8+PHc6cnNpZCB3OnZhbD0iMDBEMzE3QzUiLz48dzpyc2lkIHc6dmFsPSIwMEQzMkExMCIvPjx3OnJzaWQgdzp2YWw9IjAwRDM3RTRFIi8+PHc6cnNpZCB3OnZhbD0iMDBENDEyOTgiLz48dzpyc2lkIHc6dmFsPSIwMEQ0Mjg0MCIvPjx3OnJzaWQgdzp2YWw9IjAwRDQ0MjlCIi8+PHc6cnNpZCB3OnZhbD0iMDBENDRDNTIiLz48dzpyc2lkIHc6dmFsPSIwMEQ0NEVBNiIvPjx3OnJzaWQgdzp2YWw9IjAwRDUxM0ZFIi8+PHc6cnNpZCB3OnZhbD0iMDBENTIxRkMiLz48dzpyc2lkIHc6dmFsPSIwMEQ1MjlBNiIvPjx3OnJzaWQgdzp2YWw9IjAwRDUzRjFDIi8+PHc6cnNpZCB3OnZhbD0iMDBENTRDMzIiLz48dzpyc2lkIHc6dmFsPSIwMEQ1N0I0NyIvPjx3OnJzaWQgdzp2YWw9IjAwRDU3Q0U4Ii8+PHc6cnNpZCB3OnZhbD0iMDBENjIwRjgiLz48dzpyc2lkIHc6dmFsPSIwMEQ2MjE3NSIvPjx3OnJzaWQgdzp2YWw9IjAwRDYyQzFGIi8+PHc6cnNpZCB3OnZhbD0iMDBENjNDQjQiLz48dzpyc2lkIHc6dmFsPSIwMEQ2NjFENSIvPjx3OnJzaWQgdzp2YWw9IjAwRDczNTkwIi8+PHc6cnNpZCB3OnZhbD0iMDBEODE4MkIiLz48dzpyc2lkIHc6dmFsPSIwMEQ4MzlGNyIvPjx3OnJzaWQgdzp2YWw9IjAwRDkwNEJBIi8+PHc6cnNpZCB3OnZhbD0iMDBEOTI1Q0YiLz48dzpyc2lkIHc6dmFsPSIwMEQ5NTYyQiIvPjx3OnJzaWQgdzp2YWw9IjAwRDk3QkQ5Ii8+PHc6cnNpZCB3OnZhbD0iMDBEQTQzRjEiLz48dzpyc2lkIHc6dmFsPSIwMERBNjgxOSIvPjx3OnJzaWQgdzp2YWw9IjAwREIwMEJGIi8+PHc6cnNpZCB3OnZhbD0iMDBEQjIzRDgiLz48dzpyc2lkIHc6dmFsPSIwMERCNjdFOSIvPjx3OnJzaWQgdzp2YWw9IjAwREI2QkY2Ii8+PHc6cnNpZCB3OnZhbD0iMDBEQjdFNDYiLz48dzpyc2lkIHc6dmFsPSIwMERDMTZCNiIvPjx3OnJzaWQgdzp2YWw9IjAwREM3MjQwIi8+PHc6cnNpZCB3OnZhbD0iMDBEQzc5OEMiLz48dzpyc2lkIHc6dmFsPSIwMEREMDc2MiIvPjx3OnJzaWQgdzp2YWw9IjAwREQwQjU0Ii8+PHc6cnNpZCB3OnZhbD0iMDBERDBDNDgiLz48dzpyc2lkIHc6dmFsPSIwMEREMjBGMCIvPjx3OnJzaWQgdzp2YWw9IjAwREQzRjYzIi8+PHc6cnNpZCB3OnZhbD0iMDBERTAwNjYiLz48dzpyc2lkIHc6dmFsPSIwMERFMEM2QSIvPjx3OnJzaWQgdzp2YWw9IjAwREU0ODhBIi8+PHc6cnNpZCB3OnZhbD0iMDBERjA4MDIiLz48dzpyc2lkIHc6dmFsPSIwMERGMzJDMyIvPjx3OnJzaWQgdzp2YWw9IjAwREY2RTlBIi8+PHc6cnNpZCB3OnZhbD0iMDBFMDBCNzIiLz48dzpyc2lkIHc6dmFsPSIwMEUwNDYwNCIvPjx3OnJzaWQgdzp2YWw9IjAwRTA2OEM3Ii8+PHc6cnNpZCB3OnZhbD0iMDBFMDc2RDQiLz48dzpyc2lkIHc6dmFsPSIwMEUxM0EzNiIvPjx3OnJzaWQgdzp2YWw9IjAwRTE0Q0NGIi8+PHc6cnNpZCB3OnZhbD0iMDBFMTVDQTEiLz48dzpyc2lkIHc6dmFsPSIwMEUxNzY0MSIvPjx3OnJzaWQgdzp2YWw9IjAwRTI1MkMxIi8+PHc6cnNpZCB3OnZhbD0iMDBFMjcxRUQiLz48dzpyc2lkIHc6dmFsPSIwMEUyNzhGMyIvPjx3OnJzaWQgdzp2YWw9IjAwRTMxNTQ0Ii8+PHc6cnNpZCB3OnZhbD0iMDBFMzI0MzgiLz48dzpyc2lkIHc6dmFsPSIwMEUzNDAwMCIvPjx3OnJzaWQgdzp2YWw9IjAwRTM1NDNFIi8+PHc6cnNpZCB3OnZhbD0iMDBFMzdCOTkiLz48dzpyc2lkIHc6dmFsPSIwMEU0MUREOSIvPjx3OnJzaWQgdzp2YWw9IjAwRTQyMEJGIi8+PHc6cnNpZCB3OnZhbD0iMDBFNDM5NjIiLz48dzpyc2lkIHc6dmFsPSIwMEU0Nzc0MiIvPjx3OnJzaWQgdzp2YWw9IjAwRTUxRDM3Ii8+PHc6cnNpZCB3OnZhbD0iMDBFNTI5RTQiLz48dzpyc2lkIHc6dmFsPSIwMEU1M0RGNyIvPjx3OnJzaWQgdzp2YWw9IjAwRTU1RjI0Ii8+PHc6cnNpZCB3OnZhbD0iMDBFNTYwMTYiLz48dzpyc2lkIHc6dmFsPSIwMEU2MDIyMiIvPjx3OnJzaWQgdzp2YWw9IjAwRTYyNThDIi8+PHc6cnNpZCB3OnZhbD0iMDBFNjRFQTIiLz48dzpyc2lkIHc6dmFsPSIwMEU2NjE1NCIvPjx3OnJzaWQgdzp2YWw9IjAwRTY3OTRDIi8+PHc6cnNpZCB3OnZhbD0iMDBFNzI5QUMiLz48dzpyc2lkIHc6dmFsPSIwMEU3MzI2NyIvPjx3OnJzaWQgdzp2YWw9IjAwRTczQjIzIi8+PHc6cnNpZCB3OnZhbD0iMDBFNzYyNTkiLz48dzpyc2lkIHc6dmFsPSIwMEU3NzQyOCIvPjx3OnJzaWQgdzp2YWw9IjAwRUExN0JGIi8+PHc6cnNpZCB3OnZhbD0iMDBFQTUxODUiLz48dzpyc2lkIHc6dmFsPSIwMEVBN0I1NCIvPjx3OnJzaWQgdzp2YWw9IjAwRUE3Qjc4Ii8+PHc6cnNpZCB3OnZhbD0iMDBFQjExNjEiLz48dzpyc2lkIHc6dmFsPSIwMEVCMjhBOCIvPjx3OnJzaWQgdzp2YWw9IjAwRUIyOUVBIi8+PHc6cnNpZCB3OnZhbD0iMDBFQjJFRTgiLz48dzpyc2lkIHc6dmFsPSIwMEVCMzYzNyIvPjx3OnJzaWQgdzp2YWw9IjAwRUI2MzM5Ii8+PHc6cnNpZCB3OnZhbD0iMDBFQzE0MDciLz48dzpyc2lkIHc6dmFsPSIwMEVDMTQ5MSIvPjx3OnJzaWQgdzp2YWw9IjAwRUMyQjFGIi8+PHc6cnNpZCB3OnZhbD0iMDBFQzJGN0YiLz48dzpyc2lkIHc6dmFsPSIwMEVDNkFBNiIvPjx3OnJzaWQgdzp2YWw9IjAwRUUwNkM1Ii8+PHc6cnNpZCB3OnZhbD0iMDBFRTFFOTciLz48dzpyc2lkIHc6dmFsPSIwMEVFMUY0QSIvPjx3OnJzaWQgdzp2YWw9IjAwRUUzMzRFIi8+PHc6cnNpZCB3OnZhbD0iMDBFRTUzQjIiLz48dzpyc2lkIHc6dmFsPSIwMEVFNUE0MSIvPjx3OnJzaWQgdzp2YWw9IjAwRUYxNThEIi8+PHc6cnNpZCB3OnZhbD0iMDBFRjIyQjEiLz48dzpyc2lkIHc6dmFsPSIwMEVGMjMyRCIvPjx3OnJzaWQgdzp2YWw9IjAwRUYzMTU0Ii8+PHc6cnNpZCB3OnZhbD0iMDBFRjY2NUEiLz48dzpyc2lkIHc6dmFsPSIwMEVGNkU0OSIvPjx3OnJzaWQgdzp2YWw9IjAwRjA3NkEwIi8+PHc6cnNpZCB3OnZhbD0iMDBGMTA3NTMiLz48dzpyc2lkIHc6dmFsPSIwMEYxNjUzMiIvPjx3OnJzaWQgdzp2YWw9IjAwRjE3N0Y2Ii8+PHc6cnNpZCB3OnZhbD0iMDBGMjFGN0UiLz48dzpyc2lkIHc6dmFsPSIwMEYyNDkzMCIvPjx3OnJzaWQgdzp2YWw9IjAwRjI1NzU0Ii8+PHc6cnNpZCB3OnZhbD0iMDBGMjVGQzMiLz48dzpyc2lkIHc6dmFsPSIwMEYyNkE5MiIvPjx3OnJzaWQgdzp2YWw9IjAwRjI3NzA2Ii8+PHc6cnNpZCB3OnZhbD0iMDBGNDE1M0MiLz48dzpyc2lkIHc6dmFsPSIwMEY0MTkyQiIvPjx3OnJzaWQgdzp2YWw9IjAwRjQzRTEyIi8+PHc6cnNpZCB3OnZhbD0iMDBGNDczQUUiLz48dzpyc2lkIHc6dmFsPSIwMEY0N0E1MCIvPjx3OnJzaWQgdzp2YWw9IjAwRjUxNEJCIi8+PHc6cnNpZCB3OnZhbD0iMDBGNTFGMTIiLz48dzpyc2lkIHc6dmFsPSIwMEY1MkRDMiIvPjx3OnJzaWQgdzp2YWw9IjAwRjYxNzYzIi8+PHc6cnNpZCB3OnZhbD0iMDBGNjIxNzUiLz48dzpyc2lkIHc6dmFsPSIwMEY2MjgyNyIvPjx3OnJzaWQgdzp2YWw9IjAwRjY0NTYzIi8+PHc6cnNpZCB3OnZhbD0iMDBGNzA1MjEiLz48dzpyc2lkIHc6dmFsPSIwMEY3NDNDQyIvPjx3OnJzaWQgdzp2YWw9IjAwRjc1QzAwIi8+PHc6cnNpZCB3OnZhbD0iMDBGNzVDQ0EiLz48dzpyc2lkIHc6dmFsPSIwMEY3NUUzNyIvPjx3OnJzaWQgdzp2YWw9IjAwRjc2MUQzIi8+PHc6cnNpZCB3OnZhbD0iMDBGNzcxMUIiLz48dzpyc2lkIHc6dmFsPSIwMEY3NzlBNSIvPjx3OnJzaWQgdzp2YWw9IjAwRjgxQzcwIi8+PHc6cnNpZCB3OnZhbD0iMDBGODJEMzMiLz48dzpyc2lkIHc6dmFsPSIwMEY4MzBBRCIvPjx3OnJzaWQgdzp2YWw9IjAwRjg0Qzk0Ii8+PHc6cnNpZCB3OnZhbD0iMDBGODZDM0QiLz48dzpyc2lkIHc6dmFsPSIwMEY5Mjg4RCIvPjx3OnJzaWQgdzp2YWw9IjAwRjk1QUFCIi8+PHc6cnNpZCB3OnZhbD0iMDBGOTc0MzYiLz48dzpyc2lkIHc6dmFsPSIwMEZBMDI3OCIvPjx3OnJzaWQgdzp2YWw9IjAwRkExNDQ1Ii8+PHc6cnNpZCB3OnZhbD0iMDBGQTFDQTkiLz48dzpyc2lkIHc6dmFsPSIwMEZBNjZDQiIvPjx3OnJzaWQgdzp2YWw9IjAwRkIwRjY0Ii8+PHc6cnNpZCB3OnZhbD0iMDBGQjMzRjEiLz48dzpyc2lkIHc6dmFsPSIwMEZCM0UyRSIvPjx3OnJzaWQgdzp2YWw9IjAwRkI0QjZGIi8+PHc6cnNpZCB3OnZhbD0iMDBGQjUzNDQiLz48dzpyc2lkIHc6dmFsPSIwMEZCN0Q4QyIvPjx3OnJzaWQgdzp2YWw9IjAwRkMxNUE1Ii8+PHc6cnNpZCB3OnZhbD0iMDBGQzI0QjkiLz48dzpyc2lkIHc6dmFsPSIwMEZDNDNDRCIvPjx3OnJzaWQgdzp2YWw9IjAwRkM0OUI3Ii8+PHc6cnNpZCB3OnZhbD0iMDBGQzVFQzkiLz48dzpyc2lkIHc6dmFsPSIwMEZDNjlCMyIvPjx3OnJzaWQgdzp2YWw9IjAwRkQwRERDIi8+PHc6cnNpZCB3OnZhbD0iMDBGRDEwMDMiLz48dzpyc2lkIHc6dmFsPSIwMEZEMTg3NyIvPjx3OnJzaWQgdzp2YWw9IjAwRkQ1NDVBIi8+PHc6cnNpZCB3OnZhbD0iMDBGRDU3MTMiLz48dzpyc2lkIHc6dmFsPSIwMEZENTg2QyIvPjx3OnJzaWQgdzp2YWw9IjAwRkQ1RThBIi8+PHc6cnNpZCB3OnZhbD0iMDBGRTAyMDIiLz48dzpyc2lkIHc6dmFsPSIwMEZFMDQwRiIvPjx3OnJzaWQgdzp2YWw9IjAwRkUxOUNFIi8+PHc6cnNpZCB3OnZhbD0iMDBGRTNDNDIiLz48dzpyc2lkIHc6dmFsPSIwMEZGMEU1OSIvPjx3OnJzaWQgdzp2YWw9IjAwRkYxRTg5Ii8+PHc6cnNpZCB3OnZhbD0iMDBGRjIxNUQiLz48dzpyc2lkIHc6dmFsPSIwMEZGMzg3NSIvPjwvdzpyc2lkcz48bTptYXRoUHI+PG06bWF0aEZvbnQgbTp2YWw9IkNhbWJyaWEgTWF0aCIvPjxtOmJya0JpbiBtOnZhbD0iYmVmb3JlIi8+PG06YnJrQmluU3ViIG06dmFsPSItLSIvPjxtOnNtYWxsRnJhYyBtOnZhbD0iMCIvPjxtOmRpc3BEZWYvPjxtOmxNYXJnaW4gbTp2YWw9IjAiLz48bTpyTWFyZ2luIG06dmFsPSIwIi8+PG06ZGVmSmMgbTp2YWw9ImNlbnRlckdyb3VwIi8+PG06d3JhcEluZGVudCBtOnZhbD0iMTQ0MCIvPjxtOmludExpbSBtOnZhbD0ic3ViU3VwIi8+PG06bmFyeUxpbSBtOnZhbD0idW5kT3ZyIi8+PC9tOm1hdGhQcj48dzp0aGVtZUZvbnRMYW5nIHc6dmFsPSJwdC1CUiIvPjx3OmNsclNjaGVtZU1hcHBpbmcgdzpiZzE9ImxpZ2h0MSIgdzp0MT0iZGFyazEiIHc6YmcyPSJsaWdodDIiIHc6dDI9ImRhcmsyIiB3OmFjY2VudDE9ImFjY2VudDEiIHc6YWNjZW50Mj0iYWNjZW50MiIgdzphY2NlbnQzPSJhY2NlbnQzIiB3OmFjY2VudDQ9ImFjY2VudDQiIHc6YWNjZW50NT0iYWNjZW50NSIgdzphY2NlbnQ2PSJhY2NlbnQ2IiB3Omh5cGVybGluaz0iaHlwZXJsaW5rIiB3OmZvbGxvd2VkSHlwZXJsaW5rPSJmb2xsb3dlZEh5cGVybGluayIvPjx3OnNoYXBlRGVmYXVsdHM+PG86c2hhcGVkZWZhdWx0cyB2OmV4dD0iZWRpdCIgc3BpZG1heD0iMTAyNiIvPjxvOnNoYXBlbGF5b3V0IHY6ZXh0PSJlZGl0Ij48bzppZG1hcCB2OmV4dD0iZWRpdCIgZGF0YT0iMSIvPjwvbzpzaGFwZWxheW91dD48L3c6c2hhcGVEZWZhdWx0cz48dzpkZWNpbWFsU3ltYm9sIHc6dmFsPSIsIi8+PHc6bGlzdFNlcGFyYXRvciB3OnZhbD0iOyIvPjx3MTQ6ZG9jSWQgdzE0OnZhbD0iNDMxNjg5MkEiLz48dzE1OmRvY0lkIHcxNTp2YWw9IntCODBBQjY0Qi00QTQxLTQxQzAtQkJCMi1ERTIzQjAyOTZDM0J9Ii8+PC93OnNldHRpbmdzPg==","word/styles.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6c3R5bGVzIHhtbG5zOm1jPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvbWFya3VwLWNvbXBhdGliaWxpdHkvMjAwNiIgeG1sbnM6cj0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcyIgeG1sbnM6dz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3dvcmRwcm9jZXNzaW5nbWwvMjAwNi9tYWluIiB4bWxuczp3MTQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxMC93b3JkbWwiIHhtbG5zOncxNT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEyL3dvcmRtbCIgeG1sbnM6dzE2Y2V4PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTgvd29yZG1sL2NleCIgeG1sbnM6dzE2Y2lkPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTYvd29yZG1sL2NpZCIgeG1sbnM6dzE2PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTgvd29yZG1sIiB4bWxuczp3MTZkdT0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDIzL3dvcmRtbC93b3JkMTZkdSIgeG1sbnM6dzE2c2R0ZGg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyMC93b3JkbWwvc2R0ZGF0YWhhc2giIHhtbG5zOncxNnNkdGZsPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjQvd29yZG1sL3NkdGZvcm1hdGxvY2siIHhtbG5zOncxNnNlPSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTUvd29yZG1sL3N5bWV4IiBtYzpJZ25vcmFibGU9IncxNCB3MTUgdzE2c2UgdzE2Y2lkIHcxNiB3MTZjZXggdzE2c2R0ZGggdzE2c2R0ZmwgdzE2ZHUiPjx3OmRvY0RlZmF1bHRzPjx3OnJQckRlZmF1bHQ+PHc6clByPjx3OnJGb250cyB3OmFzY2lpPSJUaW1lcyBOZXcgUm9tYW4iIHc6ZWFzdEFzaWE9IlRpbWVzIE5ldyBSb21hbiIgdzpoQW5zaT0iVGltZXMgTmV3IFJvbWFuIiB3OmNzPSJUaW1lcyBOZXcgUm9tYW4iLz48dzpzeiB3OnZhbD0iMjQiLz48dzpzekNzIHc6dmFsPSIyNCIvPjx3Omxhbmcgdzp2YWw9InB0LUJSIiB3OmVhc3RBc2lhPSJwdC1CUiIgdzpiaWRpPSJhci1TQSIvPjwvdzpyUHI+PC93OnJQckRlZmF1bHQ+PHc6cFByRGVmYXVsdD48dzpwUHI+PHc6d2lkb3dDb250cm9sIHc6dmFsPSIwIi8+PC93OnBQcj48L3c6cFByRGVmYXVsdD48L3c6ZG9jRGVmYXVsdHM+PHc6bGF0ZW50U3R5bGVzIHc6ZGVmTG9ja2VkU3RhdGU9IjAiIHc6ZGVmVUlQcmlvcml0eT0iOTkiIHc6ZGVmU2VtaUhpZGRlbj0iMCIgdzpkZWZVbmhpZGVXaGVuVXNlZD0iMCIgdzpkZWZRRm9ybWF0PSIwIiB3OmNvdW50PSIzNzYiPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik5vcm1hbCIgdzp1aVByaW9yaXR5PSIwIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJoZWFkaW5nIDEiIHc6dWlQcmlvcml0eT0iOSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyAzIiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA0IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA1IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA2IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA3IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA4IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaGVhZGluZyA5IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggMiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggNCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggNSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggNiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggNyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggOCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggOSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0idG9jIDEiIHc6c2VtaUhpZGRlbj0iMSIgdzp1aVByaW9yaXR5PSIzOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9InRvYyAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iMzkiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJ0b2MgMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVpUHJpb3JpdHk9IjM5IiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0idG9jIDQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1aVByaW9yaXR5PSIzOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9InRvYyA1IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iMzkiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJ0b2MgNiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVpUHJpb3JpdHk9IjM5IiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0idG9jIDciIHc6c2VtaUhpZGRlbj0iMSIgdzp1aVByaW9yaXR5PSIzOSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9InRvYyA4IiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iMzkiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJ0b2MgOSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVpUHJpb3JpdHk9IjM5IiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTm9ybWFsIEluZGVudCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iZm9vdG5vdGUgdGV4dCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iYW5ub3RhdGlvbiB0ZXh0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJoZWFkZXIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9ImZvb3RlciIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iaW5kZXggaGVhZGluZyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iY2FwdGlvbiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVpUHJpb3JpdHk9IjM1IiB3OnVuaGlkZVdoZW5Vc2VkPSIxIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJ0YWJsZSBvZiBmaWd1cmVzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJlbnZlbG9wZSBhZGRyZXNzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJlbnZlbG9wZSByZXR1cm4iIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9ImZvb3Rub3RlIHJlZmVyZW5jZSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iYW5ub3RhdGlvbiByZWZlcmVuY2UiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9ImxpbmUgbnVtYmVyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJwYWdlIG51bWJlciIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iZW5kbm90ZSByZWZlcmVuY2UiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9ImVuZG5vdGUgdGV4dCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0idGFibGUgb2YgYXV0aG9yaXRpZXMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Im1hY3JvIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJ0b2EgaGVhZGluZyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBCdWxsZXQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgTnVtYmVyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCA0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IDUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgQnVsbGV0IDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgQnVsbGV0IDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgQnVsbGV0IDQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgQnVsbGV0IDUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgTnVtYmVyIDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgTnVtYmVyIDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgTnVtYmVyIDQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgTnVtYmVyIDUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRpdGxlIiB3OnVpUHJpb3JpdHk9IjEwIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDbG9zaW5nIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJTaWduYXR1cmUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkRlZmF1bHQgUGFyYWdyYXBoIEZvbnQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1aVByaW9yaXR5PSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQm9keSBUZXh0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJCb2R5IFRleHQgSW5kZW50IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IENvbnRpbnVlIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IENvbnRpbnVlIDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgQ29udGludWUgMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBDb250aW51ZSA0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IENvbnRpbnVlIDUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lc3NhZ2UgSGVhZGVyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJTdWJ0aXRsZSIgdzp1aVByaW9yaXR5PSIxMSIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iU2FsdXRhdGlvbiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRGF0ZSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQm9keSBUZXh0IEZpcnN0IEluZGVudCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQm9keSBUZXh0IEZpcnN0IEluZGVudCAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJOb3RlIEhlYWRpbmciIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkJvZHkgVGV4dCAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJCb2R5IFRleHQgMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQm9keSBUZXh0IEluZGVudCAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJCb2R5IFRleHQgSW5kZW50IDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkJsb2NrIFRleHQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikh5cGVybGluayIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRm9sbG93ZWRIeXBlcmxpbmsiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlN0cm9uZyIgdzp1aVByaW9yaXR5PSIyMiIgdzpxRm9ybWF0PSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRW1waGFzaXMiIHc6dWlQcmlvcml0eT0iMjAiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkRvY3VtZW50IE1hcCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iUGxhaW4gVGV4dCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRS1tYWlsIFNpZ25hdHVyZSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iSFRNTCBUb3Agb2YgRm9ybSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iSFRNTCBCb3R0b20gb2YgRm9ybSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTm9ybWFsIChXZWIpIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJIVE1MIEFjcm9ueW0iIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkhUTUwgQWRkcmVzcyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iSFRNTCBDaXRlIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJIVE1MIENvZGUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkhUTUwgRGVmaW5pdGlvbiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iSFRNTCBLZXlib2FyZCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iSFRNTCBQcmVmb3JtYXR0ZWQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkhUTUwgU2FtcGxlIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJIVE1MIFR5cGV3cml0ZXIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkhUTUwgVmFyaWFibGUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik5vcm1hbCBUYWJsZSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iYW5ub3RhdGlvbiBzdWJqZWN0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJObyBMaXN0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJPdXRsaW5lIExpc3QgMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iT3V0bGluZSBMaXN0IDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik91dGxpbmUgTGlzdCAzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBTaW1wbGUgMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgU2ltcGxlIDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIFNpbXBsZSAzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBDbGFzc2ljIDEiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENsYXNzaWMgMiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgQ2xhc3NpYyAzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBDbGFzc2ljIDQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbG9yZnVsIDEiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbG9yZnVsIDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbG9yZnVsIDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbHVtbnMgMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgQ29sdW1ucyAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBDb2x1bW5zIDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbHVtbnMgNCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgQ29sdW1ucyA1IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBHcmlkIDEiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIEdyaWQgMiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgR3JpZCAzIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBHcmlkIDQiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIEdyaWQgNSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgR3JpZCA2IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBHcmlkIDciIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIEdyaWQgOCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgTGlzdCAxIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBMaXN0IDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIExpc3QgMyIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgTGlzdCA0IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBMaXN0IDUiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIExpc3QgNiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgTGlzdCA3IiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBMaXN0IDgiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIDNEIGVmZmVjdHMgMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgM0QgZWZmZWN0cyAyIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSAzRCBlZmZlY3RzIDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIENvbnRlbXBvcmFyeSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgRWxlZ2FudCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgUHJvZmVzc2lvbmFsIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBTdWJ0bGUgMSIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgU3VidGxlIDIiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIFdlYiAxIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJUYWJsZSBXZWIgMiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgV2ViIDMiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkJhbGxvb24gVGV4dCIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iVGFibGUgR3JpZCIgdzp1aVByaW9yaXR5PSIzOSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRhYmxlIFRoZW1lIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJQbGFjZWhvbGRlciBUZXh0IiB3OnNlbWlIaWRkZW49IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJObyBTcGFjaW5nIiB3OnVpUHJpb3JpdHk9IjEiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IFNoYWRpbmciIHc6dWlQcmlvcml0eT0iNjAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBMaXN0IiB3OnVpUHJpb3JpdHk9IjYxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgR3JpZCIgdzp1aVByaW9yaXR5PSI2MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBTaGFkaW5nIDEiIHc6dWlQcmlvcml0eT0iNjMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gU2hhZGluZyAyIiB3OnVpUHJpb3JpdHk9IjY0Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIExpc3QgMSIgdzp1aVByaW9yaXR5PSI2NSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBMaXN0IDIiIHc6dWlQcmlvcml0eT0iNjYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAxIiB3OnVpUHJpb3JpdHk9IjY3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMiIgdzp1aVByaW9yaXR5PSI2OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDMiIHc6dWlQcmlvcml0eT0iNjkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJEYXJrIExpc3QiIHc6dWlQcmlvcml0eT0iNzAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBTaGFkaW5nIiB3OnVpUHJpb3JpdHk9IjcxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgTGlzdCIgdzp1aVByaW9yaXR5PSI3MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIEdyaWQiIHc6dWlQcmlvcml0eT0iNzMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBTaGFkaW5nIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjYwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgTGlzdCBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI2MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IEdyaWQgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNjIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gU2hhZGluZyAxIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjYzIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIFNoYWRpbmcgMiBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI2NCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBMaXN0IDEgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNjUiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJSZXZpc2lvbiIgdzpzZW1pSGlkZGVuPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBQYXJhZ3JhcGgiIHc6dWlQcmlvcml0eT0iMzQiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlF1b3RlIiB3OnVpUHJpb3JpdHk9IjI5IiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJJbnRlbnNlIFF1b3RlIiB3OnVpUHJpb3JpdHk9IjMwIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gTGlzdCAyIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjY2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMSBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI2NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDIgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNjgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAzIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjY5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRGFyayBMaXN0IEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjcwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgU2hhZGluZyBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI3MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIExpc3QgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNzIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBHcmlkIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjczIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgU2hhZGluZyBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI2MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IExpc3QgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBHcmlkIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjYyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIFNoYWRpbmcgMSBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI2MyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBTaGFkaW5nIDIgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNjQiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gTGlzdCAxIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjY1Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIExpc3QgMiBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI2NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDEgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNjciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAyIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjY4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMyBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI2OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkRhcmsgTGlzdCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI3MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIFNoYWRpbmcgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNzEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBMaXN0IEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjcyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgR3JpZCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI3MyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IFNoYWRpbmcgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNjAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBMaXN0IEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjYxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgR3JpZCBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI2MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBTaGFkaW5nIDEgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNjMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gU2hhZGluZyAyIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjY0Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIExpc3QgMSBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI2NSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBMaXN0IDIgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNjYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAxIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjY3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMiBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI2OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDMgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNjkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJEYXJrIExpc3QgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNzAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBTaGFkaW5nIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjcxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgTGlzdCBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI3MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIEdyaWQgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNzMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBTaGFkaW5nIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjYwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgTGlzdCBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI2MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IEdyaWQgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNjIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gU2hhZGluZyAxIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjYzIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIFNoYWRpbmcgMiBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI2NCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBMaXN0IDEgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNjUiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gTGlzdCAyIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjY2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMSBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI2NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDIgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNjgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAzIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjY5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iRGFyayBMaXN0IEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjcwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgU2hhZGluZyBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI3MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIExpc3QgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNzIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBHcmlkIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjczIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgU2hhZGluZyBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI2MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IExpc3QgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBHcmlkIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjYyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIFNoYWRpbmcgMSBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI2MyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBTaGFkaW5nIDIgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNjQiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gTGlzdCAxIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjY1Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIExpc3QgMiBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI2NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDEgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNjciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAyIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjY4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMyBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI2OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkRhcmsgTGlzdCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI3MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIFNoYWRpbmcgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNzEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBMaXN0IEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjcyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgR3JpZCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI3MyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkxpZ2h0IFNoYWRpbmcgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNjAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaWdodCBMaXN0IEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjYxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlnaHQgR3JpZCBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI2MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBTaGFkaW5nIDEgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNjMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gU2hhZGluZyAyIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjY0Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIExpc3QgMSBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI2NSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBMaXN0IDIgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNjYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZWRpdW0gR3JpZCAxIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjY3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTWVkaXVtIEdyaWQgMiBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI2OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ik1lZGl1bSBHcmlkIDMgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNjkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJEYXJrIExpc3QgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNzAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJDb2xvcmZ1bCBTaGFkaW5nIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjcxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iQ29sb3JmdWwgTGlzdCBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI3MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkNvbG9yZnVsIEdyaWQgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNzMiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJTdWJ0bGUgRW1waGFzaXMiIHc6dWlQcmlvcml0eT0iMTkiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkludGVuc2UgRW1waGFzaXMiIHc6dWlQcmlvcml0eT0iMjEiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlN1YnRsZSBSZWZlcmVuY2UiIHc6dWlQcmlvcml0eT0iMzEiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkludGVuc2UgUmVmZXJlbmNlIiB3OnVpUHJpb3JpdHk9IjMyIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJCb29rIFRpdGxlIiB3OnVpUHJpb3JpdHk9IjMzIiB3OnFGb3JtYXQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJCaWJsaW9ncmFwaHkiIHc6c2VtaUhpZGRlbj0iMSIgdzp1aVByaW9yaXR5PSIzNyIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlRPQyBIZWFkaW5nIiB3OnNlbWlIaWRkZW49IjEiIHc6dWlQcmlvcml0eT0iMzkiIHc6dW5oaWRlV2hlblVzZWQ9IjEiIHc6cUZvcm1hdD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlBsYWluIFRhYmxlIDEiIHc6dWlQcmlvcml0eT0iNDEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJQbGFpbiBUYWJsZSAyIiB3OnVpUHJpb3JpdHk9IjQyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iUGxhaW4gVGFibGUgMyIgdzp1aVByaW9yaXR5PSI0MyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlBsYWluIFRhYmxlIDQiIHc6dWlQcmlvcml0eT0iNDQiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJQbGFpbiBUYWJsZSA1IiB3OnVpUHJpb3JpdHk9IjQ1Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSBMaWdodCIgdzp1aVByaW9yaXR5PSI0MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMSBMaWdodCIgdzp1aVByaW9yaXR5PSI0NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMiIgdzp1aVByaW9yaXR5PSI0NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMyIgdzp1aVByaW9yaXR5PSI0OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNCIgdzp1aVByaW9yaXR5PSI0OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNSBEYXJrIiB3OnVpUHJpb3JpdHk9IjUwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA2IENvbG9yZnVsIiB3OnVpUHJpb3JpdHk9IjUxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA3IENvbG9yZnVsIiB3OnVpUHJpb3JpdHk9IjUyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAxIExpZ2h0IEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjQ2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAyIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjQ3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAzIEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjQ4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA0IEFjY2VudCAxIiB3OnVpUHJpb3JpdHk9IjQ5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA1IERhcmsgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNTAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDYgQ29sb3JmdWwgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNTEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDcgQ29sb3JmdWwgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNTIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDEgTGlnaHQgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNDYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDIgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNDciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDMgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNDgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDQgQWNjZW50IDIiIHc6dWlQcmlvcml0eT0iNDkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDUgRGFyayBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI1MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNiBDb2xvcmZ1bCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI1MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNyBDb2xvcmZ1bCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI1MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMSBMaWdodCBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI0NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMiBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI0NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMyBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI0OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNCBBY2NlbnQgMyIgdzp1aVByaW9yaXR5PSI0OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNSBEYXJrIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjUwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA2IENvbG9yZnVsIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjUxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA3IENvbG9yZnVsIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjUyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAxIExpZ2h0IEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjQ2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAyIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjQ3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSAzIEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjQ4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA0IEFjY2VudCA0IiB3OnVpUHJpb3JpdHk9IjQ5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA1IERhcmsgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNTAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDYgQ29sb3JmdWwgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNTEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDcgQ29sb3JmdWwgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNTIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDEgTGlnaHQgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNDYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDIgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNDciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDMgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNDgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDQgQWNjZW50IDUiIHc6dWlQcmlvcml0eT0iNDkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJHcmlkIFRhYmxlIDUgRGFyayBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI1MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNiBDb2xvcmZ1bCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI1MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNyBDb2xvcmZ1bCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI1MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMSBMaWdodCBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI0NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMiBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI0NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgMyBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI0OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNCBBY2NlbnQgNiIgdzp1aVByaW9yaXR5PSI0OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IkdyaWQgVGFibGUgNSBEYXJrIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjUwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA2IENvbG9yZnVsIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjUxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iR3JpZCBUYWJsZSA3IENvbG9yZnVsIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjUyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAxIExpZ2h0IiB3OnVpUHJpb3JpdHk9IjQ2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAyIiB3OnVpUHJpb3JpdHk9IjQ3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAzIiB3OnVpUHJpb3JpdHk9IjQ4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA0IiB3OnVpUHJpb3JpdHk9IjQ5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA1IERhcmsiIHc6dWlQcmlvcml0eT0iNTAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDYgQ29sb3JmdWwiIHc6dWlQcmlvcml0eT0iNTEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDcgQ29sb3JmdWwiIHc6dWlQcmlvcml0eT0iNTIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDEgTGlnaHQgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNDYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDIgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNDciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDMgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNDgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDQgQWNjZW50IDEiIHc6dWlQcmlvcml0eT0iNDkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDUgRGFyayBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI1MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNiBDb2xvcmZ1bCBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI1MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNyBDb2xvcmZ1bCBBY2NlbnQgMSIgdzp1aVByaW9yaXR5PSI1MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMSBMaWdodCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI0NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMiBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI0NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMyBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI0OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNCBBY2NlbnQgMiIgdzp1aVByaW9yaXR5PSI0OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNSBEYXJrIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjUwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA2IENvbG9yZnVsIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjUxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA3IENvbG9yZnVsIEFjY2VudCAyIiB3OnVpUHJpb3JpdHk9IjUyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAxIExpZ2h0IEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjQ2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAyIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjQ3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAzIEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjQ4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA0IEFjY2VudCAzIiB3OnVpUHJpb3JpdHk9IjQ5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA1IERhcmsgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNTAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDYgQ29sb3JmdWwgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNTEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDcgQ29sb3JmdWwgQWNjZW50IDMiIHc6dWlQcmlvcml0eT0iNTIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDEgTGlnaHQgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNDYiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDIgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNDciLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDMgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNDgiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDQgQWNjZW50IDQiIHc6dWlQcmlvcml0eT0iNDkiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDUgRGFyayBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI1MCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNiBDb2xvcmZ1bCBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI1MSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNyBDb2xvcmZ1bCBBY2NlbnQgNCIgdzp1aVByaW9yaXR5PSI1MiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMSBMaWdodCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI0NiIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMiBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI0NyIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgMyBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI0OCIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNCBBY2NlbnQgNSIgdzp1aVByaW9yaXR5PSI0OSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikxpc3QgVGFibGUgNSBEYXJrIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjUwIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA2IENvbG9yZnVsIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjUxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA3IENvbG9yZnVsIEFjY2VudCA1IiB3OnVpUHJpb3JpdHk9IjUyIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAxIExpZ2h0IEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjQ2Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAyIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjQ3Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSAzIEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjQ4Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA0IEFjY2VudCA2IiB3OnVpUHJpb3JpdHk9IjQ5Ii8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iTGlzdCBUYWJsZSA1IERhcmsgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNTAiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDYgQ29sb3JmdWwgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNTEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJMaXN0IFRhYmxlIDcgQ29sb3JmdWwgQWNjZW50IDYiIHc6dWlQcmlvcml0eT0iNTIiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJNZW50aW9uIiB3OnNlbWlIaWRkZW49IjEiIHc6dW5oaWRlV2hlblVzZWQ9IjEiLz48dzpsc2RFeGNlcHRpb24gdzpuYW1lPSJTbWFydCBIeXBlcmxpbmsiIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9Ikhhc2h0YWciIHc6c2VtaUhpZGRlbj0iMSIgdzp1bmhpZGVXaGVuVXNlZD0iMSIvPjx3OmxzZEV4Y2VwdGlvbiB3Om5hbWU9IlVucmVzb2x2ZWQgTWVudGlvbiIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PHc6bHNkRXhjZXB0aW9uIHc6bmFtZT0iU21hcnQgTGluayIgdzpzZW1pSGlkZGVuPSIxIiB3OnVuaGlkZVdoZW5Vc2VkPSIxIi8+PC93OmxhdGVudFN0eWxlcz48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpkZWZhdWx0PSIxIiB3OnN0eWxlSWQ9Ik5vcm1hbCI+PHc6bmFtZSB3OnZhbD0iTm9ybWFsIi8+PHc6cnNpZCB3OnZhbD0iMDA0RjNCRUEiLz48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJwYXJhZ3JhcGgiIHc6c3R5bGVJZD0iVHR1bG8xIj48dzpuYW1lIHc6dmFsPSJoZWFkaW5nIDEiLz48dzpiYXNlZE9uIHc6dmFsPSJOb3JtYWwiLz48dzpuZXh0IHc6dmFsPSJOb3JtYWwiLz48dzpwUHI+PHc6a2VlcE5leHQvPjx3OmtlZXBMaW5lcy8+PHc6c3BhY2luZyB3OmJlZm9yZT0iNDgwIiB3OmFmdGVyPSIxMjAiLz48dzpvdXRsaW5lTHZsIHc6dmFsPSIwIi8+PC93OnBQcj48dzpyUHI+PHc6Yi8+PHc6c3ogdzp2YWw9IjQ4Ii8+PHc6c3pDcyB3OnZhbD0iNDgiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpzdHlsZUlkPSJUdHVsbzIiPjx3Om5hbWUgdzp2YWw9ImhlYWRpbmcgMiIvPjx3OmJhc2VkT24gdzp2YWw9Ik5vcm1hbCIvPjx3Om5leHQgdzp2YWw9Ik5vcm1hbCIvPjx3OnBQcj48dzprZWVwTmV4dC8+PHc6a2VlcExpbmVzLz48dzpzcGFjaW5nIHc6YmVmb3JlPSIzNjAiIHc6YWZ0ZXI9IjgwIi8+PHc6b3V0bGluZUx2bCB3OnZhbD0iMSIvPjwvdzpwUHI+PHc6clByPjx3OmIvPjx3OnN6IHc6dmFsPSIzNiIvPjx3OnN6Q3Mgdzp2YWw9IjM2Ii8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJwYXJhZ3JhcGgiIHc6c3R5bGVJZD0iVHR1bG8zIj48dzpuYW1lIHc6dmFsPSJoZWFkaW5nIDMiLz48dzpiYXNlZE9uIHc6dmFsPSJOb3JtYWwiLz48dzpuZXh0IHc6dmFsPSJOb3JtYWwiLz48dzpwUHI+PHc6a2VlcE5leHQvPjx3OmtlZXBMaW5lcy8+PHc6c3BhY2luZyB3OmJlZm9yZT0iMjgwIiB3OmFmdGVyPSI4MCIvPjx3Om91dGxpbmVMdmwgdzp2YWw9IjIiLz48L3c6cFByPjx3OnJQcj48dzpiLz48dzpzeiB3OnZhbD0iMjgiLz48dzpzekNzIHc6dmFsPSIyOCIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0icGFyYWdyYXBoIiB3OnN0eWxlSWQ9IlR0dWxvNCI+PHc6bmFtZSB3OnZhbD0iaGVhZGluZyA0Ii8+PHc6YmFzZWRPbiB3OnZhbD0iTm9ybWFsIi8+PHc6bmV4dCB3OnZhbD0iTm9ybWFsIi8+PHc6cFByPjx3OmtlZXBOZXh0Lz48dzprZWVwTGluZXMvPjx3OnNwYWNpbmcgdzpiZWZvcmU9IjI0MCIgdzphZnRlcj0iNDAiLz48dzpvdXRsaW5lTHZsIHc6dmFsPSIzIi8+PC93OnBQcj48dzpyUHI+PHc6Yi8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJwYXJhZ3JhcGgiIHc6c3R5bGVJZD0iVHR1bG81Ij48dzpuYW1lIHc6dmFsPSJoZWFkaW5nIDUiLz48dzpiYXNlZE9uIHc6dmFsPSJOb3JtYWwiLz48dzpuZXh0IHc6dmFsPSJOb3JtYWwiLz48dzpwUHI+PHc6a2VlcE5leHQvPjx3OmtlZXBMaW5lcy8+PHc6c3BhY2luZyB3OmJlZm9yZT0iMjIwIiB3OmFmdGVyPSI0MCIvPjx3Om91dGxpbmVMdmwgdzp2YWw9IjQiLz48L3c6cFByPjx3OnJQcj48dzpiLz48dzpzeiB3OnZhbD0iMjIiLz48dzpzekNzIHc6dmFsPSIyMiIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0icGFyYWdyYXBoIiB3OnN0eWxlSWQ9IlR0dWxvNiI+PHc6bmFtZSB3OnZhbD0iaGVhZGluZyA2Ii8+PHc6YmFzZWRPbiB3OnZhbD0iTm9ybWFsIi8+PHc6bmV4dCB3OnZhbD0iTm9ybWFsIi8+PHc6cFByPjx3OmtlZXBOZXh0Lz48dzprZWVwTGluZXMvPjx3OnNwYWNpbmcgdzpiZWZvcmU9IjIwMCIgdzphZnRlcj0iNDAiLz48dzpvdXRsaW5lTHZsIHc6dmFsPSI1Ii8+PC93OnBQcj48dzpyUHI+PHc6Yi8+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpkZWZhdWx0PSIxIiB3OnN0eWxlSWQ9IkZvbnRlcGFyZ3BhZHJvIj48dzpuYW1lIHc6dmFsPSJEZWZhdWx0IFBhcmFncmFwaCBGb250Ii8+PHc6dWlQcmlvcml0eSB3OnZhbD0iMSIvPjx3OnVuaGlkZVdoZW5Vc2VkLz48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJ0YWJsZSIgdzpkZWZhdWx0PSIxIiB3OnN0eWxlSWQ9IlRhYmVsYW5vcm1hbCI+PHc6bmFtZSB3OnZhbD0iTm9ybWFsIFRhYmxlIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iOTkiLz48dzpzZW1pSGlkZGVuLz48dzp1bmhpZGVXaGVuVXNlZC8+PHc6dGJsUHI+PHc6dGJsSW5kIHc6dz0iMCIgdzp0eXBlPSJkeGEiLz48dzp0YmxDZWxsTWFyPjx3OnRvcCB3Onc9IjAiIHc6dHlwZT0iZHhhIi8+PHc6bGVmdCB3Onc9IjEwOCIgdzp0eXBlPSJkeGEiLz48dzpib3R0b20gdzp3PSIwIiB3OnR5cGU9ImR4YSIvPjx3OnJpZ2h0IHc6dz0iMTA4IiB3OnR5cGU9ImR4YSIvPjwvdzp0YmxDZWxsTWFyPjwvdzp0YmxQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJudW1iZXJpbmciIHc6ZGVmYXVsdD0iMSIgdzpzdHlsZUlkPSJTZW1saXN0YSI+PHc6bmFtZSB3OnZhbD0iTm8gTGlzdCIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6c2VtaUhpZGRlbi8+PHc6dW5oaWRlV2hlblVzZWQvPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InRhYmxlIiB3OmN1c3RvbVN0eWxlPSIxIiB3OnN0eWxlSWQ9IlRhYmxlTm9ybWFsIj48dzpuYW1lIHc6dmFsPSJUYWJsZSBOb3JtYWwiLz48dzp0YmxQcj48dzp0YmxDZWxsTWFyPjx3OnRvcCB3Onc9IjAiIHc6dHlwZT0iZHhhIi8+PHc6bGVmdCB3Onc9IjAiIHc6dHlwZT0iZHhhIi8+PHc6Ym90dG9tIHc6dz0iMCIgdzp0eXBlPSJkeGEiLz48dzpyaWdodCB3Onc9IjAiIHc6dHlwZT0iZHhhIi8+PC93OnRibENlbGxNYXI+PC93OnRibFByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpzdHlsZUlkPSJUdHVsbyI+PHc6bmFtZSB3OnZhbD0iVGl0bGUiLz48dzpiYXNlZE9uIHc6dmFsPSJOb3JtYWwiLz48dzpuZXh0IHc6dmFsPSJOb3JtYWwiLz48dzpwUHI+PHc6a2VlcE5leHQvPjx3OmtlZXBMaW5lcy8+PHc6c3BhY2luZyB3OmJlZm9yZT0iNDgwIiB3OmFmdGVyPSIxMjAiLz48L3c6cFByPjx3OnJQcj48dzpiLz48dzpzeiB3OnZhbD0iNzIiLz48dzpzekNzIHc6dmFsPSI3MiIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0icGFyYWdyYXBoIiB3OnN0eWxlSWQ9IlN1YnR0dWxvIj48dzpuYW1lIHc6dmFsPSJTdWJ0aXRsZSIvPjx3OmJhc2VkT24gdzp2YWw9Ik5vcm1hbCIvPjx3Om5leHQgdzp2YWw9Ik5vcm1hbCIvPjx3OnBQcj48dzprZWVwTmV4dC8+PHc6a2VlcExpbmVzLz48dzpzcGFjaW5nIHc6YmVmb3JlPSIzNjAiIHc6YWZ0ZXI9IjgwIi8+PC93OnBQcj48dzpyUHI+PHc6ckZvbnRzIHc6YXNjaWk9Ikdlb3JnaWEiIHc6ZWFzdEFzaWE9Ikdlb3JnaWEiIHc6aEFuc2k9Ikdlb3JnaWEiIHc6Y3M9Ikdlb3JnaWEiLz48dzppLz48dzpjb2xvciB3OnZhbD0iNjY2NjY2Ii8+PHc6c3ogdzp2YWw9IjQ4Ii8+PHc6c3pDcyB3OnZhbD0iNDgiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpzdHlsZUlkPSJQYXJncmFmb2RhTGlzdGEiPjx3Om5hbWUgdzp2YWw9Ikxpc3QgUGFyYWdyYXBoIi8+PHc6YmFzZWRPbiB3OnZhbD0iTm9ybWFsIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iMzQiLz48dzpxRm9ybWF0Lz48dzpyc2lkIHc6dmFsPSIwMENFNkUwNyIvPjx3OnBQcj48dzppbmQgdzpsZWZ0PSI3MjAiLz48dzpjb250ZXh0dWFsU3BhY2luZy8+PC93OnBQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJjaGFyYWN0ZXIiIHc6c3R5bGVJZD0iUmVmZGVjb21lbnRyaW8iPjx3Om5hbWUgdzp2YWw9ImFubm90YXRpb24gcmVmZXJlbmNlIi8+PHc6YmFzZWRPbiB3OnZhbD0iRm9udGVwYXJncGFkcm8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSI5OSIvPjx3OnNlbWlIaWRkZW4vPjx3OnVuaGlkZVdoZW5Vc2VkLz48dzpyc2lkIHc6dmFsPSIwMDk1NTU2QyIvPjx3OnJQcj48dzpzeiB3OnZhbD0iMTYiLz48dzpzekNzIHc6dmFsPSIxNiIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0icGFyYWdyYXBoIiB3OnN0eWxlSWQ9IlRleHRvZGVjb21lbnRyaW8iPjx3Om5hbWUgdzp2YWw9ImFubm90YXRpb24gdGV4dCIvPjx3OmJhc2VkT24gdzp2YWw9Ik5vcm1hbCIvPjx3Omxpbmsgdzp2YWw9IlRleHRvZGVjb21lbnRyaW9DaGFyIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iOTkiLz48dzp1bmhpZGVXaGVuVXNlZC8+PHc6cnNpZCB3OnZhbD0iMDA5NTU1NkMiLz48dzpyUHI+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpjdXN0b21TdHlsZT0iMSIgdzpzdHlsZUlkPSJUZXh0b2RlY29tZW50cmlvQ2hhciI+PHc6bmFtZSB3OnZhbD0iVGV4dG8gZGUgY29tZW50w6FyaW8gQ2hhciIvPjx3OmJhc2VkT24gdzp2YWw9IkZvbnRlcGFyZ3BhZHJvIi8+PHc6bGluayB3OnZhbD0iVGV4dG9kZWNvbWVudHJpbyIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6cnNpZCB3OnZhbD0iMDA5NTU1NkMiLz48dzpyUHI+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpzdHlsZUlkPSJBc3N1bnRvZG9jb21lbnRyaW8iPjx3Om5hbWUgdzp2YWw9ImFubm90YXRpb24gc3ViamVjdCIvPjx3OmJhc2VkT24gdzp2YWw9IlRleHRvZGVjb21lbnRyaW8iLz48dzpuZXh0IHc6dmFsPSJUZXh0b2RlY29tZW50cmlvIi8+PHc6bGluayB3OnZhbD0iQXNzdW50b2RvY29tZW50cmlvQ2hhciIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6c2VtaUhpZGRlbi8+PHc6dW5oaWRlV2hlblVzZWQvPjx3OnJzaWQgdzp2YWw9IjAwOTU1NTZDIi8+PHc6clByPjx3OmIvPjx3OmJDcy8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJjaGFyYWN0ZXIiIHc6Y3VzdG9tU3R5bGU9IjEiIHc6c3R5bGVJZD0iQXNzdW50b2RvY29tZW50cmlvQ2hhciI+PHc6bmFtZSB3OnZhbD0iQXNzdW50byBkbyBjb21lbnTDoXJpbyBDaGFyIi8+PHc6YmFzZWRPbiB3OnZhbD0iVGV4dG9kZWNvbWVudHJpb0NoYXIiLz48dzpsaW5rIHc6dmFsPSJBc3N1bnRvZG9jb21lbnRyaW8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSI5OSIvPjx3OnNlbWlIaWRkZW4vPjx3OnJzaWQgdzp2YWw9IjAwOTU1NTZDIi8+PHc6clByPjx3OmIvPjx3OmJDcy8+PHc6c3ogdzp2YWw9IjIwIi8+PHc6c3pDcyB3OnZhbD0iMjAiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9InBhcmFncmFwaCIgdzpzdHlsZUlkPSJUZXh0b2RlYmFsbyI+PHc6bmFtZSB3OnZhbD0iQmFsbG9vbiBUZXh0Ii8+PHc6YmFzZWRPbiB3OnZhbD0iTm9ybWFsIi8+PHc6bGluayB3OnZhbD0iVGV4dG9kZWJhbG9DaGFyIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iOTkiLz48dzpzZW1pSGlkZGVuLz48dzp1bmhpZGVXaGVuVXNlZC8+PHc6cnNpZCB3OnZhbD0iMDA5NTU1NkMiLz48dzpyUHI+PHc6ckZvbnRzIHc6YXNjaWk9IlNlZ29lIFVJIiB3OmhBbnNpPSJTZWdvZSBVSSIgdzpjcz0iU2Vnb2UgVUkiLz48dzpzeiB3OnZhbD0iMTgiLz48dzpzekNzIHc6dmFsPSIxOCIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0iY2hhcmFjdGVyIiB3OmN1c3RvbVN0eWxlPSIxIiB3OnN0eWxlSWQ9IlRleHRvZGViYWxvQ2hhciI+PHc6bmFtZSB3OnZhbD0iVGV4dG8gZGUgYmFsw6NvIENoYXIiLz48dzpiYXNlZE9uIHc6dmFsPSJGb250ZXBhcmdwYWRybyIvPjx3Omxpbmsgdzp2YWw9IlRleHRvZGViYWxvIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iOTkiLz48dzpzZW1pSGlkZGVuLz48dzpyc2lkIHc6dmFsPSIwMDk1NTU2QyIvPjx3OnJQcj48dzpyRm9udHMgdzphc2NpaT0iU2Vnb2UgVUkiIHc6aEFuc2k9IlNlZ29lIFVJIiB3OmNzPSJTZWdvZSBVSSIvPjx3OnN6IHc6dmFsPSIxOCIvPjx3OnN6Q3Mgdzp2YWw9IjE4Ii8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJ0YWJsZSIgdzpzdHlsZUlkPSJUYWJlbGFjb21ncmFkZSI+PHc6bmFtZSB3OnZhbD0iVGFibGUgR3JpZCIvPjx3OmJhc2VkT24gdzp2YWw9IlRhYmVsYW5vcm1hbCIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9IjM5Ii8+PHc6cnNpZCB3OnZhbD0iMDA5MzMzRjUiLz48dzpwUHI+PHc6d2lkb3dDb250cm9sLz48L3c6cFByPjx3OnJQcj48dzpzeiB3OnZhbD0iMjAiLz48dzpzekNzIHc6dmFsPSIyMCIvPjwvdzpyUHI+PHc6dGJsUHI+PHc6dGJsQm9yZGVycz48dzp0b3Agdzp2YWw9InNpbmdsZSIgdzpzej0iNCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iMDAwMDAwIi8+PHc6bGVmdCB3OnZhbD0ic2luZ2xlIiB3OnN6PSI0IiB3OnNwYWNlPSIwIiB3OmNvbG9yPSIwMDAwMDAiLz48dzpib3R0b20gdzp2YWw9InNpbmdsZSIgdzpzej0iNCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iMDAwMDAwIi8+PHc6cmlnaHQgdzp2YWw9InNpbmdsZSIgdzpzej0iNCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iMDAwMDAwIi8+PHc6aW5zaWRlSCB3OnZhbD0ic2luZ2xlIiB3OnN6PSI0IiB3OnNwYWNlPSIwIiB3OmNvbG9yPSIwMDAwMDAiLz48dzppbnNpZGVWIHc6dmFsPSJzaW5nbGUiIHc6c3o9IjQiIHc6c3BhY2U9IjAiIHc6Y29sb3I9IjAwMDAwMCIvPjwvdzp0YmxCb3JkZXJzPjwvdzp0YmxQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJjaGFyYWN0ZXIiIHc6c3R5bGVJZD0iSHlwZXJsaW5rIj48dzpuYW1lIHc6dmFsPSJIeXBlcmxpbmsiLz48dzpiYXNlZE9uIHc6dmFsPSJGb250ZXBhcmdwYWRybyIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6dW5oaWRlV2hlblVzZWQvPjx3OnJzaWQgdzp2YWw9IjAwMzM1MUExIi8+PHc6clByPjx3OmNvbG9yIHc6dmFsPSIwMDAwRkYiIHc6dGhlbWVDb2xvcj0iaHlwZXJsaW5rIi8+PHc6dSB3OnZhbD0ic2luZ2xlIi8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJjaGFyYWN0ZXIiIHc6Y3VzdG9tU3R5bGU9IjEiIHc6c3R5bGVJZD0iTWVub1BlbmRlbnRlMSI+PHc6bmFtZSB3OnZhbD0iTWVuw6fDo28gUGVuZGVudGUxIi8+PHc6YmFzZWRPbiB3OnZhbD0iRm9udGVwYXJncGFkcm8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSI5OSIvPjx3OnNlbWlIaWRkZW4vPjx3OnVuaGlkZVdoZW5Vc2VkLz48dzpyc2lkIHc6dmFsPSIwMDMzNTFBMSIvPjx3OnJQcj48dzpjb2xvciB3OnZhbD0iNjA1RTVDIi8+PHc6c2hkIHc6dmFsPSJjbGVhciIgdzpjb2xvcj0iYXV0byIgdzpmaWxsPSJFMURGREQiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpjdXN0b21TdHlsZT0iMSIgdzpzdHlsZUlkPSJzdCI+PHc6bmFtZSB3OnZhbD0ic3QiLz48dzpiYXNlZE9uIHc6dmFsPSJGb250ZXBhcmdwYWRybyIvPjx3OnJzaWQgdzp2YWw9IjAwMzMwMjMxIi8+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0iY2hhcmFjdGVyIiB3OmN1c3RvbVN0eWxlPSIxIiB3OnN0eWxlSWQ9Ik1lbm9QZW5kZW50ZTIiPjx3Om5hbWUgdzp2YWw9Ik1lbsOnw6NvIFBlbmRlbnRlMiIvPjx3OmJhc2VkT24gdzp2YWw9IkZvbnRlcGFyZ3BhZHJvIi8+PHc6dWlQcmlvcml0eSB3OnZhbD0iOTkiLz48dzpzZW1pSGlkZGVuLz48dzp1bmhpZGVXaGVuVXNlZC8+PHc6cnNpZCB3OnZhbD0iMDA1MjJGQkYiLz48dzpyUHI+PHc6Y29sb3Igdzp2YWw9IjYwNUU1QyIvPjx3OnNoZCB3OnZhbD0iY2xlYXIiIHc6Y29sb3I9ImF1dG8iIHc6ZmlsbD0iRTFERkREIi8+PC93OnJQcj48L3c6c3R5bGU+PHc6c3R5bGUgdzp0eXBlPSJjaGFyYWN0ZXIiIHc6Y3VzdG9tU3R5bGU9IjEiIHc6c3R5bGVJZD0iTWVub1BlbmRlbnRlMyI+PHc6bmFtZSB3OnZhbD0iTWVuw6fDo28gUGVuZGVudGUzIi8+PHc6YmFzZWRPbiB3OnZhbD0iRm9udGVwYXJncGFkcm8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSI5OSIvPjx3OnNlbWlIaWRkZW4vPjx3OnVuaGlkZVdoZW5Vc2VkLz48dzpyc2lkIHc6dmFsPSIwMDhEMjk5QSIvPjx3OnJQcj48dzpjb2xvciB3OnZhbD0iNjA1RTVDIi8+PHc6c2hkIHc6dmFsPSJjbGVhciIgdzpjb2xvcj0iYXV0byIgdzpmaWxsPSJFMURGREQiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpjdXN0b21TdHlsZT0iMSIgdzpzdHlsZUlkPSJNZW5vUGVuZGVudGU0Ij48dzpuYW1lIHc6dmFsPSJNZW7Dp8OjbyBQZW5kZW50ZTQiLz48dzpiYXNlZE9uIHc6dmFsPSJGb250ZXBhcmdwYWRybyIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6c2VtaUhpZGRlbi8+PHc6dW5oaWRlV2hlblVzZWQvPjx3OnJzaWQgdzp2YWw9IjAwRUE3Qjc4Ii8+PHc6clByPjx3OmNvbG9yIHc6dmFsPSI2MDVFNUMiLz48dzpzaGQgdzp2YWw9ImNsZWFyIiB3OmNvbG9yPSJhdXRvIiB3OmZpbGw9IkUxREZERCIvPjwvdzpyUHI+PC93OnN0eWxlPjx3OnN0eWxlIHc6dHlwZT0iY2hhcmFjdGVyIiB3OnN0eWxlSWQ9Ik1lbm9QZW5kZW50ZSI+PHc6bmFtZSB3OnZhbD0iVW5yZXNvbHZlZCBNZW50aW9uIi8+PHc6YmFzZWRPbiB3OnZhbD0iRm9udGVwYXJncGFkcm8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSI5OSIvPjx3OnNlbWlIaWRkZW4vPjx3OnVuaGlkZVdoZW5Vc2VkLz48dzpyc2lkIHc6dmFsPSIwMDY1MDc4OSIvPjx3OnJQcj48dzpjb2xvciB3OnZhbD0iNjA1RTVDIi8+PHc6c2hkIHc6dmFsPSJjbGVhciIgdzpjb2xvcj0iYXV0byIgdzpmaWxsPSJFMURGREQiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpzdHlsZUlkPSJIaXBlcmxpbmtWaXNpdGFkbyI+PHc6bmFtZSB3OnZhbD0iRm9sbG93ZWRIeXBlcmxpbmsiLz48dzpiYXNlZE9uIHc6dmFsPSJGb250ZXBhcmdwYWRybyIvPjx3OnVpUHJpb3JpdHkgdzp2YWw9Ijk5Ii8+PHc6c2VtaUhpZGRlbi8+PHc6dW5oaWRlV2hlblVzZWQvPjx3OnJzaWQgdzp2YWw9IjAwNjUwNzg5Ii8+PHc6clByPjx3OmNvbG9yIHc6dmFsPSI4MDAwODAiIHc6dGhlbWVDb2xvcj0iZm9sbG93ZWRIeXBlcmxpbmsiLz48dzp1IHc6dmFsPSJzaW5nbGUiLz48L3c6clByPjwvdzpzdHlsZT48dzpzdHlsZSB3OnR5cGU9ImNoYXJhY3RlciIgdzpzdHlsZUlkPSJGb3J0ZSI+PHc6bmFtZSB3OnZhbD0iU3Ryb25nIi8+PHc6YmFzZWRPbiB3OnZhbD0iRm9udGVwYXJncGFkcm8iLz48dzp1aVByaW9yaXR5IHc6dmFsPSIyMiIvPjx3OnFGb3JtYXQvPjx3OnJzaWQgdzp2YWw9IjAwREU0ODhBIi8+PHc6clByPjx3OmIvPjx3OmJDcy8+PC93OnJQcj48L3c6c3R5bGU+PC93OnN0eWxlcz4=","word/theme/theme1.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPGE6dGhlbWUgeG1sbnM6YT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL2RyYXdpbmdtbC8yMDA2L21haW4iIG5hbWU9Ik9mZmljZSBUaGVtZSI+PGE6dGhlbWVFbGVtZW50cz48YTpjbHJTY2hlbWUgbmFtZT0iT2ZmaWNlIj48YTpkazE+PGE6c3lzQ2xyIHZhbD0id2luZG93VGV4dCIgbGFzdENscj0iMDAwMDAwIi8+PC9hOmRrMT48YTpsdDE+PGE6c3lzQ2xyIHZhbD0id2luZG93IiBsYXN0Q2xyPSJGRkZGRkYiLz48L2E6bHQxPjxhOmRrMj48YTpzcmdiQ2xyIHZhbD0iMUY0OTdEIi8+PC9hOmRrMj48YTpsdDI+PGE6c3JnYkNsciB2YWw9IkVFRUNFMSIvPjwvYTpsdDI+PGE6YWNjZW50MT48YTpzcmdiQ2xyIHZhbD0iNEY4MUJEIi8+PC9hOmFjY2VudDE+PGE6YWNjZW50Mj48YTpzcmdiQ2xyIHZhbD0iQzA1MDREIi8+PC9hOmFjY2VudDI+PGE6YWNjZW50Mz48YTpzcmdiQ2xyIHZhbD0iOUJCQjU5Ii8+PC9hOmFjY2VudDM+PGE6YWNjZW50ND48YTpzcmdiQ2xyIHZhbD0iODA2NEEyIi8+PC9hOmFjY2VudDQ+PGE6YWNjZW50NT48YTpzcmdiQ2xyIHZhbD0iNEJBQ0M2Ii8+PC9hOmFjY2VudDU+PGE6YWNjZW50Nj48YTpzcmdiQ2xyIHZhbD0iRjc5NjQ2Ii8+PC9hOmFjY2VudDY+PGE6aGxpbms+PGE6c3JnYkNsciB2YWw9IjAwMDBGRiIvPjwvYTpobGluaz48YTpmb2xIbGluaz48YTpzcmdiQ2xyIHZhbD0iODAwMDgwIi8+PC9hOmZvbEhsaW5rPjwvYTpjbHJTY2hlbWU+PGE6Zm9udFNjaGVtZSBuYW1lPSJPZmZpY2UiPjxhOm1ham9yRm9udD48YTpsYXRpbiB0eXBlZmFjZT0iQ2FsaWJyaSIvPjxhOmVhIHR5cGVmYWNlPSIiLz48YTpjcyB0eXBlZmFjZT0iIi8+PGE6Zm9udCBzY3JpcHQ9IkpwYW4iIHR5cGVmYWNlPSLvvK3vvLMg44K044K344OD44KvIi8+PGE6Zm9udCBzY3JpcHQ9IkhhbmciIHR5cGVmYWNlPSLrp5HsnYAg6rOg65SVIi8+PGE6Zm9udCBzY3JpcHQ9IkhhbnMiIHR5cGVmYWNlPSLlrovkvZMiLz48YTpmb250IHNjcmlwdD0iSGFudCIgdHlwZWZhY2U9IuaWsOe0sOaYjumrlCIvPjxhOmZvbnQgc2NyaXB0PSJBcmFiIiB0eXBlZmFjZT0iVGltZXMgTmV3IFJvbWFuIi8+PGE6Zm9udCBzY3JpcHQ9IkhlYnIiIHR5cGVmYWNlPSJUaW1lcyBOZXcgUm9tYW4iLz48YTpmb250IHNjcmlwdD0iVGhhaSIgdHlwZWZhY2U9IkFuZ3NhbmEgTmV3Ii8+PGE6Zm9udCBzY3JpcHQ9IkV0aGkiIHR5cGVmYWNlPSJOeWFsYSIvPjxhOmZvbnQgc2NyaXB0PSJCZW5nIiB0eXBlZmFjZT0iVnJpbmRhIi8+PGE6Zm9udCBzY3JpcHQ9Ikd1anIiIHR5cGVmYWNlPSJTaHJ1dGkiLz48YTpmb250IHNjcmlwdD0iS2htciIgdHlwZWZhY2U9Ik1vb2xCb3JhbiIvPjxhOmZvbnQgc2NyaXB0PSJLbmRhIiB0eXBlZmFjZT0iVHVuZ2EiLz48YTpmb250IHNjcmlwdD0iR3VydSIgdHlwZWZhY2U9IlJhYXZpIi8+PGE6Zm9udCBzY3JpcHQ9IkNhbnMiIHR5cGVmYWNlPSJFdXBoZW1pYSIvPjxhOmZvbnQgc2NyaXB0PSJDaGVyIiB0eXBlZmFjZT0iUGxhbnRhZ2VuZXQgQ2hlcm9rZWUiLz48YTpmb250IHNjcmlwdD0iWWlpaSIgdHlwZWZhY2U9Ik1pY3Jvc29mdCBZaSBCYWl0aSIvPjxhOmZvbnQgc2NyaXB0PSJUaWJ0IiB0eXBlZmFjZT0iTWljcm9zb2Z0IEhpbWFsYXlhIi8+PGE6Zm9udCBzY3JpcHQ9IlRoYWEiIHR5cGVmYWNlPSJNViBCb2xpIi8+PGE6Zm9udCBzY3JpcHQ9IkRldmEiIHR5cGVmYWNlPSJNYW5nYWwiLz48YTpmb250IHNjcmlwdD0iVGVsdSIgdHlwZWZhY2U9IkdhdXRhbWkiLz48YTpmb250IHNjcmlwdD0iVGFtbCIgdHlwZWZhY2U9IkxhdGhhIi8+PGE6Zm9udCBzY3JpcHQ9IlN5cmMiIHR5cGVmYWNlPSJFc3RyYW5nZWxvIEVkZXNzYSIvPjxhOmZvbnQgc2NyaXB0PSJPcnlhIiB0eXBlZmFjZT0iS2FsaW5nYSIvPjxhOmZvbnQgc2NyaXB0PSJNbHltIiB0eXBlZmFjZT0iS2FydGlrYSIvPjxhOmZvbnQgc2NyaXB0PSJMYW9vIiB0eXBlZmFjZT0iRG9rQ2hhbXBhIi8+PGE6Zm9udCBzY3JpcHQ9IlNpbmgiIHR5cGVmYWNlPSJJc2tvb2xhIFBvdGEiLz48YTpmb250IHNjcmlwdD0iTW9uZyIgdHlwZWZhY2U9Ik1vbmdvbGlhbiBCYWl0aSIvPjxhOmZvbnQgc2NyaXB0PSJWaWV0IiB0eXBlZmFjZT0iVGltZXMgTmV3IFJvbWFuIi8+PGE6Zm9udCBzY3JpcHQ9IlVpZ2giIHR5cGVmYWNlPSJNaWNyb3NvZnQgVWlnaHVyIi8+PGE6Zm9udCBzY3JpcHQ9Ikdlb3IiIHR5cGVmYWNlPSJTeWxmYWVuIi8+PC9hOm1ham9yRm9udD48YTptaW5vckZvbnQ+PGE6bGF0aW4gdHlwZWZhY2U9IkNhbWJyaWEiLz48YTplYSB0eXBlZmFjZT0iIi8+PGE6Y3MgdHlwZWZhY2U9IiIvPjxhOmZvbnQgc2NyaXB0PSJKcGFuIiB0eXBlZmFjZT0i77yt77yzIOaYjuacnSIvPjxhOmZvbnQgc2NyaXB0PSJIYW5nIiB0eXBlZmFjZT0i66eR7J2AIOqzoOuUlSIvPjxhOmZvbnQgc2NyaXB0PSJIYW5zIiB0eXBlZmFjZT0i5a6L5L2TIi8+PGE6Zm9udCBzY3JpcHQ9IkhhbnQiIHR5cGVmYWNlPSLmlrDntLDmmI7pq5QiLz48YTpmb250IHNjcmlwdD0iQXJhYiIgdHlwZWZhY2U9IkFyaWFsIi8+PGE6Zm9udCBzY3JpcHQ9IkhlYnIiIHR5cGVmYWNlPSJBcmlhbCIvPjxhOmZvbnQgc2NyaXB0PSJUaGFpIiB0eXBlZmFjZT0iQ29yZGlhIE5ldyIvPjxhOmZvbnQgc2NyaXB0PSJFdGhpIiB0eXBlZmFjZT0iTnlhbGEiLz48YTpmb250IHNjcmlwdD0iQmVuZyIgdHlwZWZhY2U9IlZyaW5kYSIvPjxhOmZvbnQgc2NyaXB0PSJHdWpyIiB0eXBlZmFjZT0iU2hydXRpIi8+PGE6Zm9udCBzY3JpcHQ9IktobXIiIHR5cGVmYWNlPSJEYXVuUGVuaCIvPjxhOmZvbnQgc2NyaXB0PSJLbmRhIiB0eXBlZmFjZT0iVHVuZ2EiLz48YTpmb250IHNjcmlwdD0iR3VydSIgdHlwZWZhY2U9IlJhYXZpIi8+PGE6Zm9udCBzY3JpcHQ9IkNhbnMiIHR5cGVmYWNlPSJFdXBoZW1pYSIvPjxhOmZvbnQgc2NyaXB0PSJDaGVyIiB0eXBlZmFjZT0iUGxhbnRhZ2VuZXQgQ2hlcm9rZWUiLz48YTpmb250IHNjcmlwdD0iWWlpaSIgdHlwZWZhY2U9Ik1pY3Jvc29mdCBZaSBCYWl0aSIvPjxhOmZvbnQgc2NyaXB0PSJUaWJ0IiB0eXBlZmFjZT0iTWljcm9zb2Z0IEhpbWFsYXlhIi8+PGE6Zm9udCBzY3JpcHQ9IlRoYWEiIHR5cGVmYWNlPSJNViBCb2xpIi8+PGE6Zm9udCBzY3JpcHQ9IkRldmEiIHR5cGVmYWNlPSJNYW5nYWwiLz48YTpmb250IHNjcmlwdD0iVGVsdSIgdHlwZWZhY2U9IkdhdXRhbWkiLz48YTpmb250IHNjcmlwdD0iVGFtbCIgdHlwZWZhY2U9IkxhdGhhIi8+PGE6Zm9udCBzY3JpcHQ9IlN5cmMiIHR5cGVmYWNlPSJFc3RyYW5nZWxvIEVkZXNzYSIvPjxhOmZvbnQgc2NyaXB0PSJPcnlhIiB0eXBlZmFjZT0iS2FsaW5nYSIvPjxhOmZvbnQgc2NyaXB0PSJNbHltIiB0eXBlZmFjZT0iS2FydGlrYSIvPjxhOmZvbnQgc2NyaXB0PSJMYW9vIiB0eXBlZmFjZT0iRG9rQ2hhbXBhIi8+PGE6Zm9udCBzY3JpcHQ9IlNpbmgiIHR5cGVmYWNlPSJJc2tvb2xhIFBvdGEiLz48YTpmb250IHNjcmlwdD0iTW9uZyIgdHlwZWZhY2U9Ik1vbmdvbGlhbiBCYWl0aSIvPjxhOmZvbnQgc2NyaXB0PSJWaWV0IiB0eXBlZmFjZT0iQXJpYWwiLz48YTpmb250IHNjcmlwdD0iVWlnaCIgdHlwZWZhY2U9Ik1pY3Jvc29mdCBVaWdodXIiLz48YTpmb250IHNjcmlwdD0iR2VvciIgdHlwZWZhY2U9IlN5bGZhZW4iLz48L2E6bWlub3JGb250PjwvYTpmb250U2NoZW1lPjxhOmZtdFNjaGVtZSBuYW1lPSJPZmZpY2UiPjxhOmZpbGxTdHlsZUxzdD48YTpzb2xpZEZpbGw+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiLz48L2E6c29saWRGaWxsPjxhOmdyYWRGaWxsIHJvdFdpdGhTaGFwZT0iMSI+PGE6Z3NMc3Q+PGE6Z3MgcG9zPSIwIj48YTpzY2hlbWVDbHIgdmFsPSJwaENsciI+PGE6dGludCB2YWw9IjUwMDAwIi8+PGE6c2F0TW9kIHZhbD0iMzAwMDAwIi8+PC9hOnNjaGVtZUNscj48L2E6Z3M+PGE6Z3MgcG9zPSIzNTAwMCI+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiPjxhOnRpbnQgdmFsPSIzNzAwMCIvPjxhOnNhdE1vZCB2YWw9IjMwMDAwMCIvPjwvYTpzY2hlbWVDbHI+PC9hOmdzPjxhOmdzIHBvcz0iMTAwMDAwIj48YTpzY2hlbWVDbHIgdmFsPSJwaENsciI+PGE6dGludCB2YWw9IjE1MDAwIi8+PGE6c2F0TW9kIHZhbD0iMzUwMDAwIi8+PC9hOnNjaGVtZUNscj48L2E6Z3M+PC9hOmdzTHN0PjxhOmxpbiBhbmc9IjE2MjAwMDAwIiBzY2FsZWQ9IjEiLz48L2E6Z3JhZEZpbGw+PGE6Z3JhZEZpbGwgcm90V2l0aFNoYXBlPSIxIj48YTpnc0xzdD48YTpncyBwb3M9IjAiPjxhOnNjaGVtZUNsciB2YWw9InBoQ2xyIj48YTp0aW50IHZhbD0iMTAwMDAwIi8+PGE6c2hhZGUgdmFsPSIxMDAwMDAiLz48YTpzYXRNb2QgdmFsPSIxMzAwMDAiLz48L2E6c2NoZW1lQ2xyPjwvYTpncz48YTpncyBwb3M9IjEwMDAwMCI+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiPjxhOnRpbnQgdmFsPSI1MDAwMCIvPjxhOnNoYWRlIHZhbD0iMTAwMDAwIi8+PGE6c2F0TW9kIHZhbD0iMzUwMDAwIi8+PC9hOnNjaGVtZUNscj48L2E6Z3M+PC9hOmdzTHN0PjxhOmxpbiBhbmc9IjE2MjAwMDAwIiBzY2FsZWQ9IjAiLz48L2E6Z3JhZEZpbGw+PC9hOmZpbGxTdHlsZUxzdD48YTpsblN0eWxlTHN0PjxhOmxuIHc9Ijk1MjUiIGNhcD0iZmxhdCIgY21wZD0ic25nIiBhbGduPSJjdHIiPjxhOnNvbGlkRmlsbD48YTpzY2hlbWVDbHIgdmFsPSJwaENsciI+PGE6c2hhZGUgdmFsPSI5NTAwMCIvPjxhOnNhdE1vZCB2YWw9IjEwNTAwMCIvPjwvYTpzY2hlbWVDbHI+PC9hOnNvbGlkRmlsbD48YTpwcnN0RGFzaCB2YWw9InNvbGlkIi8+PC9hOmxuPjxhOmxuIHc9IjI1NDAwIiBjYXA9ImZsYXQiIGNtcGQ9InNuZyIgYWxnbj0iY3RyIj48YTpzb2xpZEZpbGw+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiLz48L2E6c29saWRGaWxsPjxhOnByc3REYXNoIHZhbD0ic29saWQiLz48L2E6bG4+PGE6bG4gdz0iMzgxMDAiIGNhcD0iZmxhdCIgY21wZD0ic25nIiBhbGduPSJjdHIiPjxhOnNvbGlkRmlsbD48YTpzY2hlbWVDbHIgdmFsPSJwaENsciIvPjwvYTpzb2xpZEZpbGw+PGE6cHJzdERhc2ggdmFsPSJzb2xpZCIvPjwvYTpsbj48L2E6bG5TdHlsZUxzdD48YTplZmZlY3RTdHlsZUxzdD48YTplZmZlY3RTdHlsZT48YTplZmZlY3RMc3Q+PGE6b3V0ZXJTaGR3IGJsdXJSYWQ9IjQwMDAwIiBkaXN0PSIyMDAwMCIgZGlyPSI1NDAwMDAwIiByb3RXaXRoU2hhcGU9IjAiPjxhOnNyZ2JDbHIgdmFsPSIwMDAwMDAiPjxhOmFscGhhIHZhbD0iMzgwMDAiLz48L2E6c3JnYkNscj48L2E6b3V0ZXJTaGR3PjwvYTplZmZlY3RMc3Q+PC9hOmVmZmVjdFN0eWxlPjxhOmVmZmVjdFN0eWxlPjxhOmVmZmVjdExzdD48YTpvdXRlclNoZHcgYmx1clJhZD0iNDAwMDAiIGRpc3Q9IjIzMDAwIiBkaXI9IjU0MDAwMDAiIHJvdFdpdGhTaGFwZT0iMCI+PGE6c3JnYkNsciB2YWw9IjAwMDAwMCI+PGE6YWxwaGEgdmFsPSIzNTAwMCIvPjwvYTpzcmdiQ2xyPjwvYTpvdXRlclNoZHc+PC9hOmVmZmVjdExzdD48L2E6ZWZmZWN0U3R5bGU+PGE6ZWZmZWN0U3R5bGU+PGE6ZWZmZWN0THN0PjxhOm91dGVyU2hkdyBibHVyUmFkPSI0MDAwMCIgZGlzdD0iMjMwMDAiIGRpcj0iNTQwMDAwMCIgcm90V2l0aFNoYXBlPSIwIj48YTpzcmdiQ2xyIHZhbD0iMDAwMDAwIj48YTphbHBoYSB2YWw9IjM1MDAwIi8+PC9hOnNyZ2JDbHI+PC9hOm91dGVyU2hkdz48L2E6ZWZmZWN0THN0PjxhOnNjZW5lM2Q+PGE6Y2FtZXJhIHByc3Q9Im9ydGhvZ3JhcGhpY0Zyb250Ij48YTpyb3QgbGF0PSIwIiBsb249IjAiIHJldj0iMCIvPjwvYTpjYW1lcmE+PGE6bGlnaHRSaWcgcmlnPSJ0aHJlZVB0IiBkaXI9InQiPjxhOnJvdCBsYXQ9IjAiIGxvbj0iMCIgcmV2PSIxMjAwMDAwIi8+PC9hOmxpZ2h0UmlnPjwvYTpzY2VuZTNkPjxhOnNwM2Q+PGE6YmV2ZWxUIHc9IjYzNTAwIiBoPSIyNTQwMCIvPjwvYTpzcDNkPjwvYTplZmZlY3RTdHlsZT48L2E6ZWZmZWN0U3R5bGVMc3Q+PGE6YmdGaWxsU3R5bGVMc3Q+PGE6c29saWRGaWxsPjxhOnNjaGVtZUNsciB2YWw9InBoQ2xyIi8+PC9hOnNvbGlkRmlsbD48YTpncmFkRmlsbCByb3RXaXRoU2hhcGU9IjEiPjxhOmdzTHN0PjxhOmdzIHBvcz0iMCI+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiPjxhOnRpbnQgdmFsPSI0MDAwMCIvPjxhOnNhdE1vZCB2YWw9IjM1MDAwMCIvPjwvYTpzY2hlbWVDbHI+PC9hOmdzPjxhOmdzIHBvcz0iNDAwMDAiPjxhOnNjaGVtZUNsciB2YWw9InBoQ2xyIj48YTp0aW50IHZhbD0iNDUwMDAiLz48YTpzaGFkZSB2YWw9Ijk5MDAwIi8+PGE6c2F0TW9kIHZhbD0iMzUwMDAwIi8+PC9hOnNjaGVtZUNscj48L2E6Z3M+PGE6Z3MgcG9zPSIxMDAwMDAiPjxhOnNjaGVtZUNsciB2YWw9InBoQ2xyIj48YTpzaGFkZSB2YWw9IjIwMDAwIi8+PGE6c2F0TW9kIHZhbD0iMjU1MDAwIi8+PC9hOnNjaGVtZUNscj48L2E6Z3M+PC9hOmdzTHN0PjxhOnBhdGggcGF0aD0iY2lyY2xlIj48YTpmaWxsVG9SZWN0IGw9IjUwMDAwIiB0PSItODAwMDAiIHI9IjUwMDAwIiBiPSIxODAwMDAiLz48L2E6cGF0aD48L2E6Z3JhZEZpbGw+PGE6Z3JhZEZpbGwgcm90V2l0aFNoYXBlPSIxIj48YTpnc0xzdD48YTpncyBwb3M9IjAiPjxhOnNjaGVtZUNsciB2YWw9InBoQ2xyIj48YTp0aW50IHZhbD0iODAwMDAiLz48YTpzYXRNb2QgdmFsPSIzMDAwMDAiLz48L2E6c2NoZW1lQ2xyPjwvYTpncz48YTpncyBwb3M9IjEwMDAwMCI+PGE6c2NoZW1lQ2xyIHZhbD0icGhDbHIiPjxhOnNoYWRlIHZhbD0iMzAwMDAiLz48YTpzYXRNb2QgdmFsPSIyMDAwMDAiLz48L2E6c2NoZW1lQ2xyPjwvYTpncz48L2E6Z3NMc3Q+PGE6cGF0aCBwYXRoPSJjaXJjbGUiPjxhOmZpbGxUb1JlY3QgbD0iNTAwMDAiIHQ9IjUwMDAwIiByPSI1MDAwMCIgYj0iNTAwMDAiLz48L2E6cGF0aD48L2E6Z3JhZEZpbGw+PC9hOmJnRmlsbFN0eWxlTHN0PjwvYTpmbXRTY2hlbWU+PC9hOnRoZW1lRWxlbWVudHM+PGE6b2JqZWN0RGVmYXVsdHM+PGE6c3BEZWY+PGE6c3BQci8+PGE6Ym9keVByLz48YTpsc3RTdHlsZS8+PGE6c3R5bGU+PGE6bG5SZWYgaWR4PSIxIj48YTpzY2hlbWVDbHIgdmFsPSJhY2NlbnQxIi8+PC9hOmxuUmVmPjxhOmZpbGxSZWYgaWR4PSIzIj48YTpzY2hlbWVDbHIgdmFsPSJhY2NlbnQxIi8+PC9hOmZpbGxSZWY+PGE6ZWZmZWN0UmVmIGlkeD0iMiI+PGE6c2NoZW1lQ2xyIHZhbD0iYWNjZW50MSIvPjwvYTplZmZlY3RSZWY+PGE6Zm9udFJlZiBpZHg9Im1pbm9yIj48YTpzY2hlbWVDbHIgdmFsPSJsdDEiLz48L2E6Zm9udFJlZj48L2E6c3R5bGU+PC9hOnNwRGVmPjxhOmxuRGVmPjxhOnNwUHIvPjxhOmJvZHlQci8+PGE6bHN0U3R5bGUvPjxhOnN0eWxlPjxhOmxuUmVmIGlkeD0iMiI+PGE6c2NoZW1lQ2xyIHZhbD0iYWNjZW50MSIvPjwvYTpsblJlZj48YTpmaWxsUmVmIGlkeD0iMCI+PGE6c2NoZW1lQ2xyIHZhbD0iYWNjZW50MSIvPjwvYTpmaWxsUmVmPjxhOmVmZmVjdFJlZiBpZHg9IjEiPjxhOnNjaGVtZUNsciB2YWw9ImFjY2VudDEiLz48L2E6ZWZmZWN0UmVmPjxhOmZvbnRSZWYgaWR4PSJtaW5vciI+PGE6c2NoZW1lQ2xyIHZhbD0idHgxIi8+PC9hOmZvbnRSZWY+PC9hOnN0eWxlPjwvYTpsbkRlZj48L2E6b2JqZWN0RGVmYXVsdHM+PGE6ZXh0cmFDbHJTY2hlbWVMc3QvPjwvYTp0aGVtZT4=","word/webSettings.xml":"PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHc6d2ViU2V0dGluZ3MgeG1sbnM6bWM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9tYXJrdXAtY29tcGF0aWJpbGl0eS8yMDA2IiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIiB4bWxuczp3PSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvd29yZHByb2Nlc3NpbmdtbC8yMDA2L21haW4iIHhtbG5zOncxND0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDEwL3dvcmRtbCIgeG1sbnM6dzE1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMTIvd29yZG1sIiB4bWxuczp3MTZjZXg9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwvY2V4IiB4bWxuczp3MTZjaWQ9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNi93b3JkbWwvY2lkIiB4bWxuczp3MTY9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxOC93b3JkbWwiIHhtbG5zOncxNmR1PSJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL29mZmljZS93b3JkLzIwMjMvd29yZG1sL3dvcmQxNmR1IiB4bWxuczp3MTZzZHRkaD0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvd29yZC8yMDIwL3dvcmRtbC9zZHRkYXRhaGFzaCIgeG1sbnM6dzE2c2R0Zmw9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAyNC93b3JkbWwvc2R0Zm9ybWF0bG9jayIgeG1sbnM6dzE2c2U9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3dvcmQvMjAxNS93b3JkbWwvc3ltZXgiIG1jOklnbm9yYWJsZT0idzE0IHcxNSB3MTZzZSB3MTZjaWQgdzE2IHcxNmNleCB3MTZzZHRkaCB3MTZzZHRmbCB3MTZkdSI+PHc6ZGl2cz48dzpkaXYgdzppZD0iMTM3NTczNzYzIj48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iMTk2NzQwMzk1Ij48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iNzA3OTIwMjY0Ij48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iNzQyNjgyOTY4Ij48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iOTI3OTMxNzk1Ij48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iMTAwOTk4MzcxNiI+PHc6Ym9keURpdiB3OnZhbD0iMSIvPjx3Om1hckxlZnQgdzp2YWw9IjAiLz48dzptYXJSaWdodCB3OnZhbD0iMCIvPjx3Om1hclRvcCB3OnZhbD0iMCIvPjx3Om1hckJvdHRvbSB3OnZhbD0iMCIvPjx3OmRpdkJkcj48dzp0b3Agdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpsZWZ0IHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6Ym90dG9tIHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6cmlnaHQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48L3c6ZGl2QmRyPjwvdzpkaXY+PHc6ZGl2IHc6aWQ9IjE1NTgzMTY2ODIiPjx3OmJvZHlEaXYgdzp2YWw9IjEiLz48dzptYXJMZWZ0IHc6dmFsPSIwIi8+PHc6bWFyUmlnaHQgdzp2YWw9IjAiLz48dzptYXJUb3Agdzp2YWw9IjAiLz48dzptYXJCb3R0b20gdzp2YWw9IjAiLz48dzpkaXZCZHI+PHc6dG9wIHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6bGVmdCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmJvdHRvbSB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OnJpZ2h0IHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PC93OmRpdkJkcj48L3c6ZGl2Pjx3OmRpdiB3OmlkPSIxNzQ4MDY4NDEyIj48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48dzpkaXYgdzppZD0iMTc5MjU1NTQwNyI+PHc6Ym9keURpdiB3OnZhbD0iMSIvPjx3Om1hckxlZnQgdzp2YWw9IjAiLz48dzptYXJSaWdodCB3OnZhbD0iMCIvPjx3Om1hclRvcCB3OnZhbD0iMCIvPjx3Om1hckJvdHRvbSB3OnZhbD0iMCIvPjx3OmRpdkJkcj48dzp0b3Agdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpsZWZ0IHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6Ym90dG9tIHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6cmlnaHQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48L3c6ZGl2QmRyPjwvdzpkaXY+PHc6ZGl2IHc6aWQ9IjE4NjgxMzYxOTYiPjx3OmJvZHlEaXYgdzp2YWw9IjEiLz48dzptYXJMZWZ0IHc6dmFsPSIwIi8+PHc6bWFyUmlnaHQgdzp2YWw9IjAiLz48dzptYXJUb3Agdzp2YWw9IjAiLz48dzptYXJCb3R0b20gdzp2YWw9IjAiLz48dzpkaXZCZHI+PHc6dG9wIHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PHc6bGVmdCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmJvdHRvbSB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OnJpZ2h0IHc6dmFsPSJub25lIiB3OnN6PSIwIiB3OnNwYWNlPSIwIiB3OmNvbG9yPSJhdXRvIi8+PC93OmRpdkJkcj48L3c6ZGl2Pjx3OmRpdiB3OmlkPSIxOTc0NTUyMzA2Ij48dzpib2R5RGl2IHc6dmFsPSIxIi8+PHc6bWFyTGVmdCB3OnZhbD0iMCIvPjx3Om1hclJpZ2h0IHc6dmFsPSIwIi8+PHc6bWFyVG9wIHc6dmFsPSIwIi8+PHc6bWFyQm90dG9tIHc6dmFsPSIwIi8+PHc6ZGl2QmRyPjx3OnRvcCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjx3OmxlZnQgdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpib3R0b20gdzp2YWw9Im5vbmUiIHc6c3o9IjAiIHc6c3BhY2U9IjAiIHc6Y29sb3I9ImF1dG8iLz48dzpyaWdodCB3OnZhbD0ibm9uZSIgdzpzej0iMCIgdzpzcGFjZT0iMCIgdzpjb2xvcj0iYXV0byIvPjwvdzpkaXZCZHI+PC93OmRpdj48L3c6ZGl2cz48dzpyZWx5T25WTUwvPjx3OmFsbG93UE5HLz48L3c6d2ViU2V0dGluZ3M+"};
    const bytesDe64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
    const TABELA_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = TABELA_CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    function zipSemCompressao(arquivos) {
        const enc = new TextEncoder(), partes = [], central = [];
        const d = new Date(), hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dia = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
        let pos = 0;
        for (const a of arquivos) {
            const nome = enc.encode(a.nome), crc = crc32(a.dados), n = a.dados.length;
            const lh = new DataView(new ArrayBuffer(30));
            [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, hora, 2], [12, dia, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, nome.length, 2], [28, 0, 2]].forEach(([o, v, t]) => t === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
            partes.push(new Uint8Array(lh.buffer), nome, a.dados);
            const ch = new DataView(new ArrayBuffer(46));
            [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, hora, 2], [14, dia, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, nome.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, pos, 4]].forEach(([o, v, t]) => t === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
            central.push(new Uint8Array(ch.buffer), nome);
            pos += 30 + nome.length + n;
        }
        const tamCentral = central.reduce((s, p) => s + p.length, 0), fim = new DataView(new ArrayBuffer(22));
        [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, arquivos.length, 2], [10, arquivos.length, 2], [12, tamCentral, 4], [16, pos, 4], [20, 0, 2]].forEach(([o, v, t]) => t === 4 ? fim.setUint32(o, v, true) : fim.setUint16(o, v, true));
        return new Blob([...partes, ...central, new Uint8Array(fim.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }
    async function gerarDocx(ci, refs) {
        const dec = new TextDecoder(), enc = new TextEncoder(), links = [];
        const relId = url => { let i = links.indexOf(url); if (i < 0) { links.push(url); i = links.length - 1; } return `rIdCI${i + 1}`; };
        const arquivos = Object.entries(MODELO_ARQUIVOS).map(([nome, b]) => ({ nome, dados: bytesDe64(b) }));
        const doc = arquivos.find(a => a.nome === 'word/document.xml'), rels = arquivos.find(a => a.nome === 'word/_rels/document.xml.rels');
        doc.dados = enc.encode(dec.decode(doc.dados).replace('<!--CORPO-->', corpoXml(ci, refs, relId)));
        rels.dados = enc.encode(dec.decode(rels.dados).replace('</Relationships>', links.map((u, i) => `<Relationship Id="rIdCI${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escXml(u)}" TargetMode="External"/>`).join('') + '</Relationships>'));
        return zipSemCompressao(arquivos);
    }

    function baixar(blob, nome) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = nome.replace(/[\\/:*?"<>|]/g, '-');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }

    // ---------- Modelos e formulário ----------
    const DOCS_SLDST = [['decisao', 'Decisão da Diretoria-Geral'], ['despacho', 'Despacho da DOF'], ['demonstrativo', 'Demonstrativo de cálculo'], ['ta', 'Termo aditivo (base de cálculo)', true], ['ciRetificada', 'CI retificada (se houver)']];
    const DOCS_SLDC = [['decisao', 'Decisão da Diretoria-Geral'], ['contrato', 'Contrato ou nota de empenho'], ['despacho', 'Despacho da DOF'], ['demonstrativo', 'Demonstrativo de cálculo']];
    const MODELOS = {
        multa_sldst: { nome: 'Multa em contrato de terceirização (SLDST)', unidade: 'SELD/SLDST', texto: v => textoMulta(v), docs: DOCS_SLDST,
            obrig: [['empresa', 'empresa'], ['contrato', 'contrato'], ['valorMulta', 'valor da multa'], ['valorBase', 'valor da base']],
            campos: [
                ['Identificação', [['numero', 'Número da CI', 'ex.: 079'], ['ano', 'Ano'], ['destinatario', 'Linha do destinatário'], ['vocativo', 'Vocativo']]],
                ['Contrato e penalidade', [['proposicao', 'Proposição', 'ex.: SEGEST/DIGEST/000/2026'], ['contrato', 'Contrato'], ['empresa', 'Empresa (razão social)'], ['empresaCurta', 'Nome curto (arquivo)'], ['motivo', 'Motivo (vai no assunto)', '', 1], ['penalidade', 'Penalidade e fundamento (como na decisão)', '', 2]]],
                ['Decisão, despacho e demonstrativo', [['dataDecisao', 'Data da decisão', 'dd/mm/aaaa'], ['despacho', 'Despacho/DOF (número)', 'ex.: 000/2026'], ['pedidoCredito', 'A DOF pediu também retenção, garantia ou crédito', '', 'check'], ['demonstrativo', 'Demonstrativo (número)', 'ex.: 000/2026'], ['valorMulta', 'Valor da multa (R$)']]],
                ['Base de cálculo', [['baseDescricao', 'Base', '', ['valor atualizado', 'valor total anual do contrato atualizado', 'valor mensal atualizado']], ['valorBase', 'Valor da base (R$)'], ['taOrdinal', 'Termo aditivo (ordinal)', 'ex.: 11º'], ['taCodigo', 'Código do termo', 'ex.: 00TA000'], ['taData', 'Assinado em', 'dd/mm/aaaa']]],
                ['Crédito previsto', [['modoCredito', 'Situação', '', [['nenhum', 'Não mencionar'], ['credito', 'Há previsão de crédito'], ['retificacao', 'Retificação de CI anterior (há crédito)'], ['sem', 'Não há retenção, garantia nem crédito']]], ['objeto', 'Objeto (serviço prestado)'], ['periodoCredito', 'Período', 'mm/aaaa'], ['valorCredito', 'Valor do crédito (R$, opcional)'], ['ciRetificada', 'CI retificada (número)']]],
            ] },
        multa_sldc: { nome: 'Multa em fornecimento e custeio (SLDC)', unidade: 'SELD/SLDC', texto: v => textoMultaSldc(v), docs: DOCS_SLDC,
            obrig: [['empresa', 'empresa'], ['valorMulta', 'valor da multa'], ['valorBase', 'valor da base'], ['despacho', 'despacho da DOF']],
            campos: [
                ['Identificação', [['numero', 'Número da CI', 'ex.: 233'], ['ano', 'Ano'], ['destinatario', 'Linha do destinatário'], ['vocativo', 'Vocativo'], ['assunto', 'Assunto', '', 2]]],
                ['Penalidade', [['empresa', 'Empresa (razão social)'], ['empresaCurta', 'Nome curto (arquivo)'], ['contrato', 'Contrato ou nota de empenho'], ['citarContrato', 'Citar o documento do contrato na decisão', '', 'check'], ['penalidade', 'Penalidade e fundamento (como na decisão)', '', 2], ['percentualPenalidade', 'Percentual citado no 1º parágrafo (ex.: no percentual de 20% (vinte por cento) do valor do contrato/nota de empenho)', '', 1]]],
                ['Cálculo', [['valorBase', 'Valor da base (R$)'], ['descricaoBase', 'O que é a base (ex.: correspondente ao fornecimento de 54 unidades, entregues com 22 dias de atraso)', '', 2], ['percentual', 'Percentual (%)', 'ex.: 20'], ['sobreBase', 'Sobre o quê (ex.: sobre o valor total do contrato)', '', 1], ['valorMulta', 'Valor da multa (R$)'], ['demonstrativo', 'Demonstrativo (número)', 'ex.: 000/2026'], ['despacho', 'Despacho/DOF (número)', 'ex.: 000/2026']]],
                ['Retenção e crédito', [['retencao', 'Retenção', '', [['glosa', 'Já retido por glosa provisória'], ['nao', 'Não há valor retido nem garantia'], ['nenhum', 'Não mencionar']]], ['notaFiscal', 'Nota fiscal da glosa'], ['documentoFiscal', 'Documento fiscal (NP) da glosa', 'ex.: 2026NP000000'], ['creditoFuturo', 'Crédito futuro', '', [['nao', 'Não há crédito futuro nem garantia'], ['nenhum', 'Não mencionar']]]]],
                ['Encaminhamento', [['unidadeCiencia', 'Unidade que cientifica a contratada', 'ex.: SINPJ'], ['fechoRescisao', 'Há rescisão do contrato (passar pela SFIC)', '', 'check'], ['estiloExtenso', 'Estilo do extenso', '', [['sldc', 'Com vírgula depois do milhar (SLDC)'], ['seld', 'Sem vírgula (padrão SELD)']]]]],
            ] },
    };
    MODELOS.retroativa = { nome: 'Apuração retroativa – repactuação, revisão ou reajuste (SRCT)', unidade: 'SELD/ATSELD', texto: v => Retroativa.texto(v), docs: [], obrig: [], campos: [] };
    const motivoDoAssunto = a => limpar(a).split(/(?<=\.)\s+(?=[A-ZÀ-Ú])/).filter(f => !/contrato\s+n|firmado\s+com|proposi[cç][aã]o|empresa|ltda|descumprimento contratual|^decis[aã]o|visto|para\s+(c[aá]lculo|confer)/i.test(f)).join(' ');

    async function abrirFormularioLegado() {
        let caixa = $('#sigeo-ci');
        if (caixa) { caixa.style.display = 'flex'; return; }
        const p = await dadosDoProad(), cls = classificar(p.docs);
        caixa = document.createElement('div'); caixa.id = 'sigeo-ci';
        caixa.innerHTML = `<style>
            #sigeo-ci{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;overflow:auto;font:14px/1.4 Segoe UI,Arial,sans-serif;color:#1d2420}
            #sigeo-ci .c{background:#fff;margin:24px;padding:18px 20px;border-radius:10px;max-width:920px;width:100%;box-shadow:0 10px 30px rgba(0,0,0,.3)}
            #sigeo-ci h2{margin:0 0 4px;font-size:18px;color:#0b6b5d} #sigeo-ci h3{margin:16px 0 6px;font-size:14px;color:#0b6b5d;border-bottom:1px solid #d9e2df;padding-bottom:3px}
            #sigeo-ci .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px 12px} #sigeo-ci .l{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:#445}
            #sigeo-ci input,#sigeo-ci select,#sigeo-ci textarea{font:13px Arial,sans-serif;padding:5px 6px;border:1px solid #b8c4c0;border-radius:5px;width:100%;box-sizing:border-box}
            #sigeo-ci textarea{min-height:56px} #sigeo-ci .sug{background:#f2fbf8;border-color:#7cc4b3} #sigeo-ci .f{font-size:11px;color:#2a8a76}
            #sigeo-ci .b{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap} #sigeo-ci button{border:0;border-radius:6px;padding:8px 14px;font-weight:600;cursor:pointer}
            #sigeo-ci .pri{background:#0b6b5d;color:#fff} #sigeo-ci .sec{background:#e6eeeb;color:#0b6b5d} #sigeo-ci .tipo{background:#eef6f3;border:1px solid #cfe5de;border-radius:8px;padding:8px 10px;margin:8px 0;font-size:13px}
            #sigeo-ci .prev{white-space:pre-wrap;font:12.5px/1.5 Arial;background:#f6f8f7;border:1px solid #d9e2df;border-radius:6px;padding:10px;margin-top:10px;max-height:320px;overflow:auto;display:none}
            #sigeo-ci .msg{color:#a33;font-size:12.5px;margin-top:8px}</style>
          <div class="c"><h2>Gerar CI</h2><div style="font-size:12px;color:#667">PROAD ${escXml(p.num || '?')}/${escXml(p.ano || '?')} · ${p.docs.length} documentos${!p.docs.length && p.erroLista ? ` — não consegui ler a lista: ${escXml(p.erroLista)}` : ''} · v${VERSAO}</div>
            <div class="tipo">Tipo identificado: <b data-tipo-nome>${cls.tipo ? escXml(MODELOS[cls.tipo].nome) : 'não identificado'}</b>${cls.motivo ? ` — pelos documentos: ${escXml(cls.motivo)}` : ''}.
              <label style="margin-left:6px">Modelo: <select data-modelo style="width:auto">${Object.entries(MODELOS).map(([k, m]) => `<option value="${k}"${k === cls.tipo ? ' selected' : ''}>${escXml(m.nome)}</option>`).join('')}</select></label>
              <div data-estado style="font-size:12px;color:#556;margin-top:4px">Lendo os documentos para sugerir os campos…</div></div>
            <div data-campos></div><div class="msg" data-msg></div><div class="prev" data-prev></div>
            <div class="b"><button class="sec" data-acao="diagnostico">Baixar diagnóstico</button><button class="sec" data-acao="fechar">Fechar</button><button class="sec" data-acao="previa">Pré-visualizar texto</button><button class="pri" data-acao="gerar">Baixar CI em Word</button></div></div>`;
        document.body.appendChild(caixa);
        const salvo = (() => { try { return JSON.parse(GM_getValue('ci_ultimos', '{}')); } catch (_) { return {}; } })();
        let sug = { s: {}, fonte: {} }, ultimoErro = null;
        const opcoesDocs = `<option value="">— escolha o documento —</option>${p.docs.map(d => `<option value="${d.seq}">${d.seq} – ${escXml(d.nome).slice(0, 90)}</option>`).join('')}<option value="outro">Outro (digitar a referência)</option>`;
        const desenhar = modelo => {
            const m = MODELOS[modelo], area = caixa.querySelector('[data-campos]');
            const campo = ([id, rotulo, dica = '', tipo]) => {
                const largura = tipo === 1 || tipo === 2 ? ' style="grid-column:1/-1"' : '';
                if (tipo === 'check') return `<label class="l"><span><input type="checkbox" data-c="${id}" style="width:auto"> ${escXml(rotulo)}</span><span class="f" data-f="${id}"></span></label>`;
                if (Array.isArray(tipo)) return `<label class="l">${escXml(rotulo)}<select data-c="${id}">${tipo.map(o => Array.isArray(o) ? `<option value="${o[0]}">${escXml(o[1])}</option>` : `<option>${escXml(o)}</option>`).join('')}</select><span class="f" data-f="${id}"></span></label>`;
                return `<label class="l"${largura}>${escXml(rotulo)}${tipo === 2 ? `<textarea data-c="${id}" placeholder="${escXml(dica)}"></textarea>` : `<input data-c="${id}" placeholder="${escXml(dica)}">`}<span class="f" data-f="${id}"></span></label>`;
            };
            const docsHtml = m.docs.map(([id, rotulo, pag]) => `<label class="l">${escXml(rotulo)}<select data-doc="${id}">${opcoesDocs}</select><input data-docout="${id}" placeholder="ex.: 00000-2026-00" style="display:none">${pag ? `<input data-docpag="${id}" placeholder="páginas (ex.: 42 a 44)">` : ''}<span class="f" data-fd="${id}"></span></label>`).join('');
            area.innerHTML = m.campos.map(([titulo, cs]) => `<h3>${escXml(titulo)}</h3><div class="g">${cs.map(campo).join('')}</div>`).join('')
                + `<h3>Documentos citados (com link)</h3><div class="g">${docsHtml}</div>`
                + `<h3>Assinatura</h3><div class="g">${campo(['signatario', 'Nome'])}${campo(['cargo', 'Cargo'])}</div>`;
            area.querySelectorAll('[data-doc]').forEach(s => s.addEventListener('change', () => { area.querySelector(`[data-docout="${s.dataset.doc}"]`).style.display = s.value === 'outro' ? '' : 'none'; }));
            preencher(modelo);
        };
        const preencher = modelo => {
            const m = MODELOS[modelo], area = caixa.querySelector('[data-campos]'), s = sug.s, f = sug.fonte;
            const ultimo = Number(salvo['ultimoNumero:' + m.unidade] || 0);
            const padrao = { ...(ultimo ? { numero: String(ultimo + 1).padStart(3, '0') } : {}), ano: String(new Date().getFullYear()), signatario: 'LUCIANA LOPES GONTIJO DE AMORIM', cargo: 'Secretária de Liquidação de Despesas', ...(modelo === 'multa_sldst'
                ? { destinatario: 'À Secretaria de Gestão de Serviços e Terceirizados (SEGEST)', vocativo: 'Senhora Secretária,', objeto: 'serviços continuados de limpeza, conservação e apoio operacional', modoCredito: 'nenhum' }
                : { vocativo: 'Senhor (a) Secretário (a),', retencao: 'nenhum', creditoFuturo: 'nenhum', estiloExtenso: 'sldc', citarContrato: !!s.doc_contrato }) };
            // Na terceirização a CI cita só a multa: de "(i) multa …; e (ii) …" fica o primeiro item.
            const derivados = modelo === 'multa_sldst' ? { motivo: s.assuntoDecisao ? motivoDoAssunto(s.assuntoDecisao) : '', penalidade: s.penalidade ? s.penalidade.replace(/^\(i\)\s*/, '').split(/;\s*e\s+(?:de\s+)?\(ii\)/)[0] : '' }
                : { assunto: (s.assuntoDespacho || s.assuntoDecisao) ? `${limpar(s.assuntoDespacho || s.assuntoDecisao).replace(/\.?$/, '.')} Conferência do valor e demais informações.` : '', sobreBase: '' };
            area.querySelectorAll('[data-c]').forEach(e => {
                const id = e.dataset.c, daMemoria = !(modelo === 'multa_sldc' && id === 'destinatario') ? salvo[modelo + ':' + id] : '';
                const valor = (id === 'penalidade' && derivados.penalidade) || s[id] || derivados[id] || daMemoria || padrao[id];
                if (valor == null || valor === '') return;
                if (e.type === 'checkbox') e.checked = !!valor; else e.value = valor;
                const origem = f[id] || (derivados[id] && id === 'motivo' ? f.assuntoDecisao : derivados[id] && id === 'assunto' ? (f.assuntoDespacho || f.assuntoDecisao) : '');
                if (origem) { e.classList.add('sug'); const fe = area.querySelector(`[data-f="${id}"]`); if (fe) fe.textContent = `sugerido: ${origem}`; }
            });
            area.querySelectorAll('[data-doc]').forEach(sel => { const v = s['doc_' + sel.dataset.doc]; if (v) { sel.value = v; sel.classList.add('sug'); const fe = area.querySelector(`[data-fd="${sel.dataset.doc}"]`); if (fe) fe.textContent = 'sugerido pelo nome do documento'; } });
        };
        const sel = caixa.querySelector('[data-modelo]');
        desenhar(sel.value);
        sel.addEventListener('change', () => { desenhar(sel.value); caixa.querySelector('[data-tipo-nome]').textContent = MODELOS[sel.value].nome; });
        const estado = caixa.querySelector('[data-estado]');
        try {
            sug = await sugerir(p, cls.k || documentosChave(p.docs));
            const n = Object.keys(sug.s).filter(k => !k.startsWith('doc_') && !k.startsWith('__')).length, k = cls.k || {};
            const lidos = [['decisão', k.decisao], ['despacho', k.despacho], ['demonstrativo', k.demonstrativo]].map(([r, d]) => !d ? `${r}: não encontrado` : leituras[d.seq]?.ok ? `${r} (doc. ${d.seq}) lido${leituras[d.seq].aviso ? ' — ' + leituras[d.seq].aviso : ''}` : `${r} (doc. ${d.seq}) NÃO lido: ${leituras[d.seq]?.erro || 'sem resposta'}`).join(' · ');
            estado.textContent = `${n} campos sugeridos (em verde, com a origem). ${lidos}.`;
            if (sug.s.__fase) { const aviso = document.createElement('div'); aviso.style.cssText = 'margin-top:6px;padding:6px 8px;border-radius:6px;background:#fff4e5;border:1px solid #f0c27a;color:#7a4b00'; aviso.textContent = `Atenção: ${sug.s.__fase} Último documento do PROAD: doc. ${p.docs[p.docs.length - 1]?.seq} – ${p.docs[p.docs.length - 1]?.nome}.`; estado.after(aviso); }
            preencher(sel.value);
        } catch (e) { estado.textContent = 'Não consegui ler os documentos agora: ' + (e.message || e); }
        const valores = () => {
            const modelo = sel.value, v = { proadNum: p.num, proadAno: p.ano, unidade: MODELOS[modelo].unidade };
            caixa.querySelectorAll('[data-c]').forEach(e => { v[e.dataset.c] = e.type === 'checkbox' ? e.checked : e.value.trim(); });
            const refs = {};
            caixa.querySelectorAll('[data-doc]').forEach(s => {
                const k = s.dataset.doc, pag = caixa.querySelector(`[data-docpag="${k}"]`)?.value.trim() || '';
                if (s.value === 'outro') { const t = caixa.querySelector(`[data-docout="${k}"]`).value.trim(); if (t) refs[k] = { texto: t, url: '', paginas: pag }; }
                else if (s.value) { const d = p.docs.find(x => String(x.seq) === s.value); refs[k] = { texto: `${p.num}-${p.ano}-${s.value}`, url: d?.url || '', paginas: pag }; }
            });
            return { modelo, v, refs };
        };
        const previa = () => { const { modelo, v, refs } = valores(); const ci = MODELOS[modelo].texto(v); return [`COMUNICAÇÃO INTERNA N. ${ci.numero}`, '', ci.destinatario, '', `Assunto: ${ci.assunto}`, '', `PROAD: ${ci.proad}`, '', ci.vocativo, '', ...ci.corpo.map(t => t.replace(/\*\*/g, '').replace(/⟦(\w+)⟧/g, (x, k) => refs[k] ? `doc. PROAD ${refs[k].texto}${refs[k].paginas ? ', p. ' + refs[k].paginas : ''}` : '[documento não indicado]')), '', 'Atenciosamente,', '', 'Belo Horizonte, data da assinatura eletrônica.', '', ci.signatario, ci.cargo].join('\n'); };
        caixa.addEventListener('click', async ev => {
            const acao = ev.target?.dataset?.acao; if (!acao) return;
            const msg = caixa.querySelector('[data-msg]'), pv = caixa.querySelector('[data-prev]'); msg.textContent = ''; msg.style.color = '#a33';
            if (acao === 'fechar') { caixa.style.display = 'none'; return; }
            if (acao === 'diagnostico') {
                const k = cls.k || {}, chaves = Object.fromEntries(Object.entries(k).map(([x, d]) => [x, d ? { seq: d.seq, nome: d.nome } : null]));
                const trechos = Object.fromEntries([...textos.entries()].map(([seq, tx]) => [seq, tx.slice(0, 2500)]));
                const diag = { versao: VERSAO, geradoEm: new Date().toISOString(), proad: `${p.num}/${p.ano}`, endereco: location.href, erroLista: p.erroLista, linksNaTela: document.querySelectorAll('a[href*="exibirarquivo"]').length, documentos: p.docs.map(d => ({ seq: d.seq, nome: d.nome, data: d.data, temId: /idArquivo=/.test(d.url) })),
                    tipo: cls.tipo, motivo: cls.motivo, chaves, leituras, sugestoes: sug.s, fontes: sug.fonte, trechos, pdfjs: !!window.pdfjsLib, montagemWord: 'zip próprio (sem JSZip)',
                    ultimoErro, campos: Object.fromEntries([...caixa.querySelectorAll('[data-c]')].map(e => [e.dataset.c, e.type === 'checkbox' ? e.checked : e.value])), modelo: caixa.querySelector('[data-modelo]')?.value, navegador: navigator.userAgent };
                baixar(new Blob([JSON.stringify(diag, null, 2)], { type: 'application/json' }), `diagnostico_gerador_CI_PROAD_${p.num}-${p.ano}.json`);
                msg.style.color = '#0b6b5d'; msg.textContent = 'Diagnóstico baixado. Me mande esse arquivo.'; return;
            }
            if (acao === 'previa') { pv.textContent = previa(); pv.style.display = 'block'; return; }
            const { modelo, v, refs } = valores(), falta = MODELOS[modelo].obrig.filter(([k]) => !v[k]).map(([, n]) => n);
            caixa.querySelectorAll('[data-c]').forEach(e => { e.style.borderColor = ''; });
            if (falta.length) {
                // Marca em vermelho e leva até o primeiro campo que falta.
                const faltam = MODELOS[modelo].obrig.filter(([k]) => !v[k]).map(([k]) => caixa.querySelector(`[data-c="${k}"]`)).filter(Boolean);
                faltam.forEach(e => { e.style.borderColor = '#c0392b'; }); faltam[0]?.scrollIntoView({ block: 'center' }); faltam[0]?.focus();
                msg.textContent = 'Preencha: ' + falta.join(', ') + '.'; return;
            }
            let etapa = 'montar o texto';
            try {
                msg.style.color = '#556'; msg.textContent = 'Gerando o Word…';
                const ci = MODELOS[modelo].texto(v);
                etapa = 'montar o arquivo Word'; const blob = await gerarDocx(ci, refs);
                etapa = 'baixar o arquivo'; baixar(blob, ci.arquivo);
                // Link manual: se o Chrome bloquear o download automático (por exemplo, depois do diagnóstico), um clique aqui baixa.
                const linkManual = URL.createObjectURL(blob); setTimeout(() => URL.revokeObjectURL(linkManual), 600000);
                ultimoErro = null;
                const lembrar = { ...salvo }; for (const k of ['destinatario', 'vocativo', 'signatario', 'cargo', 'estiloExtenso', 'baseDescricao']) lembrar[modelo + ':' + k] = v[k];
                if (Number(v.numero)) lembrar['ultimoNumero:' + v.unidade] = Math.max(Number(v.numero), Number(lembrar['ultimoNumero:' + v.unidade] || 0));
                GM_setValue('ci_ultimos', JSON.stringify(lembrar));
                if (v.contrato) { const mem = (() => { try { return JSON.parse(GM_getValue('ci_contratos', '{}')); } catch (_) { return {}; } })(); mem[v.contrato] = { ...(mem[v.contrato] || {}), ...Object.fromEntries(['taOrdinal', 'taCodigo', 'taData', 'objeto', 'empresaCurta'].filter(k => v[k]).map(k => [k, v[k]])) }; GM_setValue('ci_contratos', JSON.stringify(mem)); }
                msg.style.color = '#0b6b5d';
                msg.innerHTML = `Pronto: ${escXml(ci.arquivo)}${v.numero ? '' : ' — saiu sem número (___): complete no Word antes de assinar'}. Se o download não começou, <a href="${linkManual}" download="${escXml(ci.arquivo.replace(/[\\/:*?"<>|]/g, '-'))}" style="color:#0b6b5d;font-weight:700">clique aqui para baixar</a>.`;
            } catch (e) { ultimoErro = { etapa, mensagem: e?.message || String(e), pilha: String(e?.stack || '').slice(0, 1500), em: new Date().toISOString() }; msg.style.color = '#a33'; msg.textContent = `Não foi possível ${etapa}: ${ultimoErro.mensagem}. Clique em "Baixar diagnóstico" e me mande o arquivo.`; }
        });
    }

    async function abrirFormulario() {
        const anterior = $('#sigeo-ci'); if (anterior) { anterior.style.display = 'flex'; return; }
        const p = await dadosDoProad();
        let limite = MultasCI.limiteAutomatico(p.docs), cls, sug = { s:{}, fonte:{} }, ocupado = false, ultimoErro = null;
        let modeloEscolhido = false, origensManuais = null, confirmarFaltas = '';
        const salvo = (()=>{try{return JSON.parse(GM_getValue('ci_ultimos','{}'));}catch{return {};}})();
        const caixa = document.createElement('div'); caixa.id = 'sigeo-ci';
        caixa.innerHTML = '<style>' +
            '#sigeo-ci{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.35);overflow:auto;display:flex;align-items:flex-start;justify-content:center;font:14px/1.45 Segoe UI,Arial,sans-serif;color:#1d2924}' +
            '#sigeo-ci .c{margin:20px;background:white;border-radius:10px;padding:20px;max-width:980px;width:100%;box-sizing:border-box;box-shadow:0 8px 35px #0004}' +
            '#sigeo-ci h2{margin:0;color:#0b6b5d}#sigeo-ci h3{font-size:14px;margin:18px 0 7px;border-bottom:1px solid #dce6e1;padding-bottom:4px}' +
            '#sigeo-ci .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:9px 14px}#sigeo-ci .l{display:flex;flex-direction:column;gap:3px;font-size:12px}' +
            '#sigeo-ci input,#sigeo-ci select,#sigeo-ci textarea{box-sizing:border-box;width:100%;font:13px Arial;padding:7px;border:1px solid #aabfb5;border-radius:5px}' +
            '#sigeo-ci textarea{min-height:72px}#sigeo-ci .sug{background:#f0faf6}#sigeo-ci .f{font-size:11px;color:#32745f}' +
            '#sigeo-ci button{border:0;border-radius:6px;padding:9px 13px;cursor:pointer;background:#e6efea;color:#175a45;font-weight:600}#sigeo-ci button:disabled{opacity:.55;cursor:wait}' +
            '#sigeo-ci .b{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:16px}#sigeo-ci .pri{background:#0b6b5d;color:white}' +
            '#sigeo-ci .status{font-size:12px;white-space:pre-line;margin:10px 0}#sigeo-ci .prev{white-space:pre-wrap;background:#f4f7f5;padding:14px;max-height:480px;overflow:auto;font:13px/1.6 Arial}' +
            '#sigeo-ci .top{background:#edf5f1;padding:12px;border-radius:6px;margin:12px 0}#sigeo-ci .msg{white-space:pre-line;font-size:12px;color:#9b3020;margin-top:10px}</style>' +
            '<div class="c"><h2>Gerar CI</h2><div>PROAD ' + escXml(p.num) + '/' + escXml(p.ano) + ' · v' + VERSAO + '</div>' +
            '<div class="top"><div class="g"><label class="l">Documentos considerados<select data-limite><option value="">Todos os documentos</option>' +
            [...p.docs].reverse().map(d => '<option value="' + (d.seq - 1) + '"' + (d.seq - 1 === limite ? ' selected' : '') + '>Antes do doc. ' + d.seq + ' — ' + escXml(d.nome).slice(0,110) + '</option>').join('') +
            '</select></label><label class="l">Modelo<select data-modelo>' + Object.entries(MODELOS).map(([k,m])=>'<option value="'+k+'">'+escXml(m.nome)+'</option>').join('') + '</select></label></div>' +
            '<p style="font-size:12px;margin-bottom:0">Para reproduzir uma emissão já pronta, escolha o ponto anterior à CI. Seu conteúdo fica fora das fontes de cálculo.</p>' +
            '<div class="status" data-estado>Lendo os documentos…</div></div><div data-campos></div><div class="status" data-pendencias></div>' +
            '<div class="msg" data-msg></div><div class="prev" data-prev hidden></div><div class="b">' +
            '<button data-acao="reler">Reler documentos</button><button data-acao="diagnostico">Baixar diagnóstico</button><button data-acao="fechar">Fechar</button>' +
            '<button data-acao="previa">Pré-visualizar texto</button><button class="pri" data-acao="gerar">Baixar CI em Word</button></div></div>';
        document.body.appendChild(caixa);
        const area=caixa.querySelector('[data-campos]'), sel=caixa.querySelector('[data-modelo]'), estado=caixa.querySelector('[data-estado]'), msg=caixa.querySelector('[data-msg]');
        const esc=escXml;
        const fontesAtuais=()=>p.docs.filter(d=>d.seq<=limite);
        const guardarIdentificacao=()=>Object.fromEntries(['numero','ano','signatario','cargo'].map(k=>[k,area.querySelector('[data-c="'+k+'"]')?.value]).filter(([,v])=>v));
        function campo(def) {
            let [id,rotulo,dica='',tipo]=def;
            if(id==='retencao'){rotulo='Retenção administrativa';tipo=[['nenhum','Não informado / não mencionar'],['glosa','Há glosa provisória'],['nao','Não há valor retido']];}
            if(id==='creditoFuturo'){rotulo='Crédito futuro';tipo=[['nenhum','Não informado / não mencionar'],['ha','Há crédito previsto'],['nao','Não há crédito futuro']];}
            if(id==='valorBase')rotulo='Base única (R$, deixe vazia para múltiplas bases)';
            let input;
            if(tipo==='check')input='<input type="checkbox" data-c="'+id+'" style="width:auto;align-self:flex-start">';
            else if(Array.isArray(tipo))input='<select data-c="'+id+'">'+tipo.map(o=>Array.isArray(o)?'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>':'<option>'+esc(o)+'</option>').join('')+'</select>';
            else input=tipo===2?'<textarea data-c="'+id+'" placeholder="'+esc(dica)+'"></textarea>':'<input data-c="'+id+'" placeholder="'+esc(dica)+'">';
            return '<label class="l"'+(tipo===1||tipo===2?' style="grid-column:1/-1"':'')+'>'+esc(rotulo)+input+'<span class="f" data-f="'+id+'"></span></label>';
        }
        function desenharRetroativa(ident={}) {
            const m=MODELOS.retroativa,s=sug.s,f=sug.fonte,ultimo=Number(salvo['ultimoNumero:'+m.unidade]||0);
            const memC=(()=>{try{return (JSON.parse(GM_getValue('ci_contratos','{}'))[s.contrato]||{}).retroativa||{};}catch{return {};}})();
            const padrao={numero:ultimo?String(ultimo+1).padStart(3,'0'):'',ano:String(new Date().getFullYear()),
                destinatario:'À Secretaria de Gestão de Serviços e Terceirizados (SEGEST)',vocativo:'Senhora Secretária,',
                signatario:'LUCIANA LOPES GONTIJO DE AMORIM',cargo:'Secretária de Liquidação de Despesas',
                alteracao:'Repactuação e Revisão Contratual',alteracaoCorpo:'a repactuação e revisão',gVT:true,gVA:true,gCesta:true,gIMR:true,...memC};
            const grupos=[
                ['Identificação',[['numero','Número da CI','ex.: 561'],['ano','Ano'],['destinatario','Linha do destinatário'],['vocativo','Vocativo']]],
                ['Contrato e alteração',[['contrato','Contrato'],['empresa','Empresa (razão social)'],['nomeCurto','Nome curto (arquivo)'],['alteracao','Alteração (no assunto)','ex.: Repactuação e Revisão Contratual'],['alteracaoCorpo','Alteração (no texto: "autorizou …")','ex.: a repactuação e revisão']]],
                ['PROAD da repactuação (decisão, parecer e termo aditivo)',[['proadsOrigem','PROAD(s) da repactuação','ex.: 00000/2026 — mais de um: separe por vírgula'],['decisoes','Decisão da Diretora-Geral (doc. PROAD)','ex.: 00000-2026-00'],['pareceres','Parecer jurídico (doc. PROAD)','ex.: 00000-2026-00']]],
                ['Apuração',[['periodo','Período','dd/mm/aaaa a dd/mm/aaaa'],['demonstrativo','Demonstrativo (número)','ex.: 000/2026'],['valor','Valor total (R$)'],['correspondencia','Correspondência eletrônica (número)','ex.: 000/2026'],
                    ['gVT','Glosa de vale-transporte','','check'],['gVA','Glosa de vale-alimentação','','check'],['gCesta','Glosa de cesta básica','','check'],['gIMR','Glosa do IMR','','check'],
                    ['extra','Frase a acrescentar no fim do parágrafo das planilhas (opcional)','ex.: Ressalta-se que a documentação da cesta básica…',2]]],
            ];
            const termos=[...(ident.__termos||s.__termos||[]),{ordinal:'',numero:'',doc:''}];
            const docs=[['planilhas','Planilhas Demonstrativas da Memória de Cálculo'],['demonstrativo','Demonstrativo de cálculo'],['correspondencia','Correspondência eletrônica']];
            const opcoes='<option value="">— escolha —</option>'+fontesAtuais().map(d=>'<option value="'+d.seq+'">'+d.seq+' — '+esc(d.nome).slice(0,120)+'</option>').join('')+'<option value="outro">Outro PROAD / digitar referência</option>';
            area.innerHTML=grupos.map(([t,cs])=>'<h3>'+esc(t)+'</h3><div class="g">'+cs.map(campo).join('')+'</div>').join('')+
                '<h3>Termos aditivos citados</h3><div class="g" style="grid-template-columns:110px 170px 1fr">'+
                '<span class="f">Ordinal</span><span class="f">Número</span><span class="f">Documento (doc. PROAD)</span>'+
                termos.map((t,i)=>['ordinal','numero','doc'].map(k=>'<input data-ta="'+i+'" data-tk="'+k+'" value="'+esc(t[k]||'')+'" placeholder="'+(k==='ordinal'?'ex.: 6º':k==='numero'?'ex.: 00000/2026':'ex.: 00000-2026-00')+'"'+(t[k]&&f.termos?' class="sug"':'')+'>').join('')).join('')+
                (f.termos?'<span class="f" style="grid-column:1/-1">sugerido: '+esc(f.termos)+'</span>':'')+'</div>'+
                '<h3>Documentos deste PROAD</h3><div class="g">'+docs.map(([id,t])=>'<label class="l">'+esc(t)+'<select data-doc="'+id+'">'+opcoes+'</select><input data-docout="'+id+'" placeholder="ex.: 00000-2026-00" hidden></label>').join('')+'</div>'+
                '<h3>Assinatura</h3><div class="g">'+campo(['signatario','Nome'])+campo(['cargo','Cargo'])+'</div>';
            area.querySelectorAll('[data-c]').forEach(e=>{
                const id=e.dataset.c,memoria=salvo['retroativa:'+id];
                const v=Object.hasOwn(ident,id)?ident[id]:Object.hasOwn(s,id)?s[id]:Object.hasOwn(memC,id)?memC[id]:(memoria??padrao[id]);
                if(v==null)return;
                if(e.type==='checkbox')e.checked=!!v;else e.value=v;
                if(f[id]){e.classList.add('sug');area.querySelector('[data-f="'+id+'"]').textContent='sugerido: '+f[id];}
            });
            area.querySelectorAll('[data-doc]').forEach(e=>{
                const id=e.dataset.doc,outro=area.querySelector('[data-docout="'+id+'"]');
                if(s['doc_'+id])e.value=s['doc_'+id];
                outro.hidden=e.value!=='outro';
                e.addEventListener('change',()=>{outro.hidden=e.value!=='outro';});
            });
            const po=area.querySelector('[data-c="proadsOrigem"]');
            po?.addEventListener('change',()=>{
                const l=[...new Set([...po.value.matchAll(/(\d{1,6})\s*[\/-]\s*(20\d{2})/g)].map(m=>Number(m[1])+'/'+m[2]))];
                origensManuais=l.length?l:null; analisar();
            });
        }
        function desenhar(ident={}) {
            if(sel.value==='retroativa')return desenharRetroativa(ident);
            const modelo=sel.value,m=MODELOS[modelo],s=sug.s,f=sug.fonte, ultimo=Number(salvo['ultimoNumero:'+m.unidade]||0);
            const padrao={numero:ultimo?String(ultimo+1).padStart(3,'0'):'',ano:String(new Date().getFullYear()),
                signatario:'LUCIANA LOPES GONTIJO DE AMORIM',cargo:'Secretária de Liquidação de Despesas',estiloExtenso:'sldc',
                vocativo:modelo==='multa_sldst'?'Senhora Secretária,':'Senhor(a) Secretário(a),',
                destinatario:modelo==='multa_sldst'?'À Secretaria de Gestão de Serviços e Terceirizados (SEGEST)':'',
                objeto:'serviços continuados de limpeza, conservação e apoio operacional',modoCredito:'nenhum',
                retencao:'nenhum',creditoFuturo:'nenhum',garantiaSituacao:'nenhum',
                assunto:(s.assuntoDespacho||s.assuntoDecisao)?assuntoCiMulta(limpar(s.assuntoDespacho||s.assuntoDecisao)+' Conferência do valor e demais informações.'):'',
                motivo:s.assuntoDecisao?motivoDoAssunto(s.assuntoDecisao):'',citarContrato:!!s.doc_contrato};
            const grupos=m.campos.map(([t,cs])=>[t,cs.map(c=>[...c])]);
            grupos.push(['Memória de cálculo',[
                ['percentualDiario','Percentual diário (%)'],['diasAtraso','Dias de atraso'],
                ['calculoDetalhado','Há múltiplas bases ou modalidades de multa','','check'],
                ['memoriaCalculo','Detalhamento das parcelas (um parágrafo por parcela)','',2]]]);
            if(modelo==='multa_sldst')grupos.push(['Retenção administrativa',[
                ['retencao','Retenção','',[]],['notaFiscal','Nota fiscal'],['documentoFiscal','Documento fiscal (NP)']]]);
            grupos.push(['Garantia e informação de crédito',[
                ['garantiaSituacao','Garantia de execução','',[['nenhum','Não informado / não mencionar'],['ha','Há previsão ou referência documental'],['nao','Não há garantia contratual']]],
                ['garantiaDescricao','Descrição da garantia e sua fonte','',2],
                ...(modelo==='multa_sldst'?[['creditoFuturo','Crédito futuro','',[]]]:[]),
                ['informacaoCredito','Informação sobre o crédito e sua fonte','',2],
                ['consideracoes','Observações e esclarecimento de diferenças','',2]
            ]]);
            const docs=[...m.docs,['proposicao','Proposição da unidade (se houver)'],['garantia','Documento da garantia (se houver)'],['credito','Informação de crédito (se houver)']];
            const opcoes='<option value="">— escolha —</option>'+fontesAtuais().map(d=>'<option value="'+d.seq+'">'+d.seq+' — '+esc(d.nome).slice(0,120)+'</option>').join('')+'<option value="outro">Outro PROAD / digitar referência</option>';
            area.innerHTML=grupos.map(([t,cs])=>'<h3>'+esc(t)+'</h3><div class="g">'+cs.map(campo).join('')+'</div>').join('')+
                '<h3>Documentos citados</h3><div class="g">'+docs.map(([id,t,pag])=>'<label class="l">'+esc(t)+'<select data-doc="'+id+'">'+opcoes+'</select><input data-docout="'+id+'" placeholder="ex.: 00000-2026-00" hidden>'+
                (pag?'<input data-docpag="'+id+'" placeholder="páginas do termo">':'')+'</label>').join('')+'</div><h3>Assinatura</h3><div class="g">'+campo(['signatario','Nome'])+campo(['cargo','Cargo'])+'</div>';
            area.querySelectorAll('[data-c]').forEach(e=>{
                const id=e.dataset.c, memoria=salvo[modelo+':'+id];
                const v=Object.hasOwn(ident,id)?ident[id]:Object.hasOwn(s,id)?s[id]:(memoria??padrao[id]);
                if(v==null)return;
                if(e.type==='checkbox')e.checked=!!v;else e.value=v;
                if(f[id]){e.classList.add('sug');area.querySelector('[data-f="'+id+'"]').textContent='sugerido: '+f[id];}
            });
            area.querySelectorAll('[data-doc]').forEach(e=>{
                const id=e.dataset.doc, outro=area.querySelector('[data-docout="'+id+'"]'),ref=s.__refs?.[id];
                if(s['doc_'+id]) e.value=s['doc_'+id];
                else if(ref){e.value='outro';outro.value=ref.texto;}
                outro.hidden=e.value!=='outro';
                e.addEventListener('change',()=>{outro.hidden=e.value!=='outro';});
                const pag=area.querySelector('[data-docpag="'+id+'"]');if(pag&&s['pag_'+id])pag.value=s['pag_'+id];
            });
        }
        const ocupadoUI=v=>{ocupado=v;caixa.querySelectorAll('button').forEach(b=>{if(b.dataset.acao!=='fechar')b.disabled=v;});};
        async function analisar(usarSelecao=false) {
            if(ocupado)return;
            const identidade=guardarIdentificacao(),selecionados={};
            if(usarSelecao)area.querySelectorAll('[data-doc]').forEach(e=>{if(/^\d+$/.test(e.value))selecionados[e.dataset.doc]=Number(e.value);});
            ocupadoUI(true);msg.textContent='';ultimoErro=null;
            const atual={...p,limite:Number.isFinite(limite)?limite:null,docs:fontesAtuais()};
            cls=classificar(atual.docs);
            if(cls.tipo&&!modeloEscolhido)sel.value=cls.tipo;
            if(sel.value==='retroativa'&&cls.tipo!=='retroativa')cls={tipo:'retroativa',motivo:'',k:Retroativa.chaves(atual.docs)};
            else if(sel.value!=='retroativa'&&cls.tipo==='retroativa')cls={tipo:sel.value,motivo:'',k:documentosChave(atual.docs)};
            if(sel.value==='retroativa')atual.origensInformadas=origensManuais||[];
            confirmarFaltas='';
            for(const [k,n]of Object.entries(selecionados))if(Object.hasOwn(cls.k,k))cls.k[k]=atual.docs.find(d=>d.seq===n);
            informarLeitura=(d,n,total)=>{estado.textContent='Lendo doc. '+d.seq+': '+n+'/'+total+' páginas ('+Math.round(n/total*100)+'%).';};
            try{
                sug=await sugerir(atual,cls.k);
                desenhar(identidade);
                const chaves=(sel.value==='retroativa'?[['demonstrativo','demonstrativo'],['planilhas','planilhas'],['correspondencia','correspondência']]:[['decisao','decisao'],['despacho','despacho'],['demonstrativo','demonstrativo']]).map(([k,r])=>r+': '+(cls.k[k]?'doc. '+cls.k[k].seq:'não encontrado'));
                if(sel.value==='retroativa')chaves.push('PROAD da repactuação: '+(sug.s.proadsOrigem||'não encontrado'));
                estado.textContent=(Number.isFinite(limite)?'Análise até o doc. '+limite+'. ':'Análise de todos os documentos. ')+chaves.join(' · ')+'.';
                const ultimos=p.docs.filter(d=>MultasCI.ehDespacho(d)&&MultasCI.ehRecolhimento(d));
                if(ultimos.length)estado.textContent+='\nHá também despacho de recolhimento no processo. O modelo selecionado trata a etapa de cálculo e conferência.';
                const faltas=[...(sug.s.__pendencias||[])];
                for(const n of sug.s.__documentosFonte||[])if(leituras[n]&&(!leituras[n].ok||leituras[n].aviso))faltas.push('Doc. '+n+': '+(leituras[n].erro||leituras[n].aviso));
                caixa.querySelector('[data-pendencias]').textContent=faltas.length?'Pontos para conferir:\n• '+[...new Set(faltas)].join('\n• '):'Leitura concluída. Confira os campos e a prévia antes de baixar.';
            }catch(e){ultimoErro={etapa:'ler documentos',mensagem:e.message};estado.textContent='Falha na leitura: '+e.message;}
            finally{informarLeitura=()=>{};ocupadoUI(false);}
        }
        function valoresRetroativa(){
            const v={...sug.s,proadNum:p.num,proadAno:p.ano,unidade:MODELOS.retroativa.unidade};
            area.querySelectorAll('[data-c]').forEach(e=>{v[e.dataset.c]=e.type==='checkbox'?e.checked:e.value.trim();});
            const refs={__destacarFaltas:true},links=sug.s.__links||{};
            const refDe=txt=>{const m=String(txt||'').match(/(\d{1,6})\s*[-\/]\s*(20\d{2})\s*-\s*(\d+)/);if(!m)return null;const t=Number(m[1])+'-'+m[2]+'-'+Number(m[3]);return{texto:t,url:links[t]||''};};
            const lista=(txt,pre)=>String(txt||'').split(/[,;]|\s+e\s+/).map(refDe).filter(Boolean).map((r,i)=>{refs[pre+i]=r;return pre+i;});
            v.decRefs=lista(v.decisoes,'dec');v.parRefs=lista(v.pareceres,'par');
            const linhas={};area.querySelectorAll('[data-ta]').forEach(e=>{(linhas[e.dataset.ta]||={})[e.dataset.tk]=e.value.trim();});
            v.termos=Object.entries(linhas).map(([i,t])=>{const r=refDe(t.doc);if(r)refs['ta'+i]=r;return{ordinal:String(t.ordinal||'').replace(/^(\d{1,2})\s*[ºo°]?$/,'$1º'),numero:t.numero||'',chave:r?'ta'+i:'',doc:t.doc||''};}).filter(t=>t.ordinal||t.numero||t.chave);
            v.__termos=v.termos.map(t=>({ordinal:t.ordinal,numero:t.numero,doc:t.doc}));
            area.querySelectorAll('[data-doc]').forEach(e=>{
                const id=e.dataset.doc;
                if(e.value==='outro'){const r=refDe(area.querySelector('[data-docout="'+id+'"]').value);if(r)refs[id]=r;}
                else{const d=fontesAtuais().find(x=>String(x.seq)===e.value);if(d)refs[id]={texto:p.num+'-'+p.ano+'-'+d.seq,url:d.url};}
            });
            return{modelo:'retroativa',v,refs};
        }
        function valores(){
            if(sel.value==='retroativa')return valoresRetroativa();
            const modelo=sel.value,v={...sug.s,proadNum:p.num,proadAno:p.ano,unidade:MODELOS[modelo].unidade};
            area.querySelectorAll('[data-c]').forEach(e=>{v[e.dataset.c]=e.type==='checkbox'?e.checked:e.value.trim();});
            const refs={};
            area.querySelectorAll('[data-doc]').forEach(e=>{
                const id=e.dataset.doc,paginas=area.querySelector('[data-docpag="'+id+'"]')?.value.trim()||'';
                if(e.value==='outro'){const texto=area.querySelector('[data-docout="'+id+'"]').value.trim();if(texto)refs[id]={texto,url:'',paginas};}
                else{const d=fontesAtuais().find(x=>String(x.seq)===e.value);if(d)refs[id]={texto:p.num+'-'+p.ano+'-'+d.seq,url:d.url,paginas};}
            });
            v.docCreditoInformado=!!refs.credito;
            v.docGarantiaInformado=!!refs.garantia;
            return{modelo,v,refs};
        }
        function atualizarPendencias(){
            const {v}=valores();
            const lista=(sug.s.__pendencias||[]).filter(t=>{
                if(t.startsWith('Informar a situação da retenção'))return !v.retencao||v.retencao==='nenhum';
                if(t.startsWith('Informar se existe garantia'))return !v.garantiaSituacao||v.garantiaSituacao==='nenhum';
                if(t.startsWith('Informar a previsão de crédito'))return (!v.creditoFuturo||v.creditoFuturo==='nenhum')&&v.modoCredito!=='credito'&&v.modoCredito!=='retificacao';
                if(t.startsWith('Informar a nota fiscal'))return v.retencao==='glosa'&&!v.notaFiscal&&!v.documentoFiscal;
                return true;
            });
            caixa.querySelector('[data-pendencias]').textContent=lista.length?'Pontos para conferir:\n• '+lista.join('\n• '):'Confira os campos e a prévia antes de baixar.';
        }
        area.addEventListener('input',atualizarPendencias);
        area.addEventListener('change',atualizarPendencias);
        function previa(){
            const {modelo,v,refs}=valores(),ci=MODELOS[modelo].texto(v);
            return ['COMUNICAÇÃO INTERNA N. '+ci.numero,'',ci.destinatario,'','Assunto: '+ci.assunto,'','PROAD: '+ci.proad,'',ci.vocativo,'',...ci.corpo.map(t=>textoPlano(t,refs)),'','Atenciosamente,','','Belo Horizonte, data da assinatura eletrônica.','',ci.signatario,ci.cargo].join('\n');
        }
        sel.addEventListener('change',()=>{const antes=cls?.tipo;modeloEscolhido=true;if(sel.value==='retroativa'||antes==='retroativa')analisar();else desenhar(guardarIdentificacao());});
        caixa.querySelector('[data-limite]').addEventListener('change',e=>{limite=e.target.value===''?Infinity:Number(e.target.value);analisar();});
        caixa.addEventListener('click',async ev=>{
            const acao=ev.target?.dataset?.acao;if(!acao)return;
            if(acao==='fechar'){caixa.style.display='none';return;}
            if(ocupado)return;
            msg.textContent='';
            if(acao==='reler'){await analisar(true);return;}
            const {modelo,v,refs}=valores();
            if(acao==='previa'){const pv=caixa.querySelector('[data-prev]');pv.textContent=previa();pv.hidden=false;return;}
            if(acao==='diagnostico'){
                const diag={versao:VERSAO,proad:p.num+'/'+p.ano,geradoEm:new Date().toISOString(),limite:Number.isFinite(limite)?limite:null,modelo,
                    chaves:Object.fromEntries(Object.entries(cls?.k||{}).map(([k,d])=>[k,d?{seq:d.seq,nome:d.nome}:null])),
                    documentos:p.docs.map(d=>({seq:d.seq,nome:d.nome,data:d.data})),leituras,campos:v,documentosCitados:refs,
                    sugestoes:sug.s,fontes:sug.fonte,fontesCampos:Object.fromEntries(Object.entries(v).filter(([k,x])=>!k.startsWith('__')&&x!==null&&typeof x!=='object').map(([k,x])=>[k,Object.hasOwn(sug.s,k)&&sug.s[k]===x?(sug.fonte[k]||'sugestão do robô'):'preenchimento do formulário'])),ultimoErro,errosPreenchimento:modelo==='retroativa'?Retroativa.validar(v,refs):MultasCI.validar(v,refs,modelo)};
                baixar(new Blob([JSON.stringify(diag,null,2)],{type:'application/json'}),'diagnostico_gerador_CI_PROAD_'+p.num+'-'+p.ano+'.json');return;
            }
            if(acao!=='gerar')return;
            const faltas=modelo==='retroativa'?Retroativa.validar(v,refs):MultasCI.validar(v,refs,modelo);
            if(faltas.length&&!(modelo==='retroativa'&&confirmarFaltas===JSON.stringify(faltas))){
                msg.textContent='Confira antes de gerar:\n• '+faltas.join('\n• ')+(modelo==='retroativa'?'\n\nPara gerar assim mesmo (o que falta sai em amarelo no Word), clique de novo em "Baixar CI em Word".':'');
                if(modelo==='retroativa')confirmarFaltas=JSON.stringify(faltas);
                return;
            }
            ocupadoUI(true);
            try{
                const ci=MODELOS[modelo].texto(v),blob=await gerarDocx(ci,refs);
                baixar(blob,ci.arquivo);
                const url=URL.createObjectURL(blob);setTimeout(()=>URL.revokeObjectURL(url),600000);
                msg.style.color='#11664f';msg.innerHTML='Word gerado. <a href="'+esc(url)+'" download="'+esc(ci.arquivo.replace(/[\\/:*?"<>|]/g,'-'))+'">Clique aqui se o download não começou.</a>';
                const lembrar={...salvo};
                for(const k of ['destinatario','vocativo','signatario','cargo','estiloExtenso','baseDescricao'])if(v[k]!=null)lembrar[modelo+':'+k]=v[k];
                if(Number(v.numero))lembrar['ultimoNumero:'+v.unidade]=Math.max(Number(v.numero),Number(lembrar['ultimoNumero:'+v.unidade]||0));
                GM_setValue('ci_ultimos',JSON.stringify(lembrar));
                if(v.contrato){let mem={};try{mem=JSON.parse(GM_getValue('ci_contratos','{}'));}catch{}mem[v.contrato]={...(mem[v.contrato]||{}),...Object.fromEntries(['taOrdinal','taCodigo','taData','objeto','empresaCurta'].filter(k=>v[k]).map(k=>[k,v[k]]))};
                    if(modelo==='retroativa')mem[v.contrato].retroativa=Object.fromEntries(['gVT','gVA','gCesta','gIMR','nomeCurto','alteracao','alteracaoCorpo'].map(k=>[k,v[k]]));GM_setValue('ci_contratos',JSON.stringify(mem));}
                ultimoErro=null;
            }catch(e){ultimoErro={etapa:'gerar Word',mensagem:e.message};msg.textContent='Não foi possível gerar: '+e.message+'. Baixe o diagnóstico.';}
            finally{ocupadoUI(false);}
        });
        await analisar();
    }

    // Botão no canto inferior esquerdo da ficha do PROAD.
    function botao() {
        if ($('#sigeo-ci-botao')) return;
        const b = document.createElement('button');
        b.id = 'sigeo-ci-botao'; b.textContent = 'Gerar CI'; b.title = 'Gerar Comunicação Interna em Word (SIGEO)';
        b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483645;background:#0b6b5d;color:#fff;border:0;border-radius:22px;padding:10px 16px;font:600 13px Segoe UI,Arial,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.25);cursor:pointer';
        b.onclick = abrirFormulario;
        document.body.appendChild(b);
    }
    if (NO_PROAD && window.top === window.self && /fichadoprocesso\.xhtml/i.test(location.pathname)) (document.body ? botao() : addEventListener('DOMContentLoaded', botao));

    // ---------- Ponte para o robô Dif Repac (página do GitHub) ----------
    // A página pede por postMessage; o script lê o PROAD com o login do navegador e devolve só o que a CI precisa.
    const numeroProad = t => { const m = String(t ?? '').replace(/(\d)\.(\d{3})/g, '$1$2').match(/(?<![\d/])(\d{1,6})\s*[/-]\s*((?:19|20)\d{2})(?![\d/])/); return m ? Number(m[1]) + '/' + m[2] : ''; };
    async function apuracaoParaDifRepac(numero, origens, demonstrativo, extra = {}) {
        numero = numeroProad(numero);
        if (!numero) throw new Error('número do PROAD inválido');
        const [n, a] = numero.split('/');
        const ficha = await ListaProad.lerFicha(numero), lista = await ListaProad.listarDocumentos(ficha);
        const docs = lista.docs.filter(d => /^\d+$/.test(String(d.numero))).map(d => ({ seq: Number(d.numero), nome: limpar(String(d.descricao || '').replace(/^DOCUMENTO\s*-\s*/i, '')), url: ORIGEM_PROAD + '/proad/pages/exibirarquivo?idArquivo=' + d.idArquivo, data: String(d.data || '').slice(0, 10) })).sort((x, y) => x.seq - y.seq);
        const p = { num: String(Number(n)), ano: a, docs, origensInformadas: (origens || []).map(numeroProad).filter(Boolean), demonstrativoEsperado: /^\d/.test(String(demonstrativo || '')) ? String(demonstrativo) : '',
            contrato: extra.contrato || '', ordinaisEsperados: extra.ordinais || [], fonteOrigens: extra.fonteOrigens || 'informado' };
        const k = Retroativa.chaves(docs), { s, fonte } = await Retroativa.sugerir(p, k), links = s.__links || {};
        const ref = d => d ? { texto: p.num + '-' + a + '-' + d.seq, url: d.url, nome: d.nome } : null;
        const refs = t => String(t || '').split(/,\s*/).filter(Boolean).map(x => ({ texto: x, url: links[x] || '' }));
        return {
            proad: numero, documentos: docs.length,
            demonstrativo: k.demonstrativo ? { ...ref(k.demonstrativo), numero: s.demonstrativo || '', valor: s.valor || '', periodo: s.periodo || '', contrato: s.contrato || '' } : null,
            planilhas: ref(k.planilhas), correspondencia: k.correspondencia ? { ...ref(k.correspondencia), numero: s.correspondencia || '' } : null,
            ciPosterior: k.ciAnterior ? ref(k.ciAnterior) : null, proadsOrigem: s.proadsOrigem || '',
            decisoes: refs(s.decisoes), pareceres: refs(s.pareceres),
            termos: (s.__termos || []).map(t => ({ ordinal: t.ordinal, numero: t.numero, doc: { texto: t.doc, url: links[t.doc] || '' } })),
            empresa: fonte.empresa === 'decisão' ? s.empresa : '', alteracao: s.alteracao || '', alteracaoCorpo: s.alteracaoCorpo || '',
            pendencias: (s.__pendencias || []).filter(x => !/^N[aã]o achei (o DEMONSTRATIVO|as Planilhas|a CORRESPOND)|^J[aá] h[aá] uma CI da SELD/.test(x)),
        };
    }
    // ---------- Ponte para o Sistema Planilha de Custos: PROADs que a pessoa está tratando e texto dos documentos ----------
    // Só lê. Uma página de lista, e depois a ficha de cada PROAD da lista (no máximo 30), com pausa entre eles.
    const pausaPonte = ms => new Promise(r => setTimeout(r, ms));
    const docsDaFicha = new Map();   // PROAD -> documentos (para a leitura dos textos não pedir a ficha de novo)
    async function documentosDoProad(proad) {
        if (docsDaFicha.has(proad)) return docsDaFicha.get(proad);
        const ficha = await ListaProad.lerFicha(proad), lista = await ListaProad.listarDocumentos(ficha);
        const docs = lista.docs.filter(d => /^\d+$/.test(String(d.numero))).map(d => ({ seq: Number(d.numero), nome: limpar(String(d.descricao || '').replace(/^DOCUMENTO\s*-\s*/i, '')), idArquivo: d.idArquivo, data: d.data || d.juntada || '' }));
        docsDaFicha.set(proad, docs);
        return docs;
    }
    async function proadsTratando(m, progresso) {
        const paginas = [['estoutratando.xhtml', 'eu']].concat(m.areas ? [['minhasareastratando.xhtml', 'areas']] : []);
        const linhas = [];
        for (const [pagina, quem] of paginas) {
            progresso(quem === 'eu' ? 'Lendo a lista "Estou tratando"' : 'Lendo a lista "Alguém de minhas áreas tratando"');
            const r = await ListaProad.listaTratando(pagina);
            for (const l of r.linhas) if (!linhas.some(x => x.proad === l.proad)) linhas.push({ ...l, quem });
            await pausaPonte(400);
        }
        const max = Math.min(linhas.length, Math.max(1, Math.min(+m.max || 30, 30)));
        for (let i = 0; i < max; i++) {
            const l = linhas[i];
            progresso(`Lendo a lista de documentos do PROAD ${l.proad} (${i + 1} de ${max})`);
            try { l.docs = (await documentosDoProad(l.proad)).map(d => ({ seq: d.seq, nome: d.nome, data: d.data })); }
            catch (e) { if (e && e.name === 'ErroSessao') throw e; l.erro = e.message || String(e); }
            await pausaPonte(400);
        }
        return { linhas, lidos: max };
    }
    async function textoDoArquivo(d, maxPaginas) {
        const r = await pedirHttp(`${ORIGEM_PROAD}/proad/pages/exibirarquivo?idArquivo=${d.idArquivo}`, {});
        if (!r.ok) throw new Error(`o PROAD respondeu HTTP ${r.status}`);
        const bytes = new Uint8Array(r.buf), inicio = String.fromCharCode(...bytes.slice(0, 1024));
        if (!inicio.includes('%PDF-')) { if (/login|senha|sess/i.test(inicio)) throw new ErroSessao(); return { texto: '', aviso: 'não é PDF' }; }
        if (!window.pdfjsLib) throw new Error('o pdf.js não carregou (biblioteca @require)');
        const pdf = await pdfjsLib.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
        const partes = [];
        for (let i = 1; i <= Math.min(pdf.numPages, maxPaginas); i++) partes.push(montarLinhas((await (await pdf.getPage(i)).getTextContent()).items));
        const texto = partes.join('\n\f\n');   // quebra de página marcada, para citar a página certa
        return { texto, paginas: pdf.numPages, ...(texto.replace(/\s/g, '').length < 40 ? { aviso: 'PDF sem texto (digitalizado)' } : {}) };
    }
    async function textosDoProad(m, progresso) {
        const proad = numeroProad(m.proad); if (!proad) throw new Error('número do PROAD inválido');
        const pedidos = (m.seqs || []).map(Number).slice(0, 12), out = [];
        if (!pedidos.length) docsDaFicha.delete(proad);   // pedido só da lista: lê a ficha de novo, para trazer o que acabou de ser juntado
        const docs = await documentosDoProad(proad);
        for (const [i, seq] of pedidos.entries()) {
            const d = docs.find(x => x.seq === seq); if (!d) continue;
            progresso(`Lendo o doc. ${seq} do PROAD ${proad} (${i + 1} de ${pedidos.length})`);
            try { out.push({ seq, nome: d.nome, ...(await textoDoArquivo(d, Math.min(+m.maxPaginas || 60, 120))) }); }
            catch (e) { if (e && e.name === 'ErroSessao') throw e; out.push({ seq, nome: d.nome, texto: '', erro: e.message || String(e) }); }
            await pausaPonte(350);
        }
        return { proad, lista: docs.map(d => ({ seq: d.seq, nome: d.nome, data: d.data, url: `${ORIGEM_PROAD}/proad/pages/exibirarquivo?idArquivo=${d.idArquivo}` })), docs: out };
    }
    if (!NO_PROAD) {
        const CANAL = 'sigeo-proad', alvo = location.origin === 'null' ? '*' : location.origin;
        const responder = m => window.postMessage(JSON.stringify({ canal: CANAL, de: 'tampermonkey', ...m }), alvo);
        let ocupadoPonte = false;
        window.addEventListener('message', async ev => {
            let m; try { m = typeof ev.data === 'string' ? JSON.parse(ev.data) : null; } catch (_) { return; }
            if (!m || m.canal !== CANAL || m.de !== 'pagina') return;
            if (m.tipo === 'ping') { responder({ tipo: 'pronto', versao: VERSAO, recursos: ['apuracao', 'tratando', 'textos'] }); return; }
            if (m.tipo === 'tratando' || m.tipo === 'textos') {
                if (ocupadoPonte) { responder({ tipo: 'resposta', id: m.id, ok: false, erro: 'já há uma busca em andamento' }); return; }
                ocupadoPonte = true;
                const progresso = texto => responder({ tipo: 'progresso', id: m.id, texto });
                try { responder({ tipo: 'resposta', id: m.id, ok: true, dados: m.tipo === 'tratando' ? await proadsTratando(m, progresso) : await textosDoProad(m, progresso) }); }
                catch (e) { responder({ tipo: 'resposta', id: m.id, ok: false, erro: e && e.name === 'ErroSessao' ? 'o PROAD pediu login: entre no PROAD em outra aba e tente de novo' : (e.message || String(e)) }); }
                finally { ocupadoPonte = false; }
                return;
            }
            if (m.tipo !== 'apuracao') return;
            if (ocupadoPonte) { responder({ tipo: 'resposta', id: m.id, ok: false, erro: 'já há uma busca em andamento' }); return; }
            ocupadoPonte = true;
            informarLeitura = (d, i, total) => responder({ tipo: 'progresso', id: m.id, texto: 'Lendo doc. ' + d.seq + ' (' + i + '/' + total + ' páginas)' });
            try { responder({ tipo: 'resposta', id: m.id, ok: true, dados: await apuracaoParaDifRepac(m.proad, m.origens, m.demonstrativo, { contrato: m.contrato, ordinais: m.ordinais, fonteOrigens: m.fonteOrigens }) }); }
            catch (e) { responder({ tipo: 'resposta', id: m.id, ok: false, erro: e && e.name === 'ErroSessao' ? 'o PROAD pediu login: entre no PROAD em outra aba e tente de novo' : (e.message || String(e)) }); }
            finally { informarLeitura = () => {}; ocupadoPonte = false; }
        });
        responder({ tipo: 'pronto', versao: VERSAO, recursos: ['apuracao', 'tratando', 'textos'] });
    }
    if (window.__CI_TESTE__) window.__ciTeste = { apuracaoParaDifRepac, Retroativa, textoPlano, extenso, textoMulta, textoMultaSldc, gerarDocx, dadosDoProad, corpoXml, classificar, sugerir, documentosChave, motivoDoAssunto, MultasCI, MODELOS, paragrafosFinanceiros, assuntoCiMulta, abrirFormulario, leituras, lerDocumento: (...args) => lerTexto(...args), definirProad: f => { dadosDoProad = f; }, definirLeitor: f => { lerTexto = f; } };
})();
