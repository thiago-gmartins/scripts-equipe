// ==UserScript==
// @name         SIGEO - Coletor de PROAD
// @namespace    http://tampermonkey.net/
// @version      1.1.0
// @updateURL    https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/SIGEO-Coletor-PROAD.user.js
// @downloadURL  https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/SIGEO-Coletor-PROAD.user.js
// @description  v1.1.0: baixa num ZIP tudo de qualquer PROAD: os documentos originais, o texto de cada PDF, planilha e Word, as abas Ficha do Processo, Participantes, Histórico de Eventos e Alterações e um índice. Coleta um PROAD pelo número ou uma lista, com fila que continua depois de recarregar a página. Só lê: não altera, assina nem junta nada no PROAD. Atualiza sozinho pelo GitHub e convive com o Conta Vinculada e o Terceirizados.
// @match        https://proad.trt3.jus.br/*
// @noframes
// @run-at       document-idle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
// ==/UserScript==

/* =========================================================================================
 * Coletor de PROAD (TRT3)
 *
 * Robô só de coleta, separado do Robô Conta Vinculada. Roda nas páginas do PROAD, onde as
 * requisições são da mesma origem e usam a sessão já aberta (o mesmo caminho do Robô
 * Terceirizados e do Robô Conta Vinculada). Prefixo "cp-" nos ids e nas chaves guardadas;
 * painel e ícone em Shadow DOM, então nada aqui interfere no PROAD nem nos outros robôs.
 *
 * Partes:  1. Configuração   2. Utilidades   3. PROAD   4. Arquivos e texto   5. ZIP
 *          6. Listas de PROADs   7. Coleta   8. Painel   9. Ativação
 * ========================================================================================= */
(function () {
    'use strict';
    if (window !== window.top) return;

    const VERSAO = '1.1.0';
    const NOME = 'Coletor de PROAD';
    const LOG = '[Coletor PROAD]';

    /* =====================================================================================
     * 1. CONFIGURAÇÃO
     * ===================================================================================== */
    const CONFIG = {
        palavras: ['coletor'],                     // digitada fora dos campos, abre o painel
        hashAbrir: 'coletor-proad',                // ...#coletor-proad na URL abre o painel ao carregar
        pausaEntreArquivosMs: 350,                 // gentileza com o servidor do PROAD
        pausaEntreProadsMs: 1500,
        pausaEntreAbasMs: 300,
        tempoFichaMs: 45000,
        tempoArquivoMs: 180000,
        tempoTextoMs: 120000,
        maxPaginasTexto: 600,
        linhasPorPedido: 2000,                     // paginação: pede a tabela inteira de uma vez
        limiteParteBytes: 400 * 1024 * 1024,       // acima disso o ZIP do PROAD sai em partes
        chaveOpcoes: 'cp_opcoes_v1',
        chaveIcone: 'cp_icone_v1',
        chaveLista: 'cp_lista_v1',
        chaveLote: 'cp_lote_v1',
    };

    if (typeof pdfjsLib !== 'undefined') {
        // Mesma versão do @require; sem isso o getDocument() falha (visto no robô Terceirizados).
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    /* =====================================================================================
     * 2. UTILIDADES
     * ===================================================================================== */
    const esperar = (ms) => new Promise(r => setTimeout(r, ms));
    const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Caracteres de uso privado são ícones de fonte (ex.:  no PROAD), não texto.
    const limparTexto = (s) => String(s ?? '').replace(/[\uE000-\uF8FF]/g, ' ').replace(/[\s\u00a0]+/g, ' ').trim();
    const normalizar = (s) => limparTexto(semAcento(s)).toLowerCase();
    const dois = (n) => String(n).padStart(2, '0');
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    function carimbo(d = new Date()) {
        return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}_${dois(d.getHours())}${dois(d.getMinutes())}`;
    }
    function dataHoraBr(d = new Date()) {
        return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
    }
    const ehData = (v) => Object.prototype.toString.call(v) === '[object Date]' && !Number.isNaN(v.getTime());
    function dataIso(d) {
        return ehData(d) ? `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}` : '';
    }
    function formatarBytes(n) {
        if (n == null || !Number.isFinite(n)) return '';
        if (n < 1024) return `${n} B`;
        if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
        return `${(n / 1048576).toFixed(1).replace('.', ',')} MB`;
    }
    // Nome de arquivo válido no Windows, sem caracteres proibidos nem ponto/espaço no fim.
    function nomeSeguro(s, max = 100) {
        let t = limparTexto(String(s ?? '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' '));
        if (t.length > max) t = t.slice(0, max).trim();
        return t.replace(/[.\s]+$/, '') || 'sem descricao';
    }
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
    const paraCsv = (linhas) => '﻿' + linhas.map(l => l.map(csvCampo).join(';')).join('\r\n');

    // "12345/2026", "12345-2026", "PROAD n. 12345 / 2026" -> "12345/2026". Datas (19/08/2026) não casam.
    function lerNumeroProad(texto) {
        const m = String(texto ?? '').match(/(?<![\d/])(\d{1,6})\s*[/-]\s*((?:19|20)\d{2})(?![\d/])/);
        return m ? `${Number(m[1])}/${m[2]}` : '';
    }
    function extrairListaProads(texto) {
        const vistos = new Set(), lista = [];
        for (const m of String(texto ?? '').matchAll(/(?<![\d/])(\d{1,6})\s*[/-]\s*(20\d{2})(?![\d/])/g)) {
            const n = `${Number(m[1])}/${m[2]}`;
            if (!vistos.has(n)) { vistos.add(n); lista.push(n); }
        }
        return lista;
    }
    const proadNoArquivo = (n) => String(n).replace('/', '-');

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
    // Texto de um arquivo .txt/.csv: UTF-8 quando válido, senão Windows-1252 (Excel salva assim).
    function textoDeArquivo(buf) {
        try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { return new TextDecoder('windows-1252').decode(buf); }
    }
    function baixarBlob(blob, nome) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = nome; a.style.display = 'none';
        document.body.appendChild(a); a.click(); a.remove();
        // Revogar na hora cancela o download em alguns navegadores.
        setTimeout(() => URL.revokeObjectURL(url), 120000);
    }
    function lerJson(chave, padrao) {
        try { const v = GM_getValue(chave, null); return v ? JSON.parse(v) : padrao; } catch (_) { return padrao; }
    }
    function gravarJson(chave, valor) {
        try { GM_setValue(chave, valor == null ? '' : JSON.stringify(valor)); } catch (e) { console.warn(LOG, `não gravou ${chave}:`, e); }
    }

    class ErroSessao extends Error {
        constructor() { super('O PROAD pediu login: a sessão expirou. Entre de novo no PROAD em outra aba e tente outra vez.'); this.name = 'ErroSessao'; }
    }
    class ErroInterrompido extends Error {
        constructor() { super('Coleta interrompida.'); this.name = 'ErroInterrompido'; }
    }
    const ehParada = (e) => e instanceof ErroSessao || e instanceof ErroInterrompido;

    // Coleta em andamento: "Parar" marca a parada e cancela os pedidos em curso.
    let EXECUCAO = null;
    function novaExecucao() { EXECUCAO = { parar: false, controles: new Set() }; return EXECUCAO; }
    function pararExecucao() {
        if (!EXECUCAO) return;
        EXECUCAO.parar = true;
        for (const c of EXECUCAO.controles) { try { c.abort(); } catch (_) { /* nada */ } }
    }
    function verificarParada() { if (EXECUCAO?.parar) throw new ErroInterrompido(); }

    /* =====================================================================================
     * 3. PROAD — FICHA, LISTA DE DOCUMENTOS, ABAS E ARQUIVOS
     *
     * Caminho validado em produção: GET da ficha (fichadoprocesso.xhtml), linhas tr[data-rk]
     * da lista (o data-rk é o idArquivo), arquivo em /proad/pages/exibirarquivo, troca de aba
     * por POST parcial (componente "selecionarAba") e páginas extras das tabelas pelo
     * paginador do PrimeFaces.
     * ===================================================================================== */
    const CABECALHOS_AJAX = {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Faces-Request': 'partial/ajax',
        'X-Requested-With': 'XMLHttpRequest',
    };

    async function buscar(url, opcoes = {}, rotulo = 'requisição', tempo = CONFIG.tempoFichaMs) {
        const ex = EXECUCAO;
        if (ex?.parar) throw new ErroInterrompido();
        const ehGet = String(opcoes.method || 'GET').toUpperCase() === 'GET';
        const tentativas = ehGet ? 2 : 1; // só leituras podem ser repetidas
        let erro = null;
        for (let t = 1; t <= tentativas; t++) {
            const ctrl = new AbortController();
            ex?.controles.add(ctrl);
            const timer = setTimeout(() => ctrl.abort(), tempo);
            try {
                const r = await fetch(url, { credentials: 'include', ...opcoes, signal: ctrl.signal });
                const buf = await r.arrayBuffer();
                if ([408, 429, 500, 502, 503, 504].includes(r.status) && t < tentativas) { await esperar(2000 * t); continue; }
                return { ok: r.ok, status: r.status, url: r.url, headers: r.headers, buf, texto: () => decodificar(buf, r.headers.get('content-type')) };
            } catch (e) {
                if (ex?.parar) throw new ErroInterrompido();
                erro = e;
                if (t < tentativas) { await esperar(2000 * t); continue; }
            } finally {
                clearTimeout(timer);
                ex?.controles.delete(ctrl);
            }
        }
        throw new Error(erro?.name === 'AbortError'
            ? `${rotulo}: o PROAD não respondeu em ${Math.round(tempo / 1000)} s`
            : `${rotulo}: ${erro?.message || 'falha de comunicação'}`);
    }

    function saiuDoProad(r) {
        try { return !!r.url && new URL(r.url).origin !== location.origin; } catch (_) { return false; }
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
        return `${location.origin}/proad/pages/fichadoprocesso.xhtml?faces-redirect=true&numeroProtocolo=${Number(n)}&numeroAno=${a}${comAba ? '&tab=tabFichaDocumento' : ''}`;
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
            throw new Error(`a ficha do PROAD ${numero} não abriu (confira o número e se você tem acesso a ele)`);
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
        corpo.querySelectorAll('script,style,noscript,template,svg,iframe,object,embed,input,select,button,#cp-host,#cp-icone-host').forEach(n => n.remove());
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
        // O cabeçalho da ficha tem ids próprios; o texto solto pegaria itens do menu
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

    // Tabela paginada? O PrimeFaces escreve "rowCount" e "rows" no script do widget da tabela.
    function configTabela(html, id) {
        if (!id || !html) return null;
        const m = String(html).match(new RegExp(`id\\s*:\\s*["']${escRe(id)}["']`));
        if (!m) return null;
        const trecho = String(html).slice(m.index, m.index + 5000);
        const rc = trecho.match(/rowCount\s*:\s*(\d+)/), rows = trecho.match(/[{,]\s*rows\s*:\s*(\d+)/);
        return { total: rc ? Number(rc[1]) : null, porPagina: rows ? Number(rows[1]) : null };
    }

    function infoPaginacao(html, alvo, raiz) {
        const info = { paginado: false, total: alvo.linhas.length, porPagina: alvo.linhas.length, estimado: false };
        const container = alvo.idTabela ? raiz.querySelector(`[id="${alvo.idTabela.replace(/"/g, '\\"')}"]`) : null;
        const paginador = container?.querySelector('.ui-paginator') || alvo.tabela.parentElement?.querySelector('.ui-paginator');
        const cfg = configTabela(html, alvo.idTabela);
        if (cfg?.total != null) { info.total = cfg.total; info.paginado = info.total > alvo.linhas.length; }
        if (cfg?.porPagina) info.porPagina = cfg.porPagina;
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

    // Uma página de qualquer tabela do PrimeFaces, como o próprio paginador pede.
    async function pedirLinhas(ficha, id, idForm, first, rows, rotulo) {
        const pf = ficha.prefixo, p = new URLSearchParams();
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
        p.set(idForm, idForm);
        p.set(`${pf}.ViewState`, ficha.viewState);
        const xml = await postParcial(ficha, p, rotulo);
        const html = extrairUpdates(xml).join('\n');
        const d = new DOMParser().parseFromString(`<table><tbody>${html}</tbody></table>`, 'text/html');
        return [...d.querySelectorAll('tr')].filter(tr => !tr.closest('thead') && !tr.classList.contains('ui-datatable-empty-message'));
    }

    // Todas as linhas: primeiro pede tudo de uma vez; se o servidor limitar, segue página a página.
    async function linhasCompletas(ficha, id, idForm, total, porPagina, rotulo) {
        const chave = (tr) => tr.getAttribute('data-rk') || (tr.getAttribute('data-ri') != null ? `ri:${tr.getAttribute('data-ri')}` : tr.outerHTML);
        const vistos = new Map();
        for (const tr of await pedirLinhas(ficha, id, idForm, 0, Math.max(total, CONFIG.linhasPorPedido), rotulo)) vistos.set(chave(tr), tr);
        const passo = Math.max(1, porPagina || 10);
        for (let first = 0; vistos.size < total && first < total + passo; first += passo) {
            const pagina = await pedirLinhas(ficha, id, idForm, first, passo, rotulo);
            if (!pagina.length) break;
            let novos = 0;
            for (const tr of pagina) { const k = chave(tr); if (!vistos.has(k)) { vistos.set(k, tr); novos++; } }
            if (!novos && first > 0) break;
            await esperar(200);
        }
        const linhas = [...vistos.values()];
        if (linhas.every(tr => /^\d+$/.test(tr.getAttribute('data-ri') || ''))) linhas.sort((a, b) => Number(a.getAttribute('data-ri')) - Number(b.getAttribute('data-ri')));
        return linhas;
    }

    async function paginarDocumentos(ficha, alvo, mapa, info) {
        if (!alvo.idTabela || !alvo.idForm) throw new Error('não identifiquei a tabela para pedir as outras páginas');
        const trs = await linhasCompletas(ficha, alvo.idTabela, alvo.idForm, info.total, info.porPagina || alvo.linhas.length, 'outra página da lista de documentos');
        return trs.filter(tr => tr.hasAttribute('data-rk')).map(tr => lerLinhaDocumento(tr, mapa)).filter(Boolean);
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
        if (!alvo) {
            return {
                docs: [], total: 0, mapa: {},
                avisos: ['A ficha não trouxe a lista de documentos. Se a visualização por volumes estiver ligada no PROAD (ícone de pasta ao lado de "Documentos"), desligue e colete de novo.'],
            };
        }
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
                if (ehParada(e)) throw e;
                falhou = true;
                avisos.push(`Não consegui pedir as outras páginas da lista (${e.message}).`);
            }
            if (info.estimado && !falhou) total = porId.size;
            if (porId.size < total) avisos.push(`Lista possivelmente incompleta: ${porId.size} de ${total}${info.estimado ? ' (estimado)' : ''} documentos.`);
        }
        const docs = [...porId.values()].sort(ordenarDocs);
        return { docs, total: Math.max(total, docs.length), avisos, mapa };
    }

    // Documentos visíveis na própria tela (reforço quando o PROAD coletado é o que está aberto).
    function documentosDaTela() {
        const alvo = localizarTabelaDocumentos(document);
        if (!alvo) return [];
        const mapa = mapearColunas(alvo.thead);
        return alvo.linhas.map(tr => lerLinhaDocumento(tr, mapa)).filter(Boolean);
    }

    function rotuloDoRadio(doc, input) {
        const id = input.getAttribute('id');
        const label = id ? doc.querySelector(`label[for="${id.replace(/"/g, '\\"')}"]`) : null;
        return limparTexto(label?.textContent || input.closest('label, .ui-button, td, li')?.textContent || '');
    }

    // Troca de aba como o robô Terceirizados faz com a aba Providências.
    async function lerAba(ficha, teste) {
        const comp = ficha.doc.querySelector('[id$="selecionarAba"]');
        if (!comp) return null;
        const idComp = comp.id, idForm = comp.closest('form')?.id;
        const radio = [...comp.querySelectorAll('input[type="radio"]')]
            .find(i => teste(i.getAttribute('value') || '', rotuloDoRadio(ficha.doc, i)));
        if (!radio || !idForm) return null;
        const pf = ficha.prefixo;
        const p = new URLSearchParams();
        p.set(`${pf}.partial.ajax`, 'true');
        p.set(`${pf}.source`, idComp);
        p.set(`${pf}.partial.execute`, '@all');
        p.set(`${pf}.partial.render`, '@all');
        p.set(`${pf}.behavior.event`, 'change');
        p.set(`${pf}.partial.event`, 'change');
        p.set(idComp, radio.getAttribute('value'));
        p.set(idForm, idForm);
        p.set(`${pf}.ViewState`, ficha.viewState);
        const xml = await postParcial(ficha, p, 'troca de aba');
        const html = extrairUpdates(xml).join('\n') || String(xml).replace(/<!\[CDATA\[|\]\]>/g, '');
        return { doc: new DOMParser().parseFromString(html, 'text/html'), html };
    }

    // Abas lidas além da lista de documentos (valores reais no PROAD: tabFichaDetalhe,
    // tabFichaParticipantes, tabFichaHistoricoEventos, tabFichaAlteracoes).
    const ABAS = [
        {
            chave: 'ficha', rotulo: 'Ficha do Processo', arquivo: '00_ficha_do_processo.txt', pagina: 'paginas/aba_ficha_do_processo.html',
            teste: (v, r) => /^tabFichaDetalhe$/i.test(v) || /ficha\s+do\s+processo/i.test(r) || (/processo/i.test(v) && !/documento|particip|hist|altera|providenc|viewer/i.test(v)),
        },
        { chave: 'participantes', rotulo: 'Participantes', arquivo: '00_participantes.txt', pagina: 'paginas/aba_participantes.html', teste: (v, r) => /particip/i.test(v) || /particip/i.test(r) },
        { chave: 'historico', rotulo: 'Histórico de Eventos', arquivo: '00_historico_de_eventos.txt', pagina: 'paginas/aba_historico_de_eventos.html', teste: (v, r) => /hist/i.test(v) || /hist[oó]rico/i.test(r) },
        { chave: 'alteracoes', rotulo: 'Alterações', arquivo: '00_alteracoes.txt', pagina: 'paginas/aba_alteracoes.html', teste: (v, r) => /altera/i.test(v) || /altera[cç]/i.test(r) },
    ];

    // Tabelas paginadas dentro de uma aba (ex.: histórico longo): pede todas as linhas.
    async function expandirTabelas(ficha, d, html, avisos, rotulo) {
        for (const cont of [...d.querySelectorAll('.ui-datatable[id]')]) {
            const cfg = configTabela(html, cont.id);
            if (!cfg?.total) continue;
            const tbody = cont.querySelector('tbody.ui-datatable-data') || cont.querySelector('tbody');
            if (!tbody) continue;
            const atuais = [...tbody.children].filter(tr => tr.tagName === 'TR' && !tr.classList.contains('ui-datatable-empty-message')).length;
            if (cfg.total <= atuais) continue;
            const idForm = cont.closest('form')?.id;
            if (!idForm) { avisos.push(`${rotulo}: uma tabela mostra ${atuais} de ${cfg.total} linhas e não deu para pedir o resto.`); continue; }
            try {
                const trs = await linhasCompletas(ficha, cont.id, idForm, cfg.total, cfg.porPagina || atuais, `${rotulo}: outras páginas`);
                if (trs.length > atuais) tbody.replaceChildren(...trs.map(tr => d.importNode(tr, true)));
                if (Math.max(trs.length, atuais) < cfg.total) avisos.push(`${rotulo}: tabela com ${Math.max(trs.length, atuais)} de ${cfg.total} linhas.`);
            } catch (e) {
                if (ehParada(e)) throw e;
                avisos.push(`${rotulo}: não consegui pedir as outras páginas de uma tabela (${e.message}); ficaram ${atuais} de ${cfg.total} linhas.`);
            }
        }
    }

    async function lerAbas(ficha, avisos, aoProgresso = () => {}) {
        const lidas = [];
        for (const aba of ABAS) {
            verificarParada();
            aoProgresso({ mensagem: `Lendo a aba ${aba.rotulo}…` });
            try {
                const r = await lerAba(ficha, aba.teste);
                if (!r) { avisos.push(`Aba "${aba.rotulo}" não encontrada na ficha.`); continue; }
                await expandirTabelas(ficha, r.doc, r.html, avisos, aba.rotulo);
                lidas.push({ ...aba, texto: `${aba.rotulo} do PROAD ${ficha.numero}\n\n${limparTextoAba(htmlParaTexto(r.doc))}`, html: mascararHtml(r.html) });
            } catch (e) {
                if (ehParada(e)) throw e;
                avisos.push(`Aba "${aba.rotulo}" não lida: ${e.message}`);
            }
            await esperar(CONFIG.pausaEntreAbasMs);
        }
        return lidas;
    }

    function nomeDoContentDisposition(h) {
        if (!h) return '';
        let m = h.match(/filename\*\s*=\s*([^']*)'[^']*'([^;]+)/i);
        if (m) { try { return decodeURIComponent(m[2].trim().replace(/^"|"$/g, '')); } catch (_) { /* segue */ } }
        m = h.match(/filename\s*=\s*"([^"]*)"/i) || h.match(/filename\s*=\s*([^;]+)/i);
        if (!m) return '';
        let n = m[1].trim();
        // Cabeçalho em UTF-8 lido como Latin-1 ("RelaÃ§Ã£o") volta ao normal.
        try { if (/[Â-ô][\u0080-¿]/.test(n)) n = decodeURIComponent(escape(n)); } catch (_) { /* mantém */ }
        return n;
    }

    async function baixarArquivoProad(idArquivo) {
        const r = await buscar(`${location.origin}/proad/pages/exibirarquivo?idArquivo=${encodeURIComponent(idArquivo)}`, {}, `arquivo ${idArquivo}`, CONFIG.tempoArquivoMs);
        if (saiuDoProad(r)) throw new ErroSessao();
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const bytes = new Uint8Array(r.buf);
        if (!bytes.length) throw new Error('o PROAD devolveu um arquivo vazio');
        const ctype = r.headers.get('content-type') || '';
        const nomeOriginal = nomeDoContentDisposition(r.headers.get('content-disposition'));
        if (/text\/html/i.test(ctype) && !nomeOriginal && !latin1(bytes, 1024).includes('%PDF-')) {
            const t = latin1(bytes, 6000);
            if (/type=["']?password|login|sess[aã]o expirada/i.test(t)) throw new ErroSessao();
            throw new Error('o PROAD devolveu uma página em vez do arquivo');
        }
        return { bytes, ctype, nomeOriginal };
    }

    // Página como o PROAD devolveu, sem o ViewState e sem id de sessão: serve para ajustar o
    // robô se o PROAD mudar a tela.
    function mascararHtml(html) {
        return String(html || '')
            .replace(/(name="[^"]*faces\.ViewState"[^>]*?value=")[^"]*/g, '$1(removido)')
            .replace(/(value=")[^"]*("[^>]*?name="[^"]*faces\.ViewState")/g, '$1(removido)$2')
            .replace(/jsessionid=[^"'&;?#\s]+/gi, 'jsessionid=(removido)');
    }

    /* =====================================================================================
     * 4. ARQUIVOS E TEXTO
     * ===================================================================================== */
    const JA_COMPRIMIDOS = new Set(['pdf', 'xlsx', 'xlsm', 'docx', 'pptx', 'odt', 'ods', 'zip', 'jpg', 'png', 'gif', 'p7s']);
    const FORMATOS_PLANILHA = new Set(['xlsx', 'xlsm', 'xls', 'ods']);
    const FORMATOS_IMAGEM = new Set(['jpg', 'png', 'gif', 'tif', 'bmp']);

    function detectarFormato(bytes, ctype = '', nomeOriginal = '') {
        const extNome = (String(nomeOriginal).match(/\.([a-z0-9]{2,5})$/i) || [])[1]?.toLowerCase() || '';
        const inicio = latin1(bytes, 1024);
        if (inicio.includes('%PDF-')) return 'pdf';
        if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3 && bytes[3] === 4) {
            if (['xlsx', 'xlsm', 'docx', 'pptx', 'odt', 'ods', 'zip'].includes(extNome)) return extNome;
            const amostra = latin1(bytes, 400000);
            if (amostra.includes('xl/workbook')) return amostra.includes('vbaProject') ? 'xlsm' : 'xlsx';
            if (amostra.includes('word/document')) return 'docx';
            if (amostra.includes('ppt/presentation')) return 'pptx';
            if (amostra.includes('opendocument.spreadsheet')) return 'ods';
            if (amostra.includes('opendocument.text')) return 'odt';
            return 'zip';
        }
        if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) return extNome || 'doc';
        if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpg';
        if (inicio.startsWith('\x89PNG')) return 'png';
        if (inicio.startsWith('GIF8')) return 'gif';
        if (inicio.startsWith('II*\x00') || inicio.startsWith('MM\x00*')) return 'tif';
        if (extNome) return extNome;
        if (/xml/i.test(ctype)) return 'xml';
        if (/html/i.test(ctype)) return 'html';
        if (/^text\//i.test(ctype)) return 'txt';
        return 'bin';
    }

    // Linhas na posição em que aparecem na página: o mesmo texto que os módulos de conferência
    // do Robô Conta Vinculada leem (lógica da v0.7.32, com tabelas giradas e palavras partidas).
    function linhasDaPagina(items, viewport) {
        const Util = pdfjsLib.Util, escala = Math.hypot(viewport.transform[0], viewport.transform[1]) || 1;
        // A rotação do conteúdo pode ser diferente da rotação da página. A direção
        // dominante dos glifos reposiciona tabelas deitadas sem alterar texto ou números.
        const direcoes = [0, 0, 0, 0]; let pesoTotal = 0;
        for (const it of items || []) {
            const peso = String(it.str || '').replace(/\s/g, '').length; if (!peso) continue; pesoTotal += peso;
            const t = Util.transform(viewport.transform, it.transform), angulo = Math.atan2(t[1], t[0]);
            const quarto = (Math.round(angulo / (Math.PI / 2)) + 4) % 4;
            if (Math.abs(Math.cos(angulo - quarto * Math.PI / 2)) > 0.98) direcoes[quarto] += peso;
        }
        const maior = Math.max(...direcoes), quarto = direcoes.indexOf(maior);
        const girar = quarto !== 0 && maior >= 80 && maior >= 0.8 * pesoTotal;
        const cos = girar ? [1, 0, -1, 0][quarto] : 1, sin = girar ? [0, 1, 0, -1][quarto] : 0;
        const its = (items || []).map((it, ordem) => {
            const t = Util.transform(viewport.transform, it.transform), bruto = String(it.str || '');
            return { texto: bruto.replace(/\s+/g, ' ').trim(), x: girar ? t[4] * cos + t[5] * sin : t[4], y: girar ? -t[4] * sin + t[5] * cos : t[5], ordem, larg: Math.abs(it.width || 0) * escala,
                alt: (girar ? Math.hypot(t[2], t[3]) : Math.abs(t[3])) || Math.abs(it.height || 0) * escala || 8, inicioEspaco: /^\s/.test(bruto), fimEspaco: /\s$/.test(bruto) };
        }).filter(i => i.texto);
        its.sort((a, b) => (a.y - b.y) || (a.x - b.x) || (a.ordem - b.ordem));
        const linhas = [];
        for (const it of its) {
            let l = linhas[linhas.length - 1];
            if (!l || Math.abs(l.y - it.y) > 2.5) { l = { y: it.y, itens: [] }; linhas.push(l); }
            l.itens.push(it);
            l.y = l.itens.reduce((s, i) => s + i.y, 0) / l.itens.length;
        }
        // Pedaços de palavra separados pelo ajuste de espaçamento da fonte ("V AL OR", "T otalizador")
        // voltam a formar a palavra quando, na página, não há espaço entre eles.
        const texto = linhas.map(l => {
            const ordenados = l.itens.sort((a, b) => (a.x - b.x) || (a.ordem - b.ordem));
            let out = '';
            ordenados.forEach((it, i) => {
                const ant = ordenados[i - 1];
                const fim = ant ? (ant.texto.match(/[A-Za-zÀ-ÿ]+$/) || [''])[0] : '', ini = (it.texto.match(/^[A-Za-zÀ-ÿ]+/) || [''])[0];
                const pedaco = fim && ini && (/^[a-zà-ÿ]/.test(ini) ? fim.length <= 2 && /^[A-ZÀ-Ý]/.test(fim)
                    : /^[A-ZÀ-Ý]+$/.test(fim) && /^[A-ZÀ-Ý]+$/.test(ini) && (fim.length <= 2 || ini.length <= 2) && !/^[A-ZÀ-Ý]+\s*:/.test(it.texto));
                const junto = ant && pedaco && !ant.fimEspaco && !it.inicioEspaco && ant.larg > 0 && it.x - (ant.x + ant.larg) < 0.1 * Math.max(ant.alt, it.alt);
                out += (i && !junto ? ' ' : '') + it.texto;
            });
            return out.replace(/\s+/g, ' ').trim();
        }).join('\n');
        return girar ? rotulosPdfGirado(texto) : texto;
    }
    function rotulosPdfGirado(texto) {
        // Normaliza somente rótulos conhecidos do FGTS, como no Robô Conta Vinculada.
        if (!/Detalhe da Guia [^\n]{0,16}mitida/i.test(texto)) return texto;
        const rotulos = ['Detalhe da Guia a Ser Emitida', 'Detalhe da Guia Emitida', 'Qtd. Trabalhadores FGTS',
            'Nome Empregador', 'Vencimento da Guia', 'Total da Guia (FGTS + Consignado)', 'Total da Guia (FGTS)',
            'Número da Guia', 'Relação de Trabalhadores', 'Total do Estabelecimento', 'Total do Tomador',
            'Estabelecimento', 'Empregador', 'Tomador', 'Total FGTS'];
        for (const rotulo of rotulos) {
            const re = rotulo.replace(/\s/g, '').split('').map(c => c.replace(/[$.*+?^{}()|[\]\\]/g, '\\$&')).join('[ \\t]*');
            texto = texto.replace(new RegExp(re + '[ \\t]*(?=:|\\n|$)', 'gi'), rotulo);
        }
        return texto;
    }

    const paginaSemTexto = (t) => String(t || '').replace(/\s/g, '').length < 20;

    // PDF com fonte sem mapeamento devolve "C ? Ä C Å..." (visto na CE-SELD-160-2026).
    function textoIlegivel(t) {
        const s = String(t || '');
        if (paginaSemTexto(s)) return false;
        const controles = (s.match(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g) || []).length;
        if (controles / s.length > 0.02) return true;
        const palavras = s.split(/\s+/).filter(Boolean);
        if (palavras.length < 15) return false;
        const boas = palavras.filter(w => (/^\p{L}{3,}/u.test(w) && /[aeiouáéíóúâêôãõà]/i.test(w)) || /^[\d.,:/\-%()R$ºª°]+$/.test(w)).length;
        return boas / palavras.length < 0.25;
    }

    async function textoDoPdf(bytes, maxPaginas = CONFIG.maxPaginasTexto, tempo = CONFIG.tempoTextoMs) {
        if (typeof pdfjsLib === 'undefined') return { erro: 'o pdf.js não carregou', paginas: [], total: 0 };
        // Cópia: o pdf.js transfere o buffer para o worker, e o original precisa ir para o ZIP.
        const tarefa = pdfjsLib.getDocument({ data: bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 });
        let timer;
        try {
            return await Promise.race([
                (async () => {
                    const pdf = await tarefa.promise;
                    const total = pdf.numPages, ate = Math.min(total, maxPaginas), paginas = [];
                    for (let p = 1; p <= ate; p++) {
                        verificarParada();
                        const page = await pdf.getPage(p);
                        const viewport = page.getViewport({ scale: 1 });
                        const conteudo = await page.getTextContent();
                        paginas.push(linhasDaPagina(conteudo.items, viewport));
                        page.cleanup();
                    }
                    return { total, paginas, cortado: total > ate };
                })(),
                new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`a leitura do texto passou de ${Math.round(tempo / 1000)} s`)), tempo); }),
            ]);
        } catch (e) {
            if (e instanceof ErroInterrompido) throw e;
            const senha = /password/i.test(`${e?.name} ${e?.message}`);
            return { erro: senha ? 'PDF protegido por senha' : (e?.message || String(e)), paginas: [], total: 0 };
        } finally {
            clearTimeout(timer);
            try { Promise.resolve(tarefa.destroy()).catch(() => {}); } catch (_) { /* nada */ }
        }
    }

    function cabecalhoTexto(numeroProad, doc, extra) {
        return [
            `PROAD ${numeroProad} | documento ${doc.numero || '?'} | ${doc.descricao}`,
            `Juntado por ${doc.cadastro || '?'} em ${doc.data || '?'}${extra ? ` | ${extra}` : ''}`,
        ];
    }
    const paraTxt = (linhas) => '﻿' + linhas.join('\n').replace(/\r?\n/g, '\r\n');

    function montarTxt(numeroProad, doc, leitura) {
        const linhas = [
            ...cabecalhoTexto(numeroProad, doc, `${leitura.total} página(s)${leitura.cortado ? ` (texto das ${leitura.paginas.length} primeiras)` : ''}`),
            `Texto lido pelo ${NOME} v${VERSAO} (pdf.js, linhas montadas pela posição na página)`,
        ];
        leitura.paginas.forEach((t, i) => {
            const marca = paginaSemTexto(t) ? ' [sem texto: digitalizada ou com o texto convertido em desenho; precisa de OCR]'
                : textoIlegivel(t) ? ' [texto ilegível: fonte sem mapeamento; precisa de OCR]' : '';
            linhas.push('', `=== Página ${i + 1} ===${marca}`, t);
        });
        return paraTxt(linhas);
    }

    // Planilha juntada (xlsx, xlsm, xls, ods): cada aba vira um bloco de linhas separadas por ";".
    function textoDePlanilha(numeroProad, doc, bytes) {
        if (typeof XLSX === 'undefined') return null;
        try {
            const wb = XLSX.read(bytes, { type: 'array', cellDates: true });
            const linhas = [...cabecalhoTexto(numeroProad, doc, `${wb.SheetNames.length} aba(s)`), `Texto lido pelo ${NOME} v${VERSAO} (valores como aparecem nas células, separados por ";")`];
            for (const nome of wb.SheetNames) {
                const csv = XLSX.utils.sheet_to_csv(wb.Sheets[nome], { FS: ';', blankrows: false, dateNF: 'dd/mm/yyyy' });
                linhas.push('', `=== Aba: ${nome} ===`, csv.replace(/[;\s]+$/gm, ''));
            }
            return paraTxt(linhas);
        } catch (e) {
            console.warn(LOG, 'planilha não lida:', e);
            return null;
        }
    }

    const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    const decodificarEntidades = (s) => String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
        if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
        return ENTIDADES[e.toLowerCase()] ?? m;
    });

    // Documento do Word (.docx) ou do LibreOffice (.odt): só o texto, parágrafo por parágrafo.
    function textoDeDocumento(numeroProad, doc, bytes, fmt) {
        const CFB = typeof XLSX !== 'undefined' ? XLSX.CFB : null;
        if (!CFB?.read) return null;
        try {
            const pacote = CFB.read(bytes, { type: 'array' });
            const caminho = fmt === 'odt' ? 'content.xml' : 'word/document.xml';
            const ent = CFB.find(pacote, caminho) || CFB.find(pacote, `/${caminho}`);
            if (!ent?.content) return null;
            const xml = new TextDecoder('utf-8').decode(ent.content instanceof Uint8Array ? ent.content : new Uint8Array(ent.content));
            const corpo = fmt === 'odt'
                ? xml.replace(/<text:tab\s*\/>/g, '\t').replace(/<text:line-break\s*\/>/g, '\n').replace(/<\/text:(?:p|h)>/g, '\n')
                : xml.replace(/<w:tab\s*\/>/g, '\t').replace(/<w:br\s*\/>/g, '\n').replace(/<\/w:p>/g, '\n');
            const texto = decodificarEntidades(corpo.replace(/<[^>]+>/g, '')).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
            if (!texto) return null;
            return paraTxt([...cabecalhoTexto(numeroProad, doc, fmt === 'odt' ? 'documento ODT' : 'documento do Word'), `Texto lido pelo ${NOME} v${VERSAO}`, '', texto]);
        } catch (e) {
            console.warn(LOG, 'documento não lido:', e);
            return null;
        }
    }

    /* =====================================================================================
     * 5. ZIP (sem biblioteca: compressão nativa do navegador quando vale a pena)
     * ===================================================================================== */
    const TABELA_CRC = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
        return t;
    })();
    function crc32(bytes) {
        let c = 0xffffffff;
        for (let i = 0; i < bytes.length; i++) c = TABELA_CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    }
    async function comprimir(bytes) {
        if (typeof CompressionStream === 'undefined') return null;
        try {
            return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
        } catch (_) { return null; }
    }
    function dataDos(d) {
        const x = d instanceof Date && !Number.isNaN(d.getTime()) ? d : new Date();
        return {
            hora: (x.getHours() << 11) | (x.getMinutes() << 5) | (x.getSeconds() >> 1),
            data: ((Math.max(1980, x.getFullYear()) - 1980) << 9) | ((x.getMonth() + 1) << 5) | x.getDate(),
        };
    }

    // arquivos: [{ nome, dados: Uint8Array | string, comprimir?: boolean, data?: Date }]
    async function montarZip(arquivos) {
        const enc = new TextEncoder(), partes = [], central = [];
        let offset = 0, tamCentral = 0;
        for (const a of arquivos) {
            const nome = enc.encode(a.nome);
            const bytes = typeof a.dados === 'string' ? enc.encode(a.dados) : a.dados;
            let dados = bytes, metodo = 0;
            if (a.comprimir !== false && bytes.length > 256) {
                const z = await comprimir(bytes);
                if (z && z.length < bytes.length * 0.95) { dados = z; metodo = 8; }
            }
            const crc = crc32(bytes), { hora, data } = dataDos(a.data);
            if (offset + 30 + nome.length + dados.length >= 0xffffffff) throw new Error('o ZIP passaria de 4 GB');
            const h = new Uint8Array(30 + nome.length), v = new DataView(h.buffer);
            v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x800, true); v.setUint16(8, metodo, true);
            v.setUint16(10, hora, true); v.setUint16(12, data, true); v.setUint32(14, crc, true);
            v.setUint32(18, dados.length, true); v.setUint32(22, bytes.length, true); v.setUint16(26, nome.length, true);
            h.set(nome, 30);
            partes.push(h, dados);
            const c = new Uint8Array(46 + nome.length), cv = new DataView(c.buffer);
            cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true);
            cv.setUint16(10, metodo, true); cv.setUint16(12, hora, true); cv.setUint16(14, data, true); cv.setUint32(16, crc, true);
            cv.setUint32(20, dados.length, true); cv.setUint32(24, bytes.length, true); cv.setUint16(28, nome.length, true);
            cv.setUint32(42, offset, true); c.set(nome, 46);
            central.push(c);
            tamCentral += c.length;
            offset += h.length + dados.length;
        }
        if (arquivos.length > 0xffff) throw new Error('arquivos demais para um ZIP');
        const fim = new Uint8Array(22), fv = new DataView(fim.buffer);
        fv.setUint32(0, 0x06054b50, true);
        fv.setUint16(8, arquivos.length, true); fv.setUint16(10, arquivos.length, true);
        fv.setUint32(12, tamCentral, true); fv.setUint32(16, offset, true);
        return new Blob([...partes, ...central, fim], { type: 'application/zip' });
    }

    /* =====================================================================================
     * 6. LISTAS DE PROADs
     *    Qualquer planilha, CSV ou texto: o robô junta os números de PROAD que encontrar (só
     *    da coluna "PROAD", quando ela existe). A planilha de controle dos resgates
     *    ("2 - CONTROLE 20xx - PROADs RESGATE.xlsx") é reconhecida: dá para filtrar por evento
     *    e situação, e os dados dela entram no índice de cada pacote.
     * ===================================================================================== */
    let LISTA = lerJson(CONFIG.chaveLista, null);

    const linhasDaAba = (ws) => XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, blankrows: true });
    const textoCelula = (v) => (ehData(v) ? dataIso(v) : limparTexto(v));
    const numeroOuNulo = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 100) / 100 : null);
    function formatarCnpj(v) {
        const d = String(v ?? '').replace(/\D/g, '');
        if (!d) return '';
        return d.padStart(14, '0').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    }

    function lerAbaProcessos(wb) {
        const nome = wb.SheetNames.find(n => normalizar(n).includes('processos de resgate'));
        if (!nome) return [];
        const linhas = linhasDaAba(wb.Sheets[nome]);
        const iCab = linhas.findIndex(l => l && l.some(c => normalizar(c) === 'proad') && l.some(c => normalizar(c).includes('evento trabalhista')));
        if (iCab < 0) return [];
        const cab = linhas[iCab].map(normalizar);
        const grupo = (linhas[iCab - 1] || []).map(normalizar);
        const col = (t) => cab.findIndex(t);
        const c = {
            proad: col(t => t === 'proad'),
            situacao: col(t => t === 'situacao'),
            responsavel: col(t => t.startsWith('responsavel')),
            evento: col(t => t.includes('evento trabalhista')),
            contrato: col(t => t === 'contrato'),
            contratada: col(t => t === 'contratada'),
            quantidade: col(t => t.startsWith('quantidade de terceirizados')),
            solicitado: col(t => t === 'solicitado'),
            indeferido: col(t => t === 'indeferido'),
            liberado: col(t => t === 'liberado'),
            demandaDG: col(t => t === 'demanda'),
            observacao: Math.max(col(t => t.startsWith('observacao')), grupo.findIndex(t => t.startsWith('observacao'))),
        };
        // Cada diligência: colunas "CE", "DATA" e "INCONSISTÊNCIAS" lado a lado.
        const colunasCE = cab.map((t, i) => (t === 'ce' ? i : -1)).filter(i => i >= 0);
        const processos = [];
        for (let i = iCab + 1; i < linhas.length; i++) {
            const l = linhas[i] || [];
            const proad = lerNumeroProad(l[c.proad]);
            if (!proad) continue;
            const v = (k) => (c[k] >= 0 ? l[c[k]] : null);
            processos.push({
                proad,
                situacao: textoCelula(v('situacao')),
                responsavel: textoCelula(v('responsavel')),
                evento: textoCelula(v('evento')),
                contrato: textoCelula(v('contrato')),
                contratada: textoCelula(v('contratada')),
                quantidade: textoCelula(v('quantidade')),
                solicitado: numeroOuNulo(v('solicitado')),
                indeferido: numeroOuNulo(v('indeferido')),
                liberado: numeroOuNulo(v('liberado')),
                demandaDG: textoCelula(v('demandaDG')),
                observacao: textoCelula(v('observacao')),
                diligencias: colunasCE
                    .map(ic => ({ ce: textoCelula(l[ic]), data: textoCelula(l[ic + 1]), inconsistencias: textoCelula(l[ic + 2]) }))
                    .filter(d => d.ce || d.inconsistencias),
            });
        }
        return processos;
    }

    function lerAbaContratos(wb) {
        const nome = wb.SheetNames.find(n => normalizar(n) === 'lista');
        if (!nome) return [];
        const linhas = linhasDaAba(wb.Sheets[nome]);
        const iCab = linhas.findIndex(l => l && l.some(c => normalizar(c) === 'contrato') && l.some(c => normalizar(c).includes('proad da conta vinculada')));
        if (iCab < 0) return [];
        const cab = linhas[iCab].map(normalizar);
        const ic = (re) => cab.findIndex(t => re.test(t));
        const c = {
            contrato: cab.findIndex(t => t === 'contrato'),
            status: ic(/^status do contrato/), cnpj: ic(/^cnpj/), contratada: ic(/^contratada/),
            proadCV: ic(/proad da conta vinculada/), conta: ic(/numero da conta vinculada/), statusConta: ic(/status da conta vinculada/),
        };
        const contratos = [];
        for (let i = iCab + 1; i < linhas.length; i++) {
            const l = linhas[i] || [];
            const contrato = textoCelula(l[c.contrato]);
            if (!contrato) continue;
            const v = (k) => (c[k] >= 0 ? textoCelula(l[c[k]]) : '');
            contratos.push({
                contrato, status: v('status'), cnpj: formatarCnpj(c.cnpj >= 0 ? l[c.cnpj] : ''), contratada: v('contratada'),
                proadCV: lerNumeroProad(v('proadCV')), conta: v('conta'), statusConta: v('statusConta'),
            });
        }
        return contratos;
    }

    // Planilha qualquer: a coluna com o título "PROAD" (até a 30ª linha) manda; sem ela, vale tudo.
    function proadsDaPlanilha(wb) {
        const daColuna = [], deTudo = [];
        for (const nome of wb.SheetNames) {
            const linhas = linhasDaAba(wb.Sheets[nome]);
            let iCab = -1, col = -1;
            for (let i = 0; i < Math.min(linhas.length, 30) && col < 0; i++) {
                const j = (linhas[i] || []).findIndex(c => typeof c === 'string' && c.length <= 40 && /\bproad\b/.test(normalizar(c)) && !lerNumeroProad(c));
                if (j >= 0) { iCab = i; col = j; }
            }
            for (let i = 0; i < linhas.length; i++) {
                const l = linhas[i] || [];
                for (let j = 0; j < l.length; j++) {
                    if (l[j] == null || typeof l[j] === 'number' || ehData(l[j])) continue;
                    const achados = extrairListaProads(String(l[j]));
                    if (col >= 0 && i > iCab && j === col) daColuna.push(...achados);
                    deTudo.push(...achados);
                }
            }
        }
        const unicos = (a) => [...new Set(a)];
        return daColuna.length ? { proads: unicos(daColuna), origem: 'coluna PROAD' } : { proads: unicos(deTudo), origem: 'todas as células' };
    }

    function lerArquivoDeLista(buf, nomeArquivo) {
        const ext = (String(nomeArquivo).match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase();
        const base = { arquivo: nomeArquivo, importadoEm: new Date().toISOString() };
        if (['txt', 'csv', 'tsv'].includes(ext)) {
            const proads = extrairListaProads(textoDeArquivo(new Uint8Array(buf)));
            if (!proads.length) throw new Error('não encontrei números de PROAD nesse arquivo (formato 12345/2026)');
            return { ...base, tipo: 'generica', proads, origem: 'texto do arquivo' };
        }
        if (typeof XLSX === 'undefined') throw new Error('a biblioteca de planilhas não carregou; recarregue a página');
        const wb = XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: true });
        const processos = lerAbaProcessos(wb);
        if (processos.length) return { ...base, tipo: 'controle', processos, contratos: lerAbaContratos(wb) };
        const { proads, origem } = proadsDaPlanilha(wb);
        if (!proads.length) throw new Error('não encontrei números de PROAD nessa planilha (formato 12345/2026)');
        return { ...base, tipo: 'generica', proads, origem };
    }

    function processoNaLista(numero) {
        if (LISTA?.tipo !== 'controle') return null;
        const achados = (LISTA.processos || []).filter(p => p.proad === numero);
        return achados[achados.length - 1] || null;
    }
    function contratoDoProad(original, processo) {
        if (LISTA?.tipo !== 'controle') return null;
        const contratos = LISTA.contratos || [];
        const porOriginal = original ? contratos.find(c => c.proadCV === original) : null;
        if (porOriginal) return porOriginal;
        const k = normalizar(processo?.contrato || '').replace(/\s/g, '');
        return k ? contratos.find(c => normalizar(c.contrato).replace(/\s/g, '') === k) || null : null;
    }

    /* =====================================================================================
     * 7. COLETA
     * ===================================================================================== */
    const ROTULO_STATUS = { fila: 'Na fila', andamento: 'Coletando', ok: 'Coletado', aviso: 'Coletado com aviso', erro: 'Erro', pendente: 'Pendente' };

    function leiaMe(numero, modo, partes) {
        return [
            `Pacote do ${NOME} v${VERSAO}`,
            `PROAD ${numero}, coletado em ${dataHoraBr()}, modo ${modo}.`,
            partes > 1 ? `\nEsta coleta saiu em ${partes} partes (ZIPs). Extraia todas na mesma pasta; este índice está na última parte.` : '',
            '',
            '00_indice.csv e 00_indice.json   documentos na ordem do PROAD: quem juntou, quando, assinatura, formato, páginas e situação da leitura',
            '00_ficha_do_processo.txt        texto da aba Ficha do Processo',
            '00_participantes.txt            texto da aba Participantes',
            '00_historico_de_eventos.txt     texto da aba Histórico de Eventos (a tabela inteira, mesmo quando o PROAD pagina)',
            '00_alteracoes.txt               texto da aba Alterações',
            '00_pagina_da_ficha.html         a página da ficha como o PROAD devolveu (sem dados de sessão), para ajustar o robô',
            'paginas/                        as abas como o PROAD devolveu, também sem dados de sessão',
            'arquivos/                       os documentos como estão no PROAD',
            'texto/                          o texto lido de cada PDF (página por página), planilha (aba por aba) e documento do Word',
            modo === 'leve' ? '\nModo leve: dos PDFs só vem o arquivo quando alguma página precisa de OCR; os outros formatos vêm sempre.' : '',
        ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\r\n');
    }

    async function coletarProad(numero, { modo = 'completo', aoProgresso = () => {}, limiteParte = CONFIG.limiteParteBytes } = {}) {
        aoProgresso({ mensagem: `Abrindo a ficha do PROAD ${numero}…` });
        const ficha = await lerFicha(numero);
        const paginaFicha = mascararHtml(ficha.html);
        const cab = dadosDaFicha(ficha.doc);
        aoProgresso({ mensagem: 'Lendo a lista de documentos…' });
        const lista = await listarDocumentos(ficha);
        if (!cab.atual && !lista.docs.length) throw new Error(`a página do PROAD ${numero} não parece uma ficha de processo (confira o número e se você tem acesso a ele)`);
        if (cab.atual && cab.atual !== numero) lista.avisos.push(`A ficha aberta mostra o PROAD ${cab.atual}, e não o ${numero}.`);

        if (numero === proadDaPagina()?.numero) {
            const ids = new Set(lista.docs.map(d => d.idArquivo));
            const extras = documentosDaTela().filter(d => !ids.has(d.idArquivo));
            if (extras.length) {
                lista.docs.push(...extras);
                lista.docs.sort(ordenarDocs);
                lista.avisos.push(`${extras.length} documento(s) vieram só da tela aberta.`);
            }
        }
        const abas = await lerAbas(ficha, lista.avisos, aoProgresso);

        const pasta = `PROAD_${proadNoArquivo(numero)}`, quando = carimbo();
        let parte = 1, arquivosParte = [], bytesParte = 0;
        const partesBaixadas = [];
        const fecharParte = async () => {
            aoProgresso({ mensagem: `Montando e baixando a parte ${parte} do ZIP…` });
            const blob = await montarZip(arquivosParte);
            const nome = `${pasta}_coleta_${quando}_parte${parte}.zip`;
            baixarBlob(blob, nome);
            partesBaixadas.push({ nome, tamanho: blob.size });
            parte++; arquivosParte = []; bytesParte = 0;
        };
        // Texto e arquivo do mesmo documento ficam sempre na mesma parte.
        const adicionar = async (entradas) => {
            const tamanho = entradas.reduce((s, e) => s + (typeof e.dados === 'string' ? e.dados.length * 2 : e.dados.length), 0);
            if (limiteParte && bytesParte > 0 && bytesParte + tamanho > limiteParte) await fecharParte();
            arquivosParte.push(...entradas);
            bytesParte += tamanho;
            return parte;
        };

        const indice = [], usados = new Set();
        let precisamOcr = 0;
        for (let i = 0; i < lista.docs.length; i++) {
            verificarParada();
            const doc = lista.docs[i];
            aoProgresso({ atual: i + 1, total: lista.docs.length, mensagem: `Documento ${i + 1} de ${lista.docs.length}: ${doc.numero ? `${doc.numero} - ` : ''}${doc.descricao}` });
            const reg = {
                numero: doc.numero, descricao: doc.descricao, cadastro: doc.cadastro, data: doc.data, assinatura: doc.tipo, idArquivo: doc.idArquivo,
                formato: '', tamanho: null, paginas: null, paginasSemTexto: null, paginasIlegiveis: null, arquivo: '', texto: '', parte: null,
                nomeOriginal: '', situacao: 'ok', erro: '', observacao: '',
            };
            try {
                const arq = await baixarArquivoProad(doc.idArquivo);
                const fmt = detectarFormato(arq.bytes, arq.ctype, arq.nomeOriginal);
                let base = `${String(doc.numero || i + 1).padStart(3, '0')} - ${nomeSeguro(doc.descricao)}`;
                for (let n = 2; usados.has(base); n++) base = `${String(doc.numero || i + 1).padStart(3, '0')} - ${nomeSeguro(doc.descricao)} (${n})`;
                usados.add(base);
                Object.assign(reg, { formato: fmt, tamanho: arq.bytes.length, nomeOriginal: arq.nomeOriginal });

                let incluirArquivo = modo !== 'leve' || fmt !== 'pdf';
                let texto = null;
                if (fmt === 'pdf') {
                    const leitura = await textoDoPdf(arq.bytes);
                    if (leitura.erro) {
                        reg.erro = `texto não lido: ${leitura.erro}`;
                        incluirArquivo = true;
                    } else {
                        reg.paginas = leitura.total;
                        reg.paginasSemTexto = leitura.paginas.filter(paginaSemTexto).length;
                        reg.paginasIlegiveis = leitura.paginas.filter(textoIlegivel).length;
                        if (reg.paginasSemTexto || reg.paginasIlegiveis) { precisamOcr++; incluirArquivo = true; reg.observacao = 'tem páginas que precisam de OCR'; }
                        texto = montarTxt(numero, doc, leitura);
                    }
                } else if (FORMATOS_PLANILHA.has(fmt)) {
                    texto = textoDePlanilha(numero, doc, arq.bytes);
                } else if (fmt === 'docx' || fmt === 'odt') {
                    texto = textoDeDocumento(numero, doc, arq.bytes, fmt);
                } else if (FORMATOS_IMAGEM.has(fmt)) {
                    precisamOcr++; reg.observacao = 'imagem: o texto precisa de OCR';
                }
                const entradas = [];
                if (texto) { reg.texto = `texto/${base}.txt`; entradas.push({ nome: `${pasta}/${reg.texto}`, dados: texto, data: doc.dataJuntada }); }
                if (incluirArquivo) { reg.arquivo = `arquivos/${base}.${fmt}`; entradas.push({ nome: `${pasta}/${reg.arquivo}`, dados: arq.bytes, comprimir: !JA_COMPRIMIDOS.has(fmt), data: doc.dataJuntada }); }
                if (entradas.length) reg.parte = await adicionar(entradas);
            } catch (e) {
                if (ehParada(e)) throw e;
                reg.situacao = 'erro';
                reg.erro = e.message;
            }
            indice.push(reg);
            await esperar(CONFIG.pausaEntreArquivosMs);
        }

        const processo = processoNaLista(numero);
        const metadados = {
            proad: numero,
            proadOriginal: cab.original,
            protocolo: cab.protocolo,
            protocoladoPor: cab.protocoladoPor,
            resumo: cab.resumo,
            situacaoNaFicha: cab.situacao,
            coletadoEm: new Date().toISOString(),
            robo: `${NOME} v${VERSAO}`,
            modo,
            partes: parte,
            abasLidas: abas.map(a => a.rotulo),
            planilhaDeControle: processo ? { arquivo: LISTA?.arquivo, ...processo } : null,
            contrato: contratoDoProad(cab.original, processo),
            lista: { documentosNaFicha: lista.total, documentosLidos: lista.docs.length, colunasReconhecidas: lista.mapa },
            avisos: lista.avisos,
            documentos: indice,
        };
        const csv = paraCsv([
            ['Nº', 'Descrição', 'Juntado por', 'Data da juntada', 'Assinatura', 'Formato', 'Tamanho (bytes)', 'Páginas', 'Páginas sem texto', 'Páginas ilegíveis', 'Arquivo no ZIP', 'Texto no ZIP', 'Parte', 'Nome original', 'idArquivo', 'Situação', 'Observação'],
            ...indice.map(r => [r.numero, r.descricao, r.cadastro, r.data, r.assinatura, r.formato, r.tamanho, r.paginas, r.paginasSemTexto, r.paginasIlegiveis, r.arquivo, r.texto, r.parte, r.nomeOriginal, r.idArquivo, r.situacao, [r.erro, r.observacao].filter(Boolean).join(' | ')]),
        ]);
        arquivosParte.unshift(
            { nome: `${pasta}/00_LEIA-ME.txt`, dados: '﻿' + leiaMe(numero, modo, parte) },
            { nome: `${pasta}/00_indice.csv`, dados: csv },
            { nome: `${pasta}/00_indice.json`, dados: JSON.stringify(metadados, null, 2) },
            ...abas.map(a => ({ nome: `${pasta}/${a.arquivo}`, dados: '﻿' + a.texto.replace(/\r?\n/g, '\r\n') })),
            { nome: `${pasta}/00_pagina_da_ficha.html`, dados: paginaFicha },
            ...abas.map(a => ({ nome: `${pasta}/${a.pagina}`, dados: a.html })),
        );
        aoProgresso({ atual: lista.docs.length, total: lista.docs.length, mensagem: parte > 1 ? `Montando a última parte (${parte}) do ZIP…` : 'Montando o ZIP…' });
        const blob = await montarZip(arquivosParte);
        const nomeZip = parte > 1 ? `${pasta}_coleta_${quando}_parte${parte}.zip` : `${pasta}_coleta_${quando}.zip`;
        const comErro = indice.filter(r => r.situacao === 'erro');
        return {
            numero, blob, nomeZip, partes: parte, nomesPartes: [...partesBaixadas.map(p => p.nome), nomeZip],
            total: lista.total, baixados: indice.length - comErro.length, comErro: comErro.length,
            errosArquivos: comErro.map(r => ({ numero: r.numero, erro: r.erro })),
            precisamOcr, avisos: lista.avisos, abasLidas: abas.length,
            tamanho: blob.size + partesBaixadas.reduce((s, p) => s + p.tamanho, 0),
            cabecalho: { protocolo: cab.protocolo, situacao: cab.situacao, original: cab.original },
        };
    }

    /* =====================================================================================
     * 8. PAINEL (Shadow DOM: o CSS do PROAD não entra e o nosso não sai)
     * ===================================================================================== */
    const ESTADO = { coletandoUm: false, lote: null, proadPagina: null };
    let host = null, raiz = null;

    const CSS = `
        :host { all: initial; }
        [hidden] { display: none !important; }
        .cp-painel {
            --tinta: #1c2633; --primaria: #1f4e79; --primaria-escura: #173a5a; --destaque: #4a90c2;
            --papel: #f5f8fb; --linha: #d5e0ea; --suave: #5a6b7c; --ok: #12715b; --aviso: #9a5b07; --erro: #b42318;
            position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); z-index: 2147483000;
            display: flex; flex-direction: column; background: var(--papel); color: var(--tinta);
            border-left: 1px solid var(--linha); box-shadow: -18px 0 40px rgba(18, 40, 66, .18);
            font: 14px/1.45 "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
            transform: translateX(16px); opacity: 0; transition: transform .18s ease, opacity .18s ease;
        }
        .cp-painel.cp-aberto { transform: none; opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .cp-painel, .cp-barra > i { transition: none; } }
        .cp-topo { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--primaria); color: #fff; }
        .cp-marca { font-weight: 600; font-size: 15px; }
        .cp-versao { font-weight: 400; font-size: 12px; opacity: .8; margin-left: 8px; }
        .cp-fechar { width: 32px; height: 32px; border: 0; border-radius: 6px; background: transparent; color: #fff; font-size: 18px; cursor: pointer; }
        .cp-fechar:hover { background: rgba(255, 255, 255, .15); }
        .cp-corpo { flex: 1; overflow-y: auto; padding: 16px; display: grid; gap: 16px; align-content: start; }
        .cp-contexto { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; }
        .cp-carimbo { min-width: 112px; padding: 6px 12px 8px; text-align: center; color: var(--primaria); background: #fff;
            border: 2px solid var(--destaque); border-radius: 6px; outline: 1px dashed var(--destaque); outline-offset: 3px; transform: rotate(-2deg); }
        .cp-carimbo small { display: block; font-size: 11px; color: var(--suave); }
        .cp-carimbo strong { display: block; font-size: 22px; line-height: 1.15; font-variant-numeric: tabular-nums; }
        .cp-dados { margin: 0; display: grid; gap: 4px; font-size: 13px; }
        .cp-dados div { display: grid; grid-template-columns: 70px 1fr; gap: 8px; }
        .cp-dados dt { color: var(--suave); }
        .cp-dados dd { margin: 0; overflow-wrap: anywhere; }
        .cp-bloco { display: grid; gap: 10px; padding-top: 14px; border-top: 1px solid var(--linha); }
        .cp-bloco.cp-primeiro { padding-top: 0; border-top: 0; }
        .cp-bloco h3 { margin: 0; font-size: 15px; font-weight: 600; }
        .cp-ajuda, .cp-dica { margin: 0; color: var(--suave); font-size: 13px; }
        .cp-dica { font-size: 12px; }
        .cp-rotulo { font-size: 13px; color: var(--suave); margin-bottom: -6px; }
        .cp-btn { font: inherit; font-weight: 600; padding: 8px 14px; border-radius: 6px; cursor: pointer;
            border: 1px solid var(--primaria); background: #fff; color: var(--primaria); }
        .cp-btn:hover:not([disabled]) { background: #e8f0f7; }
        .cp-btn.cp-principal { background: var(--primaria); color: #fff; }
        .cp-btn.cp-principal:hover:not([disabled]) { background: var(--primaria-escura); }
        .cp-btn.cp-discreto { border-color: var(--linha); color: var(--suave); font-weight: 500; }
        .cp-btn[disabled] { opacity: .45; cursor: not-allowed; }
        .cp-btn:focus-visible, .cp-fechar:focus-visible, textarea:focus-visible, input:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
        input.cp-numero { box-sizing: border-box; width: 9.5em; padding: 7px 10px; font: inherit; font-size: 16px; font-variant-numeric: tabular-nums;
            color: var(--tinta); background: #fff; border: 1px solid #b7c8d8; border-radius: 6px; }
        textarea { box-sizing: border-box; width: 100%; min-height: 76px; resize: vertical; padding: 8px; font: inherit; color: var(--tinta);
            background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cp-linha { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .cp-opcoes { display: grid; gap: 6px; font-size: 13px; }
        .cp-opcoes label { display: flex; gap: 8px; align-items: flex-start; cursor: pointer; }
        .cp-opcoes input { margin-top: 3px; }
        .cp-barra { height: 8px; overflow: hidden; background: #e1e9f1; border-radius: 4px; }
        .cp-barra > i { display: block; width: 0; height: 100%; background: var(--destaque); transition: width .2s ease; }
        .cp-msg { min-height: 1.4em; color: var(--suave); font-size: 13px; overflow-wrap: anywhere; }
        .cp-msg:empty { display: none; }
        .cp-progresso { display: grid; gap: 6px; }
        .cp-resultado { padding: 10px 12px; font-size: 13px; background: #fff; border: 1px solid var(--linha); border-radius: 6px; overflow-wrap: anywhere; }
        .cp-resultado.ok { border-left: 4px solid var(--ok); }
        .cp-resultado.aviso { border-left: 4px solid var(--aviso); }
        .cp-resultado.erro { border-left: 4px solid var(--erro); }
        .cp-resultado ul { margin: 6px 0 0; padding-left: 18px; }
        .cp-filtros { display: grid; gap: 6px; padding: 10px 12px; font-size: 13px; background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cp-filtros label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
        .cp-fila { list-style: none; margin: 0; padding: 0; max-height: 300px; overflow-y: auto; background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cp-fila li { display: grid; grid-template-columns: 96px 1fr; gap: 8px; padding: 6px 10px; font-size: 13px; border-bottom: 1px solid #edf2f7; }
        .cp-fila li:last-child { border-bottom: 0; }
        .cp-fila .num { font-weight: 600; font-variant-numeric: tabular-nums; }
        .cp-fila .det { overflow-wrap: anywhere; color: var(--suave); }
        .cp-fila .st-ok .det { color: var(--ok); }
        .cp-fila .st-aviso .det { color: var(--aviso); }
        .cp-fila .st-erro .det { color: var(--erro); }
        .cp-fila .st-andamento .det { color: var(--primaria); }
    `;

    const HTML_PAINEL = `
        <div class="cp-painel" role="dialog" aria-labelledby="cp-titulo">
          <header class="cp-topo">
            <div class="cp-marca" id="cp-titulo">${NOME}<span class="cp-versao">v${VERSAO}</span></div>
            <button class="cp-fechar" type="button" data-acao="fechar" aria-label="Fechar o painel">✕</button>
          </header>
          <div class="cp-corpo">
            <section class="cp-bloco cp-primeiro">
              <div class="cp-contexto" id="cp-contexto" aria-live="polite"></div>
              <label class="cp-rotulo" for="cp-numero">Número do PROAD</label>
              <div class="cp-linha">
                <input class="cp-numero" id="cp-numero" inputmode="numeric" autocomplete="off" placeholder="12345/2026">
                <button class="cp-btn cp-principal" type="button" data-acao="coletar-um" id="cp-coletar-um">Coletar e baixar o ZIP</button>
              </div>
              <p class="cp-dica">Já vem com o PROAD aberto nesta aba. Para coletar outro, é só trocar o número.</p>
              <div class="cp-progresso" id="cp-prog-um" hidden>
                <div class="cp-barra"><i></i></div><div class="cp-msg"></div>
                <div class="cp-linha"><button class="cp-btn cp-discreto" type="button" data-acao="parar">Parar</button></div>
              </div>
              <div id="cp-res-um"></div>
            </section>

            <section class="cp-bloco">
              <h3>O que vai no ZIP</h3>
              <div class="cp-opcoes">
                <label><input type="radio" name="cp-modo" value="completo"><span><b>Completo:</b> todos os arquivos originais, mais o texto de cada PDF, planilha e documento do Word.</span></label>
                <label><input type="radio" name="cp-modo" value="leve"><span><b>Leve:</b> o texto de tudo; dos PDFs, o arquivo só quando alguma página precisa de OCR. Fica menor para enviar.</span></label>
              </div>
              <p class="cp-dica">Sempre vêm também as abas Ficha do Processo, Participantes, Histórico de Eventos e Alterações, e um índice dos documentos. Acima de 400 MB o ZIP sai em partes.</p>
            </section>

            <section class="cp-bloco">
              <h3>Coletar vários PROADs</h3>
              <textarea id="cp-lista" aria-label="Números dos PROADs" placeholder="Cole os números dos PROADs, um por linha ou separados por vírgula. Exemplo: 12345/2026"></textarea>
              <div class="cp-linha">
                <button class="cp-btn" type="button" data-acao="importar">Importar de uma planilha</button>
                <span class="cp-msg" id="cp-contagem">Nenhum PROAD na lista.</span>
              </div>
              <div class="cp-filtros" id="cp-filtros" hidden></div>
              <div class="cp-linha">
                <button class="cp-btn cp-principal" type="button" data-acao="iniciar-lote" id="cp-iniciar">Coletar a lista</button>
                <button class="cp-btn" type="button" data-acao="parar" id="cp-parar" disabled>Parar</button>
                <button class="cp-btn" type="button" data-acao="retomar" id="cp-retomar" hidden>Retomar pendentes</button>
                <button class="cp-btn" type="button" data-acao="baixar-resumo" id="cp-baixar-resumo" hidden>Baixar o resumo (CSV)</button>
                <button class="cp-btn cp-discreto" type="button" data-acao="limpar-fila" id="cp-limpar" hidden>Limpar a fila</button>
              </div>
              <div class="cp-msg" id="cp-resumo-lote" aria-live="polite"></div>
              <ol class="cp-fila" id="cp-fila" hidden></ol>
              <p class="cp-dica">Cada PROAD vira um ZIP na pasta Downloads; se o Chrome perguntar sobre vários downloads, clique em Permitir. A fila fica guardada: se a página recarregar ou a sessão expirar, entre de novo no PROAD e clique em Retomar pendentes.</p>
              <p class="cp-dica">Durante a coleta, trabalhe no PROAD em outra aba e recarregue esta ao terminar.</p>
            </section>
            <p class="cp-dica">Os arquivos vão só para a pasta Downloads deste computador. Eles têm CPF e dados bancários: guarde e envie com cuidado.</p>
          </div>
        </div>`;

    function proadDaPagina() {
        let numero = '';
        try {
            const u = new URL(location.href);
            const n = u.searchParams.get('numeroProtocolo'), a = u.searchParams.get('numeroAno');
            if (n && a && /^\d+$/.test(n) && /^\d{4}$/.test(a)) numero = `${Number(n)}/${a}`;
        } catch (_) { /* segue pelo texto */ }
        const d = document.body ? dadosDaFicha(document) : {};
        numero = numero || d.atual || '';
        return numero ? { numero, original: d.original || '', protocolo: d.protocolo || '', situacao: d.situacao || '' } : null;
    }

    // Folha de estilo construída (não depende da política de segurança da página); se o
    // navegador não aceitar, volta para um <style> comum.
    function aplicarEstilo(alvo, css) {
        try { const folha = new CSSStyleSheet(); folha.replaceSync(css); alvo.adoptedStyleSheets = [folha]; return; } catch (_) { /* usa <style> */ }
        const st = document.createElement('style');
        st.textContent = css;
        alvo.prepend(st);
    }

    const $ = (sel) => raiz.querySelector(sel);
    const modoAtual = () => raiz?.querySelector('input[name="cp-modo"]:checked')?.value || 'completo';

    function montarPainel() {
        host = document.createElement('div');
        host.id = 'cp-host';
        raiz = host.attachShadow({ mode: 'open' });
        raiz.innerHTML = HTML_PAINEL;
        aplicarEstilo(raiz, CSS);
        document.body.appendChild(host);

        const opcoes = lerJson(CONFIG.chaveOpcoes, { modo: 'completo' });
        const radio = raiz.querySelector(`input[name="cp-modo"][value="${opcoes.modo === 'leve' ? 'leve' : 'completo'}"]`);
        if (radio) radio.checked = true;
        raiz.querySelectorAll('input[name="cp-modo"]').forEach(r => r.addEventListener('change', () => gravarJson(CONFIG.chaveOpcoes, { modo: modoAtual() })));

        $('#cp-lista').addEventListener('input', atualizarContagem);
        $('#cp-numero').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); coletarUm(); } });
        raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPainel(); });
        raiz.addEventListener('click', (e) => {
            const alvo = e.target.closest('[data-acao]');
            if (!alvo || alvo.disabled) return;
            const acoes = {
                'fechar': fecharPainel,
                'coletar-um': coletarUm,
                'parar': parar,
                'importar': escolherArquivoDeLista,
                'usar-filtro': aplicarFiltro,
                'iniciar-lote': () => iniciarLote(false),
                'retomar': () => iniciarLote(true),
                'baixar-resumo': baixarResumo,
                'limpar-fila': limparFila,
            };
            acoes[alvo.dataset.acao]?.();
        });
        if (LISTA) montarFiltros();
        restaurarLote();
    }

    function abrirPainel() {
        if (!document.body) return;
        if (!host) montarPainel();
        if (!host.isConnected) document.body.appendChild(host);
        host.hidden = false;
        host.style.display = '';
        atualizarContexto();
        const campo = $('#cp-numero');
        if (!campo.value && ESTADO.proadPagina) campo.value = ESTADO.proadPagina.numero;
        travarBotoes();
        requestAnimationFrame(() => $('.cp-painel').classList.add('cp-aberto'));
        atualizarIcone();
        setTimeout(() => (raiz.querySelector('#cp-coletar-um:not([disabled])') || $('#cp-numero'))?.focus(), 60);
    }
    function fecharPainel() {
        if (!host) return;
        $('.cp-painel').classList.remove('cp-aberto');
        host.hidden = true;
        host.style.display = 'none';
        atualizarIcone();
    }

    function atualizarContexto() {
        const el = $('#cp-contexto');
        const p = ESTADO.proadPagina = proadDaPagina();
        if (!p) {
            el.innerHTML = '<div class="cp-carimbo"><small>PROAD</small><strong>?</strong></div>'
                + '<p class="cp-ajuda">Esta página não é a ficha de um PROAD. Digite o número abaixo para coletar qualquer PROAD, ou cole uma lista em "Coletar vários PROADs".</p>';
            return;
        }
        const ctl = processoNaLista(p.numero);
        const linhas = [];
        if (p.original) linhas.push(['Original', p.original]);
        if (p.protocolo) linhas.push(['Assunto', p.protocolo]);
        if (ctl?.evento) linhas.push(['Evento', `${ctl.evento}${ctl.situacao ? ` (${ctl.situacao.toLowerCase()})` : ''}`]);
        if (p.situacao) {
            const s = p.situacao.replace(/\.?\s*Respons[aá]vel atual:.*$/i, '');
            linhas.push(['Situação', s.length > 140 ? `${s.slice(0, 138)}…` : s]);
        }
        el.innerHTML = `<div class="cp-carimbo"><small>PROAD</small><strong>${esc(p.numero)}</strong></div>`
            + `<dl class="cp-dados">${linhas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    }

    function travarBotoes() {
        if (!raiz) return;
        const ocupado = ESTADO.coletandoUm || !!ESTADO.lote?.rodando;
        $('#cp-coletar-um').disabled = ocupado;
        $('#cp-iniciar').disabled = ocupado;
        $('#cp-parar').disabled = !ESTADO.lote?.rodando;
        const itens = ESTADO.lote?.itens || [];
        $('#cp-retomar').hidden = ocupado || !itens.some(i => ['pendente', 'erro'].includes(i.status));
        $('#cp-baixar-resumo').hidden = !itens.some(i => i.resultado || ['erro', 'pendente'].includes(i.status));
        $('#cp-limpar').hidden = ocupado || !itens.length;
    }

    function atualizarContagem() {
        const n = extrairListaProads($('#cp-lista').value).length;
        $('#cp-contagem').textContent = n ? `${n} PROAD${n > 1 ? 's' : ''} na lista.` : 'Nenhum PROAD na lista.';
    }

    function htmlResultado(r) {
        const classe = r.comErro || r.avisos.length ? 'aviso' : 'ok';
        const itens = [...r.avisos, ...r.errosArquivos.map(e => `Documento ${e.numero || '?'}: ${e.erro}`)];
        const nomes = r.partes > 1 ? `${r.partes} partes: ${r.nomesPartes.join(', ')}` : r.nomeZip;
        return `<div class="cp-resultado ${classe}"><b>ZIP baixado:</b> ${esc(nomes)}<br>`
            + `${r.baixados} de ${r.total} documentos e ${r.abasLidas} de ${ABAS.length} abas, ${esc(formatarBytes(r.tamanho))}.`
            + `${r.precisamOcr ? ` ${r.precisamOcr} documento(s) vão precisar de OCR (páginas sem texto ou imagens).` : ''}`
            + `${itens.length ? `<ul>${itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}</div>`;
    }

    async function coletarUm() {
        if (ESTADO.coletandoUm || ESTADO.lote?.rodando) return;
        if (!host) abrirPainel();
        const res = $('#cp-res-um');
        const numero = lerNumeroProad($('#cp-numero').value);
        if (!numero) { res.innerHTML = '<div class="cp-resultado erro">Digite o número do PROAD com o ano, como 12345/2026.</div>'; $('#cp-numero').focus(); return; }
        $('#cp-numero').value = numero;
        ESTADO.coletandoUm = true;
        travarBotoes();
        const prog = $('#cp-prog-um'), barra = prog.querySelector('.cp-barra > i'), msg = prog.querySelector('.cp-msg');
        prog.hidden = false; res.innerHTML = ''; barra.style.width = '2%'; msg.textContent = 'Abrindo a ficha…';
        novaExecucao();
        try {
            const r = await coletarProad(numero, {
                modo: modoAtual(),
                aoProgresso: (x) => {
                    msg.textContent = x.mensagem;
                    if (x.total) barra.style.width = `${Math.max(2, Math.round((x.atual / x.total) * 100))}%`;
                },
            });
            baixarBlob(r.blob, r.nomeZip);
            res.innerHTML = htmlResultado(r);
        } catch (e) {
            if (!(e instanceof ErroInterrompido)) console.error(LOG, e);
            res.innerHTML = e instanceof ErroInterrompido
                ? '<div class="cp-resultado aviso"><b>Coleta interrompida.</b> Nenhum ZIP foi baixado deste PROAD.</div>'
                : `<div class="cp-resultado erro"><b>A coleta não terminou.</b> ${esc(e.message)}</div>`;
        } finally {
            EXECUCAO = null;
            ESTADO.coletandoUm = false;
            prog.hidden = true;
            travarBotoes();
        }
    }

    function parar() {
        if (!EXECUCAO) return;
        pararExecucao();
        if (ESTADO.lote?.rodando) { ESTADO.lote.mensagem = 'Parando…'; renderLote(); }
    }

    function escolherArquivoDeLista() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx,.xlsm,.xls,.ods,.csv,.txt';
        input.style.display = 'none';
        input.addEventListener('change', async () => {
            const arq = input.files?.[0];
            input.remove();
            if (!arq) return;
            try {
                LISTA = lerArquivoDeLista(await arq.arrayBuffer(), arq.name);
                gravarJson(CONFIG.chaveLista, LISTA);
                montarFiltros();
                if (LISTA.tipo === 'generica') aplicarFiltro();
                atualizarContexto();
            } catch (e) {
                console.error(LOG, e);
                const box = $('#cp-filtros');
                box.hidden = false;
                box.innerHTML = `<div class="cp-resultado erro"><b>A lista não foi importada.</b> ${esc(e.message)}</div>`;
            }
        });
        input.addEventListener('cancel', () => input.remove(), { once: true });
        document.body.appendChild(input);
        input.click();
    }

    function montarFiltros() {
        const box = $('#cp-filtros');
        if (!LISTA) { box.hidden = true; return; }
        if (LISTA.tipo === 'generica') {
            box.innerHTML = `<div>Lista importada: ${esc(LISTA.arquivo)} (${LISTA.proads.length} PROADs, de ${esc(LISTA.origem)}).</div>`
                + '<div class="cp-linha"><button class="cp-btn" type="button" data-acao="usar-filtro">Pôr estes PROADs na lista</button></div>';
            box.hidden = false;
            return;
        }
        const procs = LISTA.processos || [];
        const evento = (p) => p.evento || 'Sem evento';
        const eventos = [...new Set(procs.map(evento))];
        const conta = (ev) => new Set(procs.filter(p => evento(p) === ev).map(p => p.proad)).size;
        const total = new Set(procs.map(p => p.proad)).size;
        box.innerHTML = `<div>Planilha de controle importada: ${esc(LISTA.arquivo)} (${total} PROADs).</div>`
            + eventos.map(ev => `<label><input type="checkbox" data-evento="${esc(ev)}" checked> ${esc(ev)} (${conta(ev)})</label>`).join('')
            + '<label><input type="checkbox" id="cp-so-finalizados"> Só os finalizados, que já têm o resultado da análise</label>'
            + '<div class="cp-linha"><button class="cp-btn" type="button" data-acao="usar-filtro">Pôr estes PROADs na lista</button></div>';
        box.hidden = false;
    }

    function aplicarFiltro() {
        let lista = [];
        if (LISTA?.tipo === 'generica') lista = [...LISTA.proads];
        else if (LISTA?.tipo === 'controle') {
            const marcados = new Set([...raiz.querySelectorAll('#cp-filtros [data-evento]:checked')].map(i => i.dataset.evento));
            const soFinalizados = !!$('#cp-so-finalizados')?.checked;
            lista = [...new Set((LISTA.processos || [])
                .filter(p => marcados.has(p.evento || 'Sem evento') && (!soFinalizados || /finaliz/i.test(p.situacao)))
                .map(p => p.proad))];
        }
        $('#cp-lista').value = lista.join('\n');
        atualizarContagem();
    }

    // A fila fica guardada no Tampermonkey: sobrevive a recarregar a página ou perder a sessão.
    function salvarLote() {
        const l = ESTADO.lote;
        if (!l) { gravarJson(CONFIG.chaveLote, null); return; }
        gravarJson(CONFIG.chaveLote, {
            criadoEm: l.criadoEm,
            itens: l.itens.map(i => ['fila', 'andamento'].includes(i.status)
                ? { numero: i.numero, status: 'pendente', detalhe: 'não coletado' }
                : { numero: i.numero, status: i.status, detalhe: i.detalhe, resultado: i.resultado || null }),
        });
    }
    function restaurarLote() {
        const salvo = lerJson(CONFIG.chaveLote, null);
        if (!salvo?.itens?.length) return;
        ESTADO.lote = { criadoEm: salvo.criadoEm, itens: salvo.itens, rodando: false, mensagem: '' };
        const pendentes = salvo.itens.filter(i => ['pendente', 'erro'].includes(i.status)).length;
        if (pendentes) ESTADO.lote.mensagem = `Fila guardada de ${salvo.criadoEm ? dataHoraBr(new Date(salvo.criadoEm)) : 'uma coleta anterior'}: clique em Retomar pendentes para continuar.`;
        if (!$('#cp-lista').value) { $('#cp-lista').value = salvo.itens.map(i => i.numero).join('\n'); atualizarContagem(); }
        renderLote();
    }
    function limparFila() {
        if (ESTADO.lote?.rodando) return;
        ESTADO.lote = null;
        salvarLote();
        $('#cp-fila').hidden = true;
        $('#cp-fila').innerHTML = '';
        $('#cp-resumo-lote').textContent = '';
        travarBotoes();
    }

    function renderLote() {
        const l = ESTADO.lote;
        if (!l || !raiz) return;
        const ol = $('#cp-fila');
        ol.hidden = false;
        ol.innerHTML = l.itens.map(it => `<li class="st-${it.status}"><span class="num">${esc(it.numero)}</span><span class="det">${esc(ROTULO_STATUS[it.status] || it.status)}${it.detalhe ? `: ${esc(it.detalhe)}` : ''}</span></li>`).join('');
        const conta = (s) => l.itens.filter(i => i.status === s).length;
        const feitos = conta('ok') + conta('aviso');
        const partes = [`${feitos} de ${l.itens.length} coletados`];
        if (conta('aviso')) partes.push(`${conta('aviso')} com aviso`);
        if (conta('erro')) partes.push(`${conta('erro')} com erro`);
        if (conta('pendente')) partes.push(`${conta('pendente')} pendente${conta('pendente') > 1 ? 's' : ''}`);
        $('#cp-resumo-lote').textContent = (l.mensagem ? `${l.mensagem} ` : '') + partes.join(', ') + '.';
        travarBotoes();
    }

    async function iniciarLote(soPendentes) {
        if (ESTADO.lote?.rodando || ESTADO.coletandoUm) return;
        let alvo;
        if (soPendentes && ESTADO.lote) {
            alvo = ESTADO.lote.itens.filter(i => ['pendente', 'erro'].includes(i.status)).map(i => i.numero);
        } else {
            alvo = extrairListaProads($('#cp-lista').value);
            if (!alvo.length) { $('#cp-resumo-lote').textContent = 'Cole pelo menos um número de PROAD, como 12345/2026.'; return; }
            ESTADO.lote = { criadoEm: new Date().toISOString(), itens: alvo.map(numero => ({ numero, status: 'fila', detalhe: '' })) };
        }
        const lote = ESTADO.lote;
        lote.rodando = true;
        lote.mensagem = '';
        const ex = novaExecucao();
        const modo = modoAtual();
        const vez = new Set(alvo);
        for (const it of lote.itens) if (vez.has(it.numero)) { it.status = 'fila'; it.detalhe = ''; }
        renderLote();
        salvarLote();
        let sessaoCaiu = false;
        for (const it of lote.itens) {
            if (ex.parar) break;
            if (!vez.has(it.numero)) continue;
            it.status = 'andamento';
            it.detalhe = 'abrindo a ficha';
            renderLote();
            try {
                const r = await coletarProad(it.numero, {
                    modo,
                    aoProgresso: (x) => { it.detalhe = x.total ? `documento ${x.atual} de ${x.total}` : x.mensagem; renderLote(); },
                });
                baixarBlob(r.blob, r.nomeZip);
                it.resultado = { total: r.total, baixados: r.baixados, comErro: r.comErro, partes: r.partes, tamanho: r.tamanho, nomeZip: r.nomesPartes.join(' + '), avisos: r.avisos.join(' | ') };
                it.status = r.comErro || r.avisos.length ? 'aviso' : 'ok';
                it.detalhe = `${r.baixados} de ${r.total} documentos, ${formatarBytes(r.tamanho)}${r.partes > 1 ? `, em ${r.partes} partes` : ''}${r.comErro ? `, ${r.comErro} com erro` : ''}${r.avisos.length ? `. ${r.avisos[0]}` : ''}`;
            } catch (e) {
                if (e instanceof ErroSessao) {
                    it.status = 'pendente'; it.detalhe = 'a sessão expirou';
                    sessaoCaiu = true;
                    ex.parar = true;
                } else if (e instanceof ErroInterrompido) {
                    it.status = 'pendente'; it.detalhe = 'interrompido';
                } else {
                    console.error(LOG, it.numero, e);
                    it.status = 'erro'; it.detalhe = e.message;
                }
            }
            renderLote();
            salvarLote();
            if (!ex.parar) await esperar(CONFIG.pausaEntreProadsMs);
        }
        for (const it of lote.itens) if (['fila', 'andamento'].includes(it.status)) { it.status = 'pendente'; it.detalhe = 'não coletado'; }
        lote.rodando = false;
        lote.mensagem = sessaoCaiu
            ? 'O PROAD pediu login: a sessão expirou. Entre de novo no PROAD em outra aba e clique em Retomar pendentes.'
            : ex.parar ? 'Coleta parada.' : 'Coleta terminada.';
        EXECUCAO = null;
        renderLote();
        salvarLote();
    }

    function baixarResumo() {
        const l = ESTADO.lote;
        if (!l) return;
        const comControle = LISTA?.tipo === 'controle';
        const linhas = [['PROAD', 'Situação da coleta', 'Detalhe', 'Documentos na ficha', 'Baixados', 'Com erro', 'Partes', 'Tamanho (bytes)', 'Arquivo(s) ZIP', 'Avisos',
            ...(comControle ? ['Evento (controle)', 'Contrato', 'Contratada', 'Situação no controle'] : [])]];
        for (const it of l.itens) {
            const r = it.resultado || {}, c = processoNaLista(it.numero) || {};
            linhas.push([it.numero, ROTULO_STATUS[it.status] || it.status, it.detalhe, r.total ?? '', r.baixados ?? '', r.comErro ?? '', r.partes ?? '', r.tamanho ?? '', r.nomeZip ?? '', r.avisos ?? '',
                ...(comControle ? [c.evento || '', c.contrato || '', c.contratada || '', c.situacao || ''] : [])]);
        }
        baixarBlob(new Blob([paraCsv(linhas)], { type: 'text/csv;charset=utf-8' }), `Resumo_coleta_PROADs_${carimbo()}.csv`);
    }

    /* Ícone discreto no canto de todas as páginas do PROAD: um clique abre o painel. Fica à
     * esquerda do ícone "CV" do Robô Conta Vinculada quando ele está na tela. */
    let iconeHost = null;
    const iconeLigado = () => lerJson(CONFIG.chaveIcone, true) !== false;
    const CSS_ICONE = `
        :host { all: initial; }
        button { position: fixed; right: var(--cp-direita, 18px); bottom: 18px; z-index: 2147482999; width: 40px; height: 40px; padding: 0;
            display: grid; place-items: center; border-radius: 50%; border: 2px solid #4a90c2; background: #1f4e79; color: #fff; cursor: pointer; opacity: .55;
            box-shadow: 0 4px 12px rgba(18, 40, 66, .25); transition: opacity .15s ease, transform .15s ease; }
        button:hover, button:focus-visible { opacity: 1; transform: scale(1.06); }
        button:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
        svg { width: 20px; height: 20px; }
        @media (prefers-reduced-motion: reduce) { button { transition: none; } button:hover { transform: none; } }
    `;
    function montarIcone() {
        if (!document.body || !iconeLigado()) { atualizarIcone(); return; }
        if (!iconeHost) {
            iconeHost = document.createElement('div');
            iconeHost.id = 'cp-icone-host';
            const r = iconeHost.attachShadow({ mode: 'open' });
            aplicarEstilo(r, CSS_ICONE);
            const b = document.createElement('button');
            b.type = 'button';
            b.title = NOME;
            b.setAttribute('aria-label', `Abrir o ${NOME}`);
            const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '2.2'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true');
            for (const d of ['M12 4v11', 'M7.5 10.5 12 15l4.5-4.5', 'M5 19h14']) { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.appendChild(p); }
            b.appendChild(svg);
            b.addEventListener('click', abrirPainel);
            r.appendChild(b);
        }
        if (!iconeHost.isConnected) document.body.appendChild(iconeHost);
        atualizarIcone();
    }
    function posicionarIcone() {
        if (!iconeHost) return;
        const cvNaTela = ['cv-icone-host', 'cv-conector-host'].some(id => { const cv = document.getElementById(id); return !!cv && cv.isConnected && cv.style.display !== 'none' && cv.style.visibility !== 'hidden'; });
        iconeHost.style.setProperty('--cp-direita', cvNaTela ? '66px' : '18px');
    }
    function atualizarIcone() {
        if (!iconeHost) return;
        const painelAberto = !!host && !host.hidden;
        iconeHost.style.display = iconeLigado() && !painelAberto ? '' : 'none';
        posicionarIcone();
    }

    /* =====================================================================================
     * 9. ATIVAÇÃO: ícone, menu do Tampermonkey, palavra digitada e #coletor-proad na URL
     * ===================================================================================== */
    let digitado = '', zerarDigitado = null;
    const alvoReal = (e) => (e.composedPath ? e.composedPath()[0] : null) || e.target;
    const ehCampo = (el) => !!el && el.nodeType === 1 && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

    // Só olha o que é digitado fora de campos (nunca senhas ou formulários) e guarda no
    // máximo 30 letras na memória, apagadas depois de 2 s sem digitar.
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.altKey || e.metaKey || !e.key || e.key.length !== 1) return;
        if (ehCampo(alvoReal(e))) return;
        digitado = (digitado + e.key.toLowerCase()).slice(-30);
        clearTimeout(zerarDigitado);
        zerarDigitado = setTimeout(() => { digitado = ''; }, 2000);
        const t = semAcento(digitado);
        if (CONFIG.palavras.some(p => t.endsWith(p))) { digitado = ''; abrirPainel(); }
    }, true);

    try {
        GM_registerMenuCommand(`📦 Abrir o ${NOME}`, abrirPainel);
        GM_registerMenuCommand('📦 Coletar este PROAD agora', () => { abrirPainel(); coletarUm(); });
        GM_registerMenuCommand('👁️ Mostrar ou ocultar o ícone do Coletor', () => { gravarJson(CONFIG.chaveIcone, !iconeLigado()); montarIcone(); });
    } catch (e) { console.warn(LOG, 'menu do Tampermonkey indisponível:', e); }

    if (new RegExp(CONFIG.hashAbrir, 'i').test(location.hash)) {
        const abrir = () => {
            abrirPainel();
            try { history.replaceState(history.state, '', location.href.replace(/#.*$/, '')); } catch (_) { /* nada */ }
        };
        if (document.readyState !== 'loading') abrir(); else document.addEventListener('DOMContentLoaded', abrir, { once: true });
    }

    // Se o PROAD trocar a página inteira por AJAX, o ícone e o painel voltam para o lugar.
    montarIcone();
    try {
        new MutationObserver(() => {
            if (!document.body) return;
            if (iconeHost && iconeLigado() && !iconeHost.isConnected) document.body.appendChild(iconeHost);
            if (host && !host.isConnected) document.body.appendChild(host);
            posicionarIcone();
        }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) { console.warn(LOG, 'observador do ícone indisponível:', e); }
    setInterval(posicionarIcone, 2000);

    console.log(LOG, `carregado (v${VERSAO}). Clique no ícone de download no canto da página ou use o menu do Tampermonkey.`);

    // Gancho para os testes automáticos; no Tampermonkey esta variável não existe.
    if (window.__CP_TESTE__) {
        window.__cpTeste = {
            CONFIG, ABAS, lerNumeroProad, extrairListaProads, dadosDaFicha, limparTextoAba, localizarTabelaDocumentos, mapearColunas,
            lerLinhaDocumento, infoPaginacao, configTabela, detectarFormato, textoDoPdf, textoIlegivel, textoDePlanilha, textoDeDocumento,
            montarZip, lerArquivoDeLista, coletarProad, proadDaPagina, abrirPainel, fecharPainel, coletarUm, iniciarLote, parar,
            estado: ESTADO, definirLista: (l) => { LISTA = l; }, novaExecucao, pararExecucao,
        };
    }
})();
