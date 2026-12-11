// ==UserScript==
// @name         SIGEO - Robô Conta Vinculada
// @namespace    http://tampermonkey.net/
// @version      0.8.8
// @updateURL    https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/SIGEO-Robo-ContaVinculada.user.js
// @downloadURL  https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/SIGEO-Robo-ContaVinculada.user.js
// @description  v0.8.8: rescisão com releitura OCR de tabelas, ateste por contrato e período, folha analítica independente, pagamentos e custos rastreáveis e modelo SGCV com entradas verificadas. v0.8.6: rescisão com revisão OCR local, certidão e demonstrativo. v0.8.5: rescisão — leitura TRCT por códigos, conferência individual, fontes e alertas de datas. v0.8.4: aviso de atualização no PROAD, sem bloquear a conferência. v0.8.0: piloto de rescisão, extração do pedido e memória auxiliar com fórmulas, preservando o módulo 13º. v0.7.33: libera seleção após identificação inicial; seleção efetiva coerente com finalidade; leitura documental independente para outros resgates sem cálculo automático. v0.7.32: tabelas de PDF giradas; atestes com contratos sucessivos; relatório anual de INSS da empresa separado do S-5001, com consenso OCR; comprovante eletrônico SISBB e detecção de glifos codificados. v0.7.31: INSS anual não aplicável à primeira parcela identificado no Excel; FGTS consolidado classificado como documentação pendente; avisos de revisão humana separados de falha de leitura. v0.7.30: manifestações da empresa selecionadas como esclarecimento; corte de avos vinculado à CI da gestão; complementos informados separados de pagamento comprovado; CCT e FGTS com motivo específico no resumo. v0.7.29: fontes de documentos mistos selecionadas pelo conteúdo; relatório de pagamentos por NSU e retorno BB; FGTS mensal com 13º consolidado tratado como pendência de separação; revisão de saldo com continuação e recortes. v0.7.28: revisão de saldo retomável; prazos e interrupção nas etapas de PDF/OCR; leitor encerrado não é reconfigurado; leituras e consensos preservados. v0.7.27: avos explícitos da empresa/INSS em esclarecimento da gestão; CPF sem pontuação no ateste; autenticação Itaú com barra introduzida pelo OCR, exigindo transferência efetuada, data e identidade. v0.7.26: folha Pessoal+ (Rio Minas) volta a ser lida quando o layout 'Funcionário' acha blocos por engano. v0.7.25: aplica consenso ao principal FGTS já lido com erro; reavalia leituras guardadas do SIGEC com TotalRetido; preserva valores anteriores e fontes. v0.7.24: custos com contrato na Totalizadora e abreviação INSAL; saldos e FGTS com releitura dirigida; comprovantes BB, Caixa e Itaú; diagnóstico de S-5001 sem identificação individual. v0.7.23: pendências bancárias e ausências do FGTS no resumo, painel e exportações; retorno do Bradesco identificado como evidência sem liquidação confirmada; situação do cálculo separada da conferência. v0.7.22: reconhecimento de retorno efetivado da Caixa com erros de OCR no status e nome truncado; vínculo por prefixo único e líquido conferido, sem aprovar retorno sem inconsistência como crédito efetivado. v0.7.21: usa a releitura da própria folha quando ela resolve salário-base acima da rubrica básica proporcional, mantendo CPF, exercício e fechamento de rubricas/bases/líquido. v0.7.20: identidade canônica do empregado nas releituras bancárias; reaplicação do OCR já confirmado após recuperar a folha, sem repetir a leitura da imagem. v0.7.19: releitura automática da folha analítica na imagem original; números monetários sem truncamento; recuperação de tabelas bancárias; retorno efetivado tem prioridade; revisão por linha com consenso entre modos OCR. v0.7.18: contratos com ponto/hífen e memória de custos equivalentes; ateste marcado com x; cifras de fonte codificada recuperadas por mapa único validado pelos CPFs; S-5001 anual separado das remunerações por período e com continuação entre páginas; CPF com pontuação de OCR no lote bancário. v0.7.17: contrato em formatos equivalentes; ateste com CPF em outra linha; transferência única das duas parcelas; CAIXA TEV/Pix; PER/DCOMP com acréscimos separado do principal; página branca sem OCR. v0.7.16: técnico com palavra separada no ateste; associação exata de custos pelo posto atestado; vigência de aplicação explicada na pendência. v0.7.15: pedido ajustado mais recente; PER/DCOMP com fonte codificada lida sem novo OCR; separadores do total SIGEC; diagnóstico por causa e memória dos encargos. v0.7.14: CPF com pontuação a mais no SIGEC digitalizado; posto do ateste com outra redação. v0.7.13: SIGEC digitalizado com mais de uma faixa de RAT; acúmulo de função como adicional; retorno com 'PAGAMENTO EFETUADO'. v0.7.12: S-5001 analítico digitalizado (OCR); rubrica '13º Salário Integral' reconhecida como básica. v0.7.11: a conferência não para esperando confirmação quando falta uma fonte; segue e aponta a falta. v0.7.10: comprovantes da CAIXA (SIACC), de carga bancária e recibos; nomes de comprovante abreviados ou com erro; texto embaralhado vai para OCR. v0.7.9: relatório do SIGEC digitalizado aceito quando o cabeçalho sai com erro de OCR. v0.7.8: PROAD de fiscalização da conta vinculada é reconhecido e o 13º é conferido só no seu bloco; a leitura dos demais documentos não faz OCR de peças posteriores à SGCV e tem prazo. v0.7.7: o OCR guardado sai por tempo sem uso, não por ordem de gravação; documento só entra pelo conteúdo quando tem a estrutura da fonte. v0.7.6: ao abrir, mostra do que se trata o pedido e o período (resumo do PROAD, nomes dos documentos e solicitação); lê também os documentos que ficavam de fora; confere a folha digitalizada com S-5001 e GFD quando o OCR troca dígitos; liga comprovantes com nome cortado ou abreviado, do lote e do comprovante digitalizado do BB; cada pendência indica a causa (leitura, documento, divergência ou revisão). v0.7.5: assunto e exercício ao abrir o pedido; resultado explicado por etapa e trabalhador; detecta comprovantes com texto parcial; leitura Pessoal+ com colunas e antecipação; OCR com fundo cinza tratado, cache incremental e revisão sem repetição improdutiva. Preserva coleta, custos, memória Excel e comparação independente com a SGCV.
// @match        https://proad.trt3.jus.br/*
// @noframes
// @run-at       document-idle
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_setClipboard
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_getResourceText
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @resource     CV_OCRAD https://raw.githubusercontent.com/antimatter15/ocrad.js/41daf0d2c2d0fc46db0633a6c6516af779b9f0bc/ocrad.js
// @resource     CV_XLSX_WORKER https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
// ==/UserScript==

/* =========================================================================================
 * Robô Conta Vinculada (TRT3 / SGCV)
 *
 * Roda só nas páginas do PROAD: lá as requisições são da mesma origem e passam pelo filtro
 * anti-CSRF (mesma arquitetura do trabalhador PROAD do robô Terceirizados, que já busca o
 * TRD em produção). Os prefixos de id e de estilo são "cv-" e o painel fica num Shadow DOM,
 * então nada aqui interfere no PROAD nem no robô Terceirizados.
 *
 * Partes:  1. Configuração   2. Utilidades   3. PROAD   4. Arquivos e texto   5. ZIP
 *          6. Planilha de controle   7. Módulo Coletor   8. Painel   9. Ativação
 * Quando o robô crescer, cada parte pode virar um arquivo próprio carregado por @require.
 * ========================================================================================= */
(function () {
    'use strict';
    if (window !== window.top) return;

    const VERSAO = '0.8.8';
    const LOG = '[Robô CV]';

    // v0.8.4: aviso de atualização independente da conferência e do PROAD.
    function cvVersaoMaior(nova, atual) {
        const valida = v => /^\d+(?:\.\d+)*$/.test(v);
        if (!valida(nova) || !valida(atual)) return false;
        const a = nova.split('.').map(Number), b = atual.split('.').map(Number);
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
        }
        return false;
    }
    function cvVerificarAtualizacao() {
        if (typeof GM_xmlhttpRequest !== 'function') return;
        const url = 'https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDST/SIGEO-Robo-ContaVinculada.user.js';
        try {
            GM_xmlhttpRequest({
                method: 'GET', url: url + '?t=' + Date.now(), anonymous: true, timeout: 12000,
                onload: r => {
                    if (r.status !== 200 || typeof r.responseText !== 'string') return;
                    const cab = r.responseText.match(/^\uFEFF?\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/);
                    const nova = cab?.[0].match(/^\/\/\s*@version\s+([\d.]+)\s*$/m)?.[1];
                    if (!nova || !cvVersaoMaior(nova, VERSAO)) return;
                    const mostrar = () => {
                        if (!document.body || document.getElementById('cv-aviso-atualizacao')) return;
                        const faixa = document.createElement('div');
                        faixa.id = 'cv-aviso-atualizacao';
                        faixa.setAttribute('role', 'status');
                        faixa.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#d97706;color:#fff;padding:8px 12px;font:14px sans-serif;z-index:999999;text-align:center;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap';
                        const link = document.createElement('a');
                        link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
                        link.style.cssText = 'color:#fff;text-decoration:underline;font:inherit';
                        link.textContent = 'SIGEO - Robô Conta Vinculada: nova versão ' + nova + ' disponível (você está na ' + VERSAO + '). Clique aqui para atualizar.';
                        const fechar = document.createElement('button');
                        fechar.type = 'button'; fechar.textContent = '×'; fechar.setAttribute('aria-label', 'Dispensar aviso nesta página');
                        fechar.style.cssText = 'background:transparent;color:#fff;border:1px solid #fff;border-radius:4px;cursor:pointer;font:18px sans-serif;padding:0 6px';
                        fechar.addEventListener('click', () => faixa.remove());
                        faixa.append(link, fechar); document.body.appendChild(faixa);
                    };
                    if (document.body) mostrar(); else document.addEventListener('DOMContentLoaded', mostrar, { once: true });
                }
            });
        } catch (_) { /* indisponibilidade do GitHub nunca interrompe o robô */ }
    }
    cvVerificarAtualizacao();

    /* =====================================================================================
     * 1. CONFIGURAÇÃO
     * ===================================================================================== */
    const CONFIG = {
        palavras: ['conta vinculada', 'contavinculada'], // digitadas fora dos campos, abrem o painel
        hashAbrir: 'robo-cv',                             // ...#robo-cv na URL abre o painel ao carregar
        pausaEntreArquivosMs: 350,                        // gentileza com o servidor do PROAD
        pausaEntreProadsMs: 1500,
        tempoFichaMs: 45000,
        tempoArquivoMs: 120000,
        tempoTextoMs: 90000,
        maxPaginasTexto: 400,
        linhasPorPedido: 1000,                            // paginação: pede a lista inteira de uma vez
        chaveControle: 'cv_controle_v1',
        chaveOpcoes: 'cv_opcoes_v1',
        chaveIcone: 'cv_icone_v1',
    };

    // Módulos do robô: a conferência do 13º é a primeira implementação. Coleta em Ferramentas.
    const MODULOS = [
        { id: 'coletor', nome: 'Coletor do PROAD', situacao: 'pronto' },
        { id: 'decimo', nome: '13º salário', situacao: 'conferência e diagnóstico' },
        { id: 'ferias', nome: 'Férias', situacao: 'planejado' },
        { id: 'rescisao', nome: 'Rescisão', situacao: 'piloto — análise preliminar' },
        { id: 'saldo', nome: 'Saldo remanescente', situacao: 'planejado' },
    ];

    if (typeof pdfjsLib !== 'undefined') {
        // Mesma versão do @require; sem isso o getDocument() falha (visto no robô Terceirizados).
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    /* =====================================================================================
     * 2. UTILIDADES
     * ===================================================================================== */
    const esperar = (ms) => new Promise(r => setTimeout(r, ms));
    const ceder = () => new Promise(r => { if (typeof MessageChannel !== 'function') return setTimeout(r, 0); const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
    // Mantém uma Web Lock durante a conferência, quando o navegador oferece essa API.
    function cvSegurarAba() {
        if (!navigator.locks?.request) return () => {};
        let soltar = () => {}; const segurando = new Promise(r => { soltar = r; });
        navigator.locks.request('sigeo-cv-conferencia', { mode: 'shared' }, () => segurando).catch(() => {});
        return soltar;
    }
    const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Caracteres de uso privado são ícones de fonte (ex.: \uf02d no PROAD), não texto.
    const limparTexto = (s) => String(s ?? '').replace(/[\uE000-\uF8FF]/g, ' ').replace(/[\s\u00a0]+/g, ' ').trim();
    const normalizar = (s) => limparTexto(semAcento(s)).toLowerCase();
    const dois = (n) => String(n).padStart(2, '0');
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
    const paraCsv = (linhas) => '\ufeff' + linhas.map(l => l.map(csvCampo).join(';')).join('\r\n');

    // "20722/2026", "20722-2026", "PROAD n. 20722 / 2026" -> "20722/2026". Datas (19/08/2026) não casam.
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
                const r = await fetch(url, { credentials: 'include', ...opcoes, signal: ctrl.signal });
                const buf = await r.arrayBuffer();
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
        return new DOMParser().parseFromString(html, 'text/html');
    }

    const ABAS_EXTRAS = [
        {
            arquivo: '00_ficha_do_processo.txt', rotulo: 'Ficha do Processo',
            teste: (v, r) => /ficha\s+do\s+processo/i.test(r) || (/processo/i.test(v) && !/documento|participante|hist|altera|providenc/i.test(v)),
        },
        { arquivo: '00_historico_de_eventos.txt', rotulo: 'Histórico de Eventos', teste: (v, r) => /hist/i.test(r) || /hist/i.test(v) },
    ];

    async function lerAbasExtras(ficha, avisos) {
        const extras = [];
        for (const aba of ABAS_EXTRAS) {
            try {
                const d = await lerAba(ficha, aba.teste);
                if (!d) { avisos.push(`Aba "${aba.rotulo}" não encontrada na ficha.`); continue; }
                extras.push({ arquivo: aba.arquivo, texto: `${aba.rotulo} do PROAD ${ficha.numero}\n\n${limparTextoAba(htmlParaTexto(d))}` });
            } catch (e) {
                if (e instanceof ErroSessao) throw e;
                avisos.push(`Aba "${aba.rotulo}" não lida: ${e.message}`);
            }
            await esperar(300);
        }
        return extras;
    }

    function nomeDoContentDisposition(h) {
        if (!h) return '';
        let m = h.match(/filename\*\s*=\s*([^']*)'[^']*'([^;]+)/i);
        if (m) { try { return decodeURIComponent(m[2].trim().replace(/^"|"$/g, '')); } catch (_) { /* segue */ } }
        m = h.match(/filename\s*=\s*"([^"]*)"/i) || h.match(/filename\s*=\s*([^;]+)/i);
        if (!m) return '';
        let n = m[1].trim();
        // Cabeçalho em UTF-8 lido como Latin-1 ("RelaÃ§Ã£o") volta ao normal.
        try { if (/[\u00c2-\u00f4][\u0080-\u00bf]/.test(n)) n = decodeURIComponent(escape(n)); } catch (_) { /* mantém */ }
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

    /* =====================================================================================
     * 4. ARQUIVOS E TEXTO
     * ===================================================================================== */
    const JA_COMPRIMIDOS = new Set(['pdf', 'xlsx', 'xlsm', 'docx', 'pptx', 'odt', 'ods', 'zip', 'jpg', 'png', 'gif', 'p7s']);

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

    // Linhas na posição em que aparecem na página (mesma lógica do módulo Prev do robô
    // Terceirizados): os módulos de conferência vão ler este mesmo texto.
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
        // Pedaços de palavra separados pelo ajuste de espaçamento da fonte ("V AL OR", "T otalizador", "S er E mitida")
        // voltam a formar a palavra quando, na página, não há espaço entre eles (folga menor que 10% da altura da letra).
        const texto = linhas.map(l => {
            const ordenados = l.itens.sort((a, b) => (a.x - b.x) || (a.ordem - b.ordem));
            let out = '';
            ordenados.forEach((it, i) => {
                const ant = ordenados[i - 1];
                // Só junta o que parece pedaço da mesma palavra: "T"+"otalizador", "V"+"AL"+"OR", "RECEIT"+"A".
                // Nome seguido de rótulo ("OLIVEIRA"+"Situação") continua separado.
                const fim = ant ? (ant.texto.match(/[A-Za-zÀ-ÿ]+$/) || [''])[0] : '', ini = (it.texto.match(/^[A-Za-zÀ-ÿ]+/) || [''])[0];
                const pedaco = fim && ini && (/^[a-zà-ÿ]/.test(ini) ? fim.length <= 2 && /^[A-ZÀ-Ý]/.test(fim)
                    : /^[A-ZÀ-Ý]+$/.test(fim) && /^[A-ZÀ-Ý]+$/.test(ini) && (fim.length <= 2 || ini.length <= 2) && !/^[A-ZÀ-Ý]+\s*:/.test(it.texto));
                const junto = ant && pedaco && !ant.fimEspaco && !it.inicioEspaco && ant.larg > 0 && it.x - (ant.x + ant.larg) < 0.1 * Math.max(ant.alt, it.alt);
                out += (i && !junto ? ' ' : '') + it.texto;
            });
            return out.replace(/\s+/g, ' ').trim();
        }).join('\n');
        return girar ? cvRotulosPdfGirado(texto) : texto;
    }
    function cvRotulosPdfGirado(texto) {
        // Normaliza somente rótulos conhecidos do FGTS. Os nomes e as cifras da
        // tabela permanecem como vieram do PDF, inclusive divergências.
        if (!/Detalhe da Guia [^\n]{0,16}mitida/i.test(texto)) return texto;
        const rotulos=['Detalhe da Guia a Ser Emitida','Detalhe da Guia Emitida','Qtd. Trabalhadores FGTS',
            'Nome Empregador','Vencimento da Guia','Total da Guia (FGTS + Consignado)','Total da Guia (FGTS)',
            'Número da Guia','Relação de Trabalhadores','Total do Estabelecimento','Total do Tomador',
            'Estabelecimento','Empregador','Tomador','Total FGTS'];
        for (const rotulo of rotulos) {
            const re=rotulo.replace(/\s/g,'').split('').map(c=>c.replace(/[$.*+?^{}()|[\]\\]/g,'\\$&')).join('[ \\t]*');
            texto=texto.replace(new RegExp(re+'[ \\t]*(?=:|\\n|$)','gi'),rotulo);
        }
        return texto;
    }

    const paginaSemTexto = (t) => String(t || '').replace(/\s/g, '').length < 20;

    // v0.1.1: PDF com fonte sem mapeamento devolve "C ? Ä C Å..." (visto na CE-SELD-160-2026).
    // Página assim conta como ilegível e vai para OCR nos módulos de conferência.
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
            const senha = /password/i.test(`${e?.name} ${e?.message}`);
            return { erro: senha ? 'PDF protegido por senha' : (e?.message || String(e)), paginas: [], total: 0 };
        } finally {
            clearTimeout(timer);
            try { Promise.resolve(tarefa.destroy()).catch(() => {}); } catch (_) { /* nada */ }
        }
    }

    function montarTxt(numeroProad, doc, leitura) {
        const linhas = [
            `PROAD ${numeroProad} | documento ${doc.numero || '?'} | ${doc.descricao}`,
            `Juntado por ${doc.cadastro || '?'} em ${doc.data || '?'} | ${leitura.total} página(s)${leitura.cortado ? ` (texto das ${leitura.paginas.length} primeiras)` : ''}`,
            `Texto lido pelo Robô Conta Vinculada v${VERSAO} (pdf.js, linhas montadas pela posição na página)`,
        ];
        leitura.paginas.forEach((t, i) => {
            const marca = paginaSemTexto(t) ? ' [sem texto: digitalizada ou com o texto convertido em desenho; precisa de OCR]'
                : textoIlegivel(t) ? ' [texto ilegível: fonte sem mapeamento; precisa de OCR]' : '';
            linhas.push('', `=== Página ${i + 1} ===${marca}`, t);
        });
        return '\ufeff' + linhas.join('\n').replace(/\r?\n/g, '\r\n');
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
     * 6. PLANILHA DE CONTROLE ("2 - CONTROLE 20xx - PROADs RESGATE.xlsx")
     *    Aba PROCESSOS DE RESGATE: evento, contrato, situação, valores e inconsistências.
     *    Aba Lista: contratos, PROAD da conta vinculada, conta na CEF e normas aplicáveis.
     *    Fica guardada no Tampermonkey e entra nos pacotes; os módulos de conferência vão usar.
     * ===================================================================================== */
    let CONTROLE = lerJson(CONFIG.chaveControle, null);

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
            res169: ic(/169\/2013/), res651: ic(/651\/2025/), aplicaIN136: ic(/^aplica-se in 136/),
            determinaIN136: ic(/^determina aplicacao in 136/), clausulaIN136: ic(/clausula de aplicacao in 136/),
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
                normas: {
                    'Res. CNJ 169/2013': v('res169'), 'Res. CNJ 651/2025': v('res651'), 'IN 136/2024': v('aplicaIN136'),
                    'IN 136/2024 (termo)': v('determinaIN136'), 'IN 136/2024 (cláusula)': v('clausulaIN136'),
                },
            });
        }
        return contratos;
    }

    function lerPlanilhaControle(buf, nomeArquivo) {
        if (typeof XLSX === 'undefined') throw new Error('a biblioteca de planilhas não carregou; recarregue a página');
        const wb = XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: true });
        const processos = lerAbaProcessos(wb), contratos = lerAbaContratos(wb);
        if (!processos.length && !contratos.length) throw new Error('não encontrei as abas "PROCESSOS DE RESGATE" e "Lista" desta planilha');
        return { arquivo: nomeArquivo, importadoEm: new Date().toISOString(), processos, contratos };
    }

    function processoNoControle(numero) {
        const lista = (CONTROLE?.processos || []).filter(p => p.proad === numero);
        return lista[lista.length - 1] || null;
    }
    function contratoPorProadCV(original) {
        return original ? (CONTROLE?.contratos || []).find(c => c.proadCV === original) || null : null;
    }
    function contratoPorCodigo(codigo) {
        const k = normalizar(codigo).replace(/\s/g, '');
        return k ? (CONTROLE?.contratos || []).find(c => normalizar(c.contrato).replace(/\s/g, '') === k) || null : null;
    }

    /* =====================================================================================
     * 7. MÓDULO COLETOR
     * ===================================================================================== */
    const ROTULO_STATUS = { fila: 'Na fila', andamento: 'Coletando', ok: 'Coletado', aviso: 'Coletado com aviso', erro: 'Erro', pendente: 'Pendente' };

    // Página da ficha como o PROAD devolveu, sem o ViewState e sem id de sessão: serve para
    // ajustar o robô se o PROAD mudar a tela.
    function mascararHtml(html) {
        return String(html || '')
            .replace(/(name="[^"]*faces\.ViewState"[^>]*?value=")[^"]*/g, '$1(removido)')
            .replace(/(value=")[^"]*("[^>]*?name="[^"]*faces\.ViewState")/g, '$1(removido)$2')
            .replace(/jsessionid=[^"'&;?#\s]+/gi, 'jsessionid=(removido)');
    }

    function leiaMe(numero, modo) {
        return [
            `Pacote do Coletor do PROAD (Robô Conta Vinculada v${VERSAO})`,
            `PROAD ${numero}, coletado em ${dataHoraBr()}, modo ${modo}.`,
            '',
            '00_indice.csv e 00_indice.json  documentos na ordem do PROAD: quem juntou, quando, formato, páginas e situação da leitura',
            '00_ficha_do_processo.txt       texto da aba Ficha do Processo (quando foi possível ler)',
            '00_historico_de_eventos.txt    texto da aba Histórico de Eventos (quando foi possível ler)',
            '00_pagina_da_ficha.html        a página da ficha como o PROAD devolveu (sem dados de sessão), para ajustar o robô',
            'arquivos/                      os documentos como estão no PROAD',
            'texto/                         o texto que o robô leu de cada PDF, página por página',
            modo === 'leve' ? '\nModo leve: só vêm os arquivos das planilhas e dos PDFs sem texto ou com texto ilegível; o resto está em texto/.' : '',
        ].join('\r\n');
    }

    async function coletarProad(numero, { modo = 'completo', aoProgresso = () => {}, sinal = {} } = {}) {
        aoProgresso({ mensagem: `Abrindo a ficha do PROAD ${numero}…` });
        const ficha = await lerFicha(numero);
        const paginaFicha = mascararHtml(ficha.html);
        const cab = dadosDaFicha(ficha.doc);
        aoProgresso({ mensagem: 'Lendo a lista de documentos…' });
        const lista = await listarDocumentos(ficha);

        if (numero === (ESTADO.proadPagina || proadDaPagina())?.numero) {
            const tela = documentosDaTela(), ids = new Set(lista.docs.map(d => d.idArquivo));
            const extras = tela.filter(d => !ids.has(d.idArquivo));
            if (extras.length) {
                lista.docs.push(...extras);
                lista.docs.sort(ordenarDocs);
                lista.avisos.push(`${extras.length} documento(s) vieram só da tela aberta.`);
            }
        }
        aoProgresso({ mensagem: 'Lendo as abas Ficha do Processo e Histórico de Eventos…' });
        const textosAbas = await lerAbasExtras(ficha, lista.avisos);

        const pasta = `PROAD_${proadNoArquivo(numero)}`;
        const arquivosZip = [], indice = [], usados = new Set();
        let semTexto = 0;
        for (let i = 0; i < lista.docs.length; i++) {
            if (sinal.parar) throw new ErroInterrompido();
            const doc = lista.docs[i];
            aoProgresso({ atual: i + 1, total: lista.docs.length, mensagem: `Documento ${i + 1} de ${lista.docs.length}: ${doc.numero ? `${doc.numero} - ` : ''}${doc.descricao}` });
            const reg = {
                numero: doc.numero, descricao: doc.descricao, cadastro: doc.cadastro, data: doc.data, assinatura: doc.tipo, idArquivo: doc.idArquivo,
                formato: '', tamanho: null, paginas: null, paginasSemTexto: null, paginasIlegiveis: null, arquivo: '', texto: '', nomeOriginal: '', situacao: 'ok', erro: '',
            };
            try {
                const arq = await baixarArquivoProad(doc.idArquivo);
                const fmt = detectarFormato(arq.bytes, arq.ctype, arq.nomeOriginal);
                let base = `${String(doc.numero || i + 1).padStart(3, '0')} - ${nomeSeguro(doc.descricao)}`;
                for (let n = 2; usados.has(base); n++) base = `${String(doc.numero || i + 1).padStart(3, '0')} - ${nomeSeguro(doc.descricao)} (${n})`;
                usados.add(base);
                Object.assign(reg, { formato: fmt, tamanho: arq.bytes.length, nomeOriginal: arq.nomeOriginal });

                let incluirArquivo = modo !== 'leve' || fmt !== 'pdf';
                if (fmt === 'pdf') {
                    const leitura = await textoDoPdf(arq.bytes);
                    if (leitura.erro) {
                        reg.erro = `texto não lido: ${leitura.erro}`;
                        incluirArquivo = true;
                    } else {
                        reg.paginas = leitura.total;
                        reg.paginasSemTexto = leitura.paginas.filter(paginaSemTexto).length;
                        reg.paginasIlegiveis = leitura.paginas.filter(textoIlegivel).length;
                        if (reg.paginasSemTexto || reg.paginasIlegiveis) { semTexto++; incluirArquivo = true; }
                        reg.texto = `texto/${base}.txt`;
                        arquivosZip.push({ nome: `${pasta}/${reg.texto}`, dados: montarTxt(numero, doc, leitura), data: doc.dataJuntada });
                    }
                }
                if (incluirArquivo) {
                    reg.arquivo = `arquivos/${base}.${fmt}`;
                    arquivosZip.push({ nome: `${pasta}/${reg.arquivo}`, dados: arq.bytes, comprimir: !JA_COMPRIMIDOS.has(fmt), data: doc.dataJuntada });
                }
            } catch (e) {
                if (e instanceof ErroSessao) throw e;
                reg.situacao = 'erro';
                reg.erro = e.message;
            }
            indice.push(reg);
            await esperar(CONFIG.pausaEntreArquivosMs);
        }

        const ctl = processoNoControle(numero);
        const contrato = contratoPorProadCV(cab.original) || (ctl ? contratoPorCodigo(ctl.contrato) : null);
        const metadados = {
            proad: numero,
            proadOriginal: cab.original,
            protocolo: cab.protocolo,
            protocoladoPor: cab.protocoladoPor,
            resumo: cab.resumo,
            situacaoNaFicha: cab.situacao,
            coletadoEm: new Date().toISOString(),
            robo: `Robô Conta Vinculada v${VERSAO}`,
            modo,
            planilhaDeControle: ctl ? { arquivo: CONTROLE?.arquivo, ...ctl } : null,
            contrato,
            lista: { documentosNaFicha: lista.total, documentosLidos: lista.docs.length, colunasReconhecidas: lista.mapa },
            avisos: lista.avisos,
            documentos: indice,
        };
        const csv = paraCsv([
            ['Nº', 'Descrição', 'Juntado por', 'Data da juntada', 'Assinatura', 'Formato', 'Tamanho (bytes)', 'Páginas', 'Páginas sem texto', 'Páginas ilegíveis', 'Arquivo no ZIP', 'Texto no ZIP', 'Nome original', 'idArquivo', 'Situação', 'Observação'],
            ...indice.map(r => [r.numero, r.descricao, r.cadastro, r.data, r.assinatura, r.formato, r.tamanho, r.paginas, r.paginasSemTexto, r.paginasIlegiveis, r.arquivo, r.texto, r.nomeOriginal, r.idArquivo, r.situacao, r.erro]),
        ]);
        arquivosZip.unshift(
            { nome: `${pasta}/00_LEIA-ME.txt`, dados: '\ufeff' + leiaMe(numero, modo) },
            { nome: `${pasta}/00_indice.csv`, dados: csv },
            { nome: `${pasta}/00_indice.json`, dados: JSON.stringify(metadados, null, 2) },
            ...textosAbas.map(t => ({ nome: `${pasta}/${t.arquivo}`, dados: '\ufeff' + t.texto.replace(/\r?\n/g, '\r\n') })),
            { nome: `${pasta}/00_pagina_da_ficha.html`, dados: paginaFicha },
        );
        aoProgresso({ atual: lista.docs.length, total: lista.docs.length, mensagem: 'Montando o ZIP…' });
        const blob = await montarZip(arquivosZip);
        const comErro = indice.filter(r => r.situacao === 'erro');
        return {
            numero, blob, nomeZip: `${pasta}_coleta_${carimbo()}.zip`,
            total: lista.total, baixados: indice.length - comErro.length, comErro: comErro.length,
            errosArquivos: comErro.map(r => ({ numero: r.numero, erro: r.erro })),
            semTexto, avisos: lista.avisos, tamanho: blob.size,
        };
    }

    /* =====================================================================================
     * 10. MÓDULO 13º SALÁRIO (primeira versão)
     *     Regras conferidas no PROAD 20722/2026 contra o Demonstrativo 278/2026:
     *     liberado = menor(valor solicitado, valor pago na folha, saldo retido no SIGEC);
     *     encargos = liberado × % de encargos, sem passar do pedido (2ª parcela e integral);
     *     terceirizado fora do detalhe da GFD da competência 13 = indeferido.
     *     Ainda não lê folha sem camada de texto (OCR fica para a próxima versão).
     * ===================================================================================== */
    const brNum = (s) => Number(String(s).replace(/\./g, '').replace(',', '.'));
    const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
    const fmtR = (n) => (n == null || Number.isNaN(n) ? '' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    const RE_LINHA_CPF = /^(\d{1,4}) (\d{3}\.\d{3}\.\d{3}-\d{2}) (.+)$/;
    // Primeira palavra do posto: separa o nome do terceirizado do posto e da localidade.
    const INICIO_POSTO = /\s(porteir[oa]|servente|recepcionista|copeir[oa]|gar[cç]om|gar[cç]onete|encarregad[oa]|supervisor[a]?|motorista|manobrista|cont[ií]nuo|auxiliar|operador[a]?|t[eé]cnic[oa]|assistente|editor[a]?|impressor[a]?|vigilante|brigadista|bombeir[oa]|jardineir[oa]|ascensorista|almoxarife|telefonista|mensageir[oa]|agente|ajudante|oficial|eletricista)\b/i;
    // Alguns PDFs separam o sufixo da palavra junto ao acento combinante: "operações" vira "operaçõ es".
    // A união é restrita a palavras conhecidas; não aproxima municípios nem cargos diferentes.
    const tokensPosto = (s) => normalizar(s).replace(/\boperaco\s+es\b/g,'operacoes').replace(/\bte\s+(cnic[oa]s?)\b/g,'te$1').replace(/\baux\.?(?=\s+administrativ)/g,'auxiliar')
        .replace(/\bsupervisor\(a\)|\bsupervisora\b/g,'supervisor')
        .replace(/\s*\/\s*(?:ac|al|ap|am|ba|ce|df|es|go|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)\b/g,' ')
        .replace(/\(cobertura\)/g, ' ').replace(/\btrt\s*(?:3|mg)\b\s*[-–]?/g,' ').split(/\s+/).filter(Boolean).sort().join(' ');

    function classificar13(doc, texto) {
        const t = texto || '';
        const d = normalizar(doc.descricao);
        // E-mails citam os documentos pelo nome; por isso os testes pedem o conteúdo do próprio documento.
        if (/atesta a juntada da documenta[cç][aã]o condicionante/i.test(t)) return 'condicionante';
        if (/DEMONSTRATIVO DE C[AÁ]LCULO/i.test(t) && /Resgate Conta Vinculada\s*-\s*13/i.test(t)) return 'demonstrativo';
        if (/Solicita[cç][aã]o de Resgate Conta Vinculada\s*-\s*13/i.test(t)) return 'pedido';
        if (/relatorioliberacaoanalitico|Reten[cç][aã]o de 13º Sal[aá]rio/i.test(t)) return 'sigec';
        if (/Detalhe da Guia (?:a Ser )?Emitida|GFD - Guia do FGTS Digital/.test(t)) return 'fgts';
        if (/S-?5001\s*-\s*INFORMA/i.test(t)) return 's5001';
        if (/DCTFWeb/i.test(t) && /Per[ií]odo de Apura[cç][aã]o\s+(?:\d{2}\/)?\d{4}/.test(t)) return 'dctfweb';
        if ((/Folha Anal[ií]tica/i.test(t) && /Funcion[aá]rio/i.test(t)) || /(?:^|\n)470 13/.test(t)) return 'folha';
        if (/folha/.test(d)) return 'folha';
        if (/comprovante/.test(d)) return 'comprovante';
        return 'outro';
    }

    function lerPedido13(texto) {
        const pct = (texto.match(/Encargos Prev\.?\s*e[\s\S]{0,140}?(\d{1,2},\d{1,2})\s*%/i) || [])[1];
        const linhas = texto.split('\n'), lista = [];
        for (let i = 0; i < linhas.length; i++) {
            const m = linhas[i].match(RE_LINHA_CPF);
            if (!m) continue;
            const vals = [...linhas[i].matchAll(/R\$ ?(-|[\d.]+,\d{2})/g)].map(x => (x[1] === '-' ? 0 : brNum(x[1])));
            if (vals.length < 3) continue;
            let corpo = m[3].replace(/\s+\d{2}\/\d{2}\/\d{4}[\s\S]*$/, '').replace(/\s+R\$[\s\S]*$/, '');
            // Linha seguinte curta e sem valores continua o nome (MAIÚSCULAS) ou o posto.
            const prox = (linhas[i + 1] || '').trim();
            let contNome = '', contPosto = '';
            if (prox && !RE_LINHA_CPF.test(prox) && !/R\$|\d{2}\/\d{2}\/\d{4}|Dados do Empregado|Solicita/.test(prox) && prox.length < 60) {
                // "COSTA insalubridade + GAF": o começo em MAIÚSCULAS é o fim do nome; o resto, do posto.
                const m2 = prox.match(/^((?:[A-ZÀ-Ú][A-ZÀ-Ú'-]+\s+)*)(.*)$/);
                const resto = (m2?.[2] || '').trim();
                if (resto && /[a-zà-ú+%]/.test(resto) && /\p{L}{3,}/u.test(resto)) { contNome = (m2[1] || '').trim(); contPosto = resto; }
                else if (/^[A-ZÀ-Ú][A-ZÀ-Ú' .-]+$/.test(prox)) contNome = prox;
            }
            const ip = corpo.search(INICIO_POSTO);
            const nome = limparTexto(`${ip > 0 ? corpo.slice(0, ip) : corpo} ${contNome}`);
            const postoLocal = limparTexto(`${ip > 0 ? corpo.slice(ip) : ''} ${contPosto}`);
            const datas = [...linhas[i].matchAll(/\d{2}\/\d{2}\/\d{4}/g)].map(x => x[0]);
            lista.push({ ordem: Number(m[1]), cpf: m[2], nome, postoLocal, datas, sol13: vals[vals.length - 3], solEnc: vals[vals.length - 2], solTot: vals[vals.length - 1] });
        }
        return { pct: pct ? brNum(pct) / 100 : null, lista };
    }

    function lerSigec(texto) {
        const t = String(texto).replace(/^.*sigec\.trt3\.jus\.br.*$/gm, '');
        const res = new Map();
        for (const b of t.split(/\n(?=[^\n]+ \(\d{3}\.\d{3}\.\d{3}-\d{2}\)\n)/)) {
            const m = b.match(/^([^\n]+) \((\d{3}\.\d{3}\.\d{3}-\d{2})\)\n/);
            if (!m) continue;
            // A primeira liberação pode vir acima da linha da rubrica: lê a seção inteira.
            const secoes = b.split(/\nData PROAD Liberado\n/);
            const rubrica = (re) => {
                const sec = secoes.find(s => re.test(s));
                const v = sec?.match(/R\$ ([\d.]+,\d{2}) R\$ ([\d.]+,\d{2})/);
                if (!v) return null;
                const libs = [...sec.matchAll(/(\d{2}\/\d{2}\/\d{4}) (?:(\d+\/\d{4}) )?R\$ ([\d.]+,\d{2})/g)].map(x => ({ data: x[1], proad: x[2] || '', valor: brNum(x[3]) }));
                return { retido: brNum(v[1]), liberado: brNum(v[2]), libs };
            };
            res.set(m[2], { r13: rubrica(/Reten[cç][aã]o de 13º Sal[aá]rio/), enc: rubrica(/Encargos Prev\. e FGTS/) });
        }
        return res;
    }
    /* Relatório do SIGEC digitalizado. O OCR mantém, para cada trabalhador, uma linha por rubrica
     * ("1,50% — Retenção de 13º Salário R$ 1.439,42 R$ 1.439,42"), mas às vezes come a vírgula ou o
     * "R$" e muda a ordem das rubricas. Cada linha é classificada pelo nome da rubrica, e a leitura
     * só vale quando a soma dos retidos das rubricas bate com o "Total Retido" impresso: assim, um
     * valor mal lido não vira saldo. Trabalhador que não fecha fica sem saldo (pendente). */
    function cvDinheiroOcr(linha) {
        // Só no texto de OCR: separador de milhar lido como vírgula ("8,705,54"). A soma das rubricas
        // ainda precisa fechar com o total impresso; não modifica os números dos documentos digitais.
        const s = String(linha).replace(/(?<![\d.,])(\d{1,3}(?:,\d{3})+),(\d{2})(?!\d)/g,(_,a,b)=>a.replace(/,/g,'.')+','+b)
            .replace(/\b\d{1,2}[,.]?\d{2}\s*%/g, ' ').replace(/(\d{2}\/\d{2}\/\d{4})|(\d{3,6}\/\d{4})/g, ' ');
        const out = [];
        for (const m of s.matchAll(/(?:R|n|p[eo]|\$)?\s*\$?\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{2}|\d{1,3}\.\d{5}|(?<![\d.,])\d{3,7}(?![\d.,]))/g)) {
            const b = m[1];
            const v = b.includes(',') ? cvCent(b) : Number(b.replace(/\./g, ''));
            if (v != null && Number.isFinite(v)) out.push(v);
        }
        return out;
    }
    function lerSigecOcr(texto) {
        const res = new Map(), cpfsOriginais=new Map();
        const t = String(texto).replace(/^.*sigec[.-]trt3\.jus\.br.*$/gim, '').replace(/\(\s*((?:\d[\s.,-]*){11})\)/g,(original,miolo)=>{
            const dig=cvDig(miolo);if(!CVPrev.cpfValidoPrev(dig))return original;
            const cpf=cvFmtCpf(dig);if(miolo!==cpf)cpfsOriginais.set(cpf,miolo);return '('+cpf+')';
        });
        const semLiberacoes = l => l.replace(/(\d{2}\/\d{2}\/\d{4})[\s“”"—–.-]+(\d{3,6}\/\d{4})[\s“”"—–.-]+R?\$?\s*(?:\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g, ' ');
        // Valores da linha da rubrica, sem o RAT do começo da linha (2,42 / 242 / 1,50%).
        const valoresLinha = l => {
            let x = semLiberacoes(l).replace(/^\s*[=:;.,'"—–-]*\s*\d{1,2}[,.]?\d{2}\s*%?(?=\s|[—–-])/, ' ');
            if (/Reten[cç]/i.test(x)) x = x.slice(x.search(/Reten[cç]/i));
            return cvDinheiroOcr(x);
        };
        // v0.7.13: o OCR põe pontuação a mais no CPF do cabeçalho ("488.814,.736-15"); vale o CPF só com os dígitos.
        for (const b of t.split(/\n(?=[^\n]{3,90}\(\d{3}[.,]{1,2}\d{3}[.,]{1,2}\d{3}-\d{2}\))/)) {
            const cab0 = b.match(/^([^\n]{3,90}?)\s*\((\d{3}[.,]{1,2}\d{3}[.,]{1,2}\d{3}-\d{2})\)/); if (!cab0) continue;
            const dig = cab0[2].replace(/\D/g, ''), cab = [cab0[0], cab0[1], `${dig.slice(0, 3)}.${dig.slice(3, 6)}.${dig.slice(6, 9)}-${dig.slice(9)}`];
            const linhas = b.split('\n').slice(1).filter(l => l.trim());
            let fim = linhas.findIndex(l => /\bTotal\s*Retido\b/i.test(l)); if (fim < 0) continue;
            const total = [...cvDinheiroOcr(linhas[fim]), ...cvDinheiroOcr(linhas[fim + 1] || ''), ...cvDinheiroOcr(linhas[fim + 2] || '')];
            const corpo = linhas.slice(0, fim);
            const idx = corpo.map((l, i) => ({ i, v: /Encargo\s+Retido|RAT\s+Encargo/i.test(l) ? [] : valoresLinha(l) })).filter(x => x.v.length);
            if (!idx.length || !total.length) continue;
            const rubricas = idx.map((x, k) => {
                // Linhas entre duas rubricas: as de cima pertencem à anterior; as de baixo, à seguinte.
                const de = k ? Math.floor((idx[k - 1].i + x.i) / 2) + 1 : 0, ate = k < idx.length - 1 ? Math.floor((x.i + idx[k + 1].i) / 2) : corpo.length - 1;
                const proprio = corpo[x.i], janela = corpo.slice(de, ate + 1).join(' ');
                const classificar = s => /Encargos|SIGEC\s*-|Prev\.?\s*e\s*FGTS/i.test(s) ? 'enc' : /Multa|\bAPI\b/i.test(s) ? 'multa' : /Adicional/i.test(s) ? 'adicional' : /13\s*[º°o]?\s*Sal/i.test(s) ? 'r13' : /F[ée]rias/i.test(s) ? 'ferias' : '';
                const tipo = classificar(proprio) || classificar(janela);
                const libs = [];
                for (const l of corpo.slice(de, ate + 1)) for (const m of l.matchAll(/(\d{2}\/\d{2}\/\d{4})[\s“”"—–.-]+(\d{3,6}\/\d{4})[\s“”"—–.-]+R?\$?\s*(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g)) libs.push({ data: m[1], proad: m[2], valor: cvCent(m[3]) / 100 });
                return { tipo, retido: x.v[0] / 100, liberado: x.v[1] != null ? x.v[1] / 100 : null, libs };
            });
            // Segunda leitura, independente: a linha "Retenção..." com os valores na própria linha ou na seguinte.
            const porLinhaReten = [];
            for (let i = 0; i < corpo.length; i++) {
                if (!/Reten[cç]/i.test(corpo[i])) continue;
                let v = valoresLinha(corpo[i]), nome = corpo[i] + ' ' + (corpo[i + 1] || '');
                if (!v.length && corpo[i + 1] && !/Reten[cç]/i.test(corpo[i + 1])) v = valoresLinha(corpo[i + 1]);
                const tipo = /Encargos|SIGEC\s*-|Prev\.?\s*e\s*FGTS/i.test(nome) ? 'enc' : /Multa|\bAPI\b/i.test(nome) ? 'multa' : /Adicional/i.test(nome) ? 'adicional' : /13\s*[º°o]?\s*Sal/i.test(nome) ? 'r13' : /F[ée]rias/i.test(nome) ? 'ferias' : '';
                if (v.length) porLinhaReten.push({ tipo, retido: v[0] / 100, liberado: v[1] != null ? v[1] / 100 : null, libs: rubricas.find(r => r.tipo === tipo)?.libs || [] });
            }
            // Vale a primeira leitura cuja soma dos retidos bate com o "Total Retido" impresso.
            const fecha = rs => { const tipos = rs.map(r => r.tipo); return rs.length >= 2 && tipos.every(Boolean) && new Set(tipos).size === tipos.length && Math.abs(Math.round(rs.reduce((s, r) => s + r.retido * 100, 0)) - total[0]) <= 1; };
            // v0.7.13: relatório com mais de uma faixa de RAT repete cada encargo; as linhas do mesmo tipo são somadas.
            const agregar = rs => { const m = new Map(); for (const r of rs) { const a = m.get(r.tipo); if (!a) { m.set(r.tipo, { ...r, libs: [...(r.libs || [])] }); continue; }
                a.retido = Math.round((a.retido + r.retido) * 100) / 100; a.liberado = a.liberado == null && r.liberado == null ? null : Math.round(((a.liberado || 0) + (r.liberado || 0)) * 100) / 100;
                const chave = x => `${x.data}|${x.proad}|${x.valor}`, ja = new Set(a.libs.map(chave)); a.libs.push(...(r.libs || []).filter(x => !ja.has(chave(x)))); a.faixas = (a.faixas || 1) + 1; } return [...m.values()]; };
            let escolhida = [rubricas, rubricas.filter(r => r.tipo), porLinhaReten].find(fecha)
                || [rubricas.filter(r => r.tipo), porLinhaReten].map(agregar).find(fecha);
            // O OCR às vezes troca um dígito do 13º (1.418,62 lido como 414862). No SIGEC, o retido do 13º é igual
            // ao de férias; se trocar o 13º pelo de férias fizer a soma bater com o "Total Retido", a correção é aceita.
            if (!escolhida) for (const rs of [rubricas.filter(r => r.tipo), porLinhaReten]) {
                const r13 = rs.find(r => r.tipo === 'r13'), fer = rs.find(r => r.tipo === 'ferias');
                if (!r13 || !fer || r13.retido === fer.retido) continue;
                const corrigida = rs.map(r => r === r13 ? { ...r, retido: fer.retido, corrigidoPelaSoma: true } : r);
                if (fecha(corrigida)) { escolhida = corrigida; break; }
            }
            const pega = (rs, k) => { const r = rs.find(x => x.tipo === k); return r ? { retido: r.retido, liberado: r.liberado, libs: r.libs, viaOcr: true, corrigidoPelaSoma: !!r.corrigidoPelaSoma } : null; };
            res.set(cab[2], escolhida ? { r13: pega(escolhida, 'r13'), enc: pega(escolhida, 'enc'), viaOcr: true }
                : { r13: null, enc: null, viaOcr: true, naoFecha: true, soma: Math.round(rubricas.reduce((s, r) => s + r.retido * 100, 0)) / 100, totalImpresso: total[0] / 100, tipos: rubricas.map(r => r.tipo) });
        }
        for(const [cpf,miolo] of cpfsOriginais)if(res.has(cpf))Object.assign(res.get(cpf),{cpfOriginalOcr:miolo,criterioCpf:'Espaços e pontuação normalizados; CPF completo com dígitos verificadores válidos.'});
        return res;
    }
    // Saldo antes deste pedido: liberações já registradas para o próprio PROAD não contam.
    // Número quase igual ao deste PROAD: um dígito trocado no mesmo ano, ou o mesmo número com o ano vizinho.
    function cvProadParecido(a, b) {
        const [na, aa] = String(a || '').split('/'), [nb, ab] = String(b || '').split('/');
        if (!na || !nb || !aa || !ab) return false;
        if (na === nb && Math.abs(Number(aa) - Number(ab)) === 1) return true;
        return aa === ab && na.length === nb.length && [...na].filter((c, i) => c !== nb[i]).length === 1;
    }
    // Liberações deste PROAD não contam no saldo anterior. Também conta como deste PROAD a liberação com número
    // quase igual e na mesma data das liberações deste PROAD no relatório (erro de digitação no SIGEC); fica anotada.
    function saldoSigec(rub, proadAtual, datasProad) {
        if (!rub) return null;
        const deste = l => l.proad === proadAtual || (!!datasProad?.has(l.data) && cvProadParecido(l.proad, proadAtual));
        rub.suspeitas = rub.libs.filter(l => l.proad !== proadAtual && deste(l));
        return r2(rub.retido - rub.libs.filter(l => !deste(l)).reduce((s, l) => s + l.valor, 0));
    }

    function lerDemonstrativo(texto) {
        const res = new Map();
        for (const l of String(texto).split('\n')) {
            const m = l.match(/^(\d+) (\d{3}\.\d{3}\.\d{3}-\d{2}) /);
            if (!m) continue;
            const v = [...l.matchAll(/R\$ (-|[\d.]+,\d{2})/g)].map(x => (x[1] === '-' ? 0 : brNum(x[1])));
            if (v.length >= 6) res.set(m[2], { lib13: v[1], libEnc: v[2], sol: v[3], indef: v[4], lib: v.slice(5).reduce((s, x) => s + x, 0) });
        }
        const pct = (String(texto).match(/Encargos Prev\.?\s*e\s*FGTS\s*:?\s*(\d{1,2}[,.]\d{1,2})\s*%/i) || [])[1];
        return { numero: (String(texto).match(/DEMONSTRATIVO DE C[AÁ]LCULO N\.?\s*([A-Z/]*\d+\/\d{4})/i) || [])[1] || '', linhas: res, pct: pct ? Number(pct.replace(',', '.')) / 100 : null };
    }

    function lerCondicionante(texto,pessoas=[]) {
        const res = new Map();
        // A extração do PDF separa letras junto ao acento: "Té cnico". A correção é textual,
        // restrita à palavra do cargo; CPF, nome, valores e municípios permanecem como na fonte.
        const legivel=String(texto).normalize('NFC').replace(/\b(T[eé])\s+(cnic[oa]s?)\b/gi,'$1$2')
            .replace(/^([ \t]*)(\d{3})[ \t]+(\d{3})[ \t]+(\d{3})-(\d{2})(?=\s)/gm,
                (original,esp,a,b,c,d)=>CVPrev.cpfValidoPrev(a+b+c+d)?esp+a+'.'+b+'.'+c+'-'+d:original);
        // v0.7.27: alguns atestes imprimem o CPF sem pontuação. Exige 11 dígitos válidos;
        // a mesma chave formatada evita perder o posto ou criar uma segunda identidade.
        const chaveCpfAteste = valor => /^\d{11}$/.test(valor) && !CVPrev.cpfValidoPrev(valor) ? '' : cvFmtCpf(valor);
        for (const l of legivel.split('\n')) {
            const m = l.match(/^\s*(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})\s+(.+?)(?:\s+(?:ok|x))+\s*$/i);
            if (!m) continue;
            const cpf = chaveCpfAteste(m[1]); if (!cpf) continue;
            const conteudo=' '+m[2],ip=conteudo.search(INICIO_POSTO);
            res.set(cpf, { postoLocal: ip >= 0 ? conteudo.slice(ip).trim() : '' });
        }
        // Modelo SEGEST com CPF no fim da linha ou na linha seguinte ao nome. Cada trecho é
        // delimitado pelos CPFs e exige os tokens do nome do próprio pedido, além de cargo e cidade.
        if(pessoas.length){
            const linhas=legivel.split('\n'),porCpf=new Map(pessoas.map(p=>[cvFmtCpf(p.cpf),p]));let anterior=-1;
            for(let i=0;i<linhas.length;i++){
                const m=linhas[i].match(/^\s*(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})(?:\s|$)/);if(!m)continue;
                const cpf=chaveCpfAteste(m[1]);if(!cpf)continue;
                const trecho=linhas.slice(anterior+1,i+1).join(' ');anterior=i;
                const pessoa=porCpf.get(cpf);if(!pessoa||res.get(cpf)?.postoLocal)continue;
                const normal=normalizar(trecho).replace(/[^a-z0-9 ]/g,' '),palavras=new Set(normal.split(/\s+/));
                const nome=normalizar(pessoa.nome).split(/\s+/).filter(w=>w.length>1&&!['da','de','do','das','dos','e'].includes(w));
                if(!nome.length||!nome.every(w=>palavras.has(w)))continue;
                const cidade=String(pessoa.municipio||'').replace(/\s*\/\s*[A-Z]{2}\s*$/i,'').trim();
                const cidadeN=normalizar(cidade);if(!cidadeN||!(' '+normal+' ').includes(' '+cidadeN+' '))continue;
                const ip=trecho.search(INICIO_POSTO);if(ip<0)continue;
                let posto=trecho.slice(ip).split(/\d{2}\/\d{2}\/\d{4}|\bok\b|\bN\/A\b/i)[0].trim();
                posto=posto.replace(/(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\b\d{11})[\s\S]*$/,'').trim();
                if(!posto)continue;
                if(!normalizar(posto).includes(cidadeN))posto+=' '+cidade;
                res.set(cpf,{postoLocal:posto,metodo:'Cargo, cidade e nome do mesmo CPF, em linhas repartidas'});
            }
        }
        return res;
    }

    function detectarParcela(lidos, numero) {
        for (const l of lidos) { const m = (l.texto || '').match(/Ref:\s*([12])\.?\s*Parc/i); if (m) return m[1] === '1' ? '1ª parcela' : '2ª parcela'; }
        for (const l of lidos) { const m = String(l.doc.descricao).match(/CV\.13\.\d{4}\.([12I])\b/i); if (m) return m[1] === '1' ? '1ª parcela' : m[1] === '2' ? '2ª parcela' : 'integral'; }
        const o = normalizar(processoNoControle(numero)?.observacao || '');
        if (/1[ªa] parc/.test(o)) return '1ª parcela';
        if (/2[ªa] parc/.test(o)) return '2ª parcela';
        if (/integral/.test(o)) return 'integral';
        return '';
    }

function criarMotorLeituraCV() {
    const P = {};
    P.dig = (v) => String(v ?? '').replace(/\D/g, '');
    P.cpf = (v) => { const d = P.dig(v); return d && d.length <= 11 && Number(d) > 0 ? d.padStart(11, '0') : ''; };
    P.fmtCpf = (d) => (d || '').replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    P.fmtCnpj = (d) => (d || '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    P.ce = (v) => { // "3.282,37" -> 328237 (centavos)
        if (v === null || v === undefined || v === '') return null;
        if (typeof v === 'number') return Math.round(v * 100);
        const s = String(v).trim().replace(/\./g, '').replace(',', '.');
        const n = Number(s); return Number.isFinite(n) ? Math.round(n * 100) : null;
    };
    P.rs = (c) => (c === null || c === undefined) ? '' : (c < 0 ? '-' : '') + (Math.abs(c) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    P.nome = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
    P.curto = (s) => { const p = String(s || '').trim().split(/\s+/); return p.length > 2 ? `${p[0]} ${p[p.length - 1]}` : String(s || '').trim(); };
    P.fmtRaiz = (d) => { const x = P.dig(d); return x.length >= 14 ? P.fmtCnpj(x) : x.slice(0, 8).replace(/^(\d{2})(\d{3})(\d{3})$/, '$1.$2.$3'); };
    P.titulo = (s) => String(s || '').toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\s(De|Da|Do|Dos|Das|E)\s/g, (m) => m.toLowerCase());
    const MONEY = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}$/;
    const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    P.MESES = MESES;
    P.compDe = (mmAAAA) => { const m = String(mmAAAA || '').match(/(\d{2})\/(\d{4})/); return m ? `${m[2]}-${m[1]}` : ''; };
    P.compTexto = (iso) => { const [a, m] = String(iso || '').split('-'); return a && m ? `${m}/${a}` : '?'; };

    // Linhas de texto na posição em que aparecem NA TELA (aplica a rotação da página: o
    // detalhe da guia do FGTS Digital vem em página girada, e ordenar pela coordenada crua
    // empilhava as colunas da tabela).
    P.linhasDaPagina = (items, viewport, Util) => {
        const its = (items || []).map((it, ordem) => {
            const t = Util.transform(viewport.transform, it.transform);
            return { texto: String(it.str || '').replace(/\s+/g, ' ').trim(), x: t[4], y: t[5], ordem };
        }).filter(i => i.texto);
        its.sort((a, b) => (a.y - b.y) || (a.x - b.x) || (a.ordem - b.ordem));
        const linhas = [];
        for (const it of its) {
            let l = linhas[linhas.length - 1];
            if (!l || Math.abs(l.y - it.y) > 2.5) { l = { y: it.y, itens: [] }; linhas.push(l); }
            l.itens.push(it);
            l.y = l.itens.reduce((s, i) => s + i.y, 0) / l.itens.length;
        }
        return linhas.map(l => l.itens.sort((a, b) => (a.x - b.x) || (a.ordem - b.ordem)).map(i => i.texto).join(' ').replace(/\s+/g, ' ').trim()).join('\n');
    };

    // Identifica o tipo de cada PDF pelo conteúdo (o usuário pode juntar tudo de uma vez).
    P.tipoDoPdf = (paginas) => {
        const t = paginas.slice(0, 6).join('\n');
        if (/S-5001\s*-\s*Informa[çc][õo]es das contribui[çc][õo]es/i.test(t)) return 's5001';
        if (/FOLHA ANAL[IÍ]TICA/i.test(t)) return 'folha';
        if (/Detalhe da Guia Emitida|GFD\s*-\s*Guia do FGTS Digital|Rela[çc][ãa]o de Trabalhadores/i.test(t)) return 'fgts';
        if (/comprovante/i.test(t) && /FGTS|CEF|CAIXA/i.test(t)) return 'fgts';
        return '';
    };

    // ---------- S-5001 ----------
    P.lerS5001 = (paginas) => {
        let texto = paginas.join('\n');
        const r = { competencia: '', lotacao: '', trabalhadores: new Map(), totais: {}, avisos: [] };
        r.competencia = P.compDe(texto.match(/Folha de Pagamento Mensal\s*-\s*(\d{2}\/\d{4})/i)?.[1]);
        const iTot = texto.search(/^TOTAIS\s*$/m);
        const corpo = iTot >= 0 ? texto.slice(0, iTot) : texto;
        const tot = iTot >= 0 ? texto.slice(iTot) : '';
        for (const m of tot.matchAll(/^\S+\s+(11|19|21)\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s*$/gm)) if (r.totais[m[1]] === undefined) r.totais[m[1]] = P.ce(m[2]);
        // a 2ª metade ("REMUNERAÇÕES POR PERÍODO") repete os mesmos trabalhadores: vale a 1ª ocorrência
        const primeira = corpo.split(/REMUNERA[ÇC][ÕO]ES POR PER[IÍ]ODO/i)[0];
        let atual = null;
        for (const linha of primeira.split('\n')) {
            const mc = linha.match(/(\d{3}\.\d{3}\.\d{3}-\d{2})/);
            const toks = linha.trim().split(/\s+/);
            if (mc) {
                const cpf = P.cpf(mc[1]);
                if (!r.lotacao) r.lotacao = P.dig(linha.match(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/)?.[1]);
                atual = { cpf, nome: '', matFolha: '', matEsocial: '', categoria: '', b11: 0, b11x: 0, b19: 0, d21: 0, d21x: 0 };
                const depois = linha.slice(linha.indexOf(mc[1]) + mc[1].length).replace(/^\s*\d{2}\/\d{4}\s*/, '');
                atual.nome = (depois.match(/^(.*?)\s*\d+\/\d+/)?.[1] || depois.match(/^([A-ZÀ-Ú' .]+?)\s+\d/)?.[1] || '').replace(/\d+$/, '').trim();
                atual.matFolha = linha.match(/\b\d+\/(\d{5,})\b/)?.[1] || '';
                atual.categoria = linha.match(/\b(1\d\d)\b\s+(?:\d{6}|\d{2}\b)/)?.[1] || '';
                // tipo 11 na própria linha do CPF; o valor é o último monetário da linha
                const iVal = toks.map((t, i) => MONEY.test(t) ? i : -1).filter(i => i >= 0).pop();
                if (iVal !== undefined) {
                    let cod = '11';
                    for (let i = iVal - 1; i >= 0; i--) if (/^(11\*?|19|21\*?)$/.test(toks[i])) { cod = toks[i]; break; }
                    P._s5Soma(atual, cod, P.ce(toks[iVal]));
                }
                if (r.trabalhadores.has(cpf)) { atual = null; continue; }
                r.trabalhadores.set(cpf, atual);
                continue;
            }
            const mv = linha.trim().match(/^(11\*?|19|21\*?)\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})$/);
            if (mv && atual) P._s5Soma(atual, mv[1], P.ce(mv[2]));
        }
        if (!r.trabalhadores.size) r.avisos.push(`S-5001: nenhum trabalhador reconhecido. Início do texto lido: "${texto.slice(0, 160).replace(/\s+/g, ' ')}"`);
        const soma = (k) => [...r.trabalhadores.values()].reduce((s, t) => s + t[k], 0);
        r.soma = { 11: soma('b11') + soma('b11x'), 19: soma('b19'), 21: soma('d21') + soma('d21x') };
        for (const k of ['11', '19', '21']) {
            if (r.totais[k] !== undefined && r.totais[k] !== r.soma[k]) r.avisos.push(`S-5001: a soma lida do código ${k} (R$ ${P.rs(r.soma[k])}) difere do total do relatório (R$ ${P.rs(r.totais[k])}). Confira se alguma linha não foi lida.`);
        }
        return r;
    };
    P._s5Soma = (t, cod, v) => {
        if (v === null) return;
        if (cod === '11') t.b11 += v; else if (cod === '11*') t.b11x += v; else if (cod === '19') t.b19 += v;
        else if (cod === '21') t.d21 += v; else if (cod === '21*') t.d21x += v;
    };

    // ---------- Folha analítica ----------
    // Cada lançamento é "Cód Tp Descrição [Referência] Valor"; a folha tem duas colunas por linha.
    P.itensFolha = (bloco) => {
        const itens = [];
        for (const linha of bloco.split('\n')) {
            const tk = linha.trim().split(/\s+/);
            for (let i = 0; i < tk.length - 2; i++) {
                if (!/^\d{1,4}$/.test(tk[i]) || !/^0[1-4]$/.test(tk[i + 1]) || MONEY.test(tk[i + 2])) continue;
                let j = i + 2; const desc = [];
                while (j < tk.length && !MONEY.test(tk[j])) desc.push(tk[j++]);
                const valores = [];
                while (j < tk.length && MONEY.test(tk[j])) valores.push(tk[j++]);
                if (!valores.length) continue;
                itens.push({ cod: tk[i], tp: tk[i + 1], desc: desc.join(' '), valor: P.ce(valores[valores.length - 1]) });
                i = j - 1;
            }
        }
        return itens;
    };
    P.lerFolha = (paginas) => {
        const r = { competencia: '', colaboradores: [], avisos: [], paginasIgnoradas: 0 };
        const uteis = paginas.filter(p => /FOLHA ANAL[IÍ]TICA/i.test(p));
        r.paginasIgnoradas = paginas.length - uteis.length;
        const texto = uteis.join('\n');
        const per = texto.match(/Per[ií]odo:\s*\d{2}\/(\d{2})\/(\d{4})/);
        r.competencia = per ? `${per[2]}-${per[1]}` : '';
        let cc = '';
        const partes = texto.split(/(?=^C\.Custo:|^Colaborador:)/m);
        for (const parte of partes) {
            const mcc = parte.match(/^C\.Custo:\s*(.+)$/m);
            if (/^C\.Custo:/.test(parte) && mcc) { cc = mcc[1].trim(); continue; }
            const m = parte.match(/^Colaborador:\s*\d+\s*-\s*(\d+)\s*-\s*(.+?)\s+Admiss[ãa]o:\s*(\d{2}\/\d{2}\/\d{4}).*?St:\s*(.+)$/m);
            if (!m) continue;
            const c = { mat: m[1], nome: m[2].trim(), admissao: m[3], situacao: m[4].replace(/\s+/g, ' ').trim(), ccusto: cc, cpf: '',
                baseInss: null, baseFgts: null, inss: 0, fgts: 0, temInss: false, temFgts: false };
            c.demitido = /DEMITIDO/i.test(c.situacao);
            c.ferias = /F[ÉE]RIAS/i.test(c.situacao);
            for (const it of P.itensFolha(parte)) {
                if (it.tp === '03' && /^INSS\b/i.test(it.desc)) { c.inss += it.valor; c.temInss = true; }
                if (it.tp === '04' && /^FGTS\b/i.test(it.desc)) { c.fgts += it.valor; c.temFgts = true; }
            }
            const mb = parte.match(/FGTS Proc:\s*((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s*INSS Proc:\s*((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/);
            if (mb) { c.baseFgts = P.ce(mb[1]); c.baseInss = P.ce(mb[2]); }
            r.colaboradores.push(c);
        }
        // v2.3.0: soma dos "Total de Colaboradores" impressos (um por centro de custo), para conciliar
        r.totalImpresso = [...texto.matchAll(/Total de Colaboradores\s+(\d+)/g)].reduce((s, m) => s + Number(m[1]), 0) || null;
        if (uteis.length && !r.colaboradores.length) r.avisos.push(`Folha analítica: ${uteis.length} página(s) lidas, mas nenhum colaborador reconhecido. Início do texto lido: "${texto.slice(0, 160).replace(/\s+/g, ' ')}"`);
        return r;
    };

    // ---------- FGTS Digital (detalhe da guia, GFD e comprovante) ----------
    P.lerFgts = (paginas) => {
        const r = { guias: new Map(), linhas: [], tomadores: new Map(), estabelecimentos: new Map(), gfds: [], comprovantes: [], avisos: [] };
        const vistas = new Set();
        for (const pg of paginas) {
            if (/Detalhe da Guia Emitida/i.test(pg)) {
                const num = pg.match(/N[úu]mero da Guia:\s*([\d-]+)/)?.[1] || '?';
                const pag = pg.match(/P[áa]gina\s+(\d+)\s+de\s+(\d+)/);
                // v2.5.22: sem "Página X de Y", a página é identificada pelo texto inteiro, e não só pelo
                // tamanho: páginas diferentes com o mesmo número de caracteres eram descartadas como cópia.
                const chave = `${num}|${pag ? pag[1] : pg.replace(/\s+/g, '')}`;
                if (vistas.has(chave)) continue; // o detalhe às vezes vem repetido no mesmo PDF
                vistas.add(chave);
                if (!r.guias.has(num)) {
                    r.guias.set(num, {
                        numero: num,
                        empregadorRaiz: P.dig(pg.match(/Empregador:\s*([\d./-]+)/)?.[1]),
                        empregadorNome: (pg.match(/Nome Empregador:\s*(.+?)\s+Qtd\./)?.[1] || '').trim(),
                        qtd: Number(pg.match(/Qtd\. Trabalhadores FGTS:\s*(\d+)/)?.[1] || 0),
                        vencimento: pg.match(/Vencimento da Guia:\s*(\d{2}\/\d{2}\/\d{4})/)?.[1] || '',
                        total: P.ce(pg.match(/Total da Guia \(FGTS\):\s*([\d.,]+)/)?.[1]),
                        totalFgts: null, competencias: new Set(),
                    });
                }
                const g = r.guias.get(num);
                const tf = pg.match(/^Total FGTS\s+([\d.,]+)\s+([\d.,]+)/m);
                if (tf) g.totalFgts = P.ce(tf[2]);
                for (const m of pg.matchAll(/^Total do Estabelecimento\s+([\d./-]+)\s+([\d.,]+)\s+([\d.,]+)/gm)) r.estabelecimentos.set(P.dig(m[1]), { base: P.ce(m[2]), fgts: P.ce(m[3]), guia: num });
                for (const m of pg.matchAll(/^Total do Tomador\s+(Sem Tomador|[\d./-]+)\s+([\d.,]+)\s+([\d.,]+)/gm)) r.tomadores.set(m[1] === 'Sem Tomador' ? 'SEM' : P.dig(m[1]), { base: P.ce(m[2]), fgts: P.ce(m[3]) });
                if (!/Rela[çc][ãa]o de Trabalhadores/i.test(pg)) continue;
                const linhas = pg.split('\n');
                let estab = '', tomador = '';
                for (let i = 0; i < linhas.length; i++) {
                    const ln = linhas[i];
                    const mt = ln.match(/Estabelecimento:\s*([\d./-]+)\s+Tomador:\s*(Sem Tomador|[\d./-]+)/);
                    if (mt) { estab = P.dig(mt[1]); tomador = mt[2] === 'Sem Tomador' ? 'SEM' : P.dig(mt[2]); continue; }
                    const m = ln.match(/^(\d{2}\/\d{4})\s+(.*?)\s*(\d{3}\.\d{3}\.\d{3}-\d{2})\s+(\d{3})\s+(\d{2}\/\d{2}\/\d{4})\s+(.+?)\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s+(?:(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}\s+){3}((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s*$/);
                    if (!m) continue;
                    // nome partido em três linhas: "KENEDY ... DOS <matrícula>" / dados / "SANTOS 97"
                    const nome = P.nomeTrabalhadorFgtsPrev(linhas, i, m[2]);
                    g.competencias.add(P.compDe(m[1]));
                    r.linhas.push({ guia: num, comp: P.compDe(m[1]), nome, cpf: P.cpf(m[3]), categoria: m[4], tipo: m[6].trim(), base: P.ce(m[7]), fgts: P.ce(m[8]), total: P.ce(m[9]), estab, tomador });
                }
                continue;
            }
            if (/GFD\s*-\s*Guia do FGTS Digital/i.test(pg)) {
                const gfd = {
                    identificador: pg.match(/(\d{16}-\d)/)?.[1] || '',
                    vencimento: pg.match(/Pagar este documento at[ée][\s\S]{0,200}?(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '',
                    valor: P.ce(pg.match(/Total da Guia:\s*([\d.,]+)/i)?.[1] || pg.match(/Valor a recolher[\s\S]{0,120}?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/i)?.[1]),
                    competencia: P.compDe(pg.match(/^(\d{2}\/\d{4})\s+\d+\s+[\d.,]+/m)?.[1]),
                    empregadorRaiz: '', empregadorNome: '',
                };
                const me = pg.match(/(\d{2}\.\d{3}\.\d{3}(?:\/\d{4}-\d{2})?)\s+([A-ZÀ-Ú][^\n]+)/);
                if (me) { gfd.empregadorRaiz = P.dig(me[1]).slice(0, 8); gfd.empregadorNome = me[2].trim(); }
                if (!r.gfds.some(x => x.identificador === gfd.identificador && x.valor === gfd.valor)) r.gfds.push(gfd);
                continue;
            }
            if (/comprovante/i.test(pg)) {
                const valor = P.ce(pg.match(/valor (?:final|pago|total pago|cobrado|do pagamento)\s*:?\s*(?:R\$\s*)?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/i)?.[1]
                    || pg.match(/valor da transa[çc][ãa]o\s*:?\s*(?:R\$\s*)?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/i)?.[1]
                    || pg.match(/valor (?:do documento|total)\s*:?\s*(?:R\$\s*)?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/i)?.[1]);
                const data = pg.match(/(?:pagamento efetuado em|data d[oe] pagamento|data da transa[çc][ãa]o|pago em|debitado em|data do d[ée]bito)\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
                const pagador = P.dig(pg.match(/CNPJ do (?:pagador|devedor)\s*:?\s*([\d./-]{14,18})/i)?.[1]);
                const identificador = pg.match(/(\d{16}-?\d)/)?.[1] || '';
                if (valor !== null && !r.comprovantes.some(x => x.valor === valor && x.data === data)) r.comprovantes.push({ valor, data, pagador, identificador });
            }
        }
        if (!r.linhas.length) r.avisos.push('Nenhum trabalhador lido no detalhe da guia do FGTS Digital ("Relação de Trabalhadores").');
        return r;
    };

    // v2.5.0 — Adaptadores do módulo previdenciário. Os leitores anteriores continuam
    // sendo usados para os layouts que já atendiam à Interfort. Não usa o nome da
    // contratada para decidir o formato, nem inventa identidade a partir de valores.
    const prevOriginal = {
        linhas: P.linhasDaPagina, folha: P.lerFolha, s5001: P.lerS5001, fgts: P.lerFgts,
    };
    const PREV_VALOR = '(?:\\d{1,3}(?:\\.\\d{3})+|\\d+),\\d{2}';
    const PREV_VERSAO = '2.5.35';
    // Só fragmentos de nome podem completar a linha. Uma linha inteira de outro
    // trabalhador (com competência/CPF/valores) nunca vira parte do nome seguinte.
    P.fragmentoNomeFgtsPrev = (linha) => {
        const t = String(linha || '').replace(/\S*\d{6,}\S*/g, '').replace(/\s*\d+\s*$/, '').trim();
        return t && /^[A-ZÀ-Ú' -]+$/.test(t) && !/TOTAL|APURA|REFER|NOME|VERBA|INDENIZ|RESCIS|MENSAL|CATEGORIA|MONETARIA/.test(P.nome(t)) ? t : '';
    };
    P.nomeTrabalhadorFgtsPrev = (linhas, i, campo) => {
        const semMatricula = (s) => String(s || '').trim().replace(/(?:^|\s)\S*\d\S*\s*$/, '').trim();
        const centro = semMatricula(campo);
        const ant = centro ? '' : P.fragmentoNomeFgtsPrev(linhas[i - 1]);
        let prox = P.fragmentoNomeFgtsPrev(linhas[i + 1]);
        // Um nome acima da próxima linha sem nome pertence à próxima pessoa.
        const seguinte = String(linhas[i + 2] || '').match(/^\d{2}\/\d{4}\s+(.*?)\s*\d{3}\.\d{3}\.\d{3}-\d{2}/);
        if (seguinte && !semMatricula(seguinte[1])) prox = '';
        return [ant, centro, prox].filter(Boolean).join(' ').trim();
    };
    P.viaOcrPrev = (r) => !!r && (r.viaOcr === true || (r.fontes || []).some(f => f.metodo === 'ocr'));
    P.valoresPrev = (s) => [...String(s || '').matchAll(new RegExp(PREV_VALOR, 'g'))].map(m => P.ce(m[0]));
    P.rotuloPrev = (s, re) => P.ce(String(s || '').match(new RegExp(re + '\\s*:?\\s*(' + PREV_VALOR + ')', 'i'))?.[1]);
    P.compPrev = (t) => P.compDe(String(t).match(/(?:Compet.ncia|Refer.ncia|Per.odo apura[çc][ãa]o)\s*:?\s*(\d{2}\/\d{4})/i)?.[1])
        || P.compDe(String(t).match(/Folha de Pagamento Mensal\s*-\s*(\d{2}\/\d{4})/i)?.[1])
        || (() => { const m = String(t).match(/Per[ií]odo:\s*\d{2}\/(\d{2})\/(\d{4})/i); return m ? `${m[2]}-${m[1]}` : ''; })();
    P.cpfValidoPrev = (s) => {
        const d = P.dig(s); if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
        for (let n = 9; n <= 10; n++) { let sum = 0; for (let i = 0; i < n; i++) sum += +d[i] * (n + 1 - i); if (((sum * 10) % 11) % 10 !== +d[n]) return false; }
        return true;
    };
    // PDFs exportados de impressão podem estar girados sem /Rotate; outros têm uma
    // segunda camada de texto na mesma posição. Corrige apenas esses casos.
    P.linhasDaPagina = (items, viewport, Util) => {
        const seen = new Set(), dedup = [];
        const angles = new Map();
        for (const it of items || []) {
            if (!String(it.str || '').trim()) continue;
            const t = Util.transform(viewport.transform, it.transform);
            const key = `${it.str}|${Math.round(t[4] * 5)}|${Math.round(t[5] * 5)}`;
            if (seen.has(key)) continue; seen.add(key); dedup.push(it);
            const a = ((Math.round(Math.atan2(t[1], t[0]) / (Math.PI / 2)) % 4) + 4) % 4;
            angles.set(a, (angles.get(a) || 0) + String(it.str).length);
        }
        const angle = [...angles].sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
        if (!angle) return prevOriginal.linhas(dedup, viewport, Util);
        const rad = angle * Math.PI / 2, c = Math.cos(rad), s = Math.sin(rad);
        const trs = dedup.map(it => {
            const t = Util.transform(viewport.transform, it.transform);
            return { ...it, transform: [1, 0, 0, 1, t[4] * c + t[5] * s, -t[4] * s + t[5] * c] };
        });
        return prevOriginal.linhas(trs, { transform: [1, 0, 0, 1, 0, 0] }, Util);
    };
    P.RX_PORTAL_ESOCIAL_S5001 = /T\s?otalizador\s+da\s+Contribui[çc][ãa]o\s+Previdenci[áa]ria/i;
    // v2.5.21: o navegador, ao gerar o PDF, separa a 1ª letra de algumas palavras ("T otalizador", "V alor").
    // Só usado no texto do portal do eSocial.
    P.juntarLetraSoltaPrev = (t) => String(t || '').replace(/\b([A-ZÀ-Ú]) (?=[a-zà-ú]{2,})/g, '$1');
    P.tipoPaginaPrev = (t) => {
        t = P.rotulosFgtsPrev(t);
        if (P.ehCadastroEsocialPrev(t)) return 'cadastroEsocial';
        // v2.5.5: aviso/recibo de férias e comprovante bancário de lote não são folha nem S-5001; os valores
        // de férias já estão na folha do mês. Sem isto, a página herdava o tipo da anterior.
        if (/[AÁÀ]viso\s+de\s+F[ée]rias|Recibo\s+de\s+F[ée]rias|Tipo da Carga\s*:/i.test(t) && !/FOLHA ANAL[IÍ]TICA|EXTRATO MENSAL|S\s*-?\s*5001/i.test(t)) return 'ignorar';
        if (/S\s*-?\s*5001|RELA[ÇC][ÃA]O DE BASES DO INSS|RELAT[ÓO]RIO DE INSS|ANAL[IÍ]TICO DE CONTRIBUI[ÇC][ÕO]ES SOCIAIS|DECLARA[ÇC][ÃA]O COMPLETA\s*-\s*DCTFWeb/i.test(t)) return 's5001';
        // v2.5.20: telas impressas do portal do eSocial (totalizador S-5001 consultado por CPF)
        if (P.RX_PORTAL_ESOCIAL_S5001.test(t)) return 's5001';
        if (P.ehRelatorioInssIdentificadoPrev(t)) return 's5001';
        if (/FOLHA ANAL[IÍ]TICA|EXTRATO MENSAL|Rela[çc][ãa]o de C[áa]lculo/i.test(t)
            || /Colaborador\s*:/.test(t) && /FGTS Proc:|INSS Proc:/.test(t)
            || /CPF\s*:/.test(t) && /Proventos|BASE INSS|Base FGTS/i.test(t)) return 'folha';
        if (/Detalhe da Guia Emitida|GFD\s*-\s*Guia do FGTS Digital|Rela[çc][ãa]o de Trabalhadores/i.test(t)) return 'fgts';
        if (P.ehComprovanteFgtsPrev(t)) return 'fgts';
        return '';
    };
    P.tipoDoPdf = (pgs) => pgs.map(P.tipoPaginaPrev).find(Boolean) || '';
    // v2.5.5: o OCR cola palavras que no PDF vêm separadas; os leitores esperam os rótulos do texto do PDF.
    P.normalizarOcrPrev = (t) => String(t || '')
        // Correções restritas ao início de uma rubrica: nunca alteram dinheiro/CPF.
        .replace(/\b(\d{1,4})[ \t]+[O0]([1-4])[ \t]+(?=(?:FGTS|INSS)\b)/gi, '$1 0$2 ')
        .replace(/\bFGTS\$(?=\s*\d|\s)/gi, 'FGTS ')
        .replace(/\b(INSS|FGTS|IRRF)(?=[A-ZÀ-Úa-zà-ú]{3})/g, '$1 ')
        .replace(/\b(INSS|FGTS|IRRF)(?=\d)/g, '$1 ')
        .replace(/(\d{3}\.\d{3}\.\d{3}),(\d{2})\b/g, '$1-$2')
        .replace(/(\d{3}\.\d{3}),(\d{3}-\d{2})/g, '$1.$2')
        .replace(/[ \t]+\|[ \t]+/g, ' ')
        .replace(/[ \t]+\|$/gm, '')
        // v2.5.26: sobras de borda de tabela entre valores ("0,00 — 590,76", "0,00, 15,32"), espaço antes do ponto
        // em número ("16 .536,66", nº da DComp) e ponto/barra colados ao código da receita ("1170-01. CP", "1646-01 |CP")
        .replace(/(\d,\d{2})[ \t]+[—–|\/\\\[\]{}]{1,2}(?=[ \t]+-?\d)/g, '$1')
        .replace(/(\d,\d{2}),(?=[ \t]+-?\d)/g, '$1')
        .replace(/(\d)[ \t]+\.(?=\d)/g, '$1.') // "16 .536,66", "25042 .29966.141026.1.3.02-5016" 
        .replace(/^([ \t]*\d{4}-\d{2})[ \t]*[.,;:|\/\]]+(?=[ \t]*[A-ZÀ-Ú])/gm, '$1 ')
        // v2.5.31: o OCR troca o símbolo "R$" por "RS", "R5", "R§" ou "R $" (ex.: comprovante de envio Pix do
        // Sicoob, "RS 61.112,10"); os leitores de comprovante só aceitam "R$" e descartavam o valor pago.
        // Só troca o símbolo isolado (início de linha, espaço, "(" ou ":" antes) e seguido de valor com centavos.
        .replace(/(^|[\s(:])R[ \t]?[$Ss5§](?=[ \t]*(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}(?!\d))/gm, '$1R$$');
    // v2.5.28: o cadastro do eSocial comprova identificação/vínculo, mas não traz
    // a base mensal de INSS. Fica separado dos relatórios de valores, em qualquer
    // ordem de importação. Nunca liga páginas anônimas por posição ou por valores.
    P.ehCadastroEsocialPrev = (texto) => {
        const t = P.juntarLetraSoltaPrev(texto);
        return /eSocial|esocial\.gov\.br/i.test(t)
            && /Dados\s+Contratuais\s+do\s+Trabalhador|AlteracaoContratualCompleto\/(?:DadosContratuais|DataAlteracao)/i.test(t);
    };
    P.lerCadastroEsocialPrev = (paginas) => {
        const r = { layout: 'Cadastro contratual do eSocial', trabalhadores: new Map(), avisos: [], informacoes: [], somenteCadastro: true };
        // Algumas impressões omitem o cabeçalho do empregador na página da pessoa.
        // Procura o CNPJ nas páginas do MESMO idContrato da URL do portal. Não usa
        // vizinhança nem ordem: páginas de outro contrato não completam o cadastro.
        const contratos = new Map();
        const fonteDaPagina = (i) => ({ ...(paginas.fontes?.[i] || { pagina: i + 1 }), metodo: paginas.fontes?.[i]?.metodo || ((paginas.ocr || []).includes(i) ? 'ocr' : 'texto_pdf') });
        for (const [i, pagina] of paginas.entries()) {
            if (!P.ehCadastroEsocialPrev(pagina)) continue;
            const t = P.juntarLetraSoltaPrev(pagina), id = t.match(/idContrato=(\d+)/i)?.[1];
            if (!id) continue;
            if (!contratos.has(id)) contratos.set(id, { cabecalhos: new Map(), locais: new Map() });
            const bloco = contratos.get(id);
            const cab = P.dig(t.match(/\b(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\s*-/)?.[1]);
            if (cab) bloco.cabecalhos.set(cab, fonteDaPagina(i));
            const local = t.match(/Local de trabalho([\s\S]*?)(?=Hor[áa]rio Contratual|$)/i)?.[1] || '';
            const numero = local.match(/N[úu]mero de Inscri[çc][ãa]o\s*\*?\s*:?\s*([\dɨɩɪɫɬɭɮɯɰ./\- ]+)/i)?.[1] || '';
            // A fonte desta tela mapeia os glifos 1–9 para ɨ–ɰ na camada de texto.
            // Correção restrita ao campo CNPJ; não modifica nome, CPF ou dinheiro.
            const digitos = P.dig(numero.replace(/[ɨɩɪɫɬɭɮɯɰ]/g, c => String('ɨɩɪɫɬɭɮɯɰ'.indexOf(c) + 1)));
            if (digitos.length === 14) bloco.locais.set(digitos, fonteDaPagina(i));
        }
        for (const [i, pagina] of paginas.entries()) {
            if (!P.ehCadastroEsocialPrev(pagina)) continue;
            const t = P.juntarLetraSoltaPrev(pagina);
            const cpfTexto = t.match(/(?:^|\n)\s*CPF\s*:?\s*(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})(?=\s|$)/i)?.[1];
            if (!cpfTexto) continue; // páginas de continuação sem identidade não geram empregados
            const cpf = P.cpf(cpfTexto);
            const fonte = fonteDaPagina(i);
            if (!P.cpfValidoPrev(cpf)) { r.avisos.push(`Cadastro eSocial: CPF inválido/ilegível na página ${fonte.pagina}; não associado.`); continue; }
            // O primeiro Nome, antes das Informações do Vínculo, é o trabalhador;
            // Nome do cargo e Nome do empregador não completam o nome da pessoa.
            const nome = (t.match(/(?:^|\n)\s*Nome\s*:?\s*([\s\S]*?)(?=\n\s*Informa[çc][õo]es\s+do\s+V[ií]nculo)/i)?.[1] || '').replace(/\s+/g, ' ').trim();
            const mat = t.match(/(?:^|\n)\s*Matr[ií]cula\s*\*?\s*:?\s*([^\s]+)/i)?.[1] || '';
            const contrato = contratos.get(t.match(/idContrato=(\d+)/i)?.[1]);
            const empregadores = contrato?.cabecalhos.size ? contrato.cabecalhos : contrato?.locais;
            const cnpj = empregadores?.size === 1 ? [...empregadores.keys()][0] : P.dig(t.match(/\b(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\s*-/)?.[1]);
            if (!nome || P.tokens(nome).length < 2) { r.avisos.push(`Cadastro eSocial: nome não identificado para ${P.fmtCpf(cpf)}; conferir a página ${fonte.pagina}.`); continue; }
            const novo = { cpf, nome, matEsocial: mat, matriculas: mat ? [mat] : [], cnpj, fontes: [fonte], somenteCadastro: true,
                idContrato: t.match(/idContrato=(\d+)/i)?.[1] || '',
                fonteEmpregador: cnpj && empregadores?.get(cnpj) || null,
                origemCnpj: contrato?.cabecalhos.size ? 'cabeçalho do mesmo contrato' : 'local de trabalho do mesmo contrato',
                conflitoIdentificacao: (empregadores?.size || 0) > 1,
                viaOcr: fonte.metodo === 'ocr' };
            const anterior = r.trabalhadores.get(cpf);
            if (!anterior) { r.trabalhadores.set(cpf, novo); continue; }
            if (P.dig(anterior.cnpj) !== cnpj || !P.nomesCompativeisPrev(anterior.nome, nome)) {
                anterior.conflitoIdentificacao = true;
                r.avisos.push(`Cadastro eSocial: CPF ${P.fmtCpf(cpf)} repetido com nome ou empregador diferente; não utilizado automaticamente.`);
            }
            if (mat && !anterior.matriculas.includes(mat)) anterior.matriculas.push(mat);
            if (!anterior.fontes.some(f => f.arquivo === fonte.arquivo && f.pagina === fonte.pagina && f.metodo === fonte.metodo)) anterior.fontes.push(fonte);
            anterior.viaOcr ||= novo.viaOcr;
        }
        r.viaOcr = [...r.trabalhadores.values()].some(P.viaOcrPrev);
        r.informacoes.push(`${r.trabalhadores.size} trabalhador(es) identificados no cadastro do eSocial. Este documento serve à presença (item 3); salário contratual não substitui a base mensal de INSS (item 4).`);
        if (!r.trabalhadores.size) r.avisos.push('Cadastro eSocial reconhecido, mas sem CPF e nome legíveis de trabalhador.');
        return r;
    };

    // Fallback por rótulos para relatórios de INSS de outros sistemas de folha.
    // Só é usado se nenhum adaptador anterior tiver extraído empregados. Exige
    // identidade explícita e base/desconto rotulados; não interpreta salário,
    // percentuais, totais gerais ou números sem título como base de contribuição.
    P.ehRelatorioInssIdentificadoPrev = (texto) => {
        const t = String(texto || '');
        return !P.ehCadastroEsocialPrev(t) && !/Proventos|L[ií]quido|EXTRATO MENSAL|FOLHA ANAL[IÍ]TICA|Folha de Pagamento|Rela[çc][ãa]o de C[áa]lculo|(?:FGTS|INSS) Proc\s*:|Detalhe da Guia|DCTFWeb|NOTA FISCAL|NFS[- ]?e\b/i.test(t)
            && /(?:Base\s*(?:de\s*c[áa]lculo\s*)?(?:(?:da|do|de)\s*)?(?:INSS|Cont\.?\s*Previdenci[áa]ria|Contribui[çc][ãa]o\s+Previdenci[áa]ria)|Sal[áa]rio\s+de\s+Contribui[çc][ãa]o)/i.test(t)
            && /(?:CPF|Matr[ií]cula|Empregado|Trabalhador|Colaborador|Nome)\s*:/i.test(t);
    };
    P.lerInssIdentificadoPrev = (paginas) => {
        const texto = paginas.join('\n');
        const r = P.novoS5Prev(texto, 'Relatório do INSS por campos identificados', /S\s*-?\s*5001|eSocial/i.test(texto));
        for (const pagina of paginas) {
            if (!P.ehRelatorioInssIdentificadoPrev(pagina)) continue;
            const temEmpregado = /(?:^|\n)\s*(?:Empregad[oa]|Trabalhador|Colaborador|Funcion[áa]rio)\s*:/i.test(pagina);
            const blocos = temEmpregado ? pagina.split(/(?=^\s*(?:Empregad[oa]|Trabalhador|Colaborador|Funcion[áa]rio)\s*:)/mi)
                : pagina.split(/(?=^\s*CPF\s*:)/mi);
            for (const bloco of blocos) {
                const cpfs = [...new Set([...bloco.matchAll(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|(?:CPF\s*:\s*)(\d{11})\b/gi)].map(m => P.cpf(m[1] || m[0])))];
                if (cpfs.length > 1 || cpfs.some(c => !P.cpfValidoPrev(c))) continue;
                const emp = bloco.match(/(?:^|\n)\s*(?:Empregad[oa]|Trabalhador|Colaborador|Funcion[áa]rio)\s*:\s*(\d+)?[ \t]*(?:[-–][ \t]*)?([^\n]*)/i);
                const nome = (bloco.match(/(?:^|\n)\s*Nome(?:\s+do\s+(?:Empregado|Trabalhador))?\s*:\s*([^\n]+)/i)?.[1] || emp?.[2] || '').trim();
                const mat = bloco.match(/(?:^|\n)\s*Matr[ií]cula\s*:\s*(\S+)/i)?.[1] || emp?.[1] || '';
                if (!cpfs.length && !(mat && P.tokens(nome).length >= 2)) continue;
                const bases = new Set(), descontos = new Set(), linhas = bloco.split('\n').map(l => l.trim()).filter(Boolean);
                for (let i = 0; i < linhas.length; i++) {
                    const m = linhas[i].match(new RegExp('^(.*?)[ \\t:]+(?:R\\$\\s*)?(' + PREV_VALOR + ')\\s*$'));
                    const separado = !m && new RegExp('^(?:R\\$\\s*)?' + PREV_VALOR + '$').test(linhas[i + 1] || '');
                    const rotulo = m ? m[1] : separado ? linhas[i] : '';
                    if (!rotulo || /13|adicional|empregador|patronal|rescis|f[ée]rias|total geral/i.test(rotulo)) continue;
                    const rot = P.nome(rotulo), valor = P.ce(m ? m[2] : linhas[i + 1].replace(/^R\$\s*/, ''));
                    if (/^(?:BASE(?: DE CALCULO)? (?:(?:DA|DO|DE) )?(?:INSS|CONT PREVIDENCIARIA|CONTRIBUICAO PREVIDENCIARIA|PREVIDENCIA SOCIAL)|SALARIO DE CONTRIBUICAO)(?: MENSAL| DO MES| TOTAL)?$/.test(rot)) bases.add(valor);
                    if (/^(?:INSS(?: EMPREGADO)? DESCONTADO|DESCONTO (?:DO )?INSS|VALOR (?:DO )?INSS|CONTRIBUICAO PREVIDENCIARIA DESCONTADA)(?: MENSAL| DO MES)?$/.test(rot)) descontos.add(valor);
                }
                if (!bases.size && !descontos.size) continue;
                const t = P.registroS5Prev({ cpf: cpfs[0] || '', nome, matFolha: mat, b11: bases.size === 1 ? [...bases][0] : 0,
                    d21: descontos.size === 1 ? [...descontos][0] : 0, _semBase: bases.size !== 1, _semDesconto: descontos.size !== 1, auxiliar: !cpfs.length });
                if (bases.size > 1 || descontos.size > 1) r.avisos.push(`Relatório do INSS: mais de um valor para ${nome || P.fmtCpf(t.cpf)}; campo ambíguo não comparado.`);
                if (!t.cpf) r.auxiliares.push(t);
                else if (!r.trabalhadores.has(t.cpf)) r.trabalhadores.set(t.cpf, t);
                else {
                    const ant = r.trabalhadores.get(t.cpf);
                    if (['b11', 'd21', '_semBase', '_semDesconto'].some(k => ant[k] !== t[k]) || ant.nome && nome && !P.nomesCompativeisPrev(ant.nome, nome)) {
                        ant._semBase = true; ant._semDesconto = true;
                        r.avisos.push(`Relatório do INSS: registros diferentes para ${nome || P.fmtCpf(t.cpf)}; não houve soma ou escolha automática.`);
                    }
                }
            }
        }
        if (!r.trabalhadores.size && !r.auxiliares.length) return null;
        r.informacoes.push('Relatório do INSS lido pelos rótulos e identificadores, sem depender da empresa ou do nome do arquivo. Bases ausentes/ambíguas permanecem pendentes.');
        return P.somaS5Prev(r);
    };

    P.novoColabPrev = (mat, nome) => ({ mat, nome: nome.trim(), admissao: '', situacao: '', ccusto: '', cpf: '',
        baseInss: null, baseFgts: null, inss: 0, fgts: 0, temInss: false, temFgts: false, adaptado: true });
    // v2.5.34: no Pessoal+, o resumo do departamento não tem identidade de empregado.
    // O marcador interrompe o último bloco individual, preservando continuações sem resumo.
    P.ehResumoPessoalPrev = (pagina) => {
        const t = String(pagina || '');
        if (/^\s*\d+\s*-\s*[^\n]+\s+CPF\s*:/mi.test(t)) return false;
        return /^\s*(?:Total\s+Guia|Resumo\s+(?:Geral|por\s+Rubricas|GPS|DARF)|Dados\s+GRRF)\b/mi.test(t)
            || /^\s*Departamento\s*:\s*\d+\s*-/mi.test(t)
                && /Admitidos\s+no[\s\S]*Demitidos\s+no[\s\S]*(?:Afastados\s+no|Total\s+de)/i.test(t);
    };
    P.somaRotuloPessoalPrev = (texto, rotulo) => {
        const valores = [...String(texto || '').matchAll(new RegExp('\\b\\d+[ \\t]*-[ \\t]*' + rotulo + '[ \\t]+(' + PREV_VALOR + ')(?!\\d)', 'gi'))].map(m => P.ce(m[1]));
        return valores.length ? valores.reduce((s, v) => s + v, 0) : null;
    };
    P.chaveDemonstrativoPessoalPrev = (c) => `${c.cpf}|${c.mat}|${P.nome(c.nome)}`;
    P.selecionarMensaisPessoalPrev = (r) => {
        const mensais = new Set(r.colaboradores.filter(c => c.tipoDemonstrativoPessoal === 'mensal').map(P.chaveDemonstrativoPessoalPrev));
        const recibos = r.colaboradores.filter(c => c.tipoDemonstrativoPessoal === 'recibo_ferias' && mensais.has(P.chaveDemonstrativoPessoalPrev(c)));
        if (recibos.length) {
            (r.recibosFeriasIgnorados ||= []).push(...recibos);
            r.colaboradores = r.colaboradores.filter(c => !recibos.includes(c));
            (r.informacoes ||= []).push(`Folha: ${recibos.length} demonstrativo(s) de adiantamento de férias separado(s) da folha mensal do mesmo CPF e matrícula; bases e FGTS conferidos pelo demonstrativo mensal, sem somar o recibo em duplicidade.`);
        }
        return r;
    };
    P.finalizaFolhaPrev = (r, texto) => {
        P.selecionarMensaisPessoalPrev(r);
        r.competencia = r.competencia || P.compPrev(texto);
        const cabecalho = texto.split('\n').slice(0, 5).filter(l => !/TOMADOR/i.test(l)).join('\n');
        r.cnpj = P.dig(cabecalho.match(/CNPJ\s*:\s*([\d./-]{14,18})/i)?.[1] || cabecalho.match(/\b(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\b/)?.[1]);
        const vistos = new Map(), out = [];
        for (const c of r.colaboradores) {
            c.cpfDireto = c.cpf || '';
            c.demitido = /DEMITIDO|DEMISS[ÃA]O/i.test(c.situacao); c.ferias = /F[ÉE]RIAS/i.test(c.situacao);
            const k = `${c.cpf || c.mat}|${P.nome(c.nome)}|${c.baseInss}|${c.baseFgts}|${c.inss}|${c.fgts}`;
            if (!vistos.has(k)) { vistos.set(k, c); out.push(c); }
        }
        r.colaboradores = out;
        if (!out.length) r.avisos.push('Folha: formato identificado, mas nenhum empregado foi lido. Conferência pendente.');
        const afastados = out.filter(c => c.afastamentoSemBasesPessoal);
        if (afastados.length) r.avisos.push(`Folha: ${afastados.length} empregado(s) afastado(s), com FGTS de R$ 0,00 impresso e bases de INSS/FGTS não informadas no demonstrativo individual (${afastados.map(c => c.nome).join(', ')}); bases ausentes não foram tratadas como zero.`);
        const faltam = out.filter(c => (c.baseInss === null || c.baseFgts === null) && !c.afastamentoSemBasesPessoal);
        if (faltam.length) r.avisos.push(`Folha: ${faltam.length} empregado(s) com base de INSS/FGTS não legível; valor ausente não foi tratado como zero.`);
        return r;
    };
    P.lerFolha = (paginas) => {
        if (paginas.ocr?.length) {
            const indices = new Set(paginas.ocr), limpas = paginas.filter((_, i) => !indices.has(i)), imagens = paginas.filter((_, i) => indices.has(i)).map(P.normalizarOcrPrev);
            const base = limpas.length ? P.lerFolha(limpas) : { colaboradores: [], avisos: [], competencia: '', paginasIgnoradas: 0, totalImpresso: null };
            const lido = P.lerFolha(imagens);
            let recibosSeparados = 0;
            for (const c of lido.colaboradores) {
                c.viaOcr = true;
                const anterior = base.colaboradores.find(b => b.mat === c.mat || b.cpf && b.cpf === c.cpf);
                if (!anterior) base.colaboradores.push(c);
                // Exceção à prioridade do texto: recibo de férias não substitui o mensal
                // recuperado por OCR. Exige os mesmos CPF, matrícula e nome.
                else if (anterior.tipoDemonstrativoPessoal === 'recibo_ferias' && c.tipoDemonstrativoPessoal === 'mensal'
                    && P.chaveDemonstrativoPessoalPrev(anterior) === P.chaveDemonstrativoPessoalPrev(c)) {
                    (base.recibosFeriasIgnorados ||= []).push(anterior);
                    base.colaboradores[base.colaboradores.indexOf(anterior)] = c;
                    recibosSeparados++;
                } else if (anterior.tipoDemonstrativoPessoal === 'mensal' && c.tipoDemonstrativoPessoal === 'recibo_ferias'
                    && P.chaveDemonstrativoPessoalPrev(anterior) === P.chaveDemonstrativoPessoalPrev(c)) {
                    (base.recibosFeriasIgnorados ||= []).push(c);
                    recibosSeparados++;
                }
            }
            base.competencia ||= lido.competencia;
            // O subtotal impresso do trecho de texto não abrange automaticamente
            // as páginas de complemento recuperadas por OCR.
            base.totalImpressoTexto = base.totalImpresso;
            base.colaboradoresTexto = base.colaboradores.filter(c => !c.viaOcr).length;
            base.colaboradoresOcr = base.colaboradores.filter(c => c.viaOcr).length;
            base.totalImpressoOcr = lido.totalImpresso;
            base.avisos.push(...lido.avisos);
            if (recibosSeparados) {
                // As advertências anteriores descreviam o recibo isolado, não a
                // folha mensal agora localizada. Recalcula somente esses avisos.
                base.avisos = base.avisos.filter(a => !/^Folha: \d+ empregado\(s\) (?:com base de INSS\/FGTS não legível|afastado\(s\), com FGTS)/.test(a));
                P.finalizaFolhaPrev(base, paginas.join('\n'));
                (base.informacoes ||= []).push(`Folha: ${recibosSeparados} recibo(s) de férias separado(s) do demonstrativo mensal entre as páginas em texto e OCR; conferência pelo mensal do mesmo CPF e matrícula.`);
            }
            // v2.5.20: leitura por OCR é informação, não alerta
            (base.informacoes ||= []).push(`Folha: ${imagens.length} página(s) lidas por OCR. Linhas já lidas em texto mantidas como fonte prioritária.`);
            return base;
        }
        const texto = paginas.join('\n');
        // Mantém o caminho original para as folhas da Interfort.
        if (/FOLHA ANAL[IÍ]TICA/i.test(texto) && !/EXTRATO MENSAL|Rela[çc][ãa]o de C[áa]lculo/i.test(texto)) return prevOriginal.folha(paginas);
        const r = { competencia: P.compPrev(texto), colaboradores: [], avisos: [], paginasIgnoradas: 0, totalImpresso: null };
        if (/EXTRATO MENSAL/i.test(texto)) {
            r.layout = 'Extrato mensal (Domínio)';
            for (const bloco of texto.split(/(?=^\s*Empr\.?\s*:\s*\d+)/mi)) {
                const m = bloco.match(/^\s*Empr\.?\s*:\s*(\d+)\s+(.+?)\s+Situa\S*\s*:\s*(.*?)\s+CPF\s*:\s*([\d.,\s-]{11,18})\s+Adm\s*:\s*(\d{2}\/\d{2}\/\d{4})/mi);
                if (!m) continue;
                // O resumo por rubricas depois do fechamento não pertence ao último
                // empregado. A linha NF contém o fechamento individual das bases.
                const fechamento = bloco.match(/^NF:\s*\d+[^\n]*$/m);
                const corpo = fechamento ? bloco.slice(0, fechamento.index + fechamento[0].length)
                    : bloco.split(/^Resumo por Rubricas|^Resumo Geral/m)[0];
                const c = P.novoColabPrev(m[1], m[2].replace(/_+$/, '')); c.situacao = m[3]; c.admissao = m[5];
                const cpf = P.dig(m[4]);
                if (P.cpfValidoPrev(cpf)) c.cpf = cpf;
                else { c.cpfInvalido = m[4]; r.avisos.push(`Folha: CPF ilegível/inválido na matrícula ${c.mat}; conferir no PDF.`); }
                c.ccusto = bloco.match(/\bCC\s*:\s*(\S+)/i)?.[1] || '';
                // v2.5.20: o OCR às vezes cola "BaseINSS:"; o espaço passa a ser opcional (só neste layout)
                c.baseInss = P.rotuloPrev(corpo, 'Base\\s*INSS'); c.baseFgts = P.rotuloPrev(corpo, 'Base\\s*FGTS');
                const fg = P.rotuloPrev(corpo, 'Valor\\s+FGTS'); if (fg !== null) { c.fgts = fg; c.temFgts = true; }
                c.rubricasInss = [];
                for (const line of corpo.split('\n')) {
                    for (const mi of line.matchAll(/\b(\d{1,4})\s+_?I[.\sL]*N[.\s]*S[.\s]*S\.?\s+(.+?)\s*([PD])(?:\s|$)/gi)) {
                        const vals = P.valoresPrev(mi[2]); if (!vals.length) continue;
                        const valor = vals[vals.length - 1], natureza = mi[3].toUpperCase();
                        c.inss += natureza === 'P' ? -valor : valor;
                        c.temInss = true;
                        c.rubricasInss.push({ codigo: mi[1], texto: mi[2], natureza, valor });
                    }
                }
                // Sem rubrica impressa só se sabe que o desconto é zero quando a base é zero.
                if (!c.temInss && c.baseInss === 0) c.temInss = true;
                Object.defineProperty(c, '_corpo', { value: corpo, enumerable: false, configurable: true });
                r.colaboradores.push(c);
            }
            // v2.5.5: no OCR o nome da rubrica pode sair estragado ("998 IN... 7,70 144,04 D"). O código
            // aprendido nas rubricas legíveis do mesmo documento identifica a linha.
            const codsInss = new Set(r.colaboradores.flatMap(c => (c.rubricasInss || []).filter(x => x.natureza === 'D').map(x => x.codigo)));
            for (const c of r.colaboradores) {
                if (c.temInss && !(c.baseInss > 0 && c.inss === 0)) continue;
                if (!(c.baseInss > 0) || !codsInss.size) continue;
                for (const line of String(c._corpo || '').split('\n')) {
                    for (const cod of codsInss) {
                        const mi = line.match(new RegExp('(?:^|\\s)' + cod + '\\s+[^\\d\\s][^\\d]{0,20}?\\s+(?:\\d{1,2},\\d{2}\\s+)?(' + PREV_VALOR + ')\\s*D(?:\\s|$)'));
                        if (!mi) continue;
                        if (c.rubricasInss.some(x => x.codigo === cod)) continue;
                        const valor = P.ce(mi[1]); if (!valor) continue;
                        c.inss += valor; c.temInss = true;
                        c.rubricasInss.push({ codigo: cod, texto: mi[0].trim(), natureza: 'D', valor, pelaCodigo: true });
                    }
                }
            }
        } else if (/Colaborador\s*:/.test(texto)) {
            r.layout = 'Folha/Relação de cálculo (Senior)';
            const t = texto.replace(/Adm\s+iss[ãa]o/g, 'Admissão');
            const partes = t.split(/(?=^(?:Tipo:\s*\d+\s+)?Colaborador\s*:)/m);
            for (const bloco of partes) {
                const m = bloco.match(/^(?:Tipo:\s*\d+\s+)?Colaborador\s*:\s*(?:\d+\s*-\s*)?(\d+)\s*-\s*(.+?)\s+Admiss[ãa]o:\s*(\d{2}\/\d{2}\/\d{4}).*?(?:St|Sit)\s*:\s*([^\n]+)/m);
                if (!m) continue;
                const c = P.novoColabPrev(m[1], m[2]); c.admissao = m[3]; c.situacao = m[4];
                c.ccusto = bloco.match(/C\.Custo:\s*(.+?)(?:\s+Sal[áa]rio Base:|\n)/)?.[1] || '';
                c.baseInss = P.rotuloPrev(bloco, 'INSS Proc'); c.baseFgts = P.rotuloPrev(bloco, 'FGTS Proc');
                for (const it of P.itensFolha(bloco)) {
                    const desc = it.desc.replace(/\./g, '').replace(/\s+/g, ' ').trim();
                    if (it.tp === '03' && /^INSS\b/i.test(desc)) { c.inss += it.valor; c.temInss = true; }
                    if (it.tp === '04' && /^FGTS\b/i.test(desc)) { c.fgts += it.valor; c.temFgts = true; }
                }
                if (c.baseInss === 0 && !c.temInss) c.temInss = true;
                if (c.baseFgts === 0 && !c.temFgts) c.temFgts = true;
                r.colaboradores.push(c);
            }
        } else {
            r.layout = 'Folha Pessoal+';
            const marcadorResumo = '\n<<RESUMO_FOLHA>>\n';
            const textoIndividual = paginas.map(pg => {
                if (!P.ehResumoPessoalPrev(pg)) return pg;
                r.paginasIgnoradas++;
                return marcadorResumo;
            }).join('\n');
            for (const parte of textoIndividual.split(/(?=^\s*\d+\s*-\s*[^\n]+\s+CPF\s*:)/m)) {
                const bloco = parte.split(marcadorResumo)[0];
                const m = bloco.match(/^\s*(\d+)\s*-\s*(.+?)\s+CPF\s*:\s*(\d{3}\.\d{3}\.\d{3}-\d{2})([^\n]*)/m);
                if (!m) continue;
                const c = P.novoColabPrev(m[1], m[2]); c.cpf = P.cpf(m[3]); c.situacao = m[4].trim();
                c.admissao = bloco.match(/Admiss[ãa]o:\s*(\S+)/)?.[1] || '';
                c.ccusto = bloco.match(/Departamento:\s*([^\n]+)/)?.[1] || '';
                c.baseInss = P.somaRotuloPessoalPrev(bloco, 'BASE INSS');
                c.baseFgts = P.somaRotuloPessoalPrev(bloco, 'BASE FGTS');
                const f = P.rotuloPrev(bloco, 'Valor FGTS'); if (f !== null) { c.fgts = f; c.temFgts = true; }
                // Rubricas mensais repetidas podem ocupar as duas colunas. Não inclui
                // provisão, desconto de férias ou INSS de 13º no INSS mensal.
                const rubricasInss = [...bloco.matchAll(new RegExp('\\b\\d+[ \\t]*-[ \\t]*INSS(?:[ \\t]+INTERMITENTE)?[ \\t]+(?:-?\\d+(?:,\\d{1,3})?[ \\t]+)?(' + PREV_VALOR + ')(?!\\d)', 'gi'))];
                if (rubricasInss.length) { c.inss = rubricasInss.reduce((s, m) => s + P.ce(m[1]), 0); c.temInss = true; }
                const reciboFerias = c.baseInss === null && c.baseFgts === null
                    && /^\s*\d+\s*-\s*F[ÉE]RIAS[ \t]+\d/mi.test(bloco)
                    && /\b\d+\s*-\s*PROVIS[ÃA]O DE DESCONTO INSS\b/i.test(bloco)
                    && !/^\s*\d+\s*-\s*(?:SAL[ÁA]RIO BASE|F[ÉE]RIAS NA COMPET[ÊE]NCIA)\b/mi.test(bloco);
                c.tipoDemonstrativoPessoal = reciboFerias ? 'recibo_ferias' : 'mensal';
                if (reciboFerias) {
                    c.fgtsNoReciboFerias = c.temFgts ? c.fgts : null;
                    c.temFgts = false; // zero no recibo não comprova FGTS zero na folha mensal
                }
                c.afastamentoSemBasesPessoal = !reciboFerias && /afastad[oa]|licen[çc]a/i.test(c.situacao)
                    && c.temFgts && c.fgts === 0 && !c.temInss && c.baseInss === null && c.baseFgts === null;
                if (c.baseInss === 0 && !c.temInss) c.temInss = true;
                r.colaboradores.push(c);
            }
            if (r.paginasIgnoradas) (r.informacoes ||= []).push(`Folha: ${r.paginasIgnoradas} página(s) de resumo do departamento/guias separadas dos demonstrativos individuais; totais coletivos não atribuídos a empregados.`);
        }
        return P.finalizaFolhaPrev(r, texto);
    };
    P.anotarFontesRegistrosPrev = (r, paginas) => {
        const ocr = new Set(paginas.ocr || []), fontes = paginas.fontes || [];
        const textos = paginas.map(pg => ({ texto: pg, digitos: P.dig(pg), nome: P.nome(pg) }));
        const registros = [...(r.colaboradores || []), ...(r.recibosFeriasIgnorados || []), ...(r.trabalhadores?.values() || []), ...(r.auxiliares || [])];
        for (const item of registros) {
            const cpf = P.dig(item.cpfDireto || item.cpf), mat = String(item.mat || item.matFolha || ''), nome = P.nome(item.nome);
            const reMat = mat ? new RegExp('(?:^|\\D)' + mat + '(?:\\D|$)') : null;
            const indices = textos.map((pg, i) => {
                const mesmoCpf = cpf.length === 11 && pg.digitos.includes(cpf);
                const mesmoNome = nome.length >= 6 && pg.nome.includes(nome);
                const mesmaMat = reMat && reMat.test(pg.texto);
                return mesmoCpf || (mesmoNome && (!mat || mesmaMat)) ? i : -1;
            }).filter(i => i >= 0);
            item.fontes = indices.map(i => ({ ...(fontes[i] || { pagina: i + 1 }), metodo: fontes[i]?.metodo || (ocr.has(i) ? 'ocr' : 'texto_pdf') }));
            if (indices.length) item.viaOcr = item.viaOcr === true || item.fontes.some(f => f.metodo === 'ocr');
            else if (ocr.size) item.viaOcr = true; // origem incerta continua exigindo conferência
        }
        r.viaOcr = registros.some(P.viaOcrPrev);
        return r;
    };
    const lerFolhaAnterior2517 = P.lerFolha;
    P.lerFolha = (paginas) => P.anotarFontesRegistrosPrev(lerFolhaAnterior2517(paginas), paginas);
    P.novoS5Prev = (t, layout, evidencia = true) => ({ competencia: P.compPrev(t), lotacao: '', trabalhadores: new Map(), totais: {}, avisos: [], informacoes: [],
        auxiliares: [], semIdentificacao: [], layout, evidenciaEsocial: evidencia,
        cnpj: P.dig(t.match(/CNPJ\s*:\s*([\d./-]{14,18})/)?.[1]), soma: { 11: 0, 19: 0, 21: 0 } });
    P.registroS5Prev = (dados) => ({ cpf: '', nome: '', matFolha: '', matEsocial: '', categoria: '', b11: 0, b11x: 0, b19: 0, d21: 0, d21x: 0, ...dados });
    P.somaS5Prev = (r) => {
        const registros = [...r.trabalhadores.values(), ...(r.auxiliares || [])];
        r.soma = { 11: registros.reduce((s, t) => s + (t.b11 || 0) + (t.b11x || 0), 0), 19: registros.reduce((s, t) => s + (t.b19 || 0), 0), 21: registros.reduce((s, t) => s + (t.d21 || 0) + (t.d21x || 0), 0) };
        return r;
    };
    P.lerS5001 = (paginas) => {
        const texto = paginas.join('\n');
        // v2.5.20: "Consulta Totalizador da Contribuição Previdenciária" do portal do eSocial, impressa pelo
        // navegador: uma consulta por CPF, com "TIPO DO VALOR" (11, 19, 21), "VALOR 13º" e "VALOR MENSAL".
        // Usa só o primeiro quadro (por estabelecimento/lotação); o quadro "Período de referência" repete os valores.
        if (P.RX_PORTAL_ESOCIAL_S5001.test(texto)) {
            const texto = P.juntarLetraSoltaPrev(paginas.join('\n')); // v2.5.21
            const r = P.novoS5Prev(texto, 'S-5001 (consulta no portal do eSocial)');
            r.cnpj ||= P.dig(texto.match(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\s*-\s*[A-ZÀ-Ú]/)?.[1]);
            r.competencia ||= P.compDe(texto.match(/Per[ií]odo de Apura[çc][ãa]o\s*:?\s*\n?\s*(\d{2}\/\d{4})/i)?.[1])
                || P.compDe(texto.match(/(?:^|\n)\s*(\d{2}\/\d{4})\s+\d{3}\.\d{3}\.\d{3}-\d{2}/)?.[1]);
            const blocos = texto.split(/(?=Consulta\s+Totalizador\s+da\s+Contribui)/i).filter(b => /^Consulta\s+Totalizador/i.test(b));
            for (const bloco of blocos) {
                const res = bloco.split(/Resultado da pesquisa/i)[1] || '';
                const cpfTexto = res.match(/CPF\s*:?\s*\n?\s*(\d{3}\.\d{3}\.\d{3}-\d{2})/i)?.[1]
                    || res.match(/(?:^|\n)\s*\d{2}\/\d{4}\s+(\d{3}\.\d{3}\.\d{3}-\d{2})/)?.[1] || ''; // v2.5.21: "09/2026 CPF NOME" (PDF com texto)
                const cpf = P.cpf(cpfTexto);
                if (!cpf || !P.cpfValidoPrev(cpf)) { r.avisos.push(`S-5001 (portal do eSocial): consulta sem CPF legível${cpfTexto ? ` (${cpfTexto})` : ''}; não associada a trabalhador.`); continue; }
                // v2.5.21: no PDF com texto o nome vem na linha do CPF ("09/2026 000.000.000-00 NOME ..."); na impressão
                // por OCR vem depois de "Nome:". Rótulo ("Tributária:") nunca é nome.
                const nomeNaLinha = (res.match(new RegExp(cpfTexto.replace(/[.\-]/g, '\\$&') + '[ \\t]+([A-ZÀ-Ú][A-ZÀ-Ú\x27 .]{3,})(?=\\n|$)'))?.[1] || '').trim();
                const nomeRotulo = (res.match(/Nome\s*:?\s*\n\s*([^\n]+)/i)?.[1] || '').trim();
                const nome = nomeNaLinha || (/:/.test(nomeRotulo) ? '' : nomeRotulo);
                const t = P.registroS5Prev({ cpf, nome, matEsocial: res.match(/Matr[ií]cula\s*:\s*(\d+)/i)?.[1] || '',
                    categoria: res.match(/Categoria\s*:\s*(\d{3})/i)?.[1] || '', _semBase: true, _semDesconto: true });
                if (!r.lotacao) r.lotacao = P.dig(res.match(/Estabelecimento\s*:\s*(\d{14})/i)?.[1]);
                const quadro = res.split(/Per[ií]odo de refer[êe]ncia/i)[0];
                for (const m of quadro.matchAll(/TIPO DO VALOR\s+(\d{2})\s*-([\s\S]*?)(?=TIPO DO VALOR|C[ÓO]DIGO DE RECEITA|$)/gi)) {
                    const cod = m[1];
                    if (!['11', '19', '21'].includes(cod)) continue;
                    const mensal = P.ce(m[2].match(new RegExp('VALOR MENSAL\\s+(' + PREV_VALOR + ')', 'i'))?.[1]);
                    const decimo = P.ce(m[2].match(new RegExp('VALOR 13\\S*\\s+(' + PREV_VALOR + ')', 'i'))?.[1]);
                    if (mensal !== null && mensal !== undefined) { P._s5Soma(t, cod, mensal); if (cod === '21') t._semDesconto = false; else t._semBase = false; }
                    if (decimo !== null && decimo !== undefined && cod !== '19') P._s5Soma(t, `${cod}*`, decimo);
                }
                // v2.5.21: PDF com texto: tabela "Tipo do Valor | Valor 13º | Valor Mensal" em uma linha por código
                // ("11 - Base de cálculo ... - 1.870,77"). Só quando o quadro acima não trouxe valores.
                if (t._semBase && t._semDesconto) {
                    const V = '(-|' + PREV_VALOR + ')';
                    for (const m of quadro.matchAll(new RegExp('^\\s*(11|19|21)\\s*-\\s*[^\\n]*?\\s' + V + '\\s+' + V + '\\s*$', 'gm'))) {
                        const cod = m[1], decimo = m[2] === '-' ? null : P.ce(m[2]), mensal = m[3] === '-' ? null : P.ce(m[3]);
                        if (mensal !== null && mensal !== undefined) { P._s5Soma(t, cod, mensal); if (cod === '21') t._semDesconto = false; else t._semBase = false; }
                        if (decimo !== null && decimo !== undefined && cod !== '19') P._s5Soma(t, `${cod}*`, decimo);
                    }
                }
                // tela sem o quadro "TIPO DO VALOR 21": vale o "VALOR DESCONTADO DO TRABALHADOR" (código de receita 108201)
                if (t._semDesconto) { const v = P.ce(res.match(new RegExp('VALOR DESCONTADO DO TRABALHADOR\\s+(' + PREV_VALOR + ')', 'i'))?.[1]); if (v !== null && v !== undefined) { t.d21 = v; t._semDesconto = false; } }
                if (r.trabalhadores.has(cpf)) { r.avisos.push(`S-5001 (portal do eSocial): CPF ${P.fmtCpf(cpf)} consultado mais de uma vez; vale a primeira consulta. Conferir.`); continue; }
                r.trabalhadores.set(cpf, t);
                if (t._semBase) r.avisos.push(`S-5001 (portal do eSocial): a tela de ${nome || P.fmtCpf(cpf)} não mostra a base de cálculo (tipo 11); não tratada como zero.`);
            }
            r.informacoes.push(`Consulta do totalizador S-5001 no portal do eSocial (telas impressas): ${r.trabalhadores.size} trabalhador(es) lidos, um por consulta de CPF.`);
            return P.somaS5Prev(r);
        }
        if (/Identifica[çc][ãa]o do Trabalhador/.test(texto)) {
            const r = P.novoS5Prev(texto, 'S-5001 individual (Senior)');
            for (const pg of paginas) {
                const cpf = P.cpf(pg.match(/\b(\d{3}\.\d{3}\.\d{3}-\d{2})\b/)?.[1]); if (!cpf) continue;
                const corpo = pg.split(/Remunera[çc][ãa]o por per[ií]odo de refer[êe]ncia/i)[0];
                const nome = pg.match(/\d{3}\.\d{3}\.\d{3}-\d{2}[^\n]*\n([^\n]+)/)?.[1]?.trim() || '';
                const t = P.registroS5Prev({ cpf, nome, matFolha: pg.match(/Cadastro\s*:\s*(\d+)/)?.[1] || '',
                    matEsocial: pg.match(/Matr[ií]cula\s*:\s*(\S+)/)?.[1] || '', categoria: pg.match(/Categoria\s*:\s*(\d{3})/)?.[1] || '', _semBase: true, _semDesconto: true });
                if (!r.lotacao) r.lotacao = P.dig(pg.match(/Num\. Inscri[çc][ãa]o\s*:\s*([\d./-]+)/)?.[1]);
                for (const m of corpo.matchAll(new RegExp('Tipo Valor\\s*:\\s*(11|19|21)\\s*-([^]*?)(?=Tipo Valor|$)', 'g'))) {
                    const v = P.rotuloPrev(m[2], '(?:^|\\n)Valor'); if (v === null) continue;
                    P._s5Soma(t, m[1], v); if (m[1] === '21') t._semDesconto = false; else t._semBase = false;
                }
                if (t._semDesconto) { const v = P.rotuloPrev(corpo, 'Valor Contribui[çc][ãa]o eSocial'); if (v !== null) { t.d21 = v; t._semDesconto = false; } }
                if (r.trabalhadores.has(cpf)) { r.avisos.push(`S-5001: CPF ${P.fmtCpf(cpf)} repetido; conferir eventos/retificações. Não foi somado em duplicidade.`); continue; }
                r.trabalhadores.set(cpf, t);
                if (t._semBase || t._semDesconto) r.avisos.push(`S-5001: base/desconto não lido para ${nome || P.fmtCpf(cpf)}; conferir.`);
            }
            return P.somaS5Prev(r);
        }
        if (/S-5001\s*-\s*Informa[çc][õo]es das contribui[çc][õo]es/i.test(texto)) return prevOriginal.s5001(paginas);
        const dominio = /RELA[ÇC][ÃA]O DE BASES DO INSS/i.test(texto), rio = /RELAT[ÓO]RIO DE INSS/i.test(texto);
        if (dominio || rio) {
            const r = P.novoS5Prev(texto, dominio ? 'Relação de bases do INSS' : 'Relatório de INSS', false);
            let servico = '';
            for (const line of texto.split('\n')) {
                if (/Servi[cç]o\s*:/.test(line)) servico = line;
                if (dominio) {
                    const m = line.match(new RegExp('^(\\d+)\\s+([A-ZÀ-Ú][A-ZÀ-Ú .\x27-]+?)\\s+(' + PREV_VALOR + '(?:\\s+' + PREV_VALOR + '){5})\\s*$'));
                    if (!m) continue; const vals = P.valoresPrev(m[3]);
                    r.auxiliares.push(P.registroS5Prev({ matFolha: m[1], nome: m[2], b11: vals[0], d21: vals[5], servico, auxiliar: true }));
                } else {
                    const m = line.match(/^(\d+)\s+(.+?)\s+(\d{3}\.\d{3}\.\d{3}-\d{2})\s+(.+)$/);
                    if (!m) continue; const vals = P.valoresPrev(m[4]);
                    const t = P.registroS5Prev({ cpf: P.cpf(m[3]), matFolha: m[1], nome: m[2], b11: vals[0] ?? 0, d21: vals[1] ?? 0,
                        _semBase: vals.length < 2, _semDesconto: vals.length < 2, auxiliar: true,
                        base13: vals[2] ?? null, inss13: vals[3] ?? null });
                    if (!r.trabalhadores.has(t.cpf)) r.trabalhadores.set(t.cpf, t);
                    else r.avisos.push(`Relatório de INSS: CPF ${P.fmtCpf(t.cpf)} repetido; vale a primeira linha. Conferir.`);
                }
            }
            // v2.5.9: não é pendência; muitas empresas não enviam o S-5001. Só esclarecimento.
            r.informacoes.push('Relatório do INSS emitido pelo sistema de folha da empresa, aceito para os itens 3 e 4.');
            if (r.auxiliares.length) r.informacoes.push('Relatório sem CPF: cada linha é ligada ao empregado pela matrícula com nome compatível e, na falta dela, pelo nome, quando é único.');
            return P.somaS5Prev(r);
        }
        const r = P.novoS5Prev(texto, /DCTFWeb/i.test(texto) ? 'DCTFWeb (consolidada)' : 'S-5001 sem identificação individual', false);
        for (let i = 0; i < paginas.length; i++) {
            const base = P.rotuloPrev(paginas[i], 'Base de c[áa]lculo Cont\\. Previdenci[áa]ria');
            const inss = P.rotuloPrev(paginas[i], 'INSS Empregado Descontado');
            if (base !== null || inss !== null) r.semIdentificacao.push({ pagina: i + 1, base, inss });
        }
        r.avisos.push(/DCTFWeb/i.test(texto)
            ? 'DCTFWeb consolidada recebida: não substitui o S-5001 por trabalhador para este cruzamento. Junte o relatório identificado.'
            : `${r.semIdentificacao.length} página(s) de valores sem nome, CPF ou matrícula do trabalhador. Sem associação automática; junte o S-5001 identificado.`);
        return r;
    };
    const lerS5001Anterior2517 = P.lerS5001;
    P.lerS5001 = (paginas) => {
        const anterior = lerS5001Anterior2517(paginas);
        const registros = [...(anterior.trabalhadores?.values() || []), ...(anterior.auxiliares || [])];
        const semValores = !registros.length || registros.every(t => t._semBase && t._semDesconto);
        const alternativo = semValores ? P.lerInssIdentificadoPrev(paginas) : null;
        return P.anotarFontesRegistrosPrev(alternativo || anterior, paginas);
    };
    // v2.5.30: os PDFs individuais de alguns sistemas não imprimem o trabalhador.
    // A identidade externa só é candidata: matrícula e nome do arquivo precisam
    // ser confirmados na folha; valores e posição do arquivo nunca identificam CPF.
    P.identidadeArquivoInssPrev = (arquivo) => {
        const caminho = typeof arquivo === 'string' ? arquivo : arquivo?.name || arquivo?.webkitRelativePath || '';
        const base = String(caminho).split(/[\\/]/).pop().replace(/\.pdf$/i, '').trim();
        const m = base.match(/^(\d{1,12})\s*[-–_]\s*(.+)$/);
        const nome = (m ? m[2] : base).replace(/\s+/g, ' ').trim();
        if (!/^[A-Za-zÀ-ÿ'’ .-]+$/.test(nome) || P.tokens(nome).length < 2
            || /S\s*-?\s*5001|FOLHA|COMPROVANTE|FGTS|DARF|DCTF|CERTID|RELAT[ÓO]RIO|CONTRIBUI|FATURAMENTO|CONTRATO|ESOCIAL/i.test(nome)) return null;
        return { matFolha: m?.[1] || '', nome, caminho: String(caminho) };
    };
    P.chaveHashArquivoPrev = (hash, nome) => {
        const id = P.identidadeArquivoInssPrev(nome);
        return hash && id ? `${hash}|identidade:${id.matFolha}|${P.nome(id.nome)}` : hash;
    };
    P.lerInssDeArquivoPrev = (paginas, arquivo) => {
        const anterior = P.lerS5001(paginas);
        if (anterior.trabalhadores.size || anterior.auxiliares?.length) return anterior;
        const id = P.identidadeArquivoInssPrev(arquivo);
        if (!id) return anterior;
        const candidatas = paginas.map((texto, i) => ({ texto: P.normalizarOcrPrev(texto), i }))
            .filter(p => /S\s*-?\s*5001\s+Contribui[çc][õo]es Sociais/i.test(p.texto) && /Base de c[áa]lculo Cont\.? Previdenci[áa]ria/i.test(p.texto));
        if (candidatas.length !== 1 || (candidatas[0].texto.match(/Servi[çc]o\s*:/gi) || []).length > 1) {
            anterior.avisos.push(`${id.caminho}: identificação pelo arquivo exige um demonstrativo individual; não houve associação automática.`);
            return anterior;
        }
        const { texto, i } = candidatas[0];
        const cnpj = P.dig(texto.match(/CNPJ\s*:\s*([\d./-]{14,18})/i)?.[1]);
        if (cnpj.length !== 14) { anterior.avisos.push(`${id.caminho}: CNPJ da empresa não identificado; valores não associados pelo arquivo.`); return anterior; }
        const campo = (rot) => {
            const encontrados = [...texto.matchAll(new RegExp(rot + '\\s*:?\\s*(' + PREV_VALOR + ')(?=\\s|$)', 'gi'))];
            const valores = [...new Set(encontrados.map(m => P.ce(m[1])))];
            return valores.length === 1 ? valores[0] : null;
        };
        const base = campo('Base de c[áa]lculo Cont\\.? Previdenci[áa]ria');
        const rotAdicional = 'Base de c[áa]lculo Cont\\.? Previdenci[áa]ria Adicional\\s*[–—-]?\\s*Exclusiva Empregador';
        const temAdicional = new RegExp(rotAdicional, 'i').test(texto);
        const adicional = temAdicional ? campo(rotAdicional) : 0;
        const desconto = campo('INSS Empregado Descontado');
        const r = P.novoS5Prev(texto, 'S-5001 individual (identificação pelo arquivo)');
        r.cnpj = cnpj;
        const fonte = { ...(paginas.fontes?.[i] || { arquivo: id.caminho, pagina: i + 1 }), metodo: paginas.fontes?.[i]?.metodo || ((paginas.ocr || []).includes(i) ? 'ocr' : 'texto_pdf') };
        r.auxiliares.push(P.registroS5Prev({ nome: id.nome, matFolha: id.matFolha, b11: base ?? 0, b19: adicional ?? 0, d21: desconto ?? 0,
            _semBase: base === null || adicional === null, _semDesconto: desconto === null, auxiliar: true,
            identidadeOrigem: 'nome_arquivo', arquivoIdentificacao: id.caminho, identidadeNoArquivo: id,
            cnpjFonte: cnpj, competenciaFonte: r.competencia, fontes: [fonte], viaOcr: fonte.metodo === 'ocr',
            servico: texto.match(/Servi[çc]o\s*:[^\n]*/i)?.[0] || '' }));
        r.arquivosIdentificados = [id.caminho];
        r.informacoes.push(`Identificação candidata lida do arquivo "${id.caminho}"; CPF só é obtido após cruzar a matrícula e o nome com a folha, ou nome completo único.`);
        if (temAdicional) r.informacoes.push('Base mensal = base previdenciária + base adicional exclusiva do empregador. A rubrica 95, que repete a base adicional, não é somada novamente.');
        if (!r.competencia) r.informacoes.push('Competência não impressa neste PDF: não foi deduzida da data de emissão; conferir o período do conjunto documental.');
        if (base === null || adicional === null || desconto === null) r.avisos.push(`${id.caminho}: base/desconto não completamente legível; campo ausente permanece pendente.`);
        return P.somaS5Prev(r);
    };
    P.mesmosValoresInssPrev = (a, b) => ['b11', 'b11x', 'b19', 'd21', 'd21x'].every(k => (a[k] || 0) === (b[k] || 0))
        && ['_semBase', '_semDesconto'].every(k => !!a[k] === !!b[k]);
    P.unirFontesInssPrev = (a, b) => [...new Map([...(a || []), ...(b || [])].map(f => [`${f.arquivo}|${f.pagina}|${f.metodo}`, f])).values()];
    P.combinarRelatoriosInssPrev = (documentos) => {
        const todos = documentos.map(d => d.dados || d).filter(Boolean);
        if (!todos.length) return null;
        if (todos.length === 1) return todos[0];
        const identificados = todos.filter(r => r.trabalhadores?.size || r.auxiliares?.length);
        if (!identificados.length) return [...todos].sort((a, b) => (b.semIdentificacao?.length || 0) - (a.semIdentificacao?.length || 0))[0];
        const r = { ...identificados[0], trabalhadores: new Map(), auxiliares: [], avisos: [], informacoes: [], totais: {},
            arquivosIdentificados: [], competenciasFontes: [], cnpjsFontes: [], semIdentificacao: [] };
        const auxiliares = new Map();
        const mesclar = (a, b) => {
            const fontes = P.unirFontesInssPrev(a.fontes, b.fontes);
            if (P.mesmosValoresInssPrev(a, b) && P.nomesCompativeisPrev(a.nome, b.nome)) return { ...a, fontes, viaOcr: P.viaOcrPrev(a) || P.viaOcrPrev(b) };
            r.avisos.push(`Relatórios de INSS com valores/identidades diferentes para ${a.nome || P.fmtCpf(a.cpf)}; não houve soma nem escolha automática.`);
            return { ...a, fontes, _semBase: true, _semDesconto: true, conflitoInss: true, valoresAlternativos: [a, b] };
        };
        for (const x of identificados) {
            r.avisos.push(...(x.avisos || [])); r.informacoes.push(...(x.informacoes || []));
            r.arquivosIdentificados.push(...(x.arquivosIdentificados || []));
            if (x.competencia) r.competenciasFontes.push(x.competencia);
            if (x.cnpj) r.cnpjsFontes.push(x.cnpj);
            for (const [cpf, t] of x.trabalhadores || []) r.trabalhadores.set(cpf, r.trabalhadores.has(cpf) ? mesclar(r.trabalhadores.get(cpf), t) : t);
            for (const t of x.auxiliares || []) {
                const k = `${String(t.matFolha || '').replace(/^0+/, '')}|${P.nome(t.nome).replace(/\s/g, '')}`;
                auxiliares.set(k, auxiliares.has(k) ? mesclar(auxiliares.get(k), t) : t);
            }
        }
        r.auxiliares = [...auxiliares.values()];
        for (const k of ['avisos', 'informacoes', 'arquivosIdentificados', 'competenciasFontes', 'cnpjsFontes']) r[k] = [...new Set(r[k])];
        if (r.arquivosIdentificados.length > 1) {
            r.informacoes = r.informacoes.filter(t => !t.startsWith('Identificação candidata lida do arquivo '));
            r.informacoes.unshift(`Matrícula e nome de ${r.arquivosIdentificados.length} arquivos individuais usados como candidatos para validação na folha. A origem exata permanece nas fontes e no diagnóstico; valores não identificam pessoas.`);
        }
        r.competencia = r.competenciasFontes.length === 1 ? r.competenciasFontes[0] : '';
        r.cnpj = r.cnpjsFontes.length === 1 ? r.cnpjsFontes[0] : '';
        r.evidenciaEsocial = identificados.some(x => x.evidenciaEsocial !== false);
        r.layout = r.arquivosIdentificados.length ? `Relatórios do INSS (${identificados.length} arquivos; identificação interna ou pelo arquivo)` : `Relatórios do INSS (${identificados.length} arquivos)`;
        if (todos.length > identificados.length) r.informacoes.push(`${todos.length - identificados.length} documento(s) sem identificação individual preservado(s) no diagnóstico, sem atribuir seus valores a pessoas; usados os relatórios identificáveis.`);
        return P.somaS5Prev(r);
    };


    // v2.5.8: o relatório do INSS de cada empresa tem um formato. A ligação com o empregado segue
    // a ordem CPF → matrícula (com nome compatível) → nome, este só quando aponta para um único CPF
    // e aparece uma única vez no relatório. A chave usada fica registrada em t.chave.
    P.ligarAuxiliaresPrev = (rel, folha, fgts, segest) => {
        if (!rel?.auxiliares?.length) return rel;
        const r = { ...rel, trabalhadores: new Map(rel.trabalhadores), avisos: [...rel.avisos], informacoes: [...(rel.informacoes || [])], naoLigados: [] };
        for (const t of r.trabalhadores.values()) if (!t.chave) t.chave = 'CPF';
        const junto = (n) => P.nome(n).replace(/\s/g, '');
        const compat = (a, b) => { const x = junto(a), y = junto(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 10 && (x.startsWith(y) || y.startsWith(x)))); };
        const pessoas = [];
        for (const c of folha?.colaboradores || []) { const cpf = c.cpfDireto || c.cpf; if (cpf) pessoas.push({ cpf, mat: String(c.mat ?? '').replace(/^0+/, ''), nome: c.nome }); }
        for (const l of fgts?.linhas || []) if (l.cpf) pessoas.push({ cpf: l.cpf, mat: '', nome: l.nome });
        for (const l of segest?.linhas || []) { const cpf = P.cpf(l.cpf); if (cpf) pessoas.push({ cpf, mat: '', nome: l.nome }); }
        const cpfsPorNome = new Map();
        for (const p of pessoas) { const k = junto(p.nome); if (!k) continue; if (!cpfsPorNome.has(k)) cpfsPorNome.set(k, new Set()); cpfsPorNome.get(k).add(p.cpf); }
        const auxPorNome = new Map();
        for (const t of rel.auxiliares) { const k = junto(t.nome); auxPorNome.set(k, (auxPorNome.get(k) || 0) + 1); }
        // nome só por igualdade (ignorando espaços e acentos): nome abreviado não liga, para não confundir pessoas
        const porNomeUnico = (nome) => {
            const k = junto(nome); if (!k || auxPorNome.get(k) > 1) return '';
            const achados = cpfsPorNome.get(k);
            return achados?.size === 1 ? [...achados][0] : '';
        };
        const liga = (t, cpf, chave) => {
            if (r.trabalhadores.has(cpf)) {
                const existente = r.trabalhadores.get(cpf);
                if (t.identidadeOrigem === 'nome_arquivo' || existente.identidadeOrigem === 'nome_arquivo') {
                    const fontes = P.unirFontesInssPrev(existente.fontes, t.fontes);
                    if (P.mesmosValoresInssPrev(existente, t) && P.nomesCompativeisPrev(existente.nome, t.nome)) {
                        r.trabalhadores.set(cpf, { ...existente, fontes }); return;
                    }
                    r.trabalhadores.set(cpf, { ...existente, fontes, _semBase: true, _semDesconto: true, conflitoInss: true, valoresAlternativos: [existente, t] });
                    r.avisos.push(`Relatório do INSS: valores diferentes para ${P.titulo(t.nome)} em mais de um arquivo; comparação pendente, sem soma automática.`); return;
                }
                r.avisos.push(`Relatório do INSS: mais de uma linha para ${P.titulo(t.nome)}${t.matFolha ? ` (matrícula ${t.matFolha})` : ''}. Não houve soma automática; conferir.`); return;
            }
            r.trabalhadores.set(cpf, { ...t, cpf, cpfObtidoDaFolha: chave !== 'CPF', chave });
        };
        const resto = [];
        for (const t of rel.auxiliares) {
            const cpf = P.cpf(t.cpf);
            if (cpf) { liga(t, cpf, 'CPF'); continue; }
            const mat = String(t.matFolha ?? '').replace(/^0+/, '');
            const mesmaMatricula = mat ? pessoas.filter(p => p.mat && p.mat === mat) : [];
            const compativel = (nome) => compat(nome, t.nome) || t.identidadeOrigem === 'nome_arquivo' && P.grafiaProximaPrev(nome, t.nome);
            const cpfs = new Set(mesmaMatricula.filter(p => compativel(p.nome)).map(p => p.cpf));
            if (t.identidadeOrigem === 'nome_arquivo' && mesmaMatricula.length && !cpfs.size) {
                r.naoLigados.push(t); r.avisos.push(`Arquivo ${t.arquivoIdentificacao}: matrícula ${mat} pertence a outro nome na folha; não associado.`); continue;
            }
            if (cpfs.size === 1) liga(t, [...cpfs][0], 'matrícula'); else resto.push(t);
        }
        for (const t of resto) {
            const cpf = porNomeUnico(t.nome);
            if (cpf && (!r.trabalhadores.has(cpf) || t.identidadeOrigem === 'nome_arquivo')) liga(t, cpf, 'nome'); else r.naoLigados.push(t);
        }
        return r;
    };
    // v2.5.6: comprovantes são reconhecidos pelo conteúdo, inclusive com letras espaçadas.
    // A normalização é restrita a rótulos; não altera nomes, CPFs nem valores monetários.
    // v2.5.19: PDF com fonte sem mapeamento devolve códigos de controle no lugar das letras.
    // v2.5.26: texto embaralhado (fonte com os códigos das letras trocados, ex. recibo da DCTFWeb "impresso" pelo
    // PDFCreator): tem letras, mas nenhuma palavra de verdade e nenhum valor, data, CPF ou CNPJ. Vai ao OCR também.
    P.PALAVRAS_COMUNS_PREV = new Set(('DE DA DO DAS DOS EM NO NA NOS NAS AO AOS AS OS UM UMA PARA POR COM SEM QUE SE OU NAO SIM '
        + 'VALOR VALORES TOTAL TOTAIS DATA NOME CNPJ CPF PAGINA RECEITA FEDERAL PAGAMENTO PAGAR PAGO SALDO DEBITO DEBITOS CREDITO '
        + 'CREDITOS CODIGO PERIODO APURACAO EMPRESA EMPREGADOR EMPREGADO EMPREGADOS SALARIO FGTS INSS IRRF BANCO CONTA AGENCIA '
        + 'DOCUMENTO NUMERO RECIBO DECLARACAO CONTRIBUICAO CONTRIBUICOES GUIA COMPETENCIA BASE CALCULO MES ANO VENCIMENTO '
        + 'TRABALHADOR TRABALHADORES FOLHA LTDA SERVICOS RELATORIO TIPO DESCRICAO ENDERECO').split(' '));
    P.semPalavrasPrev = (t) => {
        const s = String(t || '');
        if ((s.match(/[A-Za-zÀ-ÿ]/g) || []).length < 150) return false;
        if ((s.match(/\d,\d{2}\b|\b\d{2}\/\d{2}\/\d{4}\b|\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g) || []).length >= 3) return false;
        // 3 palavras diferentes bastam: nas páginas reais lidas até aqui o mínimo foi 13; no texto embaralhado, 1
        const vistas = new Set();
        for (const w of P.nome(s).split(' ')) if (w.length >= 2 && P.PALAVRAS_COMUNS_PREV.has(w) && vistas.add(w).size >= 3) return false;
        return true;
    };
    P.camposFiscaisIlegiveisPrev = (t) => {
        const s = String(t || '');
        // Cabeçalho legível não basta: a fonte dos valores pode continuar codificada.
        // Páginas de débitos com Principal/Multa/Juros precisam ter ao menos um valor monetário útil.
        return /PER\s*\/?\s*DCOMP/i.test(s) && /Principal/i.test(s) && /Multa/i.test(s) && /Juros/i.test(s)
            && !/(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}(?!\d)/.test(s);
    };
    P.textoIlegivelPrev = (t) => {
        const s = String(t || '');
        const ctrl = (s.match(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g) || []).length;
        const legiveis = (s.match(/[A-Za-zÀ-ú0-9]/g) || []).length;
        return ctrl > 20 && ctrl > 0.2 * (ctrl + legiveis) || P.semPalavrasPrev(s) || P.camposFiscaisIlegiveisPrev(s);
    };
    P.ehComprovanteFgtsPrev = (texto) => {
        const t = P.nome(texto).replace(/\s/g, '');
        return /COMPROVANTE|PAGAMENTOEFETUADO|TRANSACAOBANCARIA/.test(t)
            && /FGTS|GFD|CAIXA|CEF/.test(t) && !/TIPODACARGA|QTDREGISTROS/.test(t);
    };
    P.dataPagamentoPrev = (s) => {
        const m = String(s || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (!m) return '';
        const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1]));
        return d.getUTCFullYear() === +m[3] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[1]
            ? `${m[3]}${m[2]}${m[1]}` : '';
    };
    P.lerComprovantePrev = (texto, indicePagina) => {
        const t = P.rotulosFgtsPrev(texto);
        if (!P.ehComprovanteFgtsPrev(t) && !/Comprovante de Transa[çc][ãa]o Banc[áa]ria/i.test(t)) return null;
        const linha = (rot) => t.match(new RegExp('(?:^|\\n)' + rot + '\\s*:?\\s*([^\\n]+)', 'i'))?.[1]?.trim() || '';
        const monetario = (rot) => P.ce(t.match(new RegExp(rot + '\\s*:?\\s*(?:R\\$\\s*)?(' + PREV_VALOR + ')', 'i'))?.[1]);
        const sicoobPix = /SICOOB/i.test(t) && /Comprovante de envio Pix/i.test(t)
            && /Recebedor[\s\S]*Pagador[\s\S]*Detalhes do pagamento/i.test(t);
        const valor = monetario('valor da transa[çc][ãa]o') ?? monetario('valor (?:final|pago|total pago|cobrado|do pagamento)')
            ?? monetario('valor (?:do documento|total)') ?? monetario('(?:^|\\n)Valor')
            ?? (sicoobPix ? P.ce(t.match(new RegExp('Comprovante de envio Pix\\s*R\\$\\s*(' + PREV_VALOR + ')', 'i'))?.[1]) : null);
        if (valor === null) return null;
        const data = t.match(/(?:pagamento efetuado em|pagamento realizado em|data d[oe] pagamento|data da transa[çc][ãa]o|pago em|debitado em|data do d[ée]bito|Data da Opera[çc][ãa]o|transferido em)\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
        const vencimento = t.match(/data de vencimento\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
        const cnpj = (rot) => {
            const v = linha(rot), m = v.match(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b|\b\d{14}\b/);
            return m ? P.dig(m[0]) : '';
        };
        const blocoPessoa = (rot, fim) => sicoobPix ? t.match(new RegExp('(?:^|\\n)\\s*' + rot + '\\s*\\n([\\s\\S]*?)(?=\\n\\s*' + fim + ')', 'i'))?.[1] || '' : '';
        const dadosPessoa = (b) => ({ nome: b.match(/(?:^|\n)\s*Nome\s*\n\s*([^\n]+)/i)?.[1]?.trim() || '',
            cnpjTexto: b.match(/CPF\s*\/\s*CNPJ\s*\n\s*([^\n]+)/i)?.[1]?.trim() || '' });
        const pag = dadosPessoa(blocoPessoa('Pagador', 'Detalhes do pagamento'));
        const rec = dadosPessoa(blocoPessoa('Recebedor', 'Pagador'));
        const completo = (s) => /^(?:\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{14})$/.test(s) ? P.dig(s) : '';
        const pagador = cnpj('(?:CPF\\s*\\/\\s*)?CNPJ do (?:pagador|devedor)') || cnpj('CNPJ do contribuinte') || completo(pag.cnpjTexto);
        const recebedor = cnpj('(?:CPF\\s*\\/\\s*)?CNPJ do (?:recebedor|benefici[áa]rio)') || completo(rec.cnpjTexto);
        const recebedorNome = linha('nome do (?:recebedor|benefici[áa]rio)') || linha('benefici[áa]rio') || rec.nome;
        const idTexto = linha('(?:n[úu]mero da guia|identificador da guia|identificador GFD|identificador)');
        const identificador = (idTexto.match(/\b\d{16}-?\d\b/) || t.match(/\b\d{16}-\d\b/))?.[0] || '';
        const qrCode = linha('identificador do QR Code').replace(/\s/g, '');
        const transacao = linha('ID da transa[çc][ãa]o').replace(/\s/g, '');
        const cancelado = /cancelad[oa]|estornad[oa]|n[ãa]o (?:efetuad[oa]|realizad[oa]|efetivad[oa])/i.test(t);
        const confirma = /pagamento (?:efetuado|realizado)|(?:transa[çc][ãa]o|pagamento) (?:efetivad[oa]|conclu[ií]d[oa])|pago em|debitado em|com sucesso|transferido em/i.test(t);
        const agendado = /agendamento|agendad[oa]|a efetivar|pendente de autoriza[çc][ãa]o/i.test(t) && !confirma;
        const efetivado = !cancelado && !agendado && !!P.dataPagamentoPrev(data)
            && (confirma || /Comprovante de (?:pagamento|Transa[çc][ãa]o Banc[áa]ria)/i.test(t));
        return { valor, data, vencimento, pagador, recebedor, recebedorNome, identificador, qrCode, transacao,
            efetivado, agendado, cancelado, indicePagina, pagadorNome: pag.nome,
            pagadorCnpjTexto: pag.cnpjTexto, recebedorCnpjTexto: rec.cnpjTexto, layout: sicoobPix ? 'Sicoob Pix' : '' };
    };
    // v2.5.7: chave da cobrança PIX dinâmica, que também consta no PIX Copia e Cola
    // da GFD. Não confundir com o número da guia nem com o ID bancário da transação.
    P.localizacaoPixPrev = (texto) => {
        const t = String(texto || '');
        const re = /pix-qrcode\.caixa\.gov\.br\/api\/v2\/cobv\/([a-f0-9]{32})(?=5204|[^a-f0-9]|$)/i;
        const m = t.match(re) || t.replace(/[ \t]/g, '').match(re);
        return m ? `pix-qrcode.caixa.gov.br/api/v2/cobv/${m[1].toLowerCase()}` : '';
    };
    const comprovanteAnteriorPrev257 = P.lerComprovantePrev;
    P.lerComprovantePrev = (texto, indicePagina) => {
        const cp = comprovanteAnteriorPrev257(texto, indicePagina);
        if (!cp) return cp;
        const t = P.rotulosFgtsPrev(texto);
        if (!/Comprovante de Transa[çc][ãa]o Banc[áa]ria/i.test(t)
            || !/Conta de d[ée]bito/i.test(t) || !/Dados de quem recebeu/i.test(t)) return cp;
        const iPag = t.search(/Conta de d[ée]bito/i), iRec = t.search(/Dados de quem recebeu/i), iTitulo = t.search(/Dados do T[ií]tulo/i);
        if (iPag < 0 || iRec <= iPag || iTitulo <= iRec) return cp;
        const pagador = t.slice(iPag, iRec), recebedor = t.slice(iRec, iTitulo);
        const reCnpj = '(\\d{2}\\.\\d{3}\\.\\d{3}\\/\\d{4}-\\d{2}|\\d{14})(?!\\d)';
        cp.pagador ||= P.dig(pagador.match(new RegExp('CNPJ\\s*:\\s*' + reCnpj, 'i'))?.[1]);
        cp.recebedor ||= P.dig(recebedor.match(new RegExp('CPF\\s*\\/\\s*CNPJ\\s*:\\s*' + reCnpj, 'i'))?.[1]);
        cp.recebedorNome ||= recebedor.match(/(?:^|\n)\s*N\s*o\s*m\s*e\s*:\s*([^\n]+)/i)?.[1]?.trim() || '';
        cp.localizacaoPix = P.localizacaoPixPrev(recebedor);
        cp.transacao ||= t.slice(iTitulo).match(/Identificador\s*:\s*(E[A-Z0-9]{20,40})(?![A-Z0-9])/i)?.[1]?.toUpperCase() || '';
        return cp;
    };
    // v2.5.19: novo comprovante do Banco do Brasil ("Comprovante BB"): o texto do PDF vem com as letras
    // separadas por espaço ("R $ 4 8 .1 6 6 , 7 7"). Junta as letras de cada linha e lê os campos do layout.
    P.compactarEspacadoPrev = (texto) => String(texto || '').split('\n').map(l => {
        const toks = l.trim().split(/\s+/).filter(Boolean);
        return toks.length >= 3 && toks.filter(x => x.length <= 2).length >= toks.length * 0.6 ? l.replace(/\s+/g, '') : l.trim();
    }).join('\n');
    const comprovanteAnteriorPrev2521 = P.lerComprovantePrev;
    P.lerComprovantePrev = (texto, indicePagina) => {
        const cp = comprovanteAnteriorPrev2521(texto, indicePagina);
        const t = String(texto || '');
        if (!cp || !/SISBB/i.test(t) || !/Comprovante Pix/i.test(t) || !/PAGO PARA\s*:/i.test(t)) return cp;
        const cnpj14 = (s) => { const d = P.dig(s); return d.length >= 12 && d.length <= 14 ? d.padStart(14, '0') : ''; };
        const pagoPara = t.slice(t.search(/PAGO PARA\s*:/i));
        cp.data ||= t.match(/(?:^|\n)\s*DATA\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
        cp.pagador ||= cnpj14(t.match(/CNPJ DO PAGADOR\s*:\s*([\d./-]+)/i)?.[1]);
        cp.recebedorNome ||= pagoPara.match(/PAGO PARA\s*:\s*([^\n]+)/i)?.[1]?.trim() || '';
        // só o CNPJ de quem recebeu; a instituição (banco da conta) não identifica o beneficiário
        cp.recebedor ||= cnpj14(pagoPara.match(/\bCNPJ\s*:\s*([\d./-]+)/i)?.[1]);
        cp.transacao ||= (t.match(/(?:^|\n)\s*ID\s*:\s*(E[0-9A-Z]{20,40})/i)?.[1] || '').toUpperCase();
        if (!cp.efetivado && !cp.cancelado && !cp.agendado && P.dataPagamentoPrev(cp.data)) cp.efetivado = true;
        cp.layout ||= 'Banco do Brasil (SISBB Pix)';
        return cp;
    };
    const comprovanteAnteriorPrev2519 = P.lerComprovantePrev;
    P.lerComprovantePrev = (texto, indicePagina) => {
        const cp = comprovanteAnteriorPrev2519(texto, indicePagina);
        if (cp) return cp;
        const t = P.compactarEspacadoPrev(texto);
        if (!/(?:^|\n)ComprovanteBB(?:\n|$)/i.test(t)) return null;
        const linhas = t.split('\n').map(l => l.trim()).filter(Boolean);
        const iRec = linhas.findIndex(l => /^Recebedor$/i.test(l)), iPag = linhas.findIndex(l => /^Pagador$/i.test(l));
        const bloco = (ini, fim) => ini < 0 ? [] : linhas.slice(ini + 1, fim > ini ? fim : undefined);
        const blocoRec = bloco(iRec, iPag), blocoPag = bloco(iPag, linhas.findIndex((l, i) => i > iPag && /^Informa[çc][õo]esadicionais$/i.test(l)));
        const cnpjDe = (b) => { const i = b.findIndex(l => /^CNPJ$/i.test(l)); const d = i >= 0 ? P.dig(b[i + 1]) : ''; return d.length >= 12 && d.length <= 14 ? d.padStart(14, '0') : ''; };
        const valor = P.ce(linhas.map(l => l.match(new RegExp('^R\\$(' + PREV_VALOR + ')$'))?.[1]).find(Boolean));
        if (valor === null || valor === undefined) return null;
        const data = linhas.map(l => l.match(/^(\d{2}\/\d{2}\/\d{4})(?:às|as)\d{2}:\d{2}/i)?.[1]).find(Boolean) || '';
        const instituicaoRec = blocoRec.find((l, i) => /^Institui[çc][ãa]o$/i.test(blocoRec[i - 1] || '')) || '';
        const recebedorNome = blocoRec[0] && !/^CNPJ$/i.test(blocoRec[0]) ? blocoRec[0] : '';
        const recebedor = cnpjDe(blocoRec) || (/00360305/.test(instituicaoRec) ? '00360305000104' : '');
        const transacao = (t.match(/(?:^|\n)ID:?(E[0-9A-Z]{20,40})/i)?.[1] || '').toUpperCase();
        const cancelado = /cancelad[oa]|estornad[oa]/i.test(t), agendado = /agendamento|agendad[oa]/i.test(t);
        return { valor, data, vencimento: '', pagador: cnpjDe(blocoPag), recebedor,
            recebedorNome: /^Cef/i.test(recebedorNome) ? 'CEF MATRIZ' : recebedorNome, identificador: '', qrCode: '', transacao,
            efetivado: !cancelado && !agendado && !!P.dataPagamentoPrev(data), agendado, cancelado, indicePagina,
            pagadorNome: blocoPag[0] || '', pagadorCnpjTexto: '', recebedorCnpjTexto: '', layout: 'Banco do Brasil' };
    };
    P.fontesTextoPrev = (registros) => {
        const fontes = (registros || []).filter(Boolean).flatMap(r => r.fontes || []);
        const porArquivo = new Map();
        for (const f of fontes) {
            if (!f.arquivo || !f.pagina) continue;
            if (!porArquivo.has(f.arquivo)) porArquivo.set(f.arquivo, new Set());
            porArquivo.get(f.arquivo).add(f.pagina);
        }
        return [...porArquivo].map(([a, ps]) => `${a}, pág. ${[...ps].sort((x, y) => x - y).join(', ')}`).join('; ');
    };
    P.localizarFontesFgtsPrev = (r, paginas, fontes) => {
        if (!fontes?.length) return;
        const digitosPaginas = paginas.map(P.dig);
        for (const colecao of ['guias', 'linhas', 'tomadores', 'estabelecimentos', 'gfds', 'comprovantes']) {
            const itens = r[colecao] instanceof Map ? [...r[colecao]] : (r[colecao] || []).map((v, i) => [i, v]);
            for (const [chave, item] of itens) {
                item.fontes = [];
                for (let i = 0; i < paginas.length; i++) {
                    const pg = paginas[i], dig = digitosPaginas[i];
                    const ok = colecao === 'comprovantes' ? (item.indicesPaginas || [item.indicePagina]).includes(i)
                        : item.cpf ? dig.includes(item.cpf) && /Rela[çc][ãa]o de Trabalhadores/.test(pg)
                            && (!item.guia || pg.includes(item.guia))
                            && (!item.tomador || item.tomador === 'SEM' ? !item.tomador || /Tomador:\s*Sem Tomador/i.test(pg) : dig.includes(P.dig(item.tomador)))
                        : colecao === 'gfds' ? /GFD\s*-\s*Guia do FGTS Digital/i.test(pg) && !!item.identificador && pg.includes(item.identificador)
                        : colecao === 'guias' ? !!item.numero && pg.includes(item.numero) && /Detalhe da Guia Emitida/.test(pg)
                        : (P.dig(chave).length >= 8 ? dig.includes(P.dig(chave)) : chave === 'SEM' && /Total do Tomador\s+Sem Tomador/i.test(pg))
                            && /Detalhe da Guia Emitida/.test(pg);
                    if (ok && fontes[i]) item.fontes.push({ ...fontes[i] });
                }
            }
        }
    };
    // Não vincula recibos apenas pelo valor. Identificador explícito ou dados conjuntos
    // de pagador, beneficiário e vencimento precisam sustentar o vínculo com a GFD.
    P.vincularPagamentoPrev = (gfd, comprovantes) => {
        if (!gfd) return { sim: null, obs: 'GFD não localizada.', cp: null };
        const raiz = P.dig(gfd.empregadorRaiz).slice(0, 8), id = P.dig(gfd.identificador);
        const candidatos = [];
        for (const cp of comprovantes || []) {
            const idCp = P.dig(cp.identificador), mesmoId = !!id && idCp === id;
            if (id && idCp && !mesmoId) continue;
            const pagadorOk = !!raiz && cp.pagador?.slice(0, 8) === raiz;
            const recebedorOk = /^(?:CEF|CAIXAECONOMICAFEDERAL)/.test(P.nome(cp.recebedorNome).replace(/\s/g, ''))
                || cp.recebedor === '00360305000104';
            const mesmoQr = !!gfd.qrCode && !!cp.qrCode && gfd.qrCode === cp.qrCode;
            const mesmaCobrancaPix = !!gfd.localizacaoPix && !!cp.localizacaoPix && gfd.localizacaoPix === cp.localizacaoPix;
            const mesmoVenc = !!P.dataPagamentoPrev(cp.vencimento) && cp.vencimento === gfd.vencimento;
            // v2.5.19: comprovante sem "data de vencimento" (ex.: Pix do Banco do Brasil): vale o pagamento
            // feito entre o primeiro dia do mês seguinte à competência e o vencimento da guia.
            const dataCp = P.dataPagamentoPrev(cp.data), vencG = P.dataPagamentoPrev(gfd.vencimento);
            const comp = String(gfd.competencia || '').match(/^(\d{4})-(\d{2})$/);
            const inicioPrazo = comp ? (+comp[2] === 12 ? `${+comp[1] + 1}0101` : `${comp[1]}${String(+comp[2] + 1).padStart(2, '0')}01`) : '';
            const noPrazo = !cp.vencimento && !!dataCp && !!vencG && dataCp <= vencG && (!inicioPrazo || dataCp >= inicioPrazo);
            const vinculo = mesmoId || mesmoQr || mesmaCobrancaPix || (pagadorOk && recebedorOk && mesmoVenc && cp.valor === gfd.valor)
                || (pagadorOk && recebedorOk && noPrazo && cp.valor === gfd.valor);
            if (!vinculo) continue;
            candidatos.push({ cp, prioridade: mesmoId || mesmoQr || mesmaCobrancaPix ? 2 : 1, pagadorOk, recebedorOk, mesmoId, mesmoQr, mesmaCobrancaPix, porPrazo: !mesmoVenc && noPrazo });
        }
        if (!candidatos.length) {
            const parciais = (comprovantes || []).filter(cp => cp.layout === 'Sicoob Pix' && cp.valor === gfd.valor
                && P.nome(cp.pagadorNome) === P.nome(gfd.empregadorNome));
            if (parciais.length === 1) {
                const cp = parciais[0];
                return { sim: null, cp: null, obs: `A verificar: comprovante Sicoob de R$ ${P.rs(cp.valor)}${cp.data ? `, transferido em ${cp.data}` : ''}; pagador ${cp.pagadorNome}; recebedor ${cp.recebedorNome || 'não identificado'}. Valor extraído; vínculo com a GFD ainda não confirmado${!cp.pagador && cp.pagadorCnpjTexto ? ' (CNPJ do pagador parcialmente oculto)' : ''}. Conferir identificador da cobrança e documento original.` };
            }
            return { sim: null, cp: null, obs: (comprovantes || []).length
            ? 'A verificar: há comprovante(s), mas os dados disponíveis não permitem vinculá-los com segurança à GFD. Conferir identificador, pagador, beneficiário, vencimento e valor.'
            : 'Comprovante de pagamento não localizado no PDF.' };
        }
        const prioridade = Math.max(...candidatos.map(x => x.prioridade));
        const fortes = candidatos.filter(x => x.prioridade === prioridade);
        const conflito = fortes.some(({cp}) => (comprovantes || []).some(outro => outro !== cp
            && ((cp.transacao && cp.transacao === outro.transacao) || (cp.qrCode && cp.qrCode === outro.qrCode))
            && (cp.valor !== outro.valor || cp.data !== outro.data || cp.cancelado !== outro.cancelado)));
        if (conflito) return { sim: null, cp: null, obs: 'A verificar: comprovantes com o mesmo identificador de transação/QR Code têm dados conflitantes; conferir valor, data e eventual cancelamento.' };
        // Um agendamento não deve ocultar o comprovante efetivado da mesma guia.
        const pagos = fortes.filter(x => x.cp.efetivado);
        const opcoes = pagos.length ? pagos : fortes;
        if (opcoes.length !== 1) return { sim: null, cp: null, obs: 'A verificar: mais de um comprovante distinto pode corresponder à GFD; conferir os pagamentos antes de concluir.' };
        const { cp, pagadorOk, recebedorOk, mesmoId, mesmoQr, mesmaCobrancaPix, porPrazo } = opcoes[0];
        const problemas = [], faltas = [];
        if (cp.cancelado) problemas.push('pagamento cancelado/estornado');
        if (cp.pagador && raiz && !pagadorOk) problemas.push('CNPJ do pagador diferente do empregador da GFD');
        if (cp.recebedorNome && !recebedorOk) problemas.push('beneficiário diferente da Caixa/FGTS');
        if (mesmaCobrancaPix && cp.recebedor && cp.recebedor !== '00360305000104') problemas.push('CNPJ do beneficiário diferente da Caixa identificada na cobrança PIX');
        if (cp.valor !== gfd.valor) problemas.push('valor diferente da GFD');
        if (!cp.efetivado) faltas.push(cp.agendado ? 'documento é agendamento, sem confirmação de pagamento' : 'efetivação/data de pagamento não confirmada');
        if (!cp.pagador || !raiz) faltas.push('CNPJ do pagador/empregador não identificado');
        if (!recebedorOk && ((!mesmoId && !mesmoQr) || mesmaCobrancaPix)) faltas.push('beneficiário não identificado');
        const data = P.dataPagamentoPrev(cp.data), venc = P.dataPagamentoPrev(gfd.vencimento);
        if (!data || !venc) faltas.push('data do pagamento ou vencimento não identificada');
        else if (data > venc) problemas.push('pago após o vencimento');
        const obs = `Comprovante R$ ${P.rs(cp.valor)}${cp.data ? `, pago em ${cp.data}` : ''}${gfd.vencimento ? ` (vencimento ${gfd.vencimento})` : ''}`
            + `${cp.pagador ? `; pagador ${P.fmtCnpj(cp.pagador)}` : ''}${cp.recebedorNome ? `; beneficiário ${cp.recebedorNome}` : ''}`
            + `; vínculo ${mesmoId ? 'pelo identificador da guia' : mesmoQr ? 'pelo identificador QR Code' : mesmaCobrancaPix ? 'pela mesma cobrança PIX da Caixa na GFD e no comprovante' : porPrazo ? 'por pagador, beneficiário, valor e pagamento dentro do prazo da guia (comprovante sem data de vencimento)' : 'por pagador, beneficiário, vencimento e valor'}`
            + `${problemas.length ? `; ${problemas.join('; ')}` : ''}${faltas.length ? `; a verificar: ${faltas.join('; ')}` : ''}.`;
        return { sim: problemas.length ? false : faltas.length ? null : true, obs, cp };
    };

    // v2.5.14: documento de rescisão (TRCT/TQRCT, conferência rescisória, extrato da conta vinculada).
    // O que vier dele é evidência COMPLEMENTAR: nunca entra na GFD mensal nem substitui folha/S-5001 já lidos.
    P.RX_NOME_RESCISORIO = /(?:RESCIS[ÃA]O|RESCIS[ÓO]RI|VERBAS?\s+RESCIS|\bTRCT\b|\bTQRCT\b|SCFPT)/i;
    P.RX_CONTEUDO_RESCISORIO = /TERMO\s+DE\s+(?:QUITA[ÇC][ÃA]O\s+DE\s+|HOMOLOGA[ÇC][ÃA]O\s+DE\s+)?RESCIS[ÃA]O\s+DO\s+CONTRATO\s+DE\s+TRABALHO|Extrato\s+de\s+Conta\s+do\s+Fundo\s+de\s+Garantia/i;
    P.ehDocumentoRescisorioPrev = (nome, paginas, papel) => papel === 'rescisorio' || P.RX_NOME_RESCISORIO.test(String(nome || ''))
        || (paginas || []).some(pg => P.RX_CONTEUDO_RESCISORIO.test(String(pg || '')));
    // Detalhe de guia só com recolhimentos rescisórios (nenhuma linha "Mensal"): guia rescisória, não a mensal.
    P.soDetalheRescisorioPrev = (lido) => {
        const linhas = lido?.linhas || [];
        return linhas.length > 0 && !linhas.some(l => /Mensal/i.test(l.tipo || '')) && linhas.some(l => /Rescis|Indeniz|Multa|Verba/i.test(l.tipo || ''));
    };
    // v2.5.14: uma página sem cabeçalho só herda o tipo da anterior se parecer continuação dela.
    // Antes, fichas, ASOs, e-mails e frequências anexados depois de uma guia herdavam o tipo "fgts".
    // E-mails, fichas, ASOs, termos e extratos nunca herdam; na guia do FGTS a página precisa ter CPF
    // com valor ou os totais/relações do detalhe.
    P.continuaTipoPrev = (texto, tipo) => {
        const t = String(texto || '');
        if (/(?:^|\n)\s*(?:De|Para|Assunto|Enviado|Cc)\s*:|Registro de Empregados|Sa[úu]de Ocupacional|\bASO\b|Termo de Recebimento|TERMO\s+DE\s+(?:QUITA[ÇC][ÃA]O\s+DE\s+)?RESCIS[ÃA]O|Extrato\s+de\s+Conta\s+do\s+Fundo/i.test(t)) return false;
        // folha e S-5001 seguem herdando como antes; a regra estrita vale só para a guia do FGTS
        if (tipo === 'cadastroEsocial') return P.ehCadastroEsocialPrev(t);
        if (tipo !== 'fgts') return true;
        const cpfs = (t.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) || []).length;
        const valores = (t.match(/\d,\d{2}(?!\d)/g) || []).length;
        return (cpfs > 0 && valores > 0) || /Total (?:do Tomador|do Estabelecimento|FGTS)|Rela[çc][ãa]o de (?:Tomadores|Categorias|Trabalhadores)/i.test(t);
    };
    // v2.5.14: extrato da conta vinculada (Caixa/Conectividade Social) juntado à rescisão.
    P.ehExtratoContaFgtsPrev = (t) => /Extrato\s+de\s+Conta\s+do\s+Fundo\s+de\s+Garantia/i.test(String(t || ''));
    P.lerExtratoContaFgtsPrev = (texto, fonte) => {
        const t = String(texto || '');
        if (!P.ehExtratoContaFgtsPrev(t)) return null;
        const nome = (t.match(/(?:^|\n)[^\S\n]*Nome[^\S\n]*:?[^\S\n]+([A-ZÀ-Ú][A-ZÀ-Ú' ]{3,}?)[^\S\n]*(?=\n|$)/)?.[1] || '').trim();
        const pis = P.dig(t.match(/PIS\s*\/?\s*PASEP(?:\s*\/\s*NIT)?\s*:?\s*([\d.\-]{11,16})/i)?.[1]);
        const empregadorRaiz = P.dig(t.match(/CNP[JI]\s*\/\s*CEI\s*\/\s*CPF\s*:?\s*([\d./-]{10,18})/i)?.[1]).slice(0, 8);
        const lancamentos = [];
        for (const m of t.matchAll(/^[^\S\n]*(\d{2}\/\d{2}\/\d{4})[^\S\n]+(DEP\b[^\n]*?)[^\S\n]+(-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})(?:[^\S\n]+\S+)?[^\S\n]*$/gmi)) // v2.5.15: saldo (última coluna) opcional; o OCR às vezes o deixa ilegível
            lancamentos.push({ data: m[1], descricao: m[2].replace(/\s+/g, ' ').trim(), valor: P.ce(m[3]) });
        if (!nome || !lancamentos.length) return null;
        return { nome, pis, empregadorRaiz, lancamentos, fontes: fonte ? [fonte] : [] };
    };
    P.mesmoTrabalhadorExtratoPrev = (nomeExtrato, nomePessoa) => {
        const a = P.tokens(nomeExtrato), b = P.tokens(nomePessoa), sb = new Set(b);
        return a.length >= 2 && a[0] === b[0] && a[a.length - 1] === b[b.length - 1] && a.every(x => sb.has(x));
    };
    P.tipoDepositoPrev = (s) => /MULTA/i.test(s) ? 'multa' : /VERBA|INDENIZ/i.test(s) ? 'verba' : /RESCIS/i.test(s) ? 'rescisorio' : '';
    P.fonteCurtaPrev = (fontes) => [...new Set((fontes || []).map(f => `${f.arquivo}, pág. ${f.pagina}`))].slice(0, 3).join('; ');
    // v2.5.14: pagamento de uma guia rescisória. Mesmo rigor do GFD4: o comprovante só vale se vinculado
    // à GFD da própria guia (identificador, QR Code/PIX, ou pagador + Caixa + vencimento + valor). O extrato
    // da conta vinculada do trabalhador com os mesmos depósitos da guia também comprova o recolhimento.
    P.pagamentoGuiaRescisoriaPrev = (num, pessoa, rescisorio) => {
        const id = P.dig(num);
        const detalhe = [...(rescisorio?.guias?.values() || [])].find(g => P.dig(g.numero) === id) || null;
        let gfd = (rescisorio?.gfds || []).find(g => P.dig(g.identificador) === id) || null;
        let origemValor = 'GFD';
        if (gfd) gfd = { ...gfd, empregadorRaiz: gfd.empregadorRaiz || P.dig(detalhe?.empregadorRaiz).slice(0, 8), vencimento: gfd.vencimento || detalhe?.vencimento || '' };
        else if (detalhe && Number.isFinite(detalhe.totalDocumento) && detalhe.vencimento) {
            gfd = { identificador: detalhe.numero, vencimento: detalhe.vencimento, valor: detalhe.totalDocumento, empregadorRaiz: P.dig(detalhe.empregadorRaiz).slice(0, 8), empregadorNome: detalhe.empregadorNome };
            origemValor = 'detalhe da guia';
        }
        const pg = gfd ? P.vincularPagamentoPrev(gfd, rescisorio?.comprovantes || []) : { sim: null, cp: null, obs: 'GFD da guia não localizada' };
        // extrato: todos os depósitos da pessoa nesta guia (rescisório, verbas, multa) creditados na conta vinculada
        const linhasPessoa = (rescisorio?.linhasDetalhe?.length ? rescisorio.linhasDetalhe : rescisorio?.linhas || []).filter(l => P.cpf(l.cpf) === pessoa.cpf && P.dig(l.numeroGuia || l.guia) === id && Number.isFinite(l.fgts) && l.fgts > 0);
        const raizGuia = P.dig(detalhe?.empregadorRaiz || gfd?.empregadorRaiz).slice(0, 8);
        let extrato = null;
        for (const e of rescisorio?.extratos || []) {
            if (!linhasPessoa.length || !P.mesmoTrabalhadorExtratoPrev(e.nome, pessoa.nome)) continue;
            if (!raizGuia || !e.empregadorRaiz || e.empregadorRaiz !== raizGuia) continue;
            const usados = new Set(), achados = [];
            for (const l of linhasPessoa) {
                const tipo = P.tipoDepositoPrev(l.tipo);
                const comp = /^\d{4}-\d{2}$/.test(l.comp || '') ? l.comp : '';
                const inicio = comp ? comp.replace('-', '') + '01' : '';
                const limite = P.dataPagamentoPrev(gfd?.vencimento || detalhe?.vencimento);
                // Valor/tipo iguais em outro ano não comprovam esta rescisão. A
                // competência explícita no lançamento também precisa corresponder.
                const i = e.lancamentos.findIndex((x, k) => {
                    const data = P.dataPagamentoPrev(x.data), compDeposito = P.compDe(x.descricao);
                    return !usados.has(k) && !!tipo && !!inicio && !!limite && !!data && data >= inicio && data <= limite
                        && (!compDeposito || compDeposito === comp) && x.valor === l.fgts && P.tipoDepositoPrev(x.descricao) === tipo;
                });
                if (i < 0) break;
                usados.add(i); achados.push({ linha: l, lanc: e.lancamentos[i] });
            }
            if (achados.length === linhasPessoa.length) { extrato = { e, achados }; break; }
        }
        const partes = [];
        if (pg.sim === true && pg.cp) partes.push(`paga em ${pg.cp.data} (comprovante de R$ ${P.rs(pg.cp.valor)} = valor da ${origemValor}${P.fonteCurtaPrev(pg.cp.fontes) ? `; ${P.fonteCurtaPrev(pg.cp.fontes)}` : ''})`);
        else if (pg.sim === false) partes.push(`comprovante com problema: ${pg.obs}`);
        if (extrato) partes.push(`depósitos confirmados no extrato da conta FGTS (${extrato.achados.map(a => `${a.lanc.descricao.split(/\s+/).slice(0, 3).join(' ')} R$ ${P.rs(a.lanc.valor)} em ${a.lanc.data}`).join('; ')}${P.fonteCurtaPrev(extrato.e.fontes) ? `; ${P.fonteCurtaPrev(extrato.e.fontes)}` : ''})`);
        const sim = pg.sim === false ? false : (pg.sim === true || !!extrato) ? true : null;
        const motivo = sim === null ? (pg.cp ? pg.obs : (rescisorio?.comprovantes || []).length ? 'há comprovante(s) nos arquivos lidos, mas nenhum vinculado com segurança a esta guia' : 'comprovante não localizado nos arquivos lidos') : '';
        return { num, sim, cp: pg.cp, extrato, texto: `guia nº ${num}: ${partes.join('; ') || motivo}`, motivo, obsComprovante: pg.obs };
    };

    P.rotulosFgtsPrev = (pg) => {
        // Exportações de impressão inserem espaços dentro de palavras ("F GTS",
        // "E mitida"). Normaliza só rótulos conhecidos, sem tocar CPF nem valores.
        for (const rot of ['Detalhe da Guia Emitida', 'Nome Empregador', 'Qtd. Trabalhadores FGTS',
            'Vencimento da Guia', 'Total da Guia (FGTS + Consignado)', 'Total da Guia (FGTS)', 'Relação de Trabalhadores',
            'Total do Estabelecimento', 'Total do Tomador', 'Estabelecimento', 'Empregador',
            'Total FGTS', 'Total Consignado', 'Sem Tomador', 'Número da Guia', 'Página',
            'GFD - Guia do FGTS Digital', 'Comprovante de pagamento QR Code', 'Comprovante de Transação Bancária',
            'Comprovante', 'CAIXA ECONOMICA FEDERAL', 'CEF MATRIZ',
            'CPF / CNPJ do pagador', 'CPF / CNPJ do devedor', 'CPF / CNPJ do recebedor',
            'CNPJ do pagador', 'CNPJ do devedor', 'CNPJ do recebedor', 'CNPJ do beneficiário', 'CNPJ do contribuinte',
            'nome do pagador', 'nome do devedor', 'nome do recebedor', 'nome do beneficiário',
            'valor da transação', 'valor final', 'valor pago', 'valor total pago', 'valor cobrado', 'valor do pagamento',
            'valor do documento', 'valor total', 'Pagamento efetuado em', 'Pagamento realizado em',
            'Data da Operação', 'data do pagamento', 'data de pagamento', 'data da transação', 'data do débito',
            'data de vencimento', 'identificador do QR Code', 'ID da transação', 'identificador da guia', 'identificador GFD']) {
            const re = rot.replace(/\s/g, '').split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
            pg = pg.replace(new RegExp(re, 'gi'), rot);
        }
        return pg.replace(/[ \t]+:/g, ':');
    };
    // Recompõe apenas o tipo de depósito explicitamente partido ao redor da
    // mesma linha. Não herda valores nem nomes de outro trabalhador.
    P.continuacoesFgtsPrev = (pg) => {
        if (!/Detalhe da Guia Emitida/.test(pg)) return pg;
        const ls = pg.split('\n');
        for (let i = 1; i < ls.length - 1; i++) {
            if (!/Verba\s*$/i.test(ls[i - 1]) || !/^\s*\d*\s*Indenizat[óo]ria\s*$/i.test(ls[i + 1])) continue;
            const re = new RegExp('^(\\d{2}/\\d{4}\\s+.*?\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}\\s+\\d{3}\\s+\\d{2}/\\d{2}/\\d{4})\\s+(?=' + PREV_VALOR + ')');
            if (!re.test(ls[i])) continue;
            ls[i] = ls[i].replace(re, '$1 Verba Indenizatória ');
            ls[i - 1] = ls[i - 1].replace(/Verba\s*$/i, '').trimEnd();
            ls[i + 1] = ls[i + 1].replace(/Indenizat[óo]ria\s*$/i, '').trimEnd();
        }
        return ls.join('\n');
    };
    P.totalLinhaFgtsPrev = (pg, rotulo) => {
        const linha = pg.match(new RegExp('^\\s*' + rotulo + '\\s*:?\\s*([^\\n]+)', 'mi'))?.[1];
        const valores = linha ? P.valoresPrev(linha) : [];
        return valores.length ? valores[valores.length - 1] : null;
    };
    P.lerFgts = (paginas) => {
        const fontes = paginas.fontes || [];
        const indicesOcr = new Set(paginas.ocr || []);
        paginas = paginas.map((p,i) => {
            let t=P.continuacoesFgtsPrev(P.rotulosFgtsPrev(p));
            if(indicesOcr.has(i)&&/Detalhe da Guia Emitida/.test(t))t=t.replace(/^\s*13[º°o%/\s1Il9-]{1,4}(20\d{2})(?=\s)/gim,'13/$1')
                .replace(/^([^\n]*\bMensal\s+)([^\n]+)$/gim,(_,inicio,valores)=>inicio+valores.replace(/(?<![\d.,])(\d+)\.(\d{2})(?![\d.,])/g,'$1,$2'))
                .replace(/\b((?:\d[\t ]*){3}[.,\t ]+(?:\d[\t ]*){3}[.,\t ]+(?:\d[\t ]*){3}-(?:\d[\t ]*){2})(?=\s|$)/g,(original,cpf)=>P.cpfValidoPrev(P.dig(cpf))?P.dig(cpf).replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4'):original);
            return t;
        });
        const r = prevOriginal.fgts(paginas);
        // Em OCR, uma coluna acessória ilegível não apaga base e FGTS principal legíveis.
        // Não reconstrói valores: exige CPF válido, categoria 101 e fechamento de 8%.
        paginas.forEach((pg,i)=>{
            if(!indicesOcr.has(i)||!/Detalhe da Guia Emitida/.test(pg)||!/Rela[çc][ãa]o de Trabalhadores/.test(pg))return;
            const num=pg.match(/N[úu]mero da Guia:\s*([\d-]+)/)?.[1],g=r.guias.get(num);if(!g)return;
            let estab='',tomador='';
            for(const ln of pg.split('\n')){
                const mt=ln.match(/Estabelecimento\s*[:;][\s—-]*([\d.,/-]+)\s+Tomador\s*[:;][\s—-]*(Sem Tomador|[\d.,/-]+)/i);
                if(mt){estab=P.dig(mt[1]);tomador=/Sem Tomador/i.test(mt[2])?'SEM':P.dig(mt[2]);continue;}
                const m=ln.trim().match(/^(\d{2}\/\d{4})\s+(.+?)\s+(\d{3}\.\d{3}\.\d{3}-\d{2})\s+(101)\s+(\d{2}\/\d{2}\/\d{4})\s+(Mensal)\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s+((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})(?=\s|$)/i);
                if(!m||!P.cpfValidoPrev(P.dig(m[3])))continue;
                const cpf=P.cpf(m[3]),comp=P.compDe(m[1]),base=P.ce(m[7]),fgts=P.ce(m[8]);
                if(base==null||fgts==null||Math.abs(Math.round(base*0.08)-fgts)>1)continue;
                const existentes=r.linhas.filter(x=>x.guia===num&&x.cpf===cpf&&x.comp===comp&&/^Mensal$/i.test(x.tipo));
                if(existentes.length)continue;
                const nome=limparTexto(m[2].replace(/\s+\d{1,8}\s*$/,''));
                g.competencias.add(comp);r.linhas.push({guia:num,comp,nome,cpf,categoria:m[4],tipo:m[6],base,fgts,total:null,estab,tomador,
                    leituraParcial:true,criterioLeitura:'CPF válido e primeiras colunas legíveis; FGTS principal confere com 8% da base. Total e encargos da linha não foram presumidos.'});
            }
        });
        for (const pg of paginas.filter(p => /Detalhe da Guia Emitida/.test(p))) {
            const num = pg.match(/N[úu]mero da Guia:\s*([\d-]+)/)?.[1], g = r.guias.get(num);
            if (!g) continue;
            const linha = pg.match(/^Total FGTS\s+([^\n]+)/m)?.[1], vals = linha ? P.valoresPrev(linha) : [];
            if (vals.length >= 2) { g.principalFgts = vals[1]; g.totalFgts = vals[vals.length - 1]; }
            // No detalhe com encargos, a última coluna é o total a recolher.
            for (const m of pg.matchAll(/^Total do Estabelecimento\s+([\d./-]+)\s+([^\n]+)/gm)) {
                const e = r.estabelecimentos.get(P.dig(m[1])), v = P.valoresPrev(m[2]);
                if (e && e.guia === num && v.length >= 2) { e.principalFgts = v[1]; e.fgts = v[v.length - 1]; }
            }
        }
        // A guia nova também pode recolher consignado; separa FGTS e total pago.
        for (const pg of paginas) {
            if (/Total da Guia \(FGTS \+ Consignado\)/.test(pg)) {
                const num = pg.match(/N[úu]mero da Guia:\s*([\d-]+)/)?.[1]; const g = r.guias.get(num);
                if (g) { g.totalDocumento = P.rotuloPrev(pg, 'Total da Guia \\(FGTS \\+ Consignado\\)'); g.temConsignado = true; }
            }
        }
        for (const g of r.guias.values()) if (g.temConsignado) {
            if (g.totalFgts !== null) g.total = g.totalFgts;
            else r.avisos.push(`Guia ${g.numero}: FGTS e consignado no mesmo documento; total exclusivo do FGTS não localizado.`);
        }
        for (const gfd of r.gfds) {
            const pg = paginas.find(p => /GFD\s*-\s*Guia do FGTS Digital/i.test(p) && p.includes(gfd.identificador));
            if (!pg) continue;
            const localizacaoPix = P.localizacaoPixPrev(pg);
            if (localizacaoPix) gfd.localizacaoPix = localizacaoPix;
            if (/Total Consignado/.test(pg)) {
                gfd.valorFgts = P.totalLinhaFgtsPrev(pg, 'Total FGTS'); gfd.valorConsignado = P.totalLinhaFgtsPrev(pg, 'Total Consignado');
                if (gfd.valorFgts !== null) (r.informacoes ||= []).push(`GFD ${gfd.identificador}: pagamento R$ ${P.rs(gfd.valor)} inclui FGTS R$ ${P.rs(gfd.valorFgts)} e consignado R$ ${P.rs(gfd.valorConsignado)}.`); // v2.5.20: informação
            }
        }
        // Releitura única e enriquecida: duplicatas do mesmo recibo não viram dois pagamentos.
        r.comprovantes = [];
        const pagamentos = new Map();
        r.comprovantesSemValor = [];
        paginas.forEach((pg, i) => {
            const cp = P.lerComprovantePrev(pg, i);
            if (!cp) { if (P.ehComprovanteFgtsPrev(pg)) r.comprovantesSemValor.push({ indicePagina: i, fontes: fontes[i] ? [fontes[i]] : [] }); return; }
            const dadosPagamento = `${cp.data}|${cp.valor}|${cp.pagador}|${cp.recebedor}|${P.nome(cp.recebedorNome)}|${cp.identificador}|${cp.efetivado}|${cp.cancelado}`;
            const chave = cp.transacao ? `transacao:${cp.transacao}|${dadosPagamento}` : cp.qrCode ? `qr:${cp.qrCode}|${dadosPagamento}`
                : pg.replace(/\s/g, '').toUpperCase();
            const anterior = pagamentos.get(chave);
            if (anterior) { anterior.indicesPaginas.push(i); return; }
            cp.indicesPaginas = [i]; pagamentos.set(chave, cp); r.comprovantes.push(cp);
        });
        P.localizarFontesFgtsPrev(r, paginas, fontes);
        // Origem por registro: OCR de um recibo não contamina as linhas do detalhe.
        for (const colecao of ['linhas', 'gfds', 'comprovantes']) for (const item of r[colecao]) {
            item.viaOcr = (item.fontes || []).some(f => f.metodo === 'ocr')
                || (colecao === 'comprovantes' && (item.indicesPaginas || []).some(i => indicesOcr.has(i)));
        }
        r.viaOcr = r.linhas.some(P.viaOcrPrev);
        return r;
    };

    P.DCTF_DISPENSA_PIS_COFINS = true;
    P.DCTF_TEXTO_DISPENSA = 'comprovação mensal dispensada (parecer no PROAD 9673/2026)';
    // Os itens DARF1–DARF6 só vão na colagem para o Relatório SLDST quando a macro souber em que
    // linhas eles ficam. Até lá, aparecem na tela e na memória da conferência.
    P.COLAR_DARF_NA_PLANILHA = false;
    P.CHAVES_DARF = ['DARF1', 'DARF2', 'DARF3', 'DARF4', 'DARF5', 'DARF6'];

    const DV = PREV_VALOR;
    const RX_DCOMP = '\\d{5}\\.\\d{5}\\.\\d{6}\\.\\d\\.\\d\\.\\d{2}-\\d{4}';
    const MESES_DCTF = { janeiro: '01', fevereiro: '02', marco: '03', abril: '04', maio: '05', junho: '06', julho: '07', agosto: '08', setembro: '09', outubro: '10', novembro: '11', dezembro: '12' };
    P.reciboDctfPrev = (s) => P.dig(s).replace(/^0+/, '');
    P.dataIsoDctfPrev = (s) => { const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}${m[2]}${m[1]}` : ''; };
    P.dataHoraIsoDctfPrev = (s) => { const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?/); return m ? `${m[3]}${m[2]}${m[1]}${m[4]}${m[5]}${m[6] || '00'}` : ''; };
    P.paDctfPrev = (s) => {
        const t = String(s || '');
        const num = t.match(/\b(\d{2})\/(\d{4})\b/);
        const nome = P.nome(t).toLowerCase().match(/(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s*(?:de\s*)?(\d{4})?/);
        if (nome) { const ano = nome[2] || t.match(/\b(20\d{2})\b/)?.[1]; if (ano) return `${ano}-${MESES_DCTF[nome[1]]}`; }
        return num ? `${num[2]}-${num[1]}` : '';
    };
    P.fmtDcompCurtoPrev = (n) => { const m = String(n || '').match(/-(\d{4})$/); return m ? `…-${m[1]}` : String(n || ''); };
    P.grupoDctfPrev = (texto, codigo) => {
        const n = P.nome(texto);
        if (/SEGURADOS/.test(n)) return 'CP Segurados';
        if (/PATRONAL/.test(n)) return 'CP Patronal';
        if (/TERCEIROS|OUTRAS ENTIDADES/.test(n)) return 'CP Terceiros';
        if (/\bCSRF\b|RETIDAS NA FONTE PELAS PJ|RET DE CONTRIBUICOES|RETENCAO PAGT PJ/.test(n)) return 'CSRF';
        if (/\bIRRF\b/.test(n)) return 'IRRF';
        if (/COFINS/.test(n)) return 'COFINS';
        if (/\bPIS\b|PASEP/.test(n)) return 'PIS';
        if (/\bCSLL\b/.test(n)) return 'CSLL';
        if (/\bIRPJ\b/.test(n)) return 'IRPJ';
        const c = String(codigo || '').slice(0, 4);
        if (/^(1082|1099)$/.test(c)) return 'CP Segurados';
        if (/^(1138|1141|1162|1646|2985|2991)$/.test(c)) return 'CP Patronal'; // v2.5.32: CPRB (2985/2991)
        if (/^(1170|1176|1181|1184|1191|1196|1200|1205|1225)$/.test(c)) return 'CP Terceiros';
        if (/^(0561|0588|1708|3208|5706)$/.test(c)) return 'IRRF';
        if (/^(5952|5960|5979|5987)$/.test(c)) return 'CSRF';
        if (/^(5856|2172)$/.test(c)) return 'COFINS';
        if (/^(6912|8109)$/.test(c)) return 'PIS';
        return n ? P.titulo(String(texto).trim()) : '';
    };
    const ehCp = (g) => /^CP /.test(g || '');

    // ---------- classificação da página ----------
    // v2.5.33: códigos de barras de arrecadação da Receita Federal (DARF) no texto: linha digitável com 4 blocos de
    // 11 dígitos + DV, ou o código de 44 dígitos. Sem os DVs dos blocos, o código traz o número do documento do DARF;
    // "0385" nas posições 16 a 19 identifica a Receita Federal (GPS, DAS e guias de FGTS usam outros códigos).
    P.codBarrasDarfPrev = (texto) => {
        const s = String(texto || ''), achados = new Set();
        for (const m of s.matchAll(/(?<!\d)(8\d{10})[ \t.-]?\d[ \t.-]+(\d{11})[ \t.-]?\d[ \t.-]+(\d{11})[ \t.-]?\d[ \t.-]+(\d{11})[ \t.-]?\d(?!\d)/g)) achados.add(m[1] + m[2] + m[3] + m[4]);
        for (const m of s.matchAll(/(?<!\d)(8\d{43})(?!\d)/g)) achados.add(m[1]);
        return [...achados].filter(c => /^8\d{14}0385/.test(c));
    };
    P.ehComprovanteDarfPrev = (texto) => {
        const s = String(texto || '');
        if (/(?:^|\n)\s*(?:De|Para|Assunto|Enviado|Cc)\s*:/.test(s)) return false; // e-mail que só cita o comprovante
        const n = P.nome(s).replace(/\s/g, '');
        // v2.5.33: o Banco do Brasil chama o DARF de "Inst. Nacional de Seguro Social": vale a linha digitável da Receita
        return /COMPROVANTE/.test(n) && (/DARF|RECEITAFEDERAL|DOCUMENTODEARRECADACAO/.test(n) || P.codBarrasDarfPrev(s).length > 0) && !/FGTS|GFD/.test(n);
    };
    P.subtipoDctfPrev = (texto) => {
        const s = String(texto || '');
        if (/RELAT[ÓO]RIO[^\n]{0,70}-\s*DCTFWeb/i.test(s)) return 'relatorio';
        if (/RECIBO DE ENTREGA DA[\s\S]{0,40}DECLARA[ÇC][ÃA]O DE COMPENSA[ÇC][ÃA]O/i.test(s)) return 'dcompRecibo';
        if (/PEDIDO DE RESTITUI[ÇC][ÃA]O, RESSARCIMENTO OU REEMBOLSO E DECLARA[ÇC][ÃA]O DE COMPENSA[ÇC][ÃA]O/i.test(s)) return 'dcompExtrato';
        if (/Recibo de Entrega da Declara[çc][ãa]o de D[ée]bitos e Cr[ée]ditos Tribut[áa]rios Federais|Recibo de Entrega da DCTFWeb|DCTFWeb recebida via Internet/i.test(s)) return 'recibo';
        if (/Documento de Arrecada[çc][ãa]o\s*\n?\s*de Receitas Federais/i.test(s) && /Composi[çc][ãa]o do Documento de Arrecada|N[úu]mero do Documento|Valor Total do Documento/i.test(s)) return 'darf';
        if (P.ehComprovanteDarfPrev(s)) return 'comprovante';
        return '';
    };
    // Continuação sem cabeçalho (linhas de débito, blocos da declaração completa ou da PER/DCOMP)
    P.continuaDctfPrev = (texto) => /^\s*(?:\d{4}-\d{2}|\d{6}\s+-)\s/m.test(String(texto || ''))
        || /D[ée]bito Apurado e Cr[ée]dito Vinculado|N[úu]mero do Processo\s+\d{5}\.|Grupo:\s|C[óo]digo da Receita\/Denomina/i.test(String(texto || ''));
    // Página com os rótulos do comprovante e sem os valores (fonte sem mapeamento de caracteres):
    // o texto existe, mas não serve; vai ao OCR (ex.: comprovante de DARF do Itaú em negrito).
    P.rotulosSemValorPrev = (texto) => {
        const s = String(texto || '');
        const rotulos = s.match(/^\s*(?:agente arrecadador|c[óo]digo de barras|data do pagamento|n[úu]mero do documento|valor total|valor do documento|autentica[çc][ãa]o|nome|ag[êe]ncia e conta|CNPJ)\s*:\s*$/gim) || [];
        return rotulos.length >= 4 && !new RegExp(DV).test(s);
    };

    // ---------- leitores ----------
    P.lerComprovanteDarfPrev = (texto, fonte) => {
        const s = String(texto || '').replace(/(?<=[A-Za-zÀ-ÿ])[ \t]+(?=[À-ÿ])/g, '').replace(/(?<=[À-ÿ])[ \t]+(?=[a-zà-ÿ])/g, '');
        const v = (re) => P.ce(s.match(re)?.[1]);
        const valor = v(new RegExp('(?:valor total|valor da transa[çc][ãa]o|valor final|valor pago|valor do pagamento|valor cobrado|valor do documento)\\s*:?\\s*(?:R\\$\\s*)?(' + DV + ')', 'i'))
            ?? v(new RegExp('^\\s*R\\$\\s*(' + DV + ')\\s*$', 'm'));
        if (valor === null || valor === undefined) return null;
        // v2.5.31: no Pix do Sicoob a data do pagamento vem em "Transferido em"; sem ela, valia a data de geração do comprovante
        const data = s.match(/(?:data d[oe] pagamento|pagamento efetuado em|pagamento realizado em|data da transa[çc][ãa]o|pago em|debitado em|data do d[ée]bito|transa[çc][ãa]o efetuada em|transferido em)\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]
            || s.match(/^\s*(\d{2}\/\d{2}\/\d{4})\s+(?:às|as)\s+\d{2}:\d{2}/im)?.[1] || '';
        const cnpjs = [...s.matchAll(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g)].map(m => P.dig(m[0])).filter(c => !/^00394460/.test(c));
        const pagador = P.dig(s.match(/CNPJ do (?:pagador|devedor)\s*:?\s*([\d./-]{14,18})/i)?.[1]) || cnpjs[0] || '';
        const codigos = [...new Set(s.split('\n').map(l => P.dig(l)).filter(d => d.length >= 17))];
        // v2.5.33: a linha digitável traz os DVs dos blocos no meio do número do DARF; o código de 44 dígitos não
        for (const c of P.codBarrasDarfPrev(s)) if (!codigos.includes(c)) codigos.push(c);
        const numeroDoc = s.match(/n[úu]mero do documento\s*:?\s*(\d{2}\.\d{2}\.\d{5}\.\d{7}-\d)/i)?.[1] || '';
        const cancelado = /cancelad[oa]|estornad[oa]|n[ãa]o (?:efetuad[oa]|realizad[oa])/i.test(s);
        const agendado = /agendamento|agendad[oa]|a efetivar|pendente de autoriza/i.test(s) && !/pagamento efetuado|transa[çc][ãa]o efetuada/i.test(s);
        return { valor, data, pagador, codigos, numeroDoc, efetivado: !cancelado && !agendado && !!P.dataIsoDctfPrev(data), agendado, cancelado,
            banco: /SISBB|Comprovante BB/i.test(s) ? 'Banco do Brasil' : /Ita[úu] Empresas|itau\.com\.br|Sispag|Banco Ita[úu]/i.test(s) ? 'Itaú' : '', fonte };
    };

    P.lerDarfPaginaPrev = (t) => {
        const s = String(t || '');
        const numero = s.match(/N[úu]mero:[\s—–|]*(\d{2}\.\d{2}\.\d{5}\.\d{7}-\d)/)?.[1] || s.match(/\b(\d{2}\.\d{2}\.\d{5}\.\d{7}-\d)\b/)?.[1] || '';
        const mc = s.match(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})[)\]|]?\s+[(\[|]?([^\n]+)/);
        const linhaPa = s.match(/(?:^|\n)\s*([a-zçã]+\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+\d{2}\.\d{2}\./i);
        const itens = [];
        const linhas = s.split('\n');
        for (let i = 0; i < linhas.length; i++) {
            const m = linhas[i].trim().match(new RegExp('^(\\d{4})\\s+(.+?)\\s+((?:' + DV + '\\s+)*' + DV + ')$'));
            if (!m || /^\d{4}\s+(?:\d{5}|\d{1,2}\s)/.test(linhas[i].trim())) continue;
            const vals = P.valoresPrev(m[3]);
            const varia = linhas[i + 1]?.trim().match(/^(\d{2})\s+(.+)$/);
            itens.push({ codigo: varia ? `${m[1]}-${varia[1]}` : m[1], denominacao: (varia?.[2] || m[2]).trim(), principal: vals[0], total: vals[vals.length - 1],
                encargos: vals.length > 2 ? vals.slice(1, -1).reduce((a, b) => a + b, 0) : 0 });
        }
        return {
            numero, cnpj: P.dig(mc?.[1] || s.match(/CNPJ:\s*([\d./-]{18})/)?.[1]), razao: (mc?.[2] || '').trim(),
            pa: P.paDctfPrev(linhaPa?.[1] || s.match(/PA:\s*(\d{2}\/\d{4})/)?.[1] || ''),
            vencimento: linhaPa?.[2] || s.match(/Pagar at[ée]:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '',
            valor: P.ce(s.match(new RegExp('(?:^|\\n)\\s*Valor:\\s*(' + DV + ')'))?.[1] || s.match(new RegExp('Valor Total do Documento\\s*\\n\\s*(' + DV + ')'))?.[1] || s.match(new RegExp('Totais\\s+(?:' + DV + '\\s+)*(' + DV + ')'))?.[1]),
            recibo: P.reciboDctfPrev(s.match(/N[ºo°]\s*Recibo Declara[çc][ãa]o:[\s|\]\[]*(\d+)/i)?.[1]),
            pagina: Number(s.match(/P[áa]gina:\s*(\d+)\s*\/\s*(\d+)/)?.[1] || 1),
            itens,
        };
    };

    P.lerDcompReciboPrev = (t) => {
        const s = String(t || '');
        const campo = (re) => s.match(re)?.[1]?.trim() || '';
        const grupos = {};
        const bloco = s.split(/DADOS DOS D[ÉE]BITOS COMPENSADOS/i)[1]?.split(/\*\s*inclusive/i)[0] || '';
        for (const l of bloco.split('\n')) {
            const m = l.trim().match(new RegExp('^(.+?)\\s+(' + DV + ')$'));
            if (m && !/^VALOR$/i.test(m[1])) { const g = P.grupoDctfPrev(m[1]); grupos[g] = (grupos[g] || 0) + P.ce(m[2]); }
        }
        return {
            numero: campo(new RegExp('N[úu]mero da Declara[çc][ãa]o:\\s*(' + RX_DCOMP + ')')),
            cnpj: P.dig(campo(/CNPJ:\s*([\d./-]{18})/)),
            tipoDocumento: campo(/Tipo de Documento:\s*([^\n]+)/),
            dataTransmissao: campo(/Data de Transmiss[ãa]o:\s*(\d{2}\/\d{2}\/\d{4})/),
            recebidoEm: (() => { const m = s.match(/em\s+(\d{2}\/\d{2}\/\d{4})\s+[àa]s\s+(\d{2}:\d{2}:\d{2})/); return m ? `${m[1]} ${m[2]}` : ''; })(),
            tipoCredito: campo(/Tipo de Cr[ée]dito:\s*([^\n]+)/),
            acaoJudicial: campo(/Oriundo de A[çc][ãa]o Judicial:\s*([^\n]+)/),
            demonstrativo: campo(new RegExp('Demonstrativo do Cr[ée]dito:\\s*(' + RX_DCOMP + ')')),
            valorUtilizado: P.ce(campo(new RegExp('Valor Utilizado nesta Declara[çc][ãa]o de Compensa[çc][ãa]o:\\s*(' + DV + ')'))),
            valoresIncluemEncargos: /inclusive multa de mora e juros/i.test(s),
            grupos,
        };
    };

    P.lerDcompExtratoPrev = (numero, texto) => {
        const s = String(texto || '');
        const campo = (rot) => s.match(new RegExp('(?:^|\\n)\\s*' + rot + '\\s+([^\\n]+)', 'i'))?.[1]?.trim() || '';
        const valor = (rot) => P.ce(s.match(new RegExp('(?:^|\\n)\\s*' + rot + '\\s+(' + DV + ')', 'i'))?.[1]);
        const debitos = [];
        const partes = s.split(/(?:^|\n)\s*\d{3}\.\s*D[ée]bito\s+/);
        for (const b of partes.slice(1)) {
            const c = (rot) => b.match(new RegExp('(?:^|\\n)\\s*' + rot + '\\s+([^\\n]+)', 'i'))?.[1]?.trim() || '';
            const vv = (rot) => P.ce(b.match(new RegExp('(?:^|\\n)\\s*' + rot + '\\s+(' + DV + ')'))?.[1]);
            const cod = c('C[óo]digo da Receita\\/Denomina[çc][ãa]o');
            const grupoTexto = c('Grupo de Tributo') || b.split('\n')[0];
            debitos.push({
                grupo: P.grupoDctfPrev(grupoTexto, cod), codigo: cod.match(/^(\d{4}-\d{2})/)?.[1] || '', denominacao: cod.replace(/^\d{4}-\d{2}\s*-\s*/, ''),
                pa: P.paDctfPrev(c('Per[íi]odo de Apura[çc][ãa]o')), paDctf: P.paDctfPrev(c('Per[íi]odo Apura[çc][ãa]o DCTFWeb')),
                vencimento: c('Data de Vencimento do Tributo\\/Quota').match(/\d{2}\/\d{2}\/\d{4}/)?.[0] || '',
                reciboDctf: P.reciboDctfPrev(c('N[úu]mero do Recibo de Transmiss[ãa]o DCTFWeb')),
                dataDctf: c('Data de Transmiss[ãa]o DCTFWeb').match(/\d{2}\/\d{2}\/\d{4}/)?.[0] || '',
                principal: vv('Principal') ?? 0, multa: vv('Multa') ?? 0, juros: vv('Juros') ?? 0, total: vv('Total') ?? 0,
            });
        }
        const inconst = s.match(/acima apontadas\?\s*\n\s*(Sim|N[ãa]o)\b/i)?.[1] || '';
        return {
            numero, cnpj: P.dig(s.match(/(?:^|\n)\s*CNPJ\s+([\d./-]{18})\s+\d{5}\./)?.[1]),
            dataTransmissao: campo('Data de Transmiss[ãa]o').match(/\d{2}\/\d{2}\/\d{4}/)?.[0] || '',
            tipoDocumento: campo('Tipo de Documento'), tipoCredito: campo('Tipo de Cr[ée]dito'),
            retificador: campo('PER\\/DCOMP Retificador'), acaoJudicial: campo('Cr[ée]dito Oriundo de A[çc][ãa]o Judicial'),
            inconstitucionalidade: inconst,
            informadoOutro: campo('Informado em Outro PER\\/DCOMP'), inicial: campo('N[ºo°] do PER\\/DCOMP Inicial').match(new RegExp(RX_DCOMP))?.[0] || '',
            exercicio: campo('Exerc[íi]cio'), periodoCredito: [campo('Data Inicial do Per[íi]odo'), campo('Data Final do Per[íi]odo')].filter(Boolean).join(' a '),
            saldoNegativo: valor('Valor do Saldo Negativo'), creditoOriginal: valor('Cr[ée]dito Original na Data da Entrega'),
            utilizado: valor('Total do Cr[ée]dito Original Utilizado nesta DCOMP'), saldoCredito: valor('Saldo do Cr[ée]dito Original'),
            totalDebitos: valor('Total dos d[ée]bitos desta DCOMP') ?? P.ce(s.match(new RegExp('(?:^|\\n)\\s*TOTAL\\s+(' + DV + ')'))?.[1]),
            debitos,
        };
    };

    // Lê todas as páginas classificadas como DCTFWeb/DARF/PER-DCOMP (de um ou mais arquivos).
    P.lerDctfPrev = (paginas) => {
        const fontes = paginas.fontes || [];
        const r = { declaracoes: [], darfs: [], comprovantes: [], dcomps: [], avisos: [], qtdPaginas: paginas.length };
        // 1) tipo, relatório e recibo de cada página (continuação herda da anterior do mesmo arquivo)
        const info = [];
        let ant = null;
        paginas.forEach((pg, i) => {
            const t = String(pg || ''), fonte = fontes[i] || { arquivo: '', pagina: i + 1 };
            let sub = P.subtipoDctfPrev(t);
            const mesmoArq = ant && ant.fonte.arquivo === fonte.arquivo;
            const herdou = !sub && mesmoArq && ant.sub;
            if (herdou) sub = ant.sub;
            const x = { t, fonte, sub, rel: '', recibo: '', dcomp: '' };
            if (sub === 'relatorio') {
                const cab = t.match(/RELAT[ÓO]RIO[^\n]{0,70}-\s*DCTFWeb/i)?.[0] || '';
                // v2.5.26: tolera erro comum do OCR ("CREÉDITOS") e sujeira entre o rótulo e o número do recibo
                x.rel = !cab && herdou ? ant.rel : /RESUMO DE D[ÉE]{1,2}B[IÍ]TOS/i.test(cab) ? 'resumoDebitos' : /RESUMO DE CR[ÉE]{1,2}D[IÍ]TOS/i.test(cab) ? 'resumoCreditos'
                    : /POR DOCUMENTO/i.test(cab) ? 'creditosDocumento' : /DECLARA[ÇC][ÃA]O COMPLETA/i.test(cab) ? 'completa'
                    : /D[ÉE]{1,2}B[IÍ]TOS/i.test(cab) ? 'debitos' : /CR[ÉE]{1,2}D[IÍ]TOS/i.test(cab) ? 'creditos' : 'outro';
                x.recibo = P.reciboDctfPrev(t.match(/N[úu]mero do Recibo[\s|\/:\]\[]*(\d{10,})/i)?.[1]) || (herdou ? ant.recibo : '');
            } else if (sub === 'recibo') {
                x.rel = 'recibo';
                x.recibo = P.reciboDctfPrev(t.match(/N[ºo°]\s*do recibo de entrega[\s|\/:\]\[]*(\d{10,})/i)?.[1]);
            } else if (sub === 'dcompExtrato') {
                x.dcomp = t.match(new RegExp('(?:^|\\n)\\s*CNPJ\\s+[\\d./-]{18}\\s+(' + RX_DCOMP + ')'))?.[1] || (herdou ? ant.dcomp : '');
            }
            info.push(x); ant = x;
        });
        // a 1ª página do recibo (totais) não tem o número: vem na página seguinte
        for (let i = info.length - 1; i >= 0; i--) {
            const x = info[i], y = info[i + 1];
            if (x.sub === 'recibo' && !x.recibo && y?.sub === 'recibo' && y.fonte.arquivo === x.fonte.arquivo) x.recibo = y.recibo;
        }
        // 2) agrupa páginas seguidas do mesmo arquivo, tipo e recibo
        const segs = [];
        for (const x of info) {
            const k = `${x.fonte.arquivo}|${x.sub}|${x.rel}|${x.recibo}|${x.dcomp}`;
            const ult = segs[segs.length - 1];
            if (ult && ult.k === k && x.sub !== 'darf' && x.sub !== 'comprovante' && x.sub !== 'dcompRecibo') { ult.textos.push(x.t); ult.fontes.push(x.fonte); }
            else segs.push({ k, sub: x.sub, rel: x.rel, recibo: x.recibo, dcomp: x.dcomp, textos: [x.t], fontes: [x.fonte] });
        }
        const decl = (recibo) => {
            let d = r.declaracoes.find(z => z.recibo === recibo);
            if (!d) { d = { recibo, retificada: '', retificadora: null, dataHora: '', cnpj: '', pa: '', relatorios: [], fontes: [], totais: [], totalDebito: null, totalSaldo: null,
                debitos: [], comp: { completa: [], creditosDocumento: [], creditos: [] }, resumoCreditos: {}, resumoDebitos: [], assinadoPor: '' }; r.declaracoes.push(d); }
            return d;
        };
        const cabecalho = (d, t) => {
            d.cnpj ||= P.dig(t.match(/CNPJ(?:\/CPF)?[\s|:\]\[]+(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/)?.[1]);
            d.pa ||= P.paDctfPrev(t.match(/Per[íi]odo (?:de )?apura[çc][ãa]o[\s|:\]\[\/]+(\d{2}\/\d{4}|20\d{2})/i)?.[1]);
            d.dataHora ||= t.match(/(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}:\d{2})/)?.[1] || '';
            d.retificada ||= P.reciboDctfPrev(t.match(/N[úu]mero do Recibo da Declara[çc][ãa]o Retificada\s+(\d+)/i)?.[1]);
        };
        const RX_PA = '(\\d{2}\\/\\d{4}|20\\d{2}|\\d+\\s*[º°ª]\\s*(?:Dec[êe]ndio|Quinzena)|Anual)';
        let darfAtual = null;
        for (const sg of segs) {
            const t = sg.textos.join('\n');
            const fonte = sg.fontes[0];
            if (sg.sub === 'relatorio' || sg.sub === 'recibo') {
                if (!sg.recibo) { r.avisos.push(`${fonte.arquivo}, pág. ${fonte.pagina}: relatório da DCTFWeb sem o número do recibo; não foi usado.`); continue; }
                const d = decl(sg.recibo);
                cabecalho(d, t);
                if (!d.relatorios.includes(sg.rel)) d.relatorios.push(sg.rel);
                d.fontes.push(...sg.fontes);
                if (sg.rel === 'recibo') {
                    d.dataHora = t.match(/recebida via Internet[^\n]*?em\s+(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}:\d{2})/i)?.[1] || d.dataHora;
                    const ret = t.match(/Declara[çc][ãa]o Retificadora\s+(Sim|N[ãa]o)/i)?.[1];
                    if (ret) d.retificadora = /sim/i.test(ret);
                    d.assinadoPor ||= t.match(/certificado digital por\s+([\d./-]+)/i)?.[1] || '';
                    for (const m of t.matchAll(new RegExp('^\\s*(.+?)\\s+R\\$\\s*(' + DV + ')\\s+R\\$\\s*(' + DV + ')\\s*$', 'gm'))) {
                        if (/^TOTAL$/i.test(m[1].trim())) { d.totalDebito = P.ce(m[2]); d.totalSaldo = P.ce(m[3]); continue; }
                        const grupo = P.grupoDctfPrev(m[1]);
                        if (!d.totais.some(x => x.grupo === grupo)) d.totais.push({ grupo, rotulo: m[1].trim(), debito: P.ce(m[2]), saldo: P.ce(m[3]) });
                    }
                } else if (sg.rel === 'debitos') {
                    let grupo = '', linhas = t.split('\n');
                    for (let i = 0; i < linhas.length; i++) {
                        const l = linhas[i].trim();
                        const mg = l.match(/^Grupo:\s*(.+)$/i); if (mg) { grupo = mg[1]; continue; }
                        const m = l.match(new RegExp('^(\\d{4}-\\d{2})\\s+(.*?)\\s*' + RX_PA + '\\s+((?:' + DV + '\\s+){9}' + DV + ')$'));
                        if (!m) continue;
                        let desc = m[2].trim();
                        const antes = linhas[i - 1]?.trim() || '', depois = linhas[i + 1]?.trim() || '';
                        if (!desc && antes && !new RegExp(DV + '$').test(antes) && !/^(?:Fam[íi]lia|Original|C[óo]digo|Valor|Outros)/i.test(antes)) desc = antes;
                        let cnpjPrest = '';
                        if (/CNPJ Prest/i.test(desc) || /Incorp\.?\/SCP/i.test(depois)) cnpjPrest = P.dig(depois.match(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/)?.[1]);
                        else if (/^[A-ZÀ-Ú ]+$/.test(depois) && !/^Grupo/i.test(depois) && depois.length < 40) desc = `${desc} ${depois}`.trim();
                        const v = P.valoresPrev(m[4]);
                        const deb = { codigo: m[1], descricao: desc, grupo: P.grupoDctfPrev(grupo || desc, m[1]), pa: m[3], cnpjPrest,
                            original: v[0], exclusao: v[1], suspensao: v[2], parcelamento: v[3], compensacao: v[4], sf: v[5], sm: v[6], retencoes: v[7], pagamentos: v[8], saldo: v[9],
                            fonte: sg.fontes.find((f, k) => sg.textos[k].includes(l)) || fonte };
                        const chave = `${deb.codigo}|${deb.pa}|${deb.cnpjPrest}|${deb.original}|${deb.saldo}|${deb.compensacao}`;
                        if (!d.debitos.some(x => `${x.codigo}|${x.pa}|${x.cnpjPrest}|${x.original}|${x.saldo}|${x.compensacao}` === chave)) d.debitos.push(deb);
                    }
                } else if (sg.rel === 'completa') {
                    for (const b of t.split(/D[ée]bito Apurado e Cr[ée]dito Vinculado/i).slice(1)) {
                        // v2.5.32: no OCR os rótulos vêm colados a barras ("Descrição|CP PATRONAL", "Número do Processo|24496…",
                        // "Tipolbcomp", "Valor|1.093.807,41", "valorl597,08"); o texto do PDF continua lido igual
                        const cod = b.match(/C[óo]digo da Receita[\s|:]+(\d{4}-\d{2})/)?.[1] || '';
                        const desc = b.match(/Descri[çc][ãa]o[\s|:]+([^\n]+)/)?.[1]?.trim() || '';
                        const cnpjPrest = P.dig(b.match(/CNPJ Prest[\s\S]{0,40}?(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/)?.[1]);
                        for (const m of b.matchAll(new RegExp('N[úu]mero do Processo[\\s|:]*(' + RX_DCOMP + ')[\\s|]*Tipo[\\s|]*(\\S+?)[\\s|]*[Vv]{1,2}alor[\\s|:jl]*(' + DV + ')', 'g'))) {
                            const e = { dcomp: m[1], tipo: /comp$/i.test(m[2]) ? 'DComp' : m[2], codigo: cod, cnpjPrest, grupo: P.grupoDctfPrev(desc, cod), valor: P.ce(m[3]) };
                            if (!d.comp.completa.some(x => x.dcomp === e.dcomp && x.codigo === e.codigo && x.cnpjPrest === e.cnpjPrest && x.valor === e.valor)) d.comp.completa.push(e);
                        }
                    }
                } else if (sg.rel === 'creditosDocumento') {
                    for (const b of t.split(new RegExp('(?=Documento:\\s*' + RX_DCOMP + ')')).slice(1)) {
                        const num = b.match(new RegExp('Documento:\\s*(' + RX_DCOMP + ')'))?.[1];
                        for (const m of b.matchAll(new RegExp('^\\s*(\\d{4}-\\d{2})\\s+(.+?)\\s+' + RX_PA + '\\s+(' + DV + ')\\s+(' + DV + ')\\s+(' + DV + ')\\s*$', 'gm'))) {
                            const e = { dcomp: num, codigo: m[1], grupo: P.grupoDctfPrev(m[2], m[1]), valor: P.ce(m[5]) };
                            if (!d.comp.creditosDocumento.some(x => x.dcomp === e.dcomp && x.codigo === e.codigo && x.valor === e.valor)) d.comp.creditosDocumento.push(e);
                        }
                    }
                } else if (sg.rel === 'creditos') {
                    const sec = t.split(/Relat[óo]rio por Cr[ée]dito\s*-\s*Compensa[çc][ãa]o/i).slice(1).join('\n');
                    const rx = new RegExp('(\\d{6})\\s+-\\s+(.+?)\\s+' + RX_PA + '\\s+(' + DV + ')\\s+(\\S+)\\s+(\\d{5}\\.\\d{5}\\.\\d{6}\\.\\d\\.\\d\\.\\d{2}-)(\\d{4})?\\s*(' + DV + ')\\s+(' + DV + ')\\s+(' + DV + ')(?:\\s*\\n\\s*(\\d{4})\\b)?', 'g');
                    for (const m of sec.matchAll(rx)) {
                        const num = m[6] + (m[7] || m[11] || '');
                        if (!new RegExp('^' + RX_DCOMP + '$').test(num)) continue;
                        const cod = `${m[1].slice(0, 4)}-${m[1].slice(4)}`;
                        const e = { dcomp: num, codigo: cod, grupo: P.grupoDctfPrev(m[2], cod), valor: P.ce(m[9]) };
                        if (!d.comp.creditos.some(x => x.dcomp === e.dcomp && x.codigo === e.codigo && x.valor === e.valor)) d.comp.creditos.push(e);
                    }
                } else if (sg.rel === 'resumoCreditos') {
                    const tr = (re) => { const m = t.match(re); return m ? { informado: P.ce(m[1]), vinculado: P.ce(m[2]), saldo: P.ce(m[3]) } : null; };
                    const V3 = `(${DV})\\s+(${DV})\\s+(${DV})`;
                    d.resumoCreditos.retencao ||= tr(new RegExp('Reten[çc][ãa]o Lei 9711\\/98[^\\n]*\\n?\\s*' + V3));
                    d.resumoCreditos.salarioFamilia ||= tr(new RegExp('Sal[áa]rio Fam[íi]lia\\s+' + V3));
                    d.resumoCreditos.salarioMaternidade ||= tr(new RegExp('Sal[áa]rio Maternidade\\s+' + V3));
                    d.resumoCreditos.compensacao ||= tr(new RegExp('(?:^|\\n)\\s*Compensa[çc][ãa]o\\s+' + V3));
                } else if (sg.rel === 'resumoDebitos') {
                    for (const m of t.matchAll(new RegExp('^\\s*(\\d{4}-\\d{2})\\s+(.+?)\\s+' + RX_PA + '\\s+(' + DV + ')\\s+(' + DV + ')\\s+(' + DV + ')\\s*$', 'gm'))) {
                        const e = { codigo: m[1], descricao: m[2], grupo: P.grupoDctfPrev(m[2], m[1]), original: P.ce(m[4]), vinculado: P.ce(m[5]), saldo: P.ce(m[6]) };
                        if (!d.resumoDebitos.some(x => x.codigo === e.codigo && x.descricao === e.descricao && x.original === e.original)) d.resumoDebitos.push(e);
                    }
                }
            } else if (sg.sub === 'darf') {
                const lido = P.lerDarfPaginaPrev(t);
                const cont = lido.pagina > 1 && !lido.cnpj && darfAtual && darfAtual.fontes[0].arquivo === fonte.arquivo;
                if (cont) {
                    for (const it of lido.itens) if (!darfAtual.itens.some(x => x.codigo === it.codigo && x.total === it.total)) darfAtual.itens.push(it);
                    darfAtual.valor ??= lido.valor; darfAtual.fontes.push(fonte);
                    continue;
                }
                if (!lido.numero) { r.avisos.push(`${fonte.arquivo}, pág. ${fonte.pagina}: DARF sem número do documento; não foi usado.`); continue; }
                const ja = r.darfs.find(x => x.numero === lido.numero);
                if (ja) { ja.fontes.push(fonte); darfAtual = ja; continue; }
                darfAtual = { ...lido, fontes: [fonte] };
                r.darfs.push(darfAtual);
                if (P.ehComprovanteDarfPrev(t)) { const cp = P.lerComprovanteDarfPrev(t, fonte); if (cp) r.comprovantes.push(cp); }
            } else if (sg.sub === 'comprovante') {
                const cp = P.lerComprovanteDarfPrev(t, fonte);
                if (cp && !r.comprovantes.some(x => x.valor === cp.valor && x.data === cp.data && x.codigos.join() === cp.codigos.join())) r.comprovantes.push(cp);
            } else if (sg.sub === 'dcompRecibo') {
                const rc = P.lerDcompReciboPrev(t);
                if (!rc.numero) continue;
                let dc = r.dcomps.find(x => x.numero === rc.numero);
                if (!dc) { dc = { numero: rc.numero, recibo: null, extrato: null, fontes: [] }; r.dcomps.push(dc); }
                dc.recibo ||= rc; dc.fontes.push(fonte);
            } else if (sg.sub === 'dcompExtrato') {
                if (!sg.dcomp) continue;
                // tira os cabeçalhos repetidos e o número da página, para os blocos seguirem de uma página para a outra
                const corpo = sg.textos.map(x => x.split('\n').filter(l => !/^\s*(?:Receita Federal do Brasil|PEDIDO DE RESTITUI[ÇC][ÃA]O.*PERDCOMP[\s\d.]*|\d{1,3})\s*$/i.test(l)).join('\n')).join('\n');
                let dc = r.dcomps.find(x => x.numero === sg.dcomp);
                if (!dc) { dc = { numero: sg.dcomp, recibo: null, extrato: null, fontes: [] }; r.dcomps.push(dc); }
                const ex = P.lerDcompExtratoPrev(sg.dcomp, corpo);
                if (!dc.extrato || ex.debitos.length > dc.extrato.debitos.length) dc.extrato = ex;
                dc.fontes.push(...sg.fontes);
            }
        }
        return r;
    };

    // v2.5.29 — Receita Federal, Perguntas e Respostas DCTFWeb, itens 1.7 e 3.6:
    // o saldo da declaração é histórico. Uma DComp posterior não exige retificação
    // apenas para ser vinculada. Concilia seus débitos com o saldo POR CÓDIGO,
    // competência, recibo e contribuinte, sem somar novamente DComp já vinculada.
    // Fonte: https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb/arquivos/perguntas-e-respostas-dctfweb-2025-09-23.pdf
    P.conciliarDcompsPosterioresPrev = (declaracao, dcomps, jaVinculadas, ctx = {}) => {
        const D = declaracao, porNumero = new Map(), saldos = new Map();
        const codigo = (c) => /^\d{4}-\d{2}$/.test(String(c || '')) ? String(c) : '';
        const inteiro = (v) => Number.isSafeInteger(v) && v >= 0;
        const reciboOk = (r) => r && D && [D.recibo, D.retificada].filter(Boolean).includes(P.reciboDctfPrev(r));
        for (const x of D?.debitos || []) {
            const c = codigo(x.codigo);
            if (c && inteiro(x.saldo)) saldos.set(c, (saldos.get(c) || 0) + x.saldo);
        }
        for (const dc of dcomps || []) {
            if (jaVinculadas.has(dc.numero)) continue;
            const anterior = porNumero.get(dc.numero);
            const assinatura = JSON.stringify({ recibo: dc.recibo || null, extrato: dc.extrato || null });
            if (anterior) {
                if (anterior.assinatura !== assinatura) anterior.problemas.push('documentos conflitantes com o mesmo número da DComp');
                continue;
            }
            const a = { numero: dc.numero, assinatura, sim: '', problemas: [], pendencias: [], linhas: [], valor: 0, grupos: new Map(),
                saldoPorGrupo: new Map(), trans: dc.recibo?.recebidoEm || dc.recibo?.dataTransmissao || dc.extrato?.dataTransmissao || '' };
            porNumero.set(dc.numero, a);
            const rc = dc.recibo, ex = dc.extrato;
            if (!D?.recibo || !D.pa || !saldos.size) a.pendencias.push('recibo e relatório de débitos por código da DCTFWeb não disponíveis');
            if (ctx.inconsistente) a.pendencias.push('totais da DCTFWeb não fecham; confirmar a leitura antes de abater compensações');
            if (!rc) a.pendencias.push('recibo de entrega da PER/DCOMP não juntado');
            if (!ex?.debitos?.length) a.pendencias.push('extrato da PER/DCOMP com os débitos por código, competência e recibo não juntado');
            if ([rc, ex].some(x => x?.numero && P.dig(x.numero) !== P.dig(dc.numero))) a.problemas.push('número da DComp diferente entre recibo e extrato');
            const cnpjs = [rc?.cnpj, ex?.cnpj].filter(Boolean).map(P.dig);
            if (!cnpjs.some(c => c.length === 14)) a.pendencias.push('CNPJ da PER/DCOMP não identificado');
            if (new Set(cnpjs).size > 1) a.problemas.push('CNPJ diferente entre recibo e extrato');
            if (D?.cnpj && cnpjs.some(c => c !== P.dig(D.cnpj))) a.problemas.push('CNPJ da PER/DCOMP diferente da DCTFWeb');
            if (ctx.cnpj && cnpjs.some(c => c.slice(0, 8) !== P.dig(ctx.cnpj).slice(0, 8))) a.problemas.push('PER/DCOMP de outra contratada');
            if (!D?.cnpj) a.pendencias.push('CNPJ da DCTFWeb não identificado');
            if (/cancel|pedido de restitui|pedido de ressarc/i.test([rc?.tipoDocumento, ex?.tipoDocumento, rc?.situacao, ex?.situacao].filter(Boolean).join(' '))) a.problemas.push('documento cancelado ou sem declaração de compensação');
            if (/retific/i.test(rc?.tipoDocumento || '') || /^sim$/i.test(ex?.retificador || '')) a.pendencias.push('PER/DCOMP retificadora: conferir a substituição da declaração original antes de somar os valores');
            const data = P.dataPagamentoPrev(a.trans.split(' ')[0]);
            if (!data) a.pendencias.push('data de transmissão da PER/DCOMP não identificada');
            if (rc?.dataTransmissao && ex?.dataTransmissao && P.dataIsoDctfPrev(rc.dataTransmissao) !== P.dataIsoDctfPrev(ex.dataTransmissao)) a.problemas.push('datas de transmissão diferentes entre recibo e extrato');
            const todas = ex?.debitos || [];
            const totalLido = todas.reduce((s, x) => s + (inteiro(x.total) ? x.total : 0), 0);
            if (inteiro(ex?.totalDebitos) && ex.totalDebitos !== totalLido) a.problemas.push(`soma dos débitos lidos R$ ${P.rs(totalLido)} diferente do total do extrato R$ ${P.rs(ex.totalDebitos)}`);
            const totaisRecibo = Object.entries(rc?.grupos || {});
            if (!inteiro(ex?.totalDebitos) && !totaisRecibo.length) a.pendencias.push('total de débitos não identificado no extrato ou recibo');
            if (totaisRecibo.length && todas.length) {
                const grupos = new Map();
                for (const x of todas) grupos.set(x.grupo, (grupos.get(x.grupo) || 0) + (x.total || 0));
                for (const g of new Set([...grupos.keys(), ...totaisRecibo.map(([g]) => g)])) {
                    if ((grupos.get(g) || 0) !== (rc.grupos[g] || 0)) a.problemas.push(`${g}: valores do recibo e do extrato da PER/DCOMP não fecham`);
                }
            }
            // Uma DComp pode conter outros períodos; só os débitos da declaração
            // em análise abatem seu saldo. Os totais do documento inteiro são conferidos acima.
            for (const x of todas) {
                const pa = x.paDctf || x.pa;
                if (pa && D?.pa && pa !== D.pa) continue;
                if (!pa) { a.pendencias.push('competência de débito não identificada'); continue; }
                if (!x.reciboDctf) { a.pendencias.push('número do recibo da DCTFWeb ausente no débito'); continue; }
                if (!reciboOk(x.reciboDctf)) { a.problemas.push(`débito cita outro recibo da DCTFWeb (${x.reciboDctf})`); continue; }
                const c = codigo(x.codigo);
                if (!c) { a.pendencias.push('código de receita completo não identificado no débito'); continue; }
                if (!saldos.has(c)) { a.problemas.push(`código ${c} não localizado entre os débitos da DCTFWeb`); continue; }
                if (![x.principal, x.multa, x.juros, x.total].every(inteiro) || x.principal <= 0) { a.pendencias.push(`${c}: principal e encargos não comparáveis`); continue; }
                if (x.principal + x.multa + x.juros !== x.total) { a.problemas.push(`${c}: principal + multa + juros diferente do total`); continue; }
                const venc = P.dataPagamentoPrev(x.vencimento);
                if (!venc) a.pendencias.push(`${c}: vencimento não identificado`);
                else if (data && data > venc && x.multa + x.juros === 0) a.problemas.push(`${c}: compensação transmitida após ${x.vencimento}, sem multa e juros nos débitos`);
                a.linhas.push({ codigo: c, grupo: x.grupo, principal: x.principal, saldoDctf: saldos.get(c), vencimento: x.vencimento,
                    multa: x.multa, juros: x.juros, recibo: x.reciboDctf, competencia: pa });
                a.valor += x.principal;
                a.grupos.set(x.grupo, (a.grupos.get(x.grupo) || 0) + x.principal);
            }
            for (const g of a.grupos.keys()) a.saldoPorGrupo.set(g, [...new Set(a.linhas.filter(l => l.grupo === g).map(l => l.codigo))].reduce((s, c) => s + saldos.get(c), 0));
            if (!a.linhas.length) a.pendencias.push('nenhum débito pôde ser confrontado por código, competência e recibo');
            a.problemas = [...new Set(a.problemas)]; a.pendencias = [...new Set(a.pendencias)];
        }
        // Verifica a soma de TODAS as DComp sobre cada código antes de aceitar
        // qualquer uma delas. Assim, duplicidade e excesso não dependem da ordem de leitura.
        const porCodigo = new Map();
        for (const a of porNumero.values()) if (!a.problemas.length && !a.pendencias.length) {
            for (const l of a.linhas) porCodigo.set(l.codigo, (porCodigo.get(l.codigo) || 0) + l.principal);
        }
        for (const [c, v] of porCodigo) if (v > saldos.get(c)) {
            for (const a of porNumero.values()) if (a.linhas.some(l => l.codigo === c)) a.problemas.push(`${c}: DComp somam R$ ${P.rs(v)}, acima do saldo histórico R$ ${P.rs(saldos.get(c))}; conferir duplicidade ou retificação`);
        }
        porCodigo.clear();
        let total = 0;
        for (const a of porNumero.values()) {
            a.sim = a.problemas.length ? 'NAO' : a.pendencias.length ? '' : 'SIM';
            if (a.sim !== 'SIM') continue;
            total += a.valor;
            for (const l of a.linhas) porCodigo.set(l.codigo, (porCodigo.get(l.codigo) || 0) + l.principal);
        }
        return { porNumero, porCodigo, total };
    };


    // ---------- conferência ----------
    // ctx: { cnpj (contratada), competencia (AAAA-MM) }
    P.conferirDctfPrev = (r, ctx = {}) => {
        const ck = {}, avisos = [], informacoes = [];
        const marca = (k, sim, obs, evid) => { ck[k] = { sim, obs: obs || '', evid: evid || obs || '' }; };
        const rs = (c) => `R$ ${P.rs(c || 0)}`;
        const comp = ctx.competencia || '';
        const cnpjC = P.dig(ctx.cnpj), raiz = (x) => P.dig(x).slice(0, 8);
        const nada = !r || (!r.declaracoes.length && !r.darfs.length && !r.dcomps.length && !r.comprovantes.length);
        if (nada) {
            for (const k of P.CHAVES_DARF) marca(k, '', 'Documento não juntado.', 'Nenhum DARF, recibo ou relatório da DCTFWeb ou PER/DCOMP foi reconhecido nos arquivos lidos.');
            return { checklist: ck, avisos, informacoes, detalhe: null };
        }
        const fmtComp = (iso) => iso ? P.compTexto(iso) : '?';
        // ----- declaração usada: a da competência com a transmissão mais recente -----
        const comRecibo = r.declaracoes.filter(d => d.recibo);
        const daComp = comRecibo.filter(d => !comp || !d.pa || d.pa === comp);
        const candidatas = daComp.length ? daComp : comRecibo;
        const D = [...candidatas].sort((a, b) => (P.dataHoraIsoDctfPrev(b.dataHora) || '').localeCompare(P.dataHoraIsoDctfPrev(a.dataHora) || '') || b.relatorios.length - a.relatorios.length)[0] || null;
        const outras = comRecibo.filter(d => d !== D);
        const reciboOk = (rec) => D && rec && (rec === D.recibo || rec === D.retificada);
        const textoRecibo = (rec) => rec === D?.retificada && D?.retificada ? `nº ${rec} (retificado pelo nº ${D.recibo})` : `nº ${rec}`;
        // ----- débitos, saldo e compensação da declaração -----
        const debitos = D?.debitos || [];
        const fechamento = [];
        for (const x of debitos) {
            const soma = x.exclusao + x.suspensao + x.parcelamento + x.compensacao + x.sf + x.sm + x.retencoes + x.pagamentos + x.saldo;
            if (soma !== x.original) fechamento.push(`${x.codigo}: valor original ${rs(x.original)} × soma das colunas ${rs(soma)}`);
        }
        const somaDeb = (k, filtro = () => true) => debitos.filter(filtro).reduce((s, x) => s + (x[k] || 0), 0);
        const saldo = D?.totalSaldo ?? (debitos.length ? somaDeb('saldo') : null);
        if (D && D.totalSaldo !== null && debitos.length && somaDeb('saldo') !== D.totalSaldo)
            fechamento.push(`saldo a pagar do recibo ${rs(D.totalSaldo)} × soma do relatório de débitos ${rs(somaDeb('saldo'))}`);
        if (D && D.totalDebito !== null && debitos.length && somaDeb('original') !== D.totalDebito)
            fechamento.push(`débitos apurados do recibo ${rs(D.totalDebito)} × soma do relatório de débitos ${rs(somaDeb('original'))}`);
        if (fechamento.length) avisos.push(`DCTFWeb nº ${D.recibo}: ${fechamento.join('; ')}. Confira se alguma linha deixou de ser lida ou se os relatórios são de versões diferentes.`);
        const saldoGrupo = (g) => { const t = D?.totais.find(x => x.grupo === g); return t ? t.saldo : somaDeb('saldo', x => x.grupo === g); };
        // compensações por DComp, da fonte mais completa juntada
        const fonteComp = D ? (['completa', 'creditosDocumento', 'creditos'].find(k => D.comp[k].length) || '') : '';
        const compPorDcomp = new Map();
        for (const e of (fonteComp ? D.comp[fonteComp] : [])) {
            if (!compPorDcomp.has(e.dcomp)) compPorDcomp.set(e.dcomp, new Map());
            const g = compPorDcomp.get(e.dcomp); g.set(e.grupo, (g.get(e.grupo) || 0) + e.valor);
        }
        const compTotalD = D ? (D.resumoCreditos.compensacao?.vinculado ?? (debitos.length ? somaDeb('compensacao') : [...compPorDcomp.values()].reduce((s, g) => s + [...g.values()].reduce((a, b) => a + b, 0), 0))) : 0;
        // ----- DARFs e comprovantes -----
        const darfs = r.darfs;
        // os itens 3 e 4 comparam o DARF com a declaração dele; a diferença de competência fica no item 2
        const paRef = D?.pa || comp;
        const darfsComp = darfs.filter(x => !paRef || !x.pa || x.pa === paRef);
        const usados = new Set();
        const valorUnico = (v) => darfs.filter(x => x.valor === v).length === 1;
        for (const x of darfs) {
            const num = P.dig(x.numero);
            let cp = r.comprovantes.find(c => !usados.has(c) && num && c.codigos.some(k => k.includes(num)));
            x.vinculo = cp ? 'número do documento' : '';
            if (!cp) {
                cp = r.comprovantes.find(c => !usados.has(c) && c.valor === x.valor && valorUnico(x.valor) && (!c.pagador || !x.cnpj || raiz(c.pagador) === raiz(x.cnpj))
                    && (!c.data || !x.vencimento || P.dataIsoDctfPrev(c.data) <= P.dataIsoDctfPrev(x.vencimento)));
                if (cp) x.vinculo = 'valor e data (comprovante sem o número do documento)';
            }
            if (cp) usados.add(cp);
            x.comprovante = cp || null;
            x.atrasado = !!(cp && cp.data && x.vencimento && P.dataIsoDctfPrev(cp.data) > P.dataIsoDctfPrev(x.vencimento));
            x.pago = !!(cp && cp.efetivado && cp.valor === x.valor && !x.atrasado);
            // DARF sem comprovante cujos débitos foram quitados por compensação: guia substituída
            x.substituido = !x.pago && x.itens.length > 0 && x.itens.every(it => debitos.some(dd => dd.codigo.slice(0, 4) === String(it.codigo).slice(0, 4) && dd.compensacao > 0 && dd.saldo === 0));
        }
        const pagos = darfsComp.filter(x => x.pago);
        const valorPago = pagos.reduce((s, x) => s + x.valor, 0);
        const comprovantesSoltos = r.comprovantes.filter(c => !usados.has(c));
        // ----- PER/DCOMP -----
        const dcompDaComp = (dc) => {
            const pas = (dc.extrato?.debitos || []).map(x => x.paDctf || x.pa).filter(Boolean);
            return pas.length ? pas.some(p => !paRef || p === paRef) : null;
        };
        const citados = [...compPorDcomp.keys()];
        const anexos = r.dcomps.filter(dc => citados.includes(dc.numero) || dcompDaComp(dc) !== false
            || (dc.extrato?.debitos || []).some(x => reciboOk(x.reciboDctf)));
        const anexosForaDaComp = r.dcomps.filter(dc => !anexos.includes(dc));
        const gatilho = compTotalD > 0 || anexos.length > 0;
        const gruposDcomp = (dc) => {
            const g = new Map();
            if (dc.extrato?.debitos.length) for (const x of dc.extrato.debitos) g.set(x.grupo, (g.get(x.grupo) || 0) + x.principal);
            else for (const [k, v] of Object.entries(dc.recibo?.grupos || {})) g.set(k, v);
            return g;
        };
        const encargosDcomp = (dc) => dc.extrato?.debitos.length ? dc.extrato.debitos.reduce((s, x) => s + x.multa + x.juros, 0) : null;
        const recibosCitados = (dc) => [...new Set((dc.extrato?.debitos || []).filter(x => !paRef || !(x.paDctf || x.pa) || (x.paDctf || x.pa) === paRef).map(x => x.reciboDctf).filter(Boolean))];
        const cnpjDcomp = (dc) => dc.extrato?.cnpj || dc.recibo?.cnpj || '';
        const transmissao = (dc) => dc.extrato?.dataTransmissao || dc.recibo?.dataTransmissao || '';
        const vencimentoDcomp = (dc) => {
            const vs = (dc.extrato?.debitos || []).map(x => x.vencimento).filter(Boolean).sort((a, b) => P.dataIsoDctfPrev(a).localeCompare(P.dataIsoDctfPrev(b)));
            return vs[0] || darfsComp.find(x => x.vencimento)?.vencimento || '';
        };
        const listaPagos = pagos.map(x => `DARF ${x.numero} pago em ${x.comprovante.data}`);
        const cnpjTxt = (c) => c.length === 14 ? P.fmtCnpj(c) : P.fmtRaiz(c);
        const posteriores = P.conciliarDcompsPosterioresPrev(D, anexos, compPorDcomp, { cnpj: cnpjC, competencia: comp, inconsistente: fechamento.length > 0 });
        const compPosterior = posteriores.total;
        const saldoResidual = saldo === null ? null : saldo - compPosterior - valorPago;
        const todoSaldoCompensado = saldo !== null && saldo > 0 && compPosterior === saldo;
        for (const x of darfs) {
            x.cobertoPorCompensacaoPosterior = !!(todoSaldoCompensado && !x.pago && x.valor === saldo && x.pa === D?.pa
                && reciboOk(x.recibo) && P.dig(x.cnpj) === P.dig(D?.cnpj));
            if (x.cobertoPorCompensacaoPosterior) x.substituido = true;
        }
        if (posteriores.porNumero.size) informacoes.push('O saldo da DCTFWeb é histórico. Compensação posterior transmitida pelo PER/DCOMP não exige retificar a DCTFWeb apenas para vinculá-la. O abatimento usa os débitos comprovados por código, competência, contribuinte e recibo; compensação já vinculada não é abatida novamente.');

        // ===== Item 1 — O DARF contém os dados da contratada =====
        if (!darfs.length) {
            if (D && (saldo === 0 || todoSaldoCompensado)) marca('DARF1', 'NA', todoSaldoCompensado ? 'N/A: débitos cobertos por PER/DCOMP' : 'N/A: sem DARF (saldo a pagar zero)', todoSaldoCompensado ? `Saldo histórico de ${rs(saldo)} coberto pelos débitos das PER/DCOMP conferidas; não é necessário comprovante de pagamento de DARF para os mesmos débitos.` : `A DCTFWeb nº ${D.recibo} não tem saldo a pagar; não há DARF a conferir.`);
            else if (D) marca('DARF1', 'NAO', 'DARF não juntado', `A DCTFWeb nº ${D.recibo} tem saldo a pagar de ${rs(saldo)} e nenhum DARF foi juntado. Pedir o DARF e o comprovante de pagamento.`);
            else marca('DARF1', '', 'Documento não juntado.');
        } else {
            const outros = cnpjC ? darfs.filter(x => x.cnpj && raiz(x.cnpj) !== raiz(cnpjC)) : [];
            const ref = cnpjC || D?.cnpj || darfs[0].cnpj;
            if (outros.length) marca('DARF1', 'NAO', `CNPJ do DARF ${outros.map(x => cnpjTxt(x.cnpj)).join('; ')}`,
                `DARF ${outros.map(x => `${x.numero} (CNPJ ${cnpjTxt(x.cnpj)}, ${x.razao})`).join('; ')} não é da contratada (CNPJ ${cnpjTxt(cnpjC)}). Pedir o DARF correto.`);
            else marca('DARF1', 'SIM', `CNPJ ${cnpjTxt(darfs.find(x => x.cnpj)?.cnpj || ref)}`,
                `${darfs.length} DARF lido(s): ${darfs.map(x => `${x.numero} (${x.razao || 'razão social não lida'})`).join('; ')}.${cnpjC ? '' : ' CNPJ da contratada não informado na planilha da SEGEST; comparado com a DCTFWeb.'}`);
        }
        // ===== Item 2 — Competência idêntica à dos demais relatórios =====
        {
            const ref = comp || D?.pa || '';
            const difDarf = darfs.filter(x => x.pa && ref && x.pa !== ref);
            const difDctf = D?.pa && ref && D.pa !== ref;
            if (!darfs.length && !D) marca('DARF2', '', 'Documento não juntado.');
            else if (difDarf.length || difDctf) {
                const partes = [...new Set(difDarf.map(x => `DARF ${fmtComp(x.pa)}`)), ...(difDctf ? [`DCTFWeb ${fmtComp(D.pa)}`] : [])];
                marca('DARF2', 'NAO', `${partes.join('; ')} × relatórios ${fmtComp(ref)}`, `Competência dos demais relatórios: ${fmtComp(ref)}. ${partes.join('; ')}. Pedir os documentos da competência correta.`);
            } else marca('DARF2', 'SIM', `Competência ${fmtComp(ref)}`, `DARF ${darfs.map(x => fmtComp(x.pa)).join(', ') || '—'}; DCTFWeb ${fmtComp(D?.pa)}; planilha da SEGEST ${fmtComp(comp)}.`);
        }
        // ===== Item 3 — Número do recibo indicado no DARF =====
        {
            const comNumero = darfsComp.filter(x => x.recibo);
            if (!D) marca('DARF3', '', 'DCTFWeb não juntada', 'Sem o recibo ou os relatórios da DCTFWeb, o número indicado no DARF não pode ser conferido.');
            else if (!comNumero.length) marca('DARF3', 'NA', darfsComp.length ? 'N/A: DARF sem nº de recibo' : 'N/A: sem DARF',
                darfsComp.length ? `DARF ${darfsComp.map(x => x.numero).join('; ')} sem o campo "Nº Recibo Declaração" (DARF avulso ou de outro sistema); vale a conferência pelo valor (item 4).` : 'Nenhum DARF da competência foi juntado.');
            else {
                const errados = comNumero.filter(x => !reciboOk(x.recibo));
                if (errados.length) marca('DARF3', 'NAO', `DARF cita o recibo nº ${[...new Set(errados.map(x => x.recibo))].join('; ')} × DCTFWeb nº ${D.recibo}`,
                    `O DARF ${errados.map(x => x.numero).join('; ')} indica o recibo nº ${[...new Set(errados.map(x => x.recibo))].join('; ')}, que não é o da DCTFWeb apresentada (nº ${D.recibo}${D.retificada ? `, que retificou o nº ${D.retificada}` : ''}). Pode ser uma versão mais antiga da declaração: pedir a DCTFWeb correspondente ao DARF ou confirmar que os valores não mudaram.${D.retificadora && !D.retificada ? ' A DCTFWeb apresentada é retificadora, mas o número da declaração retificada só aparece no Relatório da Declaração Completa, que não foi juntado: com ele, o DARF da versão anterior pode ser ligado.' : ''}`);
                else {
                    const recs = [...new Set(comNumero.map(x => x.recibo))];
                    marca('DARF3', 'SIM', `Recibo ${recs.map(textoRecibo).join('; ')}`,
                        `DARF ${comNumero.map(x => `${x.numero} → recibo nº ${x.recibo}`).join('; ')}. DCTFWeb apresentada: nº ${D.recibo}${D.retificadora ? ' (retificadora)' : ''}${D.retificada ? `, que retificou o nº ${D.retificada}` : ''}.${darfsComp.length > comNumero.length ? ` DARF sem nº de recibo: ${darfsComp.filter(x => !x.recibo).map(x => x.numero).join('; ')}.` : ''}`);
                }
            }
        }
        // ===== Item 4 — Saldo histórico = compensações posteriores + pagamentos =====
        {
            const explicaDarfs = darfsComp.map(x => x.pago
                ? `DARF ${x.numero}: ${rs(x.valor)}, pago em ${x.comprovante.data} (ligado por ${x.vinculo}).`
                : x.cobertoPorCompensacaoPosterior
                    ? `DARF ${x.numero}: guia do saldo histórico; seus débitos foram cobertos pelas PER/DCOMP conferidas, sem exigir pagamento em duplicidade.`
                    : x.comprovante ? `DARF ${x.numero}: comprovante não aceito (${x.atrasado ? `pago em ${x.comprovante.data}, depois do vencimento ${x.vencimento}` : x.comprovante.valor !== x.valor ? `valor do comprovante ${rs(x.comprovante.valor)}` : 'pagamento não efetivado'}).`
                        : `DARF ${x.numero}: ${rs(x.valor)}, sem comprovante${x.substituido ? ' — compensação já vinculada à DCTFWeb; não abate o saldo outra vez' : ''}.`);
            const extra = [
                ...(comprovantesSoltos.length ? [`Comprovante(s) sem DARF correspondente: ${comprovantesSoltos.map(c => `${rs(c.valor)} em ${c.data || '?'}`).join('; ')}.`] : []),
                ...(darfs.length > darfsComp.length ? [`DARF de outra competência não considerado: ${darfs.filter(x => !darfsComp.includes(x)).map(x => `${x.numero} (${fmtComp(x.pa)})`).join('; ')}.`] : []),
            ];
            const compTexto = [...posteriores.porNumero.values()].filter(a => a.sim === 'SIM').map(a => `DComp nº ${a.numero}: ${rs(a.valor)}, ${a.linhas.length} débito(s) conferido(s), transmitida em ${a.trans}`).join('; ');
            const ev = [`Saldo histórico do recibo nº ${D?.recibo || '?'}: ${rs(saldo)}.`,
                compPosterior ? `Compensação posterior comprovada: ${rs(compPosterior)} (${compTexto}).` : '',
                `DARFs pagos: ${rs(valorPago)}.`, ...explicaDarfs, ...extra].filter(Boolean).join(' ');
            const problemasPag = [], pendenciasPag = [], porCodigoPago = new Map();
            // Na quitação mista, coincidência do total não basta: pagamento e
            // compensação não podem cobrir o mesmo código e deixar outro em aberto.
            if (compPosterior && pagos.length) {
                for (const x of pagos) {
                    if (!x.itens.length || x.itens.reduce((s, it) => s + (it.total || 0), 0) !== x.valor) {
                        pendenciasPag.push(`DARF ${x.numero}: composição por código incompleta`); continue;
                    }
                    for (const it of x.itens) {
                        const candidatos = debitos.filter(d => /^\d{4}-\d{2}$/.test(String(it.codigo)) ? d.codigo === it.codigo : d.codigo.slice(0, 4) === String(it.codigo));
                        if (candidatos.length !== 1 || !Number.isSafeInteger(it.principal)) { pendenciasPag.push(`DARF ${x.numero}: código ${it.codigo} não associado de forma única`); continue; }
                        const c = candidatos[0].codigo;
                        porCodigoPago.set(c, (porCodigoPago.get(c) || 0) + it.principal);
                    }
                }
                for (const [c, pago] of porCodigoPago) {
                    const saldoCod = debitos.filter(x => x.codigo === c).reduce((s, x) => s + x.saldo, 0);
                    if (pago + (posteriores.porCodigo.get(c) || 0) > saldoCod) problemasPag.push(`${c}: pagamento e compensação superam o saldo do código`);
                }
            }
            if (saldo === null) marca('DARF4', '', 'Recibo da DCTFWeb não juntado', 'Sem o recibo ou relatório de débitos não há saldo histórico a confrontar com pagamentos e compensações.');
            else if (problemasPag.length) marca('DARF4', 'NAO', problemasPag.join('; '), `${ev} Conferir sobreposição entre DARF e PER/DCOMP.`);
            else if (pendenciasPag.length) marca('DARF4', '', `Pendente: ${pendenciasPag.join('; ')}`, `${ev} Conferir a composição do DARF antes de concluir a quitação mista.`);
            else if (saldo === 0 && !pagos.length) marca('DARF4', 'NA', 'N/A: saldo a pagar zero', ev);
            else {
                const dif = saldoResidual;
                const pisCofins = saldoGrupo('PIS') + saldoGrupo('COFINS') - [...posteriores.porNumero.values()].filter(a => a.sim === 'SIM').reduce((s, a) => s + (a.grupos.get('PIS') || 0) + (a.grupos.get('COFINS') || 0), 0);
                const pagoPisCofins = pagos.some(x => x.itens.some(it => /^(PIS|COFINS)$/.test(P.grupoDctfPrev(it.denominacao, it.codigo))));
                const txtPagos = pagos.length === 1 ? `${rs(valorPago)}, ${listaPagos[0]}` : `${rs(valorPago)}${pagos.length ? `: ${listaPagos.join('; ')}` : ''}`;
                const pendentes = [...posteriores.porNumero.values()].filter(a => a.sim === '');
                if (dif === 0) marca('DARF4', 'SIM', compPosterior
                    ? `Saldo histórico ${rs(saldo)} = PER/DCOMP ${rs(compPosterior)}${valorPago ? ` + DARF pago ${rs(valorPago)}` : ''}; saldo residual ${rs(0)}` : txtPagos,
                    `${ev}${compPosterior ? ' Saldo integralmente conciliado. A compensação posterior não exige retificação apenas para vinculá-la.' : ''}`);
                else if (dif > 0 && P.DCTF_DISPENSA_PIS_COFINS && pisCofins > 0 && dif === pisCofins && !pagoPisCofins)
                    marca('DARF4', 'SIM', `${compPosterior ? `PER/DCOMP ${rs(compPosterior)}; ` : ''}${txtPagos}; PIS/COFINS ${rs(pisCofins)} sem DARF`, `${ev} PIS/COFINS ${rs(pisCofins)}: ${P.DCTF_TEXTO_DISPENSA}.`);
                else if (dif > 0 && pendentes.length) marca('DARF4', '', `Pendente: PER/DCOMP não comparável; saldo ainda sem conciliação ${rs(dif)}`,
                    `${ev} ${pendentes.map(a => `DComp nº ${a.numero}: ${a.pendencias.join('; ')}`).join('. ')}. Não foi presumida ausência de pagamento nem exigida retificadora apenas para registrar compensação.`);
                else marca('DARF4', 'NAO', compPosterior
                    ? `Saldo histórico ${rs(saldo)}; PER/DCOMP ${rs(compPosterior)}; pago ${rs(valorPago)}; diferença ${rs(dif)}` : `Saldo ${rs(saldo)} × pago ${rs(valorPago)}`,
                    `${ev} ${dif > 0 ? `Falta comprovar a quitação residual de ${rs(dif)} por pagamento ou PER/DCOMP que identifique os débitos.` : `Pagamentos e compensações superam o saldo histórico em ${rs(-dif)}; conferir eventual duplicidade.`}`);
            }
        }
        // ===== Itens 5 e 6 — Compensação × PER/DCOMP =====
        const linhasDcomp = [];
        if (!gatilho) {
            const ev = `A DCTFWeb${D ? ` nº ${D.recibo}` : ''} não indica compensação e nenhuma PER/DCOMP da competência foi juntada.${anexosForaDaComp.length ? ` PER/DCOMP juntada de outra competência: ${anexosForaDaComp.map(dc => dc.numero).join('; ')}.` : ''}`;
            marca('DARF5', 'NA', 'N/A: sem compensação', ev);
            marca('DARF6', 'NA', 'N/A: sem compensação', ev);
        } else {
            // ----- item 5 -----
            const docDe = (n) => r.dcomps.find(dc => dc.numero === n) || null;
            const faltam = citados.filter(n => !docDe(n));
            const faltamCp = faltam.filter(n => [...compPorDcomp.get(n).keys()].some(ehCp));
            const faltamOutros = faltam.filter(n => !faltamCp.includes(n));
            const deOutroCnpj = anexos.filter(dc => cnpjC && cnpjDcomp(dc) && raiz(cnpjDcomp(dc)) !== raiz(cnpjC));
            const citamOutro = anexos.filter(dc => recibosCitados(dc).some(rc => !reciboOk(rc)));
            const semRecibo = anexos.filter(dc => !dc.recibo);
            const info5 = [
                ...(faltamOutros.length ? [`DComp citada na DCTFWeb e não juntada, só de ${[...new Set(faltamOutros.flatMap(n => [...compPorDcomp.get(n).keys()]))].join('/')} (sem contribuição previdenciária; apenas informação): ${faltamOutros.map(n => `nº ${n}`).join('; ')}.`] : []),
                ...(semRecibo.length ? [`Juntado só o extrato, sem o recibo de entrega: ${semRecibo.map(dc => `nº ${dc.numero}`).join('; ')}.`] : []),
                ...(anexosForaDaComp.length ? [`PER/DCOMP juntada sem relação com a competência: ${anexosForaDaComp.map(dc => `nº ${dc.numero}`).join('; ')}.`] : []),
            ];
            if (compTotalD > 0 && !citados.length) marca('DARF5', 'NAO', `Compensação ${rs(compTotalD)} sem nº da DComp`,
                `A DCTFWeb nº ${D.recibo} indica compensação de ${rs(compTotalD)}, mas os relatórios juntados não trazem o número da DComp. Pedir o Relatório da Declaração Completa (ou o de Créditos) e a PER/DCOMP.`);
            else if (faltamCp.length) marca('DARF5', 'NAO', `DComp ${faltamCp.map(n => `nº ${n}`).join('; ')} não juntada`,
                [`A DCTFWeb nº ${D.recibo} cita a DComp ${faltamCp.map(n => `nº ${n} (${[...compPorDcomp.get(n)].map(([g, v]) => `${g} ${rs(v)}`).join(', ')})`).join('; ')}, que não foi juntada. Pedir o recibo de entrega e o extrato da PER/DCOMP.`, ...info5].join(' '));
            else if (deOutroCnpj.length) marca('DARF5', 'NAO', `DComp ${deOutroCnpj.map(dc => `nº ${dc.numero} do CNPJ ${cnpjTxt(cnpjDcomp(dc))}`).join('; ')}`,
                [`PER/DCOMP de outro CNPJ (contratada: ${cnpjTxt(cnpjC)}). Pedir a PER/DCOMP da contratada.`, ...info5].join(' '));
            else if (citamOutro.length) marca('DARF5', 'NAO', citamOutro.map(dc => `DComp nº ${dc.numero} cita o recibo nº ${recibosCitados(dc).filter(rc => !reciboOk(rc)).join(', ')}`).join('; '),
                [`A DComp deveria citar a DCTFWeb apresentada (nº ${D?.recibo || '?'}) ou a que ela retificou${D?.retificada ? ` (nº ${D.retificada})` : ''}. Pedir a DCTFWeb citada pela DComp ou esclarecimento.`, ...info5].join(' '));
            else {
                const comRec = anexos.filter(dc => recibosCitados(dc).length), semRec = anexos.filter(dc => !recibosCitados(dc).length);
                const recs = [...new Set(comRec.flatMap(recibosCitados))];
                const partes = [];
                if (comRec.length) partes.push(`${comRec.map(dc => `nº ${dc.numero}`).join('; ')}, ${comRec.length > 1 ? 'citam' : 'cita'} o recibo ${recs.map(textoRecibo).join('; ')}`);
                if (semRec.length) partes.push(semRec.map(dc => `nº ${dc.numero}`).join('; '));
                marca('DARF5', 'SIM', `DComp ${partes.join('; ')}`,
                    [`${anexos.length} PER/DCOMP da competência juntada(s), da contratada${cnpjC ? ` (CNPJ ${cnpjTxt(cnpjC)})` : ''}.${semRec.length ? ` Só o recibo de entrega (sem extrato), que não traz o recibo da DCTFWeb: ${semRec.map(dc => `nº ${dc.numero}`).join('; ')}.` : ''}`, ...info5].join(' '));
            }
            // ----- item 6 -----
            const problemas = [], okTxt = [], explica6 = [], pendencias6 = [];
            for (const dc of anexos) {
                const gD = compPorDcomp.get(dc.numero), gC = gruposDcomp(dc);
                const trans = transmissao(dc), venc = vencimentoDcomp(dc), enc = encargosDcomp(dc);
                const totD = gD ? [...gD.values()].reduce((a, b) => a + b, 0) : 0;
                const totC = [...gC.values()].reduce((a, b) => a + b, 0);
                const posterior = !gD ? posteriores.porNumero.get(dc.numero) : null;
                const gRef = posterior ? posterior.grupos : gC;
                const linhaG = [...new Set([...(gD?.keys() || []), ...gRef.keys()])].map(g => ({ grupo: g, dctf: gD?.get(g) ?? null, dcomp: gRef.get(g) ?? null,
                    saldoDctf: posterior?.saldoPorGrupo.get(g) ?? null, confere: posterior ? posterior.sim === 'SIM' ? 'Sim' : posterior.sim === 'NAO' ? 'Não' : '—' : '' }));
                linhasDcomp.push({ dc, linhaG, trans, venc, enc, totD, totC, refletida: !!gD });
                const atrasada = trans && venc && P.dataIsoDctfPrev(trans) > P.dataIsoDctfPrev(venc);
                const encRecibo = !dc.extrato?.debitos.length && totD && totC > totD; // recibo inclui multa e juros
                if (!gD) {
                    if (posterior?.sim === 'SIM') {
                        okTxt.push({ dc, totD: posterior.valor, trans, atrasada });
                        explica6.push(`DComp nº ${dc.numero}: ${rs(posterior.valor)} em ${posterior.linhas.length} débito(s), confrontados com o saldo histórico por código, competência, CNPJ e recibo. Transmitida em ${posterior.trans}; não exige retificar a DCTFWeb apenas para vincular a compensação.`);
                    } else if (posterior?.sim === 'NAO') {
                        problemas.push(`DComp nº ${P.fmtDcompCurtoPrev(dc.numero)}: ${posterior.problemas.join('; ')}`);
                        explica6.push(`DComp nº ${dc.numero}: ${[...posterior.problemas, ...posterior.pendencias].join('; ')}. Não abatida do saldo histórico.`);
                    } else pendencias6.push(`DComp nº ${P.fmtDcompCurtoPrev(dc.numero)}: ${posterior?.pendencias.join('; ') || 'documentos não comparáveis'}`);
                    continue;
                }
                const difs = linhaG.filter(x => (x.dctf ?? 0) !== (x.dcomp ?? 0));
                const reciboComAcrescimos=!dc.extrato?.debitos.length&&dc.recibo?.valoresIncluemEncargos&&difs.length
                    &&linhaG.every(x=>x.dctf!=null&&x.dcomp!=null&&x.dcomp>=x.dctf)&&totC>totD;
                if(reciboComAcrescimos){
                    const obs=`DComp nº ${P.fmtDcompCurtoPrev(dc.numero)}: DCTFWeb ${rs(totD)} de principal e recibo ${rs(totC)} incluindo multa e juros; extrato com principal e acréscimos separados não juntado`;
                    pendencias6.push(obs);explica6.push(obs+'. Os valores não são diretamente comparáveis; a diferença não foi tratada como falta de compensação nem validada por presunção.');
                    const linha=linhasDcomp.at(-1);linha.comparavel=false;linha.motivoComparacao=obs;
                    for(const x of linhaG){x.confere='—';x.comparavel=false;}
                    continue;
                }
                if (difs.length) { problemas.push(`DComp nº ${P.fmtDcompCurtoPrev(dc.numero)}: ${difs.map(x => `${x.grupo} ${rs(x.dctf)} na DCTFWeb × ${rs(x.dcomp)} na DComp`).join('; ')}`); explica6.push(`Valores diferentes entre a DCTFWeb e a DComp nº ${dc.numero}. Pedir esclarecimento ou retificação.`); continue; }
                if (atrasada && !(enc > 0) && !encRecibo) { problemas.push(`DComp nº ${P.fmtDcompCurtoPrev(dc.numero)} transmitida em ${trans}, após o vencimento ${venc}`); explica6.push(`A DComp nº ${dc.numero} foi transmitida depois do vencimento (${venc}) sem multa e juros nos débitos. Pedir esclarecimento.`); continue; }
                okTxt.push({ dc, totD, trans, atrasada });
                explica6.push(`DComp nº ${dc.numero}: ${linhaG.map(x => `${x.grupo} ${rs(x.dctf)}`).join(', ')}, iguais na DCTFWeb e na DComp; transmitida em ${trans || '?'}${venc ? ` (vencimento ${venc})` : ' (vencimento não informado nos documentos)'}${atrasada ? ', depois do vencimento, com multa e juros' : ''}.`);
            }
            const credito = anexos.map(dc => {
                const x = dc.extrato, rc = dc.recibo;
                const partes = [`Crédito da DComp nº ${dc.numero}: ${x?.tipoCredito || rc?.tipoCredito || 'tipo não informado'}`];
                if (x?.saldoCredito !== null && x?.saldoCredito !== undefined) partes.push(`saldo do crédito original após a DComp ${rs(x.saldoCredito)}`);
                if (x?.inicial || rc?.demonstrativo) partes.push(`PER/DCOMP com o demonstrativo do crédito: nº ${x?.inicial || rc?.demonstrativo}`);
                if (/sim/i.test(x?.acaoJudicial || rc?.acaoJudicial || '')) partes.push('ATENÇÃO: crédito oriundo de ação judicial');
                if (/sim/i.test(x?.inconstitucionalidade || '')) partes.push('ATENÇÃO: crédito fundado em inconstitucionalidade de lei');
                if (x?.saldoCredito < 0) partes.push('ATENÇÃO: saldo do crédito negativo');
                return `${partes.join('; ')}.`;
            });
            const homolog = 'A compensação extingue o débito sob condição de homologação pela Receita, em até 5 anos; a CND federal acompanha a situação.';
            const faltaDoc = citados.filter(n => !docDe(n));
            if (problemas.length) marca('DARF6', 'NAO', problemas.join('; '), [...explica6, ...credito, homolog].join(' '));
            else if (pendencias6.length) marca('DARF6', '', `Pendente: ${pendencias6.join('; ')}`, [...explica6, ...pendencias6, ...credito, homolog].join(' '));
            else if (!okTxt.length) marca('DARF6', '', 'PER/DCOMP não juntada', `Sem a PER/DCOMP, os valores compensados não podem ser conferidos.${faltaDoc.length ? ` DComp citada(s): ${faltaDoc.join('; ')}.` : ''}`);
            else {
                const txt = okTxt.length === 1 ? `${rs(okTxt[0].totD)}, transmitida em ${okTxt[0].trans || '?'}`
                    : okTxt.map(o => `${rs(o.totD)} em ${o.trans || '?'} (nº ${P.fmtDcompCurtoPrev(o.dc.numero)})`).join('; ');
                marca('DARF6', 'SIM', txt, [...explica6, ...(faltaDoc.length ? [`Não conferida(s), por não ter(em) sido juntada(s): ${faltaDoc.map(n => `nº ${n}`).join('; ')}.`] : []), ...credito, homolog].join(' '));
            }
        }
        if (comp && D?.pa && D.pa !== comp) avisos.push(`A DCTFWeb lida é da competência ${fmtComp(D.pa)}; a planilha da SEGEST é de ${fmtComp(comp)}.`);
        for (const a of r.avisos || []) avisos.push(a);
        // ----- detalhe para a memória (aba DCTFWeb) -----
        const detalhe = {
            declaracao: D ? { recibo: D.recibo, retificada: D.retificada, retificadora: D.retificadora, dataHora: D.dataHora, cnpj: D.cnpj ? cnpjTxt(D.cnpj) : '', pa: fmtComp(D.pa),
                relatorios: D.relatorios, arquivos: [...new Set(D.fontes.map(f => f.arquivo))].join(', '), assinadoPor: D.assinadoPor, fonteComp } : null,
            outrasVersoes: outras.map(d => ({ recibo: d.recibo, dataHora: d.dataHora, pa: fmtComp(d.pa), retificada: d.retificada })),
            totais: D?.totais || [], totalDebito: D?.totalDebito ?? null, totalSaldo: saldo,
            debitos: debitos.map(x => ({ ...x, deducoes: x.sf + x.sm + x.retencoes, outros: x.exclusao + x.suspensao + x.parcelamento + x.pagamentos,
                fecha: (x.exclusao + x.suspensao + x.parcelamento + x.compensacao + x.sf + x.sm + x.retencoes + x.pagamentos + x.saldo) === x.original ? 'Sim' : 'Não' })),
            resumoCreditos: D?.resumoCreditos || {},
            darfs: darfs.map(x => ({ numero: x.numero, pa: fmtComp(x.pa), vencimento: x.vencimento, recibo: x.recibo || '—', reciboConfere: x.recibo ? (reciboOk(x.recibo) ? 'Sim' : 'Não') : '—',
                valor: x.valor, pagoEm: x.comprovante?.data || '', valorPago: x.comprovante?.valor ?? null, vinculo: x.vinculo || '',
                situacao: x.pago ? 'Pago' : x.cobertoPorCompensacaoPosterior ? 'Débitos cobertos por PER/DCOMP posterior conferida' : x.substituido ? 'Sem comprovante (substituído por compensação)' : x.comprovante ? 'Comprovante não aceito' : 'Sem comprovante',
                itens: x.itens.map(it => `${it.codigo} ${rs(it.total)}`).join('; '), arquivo: [...new Set(x.fontes.map(f => `${f.arquivo}, pág. ${f.pagina}`))].join('; ') })),
            comprovantesSoltos: comprovantesSoltos.map(c => ({ valor: c.valor, data: c.data, arquivo: `${c.fonte?.arquivo || ''}, pág. ${c.fonte?.pagina || '?'}` })),
            compensacaoTotal: compTotalD, compensacaoPosterior: compPosterior, valorPago, saldoResidual,
            compensacoesPosteriores: [...posteriores.porNumero.values()].map(a => ({ numero: a.numero, sim: a.sim, valor: a.valor,
                transmissao: a.trans, problemas: a.problemas, pendencias: a.pendencias, debitos: a.linhas })),
            dcomps: [...anexos, ...citados.filter(n => !r.dcomps.some(dc => dc.numero === n)).map(n => ({ numero: n, ausente: true }))].map(dc => {
                if (dc.ausente) return { numero: dc.numero, juntada: 'Não juntada', grupos: [...compPorDcomp.get(dc.numero)].map(([g, v]) => ({ grupo: g, dctf: v, dcomp: null })), situacao: 'Citada na DCTFWeb e não juntada' };
                const l = linhasDcomp.find(x => x.dc === dc) || { linhaG: [], trans: transmissao(dc), venc: vencimentoDcomp(dc) };
                return { numero: dc.numero, juntada: dc.recibo && dc.extrato ? 'Recibo e extrato' : dc.recibo ? 'Só o recibo' : 'Só o extrato',
                    cnpj: cnpjDcomp(dc) ? cnpjTxt(cnpjDcomp(dc)) : '', transmissao: l.trans, vencimento: l.venc, citaRecibo: recibosCitados(dc).join(', ') || '—',
                    tipoCredito: dc.extrato?.tipoCredito || dc.recibo?.tipoCredito || '', saldoCredito: dc.extrato?.saldoCredito ?? null,
                    demonstrativo: dc.extrato?.inicial || dc.recibo?.demonstrativo || '', acaoJudicial: dc.extrato?.acaoJudicial || dc.recibo?.acaoJudicial || '',
                    grupos: l.linhaG, comparavel:l.comparavel!==false,motivoComparacao:l.motivoComparacao||'', comparacaoPorSaldo: posteriores.porNumero.has(dc.numero), conferidoSemVinculacao: posteriores.porNumero.get(dc.numero)?.sim === 'SIM',
                    refletida: compPorDcomp.has(dc.numero) ? 'Sim' : 'Não', arquivo: [...new Set(dc.fontes.map(f => f.arquivo))].join('; ') };
            }),
            fechamento,
        };
        return { checklist: ck, avisos, informacoes, detalhe, resumo: { recibo: D?.recibo || '', retificadora: D?.retificadora, saldo, darfs: darfs.length, pagos: pagos.length, dcomps: anexos.length, compensacao: compTotalD + compPosterior, compensacaoVinculada: compTotalD, compensacaoPosterior: compPosterior, saldoResidual } };
    };

    P.legivelOcrPrev = (t) => new Set((String(t || '').match(/\b(?:FGTS|GUIA|CAIXA|PAGAMENTO|PAGO|EMPREGADOR|EMPREGADO|TRABALHADOR|RESCIS\w*|CONTRATO|NOME|DATA|VALOR|TOTAL|CPF|CNPJ|SALDO|DEP[OÓ]SITO|COMPROVANTE|EMPRESA|ADMISS\w*|SAL[AÁ]RIO|AVISO|F[EÉ]RIAS|TERMO|QUITA\w*|CATEGORIA|COMPET[EÊ]NCIA|VENCIMENTO|BANCO|AG[EÊ]NCIA|CONTA)\b/gi) || []).map(x => x.toUpperCase())).size >= 4;
    P.pontuarOcrPrev = (t) => (/EXTRATO MENSAL|FOLHA ANAL[IÍ]TICA|S-?5001|FGTS Digital|Colaborador/i.test(t) ? 20 : 0)
        + Math.min(20, (t.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) || []).length * 5)
        + Math.min(15, (t.match(/\d+,\d{2}/g) || []).length) + (P.legivelOcrPrev(t) ? 12 : 0);
    P.ocrConfiavelPrev = (t) => P.pontuarOcrPrev(String(t || '')) >= 25 || P.legivelOcrPrev(t);
    // v2.5.26: confiança média do Tesseract (0 a 100); página lida de lado ou de cabeça para baixo fica bem abaixo de 50.
    P.ocrConfiantePrev = (r) => !!r && r.conf >= 70 && String(r.texto || '').replace(/\s/g, '').length >= 20;
    // Entre duas leituras da mesma página em orientações diferentes: diferença grande de confiança decide; senão, a
    // pontuação (CPF, valores, palavras conhecidas); empate, a confiança. Antes, no empate ganhava o texto mais
    // comprido, e uma leitura de lado (lixo) vencia a certa em página com pouco texto (recibo da DCTFWeb).
    P.ocrMelhorPrev = (a, b) => {
        if (!b) return true;
        if (a.conf >= b.conf + 25) return true;
        if (b.conf >= a.conf + 25) return false;
        const sa = P.pontuarOcrPrev(a.texto), sb = P.pontuarOcrPrev(b.texto);
        return sa !== sb ? sa > sb : a.conf > b.conf + 5;
    };
    // ---------- v2.5.26: linhas de tabela fora da imagem antes do OCR ----------
    // Bordas de tabela viram caracteres no OCR ("Número do Recibo/5000…", "1646-01 |CP…") e, nas tabelas largas
    // (relatório de débitos da DCTFWeb), embaralham as colunas. Apaga só traços longos e finos: horizontais com pelo
    // menos 4% da largura e verticais com 3% da altura, de até ~2 pt de espessura. Faixas escuras (fundo de
    // cabeçalho), letras, logotipos e carimbos ficam como estão.
    P.semLinhasDadosPrev = (px, w, h) => {
        const n = w * h; if (!n || px.length < n * 4) return 0;
        const minH = Math.max(60, Math.round(w * 0.04)), minV = Math.max(60, Math.round(h * 0.03));
        const maxEsp = Math.max(4, Math.round(Math.min(w, h) / 300));
        const esc = new Uint8Array(n);
        for (let i = 0, j = 0; i < n; i++, j += 4) {
            if (px[j + 3] < 128) continue; // transparente = branco
            if (px[j] * 299 + px[j + 1] * 587 + px[j + 2] * 114 < 200000) esc[i] = 1;
        }
        const hor = new Uint8Array(n), ver = new Uint8Array(n);
        for (let y = 0; y < h; y++) { // traços horizontais longos
            const b = y * w;
            for (let x = 0; x < w;) {
                if (!esc[b + x]) { x++; continue; }
                const x0 = x; while (x < w && esc[b + x]) x++;
                if (x - x0 >= minH) hor.fill(1, b + x0, b + x);
            }
        }
        for (let x = 0; x < w; x++) { // traços verticais longos
            for (let y = 0; y < h;) {
                if (!esc[y * w + x]) { y++; continue; }
                const y0 = y; while (y < h && esc[y * w + x]) y++;
                if (y - y0 >= minV) for (let k = y0; k < y; k++) ver[k * w + x] = 1;
            }
        }
        for (let x = 0; x < w; x++) { // mais grosso que uma linha é faixa (fundo escuro), não borda
            for (let y = 0; y < h;) {
                if (!hor[y * w + x]) { y++; continue; }
                const y0 = y; while (y < h && hor[y * w + x]) y++;
                if (y - y0 > maxEsp) for (let k = y0; k < y; k++) hor[k * w + x] = 0;
            }
        }
        for (let y = 0; y < h; y++) {
            const b = y * w;
            for (let x = 0; x < w;) {
                if (!ver[b + x]) { x++; continue; }
                const x0 = x; while (x < w && ver[b + x]) x++;
                if (x - x0 > maxEsp) ver.fill(0, b + x0, b + x);
            }
        }
        let apagados = 0; // apaga a linha e 1 pixel em volta (a borda cinza do antisserrilhado)
        for (let y = 0; y < h; y++) {
            const b = y * w;
            for (let x = 0; x < w; x++) {
                const i = b + x;
                if (!(hor[i] || ver[i] || (x > 0 && (hor[i - 1] || ver[i - 1])) || (x < w - 1 && (hor[i + 1] || ver[i + 1]))
                    || (y > 0 && (hor[i - w] || ver[i - w])) || (y < h - 1 && (hor[i + w] || ver[i + w])))) continue;
                const j = i * 4;
                if (px[j] !== 255 || px[j + 1] !== 255 || px[j + 2] !== 255) { px[j] = px[j + 1] = px[j + 2] = 255; apagados++; }
                px[j + 3] = 255;
            }
        }
        return apagados;
    };
    P.semLinhasCanvasPrev = (canvas) => {
        const ctx = canvas.getContext('2d');
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const n = P.semLinhasDadosPrev(img.data, canvas.width, canvas.height);
        if (n) ctx.putImageData(img, 0, 0);
        return n;
    };

return P;
}
const CVPrev = criarMotorLeituraCV();

    // O motor mensal é reaproveitado apenas como leitor. Ano isolado é apuração anual do 13º.
    const cvPaMensal = CVPrev.paDctfPrev;
    CVPrev.paDctfPrev = s => {
        const t = String(s || '').trim();
        const m = t.match(/^(20\d{2})$/) || t.match(/(?:Per[ií]odo (?:de )?[Aa]pura[cç][aã]o)\s*:?\s*(20\d{2})(?![\d/])/i);
        return m ? `${m[1]}-13` : cvPaMensal(s);
    };
    // A dispensa mensal de PIS/COFINS do outro módulo não é regra deste módulo de resgate.
    CVPrev.DCTF_DISPENSA_PIS_COFINS = false;
    const cvDarfPaginaAnterior=CVPrev.lerDarfPaginaPrev;
    CVPrev.lerDarfPaginaPrev=(texto)=>{
        const r=cvDarfPaginaAnterior(texto);if(!r)return r;
        const t=String(texto||''),ano=t.match(/^\s*(20\d{2})\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}\.\d{2}\.\d{5}\.\d{7}-\d/m)?.[1]
            ||t.match(/\bPA\s*:\s*(20\d{2})(?![\d/-])/i)?.[1];
        if(!r.pa&&ano&&/13[º°]?\s*sal[aá]rio/i.test(t)){r.pa=ano+'-13';r.criterioPeriodo='Ano de apuração expresso no próprio DARF e descrição de 13º salário.';}
        r.recibo ||= t.match(/N[º°o]?\s*Recibo Declara[cç][aã]o\s*:\s*(\d{10,20})/i)?.[1]||'';
        return r;
    };

    /* Núcleo compartilhado: documentos, leitura, OCR, rastreabilidade e módulos. */
    const CV = {
        versaoDiagnostico: 'CV-DIAG-1', versaoLeitura: 'cv4-por-fundo-claro-v2',
        versaoRevisaoOcr: 'cv-revisao-campos-v1',
        modulos: new Map(), documentos: [], contexto: '', resultado: null, parar: false,
        workers: [], regras: [], revisoes: {}, eventos: [], ocupado: false, selecao: null, previa: null,
        limiteLeitores: Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)),
    };
    const cvDig = v => String(v ?? '').replace(/\D/g, '');
    const cvCpf = v => { const d = cvDig(v); return d.length && d.length <= 11 && Number(d) ? d.padStart(11, '0') : ''; };
    const cvFmtCpf = v => cvCpf(v).replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    const cvNum = '(?:\\d{1,3}(?:\\.\\d{3})+|\\d+),\\d{2}';
    function cvCent(v) {
        if (v === '' || v === null || v === undefined) return null;
        if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) : null;
        const s = String(v).trim().replace(/R\s*\$/g, '').replace(/\s/g, '');
        if (!/^-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}$/.test(s)) return null;
        return Math.round(Number(s.replace(/\./g, '').replace(',', '.')) * 100);
    }
    const cvRs = v => v == null ? '—' : (v / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cvVals = s => [...String(s || '').matchAll(new RegExp('-?' + cvNum, 'g'))].map(m => cvCent(m[0]));
    const cvFonte = (d, p, extra = {}) => ({ documento: d.id, origem: d.local ? 'local' : 'PROAD', numero: d.doc.numero,
        arquivo: d.doc.descricao, pagina: p?.numero ?? null, metodo: p?.metodo || 'planilha', ...extra });
    const cvFonteTxt = f => !f ? '' : `${f.origem === 'local' ? f.arquivo : 'doc. ' + f.numero}${f.aba ? ', aba ' + f.aba : ''}${f.celula ? ', ' + f.celula : ''}${f.pagina ? ', pág. ' + f.pagina : ''}`;
    const cvJSON = x => JSON.stringify(x, (k, v) => v instanceof Map ? Object.fromEntries(v) : v instanceof Set ? [...v] : v instanceof Uint8Array ? undefined : v, 2);
    const cvEq = (a, b) => a != null && b != null && a === b;
    const cvUnique = a => [...new Set(a)];
    function cvCnpjDocumento(v) {
        let d=cvDig(v);if(d.length===15&&d.startsWith('0'))d=d.slice(1);
        if(d.length!==14||/^(\d)\1+$/.test(d))return '';
        const dv=(n,pesos)=>{const s=pesos.reduce((s,p,i)=>s+Number(n[i])*p,0),r=s%11;return r<2?0:11-r;};
        return dv(d,[5,4,3,2,9,8,7,6,5,4,3,2])===Number(d[12])&&dv(d,[6,5,4,3,2,9,8,7,6,5,4,3,2])===Number(d[13])?d:'';
    }
    const cvComprovanteAnterior=CVPrev.lerComprovantePrev;
    CVPrev.lerComprovantePrev=(texto,pagina)=>{
        const cp=cvComprovanteAnterior(texto,pagina);if(!cp)return cp;
        // Comprovante Bradesco traz CNPJ com um zero de preenchimento à esquerda.
        // Só normaliza quando o CNPJ resultante passa pelos dois dígitos verificadores.
        if(/BRADESCO NET EMPRESA/i.test(texto)&&/Comprovante de Transa[cç][aã]o Banc[aá]ria/i.test(texto)){
            const pag=texto.match(/Empresa\s*:\s*([^\n]+?)\s*\|\s*CNPJ\s*:\s*([\d./-]+)/i);
            const rec=texto.match(/Dados de quem[\s\S]{0,40}?Nome\s*:\s*([^\n]+)\s*\nCNPJ\/CPF\s*:\s*([\d./-]+)/i);
            cp.pagador ||= cvCnpjDocumento(pag?.[2]);cp.pagadorNome ||= pag?.[1]?.trim()||'';
            cp.recebedor ||= cvCnpjDocumento(rec?.[2]);cp.recebedorNome ||= rec?.[1]?.trim()||'';
            cp.transacao ||= texto.match(/N[°ºo]\s*de controle\s*:\s*([\d.]+)/i)?.[1]||'';
            cp.layout='Bradesco transação bancária';
            cp.normalizacoes=['Zero de preenchimento do CNPJ removido somente após validar os dígitos verificadores.'];
        }
        return cp;
    };
    function cvLerCreditoRealTime(texto,indicePagina) {
        const t=String(texto||'').replace(/Pagam\s+ento/gi,'Pagamento').replace(/Em\s+presa/gi,'Empresa').replace(/N[uú]m\s+ero/gi,'Número');
        if(!/Banco Bradesco/i.test(t)||!/Cr[ée]dito em Conta Real Time/i.test(t)||!/Comprovante de Pagamento/i.test(t))return null;
        const empresa=t.match(/Empresa\s*:\s*([^\n]+?)\s*\|\s*CNPJ\s*:\s*([\d./-]+)/i),pag=t.match(/Pagador\s*:\s*([^\n]+?)\s*\|\s*CNPJ\s*:\s*([\d./-]+)/i),rec=t.match(/Favorecido\s*:\s*([^\n]+?)\s+CNPJ\s*:\s*([\d./-]+)/i);
        const pagador=cvCnpjDocumento(pag?.[2]||''),recebedor=cvCnpjDocumento(rec?.[2]||''),cnpjEmpresa=cvCnpjDocumento(empresa?.[2]||'');
        if(recebedor!=='00360305000104'||!/^CAIXAECONOMICAFEDERAL/.test(CVPrev.nome(rec?.[1]||'').replace(/\s/g,'')))return null;
        const data=t.match(/Pagamento\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]||'',dataIso=cvData(data);
        const valor=cvCent(t.match(new RegExp('\\bValor\\s*:\\s*R\\$\\s*('+cvNum+')(?![\\d.,])','i'))?.[1]);
        const transacao=t.match(/Autentica[cç][aã]o banc[aá]ria\s*:\s*(E\d{8}(20\d{2})(\d{2})(\d{2})[A-Z0-9]{10,25})\b/i);
        if(!pagador||!recebedor||cnpjEmpresa&&cnpjEmpresa!==pagador||!dataIso||valor==null||!transacao||dataIso!==`${transacao[2]}-${transacao[3]}-${transacao[4]}`)return null;
        const cancelado=/cancelad[oa]|estornad[oa]|n[aã]o (?:realizad[oa]|efetuad[oa])/i.test(t),agendado=/agendad[oa]|agendamento|pendente de autoriza[cç][aã]o/i.test(t);
        return {valor,data,vencimento:'',pagador,recebedor,recebedorNome:rec[1].trim(),pagadorNome:pag[1].trim(),identificador:'',qrCode:'',transacao:transacao[1],
            efetivado:!cancelado&&!agendado&&/A transa[cç][aã]o acim\s*a foi realizada/i.test(t),cancelado,agendado,indicePagina,layout:'Bradesco Crédito em Conta Real Time',
            criterioData:'Data do Pagamento validada pela data do identificador bancário; data de impressão não utilizada.'};
    }
    const cvComprovanteAntesRealTime=CVPrev.lerComprovantePrev;
    CVPrev.lerComprovantePrev=(texto,indicePagina)=>cvComprovanteAntesRealTime(texto,indicePagina)||cvLerCreditoRealTime(texto,indicePagina);
    function cvLog(acao, detalhe) { CV.eventos.push({ em: new Date().toISOString(), acao, detalhe }); }
    function cvRegistrar(modulo) {
        if (!modulo.id || typeof modulo.analisar !== 'function') throw new Error('Módulo sem identificador ou analisador.');
        CV.modulos.set(modulo.id, modulo);
    }
    function cvData(s) {
        if (typeof s === 'number') { const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(s) * 86400000); return d.toISOString().slice(0, 10); }
        if (ehData(s)) return `${s.getFullYear()}-${dois(s.getMonth() + 1)}-${dois(s.getDate())}`;
        const m = String(s || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (!m) return /^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? String(s) : '';
        const x = `${m[3]}-${m[2]}-${m[1]}`; const d = new Date(x + 'T12:00:00Z');
        return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === x ? x : '';
    }
    function cvAvos(inicio, fim, ano) {
        if (!inicio || !ano) return null;
        const a = cvData(inicio), b = fim ? cvData(fim) : `${ano}-12-31`;
        if (!a || !b || b < a) return null;
        let n = 0;
        for (let m = 0; m < 12; m++) {
            const i = new Date(Date.UTC(ano, m, 1)), f = new Date(Date.UTC(ano, m + 1, 0));
            const de = Math.max(+i, +new Date(a + 'T00:00:00Z')), ate = Math.min(+f, +new Date(b + 'T00:00:00Z'));
            if (ate >= de && Math.floor((ate - de) / 86400000) + 1 >= 15) n++;
        }
        return n;
    }
    async function cvHash(bytes) {
        if (!globalThis.crypto?.subtle) return '';
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
    }
    function cvCache(hash) {
        const c = hash ? lerJson('cv_leitura_' + hash, null) : null;
        // v0.7.7: usar conta como recente. O cache descarta primeiro o que está há mais tempo sem uso, e não o que foi
        // gravado há mais tempo; assim a leitura grande de uma folha digitalizada não sai por causa de amostras pequenas.
        if (c && !CV.cacheTocado?.has(hash)) {
            (CV.cacheTocado ||= new Set()).add(hash);
            try { const idx = lerJson('cv_leitura_indice', []), i = idx.findIndex(x => x.hash === hash); if (i >= 0 && i < idx.length - 1) { const [x] = idx.splice(i, 1); idx.push({ ...x, em: Date.now() }); gravarJson('cv_leitura_indice', idx); } } catch (_) { /* segue sem tocar */ }
        }
        return c;
    }
    function cvGuardarCache(d) {
        if (!d.hash || !d.paginas.some(p => p.metodo === 'ocr' && !p.erro)) return;
        const pags = Object.fromEntries(d.paginas.filter(p => p.metodo === 'ocr' && !p.erro && p.confianca >= 65).map(p => [p.numero, p]));
        if (!Object.keys(pags).length) return;
        const anterior = cvCache(d.hash);
        const paginas = { ...(anterior?.versao === CV.versaoLeitura ? anterior.paginas : {}), ...pags };
        gravarJson('cv_leitura_' + d.hash, { versao: CV.versaoLeitura, paginas });
        let idx = lerJson('cv_leitura_indice', []).filter(x => x.hash !== d.hash);
        idx.push({ hash: d.hash, tamanho: cvJSON(paginas).length, em: Date.now() });
        while (idx.length > 1 && (idx.length > 400 || idx.reduce((s, x) => s + x.tamanho, 0) > 8000000)) {
            const x = idx.shift(); try { GM_setValue('cv_leitura_' + x.hash, null); } catch (_) { /* sem cache */ }
        }
        gravarJson('cv_leitura_indice', idx);
    }
    // Cada espera de PDF/OCR tem prazo e observa Interromper/troca de processo.
    // Encerrar um worker pode deixar novas mensagens sem resposta no Tesseract.
    // Por isso um leitor descartado nunca recebe comandos de restauração.
    const cvOcrDescartados = new WeakSet();
    function cvDescartarOcr(worker) {
        if (!worker || cvOcrDescartados.has(worker)) return;
        cvOcrDescartados.add(worker);
        const i = CV.workers.indexOf(worker); if (i >= 0) CV.workers[i] = null;
        try { Promise.resolve(worker.terminate()).catch(() => {}); } catch (_) { /* já encerrado */ }
    }
    async function cvEtapaLeitura(operacao, ms, mensagem, aoInterromper) {
        const ciclo = CV.ciclo || 0; cvValidarCiclo(ciclo);
        let timer, vigia;
        try {
            const resultado = await Promise.race([
                Promise.resolve().then(operacao),
                new Promise((_, rejeitar) => {
                    const falhar = erro => {
                        try { aoInterromper?.(); } catch (_) { /* rejeita mesmo se a limpeza falhar */ }
                        rejeitar(erro);
                    };
                    timer = setTimeout(() => falhar(new Error(mensagem)), ms);
                    vigia = setInterval(() => {
                        if (CV.parar || ciclo !== (CV.ciclo || 0)) falhar(new ErroInterrompido());
                    }, 200);
                }),
            ]);
            if (CV.parar || ciclo !== (CV.ciclo || 0)) {
                try { aoInterromper?.(); } catch (_) {}
                throw new ErroInterrompido();
            }
            return resultado;
        } finally { clearTimeout(timer); clearInterval(vigia); }
    }
    async function cvConfigurarOcr(worker, parametros) {
        if (cvOcrDescartados.has(worker)) throw new Error('O leitor OCR foi encerrado; a próxima página usará um novo leitor.');
        try {
            return await cvEtapaLeitura(() => worker.setParameters(parametros), 15000,
                'A configuração do leitor OCR não respondeu em 15 s.', () => cvDescartarOcr(worker));
        } catch (e) { cvDescartarOcr(worker); throw e; }
    }
    async function cvRestaurarOcr(worker, parametros) {
        if (!worker || cvOcrDescartados.has(worker) || CV.parar) return;
        try { await cvConfigurarOcr(worker, parametros); } catch (_) { /* o próximo uso recria o leitor */ }
    }
    async function cvWorker(i) {
        if (typeof Tesseract === 'undefined') throw new Error('Tesseract não carregou. Reinstale o script com o @require do OCR.');
        if (CV.workers[i] && !cvOcrDescartados.has(CV.workers[i])) return CV.workers[i];
        CV.iniciandoWorkers ||= [];
        if (CV.iniciandoWorkers[i]) return CV.iniciandoWorkers[i];
        const inicio = (async () => {
            let cancelado = false, criado = null;
            const criacao = Promise.resolve().then(() => Tesseract.createWorker('por'));
            // Um worker que termina de iniciar depois do prazo também é descartado.
            criacao.then(w => { criado = w; if (cancelado) cvDescartarOcr(w); }, () => {});
            const w = await cvEtapaLeitura(() => criacao, 60000,
                'O leitor OCR não iniciou em 60 s. Confira a conexão e tente novamente.', () => { cancelado = true; if (criado) cvDescartarOcr(criado); });
            try {
                await cvConfigurarOcr(w, { tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
                CV.workers[i] = w; return w;
            } catch (e) { cvDescartarOcr(w); throw e; }
        })();
        CV.iniciandoWorkers[i] = inicio;
        try { return await inicio; }
        finally { if (CV.iniciandoWorkers[i] === inicio) CV.iniciandoWorkers[i] = null; }
    }
    async function cvComPrazo(promessa, ms, mensagem, aoExpirar) {
        let timer;
        try { return await Promise.race([promessa, new Promise((_, rejeitar) => { timer = setTimeout(() => { try { aoExpirar?.(); } catch (_) {} rejeitar(new Error(mensagem)); }, ms); })]); }
        finally { clearTimeout(timer); }
    }
    async function cvReconhecerSeguro(worker, canvas, ms = 45000) {
        if (cvOcrDescartados.has(worker)) throw new Error('O leitor OCR foi encerrado; a próxima página usará um novo leitor.');
        try {
            return await cvEtapaLeitura(() => worker.recognize(canvas), ms,
                'A leitura OCR desta página excedeu o limite de tempo.', () => cvDescartarOcr(worker));
        } catch (e) { cvDescartarOcr(worker); throw e; }
    }
    async function cvRenderizarPagina(page, opcoes) {
        let tarefa;
        return cvEtapaLeitura(() => { tarefa = page.render(opcoes); return tarefa.promise; }, 45000,
            'A preparação da imagem da página não respondeu em 45 s.', () => tarefa?.cancel?.());
    }
    async function cvEncerrarPdf(tarefa) {
        if (!tarefa) return;
        try { await cvComPrazo(Promise.resolve().then(() => tarefa.destroy()), 5000, 'Encerramento do PDF excedeu 5 s.'); }
        catch (_) { /* a limpeza não impede o relatório nem apaga as leituras */ }
    }
    async function cvPdfPronto(tarefa) {
        return cvEtapaLeitura(() => tarefa.promise, 45000,
            'A abertura do PDF não respondeu em 45 s.', () => { void cvEncerrarPdf(tarefa); });
    }
    async function cvPaginaPdf(pdf, numero) {
        return cvEtapaLeitura(() => pdf.getPage(numero), 45000,
            `A abertura da página ${numero} do PDF não respondeu em 45 s.`);
    }
    function cvRotulosSemConteudo(texto) {
        if (CVPrev.rotulosSemValorPrev(texto)) return true;
        const t=String(texto||'');
        // Comprovante misto: rótulos e rodapé são texto, campos em negrito são imagem/fonte sem mapa.
        const banco=/SISPAG|Dados da conta (?:debitada|creditada)|BANCO DO BRASIL|PAG SALARIO|Comprovante de Transfer[eê]ncia/i.test(t);
        const vazios=(t.match(/^\s*(?:Nome(?: da empresa)?|Valor|Informa[cç][oõ]es fornecidas pelo(?: pagador)?)\s*:\s*$/gim)||[]).length;
        const valor=/\bValor\s*:\s*(?:R\s*\$\s*)?\d[\d.]*,\d{2}(?!\d)/i.test(t);
        return banco && vazios>=2 && !valor;
    }
    function cvClarearCanvas(canvas, limiar=155) {
        const ctx=canvas.getContext('2d'),img=ctx.getImageData(0,0,canvas.width,canvas.height),px=img.data;
        for(let i=0;i<px.length;i+=4){const v=0.299*px[i]+0.587*px[i+1]+0.114*px[i+2]<limiar?0:255;px[i]=px[i+1]=px[i+2]=v;px[i+3]=255;}
        ctx.putImageData(img,0,0);
    }
    /* PDF com texto em fonte de códigos deslocados (ex.: S-5001 da Rio Minas: "4IVòSHS" = "Período"):
     * o texto existe, só está codificado. Cada fonte com caracteres de controle no texto ganha o
     * deslocamento que torna o texto legível; assim a página é lida sem OCR, com os valores exatos. */
    const CV_ACENTOS_DESLOCADOS = { 'ò': 'í', 'ì': 'ç', 'é': 'ã', 'ç': 'á', 'ü': 'ú', 'ï': 'ê', 'æ': 'à', '«': 'fi', 'ö': 'ó', 'ú': 'õ', 'ê': 'é', 'è': 'â', 'ô': 'ô' };
    // Fonte dos extratos PER/DCOMP: os glifos ASCII estão 29 posições antes das letras reais.
    const CV_ACENTOS_FONTE29 = { '«':'é', '¥':'ã', '£':'á', '¯':'í', 'μ':'ó', '©':'ç', '¼':'ú', '\u0089':'Ç', '\u0085':'Ã', '\u008f':'Í', '\u0083':'Á', '\u008b':'É', '\u009a':'Õ', '\u0099':'º', '\u0094':'º' };
    function cvDecodificarFonte(s,k) {
        const mapa=k===29?CV_ACENTOS_FONTE29:CV_ACENTOS_DESLOCADOS;
        return [...s].map(c=>{
            const n=c.charCodeAt(0);
            if(n===32)return c; // espaços já inseridos pelo PDF.js não são glifos da fonte codificada
            if(n>=0x80)return mapa[c]||c;
            const d=String.fromCharCode(n+k);
            return k===29&&/[\u008f\u0099]/.test(d)?'º':d;
        }).join('');
    }
    function cvDeslocamentoFonte(strs) {
        const t = strs.join(' '); if (!t.length) return 0;
        const controle = [...t].filter(c => { const n = c.charCodeAt(0); return n < 32 && n !== 10 && n !== 9; }).length;
        if (controle / t.length < 0.05) return 0;
        // Palavras completas e identificadores distinguem a fonte correta de uma sequência que apenas tem letras.
        const ancoras=s=>new Set(normalizar(s).match(/\b(?:receita|federal|brasil|cnpj|cpf|principal|total|dctfweb|patronal|segurados|terceiros|anual|periodicidade|periodo|apuracao|contribuicao|nome|base|valor|tipo|classificacao)\b/g)||[]).size;
        const original=ancoras(t);let melhorForte={k:0,pontos:original};
        for(let k=1;k<=64;k++){
            const d=cvDecodificarFonte(t,k),pontos=ancoras(d);
            if(pontos>=3&&pontos>=original+3&&pontos>melhorForte.pontos)melhorForte={k,pontos};
        }
        if(melhorForte.k)return melhorForte.k;
        let melhor = { k: 0, nota: -1 };
        for (let k = 1; k <= 64; k++) {
            const d = [...t].map(c => { const n = c.charCodeAt(0); return n < 0x80 ? String.fromCharCode(n + k) : c; }).join('');
            const nota = (d.match(/[A-Za-z0-9 .,:\/()\-ºª%]/g) || []).length / d.length + (d.match(/Per[iíò]odo|CPF|Base|Valor|Contribui|Nome|Classifica|Apura|Tipo|Total/gi) || []).length * 0.05;
            if (nota > melhor.nota) melhor = { k, nota };
        }
        return melhor.nota > 0.9 ? melhor.k : 0;
    }
    function cvRepararFontesDeslocadas(items) {
        const porFonte = new Map();
        for (const it of items || []) if (it.str) { if (!porFonte.has(it.fontName)) porFonte.set(it.fontName, []); porFonte.get(it.fontName).push(it); }
        const reparadas = [];
        for (const [fonte, its] of porFonte) {
            const k = cvDeslocamentoFonte(its.map(i => i.str)); if (!k) continue;
            for (const it of its) if(!/^[ \t\r\n]+$/.test(it.str)) it.str = cvDecodificarFonte(it.str,k);
            reparadas.push({ fonte, deslocamento: k, itens: its.length });
        }
        return reparadas;
    }
    // Fonte sem mapa Unicode: recupera somente as cifras originais, sem usar valores da folha,
    // do pedido ou da SGCV. Um mapa é aceito apenas se for o ÚNICO que valida os dois dígitos
    // verificadores de todos os CPFs da amostra (pelo menos oito CPFs distintos).
    // Texto e OCR originais permanecem no diagnóstico; não se completam campos por estimativa.
    function cvNumerosFontePdf(items) {
        const posCpf=[0,1,2,4,5,6,8,9,10,12,13],fontes=new Map(),resultados=[];
        for(const it of items||[])if(it.str&&it.height!==0&&it.transform){
            if(!fontes.has(it.fontName))fontes.set(it.fontName,[]);fontes.get(it.fontName).push(it);
        }
        for(const [fonte,its]of fontes){
            const linhas=[];
            for(const it of [...its].sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4])){
                let l=linhas.at(-1);if(!l||Math.abs(l.y-it.transform[5])>2.5){l={y:it.transform[5],itens:[]};linhas.push(l);}l.itens.push(it);
            }
            const brutas=linhas.map(l=>l.itens.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join('')),grupos=new Map();
            for(const s of brutas)for(let n=0;n<=s.length-14;n++){
                const t=s.slice(n,n+14);if(t[3]!==t[7]||t[3]===t[11])continue;
                const ds=posCpf.map(i=>t[i]);if(ds.includes(t[3])||ds.includes(t[11])||ds.some(c=>/\s/.test(c)))continue;
                const k=JSON.stringify([t[3],t[11]]);if(!grupos.has(k))grupos.set(k,new Set());grupos.get(k).add(t);
            }
            const candidatos=[...grupos].map(([k,ts])=>({separadores:JSON.parse(k),tokens:[...ts],chars:[...new Set([...ts].flatMap(t=>posCpf.map(i=>t[i])))]}))
                .filter(g=>g.tokens.length>=8&&g.chars.length===10&&!g.chars.every(c=>/^[0-9]$/.test(c)))
                .sort((a,b)=>b.tokens.length-a.tokens.length).slice(0,3);
            for(const g of candidatos){
                const freq=new Map(g.chars.map(c=>[c,0]));for(const t of g.tokens)for(const i of posCpf)freq.set(t[i],freq.get(t[i])+1);
                const chars=g.chars.sort((a,b)=>freq.get(b)-freq.get(a)),tokens=g.tokens.map(t=>posCpf.map(i=>chars.indexOf(t[i])));
                const mapa=new Int8Array(10).fill(-1),solucoes=[],requisitos=tokens.map(t=>Math.max(...t));
                const valido=t=>{
                    if(t.every(i=>i===t[0]))return false;
                    let s=0;for(let i=0;i<9;i++)s+=mapa[t[i]]*(10-i);let v=(s*10)%11;if(v===10)v=0;if(v!==mapa[t[9]])return false;
                    s=0;for(let i=0;i<10;i++)s+=mapa[t[i]]*(11-i);v=(s*10)%11;if(v===10)v=0;return v===mapa[t[10]];
                };
                const buscar=(nivel,usados)=>{
                    if(solucoes.length>1)return;if(nivel===10){solucoes.push([...mapa]);return;}
                    for(let v=0;v<10;v++)if(!(usados&(1<<v))){
                        mapa[nivel]=v;let ok=true;for(let i=0;i<tokens.length;i++)if(requisitos[i]===nivel&&!valido(tokens[i])){ok=false;break;}
                        if(ok)buscar(nivel+1,usados|(1<<v));
                    }mapa[nivel]=-1;
                };
                buscar(0,0);if(solucoes.length!==1)continue;
                const dic=Object.fromEntries(chars.map((c,i)=>[c,String(solucoes[0][i])]));dic[g.separadores[0]]='.';dic[g.separadores[1]]='-';
                const tem=c=>Object.prototype.hasOwnProperty.call(dic,c),decodificar=s=>[...s].map(c=>tem(c)?dic[c]:c).join('');
                const decimais=new Map(),espacos=new Map();
                for(const s of brutas){
                    if(!g.tokens.some(t=>s.includes(t)))continue;const c=s.at(-3);
                    if(chars.includes(s.at(-1))&&chars.includes(s.at(-2))&&!tem(c))decimais.set(c,(decimais.get(c)||0)+1);
                    for(const m of s.matchAll(/(.)\1{3,}/g))if(!tem(m[1]))espacos.set(m[1],(espacos.get(m[1])||0)+1);
                }
                const unicoLider=m=>{const a=[...m].sort((a,b)=>b[1]-a[1]);return a[0]?.[1]>=5&&(!a[1]||a[0][1]>a[1][1])?a[0][0]:null;};
                const decimal=unicoLider(decimais);if(decimal==null)continue;dic[decimal]=',';
                const espaco=unicoLider(espacos);if(espaco==null||tem(espaco))continue;dic[espaco]=' ';
                const asteriscos=new Map();
                for(const s of brutas){const m=decodificar(s).match(/(?:11|21)(.)\s+\d[\d.]*,\d{2}$/);if(m&&!tem(m[1]))asteriscos.set(m[1],(asteriscos.get(m[1])||0)+1);}
                const asterisco=unicoLider(asteriscos);if(asterisco==null)continue;dic[asterisco]='*';
                const texto=brutas.map(decodificar).join('\n');
                if((texto.match(/(?:11|21)\*\s+\d[\d.]*,\d{2}/g)||[]).length<8)continue;
                resultados.push({fonte,cpfsValidados:g.tokens.length,mapa:dic,texto});break;
            }
        }
        return resultados.length?{versao:'cv-numeros-fonte-v1',criterio:'Mapa numérico único validado pelos dois dígitos verificadores de todos os CPFs; separadores e tipos 11/21 confirmados na própria fonte.',fontes:resultados,texto:resultados.map(r=>r.texto).join('\n')}:null;
    }
    function cvPixelsEmBranco(dados) {
        if(!dados?.length||dados.length%4)return false;
        for(let i=0;i<dados.length;i+=4)if(dados[i]!==255||dados[i+1]!==255||dados[i+2]!==255||dados[i+3]!==255)return false;
        return true;
    }
    function cvCoberturaFgtsOcr(texto) {
        if(!/Detalhe da Guia Emitida/i.test(texto||''))return {esperadas:0,legiveis:0};
        const cpfs=[...String(texto).matchAll(/\d{3}[.,][\d \t]{3,6}[.,][\d \t]{3,6}-\d{2}/g)].filter(m=>CVPrev.cpfValidoPrev(cvDig(m[0])));
        const p=[texto];p.ocr=[0];let linhas=[];try{linhas=CVPrev.lerFgts(p).linhas;}catch(_){}
        const legiveis=linhas.filter(l=>CVPrev.cpfValidoPrev(l.cpf)&&(!(l.categoria==='101'&&/^Mensal$/i.test(l.tipo))||Math.abs(Math.round(l.base*0.08)-l.fgts)<=1)).length;
        return {esperadas:cpfs.length,legiveis};
    }
    function cvReverTabelaFgts(p) { const c=cvCoberturaFgtsOcr(p?.texto||'');return !p?.revisaoTabelaFgts&&c.esperadas>c.legiveis; }
    function cvConsensoFgtsOcr(leituras) {
        const grupos=new Map();
        for(const leitura of leituras||[]){
            const confianca=Number(leitura.confianca??leitura.conf);if(!Number.isFinite(confianca)||confianca<65||![3,4,6].includes(Number(leitura.psm)))continue;
            const pags=[leitura.texto||''];pags.ocr=[0];let registros=[];
            try{registros=CVPrev.lerFgts(pags).linhas;}catch(_){continue;}
            const vistos=new Set();
            for(const r of registros){
                if(!CVPrev.cpfValidoPrev(r.cpf)||r.categoria!=='101'||!/^Mensal$/i.test(r.tipo)||!Number.isSafeInteger(r.base)||!Number.isSafeInteger(r.fgts)||r.base<0||r.fgts<0||Math.abs(Math.round(r.base*0.08)-r.fgts)>1)continue;
                const identidade=JSON.stringify([r.guia,r.comp,r.cpf,normalizar(r.nome),r.categoria,r.tipo]),valor=JSON.stringify([r.base,r.fgts]),chave=identidade+'|'+valor;
                if(vistos.has(chave))continue;vistos.add(chave);
                if(!grupos.has(identidade))grupos.set(identidade,new Map());const valores=grupos.get(identidade);
                if(!valores.has(valor))valores.set(valor,{registro:r,psms:new Set(),estabs:new Set(),tomadores:new Set()});
                const c=valores.get(valor);c.psms.add(Number(leitura.psm));if(r.estab)c.estabs.add(r.estab);if(r.tomador)c.tomadores.add(r.tomador);
            }
        }
        const confirmados=[];
        for(const valores of grupos.values()){
            // Duas alternativas que concordam não apagam um terceiro valor legível conflitante.
            if(valores.size!==1)continue;const c=[...valores.values()][0];if(c.psms.size<2||c.estabs.size>1||c.tomadores.size>1)continue;
            confirmados.push({...c.registro,estab:[...c.estabs][0]||'',tomador:[...c.tomadores][0]||'',total:null,viaOcr:true,leituraParcial:true,psmsConfirmacao:[...c.psms],criterioLeitura:'CPF válido, nome, competência, base e FGTS principal iguais em dois modos OCR; FGTS principal confere com 8% da base. Total e encargos acessórios permanecem separados.'});
        }
        return confirmados;
    }
    function cvFgtsPrincipalOcrInseguro(l) {
        return !!l.viaOcr&&l.categoria==='101'&&/^Mensal$/i.test(l.tipo)&&(!Number.isSafeInteger(l.base)||!Number.isSafeInteger(l.fgts)||Math.abs(Math.round(l.base*0.08)-l.fgts)>1);
    }
    function cvLeiturasFgtsOcr(p) {
        const leituras=[...(p.consensoTabelaFgtsOcr?.leituras||[])],anterior=p.textoAntesRecuperacao;
        // Na 0.7.24, a leitura anterior à recuperação usava o PSM 6 e não guardava esse campo.
        if(anterior?.texto&&p.tentativas?.some(t=>t.escala===2.5&&t.angulo===(anterior.rotacao||0)))leituras.push({...anterior,psm:anterior.psm||6});
        return leituras;
    }
    function cvAplicarCamposFgtsOcr(fg,docs) {
        const revisoes=[];
        for(const d of docs)for(const p of d.paginas||[]){
            if(p.metodo!=='ocr'||p.consensoTabelaFgtsOcr?.versao!=='cv-fgts-campos-v1')continue;
            for(const registro of cvConsensoFgtsOcr(cvLeiturasFgtsOcr(p))){
                if(!fg.guias.has(registro.guia))continue;
                const existentes=fg.linhas.filter(l=>l.guia===registro.guia&&l.comp===registro.comp&&l.cpf===registro.cpf&&l.tipo===registro.tipo&&l.categoria===registro.categoria&&normalizar(l.nome)===normalizar(registro.nome));
                const contextoConflitante=existentes.some(l=>l.estab&&registro.estab&&l.estab!==registro.estab||l.tomador&&registro.tomador&&l.tomador!==registro.tomador);
                if(contextoConflitante||new Set(existentes.map(l=>JSON.stringify([l.base,l.fgts]))).size>1)continue;
                if(!existentes.length){fg.linhas.push({...registro,fontes:[cvFonte(d,p)]});fg.guias.get(registro.guia).competencias.add(registro.comp);revisoes.push({cpf:registro.cpf,guia:registro.guia,comp:registro.comp,baseAnterior:null,fgtsAnterior:null,base:registro.base,fgts:registro.fgts,psms:registro.psmsConfirmacao,fonte:cvFonte(d,p)});continue;}
                for(const l of existentes){
                    // Só troca uma leitura OCR que não fecha o principal; uma linha digital ou
                    // uma diferença numericamente consistente continua disponível para confronto.
                    if(!cvFgtsPrincipalOcrInseguro(l)||!l.fontes?.length||!l.fontes.every(f=>f.metodo==='ocr'))continue;
                    const revisao={cpf:l.cpf,guia:l.guia,comp:l.comp,baseAnterior:l.base,fgtsAnterior:l.fgts,base:registro.base,fgts:registro.fgts,psms:registro.psmsConfirmacao,fonte:cvFonte(d,p)};
                    Object.assign(l,{base:registro.base,fgts:registro.fgts,revisaoPrincipalOcr:revisao,criterioLeitura:registro.criterioLeitura});revisoes.push(revisao);
                }
            }
        }
        return revisoes;
    }
    function cvCapacidadeOcr(fila, navegador = navigator, memoria = performance.memory) {
        const nucleos = navegador.hardwareConcurrency || 2;
        const ram = navegador.deviceMemory;
        const porMemoria = !ram ? 3 : ram <= 2 ? 1 : ram <= 4 ? 2 : 4;
        const pressao = memoria?.jsHeapSizeLimit && memoria.usedJSHeapSize / memoria.jsHeapSizeLimit > 0.72;
        return Math.max(1, Math.min(fila, CV.limiteLeitores, nucleos - 1, pressao ? 1 : porMemoria));
    }

    function cvContrasteCpu(imagem) {
        const {width:w,height:h,data:px}=imagem;
        const cinza=new Uint8Array(w*h);
        for(let j=0;j<cinza.length;j++) {
            const i=j*4;
            cinza[j]=Math.round(px[i]*0.299 + px[i+1]*0.587 + px[i+2]*0.114);
        }
        for(let y=0;y<h;y++){
            const linha=y*w, acima=Math.max(0,y-8)*w, abaixo=Math.min(h-1,y+8)*w;
            for(let x=0;x<w;x++){
                const j=linha+x,v=cinza[j];
                const fundo=(cinza[linha+Math.max(0,x-8)]+cinza[linha+Math.min(w-1,x+8)]+cinza[acima+x]+cinza[abaixo+x])/4;
                px[j*4]=px[j*4+1]=px[j*4+2]=Math.max(0,Math.min(255,v+1.4*(v-fundo)));
            }
        }
        return {pixels:imagem,filtro:'CPU'};
    }

    // Filtro de contraste local no WebGL. Em caso de perda do contexto usa a imagem original.
    function cvImagemContraste(original, angulo) {
        const lado = angulo % 180 !== 0, c = document.createElement('canvas');
        const escala = Math.min(1, 2300 / Math.max(original.width, original.height));
        c.width = Math.max(1, Math.round((lado ? original.height : original.width) * escala));
        c.height = Math.max(1, Math.round((lado ? original.width : original.height) * escala));
        const ctx = c.getContext('2d', {willReadFrequently:true});
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(angulo * Math.PI / 180);
        ctx.scale(escala, escala);
        ctx.drawImage(original, -original.width / 2, -original.height / 2);
        const imagem = () => ctx.getImageData(0, 0, c.width, c.height);
        const g = document.createElement('canvas');
        g.width = c.width; g.height = c.height;
        let gl;
        try {
            gl = g.getContext('webgl2', {alpha:false, antialias:false, depth:false, failIfMajorPerformanceCaveat:true});
            if (!gl) return cvContrasteCpu(imagem());
            const prog = gl.createProgram();
            const fontes = [
                [gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'],
                [gl.FRAGMENT_SHADER, `#version 300 es
                    precision highp float;
                    uniform sampler2D img;
                    out vec4 color;
                    float luz(ivec2 p) { return dot(texelFetch(img,clamp(p,ivec2(0),textureSize(img,0)-1),0).rgb,vec3(.299,.587,.114)); }
                    void main() { ivec2 p=ivec2(gl_FragCoord.xy); float v=luz(p);
                        float media=(luz(p+ivec2(8,0))+luz(p-ivec2(8,0))+luz(p+ivec2(0,8))+luz(p-ivec2(0,8)))*.25;
                        float contraste=clamp(v+(v-media)*1.4,0.,1.);color=vec4(vec3(contraste),1.); }`]
            ];
            for (const [tipo, texto] of fontes) {
                const shader = gl.createShader(tipo);
                gl.shaderSource(shader, texto); gl.compileShader(shader); gl.attachShader(prog, shader);
            }
            gl.linkProgram(prog);
            if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Filtro indisponível');
            gl.useProgram(prog);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            const pixels = ctx.createImageData(c.width,c.height);
            // A primeira linha enviada da imagem também é a primeira linha de readPixels.
            gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels.data.buffer));
            if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('Filtro interrompido');
            return {pixels, filtro:'WebGL2'};
        } catch (_) { return cvContrasteCpu(imagem()); }
        finally { gl?.getExtension('WEBGL_lose_context')?.loseContext(); c.width=c.height=g.width=g.height=0; }
    }

    let cvUrlMotorComplementar;
    async function cvSegundaLeitura(original, angulo, principal) {
        if (!cvUrlMotorComplementar) {
            const codigo = GM_getResourceText('CV_OCRAD');
            if (!codigo) throw new Error('Recurso OCRAD indisponível');
            cvUrlMotorComplementar = URL.createObjectURL(new Blob([codigo,
                '\nself.fetch=self.XMLHttpRequest=self.importScripts=()=>{throw Error("OCR local")};onmessage=e=>{postMessage(OCRAD(e.data));};'], {type:'application/javascript'}));
        }
        const {pixels, filtro} = cvImagemContraste(original, angulo);
        const worker = new Worker(cvUrlMotorComplementar);
        try {
            const texto = await cvEtapaLeitura(() => new Promise((resolve,reject) => {
                worker.onmessage = e => resolve(e.data);
                worker.onerror = () => reject(new Error('Falha no OCRAD'));
                worker.postMessage(pixels,[pixels.data.buffer]);
            }), 12000, 'OCRAD excedeu 12 s', () => worker.terminate());
            const ids = cvRIds(principal), outros = cvRIds(texto);
            const valores = new Set(cvRValores(principal,true));
            return {motor:'OCRAD', filtro, texto, cpfsCoincidentes:ids.filter(x=>outros.includes(x)),
                valoresCoincidentes:[...new Set(cvRValores(texto,true))].filter(v=>valores.has(v))};
        } finally { worker.terminate(); }
    }

    function cvPrecisaSegundaLeitura(p) {
        return CV.eventoAtivo==='rescisao' && !CV.parar && !p.paginaVazia && ((!p.segundaLeitura?.motor && (p.confianca < 75 || cvRAlvoTRCT(p.texto || ''))) || (cvRAlvoTRCT(p.texto||'') && (p.revisaoTrctV088?.leituras?.length||0)<2));
    }
    async function cvRReverImagem(page,p) {
        const original=document.createElement('canvas');
        try {
            const base=page.getViewport({scale:1});
            const escala=Math.min(2.5,2300/Math.max(base.width,base.height));
            const vp=page.getViewport({scale:escala});
            original.width=Math.ceil(vp.width);original.height=Math.ceil(vp.height);
            await cvRenderizarPagina(page,{canvasContext:original.getContext('2d'),viewport:vp,intent:'print'});
            p.segundaLeitura=await cvSegundaLeitura(original,p.rotacaoOcr||0,p.texto);
        } catch(e) {
            if(e instanceof ErroInterrompido)throw e;
            p.segundaLeitura={erro:e.message};
        } finally {original.width=original.height=0;}
    }
    async function cvRRevisarTabelaTRCT(page,p,obterWorker){
        const rev=p.revisaoTrctV088={versao:1,leituras:[]};const canvas=document.createElement('canvas');let worker;
        try{const vp=page.getViewport({scale:4,rotation:((page.rotate||0)+(p.rotacaoOcr||0))%360});canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
            await cvRenderizarPagina(page,{canvasContext:canvas.getContext('2d'),viewport:vp,intent:'print'});
            worker=await obterWorker();cvClarearCanvas(canvas);CVPrev.semLinhasCanvasPrev(canvas);
            for(const psm of [4,6]){if(CV.parar)throw new ErroInterrompido();await cvConfigurarOcr(worker,{tessedit_pageseg_mode:String(psm),preserve_interword_spaces:'1'});const a=(await cvReconhecerSeguro(worker,canvas,45000)).data||{};rev.leituras.push({psm,texto:a.text||'',confianca:Number(a.confidence)||0});}
        }catch(e){if(e instanceof ErroInterrompido)throw e;rev.erro=e.message;}
        finally{canvas.width=canvas.height=0;if(worker)await cvRestaurarOcr(worker,{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});}
    }
    function cvRConsensoTRCT(d,p,x){
        const leituras=(p.revisaoTrctV088?.leituras||[]).filter(a=>a.confianca>=65).map(a=>cvRTRCT(d,{...p,texto:a.texto})).filter(a=>a?.cpf&&CVPrev.cpfValidoPrev(a.cpf));
        if(!x||!x.cpf||leituras.length!==2||!leituras.every(a=>a.cpf===x.cpf))return x;
        x.revisaoTabela={confirmados:[],divergentes:[]};
        for(const k of ['feriasVencidas','feriasProporcionais','terco','decimo','decimoExercicio','decimoAviso','feriasAviso','bruto','deducoes','liquido','remuneracaoMesAnterior']){
            const a=leituras[0][k],b=leituras[1][k];if(!Number.isInteger(a)||a!==b)continue;
            if(x[k]!=null&&x[k]!==a){x.conflitos.push(k+': revisão OCR diverge da leitura original');x.revisaoTabela.divergentes.push({campo:k,original:x[k],alternativas:a});x[k]=null;continue;}
            if(!x.conflitos.some(c=>c.startsWith(k+':'))){x[k]=a;x.revisaoTabela.confirmados.push(k);}
        }
        x.fecha=[x.bruto,x.deducoes,x.liquido].every(Number.isInteger)?x.bruto-x.deducoes===x.liquido:null;return x;
    }
    async function cvOcr(page, worker, meta) {
        const vp=page.getViewport({scale:2.5}),original=document.createElement('canvas');
        original.width=Math.ceil(vp.width);original.height=Math.ceil(vp.height);
        const tentativas=[];let melhor=null;
        const reconhecer=async(canvas,detalhe)=>{
            const r=(await cvReconhecerSeguro(worker,canvas)).data||{};
            const lido={texto:r.text||'',conf:Number(r.confidence)||0,escala:detalhe.escala};
            tentativas.push({...detalhe,confianca:lido.conf,caracteres:lido.texto.length});
            if(CVPrev.ocrMelhorPrev(lido,melhor)){melhor=lido;meta.rotacaoOcr=detalhe.angulo;meta.binarizada=!!detalhe.binarizada;}
            return lido;
        };
        try {
            await cvRenderizarPagina(page,{canvasContext:original.getContext('2d'),viewport:vp,intent:'print'});
            if(cvPixelsEmBranco(original.getContext('2d').getImageData(0,0,original.width,original.height).data)){
                meta.paginaVazia=true;meta.metodo='pagina_em_branco';meta.confianca=100;meta.tentativas=[];meta.motivoOcr='Página renderizada integralmente branca, sem conteúdo a reconhecer';return '';
            }
            if(typeof worker==='function')worker=await worker();
            // Retira o fundo cinza antes do OCR; apagar retângulos como se fossem linhas destruía nomes e totais.
            const claro=document.createElement('canvas');claro.width=original.width;claro.height=original.height;
            try {
                claro.getContext('2d').drawImage(original,0,0);cvClarearCanvas(claro);
                for(const angulo of [0,90,270,180]){
                    if(CV.parar)throw new ErroInterrompido();
                    let canvas=claro;
                    if(angulo){canvas=document.createElement('canvas');const lateral=angulo%180!==0;canvas.width=lateral?claro.height:claro.width;canvas.height=lateral?claro.width:claro.height;
                        const ctx=canvas.getContext('2d');ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angulo*Math.PI/180);ctx.drawImage(claro,-claro.width/2,-claro.height/2);}
                    try{await reconhecer(canvas,{angulo,binarizada:true,escala:2.5});}
                    finally{if(canvas!==claro)canvas.width=canvas.height=0;}
                    if(CVPrev.ocrConfiavelPrev(melhor.texto)||CVPrev.ocrConfiantePrev(melhor))break;
                }
                // Uma alternativa na orientação já reconhecida, só quando a leitura inicial está fraca.
                if((melhor?.conf||0)<70&&!CV.parar){
                    const angulo=meta.rotacaoOcr||0,lateral=angulo%180!==0,c=document.createElement('canvas');
                    c.width=lateral?original.height:original.width;c.height=lateral?original.width:original.height;
                    try{const ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.rotate(angulo*Math.PI/180);ctx.drawImage(original,-original.width/2,-original.height/2);await reconhecer(c,{angulo,binarizada:false,escala:2.5});}
                    finally{c.width=c.height=0;}
                }
            } finally {claro.width=claro.height=0;}
            // Tabelas bancárias: as bordas confundem a orientação. Uma leitura da
            // imagem maior, retirando só traços longos e finos, recupera as linhas.
            const coberturaFgts=cvCoberturaFgtsOcr(melhor?.texto||''),reverFgts=coberturaFgts.esperadas>coberturaFgts.legiveis;
            if(((melhor?.conf||0)<70||reverFgts)&&!CV.parar){
                const angulo=meta.rotacaoOcr||0,vp4=page.getViewport({scale:4,rotation:((page.rotate||0)+angulo)%360}),c=document.createElement('canvas');c.width=Math.ceil(vp4.width);c.height=Math.ceil(vp4.height);
                const anterior={texto:melhor?.texto||'',confianca:melhor?.conf||0,rotacao:meta.rotacaoOcr||0,psm:6};
                const melhorAntes=melhor;
                try{
                    await cvRenderizarPagina(page,{canvasContext:c.getContext('2d'),viewport:vp4,intent:'print'});
                    if(reverFgts)cvClarearCanvas(c);
                    const removidos=CVPrev.semLinhasCanvasPrev(c);
                    await cvConfigurarOcr(worker,{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
                    const v=await reconhecer(c,{angulo,binarizada:false,escala:4,linhasRemovidas:removidos});
                    if(reverFgts){
                        const nova=cvCoberturaFgtsOcr(v.texto);meta.revisaoTabelaFgts='cv-gfd-orientada-v1';meta.coberturaTabelaFgts={anterior:coberturaFgts,nova};
                        if(v.conf>=65&&nova.legiveis>coberturaFgts.legiveis)melhor=v;
                        else if(nova.legiveis<coberturaFgts.legiveis)melhor=melhorAntes;
                        const escolhido=melhor,coberturaEscolhida=cvCoberturaFgtsOcr(escolhido.texto);
                        if(coberturaEscolhida.legiveis<coberturaEscolhida.esperadas){
                            const vp3=page.getViewport({scale:3,rotation:((page.rotate||0)+angulo)%360});c.width=Math.ceil(vp3.width);c.height=Math.ceil(vp3.height);
                            await cvRenderizarPagina(page,{canvasContext:c.getContext('2d'),viewport:vp3,intent:'print'});cvClarearCanvas(c);
                            const alternativa=await reconhecer(c,{angulo,binarizada:true,escala:3}),cobertura3=cvCoberturaFgtsOcr(alternativa.texto);
                            if(alternativa.conf>=65&&cobertura3.legiveis>coberturaEscolhida.legiveis){melhor=alternativa;meta.textoAntesRecuperacao=anterior;}
                            else melhor=escolhido;
                            meta.coberturaTabelaFgts.escala3=cobertura3;
                        }
                        if(cvCoberturaFgtsOcr(melhor.texto).legiveis<Math.max(coberturaFgts.esperadas,nova.esperadas)&&!CV.parar){
                            const textoEscolhido=melhor;
                            const vp3=page.getViewport({scale:3,rotation:((page.rotate||0)+angulo)%360});c.width=Math.ceil(vp3.width);c.height=Math.ceil(vp3.height);
                            await cvRenderizarPagina(page,{canvasContext:c.getContext('2d'),viewport:vp3,intent:'print'});cvClarearCanvas(c);
                            const leituras=[];
                            for(const psm of [4,3]){
                                if(CV.parar)throw new ErroInterrompido();
                                await cvConfigurarOcr(worker,{tessedit_pageseg_mode:String(psm),preserve_interword_spaces:'1'});
                                const leitura=await reconhecer(c,{angulo,binarizada:true,escala:3,psm});
                                leituras.push({psm,texto:leitura.texto,confianca:leitura.conf,escala:3});
                            }
                            meta.consensoTabelaFgtsOcr={versao:'cv-fgts-campos-v1',leituras};
                            // As alternativas confirmam campos; o texto principal não é substituído por elas.
                            melhor=textoEscolhido;
                        }
                    }
                    if(melhor===v){meta.textoAntesRecuperacao=anterior;meta.linhasRemovidas=removidos;}
                    meta.rotacaoOcr=angulo;
                }catch(e){if(e instanceof ErroInterrompido)throw e;meta.erroRecuperacao=e.message;}
                finally{c.width=c.height=0;if(reverFgts)await cvRestaurarOcr(worker,{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'}); }
            }
            if(cvReverRelatorioInss({texto:melhor?.texto})&&!CV.parar)await cvOcrRelatorioInss(page,worker,meta);
            meta.tentativas=tentativas;meta.confianca=Math.round(melhor?.conf||0);meta.escalaOcr=melhor?.escala||2.5;
            return CVPrev.normalizarOcrPrev(melhor?.texto||'');
        } finally {original.width=original.height=0;}
    }
    // A divergência dispara uma nova leitura da imagem. Valores da GFD/folha nunca
    // são passados ao OCR como resposta esperada, nem substituem um valor lido.
    // O texto anterior continua intacto; uma confirmação por campo guarda as duas
    // leituras, a identidade e o valor original. As outras linhas da página não mudam.
    function cvValorRevisaoOcr(p, cpf, origem, campo, original) {
        const rev = p?.revisaoOcr;
        if (rev?.versao !== CV.versaoRevisaoOcr) return original;
        const c = rev.campos?.find(c => c.cpf === cpf && c.origem === origem && c.campo === campo && c.valorAnterior === original);
        if (!c || c.status !== 'confirmado' || !Number.isSafeInteger(c.valor) || c.valor < 0 || c.leituras?.length !== 2) return original;
        if (new Set(c.leituras.map(l => l.psm)).size !== 2 || !c.leituras.every(l => l.valor === c.valor && l.confianca >= 65)) return original;
        return c.valor;
    }
    function cvAlvosRevisaoOcr(resultado, documentos, forcar = false) {
        const grupos = new Map();
        const adicionar = (l, fonte, origem, campo, valor) => {
            const d = documentos.find(d => d.id === fonte?.documento && d.incluir && cvClasse(d) !== 'referencia' && cvClasse(d) !== 'ignorar');
            const p = d?.paginas.find(p => p.numero === fonte.pagina);
            if (!p || p.metodo !== 'ocr' || p.erro || !Number.isSafeInteger(valor)) return;
            const chave = `${l.cpf}|${origem}|${campo}`;
            const anterior = p.revisaoOcr?.versao === CV.versaoRevisaoOcr ? p.revisaoOcr : null;
            if (!forcar && !anterior?.erro && anterior?.alvos?.includes(chave) && anterior.leituras?.length>=3 && anterior.porLinha) return;
            const id = `${d.id}|${p.numero}`;
            if (!grupos.has(id)) grupos.set(id, { d, p, alvos: [] });
            const g = grupos.get(id);
            if (g.alvos.some(a => a.chave === chave)) return;
            const confirmado = anterior?.campos?.find(c => c.cpf === l.cpf && c.origem === origem && c.campo === campo && c.status === 'confirmado');
            g.alvos.push({ chave, cpf: l.cpf, nome: l.nome, origem, campo,
                valorAnterior: confirmado?.valorAnterior ?? valor, prioridade: origem === 'pagamento' ? l.pagamento?.prioridade : null });
        };
        for (const l of resultado?.linhas || []) {
            // Bases que fecham e depósito divergente: rever somente o depósito da folha.
            if (l.fgOk === false && l.folha?.basesConferem && cvEq(l.folha.baseFgtsCalculada, l.fgts?.base))
                adicionar(l, l.folha.fonte, 'folha', 'fgts', l.folha.fgts);
            // Com o líquido reconstruído, rever a linha do comprovante selecionado.
            if (l.liquidoOk === false && l.folha?.basesConferem && l.pagamento)
                adicionar(l, l.pagamento.fonte, 'pagamento', 'valor', l.pagamento.valor);
            for(const suspeito of l.pagamentosSuspeitos||[])adicionar({...l,pagamento:suspeito},suspeito.fonte,'pagamento','valor',suspeito.valor);
            // v0.7.6: valor de comprovante ilegível (dígito trocado pelo OCR): releitura dirigida da página.
            for(const x of l.pagamentosEncontrados||[])if(x.valorIlegivel)adicionar({...l,pagamento:x},x.fonte,'pagamento','valor',x.valor);
        }
        // Limita o trabalho adicional por rodada. Páginas ainda não revistas têm prioridade.
        // v0.7.6: comprovantes com valor ilegível são páginas curtas; entram todos na mesma rodada (até 24 páginas).
        const comPagamento=[...grupos.values()].filter(g=>g.alvos.some(a=>a.origem==='pagamento')).length;
        return [...grupos.values()].sort((a,b) => Number(!!a.p.revisaoOcr) - Number(!!b.p.revisaoOcr)).slice(0, Math.min(24, Math.max(8, comPagamento)));
    }
    function cvAvaliarRevisaoOcr(grupo, leituras, resultado) {
        const { d, p } = grupo;
        const folhas = resultado.linhas.map(l => l.folha).filter(Boolean);
        const ler = (alvo, leitura) => {
            if (leitura.erro || leitura.confianca < 65) return null;
            const pagina = { ...p, texto: leitura.texto, revisaoOcr: undefined, erro: '' };
            const copia = { ...d, paginas: d.paginas.map(x => x.numero === p.numero ? pagina : x) };
            copia.texto = copia.paginas.map(x => x.texto).join('\n');
            let candidatos;
            if (alvo.origem === 'folha') {
                candidatos = cvFolha(copia, resultado.contexto).registros.filter(r => r.cpf === alvo.cpf && r.fonte.pagina === p.numero
                    && r.cnpj === resultado.contexto.cnpj && r.ano === resultado.contexto.ano && !r.erroLeitura);
            } else {
                candidatos = cvPagamentoEmpregado({ ...copia, paginas: [pagina] }, folhas,resultado.contexto).filter(r => r.cpf === alvo.cpf && r.prioridade === alvo.prioridade && !r.suspeitaOcr);
            }
            if (candidatos.length !== 1 || CVPrev.nome(candidatos[0].nome).replace(/\s/g,'') !== CVPrev.nome(alvo.nome).replace(/\s/g,'')) return null;
            const valor = candidatos[0][alvo.campo];
            return Number.isSafeInteger(valor) && valor >= 0 ? valor : null;
        };
        return grupo.alvos.map(a => {
            const valores = leituras.map(l => {
                const original=ler(a,l),recorte=original==null?l.recortes?.find(r=>r.cpf===a.cpf&&r.confianca>=65&&r.texto&&!r.erro):null;
                const leitura=recorte?{...l,...recorte}:l;
                return { psm:l.psm,confianca:leitura.confianca,valor:original??ler(a,leitura),...(recorte?{recorte:recorte.caixa}:{}) };
            });
            const grupos=new Map();for(const l of valores)if(l.valor!=null&&l.confianca>=65){if(!grupos.has(l.valor))grupos.set(l.valor,[]);grupos.get(l.valor).push(l);}
            const consensos=[...grupos].filter(([,ls])=>new Set(ls.map(l=>l.psm)).size>=2),ok=consensos.length===1;
            const concordantes=ok?consensos[0][1].filter((l,i,ls)=>ls.findIndex(x=>x.psm===l.psm)===i).slice(0,2):valores;
            return { ...a, status: ok ? 'confirmado' : 'sem_consenso', valor: ok ? consensos[0][0] : null, leituras: concordantes };
        });
    }
    async function cvOcrRevisaoPagina(page, worker, rotacao, progresso, alvos=[]) {
        const rotation = ((page.rotate || 0) + (rotacao || 0)) % 360;
        const viewport = page.getViewport({ scale: 4, rotation }), canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        const leituras = [];
        try {
            await cvRenderizarPagina(page,{ canvasContext: canvas.getContext('2d'), viewport, intent: 'print' });
            // Conserva a imagem sem apagar bordas, que podem tocar dígitos em scans.
            for (const psm of ['6','4','3']) {
                if (CV.parar) throw new ErroInterrompido();
                try {
                    progresso?.(`Confirmando números por OCR (${leituras.length + 1}/3)…`);
                    await cvConfigurarOcr(worker,{ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' });
                    const data = (await cvReconhecerSeguro(worker,canvas)).data || {};
                    leituras.push({ psm, escala: 4, rotacao: rotation, texto: CVPrev.normalizarOcrPrev(data.text || ''), confianca: Number(data.confidence) || 0,
                        linhas:(data.lines||[]).map(l=>({texto:l.text||'',caixa:l.bbox,base:l.baseline,palavras:(l.words||[]).map(w=>({texto:w.text,caixa:w.bbox}))})) });
                } catch (e) {
                    if (e instanceof ErroInterrompido) throw e;
                    leituras.push({ psm, escala: 4, rotacao: rotation, texto: '', confianca: 0, erro: e.message });
                }
            }
            // Retornos longos: relê a linha identificada pelo nome completo, sem
            // enviar nenhum valor esperado ao OCR. Guarda também as leituras inteiras.
            const norm=s=>CVPrev.nome(s).replace(/\s/g,'');
            for(const alvo of alvos.filter(a=>a.origem==='pagamento')){
                const nome=norm(alvo.nome);if(nome.length<15)continue;
                const candidatas=leituras.flatMap(l=>(l.linhas||[]).filter(x=>norm(x.texto).includes(nome)&&/Cr[ée]dito|Efetivad/i.test(x.texto)));
                const linha=candidatas[0],b=linha?.caixa;if(!b||!(b.y1>b.y0)||candidatas.some(x=>Math.abs(x.caixa?.y0-b.y0)>Math.max(10,b.y1-b.y0)))continue;
                const base=linha.base,angulo=base&&base.x1>base.x0?Math.atan2(base.y1-base.y0,base.x1-base.x0):0;
                const alturas=(linha.palavras||[]).filter(w=>/^[A-ZÀ-Úa-zà-ú]{3,}$/.test(w.texto)).map(w=>w.caixa.y1-w.caixa.y0-Math.abs(Math.tan(angulo))*(w.caixa.x1-w.caixa.x0)).sort((a,b)=>a-b);
                const fonte=Math.max(12,Math.min(50,Math.ceil(alturas[Math.floor(alturas.length/2)]||b.y1-b.y0)));
                const margem=6,y=Math.max(0,b.y0-margem),h=base?fonte+2*margem:Math.min(canvas.height-y,b.y1-b.y0+2*margem);
                const corte=document.createElement('canvas');corte.width=canvas.width;corte.height=h;
                try{
                    const ctx=corte.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,corte.width,corte.height);
                    if(base){const cos=Math.cos(angulo),sin=Math.sin(angulo),intercepto=base.y0-Math.tan(angulo)*base.x0;ctx.setTransform(cos,-sin,sin,cos,0,fonte+margem-cos*intercepto);ctx.drawImage(canvas,0,0);}
                    else ctx.drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);
                    for(const psm of ['6','4']){
                        if(CV.parar)throw new ErroInterrompido();
                        await cvConfigurarOcr(worker,{tessedit_pageseg_mode:psm,preserve_interword_spaces:'1'});
                        const data=(await cvReconhecerSeguro(worker,corte)).data||{};
                        const destino=leituras.find(l=>l.psm===psm);destino.recortes||=[];
                        destino.recortes.push({cpf:alvo.cpf,texto:CVPrev.normalizarOcrPrev(data.text||''),confianca:Number(data.confidence)||0,caixa:{x:0,y,largura:canvas.width,altura:h,angulo,base}});
                    }
                }catch(e){if(e instanceof ErroInterrompido)throw e;leituras[0].errosRecorte||=[];leituras[0].errosRecorte.push({cpf:alvo.cpf,erro:e.message});}
                finally{corte.width=corte.height=0;}
                // Separa somente o campo monetário na mesma linha identificada.
                // A restrição de caracteres é aplicada à imagem do valor, sem
                // receber o líquido da folha, o pedido ou o resultado SGCV.
                const moeda=(linha.palavras||[]).filter(w=>/^[\d.,]+,\d{2}$/.test(w.texto)).at(-1),vb=moeda?.caixa;
                if(vb&&/\S+\s+Cr[ée]dito\s+(?:ou|cu)\s+D[ée]bito/i.test(linha.texto)){
                    const cx=Math.max(0,vb.x0-5),cy=Math.max(0,vb.y0-5),cw=Math.min(canvas.width-cx,vb.x1-vb.x0+10),ch=Math.min(canvas.height-cy,vb.y1-vb.y0+10);
                    const campo=document.createElement('canvas');campo.width=cw*2;campo.height=ch*2;
                    try{
                        const cctx=campo.getContext('2d');cctx.fillStyle='#fff';cctx.fillRect(0,0,campo.width,campo.height);cctx.drawImage(canvas,cx,cy,cw,ch,0,0,campo.width,campo.height);
                        for(const psm of ['7','13']){
                            await cvConfigurarOcr(worker,{tessedit_pageseg_mode:psm,tessedit_char_whitelist:'0123456789.,',preserve_interword_spaces:'1'});
                            const data=(await cvReconhecerSeguro(worker,campo)).data||{},valor=String(data.text||'').trim();
                            if(!new RegExp('^'+cvNum+'$').test(valor))continue;
                            const texto=linha.texto.replace(/\S+\s+(?=Cr[ée]dito\s+(?:ou|cu)\s+D[ée]bito)/i,valor+' ');
                            leituras.push({psm,escala:8,rotacao:rotation,texto,confianca:Number(data.confidence)||0,cpfCampo:alvo.cpf,textoOriginalLinha:linha.texto,campoMonetario:{x:cx,y:cy,largura:cw,altura:ch,textoLido:valor}});
                        }
                    }catch(e){if(e instanceof ErroInterrompido)throw e;leituras[0].errosRecorte||=[];leituras[0].errosRecorte.push({cpf:alvo.cpf,erro:e.message});}
                    finally{campo.width=campo.height=0;await cvRestaurarOcr(worker,{tessedit_char_whitelist:''});}
                }
            }
            return leituras;
        } finally {
            canvas.width = canvas.height = 0;
            await cvRestaurarOcr(worker,{ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1',tessedit_char_whitelist:'' });
        }
    }
    /* Folha digitalizada que não fecha: o robô relê sozinho só as páginas com trabalhadores que não fecharam,
     * em preto e branco e com mais resolução, várias páginas ao mesmo tempo (um leitor por página).
     * Primeiro a configuração que mais acerta; as outras só para quem continuar sem fechar, dentro de um
     * limite de tempo. Para cada trabalhador fica o trecho da leitura que fecha com as bases e o líquido
     * impressos; quem não fechar em nenhuma continua pendente (nenhum valor é aceito sem fechar). */
    async function cvVarianteOcrFolha(page, p, worker, limiar, psm, escala = 4) {
        const vp = page.getViewport({ scale: escala, rotation: ((page.rotate || 0) + (p.rotacaoOcr || 0)) % 360 }), canvas = document.createElement('canvas');
        canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
        try {
            const ctx = canvas.getContext('2d');
            await cvRenderizarPagina(page,{ canvasContext: ctx, viewport: vp, intent: 'print' });
            if(limiar!=null){
                const img = ctx.getImageData(0, 0, canvas.width, canvas.height), px = img.data;
                for (let i = 0; i < px.length; i += 4) { const y = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2], v = y < limiar ? 0 : 255; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
                ctx.putImageData(img, 0, 0);
            }
            await cvConfigurarOcr(worker,{ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' });
            const r = (await cvReconhecerSeguro(worker,canvas)).data || {};
            return { nome: `${limiar==null?'Imagem original':'preto e branco '+limiar}, escala ${escala}, PSM ${psm}`, texto: CVPrev.normalizarOcrPrev(r.text || ''), confianca: Math.round(Number(r.confidence) || 0) };
        } finally {
            canvas.width = canvas.height = 0;
            await cvRestaurarOcr(worker,{ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
        }
    }
    // Executa as tarefas com até "n" em andamento ao mesmo tempo; cada uma recebe o número do seu leitor.
    async function cvEmParalelo(itens, tarefa, n) {
        const resultados = new Array(itens.length); let proximo = 0;
        const fila = async leitor => { while (proximo < itens.length) { const i = proximo++; if (CV.parar) return; resultados[i] = await tarefa(itens[i], leitor).catch(e => ({ erro: e.message })); } };
        await Promise.all(Array.from({ length: Math.max(1, Math.min(n, itens.length)) }, (_, k) => fila(k)));
        return resultados;
    }
    function cvConsensoSaldoOcr(leituras,cpf) {
        const grupos=new Map();
        for(const l of leituras||[]){
            if(!Number.isFinite(Number(l.confianca))||Number(l.confianca)<65||![3,4,6].includes(Number(l.psm))||!l.texto||l.erro)continue;
            const r=lerSigecOcr(l.texto).get(cvFmtCpf(cpf));
            if(!r||r.naoFecha||![r.r13?.retido,r.r13?.liberado,r.enc?.retido,r.enc?.liberado].every(x=>typeof x==='number'&&Number.isFinite(x)))continue;
            const k=JSON.stringify([r.r13,r.enc]);if(!grupos.has(k))grupos.set(k,{valor:r,leituras:[]});grupos.get(k).leituras.push(l);
        }
        const consensos=[...grupos.values()].filter(g=>new Set(g.leituras.map(l=>Number(l.psm))).size>=2);
        return consensos.length===1?consensos[0]:null;
    }
    function cvBlocosSaldoNaPagina(texto) {
        const cabecalhos=[];
        for(const m of String(texto||'').matchAll(/^([^\n]{3,100}?)\s*\(\s*((?:\d[\s.,-]*){11})\)/gm)){
            const cpf=cvDig(m[2]);if(CVPrev.cpfValidoPrev(cpf))cabecalhos.push({cpf,inicio:m.index});
        }
        return cabecalhos.map((h,i)=>({...h,texto:String(texto).slice(h.inicio,cabecalhos[i+1]?.inicio)}));
    }
    function cvSaldoContinuaNaPaginaSeguinte(p,cpfs) {
        return cvBlocosSaldoNaPagina(p.texto).some(b=>cpfs.includes(b.cpf)&&!/\bTotal\s*Retido\b/i.test(b.texto));
    }
    function cvRecortesSaldo(leituras,largura,altura) {
        for(const l of leituras){
            const cabecalhos=[];
            for(const linha of l.linhas||[]){
                const m=String(linha.texto||'').match(/\(\s*((?:\d[\s.,-]*){11})\)/),b=linha.caixa,cpf=m&&cvDig(m[1]);
                if(cpf&&CVPrev.cpfValidoPrev(cpf)&&b&&b.y1>b.y0)cabecalhos.push({cpf,y:b.y0});
            }
            cabecalhos.sort((a,b)=>a.y-b.y);
            if(!cabecalhos.length)continue;
            return cabecalhos.filter(h=>cabecalhos.filter(x=>x.cpf===h.cpf).length===1).map(h=>{
                const proximo=cabecalhos.find(x=>x.y>h.y+10),y=Math.max(0,h.y-15),fim=proximo?Math.max(y,proximo.y-15):altura;
                return {cpf:h.cpf,x:0,y,largura,altura:Math.max(0,Math.min(altura,fim)-y)};
            }).filter(c=>c.altura>=50);
        }
        return [];
    }
    async function cvImagemSaldo(pdf,p,cpfs) {
        const canvas=document.createElement('canvas'),page=await cvPaginaPdf(pdf,p.numero);
        let segunda=null,base=null;
        try{
            const vp=page.getViewport({scale:4,rotation:((page.rotate||0)+(p.rotacaoOcr||0))%360});
            base=document.createElement('canvas');base.width=Math.ceil(vp.width);base.height=Math.ceil(vp.height);
            await cvRenderizarPagina(page,{canvasContext:base.getContext('2d'),viewport:vp,intent:'print'});
            let extra=0;const paginas=[p.numero];
            if(p.numero<pdf.numPages&&cvSaldoContinuaNaPaginaSeguinte(p,cpfs)){
                segunda=await cvPaginaPdf(pdf,p.numero+1);const v2=segunda.getViewport({scale:4,rotation:(segunda.rotate||0)});
                const img=document.createElement('canvas');img.width=Math.ceil(v2.width);img.height=Math.ceil(v2.height);
                try{
                    await cvRenderizarPagina(segunda,{canvasContext:img.getContext('2d'),viewport:v2,intent:'print'});
                    extra=Math.min(Math.ceil(img.height*.4),img.height);canvas.width=base.width;canvas.height=base.height+extra;
                    const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(base,0,0);
                    c.drawImage(img,0,0,img.width,extra,0,base.height,canvas.width,extra);paginas.push(p.numero+1);
                }finally{img.width=img.height=0;}
            }else{canvas.width=base.width;canvas.height=base.height;canvas.getContext('2d').drawImage(base,0,0);}
            return {canvas,paginas};
        }catch(e){canvas.width=canvas.height=0;throw e;}
        finally{if(base)base.width=base.height=0;try{page.cleanup();segunda?.cleanup();}catch(_){}}
    }
    async function cvLerImagemSaldo(canvas,worker,psm,detalhe) {
        try{
            await cvConfigurarOcr(worker,{tessedit_pageseg_mode:psm,preserve_interword_spaces:'1'});
            const r=(await cvReconhecerSeguro(worker,canvas)).data||{};
            return {...detalhe,psm,confianca:Number(r.confidence)||0,texto:CVPrev.normalizarOcrPrev(r.text||''),
                linhas:(r.lines||[]).map(l=>({texto:l.text||'',caixa:l.bbox}))};
        }finally{await cvRestaurarOcr(worker,{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});}
    }
    function cvRevisaoSaldoConcluida(revisao) {
        if(revisao?.versao!=='cv-saldo-consenso-v1'||revisao.erro)return false;
        const cpfs=cvUnique([...(revisao.cpfs||[]),...(revisao.registros||[]).map(r=>r.cpf)]);
        if(cpfs.length&&cpfs.every(cpf=>cvConsensoSaldoOcr(revisao.leituras,cpf)||cvConsensoSaldoOcr(revisao.registros?.find(r=>r.cpf===cpf)?.leituras,cpf)))return true;
        return revisao.status==='concluida'&&revisao.perfil==='cv-saldo-imagens-v2';
    }
    async function cvRevisarSaldosOcr(resultado,documentos,progresso,forcar=false) {
        const grupos=new Map(),ciclo=CV.ciclo||0;let mudou=false;
        for(const l of resultado?.linhas||[]){
            if(!l.leituraSaldo?.diagnostico?.naoFecha)continue;
            const f=l.leituraSaldo.fonte,d=documentos.find(d=>d.id===f?.documento),p=d?.paginas.find(p=>p.numero===f.pagina);
            if(!p||p.metodo!=='ocr'||!forcar&&cvRevisaoSaldoConcluida(p.revisaoSaldoOcr))continue;
            const k=d.id+'|'+p.numero;if(!grupos.has(k))grupos.set(k,{d,p,cpfs:[]});grupos.get(k).cpfs.push(l.cpf);
        }
        const alvos=[...grupos.values()];let feitas=0;
        for(const {d,p,cpfs} of alvos){
            cvValidarCiclo(ciclo);let tarefa=null,imagem=null;
            const anterior=p.revisaoSaldoOcr?.versao==='cv-saldo-consenso-v1'?p.revisaoSaldoOcr:null,leituras=[...(anterior?.leituras||[])];
            const rev={...anterior,versao:'cv-saldo-consenso-v1',perfil:'cv-saldo-imagens-v2',cpfs:cvUnique([...(anterior?.cpfs||[]),...cpfs]),registros:[...(anterior?.registros||[])],leituras,erro:'',status:'andamento',em:new Date().toISOString()};
            p.revisaoSaldoOcr=rev;
            const faltam=()=>cpfs.filter(cpf=>!cvConsensoSaldoOcr(leituras,cpf));
            const registrar=()=>{for(const cpf of cpfs){const consenso=cvConsensoSaldoOcr(leituras,cpf);if(!consenso)continue;
                const registro={cpf,leituras:consenso.leituras},i=rev.registros.findIndex(r=>r.cpf===cpf);if(i<0)rev.registros.push(registro);else rev.registros[i]=registro;mudou=true;
            }};
            const guardar=l=>{leituras.push(l);registrar();try{cvGuardarCache(d);}catch(_){}};
            const mensagem=etapa=>progresso?.(`Confirmando saldo ${feitas+1}/${alvos.length}: ${cvFonteTxt(cvFonte(d,p))} · ${etapa}…`,{percentual:88+3*feitas/Math.max(1,alvos.length)});
            try{
                await cvGarantirBytes(d);cvValidarCiclo(ciclo);tarefa=pdfjsLib.getDocument({data:new Uint8Array(d.bytes.slice(0))});
                imagem=await cvImagemSaldo(await cvPdfPronto(tarefa),p,cpfs);const worker=await cvWorker(0);
                const mesmasPaginas=l=>JSON.stringify(l.paginas)===JSON.stringify(imagem.paginas);
                const modos=['6','4'].sort((a,b)=>Number(leituras.some(l=>l.psm===a&&l.texto&&!l.erro))-Number(leituras.some(l=>l.psm===b&&l.texto&&!l.erro)));
                for(const psm of modos){
                    cvValidarCiclo(ciclo);if(!faltam().length&&!forcar)break;
                    if(!forcar&&leituras.some(l=>l.perfil==='pagina-continuada'&&l.psm===psm&&mesmasPaginas(l)&&l.texto&&!l.erro))continue;
                    mensagem('imagem original, modo '+psm);
                    guardar(await cvLerImagemSaldo(imagem.canvas,worker,psm,{perfil:'pagina-continuada',paginas:imagem.paginas,escala:4}));
                }
                const recortes=cvRecortesSaldo(leituras.filter(l=>l.perfil==='pagina-continuada'&&mesmasPaginas(l)),imagem.canvas.width,imagem.canvas.height);
                for(const c of recortes.filter(c=>faltam().includes(c.cpf))){
                    for(const [aumento,limiar] of [[1,null],[1.5,null],[1,150]]){
                        if(!faltam().includes(c.cpf))break;
                        const corte=document.createElement('canvas');corte.width=Math.round(c.largura*aumento);corte.height=Math.round(c.altura*aumento);
                        try{
                            const ctx=corte.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,corte.width,corte.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
                            ctx.drawImage(imagem.canvas,c.x,c.y,c.largura,c.altura,0,0,corte.width,corte.height);if(limiar!=null)cvClarearCanvas(corte,limiar);
                            for(const psm of ['6','4']){
                                cvValidarCiclo(ciclo);if(!faltam().includes(c.cpf))break;
                                if(!forcar&&leituras.some(l=>l.perfil==='recorte-cpf'&&l.cpfRecorte===c.cpf&&l.psm===psm&&l.aumento===aumento&&l.limiar===limiar&&l.texto&&!l.erro))continue;
                                mensagem(`recorte do CPF ${cvFmtCpf(c.cpf)}, modo ${psm}`);
                                guardar(await cvLerImagemSaldo(corte,worker,psm,{perfil:'recorte-cpf',cpfRecorte:c.cpf,paginas:imagem.paginas,escala:4*aumento,aumento,limiar,recorte:c}));
                            }
                        }finally{corte.width=corte.height=0;}
                    }
                }
                registrar();rev.status='concluida';
            }catch(e){rev.status=e instanceof ErroInterrompido?'interrompida':'erro';rev.erro=e.message;registrar();if(e instanceof ErroInterrompido)throw e;}
            finally{
                if(imagem)imagem.canvas.width=imagem.canvas.height=0;await cvEncerrarPdf(tarefa);feitas++;rev.finalizadaEm=new Date().toISOString();
                if(ciclo===(CV.ciclo||0)){try{cvGuardarCache(d);}catch(_){}cvLog('revisao_saldo_ocr',{documento:d.id,pagina:p.numero,status:rev.status,leituras:leituras.length,consensos:rev.registros.length,erro:rev.erro});}
            }
        }
        return mudou;
    }
    async function cvReleituraFolhaOcr(resultado,documentos,progresso,forcar=false){
        if(!resultado?.linhas?.length||resultado.erro)return {mudou:false,mensagem:''};
        let atual=resultado;const pessoal=documentos.filter(d=>d.incluir&&d.paginas?.some(p=>/Pessoal\s*\+/i.test(p.texto)));
        if(!pessoal.length)return cvReleituraFolhaAnalitica(resultado,documentos,progresso,forcar);
        const inicio=Date.now(),pdfs=new Map(),limite=forcar?180000:90000;let feitas=0,mudou=false,previstas=0;
        const op={pedidoId:resultado.pedido.documento,ano:resultado.contexto.ano,parcela:resultado.contexto.parcela};
        const pendentes=()=>atual.linhas.filter(l=>l.pago==null||atual.contexto.parcela==='integral'&&l.folha?.parcelaDocumento==='2ª parcela'&&!l.folha?.folhaPrimeiraParcela?.basesConferem);
        try{
            for(const [etapa,escala] of [[1,2.5],[2,4]]){
                const faltam=pendentes();if(!faltam.length&&!forcar)break;
                const chaves=new Set(faltam.flatMap(l=>[...(l.folha?.blocos||[]),...(l.folha?.folhaPrimeiraParcela?.blocos||[])].map(b=>b.fonte.documento+'|'+b.fonte.pagina)));
                const semFolha=faltam.some(l=>!l.folha),primeira=etapa===1;
                const alvos=pessoal.flatMap(d=>d.paginas.filter(p=>p.metodo==='ocr'&&/Proventos[^\n]*Valores/i.test(p.texto)&&
                    (forcar||!p.revisaoFolha?.etapas?.includes(etapa))&&
                    (primeira||semFolha||chaves.has(d.id+'|'+p.numero))).map(p=>({d,p})));
                if(!alvos.length||Date.now()-inicio>limite)break;previstas+=alvos.length;
                await cvEmParalelo(alvos,async({d,p},i)=>{
                    if(Date.now()-inicio>limite)return;
                    if(!pdfs.has(d.id)){await cvGarantirBytes(d);if(!pdfs.has(d.id))pdfs.set(d.id,pdfjsLib.getDocument({data:d.bytes.slice(0),isEvalSupported:false,disableFontFace:true,verbosity:0}));}
                    const page=await cvPaginaPdf(await cvPdfPronto(pdfs.get(d.id)),p.numero);
                    try{
                        const v=await cvVarianteOcrFolha(page,p,await cvWorker(i),150,'4',escala);
                        if(v.texto&&v.confianca>=65){p.variantesFolha=(p.variantesFolha||[]).filter(x=>x.nome!==v.nome);p.variantesFolha.push(v);mudou=true;}
                        p.revisaoFolha={em:new Date().toISOString(),etapas:cvUnique([...(p.revisaoFolha?.etapas||[]),etapa])};
                    }catch(e){p.revisaoFolha={...p.revisaoFolha,erro:e.message};}
                    finally{page.cleanup();feitas++;progresso?.(`Revisão dirigida da folha: ${feitas}/${previstas} páginas · alternativa ${etapa}/2…`,{percentual:90});}
                },CV.limiteLeitores);
                if(CV.parar)throw new ErroInterrompido();
                atual=CV.modulos.get('decimo').analisar(documentos,op);
                if(atual.erro)break;
            }
        }finally{for(const t of pdfs.values())try{await cvEncerrarPdf(t);}catch(_){}for(const d of pessoal)try{cvGuardarCache(d);}catch(_){} }
        if(CV.parar)throw new ErroInterrompido();
        const antes=resultado.linhas.filter(l=>l.pago!=null).length,depois=atual.linhas.filter(l=>l.pago!=null).length;
        return {mudou,mensagem:`Revisão dirigida da folha: ${feitas} leituras em ${Math.round((Date.now()-inicio)/1000)} s; ${Math.max(0,depois-antes)} cálculos adicionais concluídos. Só foi aproveitada a alternativa que fecha nas rubricas e totais da própria folha. Leituras preservadas e reutilizadas na próxima conferência.${Date.now()-inicio>limite?' A revisão automática atingiu o limite de tempo; o restante continua pendente.':''}`};
    }
    // A folha analítica de duas colunas perde dígitos ao clarear a imagem. Relê só
    // as páginas que falharam, sem alterar a primeira leitura e sem valores esperados.
    async function cvReleituraFolhaAnalitica(resultado,documentos,progresso,forcar=false){
        if(!resultado?.linhas?.length||resultado.erro)return {mudou:false,mensagem:''};
        const docs=documentos.filter(d=>d.incluir&&cvClasse(d)!=='referencia'&&d.paginas?.some(p=>/Folha Anal[ií]tica/i.test(p.texto)));
        if(!docs.length)return forcar?cvReleituraFolhaOcrLegada(resultado,documentos,progresso):{mudou:false,mensagem:''};
        let atual=resultado,mudou=false,feitas=0;const pdfs=new Map(),inicio=Date.now();
        const contexto=resultado.contexto,op={pedidoId:resultado.pedido.documento,ano:contexto.ano,parcela:contexto.parcela};
        const precisa=l=>!l.folha||!l.folha.basesConferem||l.folha.salarioMes==null||!(l.folha.avos>0)
            ||l.exameCct?.avosOk===true&&l.exameCct?.base13Ok===false;
        try{
            for(const [limiar,psm] of [[null,'6'],[null,'4'],[150,'6']]){
                const faltam=atual.linhas.filter(precisa);if(!faltam.length||CV.parar||Date.now()-inicio>180000)break;
                const semFolha=faltam.some(l=>!l.folha),chaves=new Set(faltam.flatMap(l=>(l.folha?.blocos||[]).map(b=>b.fonte.documento+'|'+b.fonte.pagina)));
                const chave=String(limiar)+'|'+psm;
                const alvos=docs.flatMap(d=>d.paginas.filter(p=>p.metodo==='ocr'&&!p.erro&&(semFolha||chaves.has(d.id+'|'+p.numero))
                    &&(forcar||!p.revisaoAnalitica?.tentativas?.includes(chave))).map(p=>({d,p})));
                if(!alvos.length)continue;
                await cvEmParalelo(alvos,async({d,p},leitor)=>{
                    if(Date.now()-inicio>180000)return;
                    if(!pdfs.has(d.id)){await cvGarantirBytes(d);if(!pdfs.has(d.id))pdfs.set(d.id,pdfjsLib.getDocument({data:d.bytes.slice(0),isEvalSupported:false,disableFontFace:true,verbosity:0}));}
                    const page=await cvPaginaPdf(await cvPdfPronto(pdfs.get(d.id)),p.numero);
                    try{
                        const v=await cvVarianteOcrFolha(page,p,await cvWorker(leitor),limiar,psm,4);
                        if(v.texto&&v.confianca>=65){p.variantesFolha=(p.variantesFolha||[]).filter(x=>x.nome!==v.nome);p.variantesFolha.push(v);mudou=true;}
                        p.revisaoAnalitica||={tentativas:[]};p.revisaoAnalitica.tentativas.push(chave);
                        progresso?.(`Conferindo a folha analítica na imagem original: ${++feitas} página(s)…`,{percentual:90});
                    }finally{page.cleanup();}
                },Math.min(CV.limiteLeitores||4,4));
                if(mudou)atual=cvAnalisar13(documentos,op);
            }
        }finally{for(const task of pdfs.values())try{await cvEncerrarPdf(task);}catch(_){} }
        if(mudou)for(const d of docs)try{cvGuardarCache(d);}catch(_){}
        const recuperados=atual.linhas.filter(l=>!precisa(l)).length-resultado.linhas.filter(l=>!precisa(l)).length;
        return {mudou,mensagem:feitas?`Folha analítica relida na imagem original: ${feitas} página(s); ${recuperados} trabalhador(es) recuperado(s). A primeira leitura permanece no diagnóstico. Valores só aceitos quando as rubricas fecham com as bases e o líquido da própria folha.`:''};
    }
    async function cvReleituraFolhaOcrLegada(resultado, documentos, progresso) {
        if (!resultado?.linhas?.length || resultado.erro) return { mudou: false, mensagem: '' };
        const alvos = new Map();
        for (const l of resultado.linhas) {
            const f = l.folha; if (!f || f.basesConferem || !f.blocos?.length) continue;
            for (const b of f.blocos) {
                const d = documentos.find(x => x.id === b.fonte?.documento), p = d?.paginas.find(x => x.numero === b.fonte.pagina);
                if (p && p.metodo === 'ocr' && !p.releituraFolha) alvos.set(d.id + '|' + p.numero, { d, p });
            }
        }
        if (!alvos.size) return { mudou: false, mensagem: '' };
        const contexto = resultado.contexto, chave = r => r.cpf || normalizar(r.nome).replace(/[^a-z]/g, '');
        const refazer = d => { d.texto = d.paginas.map(x => x.texto).join('\n'); };
        const daPagina = (d, p) => cvFolha(cvPartesDoTipo([d], 'folha')[0] || d, contexto).registros.filter(r => r.blocos.some(b => b.fonte.pagina === p.numero));
        const blocoDe = (r, p) => r.blocos.filter(b => b.fonte.pagina === p.numero).map(b => b.texto).join('\n');
        const paginas = [...alvos.values()].slice(0, 80).map(x => ({ ...x, original: x.p.texto }));
        for (const g of paginas) {
            g.p.releituraFolha = { em: new Date().toISOString(), trocados: 0 };
            const base = daPagina(g.d, g.p);
            g.base = base; g.escolha = new Map(base.map((r, i) => [chave(r), { bloco: blocoDe(r, g.p), fecha: r.basesConferem, ordem: i }]));
        }
        const pdfs = new Map(), pagina = async (d, n) => {
            if (!pdfs.has(d.id)) { await cvGarantirBytes(d); pdfs.set(d.id, pdfjsLib.getDocument({ data: d.bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 })); }
            return cvPaginaPdf(await cvPdfPronto(pdfs.get(d.id)),n);
        };
        const inicio = Date.now(), limiteMs = 4 * 60 * 1000, leitores = Math.max(1, Math.min(CV.limiteLeitores || 4, 6));
        let feitas = 0, total = 0;
        try {
            for (const [limiar, psm] of [[150, '6'], [150, '4'], [170, '6']]) {
                const faltam = paginas.filter(g => [...g.escolha.values()].some(x => !x.fecha));
                if (!faltam.length || CV.parar || Date.now() - inicio > limiteMs) break;
                total += faltam.length;
                // Leitura em paralelo (a parte demorada); a avaliação vem depois, uma página por vez.
                const leituras = await cvEmParalelo(faltam, async (g, leitor) => {
                    const page = await pagina(g.d, g.p.numero);
                    try {
                        const r = await cvVarianteOcrFolha(page, g.p, await cvWorker(leitor), limiar, psm);
                        progresso?.(`Relendo a folha digitalizada que não fechou: ${++feitas} de ${total} leituras…`, { percentual: 90 });
                        return r;
                    } finally { page.cleanup(); }
                }, leitores);
                faltam.forEach((g, i) => {
                    const v = leituras[i]; if (!v?.texto) return;
                    g.p.texto = v.texto; refazer(g.d);
                    for (const r of daPagina(g.d, g.p)) {
                        const atual = g.escolha.get(chave(r));
                        // Só troca o trecho de um trabalhador já lido antes, e só quando passa a fechar.
                        if (atual && !atual.fecha && r.basesConferem) { g.escolha.set(chave(r), { bloco: blocoDe(r, g.p), fecha: true, ordem: atual.ordem, variante: v.nome }); g.p.releituraFolha.trocados++; }
                    }
                    g.p.texto = g.original; refazer(g.d);
                });
            }
        } finally { for (const t of pdfs.values()) try { await cvEncerrarPdf(t); } catch (_) { /* encerra */ } }
        let mudou = false, passaram = 0;
        for (const g of paginas) {
            if (!g.p.releituraFolha.trocados) continue;
            const primeiro = g.base[0] ? blocoDe(g.base[0], g.p) : '', ini = primeiro ? g.original.indexOf(primeiro.slice(0, 40)) : -1;
            g.p.textoAntesReleitura = g.original;
            g.p.texto = (ini > 0 ? g.original.slice(0, ini) : '') + [...g.escolha.values()].sort((a, b) => a.ordem - b.ordem).map(x => x.bloco).join('\n');
            refazer(g.d);
            const antes = g.base.filter(r => r.basesConferem).length, depois = daPagina(g.d, g.p).filter(r => r.basesConferem).length;
            if (depois <= antes) { g.p.texto = g.original; refazer(g.d); delete g.p.textoAntesReleitura; g.p.releituraFolha.trocados = 0; }
            else { mudou = true; passaram += depois - antes; g.p.releituraFolha.resultado = `${depois - antes} trabalhador(es) passaram a fechar`; }
        }
        const segundos = Math.round((Date.now() - inicio) / 1000);
        const mensagem = `A folha digitalizada não fechava para alguns trabalhadores; o robô releu sozinho ${paginas.length} página(s), em preto e branco e com mais resolução (${segundos} s). ${passaram ? passaram + ' trabalhador(es) passaram a fechar.' : 'Nenhum trecho novo fechou; os pendentes continuam pendentes.'}${Date.now() - inicio > limiteMs ? ' A releitura parou no limite de tempo.' : ''}`;
        return { mudou, mensagem };
    }
    async function cvRevisarDivergenciasOcr(resultado, documentos, progresso, forcar = false) {
        // A recuperação da folha pode completar a identidade que faltava durante
        // a primeira revisão. Reavalia o texto OCR já guardado com a folha atual,
        // mantendo os mesmos requisitos de dois modos concordantes por campo.
        let reaplicou=false;
        for(const d of documentos.filter(d=>d.incluir&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar')){
            let mudou=false;
            for(const p of d.paginas||[]){
                const rev=p.revisaoOcr;if(rev?.versao!==CV.versaoRevisaoOcr||!rev.leituras?.length)continue;
                const alvos=(rev.campos||[]).filter(c=>c.status!=='confirmado');if(!alvos.length)continue;
                const novos=cvAvaliarRevisaoOcr({d,p,alvos},rev.leituras,resultado);
                for(const c of novos)if(c.status==='confirmado'){
                    const i=rev.campos.findIndex(x=>x.chave===c.chave);if(i<0)continue;
                    rev.campos[i]={...c,reavaliacao:'Leituras existentes reavaliadas com a folha atual; sem novo OCR.'};
                    rev.reavaliadaEm=new Date().toISOString();mudou=reaplicou=true;
                }
            }
            if(mudou)try{cvGuardarCache(d);}catch(_){}
        }
        const grupos = cvAlvosRevisaoOcr(resultado, documentos, forcar);
        if (!grupos.length) return reaplicou;
        let proxima = 0, feitas = 0;
        const leitores = Math.min(2, grupos.length, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
        await Promise.all(Array.from({ length: leitores }, async (_, i) => {
            while (proxima < grupos.length && !CV.parar) {
                const g = grupos[proxima++], ini = performance.now(); let task, page;
                const anterior = g.p.revisaoOcr?.versao === CV.versaoRevisaoOcr ? g.p.revisaoOcr : null;
                const rev = { versao: CV.versaoRevisaoOcr, em: new Date().toISOString(),
                    alvos: cvUnique([...(anterior?.alvos || []), ...g.alvos.map(a => a.chave)]),
                    campos: [...(anterior?.campos || [])], leituras: [], erro: '',
                    historico: anterior ? [...(anterior.historico || []), { ...anterior, historico:undefined }].slice(-3) : [] };
                try {
                    progresso?.(`Revendo OCR: ${cvFonteTxt(cvFonte(g.d,g.p))} (${feitas + 1}/${grupos.length})…`,{percentual:88+8*feitas/grupos.length});
                    await cvGarantirBytes(g.d);
                    task = pdfjsLib.getDocument({ data: g.d.bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 });
                    const pdf = await cvPdfPronto(task); page = await cvPaginaPdf(pdf,g.p.numero);
                    rev.leituras = await cvOcrRevisaoPagina(page, await cvWorker(i), g.p.rotacaoOcr, progresso,g.alvos);rev.porLinha=true;
                    const campos = cvAvaliarRevisaoOcr(g, rev.leituras, resultado);
                    // Se uma nova tentativa falhar, conserva uma confirmação anterior documentada.
                    for (const c of campos) {
                        const idx = rev.campos.findIndex(x => x.chave === c.chave);
                        if (idx < 0) rev.campos.push(c); else if (c.status === 'confirmado' || rev.campos[idx].status !== 'confirmado') rev.campos[idx] = c;
                    }
                } catch (e) { rev.erro = e.message; }
                finally {
                    page?.cleanup();
                    if (task) try { await cvEncerrarPdf(task); } catch (_) { /* encerra leitor */ }
                    rev.duracaoMs = Math.round(performance.now() - ini);
                    if (!CV.parar) {
                        g.p.revisaoOcr = rev;
                        try { cvGuardarCache(g.d); } catch (e) { cvLog('cache_indisponivel', { documento:g.d.id, erro:e.message }); }
                        cvLog('revisao_ocr', { documento:g.d.id, pagina:g.p.numero, campos:rev.campos, erro:rev.erro });
                    }
                    feitas++;progresso?.(`Revisão OCR: ${feitas}/${grupos.length} página(s)`,{percentual:88+8*feitas/grupos.length});
                }
            }
        }));
        if (CV.parar) throw new ErroInterrompido();
        return true;
    }
    async function cvLerPdf(d, progresso) {
        const task = pdfjsLib.getDocument({ data: d.bytes.slice(0), isEvalSupported: false, disableFontFace: true, verbosity: 0 });
        let pdf;
        d.paginas = []; const fila = [], salvo = cvCache(d.hash);
        try {
            pdf = await cvPdfPronto(task); d.totalPaginas = pdf.numPages;
            for (let n = 1; n <= pdf.numPages; n++) {
                if (CV.parar) throw new ErroInterrompido();
                const ini = performance.now(), page = await cvPaginaPdf(pdf,n);
                const p = { numero: n, metodo: 'texto_pdf', texto: '', textoOriginal: '', rotacaoPdf: page.rotate, erro: '', duracaoMs: 0 };
                try {
                    const ct = await cvComPrazo(page.getTextContent(), 45000, 'A leitura do texto da página passou de 45 s.'), vp1 = page.getViewport({ scale: 1 });
                    const numerosFonte=cvNumerosFontePdf(ct.items);if(numerosFonte)p.numerosFontePdf=numerosFonte;
                    const reparadas = cvRepararFontesDeslocadas(ct.items); if (reparadas.length) p.fonteReparada = reparadas;
                    p.texto = p.textoOriginal = linhasDaPagina(ct.items, vp1);
                    // Só as páginas da solicitação guardam a posição dos textos: é ela que separa as colunas vazias.
                    const paginaPedido = /Resgate Conta Vinculada\s*-\s*13/i.test(p.texto) && /\bCPF\b/.test(p.texto) && !/DEMONSTRATIVO DE C[AÁ]LCULO/i.test(p.texto) && !/^\s*Orienta[cç]/i.test(p.texto);
                    // A página seguinte à da solicitação pode trazer só as últimas linhas e os totais.
                    if (paginaPedido || (d.paginas.at(-1)?.itens && !/DEMONSTRATIVO DE C[AÁ]LCULO|^\s*Orienta[cç]/i.test(p.texto))) p.itens = cvItensPagina(ct.items, vp1);
                    const ilegivel = textoIlegivel(p.texto) || CVPrev.textoIlegivelPrev(p.texto) || cvTextoLixo(p.texto);
                    const faltaValor = cvRotulosSemConteudo(p.texto);
                    if (p.texto.replace(/\s/g, '').length < 40 || ilegivel || faltaValor) {
                        p.motivoOcr = ilegivel ? 'Texto ilegível ou fonte sem mapeamento' : faltaValor ? 'Rótulos sem os valores' : 'Página sem camada de texto útil';
                        const c = salvo?.versao === CV.versaoLeitura ? salvo.paginas?.[n] : null;
                        const anterior=salvo?.versao!==CV.versaoLeitura?salvo?.paginas?.[n]:null;
                        if(anterior?.confianca>=65&&/Pessoal\s*\+|Proventos[^\n]*Valores/i.test(anterior.texto||''))
                            p.variantesFolha=[{nome:'Leitura preservada da versão anterior (mesmo SHA-256)',texto:anterior.texto,confianca:anterior.confianca}];
                        if (c && c.confianca >= 65 && c.texto&&!cvReverTabelaFgts(c)&&!cvReverRelatorioInss(c)) Object.assign(p, c, { cache: true, textoOriginal: p.textoOriginal, numerosFontePdf:numerosFonte||undefined, duracaoMs: 0 });
                        else fila.push(p);
                        if(p.cache && cvPrecisaSegundaLeitura(p))fila.push(p);
                    }
                } catch (e) { p.erro = e.message; p.metodo = 'erro'; }
                finally { page.cleanup(); p.duracaoMs = Math.round(performance.now() - ini); }
                d.paginas.push(p); progresso?.(`${d.doc.descricao}: texto ${n}/${pdf.numPages}`,{fracao:0.2*n/pdf.numPages,etapa:'texto',feitas:n,total:pdf.numPages});
                if (n % 6 === 0) await ceder();
            }
            let proxima = 0, feitas = 0;
            // Mesmo limite do módulo previdenciário: até quatro leitores, reservando capacidade para o navegador.
            const leitores = CV.eventoAtivo === 'rescisao' ? Math.min(fila.length, cvCapacidadeOcr(fila.length)) : Math.min(CV.limiteLeitores, fila.length);
            await Promise.all(Array.from({ length: leitores }, async (_, i) => {
                const obterWorker=()=>cvWorker(i);
                while (proxima < fila.length && !CV.parar) {
                    if (CV.eventoAtivo === 'rescisao' && i >= cvCapacidadeOcr(fila.length)) break;
                    const p = fila[proxima++], ini = performance.now(); let page;
                    try {
                        page = await cvPaginaPdf(pdf,p.numero); p.metodo = 'ocr'; if(!p.cache)p.texto = await cvComPrazo(cvOcr(page, obterWorker, p), 120000, `O OCR da página ${p.numero} passou de 2 minutos; ela fica para conferência manual.`);
                        if(cvPrecisaSegundaLeitura(p)){if(!p.segundaLeitura?.motor)await cvRReverImagem(page,p);if(cvRAlvoTRCT(p.texto||'')&&(p.revisaoTrctV088?.leituras?.length||0)<2)await cvRRevisarTabelaTRCT(page,p,obterWorker);}
                        if (!p.paginaVazia&&(!p.texto.trim() || p.confianca < 55 || textoIlegivel(p.texto))) p.erro = `OCR sem leitura segura (confiança ${p.confianca}%).`;
                    } catch (e) {
                        p.erro=e.message; p.metodo='falha_ocr';
                        if(page && CV.eventoAtivo==='rescisao' && !CV.parar && !p.segundaLeitura && !(e instanceof ErroInterrompido))
                            await cvRReverImagem(page,p);
                    }
                    finally { page?.cleanup(); p.duracaoOcrMs = Math.round(performance.now() - ini); feitas++; if(feitas%8===0)try{cvGuardarCache(d);}catch(_){} progresso?.(`${d.doc.descricao}: OCR ${feitas}/${fila.length}, pág. ${p.numero} · ${leitores} leitor(es)`,{fracao:0.2+0.8*feitas/fila.length,etapa:'ocr',feitas,total:fila.length}); }
                }
            }));
            for (const p of fila) if (!p.paginaVazia&&!p.metodo.includes('ocr')) { p.erro ||= 'OCR interrompido'; p.metodo = 'falha_ocr'; }
            if (CV.parar) throw new ErroInterrompido();
            progresso?.(`${d.doc.descricao}: leitura de ${pdf.numPages} página(s) concluída`,{fracao:1,etapa:'documento'});
        } finally {
            try { cvGuardarCache(d); } catch(e) { cvLog('cache_indisponivel', {documento:d.id,erro:e.message}); }
            try { await cvEncerrarPdf(task); } catch (_) { /* encerra leitor */ }
        }
    }
    // Função autocontida para executar dentro do Worker. Não acessa o DOM nem o PROAD.
    function cvProcessarPlanilha(bytes, leitor, progresso = () => {}) {
        const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
        progresso('Identificando as abas da planilha…',{fracao:0.02});
        const catalogo=leitor.read(bytes,{type:'array',bookSheets:true,bookProps:true,bookVBA:false});
        const nomes=catalogo.SheetNames||[],custos=nomes.some(n=>/^(?:resumo cct|modulo\s*0?1)$/.test(norm(n)));
        const necessarias=new Set(['cadastro dados da proposta','cadastro pedidos','cadastro contratacao','cadastro cct','resumo cct','modulo1','modulo 1','modulo 01','totalizadora']);
        let selecionadas=custos?nomes.filter(n=>necessarias.has(norm(n))):nomes;
        if(!custos&&nomes.length>40){
            selecionadas=nomes.filter(n=>/solicitacao de resgate|s1200.*s5001|s-?5001/.test(norm(n)));
            if(!selecionadas.length)throw new Error('Planilha extensa sem abas de entrada reconhecidas. Inclua a planilha de custos ou de solicitação correspondente.');
        }
        if(!selecionadas.length)throw new Error('Nenhuma aba de dados reconhecida.');
        progresso(`Lendo ${selecionadas.length} de ${nomes.length} abas${custos?' de custos/CCT':''}…`,{fracao:0.12});
        const wb=leitor.read(bytes,{type:'array',sheets:selecionadas,sheetRows:10001,cellDates:false,cellFormula:true,
            cellText:false,cellNF:false,cellStyles:false,cellHTML:false,bookVBA:false,sheetStubs:false});
        const abas=[],avisos=[];let celulas=0;
        for(const nome of selecionadas){
            const ws=wb.Sheets[nome];if(!ws)throw new Error('A aba '+nome+' não pôde ser lida.');
            let limite=leitor.utils.decode_range(ws['!ref']||'A1'),original=leitor.utils.decode_range(ws['!fullref']||ws['!ref']||'A1');
            let maxR=-1,maxC=-1;
            for(const [addr,c] of Object.entries(ws)){
                if(addr.startsWith('!')||c?.v==null&&c?.f==null)continue;
                const pos=leitor.utils.decode_cell(addr);maxR=Math.max(maxR,pos.r);maxC=Math.max(maxC,pos.c);
            }
            if(maxR<0){abas.push({nome,dados:[],formulas:{}});continue;}
            limite={s:{r:0,c:0},e:{r:Math.min(maxR,9999),c:Math.min(maxC,127)}};
            if(maxR>9999||maxC>127||original.e.r>10000)avisos.push(nome+': conteúdo fora do limite de leitura; revisar a fonte antes de usar os dados.');
            celulas+=(limite.e.r+1)*(limite.e.c+1);
            if(celulas>1500000)throw new Error('A área de dados ultrapassa o limite desta leitura. Nenhum cálculo foi aplicado a partir desta importação.');
            const dados=leitor.utils.sheet_to_json(ws,{range:limite,header:1,raw:true,defval:null,blankrows:true});
            const formulas={};let semCache=0;
            for(const [addr,c] of Object.entries(ws))if(!addr.startsWith('!')&&c?.f){
                const pos=leitor.utils.decode_cell(addr);if(pos.r<=limite.e.r&&pos.c<=limite.e.c){formulas[addr]=c.f;if(c.v==null)semCache++;}
            }
            if(semCache)avisos.push(nome+': '+semCache+' fórmula(s) sem valor salvo; salve a planilha no Excel para atualizar esses valores.');
            abas.push({nome,dados,formulas});progresso(`Aba ${abas.length}/${selecionadas.length}: ${nome}`,{fracao:0.15+0.85*abas.length/selecionadas.length});
        }
        let texto=abas.map(a=>`ABA: ${a.nome}\n`+a.dados.map(r=>r.map(v=>v==null?'':v).join('\t')).join('\n')).join('\n');
        if(texto.length>2000000){texto=texto.slice(0,2000000);avisos.push('Texto de consulta abreviado; os dados tabulares lidos permanecem disponíveis.');}
        return {abas,texto,leitura:{modo:custos?'Abas de custos/CCT':'Abas de entrada',totalAbas:nomes.length,abasLidas:selecionadas,
            abasNaoLidas:nomes.filter(n=>!selecionadas.includes(n)),celulas,avisos}};
    }
    function cvCodigoWorkerPlanilha(biblioteca='') {
        return biblioteca+'\n;self.onmessage=function(e){try{if(typeof XLSX===\"undefined\")importScripts(\"https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js\");const resultado=('+cvProcessarPlanilha.toString()+')(e.data,XLSX,(m,info)=>self.postMessage({tipo:\"progresso\",mensagem:m,info}));self.postMessage({tipo:\"resultado\",resultado});}catch(e){self.postMessage({tipo:\"erro\",mensagem:e.message||String(e)});}};';
    }
    async function cvLerPlanilha(d, progresso) {
        const informar=(m,info)=>{d.etapaLeitura=m;progresso?.(d.doc.descricao+': '+m,info);};
        informar('Preparando a leitura em segundo plano…');await ceder();
        const inicio=performance.now();let worker,url,timer,poll;
        let biblioteca='';try{if(typeof GM_getResourceText==='function')biblioteca=GM_getResourceText('CV_XLSX_WORKER')||'';}catch(_){}
        const resultado=await new Promise((resolve,reject)=>{
            let terminou=false;
            const encerrar=(erro,valor)=>{if(terminou)return;terminou=true;clearTimeout(timer);clearInterval(poll);worker?.terminate();if(url)URL.revokeObjectURL(url);CV.cancelarPlanilha=null;erro?reject(erro):resolve(valor);};
            CV.cancelarPlanilha=()=>encerrar(new ErroInterrompido());
            try{
                url=URL.createObjectURL(new Blob([cvCodigoWorkerPlanilha(biblioteca)],{type:'text/javascript'}));
                worker=new Worker(url);
                worker.onmessage=({data})=>{if(data.tipo==='progresso')informar(data.mensagem,data.info);else if(data.tipo==='resultado')encerrar(null,data.resultado);else if(data.tipo==='erro')encerrar(new Error(data.mensagem));};
                worker.onerror=e=>{e.preventDefault?.();encerrar(new Error('O leitor de planilhas não iniciou. Atualize o script e recarregue o PROAD. '+(e.message||'')));};
                timer=setTimeout(()=>encerrar(new Error('A leitura excedeu dois minutos e foi interrompida. O arquivo continua disponível para nova tentativa.')),120000);
                poll=setInterval(()=>{if(CV.parar)encerrar(new ErroInterrompido());},150);
                const copia=d.bytes.slice(0);worker.postMessage(copia,[copia.buffer]);
            }catch(e){encerrar(new Error('O navegador não permitiu iniciar a leitura em segundo plano: '+e.message));}
        });
        d.abas=resultado.abas;d.texto=resultado.texto;d.leituraPlanilha={...resultado.leitura,motor:'Worker',duracaoMs:Math.round(performance.now()-inicio)};
        d.paginas=[];d.totalPaginas=0;d.etapaLeitura='Leitura concluída';
    }
    function cvPapel(d) {
        const t = d.texto || '', n = normalizar(d.doc.descricao), inicio = normalizar(t.slice(0, 2500));
        if (d.abas?.some(a => normalizar(a.nome) === 'solicitacao de resgate')) return 'planilha_analise';
        if (d.abas?.some(a => /resumo cct|modulo\s*0?1/.test(normalizar(a.nome)))) return 'custos';
        if (d.abas?.some(a => /s1200.*s5001/i.test(a.nome))) return 's5001';
        // Citações em e-mails não transformam correspondência em folha/guia.
        const nome = cvPapelPeloNome(d);
        if (nome.papel === 'saida_sgcv') return 'saida_sgcv';
        if (nome.papel === 'esclarecimento') return 'esclarecimento';
        if (nome.correspondencia && /e-mail de|assunto:|para:|de:.*@/i.test(t.slice(0,1800))) return 'outro';
        if (/^Resgate Conta Vinculada[^\n]*\nDEMONSTRATIVO DE C[AÁ]LCULO/i.test(t.trim())) return 'demonstrativo';
        if (/Reten[cç][aã]o de 13[º°]|relatorioliberacaoanalitico/i.test(t)) return 'sigec';
        if (/Solicita[cç][aã]o (?:de )?Resgate Conta Vinculada/i.test(t)) return 'pedido';
        if (/atesta a juntada da documenta[cç][aã]o condicionante/i.test(t)) return 'condicionante';
        if (/S-?5001\s*-\s*INFORMA|Informa[cç][oõ]es das contribui[cç][oõ]es sociais por trabalhador|Consulta\s+Totalizador\s+da\s+Contribui/i.test(t)) return 's5001';
        if (/Detalhe da Guia (?:a Ser )?Emitida|GFD\s*-\s*Guia do FGTS Digital/i.test(t)) return 'fgts';
        if (/\b(?:CE|CI|CERTID[AÃ]O)[-. ]*SELD[-. ]*\d|OF\.?\s*TRT\.?\s*SELD/i.test(d.doc.descricao)
            || /^(?:tribunal regional.*)?[\s\S]{0,400}(?:comunicacao interna|certidao|correspondencia eletronica).*seld\/sgcv/.test(inicio)) return 'saida_sgcv';
        if (/DCTFWeb|PER\s*\/?\s*DCOMP|Documento de Arrecada[cç][aã]o de Receitas Federais/i.test(t)) return 'dctfweb';
        if (/Folha Anal[ií]tica|Funcion[aá]rio\s+\d|EXTRATO MENSAL|Colaborador\s*:|Rela[cç][aã]o de C[aá]lculo|Pessoal\s*\+|Proventos\s+[ÍI]ndices\s+Valores/i.test(t) || /folha de pagamento|folha analitica|folha de pagto|listagem da folha/.test(n)) return 'folha';
        if (/comprovante|bancaria de pagamento|relacao de pagamentos/.test(n + ' ' + inicio)) return 'pagamento';
        return nome.papel || 'outro';
    }
    function cvClasse(d) {
        if (d.classeManual) return d.classeManual;
        if (d.classeAuto) return d.classeAuto;
        const p = d.papelManual || d.papel;
        if (p === 'demonstrativo' || p === 'saida_sgcv' || p === 'planilha_analise') return 'referencia';
        if (p === 'sigec' || p === 'custos') return 'fonte';
        return 'entrada';
    }
    const cvPapelDe = d => d.papelManual || d.papel;
    function cvCriarDoc(doc, local = false) {
        return { id: local ? 'local-' + (++cvCriarDoc.seq) : 'proad-' + doc.idArquivo,
            doc: { ...doc }, local, incluir: true, classeManual: '', papelManual: '', paginas: [], abas: [], erro: '', lido: false, bytes: null };
    }
    cvCriarDoc.seq = 0;
    async function cvLerDoc(d, progresso) {
        if (d.lido && !d.erro && !d.paginas.some(p => p.erro)) return;
        const ini = performance.now();
        try {
            d.erro = ''; await cvGarantirBytes(d);
            if (d.formato === 'pdf') await cvLerPdf(d, progresso);
            else if (/^(xlsx|xlsm|xls)$/.test(d.formato) || /\.(xlsx|xlsm|xls)$/i.test(d.nomeOriginal || d.doc.descricao)) await cvLerPlanilha(d,progresso);
            else { d.erro = `Formato ${d.formato} não interpretado na conferência. O coletor continua baixando o original.`; }
            if (d.formato === 'pdf') d.texto = d.paginas.map(p => p.texto).join('\n');
            d.papel = cvPapel(d); cvMarcarMisto(d); d.lido = true;
        } catch (e) { d.erro = e.message; if (e instanceof ErroSessao || e instanceof ErroInterrompido) throw e; }
        finally { d.duracaoMs = Math.round(performance.now() - ini); }
    }
    /* Documento com vários tipos no mesmo PDF ("Documentação", "Folha e comprovante"...):
     * cada página é classificada pelo conteúdo e entra só na leitura do seu tipo. */
    const CV_TIPOS_PAGINA = ['folha', 'pagamento', 'fgts', 's5001', 'dctfweb'];
    function cvPapeisPagina(texto) {
        const t = String(texto || ''), ini = t.slice(0, 1600);
        if (/DEMONSTRATIVO DE C[AÁ]LCULO/i.test(ini) && /Resgate Conta Vinculada/i.test(ini)) return ['demonstrativo'];
        if (/Resgate Conta Vinculada\s*-\s*13/i.test(ini) && /\bCPF\b/.test(t)) return ['pedido'];
        if (/Reten[cç][aã]o de 13[º°o]|relatorioliberacaoanalitico/i.test(t)) return ['sigec'];
        if (/atesta a juntada da documenta[cç][aã]o condicionante/i.test(t)) return ['condicionante'];
        if (/S-?5001\s*-\s*Informa|Informa[cç][oõ]es das contribui[cç][oõ]es sociais por trabalhador|Consulta\s+Totalizador/i.test(t)) return ['s5001'];
        if (/Detalhe da Guia (?:a Ser )?Emitida|GFD\s*-\s*Guia do FGTS Digital/i.test(t)) return ['fgts'];
        if (/DCTFWeb|PER\s*\/?\s*DCOMP|Documento de Arrecada[cç][aã]o de Receitas Federais|DECLARA[CÇ][AÃ]O DE COMPENSA[CÇ]/i.test(t)) return ['dctfweb'];
        if(/Pagamentos a terceiros|Data para pagamento|^\s*[A-ZÀ-Ú][A-ZÀ-Ú .]{7,}\s+LIBERADO\s+[0-9oO]{1,3}\s+\d{3,5}/im.test(t))return ['pagamento'];
        if (/EXTRATO MENSAL|Rela[cç][aã]o de C[aá]lculo|Folha Anal[ií]tica|^\s*Funcion[aá]rio\s+\d|^\s*(?:Tipo:\s*\d+\s+)?Colaborador\s*:|Pessoal\s*\+|Proventos\s+[ÍI]ndices\s+Valores/im.test(t)) return ['folha'];
        if (/Comprovante|Relat[oó]rio de Pagamento|Retorno de (?:PROCESSAMENTO|Pagamento)|Transa[cç][aã]o Banc|Autentica[cç][aã]o|\bPIX\b|\bTED\b|Bco\s+Ag[eê]ncia|Rela[cç][aã]o de (?:Pagamentos|Cr[eé]ditos)/i.test(t)) {
            if (/\bGFD\b|FGTS/i.test(t)) return ['fgts', 'pagamento'];
            if (/\bDARF\b|Receita Federal|DCTF/i.test(t)) return ['dctfweb', 'pagamento'];
            return ['pagamento', 'fgts', 'dctfweb'];
        }
        return [];
    }
    function cvMarcarMisto(d) {
        if (d.formato !== 'pdf' || !d.paginas?.length) return;
        if(cvPapelDe(d)==='esclarecimento'){d.misto=false;delete d.resumoMisto;return;}
        for (const p of d.paginas) p.papeis = cvPapeisPagina(p.texto);
        // Comprovante genérico conta como pagamento só para decidir se o documento é misto.
        const principais = new Set(d.paginas.map(p => p.papeis.length === 1 ? p.papeis[0] : p.papeis.includes('pagamento') && p.papeis.length === 3 ? 'pagamento' : p.papeis[0]).filter(x => CV_TIPOS_PAGINA.includes(x)));
        d.misto = !d.papelManual && principais.size >= 2;
        if (!d.misto) { delete d.resumoMisto; return; }
        const faixas = tipo => {
            const ns = d.paginas.filter(p => p.papeis.includes(tipo)).map(p => p.numero), out = [];
            for (const n of ns) { const u = out.at(-1); if (u && u[1] === n - 1) u[1] = n; else out.push([n, n]); }
            return out.map(([a, b]) => a === b ? String(a) : `${a}–${b}`).join(', ');
        };
        d.resumoMisto = 'Vários tipos no mesmo arquivo: ' + CV_TIPOS_PAGINA.filter(t => principais.has(t)).map(t => `${(CV_NOMES_PAPEL[t] || t).toLowerCase()} (pág. ${faixas(t)})`).join('; ');
    }
    // Partes de um documento misto, como se fossem documentos separados do mesmo arquivo.
    function cvPartesDoTipo(docs, tipo) {
        return docs.flatMap(d => {
            if (!d.misto) return cvPapelDe(d) === tipo ? [d] : [];
            const paginas = d.paginas.filter(p => p.papeis?.includes(tipo));
            return paginas.length ? [{ ...d, paginas, texto: paginas.map(p => p.texto).join('\n'), papel: tipo, papelManual: '', parteDe: d.id }] : [];
        });
    }
    function cvPaginas(docs, transformar = t => t) {
        const textos = [], fontes = [], ocr = [];
        for (const d of docs) for (const p of d.paginas) {
            textos.push(transformar(p.texto)); fontes.push(cvFonte(d, p)); if (p.metodo === 'ocr') ocr.push(textos.length - 1);
        }
        return Object.assign(textos, { fontes, ocr });
    }
    function cvFonteDeTexto(d, texto) {
        const p = d.paginas.find(p => p.texto.includes(texto)); return cvFonte(d, p);
    }
    function cvExtrairMetadados(d) {
        const pags = (d.paginas || []).map(p => p.texto || '').filter(t => !/^\s*(?:Orienta[cç][oõ]es|Documenta[cç][aã]o comprobat)/i.test(t));
        const comCabecalho = pags.find(t => /CNPJ\s*:?\s*\d{2}\.?\d{3}/i.test(t)) || pags[0] || '';
        const t = ((d.paginas?.length ? comCabecalho : d.texto) || d.texto || '').slice(0, 4500);
        return { cnpj: cvDig(t.match(/CNPJ\s*:?\s*(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/i)?.[1]),
            contrato: [...t.matchAll(/Contrato\s*:?\s*([\w./-]{5,25})/gi)].map(m => m[1]).find(c => /\d{3}/.test(c) && !/selecion/i.test(c)) || '',
            empresa: t.match(/Contratada\s*:\s*([^\n]+?)(?=\s+\d{1,2},\d{2}%|$)/im)?.[1]?.trim() || '' };
    }
    function cvTabelaAba(d, aba, cab) {
        const a = d.abas.find(a => normalizar(a.nome) === normalizar(aba)); if (!a) return null;
        const i = a.dados.findIndex(r => r.some(v => normalizar(v) === normalizar(cab))); if (i < 0) return null;
        return { aba: a, cab: a.dados[i].map(v => normalizar(v)), inicio: i + 1 };
    }
    function cvCelFonte(d, a, linha, coluna) {
        const celula = XLSX.utils.encode_cell({ r: linha, c: coluna });
        return cvFonte(d, null, { aba: a.nome, celula, formulaOrigem: a.formulas?.[celula] || null });
    }
    function cvDocumentosDiagnostico() {
        return CV.documentos.map(({ bytes, file, ...d }) => ({ ...d, classe: cvClasse(d), papelAplicado: cvPapelDe(d) }));
    }
    function cvPacoteDiagnostico() {
        if(CV.eventoAtivo==='rescisao')return cvCapturarRescisao();
        if(CV.resultado&&!CV.resultado.erro)return cvCapturarSnapshot();
        if(CV.ultimaConferencia?.proad===CV.contexto){const d=cvSnapshotExportacao();d.estadoAtual={invalidacao:CV.invalidacao,leitura:cvResumoLeitura(),documentos:cvDocumentosDiagnostico(),eventos:CV.eventos,erro:CV.resultado?.erro||null};return d;}
        return cvCapturarSnapshot();
    }
    function cvResumoLeitura() {
        const docs=CV.documentos, paginas=docs.flatMap(d=>d.paginas||[]);
        return {indexados:docs.length,selecionados:docs.filter(d=>d.incluir&&cvClasse(d)!=='ignorar').length,
            lidos:docs.filter(d=>d.lido).length,sondados:docs.filter(d=>d.sondagem).length,
            paginasTexto:paginas.filter(p=>p.metodo==='texto_pdf').length,paginasOcr:paginas.filter(p=>p.metodo==='ocr'&&!p.cache).length,
            paginasCache:paginas.filter(p=>p.cache).length,paginasComErro:paginas.filter(p=>p.erro).length,
            paginasVazias:paginas.filter(p=>p.paginaVazia).length,
            tentativasOcr:paginas.filter(p=>!p.cache).reduce((s,p)=>s+(p.tentativas?.length||0),0),limiteLeitores:CV.limiteLeitores,
            paginasRevisaoOcr:paginas.filter(p=>p.revisaoOcr).length,
            tentativasRevisaoOcr:paginas.reduce((s,p)=>s+(p.revisaoOcr?.leituras?.length||0),0),
            camposRevisaoOcr:paginas.flatMap(p=>p.revisaoOcr?.campos||[]).filter(c=>c.status==='confirmado'&&c.valor!==c.valorAnterior).length};
    }
    async function cvDiagnostico() {
        const d=cvPacoteDiagnostico(),base=`Diagnostico_CV_${proadNoArquivo(d.proad||'local')}_${carimbo()}`;
        const originais=raiz?.querySelector('#cv-diag-originais')?.checked?CV.documentos:CV.documentos.filter(cvTemProblemaLeitura);
        baixarBlob(await montarZip(cvArquivosDiagnostico(d,base,originais)),base+'.zip');
    }

    /* Identificação documental e referências de custos. Valores monetários em centavos. */
    function cvTotaisParcelasPedido(d) {
        const valores={primeira:null,segunda:null,integral:null},fontes=[];
        if(d.abas?.length){
            const a=d.abas.find(a=>normalizar(a.nome)==='solicitacao de resgate');
            if(a){
                const h=a.dados.findIndex(row=>row.some(v=>/1[ªaº°]?\s*parcela/i.test(String(v||'')))&&row.some(v=>/2[ªaº°]?\s*parcela/i.test(String(v||''))));
                if(h>=0){
                    const cols=[/1[ªaº°]?\s*parcela/i,/2[ªaº°]?\s*parcela/i,/^integral$/i].map(re=>a.dados[h].findIndex(v=>re.test(String(v||'').trim())));
                    for(const [k,j] of ['primeira','segunda','integral'].map((k,i)=>[k,cols[i]]))if(j>=0){
                        const usados=a.dados.slice(h+1).filter(row=>cvCpf(row[a.dados[h].findIndex(v=>/^cpf/i.test(String(v||'')))]));
                        const vs=usados.map(row=>cvCent(row[j]));
                        if(vs.length&&vs.every(v=>v!=null))valores[k]=vs.reduce((s,v)=>s+v,0);
                    }
                    fontes.push({tipo:'colunas da solicitação',fonte:cvFonte(d,null,{aba:a.nome})});
                }
            }
        }else{
            for(const p of d.paginas||[])for(const linha of p.texto.split('\n')){
                if(/^\s*\d+\s+\d{3}[.,]\d{3}/.test(linha))continue;
                const v=[...linha.matchAll(/R\$\s*(-|[\d.]+,\d{2})/g)].map(m=>m[1]==='-'?0:cvCent(m[1]));
                if(v.length===6&&/1[ªº°a]?\s*Parcela/i.test(p.texto)&&/2[ªº°a]?\s*Parcela/i.test(p.texto)){
                    [valores.primeira,valores.segunda,valores.integral]=v.slice(0,3);
                    fontes.push({tipo:'linha de totais da solicitação',fonte:cvFonte(d,p),texto:linha.trim()});
                }
            }
        }
        return {...valores,fontes};
    }
    // CNPJ do empregador nas folhas lidas (o do TRT3, tomador, fica de fora). Usado só quando a solicitação não o traz.
    function cvCnpjDosDocumentos(documentos) {
        const TRT3 = '01298583000141', conta = new Map();
        for (const x of CV_TIPOS_PAGINA.flatMap(t => cvPartesDoTipo(documentos.filter(x => x.lido && !x.erro), t))) {
            const peso = cvPapelDe(x) === 'folha' ? 3 : cvPapelDe(x) === 'dctfweb' ? 2 : 1;
            for (const m of (x.texto || '').matchAll(/(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})/g)) {
                const c = cvCnpjDocumento(m[1]); if (!c || c === TRT3 || c.startsWith('00360305') || c.startsWith('00000000')) continue;
                const a = conta.get(c) || { cnpj: c, pontos: 0, fonte: cvFonte(x, null) }; a.pontos += peso; conta.set(c, a);
            }
        }
        const melhor = [...conta.values()].sort((a, b) => b.pontos - a.pontos)[0];
        return melhor && melhor.pontos >= 3 ? melhor : { cnpj: '' };
    }
    function cvIdentificarContexto(d,pedido,documentos,opcoes={}) {
        const anos=cvUnique(pedido.lista.map(p=>p.ano).filter(Boolean)),ano=anos.length===1?anos[0]:null;
        const totais=pedido.totaisColunas||cvTotaisParcelasPedido(d),evidencias=[],conflitos=[];
        const ativas=[['1ª parcela',totais.primeira],['2ª parcela',totais.segunda],['integral',totais.integral]].filter(([,v])=>v>0).map(([k])=>k);
        if(totais.fontes.length)evidencias.push({tipo:'totais do pedido',parcelas:ativas,totais,fonte:totais.fontes[0].fonte});
        const nome=pedido.parcelaDeclarada||detectarParcela([{doc:d.doc,texto:''}],CV.contexto)||(/\bintegral\b|parcela [uú]nica/i.test(d.doc.descricao)?'integral':'');
        if(nome)evidencias.push({tipo:'nome do documento da solicitação',parcela:nome,fonte:cvFonte(d,null)});
        const folhas=cvUnique(documentos.filter(x=>x.incluir&&cvPapelDe(x)==='folha'&&x.lido).map(x=>detectarParcela([{doc:x.doc,texto:x.texto||''}],CV.contexto)).filter(Boolean));
        const folha=folhas.length===1?folhas[0]:'';
        if(folha)evidencias.push({tipo:'cabeçalho da folha',parcela:folha});
        // Pedido com valores na 1ª e na 2ª parcela: a SGCV confere as duas juntas, como um 13º integral.
        const conjunto=ativas.includes('1ª parcela')&&ativas.includes('2ª parcela');
        let parcela=conjunto?'integral':ativas.length===1?ativas[0]:nome||folha||'';
        if(conjunto)evidencias.push({tipo:'pedido das duas parcelas no mesmo documento',parcela:'integral',totais,fonte:totais.fontes[0]?.fonte||cvFonte(d,null)});
        // Alguns modelos repetem a segunda parcela na coluna Integral/totalizadora.
        // Nessa situação os totais delimitam as opções e o nome do pedido/folha as distingue.
        if(ativas.length>1&&!conjunto&&(!parcela||!ativas.includes(parcela)))conflitos.push('Os totais do pedido não identificam uma única parcela; confira a solicitação.');
        if(!conjunto&&ativas.length&&nome&&!ativas.includes(nome))conflitos.push('A parcela do nome da solicitação difere das colunas com valor no pedido.');
        if(!conjunto&&nome&&parcela&&nome!==parcela)conflitos.push('Nome e totais da solicitação indicam parcelas diferentes.');
        // Folha de fechamento (2ª) pode documentar pedido integral: o pedido decide o escopo.
        if(folha&&parcela&&folha!==parcela&&!(parcela==='integral'&&folha==='2ª parcela'))conflitos.push('A parcela da folha difere da parcela identificada na solicitação.');
        if(!ano)conflitos.push('O exercício da solicitação não está identificado de forma única.');
        if(!parcela)conflitos.push('A parcela não foi identificada nos documentos.');
        let cnpj=cvCnpjDocumento(pedido.cnpj);
        if(!cnpj){
            const achado=cvCnpjDosDocumentos(documentos);
            if(achado.cnpj){cnpj=achado.cnpj;evidencias.push({tipo:'CNPJ da contratada obtido da folha',cnpj,fonte:achado.fonte,motivo:'A solicitação, neste modelo, não traz o CNPJ.'});}
            else if(!pedido.semCnpjNoModelo)conflitos.push('CNPJ da contratada não identificado ou com dígitos inválidos na solicitação.');
        }
        if(!pedido.contrato)conflitos.push('Contrato não identificado na solicitação.');
        if(opcoes.ano&&Number(opcoes.ano)!==ano)conflitos.push(`Exercício manual ${opcoes.ano} diferente da solicitação (${ano||'não identificado'}).`);
        if(opcoes.parcela&&opcoes.parcela!==parcela)conflitos.push(`Parcela manual “${opcoes.parcela}” diferente do pedido (${parcela||'não identificada'}).`);
        return {ano,parcela,conjunto,cnpj:cnpj||'',cnpjPendente:!cnpj,contrato:pedido.contrato,contratos:pedido.contratos||[],empresa:pedido.empresa,totais,evidencias,conflitos:cvUnique(conflitos),documento:d.id};
    }
    function cvCampoRotulo(d,rotulo,validar) {
        for(const a of d.abas||[])for(const row of a.dados||[])for(let j=0;j<row.length;j++){
            if(!rotulo.test(normalizar(String(row[j]||'').split(':')[0]).replace(/[:.]+$/,'')))continue;
            const mesma=String(row[j]||'').split(':').slice(1).join(':').trim();
            for(const v of [mesma,...row.slice(j+1,j+7)]){const x=validar(v);if(x)return x;}
        }
        return '';
    }
    function cvPeriodoCustos(valor,fonte) {
        const s=String(valor||'').trim(),m=s.match(/(\d{2}\/\d{2}\/\d{4})\s*(?:a|at[eé]|[-–])\s*(\d{2}\/\d{2}\/\d{4})/i);
        if(m){const inicio=cvData(m[1]),fim=cvData(m[2]);return inicio&&fim&&inicio<=fim?{inicio,fim,aberto:false,texto:s,fonte}:null;}
        const a=s.match(/(?:a partir de\s*)?(\d{2}\/\d{2}\/\d{4})\s*(?:em diante|[eé]m diante|a partir|sem (?:data|prazo))/i)
            ||s.match(/^a partir de\s*(\d{2}\/\d{2}\/\d{4})\s*$/i);
        const inicio=a&&cvData(a[1]);return inicio?{inicio,fim:'',aberto:true,texto:s,fonte}:null;
    }
    function cvChaveContrato(valor) {
        const s=String(valor||'').trim().toUpperCase().replace(/[.\s]+/g,'');let m;
        if((m=s.match(/^(\d{1,3})-(\d{3})[/-]((?:19|20)\d{2})$/)))return m[3]+'|'+Number(m[1]+m[2]);
        if((m=s.match(/^(\d{4,7})[/-]((?:19|20)\d{2})$/)))return m[2]+'|'+Number(m[1]);
        if((m=s.match(/^((?:19|20)\d{2})[/-](\d{4,7})$/)))return m[1]+'|'+Number(m[2]);
        if((m=s.match(/^(\d{2})-(\d{4,7})$/)))return '20'+m[1]+'|'+Number(m[2]);
        if((m=s.match(/^(\d{4,7})[/-](\d{2})$/)))return '20'+m[2]+'|'+Number(m[1]);
        if((m=s.match(/^(\d{2})-?SR-?(\d{3})$/))||(m=s.match(/^SR-?(\d{2})-?(\d{3})$/)))return 'SR20'+m[1]+'|'+Number(m[2]);
        return s.replace(/[./-]/g,'');
    }
    function cvContratosDoContexto(contexto) {
        const declarados = contexto.identificacao?.contratos || contexto.contratos || [];
        const valores = declarados.length ? declarados : String(contexto.contrato || '').split(/\s+[/;]\s+|\s+[eE]\s+/);
        return cvUnique(valores.filter(Boolean).map(cvChaveContrato));
    }
    function cvLerAteste(d,pessoas,contexto) {
        const postos=new Map(),avisos=[],paginas=d.paginas?.length?d.paginas:[{texto:d.texto||''}];
        const postoSemJornada=s=>tokensPosto(String(s||'').replace(/\b\d+\s*h(?:oras)?\b/gi,''));
        const jornadas=s=>cvUnique([...String(s||'').matchAll(/\b(\d+)\s*h(?:oras)?\b/gi)].map(m=>m[1])).sort().join('|');
        const postosCompativeis=(a,b)=>tokensPosto(a)===tokensPosto(b)||postoSemJornada(a)===postoSemJornada(b)
            &&(!jornadas(a)||!jornadas(b)||jornadas(a)===jornadas(b));
        for(const p of paginas){
            const texto=p.texto||'',cab=texto.match(/Contrato\s*:\s*([^\n]+)/i)?.[1]||'';
            const contratos=[...cab.matchAll(/\b(?:(?:\d{1,3}[.-])?\d{3,7}[/-](?:20\d{2}|\d{2})|20\d{2}[/-]\d{4,7}|\d{2}-\d{4,7}|\d{2}-?SR-?\d{3}|SR-?\d{2}-?\d{3})\b/gi)].map(m=>m[0]);
            if(contratos.length&&contexto.contrato&&!contratos.some(c=>cvContratosDoContexto(contexto).includes(cvChaveContrato(c)))){
                avisos.push(`Ateste ${cvFonteTxt(cvFonte(d,p))}: o cabeçalho informa ${contratos.join(' e ')}, diferente do contrato do pedido (${contexto.contrato}); esta página não foi usada para associar os postos.`);continue;
            }
            // Diferença de CPF na própria fonte não é corrigida pelo nome.
            // O aviso informa os dois identificadores e mantém a associação pendente.
            for(const linha of texto.split('\n')){
                const m=linha.match(/^\s*(\d{3}\.\d{3}\.\d{3}-\d{2})\s+(.+)/);if(!m)continue;
                if(pessoas.some(p=>cvCpf(p.cpf)===cvCpf(m[1])))continue;
                const resto=' '+normalizar(m[2])+' ',iguais=pessoas.filter(p=>{
                    const n=normalizar(p.nome);return n.length>=16&&resto.startsWith(' '+n+' ');
                });
                if(iguais.length===1)avisos.push('Ateste '+cvFonteTxt(cvFonte(d,p))+': '+iguais[0].nome+
                    ' tem CPF '+m[1]+' na fonte, diferente do pedido ('+cvFmtCpf(iguais[0].cpf)+'); identificação não corrigida automaticamente.');
            }
            for(const [cpf,v] of lerCondicionante(texto,pessoas)){
                const ja=postos.get(cpf);
                if(ja?.postoLocal&&v.postoLocal&&!postosCompativeis(ja.postoLocal,v.postoLocal)){
                    postos.set(cpf,{postoLocal:'',conflito:true});avisos.push(`Ateste do CPF ${cpf}: postos ou localidades diferentes nas páginas; associação pendente.`);
                }else if(!ja?.conflito&&v.postoLocal)postos.set(cpf,{...v,fonte:cvFonte(d,p),
                    contratos:cvUnique([...(ja?.contratos||[]),...contratos]),fontes:[...(ja?.fontes||[]),cvFonte(d,p)]});
            }
        }
        return {postos,avisos};
    }
    // Esclarecimentos da gestão podem explicar avos menores por afastamento. Usa apenas
    // texto integral já lido, do mesmo processo/contrato/exercício, anterior ao demonstrativo.
    // O número declarado da empresa e o do INSS precisam ser explícitos e somar 12.
    function cvEsclarecimentosAvos(documentos,pessoas,contexto) {
        const resultado=new Map(),conflitos=new Set(),porNome=new Map();
        const primeiros=new Map();for(const p of pessoas){const n=normalizar(p.nome).split(' ')[0];primeiros.set(n,(primeiros.get(n)||0)+1);}
        const incluirNome=(n,p)=>porNome.set(n,porNome.has(n)?null:p);
        for(const p of pessoas){const n=normalizar(p.nome);incluirNome(n,p);const primeiro=n.split(' ')[0];if(primeiros.get(primeiro)===1&&primeiro.length>=4)incluirNome(primeiro,p);}
        const nomes=[...porNome.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
        if(!nomes.length||!contexto.proad||!contexto.contrato||!contexto.ano)return resultado;
        const demonstrativos=documentos.filter(d=>cvPapelDe(d)==='demonstrativo').map(d=>Number(d.doc?.numero)).filter(n=>n>0);
        const limite=demonstrativos.length?Math.min(...demonstrativos):Infinity;
        for(const d of documentos){
            if(d.local||d.classeManual==='ignorar'||d.selecaoManual&&d.incluir===false||['sigec','demonstrativo'].includes(cvPapelDe(d)))continue;
            const numero=Number(d.doc?.numero);if(!numero||numero>=limite)continue;
            const sondagem=d.sondagem,paginas=d.lido&&d.paginas?.length?d.paginas:sondagem&&!sondagem.erro&&sondagem.totalPaginas===sondagem.paginas?.length?sondagem.paginas:[];
            for(const p of paginas){
                if(p.metodo==='ocr'||p.precisaOcr||!p.texto)continue;
                // Uma resposta da DIGEST pode citar CE-SELD no título e ter sido classificada
                // como saída SGCV pelo nome. A autoria vem do remetente do e-mail, antes de "Para:".
                const cabecalho=p.texto.split(/\bPara\s*:/i)[0].slice(0,1800);
                if(!/(?:^|\n)[^\n]{0,70}\b(?:SEGEST|DIGEST)\b[^\n]{0,50}<[^>\n ]+@[^>\n ]+\.jus\.br>/i.test(cabecalho))continue;
                const t=normalizar(p.texto);
                if(!/\b(?:segest|digest)\b/.test(t)||!t.includes(normalizar(contexto.proad)))continue;
                const contratos=[...t.matchAll(/\b(?:(?:\d{1,3}[.-])?\d{3,7}[/-](?:20\d{2}|\d{2})|20\d{2}[/-]\d{4,7}|\d{2}-\d{4,7}|\d{2}-?sr-?\d{3}|sr-?\d{2}-?\d{3})\b/g)].map(m=>m[0]);
                if(!contratos.some(c=>cvChaveContrato(c)===cvChaveContrato(contexto.contrato)))continue;
                const anos=[...new Set([...t.matchAll(/\b(?:ano(?: de)?|exercicio)\s+(20\d{2})\b/g)].map(m=>Number(m[1])))];
                if(anos.length!==1||anos[0]!==contexto.ano)continue;
                const sujeitos=[...t.matchAll(new RegExp('\\b('+nomes.join('|')+')\\s*[-–:]','g'))];
                for(let i=0;i<sujeitos.length;i++){
                    const m=sujeitos[i],pessoa=porNome.get(m[1]);if(!pessoa)continue;
                    const trecho=t.slice(m.index+m[0].length,sujeitos[i+1]?.index??t.length);
                    const valores=alvo=>[...new Set([...trecho.matchAll(new RegExp('\\b(1[0-2]|[0-9])\\s*/\\s*12\\s*(?:avos\\s*)?(?:(?:de\\s+)?responsabilidade\\s+)?d[ao]\\s+'+alvo+'\\b','g'))].map(x=>Number(x[1])))];
                    const empresa=valores('(?:empresa|empregador[ae]?)'),inss=valores('inss');
                    if(empresa.length!==1||inss.length!==1||empresa[0]+inss[0]!==12)continue;
                    const cpf=cvCpf(pessoa.cpf),novo={avosEmpresa:empresa[0],avosInss:inss[0],ano:contexto.ano,fonte:cvFonte(d,p),trecho,criterio:'Avos explicitamente atribuídos à empresa e ao INSS em esclarecimento da gestão; identificação única no pedido.'};
                    if(resultado.has(cpf)&&(resultado.get(cpf).avosEmpresa!==novo.avosEmpresa||resultado.get(cpf).avosInss!==novo.avosInss)){resultado.delete(cpf);conflitos.add(cpf);}
                    if(!conflitos.has(cpf))resultado.set(cpf,novo);
                }
            }
        }
        return resultado;
    }

    // Esclarecimento da empresa é evidência do critério declarado, sem provar
    // crédito bancário e sem substituir folha, guia ou manifestação da gestão.
    function cvEsclarecimentoAnterior(d,documentos) {
        if(d.local||!Number(d.doc?.numero))return false;
        const numero=Number(d.doc.numero),dem=documentos.filter(x=>cvPapelPeloNome(x).papel==='demonstrativo');
        if(dem.some(x=>Number(x.doc?.numero)>0&&numero>=Number(x.doc.numero)))return false;
        const limite=cvDataAnaliseSgcv(documentos);
        return !limite||!d.doc?.dataJuntada||d.doc.dataJuntada<=limite;
    }
    function cvPaginasEsclarecimento(d) {
        const ps=d.lido&&!d.erro?d.paginas:d.sondagem?.totalPaginas===d.sondagem?.paginas?.length?d.sondagem.paginas:[];
        return (ps||[]).filter(p=>!p.erro&&!p.precisaOcr&&p.texto&&!cvTextoLixo(p.texto)
            &&(!/^ocr/.test(p.metodo||'')||p.confianca>=65));
    }
    function cvVinculoEsclarecimento(d,documentos,contexto) {
        const processo=String(contexto.proad||'').match(/^(\d+)\/(20\d{2})$/);
        if(!processo||!contexto.contrato||!cvEsclarecimentoAnterior(d,documentos))return null;
        const escape=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        const contrato=new RegExp('\\b'+escape(normalizar(contexto.contrato))+'\\b');
        const ref=new RegExp('\\bproad\\s*[-/]?\\s*'+processo[1]+'\\s*[-/]\\s*'+processo[2]+'\\s*[-/]\\s*0*'+Number(d.doc.numero)+'\\b');
        const mesmoProcesso=new RegExp('\\b'+processo[1]+'\\s*[/\\-]\\s*'+processo[2]+'\\b');
        for(const p of cvPaginasEsclarecimento(d)){
            const t=normalizar(p.texto);
            if(contrato.test(t)&&mesmoProcesso.test(t))return {criterio:'Contrato e PROAD expressos na própria manifestação.',fonte:cvFonte(d,p)};
        }
        // A CI anterior à decisão deve nomear o contrato, o processo e o anexo.
        // Citação da certidão/demonstrativo posterior não autentica uma entrada.
        for(const g of documentos){
            if(g===d||g.local||g.classeManual==='ignorar'||g.classeManual==='referencia'||g.selecaoManual&&g.incluir===false
                ||!cvEsclarecimentoAnterior(g,documentos)||cvPapelPeloNome(g).papel==='saida_sgcv')continue;
            for(const p of cvPaginasEsclarecimento(g)){
                if(/^ocr/.test(p.metodo||''))continue;
                const t=normalizar(p.texto);
                if(/comunicacao interna[\s\S]{0,100}segest\s*\/\s*digest/.test(t)&&contrato.test(t)&&ref.test(t))
                    return {criterio:'Manifestação da contratada vinculada por CI SEGEST/DIGEST anterior à análise, com contrato, PROAD e número do anexo.',fonte:cvFonte(g,p)};
            }
        }
        return null;
    }
    function cvAplicarEsclarecimentosDocumentais(r,documentos) {
        const contexto=r.contexto,achados=[];
        if(!contexto||contexto.parcela!=='1ª parcela')return;
        for(const d of documentos){
            if(!d.incluir||cvClasse(d)==='ignorar'||cvClasse(d)==='referencia'||cvPapelDe(d)!=='esclarecimento')continue;
            const vinculo=cvVinculoEsclarecimento(d,documentos,contexto);if(!vinculo)continue;
            const ps=cvPaginasEsclarecimento(d),titulo=normalizar(ps.map(p=>p.texto.slice(0,1800)).join('\n'));
            if(!new RegExp('13[^a-z0-9]{0,6}salario\\s+(?:de\\s+)?'+contexto.ano+'\\b').test(titulo)
                ||!/\b1[ºªoa]?\s*parcela\b/.test(titulo))continue;
            const corte=ps.find(p=>p.texto.split(/\r?\n/).some(l=>/^(?:\d+\s*[-.)]\s*)?(?:os\s+)?calculos foram feitos ate novembro[,;\s]*ja a segunda parcela calculada ate dezembro[.!]?$/.test(normalizar(l))));
            if(corte)achados.push({tipo:'corte_avos_primeira_parcela',fonte:cvFonte(d,corte),vinculo,corte:contexto.ano+'-11-30',
                observacao:'A contratada declara cálculo da primeira parcela até novembro e da segunda até dezembro; a suficiência da justificativa depende de análise, sem aprovação automática.'});
            const complementos=ps.filter(p=>/pagamento complementar|13[^a-z0-9]{0,6}\s*salario complementar/.test(normalizar(p.texto)));
            if(complementos.length)achados.push({tipo:'complementos_informados',fontes:complementos.map(p=>cvFonte(d,p)),vinculo,
                observacao:'A manifestação informa complementos na folha de dezembro. Confirmar folha e efetivação bancária antes de incorporá-los à proposta; declaração e captura de tela não comprovam, sozinhas, o crédito.'});
        }
        r.esclarecimentosDocumentais=achados;
        const cortes=achados.filter(a=>a.tipo==='corte_avos_primeira_parcela');let anotados=0;
        if(cortes.length){
            const a=cortes[0];
            for(const l of r.linhas){
                if(l.exameCct?.avosOk!==false||l.exameCct.justificativaAvos||l.avos==null||l.datasAmbiguas)continue;
                const fim=l.fim&&l.fim<a.corte?l.fim:a.corte,ateNovembro=cvAvos(l.inicio,fim,contexto.ano);
                if(ateNovembro==null||ateNovembro!==l.exameCct.avosFolha)continue;
                l.exameCct.esclarecimentoDocumental={...a,avosAteNovembro:ateNovembro,avosAnuais:l.avos};anotados++;
                l.evidencias.push({tipo:'esclarecimento_empresa',fonte:a.fonte});
                l.pendencias.push(`A contratada declara cálculo até novembro em ${cvFonteTxt(a.fonte)}. A folha (${ateNovembro}/12) coincide com esse corte; o período anual informado resulta em ${l.avos}/12. Confirmar a suficiência da justificativa. A diferença numérica permanece registrada.`);
            }
            if(anotados){
                const c=r.checklist.find(c=>c.id==='C26');if(c)c.obs+=` Para ${anotados} trabalhador(es), os avos da folha coincidem com o corte até novembro declarado pela contratada em ${cvFonteTxt(a.fonte)}, vinculado por ${cvFonteTxt(a.vinculo.fonte)}. A justificativa foi localizada; a diferença numérica e a revisão do critério permanecem registradas.`;
                r.informacoes.push(`Justificativa da empresa localizada: ${anotados} diferença(s) de avos coincidem com o corte até novembro informado em ${cvFonteTxt(a.fonte)}. Isso explica o critério da folha, sem aprovar automaticamente o cálculo.`);
            }
        }
        if(achados.some(a=>a.tipo==='complementos_informados'))r.informacoes.push('A manifestação da empresa informa complementos na folha de dezembro. Os valores propostos permanecem baseados nas fontes de pagamento já conferidas; os complementos exigem confronto próprio de folha e banco.');
    }

    function cvCompatibilizarCustos(c,contexto) {
        const contratoOk=!!c.contrato&&cvChaveContrato(c.contrato)===cvChaveContrato(contexto.contrato),cnpjOk=!!c.cnpj&&(!contexto.cnpj||c.cnpj===contexto.cnpj);
        const fora=!!contexto.ano&&c.periodos.length>0&&!c.periodos.some(p=>p.inicio<=`${contexto.ano}-12-31`&&(!p.fim||p.fim>=`${contexto.ano}-01-01`));
        const data=contexto.dataReferencia||`${contexto.ano}-${contexto.parcela==='1ª parcela'?'11-30':'12-20'}`;
        const naData=c.periodos.some(p=>p.inicio<=data&&(!p.fim||p.fim>=data));
        const ok=contratoOk&&cnpjOk&&!fora&&!c.leituraLimitada;
        return {...c,compativel:ok,identidadeConferida:contratoOk&&cnpjOk&&!c.leituraLimitada,dataReferencia:data,aplicavelNaReferencia:ok&&naData,vigenciaConferida:false,
            motivo:fora?`Planilha de custos lida, mas não aplicada: vigência ${c.periodos.map(p=>p.inicio+' a '+(p.fim||'em diante')).join('; ')} fora do exercício do 13º (${contexto.ano}).`:!contratoOk?`Custos do contrato ${c.contrato||'não identificado'}; pedido ${contexto.contrato||'não identificado'}.`:!cnpjOk?'CNPJ da planilha não validado ou diferente da solicitação.':c.leituraLimitada?'Leitura da planilha limitada; conferir a fonte antes de aplicar custos.':!naData&&!c.periodos.length&&c.vigenciasSemData?.length?`Vigência na planilha: “${c.vigenciasSemData.at(-1)}”. Sem data informada, a planilha não foi aplicada em ${data.split('-').reverse().join('/')}.`:'',
            observacaoVigencia:'Vigência de aplicação extraída do conteúdo da planilha. Confirmar o instrumento coletivo, o posto e eventuais médias antes de concluir.'};
    }
    function cvChaveMunicipio(s) {
        return normalizar(s).replace(/^(?:trt\s*(?:\/?\s*mg|3)?\s*[-–:]+\s*|forum\s+(?:trabalhista\s+)?(?:de\s+)?|vara do trabalho de\s+|vt\s+(?:de\s+)?)/, '').replace(/\s*(?:[-–]|\/)\s*(?:ac|al|ap|am|ba|ce|df|es|go|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)$/, '').replace(/[^a-z]/g, '');
    }
    function cvVincularCusto(custos,p,contexto,postoDigest='') {
        const chavePosto=s=>tokensPosto(String(s||'').replace(/\binsal\b\.?/gi,'insalubridade'));
        const referencia=p.fim&&p.fim<`${contexto.ano}-12-20`?p.fim:`${contexto.ano}-${contexto.parcela==='1ª parcela'?'11-30':'12-20'}`;
        const vinculaveis=custos.filter(c=>c.compativel).flatMap(c=>c.registros.map(r=>({...r,versaoCustos:c,referencia})));
        if(!vinculaveis.length&&custos.some(c=>c.identidadeConferida))return {custo:null,candidatos:0,variantes:0,
            motivo:'Não há planilha de custos/CCT com vigência aplicável ao pedido. '+cvUnique(custos.filter(c=>c.identidadeConferida).map(c=>c.motivo).filter(Boolean)).join(' ')};
        const versoes=custos.filter(c=>c.compativel),comVigencia=versoes.filter(c=>c.periodos.length);
        if(versoes.length&&comVigencia.length===versoes.length&&!comVigencia.some(c=>c.periodos.some(v=>v.inicio<=referencia&&(!v.fim||v.fim>=referencia)))){
            const br=d=>String(d).split('-').reverse().join('/'),faixas=cvUnique(comVigencia.flatMap(c=>c.periodos.map(v=>br(v.inicio)+' a '+(v.fim?br(v.fim):'em diante'))));
            return {custo:null,candidatos:0,variantes:0,motivo:`Planilha de custos lida e contrato/CNPJ conferidos, mas a vigência de aplicação (${faixas.join('; ')}) não cobre a referência de ${br(referencia)}. O salário não foi comparado com essa versão.`};
        }
        let candidatos=vinculaveis.filter(c=>p.posto&&p.municipio?chavePosto(c.posto)===chavePosto(p.posto)&&cvChaveMunicipio(c.municipio)===cvChaveMunicipio(p.municipio):chavePosto(`${c.posto} ${c.municipio}`)===chavePosto(postoDigest||p.postoLocal));
        // O pedido pode omitir a jornada e escrever "com acúmulo"; o ateste do mesmo CPF traz o posto
        // completo da contratação. Só aceita texto completo igual, na mesma cidade, sem aproximar valores.
        if(!candidatos.length&&postoDigest)candidatos=vinculaveis.filter(c=>(!p.municipio||cvChaveMunicipio(c.municipio)===cvChaveMunicipio(p.municipio))&&chavePosto(`${c.posto} ${c.municipio}`)===chavePosto(postoDigest));
        // Posto descrito com os adicionais ("Servente 30h + 40% insalubridade + GAF"): casa com o posto-base da mesma cidade.
        if(!candidatos.length&&p.posto&&p.municipio){const base=s=>tokensPosto(String(s).split('+')[0]);candidatos=vinculaveis.filter(c=>cvChaveMunicipio(c.municipio)===cvChaveMunicipio(p.municipio)&&(base(c.posto)===base(p.posto)||tokensPosto(c.posto)===base(p.posto)));}
        // Cidade com uma letra a menos ou trocada no pedido ("GUNHAES" = Guanhães): casa se houver uma única cidade assim na planilha.
        if(!candidatos.length&&p.posto&&p.municipio){
            const alvo=cvChaveMunicipio(p.municipio),dist1=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<5)return false;let i=0,j=0,dif=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++dif>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}return dif+(a.length-i)+(b.length-j)<=1;};
            const cidades=[...new Set(vinculaveis.map(c=>cvChaveMunicipio(c.municipio)))].filter(c=>dist1(c,alvo));
            if(cidades.length===1){const base=s=>tokensPosto(String(s).split('+')[0]);candidatos=vinculaveis.filter(c=>cvChaveMunicipio(c.municipio)===cidades[0]&&(tokensPosto(c.posto)===tokensPosto(p.posto)||base(c.posto)===base(p.posto)));if(candidatos.length)p.cidadeAproximada=candidatos[0].municipio;}
        }
        const vigentes=candidatos.filter(c=>c.versaoCustos.periodos.some(x=>x.inicio<=referencia&&(!x.fim||x.fim>=referencia)));
        const disponiveis=vigentes.length?vigentes:candidatos.filter(c=>!c.versaoCustos.periodos.length);
        const grupos=new Map();
        for(const c of disponiveis){const k=JSON.stringify([tokensPosto(c.posto),normalizar(c.municipio),c.base,c.total,c.cct,c.dataBase]);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(c);}
        if(grupos.size!==1)return {custo:null,candidatos:candidatos.length,variantes:grupos.size,motivo:grupos.size>1?'Custos diferentes para o mesmo posto e período; revisar as versões.':candidatos.length?'Nenhuma versão do custo com vigência aplicável identificada para a data de referência.':'Posto/localidade não associados às planilhas de custos.'};
        const iguais=[...grupos.values()][0].sort((a,b)=>(b.versaoCustos.vigenciaInicio||'').localeCompare(a.versaoCustos.vigenciaInicio||'')),c=iguais[0],v=c.versaoCustos;
        const {versaoCustos,...registro}=c;
        return {custo:{...registro,vigenciaInicio:v.vigenciaInicio,vigenciaFim:v.vigenciaFim,periodos:v.periodos,vigenciaPendente:!vigentes.length,memoria:!!v.memoria,
            fontesEquivalentes:iguais.slice(1).map(x=>x.fonte),criterioVinculo:'Contrato, CNPJ, posto, município, vigência de aplicação e valores coincidentes.'},candidatos:candidatos.length,variantes:1,motivo:''};
    }
    function cvConferirCct(p,f,custo,avos,contexto) {
        const primeira=contexto.parcela==='1ª parcela',validade=!!custo&&!custo.vigenciaPendente;
        const baseCctOk=validade&&f?.salarioMes!=null&&custo.base!=null?f.salarioMes+1>=custo.base:null;
        // v0.7.6: índice lido como 12,006 no lugar de 12,000 (OCR) conta como 12.
        const avosLidos=Number.isFinite(f?.avos)&&Math.abs(f.avos-Math.round(f.avos))<0.01?Math.round(f.avos):f?.avos;
        const avosFolha=Number.isInteger(avosLidos)&&avosLidos>=0&&avosLidos<=12?avosLidos:null;
        const avosOk=avos!=null&&avosFolha!=null?avos===avosFolha:null;
        const rubricasConhecidas=!!f?.rubricas?.length&&!f?.desconhecidas?.length;
        const adicional=x=>{const t=normalizar(x.descricao);
            // v0.7.12: "13º. Salário Integral" é a rubrica básica; "integ" vale só para adicionais ("Periculosidade 13º Integ.").
            if(/\b13\D{0,4}sal[a-z]*\b/.test(t)&&!/adic|media|med\.|vantag|periculos|insalub|gratific|noturn|extra|dsr/.test(t))return false;
            return /adic|media|vantag|integ|periculos|insalub|gratific|noturn|\bac\s*fun|acumulo/i.test(t);};
        const base13=rubricasConhecidas?f.rubricas.filter(x=>x.regra?.tipo==='provento13'&&!adicional(x)).reduce((s,x)=>s+x.valor,0):null;
        const baseEsperadaCheia=f?.salarioMes!=null&&avosFolha!=null?Math.round(f.salarioMes*avosFolha/12/(primeira?2:1)):null;
        // v0.7.9: na 2ª parcela, há folha com só a metade do 13º na rubrica básica (Plansul) e folha com o 13º inteiro (APPA).
        const baseEsperada=contexto.parcela==='2ª parcela'&&base13!=null&&baseEsperadaCheia!=null&&base13<baseEsperadaCheia*0.75?Math.round(baseEsperadaCheia/2):baseEsperadaCheia;
        // v0.7.6: pagar menos que o salário-base proporcional é divergência; pagar mais costuma ser adicional fixo
        // (insalubridade, GAF) somado na mesma rubrica do 13º, e fica para conferir a composição.
        let base13Ok=base13!=null&&baseEsperada!=null?(Math.abs(base13-baseEsperada)<=1?true:base13<baseEsperada?false:null):null;
        const remuneracao=validade&&custo.total!=null&&avosFolha!=null?Math.round(custo.total*avosFolha/12):null;
        const esperado=remuneracao==null?null:primeira?Math.round(remuneracao/2):contexto.parcela==='integral'?remuneracao:f?.antecipacao!=null?remuneracao-f.antecipacao:null;
        const adicionaisReferencia=custo?.total!=null&&custo?.base!=null&&avosFolha!=null?Math.round((custo.total-custo.base)*avosFolha/12/(primeira?2:1)):null;
        const adicionaisFolha=rubricasConhecidas?f.rubricas.filter(x=>x.regra?.tipo==='provento13'&&adicional(x)).reduce((s,x)=>s+x.valor,0):null;
        // v0.7.6: adicionais fixos da planilha (insalubridade, GAF) somados na rubrica básica do 13º. Quando o que excede o
        // salário-base proporcional cabe nos adicionais de referência, o salário-base está pago e o excedente conta como adicional.
        const embutidos=base13Ok==null&&base13!=null&&baseEsperada!=null&&adicionaisReferencia>0&&base13>baseEsperada+1&&base13-baseEsperada<=adicionaisReferencia+100?base13-baseEsperada:0;
        if(embutidos)base13Ok=true;
        const adicionaisPagos=adicionaisFolha!=null?adicionaisFolha+embutidos:null;
        // Médias e natureza dos adicionais permanecem pendentes; não se convertem em negativa automática.
        const adicionaisARevisar=adicionaisReferencia!=null&&adicionaisPagos!=null&&adicionaisPagos+1<adicionaisReferencia;
        const parcelaDevidaOk=avosOk===false||base13Ok===false?false:avosOk===true&&base13Ok===true?true:null;
        return {baseCctOk,avosFolha,avosOk,base13,baseEsperada,base13Ok,esperado,adicionaisReferencia,adicionaisFolha,adicionaisNaRubricaBasica:embutidos||null,adicionaisPagos,adicionaisARevisar,parcelaDevidaOk,
            criterioCct:'Piso: salário igual ou superior, com tolerância de R$ 0,01. Avos confrontados com o período TRT3. Adicionais variáveis exigem memória das médias. A referência CCT não altera a proposta de liberação.',
            fundamento:'Decreto 10.854/2021, arts. 76 a 78',urlFundamento:'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm'};
    }

    function cvMemorizarCustos(documentos,contexto) {
        const lidos=documentos.filter(d=>d.incluir&&cvPapelDe(d)==='custos'&&d.lido&&!d.erro&&!d.memoriaCustos);if(!lidos.length)return;
        const memoria=lerJson('cv_custos_contratos_v2',{versao:2,contratos:{}}),chave=contexto.cnpj+'|'+normalizar(contexto.contrato);
        const anteriores=memoria.contratos?.[chave],catalogo=[],formulas=[],mapa=new Map(),docs=[];
        // O histórico pertence ao contrato. TAs de outros exercícios ficam guardadas,
        // mas cvCompatibilizarCustos continua impedindo seu uso no exercício errado.
        const custos=lidos.map(d=>({d,c:cvCustos(d,contexto)})).filter(x=>x.c.identidadeConferida);
        if(!custos.length)return;
        for(const {d,c} of custos){
            const indices=c.registros.map(r=>{
                const formula=r.fonte.formulaOrigem||'';if(!formulas.includes(formula))formulas.push(formula);
                const linha=[r.posto,r.municipio,r.base,r.total,r.cct||'',r.dataBase||'',r.fonte.celula||'',formulas.indexOf(formula)],k=JSON.stringify(linha);
                if(!mapa.has(k)){mapa.set(k,catalogo.length);catalogo.push(linha);}return mapa.get(k);
            });
            docs.push({nome:d.doc.descricao,hash:d.hash||'',contrato:c.contrato,cnpj:c.cnpj,periodos:c.periodos,vigenciaInicio:c.vigenciaInicio,vigenciaFim:c.vigenciaFim,indices});
        }
        // Só substitui versões presentes: importar uma TA nova não apaga o histórico já memorizado.
        if(anteriores?.documentos?.length){
            const nomes=new Set(docs.map(d=>d.nome));
            for(const d of anteriores.documentos.filter(d=>!nomes.has(d.nome))){
                const indices=d.indices.map(i=>{const a=[...anteriores.registros[i]],f=anteriores.formulas?.[a[7]]||'';if(!formulas.includes(f))formulas.push(f);a[7]=formulas.indexOf(f);const k=JSON.stringify(a);if(!mapa.has(k)){mapa.set(k,catalogo.length);catalogo.push(a);}return mapa.get(k);});docs.push({...d,indices});
            }
        }
        memoria.versao=2;memoria.contratos||={};memoria.contratos[chave]={atualizadoEm:new Date().toISOString(),registros:catalogo,formulas,documentos:docs};
        try{gravarJson('cv_custos_contratos_v2',memoria);cvLog('custos_memorizados',{contrato:contexto.contrato,cnpj:contexto.cnpj,versoes:docs.length,registros:catalogo.length,bytes:JSON.stringify(memoria.contratos[chave]).length});}catch(e){cvLog('memoria_custos_indisponivel',e.message);}
    }
    function cvRestaurarCustos(contexto) {
        if(!contexto.cnpj||!contexto.contrato)return;
        const m=lerJson('cv_custos_contratos_v2',null),chave=contexto.cnpj+'|'+normalizar(contexto.contrato);
        // Preserva os catálogos antigos: a mesma contratação pode ter sido memorizada com ponto,
        // hífen ou barra. Restaura somente documentos do mesmo CNPJ e da mesma chave de contrato.
        const pacotes=m?.versao===2?Object.entries(m.contratos||{}).filter(([k,x])=>k===chave||x?.documentos?.some(v=>v.cnpj===contexto.cnpj&&cvChaveContrato(v.contrato)===cvChaveContrato(contexto.contrato)))
            .sort((a,b)=>String(b[1].atualizadoEm||'').localeCompare(String(a[1].atualizadoEm||''))).map(([,x])=>x):[];
        let n=0;
        for(const x of pacotes){
        if(!x?.documentos||!Array.isArray(x.registros))continue;
        for(const [i,v] of x.documentos.entries()){
            if((CV.custosIgnorados||[]).includes(v.nome)||v.cnpj!==contexto.cnpj||cvChaveContrato(v.contrato)!==cvChaveContrato(contexto.contrato)||CV.documentos.some(d=>cvPapelDe(d)==='custos'&&(d.doc.descricao===v.nome||v.hash&&d.hash===v.hash)))continue;
            const id='memoria-custos-'+contexto.cnpj+'-'+n,doc={numero:'memória',descricao:v.nome},fonte={documento:id,origem:'local',numero:'memória',arquivo:v.nome,metodo:'memória da planilha',pagina:null};
            const registros=v.indices.map(j=>x.registros[j]).filter(a=>Array.isArray(a)&&a.length>=6&&Number.isSafeInteger(a[2])&&Number.isSafeInteger(a[3])).map(a=>({posto:a[0],municipio:a[1],base:a[2],total:a[3],cct:a[4],dataBase:a[5],fonte:{...fonte,aba:'Módulo1',celula:a[6],formulaOrigem:x.formulas?.[a[7]]||null}}));
            if(!registros.length)continue;
            const periodos=(v.periodos||[]).map(p=>({...p,fonte:{...fonte,aba:'Cadastro Pedidos',celula:p.fonte?.celula||'I3',formulaOrigem:p.fonte?.formulaOrigem||null}}));
            CV.documentos.push({id,doc,local:true,memoriaCustos:true,incluir:true,lido:true,erro:'',papel:'custos',classeManual:'fonte',paginas:[],abas:[],bytes:null,hash:v.hash||'',
                custosExtraidos:{contrato:v.contrato,cnpj:v.cnpj,vigenciaInicio:v.vigenciaInicio,vigenciaFim:v.vigenciaFim,periodos,registros,fonte,leituraLimitada:false},
                motivoSelecao:'Custos reutilizados da memória deste contrato; o arquivo original pode ser readicionado para atualizar.'});n++;
        }
        }
        if(n)cvLog('custos_restaurados',{contrato:contexto.contrato,versoes:n});
    }
    function cvMontarPlano(pedido,contexto,documentos) {
        const primeira=contexto.parcela==='1ª parcela',fontes=documentos.filter(d=>d.incluir&&cvClasse(d)!=='ignorar'&&cvClasse(d)!=='referencia');
        const papeis=n=>n<=33?['pedido','folha',...([24,25,26,30,31,32].includes(n)?['custos']:[]),...([27,33].includes(n)?['fgts',...(primeira?[]:['s5001'])]:[])]:n<=43?['pagamento','folha']:n<=45?['dctfweb']:n<=47?['folha','s5001']:['fgts','folha'];
        const itens=CV_CHECKLIST.filter(([n])=>!(primeira?[28,29,30,31,32,33,39,40,41,42,43,44,45,46,47]:[22,23,24,25,26,27,34,35,36,37,38]).includes(n)).map(([n,grupo,texto])=>{
            const tipos=papeis(n),docs=fontes.filter(d=>tipos.includes(cvPapelDe(d)));
            return {id:'C'+n,grupo,texto,documentos:docs.map(d=>({id:d.id,nome:d.doc.descricao,numero:d.doc.numero,memoria:!!d.memoriaCustos})),faltantes:tipos.filter(p=>!docs.some(d=>cvPapelDe(d)===p))};
        });
        const total=pedido.lista.every(p=>p.solTot!=null)?pedido.lista.reduce((s,p)=>s+p.solTot,0):null;
        return {em:new Date().toISOString(),proad:CV.contexto,ano:contexto.ano,parcela:contexto.parcela,assunto:{id:'13',nome:'13º salário'},
            periodo:cvPeriodoPlano(pedido,contexto.ano,contexto.parcela),requerimento:pedido.requerimento||'',dataPedido:pedido.dataPedido||'',docPedido:pedido.fonte?.numero||'',contrato:contexto.contrato,empresa:contexto.empresa||pedido.empresa,cnpj:contexto.cnpj,trabalhadores:pedido.lista.length,totalSolicitado:total,identificacao:contexto.identificacao,itens,
            fontesSaldo:fontes.filter(d=>cvPapelDe(d)==='sigec').map(d=>({id:d.id,nome:d.doc.descricao})),faltantes:cvUnique(itens.flatMap(i=>i.faltantes))};
    }
    function cvRenderPlano() {
        const el=raiz?.querySelector('#cv-plano');if(!el||!CV.plano)return;
        const p=CV.plano;el.hidden=false;
        const per=p.periodo,parcelaTxt=p.parcela==='integral'?'integral (1ª e 2ª parcelas)':p.parcela;
        el.innerHTML=`<div class="cv-aviso cv-assunto"><b class="cv-assunto-titulo">Do que se trata: resgate da conta vinculada para o 13º salário de ${esc(p.ano)}</b><dl>
          <dt>Parcela</dt><dd>${esc(parcelaTxt)}${per?' — '+esc(per.pagamentos):''}</dd>
          <dt>Período</dt><dd>${per?esc(per.texto)+(per.parciais?` · ${per.parciais} trabalhador(es) com período parcial no ano: ${esc(per.detalheParciais.slice(0,6).join('; '))}${per.parciais>6?'…':''}`:' · todos com o ano inteiro'):'a identificar na solicitação'}</dd>
          ${CV.fiscalizacao?.escolhido?`<dt>Origem</dt><dd>PROAD de fiscalização da conta vinculada: este pedido está nos docs. ${esc(CV.fiscalizacao.escolhido.inicio)} a ${esc(CV.fiscalizacao.escolhido.fim)}${CV.fiscalizacao.escolhido.proad?' (PROAD '+esc(CV.fiscalizacao.escolhido.proad)+')':''}; ${esc(CV.fiscalizacao.pedidos.length-1)} outro(s) pedido(s) e as retenções mensais ficam de fora.</dd>`:''}
          <dt>Solicitação</dt><dd>${p.requerimento?esc(p.requerimento)+', ':''}${p.dataPedido?'de '+esc(cvDataBr(p.dataPedido))+', ':''}${p.docPedido&&p.docPedido!=='arquivo'?'doc. '+esc(p.docPedido):'arquivo enviado'}</dd></dl>
          <b>Exercício ${esc(p.ano)} · ${esc(p.parcela)}</b> — ${esc(p.empresa||'Empresa não identificada')}<br>Contrato ${esc(p.contrato)} · PROAD ${esc(p.proad)} · ${p.trabalhadores} trabalhadores · R$ ${cvRs(p.totalSolicitado)} solicitados.<br>O ano é o do 13º indicado na solicitação, mesmo quando o PROAD foi aberto em outro ano. Os períodos e avos de cada trabalhador são conferidos individualmente.<br>Vou comparar pedido, folha, saldo retido, FGTS, INSS e pagamentos. No resultado, cada etapa mostrará quantos conferem, quantos divergem e quantos ainda precisam de documento ou leitura.${p.identificacao?.conjunto?'<br>O pedido traz a 1ª e a 2ª parcelas juntas, por isso será conferido como 13º integral.':''}${p.identificacao?.evidencias?.some(e=>/CNPJ da contratada obtido/.test(e.tipo))?'<br>A solicitação não traz o CNPJ; usei o da folha.':''}</div>
            <details><summary>O que será conferido (${p.itens.length} itens) e documentos utilizados</summary><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Item</th><th>Conferência</th><th>Documentos selecionados</th><th>Falta identificar</th></tr></thead><tbody>${p.itens.map(i=>`<tr><td>${i.id}</td><td>${esc(i.texto)}</td><td>${i.documentos.map(d=>`${d.memoria?'Memória: ':d.numero==='arquivo'?'Local: ':'Doc. '+esc(d.numero)+': '}${esc(d.nome)}`).join('<br>')||'—'}</td><td>${i.faltantes.map(x=>esc(CV_NOMES_PAPEL[x]||x)).join(', ')||'Fontes selecionadas'}</td></tr>`).join('')}</tbody></table></div><p class="cv-ajuda">Saldo do SIGEC: ${p.fontesSaldo.map(d=>esc(d.nome)).join('; ')||'nenhum relatório encontrado; sem ele, a proposta fica limitada ao pedido e ao valor pago'}. Ter o documento não basta: o conteúdo dele é conferido na leitura.</p></details>`;
    }
    function cvAplicarGabarito(r,d) {
        const dem=lerDemonstrativo(d.texto||'');if(!dem.linhas.size)return false;
        for(const l of r.linhas){
            const g=dem.linhas.get(cvFmtCpf(l.cpf));l.gabarito=g||null;l.confere=g&&l.total!=null?l.lib13===Math.round(g.lib13*100)&&l.encargos===Math.round(g.libEnc*100):null;
            if(!g||l.confere!==false&&l.total!=null){l.diferencaSgcv='';continue;}
            const g13=Math.round(g.lib13*100),gEnc=Math.round(g.libEnc*100);
            const pagoDocumentado=l.pago!=null&&l.folha?.basesConferem&&l.liquidoOk===true&&l.efetivadoOk===true&&l.lib13===l.pago&&g13>l.pago;
            l.diferencaSgcv=l.total==null?'O robô não fez proposta para este trabalhador (veja as pendências); a SGCV decidiu com base na análise do processo.'
                :l.lib13>g13&&l.semSaldo?'A SGCV liberou menos porque limitou ao saldo retido, que não está legível nos documentos lidos pelo robô.'
                :l.lib13>g13&&l.saldo13!=null&&g13<l.saldo13&&l.pago!=null&&g13<l.pago?'A SGCV liberou menos que o pedido, o pago e o saldo lidos pelo robô; confira a justificativa no Demonstrativo.'
                :pagoDocumentado?`A folha (${cvFonteTxt(l.folha.fonte)}) e o pagamento (${cvFonteTxt(l.pagamento.fonte)}) comprovam R$ ${cvRs(l.pago)}; a SGCV registra R$ ${cvRs(g13)}, diferença de R$ ${cvRs(g13-l.pago)}. A proposta preserva o valor documentado. Conferir eventual complemento ou justificativa da SGCV.${l.semSaldo?' O saldo retido ainda precisa ser confirmado.':''}`
                :l.lib13!==g13?'O 13º difere: confira o valor pago na folha e o saldo retido deste trabalhador.'
                :dem.pct&&r.pedido?.pct!=null&&Math.abs(dem.pct-r.pedido.pct)>0.00005?`Só os encargos diferem: a SGCV aplicou ${(dem.pct*100).toFixed(2).replace('.',',')}% e o pedido informa ${(r.pedido.pct*100).toFixed(2).replace('.',',')}%.`
                :gEnc!==l.encargos?`Só os encargos diferem: robô R$ ${cvRs(l.encargos)}${l.baseEncargos!=null?' sobre a base de R$ '+cvRs(l.baseEncargos):''}${l.memoriaEncargos?.avos?' ('+l.memoriaEncargos.avos+'/12 avos)':''}; SGCV R$ ${cvRs(gEnc)}; diferença R$ ${cvRs(gEnc-l.encargos)}. Confira a base, adicionais, avos e saldo. O resultado da SGCV não altera esta base.`:'';
        }
        r.gabarito={documento:d.id,iguais:r.linhas.filter(l=>l.confere===true).length,comparados:r.linhas.filter(l=>l.gabarito).length,total:[...dem.linhas.values()].reduce((s,l)=>s+Math.round(l.lib*100),0),criterio:'Comparação posterior. Os valores da SGCV não alimentam o cálculo independente.',
            divergentes:r.linhas.filter(l=>l.confere===false).length,semCalculo:r.linhas.filter(l=>l.gabarito&&l.total==null).length,
            iguais13:r.linhas.filter(l=>l.gabarito&&l.lib13===Math.round(l.gabarito.lib13*100)).length,taxaSgcv:dem.pct,taxaPedido:r.pedido?.pct??null,numero:dem.numero};
        // A taxa aplicada pela SGCV fica guardada por contrato e serve de alerta nas próximas conferências.
        if(dem.pct&&r.contexto?.contrato){const taxas=lerJson('cv_taxas_sgcv',{});taxas[cvDig(r.contexto.contrato)]={pct:dem.pct,demonstrativo:dem.numero,proad:CV.contexto,em:new Date().toISOString()};gravarJson('cv_taxas_sgcv',taxas);}
        if(dem.pct&&r.pedido?.pct!=null&&Math.abs(dem.pct-r.pedido.pct)>0.00005)r.avisos.push(`A SGCV aplicou encargos de ${(dem.pct*100).toFixed(2).replace('.',',')}% (Demonstrativo ${dem.numero}); o pedido informa ${(r.pedido.pct*100).toFixed(2).replace('.',',')}%. Por isso os encargos diferem mesmo quando o 13º é igual.`);
        return true;
    }
    async function cvCompararComSgcv(r) {
        if(r.erro)return;
        const ciclo=CV.ciclo||0;
        const d=CV.documentos.filter(d=>cvPapelDe(d)==='demonstrativo').at(-1);if(!d)return;
        try{cvProgresso('Cálculo independente concluído. Comparando com o Demonstrativo da SGCV…');await cvLerDoc(d,cvProgresso);cvValidarCiclo(ciclo);if(d.erro)throw new Error(d.erro);cvAplicarGabarito(r,d);cvLog('comparacao_posterior_sgcv',r.gabarito||{erro:'Demonstrativo não reconhecido'});}catch(e){if(ciclo!==(CV.ciclo||0))throw e;r.avisos.push('Comparação com a SGCV não concluída: '+e.message);}
    }
    function cvCapturarRescisao(){
        const atual=!!CV.rescisao&&!CV.invalidacao&&!CV.ocupado;
        return JSON.parse(cvJSON({formato:CV.versaoDiagnostico,robo:VERSAO,geradoEm:new Date().toISOString(),proad:CV.contexto,modulo:'rescisao',
            ambiente:{navegador:navigator.userAgent,pdfjs:typeof pdfjsLib!=='undefined',ocr:typeof Tesseract!=='undefined',planilhas:typeof XLSX!=='undefined'},
            selecao:CV.resSelecaoContexto||null,leitura:cvResumoLeitura(),documentos:cvDocumentosDiagnostico(),eventos:CV.eventos,
            resultado:atual?CV.rescisao:null,resultadoAtual:atual,invalidacao:CV.invalidacao||null,capturaId:'CV-R-'+proadNoArquivo(CV.contexto)+'-'+Date.now()}));
    }
    function cvCapturarSnapshot() {
        const dados={formato:CV.versaoDiagnostico,robo:VERSAO,motorPrevidenciario:'2.5.35 (leitores preservados)',geradoEm:new Date().toISOString(),proad:CV.contexto,modulo:'decimo',
            ambiente:{navegador:navigator.userAgent,pdfjs:typeof pdfjsLib!=='undefined',ocr:typeof Tesseract!=='undefined',planilhas:typeof XLSX!=='undefined'},
            regrasRubricas:CV.regras,selecao:CV.selecao,plano:CV.plano||null,leitura:cvResumoLeitura(),documentos:cvDocumentosDiagnostico(),eventos:CV.eventos,resultado:CV.resultado,revisoes:CV.revisoes,resultadoAtual:!CV.invalidacao&&!!CV.resultado};
        dados.capturaId='CV-'+proadNoArquivo(CV.contexto)+'-'+Date.now();return JSON.parse(cvJSON(dados));
    }
    function cvGuardarUltimaConferencia() {
        if(!CV.resultado||CV.resultado.erro)return;
        CV.invalidacao=null;CV.ultimaConferencia=cvCapturarSnapshot();
    }
    function cvDescartarConferenciaPersistida() {
        try{GM_deleteValue('cv_ultima_conferencia_v2');}catch(_){}
    }
    function cvSnapshotExportacao() {
        if(CV.resultado&&!CV.resultado.erro){cvGuardarUltimaConferencia();return JSON.parse(cvJSON(CV.ultimaConferencia));}
        const ultimo=CV.ultimaConferencia;
        if(!ultimo?.resultado||ultimo.proad!==(CV.contexto||proadDaPagina()?.numero))throw new Error('Conclua uma conferência antes de exportar o pacote.');
        const copia=JSON.parse(cvJSON(ultimo));copia.resultadoAtual=false;copia.avisoExportacao='Última conferência concluída, anterior às alterações atuais.';copia.invalidacao=CV.invalidacao||null;return copia;
    }
    function cvAtualizarPacote() {
        const b=raiz?.querySelector('#cv-pacote');if(b)b.disabled=CV.ocupado||!(CV.resultado&&!CV.resultado.erro||CV.ultimaConferencia?.resultado&&CV.ultimaConferencia.proad===(CV.contexto||proadDaPagina()?.numero));
        const atual=!!CV.resultado&&!CV.resultado.erro&&!CV.invalidacao;
        raiz?.querySelectorAll('[data-acao="cv-excel"], [data-acao="baixar-13"], [data-acao="cv-copiar"], [data-acao="cv-copiar-check"]').forEach(el=>{
            el.disabled=CV.ocupado||!atual;
            el.title=atual?'Baixar ou copiar a conferência atual.':'Conclua a conferência para habilitar. Alterações nas fontes exigem nova análise.';
        });
        const atualRes=CV.eventoAtivo==='rescisao'&&!!CV.rescisao&&!CV.invalidacao;
        raiz?.querySelectorAll('[data-acao="cv-rescisao-excel"],[data-acao="cv-rescisao-modelo"],[data-acao="cv-rescisao-zip"],[data-acao="cv-rescisao-json"]').forEach(el=>{
            el.disabled=CV.ocupado||!atualRes;
            el.title=atualRes?'Exportar a análise atual, inclusive pendências.':'Conclua a análise da rescisão para habilitar.';
        });
        const ocr=raiz?.querySelector('[data-acao="cv-rever-ocr"]');if(ocr)ocr.disabled=CV.ocupado||!atual;
    }

    function cvArquivosDiagnostico(d,base,originais=[]) {
        const arquivos=[{nome:base+'/diagnostico.json',dados:cvJSON(d)},{nome:base+'/LEIA-ME.txt',dados:`Conferência ${d.capturaId||''}\r\nCaptura: ${d.geradoEm}\r\n${d.modulo==='rescisao'?(d.resultadoAtual?'Análise de rescisão concluída; pendências não significam quitação.':'Diagnóstico de leitura sem análise atual de rescisão.'):d.resultadoAtual===false?'Última conferência concluída; existem alterações posteriores.':'Conferência concluída.'}\r\nOs valores da SGCV são usados somente para comparação posterior. Campos pendentes não são comprovação. Textos vazios são omitidos.\r\n`}];
        for(const x of d.documentos||[]){
            const nome=nomeSeguro(x.id)+'-'+nomeSeguro(x.doc.descricao,90),paginas=x.paginas||[];
            const texto=paginas.filter(p=>p.texto?.trim()).map(p=>`=== Página ${p.numero} | ${p.metodo}${p.cache?' (cache)':''} ===\n${p.texto}`).join('\n\n')||x.texto||x.erro||'';
            if(texto.trim())arquivos.push({nome:`${base}/textos/${nome}.txt`,dados:texto});
            const antes=paginas.filter(p=>p.motivoOcr&&p.textoOriginal?.trim()).map(p=>`=== Página ${p.numero} ===\n${p.textoOriginal}`).join('\n\n');
            if(antes.trim())arquivos.push({nome:`${base}/texto_antes_OCR/${nome}.txt`,dados:antes});
            const original=originais.find(o=>o.id===x.id&&o.bytes&&(!x.hash||o.hash===x.hash));
            if(original)arquivos.push({nome:`${base}/originais/${nome}.${original.formato}`,dados:original.bytes});
        }
        if(d.resultado?.linhas?.length)arquivos.push({nome:base+'/memoria.csv',dados:cvCsvResultado(d.resultado,d)});
        return arquivos;
    }
    // v0.7.6: documento com página lida por OCR, erro de leitura ou só amostrado vai no pacote, para conferir a leitura.
    function cvTemProblemaLeitura(d) { return !d.local && (!!d.erro || (d.paginas || []).some(p => p.metodo === 'ocr' || p.erro) || (!!d.sondagem?.erroOcr)); }
    async function cvBaixarPacote() {
        const d=cvSnapshotExportacao(),base=`Pacote_CV_${proadNoArquivo(d.proad)}_${carimbo()}`,b=raiz?.querySelector('#cv-pacote');
        if(b)b.disabled=true;
        try{
            cvMensagem('Preparando Excel e diagnóstico da mesma conferência…');
            const lib=typeof ExcelJS!=='undefined'?ExcelJS:globalThis.ExcelJS,wb=await cvMemoriaExcel(d.resultado,lib,d),bytes=await wb.xlsx.writeBuffer();
            const originais=raiz?.querySelector('#cv-diag-originais')?.checked?CV.documentos:CV.documentos.filter(cvTemProblemaLeitura);
            const arquivos=cvArquivosDiagnostico(d,base+'/diagnostico',originais);
            arquivos.push({nome:base+'/Conferencia_13_PROAD_'+proadNoArquivo(d.proad)+'.xlsx',dados:new Uint8Array(bytes)});
            arquivos.push({nome:base+'/CAPTURA.txt',dados:`${d.capturaId}\n${d.geradoEm}\nPROAD ${d.proad}\n${d.avisoExportacao||'Excel e diagnóstico gerados da mesma captura.'}\n`});
            baixarBlob(await montarZip(arquivos),base+'.zip');cvMensagem(d.resultadoAtual===false?'Pacote da última conferência concluída gerado. Reanalise para incluir as alterações atuais.':'Pacote gerado: Excel, diagnóstico e CSV da mesma conferência.');
            return {capturaId:d.capturaId,snapshot:d,arquivos};
        }finally{cvAtualizarPacote();}
    }
    function cvFecharVisualizador() {
        const el=raiz?.querySelector('#cv-visualizador');if(el){try{el.close();}catch(_){}el.remove();}
        if(CV.previewUrl){URL.revokeObjectURL(CV.previewUrl);CV.previewUrl=null;}
    }
    function cvTabelaPreview(d,indice=0) {
        const a=d.abas?.[indice]||{nome:'Custos em memória',dados:[['Posto','Município','Salário-base','Remuneração','CCT'],...(d.custosExtraidos?.registros||[]).map(r=>[r.posto,r.municipio,cvRs(r.base),cvRs(r.total),r.cct])]},linhas=a.dados||[],limite=300;
        return `<p class="cv-ajuda">${esc(a.nome)} · ${Math.min(limite,linhas.length)} de ${linhas.length} linhas. Prévia das primeiras 20 colunas; baixe o original para visualizar a planilha completa.</p><div class="cv-tabela-box cv-previa-arquivo"><table class="cv-tabela"><tbody>${linhas.slice(0,limite).map(row=>`<tr>${row.slice(0,20).map(v=>`<td>${esc(v==null?'':String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    function cvAbrirLocal(id) {
        const d=CV.documentos.find(d=>d.id===id&&d.local);if(!d)throw new Error('Arquivo não encontrado.');
        cvFecharVisualizador();const doc=cvDocumentoPainel(),el=doc.createElement('dialog');el.id='cv-visualizador';el.className='cv-visualizador';
        const blob=d.file||d.bytes&&new Blob([d.bytes],{type:d.formato==='pdf'?'application/pdf':'application/octet-stream'}),url=blob?URL.createObjectURL(blob):'';CV.previewUrl=url||null;
        el.innerHTML=`<header><strong>${esc(d.doc.descricao)}</strong><div>${url?`<a class="cv-btn" href="${esc(url)}" download="${esc(d.nomeOriginal||d.doc.descricao)}">Baixar original</a>`:'<span>Fonte em memória; readicione o original para baixá-lo.</span>'}<button class="cv-btn" data-acao="cv-fechar-preview">Fechar</button></div></header><div class="cv-preview-corpo">${d.formato==='pdf'&&url?`<iframe title="Documento PDF" src="${esc(url)}"></iframe>`:`${d.abas?.length?`<label>Aba <select id="cv-preview-aba">${d.abas.map((a,i)=>`<option value="${i}">${esc(a.nome)}</option>`).join('')}</select></label>`:''}<div id="cv-preview-dados">${cvTabelaPreview(d)}</div>`}</div>`;
        raiz.appendChild(el);el.addEventListener('cancel',e=>{e.preventDefault();cvFecharVisualizador();});el.querySelector('#cv-preview-aba')?.addEventListener('change',e=>{el.querySelector('#cv-preview-dados').innerHTML=cvTabelaPreview(d,Number(e.target.value));});el.showModal();
    }
    function cvProtegerOrigem() {
        if(CV.guardaOrigemInstalada)return;CV.guardaOrigemInstalada=true;
        window.addEventListener('pagehide',()=>{
            try{
                cvZerarConferencia();
                if(cvJanelaPainel&&!cvJanelaPainel.closed){
                    const aviso=raiz.querySelector('#cv-aba-aviso');aviso.textContent='A aba do PROAD foi encerrada ou atualizada. A conferência foi zerada. Reabra o robô pelo botão CV na página do PROAD para iniciar outra conferência.';aviso.style.cssText='padding:20px;background:#fff1cf;color:#6a4000;font-size:18px;font-weight:600';
                    raiz.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);cvJanelaPainel.document.title='Painel desconectado — reabra o PROAD';
                }
            }catch(_){}
        });
    }

    /* Módulo 13º. Valores em centavos; ausência é null, nunca zero presumido. */
    const CV13 = { id: 'decimo', nome: '13º salário', analisar: cvAnalisar13 };
    const CV_CHECKLIST = [
        [22, 'Listagem — 1ª parcela', 'A listagem indica a contratada como empregadora.'],
        [23, 'Listagem — 1ª parcela', 'Todos os terceirizados do requerimento estão na listagem.'],
        [24, 'Listagem — 1ª parcela', 'Salário-base compatível com posto e CCT aplicável.'],
        [25, 'Listagem — 1ª parcela', 'Adicionais compatíveis com CCT e planilha de custos; médias demonstradas.'],
        [26, 'Listagem — 1ª parcela', 'Metade dos avos devidos foi paga.'],
        [27, 'Listagem — 1ª parcela', 'Recolhimento do FGTS sobre a base remuneratória conferido.'],
        [28, 'Listagem — 2ª parcela/integral', 'A listagem indica a contratada como empregadora.'],
        [29, 'Listagem — 2ª parcela/integral', 'Todos os terceirizados do requerimento estão na listagem.'],
        [30, 'Listagem — 2ª parcela/integral', 'Salário-base compatível com posto e CCT aplicável.'],
        [31, 'Listagem — 2ª parcela/integral', 'Adicionais compatíveis com CCT e planilha de custos; médias demonstradas.'],
        [32, 'Listagem — 2ª parcela/integral', 'Parcela restante ou integral e avos devidos conferidos.'],
        [33, 'Listagem — 2ª parcela/integral', 'FGTS complementar e INSS total sobre a base remuneratória conferidos.'],
        [34, 'Pagamento — 1ª parcela', 'A contratada está identificada no comprovante.'],
        [35, 'Pagamento — 1ª parcela', 'Todos os terceirizados constam nos comprovantes.'],
        [36, 'Pagamento — 1ª parcela', 'Líquido da folha igual ao pagamento individual.'],
        [37, 'Pagamento — 1ª parcela', 'Data de pagamento conferida com o limite indicado no modelo (30/11).'],
        [38, 'Pagamento — 1ª parcela', 'Transação efetivada; agendamento não é comprovação.'],
        [39, 'Pagamento — 2ª parcela/integral', 'A contratada está identificada no comprovante.'],
        [40, 'Pagamento — 2ª parcela/integral', 'Todos os terceirizados constam nos comprovantes.'],
        [41, 'Pagamento — 2ª parcela/integral', 'Líquido da folha igual ao pagamento individual.'],
        [42, 'Pagamento — 2ª parcela/integral', 'Data de pagamento conferida com o limite indicado no modelo (20/12).'],
        [43, 'Pagamento — 2ª parcela/integral', 'Transação efetivada; agendamento não é comprovação.'],
        [44, 'INSS', 'Dados da contratada e período anual do 13º no DARF/DCTFWeb.'],
        [45, 'INSS', 'Saldo da DCTFWeb conciliado com pagamento e/ou compensação documentalmente comprovada.'],
        [46, 'INSS', 'Todos os terceirizados estão no S-5001 anual do exercício.'],
        [47, 'INSS', 'Base e contribuição individual do S-5001 conferidas com a folha.'],
        [48, 'FGTS', 'GFD, detalhe e comprovante da competência e exercício corretos.'],
        [49, 'FGTS', 'Detalhe de Guia Emitida, com todos os terceirizados do pedido.'],
        [50, 'FGTS', 'Pagamento efetivado, vinculado à GFD e com o mesmo valor.'],
        [51, 'FGTS', 'Competência e valor da GFD iguais aos do detalhamento.'],
        [52, 'FGTS', 'Base do detalhe igual à base reconstruída pelas rubricas da folha.'],
    ];
    function cvAnos(d) {
        const ts = (d.paginas || []).map(p => p.texto).join('\n');
        const anos = [...ts.matchAll(/(?:13[º°]?\s*\/|(?:JANEIRO|FEVEREIRO|MARÇO|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)\s*\/)(20\d{2})/gi)].map(m => m[1]);
        return cvUnique(anos);
    }
    /* Solicitação em PDF lida por colunas.
     * O texto corrido perde as células vazias e desloca os valores quando a empresa deixa
     * colunas em branco. Aqui cada valor é atribuído à coluna do cabeçalho mais próxima,
     * pela posição na página; nomes e valores quebrados em duas linhas continuam na linha
     * do trabalhador. Aceita valores no formato brasileiro (1.596,27) e americano (1,596.27),
     * datas com ano de dois dígitos e o ano gravado como data pelo Excel (17/07/05 = 2025). */
    function cvItensPagina(items, viewport) {
        const Util = pdfjsLib.Util;
        return (items || []).map(it => {
            const s = String(it.str || '').replace(/\s+/g, ' ').trim(); if (!s) return null;
            const t = Util.transform(viewport.transform, it.transform);
            return { t: s, x: Math.round(t[4] * 10) / 10, y: Math.round(t[5] * 10) / 10, w: Math.round((it.width || 0) * 10) / 10 };
        }).filter(Boolean);
    }
    // Valor monetário em qualquer dos dois formatos: o separador seguido de dois dígitos no fim é o decimal.
    function cvValorFlex(s) {
        const t = String(s ?? '').replace(/R\s*\$/g, '').replace(/\s/g, '');
        if (/^[-–—]+$/.test(t)) return 0;
        const m = t.match(/^(-?)(\d{1,3}(?:[.,]\d{3})*|\d+)([.,])(\d{2})$/);
        if (!m) return null;
        const inteiro = m[2].replace(/[.,]/g, '');
        if (m[2].length > 3 && /[.,]/.test(m[2]) && m[2].replace(/\d/g, '').split('').some(c => c === m[3])) return null;
        return (m[1] ? -1 : 1) * (Number(inteiro) * 100 + Number(m[4]));
    }
    // Datas do pedido: dd/mm/aaaa, dd/mm/aa e, quando o documento inteiro usa o padrão americano, m/d/aaaa.
    function cvDatasPedido(valores) {
        const brutas = valores.filter(Boolean).map(v => String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/)).filter(Boolean);
        const americano = brutas.some(m => Number(m[2]) > 12) && !brutas.some(m => Number(m[1]) > 12);
        return v => {
            const m = String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/); if (!m) return '';
            let [dia, mes] = americano ? [m[2], m[1]] : [m[1], m[2]];
            let ano = Number(m[3]); if (m[3].length === 2) ano += ano >= 70 ? 1900 : 2000;
            return cvData(`${dois(Number(dia))}/${dois(Number(mes))}/${ano}`);
        };
    }
    // O Excel às vezes mostra o ano 2025 como a data de número 2025 (17/07/1905).
    function cvAnoPedido(v, data) {
        const s = String(v || '').trim();
        if (/^20\d{2}$/.test(s)) return Number(s);
        const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/); if (!m) return null;
        const iso = data(s); if (!iso) return null;
        const serialDe = x => Math.round((Date.parse(x + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 86400000);
        const candidatos = [iso];
        if (m[3].length === 2) candidatos.push('19' + m[3] + iso.slice(4));
        for (const c of candidatos) { const serial = serialDe(c); if (serial >= 1990 && serial <= 2100) return serial; }
        const ano = Number(iso.slice(0, 4)); return ano >= 2015 && ano <= 2100 ? ano : null;
    }
    // [chave, padrão, prioridade]: quando dois textos casam com a mesma coluna, vale o de menor prioridade.
    const CV_COLUNAS_PEDIDO = [
        ['cpf', /^cpf\b/, 1], ['nome', /^terceirizado\b/, 1], ['posto', /^posto de trabalho\b/, 1], ['municipio', /^localidade\b/, 1],
        ['inicio', /^data inicial/, 1], ['fim', /^data final/, 1], ['admissao', /^(?:data de )?admissao$/, 1], ['afastamento', /^(?:data de )?afastamento$/, 1],
        ['ano', /^ano(?: (?:de referencia|aquisitivo|de)\b|$)/, 1], ['remuneracao', /^remuneracao\b/, 1],
        ['salarioBase', /^salario-? ?base$/, 1], ['adicionais', /^adicionais$/, 1], ['avosDevidos', /^avos devidos$|^avos$/, 2], ['avosRequeridos', /^avos requeridos$|^requeridos$/, 2],
        ['p1', /^1[aª°º]? ?parcela$/, 1], ['p2', /^2[aª°º]? ?parcela$/, 1], ['pInt', /^integral$/, 1],
        ['sol13', /^total 13/, 1], ['solEnc', /^total de encargos/, 1], ['solEnc', /^encargos prev/, 2], ['solEnc', /^solicitados$/, 3],
        ['solTot', /^total solicitado/, 1], ['solTot', /^total a liberar$/, 1],
    ];
    const CV_PALAVRAS_CABECALHO = /^(?:ordem|\(?sem ponto e tra[cç]o\)?|\(conform[ea] aba lista\)|\(valor bruto\)|devidos|requeridos|solicitad[oa]s?|encargos|e fgts|fgts|salario|13º salario|do 13º salario|referencia do|data de)$/i;
    const CV_COLUNAS_VALOR = new Set(['remuneracao', 'salarioBase', 'adicionais', 'p1', 'p2', 'pInt', 'sol13', 'solEnc', 'solTot']);
    const CV_TIPOS_COLUNA = { valor: [...CV_COLUNAS_VALOR], data: ['inicio', 'fim', 'admissao', 'afastamento', 'ano'], ano: ['ano'],
        inteiro: ['avosDevidos', 'avosRequeridos'], texto: ['nome', 'posto', 'municipio'] };
    function cvTipoItemPedido(t) {
        const s = String(t).trim();
        if (/^(?:R\s*\$\s*)?[-–—]$/.test(s) || cvValorFlex(s) != null) return 'valor';
        if (/^\d{1,2}\/\d{1,2}\/(?:\d{2}|\d{4})$/.test(s)) return 'data';
        if (/^20\d{2}$/.test(s)) return 'ano';
        if (/^\d{1,2}$/.test(s)) return 'inteiro';
        return 'texto';
    }
    const cvEhCpfItem = s => /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(s) || /^\d{9,11}$/.test(s);
    function cvLinhasItens(itens, tolerancia = 2.5) {
        const ordenados = [...itens].sort((a, b) => a.y - b.y || a.x - b.x), linhas = [];
        for (const it of ordenados) {
            let l = linhas[linhas.length - 1];
            if (!l || Math.abs(l.y - it.y) > tolerancia) { l = { y: it.y, itens: [] }; linhas.push(l); }
            l.itens.push(it); l.y = l.itens.reduce((s, i) => s + i.y, 0) / l.itens.length;
        }
        for (const l of linhas) l.itens.sort((a, b) => a.x - b.x);
        return linhas;
    }
    function cvMetadadosPedidoItens(itens, topoTabela) {
        const linhas = cvLinhasItens(itens.filter(i => i.y < topoTabela));
        const texto = l => l.itens.map(i => i.t).join(' ');
        const depoisDe = (rotulo, parar) => {
            for (const l of linhas) {
                const i = l.itens.findIndex(x => rotulo.test(normalizar(x.t)));
                if (i < 0) continue;
                const proprio = l.itens[i].t.replace(/^[^:]*:\s*/, '').trim();
                const resto = [proprio, ...l.itens.slice(i + 1).map(x => x.t)].filter(Boolean);
                const corte = resto.findIndex(t => parar.test(normalizar(t)));
                return (corte >= 0 ? resto.slice(0, corte) : resto).join(' ').trim();
            }
            // Rótulo numa linha e valor deslocado meio ponto acima ou abaixo (célula mesclada).
            return '';
        };
        const rotulos = /^(?:n[ºo°]? do requerimento|requerimento|data:?|cnpj:?|contratada:?|contrato:?|lote:?|% encargos|encargos prev|fgts:?)/;
        let contrato = depoisDe(/^contrato:?/, rotulos);
        if (!/\d{3}/.test(contrato) || /selecion/i.test(contrato)) contrato = '';
        const todo = linhas.map(texto).join('\n');
        const cnpj = cvCnpjDocumento(todo.match(/CNPJ\s*:?\s*(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})/i)?.[1] || '');
        // Razão social: na mesma linha do rótulo ou na linha vizinha (a célula mesclada sobe meio ponto).
        let empresa = depoisDe(/^contratada:?/, /^\d{1,2}[.,]\d{1,2}\s*%$|^data:?$|^lote:?|^cnpj/).replace(/\s+\d{1,2}[.,]\d{1,2}\s*%$/, '').trim();
        if (!empresa) {
            // Razão social em duas linhas acima e abaixo do rótulo (célula mesclada), antes de "Data:".
            const rot = itens.find(i => /^contratada:?$/i.test(i.t)), data = rot && itens.find(i => /^data:?$/i.test(i.t) && Math.abs(i.y - rot.y) <= 3.5 && i.x > rot.x);
            if (rot) empresa = itens.filter(i => Math.abs(i.y - rot.y) <= 7 && i.x > rot.x && (!data || i.x < data.x) && !/%$/.test(i.t) && !/^data:?$/i.test(i.t))
                .sort((a, b) => a.y - b.y || a.x - b.x).map(i => i.t).join(' ').trim();
        }
        const pctItem = itens.find(i => i.y < topoTabela && /^\d{1,2}[.,]\d{1,2}\s*%$/.test(i.t));
        const pct = pctItem ? Number(pctItem.t.replace('%', '').replace(',', '.').trim()) / 100 : null;
        const dataPedido = (todo.match(/Data\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i) || [])[1] || '';
        const requerimento = depoisDe(/^n[ºo°]? do requerimento/, rotulos);
        const contratos = cvUnique((contrato.match(/[\w.]*\d[\w.]*(?:[-/][\w.]*\d[\w.]*)*/g) || []).filter(c => /\d{3}/.test(c)));
        const semCnpjNoModelo = !itens.some(i => i.y < topoTabela && /^CNPJ/i.test(i.t));
        return { contrato, contratos, cnpj, empresa, pct: Number.isFinite(pct) ? pct : null, dataPedido, requerimento, semCnpjNoModelo };
    }
    function cvPedidoColunas(d) {
        const paginas = (d.paginas || []).filter(p => p.itens?.length);
        if (!paginas.length) return null;
        const lista = [], brutasDatas = [], fontesTotais = [], totaisLinha = [];
        let colunas = null, meta = null, parcelaDeclarada = '', encerrada = false;
        for (const p of paginas) {
            if (encerrada) break;
            const its = p.itens;
            const candidatos = [];
            for (const it of its) {
                const n = normalizar(it.t).replace(/[ªº°]/g, m => m === 'ª' ? 'a' : m).replace(/^\d+(?:\.\d+)*\.?\s+/, '');
                for (const [k, re, prio] of CV_COLUNAS_PEDIDO) if (re.test(n)) candidatos.push({ k, prio, cx: it.x + it.w / 2, y: it.y, it });
            }
            const ys = candidatos.map(c => c.y).sort((a, b) => a - b), ymed = ys.length ? ys[Math.floor(ys.length / 2)] : 0;
            const achadas = new Map();
            for (const c of candidatos.sort((a, b) => a.prio - b.prio || Math.abs(a.y - ymed) - Math.abs(b.y - ymed))) if (!achadas.has(c.k)) achadas.set(c.k, c);
            // Modelo antigo: a parcela escolhida fica numa célula acima do cabeçalho ("Preencher célula P9...").
            if (!parcelaDeclarada) {
                const nota = its.find(i => /Preencher c[eé]lula/i.test(i.t));
                const marcada = nota && its.find(i => i !== nota && i.y < ymed - 3 && Math.abs(i.y - nota.y) <= 14 && /^(?:[12][ªa°º]?\s*parcela|integral)$/i.test(i.t.trim()));
                if (marcada) parcelaDeclarada = /^1/.test(marcada.t) ? '1ª parcela' : /^2/.test(marcada.t) ? '2ª parcela' : 'integral';
            }
            const temCabecalho = achadas.has('cpf') && achadas.has('sol13') && achadas.size >= 6;
            if (temCabecalho) colunas = [...achadas.values()];
            if (!colunas) continue;
            const doCab = temCabecalho ? colunas : [];
            const topo = doCab.length ? Math.min(...doCab.map(c => c.y)) : 0;
            let fundoCab = doCab.length ? Math.max(...doCab.map(c => c.y)) + 2 : 0;
            if (doCab.length) for (const it of its) if (it.y > topo && it.y < fundoCab + 8 && CV_PALAVRAS_CABECALHO.test(normalizar(it.t))) fundoCab = Math.max(fundoCab, it.y + 1.5);
            if (temCabecalho && (!meta || !meta.contrato || !meta.cnpj)) { const m = cvMetadadosPedidoItens(its, topo - 1); if (!meta || (m.contrato && m.cnpj)) meta = m; }
            const colCpf = colunas.find(c => c.k === 'cpf');
            const cpfs = its.filter(i => i.y > fundoCab && cvEhCpfItem(i.t) && Math.abs(i.x + i.w / 2 - colCpf.cx) < 45).sort((a, b) => a.y - b.y);
            const linhasPagina = cvLinhasItens(its.filter(i => i.y > fundoCab));
            // Linha de totais: valores sem CPF depois do último trabalhador (ou numa página só de totais).
            const ultimo = cpfs.length ? cpfs[cpfs.length - 1].y : -1;
            const linhaTotal = linhasPagina.find(l => l.y > ultimo + 3 && l.itens.filter(i => cvValorFlex(i.t) != null && /\d/.test(i.t)).length >= 3 && !l.itens.some(i => cvEhCpfItem(i.t)));
            const passos = cpfs.slice(1).map((c, i) => c.y - cpfs[i].y).sort((a, b) => a - b), passo = passos.length ? passos[Math.floor(passos.length / 2)] : 14;
            const colTot = colunas.find(c => c.k === 'solTot') || colunas.find(c => c.k === 'sol13');
            const totalNaLinha = cpf => its.some(i => Math.abs(i.y - cpf.y) <= 2.5 && cvValorFlex(i.t) != null && /\d/.test(i.t) && colTot && Math.abs(i.x + i.w / 2 - colTot.cx) < 25);
            const abaixo = cpfs.length > 1 && cpfs.filter(totalNaLinha).length < cpfs.length / 2;
            for (let i = 0; i < cpfs.length; i++) {
                const c = cpfs[i];
                const de = abaixo ? c.y - 2 : i ? (cpfs[i - 1].y + c.y) / 2 : Math.max(fundoCab, c.y - passo * 0.75);
                let ate = abaixo ? (i < cpfs.length - 1 ? cpfs[i + 1].y - 2 : c.y + passo - 2) : i < cpfs.length - 1 ? (c.y + cpfs[i + 1].y) / 2 : c.y + passo * 0.75;
                if (linhaTotal && ate > linhaTotal.y - 1.5) ate = linhaTotal.y - 1.5;
                const celulas = {};
                for (const it of its) {
                    if (it === c || it.y < de || it.y >= ate || /^R\s*\$$/.test(it.t)) continue;
                    const cx = it.x + it.w / 2;
                    if (cx < colCpf.cx - 22 || (/^\d{1,4}$/.test(it.t) && cx < colCpf.cx)) continue; // número de ordem
                    if (CV_PALAVRAS_CABECALHO.test(normalizar(it.t))) continue;
                    const tipo = cvTipoItemPedido(it.t), permitidas = CV_TIPOS_COLUNA[tipo];
                    let melhor = null;
                    for (const col of colunas) {
                        if (!permitidas.includes(col.k)) continue;
                        const dist = Math.abs(cx - col.cx);
                        if (!melhor || dist < melhor.dist) melhor = { col, dist };
                    }
                    if (melhor) (celulas[melhor.col.k] ||= []).push(it);
                }
                const txt = k => (celulas[k] || []).sort((a, b) => a.y - b.y || a.x - b.x).map(i => i.t).join(' ').trim();
                const val = k => { const vs = (celulas[k] || []).map(i => cvValorFlex(i.t)).filter(v => v != null); return vs.length ? vs[0] : null; };
                for (const k of ['inicio', 'fim', 'admissao', 'afastamento', 'ano']) brutasDatas.push(txt(k));
                lista.push({ ordem: lista.length + 1, cpf: cvCpf(c.t), nome: limparTexto(txt('nome')), posto: limparTexto(txt('posto')), municipio: limparTexto(txt('municipio')),
                    brutos: { inicio: txt('inicio'), fim: txt('fim'), admissao: txt('admissao'), afastamento: txt('afastamento'), ano: txt('ano') },
                    remuneracao: val('remuneracao'), p1: val('p1'), p2: val('p2'), pInt: val('pInt'), sol13: val('sol13'), solEnc: val('solEnc'), solTot: val('solTot'),
                    fonte: cvFonte(d, p, { metodo: 'colunas_pdf' }), pagina: p.numero });
            }
            if (linhaTotal) {
                const t = {};
                for (const it of linhaTotal.itens) {
                    const v = cvValorFlex(it.t); if (v == null) continue;
                    const cx = it.x + it.w / 2; let melhor = null;
                    for (const col of colunas.filter(c => CV_COLUNAS_VALOR.has(c.k))) { const dist = Math.abs(cx - col.cx); if (!melhor || dist < melhor.dist) melhor = { col, dist }; }
                    if (melhor && t[melhor.col.k] == null) t[melhor.col.k] = v;
                }
                totaisLinha.push(t); fontesTotais.push({ tipo: 'linha de totais da solicitação', fonte: cvFonte(d, p), texto: linhaTotal.itens.map(i => i.t).join(' ') });
                encerrada = true;
            }
        }
        if (!lista.length) return null;
        const data = cvDatasPedido(brutasDatas);
        for (const l of lista) {
            Object.assign(l, { inicio: data(l.brutos.inicio), fim: data(l.brutos.fim), admissao: data(l.brutos.admissao), afastamento: data(l.brutos.afastamento),
                ano: cvAnoPedido(l.brutos.ano, data) });
            l.postoLocal = `${l.posto} ${l.municipio}`.trim();
            l.datas = [l.brutos.inicio, l.brutos.fim].filter(Boolean);
            l.datasAmbiguas = !l.inicio;
            // Total 13º ausente: soma das parcelas informadas (a coluna Integral repete as outras em alguns modelos).
            if (l.sol13 == null) l.sol13 = l.pInt ?? ((l.p1 || 0) + (l.p2 || 0) || null);
            if (l.solTot == null && l.sol13 != null && l.solEnc != null) l.solTot = l.sol13 + l.solEnc;
            if (l.solEnc == null && l.solTot != null && l.sol13 != null) l.solEnc = l.solTot - l.sol13;
        }
        const soma = k => lista.some(l => l[k] != null) ? lista.reduce((s, l) => s + (l[k] || 0), 0) : null;
        const totaisColunas = { primeira: soma('p1'), segunda: soma('p2'), integral: soma('pInt'), fontes: fontesTotais.length ? fontesTotais : [{ tipo: 'soma das colunas da solicitação', fonte: cvFonte(d, null) }] };
        const linhaTotal = totaisLinha.at(-1);
        if (linhaTotal) totaisColunas.linha = linhaTotal;
        return { lista, meta: { ...(meta || {}), parcelaDeclarada }, totaisColunas, metodo: 'colunas_pdf' };
    }
    function cvPedido(d) {
        if (d.abas?.length) {
            const tab = cvTabelaAba(d, 'Solicitação de Resgate', 'Terceirizado');
            if (!tab) return null;
            const h = tab.cab, ix = re => h.findIndex(x => re.test(x)), col = {
                cpf: ix(/^cpf/), nome: ix(/^terceirizado$/), posto: ix(/^posto de trabalho$/), municipio: ix(/^localidade$/),
                inicio: ix(/^data inicial trt3/), fim: ix(/^data final trt3/), admissao: ix(/^data de admissao/), afastamento: ix(/^data de afastamento/),
                ano: ix(/^ano.*(?:referencia|13)/), remuneracao: ix(/^remuneracao$/), sol13: ix(/^total 13.*solicitado/), solEnc: ix(/^total de encargos/), solTot: ix(/^total solicitado 13/),
            };
            if (Object.values(col).some((x, i) => i < 4 && x < 0) || col.sol13 < 0 || col.solTot < 0) return null;
            const lista = [];
            for (let i = tab.inicio; i < tab.aba.dados.length; i++) {
                const row = tab.aba.dados[i], cpf = cvCpf(row[col.cpf]); if (!cpf || !row[col.nome]) continue;
                const v = k => col[k] >= 0 ? row[col[k]] : null;
                lista.push({ ordem: lista.length + 1, cpf, nome: String(v('nome')), posto: String(v('posto') || ''), municipio: String(v('municipio') || ''),
                    postoLocal: `${v('posto') || ''} ${v('municipio') || ''}`.trim(), ano: Number(v('ano')) || null,
                    inicio: cvData(v('inicio')), fim: cvData(v('fim')), admissao: cvData(v('admissao')), afastamento: cvData(v('afastamento')),
                    remuneracao: cvCent(v('remuneracao')), sol13: cvCent(v('sol13')), solEnc: cvCent(v('solEnc')), solTot: cvCent(v('solTot')),
                    fonte: cvCelFonte(d, tab.aba, i, col.sol13) });
            }
            const linhas = tab.aba.dados;
            const contrato = String(linhas[4]?.[4] || ''), cnpj = cvDig(linhas[6]?.[4]).padStart(14, '0');
            return { lista, pct: typeof linhas[6]?.[8] === 'number' ? linhas[6][8] : null,
                contrato, cnpj: cnpj.length === 14 && Number(cnpj) ? cnpj : '', empresa: String(linhas[5]?.[4] || ''), fonte: cvFonte(d, null) };
        }
        const colunas = cvPedidoColunas(d);
        if (colunas?.lista.length) {
            const m = colunas.meta, reserva = cvExtrairMetadados(d);
            return { lista: colunas.lista, pct: m.pct ?? lerPedido13(d.texto || '').pct ?? null,
                contrato: m.contrato || reserva.contrato, contratos: m.contratos?.length ? m.contratos : (reserva.contrato ? [reserva.contrato] : []),
                cnpj: m.cnpj || reserva.cnpj, empresa: m.empresa || reserva.empresa, dataPedido: m.dataPedido || '', requerimento: m.requerimento || '', parcelaDeclarada: m.parcelaDeclarada || '',
                semCnpjNoModelo: !!m.semCnpjNoModelo && !m.cnpj,
                totaisColunas: colunas.totaisColunas, metodo: 'colunas_pdf', fonte: cvFonte(d, null) };
        }
        const original = lerPedido13(d.texto || '');
        if (!original.lista.length) return null;
        const linhas = original.lista.map(p => {
            const cpf = cvCpf(p.cpf), texto = (d.paginas.find(pg => pg.texto.includes(p.cpf)) || {}).texto || '';
            const linha = texto.split('\n').find(l => l.includes(p.cpf)) || '';
            const ano = linha.match(/\b(20\d{2})\s+R\$/)?.[1];
            const vals = [...linha.matchAll(/R\$\s*(-|[\d.]+,\d{2})/g)];
            return { ...p, cpf, ano: ano ? +ano : null, inicio: cvData(p.datas[0]), fim: '', admissao: '', afastamento: '',
                datasAmbiguas: p.datas.length !== 2, remuneracao: vals[0] ? cvCent(vals[0][1]) : null,
                sol13: Math.round(p.sol13 * 100), solEnc: Math.round(p.solEnc * 100), solTot: Math.round(p.solTot * 100),
                fonte: cvFonteDeTexto(d, p.cpf), posto: '', municipio: '' };
        });
        return { ...original, lista: linhas, ...cvExtrairMetadados(d), fonte: cvFonte(d, null) };
    }
    function cvRegraRubrica(r, contexto) {
        for (const regra of CV.regras) {
            if (regra.cnpj && cvDig(regra.cnpj) !== contexto.cnpj) continue;
            if (regra.codigo && String(regra.codigo) !== r.codigo) continue;
            if (regra.descricao && !new RegExp(regra.descricao, 'i').test(r.descricao)) continue;
            return { ...regra, origem: 'regra configurada' };
        }
        const desc = normalizar(r.descricao).replace(/[.]/g, '');
        if (/desc.*13.*(?:antecip|adiant)|(?:antecip|adiant).*13.*desc/.test(desc)) return { tipo: 'antecipacao', parcela: -1, inss: 0, fgts: -1, liquido: -1, origem: 'descrição da rubrica' };
        if (/arredondamento/.test(desc)) return { tipo: 'arredondamento', parcela: 0, inss: 0, fgts: 0, liquido: 1, origem: 'descrição da rubrica' };
        if (/inss|irrf|pensao|desconto|^desc\b/.test(desc)) return { tipo: /inss/.test(desc) ? 'inss' : 'desconto', parcela: 0, inss: 0, fgts: 0, liquido: -1, origem: 'descrição da rubrica' };
        if (/13[^a-z]*salario|salario.*13|adic.*(?:s\/|sobre).*13|13.*adic/.test(desc)) return { tipo: 'provento13', parcela: 1, inss: 1, fgts: 1, liquido: 1, origem: 'descrição da rubrica' };
        return null;
    }
    const CV_FONTES_BASES = {
        fgts: { titulo:'MTE — FGTS Digital, pergunta 02.08; Lei 8.036/1990, art. 15', url:'https://www.gov.br/trabalho-e-emprego/pt-br/servicos/empregador/fgtsdigital/perguntas-frequentes' },
        inss: { titulo:'IN RFB 2.110/2022, art. 66, §§ 1º e 2º; Lei 8.212/1991, art. 28, § 7º', url:'https://normas.receita.fazenda.gov.br/sijut2consulta/consulta/link.action?idAto=126687&visao=original' },
        cadastro: { titulo:'eSocial — S-1010: natureza, tipo e incidências da rubrica', url:'https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-06-2026/index.html' },
    };
    const cvOperacaoBase = fator => fator === 1 ? 'Somar' : fator === -1 ? 'Deduzir' : fator === 0 ? 'Não entra' : 'Não definido';
    // Auditoria adicional: a regra usada na soma não é presumida juridicamente validada.
    // A classificação é independente das bases declaradas pela empresa e do resultado da soma.
    function cvCriterioIncidencia(r, contexto) {
        const regra = r.regra, desc = normalizar(r.descricao).replace(/\./g,''), fontes = [CV_FONTES_BASES.cadastro];
        let referencia = null, pendente = true, criterio = 'Natureza não identificada; classificar antes de concluir a incidência.', situacao = 'Revisar natureza';
        if (/desc.*(?:antecip|adiant|adto).*13|desc.*13.*(?:antecip|adiant|adto)|(?:antecip|adiant|adto).*13.*desc/.test(desc)||regra?.tipo==='antecipacao'&&/13/.test(desc)) {
            referencia = {fgts:-1,inss:0}; pendente=false; situacao='Referência geral';
            criterio='Na folha anual do 13º, o adiantamento deduz a base do FGTS já recolhido. A base anual do INSS conserva o 13º integral, sem essa dedução.';
            fontes.push(CV_FONTES_BASES.fgts,CV_FONTES_BASES.inss);
        } else if (/arredondamento/.test(desc)) {
            criterio='A soma atual trata o arredondamento como ajuste do líquido, fora das bases. Confirmar se é somente ajuste financeiro; a descrição não comprova sua natureza ou incidência.';
        } else if (/inss|irrf|pensao/.test(desc) && (/desc|retenc|pensao/.test(desc) || r.natureza==='D' && regra?.liquido===-1)) {
            referencia={fgts:0,inss:0};pendente=false;situacao='Referência geral';
            criterio='Desconto pessoal de INSS, IRRF ou pensão afeta o líquido a pagar. Não é, por si, dedução da remuneração que compõe as bases do FGTS e INSS.';
            fontes.push(CV_FONTES_BASES.fgts,CV_FONTES_BASES.inss);
        } else if (r.natureza==='I' && regra?.tipo==='informativa' && /^fgts\b/.test(desc)) {
            referencia={fgts:0,inss:0};pendente=false;situacao='Referência geral';
            criterio='Rubrica informativa do depósito de FGTS: não é provento nem desconto do trabalhador e não é somada novamente às bases.';
        } else if (/adic|media|complement|diferenc|\bmed variaveis\b|\bac fun\b/.test(desc)) {
            criterio='Confirmar quais adicionais, médias ou diferenças compõem esta rubrica, sua natureza, CCT/TA e incidências. Não se valida a inclusão apenas pelo título “adicional sobre 13º”.';
            fontes.push(CV_FONTES_BASES.fgts,CV_FONTES_BASES.inss);
        } else if (/^(?:13[^a-z]*salario(?:\s+(?:integral|proporcional))?|gratificacao natalina)$/.test(desc)) {
            referencia={fgts:1,inss:1};pendente=false;situacao='Referência geral';
            criterio='Regra geral do 13º remuneratório: integra as bases. Conferir o enquadramento e eventuais situações específicas; os códigos internos da empresa não identificam sozinhos a natureza legal.';
            fontes.push(CV_FONTES_BASES.fgts,CV_FONTES_BASES.inss);
        }
        const diverge = referencia && regra && ['fgts','inss'].some(k=>regra[k]!==referencia[k]);
        if (diverge) { pendente=true;situacao='Revisar regra';criterio+=' A regra aplicada difere dessa referência geral; verificar fundamento da exceção.'; }
        if (!regra) { pendente=true;situacao='Não classificada'; }
        if (regra?.origem === 'regra configurada') {
            if (regra.fundamento && regra.evidencia && regra.revisada === true && !diverge) {
                pendente=false;situacao='Revisada pelo usuário';
                criterio+=` Regra documentada pelo usuário: ${regra.fundamento}. Evidência: ${regra.evidencia}.`;
            } else {
                pendente=true;situacao=diverge?'Revisar regra':'Revisar fundamento';
                criterio+=' Regra configurada: registrar fundamento, evidência e revisão expressa da natureza.';
            }
        }
        return {situacao,pendente,criterio,referencia,fgts:regra?.fgts??null,inss:regra?.inss??null,
            origem:regra?.origem||'Sem regra',fontes};
    }
    function cvComposicaoBases(resultado) {
        const colunas=[],porChave=new Map(),analises=[];
        for(const l of resultado.linhas) {
            const rubricas=(l.folha?.rubricas||[]).map(r=>({r,criterio:cvCriterioIncidencia(r,resultado.contexto)}));
            analises.push(rubricas);
            for(const {r} of rubricas) {
                // Mesmo código e tipo na mesma empresa: mantém variantes de descrição para consulta.
                // Códigos diferentes (inclusive suspeitas de OCR) nunca são unificados.
                const chave=`${r.codigo}|${r.regra?.tipo||normalizar(r.descricao)}`;
                if(!porChave.has(chave)) { const c={chave,codigo:r.codigo,descricao:r.descricao,tipo:r.regra?.tipo||'',descricoes:[]};porChave.set(chave,c);colunas.push(c); }
                const c=porChave.get(chave);if(!c.descricoes.includes(r.descricao))c.descricoes.push(r.descricao);
            }
        }
        const ordem={provento13:0,antecipacao:1,arredondamento:2,inss:3,desconto:4};
        colunas.sort((a,b)=>(ordem[a.tipo]??5)-(ordem[b.tipo]??5)||String(a.codigo).localeCompare(String(b.codigo),'pt-BR',{numeric:true})||a.descricao.localeCompare(b.descricao,'pt-BR'));
        colunas.forEach((c,i)=>{c.key='rub_'+i;c.titulo=`${c.codigo} · ${c.descricao}`;});
        const criterios=[];const vistos=new Set();
        for(const lista of analises)for(const {r,criterio} of lista){
            const chave=cvJSON([r.codigo,r.descricao,r.regra,criterio]);if(vistos.has(chave))continue;vistos.add(chave);
            criterios.push({codigo:r.codigo,descricao:r.descricao,fgts:cvOperacaoBase(criterio.fgts),inss:cvOperacaoBase(criterio.inss),
                situacao:criterio.situacao,pendente:criterio.pendente,criterio:criterio.criterio,origem:criterio.origem,
                fundamento:criterio.fontes.map(f=>f.titulo).join('; '),fontes:criterio.fontes,fonte:cvFonteTxt(r.fonte)});
        }
        const montar=tributo=>({tributo,aplicavel:tributo==='fgts'||resultado.contexto.parcela!=='1ª parcela',colunas,
            linhas:resultado.linhas.map((l,i)=>{
                const lista=analises[i], valores={},celulas=[];
                for(const c of colunas){
                    const itens=lista.filter(({r})=>`${r.codigo}|${r.regra?.tipo||normalizar(r.descricao)}`===c.chave);
                    const conhecido=itens.every(({r})=>[-1,0,1].includes(r.regra?.[tributo]));
                    const valor=conhecido?itens.reduce((s,{r})=>s+r.valor*r.regra[tributo],0):null;
                    valores[c.key]=itens.length?valor:null;
                    celulas.push({key:c.key,presente:!!itens.length,valor,valorFolha:itens.reduce((s,{r})=>s+r.valor,0),
                        tratamento:cvUnique(itens.map(({r})=>cvOperacaoBase(r.regra?.[tributo]))).join(' / '),
                        pendente:itens.some(x=>x.criterio.pendente),fontes:itens.map(x=>x.r.fonte)});
                }
                const aplicavel=tributo==='fgts'||resultado.contexto.parcela!=='1ª parcela';
                const completa=!!l.folha&&lista.length>0&&!l.folha.erroLeitura&&!l.folha.conflito&&celulas.every(c=>c.valor!=null);
                const total=aplicavel&&completa?celulas.reduce((s,c)=>s+c.valor,0):null;
                const baseFolha=tributo==='fgts'?l.folha?.baseFgts:l.folha?.baseInss;
                const externa=tributo==='fgts'?l.fgts?.base:l.esocial?.base;
                const pendentes=lista.filter(x=>x.criterio.pendente).map(x=>`${x.r.codigo} ${x.r.descricao}`);
                const revisao=!aplicavel?'Não se aplica à 1ª parcela':pendentes.length?'Revisar incidência':'Referências aplicadas';
                const confronto=!aplicavel?'Não se aplica nesta parcela':total==null?'Não calculado':baseFolha==null||externa==null?'Pendente: documento/base ausente':total===baseFolha&&total===externa?'Confere numericamente':'Divergente';
                const valorFolha=(tributo==='fgts'?l.folha?.fgts:l.folha?.inss)??null;
                const valorExterno=(tributo==='fgts'?l.fgts?.fgts:l.esocial?.inss)??null;
                return {cpf:l.cpf,nome:l.nome,valores,celulas,total,baseFolha:baseFolha??null,externa:externa??null,valorFolha,valorExterno,
                    difBases:baseFolha!=null&&externa!=null?baseFolha-externa:null,
                    difValor:valorFolha!=null&&valorExterno!=null?valorFolha-valorExterno:null,
                    situacao:tributo==='inss'?cvSituacaoInss(l,resultado.contexto.parcela):cvSit(l.fgOk),
                    difFolha:total!=null&&baseFolha!=null?total-baseFolha:null,difExterna:total!=null&&externa!=null?total-externa:null,
                    confronto,revisao,pendentes:aplicavel?cvUnique(pendentes):[],fonteFolha:cvFonteTxt(l.folha?.fonte),
                    fonteExterna:tributo==='fgts'?(l.fgts?.fontes||[]).map(cvFonteTxt).join('; '):cvFonteTxt(l.esocial?.fonteBase||l.esocial?.fonte)};
            })});
        return {fgts:montar('fgts'),inss:montar('inss'),criterios,
            validacaoLegal:'Não concluída automaticamente. Coincidência entre as bases é conferência numérica; natureza, incidências e exceções exigem exame das rubricas e documentos.',fontes:CV_FONTES_BASES};
    }
    function cvIdentidadeFolha(d, pagina) {
        // Emp-Fil identifica a empregadora; Cliente/Tomador identifica o TRT.
        // Parênteses de fechamento frequentemente desaparecem no OCR.
        const extrair = texto => {
            const empresas=[], tomadores=[];
            for(const linha of String(texto||'').split('\n')) {
                const cnpjs=[...linha.matchAll(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g)].map(m=>cvCnpjDocumento(m[0])).filter(Boolean);
                if(/^\s*(?:Emp[- .]?Fil\s*:|Empregador\s*:|Empresa\s*:)/i.test(linha))empresas.push(...cnpjs);
                if(/^\s*(?:Cliente|Tomador)\s*:/i.test(linha))tomadores.push(...cnpjs);
            }
            return {empresas:cvUnique(empresas),tomadores:cvUnique(tomadores)};
        };
        const local=extrair(pagina?.texto), geral=extrair(d.texto);
        const candidatos=local.empresas.length?local.empresas:geral.empresas;
        return {cnpj:candidatos.length===1?candidatos[0]:'',tomadores:local.tomadores.length?local.tomadores:geral.tomadores,
            metodo:local.empresas.length?'cabeçalho do empregador na página':'cabeçalho único do empregador no documento',
            ambiguo:candidatos.length>1,fonte:cvFonte(d,pagina)};
    }
    /* Folhas do 13º de outros sistemas de folha.
     * "Extrato mensal" (Brigada, Trabiserv, Village, Nevada): bloco "Empr.:" com CPF, rubricas com P/D
     * e fechamento nas linhas ND (proventos, descontos, líquido) e NF (bases do INSS e do FGTS).
     * "Relação de cálculo" (Plansul, Suricate, Interfort): bloco "Colaborador:", rubricas com tipo
     * 01 (provento), 03 (desconto) e 04 (informativa), e totais em "Totais:" e "Bases ... Proc".
     * A reconstrução é a mesma da folha da APPA: as rubricas somadas precisam dar as bases e o
     * líquido impressos; só então o valor pago entra no cálculo. */
    function cvRegraNatureza(rub, contexto) {
        for (const regra of CV.regras) {
            if (regra.cnpj && cvDig(regra.cnpj) !== contexto.cnpj) continue;
            if (regra.codigo && String(regra.codigo) !== rub.codigo) continue;
            if (regra.descricao && !new RegExp(regra.descricao, 'i').test(rub.descricao)) continue;
            return { ...regra, origem: 'regra configurada' };
        }
        const desc = normalizar(rub.descricao).replace(/\bi\.?\s*n\.?\s*s\.?\s*s\b\.?/g, 'inss').replace(/[.]/g, ' ').replace(/([a-z])(?=\d)|(?<=\d)([a-z])/g, '$1 $2').replace(/\s+/g, ' ');
        const treze = /\b13|^13|13[ºo°]|decimo|natal/.test(desc);
        if (rub.natureza === 'I') return { tipo: 'informativa', parcela: 0, inss: 0, fgts: 0, liquido: 0, origem: 'rubrica informativa (não entra na soma)' };
        if (rub.natureza === 'D') {
            if (treze && /adiant|antecip|adto|\b1a? ?parc|primeira parc|desc.*1.*parc/.test(desc)) return { tipo: 'antecipacao', parcela: -1, inss: 0, fgts: -1, liquido: -1, origem: 'descrição e natureza da rubrica' };
            if (/inss|previd/.test(desc)) return { tipo: 'inss', parcela: 0, inss: 0, fgts: 0, liquido: -1, origem: 'descrição e natureza da rubrica' };
            if (/estouro|saldo devedor/.test(desc)) return { tipo: 'estouro', parcela: 0, inss: 0, fgts: 0, liquido: -1, origem: 'estouro do mês (só ajusta o líquido)' };
            // Desconto do próprio 13º (ex.: trabalhador intermitente que já recebeu parte no mês): reduz o 13º e as bases.
            if (treze && /desc|devol|intermit|estorno/.test(desc) && !/irrf|pens|imposto/.test(desc)) return { tipo: 'deducao13', parcela: -1, inss: -1, fgts: -1, liquido: -1, origem: 'descrição e natureza da rubrica (desconto do próprio 13º)' };
            return { tipo: 'desconto', parcela: 0, inss: 0, fgts: 0, liquido: -1, origem: 'natureza da rubrica (desconto)' };
        }
        if (/arredond/.test(desc)) return { tipo: 'arredondamento', parcela: 0, inss: 0, fgts: 0, liquido: 1, origem: 'descrição da rubrica' };
        if (/estouro|saldo devedor/.test(desc)) return { tipo: 'estouro', parcela: 0, inss: 0, fgts: 0, liquido: 1, origem: 'estouro do mês (só ajusta o líquido)' };
        if (treze || /media|vantag|adicional|periculos|insalub|gratific|noturn|anuenio|quinquenio|integ/.test(desc))
            return { tipo: 'provento13', parcela: 1, inss: 1, fgts: 1, liquido: 1, origem: 'descrição e natureza da rubrica' };
        return null;
    }
    function cvCabecalhoFolhaPagina(texto) {
        const t = String(texto || '');
        const layout = /EXTRATO MENSAL/i.test(t) && /Empr\.?\s*:/i.test(t) ? 'Extrato mensal'
            : /Rela[cç][aã]o de C[aá]lculo/i.test(t) || /^\s*(?:Tipo:\s*\d+\s+)?Colaborador\s*:/im.test(t) ? 'Relação de cálculo' : '';
        const tipo = (t.match(/C[aá]lculo\s*:\s*(.+?)\s+Horas\s*:/i) || t.match(/Tipo\s*:\s*((?:Adiantamento\s+)?13[^\n]*?)\s*$/im) || [])[1] || '';
        const adiantamento = /adiant|antecip|1[ªa°]\s*parc/i.test(tipo);
        const ano = Number((t.match(/Compet[eê]ncia\s*:\s*\d{2}\/(20\d{2})/i) || t.match(/Per[ií]odo\s*:\s*\d{2}\/\d{2}\/(20\d{2})/i) || [])[1]) || null;
        const linhas = t.split('\n').slice(0, 10);
        let cnpj = '';
        for (let i = 0; i < linhas.length; i++)
            if (/^\s*CNPJ\s*:/i.test(linhas[i]) && (i === 0 || /^\s*Empresa\s*:/i.test(linhas[i - 1]))) { cnpj = cvCnpjDocumento(linhas[i].match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/)?.[0] || ''); break; }
        const empresa = ((t.match(/^\s*Empresa\s*:\s*\d+\s*-\s*(.+?)\s+P[aá]gina/im) || t.match(/^\s*\d{3,5}\s*-?\s*(.+?)\s+P[aá]g\.?\s*:/im) || [])[1] || '').trim();
        return { layout, tipo: tipo.trim(), parcelaDocumento: adiantamento ? '1ª parcela' : /integral|13/i.test(tipo) ? 'integral' : '', ano, cnpj, empresa };
    }
    const CV_DINHEIRO_FOLHA = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2,3}$/;
    function cvRubricasLinha(linha, layout) {
        const out = [];
        if (layout === 'Extrato mensal') {
            for (const m of linha.matchAll(/(?:^|\s)(\d{1,5})\s+(.+?)\s+(-?\d+(?:[.,]\d+)?)\s+(-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})\s+([PD])(?=\s|$)/g))
                out.push({ codigo: m[1], descricao: m[2].trim(), referencia: Number(m[3].replace(/\.(?=\d{3})/g, '').replace(',', '.')), valor: cvCent(m[4]), natureza: m[5], textoOriginal: m[0].trim() });
            return out;
        }
        const tk = linha.trim().split(/\s+/);
        for (let i = 0; i < tk.length - 2; i++) {
            if (!/^\d{1,5}$/.test(tk[i]) || !/^0[1-4]$/.test(tk[i + 1]) || CV_DINHEIRO_FOLHA.test(tk[i + 2])) continue;
            let j = i + 2; const desc = [];
            while (j < tk.length && !CV_DINHEIRO_FOLHA.test(tk[j])) desc.push(tk[j++]);
            const valores = [];
            while (j < tk.length && CV_DINHEIRO_FOLHA.test(tk[j])) valores.push(tk[j++]);
            if (!valores.length || !desc.length) continue;
            const tp = tk[i + 1];
            out.push({ codigo: tk[i], tipoFolha: tp, descricao: desc.join(' '), referencia: valores.length > 1 ? Number(valores[0].replace(/\./g, '').replace(',', '.')) : null,
                valor: cvCent(valores[valores.length - 1].replace(/,(\d{2})\d$/, ',$1')), natureza: tp === '03' ? 'D' : tp === '04' ? 'I' : 'P', textoOriginal: tk.slice(i, j).join(' ') });
            i = j - 1;
        }
        return out;
    }
    function cvFolhaOutrosLayouts(d, contexto) {
        const registros = [], avisos = [];
        let atual = null, cab = null;
        const inicioBloco = /^\s*Empr\.?\s*:\s*\d+|^\s*(?:Tipo:\s*\d+\s+)?Colaborador\s*:/im;
        for (const p of d.paginas) {
            const c = cvCabecalhoFolhaPagina(p.texto);
            if (c.layout) cab = c;
            if (!cab) continue;
            const partes = p.texto.split(/(?=^\s*Empr\.?\s*:\s*\d+|^\s*(?:Tipo:\s*\d+\s+)?Colaborador\s*:)/mi);
            for (let i = 0; i < partes.length; i++) {
                const bloco = partes[i];
                if (!inicioBloco.test(bloco)) {
                    // Começo de página: continuação do trabalhador da página anterior.
                    if (atual && i === 0 && !atual.fechado) atual.blocos.push({ texto: bloco, fonte: cvFonte(d, p) });
                    continue;
                }
                let m, cpf = '', matricula = '', nome = '', admissao = '';
                if ((m = bloco.match(/^\s*Empr\.?\s*:\s*(\d+)\s+(.+?)\s+Situa\S*\s*:\s*(.*?)\s+CPF\s*:\s*([\d.,\s-]{11,18})\s+Adm\s*:\s*(\d{2}\/\d{2}\/\d{4})/mi))) {
                    matricula = m[1]; nome = m[2].replace(/_+$/, '').trim(); cpf = cvCpf(m[4]); admissao = m[5];
                } else if ((m = bloco.match(/Colaborador\s*:\s*(?:\d+\s*-\s*)?(\d+)\s*-\s*(.+?)\s+Admiss[ãa]o\s*:\s*(\d{2}\/\d{2}\/\d{4})/i))) {
                    matricula = m[1]; nome = m[2].trim(); admissao = m[3];
                    cpf = cvCpf(bloco.match(/CPF\s*:?\s*(\d{3}[.,]?\d{3}[.,]?\d{3}-?\d{2})/i)?.[1]);
                } else continue;
                atual = { cpf, matricula, nome, blocos: [{ texto: bloco, fonte: cvFonte(d, p) }], fonte: cvFonte(d, p), rubricas: [], desconhecidas: [], layout: cab.layout,
                    cabecalho: { ...cab }, admissaoTexto: admissao, fechado: false };
                registros.push(atual);
            }
            if (atual && /^\s*NF\s*:|Bases\s+IRRF\s+Proc/im.test(partes[partes.length - 1] || '')) atual.fechado = true;
        }
        for (const r of registros) {
            // O bloco termina na linha de fechamento (NF no extrato, "Bases ... Proc" na relação de cálculo):
            // o resumo por rubricas do fim do documento não pode entrar no último trabalhador.
            let corte = false;
            for (const b of r.blocos) {
                if (corte) { b.texto = ''; continue; }
                const m = b.texto.match(/^\s*NF\s*:[^\n]*$|^[^\n]*Bases\s+IRRF\s+Proc[^\n]*$/im);
                if (m) { b.texto = b.texto.slice(0, m.index + m[0].length); corte = true; }
            }
            r.blocos = r.blocos.filter(b => b.texto.trim());
            const texto = r.blocos.map(b => b.texto).join('\n'); r.texto = texto; r.normalizacoes = [];
            r.ano = r.cabecalho.ano; r.parcelaDocumento = r.cabecalho.parcelaDocumento;
            const rotulo = re => cvCent(texto.match(new RegExp(re + '\\s*:?\\s*(' + cvNum + ')', 'i'))?.[1]);
            if (r.layout === 'Extrato mensal') {
                r.proventos = rotulo('Proventos'); r.descontos = rotulo('Descontos'); r.liquido = rotulo('L[ií]quido');
                r.baseInss = rotulo('Base\\s*INSS'); r.baseFgts = rotulo('Base\\s*FGTS'); r.fgts = rotulo('Valor\\s*FGTS');
                r.salarioMes = rotulo('Sal[aá]rio');
            } else {
                r.proventos = rotulo('Proventos'); r.descontos = rotulo('Descontos'); r.liquido = rotulo('Totais:[^\\n]*?L[ií]quido') ?? rotulo('L[ií]quido');
                r.baseFgts = rotulo('FGTS\\s*Proc'); r.baseInss = rotulo('INSS\\s*Proc'); r.salarioMes = rotulo('Sal[aá]rio\\s*Base');
            }
            r.admissao = cvData(r.admissaoTexto);
            for (const b of r.blocos) for (const linha of b.texto.split('\n')) {
                if (/^\s*(?:Empr\.?|Colaborador|Cargo|V[ií]nculo|C\.Custo|CNPJ|ND|NF|Totais|Bases|Cod\.)\b/i.test(linha)) continue;
                for (const rub of cvRubricasLinha(linha, r.layout)) {
                    rub.fonte = b.fonte; rub.regra = cvRegraNatureza(rub, contexto);
                    if (rub.natureza === 'I' && /^fgts\b/i.test(normalizar(rub.descricao)) && r.fgts == null) r.fgts = rub.valor;
                    r.rubricas.push(rub);
                    if (!rub.regra && rub.valor) r.desconhecidas.push(rub);
                }
            }
            const soma = k => r.rubricas.length && !r.desconhecidas.length ? r.rubricas.reduce((s, x) => s + x.valor * (x.regra?.[k] || 0), 0) : null;
            const proventos13 = r.rubricas.filter(x => x.regra?.tipo === 'provento13');
            r.bruto13 = proventos13.length ? proventos13.reduce((s, x) => s + x.valor, 0) : null;
            const deducoes13 = r.rubricas.filter(x => x.regra?.tipo === 'deducao13').reduce((s, x) => s + x.valor, 0);
            r.parcela = contexto.parcela === 'integral' && r.rubricas.length && !r.desconhecidas.length ? r.bruto13 - deducoes13 : soma('parcela');
            if (deducoes13) r.normalizacoes.push(`Desconto do próprio 13º (R$ ${cvRs(deducoes13)}) abatido do valor pago e das bases.`);
            r.baseFgtsCalculada = soma('fgts'); r.baseInssCalculada = contexto.parcela === '1ª parcela' ? null : soma('inss'); r.liquidoCalculado = soma('liquido');
            r.inss = r.rubricas.length && !r.desconhecidas.length ? r.rubricas.filter(x => x.regra?.tipo === 'inss').reduce((s, x) => s + x.valor, 0) : null;
            r.avos = proventos13.find(x => /13.*sal|sal.*13|integral|adiant/i.test(normalizar(x.descricao)))?.referencia ?? null;
            r.antecipacao = r.rubricas.filter(x => x.regra?.tipo === 'antecipacao').reduce((s, x) => s + x.valor, 0);
            r.erroLeitura = r.blocos.some(b => d.paginas.find(p => p.numero === b.fonte.pagina)?.erro);
            const fechaTotais = r.proventos == null || r.descontos == null || r.liquido == null || r.proventos - r.descontos === r.liquido;
            r.basesConferem = r.rubricas.length > 0 && !r.desconhecidas.length && !r.erroLeitura && fechaTotais && cvEq(r.baseFgtsCalculada, r.baseFgts)
                && (contexto.parcela === '1ª parcela' || cvEq(r.baseInssCalculada, r.baseInss)) && cvEq(r.liquidoCalculado, r.liquido);
            // Identificação do empregador: CNPJ do cabeçalho; sem CNPJ, a razão social igual à da solicitação.
            const empresaFolha = normalizar(r.cabecalho.empresa).replace(/\b(?:ltda|eireli|me|epp|sa|s a)\b/g, '').trim();
            const empresaPedido = normalizar(contexto.empresa || '').replace(/\b(?:ltda|eireli|me|epp|sa|s a)\b/g, '').trim();
            const primeiraPalavra = s => s.split(/\s+/).filter(w => w.length > 2)[0] || '';
            const mesmaEmpresa = !!empresaFolha && !!empresaPedido && (empresaFolha.includes(empresaPedido) || empresaPedido.includes(empresaFolha) || primeiraPalavra(empresaFolha) === primeiraPalavra(empresaPedido));
            r.identidade = r.cabecalho.cnpj ? { cnpj: r.cabecalho.cnpj, tomadores: [], metodo: 'CNPJ no cabeçalho da folha', ambiguo: false, fonte: r.fonte }
                : { cnpj: mesmaEmpresa ? contexto.cnpj || '' : '', tomadores: [], metodo: mesmaEmpresa ? 'razão social igual à da solicitação (esta folha não traz o CNPJ)' : 'empregador não identificado', ambiguo: false, fonte: r.fonte, empresa: r.cabecalho.empresa };
            r.cnpj = r.identidade.cnpj;
            if (r.ano && contexto.ano && r.ano !== contexto.ano) avisos.push(`${r.nome}: exercício da folha ${r.ano} diferente de ${contexto.ano}.`);
        }
        if (registros.some(r => !r.cnpj)) avisos.push(`${d.doc.descricao}: empregador sem CNPJ e com razão social diferente da solicitação; a identificação fica pendente.`);
        return { registros, avisos, fonte: cvFonte(d, null), layout: registros[0]?.layout || '' };
    }
    /* Folha "Pessoal+" (Rio Minas), em geral digitalizada. O nome vem na linha anterior a "Cargo:",
     * as rubricas vêm como "301 - 1 PARCELA DO 13 SALARIO 12,000 981,70" e as bases numa seção própria
     * ("1909 - BASE FGTS - 13 SALARIO 981,70"). Os totais impressos em caixas cinza costumam sair
     * ilegíveis no OCR; por isso o fechamento usa a base do FGTS (ou o valor do FGTS) e o líquido, quando legível. */
    function cvFolhaPessoal(d, contexto) {
        const registros = [], avisos = [];
        let cab = null;
        for (const p of d.paginas) {
            const t = p.texto || '';
            if (!/Pessoal\s*\+/i.test(t) && !(/Proventos\s+[ÍI]ndices\s+Valores/i.test(t) && /Valor\s+FGTS/i.test(t))) continue;
            const comp = t.match(/Compet[eê]ncia\s*:?\s*(\d{2})\/(20\d{2})/i);
            const cnpj = cvCnpjDocumento(t.match(/^\s*\S{1,12}\s*-\s*(\d{2}[.,]\d{3}[.,]\d{3}\/\d{4}-\d{2})\s*$/m)?.[1] || '');
            if (comp || cnpj || !cab) cab = { ano: comp ? Number(comp[2]) : cab?.ano ?? null, mes: comp ? Number(comp[1]) : cab?.mes ?? null, cnpj: cnpj || cab?.cnpj || '' };
            const linhas = t.split('\n');
            const inicios = linhas.map((l, i) => {if(!/^\s*[CG]argo\s*:/i.test(l)||i===0)return -1;let anterior=i-1;while(anterior>0&&!linhas[anterior].trim())anterior--;return anterior;}).filter(i => i >= 0);
            for (let k = 0; k < inicios.length; k++) {
                const bloco = linhas.slice(inicios[k], k < inicios.length - 1 ? inicios[k + 1] : linhas.length).join('\n');
                const linhaNome = linhas[inicios[k]];
                const nome = limparTexto(linhaNome.replace(/^\W*(?:[A-Z0-9]{3,7}|\S*?\d+)\s*[-–]\s*/i, '').split(/\s+(?:CPF|CPR|C\s*P\s*F)\b|\s+(?:CPF|CPR)(?=[A-Z0-9])|\s{3,}|={2,}|\bAtividade/i)[0].replace(/[^A-Za-zÀ-ÿ ]/g, ' '));
                const cpfLido=cvCpf(bloco.match(/C\s*P\s*[FR]\s*:?\s*([\d., -]{11,20})/i)?.[1]);
                const cpf=CVPrev.cpfValidoPrev(cpfLido)?cpfLido:'';
                if (!nome || nome.length < 5) continue;
                const r = { cpf, matricula: (linhaNome.match(/(\d{3,6})\s*[-–]/) || [])[1] || '', nome, blocos: [{ texto: bloco, fonte: cvFonte(d, p) }], fonte: cvFonte(d, p),
                    rubricas: [], desconhecidas: [], layout: 'Pessoal+', texto: bloco, normalizacoes: [], ano: cab.ano,
                    // A parcela vem das rubricas do próprio bloco; a competência só decide quando as rubricas não dizem.
                    parcelaDocumento: /\b2\s*PARCELA/i.test(bloco) ? '2ª parcela' : /\b1\s*PARCELA/i.test(bloco) ? '1ª parcela' : cab.mes === 11 ? '1ª parcela' : 'integral' };
                r.admissao = cvData(bloco.match(/Admiss[ãa]o\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
                r.salarioMes = cvCent(bloco.match(/Sal[aá]rio\s+Base\s*:\s*(\d{1,3}(?:\.\d{3})*,\d{2})/i)?.[1]);
                const bases = bloco.slice(Math.max(0, bloco.search(/^\s*Bases\b/im)));
                const dinheiro='(?:\\d{1,3}(?:[.,]\\d{3})+|\\d+)[,.]\\d{2}';
                const lerValor=s=>{const t=String(s||'');return t?cvCent(t.slice(0,-3).replace(/[.,]/g,'')+','+t.slice(-2)):null;};
                for (const m of bloco.matchAll(new RegExp('([0-9A-Z]{2,5})\\s*[-–]\\s*([A-Za-zÀ-ÿ0-9º°ª*/. -]+?)\\s+(\\d{1,3}[.,]\\d{3})\\s+('+dinheiro+')(?!\\d)','g'))) {
                    const descricao = m[2].trim(); if (/^base\b/i.test(descricao)) continue;
                    const natureza = /desconto\s*simplificado.*\*/i.test(descricao)?'I':/inss|irrf|imposto|desc|adiant|antecip|adto|pens|contrib|vale|falta/i.test(descricao) ? 'D' : 'P';
                    const rub = { codigo: m[1], descricao, referencia: Number(m[3].replace(',', '.')), valor: lerValor(m[4]), natureza, textoOriginal: m[0].trim(), fonte: cvFonte(d, p) };
                    if(!/^\d+$/.test(rub.codigo))r.normalizacoes.push('Código de rubrica ilegível ('+rub.codigo+'); natureza reconhecida somente pela descrição expressa: '+rub.descricao+'.');
                    rub.regra = cvRegraNatureza(rub, contexto); r.rubricas.push(rub); if (!rub.regra && rub.valor) r.desconhecidas.push(rub);
                }
                // Primeiro valor depois do nome da base (a mesma linha pode trazer outra base na segunda coluna).
                const baseDe = re => lerValor(bases.match(new RegExp('\\d{3,5}\\s*[-–]\\s*BASE\\s*' + re + '\\s*[-–]?\\s*13[º°]?\\s*SAL[A-ZÁÀ]*\\s+('+dinheiro+')(?!\\d)', 'im'))?.[1]);
                r.baseFgts = baseDe('FGTS'); r.baseInss = baseDe('INSS');
                r.fgts = lerValor(bloco.match(new RegExp('Valor\\s+FGTS\\s*:\\s*('+dinheiro+')(?!\\d)','i'))?.[1]);
                r.liquido = lerValor(bloco.match(new RegExp('Total\\s+Sal[aá]rio\\s+L[ií]quido\\s*:\\s*('+dinheiro+')(?!\\d)','i'))?.[1]);
                const soma = k => r.rubricas.length && !r.desconhecidas.length ? r.rubricas.reduce((s, x) => s + x.valor * (x.regra?.[k] || 0), 0) : null;
                const p13 = r.rubricas.filter(x => x.regra?.tipo === 'provento13'), ded = r.rubricas.filter(x => x.regra?.tipo === 'deducao13').reduce((s, x) => s + x.valor, 0);
                r.bruto13 = p13.length ? p13.reduce((s, x) => s + x.valor, 0) : null;
                r.parcela = contexto.parcela === 'integral' && r.bruto13 != null && !r.desconhecidas.length ? r.bruto13 - ded : soma('parcela');
                r.baseFgtsCalculada = soma('fgts'); r.baseInssCalculada = contexto.parcela === '1ª parcela' ? null : soma('inss'); r.liquidoCalculado = soma('liquido');
                r.inss = r.rubricas.filter(x => x.regra?.tipo === 'inss').reduce((s, x) => s + x.valor, 0);
                r.antecipacao = r.rubricas.filter(x => x.regra?.tipo === 'antecipacao').reduce((s, x) => s + x.valor, 0);
                r.avos = p13[0]?.referencia ?? null;
                r.erroLeitura = !!d.paginas.find(x => x.numero === p.numero)?.erro;
                const fgtsOk = r.baseFgts != null ? cvEq(r.baseFgtsCalculada, r.baseFgts) : r.fgts != null && r.baseFgtsCalculada != null && Math.abs(Math.round(r.baseFgtsCalculada * 0.08) - r.fgts) <= 1;
                const liqOk = r.liquido == null || cvEq(r.liquidoCalculado, r.liquido);
                const inssOk = contexto.parcela === '1ª parcela' || r.baseInss == null || cvEq(r.baseInssCalculada, r.baseInss);
                r.basesConferem = r.rubricas.length > 0 && !r.desconhecidas.length && !r.erroLeitura && fgtsOk && liqOk && inssOk;
                if (r.basesConferem && (r.liquido == null || r.baseInss == null)) r.normalizacoes.push('Folha digitalizada: parte dos totais impressos ficou ilegível; o fechamento foi conferido pela base do FGTS.');
                r.identidade = { cnpj: cab.cnpj, tomadores: [], metodo: cab.cnpj ? 'CNPJ no cabeçalho da folha' : 'empregador não identificado', ambiguo: false, fonte: r.fonte };
                r.cnpj = cab.cnpj;
                registros.push(r);
            }
        }
        // Alternativas são leituras da imagem original, sem usar valores do pedido/SGCV como resposta.
        // Só substituem um bloco que falhou quando a soma de rubricas fecha na própria folha.
        if(!d.semVariantes){
            const pedidoDoc=CV.documentos.find(x=>x.id===CV.selecao?.pedidoId),lista=pedidoDoc?cvPedido(pedidoDoc)?.lista||[]:[];
            const nome=s=>normalizar(s).replace(/[^a-z]/g,'');
            const identificar=r=>{
                if(r.cpf)return r.cpf;
                const iguais=lista.filter(p=>nome(p.nome)===nome(r.nome));return iguais.length===1?iguais[0].cpf:'nome:'+nome(r.nome);
            };
            for(const p of d.paginas)for(const v of p.variantesFolha||[]){
                const cabecalho=d.paginas.filter(x=>x.numero<=p.numero).map(x=>x.texto.match(/(?:^|\n)[^\n]*-\s*\d{2}[.,]\d{3}[.,]\d{3}\/\d{4}-\d{2}[^\n]*/)?.[0]||'').find(Boolean)||'';
                const competencia=p.texto.match(/Compet[eê]ncia\s*:\s*\d{2}\/20\d{2}/i)?.[0]||d.paginas.filter(x=>x.numero<=p.numero).map(x=>x.texto.match(/Compet[eê]ncia\s*:\s*\d{2}\/20\d{2}/i)?.[0]).filter(Boolean).at(-1)||'';
                const texto='Pessoal +\n'+cabecalho+'\n'+competencia+'\n'+v.texto;
                const alternativo=cvFolhaPessoal({...d,semVariantes:true,texto,paginas:[{...p,texto,variantesFolha:[]}]},contexto);
                for(const r of alternativo.registros){
                    if(!r.basesConferem)continue;
                    const chave=identificar(r),anteriores=registros.filter(x=>identificar(x)===chave&&x.parcelaDocumento===r.parcelaDocumento);
                    if(anteriores.some(x=>x.basesConferem))continue;
                    for(const antigo of anteriores)registros.splice(registros.indexOf(antigo),1);
                    r.normalizacoes.push('Bloco recuperado por leitura recortada da própria folha; texto inicial e alternativa preservados no diagnóstico.');
                    r.fonte={...r.fonte,leituraAlternativa:v.nome,recorte:v.recorte};for(const rub of r.rubricas)rub.fonte=r.fonte;
                    registros.push(r);
                }
            }
        }
        // Pedido integral com as duas parcelas em folhas separadas (novembro e dezembro): o 13º pago é a soma das duas.
        if (contexto.parcela === 'integral') {
            const chave = r => r.cpf || normalizar(r.nome).replace(/[^a-z]/g, ''), grupos = new Map();
            for (const r of registros) { const k = chave(r); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(r); }
            const juntos = [];
            for (const rs of grupos.values()) {
                const p1 = rs.find(r => r.parcelaDocumento === '1ª parcela'), p2 = rs.find(r => r.parcelaDocumento === '2ª parcela');
                // Folha de dezembro que já traz o 13º inteiro com o desconto da 1ª parcela: ela sozinha mostra o pago.
                const anual=p2&&(p2.antecipacao>0||/305\s*[-–]?\s*DESCONTO\s*1\s*PARC|DESCONTO\s*1\s*PARC/i.test(p2.texto));
                if (!p1 || !p2 || anual) { if(anual&&p1)p2.folhaPrimeiraParcela=p1;juntos.push(...rs.filter(r => !(anual && r === p1))); continue; }
                const soma = (a, b) => a == null || b == null ? null : a + b;
                juntos.push({ ...p2, cpf: p2.cpf || p1.cpf, nome: p2.nome.length >= p1.nome.length ? p2.nome : p1.nome, parcelaDocumento: 'integral',
                    blocos: [...p1.blocos, ...p2.blocos], rubricas: [...p1.rubricas, ...p2.rubricas], desconhecidas: [...p1.desconhecidas, ...p2.desconhecidas],
                    parcela: soma(p1.parcela, p2.parcela), bruto13: soma(p1.bruto13, p2.bruto13), baseFgts: soma(p1.baseFgts, p2.baseFgts), baseFgtsCalculada: soma(p1.baseFgtsCalculada, p2.baseFgtsCalculada),
                    fgts: soma(p1.fgts, p2.fgts), basesConferem: p1.basesConferem && p2.basesConferem,
                    normalizacoes: [...p1.normalizacoes, ...p2.normalizacoes, `13º integral pago em duas folhas: 1ª parcela R$ ${cvRs(p1.parcela)} (pág. ${p1.fonte.pagina}) e 2ª parcela R$ ${cvRs(p2.parcela)} (pág. ${p2.fonte.pagina}).`] });
            }
            registros.splice(0, registros.length, ...juntos);
        }
        return { registros, avisos, fonte: cvFonte(d, null), layout: registros.length ? 'Pessoal+' : '' };
    }
    function cvFolha(d, contexto) {
        const registros = [], avisos = [], paginas = d.paginas;
        let atual = null;
        for (const p of paginas) {
            const partes = p.texto.split(/(?=^\s*Funcion[aá]rio\s+\S+\s+[^\n]+)/mi);
            for (let i = 0; i < partes.length; i++) {
                const bloco = partes[i], m = bloco.match(/^\s*Funcion[aá]rio\s+(\S+)\s+([^\n]+)/im);
                if (!m) { if (atual && i === 0 && !/TOTAL GERAL|RESUMO GERAL/i.test(bloco)) { atual.blocos.push({ texto: bloco, fonte: cvFonte(d, p) }); } continue; }
                const cpf = cvCpf(bloco.match(/CPF\s*[:;]?\s*(\d{3}[.,]\d{3}[.,]\d{3}-\d{2})/i)?.[1]);
                if (!CVPrev.cpfValidoPrev(cpf)) { atual = null; avisos.push(`${cvFonteTxt(cvFonte(d, p))}: empregado sem CPF válido e legível.`); continue; }
                atual = { cpf, matricula: m[1], nome: m[2].split(/\s+Sal[aá]rio M[eê]s/i)[0].trim(),
                    blocos: [{ texto: bloco, fonte: cvFonte(d, p) }], fonte: cvFonte(d, p), identidade:cvIdentidadeFolha(d,p), rubricas: [], desconhecidas: [] };
                registros.push(atual);
            }
        }
        for (const r of registros) {
            // Cada trabalhador termina no "Líquido (TOTAL)"; o que vem depois (total geral da folha) fica de fora.
            let fechou = false;
            for (const b of r.blocos) {
                if (fechou) { b.texto = ''; continue; }
                const m = b.texto.match(/^[^\n]*L[ií]quido\s*\(\s*T\s*O\s*T\s*A\s*L\s*\)[^\n]*$/im);
                if (m) { b.texto = b.texto.slice(0, m.index + m[0].length); fechou = true; }
            }
            r.blocos = r.blocos.filter(b => b.texto.trim());
            const bruto = r.blocos.map(b => b.texto).join('\n');
            const normalizarFolha = s => s.replace(/(\d),[ \t]+(\d{2})(?!\d)/g, '$1,$2').replace(/\bSALARTO\b/g, 'SALARIO');
            const texto = normalizarFolha(bruto); r.texto = texto;
            r.normalizacoes = texto !== bruto ? ['Espaço após vírgula monetária e/ou palavra SALARTO do OCR normalizados; texto original mantido nas páginas.'] : [];
            const cabecalho=d.paginas.find(p=>p.numero===r.fonte.pagina)?.texto||'';
            const anosCabecalho=cvUnique(d.paginas.map(p=>p.texto.match(/Folha Anal[ií]tica de \w+\s*\/(20\d{2})/i)?.[1]).filter(Boolean));
            r.ano = +(cabecalho.match(/(?:DEZEMBRO|NOVEMBRO|\d{2})\s*\/(20\d{2})/i)?.[1] || (anosCabecalho.length===1?anosCabecalho[0]:0)) || null;
            r.parcelaDocumento = /Ref\s*:\s*1\.?\s*Parc/i.test(cabecalho) ? '1ª parcela' : /Ref\s*:\s*2\.?\s*Parc/i.test(cabecalho) ? '2ª parcela' : '';
            r.cnpj = r.identidade.cnpj;
            // Não aceita o prefixo de um número quebrado ("1,596,27" não é R$ 1,59).
            r.salarioMes = cvCent(texto.match(new RegExp('Sal[aá]rio M[eê]s\\s+(' + cvNum + ')(?![\\d.,])', 'i'))?.[1]);
            r.admissao = cvData(texto.match(/Admiss[aã]o\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            r.liquido = cvCent(texto.match(new RegExp('L[ií]quido\\s*\\(\\s*T\\s*O\\s*T\\s*A\\s*L\\s*\\)\\s*(' + cvNum + ')', 'i'))?.[1]);
            r.baseFgts = cvCent(texto.match(new RegExp('Base FGTS\\s*\\([^\\n)]*?13[^\\n)]*?\\)\\s*(' + cvNum + ')', 'i'))?.[1]);
            r.baseInss = cvCent(texto.match(new RegExp('Base INSS\\s*\\([^\\n)]*?13[^\\n)]*?\\)\\s*(' + cvNum + ')', 'i'))?.[1]);
            r.fgts = cvCent(texto.match(new RegExp('FGTS Dep\\.?\\s*\\([^\\n)]*?13[^\\n)]*?\\)\\s*(' + cvNum + ')', 'i'))?.[1]);
            const paginaFgts = d.paginas.find(p => p.numero === r.fonte.pagina);
            const fgtsOriginal = r.fgts;
            r.fgts = cvValorRevisaoOcr(paginaFgts, r.cpf, 'folha', 'fgts', r.fgts);
            if (r.fgts !== fgtsOriginal) r.normalizacoes.push(`FGTS depósito: R$ ${cvRs(fgtsOriginal)} na extração anterior; R$ ${cvRs(r.fgts)} confirmado por duas releituras da imagem. Texto original preservado no diagnóstico.`);
            const rx = new RegExp('(?:^|\\s)(\\d{1,5})\\s+([^\\n]+?)\\s+(-?\\d+(?:,\\d{1,3})?)\\s+(-?' + cvNum + ')(?=\\s|$)', 'g');
            for (const b of r.blocos) for (const linha of normalizarFolha(b.texto).split('\n')) {
                if (/^\s*(?:CPF|Funcion[aá]rio|Lote|F[eé]rias|Regi[aã]o|Base|Total|Sal[aá]rio M[eê]s)/i.test(linha)) continue;
                for (const m of linha.matchAll(rx)) {
                    const rub = { codigo: m[1], descricao: m[2].trim(), referencia: Number(m[3].replace(',', '.')), valor: cvCent(m[4]), fonte: b.fonte, textoOriginal: m[0].trim() };
                    rub.regra = cvRegraRubrica(rub, contexto); r.rubricas.push(rub);
                    if (!rub.regra && rub.valor) r.desconhecidas.push(rub);
                }
            }
            const conhecidas = r.rubricas.length > 0 && !r.desconhecidas.length;
            const soma = k => conhecidas ? r.rubricas.reduce((s, x) => s + x.valor * (x.regra?.[k] || 0), 0) : null;
            r.parcela = contexto.parcela === 'integral' && conhecidas ? r.rubricas.filter(x=>x.regra?.tipo==='provento13').reduce((s,x)=>s+x.valor,0) : soma('parcela');
            r.baseFgtsCalculada = soma('fgts'); r.baseInssCalculada = contexto.parcela === '1ª parcela' ? null : soma('inss'); r.liquidoCalculado = soma('liquido');
            r.inss = conhecidas ? r.rubricas.filter(x => x.regra?.tipo === 'inss').reduce((s, x) => s + x.valor, 0) : null;
            r.avos = r.rubricas.find(x => x.regra?.tipo === 'provento13' && /13.*sal[aá]rio/i.test(x.descricao))?.referencia ?? null;
            r.antecipacao = conhecidas ? r.rubricas.filter(x => x.regra?.tipo === 'antecipacao').reduce((s, x) => s + x.valor, 0) : null;
            r.erroLeitura = r.blocos.some(b => d.paginas.find(p => p.numero === b.fonte.pagina)?.erro);
            r.basesConferem = conhecidas && !r.erroLeitura && cvEq(r.baseFgtsCalculada, r.baseFgts)
                && (contexto.parcela === '1ª parcela' || cvEq(r.baseInssCalculada, r.baseInss)) && cvEq(r.liquidoCalculado, r.liquido);
            if (r.ano !== contexto.ano) avisos.push(`${r.nome}: exercício da folha ${r.ano || 'não lido'} diferente de ${contexto.ano}.`);
        }
        if(!d.semVariantes){
            const completa=r=>{
                if(!r.basesConferem||r.salarioMes==null||!(r.avos>0))return false;
                const basica=r.rubricas.find(x=>x.regra?.tipo==='provento13'&&/13.*sal[aá]rio/i.test(x.descricao)&&!/adic/i.test(x.descricao));
                // O fechamento das bases não verifica o salário do cabeçalho.
                // Uma leitura que o coloca acima da rubrica básica proporcional
                // não impede aproveitar outra leitura coerente da mesma imagem.
                return !basica||basica.valor+1>=Math.round(r.salarioMes*r.avos/12);
            };
            for(const p of paginas)for(const v of p.variantesFolha||[]){
                if(v.confianca<65)continue;
                const alternativo=cvFolha({...d,semVariantes:true,paginas:[{...p,texto:v.texto,variantesFolha:[],erro:''}]},contexto);
                for(const r of alternativo.registros){
                    if(!completa(r)||r.ano!==contexto.ano||r.cnpj!==contexto.cnpj||!CVPrev.cpfValidoPrev(r.cpf))continue;
                    const anteriores=registros.filter(x=>x.cpf===r.cpf&&(x.parcelaDocumento===r.parcelaDocumento||!x.parcelaDocumento));
                    if(anteriores.some(completa))continue;
                    for(const x of anteriores)registros.splice(registros.indexOf(x),1);
                    r.normalizacoes.push('Bloco recuperado da imagem original: rubricas, bases e líquido da própria folha conferidos. Leitura inicial preservada.');
                    r.fonte={...r.fonte,leituraAlternativa:v.nome};for(const rub of r.rubricas)rub.fonte=r.fonte;
                    registros.push(r);
                }
            }
            for(const p of paginas){
                const esperados=(p.texto.match(/^\s*Funcion[aá]rio\s+\S+\s+/gm)||[]).length;
                const recuperados=registros.filter(r=>r.fonte.pagina===p.numero&&completa(r));
                const aviso=`${cvFonteTxt(cvFonte(d,p))}: empregado sem CPF válido e legível.`;
                if(p.variantesFolha?.length&&esperados&&recuperados.length>=esperados&&avisos.includes(aviso)){
                    p.avisosLeituraInicial=cvUnique([...(p.avisosLeituraInicial||[]),aviso]);
                    for(let i=avisos.length-1;i>=0;i--)if(avisos[i]===aviso)avisos.splice(i,1);
                }
            }
        }
        // v0.7.26: a leitura "Funcionário …" (layout da APPA) pode achar um ou poucos blocos por engano num documento de
        // outro layout (ex.: Pessoal+ da Rio Minas). Os outros leitores são comparados e fica o que reconhece mais trabalhadores.
        if (registros.length) {
            const fechadas = rs => rs.filter(r => r.basesConferem).length;
            const melhor = [cvFolhaOutrosLayouts(d, contexto), cvFolhaPessoal(d, contexto)].filter(a => a.registros.length)
                .sort((a, b) => fechadas(b.registros) - fechadas(a.registros) || b.registros.length - a.registros.length)[0];
            if (melhor && fechadas(melhor.registros) > fechadas(registros) && melhor.registros.length > registros.length) return melhor;
        }
        if (!registros.length) {
            const outros = cvFolhaOutrosLayouts(d, contexto);
            if (outros.registros.length) return outros;
            const pessoal = cvFolhaPessoal(d, contexto);
            if (pessoal.registros.length) return pessoal;
        }
        if(registros.some(r=>!r.cnpj))avisos.push(`${d.doc.descricao}: empregador sem identificação única no cabeçalho; identificação permanece pendente.`);
        if (!registros.length) avisos.push(`${d.doc.descricao}: layout de folha não reconhecido para reconstrução por rubricas. Não foi atribuído valor zero.`);
        return { registros, avisos, fonte: cvFonte(d, null) };
    }
    function cvReverRelatorioInss(p) {
        const t=semAcento(p?.texto||'');
        return /RELACAO DE BASES DO INSS/i.test(t)&&/Calculo\s*:\s*13[0oº°]?\s*Integral/i.test(t)
            &&p?.leiturasInssEmpresa?.versao!=='cv-inss-empresa-consenso-v1';
    }
    async function cvOcrRelatorioInss(page,worker,meta) {
        const viewport=page.getViewport({scale:4,rotation:((page.rotate||0)+(meta.rotacaoOcr||0))%360}),
            canvas=document.createElement('canvas'),leituras=[];
        canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
        try{
            await cvRenderizarPagina(page,{canvasContext:canvas.getContext('2d'),viewport,intent:'print'});
            // Mantém a imagem em tons de cinza: a binarização inicial trocava
            // dígitos nas colunas estreitas. Nenhum valor esperado vai ao OCR.
            for(const psm of ['6','3']){
                if(CV.parar)throw new ErroInterrompido();
                try{
                    await cvConfigurarOcr(worker,{tessedit_pageseg_mode:psm,preserve_interword_spaces:'1'});
                    const r=(await cvReconhecerSeguro(worker,canvas)).data||{};
                    leituras.push({psm,escala:4,texto:CVPrev.normalizarOcrPrev(r.text||''),confianca:Number(r.confidence)||0});
                }catch(e){
                    if(e instanceof ErroInterrompido)throw e;
                    leituras.push({psm,escala:4,texto:'',confianca:0,erro:e.message});
                }
            }
            meta.leiturasInssEmpresa={versao:'cv-inss-empresa-consenso-v1',leituras};
        }finally{
            canvas.width=canvas.height=0;
            await cvRestaurarOcr(worker,{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
        }
    }
    // Relatório da folha da empresa: evidência auxiliar, separado do S-5001.
    // Exige cálculo explicitamente anual, CNPJ válido e matrícula + nome únicos.
    function cvRelatorioInssEmpresa(d, contexto, folhas) {
        const registros=new Map(),avisos=[],chave=s=>CVPrev.nome(s).replace(/\s/g,'');
        if(contexto.parcela==='1ª parcela')return {registros,avisos};
        const incluir=reg=>{
            const anterior=registros.get(reg.cpf);
            if(anterior&&['base','inss'].some(k=>anterior[k]!=null&&reg[k]!=null&&anterior[k]!==reg[k])){
                anterior.conflito=true;anterior.leituraConfirmada=false;
                anterior.problemas=cvUnique([...anterior.problemas,'Linhas conflitantes na mesma fonte']);
            }else if(!anterior||!anterior.conflito&&reg.leituraConfirmada&&!anterior.leituraConfirmada)registros.set(reg.cpf,reg);
        };
        const porMatricula=new Map();
        for(const f of folhas){
            const m=String(f.matricula||'').replace(/^0+/,'');if(!m)continue;
            if(!porMatricula.has(m))porMatricula.set(m,[]);
            if(!porMatricula.get(m).some(x=>x.cpf===f.cpf))porMatricula.get(m).push(f);
        }
        for(const pg of d.paginas||[]){
            if(pg.leiturasInssEmpresa?.versao==='cv-inss-empresa-consenso-v1'){
                const leituras=[{texto:pg.texto,psm:'6',confianca:pg.confianca??100},
                    ...pg.leiturasInssEmpresa.leituras].filter(x=>x.confianca>=65&&x.texto&&!x.erro),porCpf=new Map();
                for(const l of leituras){
                    const sub=cvRelatorioInssEmpresa({...d,paginas:[{...pg,texto:l.texto,leiturasInssEmpresa:undefined}]},contexto,folhas);
                    for(const a of sub.registros.values()){
                        if(!porCpf.has(a.cpf))porCpf.set(a.cpf,[]);
                        porCpf.get(a.cpf).push({...a,psm:l.psm});
                    }
                }
                for(const [cpf,observacoes] of porCpf){
                    const grupos=new Map();
                    for(const a of observacoes)if(a.base!=null&&a.inss!=null){
                        const k=a.base+'|'+a.inss;if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(a);
                    }
                    const consensos=[...grupos.values()].filter(g=>new Set(g.map(a=>a.psm)).size>=2
                        &&g.some(a=>a.leituraConfirmada&&!a.conflito));
                    const grupo=consensos.length===1?consensos[0]:null,
                        reg=grupo?.find(a=>a.leituraConfirmada&&!a.conflito)||observacoes[0];
                    incluir({...reg,leituraConfirmada:!!grupo,
                        problemas:grupo?[]:cvUnique([...reg.problemas,'Duas leituras da imagem não confirmaram base e desconto']),
                        consensoLeitura:{versao:'cv-inss-empresa-consenso-v1',confirmado:!!grupo,
                            leituras:observacoes.map(a=>({psm:a.psm,base:a.base,inss:a.inss,controle:a.leituraConfirmada,linha:a.linhaOriginal}))}});
                }
                continue;
            }
            const t=pg.texto||'',cab=semAcento(t);
            if(!/RELA[ÇC][ÃA]O DE BASES DO INSS/i.test(t)
                ||!/Calculo\s*:\s*13[0oº°]?\s*Integral/i.test(cab)
                ||Number(cab.match(/Competencia\s*:\s*[—-]?\s*12\/(20\d{2})/i)?.[1])!==contexto.ano)continue;
            const cnpjLido=t.match(/CNPJ\s*:\s*([0-9ODIl|./-]{14,18})/i)?.[1]||'';
            const cnpj=cvCnpjDocumento(cnpjLido.replace(/[OD]/gi,'0').replace(/[Il|]/g,'1'));
            if(!cnpj||cnpj!==contexto.cnpj){
                avisos.push('Relatório de INSS da empresa '+cvFonteTxt(cvFonte(d,pg))+': CNPJ não confirmado; linhas não associadas.');continue;
            }
            for(const linha of t.split('\n')){
                const m=linha.trim().match(/^[\[\]|]?\s*(\d{2,8})\s+(.+?)\s+(\S+\s+\S+\s+\S+\s+\S+\s+\S+\s+\S+)\s*$/);
                if(!m)continue;
                const candidatos=(porMatricula.get(m[1].replace(/^0+/,''))||[]).filter(f=>
                    [f.nome,f.nomePedido].filter(Boolean).some(n=>chave(n)===chave(m[2])||chave(n).length>=16&&cvUmaEdicao(chave(n),chave(m[2]))));
                if(candidatos.length!==1)continue;
                const f=candidatos[0],cifras=m[3].split(/\s+/).map((v,i)=>{
                    const normal=v.replace(/^(\d{1,3}),(\d{3}),(\d{2})$/,'$1.$2,$3');
                    // Apenas a coluna percentual: '/' ou '.' na posição da
                    // vírgula decimal. Base e desconto não usam essa regra.
                    return i===4?normal.replace(/^(\d{1,2})[\/.;:](\d{2})$/,'$1,$2'):normal;
                });
                const valores=cifras.map(v=>/^(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}$/.test(v)?cvCent(v):null);
                const [base,excedente,maternidade,deducoes,taxa,inss]=valores;
                const problemas=[];
                if(valores.some(v=>v==null))problemas.push('Cifra sem leitura segura na linha');
                // A taxa efetiva está arredondada a duas casas no relatório. A
                // tolerância cobre apenas esse arredondamento, sem corrigir cifras.
                const controle=valores.every(v=>v!=null)&&base>=0&&inss>=0&&taxa>=0&&taxa<=1400
                    &&excedente===0&&maternidade===0&&deducoes===0
                    &&Math.abs(Math.round(base*taxa/10000)-inss)<=Math.ceil(base*0.00005)+1;
                if(!controle)problemas.push('Base, taxa e desconto não validam a leitura; conferir a imagem');
                const reg={cpf:f.cpf,nome:m[2],matricula:m[1],ano:contexto.ano,anual:true,
                    tipo:'Relatório de INSS da empresa',auxiliar:true,base,inss,taxa,leituraConfirmada:controle,
                    problemas,linhaOriginal:linha,cnpj,cnpjLido,fonte:cvFonte(d,pg),
                    vinculo:'Matrícula única na folha e nome compatível, com exercício e CNPJ conferidos'};
                incluir(reg);
            }
        }
        return {registros,avisos};
    }
    function cvComprovanteEletronicoBB(p,d,folhas,contexto) {
        const t=semAcento(p.texto||''),ocr=p.metodo==='ocr';
        if(!/\bSISBB\b/i.test(t)||!(ocr?/COMPROVANTE DE PAGAMENTO [ES]LETRONICO/i:/COMPROVANTE DE PAGAMENTO ELETRONICO/i).test(t)
            ||!/EVENTO\s*:\s*PAGAMENTO DE 13(?:[º°o])?\s*SALARIO/i.test(t))return null;
        const antes=t.split(/FAVORECIDO\s*:/i)[0],parte=t.split(/FAVORECIDO\s*:/i)[1]||'';
        const pagador=cvCnpjDocumento(antes.match(/CNPJ\s*[:;]\s*([\d.,/-]+)/i)?.[1]);
        if(!pagador||pagador!==contexto.cnpj)return null;
        const cpf=cvCpf(parte.match(/\bCPF\s*[:;]\s*(\d{3}\.\d{3}\.\d{3}-\d{2})/i)?.[1]);
        const nome=parte.split('\n')[0].trim(),candidatos=folhas.filter(f=>f.cpf===cpf
            &&[f.nome,f.nomePedido].filter(Boolean).some(n=>CVPrev.nome(n)===CVPrev.nome(nome)));
        if(!CVPrev.cpfValidoPrev(cpf)||candidatos.length!==1)return null;
        const valor=cvCent(t.match(/VALOR CREDITADO\s*\(R\s*\$\)\s*:\s*((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})/i)?.[1]);
        const data=cvData(t.match(/DATA D[EO] PAGAMENTO\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
        const autenticacao=t.match(ocr?/AUTENT[IZ1]CACAO SISB[B38]\s*:\s*([A-Z0-9.]{12,})/i
            :/AUTENTICACAO SISBB\s*:\s*([A-Z0-9.]{12,})/i)?.[1]||'';
        const cancelado=/cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]|agendad[oa]|agendamento/i.test(t);
        if(valor==null)return null;
        const f=candidatos[0];
        return {cpf,nome:f.nome,nomeBancarioOriginal:nome,valor,data,banco:'001',
            agencia:parte.match(/AGENCIA\s*:\s*(\d{3,5})/i)?.[1]||'',
            conta:(parte.match(/CONTA\s*:\s*([\d.]+)-/i)?.[1]||'').replace(/\D/g,''),
            efetivado:!!data&&!!autenticacao&&!cancelado,suspeitaOcr:false,prioridade:5,fonte:cvFonte(d,p),autenticacaoLida:autenticacao,
            vinculo:'CPF e nome completos, CNPJ do pagador, data, valor creditado e autenticação SISBB',
            criterioData:'Data de pagamento do comprovante eletrônico; a data de emissão do cabeçalho não é usada.',
            observacao:cancelado?'Situação bancária exige revisão.':'Comprovante eletrônico individual do Banco do Brasil.'};
    }
    function cvDadosInssEmpresa(r) {
        return r.linhas.filter(l=>l.relatorioInssEmpresa).map(l=>{
            const a=l.relatorioInssEmpresa;
            return {cpf:cvFmtCpf(l.cpf),nome:l.nome,matricula:a.matricula,baseFolha:l.folha?.baseInssCalculada??null,
                base:a.base,descontoFolha:l.folha?.inss??null,desconto:a.inss,
                situacao:!a.leituraConfirmada||a.conflito?'Revisar leitura':cvSit(l.inssEmpresaOk),
                fonte:cvFonteTxt(a.fonte),obs:[a.vinculo,...a.problemas].join('; '),linhaOriginal:a.linhaOriginal};
        });
    }
    function cvSituacaoInss(l,parcela) {
        if(parcela==='1ª parcela')return 'Não se aplica à 1ª parcela';
        if(l.esocial||!l.relatorioInssEmpresa)return cvSit(l.inssOk);
        return l.inssEmpresaOk===true?'Relatório confere; S-5001 ausente':l.inssEmpresaOk===false
            ?'Relatório diverge; S-5001 ausente':'Revisar leitura do relatório; S-5001 ausente';
    }
    function cvHTMLInssEmpresa(r) {
        const dados=cvDadosInssEmpresa(r);if(!dados.length)return '';
        const cel=v=>'<td class="cv-dinheiro">'+(v==null?'—':cvRs(v))+'</td>';
        return '<h4>Relatório de INSS da empresa — conferência auxiliar</h4>'
            +'<p class="cv-ajuda">O relatório da folha da empresa foi associado por matrícula e nome. As páginas mensais foram separadas do cálculo anual. A localização e a conferência do S-5001 permanecem nos campos próprios acima.</p>'
            +'<div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Trabalhador</th><th>Matrícula</th><th>Base folha</th><th>Base relatório</th><th>INSS folha</th><th>INSS relatório</th><th>Confronto</th><th>Fonte / leitura</th></tr></thead><tbody>'
            +dados.map(a=>'<tr><td>'+esc(a.nome)+'<small>'+esc(a.cpf)+'</small></td><td>'+esc(a.matricula)+'</td>'
                +cel(a.baseFolha)+cel(a.base)+cel(a.descontoFolha)+cel(a.desconto)
                +'<td>'+esc(a.situacao)+'</td><td>'+esc(a.fonte)+'<small>'+esc(a.obs)+'</small></td></tr>').join('')
            +'</tbody></table></div>';
    }

    function cvS5001(d, contexto) {
        const texto = d.texto || '', registros = new Map(), avisos = [];
        if(d.paginas?.length&&d.paginas.every(p=>p.metodo==='texto_pdf'&&/Evento:\s*S-5001 Contribui[cç][õo]es Sociais/i.test(p.texto||'')
            &&/13[º°o]\s*SAL[AÁ]RIO/i.test(p.texto||'')&&!/\bCPF\b|(?:Empregado|Colaborador|Trabalhador|Nome)\s*:\s*[A-ZÀ-Ú]/i.test(p.texto||''))){
            avisos.push(`S-5001 ${d.doc.numero}: ${d.paginas.length} página(s) com valores do 13º, mas sem nome ou CPF do empregado. A emissão do relatório e os valores não permitem identificar individualmente o trabalhador; não houve associação por valor ou ordem das páginas.`);
            return {registros,avisos,semIdentificacaoIndividual:true};
        }
        // v0.7.10: consulta do totalizador no portal do eSocial: CPF e nome no resultado da pesquisa e, no 13º salário, o tipo 11
        // (base de cálculo) e o tipo 21 (valor descontado). O texto do portal vem com letras separadas ("V alor"), por isso a leitura é tolerante.
        if (!d.abas?.length && /Consulta\s*T\s*otalizador\s+da\s+Contribui[cç][ãa]o\s+Previdenci[áa]ria/i.test(texto)) {
            for (const bloco of texto.split(/(?=Consulta\s*T\s*otalizador\s+da\s+Contribui[cç][ãa]o)/i).slice(1)) {
                const id = bloco.match(/CPF\s*:\s*Nome\s*:\s*\n?\s*(20\d{2})\s+\d+\s+(\d{3}\.\d{3}\.\d{3}-\d{2})/i);
                if (!id || +id[1] !== contexto.ano) continue;
                const cpf = cvCpf(id[2]), plano = bloco.replace(/\b([A-Za-zÀ-ú])\s(?=[a-zà-ú])/g, '$1');
                const base = cvCent(plano.match(/13[º°o]\s*Sal[áa]rio\s+11\s*-[^\n]*?(\d{1,3}(?:\.\d{3})*,\d{2})\s*$/im)?.[1]);
                const inss = cvCent(plano.match(/13[º°o]\s*Sal[áa]rio\s+21\s*-[^\n]*?(\d{1,3}(?:\.\d{3})*,\d{2})\s*$/im)?.[1]);
                if (!cpf || (base == null && inss == null)) continue;
                const pagina = d.paginas.find(pg => pg.texto?.includes(id[2])) || d.paginas[0];
                if (registros.has(cpf)) { registros.get(cpf).conflito = true; continue; }
                registros.set(cpf, { cpf, anual: true, ano: +id[1], matricula: '', base, inss, fonte: cvFonte(d, pagina), fonteBase: cvFonte(d, pagina) });
            }
            if (registros.size) return { registros, avisos };
        }
        // v0.7.9: relatório analítico do S-5001 emitido pelo sistema de folha ("13º salário / Anual - 2025 - Analítico"):
        // CPF e nome na linha do trabalhador e os valores por tipo do eSocial (11* base, 21* desconto) na mesma linha ou nas seguintes.
        const anoAnalitico = texto.match(/[S8$5]\s*-\s*5001\s*-\s*Informa[cç][õo]es das contribui[cç][õo]es sociais por trabalhador[\s\S]{0,200}?13\s*[º°o]?\s*sal[aá]rio\s*\/\s*Anual\s*-\s*(20\d{2})/i)?.[1];
        if (!d.abas?.length && anoAnalitico && +anoAnalitico === contexto.ano) {
            let atual=null;
            for (const p of d.paginas) {
                const nativa=p.numerosFontePdf?.versao==='cv-numeros-fonte-v1'?p.numerosFontePdf:null;
                for (const l of String(nativa?.texto||p.texto||'').split('\n')) {
                    if (/REMUNERA[CÇ][ÕO]ES\s+POR\s+PER[ÍI]ODO/i.test(l)){atual=null;break;}
                    const m=l.match(/\d{3}[.,]\s*\d{3}[.,]\s*\d{3}\s*-\s*\d{2}/);
                    if(m){
                        // A seção "remunerações por período" repete os CPFs com 01/AAAA após a identificação.
                        // Esses valores mensais não substituem o total anual, mesmo se o OCR perdeu o título.
                        const depois=l.slice(m.index+m[0].length);
                        if(/^[^\d]{0,4}(?:0[1-9]|1[0-2])[^\d](?:19|20)\d{2}(?!\d)/.test(depois)){atual=null;continue;}
                        const c=cvCpf(m[0]);atual=CVPrev.cpfValidoPrev(c)?c:null;
                    }
                    if (!atual) continue;
                    const valores=nativa?/(11|21)\*\s+(\d[\d.]*,\d{2})(?=\s|$)/g:/(?:^|\s)(11|21)\s*[*º°o]?\s+(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d{4,8})(?=\s|$)/g;
                    for (const v of l.matchAll(valores)) {
                        const fonte=cvFonte(d,p,nativa?{metodo:'texto_pdf_numeros_validados',criterioLeitura:nativa.criterio}:{});
                        const reg = registros.get(atual) || { cpf: atual, anual: true, ano: +anoAnalitico, matricula: '', base: null, inss: null, fonte, fonteBase:fonte };
                        const bruto = v[2], campo = v[1] === '11' ? 'base' : 'inss';
                        const valor = /[.,]\d{2}$/.test(bruto) ? cvCent(bruto.replace(/[.,](?=\d{3}(?:[.,]|$))/g, '').replace('.', ',')) : Number(bruto);
                        if (reg[campo] != null && reg[campo] !== valor) reg.conflito = true; else {reg[campo] = valor;if(campo==='base')reg.fonteBase=fonte;else reg.fonteInss=fonte;}
                        registros.set(atual, reg);
                    }
                }
            }
            if (registros.size) return { registros, avisos };
        }
        if (d.abas?.length) {
            for (const a of d.abas) {
                const ih = a.dados.findIndex(row => row.some(x => /^cpf$/i.test(limparTexto(x)))); if (ih < 0) continue;
                const h = a.dados[ih].map(normalizar), ix = re => h.findIndex(x => re.test(x));
                const icpf = ix(/^cpf$/), ip = ix(/periodo.*apuracao/), iano = ix(/^competencia$/), ib = ix(/^11-|^base.*previdencia/), ii = ix(/^21-|^valor.*descontado/), im = ix(/^funcionario$/);
                for (let n = ih + 1; n < a.dados.length; n++) {
                    const row = a.dados[n], cpf = cvCpf(row[icpf]); if (!cpf) continue;
                    const ano = String(row[iano] || '').match(/20\d{2}/)?.[0];
                    if (ip < 0 || !/anual/i.test(String(row[ip])) || Number(ano) !== contexto.ano) continue;
                    if (registros.has(cpf)) { registros.get(cpf).conflito = true; continue; }
                    registros.set(cpf, { cpf, anual: true, ano: +ano, matricula: String(row[im] || ''), base: ib >= 0 ? cvCent(row[ib]) : null,
                        inss: ii >= 0 ? cvCent(row[ii]) : null, fonte: cvCelFonte(d, a, n, icpf), fonteBase: cvCelFonte(d, a, n, Math.max(0, ib)) });
                }
            }
            return { registros, avisos };
        }
        const ident = [];
        for (const p of d.paginas) for (const l of p.texto.split('\n')) {
            const m = l.match(/(20\d{2})\s+\d\s+\d+\s+(\S+)\s+(.+?)\s+(\d{3}\.\d{3}\.\d{3}-\d{2})\s+2-Anual/i);
            if (!m || +m[1] !== contexto.ano) continue;
            const inscricao = l.match(/20\d{2}\s+\d\s+(\d+)\s+/)?.[1]||'', raiz = inscricao.length<=8?inscricao.padStart(8,'0'):inscricao.slice(0,8);
            if(contexto.cnpj&&raiz!==contexto.cnpj.slice(0,8)){avisos.push('S-5001 '+d.doc.numero+': inscrição do empregador diferente do pedido; não aplicado.');continue;}
            ident.push({ cpf: cvCpf(m[4]), nome: m[3], matricula: m[2], raizEmpregador:raiz, anual: true, ano: +m[1], base: null, inss: null, fonte: cvFonte(d, p) });
        }
        if (ident.length) {
            // Exportação APPA em páginas horizontais: cada bloco conserva a mesma ordem das linhas.
            // Só associa colunas quando contagens E totais de controle fecham; nunca por semelhança de valores.
            const base = [], desconto = []; let sec = '';
            for (const p of d.paginas) {
                if (/11-Base de c[aá]lculo/i.test(p.texto) && /1-13[º°]/i.test(p.texto)) sec = 'base';
                if (/21-Valor total descontado/i.test(p.texto)) sec = 'inss';
                for (const l of p.texto.split('\n')) {
                    if (sec === 'base') { const m = l.match(new RegExp('^\\s*(' + cvNum + ')\\s+(' + cvNum + ')\\s*$')); if (m) base.push({ valor: cvCent(m[1]), extra: cvCent(m[2]), fonte: cvFonte(d, p) }); }
                    if (sec === 'inss') { const m = l.match(new RegExp('^\\s*(' + cvNum + ')\\s+(' + cvNum + ')\\s+\\d{2}/\\d{2}/\\d{4}')); if (m) desconto.push({ valor: cvCent(m[1]), fonte: cvFonte(d, p) }); }
                }
            }
            const total = base.length === ident.length + 1 ? base.pop() : null;
            const baseOk = base.length === ident.length && total && base.reduce((s, x) => s + x.valor, 0) === total.valor && base.every(x => x.extra === 0);
            const totaisInss = [...texto.matchAll(new RegExp('^\\s*(' + cvNum + ')\\s*$', 'gm'))].map(m => cvCent(m[1]));
            const inssOk = desconto.length === ident.length && totaisInss.includes(desconto.reduce((s, x) => s + x.valor, 0));
            ident.forEach((r, i) => {
                if (baseOk) { r.base = base[i].valor; r.fonteBase = base[i].fonte; r.vinculoBase = 'Colunas paginadas: contagem e total de controle conferidos'; }
                if (inssOk) { r.inss = desconto[i].valor; r.fonteInss = desconto[i].fonte; }
                if (registros.has(r.cpf)) registros.get(r.cpf).conflito = true; else registros.set(r.cpf, r);
            });
            if (!baseOk || !inssOk) avisos.push(`S-5001 ${d.doc.numero}: ${ident.length} identidades, ${base.length} bases e ${desconto.length} descontos; colunas sem fechamento não foram atribuídas.`);
        } else {
            // Outros layouts: só aceita valores anuais explicitamente identificados.
            const pgs = cvPaginas([d]); let lido;
            try { lido = CVPrev.lerS5001(pgs); } catch (e) { avisos.push(e.message); }
            const anual = /(?:2-Anual|Per[ií]odo de Apura[cç][aã]o\s*:?\s*20\d{2}\b)/i.test(texto);
            const anoOk = cvAnos(d).includes(String(contexto.ano)) || new RegExp('Apura[cç][aã]o\\s*:?\\s*' + contexto.ano + '\\b').test(texto);
            if (anual && anoOk && lido) for (const [cpf, r] of lido.trabalhadores) registros.set(cpf, { cpf, nome: r.nome, anual: true, ano: contexto.ano,
                base: r.b11x > 0 ? r.b11x : r._semBase ? null : r.b11, inss: r.d21x > 0 ? r.d21x : r._semDesconto ? null : r.d21, fonte: cvFonteDeTexto(d, cvFmtCpf(cpf)) });
        }
        return { registros, avisos };
    }
    function cvCustos(d, contexto) {
        if(d.custosExtraidos)return cvCompatibilizarCustos({...d.custosExtraidos,memoria:true},contexto);
        const met = { contrato: '', cnpj: '', vigenciaInicio: '', vigenciaFim: '', periodos:[] }, registros = [];
        met.contrato=cvCampoRotulo(d,/^contrato(?: (?:n|numero))?$/,v=>{const m=String(v||'').trim().match(/^[A-Z0-9][A-Z0-9./-]{4,24}$/i);return m?m[0]:'';});
        met.cnpj=cvCampoRotulo(d,/^cnpj(?: da (?:contratada|empresa))?$/,v=>cvCnpjDocumento(cvDig(v).padStart(14,'0')));
        const pedidos=cvTabelaAba(d,'Cadastro Pedidos','Planilha');
        if(pedidos){
            const ic=pedidos.cab.findIndex(x=>x==='vigencia de aplicacao'),ib=pedidos.cab.findIndex(x=>x==='data vigencia');
            for(let i=pedidos.inicio;i<pedidos.aba.dados.length;i++){
                const row=pedidos.aba.dados[i],j=ic>=0&&row[ic]?ic:ib,valor=j>=0?String(row[j]||''):'';
                const periodo=cvPeriodoCustos(valor,cvCelFonte(d,pedidos.aba,i,j));if(periodo)met.periodos.push(periodo);else if(limparTexto(valor).length>8&&!/^vig[eê]ncia/i.test(limparTexto(valor)))(met.vigenciasSemData||=[]).push(limparTexto(valor));
            }
            if(met.periodos.length){met.vigenciaInicio=met.periodos[0].inicio;met.vigenciaFim=met.periodos[0].fim;}
        }
        const tab = cvTabelaAba(d, 'Módulo1', 'Posto de Trabalho') || cvTabelaAba(d, 'Módulo 01', 'Posto de Trabalho');
        if (tab) {
            const h = tab.cab, ix = re => h.findIndex(x => re.test(x));
            const cols = { municipio: ix(/^municipio$/), posto: ix(/^posto de trabalho$/), base: ix(/^salario base cct$/), total: ix(/^total da remuneracao$/) };
            for (let i = tab.inicio; i < tab.aba.dados.length; i++) {
                const row = tab.aba.dados[i]; if (!row[cols.posto] || !row[cols.municipio] || typeof row[cols.total] !== 'number') continue;
                registros.push({ posto: String(row[cols.posto]), municipio: String(row[cols.municipio]), base: cvCent(row[cols.base]), total: cvCent(row[cols.total]),
                    fonte: cvCelFonte(d, tab.aba, i, cols.total) });
            }
        }
        const resumo = cvTabelaAba(d, 'Resumo CCT', 'Posto de Trabalho');
        if (resumo) {
            const h = resumo.cab, ic = h.findIndex(x => x === 'municipio'), ip = h.findIndex(x => x === 'posto de trabalho'), ir = h.findIndex(x => /registro cct/.test(x)), ib = h.findIndex(x => x === 'data base');
            for (let i = resumo.inicio; i < resumo.aba.dados.length; i++) {
                const row = resumo.aba.dados[i], r = registros.find(r => normalizar(r.posto) === normalizar(row[ip]) && normalizar(r.municipio) === normalizar(row[ic]));
                if (r) { r.cct = String(row[ir] || ''); r.dataBase = cvData(row[ib]); }
            }
        }
        // A vigência de TA nunca é deduzida do nome do arquivo.
        return cvCompatibilizarCustos({...met,registros,fonte:cvFonte(d,null),leituraLimitada:(d.leituraPlanilha?.avisos||[]).some(x=>/fora do limite/.test(x))},contexto);
    }

    function cvUmaEdicao(a,b) {
        if(Math.abs(a.length-b.length)>1)return false;
        let i=0,j=0,n=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++n>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
        return n+(i<a.length||j<b.length?1:0)<=1;
    }
    /* v0.7.6: comprovante individual do Banco do Brasil digitalizado ("PAG SALARIO C/CTA"), com rótulos lidos com
     * erro de OCR ("FAG SALARIO", "BENZFICIARIO", "CEF/CNEJ", "DATA DO FAGAMENTO"). A ligação é por CPF lido inteiro
     * ou por nome e CPF com poucos erros, sempre com um único candidato. Valor e data só contam se legíveis: valor com
     * dígito trocado fica pendente de releitura (sem virar divergência) e data impossível ("28/21/2025") só é corrigida
     * quando existe uma única data válida trocando um dígito. */
    function cvComprovanteBB(p, d, pessoas) {
        const t = p.texto || '';
        if (!/[PF]AG\s+SAL[AÁ]RIO\s+C\s*\/\s*CTA/i.test(t)) return null;
        const linhas = t.split('\n'), rotuloBeneficiario=l=>/BEN\S{0,2}FIC\S{0,2}[AÁ]RI/i.test(l)
            || /^[^:;]{1,24}[:;]/.test(l)&&/^R?BEN/.test(semAcento(l).trim().toUpperCase())&&cvDistEdicao(semAcento(l.split(/[:;]/)[0]).trim().toUpperCase().replace(/^R(?=BEN)/,''),'BENEFICIARIO')<=4;
        const i = linhas.findIndex(rotuloBeneficiario);
        if (i < 0) return null;
        const nome = limparTexto((/[:;]/.test(linhas[i])?linhas[i].split(/[:;]/).slice(1).join(' '):linhas[i].replace(/^.*?BEN\S{0,2}FIC\S{0,2}[AÁ]RI\S{0,2}\s*/i, '')).replace(/[^A-Za-zÀ-ÿ ]/g, ' '));
        const resto = linhas.slice(i + 1).join('\n');
        const cpfTexto = resto.match(/C\S{1,2}\s*\/\s*C\S{1,3}\s*[:;]?\s*([0-9OoLlIi|/.,'’ -]{11,24})/)?.[1] || '';
        const cpfDig = cpfTexto.replace(/[LlIi|]/g, '1').replace(/[Oo]/g, '0').replace(/\//g, '7').replace(/\D/g, '');
        const agencia = resto.match(/AG[EÊ]NCIA\s*[:;]?\s*(\d{3,5})/i)?.[1] || '';
        const conta = (resto.match(/CONTA\s*[:;]?\s*([\d.,]+)/i)?.[1] || '').replace(/\D/g, '');
        const dataLida = t.match(/DATA\s+DO\s+[PF]AGAM[EZ]NTO\s*[:;]?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
        const valorOriginal = cvCent(t.match(new RegExp('\\bVALOR\\s*[:;]?\\s*(' + cvNum + ')(?!\\d)', 'i'))?.[1]);
        if (!nome || valorOriginal == null) return null;
        const chave = s => CVPrev.nome(s).replace(/\s/g, ''), n = chave(nome);
        let pessoa = null, vinculo = '';
        const porCpf = cpfDig.length === 11 && CVPrev.cpfValidoPrev(cpfDig) ? pessoas.filter(f => f.cpf === cpfDig) : [];
        if (porCpf.length === 1) { pessoa = porCpf[0]; vinculo = 'CPF completo válido no comprovante'; }
        else {
            const cpfParecido = f => !!f.cpf && (cpfDig.length === 11 ? !!cvTrocasDigitos(cpfDig, f.cpf, 2) : Math.abs(cpfDig.length - 11) === 1 && cvUmaEdicao(cpfDig, f.cpf));
            const cands = pessoas.filter(f => f.cpf).map(f => ({ f, dn: Math.min(...[f.nome, f.nomePedido].filter(Boolean).map(x => cvDistEdicao(n, chave(x)))), dc: cpfParecido(f) }))
                .filter(x => x.dn === 0 || (x.dn <= 1 && n.length >= 15) || (x.dn <= 2 && x.dc && n.length >= 12));
            const exatos = cands.filter(x => x.dn === 0), escolhido = cands.length === 1 ? cands[0] : exatos.length === 1 ? exatos[0] : null;
            if (escolhido) { pessoa = escolhido.f; vinculo = escolhido.dn === 0 ? 'Nome completo único' : escolhido.dc ? 'Nome e CPF com poucas letras e dígitos trocados pelo OCR' : 'Uma diferença de OCR no nome completo'; }
        }
        if (!pessoa) return null;
        let data = cvData(dataLida), dataInferida = false;
        if (!data && /^\d{2}\/\d{2}\/\d{4}$/.test(dataLida)) {
            const possiveis = new Set();
            for (const k of [0, 1, 3, 4]) for (const par of CV_TROCAS_OCR) {
                if (dataLida[k] !== par[0]) continue;
                const iso = cvData(dataLida.slice(0, k) + par[1] + dataLida.slice(k + 1));
                if (iso) possiveis.add(iso);
            }
            if (possiveis.size === 1) { data = [...possiveis][0]; dataInferida = true; }
        }
        const valor = cvValorRevisaoOcr(p, pessoa.cpf, 'pagamento', 'valor', valorOriginal);
        const esperados = cvValoresEsperados(pessoa, data);
        const compativel = esperados.includes(valor) ? null : esperados.find(e => cvTrocasValor(valor, e, 3)) ?? null;
        const autenticado = /AUT\S{0,2}NTICA\S{0,2}\S?O\s*[:;]?\s*[A-Z0-9][A-Z0-9., ]{10,}/i.test(semAcento(t));
        const cancelado = /cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]|agendad[oa]|agendamento/i.test(t);
        const dataBr = iso => String(iso || '').split('-').reverse().join('/');
        return { cpf: pessoa.cpf, nome: pessoa.nomePedido || pessoa.nome, nomeBancarioOriginal: nome, valor, data, agencia, conta, banco: '001',
            efetivado: !!data && !cancelado && autenticado && /COMPROVANTE/i.test(t),
            ...(compativel != null ? { valorIlegivel: true, valorCompativel: compativel } : {}),
            ...(dataInferida ? { dataLida, dataInferida: true } : {}),
            ...(valor !== valorOriginal ? { valorAntesRevisaoOcr: valorOriginal, revisaoOcr: 'Valor confirmado por duas releituras da imagem; texto original no diagnóstico.' } : {}),
            suspeitaOcr: false, prioridade: 4, fonte: cvFonte(d, p), vinculo,
            criterioData: dataInferida ? `Data lida ${dataLida}; a única data válida trocando um dígito é ${dataBr(data)}.` : 'Data expressa da transferência/pagamento, sem usar a data de impressão.',
            observacao: cancelado ? 'Comprovante com indicação de agendamento/cancelamento; efetivação não confirmada.'
                : `Comprovante individual do Banco do Brasil digitalizado; identificação: ${vinculo.toLowerCase()}.${compativel != null ? ` Valor ilegível na imagem (lido R$ ${cvRs(valorOriginal)}); vai para a releitura dirigida.` : ''}` };
    }
    function cvVinculoPagamento(nome,matricula,valor,folhas,pagina,opcoes={}) {
        const norm=s=>CVPrev.nome(s).replace(/\s/g,''),n=norm(nome),nomes=f=>cvUnique([f.nome,f.nomePedido].filter(Boolean).map(norm));
        let pessoas=folhas.filter(f=>!matricula||f.matricula.replace(/^0+/,'')===matricula.replace(/^0+/,''));
        const exatas=pessoas.filter(f=>nomes(f).includes(n));if(exatas.length===1)return {pessoa:exatas[0],tipo:matricula?'Matrícula e nome completo':'Nome completo único'};
        if(exatas.length>1)return null;
        const todas=pessoas;
        let tipo='';
        const prefixos=n.length>=20&&String(nome).trim().length>=25?pessoas.filter(f=>nomes(f).some(k=>k.startsWith(n))):[];
        if(prefixos.length){pessoas=prefixos;tipo='Nome truncado, prefixo único';}
        else {
            const palavras=String(nome).trim().split(/\s+/),completo=n.length>=16&&palavras.length>=3;
            pessoas=n.length>=20||completo?pessoas.filter(f=>nomes(f).some(k=>cvUmaEdicao(n,k))):[];tipo='Uma diferença de OCR no nome completo';
        }
        const confirmado=f=>cvValorRevisaoOcr(pagina,f.cpf,'pagamento','valor',valor);
        // v0.7.6: o valor esperado é o líquido da parcela paga naquela data (novembro = 1ª parcela), impresso ou
        // recomposto de uma folha que fecha. Sem data, vale qualquer das parcelas.
        const esperados=f=>{const v=cvValoresEsperados(f,opcoes.data),soma=opcoes.integral?cvLiquidoIntegral(f):null;if(soma!=null&&!v.includes(soma))v.push(soma);return v.length?v:f.liquido!=null?[f.liquido]:[];};
        // Nome aproximado exige candidato único ANTES de conferir o valor; valor não escolhe entre homônimos.
        if(pessoas.length===1){
            const f=pessoas[0],ok=esperados(f);if(!ok.length)return null;
            const igual=ok.includes(confirmado(f));
            return {pessoa:f,tipo:tipo+(igual?' + líquido da folha coincidente':' — candidato para releitura, valor não confirmado'),suspeitaOcr:!igual};
        }
        // v0.7.6: nome cortado pelo banco comum a mais de um trabalhador, com nomes completos diferentes
        // (não são homônimos): desempata só quando o valor é igual ao líquido de um único deles.
        if(prefixos.length>1){
            const iguais=prefixos.filter(f=>esperados(f).includes(confirmado(f)));
            if(new Set(prefixos.map(f=>norm(f.nome))).size===prefixos.length&&iguais.length===1)
                return {pessoa:iguais[0],tipo:`Nome truncado comum a ${prefixos.length} trabalhadores; desempate pelo líquido da folha coincidente`};
            return null;
        }
        if(!opcoes.tolerante)return null;
        // v0.7.6: o banco corta e abrevia nomes ("MARIA IZIDORA MACHADO DOS SA", "BRUNA AP DOMINGUES S PARRAGA",
        // "LUIZA M G DA SILVA"). Só liga com o valor igual ao líquido esperado e um único candidato.
        const cortado=n.length>=18?todas.filter(f=>nomes(f).some(k=>k.length>n.length&&[n.length-1,n.length,n.length+1].some(L=>cvUmaEdicao(n,k.slice(0,L))))):[];
        const melhorNome=f=>[f.nomePedido,f.nome].filter(Boolean).map(x=>cvNomeBancoCompativel(nome,x)).filter(Boolean).sort((a,b)=>Number(b.completo)-Number(a.completo))[0]||null;
        const abreviado=todas.map(f=>({f,c:melhorNome(f)})).filter(x=>x.c&&!cortado.includes(x.f));
        const cands=[...cortado.map(f=>({f,c:null,tipo:'Nome cortado pelo banco, com até uma letra diferente'})),
            ...abreviado.map(x=>({f:x.f,c:x.c,tipo:x.c.completo?'Nome abreviado pelo banco':'Nome no banco com sobrenome diferente do pedido'}))]
            .filter(x=>esperados(x.f).includes(confirmado(x.f)));
        if(cands.length!==1)return null;
        const x=cands[0];
        return {pessoa:x.f,tipo:x.tipo+' + líquido da folha coincidente',nomeDivergente:x.c&&!x.c.completo?{faltando:x.c.faltando,extras:x.c.extras}:null};
    }
    function cvRelatorioPagamentoNsu(p,d,pessoas,contexto) {
        const texto=String(p.texto||''),t=texto.replace(/Pag\s+amento/gi,'Pagamento');
        if(!/Relat[oó]rio de Pagamento/i.test(t)||!/\bNSU\s*:\s*[1-9]\d{3,}/i.test(t)||!/Situa[cç][aã]o\s+CPF\s+Nome\s+N[°ºo]?\s*Autentica[cç][aã]o\s+Valor/i.test(t))return [];
        const cab=t.split(/Situa[cç][aã]o\s+CPF/i)[0],cnpj=cvCnpjDocumento(cab.match(/CNPJ\s*:\s*([\d./-]+)/i)?.[1]||'');
        if(!contexto.cnpj||cnpj!==contexto.cnpj||!/Tipo de Pagamento\s*:\s*Sal[aá]rio/i.test(cab))return [];
        const data=cvData(cab.match(/Data do Pagamento\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
        const status=cab.match(/Status do Pagamento\s*:\s*([^\n]+)/i)?.[1]?.trim()||'';
        const total=cvCent(cab.match(new RegExp('(?:^|\\n)\\s*Valor\\s*:\\s*R\\$\\s*('+cvNum+')(?![\\d.,])','i'))?.[1]);
        const rx=new RegExp('^\\s*([A-Za-zÀ-ú]+)\\s+(\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2})\\s+([A-ZÀ-Ú][A-ZÀ-Ú .\x27-]+?)\\s+(\\d{12,25})\\s+R\\$\\s*('+cvNum+')(?![\\d.,])\\s*$','i');
        const linhas=t.split('\n').map(l=>l.match(rx)).filter(Boolean);
        const quantidade=(t.match(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g)||[]).length;
        if(!data||!linhas.length||linhas.length!==quantidade||total==null||linhas.reduce((s,m)=>s+cvCent(m[5]),0)!==total)return [];
        if(new Set(linhas.map(m=>cvDig(m[2]))).size!==linhas.length)return [];
        const paga=/^Paga$/i.test(status)&&!/agendad|cancelad|estornad|n[aã]o efetuad/i.test(cab),norm=s=>CVPrev.nome(s).replace(/\s/g,'');
        const registros=[];
        for(const m of linhas){
            const cpf=cvDig(m[2]),nome=m[3].trim(),valor=cvCent(m[5]);if(!CVPrev.cpfValidoPrev(cpf)||/^0+$/.test(m[4]))continue;
            const candidatos=pessoas.filter(f=>f.cpf===cpf);if(candidatos.length!==1)continue;const f=candidatos[0],n=norm(nome);
            const compativel=[f.nomePedido,f.nome].filter(Boolean).some(s=>norm(s)===n||n.length>=20&&norm(s).startsWith(n));if(!compativel)continue;
            registros.push({cpf,nome:f.nome,nomeBancarioOriginal:nome,valor,data,efetivado:paga&&/^Paga$/i.test(m[1]),suspeitaOcr:false,prioridade:4,
                fonte:cvFonte(d,p),vinculo:'CPF completo válido e nome completo ou prefixo compatível',autenticacao:m[4],nsu:cab.match(/NSU\s*:\s*(\d+)/i)?.[1],
                criterioData:'Data do Pagamento expressa no relatório por NSU, com status Paga e autenticação individual.',
                observacao:'Relatório bancário por NSU: CNPJ do pagador, CPF, nome, autenticação e soma das linhas iguais ao total. A emissão não foi usada como data do pagamento.'});
        }
        return registros;
    }
    function cvRetornoBbCreditoEfetuado(p,d,pessoas,contexto) {
        const t=p.texto||'';
        if(!/Retorno de PROCESSAMENTO n[uú]mero\s*:/i.test(t)||!/Ocorr[eê]ncia\s*:\s*Pago,\s*pagamentos para/i.test(t)||!cvIdentificarPagador({...d,paginas:[p]},contexto).identificado)return [];
        const dataLimite=cvData(t.match(/Retorno de PROCESSAMENTO[^\n]*\s(\d{2}\/\d{2}\/\d{4})\s*$/im)?.[1]);
        const dataReferencia=cvData(t.match(/pagamentos para\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
        const rx=new RegExp('^\\s*(\\d{3})\\s+(\\d{3,5})\\s*-\\s*\\w\\s+([\\d.]+)\\s*-\\s*\\w\\s+([A-ZÀ-Ú][A-ZÀ-Ú .\x27-]+?)\\s+('+cvNum+')\\s+([A-Z0-9.]{16,})\\s*$','i');
        const linhas=t.split('\n'),registros=[];
        for(let i=0;i<linhas.length;i++){
            const m=linhas[i].match(rx);if(!m||!/^[A-Z0-9]{16,}$/i.test(m[6].replace(/\./g,'')))continue;
            const seguinte=linhas.slice(i+1).find(l=>l.trim())||'';
            if(!/^\s*\d{6,25}\s+Cr[ée]dito efetuado\s*$/i.test(seguinte)||/cancelad|estornad|n[aã]o efetuad|agendad/i.test(t))continue;
            const valor=cvCent(m[5]),v=cvVinculoPagamento(m[4].trim(),'',valor,pessoas,p,{data:dataReferencia});if(!v)continue;
            registros.push({cpf:v.pessoa.cpf,nome:v.pessoa.nome,nomeBancarioOriginal:m[4].trim(),valor,data:'',dataReferencia,dataMaximaComprovada:dataLimite,
                banco:m[1],agencia:m[2],conta:m[3].replace(/\D/g,''),autenticacao:m[6],efetivado:true,suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,
                criterioData:'Crédito efetuado comprovado no retorno do banco; a emissão é limite superior da efetivação. A programação não foi tratada como data exata.',
                observacao:'Retorno BB com ocorrência Pago, autenticação individual e mensagem Crédito efetuado.'});
        }
        return registros;
    }
    function cvPagamentoEmpregado(d,folhas,contexto={}) {
        const registros=[],unicos=[...new Map(folhas.map(f=>[f.cpf,f])).values()],tratadas=new Set();
        for(const p of d.paginas){
            const credito=cvComprovanteEletronicoBB(p,d,unicos,contexto);
            if(credito){registros.push(credito);tratadas.add(p.numero);}
        }
        for(const p of d.paginas){
            const t=p.texto||'',itau=/Dados da conta creditada\s*:/i.test(t),bb=/PAG\s+SALARIO\s+C\/CTA/i.test(t);
            if(tratadas.has(p.numero)||!itau&&!bb)continue;
            const parte=itau?t.split(/Dados da conta creditada\s*:/i)[1]?.split(/Informa[cç][oõ]es fornecidas|Transfer[eê]ncia efetuada|Autentica[cç][aã]o/i)[0]||'':t;
            const nome=(parte.match(itau?/\bNome\s*:\s*([^\n]+)/i:/BENEFICI[AÁ]RIO\s*:\s*([^\n]+)/i)?.[1]||'').trim();
            const cpf=cvCpf(parte.match(/CPF\s*\/\s*CNPJ\s*:\s*(\d{3}[.,]\d{3}[.,]\d{3}-\d{2})/i)?.[1]);
            const valorOriginal=cvCent(parte.match(new RegExp('\\bVALOR\\s*:\\s*(?:R\\s*\\$\\s*)?('+cvNum+')(?!\\d)','i'))?.[1]);
            const data=cvData(t.match(itau?/Transfer[eê]ncia efetuada em\s*(\d{2}\/\d{2}\/\d{4})/i:/DATA DO PAGAMENTO\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            if(valorOriginal==null||!nome)continue;
            const porCpf=CVPrev.cpfValidoPrev(cpf)?unicos.filter(f=>f.cpf===cpf):[];
            const v=porCpf.length===1?{pessoa:porCpf[0],tipo:'CPF completo válido no comprovante'}:cpf&&CVPrev.cpfValidoPrev(cpf)?null:cvVinculoPagamento(nome,'',valorOriginal,unicos,p,{data,tolerante:itau});
            if(!v)continue;
            const f=v.pessoa,valor=cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal);
            const cancelado=/cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]|agendad[oa]|agendamento/i.test(t);
            const autenticacaoLida=t.match(/Autentica[cç][aã]o\s*:[ \t]*\n?[ \t]*([^\r\n]+)/i)?.[1]||'';
            // v0.7.27: o OCR pode inserir uma barra no código (ex.: 38/74C...). Só no Itaú,
            // em página OCR e com código longo; data e transferência efetuada continuam obrigatórias.
            const barraOcrItau=itau&&p.metodo==='ocr'&&/^[A-Z0-9.]+\/[A-Z0-9.]+$/i.test(autenticacaoLida.trim())&&autenticacaoLida.replace(/[^A-Z0-9]/gi,'').length>=16;
            const autenticado=/Autentica[cç][aã]o\s*:\s*[\s\n]*[A-Z0-9.]{8}/i.test(t)||/Autentica[cç][aã]o\s*:\s*[\s\n]*[A-Z0-9][A-Z0-9. ]{11,}/i.test(t)||barraOcrItau;
            const agencia=parte.match(/AG[EÊ]NCIA\s*:\s*(\d{3,5})/i)?.[1]||'',conta=parte.match(/CONTA(?: CORRENTE)?\s*:\s*([\d.]+)\s*-/i)?.[1]?.replace(/\D/g,'')||'';
            registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,valor,data,agencia,conta,banco:bb?'001':'341',
                efetivado:!!data&&!cancelado&&autenticado&&(itau?/Transfer[eê]ncia efetuada/i.test(t):/COMPROVANTE/i.test(t)),
                suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),
                criterioData:'Data expressa da transferência/pagamento, sem usar a data de impressão.',
                observacao:cancelado?'Comprovante com indicação de agendamento/cancelamento; efetivação não confirmada.':'Comprovante individual; identificação, valor, data e autenticação lidos no documento.'});tratadas.add(p.numero);
        }
        // v0.7.6: comprovante individual do BB digitalizado com rótulos lidos com erro; o leitor acima não o reconhecia.
        for(const p of d.paginas){
            if(tratadas.has(p.numero))continue;
            const r=cvComprovanteBB(p,d,unicos);
            if(r){registros.push(r);tratadas.add(p.numero);}
        }
        for(const p of d.paginas){
            if(tratadas.has(p.numero))continue;
            const novos=[...cvRelatorioPagamentoNsu(p,d,unicos,contexto),...cvRetornoBbCreditoEfetuado(p,d,unicos,contexto)];
            if(novos.length){registros.push(...novos);tratadas.add(p.numero);}
        }
        // Itaú Empresas: identificação do pagador separada da identificação de quem recebe.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Comprovante de transfer[eê]ncia/i.test(t)||!/Dados de quem est[aá] recebendo/i.test(t))continue;
            const origem=t.split(/Dados de quem est[aá] pagando/i)[1]?.split(/Dados de quem est[aá] recebendo/i)[0]||'';
            const destino=t.split(/Dados de quem est[aá] recebendo/i)[1]?.split(/Dados da transa[cç][aã]o/i)[0]||'';
            const pagador=cvDig(origem.match(/CPF ou CNPJ\s*:?\s*([\d./-]+)/i)?.[1]);
            if(!contexto.cnpj||pagador!==contexto.cnpj)continue;
            const nome=limparTexto(destino.match(/^\s*Nome\s*:?\s+([^\n]+)/im)?.[1]||'');
            const mascara=(destino.match(/CPF ou CNPJ\s*:?\s*([\d*Xx./-]+)/i)?.[1]||'').replace(/[./-]/g,'').toUpperCase();
            const candidatos=unicos.filter(f=>[f.nome,f.nomePedido].filter(Boolean).some(n=>CVPrev.nome(n)===CVPrev.nome(nome)));
            if(candidatos.length!==1)continue;const f=candidatos[0];
            if(mascara.length!==11||![...mascara].every((c,i)=>c==='*'||c==='X'||c===f.cpf[i]))continue;
            const valor=cvCent(t.match(new RegExp('\\bValor\\s*(?:R\\$)?\\s*('+cvNum+')(?!\\d)','i'))?.[1]);
            const data=cvData(t.match(/Data da transfer[eê]ncia\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            const dataEfetivacao=cvData(t.match(/Efetuada em\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            const autenticacao=t.match(/Autentica[cç][aã]o no comprovante\s*\n?\s*([A-F0-9]{16,128})\b/i)?.[1]||'';
            if(valor==null)continue;
            const cancelado=/cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]|agendad[oa]/i.test(t);
            registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,valor,data,banco:'341',agencia:'',conta:'',
                efetivado:!!data&&data===dataEfetivacao&&!!autenticacao&&!cancelado,suspeitaOcr:false,prioridade:4,fonte:cvFonte(d,p),
                vinculo:'Nome completo único, CPF mascarado compatível e CNPJ do pagador',
                criterioData:'Data da transferência igual à data da operação efetuada, com autenticação.',
                observacao:cancelado?'Comprovante com situação que exige revisão da efetivação.':'Itaú Empresas: pagador, destinatário, valor, data e autenticação lidos nas respectivas seções.'});
            tratadas.add(p.numero);
        }
        // v0.7.9: listagem de "arquivo de retorno" do banco (Caixa, Mêntore e outros) com nome, vencimento, valor e
        // situação por linha. Só vale a linha com "Crédito Efetivado"; o nome pode vir cortado pelo banco.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Arquivo de retorno/i.test(t)||!/Cr[ée]dito\s+Efetivado|PAGAMENTO\s+EFETUADO/i.test(t))continue;
            let achou=false;
            for(const linha of t.split('\n')){
                const m=linha.match(/^\s*([A-ZÀ-Ú][A-ZÀ-Ú .'-]{4,}?)\s+(?:\d{4,25}\s+){0,3}(\d{2}\/\d{2}\/\d{4})\s+(\d{1,3}(?:\.\d{3})*,\d{2})\s+(?:\S+\s+)?(?:\d{2}\s*-?\s*)?(?:Cr[ée]dito\s+Efetivado|PAGAMENTO\s+EFETUADO)/i);
                if(!m)continue;
                const valorOriginal=cvCent(m[3]),data=cvData(m[2]);
                const v=cvVinculoPagamento(m[1],'',valorOriginal,unicos,p,{data,tolerante:true});if(!v)continue;
                const f=v.pessoa;achou=true;
                registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:m[1].trim(),valor:cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal),data,agencia:'',conta:'',banco:'',
                    efetivado:true,suspeitaOcr:!!v.suspeitaOcr,prioridade:3,fonte:cvFonte(d,p),vinculo:v.tipo,...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),
                    criterioData:'Data do crédito no arquivo de retorno do banco, com situação "Crédito Efetivado".',
                    observacao:'Arquivo de retorno do banco com situação "Crédito Efetivado" para o trabalhador.'});
            }
            if(achou)tratadas.add(p.numero);
        }
        // v0.7.10: comprovante da CAIXA "Pagamento de Salários - Crédito em Conta Corrente" (SIACC), um por página.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Comprovante\s+Pagamento\s+de\s+Sal[áa]rios/i.test(t)||!/Nome\s+Destinat[áa]rio\s*:/i.test(t))continue;
            const nome=limparTexto(t.match(/Nome\s+Destinat[áa]rio\s*:\s*([^\n]+?)\s+N[úu]mero\s+Inscri[cç][ãa]o/i)?.[1]||t.match(/Nome\s+Destinat[áa]rio\s*:\s*([^\n]+)/i)?.[1]||'');
            const cpf=cvCpf(t.match(/DADOS DO FAVORECIDO[\s\S]{0,300}?N[úu]mero\s+Inscri[cç][ãa]o\s*:\s*(\d{3}\.?\d{3}\.?\d{3}-?\d{2})/i)?.[1]||'');
            const data=cvData(t.match(/Data\s+Efetiva[cç][ãa]o\s*[:;]\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            const valorOriginal=cvCent(t.match(/Valor\s+Efetivado\s*:\s*([\d.,]+)/i)?.[1]);
            if(!nome||valorOriginal==null)continue;
            const porCpf=cpf&&CVPrev.cpfValidoPrev(cpf)?unicos.filter(f=>f.cpf===cpf):[];
            const v=porCpf.length===1?{pessoa:porCpf[0],tipo:'CPF completo válido no comprovante'}:cvVinculoPagamento(nome,'',valorOriginal,unicos,p,{data,tolerante:true});
            if(!v)continue;
            const f=v.pessoa;
            registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,valor:cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal),data,agencia:'',conta:'',banco:'104',
                efetivado:!!data&&/Opera[cç][ãa]o realizada com sucesso|Valor\s+Efetivado/i.test(t),suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,
                ...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),criterioData:'Data de efetivação informada pela CAIXA no comprovante.',
                observacao:'Comprovante individual da CAIXA (SIACC), com data e valor efetivados.'});
            tratadas.add(p.numero);
        }
        // v0.7.10: "Comprovante de Pagamento" de carga bancária (Cód. Arquivo), em lista. Duas variações:
        // com data, tipo e autenticação em cada linha (pagamento efetivado), ou com CPF e valor e a situação do lote no cabeçalho.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Comprovante de Pagamento/i.test(t)||!/C[óo]d\.?\s*Arquivo/i.test(t))continue;
            const liberado=/Situa[cç][ãa]o\s*:?\s*LIBERADO/i.test(t),dataCab=cvData(t.match(/Data\s+d[oe]\s+(?:[A-Za-zÀ-ú]+\s*)?:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            const linhas=t.split('\n');let achou=false;
            for(let i=0;i<linhas.length;i++){
                const l=linhas[i];
                let m=l.match(/^\s*(?:\d{3,10}\s+)?([A-ZÀ-Ú][A-ZÀ-Ú .'-]{3,}?)\s+(\d{2}\/\d{2}\/\d{4})\s+([A-ZÀ-Ú]{3,}(?:\s+[A-ZÀ-Ú]+)?)\s+(\d{5,})\s+(\d{1,3}(?:\.\d{3})*,\d{2})\s*$/);
                let nome,cpf='',data,valorOriginal,autenticado=false;
                if(m){
                    nome=m[1];const seguinte=linhas[i+1]||'';
                    if(/^\s*[A-ZÀ-Ú][A-ZÀ-Ú .'-]{1,40}\s*$/.test(seguinte)&&!/Total|Assinatura|P[áa]gina/i.test(seguinte))nome+=' '+seguinte.trim();
                    data=cvData(m[2]);valorOriginal=cvCent(m[5]);autenticado=true;
                }else{
                    m=l.match(/^\s*\d{3,10}\s+(\d{3}[.,\s]+\d{3}[.,\s]+\d{3}\s*-\s*\d{2})\s*-\s*(.+?)\s+(\d{1,3}(?:\.\d{3})*,\d{2})\s*$/);
                    if(!m)continue;
                    cpf=cvCpf(m[1]);nome=m[2];data=dataCab;valorOriginal=cvCent(m[3]);
                }
                if(valorOriginal==null)continue;
                const cpfValido=!!cpf&&CVPrev.cpfValidoPrev(cpf),porCpf=cpfValido?unicos.filter(f=>f.cpf===cpf):[];
                const v=porCpf.length===1?{pessoa:porCpf[0],tipo:'CPF completo válido no comprovante'}:cpfValido?null:cvVinculoPagamento(limparTexto(nome),'',valorOriginal,unicos,p,{data,tolerante:true});
                if(!v)continue;
                const f=v.pessoa;achou=true;
                registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:limparTexto(nome),valor:cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal),data:data||'',agencia:'',conta:'',banco:'',
                    efetivado:autenticado&&!!data&&!liberado,suspeitaOcr:!!v.suspeitaOcr,prioridade:autenticado?3:2,fonte:cvFonte(d,p),vinculo:v.tipo,
                    ...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),
                    criterioData:autenticado?'Data de pagamento de cada linha da carga, com autenticação.':'Data do cabeçalho do lote; situação LIBERADO é programação, não efetivação.',
                    observacao:autenticado?'Comprovante de carga bancária com data e autenticação por trabalhador.':'Lista de carga bancária com situação LIBERADO: comprova a programação, não a efetivação.'});
            }
            if(achou)tratadas.add(p.numero);
        }
        // v0.7.10: recibo de pagamento (holerite) com "Declaro ter recebido": comprova nome e valor líquido, não a transação.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Declaro ter recebido a import[âa]ncia l[íi]quida/i.test(t))continue;
            const blocos=t.split(/(?=C[óo]digo\s+Nome do Funcion[áa]rio)/i).slice(1);let achou=false;
            for(const b of blocos){
                const nome=limparTexto(b.match(/Nome do Funcion[áa]rio[^\n]*\n\s*\d+\s+([A-ZÀ-Ú][A-ZÀ-Ú .'-]+?)\s+\d{4,6}\b/)?.[1]||'');
                const valorOriginal=cvCent(b.match(/Valor\s+L[íi]quido\s+([\d.,]+)/i)?.[1]);
                if(!nome||valorOriginal==null)continue;
                const mes=(t.match(/(Janeiro|Fevereiro|Mar[çc]o|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)\s+de\s+(20\d{2})/i)||[]);
                const dataRef=mes[1]?`${mes[2]}-${String(['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'].indexOf(normalizar(mes[1]))+1).padStart(2,'0')}-01`:'';
                const v=cvVinculoPagamento(nome,'',valorOriginal,unicos,p,{data:dataRef,tolerante:true});if(!v)continue;
                const f=v.pessoa;achou=true;
                registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,valor:valorOriginal,data:'',dataReferencia:dataRef,agencia:'',conta:'',banco:'',
                    efetivado:false,suspeitaOcr:!!v.suspeitaOcr,prioridade:1,fonte:cvFonte(d,p),vinculo:v.tipo,
                    criterioData:'Recibo sem data de pagamento preenchida.',observacao:'Recibo de pagamento (holerite) com declaração de recebimento: comprova nome e valor líquido, não a transação bancária nem a data.'});
            }
            if(achou)tratadas.add(p.numero);
        }
        // CAIXA TEV: o destinatário, valor, data do débito, operação e chave de segurança estão no próprio comprovante.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/TEV\s+Enviada/i.test(t)||!/Internet Banking CAIXA/i.test(t))continue;
            const nome=limparTexto(t.match(/Nome destinat[aá]rio\s*:\s*([^\n]+)/i)?.[1]||''),valor=cvCent(t.match(new RegExp('\\bValor\\s*:\\s*R\\$\\s*('+cvNum+')','i'))?.[1]);
            const data=cvData(t.match(/Data de d[ée]bito\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]),operacao=t.match(/C[óo]digo da opera[cç][aã]o\s*:\s*(\d{6,})/i)?.[1]||'';
            if(!nome||valor==null)continue;
            const v=cvVinculoPagamento(nome,'',valor,unicos,p,{data,tolerante:true,integral:contexto.parcela==='integral'});if(!v)continue;
            const chave=t.match(/Chave de seguran[cç]a\s*:\s*([A-Z0-9]{10,})/i)?.[1]||'',cancelado=/agendad[oa]|agendamento|cancelad[oa]|estornad[oa]|n[aã]o (?:efetuad[oa]|realizad[oa])/i.test(t);
            registros.push({cpf:v.pessoa.cpf,nome:v.pessoa.nome,nomeBancarioOriginal:nome,valor,data,banco:'104',agencia:'',conta:'',transacao:operacao,
                efetivado:!!data&&!!operacao&&!!chave&&!cancelado&&/Opera[cç][aã]o realizada com sucesso/i.test(t),suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,
                ...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),criterioData:'Data do débito no comprovante TEV da CAIXA.',observacao:cancelado?'Transferência com indicação de agendamento/cancelamento; efetivação não confirmada.':'Transferência TEV da CAIXA com operação, chave de segurança e indicação de sucesso.'});
            tratadas.add(p.numero);
        }
        // Pix CAIXA: usa a efetivação da transação, não a data de impressão no alto da página.
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/Comprovante de Transa[cç][aã]o Pix/i.test(t)||!/Gerenciador CAIXA/i.test(t))continue;
            const origem=t.split(/\bOrigem\s*\n/i)[1]?.split(/\bDestino\s*\n/i)[0]||'',destino=t.split(/\bDestino\s*\n/i)[1]||'';
            const pagador=cvDig(origem.match(/CNPJ\s*:\s*([\d./-]+)/i)?.[1]);
            if(contexto.cnpj&&pagador!==contexto.cnpj)continue;
            const nome=limparTexto(destino.match(/Nome\s*:\s*([^\n]+)/i)?.[1]||''),valor=cvCent(t.match(new RegExp('Valor Atualizado\\s*:\\s*R\\$\\s*('+cvNum+')','i'))?.[1]);
            const data=cvData(t.match(/Situa[cç][aã]o\s*:\s*EFETIVADA\s+Data e Hora\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
            if(!nome||valor==null)continue;
            const chaveCpf=destino.match(/Chave Pix\s*:\s*(\d{11})(?!\d)/i)?.[1]||'',mascara=String(destino.match(/CPF\s*:\s*([^\n]+)/i)?.[1]||'').replace(/[.\-\s]/g,'').toUpperCase();
            const cpfConfere=chaveCpf&&CVPrev.cpfValidoPrev(chaveCpf)&&mascara.length===11&&[...mascara].every((c,i)=>c==='X'||c===chaveCpf[i]);
            const porCpf=cpfConfere?unicos.filter(f=>f.cpf===chaveCpf&&cvNomeBancoCompativel(nome,f.nomePedido||f.nome)?.completo):[];
            const v=porCpf.length===1?{pessoa:porCpf[0],tipo:'CPF da chave Pix confirmado pela máscara e pelo nome'}:cvVinculoPagamento(nome,'',valor,unicos,p,{data,tolerante:true,integral:contexto.parcela==='integral'});
            if(!v)continue;
            if(/^[X0-9]{11}$/.test(mascara)&&![...mascara].every((c,i)=>c==='X'||c===v.pessoa.cpf[i]))continue;
            const transacao=t.match(/ID da transa[cç][aã]o\s*:\s*([A-Z0-9]{20,})/i)?.[1]||'',seguranca=t.match(/Chave de seguran[cç]a\s*:\s*([A-Z0-9]{10,})/i)?.[1]||'';
            const cancelado=/agendad[oa]|cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]/i.test(t);
            registros.push({cpf:v.pessoa.cpf,nome:v.pessoa.nome,nomeBancarioOriginal:nome,valor,data,banco:'104',agencia:'',conta:'',transacao,
                efetivado:!!data&&!!transacao&&!!seguranca&&!cancelado,suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,
                ...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),criterioData:'Data e hora da situação EFETIVADA no Pix; a data de impressão não foi usada.',observacao:'Pix CAIXA: origem no CNPJ da contratada, destino, valor atualizado e identificadores lidos no comprovante.'});
            tratadas.add(p.numero);
        }
        // v0.7.10: Banco do Brasil "COMPROVANTE DE TRANSFERENCIA DE CONTA CORRENTE P/ CONTA CORRENTE" (TRANSFERIDO PARA: CLIENTE).
        for(const p of d.paginas){
            const t=p.texto||'';
            if(tratadas.has(p.numero)||!/COMPROVANTE DE TRANSFER[EÊ]NCIA/i.test(t)||!/TRANSFERIDO PARA/i.test(t))continue;
            let achou=false;
            for(const b of t.split(/(?=COMPROVANTE DE TRANSFER[EÊ]NCIA)/i)){
                const nome=limparTexto(b.match(/TRANSFERIDO PARA\s*:?\s*\n?\s*CLIENTE\s*:\s*([^\n]+)/i)?.[1]||'');
                const data=cvData(b.match(/DATA DA TRANSFER[EÊ]NCIA\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);
                const valorOriginal=cvCent(b.match(/VALOR TOTAL\s*:?\s*([\d.,]+)/i)?.[1]);
                if(!nome||valorOriginal==null)continue;
                const v=cvVinculoPagamento(nome,'',valorOriginal,unicos,p,{data,tolerante:true,integral:contexto.parcela==='integral'});if(!v)continue;
                const f=v.pessoa;achou=true;
                registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,valor:cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal),data,agencia:b.match(/TRANSFERIDO PARA[\s\S]*?AGENCIA\s*:\s*([\d-]+)/i)?.[1]||'',conta:(b.match(/TRANSFERIDO PARA[\s\S]*?CONTA\s*:\s*([\d.,-]+)/i)?.[1]||'').replace(/\D/g,''),banco:'001',
                    efetivado:!!data&&/AUTENTICA[CÇ][AÃ]O\s*:?\s*[A-Z0-9.]{8,}/i.test(b)&&!/agendad[oa]|agendamento|cancelad[oa]|estornad[oa]|n[aã]o efetuad[oa]/i.test(b),suspeitaOcr:!!v.suspeitaOcr,prioridade:4,fonte:cvFonte(d,p),vinculo:v.tipo,...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),
                    criterioData:'Data da transferência impressa no comprovante.',observacao:'Comprovante de transferência do Banco do Brasil, com autenticação.'});
            }
            if(achou)tratadas.add(p.numero);
        }
        let dataLista='';
        for(const p of d.paginas){
            dataLista=cvData(p.texto.match(/Data para pagamento\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1])||dataLista;
            for(const linha of p.texto.split('\n')){
                const m=linha.match(new RegExp('^\\s*([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú .]+?)\\s+LIBERADO\\s+([0-9oOcC]{1,4})\\s+(\\d{3,5})\\s+([\\d.,]+)\\s+('+cvNum+'|\\d{1,3}(?:[.,]\\d{3})*\\.\\d{2})\\s*$','i'));if(!m)continue;
                const valor=cvCent(m[5])??cvCent(m[5].replace(/\.(\d{2})$/,',$1')),codigoIlegivel=/[oc]/i.test(m[2]),banco=m[2].replace(/[oOcC]/g,'0').slice(-3).padStart(3,'0'),agencia=m[3],conta=m[4].replace(/\D/g,'');
                // v0.7.6: agência e conta lidas por OCR nos dois documentos admitem até dois dígitos trocados; código do banco ilegível vale como BB.
                const semZeros=x=>String(x||'').replace(/\D/g,'').replace(/^0+/,''),parecida=(a,b)=>{a=semZeros(a);b=semZeros(b);return !!a&&!!b&&(a===b||!!cvTrocasDigitos(a,b,2));};
                const identidades=cvUnique(registros.filter(c=>(c.banco===banco||(codigoIlegivel&&c.banco==='001'))&&parecida(c.agencia,agencia)&&parecida(c.conta,conta)).map(c=>c.cpf));
                const pessoa=identidades.length===1?unicos.find(f=>f.cpf===identidades[0]):null;
                const v=pessoa?{pessoa,tipo:'Banco/agência/conta ligados ao CPF de comprovante individual'}:cvVinculoPagamento(m[1],'',valor,unicos,p,{data:dataLista,tolerante:true});
                if(!v)continue;
                registros.push({cpf:v.pessoa.cpf,nome:v.pessoa.nome,nomeBancarioOriginal:m[1].trim(),valor,data:'',dataReferencia:dataLista,
                    efetivado:false,suspeitaOcr:!!v.suspeitaOcr,prioridade:2,fonte:cvFonte(d,p),vinculo:v.tipo,banco,agencia,conta,...(v.nomeDivergente?{nomeDivergente:v.nomeDivergente}:{}),
                    criterioData:'Data para pagamento é programação, sem comprovar a data efetiva.',
                    observacao:'Lançamento LIBERADO na listagem BB. Valor associado ao trabalhador; a efetivação depende de comprovante/retorno.'});
            }
        }
        for(const p of d.paginas)for(const original of p.texto.split('\n')){
            const linha=original.replace(/(\d),[ \t]+(\d{2})(?!\d)/g,'$1,$2').replace(/^\s*["“]/,'');
            const caixaSucesso=/Retorno\s+Cr[eé]dito em Conta\s+(?:CEF|CAIXA)[^\n]*SUCESSO/i.test(p.texto);
            const statusRetorno=caixaSucesso?'[EF]fetivad[oae]':'Efetivad[oa]';
            const retorno=linha.match(new RegExp('^\\s*\\S+\\s+([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú .\x27&-]+?)\\s+('+cvNum+')\\s+Cr[ée]dito (?:ou|cu) D[ée]bito '+statusRetorno+'\\b','i'));
            const bradesco=/Retorno de Cr[eé]dito em Conta BRADESCO/i.test(p.texto)?linha.match(new RegExp('^\\s*\\d{4,5}\\s+\\S+\\s+([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú .\x27-]+?)\\s+('+cvNum+')\\s+Sem Inconsist','i')):null;
            if(retorno||bradesco){
                const m=retorno||bradesco,valorOriginal=cvCent(m[2]),nomeOriginal=m[1].trim();
                const nomeVinculo=retorno&&caixaSucesso?nomeOriginal.replace(/\s+\S*&\S*$/,''):nomeOriginal;
                if(nomeVinculo!==nomeOriginal){
                    // Sobrenome cortado na coluna do banco, com sobra de borda do OCR.
                    // Exige prefixo longo e candidato único ANTES de olhar o líquido.
                    const n=CVPrev.nome(nomeVinculo).replace(/\s/g,'');
                    if(n.length<20||nomeVinculo.length<25||unicos.filter(f=>[f.nomePedido,f.nome].filter(Boolean).some(s=>CVPrev.nome(s).replace(/\s/g,'').startsWith(n))).length!==1)continue;
                }
                const v=cvVinculoPagamento(nomeVinculo,'',valorOriginal,unicos,p);if(!v)continue;
                const f=v.pessoa,valor=cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal);
                const retornoCaixa=!!retorno&&caixaSucesso;
                const dataRelatorio=retornoCaixa?cvData(p.texto.match(/\bData\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]):'';
                registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nomeOriginal,valor,data:'',efetivado:!!retorno,suspeitaOcr:!!v.suspeitaOcr,dataMaximaComprovada:dataRelatorio,
                    ...(bradesco?{tipoComprovacao:'retorno_sem_inconsistencia',banco:'237',statusBancario:'Sem Inconsistência'}:{}),
                    ...(nomeVinculo!==nomeOriginal?{nomeUsadoNoVinculo:nomeVinculo,criterioNome:'Cauda ilegível após nome truncado; prefixo longo único e líquido coincidente.'}:{}),
                    ...(valor!==valorOriginal?{valorAntesRevisaoOcr:valorOriginal,revisaoOcr:'Valor confirmado por duas releituras da imagem; texto original no diagnóstico.'}:{}),
                    prioridade:retorno?3:2,fonte:cvFonte(d,p),vinculo:v.tipo,
                    criterioData:dataRelatorio?'Limite superior: o retorno já registra a transação como efetivada na emissão. A data exata do crédito não foi extraída.':'Sem data comprovada de crédito.',
                    observacao:retorno?(dataRelatorio?`Crédito/débito efetivado até ${dataRelatorio}, conforme retorno. Data exata não informada.`:'Retorno com crédito/débito efetivado; data exata não identificada.'):'Retorno sem inconsistência; confirmar código de liquidação e data do pagamento.'});
                continue;
            }
            const m=linha.match(new RegExp('^\\s*([0-9A-Z]{4,8})(?:-[A-Za-z0-9]+)?\\s+(.+?)\\s+(\\d{2}/\\d{2}/\\d{4})\\s+(?:R[\\$S5§]\\s*)?('+cvNum+')'));if(!m)continue;
            const nome=m[2].replace(/\s+\d{3}\s+[\s\S]*$/,'').trim(),matricula=/^\d+$/.test(m[1])?m[1]:'',valorOriginal=cvCent(m[4]),v=cvVinculoPagamento(nome,matricula,valorOriginal,unicos,p);if(!v)continue;
            const f=v.pessoa,vencimento=/Dt\.?\s*Vencto|Ordem de Pagamento/i.test(p.texto),pagto=/Pagto|Data de pagamento/i.test(p.texto),valor=cvValorRevisaoOcr(p,f.cpf,'pagamento','valor',valorOriginal);
            registros.push({cpf:f.cpf,nome:f.nome,nomeBancarioOriginal:nome,matricula:m[1],valor,
                ...(valor!==valorOriginal?{valorAntesRevisaoOcr:valorOriginal,revisaoOcr:'Valor confirmado por duas releituras da imagem; texto original no diagnóstico.'}:{}),
                data:!vencimento&&pagto?cvData(m[3]):'',dataReferencia:cvData(m[3]),campoData:vencimento?'vencimento da ordem':'pagto da listagem',
                efetivado:false,suspeitaOcr:!!v.suspeitaOcr,prioridade:1,fonte:cvFonte(d,p),vinculo:v.tipo,observacao:'Listagem/ordem: conferir a efetivação no retorno bancário.'});
        }
        const canonicos=new Map(unicos.map(f=>[f.cpf,f.nomePedido||f.nome]));
        for(const r of registros)if(canonicos.has(r.cpf))r.nome=canonicos.get(r.cpf);
        return registros;
    }
    function cvIdentificarPagador(d,contexto) {
        const fontes=[],conflitos=[],cnpj=contexto.cnpj,nome=normalizar(contexto.empresa),palavras=nome.split(/[^a-z0-9]+/).filter(x=>x.length>=4&&!['servicos','servico','ltda','limitada','empresa','companhia','brasil'].includes(x));
        const distintiva=palavras[0]||'',outros=palavras.slice(1).map(x=>x.slice(0,4));
        for(const p of d.paginas){
            const cab=p.texto.split('\n').slice(0,22);
            for(const linha of cab){
                const n=normalizar(linha),m=linha.match(/(?:CNPJ\s*(?:do pagador)?|Empresa\s*:\s*[^\n]*?CNPJ)\s*:?\s*([\d./-]{14,20})/i),c=m?cvCnpjDocumento(m[1]):'';
                if(c&&cnpj&&c!==cnpj&&!/benefici|destinat|banco/.test(n)){conflitos.push({fonte:cvFonte(d,p),texto:linha,cnpj:c});continue;}
                if(c&&cnpj&&c===cnpj){fontes.push({fonte:cvFonte(d,p),criterio:'CNPJ da contratada',texto:linha});break;}
                if(distintiva&&new RegExp('\\b'+distintiva+'\\b').test(n)&&(/serv|ltda|empresa|tempor|efetiv/.test(n)||!outros.length)&&(!outros.length||outros.some(x=>n.includes(x)))){fontes.push({fonte:cvFonte(d,p),criterio:'Razão social da contratada no cabeçalho',texto:linha});break;}
            }
        }
        return {documento:d.id,identificado:fontes.length>0&&!conflitos.length,fontes,conflitos};
    }
    function cvEscolherPagamento(candidatos) {
        const prioridade=Math.max(0,...candidatos.map(x=>x.prioridade||0));
        const fortes=candidatos.filter(x=>(x.prioridade||0)===prioridade),valores=cvUnique(fortes.map(x=>x.valor));
        return fortes.length&&valores.length===1?{...fortes[0],fontesComplementares:fortes.slice(1).map(x=>x.fonte)}:null;
    }
    function cvLiquidoIntegral(f) {
        if(!f?.basesConferem||!['integral','2ª parcela'].includes(f.parcelaDocumento)||!(f.antecipacao>0)||f.folhaPrimeiraParcela&&!f.folhaPrimeiraParcela.basesConferem)return null;
        const primeiro=f.folhaPrimeiraParcela?.liquido??f.folhaPrimeiraParcela?.liquidoCalculado??f.antecipacao,segundo=f.liquido??f.liquidoCalculado;
        return Number.isSafeInteger(primeiro)&&Number.isSafeInteger(segundo)&&primeiro>=0&&segundo>=0?primeiro+segundo:null;
    }
    function cvConfrontarPagamentos(f,candidatos,contexto) {
        const ano=contexto.ano,primeira=contexto.parcela==='1ª parcela';
        const referencia=c=>c.data||c.dataReferencia||c.dataMaximaComprovada||'';
        const anoCerto=candidatos.filter(c=>!referencia(c)||referencia(c).startsWith(ano+'-'));
        const totalIntegral=contexto.parcela==='integral'?cvLiquidoIntegral(f):null;
        if(totalIntegral!=null){
            const unico=cvEscolherPagamento(anoCerto.filter(c=>c.data&&c.efetivado&&!c.valorIlegivel&&!c.suspeitaOcr&&c.valor===totalIntegral));
            if(unico){
                const primeiro=f.folhaPrimeiraParcela?.liquido??f.folhaPrimeiraParcela?.liquidoCalculado??f.antecipacao,segundo=f.liquido??f.liquidoCalculado;
                return {pagamento:{...unico,pagamentoIntegralUnico:true,liquidoPrimeiraFolha:primeiro,liquidoSegundaFolha:segundo,totalLiquidoDocumentado:totalIntegral,conferenciaPrimeira:true,
                    criterioLiquido:`Transferência única: líquido da 1ª parcela R$ ${cvRs(primeiro)} + líquido da 2ª R$ ${cvRs(segundo)} = R$ ${cvRs(totalIntegral)}.`},
                    liquidoOk:true,prazoOk:unico.data>=ano+'-01-01'&&unico.data<=ano+'-11-30',efetivadoOk:true,observacao:`Pagamento integral em uma transferência efetivada (${cvFonteTxt(unico.fonte)}): R$ ${cvRs(primeiro)} + R$ ${cvRs(segundo)} = R$ ${cvRs(totalIntegral)}, em ${cvDataBr(unico.data)}. A data foi confrontada com o prazo da primeira parcela.`};
            }
        }
        const dezembro=anoCerto.filter(c=>referencia(c)>=ano+'-12-01'),novembro=anoCerto.filter(c=>referencia(c)&&referencia(c)<ano+'-12-01');
        // v0.7.10: também é pedido em duas parcelas quando a folha desconta a antecipação ou há pagamentos em novembro e em dezembro.
        const duas=contexto.parcela==='integral'&&(f?.parcelaDocumento==='2ª parcela'||(f?.antecipacao>0)||(novembro.length>0&&dezembro.length>0));
        const preferir=(lista,esperado)=>{
            // Um agendamento que bate com a folha não substitui retorno efetivado.
            const prioridade=Math.max(0,...lista.map(c=>c.prioridade||0)),fortes=lista.filter(c=>(c.prioridade||0)===prioridade);
            return esperado!=null&&fortes.some(c=>c.valor===esperado)?fortes.filter(c=>c.valor===esperado):fortes;
        };
        const cp=cvEscolherPagamento(preferir(duas?dezembro:primeira&&novembro.length?novembro:contexto.parcela==='2ª parcela'&&dezembro.length?dezembro:anoCerto,f?.liquido??f?.liquidoCalculado));
        const liquido=f?.liquido??f?.liquidoCalculado;
        let liquidoOk=f?.basesConferem&&liquido!=null&&cp&&!cp.valorIlegivel?cvEq(liquido,cp.valor):null;
        const limite=ano+(primeira?'-11-30':'-12-20');
        const prazo=c=>c?.data?c.data>=ano+'-01-01'&&c.data<=limite:c?.efetivado&&c?.dataMaximaComprovada?.startsWith(ano+'-')&&c.dataMaximaComprovada<=limite?true:null;
        let prazoOk=prazo(cp),efetivadoOk=cp?.efetivado?true:null,pagamento=cp,observacao='';
        if(duas){
            const f1=f?.folhaPrimeiraParcela;
            // v0.7.10: sem a folha da 1ª parcela, vale o desconto da antecipação na folha anual conferida.
            const liquido1=f1?.liquido??f1?.liquidoCalculado??(f?.basesConferem&&f?.antecipacao>0?f.antecipacao:null);
            const cp1=cvEscolherPagamento(preferir(novembro,liquido1));
            // v0.7.10: uma só transferência igual à soma das duas parcelas paga as duas (ex.: 72,51 + 61,64 = 134,15).
            const pagouAsDuas=!!cp1&&!cp1.valorIlegivel&&liquido1!=null&&liquido!=null&&cvEq(cp1.valor,liquido1+liquido);
            const l1=pagouAsDuas?true:(f1?f1.basesConferem:f?.basesConferem&&f?.antecipacao>0)&&liquido1!=null&&cp1&&!cp1.valorIlegivel?cvEq(liquido1,cp1.valor):null;
            const p1=cp1?.data?cp1.data>=ano+'-01-01'&&cp1.data<=ano+'-11-30':null;
            const todos=(a,b)=>a===false||b===false?false:a===true&&b===true?true:null;
            liquidoOk=todos(liquidoOk,l1);prazoOk=todos(prazoOk,p1);efetivadoOk=todos(efetivadoOk,cp1?.efetivado?true:null);
            if(cp)pagamento={...cp,primeiraParcela:cp1||null,liquidoPrimeiraFolha:liquido1??null,conferenciaPrimeira:l1,
                criterioLiquido:f?.liquido==null?'Líquido reconstruído pelas rubricas, com bases da folha conferidas.':'Líquido impresso na folha.'};
            if(!f1&&!(f?.antecipacao>0))observacao='Pedido integral: a folha da primeira parcela ainda não foi associada; a folha anual não comprova sozinha os dois pagamentos.';
            else if(!cp1)observacao='Pedido integral: falta associar o comprovante da primeira parcela.';
            else if(f1&&!f1.basesConferem)observacao='Pedido integral: o comprovante da primeira parcela foi associado, mas as rubricas/bases da primeira folha ainda não fecharam.';
            if(cp1?.valorIlegivel)observacao=`${observacao?observacao+' ':''}Valor do comprovante da 1ª parcela ilegível na imagem (${cvFonteTxt(cp1.fonte)}): lido R$ ${cvRs(cp1.valor)}; o líquido da folha é R$ ${cvRs(cp1.valorCompativel)}. A releitura dirigida da página confirma o valor.`;
        }
        if(cp?.valorIlegivel)observacao=`${observacao?observacao+' ':''}Valor do comprovante ilegível na imagem (${cvFonteTxt(cp.fonte)}): lido R$ ${cvRs(cp.valor)}; o líquido da folha é R$ ${cvRs(cp.valorCompativel)}. A releitura dirigida da página confirma o valor.`;
        return {pagamento,liquidoOk,prazoOk,efetivadoOk,observacao};
    }

    function cvAgregarRegistros(listas, nome) {
        const mapa = new Map(), conflitos = [];
        for (const r of listas.flat()) {
            if (!mapa.has(r.cpf)) { mapa.set(r.cpf, r); continue; }
            const antigo = mapa.get(r.cpf), campos = nome === 'folha' ? ['parcela', 'baseInss', 'baseFgts', 'liquido'] : ['base', 'inss'];
            if (campos.some(k => antigo[k] != null && r[k] != null && antigo[k] !== r[k])) {
                // v0.7.6: duas leituras do mesmo bloco da folha (mesma página) em que só uma fecha: fica a que fecha.
                const mesmoBloco = nome === 'folha' && !antigo.conflito && antigo.fonte?.documento === r.fonte?.documento && antigo.fonte?.pagina === r.fonte?.pagina;
                if (mesmoBloco && !!r.basesConferem !== !!antigo.basesConferem) {
                    const fica = r.basesConferem ? r : antigo, sai = fica === r ? antigo : r;
                    fica.normalizacoes = [...(fica.normalizacoes || []), 'Duas leituras do mesmo bloco da folha deram valores diferentes; ficou a que fecha com as bases e o líquido impressos.'];
                    fica.leituraDescartada = { fonte: sai.fonte, parcela: sai.parcela, liquido: sai.liquido };
                    if (fica.folhaPrimeiraParcela == null && sai.folhaPrimeiraParcela) fica.folhaPrimeiraParcela = sai.folhaPrimeiraParcela;
                    mapa.set(r.cpf, fica);
                } else { antigo.conflito = true; conflitos.push(r.cpf); }
            }
            // Cópias idênticas não somam. Documento posterior completo pode suprir campo antes ausente.
            else if (nome === 'folha' && r.basesConferem && !antigo.basesConferem) { r.fontesComplementares = [antigo.fonte]; mapa.set(r.cpf, r); }
            else for (const k of campos) if (antigo[k] == null && r[k] != null) { antigo[k] = r[k]; antigo['fonte_' + k] = r.fonte; }
        }
        return { mapa, conflitos: cvUnique(conflitos) };
    }
    function cvDecidirTodos(linhas, chave, descricao) {
        if (!linhas.length) return { status: 'PENDENTE', obs: 'Nenhum trabalhador analisado.' };
        const ruins = linhas.filter(l => l[chave] === false), faltam = linhas.filter(l => l[chave] == null);
        return { status: ruins.length ? 'NAO' : faltam.length ? 'PENDENTE' : 'SIM',
            obs: (() => {
                const ok = linhas.length - ruins.length - faltam.length, partes = [];
                partes.push(ok === linhas.length ? `Confere para ${linhas.length === 1 ? 'o único trabalhador' : 'todos os ' + linhas.length + ' trabalhadores'}.` : `Confere para ${ok} de ${linhas.length}.`);
                if (ruins.length) partes.push(`Não confere para: ${ruins.map(x => x.nome).join(', ')}.`);
                if (faltam.length) partes.push(`Ficou sem prova nos documentos lidos para: ${faltam.map(x => x.nome).join(', ')}.`);
                if (descricao) partes.push(descricao);
                return partes.join(' ');
            })() };
    }
    /* ---------------------------------------------------------------------------------------------
     * v0.7.6 — leituras que fecham com documentos exatos (folha e comprovantes digitalizados)
     * O OCR troca dígitos parecidos (8 e 9, 6 e 8, 2 e 9...). Um valor lido só é substituído quando
     * a diferença é só desse tipo, o valor certo vem de documento com texto (S-5001, detalhe da GFD)
     * ou da própria folha já conferida, e depois da troca rubricas, bases e líquido impressos fecham.
     * Cada troca fica registrada: página, valor lido, valor usado e de onde ele veio.
     * --------------------------------------------------------------------------------------------- */
    const CV_TROCAS_OCR = new Set([['0','8'],['0','6'],['0','9'],['1','7'],['1','4'],['1','3'],['1','2'],['2','3'],['2','7'],['2','8'],['2','9'],
        ['3','5'],['3','8'],['3','9'],['5','6'],['5','8'],['5','9'],['6','8'],['6','9'],['8','9']].flatMap(([a,b])=>[a+b,b+a]));
    // Lista das trocas (lido→certo) quando os dois números só diferem por dígitos que o OCR costuma confundir.
    function cvTrocasDigitos(lido, certo, max = 2) {
        const a = String(lido ?? ''), b = String(certo ?? '');
        if (!a || a.length !== b.length || !/^\d+$/.test(a) || !/^\d+$/.test(b)) return null;
        const trocas = [];
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (!CV_TROCAS_OCR.has(a[i] + b[i])) return null; trocas.push(a[i] + '→' + b[i]); }
        return trocas.length <= max ? trocas : null;
    }
    const cvTrocasValor = (lido, certo, max = 2) => Number.isSafeInteger(lido) && Number.isSafeInteger(certo) && lido >= 0 && certo >= 0 ? cvTrocasDigitos(lido, certo, max) : null;
    // Distância de edição comum e distância entre "a" e o começo de "b" (o resto de "b" não conta).
    function cvDistEdicao(a, b) {
        a = String(a || ''); b = String(b || '');
        let v = Array.from({ length: b.length + 1 }, (_, j) => j);
        for (let i = 1; i <= a.length; i++) {
            const w = [i];
            for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            v = w;
        }
        return v[b.length];
    }
    function cvDistPrefixo(a, b) {
        a = String(a || ''); b = String(b || '');
        if (!a) return 0;
        let v = Array.from({ length: b.length + 1 }, (_, j) => j);
        for (let i = 1; i <= a.length; i++) {
            const w = [i];
            for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            v = w;
        }
        return Math.min(...v);
    }
    // Mesmas fórmulas do leitor da folha: valores derivados das rubricas e das regras de natureza.
    function cvRecalcularFolha(r, contexto) {
        const soma = k => r.rubricas.length && !r.desconhecidas.length ? r.rubricas.reduce((s, x) => s + x.valor * (x.regra?.[k] || 0), 0) : null;
        const p13 = r.rubricas.filter(x => x.regra?.tipo === 'provento13'), ded = r.rubricas.filter(x => x.regra?.tipo === 'deducao13').reduce((s, x) => s + x.valor, 0);
        const bruto13 = p13.length ? p13.reduce((s, x) => s + x.valor, 0) : null;
        return { bruto13, parcela: contexto.parcela === 'integral' && bruto13 != null && !r.desconhecidas.length ? bruto13 - ded : soma('parcela'),
            baseFgtsCalculada: soma('fgts'), baseInssCalculada: contexto.parcela === '1ª parcela' ? null : soma('inss'), liquidoCalculado: soma('liquido'),
            inss: r.rubricas.filter(x => x.regra?.tipo === 'inss').reduce((s, x) => s + x.valor, 0),
            antecipacao: r.rubricas.filter(x => x.regra?.tipo === 'antecipacao').reduce((s, x) => s + x.valor, 0) };
    }
    function cvFolhaFecha(r, c, contexto) {
        const fgtsOk = r.baseFgts != null ? cvEq(c.baseFgtsCalculada, r.baseFgts) : r.fgts != null && c.baseFgtsCalculada != null && Math.abs(Math.round(c.baseFgtsCalculada * 0.08) - r.fgts) <= 1;
        const liqOk = r.liquido == null || cvEq(c.liquidoCalculado, r.liquido);
        const inssOk = contexto.parcela === '1ª parcela' || r.baseInss == null || cvEq(c.baseInssCalculada, r.baseInss);
        return r.rubricas.length > 0 && !r.desconhecidas.length && !r.erroLeitura && fgtsOk && liqOk && inssOk;
    }
    /* Folha lida por OCR que não fecha: procura as trocas de dígito que fazem as rubricas baterem com
     * os valores exatos (alvo) e os totais impressos baterem com a recomposição. Sem solução única, nada muda. */
    function cvTriangularFolha(f, alvo, origem, contexto, opcoes = {}) {
        if (!f || f.erroLeitura || f.conflito || !f.rubricas?.length || f.desconhecidas?.length) return null;
        if (f.basesConferem && !opcoes.mesmoFechada) return null;
        const calc0 = cvRecalcularFolha(f, contexto);
        // A recomposição precisa reproduzir o que o leitor calculou; outro layout fica de fora.
        // Campos que o leitor deste layout não grava (ex.: bruto13) ficam fora da comparação.
        for (const k of ['bruto13', 'parcela', 'baseFgtsCalculada', 'baseInssCalculada', 'liquidoCalculado', 'inss'])
            if (f[k] !== undefined && (calc0[k] ?? null) !== (f[k] ?? null)) return null;
        let rub = f.rubricas.map(x => ({ ...x }));
        const correcoes = [], pagina = f.fonte?.pagina ?? null;
        const registrar = (campo, lido, certo, trocas, ancora, pag = pagina) => correcoes.push({ campo, lido, corrigido: certo, trocas, ancora, pagina: pag });
        const rotulo = x => `rubrica ${x.codigo} (${x.descricao})`;
        const somaPeso = (k, lista) => lista.reduce((s, x) => s + x.valor * (x.regra?.[k] || 0), 0);
        // 1. Desconto de INSS igual ao do S-5001.
        if (alvo.inss != null) {
            const inss = rub.filter(x => x.regra?.tipo === 'inss'), soma = inss.reduce((s, x) => s + x.valor, 0);
            if (soma !== alvo.inss) {
                if (inss.length !== 1) return null;
                const t = cvTrocasValor(inss[0].valor, alvo.inss); if (!t) return null;
                registrar(rotulo(inss[0]), inss[0].valor, alvo.inss, t, origem.inss, inss[0].fonte?.pagina);
                inss[0].valorLido = inss[0].valor; inss[0].valor = alvo.inss;
            }
        }
        // 2. Bases: até três rodadas; em cada uma, a troca que fecha mais equações com menos dígitos trocados.
        const equacoes = [['inss', alvo.baseInss, origem.baseInss], ['fgts', alvo.baseFgts, origem.baseFgts]].filter(([, v]) => v != null);
        const fechadas = lista => equacoes.filter(([k, v]) => somaPeso(k, lista) === v).length;
        for (let rodada = 0; rodada < 3 && fechadas(rub) < equacoes.length; rodada++) {
            const opcoesTroca = [];
            for (const [k, valorAlvo, fonteAlvo] of equacoes) {
                if (somaPeso(k, rub) === valorAlvo) continue;
                rub.forEach((x, i) => {
                    const w = x.regra?.[k] || 0; if (!w || x.regra?.tipo === 'inss' || x.valorLido !== undefined) return;
                    const v = (valorAlvo - (somaPeso(k, rub) - x.valor * w)) / w;
                    if (!Number.isSafeInteger(v) || v < 0) return;
                    const t = cvTrocasValor(x.valor, v); if (!t) return;
                    const lista = rub.map((y, j) => j === i ? { ...y, valor: v } : y);
                    if (!opcoesTroca.some(o => o.i === i && o.v === v)) opcoesTroca.push({ i, v, t, fecha: fechadas(lista), fonte: fonteAlvo });
                });
            }
            if (!opcoesTroca.length) break;
            opcoesTroca.sort((a, b) => b.fecha - a.fecha || a.t.length - b.t.length);
            const [melhor, segunda] = opcoesTroca;
            if (segunda && segunda.fecha === melhor.fecha && segunda.t.length === melhor.t.length) return null;
            registrar(rotulo(rub[melhor.i]), rub[melhor.i].valor, melhor.v, melhor.t, melhor.fonte, rub[melhor.i].fonte?.pagina);
            rub[melhor.i] = { ...rub[melhor.i], valorLido: rub[melhor.i].valor, valor: melhor.v };
        }
        // 3. Linha de provento que o OCR não leu: só se o valor que falta fechar as duas bases exatas.
        if (alvo.baseInss != null && alvo.baseFgts != null && somaPeso('inss', rub) < alvo.baseInss) {
            const base = rub.find(x => x.regra?.tipo === 'provento13' && (x.regra?.inss || 0) === 1 && (x.regra?.fgts || 0) === 1);
            const m = alvo.baseInss - somaPeso('inss', rub);
            if (base && m > 0 && m < alvo.baseInss) {
                const tentativa = [...rub, { ...base, codigo: '—', descricao: 'adicional ou médias do 13º não lidos na imagem (valor deduzido)', valor: m, valorLido: null, textoOriginal: '', deduzida: true }];
                if (somaPeso('fgts', tentativa) === alvo.baseFgts) { rub = tentativa; registrar('linha de provento não lida', null, m, [], `${origem.baseInss} menos as rubricas lidas`); }
            }
        }
        // 4. Recomposição com os valores exatos.
        const novo = { ...f, rubricas: rub };
        const calc = cvRecalcularFolha(novo, contexto);
        if (alvo.baseInss != null && calc.baseInssCalculada !== alvo.baseInss) return null;
        if (alvo.baseFgts != null && calc.baseFgtsCalculada !== alvo.baseFgts) return null;
        if (alvo.inss != null && calc.inss !== alvo.inss) return null;
        if (alvo.bruto != null && calc.bruto13 !== alvo.bruto) return null;
        // 5. Totais impressos: iguais à recomposição ou com dígito trocado.
        const impresso = (campo, nome, certo) => {
            if (novo[campo] == null || certo == null || novo[campo] === certo) return true;
            const t = cvTrocasValor(novo[campo], certo); if (!t) return false;
            registrar(nome, novo[campo], certo, t, 'recomposição da folha conferida com os documentos'); novo[campo] = certo; return true;
        };
        if (!impresso('baseInss', 'base do INSS impressa', calc.baseInssCalculada)) return null;
        if (!impresso('baseFgts', 'base do FGTS impressa', calc.baseFgtsCalculada)) return null;
        if (alvo.fgts != null && !impresso('fgts', 'FGTS impresso', alvo.fgts)) return null;
        if (!impresso('liquido', 'líquido impresso', calc.liquidoCalculado)) return null;
        // Base do FGTS impressa ilegível (ex.: "981,7C") e valor do FGTS não lido: vale a do detalhe da GFD, igual à recomposta.
        if (novo.baseFgts == null && alvo.baseFgts != null && calc.baseFgtsCalculada === alvo.baseFgts && (novo.fgts == null || alvo.fgts == null || novo.fgts === alvo.fgts)) {
            registrar('base do FGTS impressa (ilegível)', null, alvo.baseFgts, [], 'detalhe da GFD, igual à base recomposta pelas rubricas'); novo.baseFgts = alvo.baseFgts;
        }
        for (const k of Object.keys(calc)) if (f[k] !== undefined) novo[k] = calc[k];
        if (!cvFolhaFecha(novo, calc, contexto) || !correcoes.length) return null;
        if (correcoes.reduce((s, c) => s + c.trocas.length, 0) > 5 || correcoes.filter(c => c.lido == null).length > 1) return null;
        const resumo = correcoes.map(c => c.lido == null ? `${c.campo}: R$ ${cvRs(c.corrigido)}` : `${c.campo}: lido R$ ${cvRs(c.lido)}, vale R$ ${cvRs(c.corrigido)}`).join('; ');
        return { ...novo, basesConferem: true, triangulada: true, correcoesOcr: correcoes,
            leituraOriginal: { rubricas: f.rubricas.map(x => ({ codigo: x.codigo, valor: x.valor })), baseInss: f.baseInss, baseFgts: f.baseFgts, fgts: f.fgts, liquido: f.liquido },
            normalizacoes: [...(f.normalizacoes || []), `Folha digitalizada (pág. ${pagina}): o OCR trocou dígitos e a leitura foi conferida com documentos de texto. ${resumo}. Com isso, rubricas, bases e líquido impressos fecham.`] };
    }
    // Valores que o comprovante deve ter: líquido da parcela paga naquela data (novembro = 1ª parcela).
    function cvValoresEsperados(f, data) {
        if (!f) return [];
        const liq = x => x ? [x.liquido, x.basesConferem ? x.liquidoCalculado : null] : [];
        const ehPrimeira = f.parcelaDocumento === '1ª parcela';
        const primeira = ehPrimeira ? liq(f) : [...liq(f.folhaPrimeiraParcela), f.basesConferem && f.antecipacao > 0 ? f.antecipacao : null];
        const segunda = ehPrimeira ? [] : liq(f);
        const mes = data ? Number(String(data).slice(5, 7)) : 0;
        const lista = !mes ? [...segunda, ...primeira] : mes <= 11 ? primeira : segunda;
        return cvUnique(lista.filter(v => Number.isSafeInteger(v) && v > 0));
    }
    // Nome do banco abreviado/cortado ("BRUNA AP DOMINGUES S PARRAGA", "LUIZAM G DA SILVA") × nome do trabalhador.
    const CV_PARTICULAS = new Set(['DA', 'DE', 'DO', 'DAS', 'DOS', 'E', 'D']);
    function cvNomeBancoCompativel(nomeBanco, nomeTrabalhador) {
        const tok = s => CVPrev.nome(s).split(/\s+/).filter(Boolean);
        let b = tok(nomeBanco).filter(x => !CV_PARTICULAS.has(x)); const w = tok(nomeTrabalhador).filter(x => !CV_PARTICULAS.has(x));
        if (b.length < 2 || w.length < 2) return null;
        // "LUIZAM" = "LUIZA" + inicial do nome seguinte (o OCR juntou as palavras).
        if (b[0] !== w[0] && b[0].length === w[0].length + 1 && b[0].startsWith(w[0]) && w[1]?.startsWith(b[0].slice(-1))) b = [w[0], b[0].slice(-1), ...b.slice(1)];
        const casa = (x, y) => x === y || y.startsWith(x) || (x.length >= 5 && cvUmaEdicao(x, y));
        if (!casa(b[0], w[0]) || b[0][0] !== w[0][0]) return null;
        let j = 0; const usados = [], extras = [];
        for (const x of b) { const k = w.findIndex((y, i) => i >= j && casa(x, y)); if (k < 0) { extras.push(x); continue; } usados.push(k); j = k + 1; }
        const faltando = w.filter((_, i) => !usados.includes(i));
        if (usados.length < 2 || extras.length > 1) return null;
        // Sobrenome extra só no fim (nome completo do titular no banco); no meio, não é o mesmo nome.
        if (extras.length && b.at(-1) !== extras[0]) return null;
        return { completo: !faltando.length, faltando, extras };
    }
    // Causa de cada pendência: leitura, documento, divergência ou revisão de quem analisa.
    const CV_CAUSAS = { leitura: 'Leitura', documento: 'Documento', divergencia: 'Divergência', revisao: 'Revisão' };
    function cvCausaPendencia(texto, folhaPorOcr = false) {
        const t = String(texto || '');
        // Falta de separação em uma base consolidada é documentação pendente.
        // A expressão 'não foi presumida divergência' não caracteriza divergência.
        if(/^O detalhe do FGTS apresenta salário mensal e adiantamento do 13º consolidados\b/i.test(t)&&/Falta a separação individual dos dois componentes/i.test(t))return 'documento';
        if(/^A contratada declara cálculo até novembro\b/i.test(t)&&/Confirmar a suficiência da justificativa/i.test(t))return 'revisao';
        if (/Leitura (?:do SIGEC|dos encargos|do principal do FGTS|n[ãa]o confirmada)|falha de leitura|Leitura do total por OCR sem confirma[cç][aã]o|pend[eê]ncia de leitura|campos.*codificados/i.test(t)) return 'leitura';
        if (/Encargos calculados sobre a base anual proporcional|conferência individual no pedido conjunto ainda não foi concluída/i.test(t)) return 'revisao';
        if (/lido por OCR no relat[óo]rio digitalizado|titularidade|grafia pr[óo]xima|prov[áa]vel erro de digita|Rubricas sem regra|mais de uma GFD|Adicionais do 13|confira a composi/i.test(t)) return 'revisao';
        if (/folha da primeira parcela ainda n[ãa]o foi associada|N[ãa]o encontrei este trabalhador na folha/i.test(t)) return folhaPorOcr ? 'leitura' : 'documento';
        if (/Somei as rubricas|valores conflitantes|registros conflitantes|CPF lido|trecho lido|ileg[íi]vel|n[ãa]o fecharam|sem leitura segura|releitura/i.test(t)) return 'leitura';
        if (/diferente d|abaixo do piso|Avos da folha|n[ãa]o [ée] o mesmo do ateste|diverg/i.test(t)) return 'divergencia';
        return 'documento';
    }
    function cvFgtsMensalCom13(docs,competencia) {
        const consolidados=new Map();
        for(const d of docs)for(const p of d.paginas||[]){
            const t=p.texto||'';if(!/Rela[cç][aã]o de Tipos de Valor/i.test(t))continue;
            const guia=t.match(/N[uú]mero da Guia\s*:\s*([\d-]{16,20})/i)?.[1];if(!guia)continue;
            const tipos=new Set();
            for(const l of t.split('\n')){
                const m=l.match(/^\s*(\d{2})\/(20\d{2})\s+(11|12)\s*-\s*FGTS\s+(mensal|13[º°o]?\s*sal[aá]rio)\s+\d+\s+([\d.]+,\d{2})/i);
                if(m&&`${m[2]}-${m[1]}`===competencia&&cvCent(m[5])>0)tipos.add(m[3]);
            }
            if(tipos.has('11')&&tipos.has('12'))consolidados.set(guia,{guia,competencia,fonte:cvFonte(d,p),criterio:'Resumo da própria guia contém valores positivos de FGTS mensal (11) e do 13º (12).'});
        }
        return consolidados;
    }
    function cvAnalisar13(documentos, opcoes = {}) {
        const docs = documentos.filter(d => d.incluir && cvClasse(d) !== 'ignorar'), entradas = docs.filter(d => cvClasse(d) !== 'referencia');
        const avisos = [], info = [], por = tipo => cvPartesDoTipo(entradas, tipo);
        const candidatos = por('pedido').map(d => ({ d, p: cvPedido(d) })).filter(x => x.p?.lista.length);
        // A aba de solicitação de uma planilha já analisada só entra se o usuário a marcar como Entrada.
        for (const d of entradas.filter(d => cvPapelDe(d) === 'planilha_analise')) { const p = cvPedido(d); if (p?.lista.length) candidatos.push({ d, p }); }
        const escolhido = opcoes.pedidoId ? candidatos.find(x => x.d.id === opcoes.pedidoId) : candidatos.at(-1);
        if (!escolhido) return { erro: 'Solicitação de resgate não reconhecida nos documentos de entrada. Confira a classificação dos documentos.', avisos, linhas: [], checklist: [] };
        const pedido = escolhido.p;
        // Taxa de encargos já usada pela SGCV neste contrato (memória de Demonstrativos de PROADs anteriores).
        const taxaMemoria = lerJson('cv_taxas_sgcv', {})[cvDig(pedido.contrato)];
        if (taxaMemoria && pedido.pct != null && taxaMemoria.proad !== CV.contexto && Math.abs(taxaMemoria.pct - pedido.pct) > 0.00005) {
            avisos.push(`Taxa de encargos: o pedido informa ${(pedido.pct * 100).toFixed(2).replace('.', ',')}%, mas a SGCV aplicou ${(taxaMemoria.pct * 100).toFixed(2).replace('.', ',')}% a este contrato no PROAD ${taxaMemoria.proad} (Demonstrativo ${taxaMemoria.demonstrativo}). O cálculo usou a taxa da SGCV; confirme se não houve repactuação.`);
            pedido.pctPedido = pedido.pct; pedido.pct = taxaMemoria.pct; pedido.pctOrigem = 'SGCV no PROAD ' + taxaMemoria.proad;
        }
        const identificado=cvIdentificarContexto(escolhido.d,pedido,entradas,opcoes);
        if(identificado.conflitos.length){const erro=identificado.conflitos.join(' ');cvLog('contexto_bloqueado',{erro,identificado,manual:opcoes});return {erro,avisos,linhas:[],checklist:[],identificacao:identificado};}
        const {ano,parcela}=identificado;
        if(identificado.cnpjPendente){const erro='CNPJ da contratada não identificado: a solicitação não traz o campo e nenhuma folha lida informa o empregador.';return {erro,avisos,linhas:[],checklist:[],identificacao:identificado};}
        const contexto = { ano, parcela, conjunto: !!identificado.conjunto, cnpj: identificado.cnpj, contrato: pedido.contrato, empresa: pedido.empresa, proad: CV.contexto,identificacao:identificado };
        const primeira = parcela === '1ª parcela'; let comp = ano ? `${ano}-${primeira ? '11' : '13'}` : '';
        const esclarecimentosAvos=cvEsclarecimentosAvos(documentos,pedido.lista,contexto);
        if(esclarecimentosAvos.size)info.push(`Esclarecimentos da gestão sobre avos localizados para ${esclarecimentosAvos.size} trabalhador(es). O confronto utiliza os avos explicitamente atribuídos à empresa; o período TRT3 e os valores propostos permanecem preservados.`);
        const folhasLidas = por('folha').map(d => cvFolha(d, contexto));
        const todosFolha=folhasLidas.flatMap(f=>f.registros);
        for(const f of todosFolha)f.porOcr=(f.blocos||[]).some(b=>entradas.find(x=>x.id===b.fonte?.documento)?.paginas?.find(p=>p.numero===b.fonte.pagina)?.metodo==='ocr');
        if(contexto.parcela==='integral')for(const f of todosFolha.filter(f=>f.parcelaDocumento==='1ª parcela')){
            const c=cvRecalcularFolha(f,{...contexto,parcela:'1ª parcela'});
            if(cvFolhaFecha(f,c,{...contexto,parcela:'1ª parcela'}))Object.assign(f,c,{basesConferem:true});
        }
        // Folhas sem CPF (Relação de cálculo): o trabalhador é localizado pelo nome completo da solicitação.
        const nomeChave=s=>normalizar(s).replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
        const porNome=new Map();for(const p of pedido.lista){const k=nomeChave(p.nome);porNome.set(k,porNome.has(k)?null:p);}
        for(const f of todosFolha.filter(f=>!f.cpf)){
            let alvo=porNome.get(nomeChave(f.nome));
            // Nome lido por OCR com espaços ou letras trocadas: compara sem espaços e tolera poucas diferenças.
            if(alvo===undefined){
                const junto=s=>nomeChave(s).replace(/ /g,''),jf=junto(f.nome);
                const dist=(a,b)=>{if(Math.abs(a.length-b.length)>3)return 99;let v=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const w=[i];for(let j=1;j<=b.length;j++)w[j]=Math.min(v[j]+1,w[j-1]+1,v[j-1]+(a[i-1]===b[j-1]?0:1));v=w;}return v[b.length];};
                const perto=pedido.lista.map(p=>({p,d:dist(jf,junto(p.nome))})).filter(x=>x.d<=Math.max(1,Math.floor(jf.length*0.08))).sort((a,b)=>a.d-b.d);
                if(perto.length===1||(perto.length>1&&perto[0].d<perto[1].d))alvo=perto[0].p;
            }
            if(alvo===undefined){
                const tf=new Set(nomeChave(f.nome).split(' ').filter(w=>w.length>1));
                const cands=pedido.lista.map(p=>{const tp=nomeChave(p.nome).split(' ').filter(w=>w.length>1),comuns=tp.filter(w=>tf.has(w)).length;return {p,nota:comuns/Math.max(tp.length,tf.size)};}).filter(x=>x.nota>=0.8).sort((a,b)=>b.nota-a.nota);
                alvo=cands.length===1||(cands.length>1&&cands[0].nota>cands[1].nota)?cands[0].p:null;
            }
            if(!alvo){
                // v0.7.6: nome colado a restos do CPF ou da situação ("ROSINEIDEDOSSANTOS SOUZA CAFRSS… Afividade"):
                // compara o nome do pedido com o começo do nome lido, tolerando poucas letras trocadas.
                const jf=nomeChave(f.nome).replace(/ /g,'');
                const notas=pedido.lista.map(p=>{const k=nomeChave(p.nome).replace(/ /g,'');return {p,k,d:cvDistPrefixo(k,jf)};}).sort((a,b)=>a.d-b.d);
                const [m1,m2]=notas;
                if(m1&&m1.k.length>=12&&m1.d<=Math.max(1,Math.floor(m1.k.length*0.12))&&(!m2||m2.d-m1.d>=2)){alvo=m1.p;f.nomeAproximado=true;}
            }
            if(alvo){f.cpf=alvo.cpf;f.cpfPeloNome=true;f.normalizacoes=[...(f.normalizacoes||[]),f.nomeAproximado?`A folha não traz CPF legível; o trabalhador foi localizado pelo nome lido (“${f.nome}”), com poucas letras diferentes do pedido.`:'A folha não traz CPF; o trabalhador foi localizado pelo nome igual ao da solicitação.'];}
        }
        // v0.7.6: CPF lido com um ou dois dígitos trocados pelo OCR (874… no lugar de 974…): vale o CPF do pedido
        // quando o nome lido é o mesmo e nenhum outro trabalhador do pedido é compatível.
        const cpfsPedido=new Set(pedido.lista.map(p=>p.cpf));
        for(const f of todosFolha.filter(f=>f.cpf&&!cpfsPedido.has(f.cpf))){
            const jf=nomeChave(f.nome).replace(/ /g,'');
            const cands=pedido.lista.filter(p=>{const jp=nomeChave(p.nome).replace(/ /g,'');return (jp===jf||cvUmaEdicao(jp,jf))&&cvTrocasDigitos(f.cpf,p.cpf,2);});
            if(cands.length===1){f.cpfLidoOcr=f.cpf;f.normalizacoes=[...(f.normalizacoes||[]),`CPF lido na folha ${cvFmtCpf(f.cpf)} corrigido para ${cvFmtCpf(cands[0].cpf)}: o nome é o mesmo do pedido e a diferença é só de dígito trocado pelo OCR.`];f.cpf=cands[0].cpf;}
        }
        const parcelaCompativel=pf=>!pf||pf===parcela||(parcela==='integral'&&pf==='2ª parcela')||(parcela==='2ª parcela'&&pf==='integral');
        const compatibilidadeFolha=f=>f.ano!==ano?'Exercício diferente do pedido':!parcelaCompativel(f.parcelaDocumento)?(f.parcelaDocumento==='1ª parcela'?'Folha da 1ª parcela (adiantamento), que não serve para este pedido':'Folha do 13º de dezembro, que não serve para o pedido da 1ª parcela'):f.cnpj&&contexto.cnpj&&f.cnpj!==contexto.cnpj?'CNPJ do empregador diferente do pedido':'';
        const folhasRejeitadas=todosFolha.filter(f=>compatibilidadeFolha(f)).map(f=>({cpf:f.cpf,nome:f.nome,cnpj:f.cnpj,ano:f.ano,parcela:f.parcelaDocumento,motivo:compatibilidadeFolha(f),fonte:f.fonte}));
        if(folhasRejeitadas.length){
            const porMotivo=new Map();for(const f of folhasRejeitadas){const k=f.motivo+'|'+f.fonte.numero;porMotivo.set(k,(porMotivo.get(k)||0)+1);}
            avisos.push('Folhas que ficaram de fora, com o motivo: '+[...porMotivo].map(([k,n])=>{const [m,doc]=k.split('|');return `${n} registro(s) do doc. ${doc} (${m.charAt(0).toLowerCase()+m.slice(1)})`;}).join('; ')+'. Isso é esperado quando o PROAD traz folhas das duas parcelas.');
        }
        const folhasComp = todosFolha.filter(f=>!compatibilidadeFolha(f));
        for(const f of folhasComp){
            if(contexto.parcela==='integral'&&(f.parcelaDocumento==='2ª parcela'||f.parcelaDocumento==='integral'&&f.antecipacao>0)&&!f.folhaPrimeiraParcela){
                const anteriores=todosFolha.filter(x=>x.cpf===f.cpf&&x.parcelaDocumento==='1ª parcela'&&x.ano===ano&&x.cnpj===contexto.cnpj);
                if(anteriores.length===1)f.folhaPrimeiraParcela=anteriores[0];
                // v0.7.6: o mesmo bloco lido duas vezes (leitura inicial e alternativa) não impede a associação.
                else if(anteriores.length>1){
                    const valor=x=>x.liquido??(x.basesConferem?x.liquidoCalculado:null)??x.parcela;
                    const fechados=anteriores.filter(x=>x.basesConferem),base=fechados.length?fechados:anteriores;
                    if(cvUnique(base.map(valor)).length===1&&new Set(base.map(x=>x.fonte?.documento+'|'+x.fonte?.pagina)).size===1)
                        f.folhaPrimeiraParcela=[...base].sort((a,b)=>Number(b.liquido!=null)-Number(a.liquido!=null))[0];
                }
            }
        }
        const folhas = cvAgregarRegistros([folhasComp], 'folha');
        const s5Lidos = por('s5001').map(d => cvS5001(d, contexto)), s5 = cvAgregarRegistros(s5Lidos.map(x => [...x.registros.values()]), 's5001');
        const auxInssLidos=por('s5001').map(d=>cvRelatorioInssEmpresa(d,contexto,[...folhas.mapa.values()])),
            auxInss=cvAgregarRegistros(auxInssLidos.map(x=>[...x.registros.values()]),'inssEmpresa');
        avisos.push(...auxInssLidos.flatMap(x=>x.avisos));
        if(auxInss.mapa.size)info.push(auxInss.mapa.size+' trabalhador(es) associado(s) ao relatório anual de INSS da empresa, por matrícula e nome. Fonte auxiliar separada do S-5001; páginas mensais não utilizadas.');
        avisos.push(...folhasLidas.flatMap(x => x.avisos), ...s5Lidos.flatMap(x => x.avisos));
        const fgDocs = por('fgts'), fgPags = cvPaginas(fgDocs, t => t.replace(/13[º°]\s*\//g, '13/'));
        const fg = CVPrev.lerFgts(fgPags);
        const revisoesFgtsOcr=cvAplicarCamposFgtsOcr(fg,fgDocs);
        if(revisoesFgtsOcr.length)info.push(`${revisoesFgtsOcr.length} registro(s) do FGTS recuperado(s) por duas leituras da mesma imagem, com CPF válido e fechamento do principal. Totais e encargos acessórios não foram presumidos.`);
        // No FGTS Digital, o 13º (inclusive a 1ª parcela) é recolhido na competência 13; a 11 vale para guias antigas.
        if (primeira && ano && ![...fg.guias.values()].some(g => g.competencias.has(comp)) && [...fg.guias.values()].some(g => g.competencias.has(`${ano}-13`))) comp = `${ano}-13`;
        const fgDummy = 0, guias = [...fg.guias.values()].filter(g => g.competencias.has(comp)
            && (!contexto.cnpj || g.empregadorRaiz === contexto.cnpj.slice(0, 8)));
        const numeros = new Set(guias.map(g => g.numero));
        const fgtsLeituraCompleta = guias.length > 0 && fgDocs.every(d => !d.erro && d.paginas.every(p => !p.erro))
            && guias.every(g => g.qtd > 0 && new Set(fg.linhas.filter(l=>l.guia===g.numero).map(l=>l.cpf)).size === g.qtd);
        // O detalhe da GFD pode vir pela filial (mesma raiz do CNPJ da contratada).
        const fgMensalCom13=primeira?cvFgtsMensalCom13(fgDocs,comp):new Map();
        const linhasFg = fg.linhas.filter(l => l.comp === comp && numeros.has(l.guia) && (!contexto.cnpj || !l.estab || cvDig(l.estab).slice(0, 8) === contexto.cnpj.slice(0, 8)));
        const fgPorCpf = new Map(), vistasFg = new Set(),fgInseguros=new Map();
        for (const l of linhasFg) {
            if(cvFgtsPrincipalOcrInseguro(l)){if(!fgInseguros.has(l.cpf))fgInseguros.set(l.cpf,[]);fgInseguros.get(l.cpf).push(l);continue;}
            const key = `${l.guia}|${l.cpf}|${l.comp}|${l.base}|${l.fgts}|${l.tipo}|${l.tomador}`; if (vistasFg.has(key)) continue; vistasFg.add(key);
            if (!fgPorCpf.has(l.cpf)) fgPorCpf.set(l.cpf, { cpf: l.cpf, base: 0, fgts: 0, fontes: [], guias: [] });
            const a = fgPorCpf.get(l.cpf); a.base += l.base; a.fgts += l.fgts; a.fontes.push(...(l.fontes || [])); a.guias.push(l.guia);
            if(l.revisaoPrincipalOcr)(a.revisoesOcr||(a.revisoesOcr=[])).push(l.revisaoPrincipalOcr);
        }
        for(const [cpf,registros] of fgInseguros){
            if(!fgPorCpf.has(cpf))fgPorCpf.set(cpf,{cpf,base:null,fgts:null,fontes:registros.flatMap(l=>l.fontes||[]),guias:cvUnique(registros.map(l=>l.guia))});
            Object.assign(fgPorCpf.get(cpf),{erroLeitura:true,leiturasInseguras:registros});
        }
        for(const r of fgPorCpf.values()){
            if(new Set(r.guias).size>1)r.conflito=true;
            if(r.guias.length&&r.guias.every(g=>fgMensalCom13.has(g))&&linhasFg.filter(l=>l.cpf===r.cpf).every(l=>/^Mensal$/i.test(l.tipo||'')))
                r.consolidacaoMensal13=r.guias.map(g=>fgMensalCom13.get(g));
        }
        // Mesma cobrança e mesmo valor são necessários; título 'comprovante' não basta.
        const gfdChecks = guias.map(g => {
            const gs = fg.gfds.filter(x => x.identificador === g.numero && x.competencia === comp);
            const guia = gs.length === 1 ? gs[0] : null;
            const pagamento = guia ? CVPrev.vincularPagamentoPrev({ ...guia, competencia: primeira ? comp : `${ano}-12` }, fg.comprovantes) : { sim: null, obs: 'GFD da mesma cobrança não localizada.' };
            let totalOk=guia?cvEq(guia.valor,g.total):null,observacaoTotal='';
            if(guia&&g.temConsignado){
                const soma=guia.valorFgts!=null&&guia.valorConsignado!=null?guia.valorFgts+guia.valorConsignado:null;
                totalOk=soma==null||g.totalDocumento==null?null:cvEq(soma,guia.valor)&&cvEq(guia.valor,g.totalDocumento)&&cvEq(guia.valorFgts,g.total);
                observacaoTotal=`FGTS e consignado separados: GFD R$ ${cvRs(guia.valorFgts)} + R$ ${cvRs(guia.valorConsignado)}; total R$ ${cvRs(guia.valor)}. Detalhe: FGTS R$ ${cvRs(g.total)}; total R$ ${cvRs(g.totalDocumento)}.`;
                if(totalOk===false&&fgDocs.some(d=>d.paginas.some(p=>p.metodo==='ocr'&&(p.texto||'').includes(g.numero)))){totalOk=null;observacaoTotal+=' Leitura do total por OCR sem confirmação; conferir a imagem antes de concluir divergência documental.';}
            }
            return { numero: g.numero, guia, detalhe: g, pagamento, totalOk,observacaoTotal };
        });
        // O contrato aparece com formatos diferentes (23SR001, SR23001, 10.012/2025): comparam-se os dígitos.
        const digitosContrato=(contexto.identificacao?.contratos?.length?contexto.identificacao.contratos:[contexto.contrato]).map(c=>cvDig(c)).filter(x=>x.length>=4);
        const exameSigec = por('sigec').map(d=>{
            const inicio=(d.texto||'').slice(0,3000),m=cvExtrairMetadados(d);
            // v0.7.9: cabeçalho lido por OCR ("23SROO01", "Contrato: 001/2023", CNPJ cortado): letras O viram zero, o
            // contrato vale também no formato número/ano e o CNPJ vale pela raiz e filial quando o final não foi lido.
            const ocrCab=inicio.toUpperCase().replace(/(?<=[0-9SR])O|O(?=[0-9])/g,'0');
            const cnpjOk=!!contexto.cnpj&&(m.cnpj===contexto.cnpj||cvDig(inicio).includes(contexto.cnpj)||cvDig(ocrCab).includes(contexto.cnpj.slice(0,12)));
            const numeroAno=(contexto.identificacao?.contratos?.length?contexto.identificacao.contratos:[contexto.contrato]).flatMap(c=>{const k=String(c||'').toUpperCase().replace(/[\s.\-\/]/g,''),x=k.match(/^(\d{2})SR(\d{3})$/)||k.match(/^SR(\d{2})(\d{3})$/);return x?[[x[2],'20'+x[1]]]:[];});
            const contratoOk=!!digitosContrato.length&&(inicio.split(/\s+/).some(t=>digitosContrato.includes(cvDig(t)))||ocrCab.split(/\s+/).some(t=>digitosContrato.includes(cvDig(t)))
                ||numeroAno.some(([n,a])=>new RegExp('CONTRATO\\s*:?\\s*'+n+'\\s*/\\s*'+a+'\\b').test(ocrCab)));
            const cnpjValido=c=>{const d=cvDig(c);if(d.length!==14||/^(\d)\1+$/.test(d))return false;const dv=(b,p)=>{const r=p.reduce((s,w,i)=>s+Number(b[i])*w,0)%11;return r<2?0:11-r;};return dv(d,[5,4,3,2,9,8,7,6,5,4,3,2])===Number(d[12])&&dv(d,[6,5,4,3,2,9,8,7,6,5,4,3,2])===Number(d[13]);};
            const outroCnpj=!!m.cnpj&&m.cnpj!==contexto.cnpj&&cnpjValido(m.cnpj)&&!cnpjOk, semCabecalho=!/Contrato\s*:|CNPJ/i.test(inicio);
            return {d,cnpjOk,contratoOk,outroCnpj,semCabecalho};
        });
        const algumConferido=exameSigec.some(x=>x.cnpjOk&&x.contratoOk);
        const sigs=exameSigec.filter(x=>{
            if(x.cnpjOk&&x.contratoOk)return true;
            // "Parte 2" do mesmo relatório começa sem o cabeçalho: entra junto com a parte conferida.
            if(algumConferido&&x.semCabecalho&&!x.outroCnpj){info.push(`Relatório do SIGEC (doc. ${x.d.doc.numero}) sem cabeçalho: tratado como continuação da parte já conferida.`);return true;}
            avisos.push(`Relatório do SIGEC (doc. ${x.d.doc.numero}): ${!x.contratoOk?'o contrato':'o CNPJ'} não confere com o pedido, então o saldo dele não foi usado.`);
            return false;
        }).map(x=>x.d); let saldo = null; const falhasSaldo=new Map();
        // Relatório em várias partes (Parte 1, Parte 2...): os trabalhadores de todas as partes entram juntos.
        for (const sig of sigs) {
            const s = lerSigec(sig.texto || ''), digitalizado = (sig.paginas || []).some(p => p.metodo === 'ocr');
            // Relatório digitalizado: vale a leitura conferida pelo "Total Retido" de cada trabalhador.
            if (digitalizado) {
                let lidos = 0, semFechar = 0;
                for (const [k, v] of lerSigecOcr(sig.texto || '')) {
                    if (v.naoFecha) { semFechar++; falhasSaldo.set(k,{...v,fonte:cvFonte(sig,(sig.paginas||[]).find(p=>new RegExp('\\(\\s*'+cvDig(k).split('').join('[\\s.,-]*')+'\\s*\\)').test(p.texto||'')))}); if (!s.get(k)?.r13) s.delete(k); continue; }
                    s.set(k, v); lidos++;
                }
                for(const pg of sig.paginas||[])if(pg.revisaoSaldoOcr?.versao==='cv-saldo-consenso-v1')for(const cpf of cvUnique([...(pg.revisaoSaldoOcr.cpfs||[]),...(pg.revisaoSaldoOcr.registros||[]).map(r=>r.cpf)])){
                    const registro=pg.revisaoSaldoOcr.registros?.find(r=>r.cpf===cpf),c=cvConsensoSaldoOcr(pg.revisaoSaldoOcr.leituras,cpf)||cvConsensoSaldoOcr(registro?.leituras,cpf);if(!c)continue;const k=cvFmtCpf(cpf);
                    s.set(k,{...c.valor,criterioSaldo:'Duas releituras concordantes da imagem, com soma das rubricas igual ao total retido impresso.'});falhasSaldo.delete(k);
                }
                lidos=[...s.values()].filter(v=>v.r13).length;semFechar=[...s.values()].filter(v=>v.naoFecha).length;
                info.push(`Relatório do SIGEC (doc. ${sig.doc.numero}) digitalizado: o saldo de ${lidos} trabalhador(es) foi lido por OCR e conferido pela soma das rubricas com o "Total Retido" impresso.${semFechar ? ` Em ${semFechar}, a soma não bateu; esses ficam sem saldo e precisam de conferência manual.` : ''}`);
            }
            for(const [k,v] of s){v.fonte=cvFonte(sig,(sig.paginas||[]).find(p=>new RegExp('\\(\\s*'+cvDig(k).split('').join('[\\s.,-]*')+'\\s*\\)').test(p.texto||'')));if(v.r13)falhasSaldo.delete(k);}
            if (!saldo) saldo = s; else for (const [k, v] of s) if (!saldo.has(k)) saldo.set(k, v);
        }
        if (!sigs.length) avisos.push('Não há relatório de saldo legível do SIGEC nos documentos usados. Sem ele, cada proposta fica limitada ao pedido e ao valor pago, e o saldo retido precisa ser conferido antes da liberação.');
        // v0.7.6: folha digitalizada que não fecha porque o OCR trocou dígitos: confere com o S-5001 e o detalhe da GFD,
        // que são documentos de texto. Só muda o que fecha por inteiro; o resto continua pendente como antes.
        const fonteExata = fonte => !!fonte && fonte.metodo !== 'ocr';
        const triangulados = [];
        for (const p of pedido.lista) {
            const f = folhas.mapa.get(p.cpf), e = s5.mapa.get(p.cpf), g = fgPorCpf.get(p.cpf);
            if (!f || !f.porOcr || f.basesConferem || primeira) continue;
            if (!e || e.conflito || e.base == null || e.inss == null || !fonteExata(e.fonte)) continue;
            if (!g || g.conflito || g.base == null || !(g.fontes || []).length || !g.fontes.every(fonteExata)) continue;
            const t = cvTriangularFolha(f, { baseInss: e.base, inss: e.inss, baseFgts: g.base, fgts: g.fgts }, { baseInss: 'base do S-5001', inss: 'desconto no S-5001', baseFgts: 'base no detalhe da GFD' }, contexto);
            if (t) { folhas.mapa.set(p.cpf, t); const i = folhasComp.indexOf(f); if (i >= 0) folhasComp[i] = t; triangulados.push(t); }
        }
        // Pedido integral: o desconto da 1ª parcela na folha de dezembro, já conferida com S-5001 e GFD, é o valor da 1ª parcela.
        let primeirasCorrigidas = 0;
        if (contexto.parcela === 'integral') for (const [cpf, f] of folhas.mapa) {
            const f1 = f.folhaPrimeiraParcela, e = s5.mapa.get(cpf), g = fgPorCpf.get(cpf);
            const ocr1 = f1 && (f1.porOcr || entradas.find(x => x.id === f1.fonte?.documento)?.paginas?.find(pg => pg.numero === f1.fonte?.pagina)?.metodo === 'ocr');
            if (!f1 || !ocr1 || !f.basesConferem || !(f.antecipacao > 0) || !e || !g) continue;
            if (f.baseInssCalculada !== e.base || f.baseFgtsCalculada !== g.base) continue;
            if (f1.basesConferem && f1.bruto13 === f.antecipacao) continue;
            const ancora = `desconto da 1ª parcela na folha de dezembro (pág. ${f.fonte?.pagina}), conferida com S-5001 e GFD`;
            const t1 = cvTriangularFolha(f1, { bruto: f.antecipacao, baseFgts: f.antecipacao }, { bruto: ancora, baseFgts: ancora }, contexto, { mesmoFechada: true });
            if (t1) { f.folhaPrimeiraParcela = t1; primeirasCorrigidas++; }
        }
        // v0.7.9: folha conferida (rubricas, bases e líquido fecham) sem o valor da parcela gravado pelo leitor do layout:
        // a parcela é a soma das rubricas com o peso de cada uma, a mesma conta que os outros layouts fazem.
        // v0.7.9: bloco da folha digitalizada sem CNPJ legível: vale o da contratada quando ele aparece no mesmo documento
        // (no texto ou em outro bloco já lido com o CNPJ certo).
        const cnpjDoc = new Map();
        for (const [cpf, f] of folhas.mapa) {
            if (!cpf || f.cnpj || !contexto.cnpj || !f.fonte?.documento) continue;
            const doc = f.fonte.documento;
            if (!cnpjDoc.has(doc)) {
                const dd = entradas.find(x => x.id === doc), t = cvDig(dd?.texto || (dd?.paginas || []).map(p => p.texto).join(' '));
                cnpjDoc.set(doc, todosFolha.some(x => x.fonte?.documento === doc && x.cnpj === contexto.cnpj) || t.includes(contexto.cnpj) || t.includes(contexto.cnpj.slice(0, 8)));
            }
            if (cnpjDoc.get(doc)) { f.cnpj = contexto.cnpj; f.normalizacoes = [...(f.normalizacoes || []), 'CNPJ não legível no bloco do trabalhador; vale o da contratada, que aparece no mesmo documento da folha.']; }
        }
        let parcelasRecompostas = 0;
        for (const [cpf, f] of folhas.mapa) {
            if (!cpf || !f.basesConferem || f.parcela != null || !f.rubricas?.length || f.desconhecidas?.length) continue;
            const c = cvRecalcularFolha(f, contexto);
            if (c.parcela == null || c.parcela <= 0 || (f.liquidoCalculado != null && c.liquidoCalculado !== f.liquidoCalculado)) continue;
            f.parcela = c.parcela; parcelasRecompostas++;
            f.normalizacoes = [...(f.normalizacoes || []), `Valor da parcela recomposto pelas rubricas da folha (R$ ${cvRs(c.parcela)}), porque o layout não o traz pronto.`];
        }
        if (parcelasRecompostas) info.push(`Folha: em ${parcelasRecompostas} trabalhador(es), o valor da parcela foi recomposto pelas rubricas, porque o layout da folha não o traz pronto.`);
        if (triangulados.length || primeirasCorrigidas) info.push(`Folha digitalizada: o OCR trocou dígitos parecidos (como 8 e 9) em ${triangulados.length + primeirasCorrigidas} bloco(s). Os valores certos vieram do S-5001 e do detalhe da GFD, que são documentos de texto, e a folha passou a fechar em rubricas, bases e líquido. Cada troca está na memória (aba Leituras corrigidas).`);
        // v0.7.6: valor do FGTS impresso lido com dígito trocado ou a mais, quando a base da folha é a mesma da GFD.
        for (const [cpf, f] of [...folhas.mapa]) {
            const g = fgPorCpf.get(cpf);
            if (!f.porOcr || !f.basesConferem || !g || g.conflito || g.fgts == null || f.fgts == null || f.fgts === g.fgts || f.baseFgtsCalculada !== g.base) continue;
            if (!(g.fontes || []).length || !g.fontes.every(fonteExata)) continue;
            const t = cvTrocasValor(f.fgts, g.fgts) || (cvUmaEdicao(String(f.fgts), String(g.fgts)) && Math.abs(Math.round(g.base * 0.08) - g.fgts) <= 1 ? ['um dígito a mais ou a menos'] : null);
            if (!t) continue;
            const novo = { ...f, fgts: g.fgts, correcoesOcr: [...(f.correcoesOcr || []), { campo: 'FGTS impresso', lido: f.fgts, corrigido: g.fgts, trocas: t, ancora: 'detalhe da GFD, com a mesma base da folha', pagina: f.fonte?.pagina ?? null }],
                normalizacoes: [...(f.normalizacoes || []), `FGTS impresso na folha lido como R$ ${cvRs(f.fgts)}; a base é a mesma da GFD, e o valor é R$ ${cvRs(g.fgts)} (dígito trocado pelo OCR).`] };
            folhas.mapa.set(cpf, novo); const i = folhasComp.indexOf(f); if (i >= 0) folhasComp[i] = novo;
            triangulados.push(novo);
        }
        const custos = por('custos').map(d => cvCustos(d, contexto));
        for (const c of custos) if (!c.compativel) avisos.push(c.motivo);
        for (const p of pedido.lista) { const f = folhas.mapa.get(p.cpf); if (f) f.nomePedido = p.nome; }
        const pagamentos = por('pagamento').flatMap(d => cvPagamentoEmpregado(d, [...folhas.mapa.values()],contexto));
        let dctf = null;
        try {
            const documentosDctf = por('dctfweb').filter(d => {
                const periodos = [...(d.texto || '').matchAll(/Per[ií]odo (?:de )?[Aa]pura[cç][aã]o\s*:?\s*(\d{2}\/\d{4}|20\d{2})\b/gi)].map(m=>m[1]);
                return !periodos.length || periodos.includes(String(ano));
            });
            const pgs = cvPaginas(documentosDctf); if (pgs.length) {
                const dadosCompletos = CVPrev.lerDctfPrev(pgs), anuais=dadosCompletos.darfs.filter(d=>[`${ano}-13`,String(ano)].includes(d.pa));
                // Um mesmo anexo pode trazer DARFs mensais e o anual. A identificação é pelo PA lido,
                // sem reclassificar um DARF mensal como anual ou perder seus dados de auditoria.
                const dados=anuais.length?{...dadosCompletos,darfs:anuais}:dadosCompletos;
                const outros=dadosCompletos.darfs.filter(d=>!anuais.includes(d));
                const resultado = CVPrev.conferirDctfPrev(dados, { cnpj: contexto.cnpj, competencia: `${ano}-13` });
                dctf = { dados, ...(anuais.length?{outrosDarfs:outros}:{}), ...resultado };
                if(anuais.length&&outros.length)info.push(`${anuais.length} DARF(s) do período anual ${ano} usado(s) na conferência. ${outros.length} DARF(s) mensal(is) do mesmo anexo ficaram separados: ${cvUnique(outros.map(d=>d.pa)).join(', ')}.`);
                // Competência vazia nunca valida o exercício anual.
                if (!dados.declaracoes.some(d => d.pa === `${ano}-13`)) {
                    for (const k of ['DARF2', 'DARF4', 'DARF5', 'DARF6']) if (dctf.checklist[k]?.sim === 'SIM') dctf.checklist[k] = { sim: '', obs: 'Período anual do exercício não identificado; revisar os relatórios.' };
                }
            }
        } catch (e) { avisos.push('DARF/DCTFWeb: ' + e.message); }
        const cond = por('condicionante').at(-1), exameAteste=cond?cvLerAteste(cond,pedido.lista,contexto):null, postos=exameAteste?.postos||null;
        if(exameAteste?.avisos.length)avisos.push(...exameAteste.avisos);
        const demDoc = docs.filter(d => cvPapelDe(d) === 'demonstrativo').at(-1), dem = demDoc ? lerDemonstrativo(demDoc.texto) : null;
        const vistos = new Set(), linhas = [], contagemCpf = new Map();
        for(const p of pedido.lista)contagemCpf.set(p.cpf,(contagemCpf.get(p.cpf)||0)+1);
        // Se a maioria do pedido não aparece no detalhe da GFD, o problema é de leitura, não de recolhimento:
        // ninguém é indeferido por isso, e a ausência vira pendência.
        const ausentesGfd = pedido.lista.filter(p => !fgPorCpf.has(p.cpf)).length;
        const gfdSuspeita = fgtsLeituraCompleta && pedido.lista.length > 2 && ausentesGfd > pedido.lista.length / 2;
        if (gfdSuspeita) avisos.push(`O detalhe da GFD foi lido, mas ${ausentesGfd} de ${pedido.lista.length} trabalhadores do pedido não aparecem nele. Isso indica leitura incompleta ou guia de outro estabelecimento; por isso ninguém foi indeferido por ausência no FGTS. Confira a guia antes de concluir.`);
        const encargos1aComprovados = primeira && ['SIM', 'NA'].includes(dctf?.checklist?.DARF4?.sim) && gfdChecks.some(x => x.pagamento?.sim === 'SIM');
        if (primeira && encargos1aComprovados) info.push('1ª parcela com DCTFWeb do 13º quitada e GFD paga nos autos: os encargos entram na proposta, como a SGCV faz depois do prazo de recolhimento.');
        // Datas em que o relatório do SIGEC registra liberações deste PROAD (para reconhecer números digitados errado).
        const datasProadSigec = new Set(saldo ? [...saldo.values()].flatMap(v => [v.r13, v.enc].filter(Boolean)).flatMap(r => (r.libs || []).filter(l => l.proad === CV.contexto).map(l => l.data)) : []);
        const folhaCobertura = pedido.lista.length ? pedido.lista.filter(p => folhas.mapa.has(p.cpf)).length / pedido.lista.length : 0;
        // Folha lida por OCR: quem não aparece pode ser falha de leitura, então não há proposta automática de indeferimento.
        const folhaPorOcr = por('folha').some(d => d.paginas.some(p => p.metodo === 'ocr'));
        for (const p of pedido.lista) {
            const pendencias = [], evidencias = [], f = folhas.mapa.get(p.cpf), e = s5.mapa.get(p.cpf), g = fgPorCpf.get(p.cpf);
            const primeiraDisponivel=!f&&contexto.parcela==='integral'?todosFolha.find(x=>x.cpf===p.cpf&&x.parcelaDocumento==='1ª parcela'&&x.ano===ano&&x.cnpj===contexto.cnpj):null;
            const fgtsRescisao=primeiraDisponivel?fg.linhas.filter(l=>l.cpf===p.cpf&&/Rescis[óo]rio|Verba Indenizat[óo]ri/i.test(l.tipo)&&String(l.comp).startsWith(String(ano))):[];
            if (contagemCpf.get(p.cpf)>1) pendencias.push('CPF repetido na solicitação: proposta de valor suspensa para evitar duplicação.'); vistos.add(p.cpf);
            if (!CVPrev.cpfValidoPrev(p.cpf)) pendencias.push('CPF com dígito verificador inválido.');
            if (f?.conflito) pendencias.push('Folhas com valores conflitantes para o mesmo CPF.');
            if (e?.conflito) pendencias.push('S-5001 com registros conflitantes para o mesmo CPF.');
            if (!f) {
                const mesmoNome=folhasComp.filter(x=>nomeChave(x.nome).replace(/ /g,'')===nomeChave(p.nome).replace(/ /g,''));
                pendencias.push(primeiraDisponivel?`Folha da 1ª parcela localizada (${cvFonteTxt(primeiraDisponivel.fonte)}), com parcela de R$ ${cvRs(primeiraDisponivel.parcela)}. A conferência individual no pedido conjunto ainda não foi concluída; verificar os documentos de recolhimento e de rescisão antes de propor a liberação.`:mesmoNome.length?`O nome aparece na folha, mas o CPF lido (${cvUnique(mesmoNome.map(x=>cvFmtCpf(x.cpf)||'ilegível')).join(', ')}) difere do pedido (${cvFmtCpf(p.cpf)}). A associação ficou pendente: conferir a identificação na imagem.`:'Não encontrei este trabalhador na folha do 13º desta parcela; sem a folha, não dá para saber quanto foi pago.');
            }
            else {
                if (f.desconhecidas.length) pendencias.push('Rubricas sem regra: ' + f.desconhecidas.map(x => `${x.codigo} ${x.descricao}`).join('; '));
                if (!f.basesConferem) pendencias.push('Somei as rubricas da folha e o resultado não bateu com as bases ou com o líquido impressos. Pode ser erro de leitura ou rubrica fora do padrão: confira a folha deste trabalhador.');
                evidencias.push({ tipo: 'folha', fonte: f.fonte });
            }
            // Leitura que não fecha internamente não prova divergência do documento externo.
            const fgtsSemSeparacao13=!!(primeira&&g?.consolidacaoMensal13&&!cvEq(f?.baseFgtsCalculada,g.base));
            if(fgtsSemSeparacao13)pendencias.push(`O detalhe do FGTS apresenta salário mensal e adiantamento do 13º consolidados na competência ${comp}. A base individual lida é R$ ${cvRs(g.base)}; a folha deste pedido mostra apenas o 13º de R$ ${cvRs(f?.baseFgtsCalculada)}. Falta a separação individual dos dois componentes; não foi presumida divergência de recolhimento.`);
            const fgOk = fgtsSemSeparacao13?null:(f?.basesConferem && g && !g.conflito && !g.erroLeitura && f.baseFgtsCalculada != null && f.fgts != null && !f.conflito && !f.erroLeitura ? cvEq(f.baseFgtsCalculada, g.base) && cvEq(f.fgts, g.fgts) : null)
                // v0.7.6: FGTS impresso ilegível: a base reconstruída igual à da GFD e o depósito da GFD em 8% da base bastam.
                ?? (f?.basesConferem && g && !g.conflito && !g.erroLeitura && f.fgts == null && !f.conflito && !f.erroLeitura && g.fgts != null && cvEq(f.baseFgtsCalculada, g.base) && Math.abs(Math.round(g.base * 0.08) - g.fgts) <= 1 ? true : null);
            const s5ocr = e?.fonte?.metodo === 'ocr', igualOcr = (a, b) => cvEq(a, b) || (s5ocr && !!cvTrocasValor(b, a, 2));
            const inssOk = f?.basesConferem && e && f.baseInssCalculada != null && f.inss != null && !e.conflito && e.base != null && e.inss != null && !f.conflito ? igualOcr(f.baseInssCalculada, e.base) && igualOcr(f.inss, e.inss) : null;
            const relatorioInssEmpresa=auxInss.mapa.get(p.cpf)||null;
            const inssEmpresaOk=f?.basesConferem&&relatorioInssEmpresa?.leituraConfirmada&&!relatorioInssEmpresa.conflito
                ?cvEq(f.baseInssCalculada,relatorioInssEmpresa.base)&&cvEq(f.inss,relatorioInssEmpresa.inss):null;
            const posto = postos?.get(cvFmtCpf(p.cpf))?.postoLocal || '';
            // v0.7.14: compara o núcleo do posto, sem carga horária, GAF, "com acúmulo" e conectivos; o menor tem de estar contido no maior.
            const nucleoPosto = x => tokensPosto(x).split(' ').filter(w => w && !/^\d+h?$|^\d+x\d+$/.test(w) && !['+', 'gaf', 'acumulo', 'acum', 'com', 'de', 'da', 'do', 'e', 'funcao'].includes(w));
            const postoCompativel = (a, b) => { const x = new Set(nucleoPosto(a)), y = new Set(nucleoPosto(b)); if (x.size < 2 || y.size < 2) return false; const [m, M] = x.size <= y.size ? [x, y] : [y, x]; return [...m].every(w => M.has(w)); };
            const postoOk = posto ? tokensPosto(p.postoLocal) === tokensPosto(posto) || postoCompativel(p.postoLocal, posto) : null;
            if (postoOk === false) pendencias.push('O posto ou a cidade do pedido não é o mesmo do ateste da DIGEST.');
            const vinculoCustos=cvVincularCusto(custos,p,contexto,postoOk===false?'':posto),custo=vinculoCustos.custo;
            if(custo&&p.cidadeAproximada)pendencias.push(`A cidade do pedido (${p.municipio}) foi associada a ${p.cidadeAproximada} na planilha de custos, pela grafia próxima; confira.`);
            const avos = p.datasAmbiguas ? null : cvAvos(p.inicio,p.fim,ano);
            const esclarecimentoAvos=esclarecimentosAvos.get(p.cpf);
            const exameCct=cvConferirCct(p,f,custo,esclarecimentoAvos?.avosEmpresa??avos,contexto);
            if(esclarecimentoAvos){
                exameCct.avosPeriodo=avos;exameCct.avosReferencia=esclarecimentoAvos.avosEmpresa;exameCct.justificativaAvos=esclarecimentoAvos;
                exameCct.criterioCct+=` Avos da empresa: ${esclarecimentoAvos.avosEmpresa}/12; INSS: ${esclarecimentoAvos.avosInss}/12, conforme ${cvFonteTxt(esclarecimentoAvos.fonte)}. Período TRT3: ${avos??'não calculado'}/12.`;
                evidencias.push({tipo:'esclarecimento_avos',fonte:esclarecimentoAvos.fonte});
            }
            const {esperado,baseCctOk,parcelaDevidaOk}=exameCct;
            if(!custo)pendencias.push(vinculoCustos.motivo);
            else if(custo.vigenciaPendente)pendencias.push('Vigência de aplicação dos custos não identificada; confirmar o instrumento coletivo.');
            if(baseCctOk===false)pendencias.push(`Salário-base R$ ${cvRs(f.salarioMes)} abaixo do piso da planilha R$ ${cvRs(custo.base)}; revisar CCT e vigência.`);
            if(exameCct.avosOk===false)pendencias.push(esclarecimentoAvos?`Avos da folha (${exameCct.avosFolha}) diferentes dos avos atribuídos à empresa (${esclarecimentoAvos.avosEmpresa}) no esclarecimento ${cvFonteTxt(esclarecimentoAvos.fonte)}; conferir afastamentos e alocação.`:`Avos da folha (${exameCct.avosFolha}) diferentes dos avos do período TRT3 (${avos}); conferir afastamentos e alocação.`);
            if(exameCct.base13Ok===false)pendencias.push('Rubrica básica do 13º abaixo do salário-base proporcional aos avos da folha; revisar leitura e cálculo.');
            else if(exameCct.base13Ok==null&&exameCct.base13!=null&&exameCct.baseEsperada!=null&&exameCct.base13>exameCct.baseEsperada+1)pendencias.push(`O 13º da folha (R$ ${cvRs(exameCct.base13)}) é maior que o salário-base proporcional (R$ ${cvRs(exameCct.baseEsperada)}): em geral, a rubrica inclui adicionais fixos, como insalubridade e GAF. Confira a composição.`);
            if(exameCct.adicionaisARevisar)pendencias.push(exameCct.adicionaisNaRubricaBasica?`Adicionais do 13º: R$ ${cvRs(exameCct.adicionaisNaRubricaBasica)} somados na rubrica básica e R$ ${cvRs(exameCct.adicionaisFolha)} em rubricas próprias (total R$ ${cvRs(exameCct.adicionaisPagos)}), abaixo da referência R$ ${cvRs(exameCct.adicionaisReferencia)}; conferir médias e rubricas.`:`Adicionais do 13º R$ ${cvRs(exameCct.adicionaisFolha)} abaixo da referência R$ ${cvRs(exameCct.adicionaisReferencia)}; conferir médias e rubricas.`);
            const sr = saldo?.get(cvFmtCpf(p.cpf));
            const leituraSaldo={status:sr?.r13?'lido':sigs.length?'leitura_pendente':'documento_ausente',fonte:sr?.fonte||falhasSaldo.get(cvFmtCpf(p.cpf))?.fonte||null,
                motivo:falhasSaldo.has(cvFmtCpf(p.cpf))?'Soma das rubricas ou total impresso sem leitura segura.':sigs.length&&!sr?'Trabalhador não associado ao relatório lido.':'',
                diagnostico:falhasSaldo.get(cvFmtCpf(p.cpf))||null};
            const saldo13 = sr?.r13 ? Math.round(saldoSigec(sr.r13, CV.contexto, datasProadSigec) * 100) : null;
            const saldoEnc = sr?.enc ? Math.round(saldoSigec(sr.enc, CV.contexto, datasProadSigec) * 100) : null;
            for (const l of [...(sr?.r13?.suspeitas || []), ...(sr?.enc?.suspeitas || [])])
                pendencias.push(`O SIGEC registra uma liberação de R$ ${cvRs(Math.round(l.valor * 100))} em ${l.data} no PROAD ${l.proad}, número quase igual a este e na mesma data das liberações deste PROAD. Foi tratada como deste PROAD (provável erro de digitação no SIGEC); confira.`);
            if (saldo13 == null) pendencias.push(sigs.length?'Leitura do SIGEC não confirmada para o saldo do 13º deste trabalhador. '+leituraSaldo.motivo:'Não consegui conferir o saldo retido do 13º deste trabalhador: o relatório do SIGEC não foi associado ao pedido.');
            else if (sr?.viaOcr) pendencias.push(`Saldo do 13º lido por OCR no relatório digitalizado (R$ ${cvRs(saldo13)}): confira no relatório antes de liberar.`);
            if (!primeira && saldoEnc == null) pendencias.push(sigs.length?'Leitura dos encargos no SIGEC não confirmada para este trabalhador.':'Não consegui conferir o saldo retido dos encargos deste trabalhador: o relatório do SIGEC não foi associado ao pedido.');
            const pago = f && contexto.cnpj && f.cnpj===contexto.cnpj && !f.conflito && !f.erroLeitura && f.basesConferem ? f.parcela : null;
            const cand = [{ origem: 'solicitado', valor: p.sol13 }];
            if (pago != null) cand.push({ origem: 'valor pago na folha', valor: pago });
            if (saldo13 != null) cand.push({ origem: 'saldo retido do 13º', valor: Math.max(0, saldo13) });
            // Sem relatório de saldo legível, a proposta fica no menor entre pedido e pago, com aviso expresso.
            const semSaldo = saldo13 == null;
            let lib13 = pago!=null && cand.every(x => x.valor != null) ? Math.min(...cand.map(x => x.valor)) : null;
            if (semSaldo && lib13 != null) pendencias.push((sigs.length?'Leitura do SIGEC não confirmada. ':'')+'Saldo retido não conferido: a proposta considera só o pedido e o valor pago. Confirme o saldo antes de liberar.');
            let motivo = '';
            const ausenciaFgts = fgtsLeituraCompleta && !g && !gfdSuspeita && !fgtsRescisao.length;
            if(!g&&fgtsRescisao.length)pendencias.push(`CPF localizado em guia rescisória do FGTS (nº ${cvUnique(fgtsRescisao.map(x=>x.guia)).join(', ')}), na competência ${cvUnique(fgtsRescisao.map(x=>x.comp.split('-').reverse().join('/'))).join(', ')}. O documento foi lido; o confronto individual do 13º permanece pendente com a folha e os recolhimentos da rescisão. Não foi proposta ausência no FGTS.`);
            else if(!fgtsLeituraCompleta&&!g)pendencias.push('O trabalhador não foi localizado no trecho lido do detalhe do FGTS; a contagem global não fecha, então isto é uma pendência de leitura, sem indeferimento automático.');
            if(g?.conflito)pendencias.push('CPF em mais de uma GFD da competência: revisar duplicidade ou complementação.');
            if(g?.erroLeitura)pendencias.push('Leitura do principal do FGTS não confirmada: base e depósito lidos por OCR não fecham em 8%. O confronto permanece pendente até confirmar os campos na imagem.');
            // Trabalhador que não aparece em nenhuma folha, quando as folhas foram lidas para os demais:
            // a SGCV indefere por falta de comprovação do pagamento. A proposta segue essa regra, com aviso.

            if (ausenciaFgts) { lib13 = 0; motivo = 'Não aparece no detalhe da guia do FGTS da competência do pedido. A proposta é indeferir, mas confira a guia antes: pode ser falha de leitura.'; }
            else if (lib13 != null && lib13 < p.sol13 && !motivo) {
                const origem = cand.find(x => x.valor === lib13)?.origem || 'menor valor comprovado';
                motivo = origem === 'valor pago na folha' ? `O pedido (R$ ${cvRs(p.sol13)}) foi ajustado ao valor pago na folha (R$ ${cvRs(lib13)}).`
                    : origem === 'saldo retido do 13º' ? `O pedido (R$ ${cvRs(p.sol13)}) foi ajustado ao saldo retido do 13º (R$ ${cvRs(lib13)}).` : 'Limitado ao ' + origem + '.';
            }
            // Base dos encargos: o 13º liberado. Se a empresa pediu os encargos sobre o 13º do ano inteiro
            // (os da 1ª parcela ficam para a 2ª), a base passa a ser o 13º bruto pago no ano.
            // Quando a empresa pede, na 2ª parcela, os encargos do 13º do ano inteiro (os da 1ª ficaram para depois),
            // a SGCV libera o valor pedido, limitado ao saldo dos encargos, sem proporcionalizar ao 13º desta parcela.
            // A empresa pediu os encargos do 13º do ano inteiro (os da 1ª parcela ficaram para a 2ª). A SGCV usa como base o
            // 13º devido no ano pelos avos no TRT3, limitado ao 13º bruto pago na folha; o pedido e o saldo limitam o resultado.
            const avosAno = cvAvos(p.inicio, p.fim, ano) ?? 12;
            const devidoAno = p.remuneracao ? Math.round(p.remuneracao * Math.min(avosAno, 12) / 12) : null;
            const perto = b => b && pedido.pct != null && p.solEnc != null && Math.abs(p.solEnc - Math.round(b * pedido.pct)) <= 2;
            const encargoSobreAno = contexto.parcela === '2ª parcela' && pedido.pct != null && p.solEnc != null && lib13 != null && p.solEnc > Math.round(lib13 * pedido.pct) + 2
                && (perto(p.remuneracao) || perto(devidoAno) || perto(f?.bruto13));
            const baseAno = encargoSobreAno ? Math.min(...[devidoAno, f?.bruto13].filter(x => x != null && x > 0)) : null;
            const baseEncargos = lib13 == null ? null : encargoSobreAno && Number.isFinite(baseAno) ? baseAno : lib13;
            // Encargos do ano inteiro: pct sobre o 13º bruto pago no ano (folha), limitado ao pedido e ao saldo.
            // 1ª parcela: os encargos só saem quando o recolhimento já está comprovado nos autos (DCTFWeb do 13º quitada,
            // GFD paga e o trabalhador no detalhe). Antes do prazo, a SGCV indefere; depois dele, libera.
            const encargos1a = primeira && encargos1aComprovados && !!g;
            let encargos = primeira && !encargos1a ? 0 : lib13 == null || pedido.pct == null || p.solEnc == null ? null : lib13 === 0 ? 0 : Math.min(Math.round(baseEncargos * pedido.pct), p.solEnc);
            if (primeira && !encargos1a && p.solEnc) pendencias.push('Encargos da 1ª parcela não propostos: o recolhimento do INSS e do FGTS do 13º ainda não está comprovado nos documentos lidos (o prazo pode não ter vencido).');
            if (encargos != null && saldoEnc != null) encargos = Math.min(encargos, Math.max(0, saldoEnc));
            const memoriaEncargos={criterio:encargoSobreAno?'13º anual proporcional aos avos no TRT3, limitado ao bruto anual da folha, pedido e saldo':'13º da parcela, limitado ao pedido e saldo',
                avos:avosAno,remuneracao:p.remuneracao??null,devidoAno,brutoAno:f?.bruto13??null,base:baseEncargos,aliquota:pedido.pct,pedido:p.solEnc,saldo:saldoEnc,calculado:encargos};
            if(encargoSobreAno&&encargos!=null&&p.solEnc>encargos+1&&saldoEnc!=null&&saldoEnc>=p.solEnc&&!ausenciaFgts)
                pendencias.push(`Encargos calculados sobre a base anual proporcional de R$ ${cvRs(baseEncargos)} (${avosAno}/12 avos), à alíquota de ${((pedido.pct||0)*100).toFixed(2).replace('.',',')}%: R$ ${cvRs(encargos)}; pedido de R$ ${cvRs(p.solEnc)}. Confira a base do pedido, adicionais e avos antes de concluir.`);
            if (ausenciaFgts) encargos = 0;
            if (contagemCpf.get(p.cpf)>1 || !CVPrev.cpfValidoPrev(p.cpf)) {lib13=null;encargos=null;}
            memoriaEncargos.calculado=encargos;
            const total = lib13 != null && encargos != null ? lib13 + encargos : null;
            const cps = pagamentos.filter(x => x.cpf === p.cpf && !x.suspeitaOcr);
            const confrontoBanco=cvConfrontarPagamentos(f,cps,contexto);
            const {pagamento:cp,liquidoOk,prazoOk,efetivadoOk}=confrontoBanco;
            if(confrontoBanco.observacao)pendencias.push(confrontoBanco.observacao);
            // v0.7.6: comprovante em nome diferente e pagamento só em listagem de lote.
            for(const x of [cp,cp?.primeiraParcela].filter(Boolean))if(x.nomeDivergente)pendencias.push(`Comprovante em nome de “${x.nomeBancarioOriginal}” (${cvFonteTxt(x.fonte)}): o valor é igual ao líquido da folha, mas o nome no banco ${x.nomeDivergente.faltando.length?'não traz '+x.nomeDivergente.faltando.join(' ')+(x.nomeDivergente.extras.length?' e traz '+x.nomeDivergente.extras.join(' '):''):'traz '+x.nomeDivergente.extras.join(' ')}. Confirme a titularidade da conta.`);
            if(cp&&cp.prioridade===2&&confrontoBanco.efetivadoOk!==true)pendencias.push(`Pagamento${contexto.parcela==='integral'?' da 2ª parcela':''} comprovado só pela listagem do lote do banco (${cvFonteTxt(cp.fonte)}), que mostra a situação LIBERADO e a data programada, não a efetivação. Falta o comprovante individual ou o retorno do banco.`);
            const gab = dem?.linhas.get(cvFmtCpf(p.cpf));
            const confere = gab && total != null ? lib13 === Math.round(gab.lib13 * 100) && encargos === Math.round(gab.libEnc * 100) : null;
            if (fgOk === false) pendencias.push('Base/valor de FGTS da folha diferente do FGTS Digital.');
            if (inssOk === false) pendencias.push('Base/desconto de INSS da folha diferente do S-5001 anual.');
            linhas.push({ ...p, folha: f || null, esocial: e || null, fgts: g || null, custo, avos, esperado, baseCctOk, parcelaDevidaOk, exameCct, vinculoCustos: {candidatos:vinculoCustos.candidatos,variantes:vinculoCustos.variantes,motivo:vinculoCustos.motivo},
                fgOk, inssOk, relatorioInssEmpresa, inssEmpresaOk, fgtsRescisao, postoDigest: posto, postoOk, pago, saldo13, saldoEnc, leituraSaldo, lib13, encargos, total, semSaldo, encargoSobreAno, baseEncargos, memoriaEncargos,
                indeferido: total != null && p.solTot != null ? p.solTot - total : null, motivo, pagamento: cp,
                liquidoOk, prazoOk, efetivadoOk, pagamentosEncontrados:cps, pagamentosSuspeitos:pagamentos.filter(x=>x.cpf===p.cpf&&x.suspeitaOcr), ausenciaFgts, confere, gabarito: gab || null, evidencias, pendencias });
        }
        const checklist = CV_CHECKLIST.map(([linha, grupo, texto]) => ({ id: 'C' + linha, linha, grupo, texto, status: 'PENDENTE', obs: 'Ainda não há prova suficiente nos documentos lidos.', origem: 'robo' }));
        const marcar = (n, status, obs) => Object.assign(checklist.find(c => c.linha === n), { status, obs });
        const todos = (n, k, obs) => { const z = cvDecidirTodos(linhas, k, obs); marcar(n, z.status, z.obs); };
        for (const n of primeira ? [28,29,30,31,32,33,39,40,41,42,43] : [22,23,24,25,26,27,34,35,36,37,38]) marcar(n, 'NA', 'Não se aplica: este item é da outra parcela.');
        const offset = primeira ? 22 : 28;
        const identificacao = folhasComp.length && contexto.cnpj && folhasComp.every(f => f.cnpj === contexto.cnpj);
        marcar(offset, identificacao ? 'SIM' : 'PENDENTE', identificacao ? 'A folha está no CNPJ da contratada, o mesmo da solicitação.' : 'Não foi possível confirmar o CNPJ da contratada em todas as folhas usadas.');
        const s5PorOcr = [...s5.mapa.values()].some(x => x.fonte?.metodo === 'ocr');
        linhas.forEach(l => { l.presenteFolha = l.folha ? true : null; l.presenteS5 = l.esocial ? (!l.esocial.conflito ? true : l.esocial.fonte?.metodo === 'ocr' ? null : false) : s5.mapa.size ? (s5PorOcr ? null : false) : null; l.presentePagamento = l.pagamento ? true : null; });
        todos(offset + 1, 'presenteFolha');
        const diagnosticoCct = cvDecidirTodos(linhas, 'baseCctOk'); marcar(offset + 2, diagnosticoCct.status === 'NAO' ? 'NAO' : 'PENDENTE', diagnosticoCct.obs + ' Confirmar vigência CCT/TA antes de concluir.');
        const adicionais=linhas.filter(l=>l.exameCct.adicionaisARevisar),comReferencia=linhas.filter(l=>l.exameCct.adicionaisReferencia!=null&&l.exameCct.adicionaisPagos!=null);marcar(offset+3,'PENDENTE',comReferencia.length?`${comReferencia.length}/${linhas.length} com comparação numérica disponível; ${adicionais.length} com adicionais abaixo da referência: ${adicionais.map(l=>l.nome).join(', ')||'nenhum entre os comparados'}. Conferir natureza, médias e vigência; diferença não é negativa automática.`:'Comparação de adicionais indisponível: faltam referência de custos aplicável ou rubricas individualizadas da folha.');
        const parc = cvDecidirTodos(linhas, 'parcelaDevidaOk');marcar(offset+4,parc.status,parc.obs+' Confronta avos e rubrica básica proporcional ao salário da folha. A segunda parcela é o saldo após antecipação; adicionais/médias ficam em C'+(offset+3)+'. Confirmar afastamentos e período TRT3 com o ateste.');
        todos(offset + 5, primeira ? 'fgOk' : 'inssOk', primeira ? 'Base/valor FGTS confrontados.' : 'Confronto INSS; FGTS também deve fechar no bloco próprio.');
        const banco = primeira ? 34 : 39;
        const pagadores=por('pagamento').map(d=>cvIdentificarPagador(d,contexto)),usados=cvUnique(pagamentos.map(p=>p.fonte.documento));
        const pagadorOk=usados.length>0&&usados.every(id=>pagadores.some(p=>p.documento===id&&p.identificado));
        marcar(banco,pagadorOk?'SIM':'PENDENTE',pagadorOk?'Contratada identificada nos documentos de pagamento: '+pagadores.flatMap(p=>p.fontes).map(f=>cvFonteTxt(f.fonte)+' ('+f.criterio+')').join('; '):'Identificação da contratada não confirmada em todos os documentos de pagamento utilizados.');
        todos(banco + 1, 'presentePagamento'); todos(banco + 2, 'liquidoOk'); todos(banco + 3, 'prazoOk','Retorno com status efetivado anterior ao prazo comprova um limite superior da data do crédito; data de vencimento ou mero processamento não comprova pagamento.'); todos(banco + 4, 'efetivadoOk');
        if (primeira) for (const n of [44,45,46,47]) marcar(n, 'NA', 'Conferência anual de INSS reservada à 2ª parcela/integral.');
        else {
            const dc = dctf?.checklist;
            const estado = x => x?.sim === 'SIM' ? 'SIM' : x?.sim === 'NAO' ? 'NAO' : 'PENDENTE';
            const anualIdentificada = dctf?.dados.declaracoes.some(d => d.pa === `${ano}-13` && d.cnpj === contexto.cnpj);
            marcar(44, dc?.DARF1?.sim === 'NAO' || dc?.DARF2?.sim === 'NAO' ? 'NAO' : anualIdentificada && ['SIM','NA'].includes(dc?.DARF1?.sim) && dc?.DARF2?.sim === 'SIM' ? 'SIM' : 'PENDENTE', [dc?.DARF1?.obs, dc?.DARF2?.obs].filter(Boolean).join(' ') || 'Documentos não reconhecidos.');
            const zeroSemDarf=dc?.DARF4?.sim==='NA'&&anualIdentificada,compConferida=[dc?.DARF5,dc?.DARF6].every(x=>['SIM','NA'].includes(x?.sim));
            marcar(45, /^\s*Pendente/i.test(dc?.DARF4?.obs || '') ? 'PENDENTE' : zeroSemDarf&&compConferida?'SIM':estado(dc?.DARF4),
                [zeroSemDarf?'Saldo a pagar zero na DCTFWeb anual; conferir também as compensações abaixo.':dc?.DARF4?.obs, dc?.DARF5?.obs, dc?.DARF6?.obs].filter(Boolean).join(' ') || 'Pagamento/compensação não conciliados.');
            if ([dc?.DARF5, dc?.DARF6].some(x => x?.sim === 'NAO' || x?.sim === '')) { const c = checklist.find(x => x.linha === 45); c.status = [dc?.DARF5, dc?.DARF6].some(x => x?.sim === 'NAO') ? 'NAO' : 'PENDENTE'; }
            todos(46, 'presenteS5'); todos(47, 'inssOk');
        }
        const gCompleto = gfdChecks.length && gfdChecks.every(x => x.guia && x.pagamento.sim === true);
        marcar(48, gCompleto ? 'SIM' : 'PENDENTE', `${guias.length} detalhe(s) da competência ${comp || '?'}. ${gfdChecks.map(x => x.pagamento.obs).join(' ')}`);
            marcar(49, linhas.some(l => l.ausenciaFgts) ? 'NAO' : linhas.every(l => l.fgts && !l.fgts.conflito) ? 'SIM' : 'PENDENTE',
            linhas.some(l => l.ausenciaFgts) ? 'Ausentes do detalhe emitido: ' + linhas.filter(l => l.ausenciaFgts).map(l => l.nome).join(', ') : `${linhas.filter(l=>l.fgts&&!l.fgts.conflito).length}/${linhas.length} trabalhadores do pedido localizados por CPF no detalhe emitido. ${fgtsLeituraCompleta?'Contagem global da guia conferida.':'O detalhe pode ser um recorte do tomador; a contagem global não foi usada para presumir ausência.'}`);
        marcar(50, gfdChecks.some(x => x.pagamento.sim === false) ? 'NAO' : gCompleto ? 'SIM' : 'PENDENTE', gfdChecks.map(x => x.pagamento.obs).join(' ') || 'Cobrança/pagamento não vinculados.');
        marcar(51, gfdChecks.some(x => x.totalOk === false) ? 'NAO' : gfdChecks.length && gfdChecks.every(x => x.totalOk === true) ? 'SIM' : 'PENDENTE', gfdChecks.map(x=>x.observacaoTotal).filter(Boolean).join(' ')||'GFD e detalhe vinculados pelo número da guia; valor total inclui encargos da própria guia.');
        todos(52, 'fgOk', 'Confronta base e FGTS principal por trabalhador; encargos da guia ficam separados.');
        const faltasLeitura = docs.filter(d => d.erro || d.paginas.some(p => p.erro));
        if (faltasLeitura.length) avisos.push('Documentos com leitura incompleta: ' + faltasLeitura.map(d => d.doc.numero || d.doc.descricao).join(', '));
        if (!custos.some(c => c.compativel)) avisos.push('Nenhuma planilha de custos aplicável ao contrato e à vigência do pedido foi aplicada.');
        const soma = k => linhas.every(l => l[k] != null) ? linhas.reduce((s, l) => s + l[k], 0) : null;
        const resultado = { modulo: 'decimo', contexto, pedido: { documento: escolhido.d.id, fonte: pedido.fonte, versoes: candidatos.length, pct: pedido.pct },
            linhas, checklist, avisos: cvUnique(avisos), informacoes: info, pagadores, gfd: gfdChecks, fgtsLeituraCompleta, revisoesFgtsOcr, dctf, custos,
            diagnosticoFolha:{lidos:todosFolha.length,compativeis:folhasComp.length,rejeitados:folhasRejeitadas},
            totais: { solicitado: soma('solTot'), lib13: soma('lib13'), encargos: soma('encargos'), calculado: soma('total'), indeferido: soma('indeferido') },
            gabarito: dem ? { documento: demDoc.id, iguais: linhas.filter(l => l.confere === true).length, comparados: linhas.filter(l => l.gabarito).length,
                total: [...dem.linhas.values()].reduce((s, l) => s + Math.round(l.lib * 100), 0) } : null,
            regras: 'Menor entre pedido, parcela comprovada pela folha e saldo de 13º; encargos limitados ao pedido e saldo da rubrica. Bases independentes FGTS/INSS/líquido. Não usa Demonstrativo/Certidão/CI como entrada.',
            preliminar: true,
            fonteSaldo: sigs.map(d => ({ numero: d.doc.numero, descricao: d.doc.descricao, emitido: ((d.texto || '').match(/(\d{2}\/\d{2}\/\d{4}),\s*\d{2}:\d{2}\s+sigec/i) || [])[1] || '' })) };
        resultado.pendenciasGerais=docs.flatMap(d=>(d.paginas||[]).filter(p=>p.erro||CVPrev.textoIlegivelPrev(p.texto)||cvTextoLixo(p.texto)&&!cvPaginaTotaisPedidoConfirmada(d,p,pedido)).map(p=>({causa:'leitura',
            obs:`Leitura não confirmada: ${cvFonteTxt(cvFonte(d,p))}. ${p.erro||'Campos do documento ainda ilegíveis ou codificados.'}`,fonte:cvFonte(d,p)})));
        por('s5001').forEach((d,i)=>{if(s5Lidos[i]?.semIdentificacaoIndividual)resultado.pendenciasGerais.push({causa:'documento',
            obs:`S-5001 ${cvFonteTxt(cvFonte(d,d.paginas[0]))}: relatório com valores, mas sem nome ou CPF do empregado. Solicitar a versão identificada; os valores não foram atribuídos por semelhança ou ordem das páginas.`,fonte:cvFonte(d,d.paginas[0])});});
        for(const c of checklist.filter(c=>c.status==='PENDENTE'&&['C44','C45','C48','C50','C51'].includes(c.id)))
            resultado.pendenciasGerais.push({causa:resultado.pendenciasGerais.some(p=>p.causa==='leitura')&&c.id==='C45'?'leitura':cvCausaPendencia(c.obs),obs:c.id+': '+c.obs,item:c.id});
        resultado.revisoesOcr = entradas.flatMap(d => d.paginas.filter(p => p.revisaoOcr?.versao === CV.versaoRevisaoOcr).map(p => ({
            fonte:cvFonte(d,p), alvos:p.revisaoOcr.alvos.length, erro:p.revisaoOcr.erro,
            campos:p.revisaoOcr.campos.map(c => ({ cpf:c.cpf,nome:c.nome,origem:c.origem,campo:c.campo,status:c.status,valorAnterior:c.valorAnterior,valor:c.valor })) })));
        if (resultado.revisoesOcr.length) {
            const campos = resultado.revisoesOcr.flatMap(r => r.campos);
            const alterados = campos.filter(c => c.status === 'confirmado' && c.valor !== c.valorAnterior).length;
            info.push(`OCR revisto em ${resultado.revisoesOcr.length} página(s); ${alterados} campo(s) atualizado(s) por duas leituras concordantes. Sem concordância, os valores e as divergências permanecem para revisão.`);
        }
        if(parcela==='integral')resultado.avisos.push('Pedido integral: o 13º bruto é lido da folha anual, sem descontar a antecipação. Confirmar também os pagamentos e o FGTS da primeira parcela; esses comprovantes não são substituídos pela guia anual.');
        resultado.composicaoBases=cvComposicaoBases(resultado);
        const revisarIncidencia=resultado.composicaoBases.criterios.filter(c=>c.pendente);
        if(revisarIncidencia.length)resultado.avisos.push('Revisar a natureza/incidência de '+revisarIncidencia.length+' rubrica(s) nas tabelas de composição. Bases numericamente iguais não confirmam, sozinhas, a incidência legal.');
        for(const c of resultado.checklist.filter(c=>['C27','C33','C47','C52'].includes(c.id)&&c.status!=='NA'))c.obs+=' Confronto numérico; a revisão da incidência está nas tabelas de composição por rubrica.';
        cvAplicarEsclarecimentosDocumentais(resultado,documentos);
        const cctComVigencia=linhas.filter(l=>l.custo&&!l.custo.vigenciaPendente).length,checkCct=checklist.find(c=>c.id==='C'+(offset+2));
        if(checkCct&&cctComVigencia)checkCct.obs+=` Vigência de aplicação da planilha de custos identificada para ${cctComVigencia}/${linhas.length}; a confirmação do instrumento coletivo e da sua aplicação permanece pendente.`;
        const fgtsConsolidados=linhas.filter(l=>l.fgOk==null&&l.fgts?.consolidacaoMensal13).length;
        if(fgtsConsolidados)for(const c of checklist.filter(c=>['C27','C52'].includes(c.id)&&c.status!=='NA'))c.obs+=` Para ${fgtsConsolidados} trabalhador(es), a base da guia reúne FGTS mensal e 13º; falta a separação individual dos componentes para confrontar apenas o 13º. Guia e pagamento são conferidos nos itens próprios.`;
        resultado.folhaPorOcr=folhaPorOcr;
        // v0.7.13: item cuja observação começa com "Pendente" (ex.: PER/DCOMP não comparável) não pode sair como "Não".
        for(const c of resultado.checklist||[])if(c.status==='NAO'&&/^\s*Pendente\b/i.test(c.obs||''))c.status='PENDENTE';
        return resultado;
    }
    function cvChecklistEfetivo(r,revisoes=CV.revisoes) { return r.checklist.map(c => ({ ...c, ...(revisoes[c.id] || {}) })); }
    function cvCsvResultado(r,exportacao={}) {
        const rows = [['Robô Conta Vinculada', exportacao.robo||VERSAO, r.contexto?.proad, '13º', r.contexto?.ano, r.contexto?.parcela, cvSituacaoResultado(r,exportacao.revisoes||CV.revisoes)], [],
            ['Resumo por etapa','Conferem','Divergem','Pendentes','Total do pedido','Próxima ação'],
            ...cvEtapasResultado(r).map(e=>[e.tema,e.confere,e.diverge,e.pendente,e.total,e.acao]),[],
            ['Checklist Certidão', 'Grupo', 'Verificação', 'Robô', 'Revisado', 'Observação', 'Alteração manual'],
            ...cvChecklistEfetivo(r,exportacao.revisoes||CV.revisoes).map(c => [c.id, c.grupo, c.texto, r.checklist.find(x => x.id === c.id).status, c.status, c.obs, c.origem === 'manual' ? 'sim' : '']), [],
            ['CPF','Terceirizado','Posto/localidade','Solicitado 13º','Encargos solicitados','Total solicitado','Pago 13º (rubricas)','Saldo 13º','Saldo encargos','13º calculado','Encargos calculados','Total calculado','Diferença pedido','Base FGTS reconstruída','Base FGTS folha','Base FGTS GFD','FGTS folha','FGTS GFD','Base INSS reconstruída','Base INSS folha','Base INSS S-5001','INSS folha','INSS S-5001','Líquido reconstruído','Líquido folha','Líquido banco','Avos período TRT','13º referência CCT','Motivo','Pendências','Fonte pedido','Fonte folha','Comparação Demonstrativo'],
            ...r.linhas.map(l => [cvFmtCpf(l.cpf),l.nome,l.postoLocal,...[l.sol13,l.solEnc,l.solTot,l.pago,l.saldo13,l.saldoEnc,l.lib13,l.encargos,l.total,l.indeferido,
                l.folha?.baseFgtsCalculada,l.folha?.baseFgts,l.fgts?.base,l.folha?.fgts,l.fgts?.fgts,l.folha?.baseInssCalculada,l.folha?.baseInss,l.esocial?.base,
                l.folha?.inss,l.esocial?.inss,l.pagamento?.pagamentoIntegralUnico?l.pagamento.totalLiquidoDocumentado:l.folha?.liquidoCalculado,l.pagamento?.pagamentoIntegralUnico?l.pagamento.totalLiquidoDocumentado:l.folha?.liquido,l.pagamento?.valor].map(v => v == null ? '' : cvRs(v)),l.avos,l.esperado == null ? '' : cvRs(l.esperado),l.motivo,cvPendenciasLinha(l,r).map(p=>p.obs+(p.fonte?' ['+p.fonte+']':'')).join(' | '),cvFonteTxt(l.fonte),cvFonteTxt(l.folha?.fonte),l.confere == null ? '' : l.confere ? 'sim':'não']),
            [], ['Totais', ...['solicitado','lib13','encargos','calculado','indeferido'].map(k => k + ': ' + cvRs(r.totais[k]))], [],
            ['Rubricas','CPF','Terceirizado','Código','Descrição','Referência','Valor','Parcela','FGTS','INSS','Líquido','Regra','Fonte'],
            ...r.linhas.flatMap(l => (l.folha?.rubricas || []).map(x => ['',cvFmtCpf(l.cpf),l.nome,x.codigo,x.descricao,x.referencia,cvRs(x.valor),x.regra?.parcela,x.regra?.fgts,x.regra?.inss,x.regra?.liquido,x.regra?.origem || 'Não identificada',cvFonteTxt(x.fonte)])),
            [], ['Avisos'], ...r.avisos.map(x => [x]),
            [], ['Revisões OCR','CPF','Terceirizado','Campo','Extração anterior','Valor confirmado','Situação','Fonte'],
            ...(r.revisoesOcr||[]).flatMap(p => p.campos.map(c => ['',cvFmtCpf(c.cpf),c.nome,`${c.origem}: ${c.campo}`,cvRs(c.valorAnterior),c.status==='confirmado'?cvRs(c.valor):'',c.status==='confirmado'?'Duas leituras concordantes':'Sem consenso; revisar',cvFonteTxt(p.fonte)]))];
        const composicao=r.composicaoBases||cvComposicaoBases(r);
        for(const m of [composicao.fgts,composicao.inss]) {
            rows.push([],['Composição '+m.tributo.toUpperCase()],['CPF','Terceirizado',...m.colunas.map(c=>c.titulo),'Base recomposta','Base folha',m.tributo==='fgts'?'Base GFD':'Base S-5001','Diferença folha','Diferença documento','Confronto numérico','Incidência a revisar']);
            for(const l of m.linhas)rows.push([cvFmtCpf(l.cpf),l.nome,...m.colunas.map(c=>l.valores[c.key]==null?'':cvRs(l.valores[c.key])),...[l.total,l.baseFolha,l.externa,l.difFolha,l.difExterna].map(v=>v==null?'':cvRs(v)),l.confronto,l.pendentes.join('; ')||l.revisao]);
        }
        rows.push([],['Critérios das rubricas','Código','Descrição','FGTS','INSS','Situação','Critério','Origem da regra','Fundamento de referência']);
        for(const c of composicao.criterios)rows.push(['',c.codigo,c.descricao,c.fgts,c.inss,c.situacao,c.criterio,c.origem,c.fundamento]);
        return paraCsv(rows);
    }
    cvRegistrar(CV13);

    /* Seleção anterior ao download integral e ao OCR. Inventário não é leitura. */
    function cvPapelPeloNome(d) {
        const nome=normalizar(d.doc.descricao),n=nome.replace(/^documento\s*-\s*/,'').replace(/^cv\.13\.\d{4}\.(?:[12i]-\d{1,3}|\d{1,3})\s*-?\s*/,'');
        if(/^certidao de exclusao/.test(nome))return {papel:'outro',usar:false,motivo:'Certidão de exclusão de documento (o documento citado foi retirado do PROAD)'};
        if(/contratos\.?gov/.test(n))return {papel:'saida_sgcv',classe:'referencia',usar:false,motivo:'Relatório de liberação do Contratos.gov, produzido depois da decisão: serve só para comparação'};
        if(/relatorio.*liberacao.*analitico|sigec/.test(n))return {papel:'sigec',classe:'fonte',usar:true,motivo:'Relatório de saldo do SIGEC'};
        if(/demonstrativo de calculo/.test(n))return {papel:'demonstrativo',classe:'referencia',usar:false,motivo:'Resultado da SGCV; disponível para comparação manual'};
        if(/(?:ce|ci|certidao)[-. ]*seld|of\.?\s*trt\.?\s*seld|certidao.*sgcv/.test(n))return {papel:'saida_sgcv',classe:'referencia',usar:false,motivo:'Manifestação produzida pela SGCV'};
        if(/extrato mensal/.test(n))return {papel:'folha',usar:true,motivo:'Folha de pagamento (extrato mensal)'};
        if(/recebimento.*ted|extrato|solicitacao de providencia|comunica.*liberacao/.test(n))return {papel:'outro',usar:false,motivo:'Peça de tramitação ou posterior à liberação'};
        if(/^(?:(?:e-?mail|oficio)\b.*)?(?:manifestacao.*empresa|empresa.*manifestacao|esclarecimentos?|justificativa|resposta.*pendenc)/.test(n))return {papel:'esclarecimento',classe:'fonte',usar:true,correspondencia:true,motivo:'Manifestação/esclarecimento da empresa; critério declarado separado de comprovação financeira'};
        if(/encaminh|solicita(?:\s+|.*\s+)(?:planilha|justificativa)|cobra documenta|contagem de prazo|^ci[.\s-]?\d|^oficio\b|(?:^|\W)e-?mail\b/.test(n))return {papel:'outro',usar:false,correspondencia:true,motivo:'Correspondência/encaminhamento; documento disponível para seleção manual'};
        if(/condicionante|ateste|atestacao|lista.*digest/.test(n))return {papel:'condicionante',usar:true,motivo:'Ateste/lista dos trabalhadores'};
        if(/planilha.*custo|resumo.*cct|modulo\s*0?1|repactuacao|\bta\b.*repac/.test(n))return {papel:'custos',classe:'fonte',usar:true,motivo:'Referência de remuneração/CCT'};
        if(/solicitacao.*resgate|planilha.*resgate|^planilha\b|^cv\s*-\s*13.*salario|planilha.*solicitacao|solicitacao de conta vinculada|planilha.*conta vinculada|resgate.*conta vinculada/.test(n))return {papel:'pedido',usar:true,motivo:'Solicitação de resgate'};
        if(/dctf|dcfweb|per\s*\/?\s*dcomp|perdcomp|\bdarf\b|\bgps\b|\binss\b/.test(n))return {papel:'dctfweb',usar:true,motivo:'Documentos do INSS/DCTFWeb'};
        if(/fgts|\bgfd\b|scfpt/.test(n))return {papel:'fgts',usar:true,motivo:'FGTS Digital e pagamento da guia'};
        if(/e[\s-]*social|esocial|s-?5001|s1200.*s5001/.test(n))return {papel:'s5001',usar:true,motivo:'eSocial/S-5001'};
        if(/folha|holerite|contracheque|listagem.*13/.test(n))return {papel:'folha',usar:true,motivo:'Folha/listagem de pagamento'};
        // v0.7.10: também "Comp. de pagamento", "Comprovamte", "Comprovante de pgto/pagto" e relação de créditos.
        if(/comprovante.*pagamento|pagamento.*empregado|retorno.*credito|bancaria.*pagamento|\bcomp(?:rova[mn]te|rovantes|\.)?\s*(?:de\s+)?(?:pagamento|pgto|pagto)\b|comprovantes?\s+(?:de\s+)?(?:pgto|pagto)|relacao.*(?:credito|pagamento)|^(?:.*\W)?comprovantes?\b(?!.*(?:transfer|\bted\b|resgate|recolhimento|guia)).*(?:\bparc|13|salari|funcion|empregad)/.test(n))return {papel:'pagamento',usar:true,motivo:'Pagamento aos empregados'};
        return {papel:'outro',usar:false,ambiguo:true,motivo:'Nome genérico: precisa de identificação ou seleção manual'};
    }
    function cvTiposFonteReconhecidos(d) {
        const papel=cvPapelDe(d),tipos=new Set();
        if(d.papelManual||!d.lido||d.formato!=='pdf'||!d.paginas?.length)return new Set([papel]);
        if(!CV_TIPOS_PAGINA.includes(papel))tipos.add(papel);
        for(const p of d.paginas)for(const tipo of p.papeis||cvPapeisPagina(p.texto)){
            if(CV_ESTRUTURA_ENTRADA[tipo]?.test(p.texto||''))tipos.add(tipo);
        }
        return tipos;
    }
    function cvDocTemFonte(d,tipo) { return cvTiposFonteReconhecidos(d).has(tipo); }
    function cvPaginaTotaisPedidoConfirmada(d,p,pedido) {
        if(d.id!==(pedido?.documento||pedido?.fonte?.documento)||p.erro||p.metodo!=='ocr'||p.confianca<65||!pedido.lista?.length)return false;
        const t=String(p.texto||'');if(!/Total Geral a Resgatar/i.test(t)||/\d{3}[.,]\d{3}[.,]\d{3}-\d{2}/.test(t))return false;
        const restante=t.replace(/Total Geral a Resgatar/gi,'').replace(/R\s*[$S]/gi,'');if(/[A-Za-zÀ-ÿ]{4,}/.test(restante))return false;
        if(!pedido.lista.every(l=>Number.isSafeInteger(l.solTot)&&l.solTot>=0))return false;
        const soma=pedido.lista.reduce((s,l)=>s+l.solTot,0),total=cvCent(t.match(/Total Geral a Resgatar[^\d\n]{0,100}(\d{1,3}(?:\.\d{3})*,\d{2})(?!\d)/i)?.[1]);
        const valores=[...t.matchAll(/(?<![\d.,])(\d{1,3}(?:\.\d{3})*,\d{2})(?![\d.,])/g)].map(m=>cvCent(m[1]));
        return total===soma&&valores.length>=2&&valores.every(v=>v===soma);
    }
    function cvIncluirFontesJaLidas(docs,essenciais,contexto) {
        const limite=cvDataAnaliseSgcv(docs),incluidos=[];
        for(const d of docs){
            if(d.incluir||d.local||d.selecaoManual||!d.lido||d.erro||d.classeManual==='ignorar'||d.classeManual==='referencia')continue;
            const nome=d.indicacaoNome||cvPapelPeloNome(d);
            if(!nome.ambiguo||nome.correspondencia||['saida_sgcv','demonstrativo'].includes(nome.papel)||cvPareceEmail(d.texto||''))continue;
            if(limite&&d.doc?.dataJuntada&&d.doc.dataJuntada>limite)continue;
            cvMarcarMisto(d);
            const achados=essenciais.filter(tipo=>!docs.some(x=>x.incluir&&cvClasse(x)!=='ignorar'&&cvClasse(x)!=='referencia'&&cvDocTemFonte(x,tipo))&&cvDocTemFonte(d,tipo));
            if(!achados.length||cvPeriodoSondagem(d,contexto).compativel===false)continue;
            d.incluir=true;d.motivoSelecao='Fonte necessária identificada no documento integral já lido: '+achados.map(t=>CV_NOMES_PAPEL[t]||t).join(', ');
            incluidos.push({documento:d.id,tipos:achados});
        }
        return incluidos;
    }
    function cvPrepararSelecao(docs) {
        for(const d of docs) {
            if(d.local||d.selecaoManual)continue;
            const textoPedido=d.texto||(d.sondagem?.paginas||[]).map(p=>p.texto).join('\n'),porNome=cvPapelPeloNome(d);
            const porConteudo=d.conteudo?.papel==='pedido'&&!d.conteudo.posterior&&!['saida_sgcv','demonstrativo'].includes(porNome.papel)
                &&!/^certidao de exclusao/.test(normalizar(d.doc.descricao))&&CV_ESTRUTURA_ENTRADA.pedido.test(textoPedido)&&!cvPareceEmail(textoPedido);
            if(porConteudo)d.conteudo.incluido=true;
            const h=porConteudo?{papel:'pedido',usar:true,motivo:'Solicitação reconhecida pelo conteúdo na leitura anterior'}:porNome;
            d.indicacaoNome=h;d.papel = d.lido ? cvPapel(d) : h.papel;
            if(!d.classeManual&&h.classe)d.classeAuto=h.classe;
            d.incluir=h.usar;d.motivoSelecao=h.motivo;
            if(h.papel==='esclarecimento'&&!cvEsclarecimentoAnterior(d,docs)){d.incluir=false;d.motivoSelecao='Esclarecimento posterior à análise da SGCV: mantido fora das entradas automáticas';}
            if(!h.usar&&h.ambiguo&&d.lido&&CV_ESTRUTURA_ENTRADA[d.papel]?.test(d.texto||'')&&!cvPareceEmail(d.texto)){
                d.incluir=true;d.motivoSelecao='Fonte reconhecida pelo conteúdo integral já lido; seleção preservada';
            }
        }
        const pedidos=docs.filter(d=>!d.local&&!d.selecaoManual&&d.indicacaoNome?.papel==='pedido')
            .sort((a,b)=>(Number(b.doc.numero)||0)-(Number(a.doc.numero)||0));
        for(const d of pedidos.slice(1)){d.incluir=false;d.motivoSelecao='Versão anterior da solicitação; priorizada a mais recente (doc. '+pedidos[0].doc.numero+')';}
        return pedidos;
    }
    async function cvGarantirBytes(d) {
        if(d.bytes)return;
        const inicio=performance.now();
        const a=d.file?{bytes:new Uint8Array(await d.file.arrayBuffer()),nomeOriginal:d.file.name,ctype:d.file.type}:await baixarArquivoProad(d.doc.idArquivo);
        d.bytes=a.bytes;d.nomeOriginal=a.nomeOriginal;d.formato=detectarFormato(a.bytes,a.ctype,a.nomeOriginal);
        d.hash=await cvHash(d.bytes);d.tamanho=d.bytes.byteLength;d.duracaoDownloadMs=Math.round(performance.now()-inicio);d.baixadoEm=new Date().toISOString();
    }
    async function cvSondarDoc(d,progresso,opcoes={}) {
        if(d.sondagem&&!d.sondagem.erro)return d.sondagem;
        const inicio=performance.now();d.sondagem={paginas:[],erro:'',limitePaginas:2};
        try {
            progresso?.(`Identificando doc. ${d.doc.numero}: até duas páginas${opcoes.ocrPrimeira?'':', sem novo OCR'}…`);
            await cvGarantirBytes(d);
            if(d.formato!=='pdf'){d.sondagem.erro='Sondagem de conteúdo restrita a PDF; identificação mantida pelo nome.';return d.sondagem;}
            const task=pdfjsLib.getDocument({data:d.bytes.slice(0),isEvalSupported:false,disableFontFace:true,verbosity:0});
            try {
                const pdf=await task.promise;d.sondagem.totalPaginas=pdf.numPages;const salvo=cvCache(d.hash);
                for(let n=1;n<=Math.min(2,pdf.numPages);n++) {
                    if(CV.parar)throw new ErroInterrompido();
                    const pagina=await pdf.getPage(n);
                    try {
                        const c=await cvComPrazo(pagina.getTextContent(),45000,'A leitura do texto da página passou de 45 s.'),original=linhasDaPagina(c.items,pagina.getViewport({scale:1}));
                        const cache=salvo?.versao===CV.versaoLeitura?salvo.paginas?.[n]:null;
                        const precisaOcr=original.replace(/\s/g,'').length<40||textoIlegivel(original)||CVPrev.textoIlegivelPrev(original);
                        const usaCache=precisaOcr&&cache?.confianca>=65&&cache.texto;
                        d.sondagem.paginas.push({numero:n,texto:usaCache?cache.texto:original,textoOriginal:original,metodo:usaCache?'ocr_cache':'texto_pdf',precisaOcr:precisaOcr&&!usaCache});
                    } finally {pagina.cleanup();}
                }
                // v0.7.6: 1ª página sem texto e sem OCR guardado: um OCR só dela, guardado para as próximas leituras.
                const p1=d.sondagem.paginas[0];
                if(opcoes.ocrPrimeira&&p1&&(p1.precisaOcr||cvTextoLixo(p1.texto))){
                    const pagina=await pdf.getPage(1),meta={numero:1,metodo:'ocr',erro:''},guardada=salvo?.versao===CV.versaoLeitura?salvo.paginas?.[1]:null;
                    try{
                        meta.texto=guardada?.confianca>=65&&guardada.texto?guardada.texto:await cvComPrazo((async()=>cvOcr(pagina,await cvWorker(0),meta))(),60000,'O OCR da 1ª página passou de 60 s; o documento fica só com a amostra de texto.');
                        if(guardada?.texto===meta.texto){meta.confianca=guardada.confianca;p1.metodo='ocr_cache';}
                        if(meta.texto?.trim()){Object.assign(p1,{texto:meta.texto,metodo:p1.metodo==='ocr_cache'?'ocr_cache':'ocr',confianca:meta.confianca,precisaOcr:false});
                            if(p1.metodo==='ocr'){const salvas=d.paginas;d.paginas=[{...meta,textoOriginal:p1.textoOriginal}];try{cvGuardarCache(d);}finally{d.paginas=salvas;}}}
                    }catch(e){if(e instanceof ErroInterrompido)throw e;d.sondagem.erroOcr=e.message;}finally{pagina.cleanup();}
                }
            }finally{await task.destroy();}
        }catch(e){d.sondagem.erro=e.message;if(e instanceof ErroSessao||e instanceof ErroInterrompido)throw e;}
        finally{d.sondagem.duracaoMs=Math.round(performance.now()-inicio);}
        return d.sondagem;
    }
    function cvPeriodoSondagem(d,contexto) {
        const paginas=d.lido&&!d.erro&&d.paginas?.length?d.paginas:d.sondagem?.paginas||[];
        const parcial=paginas.some(p=>p.erro)||Number(d.totalPaginas||d.sondagem?.totalPaginas||paginas.length)>paginas.length;
        const decidir=(compativel,motivo)=>compativel===false&&parcial?{compativel:null,motivo:motivo+'; amostra parcial de anexo com mais páginas, mantido para verificar os demais períodos'}:{compativel,motivo};
        const t=paginas.map(p=>p.texto).join('\n'),papel=cvPapelDe(d),ano=Number(contexto.ano),primeira=contexto.parcela==='1ª parcela';
        if(!t.trim()||!ano)return {compativel:null,motivo:'Competência não identificada na amostra; leitura integral mantida'};
        if(papel==='fgts') {
            const comps=cvUnique([...t.matchAll(/(?:^|\n)\s*(13[º°]?|\d{2})\s*\/\s*(20\d{2})\s+\d+\s+[\d.,]+/g)].map(m=>`${m[2]}-${m[1].replace(/[º°]/g,'')}`));
            if(comps.length&&!primeira){const alvo=`${ano}-13`;return decidir(comps.includes(alvo),`Competência lida: ${comps.join(', ')}; pedido ${alvo}`);}
        }
        if(papel==='dctfweb') {
            const periodos=cvUnique([...t.matchAll(/Per[ií]odo (?:de )?[Aa]pura[cç][aã]o\s*:?\s*(\d{2}\/20\d{2}|20\d{2})\b/g)].map(m=>m[1]));
            if(periodos.length&&!primeira){const alvo=String(ano);return decidir(periodos.includes(alvo),`Apuração lida: ${periodos.join(', ')}; pedido anual ${alvo}`);}
        }
        if(papel==='s5001') {
            const anual=/2-Anual|apura[cç][aã]o\s*:?\s*20\d{2}\b|apuracao anual/i.test(t),mensal=/1-Mensal/i.test(t);
            const anos=cvUnique([...t.matchAll(/(?:\/|apura[cç][aã]o\s*:?\s*)(20\d{2})\b/gi)].map(m=>Number(m[1])));
            if(!primeira&&mensal&&!anual)return decidir(false,'S-5001 mensal; esta conferência exige o anual do 13º');
            if(anos.length&&!anos.includes(ano))return decidir(false,'Exercício do S-5001 diferente do pedido');
            if(anual&&anos.includes(ano))return {compativel:true,motivo:'S-5001 anual do exercício do pedido'};
        }
        return {compativel:null,motivo:'Amostra inconclusiva; arquivo relevante mantido para leitura integral'};
    }
    async function cvSelecionarParaLeitura(opcoes={},progresso) {
        const ciclo=CV.ciclo||0;
        const docs=CV.documentos,pedidos=cvPrepararSelecao(docs),avisosSelecao=[];let pedido=null,pedidoDoc=null;
        if(opcoes.pedidoId){const d=docs.find(d=>d.id===opcoes.pedidoId);if(d&&cvClasse(d)!=='ignorar'&&cvClasse(d)!=='referencia'&&['pedido','planilha_analise'].includes(cvPapelDe(d)))d.incluir=true;}
        const escolhidos=docs.filter(d=>d.incluir&&cvClasse(d)!=='ignorar'&&['pedido','planilha_analise'].includes(cvPapelDe(d))&&cvClasse(d)!=='referencia')
            .sort((a,b)=>Number(b.id===opcoes.pedidoId)-Number(a.id===opcoes.pedidoId)||Number(!!b.selecaoManual)-Number(!!a.selecaoManual)||(Number(b.doc.numero)||0)-(Number(a.doc.numero)||0));
        for(const d of escolhidos.concat(pedidos.filter(d=>!d.incluir).slice(0,2))) {
            if(CV.parar)throw new ErroInterrompido();
            if(d.selecaoManual&&!d.incluir)continue;
            progresso?.(`Lendo a solicitação para definir a conferência: doc. ${d.doc.numero}…`);
            await cvLerDoc(d,progresso);cvValidarCiclo(ciclo);pedido=cvPedido(d);
            if(pedido?.lista.length){pedidoDoc=d;d.incluir=true;d.motivoSelecao='Solicitação reconhecida; exercício e parcela usados na seleção';break;}
            d.incluir=false;d.motivoSelecao='Solicitação não reconhecida; revisar classificação/leitura';
        }
        // Nenhum nome indicou a solicitação: lê, do mais recente para o mais antigo, os documentos cujo nome sugere planilha.
        if(!pedidoDoc){
            const lidos=new Set(escolhidos.concat(pedidos).map(d=>d.id));
            const talvez=docs.filter(d=>!d.local&&!d.selecaoManual&&!lidos.has(d.id)&&!d.indicacaoNome?.correspondencia&&['outro','pedido'].includes(d.indicacaoNome?.papel||'outro')&&/planilha|solicita|resgate|conta vinculada|13/.test(normalizar(d.doc.descricao)))
                .sort((a,b)=>(Number(b.doc.numero)||0)-(Number(a.doc.numero)||0)).slice(0,4);
            for(const d of talvez){
                if(CV.parar)throw new ErroInterrompido();
                progresso?.(`Procurando a solicitação pelo conteúdo: doc. ${d.doc.numero}…`);
                await cvLerDoc(d,progresso);cvValidarCiclo(ciclo);const p=cvPedido(d);
                if(p?.lista.length){pedido=p;pedidoDoc=d;d.incluir=true;d.papel='pedido';d.motivoSelecao='Solicitação reconhecida pelo conteúdo (o nome do documento não indicava)';break;}
            }
        }
        if(!pedidoDoc)throw new Error('Solicitação do PROAD não reconhecida. Revise os documentos do pedido antes de iniciar a conferência.');
        if(CV.fiscalizacao&&!CV.fiscalizacao.escolhido)throw new Error(cvTextoFiscalizacao());
        const assuntoPedido=cvAssuntoDoPedido(pedidoDoc);
        if(assuntoPedido&&assuntoPedido.id!=='13'&&assuntoPedido.id!=='desconhecido')throw new Error(`Este PROAD é um pedido de resgate de ${assuntoPedido.nome} (doc. ${pedidoDoc.doc.numero}). Para rescisão, use Preparar seleção de rescisão e Analisar rescisão; o módulo 13º é independente.`);
        let identificado=cvIdentificarContexto(pedidoDoc,pedido,docs,opcoes);
        if(identificado.conflitos.length){cvLog('contexto_bloqueado',{identificado,manual:opcoes});throw new Error(identificado.conflitos.join(' '));}
        const {ano,parcela}=identificado,contexto={ano,parcela,cnpj:identificado.cnpj,contrato:pedido.contrato,empresa:pedido.empresa,identificacao:identificado};
        // O assunto aparece assim que o pedido é reconhecido, antes das demais sondagens e do OCR.
        CV.plano=cvMontarPlano(pedido,contexto,docs);cvRenderPlano();await ceder();
        cvRestaurarCustos(contexto);
        // Sondagens só nos candidatos de competência; não nas correspondências e peças de saída.
        for(const d of docs.filter(d=>d.incluir&&!d.local&&!d.selecaoManual&&['fgts','dctfweb','s5001'].includes(cvPapelDe(d)))) {
            if(CV.parar)throw new ErroInterrompido();
            if(d.lido&&!d.erro) {
                d.sondagem ||= {paginas:d.paginas.slice(0,2),origem:'leitura já disponível',totalPaginas:d.totalPaginas};
            }else await cvSondarDoc(d,progresso);
            cvValidarCiclo(ciclo);const periodo=cvPeriodoSondagem(d,contexto);d.selecaoPeriodo=periodo;
            if(periodo.compativel===false){d.incluir=false;d.motivoSelecao=periodo.motivo+'; disponível para inclusão manual';}
        }
        // Nomes genéricos só são sondados quando falta um tipo essencial. Não há varredura integral dos autos.
        const essenciais=['pedido','folha','pagamento','fgts',...(parcela==='1ª parcela'?[]:['s5001','dctfweb']),'condicionante','sigec'];
        let faltantes=essenciais.filter(p=>!docs.some(d=>d.incluir&&cvClasse(d)!=='ignorar'&&(cvDocTemFonte(d,p)||p==='pedido'&&pedidoDoc===d)));
        // Primeiro os nomes que sugerem documentação ou comprovantes; depois os demais, do mais recente ao mais antigo.
        const prioridade=d=>/documenta|comprovante|folha|anexo|relatorio|complementar/.test(normalizar(d.doc.descricao))?0:1;
        const genericos=docs.filter(d=>!d.incluir&&!d.local&&!d.selecaoManual&&d.indicacaoNome?.ambiguo).sort((a,b)=>prioridade(a)-prioridade(b)||(Number(b.doc.numero)||0)-(Number(a.doc.numero)||0));
        for(const d of genericos.slice(0,10)) {
            // Folha achada só num documento misto pequeno conta como fraca: a busca continua na documentação genérica.
            const folhaFraca=!faltantes.includes('folha')&&docs.filter(x=>x.incluir&&cvPapelDe(x)==='folha'||x.incluir&&x.misto&&x.paginas?.some(p=>p.papeis?.includes('folha'))).every(x=>x.misto&&(x.paginas||[]).filter(p=>p.papeis?.includes('folha')).length<=3);
            if(!faltantes.length&&!folhaFraca)break;if(!faltantes.length&&prioridade(d)!==0)break;if(CV.parar)throw new ErroInterrompido();
            await cvSondarDoc(d,progresso);
            cvValidarCiclo(ciclo);
            const texto=d.sondagem.paginas.map(p=>p.texto).join('\n'),papel=cvPapel({...d,texto});
            if(faltantes.includes(papel)) {d.papel=papel;const periodo=cvPeriodoSondagem(d,contexto);
                if(periodo.compativel!==false){d.incluir=true;d.motivoSelecao='Tipo faltante identificado na amostra: '+papel;faltantes=faltantes.filter(x=>x!==papel);}
            }
            if(!d.incluir&&prioridade(d)===0&&(faltantes.length||folhaFraca)&&(d.sondagem?.totalPaginas||0)>2){
                progresso?.(`Lendo por inteiro o doc. ${d.doc.numero} (${d.doc.descricao}) para ver que documentos ele traz…`);
                await cvLerDoc(d,progresso);cvValidarCiclo(ciclo);cvMarcarMisto(d);
                const tipos=new Set((d.paginas||[]).flatMap(p=>p.papeis||[]));
                const achados=CV_TIPOS_PAGINA.filter(x=>cvDocTemFonte(d,x)&&(faltantes.includes(x)||x==='folha'&&folhaFraca));
                if(achados.length){d.incluir=true;d.misto=true;cvMarcarMisto(d);d.misto=true;d.motivoSelecao='Documento com vários tipos; contém '+achados.map(x=>(CV_NOMES_PAPEL[x]||x).toLowerCase()).join(', ')+' (encontrado lendo o documento inteiro)';faltantes=faltantes.filter(x=>!achados.includes(x));}
            }
            if(!d.incluir)d.motivoSelecao='Nome/conteúdo da amostra não identifica fonte necessária; revisar seleção manual se faltar documento';
        }
        cvIncluirFontesJaLidas(docs,essenciais,contexto);
        // v0.7.10: comprovante juntado depois do Demonstrativo da SGCV é a transferência da liberação, não o pagamento aos empregados.
        const dataDemonstrativo=docs.filter(d=>!d.local&&(d.indicacaoNome?.papel||cvPapelDe(d))==='demonstrativo').map(d=>d.doc?.dataJuntada||'').filter(Boolean).sort()[0]||'';
        if(dataDemonstrativo)for(const d of docs)if(!d.local&&d.incluir&&!d.selecaoManual&&d!==pedidoDoc&&cvPapelDe(d)==='pagamento'&&(d.doc?.dataJuntada||'')>dataDemonstrativo){d.incluir=false;d.motivoSelecao=`Juntado depois do Demonstrativo da SGCV (${cvDataBr(dataDemonstrativo)}): é a transferência da liberação, não o pagamento aos empregados`;}
        // v0.7.6: os demais documentos do índice também são lidos (amostra rápida) e identificados pelo conteúdo.
        const lidosParaIdentificar=await cvLerRestantes(docs,progresso,ciclo);
        // Uma solicitação ajustada de nome genérico pode ter sido encontrada na amostra dos demais documentos.
        // Só substitui a versão automática por outra mais recente do mesmo contrato, CNPJ, exercício e parcela.
        if(!opcoes.pedidoId&&!pedidoDoc.selecaoManual){
            const posteriores=docs.filter(d=>d!==pedidoDoc&&!d.local&&!d.selecaoManual&&(d.incluir||d.lido&&CV_ESTRUTURA_ENTRADA.pedido.test(d.texto||'')&&!cvPareceEmail(d.texto))&&cvPapelDe(d)==='pedido'&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar'
                &&Number(d.doc.numero)>Number(pedidoDoc.doc.numero)).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero));
            for(const d of posteriores){
                await cvLerDoc(d,progresso);cvValidarCiclo(ciclo);const p=cvPedido(d);if(!p?.lista.length)continue;
                const c=cvIdentificarContexto(d,p,docs,{});
                const igual=!c.conflitos.length&&c.ano===identificado.ano&&c.parcela===identificado.parcela&&c.cnpj===identificado.cnpj&&cvDig(p.contrato)===cvDig(pedido.contrato);
                if(!igual){avisosSelecao.push(`Há outra solicitação no doc. ${d.doc.numero}, com contexto diferente ou não confirmado; confira a seleção antes de concluir.`);continue;}
                pedido=p;pedidoDoc=d;identificado=c;d.incluir=true;Object.assign(contexto,{ano:c.ano,parcela:c.parcela,cnpj:c.cnpj,contrato:p.contrato,empresa:p.empresa,identificacao:c});
                d.motivoSelecao='Solicitação ajustada mais recente, reconhecida pelo conteúdo; usada no cálculo';break;
            }
        }
        for(const d of docs.filter(d=>d!==pedidoDoc&&!d.local&&!d.selecaoManual&&cvPapelDe(d)==='pedido'&&cvClasse(d)!=='ignorar')){
            d.incluir=false;d.motivoSelecao=`Outra versão da solicitação; usada a do doc. ${pedidoDoc.doc.numero}. O original continua disponível.`;
        }
        faltantes=essenciais.filter(p=>!docs.some(d=>d.incluir&&cvClasse(d)!=='ignorar'&&(cvDocTemFonte(d,p)||p==='pedido'&&pedidoDoc===d)));
        CV.selecao={lidosParaIdentificar,em:new Date().toISOString(),contexto,indexados:docs.filter(d=>!d.local).length,
            avisos:[...avisosSelecao,...(pedidoDoc&&pedidos.length&&Number(pedidos[0].doc.numero)>Number(pedidoDoc.doc.numero)?['A solicitação mais recente não foi reconhecida; foi usada uma versão anterior. Revise antes de concluir.']:[])],
            pedidoId:pedidoDoc?.id||null,selecionados:docs.filter(d=>d.incluir&&cvClasse(d)!=='ignorar').map(d=>d.id),sondados:docs.filter(d=>d.sondagem).map(d=>d.id),
            naoSelecionados:docs.filter(d=>!d.incluir).map(d=>({documento:d.id,motivo:d.motivoSelecao})),faltantes};
        cvLog('selecao_antes_da_leitura',CV.selecao);
        CV.plano=cvMontarPlano(pedido,contexto,docs);cvRenderPlano();
        return CV.selecao;
    }

    /* Memória Excel: mesmo padrão visual do módulo previdenciário. */
    const cvSit = v => v == null ? 'Pendente de documento/leitura' : v ? 'Confere' : 'Divergente';
    function cvEtapasResultado(r){
        const leitura=l=>!l.folha?l.pendencias.find(x=>/O nome aparece na folha|Folha da 1ª parcela localizada/.test(x))||'Trabalhador não associado à folha.':l.folha.erroLeitura?'Página com falha de leitura.':l.folha.desconhecidas?.length?'Rubricas sem regra: '+l.folha.desconhecidas.map(x=>x.codigo+' '+x.descricao).join('; '):!l.folha.basesConferem?'Rubricas, bases ou líquido da própria folha não fecharam.':'Folha reconstruída e empregador conferido.';
        const etapas=[
            ['Folha e valor do 13º',l=>l.pago!=null?true:null,l=>leitura(l),'Conferir a página da folha indicada; valor ilegível permanece em branco.'],
            ['Saldo retido do 13º',l=>l.saldo13!=null?true:null,l=>l.saldo13!=null?'Saldo lido do SIGEC.':'Saldo não identificado no relatório do contrato.','Incluir ou conferir o Relatório de Liberação Analítico do SIGEC.'],
            ['Saldo retido dos encargos',l=>l.saldoEnc!=null?true:null,l=>l.saldoEnc!=null?'Saldo lido do SIGEC.':'Saldo dos encargos não identificado.','Conferir a rubrica dos encargos no relatório.'],
            ['Presença no FGTS',l=>l.fgts&&!l.fgts.conflito?true:l.ausenciaFgts?false:null,l=>l.fgts?'CPF localizado no detalhe emitido.':l.fgtsRescisao?.length?'CPF localizado em guia rescisória; falta concluir o confronto individual do 13º.':'CPF não localizado com prova suficiente.','Conferir o detalhe da guia da competência do pedido.'],
            ['Valores do FGTS',l=>l.fgOk,l=>l.fgOk==null?(l.fgts?.consolidacaoMensal13?'A guia reúne FGTS mensal e 13º na mesma base individual; falta separar os componentes. Presença e pagamento da guia são conferidos em etapas próprias.':l.fgts?.erroLeitura?'Leitura do principal do FGTS não confirmada: a base e o depósito precisam fechar na própria imagem.':!l.fgts?l.ausenciaFgts?'CPF não localizado no detalhe emitido cuja contagem foi conferida; conferir comprovação complementar.':'CPF ainda não associado ao detalhe; a leitura disponível não prova ausência.':leitura(l)):`Base: folha R$ ${cvRs(l.folha?.baseFgtsCalculada)} × GFD R$ ${cvRs(l.fgts?.base)}; depósito: R$ ${cvRs(l.folha?.fgts)} × R$ ${cvRs(l.fgts?.fgts)}.`,'Confrontar base e depósito nas duas fontes; falha da folha fica como leitura pendente.'],
            ['Valores do INSS',l=>l.inssOk,l=>l.inssOk==null?(!l.esocial?(l.relatorioInssEmpresa?'Relatório anual de INSS da empresa localizado por matrícula e nome; o S-5001 permanece sem fonte própria.':'S-5001 anual ainda não associado ao trabalhador; confira o documento e o CPF.'):leitura(l)):`Base: folha R$ ${cvRs(l.folha?.baseInssCalculada)} × S-5001 R$ ${cvRs(l.esocial?.base)}; desconto: R$ ${cvRs(l.folha?.inss)} × R$ ${cvRs(l.esocial?.inss)}.`,'Conferir base e desconto do S-5001 anual, depois de fechar a folha.'],
            ['Pagamento individual',l=>l.liquidoOk,l=>!l.pagamento?'Comprovante ainda não associado por CPF/nome.':l.liquidoOk==null?'Falta fechar a folha ou comprovar as duas parcelas do pedido integral.':l.pagamento.pagamentoIntegralUnico?`${l.pagamento.criterioLiquido} Banco R$ ${cvRs(l.pagamento.valor)}.`:`Líquido da folha R$ ${cvRs(l.folha?.liquido??l.folha?.liquidoCalculado)} × banco R$ ${cvRs(l.pagamento.valor)}.`,'Conferir nome/CPF, valor e parcelas; nome abreviado ambíguo não é associado pelo valor.'],
            ['Efetivação do pagamento',l=>l.efetivadoOk,l=>l.efetivadoOk===true?'Pagamento e autenticação reconhecidos.':'Efetivação não comprovada em todas as parcelas necessárias.','Conferir o comprovante efetivado, além do agendamento/listagem.'],
            ['Prazo do pagamento',l=>l.prazoOk,l=>l.prazoOk===true?'Data ou limite comprovado do crédito compatível com o checklist.':l.prazoOk===false?'Data comprovada fora do limite adotado no checklist.':'Sem data ou limite comprovado do crédito; emissão e programação não bastam.','Conferir a data do crédito efetivado e a parcela do pedido.'],
            ['Salário e referência CCT',l=>l.baseCctOk,l=>l.baseCctOk==null?'Referência, vigência ou salário ainda sem conferência.':`Salário R$ ${cvRs(l.folha?.salarioMes)}; piso R$ ${cvRs(l.custo?.base)}.`,'Conferir vigência e posto da planilha de custos; médias e avos permanecem no checklist.'],
        ];
        if(r.contexto.parcela==='1ª parcela')etapas.splice(etapas.findIndex(e=>e[0]==='Valores do INSS'),1);
        return etapas.map(([tema,teste,motivo,acao])=>{
            const itens=r.linhas.map(l=>({cpf:l.cpf,nome:l.nome,status:teste(l)??null,motivo:motivo(l),fonte:/FGTS/.test(tema)?(l.fgts?.fontes||r.gfd?.flatMap(g=>g.detalhe?.fontes||[])||[]).map(cvFonteTxt).join('; '):/pagamento/i.test(tema)?cvUnique([cvFonteTxt(l.pagamento?.fonte),...cvPendenciasLinha(l,r).filter(p=>/pagamento|efetivação e prazo/i.test(p.tema)).map(p=>p.fonte)].filter(Boolean)).join('; '):/CCT/.test(tema)?cvFonteTxt(l.custo?.fonte||l.folha?.fonte):cvFonteTxt(l.folha?.fonte||l.fonte)}));
            return {tema,confere:itens.filter(i=>i.status===true).length,diverge:itens.filter(i=>i.status===false).length,pendente:itens.filter(i=>i.status==null).length,total:itens.length,acao,itens};
        });
    }
    function cvHTMLEtapas(r){
        const etapas=cvEtapasResultado(r);
        return `<details class="cv-modulo" open><summary>O que deu certo e o que ainda falta</summary><p class="cv-ajuda"><b>Pendente</b>: faltou documento, associação ou leitura segura. <b>Divergente</b>: os valores extraídos ficaram diferentes; confira as fontes, especialmente quando houver OCR. A proposta de valor é separada da conclusão de todo o checklist.</p><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Etapa</th><th>Conferem</th><th>Divergem</th><th>Pendentes</th><th>Detalhe e próxima ação</th></tr></thead><tbody>${etapas.map(e=>`<tr><td>${esc(e.tema)}</td><td>${e.confere}/${e.total}</td><td>${e.diverge}</td><td>${e.pendente}</td><td>${e.diverge||e.pendente?`<details><summary>Ver quem e por quê</summary><p>${esc(e.acao)}</p><ul>${e.itens.filter(i=>i.status!==true).map(i=>`<li><b>${esc(i.nome)}</b> — ${cvSit(i.status)}. ${esc(i.motivo)} <small>${esc(i.fonte)}</small></li>`).join('')}</ul></details>`:'Conferido nesta etapa.'}</td></tr>`).join('')}</tbody></table></div></details>`;
    }
    function cvAgruparPendencias(pendencias,quantidade) {
        const grupos=new Map();for(const p of pendencias){const k=JSON.stringify([p.tipo,p.tema,p.obs]);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(p);}
        return [...grupos.values()].flatMap(g=>quantidade>1&&new Set(g.map(x=>x.cpf).filter(Boolean)).size===quantidade?[{...g[0],cpf:'',nome:`Todos os ${quantidade} trabalhadores`,fonte:'Consultar fontes individuais nas abas detalhadas.'}]:g);
    }
    function cvConferenciaCctPorPosto(r) {
        const grupos=new Map();
        for(const l of r.linhas){
            const c=l.custo,posto=c?.posto||l.posto||l.postoLocal||'Posto não identificado',municipio=c?.municipio||l.municipio||'';
            // Custos, jornadas, fontes e datas distintos nunca são fundidos em uma referência única.
            const chave=JSON.stringify([posto,municipio,c?.cct,c?.referencia,c?.vigenciaInicio,c?.vigenciaFim,c?.base,c?.total,c?.fonte?.documento,c?.fonte?.celula]);
            if(!grupos.has(chave))grupos.set(chave,{posto,municipio,c,linhas:[]});
            grupos.get(chave).linhas.push(l);
        }
        return [...grupos.values()].map(({posto,municipio,c,linhas})=>{
            const salarios=linhas.map(l=>l.folha?.salarioMes).filter(v=>v!=null),abaixo=linhas.filter(l=>l.baseCctOk===false),faltantes=linhas.filter(l=>l.baseCctOk==null);
            const referenciaValida=!!c&&!c.vigenciaPendente,menor=salarios.length?Math.min(...salarios):null,maior=salarios.length?Math.max(...salarios):null;
            const situacao=abaixo.length?'Divergente':!referenciaValida||faltantes.length?'Pendente':'Confere';
            const avos=linhas.filter(l=>l.exameCct?.avosOk===false),adicionais=linhas.filter(l=>l.exameCct?.adicionaisARevisar);
            const obs=[!c?'Referência não associada: '+cvUnique(linhas.map(l=>l.vinculoCustos?.motivo).filter(Boolean)).join('; '):c.vigenciaPendente?'Vigência da referência não confirmada.':'Salário-base confrontado com a referência informada na planilha de custos/CCT.',
                abaixo.length?'Salários abaixo da referência: '+abaixo.map(l=>l.nome).join('; '):'',
                faltantes.length?'Salário ou referência sem conferência completa: '+faltantes.map(l=>l.nome).join('; '):'',
                'Adicionais e médias anuais permanecem nas abas individuais; este confronto salarial não encerra o exame integral da CCT.'].filter(Boolean).join(' ');
            return {posto,municipio,quantidade:linhas.length,menor,maior,piso:c?.base??null,remuneracao:c?.total??null,situacao,
                abaixo:abaixo.length,avos:avos.length,adicionais:adicionais.length,cct:c?.cct||'Não identificada',dataBase:c?.dataBase||'',
                referencia:c?.referencia||'',inicio:c?.vigenciaInicio||'',fim:c?.vigenciaFim||'',
                arquivo:c?.fonte?.arquivo||'',fonte:cvFonteTxt(c?.fonte),trabalhadores:linhas.map(l=>l.nome).join('; '),
                postosPedido:cvUnique(linhas.map(l=>l.postoLocal)).join('; '),obs};
        }).sort((a,b)=>a.municipio.localeCompare(b.municipio,'pt-BR')||a.posto.localeCompare(b.posto,'pt-BR')||a.referencia.localeCompare(b.referencia));
    }
    function cvFontePendencia(l,obs,r) {
        if(/SIGEC|saldo retido|Saldo do 13º lido por OCR/i.test(obs))return cvFonteTxt(l.leituraSaldo?.fonte)||(r.fonteSaldo||[]).map(f=>'doc. '+f.numero).join('; ');
        if(/Encargos calculados sobre a base anual proporcional/i.test(obs))return `Pedido: ${cvFonteTxt(l.fonte)}; folha: ${cvFonteTxt(l.folha?.fonte)}`;
        if(/pagamento|comprovante|retorno.*banc/i.test(obs))return cvFonteTxt(l.pagamento?.fonte||l.pagamentosSuspeitos?.[0]?.fonte||l.folha?.fonte||l.fonte);
        return cvFonteTxt(l.folha?.fonte||l.fonte);
    }
    // A mesma lista alimenta o painel, o resumo de causas, o CSV e a memória Excel.
    // Os estados numéricos e o checklist continuam vindo da análise original.
    function cvPendenciasLinha(l,r) {
        const itens=(l.pendencias||[]).map(obs=>({causa:cvCausaPendencia(obs,r.folhaPorOcr),tema:'Conferência individual',obs,fonte:cvFontePendencia(l,obs,r)}));
        const add=(causa,tema,obs,fonte,tipo)=>{if(!itens.some(x=>x.obs===obs))itens.push({causa,tema,obs,fonte:fonte||'',tipo});};
        if(l.ausenciaFgts)add('documento','FGTS',l.motivo||'CPF não localizado no detalhe emitido do FGTS da competência do pedido.',
            cvUnique((r.gfd||[]).flatMap(g=>(g.detalhe?.fontes||[]).map(cvFonteTxt))).join('; '),'Ausência no detalhe lido');
        for(const [tema,ok,jaDescrita,fonte] of [
            ['FGTS',l.fgOk,/FGTS.*diferente|diferente.*FGTS/i,cvFonteTxt(l.folha?.fonte)],
            ['INSS',l.inssOk,/INSS.*diferente|diferente.*INSS/i,cvFonteTxt(l.folha?.fonte)],
            ['Posto/localidade',l.postoOk,/posto.*n[ãa]o [ée] o mesmo/i,cvFonteTxt(l.fonte)]
        ])if(ok===false&&!itens.some(x=>jaDescrita.test(x.obs)))add('divergencia',tema,'Valores ou identificação diferentes; confira as abas e as fontes de '+tema+'.',fonte);
        if(l.liquidoOk===false)add('divergencia','Pagamento líquido',`Líquido da folha R$ ${cvRs(l.folha?.liquido??l.folha?.liquidoCalculado)} diferente do banco R$ ${cvRs(l.pagamento?.valor)}.`,
            `Folha: ${cvFonteTxt(l.folha?.fonte)}; banco: ${cvFonteTxt(l.pagamento?.fonte)}`);
        if(l.prazoOk===false)add('divergencia','Prazo do pagamento','A data comprovada do pagamento está fora do limite adotado no checklist; confira as datas e a parcela.',cvFonteTxt(l.pagamento?.fonte));
        const faltaEfetivacao=l.efetivadoOk==null||l.efetivadoOk===false,faltaData=l.prazoOk==null;
        if(faltaEfetivacao||faltaData||l.liquidoOk==null){
            const retorno=(l.pagamentosEncontrados||[]).find(p=>p.tipoComprovacao==='retorno_sem_inconsistencia'&&!p.suspeitaOcr&&!p.valorIlegivel
                && l.pagamento?.valor===p.valor);
            if(retorno&&(faltaEfetivacao||faltaData)){
                const faltas=[faltaEfetivacao?'a efetivação explícita':null,faltaData?'a data ou o limite comprovado do crédito':null].filter(Boolean).join(' e ');
                add('documento','Efetivação e prazo',`Retorno do Bradesco lido, com nome e valor R$ ${cvRs(retorno.valor)} e mensagem “Sem Inconsistência”. Falta comprovar ${faltas}; a mensagem não comprova a liquidação.`,cvFonteTxt(retorno.fonte));
            }else if(!l.pagamento){
                const suspeitos=l.pagamentosSuspeitos||[],encontrados=l.pagamentosEncontrados||[],causa=suspeitos.length?'leitura':encontrados.length?'revisao':'documento';
                add(causa,'Pagamento individual',suspeitos.length?'Pagamento com leitura ou vínculo não confirmado; confira o nome e os valores na imagem.':encontrados.length?'Há registros bancários, mas a associação ficou sem conclusão segura; confira os candidatos.':'Comprovante individual não associado; confira a seleção dos documentos e a identificação do trabalhador.',
                    cvUnique([...suspeitos,...encontrados].map(p=>cvFonteTxt(p.fonte))).join('; '));
            }else if(!itens.some(x=>/comprovado s[oó] pela listagem|falta associar o comprovante|Valor do comprovante.*ileg[ií]vel/i.test(x.obs))){
                const cp=l.pagamento,ilegivel=cp.valorIlegivel||cp.suspeitaOcr,lista=cp.prioridade<=2;
                const faltas=[l.liquidoOk==null?'o confronto do líquido':null,faltaEfetivacao?'a efetivação':null,faltaData?'a data ou o limite comprovado do crédito':null].filter(Boolean).join(', ');
                add(ilegivel?'leitura':lista?'documento':'revisao','Pagamento individual',`Pagamento associado, mas falta confirmar ${faltas}. ${cp.observacao||'Confira o comprovante e o retorno bancário.'}`,cvFonteTxt(cp.fonte));
            }
        }
        return itens;
    }
    function cvSituacaoResultado(r,revisoes=CV.revisoes) {
        if(r.erro)return 'Conferência não concluída';
        if(!r.linhas?.length||r.totais?.calculado==null||r.linhas.some(l=>l.total==null))return 'Cálculo incompleto; confira as pendências';
        const checklist=cvChecklistEfetivo(r,revisoes),incidencias=r.composicaoBases?.criterios?.some(c=>c.pendente);
        return checklist.some(c=>['PENDENTE','NAO'].includes(c.status))||r.linhas.some(l=>cvPendenciasLinha(l,r).length)||(r.pendenciasGerais||[]).length||incidencias
            ?'Cálculo concluído; conferência com pendências':'Conferência automática concluída';
    }
    function cvDadosRelatorio(r,exportacao={}) {
        const trabalhadores=r.linhas.map(l=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,posto:l.postoLocal,
            solicitado:l.solTot,sol13:l.sol13,solEnc:l.solEnc,pago:l.pago,saldo13:l.saldo13,saldoEnc:l.saldoEnc,
            lib13:l.lib13,encargos:l.encargos,total:l.total,indeferido:l.indeferido,
            situacao:l.total==null?'Não calculado':l.ausenciaFgts?'Ausente da GFD':cvPendenciasLinha(l,r).length?'Revisar pendências':'Calculado para revisão',
            obs:cvUnique([l.motivo,...cvPendenciasLinha(l,r).map(p=>p.obs)].filter(Boolean)).join(' '),fonte:cvFonteTxt(l.fonte),folha:cvFonteTxt(l.folha?.fonte),confereSgcv:l.confere==null?'Não comparado':l.confere?'Confere':'Divergente',sgcv13:l.gabarito?Math.round(l.gabarito.lib13*100):null,sgcvEnc:l.gabarito?Math.round(l.gabarito.libEnc*100):null,sgcvTotal:l.gabarito?Math.round(l.gabarito.lib*100):null}));
        const pendencias=r.linhas.flatMap(l=>cvPendenciasLinha(l,r).map(p=>({tipo:p.tipo||(p.causa==='divergencia'?'Divergência':p.causa==='revisao'?'Revisão humana':'Não conferido / revisar'),
            cpf:cvFmtCpf(l.cpf),nome:l.nome,tema:'Causa: '+CV_CAUSAS[p.causa]+' · '+p.tema,obs:p.obs,fonte:p.fonte})));
        pendencias.push(...(r.pendenciasGerais||[]).map(p=>({tipo:'Não conferido / revisar',cpf:'',nome:'Documento/guia',tema:'Causa: '+CV_CAUSAS[p.causa||cvCausaPendencia(p.obs)],obs:p.obs,fonte:cvFonteTxt(p.fonte)})));
        pendencias.push(...r.avisos.map(obs=>({tipo:'Aviso geral',cpf:'',nome:'',tema:'Documentos/seleção',obs,fonte:''})));
        const bases=r.linhas.map(l=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,
            fgRub:l.folha?.baseFgtsCalculada??null,fgFolha:l.folha?.baseFgts??null,fgDoc:l.fgts?.base??null,fgSit:cvSit(l.fgOk),
            inRub:l.folha?.baseInssCalculada??null,inFolha:l.folha?.baseInss??null,inDoc:l.esocial?.base??null,inSit:cvSituacaoInss(l,r.contexto.parcela),
            fonteFg:(l.fgts?.fontes||[]).map(cvFonteTxt).join('; '),fonteIn:cvFonteTxt(l.esocial?.fonteBase||l.esocial?.fonte),fonteFolha:cvFonteTxt(l.folha?.fonte)}));
        const rubricas=r.linhas.flatMap(l=>(l.folha?.rubricas||[]).map(x=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,codigo:x.codigo,descricao:x.descricao,referencia:x.referencia,valor:x.valor,
            parcela:x.regra?.parcela??null,fgts:x.regra?.fgts??null,inss:x.regra?.inss??null,liquido:x.regra?.liquido??null,regra:x.regra?.origem||'Regra não identificada',fonte:cvFonteTxt(x.fonte)})));
        const pagamentos=r.linhas.map(l=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,rubricas:l.pagamento?.pagamentoIntegralUnico?l.pagamento.totalLiquidoDocumentado:l.folha?.liquidoCalculado??null,folha:l.pagamento?.pagamentoIntegralUnico?l.pagamento.totalLiquidoDocumentado:l.folha?.liquido??null,banco:l.pagamento?.valor??null,
            situacao:cvSit(l.liquidoOk),efetivado:cvSit(l.efetivadoOk),data:l.pagamento?.data||'',dataMaxima:l.pagamento?.dataMaximaComprovada||'',criterioData:l.pagamento?.criterioData||l.pagamento?.campoData||'',nomeBanco:l.pagamento?.nomeBancarioOriginal||'',prazo:cvSit(l.prazoOk),
            vinculo:l.pagamento?.vinculo||'Pagamento não associado',obs:cvUnique([l.pagamento?.criterioLiquido,l.pagamento?.observacao,...cvPendenciasLinha(l,r).filter(p=>/pagamento|efetivação e prazo/i.test(p.tema)).map(p=>p.obs)].filter(Boolean)).join(' ')||'Não confundir falha de leitura/associação com ausência de pagamento.',fonte:cvUnique([cvFonteTxt(l.pagamento?.fonte),...cvPendenciasLinha(l,r).filter(p=>/pagamento|efetivação e prazo/i.test(p.tema)).map(p=>p.fonte)].filter(Boolean)).join('; ')}));
        const revisoesOcr=(r.revisoesOcr||[]).flatMap(p=>p.campos.map(c=>({cpf:cvFmtCpf(c.cpf),nome:c.nome,campo:`${c.origem}: ${c.campo}`,
            original:c.valorAnterior,confirmado:c.status==='confirmado'?c.valor:null,status:c.status==='confirmado'?'Duas leituras concordantes':'Sem consenso; revisar',fonte:cvFonteTxt(p.fonte)})));
        return {etapas:cvEtapasResultado(r),trabalhadores,cctPorPosto:cvConferenciaCctPorPosto(r),pendencias:cvAgruparPendencias(pendencias,r.linhas.length),bases,rubricas,pagamentos,revisoesOcr,inssEmpresa:cvDadosInssEmpresa(r),composicaoBases:r.composicaoBases||cvComposicaoBases(r),checklist:cvChecklistEfetivo(r,exportacao.revisoes||CV.revisoes)};
    }
    async function cvMemoriaExcel(r, lib = typeof ExcelJS!=='undefined'?ExcelJS:globalThis.ExcelJS, exportacao=null) {
        if(!lib?.Workbook)throw new Error('ExcelJS não carregou. Atualize o script e recarregue o PROAD. O CSV continua disponível.');
        const estado=exportacao||{documentos:CV.documentos,revisoes:CV.revisoes,plano:CV.plano,leitura:cvResumoLeitura()};
        const wb=new lib.Workbook(), dados=cvDadosRelatorio(r,estado), gerado=exportacao?.geradoEm?new Date(exportacao.geradoEm):new Date();
        wb.creator='Robô Conta Vinculada — SGCV';wb.created=gerado;wb.calcProperties={fullCalcOnLoad:true};
        const verde='00695C',claro='E0F2F1',borda='CFD8DC',cinza='546E7A',num='#,##0.00;[Red](#,##0.00);0.00';
        const fill=cor=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+cor}});
        const letra=n=>{let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;};
        const subtitulo=`PROAD ${r.contexto.proad} · ${r.contexto.empresa||''} · ${r.contexto.contrato||''} · ${r.contexto.parcela} / ${r.contexto.ano} · v${exportacao?.robo||VERSAO}`;
        function aba(nome,titulo,cols,linhas,opts={}) {
            const ws=wb.addWorksheet(nome,{views:[{state:'frozen',ySplit:4,xSplit:opts.congelarCpf?2:0}],properties:{defaultRowHeight:18},
                pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:cols.length>12?2:1,fitToHeight:0,printTitlesRow:'1:4',margins:{left:0.3,right:0.3,top:0.4,bottom:0.4,header:0.15,footer:0.15}}});
            ws.columns=cols.map(c=>({width:c.w||15}));
            const fimPrincipal=opts.composicao?opts.composicao.inicio-3:cols.length;
            const fimTitulo=opts.tituloAte||fimPrincipal;
            ws.mergeCells(1,1,1,fimTitulo);ws.mergeCells(2,1,2,fimTitulo);
            ws.getCell(1,1).value=titulo;ws.getCell(1,1).font={name:'Arial',size:14,bold:true,color:{argb:'FF'+verde}};ws.getRow(1).height=26;
            ws.getCell(2,1).value=subtitulo;ws.getCell(2,1).font={name:'Arial',size:10,color:{argb:'FF'+cinza}};
            ws.getCell(2,1).alignment={wrapText:true,vertical:'top'};ws.getRow(2).height=32;
            if(opts.composicao){
                const inicio=opts.composicao.inicio;
                ws.mergeCells(1,inicio,1,cols.length);ws.mergeCells(2,inicio,2,cols.length);
                ws.getCell(1,inicio).value='Composição da base de cálculo — '+opts.composicao.tributo;
                ws.getCell(1,inicio).font={name:'Arial',size:14,bold:true,color:{argb:'FF'+verde}};
                ws.getCell(2,inicio).value='Rubricas identificadas nesta análise: valores positivos somam; negativos deduzem; zero não integra a base. Célula vazia: rubrica ausente ou incidência não definida; conferir Critérios rubricas.';
                ws.getCell(2,inicio).font={name:'Arial',size:10,color:{argb:'FF'+cinza}};
                ws.getCell(2,inicio).alignment={wrapText:true,vertical:'top'};
            }
            cols.forEach((c,i)=>{if(c.tipo==='espaco')return;const cel=ws.getCell(4,i+1);cel.value=c.h;cel.fill=fill(verde);cel.font={name:'Arial',size:10,bold:true,color:{argb:'FFFFFFFF'}};cel.alignment={wrapText:true,vertical:'middle',horizontal:'center'};});
            ws.getRow(4).height=cols.some(c=>c.rubrica)?76:34;
            const index=Object.fromEntries(cols.map((c,i)=>[c.k,i+1]));
            linhas.forEach((linha,n)=>{
                const row=ws.getRow(n+5);let altura=20;
                cols.forEach((c,i)=>{
                    if(c.tipo==='espaco')return;
                    const cel=row.getCell(i+1),v=linha[c.k];cel.font={name:'Arial',size:10};cel.alignment={vertical:'top',wrapText:true};
                    cel.border={bottom:{style:'hair',color:{argb:'FF'+borda}}};
                    if(n%2)cel.fill=fill('F3F7F6');
                    if(c.tipo==='money'){cel.value=v==null?null:v/100;cel.numFmt=num;cel.alignment={horizontal:'right',vertical:'top'};}
                    else if(c.tipo==='somaRubricas'){
                        if(v!=null&&c.somar.length){
                            const refs=c.somar.map(k=>`${letra(index[k])}${n+5}`);
                            cel.value={formula:`SUM(${refs.join(',')})`,result:v/100};cel.numFmt=num;
                        }
                    }else if(c.tipo==='dif'){
                        const a=linha[c.a],b=linha[c.b];
                        if(a!=null&&b!=null){const ca=`${letra(index[c.a])}${n+5}`,cb=`${letra(index[c.b])}${n+5}`;cel.value={formula:`IF(COUNT(${ca},${cb})=2,ROUND(${ca}-${cb},2),"")`,result:(a-b)/100};cel.numFmt=num;}
                    }else if(c.tipo==='date'){
                        const data=cvData(v);cel.value=data?new Date(data+'T12:00:00Z'):null;cel.numFmt='dd/mm/yyyy';
                    }else {cel.value=v==null||v===''?null:v;
                        if(typeof v==='string')cel.numFmt='@';
                        if(c.tipo==='status'){
                            const cor=/^(?:Divergente|Não$|NAO$|Ausente|Ausência)/.test(String(v))?'FFCDD2':/^(?:Pendente|PENDENTE|Não conferido|Não calculado|Revisar)/.test(String(v))?'FFF3CD':/^(?:Sim$|SIM$|Confere$)/.test(String(v))?'E8F5E9':null;
                            if(cor)cel.fill=fill(cor);
                        }
                    }
                    if(!['money','somaRubricas','dif','date'].includes(c.tipo))altura=Math.max(altura,Math.ceil(String(v??'').length/Math.max(8,(c.w||15)-2))*14);
                });row.height=Math.min(409,altura+5);
            });
            ws.autoFilter={from:{row:4,column:1},to:{row:Math.max(4,linhas.length+4),column:fimPrincipal}};
            if(linhas.length)cols.forEach((c,i)=>{if(c.tipo!=='dif')return;const col=letra(i+1);
                ws.addConditionalFormatting({ref:`${col}5:${col}${linhas.length+4}`,rules:[{type:'expression',formulae:[`AND(ISNUMBER(${col}5),ABS(${col}5)>0.000001)`],style:{fill:fill('FFCDD2'),font:{bold:true,color:{argb:'FFB71C1C'}}}}]});
            });
            ws.headerFooter.oddFooter=`&LConta Vinculada · PROAD ${r.contexto.proad}&RPágina &P de &N`;
            if(opts.totais){const n=linhas.length+6;ws.getCell(n,1).value='TOTAIS';
                for(const k of opts.totais){const i=index[k];if(!i)continue;const valores=linhas.map(l=>l[k]),completo=valores.length>0&&valores.every(v=>v!=null);
                    const cel=ws.getCell(n,i);cel.value={formula:`IF(COUNT(${letra(i)}5:${letra(i)}${linhas.length+4})=${linhas.length},SUM(${letra(i)}5:${letra(i)}${linhas.length+4}),"")`,result:completo?valores.reduce((s,v)=>s+v,0)/100:''};cel.numFmt=num;
                }ws.getRow(n).eachCell(c=>{c.fill=fill(claro);c.font={name:'Arial',size:10,bold:true};});}
            return ws;
        }
        const id=[{h:'CPF',k:'cpf',w:17},{h:'Terceirizado',k:'nome',w:34}],money=(h,k)=>({h,k,tipo:'money',w:16}),status=(h,k)=>({h,k,tipo:'status',w:22});
        const comp=dados.composicaoBases;
        const colunasRubricas=m=>m.colunas.map(c=>({...money(c.titulo,c.key),w:21,rubrica:true}));
        const somaRubricas=(h,k,m)=>({...money(h,k),tipo:'somaRubricas',somar:m.colunas.map(c=>c.key)});
        const resumo=aba('Resumo','Conferência da conta vinculada — 13º salário',[{h:'Indicador',k:'indicador',w:36},{h:'Quantidade / situação',k:'valor',w:32},{h:'Valor (R$)',k:'reais',tipo:'money',w:21},{h:'Observação',k:'obs',w:78}],[
            ...cvFrasesResumo(r,estado.revisoes).map((frase,i)=>({indicador:i?'':'Em resumo',valor:'',obs:frase})),
            ...dados.etapas.map(e=>({indicador:e.tema,valor:`${e.confere}/${e.total} conferem`,obs:`${e.diverge} divergentes; ${e.pendente} pendentes. ${e.acao}`})),
            {indicador:'Situação',valor:cvSituacaoResultado(r,estado.revisoes),obs:'A proposta numérica e a conclusão do checklist são verificadas separadamente. A conclusão do processo depende da revisão de quem o analisa.'},
            {indicador:'Trabalhadores do pedido',valor:r.linhas.length},
            {indicador:'Folha associada',valor:r.linhas.filter(l=>l.folha).length,obs:`${r.diagnosticoFolha?.rejeitados.length||0} registro(s) rejeitado(s) por CNPJ, parcela ou exercício.`},
            {indicador:'FGTS localizado',valor:r.linhas.filter(l=>l.fgts).length},
            {indicador:'S-5001 anual localizado',valor:r.linhas.filter(l=>l.esocial).length},
            {indicador:'Pagamento associado',valor:r.linhas.filter(l=>l.pagamento).length},
            {indicador:'Total solicitado',reais:r.totais.solicitado},
            {indicador:'13º calculado',reais:r.totais.lib13},
            {indicador:'Encargos calculados',reais:r.totais.encargos},
            {indicador:'Total calculado para revisão',reais:r.totais.calculado,obs:r.totais.calculado==null?'Cálculo incompleto: não somar valores parciais como total conferido.':''},
            {indicador:'Diferença do pedido',reais:r.totais.indeferido},
            ...Object.entries(CV_NOMES_STATUS).map(([k,nome])=>({indicador:`Checklist — ${nome}`,valor:dados.checklist.filter(c=>c.status===k).length})),
            {indicador:'Documentos',valor:`${estado.leitura?.selecionados??0} selecionados / ${estado.documentos.length} indexados`,obs:'Fontes mostra a seleção, o motivo e o método de leitura de cada documento.'},
            {indicador:'Gerado em',valor:gerado.toLocaleString('pt-BR')},
            {indicador:'Captura do pacote',valor:exportacao?.capturaId||'Exportação individual',obs:exportacao?.avisoExportacao||'Valores independentes; comparação com a SGCV feita posteriormente.'},
            {indicador:'Comparação SGCV',valor:r.gabarito?`${r.gabarito.iguais}/${r.gabarito.comparados} iguais`:'Não comparado',reais:r.gabarito?.total??null,obs:'O Demonstrativo não alimenta a proposta de liberação.'},
        ]);
        const pend=aba('Pendências','Pendências e divergências',[status('Tipo','tipo'),...id,{h:'Tema',k:'tema',w:24},{h:'O que verificar',k:'obs',w:80},{h:'Fonte',k:'fonte',w:27}],dados.pendencias.length?dados.pendencias:[{tipo:'Sem registros',obs:'Nenhuma pendência registrada; confira o checklist.'}]);
        aba('Checklist','Checklist — modelo Certidão',[{h:'Célula modelo',k:'id',w:14},{h:'Grupo',k:'grupo',w:28},{h:'Verificação',k:'texto',w:68},status('Robô','robo'),status('Após revisão','status'),{h:'Observação revisada',k:'obs',w:95},{h:'Observação do robô',k:'obsOriginal',w:95},{h:'Origem',k:'origem',w:15},{h:'Alterado em',k:'alteradoEm',w:26}],dados.checklist.map(c=>({...c,status:CV_NOMES_STATUS[c.status],robo:CV_NOMES_STATUS[r.checklist.find(x=>x.id===c.id)?.status],obsOriginal:r.checklist.find(x=>x.id===c.id)?.obs})));
        const trabalhadores=aba('13º e saldos','Solicitação, folha e saldo por trabalhador',[...id,{h:'Posto / localidade',k:'posto',w:43},money('13º solicitado','sol13'),money('Encargos solicitados','solEnc'),money('Parcela na folha','pago'),money('Saldo retido 13º','saldo13'),money('Saldo retido encargos','saldoEnc'),money('13º calculado','lib13'),money('Encargos calculados','encargos'),money('Total calculado','total'),money('Total solicitado','solicitado'),{h:'Diferença pedido',k:'dif',tipo:'dif',a:'solicitado',b:'total',w:16},status('Situação','situacao'),{h:'Motivo / pendências',k:'obs',w:85},{h:'Fonte pedido',k:'fonte',w:25},{h:'Fonte folha',k:'folha',w:25},status('Confere com a SGCV','confereSgcv'),money('13º SGCV','sgcv13'),money('Encargos SGCV','sgcvEnc'),money('Total SGCV','sgcvTotal'),{h:'Dif. calculado − SGCV',k:'difSgcv',tipo:'dif',a:'total',b:'sgcvTotal',w:19}],dados.trabalhadores,{congelarCpf:true,totais:['sol13','solEnc','pago','saldo13','saldoEnc','lib13','encargos','total','solicitado']});
        // A folha principal contém os valores; o resumo apenas os referencia.
        const totalRow=dados.trabalhadores.length+6;
        for(const [linha,coluna,centavos] of [[11,'L',r.totais.solicitado],[12,'I',r.totais.lib13],[13,'J',r.totais.encargos],[14,'K',r.totais.calculado]])resumo.getCell(linha,3).value={formula:`'13º e saldos'!${coluna}${totalRow}`,result:centavos==null?'':centavos/100};
        resumo.getCell(15,3).value={formula:'IF(COUNT(C11,C14)=2,ROUND(C11-C14,2),"")',result:r.totais.indeferido==null?'':r.totais.indeferido/100};
        const espacos=[{h:'',k:'espaco1',tipo:'espaco',w:3},{h:'',k:'espaco2',tipo:'espaco',w:3}];
        const principaisFg=[...id,money('Folha — base FGTS','fgFolha'),money('FGTS Digital — base','fgDoc'),{h:'Dif. bases folha − GFD',k:'difBases',tipo:'dif',a:'fgFolha',b:'fgDoc',w:19},money('FGTS — folha','valorFolha'),money('FGTS — GFD','valorGfd'),{h:'Dif. recolhimento',k:'dv',tipo:'dif',a:'valorFolha',b:'valorGfd',w:17},status('Conferência FGTS','fgSit'),{h:'Fonte folha',k:'fonteFolha',w:26},{h:'Fonte FGTS',k:'fonteFg',w:40}];
        const principaisIn=[...id,money('Folha — base INSS','inFolha'),money('S-5001 — base INSS','inDoc'),{h:'Dif. bases folha − S-5001',k:'difBases',tipo:'dif',a:'inFolha',b:'inDoc',w:19},money('INSS — folha','descFolha'),money('INSS — S-5001','descS5'),{h:'Dif. descontos',k:'dd',tipo:'dif',a:'descFolha',b:'descS5',w:17},status('Conferência INSS','inSit'),{h:'Fonte folha',k:'fonteFolha',w:26},{h:'Fonte S-5001',k:'fonteIn',w:40}];
        const folhaFg=aba('Bases FGTS','FGTS — folha × FGTS Digital',[...principaisFg,...espacos,...colunasRubricas(comp.fgts),somaRubricas('Base recomposta — rubricas','fgRub',comp.fgts),{h:'Dif. composição − folha',k:'df',tipo:'dif',a:'fgRub',b:'fgFolha',w:19},{h:'Dif. composição − GFD',k:'dg',tipo:'dif',a:'fgRub',b:'fgDoc',w:19},status('Incidência','revisao'),{h:'Rubricas a revisar',k:'incPend',w:45}],dados.bases.map((b,i)=>({...b,...comp.fgts.linhas[i].valores,fgRub:comp.fgts.linhas[i].total,revisao:comp.fgts.linhas[i].revisao,incPend:comp.fgts.linhas[i].pendentes.join('; '),valorFolha:r.linhas[i].folha?.fgts??null,valorGfd:r.linhas[i].fgts?.fgts??null})),{congelarCpf:true,composicao:{inicio:principaisFg.length+3,tributo:'FGTS'}});
        const folhaIn=aba('Bases INSS',comp.inss.aplicavel?'INSS anual — folha × S-5001':'INSS anual — não se aplica à 1ª parcela',[...principaisIn,...espacos,...colunasRubricas(comp.inss),somaRubricas('Base recomposta — rubricas','inRub',comp.inss),{h:'Dif. composição − folha',k:'df',tipo:'dif',a:'inRub',b:'inFolha',w:19},{h:'Dif. composição − S-5001',k:'ds',tipo:'dif',a:'inRub',b:'inDoc',w:19},status('Incidência','revisao'),{h:'Rubricas a revisar',k:'incPend',w:45}],dados.bases.map((b,i)=>({...b,...comp.inss.linhas[i].valores,inRub:comp.inss.linhas[i].total,revisao:comp.inss.aplicavel?comp.inss.linhas[i].revisao:'Não se aplica à 1ª parcela',incPend:comp.inss.aplicavel?comp.inss.linhas[i].pendentes.join('; '):'',descFolha:r.linhas[i].folha?.inss??null,descS5:r.linhas[i].esocial?.inss??null})),{congelarCpf:true,composicao:{inicio:principaisIn.length+3,tributo:'INSS'}});
        aba('Critérios rubricas','Critérios de incidência — exame por rubrica',[{h:'Código da empresa',k:'codigo',w:18},{h:'Descrição na folha',k:'descricao',w:38},{h:'Tratamento FGTS',k:'fgts',w:18},{h:'Tratamento INSS',k:'inss',w:18},status('Revisão de incidência','situacao'),{h:'Critério / o que verificar',k:'criterio',w:95},{h:'Origem da regra',k:'origem',w:25},{h:'Fundamentos de referência',k:'fundamento',w:85},{h:'Fonte da rubrica',k:'fonte',w:26}],comp.criterios);
        aba('Rubricas','Composição das bases por rubrica',[...id,{h:'Código',k:'codigo',w:12},{h:'Descrição',k:'descricao',w:43},{h:'Referência',k:'referencia',w:13},money('Valor da rubrica','valor'),{h:'Fator parcela',k:'parcela',w:13},{h:'Fator FGTS',k:'fgts',w:13},{h:'Fator INSS',k:'inss',w:13},{h:'Fator líquido',k:'liquido',w:13},{h:'Regra aplicada',k:'regra',w:30},{h:'Fonte',k:'fonte',w:25}],dados.rubricas,{congelarCpf:true});
        const cctPostos=aba('Conferência CCT','Conferência com custos/CCT — por posto e vigência',[
            {h:'Posto / jornada da referência',k:'posto',w:42},{h:'Município',k:'municipio',w:22},{h:'Trabalhadores',k:'quantidade',w:15},
            money('Salário-base custos/CCT','piso'),money('Menor salário na folha','menor'),money('Maior salário na folha','maior'),
            {h:'Dif. menor salário − referência',k:'difPiso',tipo:'dif',a:'menor',b:'piso',w:23},status('Confronto salarial','situacao'),
            {h:'Salários abaixo da referência',k:'abaixo',w:20},{h:'Avos a revisar',k:'avos',w:17},{h:'Adicionais a revisar',k:'adicionais',w:19},
            {h:'CCT informada na planilha',k:'cct',w:25},{h:'Data-base informada',k:'dataBase',tipo:'date',w:20},
            {h:'Data de referência adotada',k:'referencia',tipo:'date',w:22},{h:'Início da vigência dos custos',k:'inicio',tipo:'date',w:22},{h:'Fim da vigência (vazio = aberto)',k:'fim',tipo:'date',w:25},
            money('Remuneração mensal dos custos','remuneracao'),{h:'Planilha utilizada',k:'arquivo',w:65},{h:'Fonte / célula',k:'fonte',w:70},
            {h:'Trabalhadores do pedido',k:'trabalhadores',w:65},{h:'Postos conforme solicitação',k:'postosPedido',w:60},{h:'Critério / pendências',k:'obs',w:95}
        ],dados.cctPorPosto,{congelarCpf:true,tituloAte:11});
        // Uma diferença positiva indica salário acima da referência, sem destaque de divergência.
        cctPostos.removeConditionalFormatting();
        if(dados.cctPorPosto.length)cctPostos.addConditionalFormatting({ref:`G5:G${dados.cctPorPosto.length+4}`,rules:[{type:'expression',formulae:['AND(ISNUMBER(G5),G5< -0.01)'],style:{fill:fill('FFCDD2'),font:{bold:true,color:{argb:'FFB71C1C'}}}}]});
        if(dados.inssEmpresa.length)aba('INSS empresa','Relatório anual de INSS da empresa — fonte auxiliar',[
            ...id,{h:'Matrícula na folha',k:'matricula',w:16},money('Base INSS — folha','baseFolha'),
            money('Base INSS — relatório','base'),money('Desconto — folha','descontoFolha'),
            money('Desconto — relatório','desconto'),status('Confronto auxiliar','situacao'),
            {h:'Fonte relatório',k:'fonte',w:42},{h:'Critério / leitura',k:'obs',w:75},{h:'Linha original',k:'linhaOriginal',w:95}
        ],dados.inssEmpresa,{congelarCpf:true});
        aba('CCT e avos','Piso salarial e avos — referências e fontes',[...id,{h:'Posto / localidade',k:'posto',w:43},money('Salário-base folha','salario'),money('Piso da planilha','baseCct'),{h:'Dif. salário − piso',k:'difPiso',tipo:'dif',a:'salario',b:'baseCct',w:18},status('Salário ≥ piso (R$ 0,01)','baseOk'),{h:'Avos no TRT3',k:'avos',w:15},{h:'Avos na folha',k:'avosFolha',w:15},status('Confronto avos','avosOk'),money('13º básico esperado','baseEsperada'),money('13º básico folha','base13'),{h:'Dif. 13º básico',k:'difBase',tipo:'dif',a:'base13',b:'baseEsperada',w:17},{h:'Referência dos custos',k:'referencia',tipo:'date',w:19},{h:'CCT / data-base',k:'cct',w:30},{h:'Vigência de aplicação','k':'vigencia',w:30},{h:'Fonte dos custos',k:'fonte',w:45},{h:'Critério / revisão',k:'obs',w:80}],r.linhas.map(l=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,posto:l.postoLocal,salario:l.folha?.salarioMes??null,baseCct:l.custo?.base??null,baseOk:cvSit(l.baseCctOk),avos:l.avos,avosFolha:l.exameCct?.avosFolha??null,avosOk:cvSit(l.exameCct?.avosOk),baseEsperada:l.exameCct?.baseEsperada??null,base13:l.exameCct?.base13??null,referencia:l.custo?.referencia,cct:[l.custo?.cct,l.custo?.dataBase].filter(Boolean).join(' / '),vigencia:l.custo?l.custo.vigenciaInicio+' a '+(l.custo.vigenciaFim||'em diante'):'',fonte:cvFonteTxt(l.custo?.fonte),obs:l.exameCct?.criterioCct||'Custos não associados.'})),{congelarCpf:true});
        aba('Adicionais do 13º','Adicionais e médias — conferência necessária',[...id,{h:'Posto / localidade',k:'posto',w:43},money('Remuneração mensal CCT','remuneracao'),money('Adicionais referência 13º','referencia'),money('Adicionais na folha','folha'),{h:'Dif. folha − referência',k:'dif',tipo:'dif',a:'folha',b:'referencia',w:19},status('Revisar médias','revisao'),money('Antecipação na folha','antecipacao'),money('Saldo teórico CCT','esperado'),money('Parcela na folha','parcela'),{h:'Observação',k:'obs',w:95},{h:'Fonte CCT','k':'fonte',w:45}],r.linhas.map(l=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,posto:l.postoLocal,remuneracao:l.custo?.total??null,referencia:l.exameCct?.adicionaisReferencia??null,folha:l.exameCct?.adicionaisFolha??null,revisao:l.exameCct?.adicionaisARevisar?'Pendente — abaixo da referência':'Conferir natureza e médias',antecipacao:l.folha?.antecipacao??null,esperado:l.esperado,parcela:l.folha?.parcela??null,obs:'Referência informativa. Confirmar médias, CCT/TA e natureza das rubricas; a diferença não altera automaticamente a proposta de liberação.',fonte:cvFonteTxt(l.custo?.fonte)})),{congelarCpf:true});
        aba('Versões de custos','Planilhas de custos e vigências de aplicação',[{h:'Arquivo',k:'arquivo',w:72},{h:'Contrato',k:'contrato',w:18},{h:'CNPJ',k:'cnpj',w:22},{h:'Início',k:'inicio',tipo:'date',w:18},{h:'Fim (vazio = aberto)',k:'fim',tipo:'date',w:23},{h:'Situação na referência',k:'situacao',w:40},{h:'Postos lidos',k:'postos',w:15},{h:'Trabalhadores associados',k:'pessoas',w:23},{h:'Origem',k:'origem',w:20},{h:'Observação',k:'obs',w:100}],(r.custos||[]).map(c=>({arquivo:c.fonte.arquivo,contrato:c.contrato,cnpj:c.cnpj,inicio:c.vigenciaInicio,fim:c.vigenciaFim,situacao:c.aplicavelNaReferencia?'Vigente na data de referência':c.compativel?'Histórica / verificar data do empregado':'Não aplicada',postos:c.registros.length,pessoas:r.linhas.filter(l=>l.custo?.fonte.documento===c.fonte.documento).length,origem:c.memoria?'Memória do contrato':'Arquivo lido',obs:c.motivo||c.observacaoVigencia})));
        aba('Plano da conferência','Escopo, checklist e fontes selecionadas',[{h:'Item',k:'id',w:12},{h:'Grupo',k:'grupo',w:32},{h:'Conferência',k:'texto',w:85},{h:'Documentos selecionados',k:'documentos',w:100},{h:'Fontes não identificadas',k:'faltantes',w:50}],(estado.plano?.itens||[]).map(i=>({...i,documentos:i.documentos.map(d=>d.nome).join('; '),faltantes:i.faltantes.map(p=>CV_NOMES_PAPEL[p]||p).join('; ')})));
        aba('Pagamentos','Líquido, efetivação e prazo — evidências bancárias',[...id,money('Líquido — rubricas','rubricas'),money('Líquido — folha','folha'),money('Valor — banco','banco'),{h:'Dif. folha − banco',k:'dif',tipo:'dif',a:'folha',b:'banco',w:17},status('Confronto líquido','situacao'),status('Efetivação','efetivado'),{h:'Data exata comprovada',k:'data',tipo:'date',w:20},{h:'Efetivado até (retorno)',k:'dataMaxima',tipo:'date',w:22},status('Prazo','prazo'),{h:'Nome no banco',k:'nomeBanco',w:40},{h:'Associação',k:'vinculo',w:60},{h:'Critério da data',k:'criterioData',w:85},{h:'Observação',k:'obs',w:75},{h:'Fonte',k:'fonte',w:26}],dados.pagamentos,{congelarCpf:true});
        const dt=r.dctf?.detalhe,dcRows=[];
        if(dt?.declaracao)dcRows.push({tipo:'Declaração',identificacao:dt.declaracao.recibo,periodo:dt.declaracao.pa,cnpj:dt.declaracao.cnpj,valor:dt.totalSaldo,obs:`Transmitida: ${dt.declaracao.dataHora}; retificadora: ${dt.declaracao.retificadora?'sim':'não'}`,fonte:dt.declaracao.arquivos});
        for(const d of dt?.debitos||[])dcRows.push({tipo:'Débito',identificacao:d.codigo,descricao:d.descricao,periodo:d.pa,valor:d.original,compensado:d.compensacao,saldo:d.saldo,obs:`Deduções: R$ ${cvRs(d.deducoes)}; demais exclusões/pagamentos: R$ ${cvRs(d.outros)}; fechamento: ${d.fecha}`,fonte:cvFonteTxt(d.fonte)});
        for(const d of dt?.darfs||[])dcRows.push({tipo:'DARF',identificacao:d.numero,periodo:d.pa,valor:d.valor,pago:d.valorPago,obs:`${d.situacao}; pagamento: ${d.pagoEm}; ${d.vinculo}`,fonte:d.arquivo});
        for(const d of dt?.dcomps||[])dcRows.push({tipo:'PER/DCOMP',identificacao:d.numero,cnpj:d.cnpj,obs:`${d.juntada}; transmissão: ${d.transmissao}; cita recibo: ${d.citaRecibo}; ${d.conferidoSemVinculacao?'Compensação posterior conferida pelo saldo.':''}`,fonte:d.arquivo});
        for(const d of dt?.compensacoesPosteriores||[])dcRows.push({tipo:'Compensação posterior',identificacao:d.numero,compensado:d.valor,obs:[d.sim,...d.problemas,...d.pendencias].join('; ')});
        if(dt)dcRows.push({tipo:'Conciliação final',valor:dt.totalSaldo,pago:dt.valorPago,compensado:(dt.compensacaoTotal||0)+(dt.compensacaoPosterior||0),saldo:dt.saldoResidual,obs:'Saldo na transmissão − pagamentos − compensações conferidas.'});
        for(const [k,c] of Object.entries(r.dctf?.checklist||{}))dcRows.push({tipo:'Checklist',identificacao:k,obs:`${c.sim||'PENDENTE'}: ${c.obs}`});
        for(const g of r.gfd||[])dcRows.push({tipo:'GFD / pagamento',identificacao:g.numero,periodo:g.guia?.competencia,valor:g.guia?.valor,pago:g.pagamento?.cp?.valor??null,obs:g.pagamento?.obs,fonte:(g.guia?.fontes||[]).map(cvFonteTxt).join('; ')});
        aba('DCTFWeb e guias','DCTFWeb, PER/DCOMP, DARF e GFD',[{h:'Documento / etapa',k:'tipo',w:25},{h:'Número / código',k:'identificacao',w:40},{h:'Descrição',k:'descricao',w:43},{h:'Apuração',k:'periodo',w:17},{h:'CNPJ',k:'cnpj',w:21},money('Valor / saldo inicial','valor'),money('Pago','pago'),money('Compensado','compensado'),money('Saldo','saldo'),{h:'Evidência / observação',k:'obs',w:95},{h:'Fonte',k:'fonte',w:55}],dcRows.length?dcRows:[{tipo:'Não conferido',obs:'Documentos fiscais não reconhecidos nesta conferência.'}]);
        aba('Fontes e leitura','Documentos, seleção e diagnóstico',[{h:'Origem / documento',k:'id',w:23},{h:'Arquivo / descrição',k:'nome',w:70},{h:'Tipo aplicado',k:'papel',w:28},{h:'Finalidade',k:'classe',w:23},{h:'Selecionado',k:'usar',w:15},{h:'Motivo',k:'motivo',w:77},{h:'Leitura',k:'leitura',w:37},{h:'Tempo (s)',k:'segundos',w:15},{h:'SHA-256',k:'hash',w:68},{h:'Erros',k:'erros',w:60}],estado.documentos.map(d=>({id:d.local?'Local':`PROAD doc. ${d.doc.numero}`,nome:d.doc.descricao,papel:CV_NOMES_PAPEL[cvPapelDe(d)]||cvPapelDe(d),classe:cvClasse(d),usar:d.incluir&&cvClasse(d)!=='ignorar'?'Sim':'Não',motivo:d.motivoSelecao||'Inclusão local/manual',
            leitura:d.lido?`${d.paginas.filter(p=>p.metodo==='texto_pdf').length} texto; ${d.paginas.filter(p=>p.metodo==='ocr'&&!p.cache).length} OCR; ${d.paginas.filter(p=>p.cache).length} cache; ${d.abas.length} abas`:d.sondagem?`Amostra de ${d.sondagem.paginas.length} página(s), sem novo OCR`:'Sem leitura integral',segundos:d.duracaoMs!=null?d.duracaoMs/1000:null,hash:d.hash||'',erros:[d.erro,...d.paginas.filter(p=>p.erro).map(p=>`pág. ${p.numero}: ${p.erro}`)].filter(Boolean).join('; ')})));
        const corrigidas=(r.linhas||[]).flatMap(l=>[l.folha,l.folha?.folhaPrimeiraParcela].filter(Boolean).flatMap(f=>(f.correcoesOcr||[]).map(c=>({cpf:cvFmtCpf(l.cpf),nome:l.nome,
            campo:`${f.parcelaDocumento==='1ª parcela'?'1ª parcela · ':''}${c.campo}`,lido:c.lido,corrigido:c.corrigido,trocas:(c.trocas||[]).join(' ')||'—',ancora:c.ancora,fonte:cvFonteTxt({...f.fonte,pagina:c.pagina??f.fonte?.pagina})}))));
        if(corrigidas.length)aba('Leituras corrigidas','Valores lidos pelo OCR com dígitos trocados, corrigidos por documentos de texto',[...id,{h:'Campo',k:'campo',w:34},money('Lido pelo OCR','lido'),money('Valor usado','corrigido'),{h:'Trocas',k:'trocas',w:14},{h:'De onde veio o valor',k:'ancora',w:44},{h:'Fonte',k:'fonte',w:24}],corrigidas,{congelarCpf:true});
        if(dados.revisoesOcr.length)aba('Revisão OCR','Releituras de campos divergentes',[...id,{h:'Campo',k:'campo',w:24},money('Extração anterior','original'),money('Valor confirmado','confirmado'),status('Situação','status'),{h:'Fonte da imagem',k:'fonte',w:30}],dados.revisoesOcr,{congelarCpf:true});
        // As duas conferências principais abrem primeiro; as memórias permanecem disponíveis.
        const ordemAbas=[folhaIn,folhaFg,cctPostos,...wb.worksheets.filter(ws=>![folhaIn,folhaFg,cctPostos].includes(ws))];
        ordemAbas.forEach((ws,i)=>{ws.orderNo=i;});
        wb.views=[{activeTab:0,firstSheet:0}];
        return wb;
    }

    /* Interface dos módulos. A coleta original continua acessível em Ferramentas. */
    const CV_NOMES_PAPEL = { pedido: 'Solicitação da empresa', folha: 'Folha de pagamento', pagamento: 'Pagamento aos empregados',
        fgts: 'GFD/detalhe/recibo FGTS', s5001: 'S-5001 anual', dctfweb: 'DARF/DCTFWeb/PER-DCOMP', condicionante: 'Ateste/lista DIGEST',
        custos: 'Planilha de custos/CCT', sigec: 'Saldo do SIGEC', demonstrativo: 'Demonstrativo SGCV', saida_sgcv: 'Manifestação SGCV',
        planilha_analise: 'Planilha de análise (referência)', esclarecimento: 'Esclarecimento da empresa', outro: 'Outro documento' };
    const cvNomesPapelUI=()=>CV.eventoAtivo==='13'?CV_NOMES_PAPEL:{...CV_NOMES_PAPEL,s5001:'eSocial / S-5001'};
    const CV_NOMES_STATUS = { SIM: 'Sim', NAO: 'Não', PENDENTE: 'Pendente', NA: 'N/A' };
    const CV_CSS = `
        .cv-pend{display:block;margin-top:3px}.cv-causa{display:inline-block;font-size:10.5px;font-weight:700;padding:0 5px;border-radius:3px;margin-right:4px;border:1px solid currentColor}
        .cv-causa-leitura{color:#9a3b00}.cv-causa-documento{color:#6b4f00}.cv-causa-divergencia{color:#a3001b}.cv-causa-revisao{color:#2f5d8a}
        .cv-assunto{margin:8px 0}.cv-assunto b.cv-assunto-titulo{font-size:15px}.cv-assunto dl{display:grid;grid-template-columns:max-content 1fr;gap:3px 10px;margin:6px 0 0}.cv-assunto dt{font-weight:700}.cv-assunto dd{margin:0}
        .cv-matriz-box{max-height:480px;overflow:auto}.cv-matriz th{min-width:142px;max-width:200px;white-space:normal}.cv-matriz th small{display:block;font-weight:400;color:inherit;margin-top:4px}.cv-matriz td{min-width:142px}.cv-matriz .cv-identidade{position:sticky;left:0;min-width:240px;max-width:280px;background:#fff;z-index:2}.cv-matriz th.cv-identidade{background:#e8f2f0;z-index:4}.cv-inc-revisar{background:#fff3cd!important}.cv-inc-deduz{color:#a62222;font-weight:600}.cv-inc-zero{color:#52615c}#cv-outros-documentos>summary{cursor:pointer;padding:12px 0;color:var(--petroleo)}#cv-doc-lista a{color:var(--petroleo);text-decoration:underline}#cv-previa{margin-top:12px}
        .cv-painel {width:min(820px,100vw)}
        select,input[type=number],input[type=text] {font:inherit;color:var(--tinta);padding:6px;border:1px solid var(--linha);border-radius:5px;background:#fff;max-width:100%;box-sizing:border-box}
        .cv-abas{display:flex;gap:6px;flex-wrap:wrap}.cv-abas button[aria-selected=true]{background:var(--petroleo);color:white}
        .cv-modulo{padding:14px;background:white;border:1px solid var(--linha);border-radius:9px}
        .cv-etapa{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cv-etapa label{display:grid;gap:4px;font-size:12px;color:var(--suave)}
        .cv-etapa input{width:90px}.cv-ferramentas>summary{cursor:pointer;font-weight:600;color:var(--petroleo);padding:10px;background:#edf4f2;border-radius:7px}
        .cv-tabela-box{overflow:auto;max-height:440px;border:1px solid var(--linha);border-radius:7px;background:white}
        .cv-tabela{border-collapse:collapse;width:100%;font-size:12px}.cv-tabela th{position:sticky;top:0;z-index:1;background:#e9f2ef;text-align:left;font-weight:600}
        .cv-tabela td,.cv-tabela th{padding:7px;border-bottom:1px solid var(--linha);vertical-align:top;min-width:55px}
        .cv-tabela .cv-dinheiro{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.cv-tabela select{min-width:125px;max-width:180px;font-size:12px}
        .cv-tabela textarea{min-width:250px;min-height:70px;font-size:12px}.cv-tabela small{display:block;color:var(--suave)}
        .cv-status{font-size:12px;padding:3px 6px;border-radius:4px;background:#fff2cf;color:#855a03;white-space:nowrap}
        .cv-status-SIM{background:#e4f3e9;color:#12663e}.cv-status-NAO{background:#fbe9e7;color:#a3211c}.cv-status-NA{background:#eef1f0;color:#52625c}
        .cv-resumo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.cv-resumo-grid div{padding:10px;background:white;border:1px solid var(--linha);border-radius:7px}
        .cv-resumo-grid strong{display:block;font-size:19px}.cv-resumo-grid small{color:var(--suave)}.cv-aviso{padding:10px;background:#fff6de;border-left:4px solid #b9871a;border-radius:5px}
        .cv-fonte{font-size:11px;color:var(--suave);overflow-wrap:anywhere}.cv-rubrica{padding:9px;background:white;border-bottom:1px solid var(--linha)}
        .cv-detalhe-pessoa{margin:9px 0;padding:9px;border:1px solid var(--linha);border-radius:6px}.cv-detalhe-pessoa>summary{cursor:pointer;font-weight:600}
        .cv-regras{min-height:170px;font-family:ui-monospace,monospace;font-size:12px}
        .cv-ocupado{display:flex;gap:8px;align-items:center}.cv-rodape{font-size:12px;color:var(--suave)}
        @media(max-width:600px){.cv-corpo{padding:12px}.cv-tabela td,.cv-tabela th{padding:5px}.cv-contexto{gap:12px}.cv-carimbo{min-width:95px}}
    `;
    const CV_HTML = `
        <section class="cv-bloco">
          <h3 id="cv-titulo-evento">Identificando o tipo de resgate…</h3>
            <p class="cv-ajuda">O pedido da empresa define os trabalhadores, o evento e os valores a conferir com os documentos. Ao fechar o robô ou atualizar o PROAD, esta conferência é zerada. Os custos guardados por contrato podem ser reutilizados na próxima análise.</p>
          <p class="cv-escopo" id="cv-escopo">Identificando o pedido do PROAD.</p><div class="cv-linha" id="cv-escolha-evento"><label>Tipo de resgate (se a identificação automática não for conclusiva) <select id="cv-evento-manual"><option value="">Selecione o evento</option><option value="13">13º salário</option><option value="rescisao">Rescisão</option><option value="ferias">Férias</option><option value="saldo">Saldo remanescente</option></select></label><button class="cv-btn" data-acao="cv-identificar-evento" type="button">Identificar novamente</button></div><p class="cv-ajuda" id="cv-evento-pendente" hidden></p>
          <details class="cv-ajuste-contexto"><summary>Corrigir identificação do exercício ou da parcela</summary><div class="cv-etapa">
            <label>Exercício do 13º<input type="number" id="cv-ano" min="2000" max="2100" placeholder="Automático" aria-label="Exercício do 13º"></label>
            <label>Parcela<select id="cv-parcela"><option value="">Identificar nos documentos</option><option>1ª parcela</option><option>2ª parcela</option><option>integral</option></select></label>
          </div></details>
          <div class="cv-linha cv-acoes-principais">
            <button class="cv-btn cv-principal" type="button" data-acao="conferir-13" id="cv-conferir-13">Conferir o 13º deste PROAD</button>
            <button class="cv-btn" type="button" data-acao="cv-excel" id="cv-excel" disabled>Baixar planilha (.xlsx)</button>
            <button class="cv-btn" type="button" data-acao="cv-cancelar" id="cv-cancelar" hidden>Interromper</button>
          </div>
          <div id="cv-acoes-rescisao" class="cv-linha cv-acoes-principais" style="display:none">
            <button class="cv-btn cv-principal" type="button" data-acao="cv-rescisao-analisar">Analisar rescisão</button>
            <button class="cv-btn" type="button" data-acao="cv-rescisao-excel" disabled>Baixar planilha (.xlsx)</button>
            <button class="cv-btn" type="button" data-acao="cv-rescisao-modelo" disabled>Baixar modelo SGCV (.xlsm)</button>
            <button class="cv-btn" type="button" data-acao="cv-rescisao-zip" disabled>Baixar diagnóstico completo</button>
            <button class="cv-btn" type="button" data-acao="cv-rescisao-json" disabled>JSON</button>
            <button class="cv-btn" type="button" data-acao="cv-rescisao-preparar">Preparar seleção</button>
            <input type="file" id="cv-rescisao-modelo-arquivo" accept=".xlsm" hidden>
          </div>
          <div class="cv-linha cv-acoes-complementos">
            <button class="cv-btn" type="button" data-acao="cv-locais">Adicionar PDF ou planilha de custos/CCT</button>
          </div>
          <div id="cv-prog-13" hidden>
            <div class="cv-progresso-topo"><strong id="cv-porcentagem">0%</strong><span id="cv-tempo">Calculando estimativa de tempo…</span></div>
            <div class="cv-barra" role="progressbar" aria-label="Andamento da conferência" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
            <div class="cv-msg" role="status" aria-live="polite"></div>
          </div>
          <section id="cv-plano" class="cv-plano" hidden aria-live="polite"></section>
          <div class="cv-msg" id="cv-sigec-msg"></div>
          <div class="cv-msg" id="cv-mensagem" role="status" aria-live="polite"></div>
          <details id="cv-documentos" class="cv-modulo"><summary>Documentos da conferência <span id="cv-qtd-docs">(nenhum carregado)</span></summary>
            <p class="cv-ajuda">Selecionados do PROAD e arquivos adicionados ficam separados. Abra os originais pelo nome. Em Outros documentos você pode selecionar complementos; tipo e finalidade ficam em Ajustar classificação.</p>
            <div class="cv-doc-controles"><label class="cv-busca-doc">Buscar documento<input type="search" id="cv-doc-busca" placeholder="Número, nome, tipo ou motivo" autocomplete="off"></label><label class="cv-ajuda"><input type="checkbox" id="cv-revisar-antes"> Revisar a seleção antes da leitura completa</label></div>
            <div id="cv-doc-lista"></div>
            <div class="cv-linha"><button class="cv-btn" type="button" data-acao="cv-ler-selecao">Ler documentos selecionados (qualquer resgate)</button></div>
            <p class="cv-ajuda" id="cv-ajuda-leitura">Leitura documental, sem cálculo de liberação.</p>
            <div id="cv-previa" class="cv-aviso" hidden><b>Revise os documentos selecionados acima.</b><p class="cv-ajuda">Após revisar, inicie a conferência dos documentos selecionados. As leituras de identificação ficam registradas. Você pode marcar ou desmarcar documentos e ajustar o tipo e a finalidade.</p><button class="cv-btn cv-principal" type="button" data-acao="cv-confirmar-selecao">Conferir documentos selecionados</button></div>
          </details>
          <div id="cv-res-rescisao"></div><div id="cv-res-13"></div>
        </section>
        <details class="cv-ferramentas" id="cv-ferramentas-analise"><summary>Ferramentas da conferência</summary>
          <section class="cv-bloco">
            <div class="cv-linha">
              <button class="cv-btn" type="button" data-acao="cv-reanalisar" id="cv-reanalisar">Reanalisar documentos carregados</button>
              <button class="cv-btn" type="button" data-acao="cv-atualizar">Atualizar documentos do PROAD</button>
              <button class="cv-btn" type="button" data-acao="cv-pasta">Adicionar pasta</button>
            </div>
            <div class="cv-linha">
              <button class="cv-btn" type="button" data-acao="cv-pacote" id="cv-pacote" disabled>Baixar pacote (Excel + diagnóstico)</button>
              <button class="cv-btn" type="button" data-acao="baixar-13" id="cv-csv" disabled>Memória completa (CSV)</button>
              <button class="cv-btn" type="button" data-acao="cv-copiar" disabled>Copiar tabela</button>
              <button class="cv-btn" type="button" data-acao="cv-copiar-check" disabled>Copiar checklist</button>
              <button class="cv-btn" type="button" data-acao="cv-rever-ocr" disabled>Rever OCR das divergências</button>
            </div>
            <p class="cv-ajuda">O diagnóstico contém o texto de cada página, leitura antes/depois do OCR, confiança, rotação, erros, rubricas, cálculos e revisões manuais.</p>
            <div class="cv-linha"><button class="cv-btn" type="button" data-acao="cv-diagnostico">Baixar diagnóstico (ZIP)</button>
              <label class="cv-ajuda"><input type="checkbox" id="cv-diag-originais"> Incluir todos os documentos originais no ZIP (os lidos por OCR ou com erro de leitura já vão sempre)</label></div>
            <details id="cv-regras-13"><summary>Regras de rubricas por empresa</summary>
              <p class="cv-ajuda">As descrições identificam as rubricas usuais do 13º. Para outras rubricas, defina CNPJ, código, descrição (expressão regular) e os fatores -1, 0 ou 1 em cada cálculo. Exemplo: {"cnpj":"CNPJ da empresa","codigo":"123","descricao":"descrição","tipo":"provento13","parcela":1,"fgts":1,"inss":1,"liquido":1}. Regras específicas prevalecem sobre a descrição automática.</p>
              <textarea id="cv-regras" class="cv-regras" aria-label="Regras de rubricas em JSON">[]</textarea>
              <div class="cv-linha"><button class="cv-btn" data-acao="cv-salvar-regras">Aplicar e guardar regras</button></div>
            </details>
            <button class="cv-btn" type="button" data-acao="cv-nova">Limpar esta conferência</button>
          </section>
        </details>
    `;
    function cvMensagem(s) { if (raiz) $('#cv-mensagem').textContent = s; }
    function cvFormatarTempo(ms) {
        const segundos=Math.max(0,Math.round(ms/1000)),minutos=Math.floor(segundos/60);
        return minutos>=60?`${Math.floor(minutos/60)} h ${minutos%60} min`:minutos?`${minutos} min ${segundos%60} s`:`${segundos} s`;
    }
    function cvPintarProgresso() {
        const p=CV.andamento;if(!raiz||!p)return;
        const agora=p.finalizadoEm||Date.now(),decorrido=Math.max(0,agora-p.iniciadoEm),percentual=Math.floor(p.percentual);
        const barra=$('#cv-prog-13 .cv-barra');barra.setAttribute('aria-valuenow',String(percentual));
        $('#cv-prog-13 .cv-barra > i').style.width=percentual+'%';
        $('#cv-porcentagem').textContent=p.status==='aguardando'?`${percentual}% · aguardando seleção`:p.status==='erro'?'Conferência não concluída':p.status==='interrompido'?'Interrompido':`${percentual}%`;
        let tempo=p.status==='concluido'?`Concluído em ${cvFormatarTempo(decorrido)}`:`Decorrido: ${cvFormatarTempo(decorrido)}`;
        if(p.status==='andamento'){
            // Projeção do trabalho já executado, atualizada a cada segundo. Nunca é prazo garantido.
            const restante=percentual>=4&&decorrido>=4000?decorrido*(100-p.percentual)/p.percentual:null;
            tempo+=restante==null?' · Tempo restante: estimando…':` · Restante estimado: cerca de ${cvFormatarTempo(Math.max(1000,restante))}`;
        }
        $('#cv-tempo').textContent=tempo;$('#cv-prog-13 .cv-msg').textContent=p.texto;
        $('#cv-prog-13').hidden=false;
    }
    function cvFinalizarProgresso(status='concluido') {
        if(!CV.andamento)return;
        CV.andamento.status=status;CV.andamento.finalizadoEm=Date.now();
        if(status==='concluido')CV.andamento.percentual=100;
        clearInterval(CV.timerProgresso);CV.timerProgresso=null;cvPintarProgresso();
    }
    function cvOcupado(v, texto = '') {
        CV.ocupado = v; ESTADO.conferindo = v;
        clearInterval(CV.timerProgresso);CV.timerProgresso=null;
        if(v){CV.andamento={iniciadoEm:Date.now(),percentual:0,texto,status:'andamento'};CV.timerProgresso=setInterval(cvPintarProgresso,1000);}
        else if(CV.andamento?.status==='andamento')cvFinalizarProgresso(CV.parar?'interrompido':'erro');
        if (!raiz) return;
        $('#cv-cancelar').hidden = !v;
        raiz.querySelectorAll('[data-acao^="cv-"]').forEach(b => { if (!['cv-cancelar','cv-diagnostico','cv-ir','cv-abrir-aba'].includes(b.dataset.acao)) b.disabled = v; });
        $('#cv-ano').disabled = v; $('#cv-parcela').disabled = v;
        $('#cv-doc-busca').disabled=v;$('#cv-revisar-antes').disabled=v;
        cvPintarProgresso();travarBotoes();cvAtualizarPacote();
    }
    function cvProgresso(texto,info={}) {
        if(CV.parar&&!CV.andamento)return;
        const p=CV.andamento;
        if(p){p.texto=texto;const percentual=info?.percentual;
            if(Number.isFinite(percentual))p.percentual=Math.max(p.percentual,Math.min(99,Math.max(0,percentual)));
            cvPintarProgresso();
        }else if(raiz)$('#cv-prog-13 .cv-msg').textContent=texto;
    }
    function cvInvalidar(motivo = '') {
        if(CV.resultado&&!CV.resultado.erro&&!CV.ultimaConferencia)CV.ultimaConferencia=cvCapturarSnapshot();
        CV.invalidacao={em:new Date().toISOString(),motivo:motivo||'Documentos ou contexto alterados; uma nova conferência é necessária.'};
        CV.resultado=null;ESTADO.resultado13=null;CV.revisoes={};CV.rescisao=null;if(raiz&&$('#cv-res-rescisao'))$('#cv-res-rescisao').innerHTML='';
        if(raiz)$('#cv-res-13').innerHTML='';
        if(motivo)cvMensagem(motivo);cvAtualizarPacote();
    }
    function cvValidarCiclo(ciclo) {
        if(CV.parar||ciclo!==(CV.ciclo||0))throw new ErroInterrompido();
    }
    function cvZerarConferencia(mensagem='') {
        CV.ciclo=(CV.ciclo||0)+1;CV.parar=true;
        for(const ctrl of CV.requisicoes||[])try{ctrl.abort();}catch(_){}
        CV.cancelarPlanilha?.();cvFecharVisualizador();
        clearInterval(CV.timerProgresso);CV.timerProgresso=null;CV.andamento=null;
        Object.assign(CV,{documentos:[],contexto:'',resultado:null,ultimaConferencia:null,revisoes:{},eventos:[],selecao:null,previa:null,plano:null,invalidacao:null,custosIgnorados:[],filtroDocs:'',pedidoIdentificado:null});
        CV.rescisao=null;CV.resSelecaoContexto=null;CV.eventoAtivo=null;CV.assunto=null;CV.assuntoTexto='';CV.identificacaoEmCurso=false;if(raiz&&$('#cv-res-rescisao'))$('#cv-res-rescisao').innerHTML='';ESTADO.resultado13=null;cvCriarDoc.seq=0;cvDescartarConferenciaPersistida();
        if(!raiz)return;
        $('#cv-res-13').innerHTML='';$('#cv-plano').innerHTML='';$('#cv-plano').hidden=true;
        $('#cv-prog-13').hidden=true;$('#cv-ano').value='';$('#cv-parcela').value='';$('#cv-doc-busca').value='';
        $('#cv-documentos').open=false;$('#cv-sigec-msg').textContent='';cvMensagem(mensagem);
        cvDesenharDocs();travarBotoes();
    }
    function cvDocsOrdenados(documentos=CV.documentos) {
        return documentos.map((d,i)=>({d,i})).sort((a,b)=>Number(b.d.incluir&&cvClasse(b.d)!=='ignorar')-Number(a.d.incluir&&cvClasse(a.d)!=='ignorar')||a.i-b.i).map(x=>x.d);
    }
    function cvDesenharDocs() {
        if(!raiz)return;
        const selecionado=d=>d.incluir&&cvClasse(d)!=='ignorar',proad=CV.documentos.filter(d=>!d.local),locais=CV.documentos.filter(d=>d.local);
        const selecionados=CV.documentos.filter(selecionado),lidos=selecionados.filter(d=>d.lido&&!d.erro).length;
        $('#cv-qtd-docs').textContent=`(${selecionados.length} selecionados · ${lidos} lidos · ${proad.length} PROAD + ${locais.length} locais/memória)`;
        const options=(obj,atual)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}" ${k===atual?'selected':''}>${esc(v)}</option>`).join('');
        const busca=normalizar(CV.filtroDocs||''),visivel=d=>!busca||normalizar([d.doc.numero,d.doc.descricao,CV_NOMES_PAPEL[cvPapelDe(d)],d.motivoSelecao].join(' ')).includes(busca);
        const outrosAbertos=!!raiz.querySelector('#cv-outros-documentos')?.open||!!busca;
        const ordenados=cvDocsOrdenados(),doProad=ordenados.filter(d=>selecionado(d)&&!d.local),adicionados=ordenados.filter(d=>selecionado(d)&&d.local),outros=ordenados.filter(d=>!selecionado(d));
        const tabela=docs=>`<div class="cv-tabela-box"><table class="cv-tabela cv-documentos-tabela"><thead><tr><th>Usar</th><th>Documento e motivo da seleção</th><th>Tipo e leitura</th></tr></thead><tbody>${docs.filter(visivel).map(d=>{
            const ocr=d.paginas.filter(p=>p.metodo==='ocr'),erros=d.paginas.filter(p=>p.erro),custo=CV.resultado?.custos?.find(c=>c.fonte.documento===d.id);
            const nome=d.local?`<button class="cv-link-local" type="button" data-acao="cv-abrir-local" data-documento="${esc(d.id)}">${esc(d.doc.descricao)}</button>`:d.doc.idArquivo?`<a href="${esc(location.origin+'/proad/pages/exibirarquivo?idArquivo='+encodeURIComponent(d.doc.idArquivo))}" target="_blank" rel="noopener noreferrer">Doc. ${esc(d.doc.numero)} · ${esc(d.doc.descricao)}</a>`:esc(d.doc.descricao);
            const leitura=d.memoriaCustos?'Custos guardados por contrato':d.lido?d.abas.length?`${d.abas.length} abas lidas de ${d.leituraPlanilha?.totalAbas??d.abas.length}`:`${d.paginas.length} pág. · ${ocr.length} OCR · ${ocr.filter(p=>p.cache).length} em cache${d.misto?' · '+d.resumoMisto:''}`:d.etapaLeitura?d.etapaLeitura:d.conteudo&&!d.incluir?`Lido para identificar (${d.conteudo.paginasLidas}${d.conteudo.total?' de '+d.conteudo.total:''} pág.): ${d.conteudo.resumo}`:d.sondagem?`Amostra: ${d.sondagem.paginas.length} pág. · leitura completa pendente`:selecionado(d)?'Aguardando leitura':'Disponível para selecionar';
            return `<tr><td><input type="checkbox" data-cv-doc="${esc(d.id)}" data-cv-campo="incluir" ${selecionado(d)?'checked':''} ${CV.ocupado?'disabled':''} aria-label="Incluir ${esc(d.doc.descricao)}"></td>
              <td><b>${nome}</b><small>${esc(d.motivoSelecao||'Arquivo adicionado pelo usuário')}${d.selecaoManual?' · seleção manual':''}</small>
              ${custo?`<small>${esc(custo.aplicavelNaReferencia?'Custos na vigência de referência':custo.compativel&&custo.motivo?custo.motivo:custo.compativel?'Versão histórica: '+custo.vigenciaInicio+' a '+(custo.vigenciaFim||'em diante'):custo.motivo)}</small>`:''}
              <details class="cv-ajuste-doc"><summary>Ajustar classificação</summary><div class="cv-classificacao-doc"><label>Tipo<select data-cv-doc="${esc(d.id)}" data-cv-campo="papelManual" ${CV.ocupado?'disabled':''}>${options(cvNomesPapelUI(),cvPapelDe(d)||'outro')}</select></label><label>Finalidade<select data-cv-doc="${esc(d.id)}" data-cv-campo="classeManual" ${CV.ocupado?'disabled':''}>${options({entrada:'Entrada da análise',fonte:'Fonte técnica',referencia:'Resultado SGCV / comparação',ignorar:'Ignorar'},cvClasse(d))}</select></label>
              ${d.local?`<button class="cv-btn" type="button" data-acao="cv-remover-local" data-documento="${esc(d.id)}" ${CV.ocupado?'disabled':''}>Remover arquivo</button>`:''}</div></details></td>
              <td><span class="cv-tipo-doc">${esc(cvNomesPapelUI()[cvPapelDe(d)]||'Outro documento')}</span><small>${esc(leitura)}</small>
              ${(d.leituraPlanilha?.avisos||[]).map(m=>`<small class="cv-status-NAO">${esc(m)}</small>`).join('')}
              ${d.erro||erros.length?`<small class="cv-status-NAO">${esc(d.erro||erros.map(p=>'pág. '+p.numero+': '+p.erro).join('; '))}</small>`:''}</td></tr>`;
        }).join('')}</tbody></table></div>`;
        const grupo=(titulo,docs)=>docs.length?`<section class="cv-grupo-doc"><h4>${titulo} <span>(${docs.length})</span></h4>${docs.some(visivel)?tabela(docs):'<p class="cv-ajuda">Nenhum documento corresponde à busca neste grupo.</p>'}</section>`:'';
        const resumo=Object.entries(cvNomesPapelUI()).map(([p,n])=>{const docs=selecionados.filter(d=>cvPapelDe(d)===p);return docs.length?`<span>${esc(n)}: <b>${docs.length}</b></span>`:'';}).join('');
        $('#cv-doc-lista').innerHTML=CV.documentos.length?`<div class="cv-fontes-resumo">${resumo}</div>${selecionados.length?'':'<p class="cv-aviso">Nenhum documento selecionado. Marque as fontes abaixo.</p>'}${grupo('Selecionados do PROAD',doProad)}${grupo('Arquivos adicionados e custos em memória',adicionados)}${outros.length?`<details id="cv-outros-documentos" ${outrosAbertos?'open':''}><summary>Outros documentos do índice (${outros.length}) · disponíveis para seleção</summary>${outros.some(visivel)?tabela(outros):'<p class="cv-ajuda">Nenhum documento corresponde à busca.</p>'}</details>`:''}`:'<p class="cv-ajuda">Clique em Conferir para buscar os documentos do PROAD, ou adicione arquivos.</p>';
        $('#cv-previa').hidden=!CV.previa;
        cvEventoUI();cvAtualizarPacote();
    }
    /* v0.7.8: PROAD de fiscalização da conta vinculada ("Folha de Abertura" do contrato). Ele reúne a abertura da conta,
     * as retenções mensais, as conciliações e cada pedido de resgate já processado, este último como uma providência:
     * "CERTIDÃO - Solicitação de Providência" abre o bloco e "Certidão de Aprovação da Providência" fecha. O robô
     * separa os blocos e confere o pedido de 13º salário mais recente, só com os documentos daquele bloco. */
    function cvFichaAtual() { try { return dadosDaFicha(document) || {}; } catch (_) { return {}; } }
    function cvEhFiscalizacao(ficha) {
        const t = `${ficha?.protocolo || ''} ${ficha?.resumo || ''}`;
        return (/Fiscaliza[cç][aã]o de Contratos/i.test(t) && /Conta Vinculada/i.test(t)) || /Folha de Abertura/i.test(ficha?.resumo || '');
    }
    function cvAssuntoBloco(nomes) {
        const t = nomes.replace(/Solicita[cç][aã]o de Provid[eê]ncia|Aprova[cç][aã]o d[ae] (?:Provid[eê]ncia|Pedido Complementar)|Pedido Complementar/gi, ' ');
        const conta = re => (t.match(re) || []).length;
        const notas = [['13', '13º salário', conta(/\b13\s*[º°ªo]|d[ée]cimo\s+terceiro|Parcela [ÚU]nica|13º Sal/gi)], ['ferias', 'férias', conta(/F[ée]rias/gi)],
            ['rescisao', 'rescisão', conta(/Rescis|TRCT/gi)], ['retencao', 'retenção mensal', conta(/RET\.CV|Reten[cç][aã]o/gi)],
            ['conciliacao', 'conciliação bancária', conta(/Conc\.?\s*banc|Concilia[cç][aã]o/gi)], ['abertura', 'abertura da conta', conta(/Abertura/gi)]].sort((a, b) => b[2] - a[2]);
        return notas[0][2] ? { id: notas[0][0], nome: notas[0][1] } : { id: 'outro', nome: 'outros documentos' };
    }
    function cvBlocosFiscalizacao(docs) {
        const lista = docs.filter(d => !d.local).sort((a, b) => Number(a.doc.numero) - Number(b.doc.numero));
        const blocos = []; let atual = { inicio: Number(lista[0]?.doc.numero) || 1, docs: [] }; blocos.push(atual);
        for (const d of lista) {
            const n = d.doc.descricao || '';
            if (/Solicita[cç][aã]o de Provid[eê]ncia/i.test(n) && atual.docs.length) { atual = { inicio: Number(d.doc.numero), docs: [] }; blocos.push(atual); }
            atual.docs.push(d); atual.fim = Number(d.doc.numero);
            if (/Aprova[cç][aã]o d[ae] (?:Provid[eê]ncia|Pedido Complementar)/i.test(n)) atual = null, atual = { inicio: Number(d.doc.numero) + 1, docs: [] }, blocos.push(atual);
        }
        return blocos.filter(b => b.docs.length).map(b => {
            const nomes = b.docs.map(d => d.doc.descricao || '').join('\n'), assunto = cvAssuntoBloco(nomes);
            const proad = nomes.match(/PROAD\s*n?[º°.]?\s*(\d{3,6})\s*[-\/]\s*(20\d{2})/i);
            return { ...b, assunto, proad: proad ? `${proad[1]}/${proad[2]}` : '' };
        });
    }
    function cvAplicarFiscalizacao() {
        const ficha = cvFichaAtual();
        if (!cvEhFiscalizacao(ficha)) { CV.fiscalizacao = null; CV.documentosTodos = null; return; }
        const todos = CV.documentosTodos || CV.documentos.filter(d => !d.local), locais = CV.documentos.filter(d => d.local);
        const blocos = cvBlocosFiscalizacao(todos), pedidos = blocos.filter(b => ['13', 'ferias', 'rescisao'].includes(b.assunto.id));
        const escolhido = blocos.filter(b => b.assunto.id === '13').at(-1) || null;
        CV.fiscalizacao = { resumo: limparTexto(ficha.resumo || ''), total: todos.length, escolhido: escolhido ? { inicio: escolhido.inicio, fim: escolhido.fim, proad: escolhido.proad, documentos: escolhido.docs.length } : null,
            pedidos: pedidos.map(b => ({ assunto: b.assunto.nome, inicio: b.inicio, fim: b.fim, proad: b.proad })) };
        CV.documentosTodos = todos;
        if (escolhido) CV.documentos = escolhido.docs.concat(locais);
        cvLog('proad_fiscalizacao', CV.fiscalizacao);
    }
    function cvTextoFiscalizacao() {
        const f = CV.fiscalizacao; if (!f) return '';
        const lista = f.pedidos.map(p => `${p.assunto} (docs. ${p.inicio} a ${p.fim}${p.proad ? ', PROAD ' + p.proad : ''})`).join('; ');
        return `Este é o PROAD de fiscalização da conta vinculada (${f.resumo}), com ${f.total} documentos e ${f.pedidos.length} pedido(s) de resgate já processados: ${lista}.`
            + (f.escolhido ? ` O robô confere o 13º salário dos docs. ${f.escolhido.inicio} a ${f.escolhido.fim}; os demais documentos ficam de fora.` : ' Não há pedido de 13º salário neste PROAD; para conferir, abra o PROAD do pedido.');
    }
    async function cvCarregarProad(atualizar = false) {
        const ciclo=CV.ciclo||0;
        const p = proadDaPagina() || ESTADO.proadPagina; if (!p) throw new Error('Abra a ficha de um PROAD ou use documentos locais.');
        if (CV.contexto && CV.contexto !== p.numero) {
            CV.documentos = []; cvInvalidar(); cvLog('novo_proad', `Documentos anteriores removidos ao mudar de ${CV.contexto} para ${p.numero}.`);
            CV.selecao=null;CV.previa=null;$('#cv-ano').value='';$('#cv-parcela').value='';
        }
        CV.contexto = p.numero;
        if (!atualizar && CV.documentos.some(d => !d.local)) return;
        cvProgresso('Lendo o índice do PROAD ' + p.numero + '…');
        const ficha = await lerFicha(p.numero), lista = await listarDocumentos(ficha);
        cvValidarCiclo(ciclo);
        const antigos = new Map(CV.documentos.filter(d => !d.local).map(d => [d.doc.idArquivo, d]));
        const locais = CV.documentos.filter(d => d.local);
        if (CV.documentosTodos) for (const d of CV.documentosTodos) if (!antigos.has(d.doc.idArquivo)) antigos.set(d.doc.idArquivo, d);
        CV.documentos = lista.docs.map(doc => { const d = antigos.get(doc.idArquivo) || cvCriarDoc(doc); d.doc = { ...doc }; return d; }).concat(locais);
        CV.documentosTodos = null; cvAplicarFiscalizacao();
        for (const aviso of lista.avisos || []) cvLog('indice_proad', aviso);
        cvLog('indice_proad', { proad: p.numero, documentos: lista.docs.length }); cvDesenharDocs();
    }
    async function cvLerPendentes() {
        const ciclo=CV.ciclo||0;
        const docs = CV.documentos.filter(d => d.incluir && cvClasse(d) !== 'ignorar');
        for (let i = 0; i < docs.length; i++) {
            if (CV.parar) throw new ErroInterrompido();
            cvProgresso(`Documento ${i+1}/${docs.length}: ${docs[i].doc.descricao}`,{percentual:12+73*i/docs.length});
            await cvLerDoc(docs[i],(texto,info)=>cvProgresso(texto,{percentual:12+73*(i+Math.min(1,Math.max(0,info?.fracao||0)))/docs.length}));
            cvValidarCiclo(ciclo);
            cvProgresso(`Documento ${i+1}/${docs.length} lido: ${docs[i].doc.descricao}`,{percentual:12+73*(i+1)/docs.length});
            cvDesenharDocs(); await ceder();
        }
    }
    /* v0.7.6: do que se trata o pedido e a que período se refere, já na abertura.
     * Primeiro o que está à vista sem baixar nada (resumo da ficha e nomes dos documentos); depois o título e o
     * conteúdo da solicitação. Só o 13º salário tem conferência automática; os demais assuntos são informados. */
    const CV_ASSUNTOS = [
        { id: '13', nome: '13º salário', re: /\b13\s*[º°ªo]\s*(?:sal[aá]rio|parcela)?|\b13\s+sal[aá]rio|d[ée]cimo\s+terceiro|gratifica[cç][aã]o\s+natalina|\bcv\.?\s*13\b/i },
        { id: 'ferias', nome: 'férias', re: /\bf[ée]rias\b/i },
        { id: 'rescisao', nome: 'verbas rescisórias', re: /rescis[aã]o|rescis[oó]ri|verbas\s+rescis/i },
        { id: 'saldo', nome: 'saldo remanescente da conta vinculada', re: /saldo\s+remanescente|encerramento\s+d[oe]\s+contrato|libera[cç][aã]o\s+(?:do\s+)?saldo\s+(?:final|remanescente)/i },
    ];
    function cvAssuntoDoTexto(texto) {
        const t = String(texto || ''); let melhor = null;
        for (const a of CV_ASSUNTOS) { const n = (t.match(new RegExp(a.re.source, 'gi')) || []).length; if (n && (!melhor || n > melhor.n)) melhor = { ...a, n }; }
        return melhor ? { id: melhor.id, nome: melhor.nome } : null;
    }
    const cvDataBr = iso => String(iso || '').slice(0, 10).split('-').reverse().join('/');
    function cvAssuntoPreliminar() {
        const fontes = [];
        try {
            const f = dadosDaFicha(document), t = `${f.protocolo || ''}\n${f.resumo || ''}`, a = cvAssuntoDoTexto(t);
            if (a) fontes.push({ ...a, fonte: 'resumo do PROAD' });
        } catch (_) { /* página sem ficha */ }
        const nomes = (CV.documentos || []).filter(d => !d.local).map(d => d.doc?.descricao || '').join('\n'), a = cvAssuntoDoTexto(nomes);
        if (a) fontes.push({ ...a, fonte: 'nomes dos documentos' });
        const escolhido = fontes.find(x => x.fonte === 'nomes dos documentos') || fontes[0];
        return escolhido ? { ...escolhido, texto: `Pelos ${escolhido.fonte === 'resumo do PROAD' ? 'dados do resumo do PROAD' : 'nomes dos documentos'}, é um pedido de resgate de ${escolhido.nome}. Confirmando na solicitação da empresa…` } : null;
    }
    // Título da solicitação ("Solicitação de Resgate Conta Vinculada - 13º Salário").
    // Pedidos de rescisão podem trazer a lista de documentação antes da planilha.
    function cvRNomePedido(d) {
        const n=normalizar(d.doc?.descricao||'');
        return !d.local&&/planilha.*resgate|solicitacao.*resgate/.test(n)&&!/demonstrativo|ateste|envia|solicita retifica|certidao.*exclusao/.test(n);
    }
    function cvEventoNome(n) {
        n=normalizar(n);
        if(/resg\s*\.\s*cv\s*\.\s*(?:trct|trtc)\b|\brescisao\b|verbas rescisorias/.test(n))return 'rescisao';
        if(/saldo\s+remanescente|saldo\s+final|encerramento\s+d[oe]\s+contrato/.test(n))return 'saldo';
        if(/\b(?:cv|resg\.cv)\.?\s*13\b|\b13\s*[º°ªo]|decimo\s+terceiro|\b13\s+salario/.test(n))return '13';
        if(/\bferias\b|resg\s*\.\s*cv\s*\.\s*fer\b/.test(n))return 'ferias';
        return '';
    }
    function cvEventoIndice(docs) {
        const candidatos=docs.filter(d=>!d.local&&!/certidao.*exclusao|demonstrativo|ateste|envia|encaminha|e-?mail|oficio|solicita retifica/.test(normalizar(d.doc?.descricao||''))&&(cvRNomePedido(d)||cvPapelPeloNome(d).papel==='pedido')).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero));
        const d=candidatos[0];return d?{id:cvEventoNome(d.doc.descricao),documento:d.doc.numero}:null;
    }
    function cvRIndice(docs) {return cvEventoIndice(docs)?.id==='rescisao';}
    const cvNomeEvento=id=>({'13':'13º salário',rescisao:'Rescisão',ferias:'Férias',saldo:'Saldo remanescente'})[id]||'';
    function cvDefinirEvento(id,documento='',origem='') {
        CV.eventoAtivo=cvNomeEvento(id)?id:null;CV.assunto=CV.eventoAtivo?{id,nome:cvNomeEvento(id),documento,origem}:null;
        if(CV.eventoAtivo!=='13'){CV.plano=null;CV.previa=null;CV.pedidoIdentificado=null;CV.selecao=null;}
        if(CV.eventoAtivo!=='rescisao')CV.resSelecaoContexto=null;
        cvEventoUI();
    }
    function cvEventoUI(){
        if(!raiz)return;const id=CV.eventoAtivo,dec=id==='13',res=id==='rescisao',doc=!!id&&!dec&&!res;
        const vis=(sel,ok)=>raiz.querySelectorAll(sel).forEach(el=>el.style.display=ok?'':'none');
        vis('.cv-ajuste-contexto,#cv-conferir-13,#cv-excel,#cv-res-13,#cv-plano,#cv-previa,#cv-regras-13,[data-acao="cv-pacote"],[data-acao="baixar-13"],[data-acao="cv-copiar"],[data-acao="cv-copiar-check"],[data-acao="cv-rever-ocr"],#cv-revisar-antes',dec);
        const revisar=$('#cv-revisar-antes');if(revisar?.parentElement)revisar.parentElement.style.display=dec?'':'none';
        vis('#cv-acoes-rescisao,#cv-res-rescisao',res);cvAtualizarPacote();vis('#cv-escolha-evento',!id&&!CV.identificacaoEmCurso);vis('[data-acao="cv-ler-selecao"],#cv-ajuda-leitura',!!id);
        const nav=raiz.querySelector('[data-acao="cv-ir"][data-alvo^="cv-res-"]');if(nav){nav.dataset.alvo=res?'cv-res-rescisao':'cv-res-13';nav.style.display=dec||res?'':'none';}
        $('#cv-titulo-evento').textContent=id?'Resgate da conta vinculada — '+cvNomeEvento(id):'Identificação do tipo de resgate';
        const pend=$('#cv-evento-pendente');pend.hidden=!doc;pend.textContent=doc?'Módulo de cálculo ainda não implementado. É possível selecionar, ler e exportar o diagnóstico documental deste evento.':'';
        const sel=$('#cv-evento-manual');sel.value=id||'';sel.disabled=!!CV.ocupado;
        const ler=raiz.querySelector('[data-acao="cv-ler-selecao"]');if(ler)ler.textContent='Ler documentos'+(id?' — '+cvNomeEvento(id):'')+' (sem cálculo)';
        const ano=$('#cv-ano').value,parcela=$('#cv-parcela').value;
        $('#cv-escopo').textContent=dec&&CV.plano?cvTextoAssunto(CV.plano):dec&&ano&&parcela?'Conferência: 13º de '+ano+' · '+parcela:CV.assuntoTexto||(id?'Evento identificado: '+cvNomeEvento(id):'Identifique o pedido do PROAD antes de iniciar.');
        const b=$('#cv-reanalisar');b.textContent=res?'Reanalisar rescisão':doc?'Reler documentos de '+cvNomeEvento(id):'Reanalisar documentos carregados';b.style.display=id?'':'none';
    }
    function cvDAtivarSelecao(id,documento='',origem=''){
        cvDefinirEvento(id,documento,origem);
        const pedidos=CV.documentos.filter(d=>!d.local&&(cvRNomePedido(d)||cvPapelPeloNome(d).papel==='pedido')&&!/certidao.*exclusao|demonstrativo|ateste|envia|encaminha|e-?mail|oficio/.test(normalizar(d.doc.descricao))).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero));
        const atual=pedidos.find(d=>String(d.doc.numero)===String(documento))||pedidos.find(d=>cvEventoNome(d.doc.descricao)===id)||pedidos[0];
        for(const d of CV.documentos){if(d.local||d.selecaoManual)continue;const p=cvPapelPeloNome(d),evento=cvEventoNome(d.doc.descricao);d.incluir=d===atual||(!pedidos.includes(d)&&p.usar&&p.classe!=='referencia'&&(!evento||evento===id));d.classeAuto=p.classe||'entrada';d.motivoSelecao=d.incluir?'Fonte candidata de '+cvNomeEvento(id):'Disponível para seleção manual';}
        $('#cv-documentos').open=true;cvMostrarAssunto('Pedido de '+cvNomeEvento(id)+(documento?' · doc. '+documento:'')+' — leitura documental, sem cálculo automatizado.');cvDesenharDocs();
    }
    function cvEscolherEvento(id){
        if(!cvNomeEvento(id)||CV.ocupado)return;cvInvalidar();CV.assuntoTexto='';
        if(id==='rescisao'){cvRAtivarSelecao('','seleção manual');}
        else if(id==='13'){cvDefinirEvento('13','','seleção manual');cvPrepararSelecao(CV.documentos);cvMostrarAssunto('13º salário — confirme o exercício e a parcela na conferência.');}
        else cvDAtivarSelecao(id,'','seleção manual');cvDesenharDocs();
    }
    function cvRAtivarSelecao(documento='',origem='índice ou solicitação') {
        cvDefinirEvento('rescisao',documento||cvEventoIndice(CV.documentos)?.documento||'',origem);cvRSelecao(CV.documentos);CV.resSelecaoContexto=CV.contexto;
        CV.plano=null;CV.previa=null;CV.pedidoIdentificado=null;
        if(raiz){$('#cv-ano').value='';$('#cv-parcela').value='';$('#cv-plano').hidden=true;$('#cv-plano').innerHTML='';$('#cv-documentos').open=true;}
        cvMostrarAssunto('Rescisão'+(CV.assunto?.documento?' · solicitação doc. '+CV.assunto.documento:'')+' — revise as fontes e clique em Analisar rescisão.');
    }
    async function cvRPreviaPedido(ciclo){
        const d=CV.documentos.filter(d=>d.incluir&&!d.local&&cvRNomePedido(d)).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero))[0];if(!d)return;
        await cvLerDoc(d,cvProgresso);cvValidarCiclo(ciclo);const p=cvRPedidoExcel(d)||cvRPedidoPdf(d);if(!p)return;
        const meses=cvUnique(p.linhas.map(l=>cvRDataISO(l.datas?.[3]).slice(0,7)).filter(Boolean)).sort();const ini=p.linhas.map(l=>cvRDataISO(l.datas?.[0])).filter(Boolean).sort(),fim=p.linhas.map(l=>cvRDataISO(l.datas?.[1])).filter(Boolean).sort();
        cvMostrarAssunto('Rescisões — competências declaradas '+(meses.map(x=>x.slice(5)+'/'+x.slice(0,4)).join(', ')||'a confirmar')+' · '+(p.empresa||'')+' · contrato '+(p.contrato||'a confirmar')+' · '+p.linhas.length+' trabalhador(es) · prestação declarada '+(ini[0]||'—')+' a '+(fim.at(-1)||'—')+'. Adicione as planilhas de custos das vigências correspondentes.');
    }
    function cvAssuntoDoPedido(d) {
        const r=(d?.paginas||[]).map(p=>p.texto||'').join('\n')+'\n'+(d?.texto||'');
        const tituloR=r.match(/Solicita[cç][aã]o\s+de\s+Resgate\s+Conta\s+Vinculada\s*[-–—]\s*Rescis[aã]o/i)?.[0];
        if(tituloR)return {id:'rescisao',nome:'verbas rescisórias',titulo:limparTexto(tituloR)};
        const tituloEvento=r.match(/Solicita[cç][aã]o\s+de\s+Resgate\s+(?:da\s+)?Conta\s+Vinculada\s*[-–—:]\s*(?:F[ée]rias|Saldo\s+Remanescente|13\s*[º°o]\s*Sal[aá]rio|D[ée]cimo\s+Terceiro)/i)?.[0];
        if(tituloEvento){const id=cvEventoNome(tituloEvento);if(id)return {id,nome:cvNomeEvento(id),titulo:limparTexto(tituloEvento)};}
        const t = String(d?.paginas?.[0]?.texto || d?.texto || '').slice(0, 2000);
        const titulo = t.match(/Solicita[cç][aã]o\s+de\s+Resgate[^\n]*|Resgate\s+(?:da\s+)?Conta\s+Vinculada[^\n]*/i)?.[0] || '';
        if (!titulo) return null;
        return { ...(cvAssuntoDoTexto(titulo) || { id: 'desconhecido', nome: '' }), titulo: limparTexto(titulo) };
    }
    function cvPeriodoPlano(pedido, ano, parcela) {
        if (!ano || !pedido?.lista?.length) return null;
        const ini = `${ano}-01-01`, fim = `${ano}-12-31`;
        const dentro = p => ({ de: p.inicio && p.inicio > ini ? p.inicio : ini, ate: p.fim && p.fim < fim ? p.fim : fim });
        const parciais = pedido.lista.filter(p => (p.inicio && p.inicio > ini) || (p.fim && p.fim < fim));
        const pagamentos = parcela === '1ª parcela' ? `paga até 30/11/${ano}` : parcela === '2ª parcela' ? `paga até 20/12/${ano}` : `1ª parcela paga até 30/11/${ano} e 2ª até 20/12/${ano}`;
        return { inicio: ini, fim, parciais: parciais.length, texto: `exercício ${ano}, de 01/01/${ano} a 31/12/${ano}`, pagamentos,
            detalheParciais: parciais.map(p => { const x = dentro(p); return `${String(p.nome).split(/\s+/).filter(t => !CV_PARTICULAS.has(t)).slice(0, 2).join(' ')}: ${cvDataBr(x.de)} a ${cvDataBr(x.ate)}`; }) };
    }
    function cvTextoAssunto(plano) {
        if (!plano) return '';
        const parcela = plano.parcela === 'integral' ? 'integral (1ª e 2ª parcelas)' : plano.parcela || 'parcela a identificar';
        return `Resgate do 13º salário de ${plano.ano} · ${parcela} · período de 01/01/${plano.ano} a 31/12/${plano.ano}`;
    }
    function cvMostrarAssunto(texto) {
        if (!texto) return;
        CV.assuntoTexto = texto;
        const el = raiz?.querySelector('#cv-escopo'); if (el && !CV.plano) el.textContent = texto;
    }

    /* v0.7.6: nenhum documento do índice fica sem leitura. Os que não entraram na seleção são lidos por amostra
     * (até duas páginas; texto do PDF ou OCR já guardado; OCR novo só da 1ª página, quando ela não tem texto) e o
     * conteúdo identificado fica registrado. Entra na conferência o que traz fonte de entrada juntada antes da análise
     * da SGCV; manifestações da SGCV e peças posteriores continuam só como referência. */
    function cvDataAnaliseSgcv(docs) {
        // Pedidos de esclarecimento/pendências da SGCV não encerram a juntada de documentos da empresa.
        // O marco para separar a transferência da liberação é o Demonstrativo, não a primeira manifestação.
        const datas = docs.filter(d => !d.local && (d.indicacaoNome?.papel || cvPapelDe(d))==='demonstrativo')
            .map(d => d.doc?.dataJuntada || '').filter(Boolean).sort();
        return datas[0] || '';
    }
    // Texto de PDF com fonte codificada ("P S K Q S K…", caracteres de controle): não serve para ler; pede OCR.
    function cvTextoLixo(t) {
        const s = String(t || ''), ctrl = (s.match(/[\u0000-\u0008\u000e-\u001f]/g) || []).length;
        const palavras = s.split(/\s+/).filter(w => w.length >= 3 && /^[A-Za-zÀ-ú]+$/.test(w)).length, letras = (s.match(/[A-Za-zÀ-ú]/g) || []).length;
        // Uma fonte sem mapa pode devolver centenas de glifos isolados ('0 1 0 2').
        // Isso não é texto financeiro legível, ainda que não tenha caracteres de controle.
        const tokens=s.split(/\s+/).filter(Boolean), isolados=tokens.filter(w=>/^[A-Za-z0-9]$/.test(w)).length;
        const glifos=tokens.length>=80&&isolados/tokens.length>0.7&&/(?:\b[A-Za-z0-9]\s+){15}/.test(s)
            && !/\d{1,3}(?:\.\d{3})*,\d{2}|\d{2}\/\d{2}\/\d{4}/.test(s);
        return ctrl > 5 || glifos || (letras > 60 && palavras * 25 < letras);
    }
    const cvPareceEmail = t => /E-mail de [^\n]{3,80}-|<[^<>\s]+@[^<>\s]+>|^\s*(?:De|Para|Enviad[oa]|Assunto|From|To|Subject)\s*:|mail\.google\.com|outlook/im.test(String(t || ''));
    // Estruturas próprias de cada fonte; uma correspondência que só menciona "folha" ou "comprovante" não entra.
    const CV_ESTRUTURA_ENTRADA = { pedido: /Solicita[cç][aã]o (?:de )?Resgate Conta Vinculada[\s\S]*\bCPF\b[\s\S]*\d{3}\.\d{3}\.\d{3}-\d{2}/i,
        pagamento: /Relat[oó]rio de Pag\s*amento[\s\S]*NSU\s*:|Retorno de PROCESSAMENTO[\s\S]*Cr[ée]dito efetuado|Dados da conta creditada|[PF]AG\s+SAL[AÁ]RIO|SISPAG|Comprovante de Transfer[eê]ncia|Pagamentos a terceiros|BENEFICI[AÁ]RIO\s*:|Comprovante\s+Pagamento\s+de\s+Sal[áa]rios|C[óo]d\.?\s*Arquivo|Cr[ée]dito\s+Efetivado|Declaro ter recebido|Nome\s+Destinat[áa]rio|TRANSFERIDO PARA/i,
        folha: /PROVENTOS|L[ÍI]QUIDO\s+(?:A\s+RECEBER|DO\s+M[ÊE]S)|Base\s+(?:de\s+c[áa]lculo\s+)?FGTS|Sal[áa]rio\s+Base/i, fgts: /FGTS\s+Digital|Guia\s+do\s+FGTS|\bGFD\b/i,
        s5001: /S-?5001|contribui[cç][õo]es sociais/i, dctfweb: /DCTF\s*Web|Documento de Arrecada/i, condicionante: /certid[ãa]o|regularidade/i };
    function cvResumoConteudo(texto, papel, s) {
        const t = String(texto || '');
        if (!t.trim()) return `Sem texto legível na amostra${s?.erroOcr ? ' (OCR: ' + s.erroOcr + ')' : s?.erro ? ' (' + s.erro + ')' : ''}`;
        const gmail = t.match(/E-mail de [^\n]*? - [^\n]*? - ([^\n]+)/)?.[1] || '';
        const assunto = gmail || t.match(/^\s*Assunto\s*:\s*([^\n]{4,140})/im)?.[1] || t.match(/\bRef(?:er[êe]ncia)?\.?\s*:\s*([^\n]{4,140})/i)?.[1] || t.match(/\bAssunto\s*:\s*([^\n]{4,140})/i)?.[1] || '';
        const corpo = t.match(/(?:Prezad[oa]s?|Senhor[a]?|Sr\.?ª?)[^\n,!]*[,!]?\s*(?:bom dia|boa tarde)?[!,.]?\s*([^\n]{15,160})/i)?.[1] || '';
        const tipo = cvPareceEmail(t) ? 'E-mail' : papel && papel !== 'outro' ? (CV_NOMES_PAPEL[papel] || papel) : /SISTEMA DE TRANSFER[EÊ]NCIA|Tipo Transfer[eê]ncia|\bTED\b/i.test(t) ? 'Transferência bancária' : /extrato/i.test(t) ? 'Extrato' : /\bOf[íi]cio\b/i.test(t) ? 'Ofício' : /Comunica[cç][aã]o Interna|\bCI[\s.-]*\d/i.test(t) ? 'Comunicação interna' : 'Correspondência ou peça do processo';
        return limparTexto(`${tipo}${assunto ? ': ' + assunto : ''}${corpo ? ' — “' + corpo.replace(/\s+/g, ' ').slice(0, 110) + (corpo.length > 110 ? '…' : '') + '”' : ''}`).slice(0, 240);
    }
    function cvRegistrarConteudo(d, limite) {
        const s = d.sondagem || {}, texto = (s.paginas || []).filter(p => !cvTextoLixo(p.texto)).map(p => p.texto).join('\n'), legivel = !!texto.trim();
        const papel = legivel ? cvPapel({ ...d, texto, abas: d.abas || [] }) : '';
        const posterior = !!limite && !!d.doc?.dataJuntada && d.doc.dataJuntada > limite;
        d.conteudo = { papel, resumo: cvResumoConteudo(texto, CV_ESTRUTURA_ENTRADA[papel]?.test(texto) ? papel : '', s), paginasLidas: (s.paginas || []).length, total: s.totalPaginas || null, erro: s.erro || s.erroOcr || '', posterior,
            metodo: cvUnique((s.paginas || []).map(p => p.metodo)).join(' + ') };
        const entrada = ['pedido', 'folha', 'pagamento', 'fgts', 's5001', 'dctfweb', 'condicionante'].includes(papel);
        // v0.7.7: só entra o que tem a estrutura da fonte (um ofício que fala em pagamento não é comprovante).
        const estrutura = entrada && !!CV_ESTRUTURA_ENTRADA[papel]?.test(texto) && (papel!=='pedido'||!cvPareceEmail(texto));
        if (estrutura && !posterior && d.indicacaoNome?.papel !== 'saida_sgcv') {
            d.incluir = true; d.papel = papel; d.conteudo.incluido = true;
            d.motivoSelecao = `Lido: ${(CV_NOMES_PAPEL[papel] || papel).toLowerCase()} identificado pelo conteúdo (o nome do documento não indicava)`;
        } else d.motivoSelecao = `${d.motivoSelecao ? d.motivoSelecao + ' · ' : ''}Lido: ${d.conteudo.resumo}${posterior ? ' (posterior à análise da SGCV)' : ''}`;
    }
    async function cvLerRestantes(docs, progresso, ciclo) {
        const limite = cvDataAnaliseSgcv(docs);
        const fila = docs.filter(d => !d.local && !d.incluir && !d.lido && !d.conteudo && !d.selecaoManual), inicio = performance.now();
        for (let i = 0; i < fila.length; i++) {
            if (CV.parar) throw new ErroInterrompido();
            const d = fila[i];
            // v0.7.8: no máximo 2 minutos nesta etapa; o que sobrar fica registrado, sem travar a conferência.
            if (performance.now() - inicio > 120000) { for (const x of fila.slice(i)) x.conteudo = { papel: '', resumo: 'Não lido: tempo da leitura dos demais documentos esgotado', paginasLidas: 0, total: null, erro: 'tempo', posterior: false, metodo: '' }; break; }
            progresso?.(`Lendo os demais documentos do PROAD (${i + 1}/${fila.length}): doc. ${d.doc.numero}…`);
            // Peça juntada depois da análise da SGCV ou manifestação da SGCV: só o texto do PDF, sem OCR.
            const semOcr = d.indicacaoNome?.papel === 'saida_sgcv' || (!!limite && !!d.doc?.dataJuntada && d.doc.dataJuntada > limite);
            await cvSondarDoc(d, progresso, { ocrPrimeira: !semOcr });
            cvValidarCiclo(ciclo);
            cvRegistrarConteudo(d, limite);
        }
        return fila.length;
    }
    async function cvIdentificarPedidoAbertura(atualizar=false){
        if(CV.ocupado||(!atualizar&&(CV.plano||CV.eventoAtivo))||!proadDaPagina())return;
        if(atualizar){cvInvalidar();CV.plano=null;CV.assuntoTexto='';cvDefinirEvento(null);}
        CV.identificacaoEmCurso=true;CV.parar=false;const ciclo=CV.ciclo||0;cvOcupado(true);cvEventoUI();
        try{
            // v0.7.6: primeiro o que está à vista (resumo da ficha e, depois do índice, nomes dos documentos); por fim, a solicitação.
            cvMostrarAssunto(cvAssuntoPreliminar()?.texto||'Identificando do que se trata o pedido…');
            cvMensagem('Identificando o assunto e o período pela solicitação da empresa…');
            await cvCarregarProad(atualizar);cvValidarCiclo(ciclo);
            const previa=cvAssuntoPreliminar();if(previa)cvMostrarAssunto(previa.texto);
            if(CV.fiscalizacao){cvMostrarAssunto(cvTextoFiscalizacao());if(!CV.fiscalizacao.escolhido){cvMensagem(cvTextoFiscalizacao());return;}}
            const evento=cvEventoIndice(CV.documentos);
            if(evento?.id==='rescisao'){cvRAtivarSelecao(evento.documento,'índice');await cvRPreviaPedido(ciclo);cvMensagem('Rescisão identificada. Confira os períodos e acrescente as planilhas de custos antes de analisar.');return;}
            if(evento?.id==='ferias'||evento?.id==='saldo'){cvDAtivarSelecao(evento.id,evento.documento,'índice');return;}
            if(evento?.id==='13')cvDefinirEvento('13',evento.documento,'índice');
            const pedidos=cvPrepararSelecao(CV.documentos);
            for(const d of pedidos.slice(0,3)){
                await cvLerDoc(d,cvProgresso);cvValidarCiclo(ciclo);
                const assunto=cvAssuntoDoPedido(d);
                if(assunto&&assunto.id!=='13'&&assunto.id!=='desconhecido'){
                    if(assunto.id==='rescisao'){cvRAtivarSelecao(d.doc.numero,'solicitação');cvMensagem('Rescisão identificada no pedido. Confira a seleção sugerida antes de analisar.');return;}
                    cvDAtivarSelecao(assunto.id,d.doc.numero,'solicitação');return;
                }
                const pedido=cvPedido(d);if(!pedido?.lista.length)continue;
                cvDefinirEvento('13',d.doc.numero,'solicitação');const c=cvIdentificarContexto(d,pedido,CV.documentos,{});
                if(c.conflitos.length)throw new Error(c.conflitos.join(' '));
                CV.plano=cvMontarPlano(pedido,c,CV.documentos);CV.pedidoIdentificado={documento:d.id,em:new Date().toISOString(),contexto:c};
                $('#cv-ano').value=c.ano||'';$('#cv-parcela').value=c.parcela||'';cvRenderPlano();cvDesenharDocs();
                cvMensagem('Pedido identificado. Clique em Conferir este PROAD para iniciar as conferências.');return;
            }
            cvMostrarAssunto(CV.eventoAtivo==='13'?'13º salário identificado pelo índice. Confirme o exercício e a parcela na conferência.':'Não foi possível confirmar o evento pela solicitação. Selecione o tipo de resgate ou tente identificar novamente.');
            cvMensagem(CV.eventoAtivo==='13'?'Clique em Conferir o 13º deste PROAD para ampliar a identificação.':'Não foi possível identificar o evento com segurança. A escolha manual não confirma os direitos ou a documentação.');
        }catch(e){if(ciclo===(CV.ciclo||0)){cvMensagem('Identificação inicial: '+e.message);cvMostrarAssunto('Identificação inicial interrompida: '+e.message);}}
        finally{CV.identificacaoEmCurso=false;cvFinalizarProgresso('aguardando');cvOcupado(false);cvDesenharDocs();}
    }
    async function cvConferir(proad = true, atualizar = false, forcarRevisaoOcr = false, selecaoConfirmada = false) {
        if (CV.ocupado || ESTADO.coletandoUm || ESTADO.lote?.rodando) return;
        if (!host) abrirPainel();
        if(CV.eventoAtivo!=='13'){cvMensagem('Identifique ou confirme o evento de 13º salário antes de iniciar este módulo.');return;}
        const ciclo=CV.ciclo||0;
        CV.parar = false; cvOcupado(true, 'Preparando a conferência…'); cvInvalidar();
        const soltarAba = cvSegurarAba();
        try {
            if (proad) await cvCarregarProad(atualizar);
            else {
                const p = proadDaPagina();
                if (p && CV.contexto && CV.contexto !== p.numero) throw new Error(`Os documentos carregados são do PROAD ${CV.contexto}. Clique em "Conferir o 13º deste PROAD" para iniciar a análise do ${p.numero}.`);
                CV.contexto ||= p?.numero || 'local';
            }
            cvValidarCiclo(ciclo);const op = { ano: $('#cv-ano').value, parcela: $('#cv-parcela').value };
            cvProgresso('Identificando o pedido e selecionando as fontes…',{percentual:3});
            if(selecaoConfirmada) {
                if(!CV.previa||CV.previa.contexto!==CV.contexto||String(op.ano)!==String(CV.previa.ano)||op.parcela!==CV.previa.parcela)throw new Error('O contexto da seleção mudou. Selecione novamente os documentos antes de confirmar.');
                const ativos=CV.documentos.filter(d=>d.incluir&&cvClasse(d)!=='ignorar');
                if(!ativos.length)throw new Error('Selecione ao menos os documentos necessários à conferência.');
                CV.selecao={...CV.selecao}; // preserva a seleção automática já registrada no histórico
                CV.selecao.selecionados=ativos.map(d=>d.id);CV.selecao.confirmadaEm=new Date().toISOString();
                const pedidos=ativos.filter(d=>['pedido','planilha_analise'].includes(cvPapelDe(d))&&cvClasse(d)!=='referencia');
                CV.selecao.pedidoId=pedidos.some(d=>d.id===CV.selecao.pedidoId)?CV.selecao.pedidoId:pedidos.at(-1)?.id||'';
                CV.selecao.naoSelecionados=CV.documentos.filter(d=>!ativos.includes(d)).map(d=>({documento:d.id,motivo:d.motivoSelecao||'Não selecionado na revisão'}));
                const necessarios=['pedido','folha','pagamento','fgts','sigec',...(op.parcela==='1ª parcela'?[]:['s5001','dctfweb'])];
                CV.selecao.faltantes=necessarios.filter(p=>!ativos.some(d=>cvDocTemFonte(d,p)&&cvClasse(d)!=='referencia'));
                cvLog('selecao_confirmada',{contexto:CV.contexto,documentos:CV.selecao.selecionados});
                CV.previa=null;
            } else await cvSelecionarParaLeitura(op,cvProgresso);
            cvValidarCiclo(ciclo);
            if(selecaoConfirmada){const d=CV.documentos.find(d=>d.id===CV.selecao.pedidoId),p=d&&cvPedido(d);if(p){const c=cvIdentificarContexto(d,p,CV.documentos,op);if(c.conflitos.length)throw new Error(c.conflitos.join(' '));CV.selecao.contexto={...CV.selecao.contexto,...c};CV.plano=cvMontarPlano(p,CV.selecao.contexto,CV.documentos);cvRenderPlano();}}
            if(CV.selecao?.contexto){op.ano=CV.selecao.contexto.ano;op.parcela=CV.selecao.contexto.parcela;$('#cv-ano').value=op.ano||'';$('#cv-parcela').value=op.parcela||'';}
            cvDesenharDocs();
            cvMensagem(`Seleção concluída: ${CV.selecao.selecionados.length} documentos para leitura integral, de ${CV.documentos.length} no índice.`);
            const revisarAntes=!!raiz.querySelector('#cv-revisar-antes')?.checked,impedimentos=CV.selecao.faltantes.filter(p=>['pedido','folha','pagamento','fgts','sigec',...(op.parcela==='1ª parcela'?[]:['s5001','dctfweb'])].includes(p));
            // v0.7.11: só para quando você pede para revisar antes ou quando não há solicitação. Fonte que falta
            // (ex.: relatório do SIGEC não juntado) vira pendência no resultado; a conferência segue sozinha.
            if(proad&&!selecaoConfirmada&&!forcarRevisaoOcr&&(revisarAntes||impedimentos.includes('pedido'))){
                const c=CV.selecao.contexto;CV.previa={contexto:CV.contexto,ano:c.ano,parcela:c.parcela};
                $('#cv-ano').value=c.ano||'';$('#cv-parcela').value=c.parcela||'';
                $('#cv-documentos').open=true;cvDesenharDocs();
                cvMensagem(impedimentos.length?'Plano preparado. Faltam fontes: '+impedimentos.map(p=>CV_NOMES_PAPEL[p]||p).join(', ')+'. Revise a seleção ou confirme a análise com os documentos disponíveis.':'Plano preparado para revisão. Confira os documentos e clique em Conferir documentos selecionados.');
                cvFinalizarProgresso('aguardando');return;
            }
            if(impedimentos.length&&!impedimentos.includes('pedido'))cvMensagem('Faltam fontes no PROAD: '+impedimentos.map(p=>CV_NOMES_PAPEL[p]||p).join(', ')+'. A conferência segue com os documentos disponíveis; o que depende delas fica como pendência de documento.');
            await cvLerPendentes();
            cvValidarCiclo(ciclo);
            if(CV.selecao.pedidoId)op.pedidoId=CV.selecao.pedidoId;
            cvProgresso('Conferindo os trabalhadores, as bases e os pagamentos…',{percentual:86});await ceder();
            let resultado = CV.modulos.get('decimo').analisar(CV.documentos, op);
            cvProgresso('Verificando divergências de leitura…',{percentual:88});await ceder();
            cvValidarCiclo(ciclo);
            if(!resultado.erro&&await cvRevisarSaldosOcr(resultado,CV.documentos,cvProgresso,forcarRevisaoOcr))
                resultado=CV.modulos.get('decimo').analisar(CV.documentos,op);
            if (!resultado.erro && await cvRevisarDivergenciasOcr(resultado, CV.documentos, cvProgresso, forcarRevisaoOcr))
                resultado = CV.modulos.get('decimo').analisar(CV.documentos, op);
            if (!resultado.erro) { const rel = await cvReleituraFolhaOcr(resultado, CV.documentos, cvProgresso, forcarRevisaoOcr); if (rel.mudou) {
                resultado = CV.modulos.get('decimo').analisar(CV.documentos, op);
                if(await cvRevisarDivergenciasOcr(resultado,CV.documentos,cvProgresso,false))resultado=CV.modulos.get('decimo').analisar(CV.documentos,op);
            } if (rel.mensagem) resultado.informacoes?.push(rel.mensagem); }
            if(!resultado.erro)for(const d of CV.documentos.filter(d=>d.incluir))for(const pg of d.paginas||[]){
                const rev=pg.revisaoSaldoOcr;if(!rev?.erro)continue;
                const aviso=`A revisão extra do saldo no doc. ${d.doc.numero}, pág. ${pg.numero}, não terminou: ${rev.erro} As leituras anteriores foram preservadas; saldos sem confirmação continuam pendentes.`;
                if(!resultado.informacoes?.includes(aviso))(resultado.informacoes||=[]).push(aviso);
            }
            if(!resultado.erro){cvProgresso('Finalizando a conferência…',{percentual:96});await cvCompararComSgcv(resultado);}
            cvValidarCiclo(ciclo);
            CV.resultado = resultado; ESTADO.resultado13 = CV.resultado;
            CV.resultado.avisos.push(...CV.selecao.avisos);
            if(CV.selecao.faltantes.length)CV.resultado.avisos.push('Tipos não identificados na seleção automática: '+CV.selecao.faltantes.map(p=>CV_NOMES_PAPEL[p]||p).join(', ')+'. Revise a seleção ou inclua os documentos locais.');
            cvLog('analise', { opcoes: op, documentos: CV.documentos.filter(d=>d.incluir).map(d=>d.id), erro: CV.resultado.erro || '' });
            if (CV.resultado.contexto) {
                $('#cv-ano').value = CV.resultado.contexto.ano || ''; $('#cv-parcela').value = CV.resultado.contexto.parcela || '';
            }
            cvProgresso('Preparando o relatório e as fontes…',{percentual:99});await ceder();
            cvValidarCiclo(ciclo);
            if(!resultado.erro){cvMemorizarCustos(CV.documentos,resultado.contexto);cvGuardarUltimaConferencia();}
            cvRenderResultado();cvAtualizarPacote();cvFinalizarProgresso(resultado.erro?'erro':'concluido');cvMensagem(resultado.erro?'Conferência interrompida: '+resultado.erro:'Conferência concluída. Revise o checklist, as fontes e os itens pendentes.');
        } catch (e) { if(ciclo===(CV.ciclo||0)){cvFinalizarProgresso(e instanceof ErroInterrompido?'interrompido':'erro');cvLog('falha_ou_interrupcao', e.message); cvMensagem(`A conferência não terminou: ${e.message.replace(/[.\s]+$/,'')}. Os documentos já lidos continuam disponíveis no diagnóstico.`); console.warn(LOG,e);} }
        finally { soltarAba(); cvOcupado(false); cvDesenharDocs(); }
    }
    // Fluxo independente: não chama cvAnalisar13, não gera resultado financeiro
    // nem substitui uma conferência concluída. Reutiliza somente o leitor existente.
    /* v0.8.0 — módulo independente de rescisão. Valores em centavos; nunca usa
       demonstrativo/decisão da SGCV como entrada. Candidatos de prova não são validações. */
    const CVR_RUBRICAS=['Férias vencidas','Férias proporcionais','Terço constitucional','13º salário','Multa FGTS','Encargos'];
    function cvRMoedas(t) {
        return [...String(t||'').matchAll(/R\s*\$\s*(\d[\d.]*,\d{2}|[-–—])/gi)].map(m=>/^[-–—]$/.test(m[1])?0:cvCent(m[1]));
    }
    function cvRCombinar(a,n) {
        if(a.length>n)return [];
        const out=new Map();
        function rec(i,j,v){if(j===n){if(i===a.length)out.set(v.join(','),v);return;}
            if(n-j>a.length-i)rec(i,j+1,[...v,0]);
            if(i<a.length)rec(i+1,j+1,[...v,a[i]]);}
        rec(0,0,[]);return [...out.values()];
    }
    function cvRDistribuir(linhas,totais) {
        // As células vazias desaparecem no texto PDF. Não escolhe uma atribuição arbitrária:
        // só aceita valores comuns a TODAS as soluções que fecham as colunas e as linhas.
        const candidatos=linhas.map(l=>cvRCombinar(l.moedas.slice(0,-2),5).map(v=>[...v,l.moedas.at(-2)]).filter(v=>v.every((x,k)=>Number.isInteger(x)&&x>=0&&x<=totais[k])));
        if(candidatos.some(c=>!c.length))return {ok:false,motivo:'Colunas incompatíveis com os totais do pedido.'};
        let passos=0,solucoes=0,consenso=null,limite=false;
        const ordem=candidatos.map((c,i)=>({c,i})).sort((a,b)=>a.c.length-b.c.length),pilha=[];
        function rec(k,resto){if(++passos>200000||solucoes>=2000){limite=true;return;}
            if(k===ordem.length){if(resto.some(Boolean))return;solucoes++;if(!consenso)consenso=pilha.map(v=>v.slice());else pilha.forEach((v,i)=>v.forEach((x,j)=>{if(consenso[i][j]!==x)consenso[i][j]=null;}));return;}
            for(const v of ordem[k].c){if(limite)break;if(v.some((x,j)=>x>resto[j]))continue;pilha[ordem[k].i]=v;rec(k+1,resto.map((x,j)=>x-v[j]));}}
        rec(0,totais.slice());
        if(limite||!solucoes)return {ok:false,motivo:limite?'Ambiguidade excedeu o limite de busca; usar Excel original.':'Nenhuma distribuição fecha os totais por rubrica.'};
        linhas.forEach((l,i)=>l.valores=consenso[i]);
        return {ok:true,solucoes,ambiguas:consenso.flat().filter(v=>v===null).length};
    }
    function cvRPedidoPdf(d) {
        const paginas=d.paginas?.length?d.paginas:[{numero:1,texto:d.texto||''}];
        if(!paginas.some(p=>/solicita[cç][aã]o de resgate conta vinculada\s*-\s*rescis[aã]o/i.test(p.texto)))return null;
        const linhas=[],avisos=[];let totais=null,total=null,taxa=null,contrato='',empresa='';
        for(const p of paginas){const t=p.texto||'';
            if(/DEMONSTRATIVO DE C[AÁ]LCULO/i.test(t.slice(0,500))&&!/Solicita[cç][aã]o de Resgate Conta Vinculada/i.test(t))continue;
            for(const l of t.split(/\r?\n/)){
                if(!contrato)contrato=l.match(/Contrato:\s*([\d.\/-]+)\b/i)?.[1]||'';
                if(!empresa)empresa=l.match(/Contratada:\s*(.+)/i)?.[1]||'';
                if(taxa===null){const m=l.match(/\b(\d{1,2},\d{1,5})\s*%\s*$/);if(m&&/Data:|FGTS:|Encargos/i.test(l))taxa=Number(m[1].replace(',','.'))/100;}
                const m=l.match(/^\s*(?:(\d{1,3})\s+)?(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})\s+(.+)$/);
                if(m){const resto=m[3],datas=[...resto.matchAll(/\b\d{2}\/\d{2}\/\d{4}\b/g)];const moedas=cvRMoedas(resto);
                    if(datas.length<4||moedas.length<2)continue;
                    const identificacao=resto.slice(0,datas[0].index).trim(),cpf=cvCpf(m[2]);
                    const totalLinha=moedas.at(-1),soma=moedas.slice(0,-1).reduce((a,b)=>a+b,0);
                    if(soma!==totalLinha)avisos.push(`CPF ${cvFmtCpf(cpf)}: soma das parcelas diverge do total em ${cvRs(soma-totalLinha)}.`);
                    linhas.push({cpf,identificacao,datas:datas.map(x=>x[0]),texto:resto,moedas,total:totalLinha,valores:null,fonte:cvFonte(d,p),ordem:m[1]||null});
                }else if(/^\s*R\s*\$/i.test(l)){const v=cvRMoedas(l);if(v.length===7)totais=v;}
                if(/Total Geral a Resgatar/i.test(l)){const v=cvRMoedas(l);if(v.length===1)total=v[0];}
            }
        }
        if(!linhas.length)return null;
        const soma=linhas.reduce((s,l)=>s+l.total,0);const duplicados=linhas.filter((l,i)=>linhas.findIndex(x=>x.cpf===l.cpf)!==i);
        if(duplicados.length)avisos.push('CPF repetido no pedido: verificar se há períodos distintos ou duplicidade.');
        if(total===null||soma!==total)avisos.push('Total geral não localizado ou não fecha com os trabalhadores.');
        let distribuicao={ok:false,motivo:'Totalizadores por rubrica não localizados.'};
        if(totais&&totais[6]===total&&totais.slice(0,6).reduce((s,v)=>s+v,0)===total&&!linhas.some(l=>l.moedas.slice(0,-1).reduce((s,v)=>s+v,0)!==l.total))distribuicao=cvRDistribuir(linhas,totais.slice(0,6));
        if(!distribuicao.ok)avisos.push(distribuicao.motivo);else if(distribuicao.ambiguas)avisos.push('Rubricas ambíguas deixadas em branco: '+distribuicao.ambiguas+'. Use a solicitação Excel original para resolver.');
        return {documento:d.id,fonte:cvFonte(d,null),linhas,totais:totais?.slice(0,6)||null,total,soma,taxa,contrato,empresa,avisos,distribuicao};
    }
    function cvRPedidoExcel(d) {
        if(d.abas?.some(a=>/^(analise resgate|conferencia folha|impressao.*demonst)/.test(normalizar(a.nome))))return null;
        const a=d.abas?.find(a=>normalizar(a.nome)==='solicitacao de resgate');if(!a)return null;
        const ix=a.dados.findIndex(r=>r.some(v=>/cpf/.test(normalizar(v)))&&r.some(v=>/total solicitado/.test(normalizar(v)))&&r.some(v=>/multa fgts/.test(normalizar(v))));if(ix<0)return null;
        const cab=a.dados[ix].map(normalizar),col=re=>cab.findIndex(v=>re.test(v)),cs=[col(/valor bruto de ferias vencidas/),col(/valor bruto de ferias proporcionais/),col(/valor bruto de terco/),col(/valor bruto total 13/),col(/multa fgts/),col(/total de encargos/)];
        if(cs.some(c=>c<0))return null;
        const cp=col(/cpf/),nm=col(/terceirizado/),pt=col(/posto de trabalho/),lo=col(/localidade/),tot=col(/total solicitado/),dc=[col(/data inicial/),col(/data final/),col(/data de admissao/),col(/data de afastamento/)];
        const linhas=[],avisos=[];let total=null;const aq=cab.map((v,i)=>/periodo aquisitivo.*inicio/.test(v)?i:-1).filter(i=>i>=0),aqFim=col(/periodo aquisitivo.*termino/),dias=col(/dias ferias vencidas indenizados/),avosP=col(/avos ferias proporcionais/);
        const moeda=(v,i,c)=>{if(v!==null&&v!==''&&v!==undefined)return cvCent(v);let col='';for(let n=c+1;n;n=Math.floor((n-1)/26))col=String.fromCharCode(65+(n-1)%26)+col;return a.formulas?.[col+(i+1)]?null:0;};
        for(let i=ix+1;i<a.dados.length;i++){const r=a.dados[i],cpf=cvCpf(r[cp]);if(!cpf||!r[nm])continue;
            const valores=cs.map(c=>moeda(r[c],i,c)),soma=valores.every(Number.isInteger)?valores.reduce((s,v)=>s+v,0):null,t=cvCent(r[tot]);
            if(t===null||soma!==t)avisos.push('Linha '+(i+1)+': total ausente ou divergente (verificar fórmulas salvas no Excel).');
            linhas.push({cpf,identificacao:[r[nm],r[pt],r[lo]].filter(Boolean).join(' | '),nome:r[nm],posto:r[pt],localidade:r[lo],datas:dc.map(c=>r[c]??''),aquisitivoInicio:r[aq[0]]??null,aquisitivoFim:r[aqFim]??null,proporcionalInicio:r[aq[1]]??null,diasVencidas:r[dias]??null,avosPedido:r[avosP]??null,valores,total:t,fonte:cvFonte(d,null,{aba:a.nome,celula:'linha '+(i+1)})});}
        if(!linhas.length)return null;
        if(linhas.every(l=>Number.isInteger(l.total)))total=linhas.reduce((s,l)=>s+l.total,0);
        const totais=cs.map((_,i)=>linhas.every(l=>Number.isInteger(l.valores[i]))?linhas.reduce((s,l)=>s+l.valores[i],0):null);
        return {documento:d.id,fonte:cvFonte(d,null,{aba:a.nome}),linhas,totais,total,soma:total,taxa:null,contrato:'',empresa:'',avisos,distribuicao:{ok:!avisos.length,ambiguas:0},origemExcel:true};
    }
    function cvRSelecao(docs) {
        const pedido=cvRNomePedido;
        const pedidos=docs.filter(pedido).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero));
        for(const d of docs){if(d.local||d.selecaoManual)continue;
            const n=normalizar(d.doc.descricao),p=cvPapelPeloNome(d),saida=['saida_sgcv','demonstrativo'].includes(p.papel)||/relatorio.*liberacao|certidao.*exclusao|extrato \d|recebimento.*ted|informa.*(?:liberacao|indeferimento)|comunica.*indeferimento/.test(n);
            const prefixo=/resg\s*\.\s*cv\s*\.\s*(?:trct|trtc)\b/;
            const limpa=n.replace(/^documento\s*-\s*/,'').replace(/resg\s*\.\s*cv\s*\.\s*(?:trct|trtc)[- .\d]*/g,'').trim();
            const correspondencia=/e-?mail|encaminha|envia|solicita|questionamento|oficio/.test(limpa);
            const esclarecimento=/manifestacao|esclarecimento|justificativa/.test(limpa);
            const fonte=/documenta|documentos?\b|ateste|trct|tqrct|dctf|darf|fgts|esocial|folha|comprovante|manifestacao|esclarecimento|ci.*segest|comunicacao interna|sigec|planilha.*custo|\bcct\b/.test(limpa);
            // Anexos com apenas nome de trabalhador também são candidatos, não prova de quitação.
            const generico=prefixo.test(n)&&!!limpa&&!correspondencia;
            d.incluir=!saida&&(pedido(d)?d===pedidos[0]:esclarecimento||(!correspondencia&&(fonte||generico)));
            if(!d.lido)d.papel=p.papel;
            if(saida)d.classeAuto='referencia';else if(d.incluir)d.classeAuto=pedido(d)?'entrada':'fonte';else d.classeAuto='entrada';
            d.motivoSelecao=d.incluir?'Rescisão: fonte candidata (revisar antes de analisar)':saida?'Resultado posterior, reservado à comparação':pedido(d)?'Versão anterior do pedido':'Disponível para seleção manual';
        }
    }
    function cvRTRCTLegado(d,p){
        const t=p.texto||'';if(!/termo de rescis[aã]o do contrato de trabalho/i.test(t.slice(0,700))||!/discrimina[cç][aã]o das verbas rescis[oó]rias/i.test(t))return null;
        const ident=t.split(/DADOS DO CONTRATO/i)[0],cpfs=[...new Set([...ident.matchAll(/(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/g)].map(m=>cvCpf(m[0])))];
        const bloco=t.split(/DISCRIMINA[CÇ][AÃ]O DAS VERBAS RESCIS[ÓO]RIAS/i)[1]?.split(/\nDEDU[CÇ][ÕO]ES/i)[0]||'';
        function tripla(re){const m=bloco.match(re);if(!m)return null;const i=m.index+m[0].length;const v=cvRMoedas(bloco.slice(i).split('\n').filter(l=>/R\s*\$/.test(l)).slice(0,1).join('\n'));return v.length===3?v:null;}
        const b=tripla(/(?:^|\n)62\s+Sal[aá]rio-Fam[ií]lia[^\n]*63\s+13[^\n]*64\.1[^\n]*\n/i),c=tripla(/(?:^|\n)65\s+F[eé]rias[^\n]*66\.1[^\n]*68\s+Ter[cç]o[^\n]*\n/i),av=tripla(/(?:^|\n)69\s+-?\s*Aviso-Pr[eé]vio[^\n]*70\s+13[^\n]*71\s+F[eé]rias[^\n]*\n/i);
        const bruto=cvCent(t.match(/TOTAL BRUTO\s*R\s*\$\s*(\d[\d.]*,\d{2})/i)?.[1]),deducoes=cvCent(t.match(/TOTAL DEDU[CÇ][ÕO]ES\s*R\s*\$\s*(\d[\d.]*,\d{2})/i)?.[1]),liquido=cvCent(t.match(/VALOR L[IÍ]QUIDO\s*R\s*\$\s*(\d[\d.]*,\d{2})/i)?.[1]);
        const data=t.match(/\n(\d[\d.]*,\d{2})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+[A-Z0-9]{2,4}\b/i);
        const nome=ident.match(/10 PIS\/PASEP 11 Nome\s*\n\S+\s+([^\n]+)/i)?.[1]||'';
        return {cpf:cpfs.length===1?cpfs[0]:'',nome,fonte:cvFonte(d,p),remuneracaoMesAnterior:cvCent(data?.[1]),admissao:data?.[2]||'',aviso:data?.[3]||'',afastamento:data?.[4]||'',feriasVencidas:c?.[1]??null,feriasProporcionais:c?.[0]??null,terco:c?.[2]??null,decimo:b?.[1]??null,decimoExercicio:b?.[2]??null,decimoAviso:av?.[1]??null,feriasAviso:av?.[2]??null,bruto,deducoes,liquido,fecha:bruto!==null&&deducoes!==null&&liquido!==null?bruto-deducoes===liquido:null};
    }

    // Rescisão: leitura conservadora de variantes digitalizadas. Não confunde declaração com quitação.
    function cvRTexto(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
    function cvRIds(t){return [...new Set([...String(t||'').matchAll(/(?<!\d)(\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2})(?!\d)/g)].map(m=>cvCpf(m[1])).filter(Boolean))];}
    function cvRValores(t,ocr=false){
        const s=ocr?String(t).replace(/\bR\s*[s5§](?=\s*\d)/gi,'R$'):String(t);
        return [...s.matchAll(/(?:R\s*\$\s*)?(?<![\d.,/\-])((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})(?![\d.,/])/gi)].map(m=>cvCent(m[1]));
    }
    function cvRTrctTitulo(t){const n=cvRTexto(t.slice(0,900)).replace(/[^a-z]/g,''),i=n.indexOf('termoderescisaodocontratodetrabalho'),q=n.search(/termod(?:e)?(?:quitacao|homologacao)/);return i>=0&&(q<0||i<q);}
    function cvREstruturaTRCT(t){const n=cvRTexto(t);return /\b18\s*cpf\b/.test(n)&&/\b21\s*tipo\s+de\s+contrato/.test(n)&&/\b23\s*remuneracao/.test(n)&&/\b26\s*data\s+de\s+afastamento/.test(n)&&/verbas\s+rescisorias|\b50\s+saldo\s+de/.test(n)&&/(?:^|\D)1?69\s*[-.]?\s*aviso/.test(n);}
    function cvRAlvoTRCT(t){return cvRTrctTitulo(t)||cvREstruturaTRCT(t);}
    function cvRQualidadeTRCT(x){return x?['cpf','remuneracaoMesAnterior','admissao','afastamento','feriasVencidas','feriasProporcionais','terco','decimo','bruto','deducoes','liquido'].filter(k=>x[k]!=null&&x[k]!=='').length:0;}
    function cvRTRCT(d,p){
        const raw=p.texto||'',n=cvRTexto(raw),ocr=p.metodo==='ocr';
        const titulo=cvRTrctTitulo(raw),cabVerbas=/discriminacao\s+das\s+verbas\s+rescisorias/.exec(n),estrutura=cvREstruturaTRCT(raw)||(titulo&&/\b21\s+tipo\s+de\s+contrato/.test(n)&&/\b23\s+remuneracao/.test(n)&&/\b18\s+cpf/.test(n)&&/verbas\s+rescisorias/.test(n));
        if(!(titulo||estrutura)||(!cabVerbas&&!estrutura))return null;
        const antigo=cvRTRCTLegado(d,p)||{},ident=raw.split(/DADOS\s+DO\s+CONTRATO/i)[0],ids=cvRIds(ident),trabalhador=ident.split(/IDENTIFICA[CÇ][AÃ]O\s+DO\s+TRABALHADOR/i).at(-1),idsTrab=cvRIds(trabalhador);
        const campoCpf=raw.match(/\b18\s*CPF[^\n]*\n(?:[ \t]*\n)?([^\n]+)/i),cpfCampo=cvRIds(campoCpf?.[1]||'');
        const x={...antigo,cpf:cpfCampo.length===1?cpfCampo[0]:idsTrab.length===1?idsTrab[0]:ids.length===1?ids[0]:'',nome:antigo.nome||'',fonte:cvFonte(d,p),conflitos:[],metodoExtracao:cabVerbas?'legado + linhas por código':'estrutura TRCT com cabeçalho OCR degradado'};
        if(!x.nome){const m=raw.match(/10\s*PIS\s*\/\s*PASEP\s+11\s*Nome\s*\n\s*[^\s]+[ \t]+([^\n]+)/i);if(m)x.nome=m[1].trim();}
        const inicioVerbas=cabVerbas?cabVerbas.index+cabVerbas[0].length:Math.max(0,n.search(/verbas\s+rescisorias|\b50\s+saldo\s+de/));
        const area=n.slice(inicioVerbas).split(/\bdeducoes\b/)[0]||'';
        const rows=area.split(/\r?\n/);const campos=[['decimo','decimoExercicio'],['feriasProporcionais','feriasVencidas','terco'],['decimoAviso','feriasAviso']];
        const padroes=[[/\b62\s*[-.]?\s*sal[a-z]*.?familia/,/\b63\s*[-.]?\s*13/,/\b64[.,]\s*1\b/],[/\b65\s*[-.]?\s*ferias/,/\b66[.,]\s*1\b/,/\b68\s*[-.]?\s*ter[cç]o/],[/\b69\s*[-.]?\s*aviso/,/\b70\s*[-.]?\s*13/,/\b71\s*[-.]?\s*ferias/]];
        function preencher(k,v){if(!Number.isInteger(v))return;if(x[k]==null)x[k]=v;else if(x[k]!==v){x.conflitos.push(k+': leituras divergentes');x[k]=null;}}
        for(let i=0;i<rows.length;i++)for(let j=0;j<padroes.length;j++){
            const line=rows[i],pos=padroes[j].map(re=>line.search(re));if(pos[0]<0||pos[1]<=pos[0]||pos[2]<=pos[1])continue;
            // Aceita três valores na própria linha, ou na próxima linha monetária sem novo cabeçalho.
            let v=cvRValores(line,ocr);if(v.length===0){for(let k=i+1;k<=Math.min(i+2,rows.length-1);k++){if(/^\s*\d{2}(?:[.,]\d)?\s+\p{L}/u.test(rows[k]))break;v=cvRValores(rows[k],ocr);if(v.length)break;}}
            if(v.length!==3)continue;
            const z=j===1?v:v.slice(1);campos[j].forEach((k,h)=>preencher(k,z[h]));
        }
        // Alguns OCRs quebram as colunas em linhas individuais. Só usa um rótulo/código e um valor.
        const isolados=[['decimo',padroes[0][1]],['decimoExercicio',padroes[0][2]],['feriasProporcionais',padroes[1][0]],['feriasVencidas',padroes[1][1]],['terco',padroes[1][2]],['decimoAviso',padroes[2][1]],['feriasAviso',padroes[2][2]]];
        for(let i=0;i<rows.length;i++){const line=rows[i],rotulos=padroes.flat().filter(re=>re.test(line));if(rotulos.length!==1)continue;const c=isolados.find(([,re])=>re.test(line));if(!c)continue;
            let v=cvRValores(line,ocr);if(!v.length&&/^\s*(?:r\s*[$s5§]\s*)?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}\s*$/.test(rows[i+1]||''))v=cvRValores(rows[i+1],ocr);if(v.length===1)preencher(c[0],v[0]);}
        const dados=raw.split(/DADOS\s+DO\s+CONTRATO/i)[1]?.split(/DISCRIMINA[CÇ][AÃ]O/i)[0]||raw.slice(raw.search(/\b23\s+Remunera/i));
        const m=dados.match(/(?:^|\n)\s*(?:R\s*[$S5]\s*)?((?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})[ \t|i:;]+(\d{2}\/\d{2}\/\d{4})[ \t|i:;]+(\d{2}\/\d{2}\/\d{4})[ \t|i:;]+(\d{2}\/\d{2}\/\d{4})(?:\s|$)/i);
        if(m&&m.slice(2,5).every(v=>cvRData(v)!==null)){preencher('remuneracaoMesAnterior',cvCent(m[1]));for(const [k,i] of [['admissao',2],['aviso',3],['afastamento',4]])if(!x[k])x[k]=m[i];}
        for(const [k,re] of [['bruto',/total\s+bruto/],['deducoes',/total\s+deducoes/],['liquido',/valor\s+liquido/]]){
            const m=n.match(re);if(!m)continue;const trecho=n.slice(m.index+m[0].length).split(/\n/).slice(0,2);let v=cvRValores(trecho[0],ocr);if(!v.length&&/^\s*(?:r\s*[$s5§]\s*)?[\d.]+,\d{2}\s*$/.test(trecho[1]||''))v=cvRValores(trecho[1],ocr);if(v.length===1)preencher(k,v[0]);
        }
        x.fecha=[x.bruto,x.deducoes,x.liquido].every(Number.isInteger)?x.bruto-x.deducoes===x.liquido:null;
        return x;
    }
    function cvRData(s){if(typeof s==='number'&&Number.isFinite(s)&&s>0&&s<100000)return Date.UTC(1899,11,30)+Math.floor(s)*86400000;const m=String(s||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)return null;const d=new Date(Date.UTC(+m[3],+m[2]-1,+m[1]));return d.getUTCFullYear()===+m[3]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[1]?d.getTime():null;}
    function cvRSepararIdent(l){
        if(l.nome&&l.posto&&l.localidade)return {nome:l.nome,posto:l.posto,localidade:l.localidade,metodo:'colunas do Excel'};
        const m=String(l.identificacao||'').match(/^(.+?)\s+((?:servente de limpeza|porteiro|operador de carga|coo?peira|cont[ií]nuo|gar[cç]om|supervisor)\s+(?:\d+\s*h|12\s*x\s*36(?:\s+(?:diurno|noturno))?)(?:\s*\+\s*(?:gaf|\d+\s*%\s*insalubridade))*)\s+([\p{L}][\p{L} .'-]+)$/iu);
        return m?{nome:m[1],posto:m[2],localidade:m[3],metodo:'padrão de cargo/jornada do PDF — conferir'}:{nome:l.nome||'',posto:l.posto||'',localidade:l.localidade||'',metodo:'identificação não separada — conferir texto original'};
    }
    function cvRAvosPropostos(inicio,fim){
        if(inicio==null||fim==null||inicio>fim)return [];
        const a=new Date(inicio),b=new Date(fim),out=[];if(b.getUTCFullYear()-a.getUTCFullYear()>10)return [];
        for(let ano=a.getUTCFullYear();ano<=b.getUTCFullYear();ano++){let avos=0;for(let mes=0;mes<12;mes++){const i=Date.UTC(ano,mes,1),f=Date.UTC(ano,mes+1,0);if(Math.min(f,fim)-Math.max(i,inicio)>=14*86400000)avos++;}out.push({ano,avos});}return out;
    }
    function cvRDadosModelo(l){
        const id=cvRSepararIdent(l),a=l.datas||[],v=l.valores||[],extra=a.slice(4),temV=Number.isInteger(v[0])&&v[0]>0,temP=Number.isInteger(v[1])&&v[1]>0;
        let aquisitivoInicio=l.aquisitivoInicio??null,aquisitivoFim=l.aquisitivoFim??null,proporcionalInicio=l.proporcionalInicio??null,avosPedido=l.avosPedido??null,diasVencidas=l.diasVencidas??null;
        if(!l.nome){if(temV&&extra.length>=2){[aquisitivoInicio,aquisitivoFim]=extra;if(temP&&extra.length===3)proporcionalInicio=extra[2];}else if(!temV&&temP&&extra.length===1)proporcionalInicio=extra[0];
            const trecho=String(l.texto||'').replace(/^.*\d{2}\/\d{2}\/\d{4}/,'').trim(),nums=[...trecho.matchAll(/(?:^|\s)(\d{1,2})\s+R\s*\$/g)].map(x=>Number(x[1]));if(temP&&nums.length===1&&nums[0]<=12)avosPedido=nums[0];}
        const inicio=cvRData(a[0]),fim=cvRData(a[1]),admissao=cvRData(a[2]),afastamento=cvRData(a[3]);
        const avosSugeridos=[inicio,fim,admissao,afastamento].every(x=>x!==null)&&inicio>=admissao&&fim<=afastamento?cvRAvosPropostos(inicio,fim):[];
        return {...id,aquisitivoInicio,aquisitivoFim,proporcionalInicio,avosPedido,diasVencidas,avosSugeridos};
    }
    function cvRRevisarPedido(pedido){
        for(const l of pedido.linhas){const a=l.datas||[],ds=a.map(cvRData),avisos=[];if(!CVPrev.cpfValidoPrev(l.cpf))avisos.push('CPF do pedido inválido (dígitos verificadores). Não corrigir sem confirmação documental.');
            if(a.some((s,i)=>typeof s==='string'&&s.includes('/')&&ds[i]===null))avisos.push('Data inválida no pedido.');
            if(ds[0]!=null&&ds[1]!=null&&ds[0]>ds[1])avisos.push('Início TRT posterior ao fim TRT.');
            if(ds[2]!=null&&ds[3]!=null&&ds[2]>ds[3])avisos.push('Admissão posterior ao afastamento.');
            if(ds[1]!=null&&ds[3]!=null&&ds[1]>ds[3])avisos.push('Fim TRT posterior ao afastamento.');
            if(ds[0]!=null&&ds[2]!=null&&ds[0]<ds[2])avisos.push('Início TRT anterior à admissão; verificar contratos sucessivos ou datas.');
            if(ds[4]!=null&&ds[5]!=null&&(ds[4]>ds[5]||(ds[2]!=null&&ds[5]<ds[2])))avisos.push('Período aquisitivo invertido ou anterior à admissão: '+a.slice(4,6).join(' a ')+'.');
            l.dadosModelo=cvRDadosModelo(l);l.avisosDatas=avisos;for(const aviso of avisos){const msg=cvFmtCpf(l.cpf)+': '+aviso;if(!pedido.avisos.includes(msg))pedido.avisos.push(msg);}
        }
    }
    function cvRMatriz(pedido,fontes,trcts,falhas){
        const tipos=['TRCT','Quitação/homologação','Aviso prévio','Comprovante bancário (candidato)','Ateste (candidato)','FGTS — detalhe emitido','FGTS — GFD','DCTFWeb','DARF','eSocial/S-5001','SIGEC — saldo (candidato)'];
        return pedido.linhas.map(l=>{const tf=[...new Map(trcts.filter(t=>t.associado&&t.cpf===l.cpf).map(t=>[JSON.stringify([t.fonte.documento,...['feriasVencidas','feriasProporcionais','terco','decimo','bruto','deducoes','liquido','admissao','afastamento','remuneracaoMesAnterior'].map(k=>t[k]??null)]),t])).values()],fs=fontes.filter(f=>f.cpfs.includes(l.cpf)),pendencias=[...(l.avisosDatas||[])],conflitos=[];
            const campos=['feriasVencidas','feriasProporcionais','terco','decimo','decimoExercicio','decimoAviso','feriasAviso','bruto','deducoes','liquido','remuneracaoMesAnterior','admissao','aviso','afastamento'];const valores={};
            for(const k of campos){const v=[...new Set(tf.map(t=>t[k]).filter(v=>v!==null&&v!==undefined&&v!==''))];valores[k]=v.length===1?v[0]:null;if(v.length>1)conflitos.push(k);}
            for (const alerta of new Set(tf.flatMap(t=>t.conflitos||[]))) pendencias.push('Revisar TRCT: '+alerta+'.');
            if(!tf.length)pendencias.push('TRCT não extraído com CPF confirmado.');else if(tf.some(t=>t.fecha===false))pendencias.push('TRCT com diferença entre bruto, deduções e líquido.');
            if(tf.length&&['feriasVencidas','feriasProporcionais','terco','decimo','bruto','deducoes','liquido'].some(k=>valores[k]==null))pendencias.push('Rubricas ou totalizadores do TRCT não extraídos com segurança.');
            if(tf.length>1)pendencias.push('Múltiplos TRCTs: verificar duplicidade, retificação ou complemento; não somados automaticamente.');
            if(conflitos.length)pendencias.push('TRCTs com valores/datas distintos: '+conflitos.join(', ')+'.');
            const checklist=tipos.map(tipo=>{const f=fs.filter(x=>x.tipo===tipo),coletivas=fontes.filter(x=>x.tipo===tipo&&x.cpfs.length===0);return {tipo,estado:f.length?'Localizado — conferir':coletivas.length?'Fonte sem CPF do pedido — verificar vínculo':'Não identificado nas páginas lidas',fontes:f.map(x=>x.fonte),coletivas:coletivas.map(x=>x.fonte)};});
            if(!fs.some(f=>f.tipo==='Comprovante bancário (candidato)'))pendencias.push('Pagamento individual não identificado pelo CPF.');
            if(!fs.some(f=>f.tipo==='FGTS — detalhe emitido'))pendencias.push('Detalhe FGTS emitido sem associação individual; conferir fonte coletiva ou ausência.');
            const documentos=[...new Set([...fs.map(f=>String(f.fonte.numero)),...tf.map(t=>String(t.fonte.numero))])];
            const falhasVinculadas=falhas.filter(f=>documentos.includes(String(f.doc)));if(falhasVinculadas.length)pendencias.push(falhasVinculadas.length+' falha(s) de leitura em fontes vinculadas; revisar páginas.');
            return {cpf:l.cpf,identificacao:l.identificacao,solicitado:l.total,dadosModelo:l.dadosModelo,trcts:tf.map(t=>t.fonte),declarado:valores,conflitos,checklist,pendencias,falhas:falhasVinculadas,estado:'Pendente de conferência de mérito'};
        });
    }

    function cvRDataISO(v){const ms=cvRData(v);return ms===null?'':new Date(ms).toISOString().slice(0,10);}
    function cvRAtestes(docs,pedido){
        const registros=[];for(const d of docs)if(d.incluir&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar')for(const p of d.paginas||[]){
            const t=p.texto||'';if(!/SEGEST\s+atesta\s+o\s+per[ií]odo\s+de\s+presta[cç][aã]o/i.test(t))continue;
            const contrato=t.match(/^Contrato:\s*([^\n]+)/mi)?.[1]?.trim();if(!contrato)continue;
            const cnpj=cvCnpjDocumento(t.match(/^CNPJ:\s*([\d.\/-]+)/mi)?.[1]);
            for(const line of t.split('\n')){const m=line.match(/^\s*(\d{3}\.\d{3}\.\d{3}-\d{2})\s+(.+?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(.+)$/);if(!m)continue;
                const cpf=cvCpf(m[1]),inicio=cvRDataISO(m[3]),fim=cvRDataISO(m[4]),id=cvRSepararIdent({identificacao:m[2]});if(!CVPrev.cpfValidoPrev(cpf)||!inicio||!fim||inicio>fim)continue;const exatos=pedido.linhas.filter(x=>x.cpf===cpf);const nome=normalizar(id.nome);const peloNome=nome?pedido.linhas.filter(l=>normalizar(l.dadosModelo?.nome||'')===nome):[];const l=exatos.length===1?exatos[0]:peloNome.length===1?peloNome[0]:null;if(!l)continue;
                const marcas=[...m[5].matchAll(/\b(?:ok|N\/A)\b/gi)].map(x=>x[0].toUpperCase());
                registros.push({cpf,cpfPedido:l.cpf,identidadeConfirmada:l.cpf===cpf,contrato,cnpj,inicio,fim,...id,marcas:marcas.length===12?marcas:[],texto:m[5],fonte:cvFonte(d,p)});
            }
        }return [...new Map(registros.map(x=>[JSON.stringify([x.cpf,cvChaveContrato(x.contrato),x.inicio,x.fim,x.posto,x.localidade]),x])).values()];
    }
    function cvRFolhas(docs,pedido){
        const out=[];const campos={28:'feriasVencidas',29:'feriasProporcionais',64:'tercoVencidas',811:'feriasAviso',8126:'tercoAviso',816:'mediaFeriasProporcionais',8169:'tercoProporcionais',8550:'decimo',8552:'mediaDecimo',9592:'decimoAviso'};
        for(const d of docs)if(d.incluir&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar')for(const p of d.paginas||[]){const t=p.texto||'';
            const comp=t.match(/Compet[eê]ncia:\s*(\d{2}\/\d{4})/i)?.[1];if(!comp||!/EXTRATO MENSAL/i.test(t))continue;
            for(const b of t.split(/(?=^Empr\.:)/m)){const head=b.match(/^Empr\.:\s*\d+\s+(.+?)\s+Situa[cç][aã]o:\s*Demitido\s+CPF:\s*([\d.-]+)\s+Adm:\s*(\d{2}\/\d{2}\/\d{4})/i);if(!head)continue;
                const cpf=cvCpf(head[2]);if(!pedido.linhas.some(x=>x.cpf===cpf)||!CVPrev.cpfValidoPrev(cpf))continue;
                const fim=b.match(/DEMITIDO EM (\d{2}\/\d{2}\/\d{4})/i)?.[1];if(!fim||fim.slice(3)!==comp)continue;
                const rubricas={},linhas=[];for(const line of b.split('\n')){const m=line.match(/^\s*(\d+)\s+(.+?)\s+(\d+(?:[,:]\d{2}))\s+([\d.]+,\d{2})\s+P\b/i);if(!m)continue;const valor=cvCent(m[4]);if(valor===null)continue;linhas.push({codigo:m[1],descricao:m[2],referencia:m[3],valor});const k=campos[m[1]];if(k){if(rubricas[k]===undefined)rubricas[k]=valor;else rubricas[k]=null;}}
                const total=b.match(/Proventos:\s*([\d.]+,\d{2})\s+Descontos:\s*([\d.]+,\d{2})[^\n]*L[ií]quido:\s*([\d.]+,\d{2})/i);
                const bases=b.match(/Base INSS:\s*([\d.]+,\d{2})[^\n]*Base FGTS:\s*([\d.]+,\d{2})/i);
                const bruto=cvCent(total?.[1]),deducoes=cvCent(total?.[2]),liquido=cvCent(total?.[3]);
                if(!linhas.length)continue;
                out.push({cpf,competencia:comp,admissao:head[3],afastamento:fim,salarioBase:cvCent(b.match(/\bSal[aá]rio:\s*([\d.]+,\d{2})/i)?.[1]),rubricas,linhas,bruto,deducoes,liquido,fecha:[bruto,deducoes,liquido].every(Number.isInteger)&&bruto-deducoes===liquido,liquidoTransferidoRescisao:cvCent(b.match(/\b51\s+LIQUIDO FOLHA PAGO NA RESCISAO\s+[\d.]+,\d{2}\s+([\d.]+,\d{2})\s+D\b/i)?.[1]),baseInss:cvCent(bases?.[1]),baseFgts:cvCent(bases?.[2]),fonte:cvFonte(d,p),observacao:'Folha mensal: líquido pode ser zerado pela rubrica de transferência à rescisão; não é líquido do TRCT nem prova de pagamento.'});
            }
        }return [...new Map(out.map(x=>[JSON.stringify([x.cpf,x.competencia,x.rubricas,x.bruto,x.deducoes,x.liquido,x.baseInss,x.baseFgts]),x])).values()];
    }
    function cvRPagamentoMentore(d,p,pedido,cnpjs){
        const t=p.texto||'';if(!/comprovante de pagamento/i.test(t.slice(0,500))||!/mentorebank\.com\.br/i.test(t)||!/\bTipo:\s*RESCIS[AÃ]O/i.test(t)||/agendad[oa]|programad[oa]|cancelad[oa]|estornad[oa]/i.test(t))return null;
        const partes=t.split(/^\s*Destino\s*$/mi);if(partes.length!==2)return null;
        const cpf=cvCpf(partes[1].match(/CPF\s*\/\s*CNPJ:\s*([\d.-]+)/i)?.[1]);const pessoa=pedido.linhas.find(l=>l.cpf===cpf);if(!pessoa||!CVPrev.cpfValidoPrev(cpf))return null;
        const cnpj=cvCnpjDocumento(partes[0].match(/CPF\s*\/\s*CNPJ:\s*([\d.\/-]+)/i)?.[1]);const nome=partes[1].match(/^\s*Nome:\s*([^\n]+)/mi)?.[1]?.trim();const valor=cvCent(t.match(/Valor\s*\(R\$\)\s*:\s*([\d.]+,\d{2})/i)?.[1]);const data=cvRDataISO(t.match(/Data\s*\/\s*Hora:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1]);const auth=t.match(/Nr\s*Autentica[cç][aã]o:\s*(\d{6,})/i)?.[1];
        if(!nome||valor===null||!data||!auth)return null;return {cpf,nomeBancarioOriginal:nome,valor,data,banco:'Mentore',autenticacao:auth,cnpjPagador:cnpj,efetivado:!!cnpj&&cnpjs.length===1&&cnpjs[0]===cnpj&&p.metodo==='texto_pdf',suspeitaOcr:p.metodo!=='texto_pdf',vinculo:'CPF exato, comprovante de rescisão com autenticação; conferir imagem se OCR',fonte:cvFonte(d,p)};
    }
    function cvRComplementar(docs,pedido,e){
        const atestes=cvRAtestes(docs,pedido),folhas=cvRFolhas(docs,pedido);const contratos=cvUnique([pedido.contrato,...atestes.map(a=>a.contrato)].filter(Boolean).map(cvChaveContrato));
        const custos=[];for(const d of docs)if(d.incluir&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar'&&(d.abas?.length||d.custosExtraidos)){try{const c=cvCustos(d,{contrato:pedido.contrato});if(c.registros?.length)custos.push(c);}catch(err){e.falhas.push({doc:d.doc.numero,erro:'Custos: '+err.message});}}
        const pag=[];const cnpjs=cvUnique(atestes.map(a=>a.cnpj).filter(Boolean));const pessoas=pedido.linhas.map(l=>({cpf:l.cpf,nome:l.dadosModelo?.nome||l.identificacao,liquido:e.matriz.find(m=>m.cpf===l.cpf)?.declarado.liquido}));
        for(const d of docs)if(d.incluir&&cvClasse(d)!=='referencia'&&cvClasse(d)!=='ignorar'&&d.paginas?.length){try{pag.push(...cvPagamentoEmpregado(d,pessoas,{}));for(const p of d.paginas){const x=cvRPagamentoMentore(d,p,pedido,cnpjs);if(x)pag.push(x);}}catch(err){e.falhas.push({doc:d.doc.numero,erro:'Leitura de comprovante: '+err.message});}}
        const meses=new Set(),inicio=[],fim=[],necessidades=new Map();
        for(const m of e.matriz){const l=pedido.linhas.find(l=>l.cpf===m.cpf),a=atestes.filter(a=>a.cpf===m.cpf);m.atestes=a;m.atestesIdentidadeDivergente=atestes.filter(x=>x.cpfPedido===m.cpf&&x.cpf!==m.cpf);const trDiverg=e.trcts.filter(t=>t.cpf!==m.cpf&&CVPrev.cpfValidoPrev(t.cpf)&&t.nome&&normalizar(t.nome)===normalizar(l.dadosModelo?.nome||''));if(m.atestesIdentidadeDivergente.length||trDiverg.length){m.identidadeDivergente={atestes:m.atestesIdentidadeDivergente,trcts:trDiverg};m.pendencias.push('CPF informado diverge do ateste/TRCT de nome coincidente: '+cvUnique([...m.atestesIdentidadeDivergente,...trDiverg].map(x=>cvFmtCpf(x.cpf))).join(', ')+'. Confirmar identidade antes de alterar o pedido.');}m.folhasRescisao=folhas.filter(f=>f.cpf===m.cpf);m.pagamentos=pag.filter(p=>p.cpf===m.cpf);
            const afast=cvRDataISO(m.declarado.afastamento),pedidoFim=cvRDataISO(l.datas?.[3]);if(afast||pedidoFim)meses.add((afast||pedidoFim).slice(0,7));
            for(const [k,i] of [['admissao',2],['afastamento',3]]){const v=cvRDataISO(m.declarado[k]),q=cvRDataISO(l.datas?.[i]);if(v&&q&&v!==q)m.pendencias.push('Pedido x TRCT — '+k+': '+q+' ≠ '+v+'.');}
            if(!a.length)m.pendencias.push('Ateste de prestação por CPF não reconhecido.');
            const intervalos=a.length?a:[{contrato:pedido.contrato,inicio:cvRDataISO(l.datas?.[0]),fim:cvRDataISO(l.datas?.[1]),posto:l.dadosModelo?.posto,localidade:l.dadosModelo?.localidade,cnpj:'',fonte:l.fonte}];
            m.custosPorPeriodo=[];for(const x of intervalos){if(!x.inicio||!x.fim||x.inicio>x.fim)continue;inicio.push(x.inicio);fim.push(x.fim);
                const ch=cvChaveContrato(x.contrato),key=[ch,x.inicio,x.fim].join('|');necessidades.set(key,{contrato:x.contrato,inicio:x.inicio,fim:x.fim});
                if(x.posto&&l.dadosModelo?.posto&&tokensPosto(x.posto)!==tokensPosto(l.dadosModelo.posto))m.pendencias.push('Posto do ateste ('+x.posto+') diverge do pedido ('+l.dadosModelo.posto+').');
                for(const y of a)if(y!==x&&cvChaveContrato(y.contrato)!==ch&&x.inicio<=y.fim&&y.inicio<=x.fim){const msg='Períodos de contratos distintos sobrepostos: não somar avos sem revisão.';if(!m.pendencias.includes(msg))m.pendencias.push(msg);}
                const candidatos=custos.filter(c=>!c.leituraLimitada&&cvChaveContrato(c.contrato)===ch&&x.cnpj&&c.cnpj===x.cnpj).flatMap(c=>c.registros.filter(r=>tokensPosto(r.posto)===tokensPosto(x.posto)&&cvChaveMunicipio(r.municipio)===cvChaveMunicipio(x.localidade)).flatMap(r=>c.periodos.filter(v=>v.inicio<=x.fim&&(!v.fim||v.fim>=x.inicio)).map(v=>({...r,vigencia:v,arquivo:c.fonte}))));
                // Segmenta pela vigência real; não escolhe automaticamente entre sobreposições conflitantes.
                const dia=86400000,ini=Date.parse(x.inicio),end=Date.parse(x.fim),lim=new Set([ini,end+dia]);for(const c of candidatos){lim.add(Math.max(ini,Date.parse(c.vigencia.inicio)));if(c.vigencia.fim)lim.add(Math.min(end+dia,Date.parse(c.vigencia.fim)+dia));}
                const pontos=[...lim].filter(Number.isFinite).sort((a,b)=>a-b);for(let i=0;i<pontos.length-1;i++){const de=new Date(pontos[i]).toISOString().slice(0,10),ate=new Date(pontos[i+1]-dia).toISOString().slice(0,10);const vig=candidatos.filter(c=>c.vigencia.inicio<=de&&(!c.vigencia.fim||c.vigencia.fim>=ate)),gr=new Map(vig.map(c=>[JSON.stringify([c.base,c.total,c.cct,c.dataBase]),c]));const custo=gr.size===1?[...gr.values()][0]:null;m.custosPorPeriodo.push({contrato:x.contrato,inicio:de,fim:ate,custo,estado:custo?'Custo associado — validar CCT e médias':gr.size?'Vigências conflitantes':'Sem custo com vigência e identificação confirmadas'});}
            }
            if(m.custosPorPeriodo.some(c=>!c.custo))m.pendencias.push('Há vigência de custos sem cobertura inequívoca.');
            m.comparacoesFolha=[];for(const f of m.folhasRescisao)for(const k of ['feriasVencidas','feriasProporcionais','decimo']){const base=f.rubricas[k],media=k==='feriasProporcionais'?f.rubricas.mediaFeriasProporcionais:k==='decimo'?f.rubricas.mediaDecimo:undefined;const v=Number.isInteger(base)&&media!==null?base+(media||0):null;const trct=m.declarado[k];m.comparacoesFolha.push({campo:k,folha:v,trct,estado:v==null||trct==null?'Pendente':v===trct?'Coincidente':'Divergente',fonte:f.fonte});}
            const comprovados=m.pagamentos.filter(p=>p.efetivado&&!p.suspeitaOcr&&!p.nomeDivergente&&Number.isInteger(p.valor)&&p.valor===m.declarado.liquido&&p.valor>0&&afast&&p.data&&p.data>=afast&&p.data<=new Date(Date.parse(afast)+10*86400000).toISOString().slice(0,10));m.pagamentosCompativeis=comprovados;m.pagamentosFolhaCompativeis=m.pagamentos.filter(p=>p.efetivado&&m.folhasRescisao.some(f=>f.fecha&&f.liquidoTransferidoRescisao===p.valor));if(m.pagamentosFolhaCompativeis.length)m.pendencias.push('Valor bancário coincide com rubrica de transferência à rescisão na folha mensal; ainda conferir líquido e rubricas do TRCT.');
            if(m.declarado.liquido===0)m.pendencias.push('TRCT com líquido zero: verificar descontos e quitação, não exigir automaticamente transferência positiva.');
        }
        return {atestes,folhasRescisao:folhas,custosRescisao:custos,pagamentosRescisao:pag,periodo:{competencias:[...meses].sort(),prestacaoInicio:inicio.sort()[0]||'',prestacaoFim:fim.sort().at(-1)||'',contratos,necessidades:[...necessidades.values()]}};
    }
    function cvREvidencias(docs,pedido) {
        const regras=[['TRCT',/termo de rescis[aã]o do contrato de trabalho/i],['Quitação/homologação',/termo de (?:quita[cç][aã]o|homologa[cç][aã]o)(?: de rescis[aã]o| do contrato)/i],['Aviso prévio',/aviso pr[eé]vio/i],['FGTS — detalhe emitido',/detalhe da guia emitida/i],['FGTS — guia a ser emitida (não equivale à emitida)',/detalhe da guia a ser emitida/i],['FGTS — GFD',/guia do fgts digital/i],['DCTFWeb',/declara[cç][aã]o de d[eé]bitos e cr[eé]ditos tribut[aá]rios federais|recibo de entrega da dctfweb/i],['DARF',/documento de arrecada[cç][aã]o de receitas federais/i],['eSocial/S-5001',/s-?5001\s*[-–]|informa[cç][oõ]es das contribui[cç][oõ]es sociais por trabalhador/i],['Comprovante bancário (candidato)',/comprovante (?:de )?(?:pagamento|transfer[eê]ncia|pix|ted)|autentica[cç][aã]o banc[aá]ria|pagamento efetuado/i],['Ateste (candidato)',/ateste do gestor|atesta a juntada|documenta[cç][aã]o condicionante/i]];
        const fontes=[],falhas=[],trcts=[],leiturasOcr=[];cvRRevisarPedido(pedido);
        for(const d of docs){if(!d.incluir||cvClasse(d)==='ignorar'||cvClasse(d)==='referencia'||d.id===pedido.documento)continue;
            if(['saida_sgcv','demonstrativo'].includes(cvPapelPeloNome(d).papel)||d.abas?.some(a=>/^analise resgate/.test(normalizar(a.nome))))continue;
            if(!d.lido||d.erro)falhas.push({doc:d.doc.numero,erro:d.erro||'Não lido'});
            for(const p of d.paginas||[]){
                if(p.segundaLeitura)leiturasOcr.push({fonte:cvFonte(d,p),confiancaPrimaria:p.confianca,...p.segundaLeitura});
                if(p.erro||p.metodo==='falha_ocr'){falhas.push({doc:d.doc.numero,pagina:p.numero,erro:p.erro||'Falha OCR'});continue;}
                const t=p.texto||'';const trct=cvRConsensoTRCT(d,p,cvRTRCT(d,p));
                if (trct && p.segundaLeitura?.texto) {
                    const segunda=cvRTRCT(d,{...p,texto:p.segundaLeitura.texto});
                    if (segunda?.cpf && trct.cpf && segunda.cpf !== trct.cpf && CVPrev.cpfValidoPrev(segunda.cpf)) {
                        trct.identidadeOcrDivergente=true;
                        trct.conflitos.push('CPF divergente entre motores OCR');
                        falhas.push({doc:d.doc.numero,pagina:p.numero,erro:'CPF do TRCT divergente entre os motores. Conferir o documento original.'});
                    }
                    if (segunda?.cpf && segunda.cpf === trct.cpf) {
                        for (const campo of ['bruto','deducoes','liquido','terco','decimo','feriasProporcionais','feriasVencidas']) {
                            if (Number.isInteger(trct[campo]) && Number.isInteger(segunda[campo]) && trct[campo] !== segunda[campo]) {
                                trct.conflitos.push(campo + ': divergência entre Tesseract e OCRAD');
                                trct.leiturasDivergentes||={};
                                trct.leiturasDivergentes[campo]={tesseract:trct[campo],ocrad:segunda[campo]};
                                trct[campo]=null;
                                if (['bruto','deducoes','liquido'].includes(campo))trct.fecha=null;
                            }
                        }
                    }
                }
                if(trct)trcts.push({...trct,associado:!trct.identidadeOcrDivergente && CVPrev.cpfValidoPrev(trct.cpf) && pedido.linhas.some(l=>l.cpf===trct.cpf)});if(/solicita[cç][aã]o de resgate conta vinculada\s*-\s*rescis/i.test(t))continue;
                const ids=new Set([...t.matchAll(/(?<!\d)(\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2})(?!\d)/g)].map(m=>cvCpf(m[1])));
                const cpfs=pedido.linhas.filter(l=>ids.has(l.cpf)).map(l=>l.cpf);
                const inicio=cvRTexto(t.slice(0,650));
                const avisoAutonomo=/^\s*(?:.{0,90}\n){0,4}\s*(?:aviso\s+previo|comunicado\s+de\s+aviso\s+previo|comunicacao\s+de\s+dispensa)\b/m.test(inicio)&&!trct&&!/termo de (?:quitacao|homologacao)|ateste do gestor|discriminacao das verbas/.test(inicio);
                for(const [tipo,re] of regras){if(!re.test(t))continue;if(tipo==='TRCT'&&!cvRAlvoTRCT(t))continue;if(tipo==='Aviso prévio'&&!avisoAutonomo)continue;if(tipo==='FGTS — GFD'&&/detalhe da guia (?:a ser )?emitida/i.test(t))continue;fontes.push({tipo,cpfs,fonte:cvFonte(d,p),estado:'Candidato — não comprova validade, assinatura, valor ou quitação'});}
                if(cvPapelPeloNome(d).papel==='sigec'&&/reten[cç][aã]o|total retido/i.test(t))fontes.push({tipo:'SIGEC — saldo (candidato)',cpfs,fonte:cvFonte(d,p),estado:'Saldo por rubrica/contrato ainda não validado'});
            }
        }
        const e={fontes,falhas,trcts,leiturasOcr,matriz:cvRMatriz(pedido,fontes,trcts,falhas)};return {...e,...cvRComplementar(docs,pedido,e)};
    }
    function cvRRender(r){const el=$('#cv-res-rescisao');if(!el)return;
        el.innerHTML=`<h3>Conferência de rescisão</h3><div class="cv-resumo-grid"><div><small>Solicitado</small><strong>R$ ${esc(cvRs(r.pedido.total))}</strong></div><div><small>Trabalhadores</small><strong>${r.pedido.linhas.length}</strong></div><div><small>Trabalhadores com TRCT associado</small><strong>${new Set(r.trcts.filter(t=>t.associado).map(t=>t.cpf)).size}/${r.pedido.linhas.length}</strong></div><div><small>Falhas de leitura</small><strong>${r.falhas.length}</strong></div></div><p class="cv-aviso">${esc(r.pedido.linhas.length)} trabalhador(es) no pedido. Não é autorização de resgate. Campos de pagamento, saldo, avos e validação permanecem pendentes até conferência.</p><p>${esc(cvFonteTxt(r.pedido.fonte))} · ${esc(r.pedido.contrato)} ${esc(r.pedido.empresa)}</p>${r.pedido.avisos.map(a=>`<p class="cv-aviso">${esc(a)}</p>`).join('')}<div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>CPF / identificação do pedido</th>${CVR_RUBRICAS.map(x=>`<th>${esc(x)}</th>`).join('')}<th>Total</th><th>Fontes candidatas por CPF</th></tr></thead><tbody>${r.pedido.linhas.map(l=>`<tr><td>${esc(cvFmtCpf(l.cpf))}<br>${esc(l.identificacao)}</td>${CVR_RUBRICAS.map((_,i)=>`<td>${esc(cvRs(l.valores?.[i]))}</td>`).join('')}<td>${esc(cvRs(l.total))}</td><td>${esc(r.fontes.filter(f=>f.cpfs.includes(l.cpf)).map(f=>f.tipo+' '+cvFonteTxt(f.fonte)).join('; ')||'Nenhuma associação por CPF — revisar documentos')}</td></tr>`).join('')}</tbody></table></div><p>${r.fontes.length} ocorrências documentais candidatas · ${r.trcts.length} TRCT(s) reconhecido(s) · ${r.falhas.length} falhas de leitura. Ocorrência de texto não substitui conferência de mérito.</p><h4>Conferência individual — pendências</h4><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Trabalhador</th><th>TRCTs associados</th><th>Pendências</th></tr></thead><tbody>${(r.matriz||[]).map(m=>`<tr><td>${esc(m.identificacao)}</td><td>${esc(m.trcts.map(cvFonteTxt).join('; ')||'Não identificado')}</td><td>${esc(m.pendencias.join(' ')||'Validação de mérito necessária')}</td></tr>`).join('')}</tbody></table></div>`;
        const contexto=document.createElement('div');const pe=r.periodo||{};const meses=(pe.competencias||[]).map(x=>x.slice(5)+'/'+x.slice(0,4)).join(', ');contexto.className='cv-aviso';contexto.innerHTML=`<strong>Rescisões · ${esc(meses||'competências a confirmar')}</strong><br>Prestação atestada/pedido: ${esc(pe.prestacaoInicio||'—')} a ${esc(pe.prestacaoFim||'—')}<br>Contratos: ${esc((pe.contratos||[]).map(x=>x.replace(/^(\d{4})\|(\d+)$/,'$2/$1')).join(', '))}<br>Custos: ${r.custosRescisao?.length||0} arquivo(s) com registros; ${r.matriz.filter(m=>m.custosPorPeriodo?.some(x=>!x.custo)).length} trabalhador(es) com vigência sem cobertura. Adicione as planilhas aplicáveis e reanalise.`;el.prepend(contexto);
        const bloco=document.createElement('details');
        bloco.innerHTML='<summary>Certidão — revisão documental ('+CVR_CERTIDAO.length+' verificações)</summary><p class="cv-ajuda">Marque Sim ou Não apenas após conferência e informe a fonte/fundamento para transferir o X ao modelo SGCV.</p><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Documento</th><th>Verificação</th><th>Resultado</th><th>Fonte ou fundamento</th></tr></thead><tbody>'+
            CVR_CERTIDAO.map(([grupo,item],i)=>`<tr><td>${esc(grupo)}</td><td>${esc(item)}</td><td><select aria-label="Resultado da verificação ${i+1}" data-item="${i}" data-campo="estado">${['Pendente','Sim','Não','Não se aplica'].map(x=>`<option${x===(r.revisaoCertidao?.[i]?.estado||'Pendente')?' selected':''}>${x}</option>`).join('')}</select></td><td><input aria-label="Fonte da verificação ${i+1}" data-item="${i}" data-campo="fonte" value="${esc(r.revisaoCertidao?.[i]?.fonte||'')}"></td></tr>`).join('')+'</tbody></table></div>';
        bloco.addEventListener('input', e=>{
            const {item,campo}=e.target.dataset;
            if(item===undefined||!['estado','fonte'].includes(campo))return;
            r.revisaoCertidao||={};r.revisaoCertidao[item]||={};
            r.revisaoCertidao[item][campo]=e.target.value;
        });
        el.appendChild(bloco);
    }
    async function cvRExportarModelo(arquivo,r){
        if(!arquivo||!r||CV.ocupado||CV.invalidacao)return;
        try {
            const bytes=await arquivo.arrayBuffer(),saida=await cvRModeloOficial(r,bytes);
            if(CV.rescisao!==r||CV.invalidacao||CV.ocupado)throw new Error('A conferência mudou durante a exportação. Refaça a análise.');
            baixarBlob(saida,'Rascunho_Rescisao_'+proadNoArquivo(r.proad)+'.xlsm');
            cvMensagem('Rascunho SGCV gerado. O modelo A VALIDAR calcula com células vazias; totais NÃO representam decisão final enquanto houver pendências. Confira fórmulas, custos, encargos e saldos.');
        }catch(e){cvMensagem('Modelo oficial: '+e.message);}
    }
    async function cvRExecutar(preparar=false){if(CV.ocupado||ESTADO.coletandoUm||ESTADO.lote?.rodando)return;if(CV.eventoAtivo!=='rescisao'){cvMensagem('Identifique o pedido de rescisão antes de iniciar.');return;}
        const ciclo=CV.ciclo||0;CV.parar=false;cvOcupado(true,'Rescisão: preparando documentos…');const soltar=cvSegurarAba();
        try{await cvCarregarProad();cvValidarCiclo(ciclo);
            if(preparar||CV.resSelecaoContexto!==CV.contexto){cvInvalidar();cvRAtivarSelecao();cvMensagem('Seleção de rescisão preparada. Marque/desmarque as fontes e clique em Analisar rescisão.');cvFinalizarProgresso('aguardando');return;}
            cvInvalidar();const ativos=CV.documentos.filter(d=>d.incluir&&cvClasse(d)!=='ignorar');if(!ativos.length)throw new Error('Selecione as fontes da rescisão primeiro.');
            await cvLerPendentes();cvValidarCiclo(ciclo);
            const candidatos=ativos.filter(d=>!d.erro&&d.lido&&!['saida_sgcv','demonstrativo','sigec'].includes(cvPapelPeloNome(d).papel)&&cvClasse(d)!=='referencia').map(d=>({d,p:cvRPedidoExcel(d)||cvRPedidoPdf(d)})).filter(x=>x.p);
            const doProad=candidatos.filter(x=>!x.d.local).sort((a,b)=>Number(b.d.doc.numero)-Number(a.d.doc.numero));
            const locais=candidatos.filter(x=>x.d.local);let escolha=doProad[0]||locais[0];
            if(locais.length>1&&!doProad.length)throw new Error('Mais de uma solicitação local: mantenha selecionada apenas a versão vigente.');
            const pedidosNome=ativos.filter(d=>cvClasse(d)!=='referencia'&&cvRNomePedido(d)).sort((a,b)=>Number(b.doc.numero)-Number(a.doc.numero));
            if(pedidosNome.length&&(!doProad.length||Number(doProad[0].d.doc.numero)<Number(pedidosNome[0].doc.numero)))throw new Error('A solicitação mais recente selecionada não foi interpretada. Confira o documento ou selecione explicitamente a versão válida.');
            if(!escolha)throw new Error('Não foi reconhecida solicitação de rescisão nos documentos selecionados. Inclua a planilha de solicitação da empresa.');
            if(candidatos.length>1)escolha.p.avisos.push('Mais de uma solicitação selecionada; priorizada a mais recente do PROAD. Para usar o Excel local, selecione-o como entrada e desmarque os pedidos PDF. Confira a versão.');
            const e=cvREvidencias(ativos,escolha.p);CV.rescisao={proad:CV.contexto,versao:VERSAO,pedido:escolha.p,...e};CV.invalidacao=null;cvRRender(CV.rescisao);cvMensagem('Rescisão: extração e mapeamento concluídos. Revise os campos da memória Excel.');cvFinalizarProgresso('concluido');
        }catch(e){if(ciclo===(CV.ciclo||0)){cvMensagem('Rescisão: '+e.message);cvFinalizarProgresso(e instanceof ErroInterrompido?'interrompido':'erro');}}
        finally{soltar();cvOcupado(false);cvDesenharDocs();}}
    // Perfil do modelo SGCV v1/2026 (A VALIDAR): altera somente as entradas vazias
    // da Solicitação de Resgate. As demais partes OOXML, inclusive o VBA, são copiadas.
    async function cvRModeloOficial(r, bytes) {
        if (await cvHash(bytes) !== 'd29ffbc658ed72fc25ebd23ea043d26ff4918a31429fc5b0ecd6ac7618e33789')
            throw new Error('Selecione o modelo original de Análise Resgate CV — Rescisão v1 2026 (A VALIDAR).');
        if (r.pedido.linhas.length > 300) throw new Error('O modelo dispõe de 300 linhas.');
        const arquivo = XLSX.CFB.read(new Uint8Array(bytes),{type:'array'});
        const entradas = new Map(), datas = v => {
            const ms=cvRData(v);
            return ms===null ? null : (ms-Date.UTC(1899,11,30))/86400000;
        };
        const cadastro=XLSX.read(bytes,{type:'array',sheets:['Lista']}).Sheets.Lista;
        const chave=cvChaveContrato(r.pedido.contrato);
        const contratos=chave ? linhasDaAba(cadastro).map(row=>row[0]).filter(v=>cvChaveContrato(v)===chave) : [];
        if(contratos.length===1) entradas.set('E4',contratos[0]);
        for(const [i,l] of r.pedido.linhas.entries()) {
            const m=l.dadosModelo || cvRDadosModelo(l), v=l.valores || [];
            const moeda=j=>Number.isInteger(v[j]) ? v[j]/100 : null;
            const linha=[l.cpf,m.nome,m.posto,m.localidade,...Array.from({length:4},(_,j)=>datas(l.datas?.[j])),
                datas(m.aquisitivoInicio),datas(m.aquisitivoFim),m.diasVencidas,moeda(0),datas(m.proporcionalInicio),
                m.avosPedido,moeda(1),moeda(2),moeda(3),moeda(4)];
            linha.forEach((valor,j)=>{if(valor!==null && valor!==undefined && valor!=='')entradas.set(String.fromCharCode(66+j)+(12+i),valor);});
        }
        const certidao=new Map(),analise=new Map(),check=new Map(),folhaModelo=new Map(),remuneracao=new Map();
        certidao.set('C1',r.pedido.empresa||'');certidao.set('C4',r.pedido.contrato||'');certidao.set('C6',r.proad||'');certidao.set('C7','Rescisão');const cnpjs=cvUnique((r.atestes||[]).map(a=>a.cnpj).filter(Boolean));if(cnpjs.length===1)certidao.set('C2',cnpjs[0]);
        for(const [i,l] of r.pedido.linhas.entries()){const m=r.matriz?.find(x=>x.cpf===l.cpf);if(!m)continue;const n=12+i;const q=m.declarado||{};const tr=(r.trcts||[]).filter(t=>t.associado&&t.cpf===l.cpf);if(m.pagamentosCompativeis?.length===1&&tr.length&&tr.every(t=>t.fecha===true)&&!(m.conflitos||[]).length&&!(m.identidadeDivergente)){for(const [col,k] of [['S','feriasVencidas'],['X','feriasProporcionais'],['AA','terco'],['AF','decimo']])if(Number.isInteger(q[k])&&q[k]>=0){if((k==='decimo'&&(q.decimoExercicio!==0||q.decimoAviso!==0))||(k==='feriasProporcionais'&&q.feriasAviso!==0))continue;folhaModelo.set(col+n,q[k]/100);}}analise.set('BN'+n,'PENDENTE DE CONFERÊNCIA — '+(m.pendencias||[]).join(' ').slice(0,1800));
            // Checklist oficial: descrição rastreável, jamais X/OK automático por mera presença.
            for(const [col,tipo] of [['F','Aviso prévio'],['G','TRCT'],['H','Comprovante bancário (candidato)'],['I','FGTS — detalhe emitido']]){const f=m.checklist?.find(x=>x.tipo===tipo);const fontes=tipo==='TRCT'?m.trcts:f?.fontes;check.set(col+n,fontes?.length?'Pendente — localizado: '+fontes.map(cvFonteTxt).join('; ').slice(0,500):'Pendente — não identificado');}
        }
        // O modelo fornecido contém seis valores de exemplo que não pertencem ao PROAD.
        // Limpeza limitada a essas entradas do template com SHA-256 verificado, sem mexer em fórmulas.
        const exemplos=new Set(['BB13','BM13','BN13','V14','BM14','BG16']);
        for(const [i,rev] of Object.entries(r.revisaoCertidao||{})){
            const n=Number(i);if(!Number.isInteger(n)||n<0||n>=CVR_CERTIDAO.length)continue;
            const linha=21+n,fonte=String(rev.fonte||'').trim();
            if(fonte&&['Sim','Não'].includes(rev.estado))certidao.set((rev.estado==='Sim'?'D':'E')+linha,'X');
            if(fonte||rev.estado==='Não se aplica')certidao.set('F'+linha,(rev.estado==='Não se aplica'?'Não se aplica — ':'')+fonte);
        }
        const partes=[], dec=new TextDecoder();
        for (const [i,path] of arquivo.FullPaths.entries()) {
            const nome=path.replace(/^Root Entry\//,''), membro=arquivo.FileIndex[i];
            if(membro.type!==2 || nome==='\x01Sh33tJ5')continue;
            let dados=membro.content;
            if(nome==='xl/worksheets/sheet6.xml'){
                dados=dec.decode(dados).replace(/<c r="([A-Z]+\d+)"([^>]*?)\/>/g,(original,ref,attrs)=>{
                    if(!entradas.has(ref))return original;
                    const valor=entradas.get(ref);entradas.delete(ref);
                    return typeof valor==='number' ? `<c r="${ref}"${attrs}><v>${valor}</v></c>`
                        : `<c r="${ref}"${attrs} t="inlineStr"><is><t>${esc(valor)}</t></is></c>`;
                });
            }
            if(nome==='xl/worksheets/sheet9.xml'){
                dados=dec.decode(dados).replace(/<c r="([A-Z]+\d+)"([^>]*?)(?<!\/)>([\s\S]*?)<\/c>/g,(original,ref,attrs,miolo)=>exemplos.has(ref)&&!/<f(?:\s|>)/.test(miolo)?`<c r="${ref}"${attrs.replace(/\s+t="[^"]*"/g,'')}/>`:original);
                dados=dados.replace(/<c r="([A-Z]+\d+)"([^>]*?)\/>/g,(original,ref,attrs)=>{if(!analise.has(ref))return original;const valor=analise.get(ref);analise.delete(ref);return `<c r="${ref}"${attrs} t="inlineStr"><is><t>${esc(valor)}</t></is></c>`;});
            }
            if(nome==='xl/worksheets/sheet8.xml'&&folhaModelo.size){dados=dec.decode(dados).replace(/<c r="([A-Z]+\d+)"([^>]*?)\/>/g,(original,ref,attrs)=>{if(!folhaModelo.has(ref))return original;const valor=folhaModelo.get(ref);folhaModelo.delete(ref);return `<c r="${ref}"${attrs}><v>${valor}</v></c>`;});}
            if(nome==='xl/worksheets/sheet10.xml'&&check.size){dados=dec.decode(dados).replace(/<c r="([A-Z]+\d+)"([^>]*?)\/>/g,(original,ref,attrs)=>{if(!check.has(ref))return original;const valor=check.get(ref);check.delete(ref);return `<c r="${ref}"${attrs} t="inlineStr"><is><t>${esc(valor)}</t></is></c>`;});}
            if(nome==='xl/worksheets/sheet11.xml'&&certidao.size){
                dados=dec.decode(dados).replace(/<c r="([A-Z]+\d+)"([^>]*?)\/>/g,(original,ref,attrs)=>{
                    if(!certidao.has(ref))return original;
                    const valor=certidao.get(ref);certidao.delete(ref);
                    return `<c r="${ref}"${attrs} t="inlineStr"><is><t>${esc(valor)}</t></is></c>`;
                });
            }
            if(nome==='xl/workbook.xml')dados=dec.decode(dados).replace('<calcPr calcId="191029"/>','<calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>');
            partes.push({nome,dados});
        }
        if(entradas.size||certidao.size||analise.size||check.size||folhaModelo.size) throw new Error('Há uma célula de destino preenchida ou sem correspondência no modelo.');
        return montarZip(partes);
    }

    const CVR_CERTIDAO = [
    [
        "Aviso Prévio",
        "O aviso indica a contratada como empregadora."
    ],
    [
        "Aviso Prévio",
        "Foi apresentado o aviso assinado por todos os terceirizados que constam do Requerimento."
    ],
    [
        "Aviso Prévio",
        "Foi observada a antecedência mínima prevista na Lei 12.506/2011 (30 dias aos empregados que com a partir de 1 ano de serviço na mesma empresa, acrescentando-se 3 dias por ano de serviço até o máximo de 60 dias)."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "Foram apresentados os termos de rescisão para todos os terceirizados que constam do Requerimento."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "O Termo indica a contratada como empregadora."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "O salário base considerado está correto, de acordo com o posto de trabalho ocupado e o valor da CCT vigente da categoria. (Não liberar valor divergente)\nObs.: Para os municípios em que não houve pedido de repactuação, confirmar se houve o registro da respectiva CCT para conferir o valor do salário considerado pela empresa e corresponde ao último pago ao terceirizado."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "Os adicionais considerados estão corretos, de acordo com o posto de trabalho ocupado, valores previstos na CCT vigente da categoria e na planilha de custos do contrato.\nObs.: Em caso de pagamento por média, deve ser apresentado demonstrativo do cálculo."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "O valor pago pela empresa é igual ou maior ao valor solicitado no pedido de resgate."
    ],
    [
        "Termo de Rescisão do Contrato de Trabalho",
        "O período do cálculo efetuado pela empresa corresponde ao mesmo período  trabalhado pelo terceirizado no TRT."
    ],
    [
        "Termo de Homologação/Quitação do Contrato de Trabalho",
        "Foi apresentado o termo assinado por todos os terceirizados que constam do Requerimento."
    ],
    [
        "Termo de Homologação/Quitação do Contrato de Trabalho",
        "Foi apresentado o termo homologado pelo sindicato, no caso de contratos encerrados com duração superior a 1 ano (quando previsto na CCT vigente da categoria)."
    ],
    [
        "Comprovante Bancário de Pagamento",
        "Há identificação da contratada no documento."
    ],
    [
        "Comprovante Bancário de Pagamento",
        "Todos os terceirizados do Requerimento constam no documento."
    ],
    [
        "Comprovante Bancário de Pagamento",
        "O valor líquido pago confere com o valor do TRCT."
    ],
    [
        "Comprovante Bancário de Pagamento",
        "Foi observada a data-limite de pagamento prevista em legislação (até 10 dias após a data de afastamento)."
    ],
    [
        "Comprovante Bancário de Pagamento",
        "A transação bancária consta como efetivada/liberada/realizada. Nunca como agendada/programada."
    ],
    [
        "Comprovantes de Encargos - INSS",
        "O DARF, bem como os relatórios DCTFWeb da(s) competência(s) da rescisão foi(ram) apresentado(s)."
    ],
    [
        "Comprovantes de Encargos - INSS",
        "O DARF foi pago. Conferir se o valor do Recibo da Entrega da Declaração de Débitos e Créditos Tributários Federais Previdenciários é o mesmo  do comprovante de pagamento do DARF (Com autenticação bancária);"
    ],
    [
        "Comprovantes de Encargos - INSS",
        "Todos os terceirizados que constam do Requerimento estão no relatório S-5001, competência da rescisão."
    ],
    [
        "Comprovantes de Encargos - INSS",
        "No relatório S-5001, há indicação de recolhimento de INSS e a base de cálculo constante do relatório é igual à soma dos valores tributáveis constantes do TRCT."
    ],
    [
        "Comprovantes de Encargos - FGTS",
        "Foram apresentadas as Guias GFD com respectivos comprovantes de recolhimento FGTS ref. ao mês da rescisão."
    ],
    [
        "Comprovantes de Encargos - FGTS",
        "Foram apresentados os detalhamentos da(s) guia(s) GFD, com todos os terceirizados do pedido. Obs: o título da guia deve ser \"Detalhe da Guia Emitida\", nunca \"Detalhe da Guia a Ser Emitida\""
    ],
    [
        "Comprovantes de Encargos - FGTS",
        "A base de cálculo constante do detalhamento da guia é igual à soma dos valores tributáveis constantes do TRCT."
    ]
];
    async function cvRExcel(r){
        const wb=new ExcelJS.Workbook(),resumo=wb.addWorksheet('Demonstrativo de rescisão'),s=wb.addWorksheet('Solicitação - extração'),a=wb.addWorksheet('Análise preliminar'),f=wb.addWorksheet('Fontes candidatas'),p=wb.addWorksheet('Pendências');
        const reais=v=>Number.isInteger(v)?v/100:null;const tr=wb.addWorksheet('TRCT - extração'),mat=wb.addWorksheet('Conferência individual'),ck=wb.addWorksheet('Checklist documental'),modelo=wb.addWorksheet('Dados para modelo');
        const cert=wb.addWorksheet('Certidão'),cr=wb.addWorksheet('Custos e ateste'),fr=wb.addWorksheet('Folha rescisória'),pr=wb.addWorksheet('Pagamentos candidatos'),folhas=[resumo,s,a,f,p,tr,mat,ck,modelo,cert,cr,fr,pr];
        for(const folha of folhas) folha.getCell('A3').value=' ';
        wb.creator='Robô Conta Vinculada — SGCV';
        s.addRow(['CPF','Identificação (texto original)','Início TRT','Fim TRT','Admissão','Afastamento',...CVR_RUBRICAS,'Total informado','Fonte','Texto bruto']);
        const cab=['CPF','Identificação','Remuneração conferida','Avos férias vencidas TRT','Dias vencidas indenizados','Avos férias proporcionais TRT','Avos 13º TRT','Taxa encargos confirmada'];
        for(const rub of CVR_RUBRICAS)for(const col of ['Solicitado','Devido','Pago','Retido','Decisão documental (OK/INDEFERIR)','Limite'])cab.push(rub+' — '+col);
        cab.push('Total solicitado','Total liberável (preliminar)','Indeferido após revisão','Observação / fundamentos');a.addRow(cab);
        const letra=n=>{let z='';while(n){n--;z=String.fromCharCode(65+n%26)+z;n=Math.floor(n/26);}return z;};
        for(const [i,l] of r.pedido.linhas.entries()){
            const row=i+5;s.addRow([cvFmtCpf(l.cpf),l.identificacao,...Array.from({length:4},(_,j)=>l.datas?.[j]??''),...CVR_RUBRICAS.map((_,j)=>reais(l.valores?.[j])),reais(l.total),cvFonteTxt(l.fonte),l.texto||'']);
            for(let k=3;k<=6;k++)if(typeof s.getCell(row,k).value==='number')s.getCell(row,k).numFmt='dd/mm/yyyy';
            const ar=a.addRow([cvFmtCpf(l.cpf),l.identificacao,null,null,null,null,null,null]);
            for(let j=0;j<6;j++){
                const c=9+j*6,L=letra(c),D=letra(c+1),P=letra(c+2),R=letra(c+3),V=letra(c+4);ar.getCell(c).value=reais(l.valores?.[j]);
                const due=[`IF(COUNT(C${row}:E${row})=3,ROUND(C${row}/12*D${row}/30*E${row},2),"")`,`IF(COUNT(C${row},F${row})=2,ROUND(C${row}/12*F${row},2),"")`,`IF(COUNT(J${row},P${row})=2,ROUND((J${row}+P${row})/3,2),"")`,`IF(COUNT(C${row},G${row})=2,ROUND(C${row}/12*G${row},2),"")`,null,`IF(COUNT(N${row},T${row},Z${row},AF${row},H${row})=5,ROUND(SUM(N${row},T${row},Z${row},AF${row})*H${row},2),"")`][j];
                if(due)ar.getCell(c+1).value={formula:due};
                ar.getCell(c+4).dataValidation={type:'list',allowBlank:true,formulae:['"OK,INDEFERIR"']};
                ar.getCell(c+5).value={formula:`IF(OR(NOT(ISNUMBER(${L}${row})),${L}${row}<0),"",IF(${L}${row}=0,0,IF(${V}${row}="INDEFERIR",IF(LEN(TRIM(AV${row}))>0,0,""),IF(AND(${V}${row}="OK",COUNT(${D}${row}:${R}${row})=3,MIN(${D}${row}:${R}${row})>=0),MIN(${L}${row}:${R}${row}),""))))`};
                for(const k of [0,1,2,3,5])ar.getCell(c+k).numFmt='#,##0.00';
            }
            ar.getCell(3).dataValidation={type:'decimal',operator:'greaterThanOrEqual',allowBlank:true,formulae:[0],showErrorMessage:true};
            for(const c of [4,6,7])ar.getCell(c).dataValidation={type:'whole',operator:'between',allowBlank:true,formulae:[0,12],showErrorMessage:true};
            ar.getCell(5).dataValidation={type:'whole',operator:'between',allowBlank:true,formulae:[0,30],showErrorMessage:true};
            ar.getCell(8).dataValidation={type:'decimal',operator:'between',allowBlank:true,formulae:[0,1],showErrorMessage:true};ar.getCell(8).numFmt='0.00%';ar.getCell(45).value=reais(l.total);
            ar.getCell(46).value={formula:`IF(AND(COUNT(N${row},T${row},Z${row},AF${row},AL${row},AR${row})=6,ISNUMBER(AS${row}),COUNT(I${row},O${row},U${row},AA${row},AG${row},AM${row})=6,ABS(SUM(I${row},O${row},U${row},AA${row},AG${row},AM${row})-AS${row})<0.005),SUM(N${row},T${row},Z${row},AF${row},AL${row},AR${row}),"")`};
            ar.getCell(47).value={formula:`IF(COUNT(AS${row}:AT${row})=2,AS${row}-AT${row},"")`};
            for(const c of [3,45,46,47])ar.getCell(c).numFmt='#,##0.00';
        }
        modelo.addRow(['Ordem','CPF (texto)','Terceirizado','Posto de trabalho','Localidade','Data inicial TRT3','Data final TRT3','Admissão','Afastamento','Período aquisitivo vencidas - início','Período aquisitivo vencidas - término','Dias vencidas (pedido)','Férias vencidas solicitadas','Período aquisitivo proporcionais - início','Avos proporcionais (pedido)','Férias proporcionais solicitadas','Terço solicitado','13º solicitado','Multa FGTS solicitada','Encargos solicitados','Total solicitado','Avos 13º sugeridos pelo período TRT (não conferidos)','Fonte','Método de identificação','Texto original / alertas']);
        for(const [i,l] of r.pedido.linhas.entries()){const m=l.dadosModelo||cvRDadosModelo(l),v=l.valores||[],a=l.datas||[];const data=x=>typeof x==='number'?x:cvRData(x)!==null?new Date(cvRData(x)):x||null;const rw=modelo.addRow([i+1,l.cpf,m.nome,m.posto,m.localidade,...Array.from({length:4},(_,j)=>data(a[j])),data(m.aquisitivoInicio),data(m.aquisitivoFim),m.diasVencidas,reais(v[0]),data(m.proporcionalInicio),m.avosPedido,...[v[1],v[2],v[3],v[4],v[5],l.total].map(reais),m.avosSugeridos.map(x=>x.ano+': '+x.avos+'/12').join('; '),cvFonteTxt(l.fonte),m.metodo,[l.identificacao,...(l.avisosDatas||[])].join(' | ')]);for(const c of [6,7,8,9,10,11,14])rw.getCell(c).numFmt='dd/mm/yyyy';for(const c of [13,16,17,18,19,20,21])rw.getCell(c).numFmt='#,##0.00';}
        tr.addRow(['CPF lido','Nome no TRCT','Associação exata por CPF','Fonte','Remuneração mês anterior','Admissão','Aviso prévio','Afastamento','Férias vencidas','Férias proporcionais','Terço','13º proporcional','13º exercício','13º aviso','Férias aviso','Bruto','Deduções','Líquido','Bruto - deduções = líquido','Estado']);
        for(const x of r.trcts)tr.addRow([x.cpf?cvFmtCpf(x.cpf):'',x.nome,x.associado?'Sim':'Não — conferir identidade',cvFonteTxt(x.fonte),reais(x.remuneracaoMesAnterior),x.admissao,x.aviso,x.afastamento,...[x.feriasVencidas,x.feriasProporcionais,x.terco,x.decimo,x.decimoExercicio,x.decimoAviso,x.feriasAviso,x.bruto,x.deducoes,x.liquido].map(reais),x.fecha===null?'Não aferido':x.fecha?'Sim':'Não','Valor declarado no TRCT, não pagamento comprovado']);
        mat.addRow(['CPF','Identificação','Total solicitado','TRCTs (fontes)','Férias vencidas declaradas','Férias proporcionais declaradas','Terço declarado','13º proporcional declarado','13º exercício declarado','13º aviso declarado','Férias aviso declaradas','Bruto declarado','Deduções declaradas','Líquido declarado','Remuneração mês anterior declarada','Admissão','Aviso','Afastamento','Pendências','Estado']);
        ck.addRow(['CPF','Identificação','Documento','Estado','Fontes por CPF','Fontes sem CPF do pedido','Validação manual']);
        for(const m of r.matriz||[]){const x=m.declarado;mat.addRow([cvFmtCpf(m.cpf),m.identificacao,reais(m.solicitado),m.trcts.map(cvFonteTxt).join('; '),...[x.feriasVencidas,x.feriasProporcionais,x.terco,x.decimo,x.decimoExercicio,x.decimoAviso,x.feriasAviso,x.bruto,x.deducoes,x.liquido,x.remuneracaoMesAnterior].map(reais),x.admissao,x.aviso,x.afastamento,m.pendencias.join(' '),m.estado]);for(const c of m.checklist)ck.addRow([cvFmtCpf(m.cpf),m.identificacao,c.tipo,c.estado,c.fontes.map(cvFonteTxt).join('; '),c.coletivas.map(cvFonteTxt).join('; '),'']);}
        for(let c=5;c<=15;c++)mat.getColumn(c).numFmt='#,##0.00';mat.getColumn(3).numFmt='#,##0.00';
        f.addRow(['Tipo de documento','CPFs localizados na página','Fonte','Estado']);for(const x of r.fontes)f.addRow([x.tipo,x.cpfs.map(cvFmtCpf).join(', '),cvFonteTxt(x.fonte),x.estado]);
        p.addRows([['Tipo','Descrição'],['Escopo','Memória auxiliar; não substitui a planilha oficial SGCV nem comprova resgate.'],['PROAD',r.proad],['Fonte pedido',cvFonteTxt(r.pedido.fonte)],['Taxa informada (a confirmar)',r.pedido.taxa??'Não localizada'],['Cálculo','Preencha remuneração, avos/dias, pago, saldo retido e decisões por rubrica após conferir fontes.'],['Regra','Limite = menor entre solicitado, devido, pago e retido, apenas após validação; indeferir exige fundamento na coluna Observação. Encargos dependem das verbas liberáveis e taxa confirmada.'],['Dados para modelo','Aba auxiliar para transferência revisada à Solicitação de Resgate do modelo oficial. Valores são solicitados, não pagamento confirmado. Avos sugeridos pela sobreposição do período TRT com os meses civis; verificar ateste, afastamentos, períodos e metodologia aplicável. Não altera o XLSM original.'],['Não automatizado','Assinaturas, quitação, saldo por contrato/rubrica, avos e vigência CCT não são comprovados pelo simples reconhecimento de texto.'],...r.pedido.avisos.map(x=>['Pedido',x]),...r.falhas.map(x=>['Leitura',`Doc. ${x.doc} pág. ${x.pagina||'—'}: ${x.erro}`])]);
        for(const leitura of r.leiturasOcr||[]) {
            const resumo=leitura.erro || ('OCRAD · '+leitura.filtro+' · '+leitura.cpfsCoincidentes.length+' CPF(s) coincidente(s), '+leitura.valoresCoincidentes.length+' valor(es) coincidente(s) na página. Confira a associação por rubrica.');
            p.addRow(['Segunda leitura — '+cvFonteTxt(leitura.fonte),resumo]);
        }
        cr.addRow(['CPF','Contrato','Início','Fim','Posto atestado','Município','Salário-base (custos)','Remuneração (custos)','Vigência','Situação','Fonte']);
        for(const m of r.matriz)for(const x of m.custosPorPeriodo||[]){const at=m.atestes?.find(a=>cvChaveContrato(a.contrato)===cvChaveContrato(x.contrato)&&a.inicio<=x.inicio&&a.fim>=x.fim);cr.addRow([cvFmtCpf(m.cpf),x.contrato,x.inicio,x.fim,at?.posto||'',at?.localidade||'',reais(x.custo?.base),reais(x.custo?.total),x.custo?.vigencia?.texto||'',x.estado,cvFonteTxt(x.custo?.fonte||at?.fonte)]);}
        fr.addRow(['CPF','Competência','Admissão','Afastamento','Salário-base folha','Rubrica','Código','Referência','Valor declarado na folha','Bruto folha','Deduções folha','Líquido folha','Base INSS folha','Base FGTS folha','Fonte','Observação']);
        for(const x of r.folhasRescisao||[])for(const k of x.linhas)fr.addRow([cvFmtCpf(x.cpf),x.competencia,x.admissao,x.afastamento,reais(x.salarioBase),k.descricao,k.codigo,k.referencia,reais(k.valor),reais(x.bruto),reais(x.deducoes),reais(x.liquido),reais(x.baseInss),reais(x.baseFgts),cvFonteTxt(x.fonte),x.observacao]);
        pr.addRow(['CPF','Nome no comprovante','Data','Valor','Status bancário lido','Vínculo','Fonte','Conferência']);
        for(const x of r.pagamentosRescisao||[])pr.addRow([cvFmtCpf(x.cpf),x.nomeBancarioOriginal||x.nome,x.data,reais(x.valor),x.efetivado?'Efetivado segundo fonte':'Pendente',x.vinculo,cvFonteTxt(x.fonte),'Candidato: conferir pagador, identidade, valor e eventuais complementos']);
        cert.addRow(['Grupo documental','Verificação do modelo','Resultado da revisão','Documento / página / fundamento']);
        for (const [i,criterio] of CVR_CERTIDAO.entries()) {
            const revisao = r.revisaoCertidao?.[i];
            const linha = cert.addRow([...criterio,revisao?.estado || 'Pendente',revisao?.fonte || '']);
            linha.getCell(3).dataValidation={type:'list',allowBlank:false,formulae:['"Pendente,Sim,Não,Não se aplica"'],showErrorMessage:true};
        }
        resumo.addRow(['CPF','Terceirizado','Pedido',...CVR_RUBRICAS.map(x=>'Limite — '+x),'Liberável após revisão','Indeferido após revisão']);
        for(const [i,l] of r.pedido.linhas.entries()) {
            const linha = i+5;
            const espelho = col => {
                const ref = `'Análise preliminar'!${col}${linha}`;
                return {formula:`IF(ISNUMBER(${ref}),${ref},"")`};
            };
            resumo.addRow([cvFmtCpf(l.cpf),l.dadosModelo?.nome || l.identificacao,...['AS','N','T','Z','AF','AL','AR','AT','AU'].map(espelho)]);
        }
        if(r.pedido.linhas.length){
            const inicio=5, fim=4+r.pedido.linhas.length;
            resumo.addRow(['','TOTAL',...Array.from({length:9},(_,i)=>{
                const c=letra(i+3),faixa=c+inicio+':'+c+fim;
                return {formula:`IF(COUNT(${faixa})=${r.pedido.linhas.length},ROUND(SUM(${faixa}),2),"")`};
            })]);
        }
        for(const w of folhas) {
            const colunas=w.columnCount;
            w.mergeCells(1,1,1,colunas); w.mergeCells(2,1,2,colunas);
            w.getCell('A1').value=w.name+' — Rescisão';
            w.getCell('A1').font={name:'Arial',size:14,bold:true,color:{argb:'FF00695C'}};
            w.getRow(1).height=26;
            w.getCell('A2').value=[r.proad,r.pedido.empresa,r.pedido.contrato,(r.periodo?.competencias||[]).join(', '),'v'+VERSAO].filter(Boolean).join(' · ');
            w.getCell('A2').font={name:'Arial',size:10,color:{argb:'FF546E7A'}};
            w.getRow(2).height=24;
            w.getRow(4).eachCell(c=>{
                c.font={name:'Arial',size:10,bold:true,color:{argb:'FFFFFFFF'}};
                c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF00695C'}};
                c.alignment={wrapText:true,vertical:'middle',horizontal:'center'};
            });
            w.getRow(4).height=52;
            w.views=[{state:'frozen',ySplit:4,xSplit:[resumo,a,s,mat,ck].includes(w)?2:0}];
            w.autoFilter={from:{row:4,column:1},to:{row:Math.max(w.rowCount-(w===resumo?1:0),4),column:colunas}};
            w.pageSetup={orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:colunas>16?2:1,fitToHeight:0,printTitlesRow:'1:4'};
            w.columns.forEach((col,i)=>col.width=i===1?52:22);
            w.eachRow((row,n)=>{if(n<5)return;row.eachCell(cell=>{
                cell.alignment={wrapText:true,vertical:'top'};
                cell.font={name:'Arial',size:10};
                if(n%2===0)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF3F7F6'}};
            });});
        }
        cert.getColumn(1).width=38;cert.getColumn(2).width=94;cert.getColumn(4).width=58;
        for(let i=5;i<=cert.rowCount;i++)cert.getRow(i).height=48;
        for(let i=3;i<=11;i++)resumo.getColumn(i).numFmt='#,##0.00;[Red](#,##0.00);0.00';
        s.getColumn(15).width=80;p.getColumn(2).width=110;f.getColumn(3).width=45;f.getColumn(4).width=70;mat.getColumn(4).width=45;mat.getColumn(19).width=80;ck.getColumn(4).width=48;ck.getColumn(5).width=50;ck.getColumn(6).width=50;modelo.getColumn(3).width=48;modelo.getColumn(4).width=35;modelo.getColumn(25).width=80;
        for(let c=7;c<=13;c++)s.getColumn(c).numFmt='#,##0.00';
        wb.calcProperties.fullCalcOnLoad=true;const bytes=await wb.xlsx.writeBuffer();baixarBlob(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`Memoria_Rescisao_PROAD_${proadNoArquivo(r.proad)}_v${VERSAO.replace(/\./g,'_')}.xlsx`);
    }

    async function cvLerSelecaoDocumental() {
        if(CV.ocupado||ESTADO.coletandoUm||ESTADO.lote?.rodando)return;
        const ciclo=CV.ciclo||0;CV.parar=false;cvOcupado(true,'Preparando leitura documental…');
        const soltarAba=cvSegurarAba();
        try {
            const p=proadDaPagina();
            if(p&&CV.contexto&&CV.contexto!==p.numero)throw new Error('Abra o painel no PROAD correto antes de ler os documentos.');
            const ativos=CV.documentos.filter(d=>d.incluir&&cvClasse(d)!=='ignorar');
            if(!ativos.length)throw new Error('Marque ao menos um documento na lista.');
            await cvLerPendentes();cvValidarCiclo(ciclo);
            const falhas=ativos.filter(d=>!d.lido||d.erro||d.paginas.some(pg=>pg.erro)).length;
            cvLog('leitura_documental_manual',{documentos:ativos.map(d=>d.id),falhas});
            cvFinalizarProgresso('concluido');
            cvMensagem(`Leitura documental: ${ativos.length-falhas}/${ativos.length} sem erro de leitura. Não foi realizado cálculo de liberação. Consulte os documentos e o diagnóstico.`);
        }catch(e){if(ciclo===(CV.ciclo||0)){cvFinalizarProgresso(e instanceof ErroInterrompido?'interrompido':'erro');cvMensagem('Leitura documental: '+e.message);}}
        finally{soltarAba();cvOcupado(false);cvDesenharDocs();}
    }
    async function conferir13Este() { return cvConferir(true); }
    async function cvAdicionarArquivos(arquivos) {
        if (CV.ocupado || ESTADO.coletandoUm || ESTADO.lote?.rodando) return;
        const ciclo=CV.ciclo||0;
        const p = proadDaPagina();
        if (p && CV.contexto && p.numero !== CV.contexto) { CV.documentos = []; cvInvalidar(); CV.contexto = p.numero;CV.selecao=null;CV.previa=null;$('#cv-ano').value='';$('#cv-parcela').value=''; }
        CV.contexto ||= p?.numero || 'local';
        CV.parar = false; cvOcupado(true, 'Preparando documentos locais…');
        let incluidos=0,falhas=0,atual=null;const novos=[];
        try {
            const validos=[...arquivos].filter(file=>/\.(pdf|xlsx|xlsm|xls)$/i.test(file.name));
            for (const [indice,file] of validos.entries()) {
                if (CV.parar) throw new ErroInterrompido();
                if (!/\.(pdf|xlsx|xlsm|xls)$/i.test(file.name)) continue;
                const d = cvCriarDoc({ numero: 'arquivo', descricao: file.webkitRelativePath || file.name, cadastro: '', data: '' }, true); d.file = file;
                atual=d;
                d.etapaLeitura='Abrindo o arquivo…';CV.documentos.push(d);cvDesenharDocs();await ceder();
                await cvGarantirBytes(d);
                cvValidarCiclo(ciclo);
                const anterior=CV.documentos.find(x=>x!==d&&d.hash&&x.hash===d.hash&&x.lido&&!x.erro&&!x.memoriaCustos);
                if(anterior){(anterior.copiasLocais||=[]).push(d.doc.descricao);CV.documentos.splice(CV.documentos.indexOf(d),1);cvMensagem('Este arquivo já está incluído.');continue;}
                await cvLerDoc(d,(texto,info)=>cvProgresso(texto,{percentual:100*(indice+Math.min(1,Math.max(0,info?.fracao||0)))/validos.length}));
                cvValidarCiclo(ciclo);
                cvProgresso(`Arquivo ${indice+1}/${validos.length} lido`,{percentual:100*(indice+1)/validos.length});
                if(d.erro){falhas++;d.incluir=false;d.selecaoManual=true;cvLog('arquivo_local_nao_lido',{arquivo:d.doc.descricao,erro:d.erro});cvDesenharDocs();continue;}
                // Deduplicação por conteúdo mantém o documento do PROAD e registra o nome local como alternativa.
                const lembrado=CV.documentos.find(x=>x!==d&&x.memoriaCustos&&(x.doc.descricao===d.doc.descricao||d.hash&&x.hash===d.hash));if(lembrado)CV.documentos.splice(CV.documentos.indexOf(lembrado),1);
                CV.custosIgnorados=(CV.custosIgnorados||[]).filter(n=>n!==d.doc.descricao);
                const igual = CV.documentos.find(x=>x!==d && d.hash && x.hash===d.hash);
                if (igual) { (igual.copiasLocais ||= []).push(d.doc.descricao); CV.documentos.splice(CV.documentos.indexOf(d),1); }
                else {incluidos++;novos.push(d);}
                cvDesenharDocs();
            }
            if(incluidos){cvInvalidar();cvMensagem(`${incluidos} arquivo(s) lido(s)${falhas?`; ${falhas} com falha`:''}. Confira os documentos e clique em Reanalisar.`);}
            else if(falhas)cvMensagem('A leitura dos arquivos locais falhou. Veja o erro junto ao arquivo. Os documentos anteriores permanecem disponíveis.');
            $('#cv-documentos').open = true;
            cvFinalizarProgresso(falhas?'erro':'concluido');
        } catch(e) { if(ciclo===(CV.ciclo||0)){cvFinalizarProgresso(e instanceof ErroInterrompido?'interrompido':'erro');if(atual&&!atual.lido){atual.erro=e.message;atual.incluir=false;atual.selecaoManual=true;}cvLog('arquivos_locais',e.message); cvMensagem(e.message);} }
        finally { cvOcupado(false); cvDesenharDocs(); }
        if(ciclo!==(CV.ciclo||0))return;
        if(incluidos&&(CV.resultado||CV.rescisao))cvInvalidar('Os documentos foram atualizados. Reanalise a conferência.');
        if(CV.eventoAtivo==='13'&&incluidos&&!falhas&&!CV.parar&&CV.selecao?.pedidoId&&novos.every(d=>cvPapelDe(d)==='custos'))await cvConferir(false);
    }
    function cvEscolherLocais(pasta = false) {
        const doc=cvDocumentoPainel(),i = doc.createElement('input'); i.type='file'; i.multiple=true; i.accept='.pdf,.xlsx,.xlsm,.xls';
        if(pasta) i.setAttribute('webkitdirectory','');
        i.addEventListener('change',()=>{const fs=[...i.files];i.remove();cvAdicionarArquivos(fs);},{once:true});
        i.addEventListener('cancel',()=>i.remove(),{once:true});i.hidden=true;doc.body.appendChild(i);i.click();
    }
    // O resumo em frases simples: o mesmo texto vai para o painel e para a aba Resumo do Excel.
    // v0.7.6: quantas pendências há por causa (leitura, documento, divergência, revisão) e em quantos trabalhadores.
    function cvContarCausas(r) {
        const c = { leitura: [0, new Set()], documento: [0, new Set()], divergencia: [0, new Set()], revisao: [0, new Set()] };
        for (const l of r.linhas || []) for (const p of cvPendenciasLinha(l,r)) { const k=p.causa; c[k][0]++; c[k][1].add(l.cpf); }
        const gerais={leitura:0,documento:0,divergencia:0,revisao:0};
        for(const p of r.pendenciasGerais||[]){const k=p.causa&&CV_CAUSAS[p.causa]?p.causa:cvCausaPendencia(p.obs);c[k][0]++;gerais[k]++;}
        return Object.fromEntries(Object.entries(c).map(([k, [n, s]]) => [k, { pendencias: n, trabalhadores: s.size, gerais:gerais[k] }]));
    }
    function cvFraseCausas(r) {
        const c = cvContarCausas(r), alcance=k=>[c[k].trabalhadores?`${c[k].trabalhadores} trabalhador${c[k].trabalhadores===1?'':'es'}`:'',c[k].gerais?`${c[k].gerais} em documentos/guias`:''].filter(Boolean).join('; '),
            q = (k, rot) => c[k].pendencias ? `${c[k].pendencias} de ${rot} (${alcance(k)})` : '';
        const partes = [q('documento', 'documento'), q('divergencia', 'divergência'), q('revisao', 'revisão de quem analisa')].filter(Boolean);
        const semProva = (r.checklist || []).filter(x => x.status === 'PENDENTE' && /Ficou sem prova nos documentos lidos/.test(x.obs || '')).map(x => x.id);
        const extra = semProva.length ? ` Itens do checklist ainda sem prova nos documentos lidos: ${semProva.join(', ')}; veja a observação de cada um.` : '';
        return (c.leitura.pendencias ? `Pendências por falta de leitura: ${c.leitura.pendencias} (${alcance('leitura')}).` : 'Nenhuma pendência de leitura identificada automaticamente nesta execução.')
            + (partes.length ? ` Demais pendências: ${partes.join('; ')}.` : '') + extra;
    }
    function cvFrasesResumo(r,revisoes=CV.revisoes) {
        if (r.erro) return ['A conferência não pôde ser concluída: ' + r.erro];
        const ck = cvChecklistEfetivo(r,revisoes), pend = ck.filter(c => c.status === 'PENDENTE').length, nao = ck.filter(c => c.status === 'NAO').length;
        const L = r.linhas, n = x => x === 1 ? '1 trabalhador' : `${x} trabalhadores`;
        const semProposta = L.filter(l => l.total == null), indeferidos = L.filter(l => l.total != null && l.lib13 === 0);
        const pelaFolha = L.filter(l => l.lib13 > 0 && /valor pago/.test(l.motivo || '')), peloSaldo = L.filter(l => l.lib13 > 0 && /saldo retido/.test(l.motivo || ''));
        const semSaldo = L.filter(l => l.semSaldo && l.total != null);
        const ano = r.contexto.ano, ref = r.contexto.parcela === '1ª parcela' ? `30/11/${ano}` : `20/12/${ano}`;
        const f = [cvSituacaoResultado(r,revisoes)+'.', `Exercício do pedido: 13º salário de ${ano} (${r.contexto.conjunto ? '1ª e 2ª parcelas no mesmo pedido, conferidas como integral' : r.contexto.parcela}), conforme a solicitação${r.pedido?.fonte?.numero && r.pedido.fonte.numero !== 'arquivo' ? ` (doc. ${r.pedido.fonte.numero})` : ''}.`,
            `A empresa pediu R$ ${cvRs(r.totais.solicitado)} para ${n(L.length)}.`];
        // De onde veio o saldo e se a planilha de custos/CCT serviu para o período.
        if (r.fonteSaldo?.length) f.push(`Saldo retido lido do Relatório de Liberação Analítico do SIGEC (${r.fonteSaldo.map(x => `doc. ${x.numero}${x.emitido ? `, emitido em ${x.emitido}` : ''}`).join('; ')}).`);
        else f.push('Não há relatório de saldo do SIGEC nos documentos; o saldo retido não pôde ser conferido.');
        const custos = r.custos || [], aplicaveis = custos.filter(c => c.aplicavelNaReferencia);
        if (!custos.length) f.push(`Planilha de custos/CCT não foi enviada: o confronto salarial com a CCT não foi feito (a planilha que vale é a vigente em ${ref}).`);
        else if (!aplicaveis.length) f.push(`Planilha de custos/CCT: nenhuma das enviadas vale em ${ref} (${custos.map(c => `${(c.fonte?.arquivo || 'planilha').replace(/\.xls[xm]?$/i, '')}${c.vigenciaInicio ? ': ' + String(c.vigenciaInicio).split('-').reverse().join('/') + (c.vigenciaFim ? ' a ' + String(c.vigenciaFim).split('-').reverse().join('/') : ' em diante') : ': vigência não identificada'}`).join('; ')}). Por isso o confronto salarial com a CCT não foi feito; envie a planilha vigente em ${ref}.`);
        else { const c30 = (r.checklist || []).find(c => c.id === 'C30'); f.push(`Planilha de custos/CCT aplicada: ${aplicaveis.map(c => (c.fonte?.arquivo || 'planilha').replace(/\.xls[xm]?$/i, '')).join('; ')}, vigente em ${ref}. Confronto salarial: ${c30 ? c30.obs.split('.')[0].toLowerCase() : 'ver aba CCT e avos'}.`); }
        for (const c of custos.filter(c => !c.aplicavelNaReferencia && c.motivo && c.compativel)) f.push(`${(c.fonte?.arquivo || 'Planilha').replace(/\.xls[xm]?$/i, '')} não foi aplicada. ${c.motivo}`);
        if (r.totais.calculado != null) f.push(`Pelos documentos, a proposta é liberar R$ ${cvRs(r.totais.calculado)} (13º R$ ${cvRs(r.totais.lib13)} e encargos R$ ${cvRs(r.totais.encargos)}).`);
        else f.push(`A proposta total ainda não fecha porque ${n(semProposta.length)} ficaram sem proposta.`);
        const causas = [];
        if (pelaFolha.length) causas.push(`${n(pelaFolha.length)} com pedido maior que o valor pago na folha`);
        if (peloSaldo.length) causas.push(`${n(peloSaldo.length)} limitados pelo saldo retido`);
        const pelosEncargos=L.filter(l=>l.encargos!=null&&l.solEnc!=null&&l.encargos<l.solEnc&&l.lib13>0);
        if(pelosEncargos.length)causas.push(`${n(pelosEncargos.length)} com encargos limitados pela base calculada ou pelo saldo; veja a memória individual`);
        if (indeferidos.length) causas.push(`${n(indeferidos.length)} com proposta de indeferimento (pagamento ou FGTS não comprovado)`);
        if (causas.length) f.push(`A diferença vem de: ${causas.join('; ')}.`);
        if (semProposta.length) f.push(`${semProposta.length === 1 ? 'Um trabalhador ficou' : n(semProposta.length) + ' ficaram'} sem proposta porque falta documento ou a leitura não fechou.`);
        if (semSaldo.length) f.push(`Em ${n(semSaldo.length)}, o saldo retido não pôde ser conferido nos documentos; confira antes de liberar.`);
        f.push('Pendente de documento/leitura significa que o robô ainda não conseguiu comprovar; divergente significa que os valores extraídos ficaram diferentes e precisam de revisão das fontes. Veja a contagem por etapa e a causa de cada pendência.');
        f.push(cvFraseCausas(r));
        f.push(nao || pend ? `No checklist, ${pend} item(ns) ainda dependem de conferência e ${nao} apontam divergência.` : ck.some(c=>c.origem==='manual') ? 'Checklist concluído com revisões manuais registradas.' : 'Todos os itens do checklist foram confirmados pelos documentos.');
        return f;
    }
    function cvResumoHTML(r) {
        if(r.erro) return `<div class="cv-resultado erro"><b>A conferência não pôde ser concluída.</b><br>${esc(r.erro)}</div>`;
        const ck=cvChecklistEfetivo(r), pend=ck.filter(c=>c.status==='PENDENTE').length, nao=ck.filter(c=>c.status==='NAO').length;
        const L=r.linhas, n=x=>x===1?'1 trabalhador':`${x} trabalhadores`;
        const semProposta=L.filter(l=>l.total==null), indeferidos=L.filter(l=>l.total!=null&&l.lib13===0);
        const pelaFolha=L.filter(l=>l.lib13>0&&/valor pago/.test(l.motivo||'')), peloSaldo=L.filter(l=>l.lib13>0&&/saldo retido/.test(l.motivo||''));
        const semSaldo=L.filter(l=>l.semSaldo&&l.total!=null);
        const escopo=r.contexto.conjunto?'1ª e 2ª parcelas no mesmo pedido (conferido como integral)':r.contexto.parcela;
        const frases=[`A empresa pediu <b>R$ ${cvRs(r.totais.solicitado)}</b> para ${n(L.length)}.`];
        if(r.totais.calculado!=null)frases.push(`Pelos documentos, a proposta é liberar <b>R$ ${cvRs(r.totais.calculado)}</b> (13º R$ ${cvRs(r.totais.lib13)} e encargos R$ ${cvRs(r.totais.encargos)}).`);
        else frases.push(`A proposta total ainda não fecha porque ${n(semProposta.length)} ficaram sem proposta.`);
        const causas=[];
        if(pelaFolha.length)causas.push(`${n(pelaFolha.length)} com pedido maior que o valor pago na folha`);
        if(peloSaldo.length)causas.push(`${n(peloSaldo.length)} limitados pelo saldo retido`);
        if(indeferidos.length)causas.push(`${n(indeferidos.length)} com proposta de indeferimento (pagamento ou FGTS não comprovado)`);
        if(causas.length)frases.push(`A diferença vem de: ${causas.join('; ')}.`);
        if(semProposta.length)frases.push(`${semProposta.length===1?'Um trabalhador ficou':n(semProposta.length)+' ficaram'} sem proposta porque falta documento ou a leitura não fechou; veja em “Valores por trabalhador”.`);
        if(semSaldo.length)frases.push(`Em ${n(semSaldo.length)}, o saldo retido não pôde ser conferido nos documentos; confira antes de liberar.`);
        frases.push(nao||pend?`No checklist, ${pend} item(ns) ainda dependem de conferência e ${nao} apontam divergência.`:ck.some(c=>c.origem==='manual')?'Checklist concluído com revisões manuais registradas.':'Todos os itens do checklist foram confirmados pelos documentos.');
        const g=r.gabarito;
        return `<div class="cv-aviso"><b>Resultado — PROAD ${esc(r.contexto.proad)}, 13º de ${esc(r.contexto.ano)} · ${esc(escopo)}</b><br>${frases.join(' ')}<br><b>${esc(cvSituacaoResultado(r))}.</b><br><small>${esc(cvFraseCausas(r))} A conclusão do processo depende da revisão de quem o analisa.</small></div>
          <div class="cv-resumo-grid"><div><small>Pedido</small><strong>R$ ${cvRs(r.totais.solicitado)}</strong></div><div><small>Proposta para liberar</small><strong>${r.totais.calculado==null?'Ainda incompleta':'R$ '+cvRs(r.totais.calculado)}</strong></div><div><small>Diferença do pedido</small><strong>R$ ${cvRs(r.totais.indeferido)}</strong></div></div>
          ${g?`<p class="cv-ajuda"><b>Comparação com a SGCV</b> (feita só depois do cálculo, sem influenciar os valores): ${g.iguais} iguais, ${g.divergentes??r.linhas.filter(l=>l.confere===false).length} divergentes e ${g.semCalculo??r.linhas.filter(l=>l.gabarito&&l.total==null).length} sem cálculo concluído, de ${g.comparados} trabalhadores no Demonstrativo ${esc(g.numero||'')}${g.iguais13!=null&&g.iguais13!==g.iguais?`; o 13º confere em ${g.iguais13}`:''}. Total da SGCV: R$ ${cvRs(g.total)}.</p>`:''}
          ${r.informacoes?.length?`<p class="cv-ajuda">${r.informacoes.map(esc).join('<br>')}</p>`:''}
          ${r.avisos.length?`<details open><summary>Pontos de atenção (${r.avisos.length})</summary><ul>${r.avisos.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}`;
    }
    function cvHTMLChecklist(r) {
        return `<p class="cv-ajuda">Checklist baseado na aba Certidão. Alterações manuais ficam registradas ao lado da sugestão original e não mudam os valores calculados.</p>
          <div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Item do modelo</th><th>Verificação</th><th>Resultado</th><th>Observação</th></tr></thead><tbody>${cvChecklistEfetivo(r).map(c=>`<tr><td>${c.id}<small>${esc(c.grupo)}</small></td><td>${esc(c.texto)}</td>
          <td><select data-cv-check="${c.id}" data-cv-check-campo="status">${Object.entries(CV_NOMES_STATUS).map(([k,v])=>`<option value="${k}" ${k===c.status?'selected':''}>${v}</option>`).join('')}</select><small>Robô: ${CV_NOMES_STATUS[r.checklist.find(x=>x.id===c.id).status]}${c.origem==='manual'?' · revisado':''}</small></td>
          <td><textarea aria-label="Observação ${c.id}" data-cv-check="${c.id}" data-cv-check-campo="obs">${esc(c.obs)}</textarea></td></tr>`).join('')}</tbody></table></div>`;
    }
    function cvHTMLTrabalhadores(r) {
        const m=v=>`<td class="cv-dinheiro">${cvRs(v)}</td>`;
        return `<div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Trabalhador</th><th>Pedido 13º</th><th>Pago (rubricas)</th><th>Saldo 13º</th><th>13º calculado</th><th>Encargos</th><th>Total calculado</th><th>Observações</th></tr></thead><tbody>${r.linhas.map(l=>`<tr><td>${esc(l.nome)}<small>${cvFmtCpf(l.cpf)}</small></td>${[l.sol13,l.pago,l.saldo13,l.lib13,l.encargos,l.total].map(m).join('')}<td>${esc(l.motivo)}${cvPendenciasLinha(l,r).map(p=>`<small class="cv-pend"><span class="cv-causa cv-causa-${p.causa}">${CV_CAUSAS[p.causa]}</span> ${esc(p.obs)}${p.fonte?' · '+esc(p.fonte):''}</small>`).join('')}${l.diferencaSgcv?`<small><b>Diferença para a SGCV:</b> ${esc(l.diferencaSgcv)}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function cvHTMLMatrizBase(m) {
        if(!m.aplicavel)return '<p class="cv-ajuda">INSS anual do 13º: não se aplica à conferência da primeira parcela. A apuração anual é conferida na segunda parcela/integral.</p>';
        const moeda=v=>v==null?'—':cvRs(v),fg=m.tributo==='fgts',documento=fg?'FGTS Digital':'S-5001',tributo=fg?'FGTS':'INSS';
        const valor=(v,destaque=false)=>`<td class="cv-dinheiro ${destaque&&v?'cv-inc-deduz':''}">${moeda(v)}</td>`;
        return `<p class="cv-ajuda">Primeiro, o confronto da folha com ${documento}. Após o espaço, a memória usa as rubricas identificadas nesta análise. Positivo soma, negativo deduz e zero não integra a base. “—” indica rubrica ausente ou dado não disponível.</p>
          <div class="cv-tabela-box cv-matriz-box"><table class="cv-tabela cv-matriz"><thead>
          <tr class="cv-grupo-base"><th colspan="8">Conferência da folha × ${documento}</th><th colspan="2" class="cv-espaco" aria-hidden="true"></th><th colspan="${m.colunas.length+4}">Composição da base de cálculo — ${tributo}</th></tr>
          <tr><th class="cv-identidade">Terceirizado</th><th>Base da folha</th><th>Base ${documento}</th><th>Dif. bases</th><th>${tributo} na folha</th><th>${tributo} no ${documento}</th><th>Dif. valores</th><th>Resultado</th>
          <th class="cv-espaco" aria-hidden="true"></th><th class="cv-espaco" aria-hidden="true"></th>
          ${m.colunas.map(c=>`<th>${esc(c.codigo)}<small>${esc(c.descricao)}</small></th>`).join('')}<th>Base recomposta</th><th>Dif. composição − folha</th><th>Dif. composição − ${documento}</th><th>Incidência das rubricas</th></tr></thead><tbody>${m.linhas.map(l=>`<tr>
          <td class="cv-identidade">${esc(l.nome)}<small>${cvFmtCpf(l.cpf)}</small><small>${esc(l.fonteFolha)} · ${esc(l.fonteExterna)}</small></td>
          ${valor(l.baseFolha)}${valor(l.externa)}${valor(l.difBases,true)}${valor(l.valorFolha)}${valor(l.valorExterno)}${valor(l.difValor,true)}<td>${esc(l.situacao)}</td>
          <td class="cv-espaco" aria-hidden="true"></td><td class="cv-espaco" aria-hidden="true"></td>
          ${l.celulas.map(c=>`<td class="cv-dinheiro ${c.pendente?'cv-inc-revisar':c.valor<0?'cv-inc-deduz':c.valor===0?'cv-inc-zero':''}">${c.presente?c.valor==null?'Não definido':moeda(c.valor):'—'}<small>${c.presente?esc(c.tratamento)+' · folha '+moeda(c.valorFolha):'Não consta'}${c.pendente?' · revisar natureza':''}</small></td>`).join('')}
          <td class="cv-dinheiro"><b>${moeda(l.total)}</b></td>${valor(l.difFolha,true)}${valor(l.difExterna,true)}<td>${esc(l.revisao)}<small>${esc(l.pendentes.join('; '))}</small></td></tr>`).join('')}</tbody></table></div>`;
    }
    function cvHTMLCriteriosBases(composicao) {
        return `<p class="cv-aviso">${esc(composicao.validacaoLegal)}</p><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Rubrica</th><th>FGTS</th><th>INSS</th><th>Revisão da incidência</th><th>Critério e fundamento</th></tr></thead><tbody>${composicao.criterios.map(c=>`<tr><td><b>${esc(c.codigo)}</b> · ${esc(c.descricao)}</td><td>${esc(c.fgts)}</td><td>${esc(c.inss)}</td><td class="${c.pendente?'cv-inc-revisar':''}">${esc(c.situacao)}<small>${esc(c.origem)}</small></td><td>${esc(c.criterio)}<small>${c.fontes.map(f=>`<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.titulo)}</a>`).join(' · ')}</small><small>${esc(c.fonte)}</small></td></tr>`).join('')}</tbody></table></div>`;
    }
    function cvHTMLBases(r) {
        return r.linhas.map(l=>`<details class="cv-detalhe-pessoa"><summary>${esc(l.nome)} · ${l.folha?.basesConferem?'rubricas fecham':'revisar leitura/bases'}</summary>
          <p class="cv-fonte">Pedido: ${esc(cvFonteTxt(l.fonte))}. Folha: ${esc(cvFonteTxt(l.folha?.fonte))}.</p>
          <div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Informação</th><th>Rubricas</th><th>Folha</th><th>Documento externo</th></tr></thead><tbody>
          <tr><td>Base FGTS</td><td>${cvRs(l.folha?.baseFgtsCalculada)}</td><td>${cvRs(l.folha?.baseFgts)}</td><td>${cvRs(l.fgts?.base)} (GFD)</td></tr>
          <tr><td>Depósito FGTS</td><td>Valor destacado</td><td>${cvRs(l.folha?.fgts)}</td><td>${cvRs(l.fgts?.fgts)} (GFD)</td></tr>
          <tr><td>Base INSS</td><td>${cvRs(l.folha?.baseInssCalculada)}</td><td>${cvRs(l.folha?.baseInss)}</td><td>${cvRs(l.esocial?.base)} (S-5001)</td></tr>
          <tr><td>INSS descontado</td><td>${cvRs(l.folha?.inss)}</td><td>${cvRs(l.folha?.inss)}</td><td>${cvRs(l.esocial?.inss)} (S-5001)</td></tr>
          <tr><td>Líquido</td><td>${cvRs(l.folha?.liquidoCalculado)}</td><td>${cvRs(l.folha?.liquido)}</td><td>${cvRs(l.pagamento?.valor)} (pagamento)</td></tr>
          <tr><td>Saldo rubrica encargos</td><td colspan="3">${cvRs(l.saldoEnc)}</td></tr></tbody></table></div>
          <div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Rubrica</th><th>Valor na folha</th><th>Entra no FGTS</th><th>Entra no INSS anual</th><th>Tratamento e revisão</th></tr></thead><tbody>${(l.folha?.rubricas||[]).map(x=>{const c=cvCriterioIncidencia(x,r.contexto);return `<tr><td>${esc(x.codigo)} · ${esc(x.descricao)}</td><td>${cvRs(x.valor)}</td><td>${x.regra?cvRs(x.valor*x.regra.fgts):'Não definido'}<small>${cvOperacaoBase(x.regra?.fgts)}</small></td><td>${r.contexto.parcela==='1ª parcela'?'N/A nesta etapa':x.regra?cvRs(x.valor*x.regra.inss):'Não definido'}<small>${cvOperacaoBase(x.regra?.inss)}</small></td><td class="${c.pendente?'cv-inc-revisar':''}">${esc(c.situacao)}<small>${esc(c.criterio)}</small><small>${esc(cvFonteTxt(x.fonte))}</small></td></tr>`;}).join('')}</tbody></table></div>
          <p class="cv-ajuda">CCT: ${l.custo?`${esc(l.custo.cct||'registro não lido')}, ${esc(l.custo.posto)}, ${esc(l.custo.municipio)}; remuneração R$ ${cvRs(l.custo.total)}; ${esc(cvFonteTxt(l.custo.fonte))}. Confirmar vigência.`:'Custo do posto não identificado para o contrato.'} Avos no período informado: ${l.avos??'não calculados'}. 13º de referência: R$ ${cvRs(l.esperado)}.</p>
          ${(l.folha?.normalizacoes||[]).map(t=>`<p class="cv-ajuda">${esc(t)}</p>`).join('')}
          ${l.pagamento?.revisaoOcr?`<p class="cv-ajuda">Pagamento: R$ ${cvRs(l.pagamento.valorAntesRevisaoOcr)} na extração anterior; R$ ${cvRs(l.pagamento.valor)} após a releitura. ${esc(l.pagamento.revisaoOcr)}</p>`:''}
          <p class="cv-fonte">S-5001: ${esc(cvFonteTxt(l.esocial?.fonte))}${l.esocial?.fonteBase?' / base: '+esc(cvFonteTxt(l.esocial.fonteBase)):''}. ${esc(l.esocial?.vinculoBase||'')}</p>
          </details>`).join('');
    }
    function cvHTMLCct(r) {
        const vinculados=r.linhas.filter(l=>l.custo).length,pisos=r.linhas.filter(l=>l.baseCctOk===false).length,avos=r.linhas.filter(l=>l.exameCct?.avosOk===false).length,adicionais=r.linhas.filter(l=>l.exameCct?.adicionaisARevisar).length;
        return `<p class="cv-aviso"><b>${vinculados}/${r.linhas.length} custos associados</b> · ${pisos} salário(s) abaixo do piso · ${avos} diferença(s) de avos · ${adicionais} adicional(is) abaixo da referência, para conferir médias. As referências de CCT não alteram automaticamente a proposta de liberação.</p>
            <div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Trabalhador</th><th>Piso CCT</th><th>Salário folha</th><th>Confronto piso</th><th>Avos TRT3</th><th>Avos folha</th><th>Confronto avos</th><th>Adicionais referência</th><th>Adicionais folha</th><th>Médias / natureza</th><th>Versão e vigência dos custos</th></tr></thead><tbody>${r.linhas.map(l=>`<tr><td>${esc(l.nome)}<small>${esc(l.postoLocal)}</small></td><td class="cv-dinheiro">${cvRs(l.custo?.base)}</td><td class="cv-dinheiro">${cvRs(l.folha?.salarioMes)}</td><td class="${l.baseCctOk===false?'cv-status-NAO':''}">${l.baseCctOk==null?'Não conferido':l.baseCctOk?'Igual ou superior':'Abaixo do piso'}</td><td>${l.avos??'—'}</td><td>${l.exameCct?.avosFolha??'—'}</td><td class="${l.exameCct?.avosOk===false?'cv-status-NAO':''}">${cvSit(l.exameCct?.avosOk)}${l.exameCct?.justificativaAvos?`<small>${l.exameCct.avosReferencia}/12 da empresa; ${esc(cvFonteTxt(l.exameCct.justificativaAvos.fonte))}</small>`:''}</td><td class="cv-dinheiro">${cvRs(l.exameCct?.adicionaisReferencia)}</td><td class="cv-dinheiro">${cvRs(l.exameCct?.adicionaisFolha)}</td><td>${l.exameCct?.adicionaisARevisar?'Pendente: abaixo da referência':'Conferir médias e instrumento'}</td><td>${esc(cvFonteTxt(l.custo?.fonte))}<small>${esc(l.custo?l.custo.vigenciaInicio+' a '+(l.custo.vigenciaFim||'em diante'):l.vinculoCustos?.motivo||'Não associado')}</small></td></tr>`).join('')}</tbody></table></div>`;
    }
    function cvHTMLPagamentos(r) {
        return `<p class="cv-ajuda">“Efetivado até” indica um limite comprovado pelo retorno com status de efetivação; a data exata pode não estar disponível. Retorno sem inconsistência e ordem de pagamento permanecem pendentes de confirmação da liquidação.</p><div class="cv-tabela-box"><table class="cv-tabela"><thead><tr><th>Trabalhador</th><th>Líquido folha</th><th>Banco</th><th>Confronto</th><th>Efetivação</th><th>Data exata</th><th>Efetivado até</th><th>Prazo</th><th>Associação e fonte</th></tr></thead><tbody>${r.linhas.map(l=>`<tr><td>${esc(l.nome)}<small>${esc(l.pagamento?.nomeBancarioOriginal||'')}</small></td><td class="cv-dinheiro">${cvRs(l.folha?.liquido)}</td><td class="cv-dinheiro">${cvRs(l.pagamento?.valor)}</td><td>${cvSit(l.liquidoOk)}</td><td>${cvSit(l.efetivadoOk)}</td><td>${esc(l.pagamento?.data||'—')}</td><td>${esc(l.pagamento?.dataMaximaComprovada||'—')}</td><td>${cvSit(l.prazoOk)}</td><td>${esc(l.pagamento?.vinculo||'Não associado')}<small>${esc(cvFonteTxt(l.pagamento?.fonte))}</small><small>${esc(l.pagamento?.observacao||'')}</small>${cvPendenciasLinha(l,r).filter(p=>/pagamento|efetivação e prazo/i.test(p.tema)).map(p=>`<small><b>${CV_CAUSAS[p.causa]}:</b> ${esc(p.obs)} ${esc(p.fonte)}</small>`).join('')}</td></tr>`).join('')}</tbody></table></div>`;
    }

    function cvRenderResultado() {
        if(!raiz||!CV.resultado)return;const r=CV.resultado,comp=r.erro?null:r.composicaoBases||cvComposicaoBases(r);
        $('#cv-res-13').innerHTML=cvResumoHTML(r)+(r.erro?'':cvHTMLEtapas(r)+`
          <details class="cv-modulo" id="cv-cct"><summary>CCT e avos — pisos, períodos e adicionais</summary>${cvHTMLCct(r)}</details><details class="cv-modulo" id="cv-pagamentos"><summary>Pagamentos — valores, efetivação e prazo</summary>${cvHTMLPagamentos(r)}</details><details class="cv-modulo" open><summary>Checklist da Certidão</summary>${cvHTMLChecklist(r)}</details>
          <details class="cv-modulo"><summary>Valores por trabalhador</summary>${cvHTMLTrabalhadores(r)}</details>
          <details class="cv-modulo" id="cv-bases-fgts" open><summary>FGTS — folha × FGTS Digital e memória da base</summary>${cvHTMLMatrizBase(comp.fgts)}</details>
          <details class="cv-modulo" id="cv-bases-inss" open><summary>INSS — folha × S-5001 e memória da base</summary>${cvHTMLMatrizBase(comp.inss)}${cvHTMLInssEmpresa(r)}</details>
          <details class="cv-modulo"><summary>Critérios de incidência — inclusões, exclusões e revisão</summary>${cvHTMLCriteriosBases(comp)}</details>
          <details class="cv-modulo"><summary>Bases e rubricas — memória individual</summary>${cvHTMLBases(r)}</details>
          ${r.dctf?`<details class="cv-modulo"><summary>DARF, DCTFWeb e PER/DCOMP</summary>${Object.entries(r.dctf.checklist).map(([k,c])=>`<p><b>${k} · ${c.sim||'Pendente'}</b><br>${esc(c.obs)}</p>`).join('')}</details>`:''}
          <p class="cv-rodape">A cópia é uma tabela com cabeçalhos e CPF para integração. Não escreve no Excel nem substitui fórmulas do modelo.</p>`);
    }
    function baixarMemoria13() {
        if(!CV.resultado||CV.resultado.erro)return;
        baixarBlob(new Blob([cvCsvResultado(CV.resultado)],{type:'text/csv;charset=utf-8'}),`Conferencia_13_PROAD_${proadNoArquivo(CV.contexto)}_v${VERSAO.replace(/\./g,'_')}_${carimbo()}.csv`);
    }
    async function cvCopiar(check = false) {
        const r=CV.resultado;if(!r||r.erro)return;
        const clean=v=>String(v??'').replace(/[\t\r\n]+/g,' ');
        const rows=check?[['Item Certidão','Situação','Observação'],...cvChecklistEfetivo(r).map(c=>[c.id,CV_NOMES_STATUS[c.status],c.obs])]:[
            ['CPF','Terceirizado','Posto e localidade','Ano do 13º','Parcela','13º solicitado','Encargos solicitados','13º pago (rubricas)','Saldo retido 13º','Saldo retido encargos','13º calculado','Encargos calculados','Total calculado','Valor líquido folha','Valor líquido pagamento','Base FGTS folha','Base FGTS Digital','Base INSS folha','Base INSS S-5001','Observações'],
            ...r.linhas.map(l=>[cvFmtCpf(l.cpf),l.nome,l.postoLocal,r.contexto.ano,r.contexto.parcela,
                ...[l.sol13,l.solEnc,l.pago,l.saldo13,l.saldoEnc,l.lib13,l.encargos,l.total,l.folha?.liquido,l.pagamento?.valor,l.folha?.baseFgts,l.fgts?.base,l.folha?.baseInss,l.esocial?.base].map(v=>v==null?'':cvRs(v)),[l.motivo,...l.pendencias].join(' ')])];
        const t=rows.map(row=>row.map(clean).join('\t')).join('\r\n');
        try {if(typeof GM_setClipboard==='function')GM_setClipboard(t,'text');else await navigator.clipboard.writeText(t);cvMensagem('Tabela copiada com os cabeçalhos.');}
        catch(e){cvMensagem('Não foi possível copiar: '+e.message+'. Use a memória CSV.');}
    }
    function cvValidarRegras(texto) {
        const regras=JSON.parse(texto);if(!Array.isArray(regras)||regras.length>200)throw new Error('Informe uma lista com até 200 regras.');
        for(const r of regras){
            if(!r.cnpj||cvDig(r.cnpj).length!==14)throw new Error('Cada regra precisa do CNPJ completo da empresa.');
            if(!r.codigo&&!r.descricao)throw new Error('Cada regra precisa de código ou descrição.');
            if(r.descricao){if(r.descricao.length>180)throw new Error('Descrição muito longa.');new RegExp(r.descricao,'i');}
            for(const k of ['parcela','fgts','inss','liquido'])if(![-1,0,1].includes(r[k]))throw new Error('Os fatores de cálculo precisam ser -1, 0 ou 1.');
            for(const k of ['fundamento','evidencia'])if(r[k]!=null&&(typeof r[k]!=='string'||r[k].length>1600))throw new Error('Fundamento e evidência devem ser textos de até 1600 caracteres.');
            if(r.revisada!=null&&typeof r.revisada!=='boolean')throw new Error('O campo revisada deve ser true ou false.');
        }return regras;
    }
    // Seleção manual prevalece sobre a sugestão automática. Nunca transforma
    // uma referência da SGCV em entrada do cálculo só por marcar o documento.
    function cvAplicarSelecaoManual(d,campo,valor) {
        d[campo]=valor;
        if(campo==='incluir'&&valor&&cvClasse(d)==='ignorar') {
            // O usuário pode escolher Entrada/Fonte explicitamente depois.
            d.classeManual='referencia';
        }
        if(campo==='classeManual'&&valor==='ignorar')d.incluir=false;
    }
    function cvInstalarUI() {
        try{CV.regras=cvValidarRegras(cvJSON(lerJson('cv_regras_rubricas_v1',[])));}catch(_){CV.regras=[];}
        $('#cv-regras').value=cvJSON(CV.regras);$('#cv-revisar-antes').checked=!!lerJson('cv_revisar_antes_v1',false);cvDescartarConferenciaPersistida();cvDesenharDocs();
        raiz.addEventListener('input',e=>{if(e.target.id==='cv-doc-busca'){CV.filtroDocs=e.target.value;cvDesenharDocs();}});
        raiz.addEventListener('change',e=>{
            const t=e.target;
            if(t.id==='cv-rescisao-modelo-arquivo'){const arquivo=t.files?.[0],r=CV.rescisao;t.value='';void cvRExportarModelo(arquivo,r);return;}
            if(t.id==='cv-evento-manual'){cvEscolherEvento(t.value);return;}
            if(t.id==='cv-revisar-antes')gravarJson('cv_revisar_antes_v1',t.checked);
            if(t.dataset.cvDoc){const d=CV.documentos.find(d=>d.id===t.dataset.cvDoc);if(!d||CV.ocupado)return;
                cvAplicarSelecaoManual(d,t.dataset.cvCampo,t.type==='checkbox'?t.checked:t.value);d.selecaoManual=true;d.motivoSelecao='Classificação/seleção definida pelo usuário'+(t.dataset.cvCampo==='incluir'&&t.checked&&d.classeManual==='referencia'?' · referência; ajuste a finalidade se for fonte de entrada':'');cvLog('classificacao_manual',{documento:d.id,campo:t.dataset.cvCampo,valor:d[t.dataset.cvCampo]});cvInvalidar('Classificação alterada. Reanalise os documentos.');cvDesenharDocs();}
            if(t.dataset.cvCheck&&CV.resultado){const id=t.dataset.cvCheck,original=CV.resultado.checklist.find(c=>c.id===id);if(!original)return;
                const anterior=CV.revisoes[id]||{status:original.status,obs:original.obs};CV.revisoes[id]={...anterior,[t.dataset.cvCheckCampo]:t.value,origem:'manual',alteradoEm:new Date().toISOString()};
                cvLog('revisao_checklist',{item:id,campo:t.dataset.cvCheckCampo,valor:t.value});cvGuardarUltimaConferencia();cvMensagem('Revisão registrada. Ela será incluída no Excel, no CSV e no diagnóstico.');}
            if(t.id==='cv-ano'||t.id==='cv-parcela'){CV.previa=null;cvInvalidar('Exercício/parcela alterados. Selecione novamente os documentos.');cvDesenharDocs();}
        });
        raiz.addEventListener('click',async e=>{
            const b=e.target.closest('[data-acao]');if(!b||b.disabled)return;
            try{
                switch(b.dataset.acao){
                    case'cv-locais':cvEscolherLocais();break;case'cv-pasta':cvEscolherLocais(true);break;
                    case'cv-confirmar-selecao':await cvConferir(false,false,false,true);break;
                    case'cv-ler-selecao':await cvLerSelecaoDocumental();break;
                    case'cv-rescisao-preparar':await cvRExecutar(true);break;
                    case'cv-rescisao-analisar':await cvRExecutar(false);break;
                    case'cv-rescisao-modelo':if(CV.rescisao&&!CV.ocupado&&!CV.invalidacao)$('#cv-rescisao-modelo-arquivo').click();break;
                    case'cv-rescisao-excel':if(CV.rescisao&&!CV.ocupado){b.disabled=true;try{await cvRExcel(CV.rescisao);}finally{b.disabled=false;}}break;
                    case'cv-rescisao-json':if(CV.rescisao&&!CV.ocupado)baixarBlob(new Blob([cvJSON(CV.rescisao)],{type:'application/json'}),`Diagnostico_Rescisao_${proadNoArquivo(CV.contexto)}.json`);break;case'cv-rescisao-zip':await cvDiagnostico();break;
                    case'cv-abrir-local':cvAbrirLocal(b.dataset.documento);break;
                    case'cv-remover-local':{const i=CV.documentos.findIndex(d=>d.id===b.dataset.documento&&d.local);if(i>=0&&!CV.ocupado){(CV.custosIgnorados||=[]).push(CV.documentos[i].doc.descricao);CV.documentos.splice(i,1);cvInvalidar('Arquivo removido. Reanalise os documentos.');cvDesenharDocs();}break;}
                    case'cv-abrir-aba':abrirPainel();break;
                    case'cv-ir':{const alvo=raiz.querySelector('#'+b.dataset.alvo);if(alvo){if(alvo.tagName==='DETAILS')alvo.open=true;alvo.scrollIntoView({behavior:'smooth',block:'start'});}if(b.dataset.alvo==='cv-res-13'&&!CV.resultado)cvMensagem('Selecione os documentos e confirme a conferência para visualizar os resultados.');if(b.dataset.alvo==='cv-res-rescisao'&&!CV.rescisao)cvMensagem('Clique em Analisar rescisão para visualizar os resultados.');break;}
                    case'cv-reanalisar':if(CV.eventoAtivo==='rescisao')await cvRExecutar(false);else if(CV.eventoAtivo==='13')await cvConferir(false);else await cvLerSelecaoDocumental();break;case'cv-atualizar':if(CV.eventoAtivo==='13')await cvConferir(true,true);else await cvIdentificarPedidoAbertura(true);break;case'cv-identificar-evento':await cvIdentificarPedidoAbertura(true);break;
                    case'cv-rever-ocr':await cvConferir(false,false,true);break;
                    case'cv-cancelar':CV.parar=true;CV.cancelarPlanilha?.();cvMensagem('Interrompendo a leitura…');break;
                    case'cv-diagnostico':await cvDiagnostico();break;
                    case'cv-pacote':await cvBaixarPacote();break;
                    case'cv-fechar-preview':cvFecharVisualizador();break;
                    case'cv-excel':{
                        b.disabled=true;cvMensagem('Preparando relatório Excel…');
                        try{const r=CV.resultado;if(!r||r.erro)break;const wb=await cvMemoriaExcel(r);const bytes=await wb.xlsx.writeBuffer();
                            baixarBlob(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`Conferencia_13_PROAD_${proadNoArquivo(CV.contexto)}_v${VERSAO.replace(/\./g,'_')}.xlsx`);cvMensagem('Relatório Excel gerado.');
                        }finally{b.disabled=false;}break;
                    }
                    case'cv-copiar':await cvCopiar();break;case'cv-copiar-check':await cvCopiar(true);break;
                    case'cv-salvar-regras':CV.regras=cvValidarRegras($('#cv-regras').value);gravarJson('cv_regras_rubricas_v1',CV.regras);cvLog('regras_atualizadas',CV.regras);cvInvalidar('Regras guardadas. Reanalise para aplicá-las.');break;
                    case'cv-nova':cvZerarConferencia('Conferência zerada. Clique em Conferir para iniciar uma nova análise.');break;
                }
            }catch(e){cvMensagem(e.message);console.warn(LOG,e);}
        });
    }


    /* =====================================================================================
     * 8. PAINEL (Shadow DOM: o CSS do PROAD não entra e o nosso não sai)
     * ===================================================================================== */
    const ESTADO = { coletandoUm: false, lote: null, proadPagina: null, conferindo: false, resultado13: null, sigecArquivo: null };
    let host = null, raiz = null, cvJanelaPainel = null;
    function cvDocumentoPainel(){try{if(cvJanelaPainel&&!cvJanelaPainel.closed)return cvJanelaPainel.document;}catch(_){}return document;}
    const CV_TELA_CSS = `
        .cv-plano{min-width:0;max-width:100%;display:grid;gap:10px}.cv-plano details>summary{cursor:pointer;padding:12px 0}.cv-visualizador{width:94vw;max-width:none;height:92vh;max-height:none;padding:0;border:1px solid #94bdb4;border-radius:10px;background:#f5f9f8;color:#1d2b28;font:15px/1.45 "Segoe UI",system-ui,sans-serif}.cv-visualizador::backdrop{background:#122e2899}.cv-visualizador header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px;background:#e5f1ed}.cv-visualizador header div{display:flex;gap:12px;align-items:center}.cv-preview-corpo{padding:16px;height:calc(100% - 90px);overflow:auto;box-sizing:border-box}.cv-preview-corpo iframe{border:0;width:100%;height:100%}.cv-previa-arquivo{max-height:calc(85vh - 160px)}

        .cv-painel{width:100vw!important;max-width:none!important;height:100vh;left:0;right:0;border:0;box-shadow:none;font-size:16px;opacity:1;transform:none}
        .cv-corpo{padding:24px;gap:20px;min-height:0;min-width:0;grid-template-columns:minmax(0,1fr)}.cv-bloco{grid-template-columns:minmax(0,1fr)}.cv-bloco,.cv-modulo,#cv-res-13,#cv-doc-lista{min-width:0;max-width:100%;box-sizing:border-box}.cv-tabela-box{width:100%;max-width:100%;box-sizing:border-box}.cv-topo{padding:16px 24px}.cv-marca{font-size:22px}.cv-topo-acoes{display:flex;align-items:center;gap:12px}.cv-topo-acoes .cv-btn{background:transparent;color:#fff;border-color:#b7dbd4}
        #cv-doc-lista .cv-tabela{table-layout:fixed;min-width:620px}#cv-doc-lista th:nth-child(1){width:6%}#cv-doc-lista th:nth-child(2){width:62%}#cv-doc-lista th:nth-child(3){width:32%}#cv-doc-lista td:nth-child(2){overflow-wrap:anywhere}#cv-doc-lista select{min-width:0;width:100%;max-width:100%}
        .cv-progresso-topo{display:flex;gap:16px;align-items:center;justify-content:space-between;font-size:14px;margin:6px 0}.cv-progresso-topo strong{color:var(--petroleo);font-size:19px}.cv-progresso-topo span{color:var(--suave)}#cv-prog-13{padding:12px 0}.cv-acoes-complementos .cv-btn{font-size:14px}
        .cv-doc-controles{display:flex;gap:18px;align-items:end;flex-wrap:wrap;margin:16px 0}.cv-busca-doc{display:grid;gap:5px;flex:1;min-width:230px;font-size:13px;color:var(--suave)}.cv-busca-doc input{font:inherit;padding:9px;border:1px solid var(--linha);border-radius:6px;background:#fff}.cv-fontes-resumo{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.cv-fontes-resumo span{font-size:12px;padding:5px 9px;background:#e8f2ef;border-radius:5px}.cv-grupo-doc h4{margin:18px 0 8px;font-size:15px;color:var(--petroleo)}.cv-grupo-doc h4 span{font-weight:400}.cv-tipo-doc{font-size:13px;font-weight:600}.cv-ajuste-doc{margin-top:8px;font-size:12px}.cv-ajuste-doc>summary{cursor:pointer;color:var(--suave)}.cv-classificacao-doc{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}.cv-classificacao-doc label{display:grid;gap:3px;flex:1;min-width:160px}.cv-classificacao-doc .cv-btn{font-size:12px}.cv-link-local{font:inherit;color:var(--petroleo);border:0;padding:0;background:none;cursor:pointer;text-decoration:underline;text-align:left;overflow-wrap:anywhere}
        .cv-matriz .cv-espaco{min-width:16px;width:16px;max-width:16px;border:0;background:var(--papel)}.cv-matriz .cv-grupo-base th{position:static;background:#d9ece6;padding:12px;font-size:15px}.cv-matriz .cv-grupo-base .cv-espaco{background:var(--papel)}

        .cv-navegacao{display:flex;gap:8px;padding:10px 24px;flex-wrap:wrap;border-bottom:1px solid #c9ded8;background:#fff}.cv-navegacao button{font-size:14px}.cv-aba-aviso{padding:6px 24px;font-size:12px;color:#466259;background:#e4f0ec}
        .cv-bloco h3{font-size:22px;margin:0}.cv-tabela{font-size:14px}.cv-tabela td,.cv-tabela th{padding:10px}.cv-tabela select{font-size:13px;max-width:250px}.cv-tabela textarea{font-size:14px}.cv-tabela small{font-size:12px;line-height:1.4}.cv-tabela-box{max-height:60vh}
        .cv-escopo{font-size:17px;font-weight:600;color:#0b6b5e;margin:8px 0}.cv-ajuste-contexto{font-size:13px;color:#52665f}.cv-ajuste-contexto summary{cursor:pointer}.cv-ajuste-contexto .cv-etapa{padding:12px 0}.cv-modulo{padding:18px}.cv-modulo>summary{font-size:17px;font-weight:600}.cv-resumo-grid strong{font-size:25px}.cv-matriz-box{max-height:62vh}
        @media(min-width:1600px){.cv-corpo{padding:28px 36px}}@media(max-width:700px){.cv-corpo{padding:12px}.cv-navegacao{padding:8px 12px}.cv-marca{font-size:18px}.cv-topo{padding:10px 12px}}
    `;

    const CSS = `
        :host { all: initial; }
        [hidden] { display: none !important; }
        .cv-painel {
            --tinta: #1d2b28; --petroleo: #0b6b5e; --petroleo-escuro: #08564c; --turquesa: #19b39b;
            --papel: #f5f9f8; --linha: #d3e3df; --suave: #5b6f6a; --ok: #12715b; --aviso: #9a5b07; --erro: #b42318;
            position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); z-index: 2147483000;
            display: flex; flex-direction: column; background: var(--papel); color: var(--tinta);
            border-left: 1px solid var(--linha); box-shadow: -18px 0 40px rgba(16, 52, 46, .18);
            font: 14px/1.45 "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
            transform: translateX(16px); opacity: 0; transition: transform .18s ease, opacity .18s ease;
        }
        .cv-painel.cv-aberto { transform: none; opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .cv-painel, .cv-barra > i { transition: none; } }
        .cv-topo { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--petroleo); color: #fff; }
        .cv-marca { font-weight: 600; font-size: 15px; }
        .cv-versao { font-weight: 400; font-size: 12px; opacity: .8; margin-left: 8px; }
        .cv-fechar { width: 32px; height: 32px; border: 0; border-radius: 6px; background: transparent; color: #fff; font-size: 18px; cursor: pointer; }
        .cv-fechar:hover { background: rgba(255, 255, 255, .15); }
        .cv-corpo { flex: 1; overflow-y: auto; padding: 16px; display: grid; gap: 16px; align-content: start; }
        .cv-contexto { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; }
        .cv-carimbo { min-width: 112px; padding: 6px 12px 8px; text-align: center; color: var(--petroleo); background: #fff;
            border: 2px solid var(--turquesa); border-radius: 6px; outline: 1px dashed var(--turquesa); outline-offset: 3px; transform: rotate(-2deg); }
        .cv-carimbo small { display: block; font-size: 11px; color: var(--suave); }
        .cv-carimbo strong { display: block; font-size: 22px; line-height: 1.15; font-variant-numeric: tabular-nums; }
        .cv-dados { margin: 0; display: grid; gap: 4px; font-size: 13px; }
        .cv-dados div { display: grid; grid-template-columns: 70px 1fr; gap: 8px; }
        .cv-dados dt { color: var(--suave); }
        .cv-dados dd { margin: 0; overflow-wrap: anywhere; }
        .cv-bloco { display: grid; gap: 10px; padding-top: 14px; border-top: 1px solid var(--linha); }
        .cv-bloco h3 { margin: 0; font-size: 15px; font-weight: 600; }
        .cv-ajuda, .cv-dica { margin: 0; color: var(--suave); font-size: 13px; }
        .cv-dica { font-size: 12px; }
        .cv-btn { font: inherit; font-weight: 600; padding: 8px 14px; border-radius: 6px; cursor: pointer;
            border: 1px solid var(--petroleo); background: #fff; color: var(--petroleo); }
        .cv-btn:hover:not([disabled]) { background: #e6f2ef; }
        .cv-btn.cv-principal { background: var(--petroleo); color: #fff; }
        .cv-btn.cv-principal:hover:not([disabled]) { background: var(--petroleo-escuro); }
        .cv-btn[disabled] { opacity: .45; cursor: not-allowed; }
        .cv-btn:focus-visible, .cv-fechar:focus-visible, textarea:focus-visible, input:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
        textarea { box-sizing: border-box; width: 100%; min-height: 76px; resize: vertical; padding: 8px; font: inherit; color: var(--tinta);
            background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cv-linha { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .cv-opcoes { display: grid; gap: 6px; font-size: 13px; }
        .cv-opcoes label { display: flex; gap: 8px; align-items: flex-start; cursor: pointer; }
        .cv-opcoes input { margin-top: 3px; }
        .cv-barra { height: 8px; overflow: hidden; background: #e2ece9; border-radius: 4px; }
        .cv-barra > i { display: block; width: 0; height: 100%; background: var(--turquesa); transition: width .2s ease; }
        .cv-msg { min-height: 1.4em; color: var(--suave); font-size: 13px; overflow-wrap: anywhere; }
        .cv-msg:empty { display: none; }
        .cv-resultado { padding: 10px 12px; font-size: 13px; background: #fff; border: 1px solid var(--linha); border-radius: 6px; overflow-wrap: anywhere; }
        .cv-resultado.ok { border-left: 4px solid var(--ok); }
        .cv-resultado.aviso { border-left: 4px solid var(--aviso); }
        .cv-resultado.erro { border-left: 4px solid var(--erro); }
        .cv-resultado ul { margin: 6px 0 0; padding-left: 18px; }
        .cv-filtros { display: grid; gap: 6px; padding: 10px 12px; font-size: 13px; background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cv-filtros label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
        .cv-fila { list-style: none; margin: 0; padding: 0; max-height: 280px; overflow-y: auto; background: #fff; border: 1px solid var(--linha); border-radius: 6px; }
        .cv-fila li { display: grid; grid-template-columns: 96px 1fr; gap: 8px; padding: 6px 10px; font-size: 13px; border-bottom: 1px solid #edf3f1; }
        .cv-fila li:last-child { border-bottom: 0; }
        .cv-fila .num { font-weight: 600; font-variant-numeric: tabular-nums; }
        .cv-fila .det { overflow-wrap: anywhere; color: var(--suave); }
        .cv-fila .st-ok .det { color: var(--ok); }
        .cv-fila .st-aviso .det { color: var(--aviso); }
        .cv-fila .st-erro .det { color: var(--erro); }
        .cv-fila .st-andamento .det { color: var(--petroleo); }
        .cv-modulos { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 13px; }
        .cv-modulos li { display: flex; justify-content: space-between; gap: 12px; }
        .cv-modulos span { color: var(--suave); }
        .cv-checks { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 6px; }
        .cv-checks li { padding-left: 10px; border-left: 3px solid var(--linha); }
        .cv-checks b { font-weight: 600; margin-right: 4px; }
        .cv-checks .cv-ck-ok { border-left-color: var(--ok); } .cv-checks .cv-ck-ok b { color: var(--ok); }
        .cv-checks .cv-ck-pend { border-left-color: var(--erro); } .cv-checks .cv-ck-pend b { color: var(--erro); }
        .cv-checks .cv-ck-aviso { border-left-color: var(--aviso); } .cv-checks .cv-ck-aviso b { color: var(--aviso); }
        .cv-checks .cv-ck-info b { color: var(--suave); }
        .cv-resultado .cv-dados { margin-bottom: 4px; }
    `;

    const HTML_PAINEL = `
        <div class="cv-painel" role="dialog" aria-labelledby="cv-titulo">
          <header class="cv-topo">
            <div class="cv-marca" id="cv-titulo">Robô Conta Vinculada<span class="cv-versao">v${VERSAO}</span></div>
            <div class="cv-topo-acoes"><button class="cv-btn" type="button" data-acao="cv-abrir-aba">Abrir em nova aba</button><button class="cv-fechar" type="button" data-acao="fechar" aria-label="Fechar o painel">✕</button></div>
          </header>
          <nav class="cv-navegacao" aria-label="Navegação da conferência"><button class="cv-btn" data-acao="cv-ir" data-alvo="cv-documentos">Documentos</button><button class="cv-btn" data-acao="cv-ir" data-alvo="cv-res-13">Resultados</button><button class="cv-btn" data-acao="cv-ir" data-alvo="cv-ferramentas-analise">Ferramentas</button></nav>
          <div class="cv-aba-aviso" id="cv-aba-aviso">O painel acompanha a ficha do PROAD aberta nesta sessão.</div>
          <div class="cv-corpo">
            <section class="cv-contexto" id="cv-contexto" aria-live="polite"></section>

            ${CV_HTML}
            <details class="cv-ferramentas" id="cv-ferramentas-coleta"><summary>Ferramentas — coletar este PROAD ou vários PROADs</summary>
            <section class="cv-bloco">
              <h3>O que vai no ZIP</h3>
              <div class="cv-opcoes">
                <label><input type="radio" name="cv-modo" value="completo"><span><b>Completo:</b> os arquivos originais e o texto lido de cada PDF.</span></label>
                <label><input type="radio" name="cv-modo" value="leve"><span><b>Leve:</b> o texto de tudo, e arquivos só das planilhas e dos PDFs que vão precisar de OCR. Fica menor para enviar.</span></label>
              </div>
            </section>

            <section class="cv-bloco">
              <h3>Coletar este PROAD</h3>
              <p class="cv-ajuda">Baixa num ZIP todos os documentos da lista, com índice, dados da ficha e histórico de eventos.</p>
              <div class="cv-linha"><button class="cv-btn cv-principal" type="button" data-acao="coletar-um" id="cv-coletar-um">Coletar e baixar o ZIP</button></div>
              <div id="cv-prog-um" hidden><div class="cv-barra"><i></i></div><div class="cv-msg"></div></div>
              <div id="cv-res-um"></div>
            </section>

            <section class="cv-bloco">
              <h3>Coletar vários PROADs</h3>
              <textarea id="cv-lista" aria-label="Números dos PROADs" placeholder="Cole os números dos PROADs, um por linha ou separados por vírgula. Exemplo: 20722/2026"></textarea>
              <div class="cv-linha">
                <button class="cv-btn" type="button" data-acao="importar">Importar a planilha de controle</button>
                <span class="cv-msg" id="cv-contagem">Nenhum PROAD na lista.</span>
              </div>
              <div class="cv-filtros" id="cv-filtros" hidden></div>
              <div class="cv-linha">
                <button class="cv-btn cv-principal" type="button" data-acao="iniciar-lote" id="cv-iniciar">Coletar a lista</button>
                <button class="cv-btn" type="button" data-acao="parar" id="cv-parar" disabled>Parar</button>
                <button class="cv-btn" type="button" data-acao="retomar" id="cv-retomar" hidden>Retomar pendentes</button>
                <button class="cv-btn" type="button" data-acao="baixar-resumo" id="cv-baixar-resumo" hidden>Baixar o resumo (CSV)</button>
              </div>
              <div class="cv-msg" id="cv-resumo-lote" aria-live="polite"></div>
              <ol class="cv-fila" id="cv-fila" hidden></ol>
              <p class="cv-dica">Cada PROAD vira um ZIP. Se o Chrome perguntar sobre vários downloads, clique em Permitir. Durante a coleta, trabalhe em outra aba do PROAD; ao terminar, recarregue esta antes de usá-la.</p>
            </section>

            <ul id="cv-modulos" hidden></ul>
            </details>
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

    const $ = (sel) => raiz.querySelector(sel);
    const modoAtual = () => raiz.querySelector('input[name="cv-modo"]:checked')?.value || 'completo';

    // Folha de estilo construída (não depende da política de segurança da página); se o
    // navegador não aceitar, volta para um <style> comum.
    function aplicarEstilo(alvo, css) {
        const doc=alvo.ownerDocument||document;
        try { const Tipo=doc.defaultView?.CSSStyleSheet||CSSStyleSheet,folha = new Tipo(); folha.replaceSync(css); alvo.adoptedStyleSheets = [folha]; return; } catch (_) { /* usa <style> */ }
        alvo.querySelector?.('style[data-cv-estilo]')?.remove();
        const st = doc.createElement('style');st.setAttribute('data-cv-estilo','');
        st.textContent = css;
        alvo.prepend(st);
    }

    function montarPainel() {
        const doc=cvDocumentoPainel();host = doc.createElement('div');
        host.id = 'cv-host';
        raiz = host.attachShadow({ mode: 'open' });
        raiz.innerHTML = HTML_PAINEL;
        aplicarEstilo(raiz, CSS + CV_CSS + CV_TELA_CSS);
        doc.body.appendChild(host);

        const opcoes = lerJson(CONFIG.chaveOpcoes, { modo: 'completo' });
        const radio = raiz.querySelector(`input[name="cv-modo"][value="${opcoes.modo === 'leve' ? 'leve' : 'completo'}"]`);
        if (radio) radio.checked = true;
        raiz.querySelectorAll('input[name="cv-modo"]').forEach(r => r.addEventListener('change', () => gravarJson(CONFIG.chaveOpcoes, { modo: modoAtual() })));

        $('#cv-modulos').innerHTML = MODULOS.map(m => `<li>${esc(m.nome)}<span>${esc(m.situacao)}</span></li>`).join('');
        $('#cv-lista').addEventListener('input', atualizarContagem);
        raiz.addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.stopPropagation();if(raiz.querySelector('#cv-visualizador')?.open){e.preventDefault();cvFecharVisualizador();}else cvMensagem('Painel mantido aberto. Use o botão × para fechar.');});
        raiz.addEventListener('click', (e) => {
            const alvo = e.target.closest('[data-acao]');
            if (!alvo || alvo.disabled) return;
            const acoes = {
                'fechar': fecharPainel,
                'coletar-um': coletarEste,
                'conferir-13': conferir13Este,
                'baixar-13': baixarMemoria13,
                'sigec-arquivo': () => cvEscolherLocais(),
                'importar': escolherPlanilhaControle,
                'usar-filtro': aplicarFiltro,
                'iniciar-lote': () => iniciarLote(false),
                'retomar': () => iniciarLote(true),
                'parar': pararLote,
                'baixar-resumo': baixarResumo,
            };
            acoes[alvo.dataset.acao]?.();
        });
        if (CONTROLE) montarFiltros();
        cvInstalarUI();
    }

    /* Ícone discreto "CV" no canto de todas as páginas do PROAD: um clique abre o painel. */
    let iconeHost = null;
    const iconeLigado = () => lerJson(CONFIG.chaveIcone, true) !== false;
    const CSS_ICONE = `
        :host { all: initial; }
        button { position: fixed; right: 18px; bottom: 18px; z-index: 2147482999; width: 40px; height: 40px; padding: 0;
            border-radius: 50%; border: 2px solid #19b39b; background: #0b6b5e; color: #fff; cursor: pointer; opacity: .55;
            font: 700 13px/1 "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
            box-shadow: 0 4px 12px rgba(16, 52, 46, .25); transition: opacity .15s ease, transform .15s ease; }
        button:hover, button:focus-visible { opacity: 1; transform: scale(1.06); }
        button:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { button { transition: none; } button:hover { transform: none; } }
    `;
    function montarIcone() {
        if (!document.body || !iconeLigado()) { atualizarIcone(); return; }
        if (!iconeHost) {
            iconeHost = document.createElement('div');
            iconeHost.id = 'cv-icone-host';
            const r = iconeHost.attachShadow({ mode: 'open' });
            aplicarEstilo(r, CSS_ICONE);
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = 'CV';
            b.title = 'Robô Conta Vinculada';
            b.setAttribute('aria-label', 'Abrir o Robô Conta Vinculada');
            b.addEventListener('click', abrirPainel);
            r.appendChild(b);
        }
        if (!iconeHost.isConnected) document.body.appendChild(iconeHost);
        atualizarIcone();
    }
    function atualizarIcone() {
        if (!iconeHost) return;
        const painelAberto = !!host && !host.hidden && host.ownerDocument===document;
        iconeHost.style.display = iconeLigado() && !painelAberto ? '' : 'none';
    }

    function abrirPainel() {
        if (!document.body) return;
        if(cvJanelaPainel?.closed){cvZerarConferencia();cvJanelaPainel=null;}
        let emAba=false;
        try{
            if(!cvJanelaPainel||cvJanelaPainel.closed){
                cvJanelaPainel=window.open('','robo_cv_painel_'+proadNoArquivo(CV.contexto||proadDaPagina()?.numero||'local'));
                const janela=cvJanelaPainel;
                janela?.addEventListener('pagehide',()=>{if(cvJanelaPainel===janela&&!CV.fechandoPainel)cvZerarConferencia();});
            }
            if(cvJanelaPainel&&!cvJanelaPainel.closed){
                const doc=cvJanelaPainel.document;doc.title='Robô Conta Vinculada'+(CV.contexto?' · '+CV.contexto:'');doc.documentElement.lang='pt-BR';doc.body.style.cssText='margin:0;background:#f5f9f8';
                if(!host)doc.querySelector('#cv-host')?.remove();
                emAba=true;cvJanelaPainel.focus();
            }
        }catch(_){cvJanelaPainel=null;}
        const destino=cvDocumentoPainel();
        if(host&&host.ownerDocument!==destino){destino.body.appendChild(host);aplicarEstilo(raiz,CSS+CV_CSS+CV_TELA_CSS);}
        if (!host) montarPainel();
        host.hidden = false;
        host.style.display = '';
        atualizarContexto();cvDescartarConferenciaPersistida();cvProtegerOrigem();
        travarBotoes();
        $('.cv-painel').classList.add('cv-aberto');
        $('#cv-aba-aviso').textContent=emAba?'Painel em aba separada. Mantenha a aba do PROAD aberta durante a conferência.':'O navegador não abriu a nova aba. O painel está ampliado aqui; use Abrir em nova aba para tentar novamente.';
        if(CV.resultado)cvRenderResultado();cvRenderPlano();cvDesenharDocs();
        if(!CV.resultado&&!CV.plano&&!CV.eventoAtivo)void cvIdentificarPedidoAbertura();
        atualizarIcone();
        setTimeout(() => (raiz.querySelector(CV.eventoAtivo==='rescisao'?'[data-acao="cv-rescisao-analisar"]:not([disabled])':CV.eventoAtivo==='13'?'#cv-conferir-13:not([disabled])':'#cv-evento-manual:not([disabled])'))?.focus(), 60);
    }
    function fecharPainel() {
        if (!host) return;
        cvZerarConferencia();
        $('.cv-painel').classList.remove('cv-aberto');
        host.hidden = true;
        host.style.display = 'none';
        if(cvJanelaPainel&&!cvJanelaPainel.closed){CV.fechandoPainel=true;try{cvJanelaPainel.close();}finally{CV.fechandoPainel=false;cvJanelaPainel=null;}}
        atualizarIcone();
    }

    function atualizarContexto() {
        const el = $('#cv-contexto');
        const p = ESTADO.proadPagina = proadDaPagina();
        if(p&&CV.contexto&&CV.contexto!==p.numero)cvZerarConferencia();
        if (!p) {
            el.innerHTML = '<div class="cv-carimbo"><small>PROAD</small><strong>?</strong></div>'
                + '<p class="cv-ajuda">Abra a ficha de um PROAD para iniciar a conferência ou adicione documentos locais.</p>';
            return;
        }
        const ctl = processoNoControle(p.numero);
        const contrato = contratoPorProadCV(p.original) || (ctl ? contratoPorCodigo(ctl.contrato) : null);
        const linhas = [];
        if (p.original) linhas.push(['Original', p.original]);
        if (contrato) linhas.push(['Contrato', `${contrato.contrato}, ${contrato.contratada}`]);
        else if (ctl?.contrato) linhas.push(['Contrato', `${ctl.contrato}, ${ctl.contratada}`]);
        if (ctl?.evento) linhas.push(['Evento', `${ctl.evento}${ctl.situacao ? ` (${ctl.situacao.toLowerCase()})` : ''}`]);
        else if (p.protocolo) linhas.push(['Assunto', p.protocolo]);
        if (!CONTROLE) linhas.push(['Controle', 'importe a planilha de controle para ver contrato e evento']);
        el.innerHTML = `<div class="cv-carimbo"><small>PROAD</small><strong>${esc(p.numero)}</strong></div>`
            + `<dl class="cv-dados">${linhas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    }

    function travarBotoes() {
        if (!raiz) return;
        const ocupado = ESTADO.coletandoUm || ESTADO.conferindo || !!ESTADO.lote?.rodando;
        $('#cv-coletar-um').disabled = ocupado || !ESTADO.proadPagina;
        $('#cv-conferir-13').disabled = ocupado || !ESTADO.proadPagina;
        $('#cv-iniciar').disabled = ocupado;
        $('#cv-parar').disabled = !ESTADO.lote?.rodando;
        const pendentes = (ESTADO.lote?.itens || []).some(i => ['pendente', 'erro'].includes(i.status));
        $('#cv-retomar').hidden = ocupado || !pendentes;
        $('#cv-baixar-resumo').hidden = !(ESTADO.lote?.itens || []).some(i => i.resultado || ['erro', 'pendente'].includes(i.status));
    }

    function atualizarContagem() {
        const n = extrairListaProads($('#cv-lista').value).length;
        $('#cv-contagem').textContent = n ? `${n} PROAD${n > 1 ? 's' : ''} na lista.` : 'Nenhum PROAD na lista.';
    }

    function htmlResultado(r) {
        const classe = r.comErro || r.avisos.length ? 'aviso' : 'ok';
        const itens = [...r.avisos, ...r.errosArquivos.map(e => `Documento ${e.numero || '?'}: ${e.erro}`)];
        return `<div class="cv-resultado ${classe}"><b>ZIP baixado:</b> ${esc(r.nomeZip)}<br>`
            + `${r.baixados} de ${r.total} documentos, ${esc(formatarBytes(r.tamanho))}.`
            + `${r.semTexto ? ` ${r.semTexto} PDF(s) vão precisar de OCR (páginas sem texto ou ilegíveis).` : ''}`
            + `${itens.length ? `<ul>${itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}</div>`;
    }

    async function coletarEste() {
        if (ESTADO.coletandoUm || ESTADO.conferindo || ESTADO.lote?.rodando) return;
        if (!host) abrirPainel();
        const p = ESTADO.proadPagina || proadDaPagina();
        if (!p) return;
        ESTADO.coletandoUm = true;
        travarBotoes();
        const prog = $('#cv-prog-um'), barra = prog.querySelector('.cv-barra > i'), msg = prog.querySelector('.cv-msg'), res = $('#cv-res-um');
        prog.hidden = false; res.innerHTML = ''; barra.style.width = '2%'; msg.textContent = 'Abrindo a ficha…';
        try {
            const r = await coletarProad(p.numero, {
                modo: modoAtual(),
                aoProgresso: (x) => {
                    msg.textContent = x.mensagem;
                    if (x.total) barra.style.width = `${Math.max(2, Math.round((x.atual / x.total) * 100))}%`;
                },
            });
            baixarBlob(r.blob, r.nomeZip);
            res.innerHTML = htmlResultado(r);
        } catch (e) {
            console.error(LOG, e);
            res.innerHTML = `<div class="cv-resultado erro"><b>A coleta não terminou.</b> ${esc(e.message)}</div>`;
        } finally {
            ESTADO.coletandoUm = false;
            prog.hidden = true;
            travarBotoes();
        }
    }

    const ROTULO_CK = { ok: 'OK', pend: 'Pendente', aviso: 'Atenção', info: 'Info' };
    function escolherPlanilhaControle() {
        const doc=cvDocumentoPainel(),input = doc.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx,.xlsm,.xls';
        input.style.display = 'none';
        input.addEventListener('change', async () => {
            const arq = input.files?.[0];
            input.remove();
            if (!arq) return;
            try {
                CONTROLE = lerPlanilhaControle(await arq.arrayBuffer(), arq.name);
                gravarJson(CONFIG.chaveControle, CONTROLE);
                montarFiltros();
                atualizarContexto();
            } catch (e) {
                console.error(LOG, e);
                const box = $('#cv-filtros');
                box.hidden = false;
                box.innerHTML = `<div class="cv-resultado erro"><b>A planilha não foi importada.</b> ${esc(e.message)}</div>`;
            }
        });
        input.addEventListener('cancel', () => input.remove(), { once: true });
        doc.body.appendChild(input);
        input.click();
    }

    function montarFiltros() {
        const box = $('#cv-filtros');
        const procs = CONTROLE?.processos || [];
        if (!procs.length) { box.hidden = true; return; }
        const evento = (p) => p.evento || 'Sem evento';
        const eventos = [...new Set(procs.map(evento))];
        const conta = (ev) => new Set(procs.filter(p => evento(p) === ev).map(p => p.proad)).size;
        const total = new Set(procs.map(p => p.proad)).size;
        box.innerHTML = `<div>Planilha importada: ${esc(CONTROLE.arquivo)} (${total} PROADs, ${(CONTROLE.contratos || []).length} contratos).</div>`
            + eventos.map(ev => `<label><input type="checkbox" data-evento="${esc(ev)}"${/13/.test(ev) ? ' checked' : ''}> ${esc(ev)} (${conta(ev)})</label>`).join('')
            + '<label><input type="checkbox" id="cv-so-finalizados" checked> Só os finalizados, que já têm o resultado da análise</label>'
            + '<div class="cv-linha"><button class="cv-btn" type="button" data-acao="usar-filtro">Pôr estes PROADs na lista</button></div>';
        box.hidden = false;
    }

    function aplicarFiltro() {
        const marcados = new Set([...raiz.querySelectorAll('#cv-filtros [data-evento]:checked')].map(i => i.dataset.evento));
        const soFinalizados = !!$('#cv-so-finalizados')?.checked;
        const lista = [...new Set((CONTROLE?.processos || [])
            .filter(p => marcados.has(p.evento || 'Sem evento') && (!soFinalizados || /finaliz/i.test(p.situacao)))
            .map(p => p.proad))];
        $('#cv-lista').value = lista.join('\n');
        atualizarContagem();
    }

    function renderLote() {
        const l = ESTADO.lote;
        if (!l) return;
        const ol = $('#cv-fila');
        ol.hidden = false;
        ol.innerHTML = l.itens.map(it => `<li class="st-${it.status}"><span class="num">${esc(it.numero)}</span><span class="det">${esc(ROTULO_STATUS[it.status])}${it.detalhe ? `: ${esc(it.detalhe)}` : ''}</span></li>`).join('');
        const conta = (s) => l.itens.filter(i => i.status === s).length;
        const feitos = conta('ok') + conta('aviso');
        const partes = [`${feitos} de ${l.itens.length} coletados`];
        if (conta('aviso')) partes.push(`${conta('aviso')} com aviso`);
        if (conta('erro')) partes.push(`${conta('erro')} com erro`);
        if (conta('pendente')) partes.push(`${conta('pendente')} pendente${conta('pendente') > 1 ? 's' : ''}`);
        $('#cv-resumo-lote').textContent = (l.mensagem ? `${l.mensagem} ` : '') + partes.join(', ') + '.';
        travarBotoes();
    }

    async function iniciarLote(soPendentes) {
        if (ESTADO.lote?.rodando || ESTADO.coletandoUm || ESTADO.conferindo) return;
        let alvo;
        if (soPendentes && ESTADO.lote) {
            alvo = ESTADO.lote.itens.filter(i => ['pendente', 'erro'].includes(i.status)).map(i => i.numero);
        } else {
            alvo = extrairListaProads($('#cv-lista').value);
            if (!alvo.length) { $('#cv-resumo-lote').textContent = 'Cole pelo menos um número de PROAD, como 20722/2026.'; return; }
            ESTADO.lote = { itens: alvo.map(numero => ({ numero, status: 'fila', detalhe: '' })) };
        }
        const lote = ESTADO.lote;
        lote.rodando = true;
        lote.mensagem = '';
        lote.sinal = { parar: false };
        const modo = modoAtual();
        const vez = new Set(alvo);
        for (const it of lote.itens) if (vez.has(it.numero)) { it.status = 'fila'; it.detalhe = ''; }
        renderLote();
        for (const it of lote.itens) {
            if (lote.sinal.parar) break;
            if (!vez.has(it.numero)) continue;
            it.status = 'andamento';
            it.detalhe = 'abrindo a ficha';
            renderLote();
            try {
                const r = await coletarProad(it.numero, {
                    modo, sinal: lote.sinal,
                    aoProgresso: (x) => { it.detalhe = x.total ? `documento ${x.atual} de ${x.total}` : x.mensagem; renderLote(); },
                });
                baixarBlob(r.blob, r.nomeZip);
                it.resultado = { total: r.total, baixados: r.baixados, comErro: r.comErro, tamanho: r.tamanho, nomeZip: r.nomeZip, avisos: r.avisos.join(' | ') };
                it.status = r.comErro || r.avisos.length ? 'aviso' : 'ok';
                it.detalhe = `${r.baixados} de ${r.total} documentos, ${formatarBytes(r.tamanho)}${r.comErro ? `, ${r.comErro} com erro` : ''}${r.avisos.length ? `. ${r.avisos[0]}` : ''}`;
            } catch (e) {
                if (e instanceof ErroSessao) {
                    it.status = 'pendente'; it.detalhe = 'a sessão expirou';
                    lote.mensagem = 'O PROAD pediu login: a sessão expirou. Entre de novo no PROAD em outra aba e clique em Retomar pendentes.';
                    lote.sinal.parar = true;
                } else if (e instanceof ErroInterrompido) {
                    it.status = 'pendente'; it.detalhe = 'interrompido';
                } else {
                    console.error(LOG, it.numero, e);
                    it.status = 'erro'; it.detalhe = e.message;
                }
            }
            renderLote();
            if (!lote.sinal.parar) await esperar(CONFIG.pausaEntreProadsMs);
        }
        for (const it of lote.itens) if (['fila', 'andamento'].includes(it.status)) { it.status = 'pendente'; it.detalhe = 'não coletado'; }
        lote.rodando = false;
        renderLote();
    }

    function pararLote() {
        if (!ESTADO.lote?.rodando) return;
        ESTADO.lote.sinal.parar = true;
        ESTADO.lote.mensagem = 'Parando depois do documento atual.';
        renderLote();
    }

    function baixarResumo() {
        const l = ESTADO.lote;
        if (!l) return;
        const linhas = [['PROAD', 'Situação da coleta', 'Detalhe', 'Documentos na ficha', 'Baixados', 'Com erro', 'Tamanho do ZIP (bytes)', 'Arquivo ZIP', 'Avisos', 'Evento (controle)', 'Contrato', 'Contratada', 'Situação no controle']];
        for (const it of l.itens) {
            const r = it.resultado || {}, c = processoNoControle(it.numero) || {};
            linhas.push([it.numero, ROTULO_STATUS[it.status], it.detalhe, r.total ?? '', r.baixados ?? '', r.comErro ?? '', r.tamanho ?? '', r.nomeZip ?? '', r.avisos ?? '', c.evento || '', c.contrato || '', c.contratada || '', c.situacao || '']);
        }
        baixarBlob(new Blob([paraCsv(linhas)], { type: 'text/csv;charset=utf-8' }), `Resumo_coleta_PROADs_${carimbo()}.csv`);
    }

    /* =====================================================================================
     * 9. ATIVAÇÃO: palavra digitada, menu do Tampermonkey e #robo-cv na URL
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
        GM_registerMenuCommand('📒 Abrir o Robô Conta Vinculada', abrirPainel);
        GM_registerMenuCommand('🧰 Ferramentas de coleta do PROAD', () => { abrirPainel(); $('#cv-ferramentas-coleta').open = true; });
        GM_registerMenuCommand('🔎 Diagnóstico da conferência CV', () => { abrirPainel(); cvDiagnostico(); });
        GM_registerMenuCommand('👁️ Mostrar ou ocultar o ícone CV', () => { gravarJson(CONFIG.chaveIcone, !iconeLigado()); montarIcone(); });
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
            if (host && host.ownerDocument===document && !host.isConnected) document.body.appendChild(host);
        }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) { console.warn(LOG, 'observador do ícone indisponível:', e); }

    console.log(LOG, `carregado (v${VERSAO}). Digite "conta vinculada" fora dos campos ou use o menu do Tampermonkey.`);

    // Gancho para os testes automáticos; no Tampermonkey esta variável não existe.
    if (window.__CV_TESTE__) {
        window.__cvTeste = {
            lerNumeroProad, extrairListaProads, nomeSeguro, paraCsv, lerDataBr,
            htmlParaTexto, dadosDaFicha, localizarTabelaDocumentos, mapearColunas, lerLinhaDocumento, infoPaginacao,
            extrairUpdates, atualizarViewState, nomeDoContentDisposition, detectarFormato, linhasDaPagina, textoDoPdf,
            montarTxt, montarZip, crc32, lerPlanilhaControle, coletarProad, listarDocumentos, limparTextoAba, textoIlegivel,
            classificar13, lerPedido13, lerSigec, lerDemonstrativo, lerCondicionante, conferir13Este,
            abrirPainel, fecharPainel, proadDaPagina, iniciarLote, estado: ESTADO,
            definirControle: (c) => { CONTROLE = c; },
            CV, CV13, CVPrev, cvRExcel, cvContrasteCpu, cvSegundaLeitura, cvImagemContraste, cvCapacidadeOcr, cvRModeloOficial, cvRRender, cvRAtestes, cvRFolhas, cvRComplementar, cvREstruturaTRCT, cvRConsensoTRCT, cvRPedidoPdf, cvRPedidoExcel, cvRSelecao, cvREvidencias, cvRDistribuir, cvRTRCT, cvAplicarSelecaoManual, cvLerSelecaoDocumental, cvCent, cvAvos, cvPedido, cvFolha, cvS5001, cvCustos, cvPapel, cvClasse,
            cvAnalisar13, cvPacoteDiagnostico, cvCsvResultado, cvCriarDoc, cvLerDoc, cvAdicionarArquivos,
            cvConferir, cvDesenharDocs, cvRenderResultado, cvValidarRegras, cvChecklistEfetivo,
            cvPrepararSelecao, cvPapelPeloNome, cvSelecionarParaLeitura, cvPeriodoSondagem, cvOcr, cvLerPdf, cvIdentidadeFolha, cvMemoriaExcel, cvDadosRelatorio,
            cvAlvosRevisaoOcr, cvRevisarDivergenciasOcr, cvValorRevisaoOcr, cvAvaliarRevisaoOcr, cvOcrRevisaoPagina, cvPagamentoEmpregado,
            cvCriterioIncidencia, cvComposicaoBases, cvDocsOrdenados, cvHTMLMatrizBase, cvHTMLCriteriosBases,
            cvProgresso, cvOcupado, cvFinalizarProgresso, cvPintarProgresso, cvFormatarTempo,
            cvMemorizarCustos, cvRestaurarCustos, cvProcessarPlanilha, cvAtualizarPacote, cvInvalidar, cvSnapshotExportacao, cvBaixarPacote,
            cvConferenciaCctPorPosto, cvZerarConferencia, cvFolhaPessoal, cvRepararFontesDeslocadas, cvVincularCusto, cvChaveMunicipio, cvFrasesResumo, cvIdentificarPedidoAbertura, cvEtapasResultado, cvHTMLEtapas, cvReleituraFolhaOcr, cvRotulosSemConteudo, cvConfrontarPagamentos, cvNum, cvCpf, cvPedidoColunas, cvValorFlex, cvIdentificarContexto, cvExtrairMetadados, CV_CHECKLIST, lerSigecOcr, lerSigec,
            cvAplicarGabarito, cvCompararComSgcv, cvMontarPlano, cvRenderPlano, cvTriangularFolha, cvRecalcularFolha, cvFolhaFecha, cvNomeBancoCompativel, cvComprovanteBB, cvValoresEsperados, cvAssuntoPreliminar, cvAssuntoDoPedido, cvTextoAssunto, cvContarCausas, cvFraseCausas, cvCache, cvGuardarCache, cvRegistrarConteudo, lerSigec, lerSigecOcr, cvBlocosFiscalizacao, cvAplicarFiscalizacao, cvTextoFiscalizacao, cvEhFiscalizacao,
            cvDinheiroOcr, cvDeslocamentoFonte, cvDecodificarFonte, cvCausaPendencia, cvFontePendencia, cvPaginas, cvPartesDoTipo, cvRegraRubrica,
            cvEsclarecimentoAnterior, cvPaginasEsclarecimento, cvVinculoEsclarecimento, cvAplicarEsclarecimentosDocumentais, cvMarcarMisto, cvPapelDe, cvPaginaTotaisPedidoConfirmada, cvTiposFonteReconhecidos, cvDocTemFonte, cvIncluirFontesJaLidas, cvLerCreditoRealTime, cvRelatorioPagamentoNsu, cvRetornoBbCreditoEfetuado, cvFgtsMensalCom13, cvWorker, cvEtapaLeitura, cvConfigurarOcr, cvRestaurarOcr, cvReconhecerSeguro, cvVarianteOcrFolha, cvRenderizarPagina, cvPdfPronto, cvPaginaPdf, cvEncerrarPdf, cvBlocosSaldoNaPagina, cvSaldoContinuaNaPaginaSeguinte, cvRecortesSaldo, cvImagemSaldo, cvLerImagemSaldo, cvRevisaoSaldoConcluida, cvConsensoSaldoOcr, cvRevisarSaldosOcr, cvCoberturaFgtsOcr, cvConsensoFgtsOcr, cvFgtsPrincipalOcrInseguro, cvLeiturasFgtsOcr, cvAplicarCamposFgtsOcr, cvReverTabelaFgts, cvPendenciasLinha, cvSituacaoResultado, cvResumoHTML, cvHTMLTrabalhadores, cvHTMLPagamentos, cvReverRelatorioInss, cvOcrRelatorioInss, cvRelatorioInssEmpresa, cvComprovanteEletronicoBB, cvDadosInssEmpresa, cvSituacaoInss, cvHTMLInssEmpresa, cvChaveContrato, cvContratosDoContexto, cvLerAteste, cvTextoLixo, cvEsclarecimentosAvos, cvCompatibilizarCustos, cvPeriodoCustos, cvLiquidoIntegral, cvPixelsEmBranco, cvNumerosFontePdf,
            htmlTeste: () => ({ HTML_PAINEL, CSS: CSS + CV_CSS }),

        };
    }
})();
