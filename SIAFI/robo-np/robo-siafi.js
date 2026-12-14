/*
 * SIGEO - Robô SIAFI (NP e rascunhos) · v0.8.7.1 · VERSÃO SEM TAMPERMONKEY
 * Gerado por SIAFI/robo-np/fonte/gerar.py a partir do userscript do Tampermonkey.
 * Mesma lógica do robô; muda só o "encanamento":
 *   GM_getValue/GM_setValue  -> localStorage do site do SIAFI (prefixo "sigeo-robo:")
 *   GM_getTab/GM_saveTab     -> sessionStorage (estado por aba, sobrevive à recarga da página)
 *   GM_getResourceText       -> pdf.js baixado de cdn.jsdelivr.net e conferido por SHA-256
 *   unsafeWindow             -> window (o código roda direto na página)
 * Abre pelo favorito "Robô SIAFI": https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/
 */

(function(){
'use strict';
// BEGIN CODEC
const Codec=(()=>{
 function stringify(value){
  const seen=new Set();
  function encode(v){
   if(v===null)return 'null';
   if(typeof v==='string'||typeof v==='boolean')return JSON.stringify(v);
   if(typeof v==='number'){if(!Number.isFinite(v))throw new Error('Número não finito.');return String(v);}
   if(typeof v!=='object')return undefined;
   if(seen.has(v))throw new Error('Estrutura circular.');seen.add(v);
   let out;
   if(Array.isArray(v)){const items=[];for(let i=0;i<v.length;i++)items.push(encode(v[i])??'null');out='['+items.join(',')+']';}
   else{const items=[];for(const key of Object.keys(v)){const item=encode(v[key]);if(item!==undefined)items.push(JSON.stringify(key)+':'+item);}out='{'+items.join(',')+'}';}
   seen.delete(v);return out;
  }
  return encode(value);
 }
 return {stringify,clone:value=>JSON.parse(stringify(value))};
})();
// END CODEC
// BEGIN AMBIENTE (substitui as funções do Tampermonkey)
const STORE_PREFIX='sigeo-robo:',TAB_KEY='sigeo-robo:estado-da-aba';
function GM_getValue(key,fallback){
 try{const v=window.localStorage.getItem(STORE_PREFIX+key);return v===null?fallback:v;}catch(_){return fallback;}
}
function GM_setValue(key,value){window.localStorage.setItem(STORE_PREFIX+key,String(value));}
function GM_getTab(callback){
 let value={};
 try{value=JSON.parse(window.sessionStorage.getItem(TAB_KEY)||'{}');}catch(_){value={};}
 callback(value&&typeof value==='object'&&!Array.isArray(value)?value:{});
}
function GM_saveTab(value,callback){
 const data=value||{};
 try{window.sessionStorage.setItem(TAB_KEY,Codec.stringify(data));}
 catch(error){
  // Sem espaço: guarda a série e a tela sem o diagnóstico (que é só para suporte).
  const slim={};for(const key of Object.keys(data))if(key!=='sigeoSiafiTraceV3')slim[key]=data[key];
  try{window.sessionStorage.setItem(TAB_KEY,Codec.stringify(slim));}
  catch(_){throw new Error('O navegador não conseguiu guardar o estado do robô nesta aba ('+(error&&error.message||error)+').');}
 }
 if(callback)callback();
}
// Leitor de PDF: os mesmos arquivos e as mesmas somas SHA-256 declarados no @resource do Tampermonkey.
const PDF_RESOURCES={
 pdfjs:{url:"https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",sha256:"5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946"},
 pdfjsWorker:{url:"https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",sha256:"feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b"}
};
const PDF_CACHE={};
function GM_getResourceText(name){return PDF_CACHE[name]||'';}
async function carregarLeitorPdf(){
 for(const name of Object.keys(PDF_RESOURCES)){
  if(PDF_CACHE[name])continue;
  const resource=PDF_RESOURCES[name];let bytes;
  try{
   const response=await window.fetch(resource.url,{credentials:'omit',cache:'force-cache'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   bytes=await response.arrayBuffer();
  }catch(error){throw new Error('não foi possível baixar o leitor de PDF de cdn.jsdelivr.net ('+(error&&error.message||error)+'). A rede ou o navegador bloqueou o acesso; use o XML.');}
  const digest=new Uint8Array(await window.crypto.subtle.digest('SHA-256',bytes));let hex='';
  for(let i=0;i<digest.length;i++)hex+=digest[i].toString(16).padStart(2,'0');
  if(hex!==resource.sha256)throw new Error('o leitor de PDF baixado não confere com a soma de segurança esperada. Nada foi executado; use o XML.');
  PDF_CACHE[name]=new TextDecoder('utf-8').decode(bytes);
 }
}
// END AMBIENTE
    // BEGIN CORE
    const Core = (() => {
        const array = v => v == null ? [] : Array.isArray(v) ? v : [v];
        const value = (o, k, fallback = '') => {
            const v = o && o[k];
            if (Array.isArray(v) || (v !== null && typeof v === 'object')) throw new Error('Campo repetido ou inválido: ' + k);
            return v == null ? fallback : String(v).trim();
        };
        const requireValue = (o, k) => { const v = value(o, k); if (!v) throw new Error('XML sem ' + k + '.'); return v; };
        function flag(o,key,fallback=null){
            if(!Object.prototype.hasOwnProperty.call(o,key))return fallback;
            const v=value(o,key);
            if(v==='1'||v==='true')return true;
            if(v==='0'||v==='false')return false;
            throw new Error('Indicador '+key+' inválido. Use 0, 1, true ou false.');
        }
        const subitem = (o,label) => { const v = requireValue(o,'codSubItemEmpe'); if (!/^\d{1,2}$/.test(v)) throw new Error(label); return v.padStart(2,'0'); };
        function contractChoice(p){
            const explicit=flag(p,'indrTemContrato');
            if(explicit!==null)return explicit;
            // Adapt the two captured situations using only the contract fields supplied by the XML.
            const keys=p.codSit==='DSP001'?['numClassD','txtInscrE']:p.codSit==='DSP201'?['numClassD','txtInscrD']:[];
            return keys.some(key=>value(p,key))?true:null;
        }
        const digits = s => String(s || '').replace(/\D/g, '');
        const money = s => {
            const t = String(s).trim();
            if (!/^\d+(?:\.\d{1,2})?$/.test(t)) throw new Error('Valor monetário inválido no XML: ' + t);
            const [a, b = ''] = t.split('.'); const n = Number(a) * 100 + Number(b.padEnd(2, '0'));
            if (!Number.isSafeInteger(n)) throw new Error('Valor fora da precisão suportada.');
            return n;
        };
        const brMoney = n => {
            if (!Number.isSafeInteger(n) || n < 0) throw new Error('Falha ao conferir um total. Baixe o diagnóstico para identificar a causa.');
            return Math.trunc(n / 100).toLocaleString('pt-BR') + ',' + String(n % 100).padStart(2, '0');
        };
        const fromBR = s => money(String(s).replace(/[\sR$]/g, '').replace(/\./g, '').replace(',', '.'));
        const date = s => {
            if (!s) return '';
            const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
            if (!m || new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toISOString().slice(0, 10) !== s) throw new Error('Data inválida no XML: ' + s);
            return m[3] + '/' + m[2] + '/' + m[1];
        };
        const process = s => {
            const t = String(s || '').trim().replace(/^PROAD\s*[-:]?\s*/i, '');
            if (t && !/^[\d\s\-/.()]+$/.test(t)) throw new Error('Processo contém caracteres que a tela não aceita: ' + s);
            return t;
        };
        const allowed = (o, names, path) => {
            for (const k of Object.keys(o || {})) if (!names.includes(k)) throw new Error(path + ': campo ainda sem adaptação nesta versão: ' + k);
        };
        const sum = a => {
            // Some legacy pages redefine Array.reduce. Do not use it for financial totals.
            let total=0;
            for(let index=0;index<a.length;index++){
                const v=a[index];
                if(!Number.isSafeInteger(v))throw new Error('Parcela inválida na conferência dos valores.');
                total+=v;
                if(!Number.isSafeInteger(total))throw new Error('Soma fora da precisão suportada.');
            }
            return total;
        };
        const matchSum = (a, b, label) => { if (a !== b) throw new Error(label + ': ' + brMoney(a) + ' ≠ ' + brMoney(b) + '.'); };
        const unique = (a, key, label) => { const keys = a.map(key); if (new Set(keys).size !== keys.length) throw new Error('Sequência repetida: ' + label); };
        const variableNames = ['A','B','C','D','E','F','G','H','I','J'].flatMap(c => ['txtInscr' + c, 'numClass' + c]);
        function nodeObject(node) {
            if (!node.children.length) return node.textContent.trim();
            const result = Object.create(null);
            for (const child of node.children) {
                const key = child.localName, data = nodeObject(child);
                if (!Object.prototype.hasOwnProperty.call(result,key)) result[key] = data;
                else result[key] = [...array(result[key]), data];
            }
            return result;
        }
        function parse(xml) {
            if (!xml.trim() || xml.length > 5e6) throw new Error('Cole um XML DH001 com até 5 MB.');
            if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Declaração de entidades não é aceita.');
            const doc = new DOMParser().parseFromString(xml.trim(), 'application/xml');
            if (doc.getElementsByTagName('parsererror').length) throw new Error('XML malformado. Cole o conteúdo completo, do início ao fechamento.');
            const nodes = [...doc.getElementsByTagName('*')].filter(e => e.localName === 'CprDhCadastrar');
            if (!nodes.length) throw new Error('Não encontrei CprDhCadastrar no XML DH001.');
            return nodes.map(nodeObject);
        }
        function predoc(p, context) {
            if (!p || Array.isArray(p)) throw new Error(context + ': pré-documento ausente ou repetido.');
            allowed(p, ['txtObser','predocDARF','predocDAR','predocOB'], context + '/predoc');
            const kinds = ['predocDARF','predocDAR','predocOB'].filter(k => p[k]);
            if (kinds.length !== 1) throw new Error(context + ': tipo de pré-documento ambíguo.');
            const kind = kinds[0], o = p[kind];
            const opts = {
                predocDARF: ['codTipoDARF','codRecurso','dtPrdoApuracao','txtProcesso'],
                predocDAR: ['codRecurso','mesReferencia','anoReferencia','codUgTmdrServ','codMuniNf','numNf','dtEmisNf','numSerieNf','numSubSerieNf','vlrNf','numAliqNf'],
                predocOB: ['codTipoOB','codCredorDevedor','codNumLista','numDomiBancFavo','numDomiBancPgto','txtProcesso','vlrTaxaCambio']
            };
            allowed(o, opts[kind], context + '/' + kind);
            if (kind === 'predocDARF') {
                if (value(o,'codTipoDARF') !== 'DFC') throw new Error('Este teste aceita DARF Contábil DFC.');
                date(requireValue(o,'dtPrdoApuracao')); process(value(o,'txtProcesso'));
            }
            if (kind !== 'predocOB') {
                if (!['0','1','2','3','8'].includes(requireValue(o,'codRecurso'))) throw new Error('Recurso inválido no pré-documento.');
                if (kind === 'predocDAR' && value(o,'codRecurso') === '8') throw new Error('Recurso 8 não foi capturado para DAR.');
            }
            if (kind === 'predocDAR') {
                const month = +requireValue(o,'mesReferencia'), year = +requireValue(o,'anoReferencia');
                if (!(month >= 1 && month <= 12 || month === 99) || year < 1987 || year > 2100) throw new Error('Referência inválida do DAR.');
                date(value(o,'dtEmisNf')); if (value(o,'vlrNf')) money(o.vlrNf);
                if (value(o,'numAliqNf') && !/^\d+(?:\.\d{1,4})?$/.test(o.numAliqNf)) throw new Error('Alíquota da NF inválida.');
            }
            if (kind === 'predocOB') {
                if (!['OBC','OBD'].includes(requireValue(o,'codTipoOB'))) throw new Error('Pagamento aceito: OB Crédito (OBC) ou OB Fatura (OBD). Recebido: ' + o.codTipoOB);
                if (o.codTipoOB === 'OBD' && !/^20\d{2}LF\d{6}$/.test(requireValue(o,'codNumLista'))) throw new Error('Número da lista de faturas inválido: ' + o.codNumLista);
                process(value(o,'txtProcesso'));
                for (const tag of ['numDomiBancFavo','numDomiBancPgto']) {
                    if (!o[tag] || Array.isArray(o[tag])) throw new Error('Domicílio bancário ausente: ' + tag);
                    allowed(o[tag], ['banco','agencia','conta'], tag); requireValue(o[tag],'conta');
                }
                requireValue(o.numDomiBancFavo,'banco'); requireValue(o.numDomiBancFavo,'agencia');
            }
            return {kind, data:o, observation:requireValue(p,'txtObser')};
        }
        function prepare(raw) {
            allowed(raw, ['codUgEmit','anoDH','codTipoDH','origemTermo','dadosBasicos','pco','deducao','encargo','despesaAnular','centroCusto','dadosPgto'], 'Documento');
            const type = requireValue(raw,'codTipoDH');
            if (!['NP','RP','RB'].includes(type)) throw new Error('Tipo de documento ainda sem captura: ' + type + '. O robô preenche NP, RP e RB.');
            const basic = raw.dadosBasicos;
            if (!basic || Array.isArray(basic)) throw new Error('Dados básicos ausentes ou repetidos.');
            allowed(basic,['dtEmis','dtVenc','codUgPgto','vlr','txtObser','txtInfoAdic','txtProcesso','dtAteste','codCredorDevedor','dtPgtoReceb','docOrigem'],'Dados básicos');
            const ug = requireValue(raw,'codUgEmit'), year = requireValue(raw,'anoDH');
            if (!/^\d{6}$/.test(ug) || !/^20\d{2}$/.test(year)) throw new Error('UG ou exercício inválido.');
            if (value(basic,'codUgPgto',ug) !== ug) throw new Error('Este teste usa a mesma UG emitente e pagadora.');
            const gross = money(requireValue(basic,'vlr')); if (!gross) throw new Error('Valor bruto deve ser positivo.');
            date(requireValue(basic,'dtEmis')); date(value(basic,'dtVenc')); date(value(basic,'dtAteste')); date(value(basic,'dtPgtoReceb')); process(value(basic,'txtProcesso'));
            const creditor = requireValue(basic,'codCredorDevedor');
            if (!/^\d{11}(?:\d{3})?$/.test(creditor)) throw new Error('CPF/CNPJ do credor inválido.');
            requireValue(basic,'txtObser');
            const origins = array(basic.docOrigem).map(o => {
                allowed(o,['codIdentEmit','dtEmis','numDocOrigem','vlr'],'Documento de origem');
                requireValue(o,'codIdentEmit'); requireValue(o,'numDocOrigem'); date(requireValue(o,'dtEmis'));
                return {...o,cents:money(requireValue(o,'vlr'))};
            });
            if (!origins.length) throw new Error('XML sem documento de origem.');
            matchSum(sum(origins.map(o=>o.cents)),gross,'Soma das notas × bruto');
            const pcos = array(raw.pco).map(p => {
                allowed(p,['numSeqItem','codSit','codUgEmpe','indrTemContrato','indrDespesaAntecipada','pcoItem',...variableNames],'PCO');
                if (!['DSP001','DSP201','DSP051','DSP003','DSP101','DSP901'].includes(requireValue(p,'codSit'))) throw new Error('Situação PCO ainda fora deste teste: ' + p.codSit);
                requireValue(p,'numSeqItem');
                if (value(p,'codUgEmpe',ug) !== ug) throw new Error('UG do empenho difere da UG emitente.');
                flag(p,'indrTemContrato');flag(p,'indrDespesaAntecipada');
                const items = array(p.pcoItem).map(item => {
                    allowed(item,['numSeqItem','numEmpe','codSubItemEmpe','indrLiquidado','vlr',...variableNames],'Item PCO');
                    requireValue(item,'numSeqItem');
                    if (!/^20\d{2}NE\d{6}$/.test(requireValue(item,'numEmpe'))) throw new Error('Número de empenho inválido.');
                    item = {...item,codSubItemEmpe:subitem(item,'Subelemento inválido.')};
                    flag(item,'indrLiquidado',true);
                    return {...item,cents:money(requireValue(item,'vlr'))};
                });
                if (!items.length) throw new Error('PCO sem itens.');
                unique(items,i=>i.numSeqItem,'item PCO');
                unique(items,i=>i.numEmpe+'|'+i.codSubItemEmpe,'empenho/subelemento no grupo PCO');
                return {...p,items};
            });
            if (!pcos.length) throw new Error('XML sem PCO.');
            unique(pcos,p=>p.numSeqItem,'PCO');
            // A mesma situação pode aparecer em dois grupos quando o cabeçalho difere (com e sem contrato).
            unique(pcos,p=>p.codSit+'|'+String(contractChoice(p))+'|'+value(p,'numClassD'),'grupo PCO com a mesma situação e o mesmo contrato');
            matchSum(sum(pcos.flatMap(p=>p.items.map(i=>i.cents))),gross,'Soma dos empenhos × bruto');
            const deductions = array(raw.deducao).map(d => {
                allowed(d,['numSeqItem','codSit','dtVenc','dtPgtoReceb','codUgPgto','vlr','itemRecolhimento','predoc','relPcoItem',...variableNames],'Dedução');
                requireValue(d,'numSeqItem');
                if (!['DDF055','DDF050','DDF054','DDR001','DOB001','DOB039'].includes(requireValue(d,'codSit'))) throw new Error('Dedução ainda fora deste teste: ' + d.codSit);
                date(value(d,'dtVenc')); date(value(d,'dtPgtoReceb'));
                if (value(d,'codUgPgto',ug) !== ug) throw new Error('UG da dedução difere da emitente.');
                const items = array(d.itemRecolhimento).map(i => {
                    allowed(i,['numSeqItem','codRecolhedor','vlr','vlrBaseCalculo','vlrMulta','vlrJuros'],'Recolhimento');
                    requireValue(i,'numSeqItem'); requireValue(i,'codRecolhedor');
                    if (value(i,'vlrBaseCalculo')) money(i.vlrBaseCalculo);
                    if (money(value(i,'vlrMulta','0')) || money(value(i,'vlrJuros','0'))) throw new Error('Acréscimos de tributo precisam de teste específico.');
                    return {...i,cents:money(requireValue(i,'vlr'))};
                });
                // DOB001 (dedução paga por OB) não tem recolhedores; o pré-doc de OB é opcional (glosa sem pré-doc).
                // DOB039 (provisão em conta vinculada dos terceirizados) segue o mesmo desenho, com OB crédito e a inscrição do credor.
                const byOB = d.codSit === 'DOB001' || d.codSit === 'DOB039';
                if (byOB ? items.length : !items.length) throw new Error(byOB ? d.codSit + ' não aceita recolhedores.' : 'Dedução sem recolhedor.');
                unique(items,i=>i.numSeqItem,'recolhimento');
                const cents = money(requireValue(d,'vlr')); if (!byOB) matchSum(sum(items.map(i=>i.cents)),cents,'Recolhimentos × dedução');
                // A captura deste perfil usa o primeiro item principal como vínculo automático.
                for (const rel of array(d.relPcoItem)) {
                    allowed(rel,['numSeqPai','numSeqItem'],'Vínculo da dedução');
                    if (rel.numSeqPai !== pcos[0].numSeqItem || rel.numSeqItem !== pcos[0].items[0].numSeqItem) throw new Error('Vínculo da dedução precisa de adaptação específica.');
                }
                const pre = d.codSit === 'DOB001' && !d.predoc ? null : predoc(d.predoc,d.codSit);
                if (byOB) {
                    if (pre && pre.kind !== 'predocOB') throw new Error(d.codSit + ' exige pré-doc de OB.');
                    if (d.codSit === 'DOB039' && (!pre || pre.data.codTipoOB !== 'OBC' || !/^(?:\d{11}|\d{14})$/.test(value(d,'txtInscrA')))) throw new Error('DOB039 exige a inscrição do credor e pré-doc de OB crédito para a conta vinculada.');
                }
                else {
                    if ((d.codSit === 'DDR001') !== (pre.kind === 'predocDAR')) throw new Error('Pré-documento incompatível com a dedução.');
                    if (d.codSit !== 'DDR001' && pre.kind !== 'predocDARF') throw new Error('Dedução exige DARF Contábil.');
                }
                return {...d,items,cents,pre};
            });
            unique(deductions,d=>d.numSeqItem,'dedução');
                        // Aba Encargos, conforme a captura do RP de 11/11/2026 (ENC101, um recolhedor, DARF contábil).
            const encargos = array(raw.encargo).map(e => {
                allowed(e,['numSeqItem','codSit','indrLiquidado','dtVenc','dtPgtoReceb','codUgPgto','vlr','codUgEmpe','numEmpe','codSubItemEmpe','itemRecolhimento','predoc',...variableNames],'Encargo');
                requireValue(e,'numSeqItem');
                if (requireValue(e,'codSit') !== 'ENC101') throw new Error('Encargo ainda fora deste teste: ' + e.codSit);
                if (!flag(e,'indrLiquidado',true)) throw new Error('O encargo capturado é sempre liquidado.');
                date(value(e,'dtVenc')); date(value(e,'dtPgtoReceb'));
                if (value(e,'codUgPgto',ug) !== ug || value(e,'codUgEmpe',ug) !== ug) throw new Error('UG do encargo difere da emitente.');
                if (!/^20\d{2}NE\d{6}$/.test(requireValue(e,'numEmpe'))) throw new Error('Número de empenho inválido no encargo.');
                e = {...e,codSubItemEmpe:subitem(e,'Subelemento inválido no encargo.')};
                const items = array(e.itemRecolhimento).map(i => {
                    allowed(i,['numSeqItem','codRecolhedor','vlr','vlrBaseCalculo','vlrMulta','vlrJuros'],'Recolhimento do encargo');
                    requireValue(i,'numSeqItem'); requireValue(i,'codRecolhedor');
                    if (value(i,'vlrBaseCalculo')) money(i.vlrBaseCalculo);
                    if (money(value(i,'vlrMulta','0')) || money(value(i,'vlrJuros','0'))) throw new Error('Acréscimos de tributo precisam de teste específico.');
                    return {...i,cents:money(requireValue(i,'vlr'))};
                });
                if (!items.length) throw new Error('Encargo sem recolhedor.');
                unique(items,i=>i.numSeqItem,'recolhimento do encargo');
                const cents = money(requireValue(e,'vlr')); matchSum(sum(items.map(i=>i.cents)),cents,'Recolhimentos × encargo');
                const pre = predoc(e.predoc,e.codSit);
                if (pre.kind !== 'predocDARF') throw new Error('Encargo exige DARF Contábil.');
                // Referência usada pelos centros de custo (o encargo é ele mesmo o item).
                return {...e,items,cents,pre,holder:{codSit:e.codSit,numSeqItem:e.numSeqItem},self:{numSeqItem:'1',numEmpe:e.numEmpe,codSubItemEmpe:e.codSubItemEmpe,cents}};
            });
            unique(encargos,e=>e.numSeqItem,'encargo');
            const payments = array(raw.dadosPgto).map(p => {
                allowed(p,['codCredorDevedor','vlr','predoc'],'Pagamento');
                const pre=predoc(p.predoc,'Pagamento');
                if (pre.kind !== 'predocOB') throw new Error('Pagamento ainda fora do teste de OB Crédito.');
                // OB crédito paga o próprio credor; OB fatura paga o banco da lista (ex.: 00000000000191), como na captura da Cemig.
                const favored = requireValue(p,'codCredorDevedor');
                if (value(pre.data,'codCredorDevedor',favored) !== favored) throw new Error('Favorecido do pagamento difere do favorecido do pré-doc.');
                if (pre.data.codTipoOB !== 'OBD' && favored !== creditor) throw new Error('Favorecido do pagamento difere do credor.');
                if (!/^(?:\d{11}|\d{14})$/.test(favored)) throw new Error('Favorecido do pagamento inválido.');
                return {...p,favored,cents:money(requireValue(p,'vlr')),pre};
            });
            if (payments.length !== 1) throw new Error('Este teste aceita um pagamento líquido por NP.');
            const annulments = array(raw.despesaAnular).map(a => {
                allowed(a,['numSeqItem','codSit','codUgEmpe','despesaAnularItem',...variableNames],'Despesa a anular');
                requireValue(a,'numSeqItem');
                if (requireValue(a,'codSit') !== 'ADS001') throw new Error('Despesa a anular ainda fora deste teste: ' + a.codSit);
                if (value(a,'codUgEmpe',ug) !== ug) throw new Error('UG do empenho da despesa a anular difere da UG emitente.');
                const items = array(a.despesaAnularItem).map(item => {
                    allowed(item,['numSeqItem','numEmpe','codSubItemEmpe','indrLiquidado','vlr','relPcoItem',...variableNames],'Item de despesa a anular');
                    requireValue(item,'numSeqItem');
                    if (!/^20\d{2}NE\d{6}$/.test(requireValue(item,'numEmpe'))) throw new Error('Número de empenho inválido na despesa a anular.');
                    item = {...item,codSubItemEmpe:subitem(item,'Subelemento inválido na despesa a anular.')};
                    if (!flag(item,'indrLiquidado',true)) throw new Error('A despesa a anular capturada é sempre de item liquidado.');
                    if (!/^\d{9}$/.test(requireValue(item,'numClassA'))) throw new Error('VPD inválida na despesa a anular.');
                    const cents = money(requireValue(item,'vlr')); if (!cents) throw new Error('Despesa a anular com valor zero.');
                    const rels = array(item.relPcoItem).map(rel => {
                        allowed(rel,['numSeqPai','numSeqItem','vlr'],'Vínculo da despesa a anular');
                        const pco=pcos.find(p=>p.numSeqItem===rel.numSeqPai), target=pco && pco.items.find(i=>i.numSeqItem===rel.numSeqItem);
                        if (!target || target.numEmpe!==item.numEmpe || target.codSubItemEmpe!==item.codSubItemEmpe) throw new Error('Vínculo inválido da despesa a anular.');
                        return money(requireValue(rel,'vlr'));
                    });
                    if (rels.length) matchSum(sum(rels),cents,'Vínculos × despesa a anular');
                    const same = pcos.flatMap(p=>p.items).filter(i=>i.numEmpe===item.numEmpe && i.codSubItemEmpe===item.codSubItemEmpe);
                    if (!same.length) throw new Error('Despesa a anular sem item do principal no mesmo empenho e subelemento: ' + item.numEmpe);
                    return {...item,cents,related:same.length};
                });
                if (!items.length) throw new Error('Despesa a anular sem itens.');
                unique(items,i=>i.numSeqItem,'item de despesa a anular');
                unique(items,i=>i.numEmpe+'|'+i.codSubItemEmpe,'empenho/subelemento na despesa a anular');
                for (const item of items) {
                    const available=sum(pcos.flatMap(p=>p.items).filter(i=>i.numEmpe===item.numEmpe && i.codSubItemEmpe===item.codSubItemEmpe).map(i=>i.cents));
                    if (item.cents > available) throw new Error('Despesa a anular maior que o principal do empenho ' + item.numEmpe + '.');
                }
                return {...a,items,cents:sum(items.map(i=>i.cents))};
            });
            if (annulments.length > 1) throw new Error('Este teste aceita uma situação de despesa a anular por NP.');
            // Nos terceirizados parte do bruto fica liquidada sem pagamento (ISSQN aguardando guia, glosa cautelar):
            // líquido + deduções pode ser menor que o bruto. A diferença é mostrada como saldo; nunca pode ser maior.
            const settled = sum(payments.map(p=>p.cents))+sum(deductions.map(d=>d.cents))+sum(annulments.map(a=>a.cents));
            if (settled > gross) matchSum(settled,gross,annulments.length?'Líquido + deduções + despesa a anular × bruto':'Líquido + deduções × bruto');
            const balance = gross - settled;
            // DSP101 (material de consumo) não utiliza Detacustos neste fluxo. Mesmo quando
            // a planilha inclui relPcoItem para DSP101, não o enviamos ao SIAFI.
            // Preservar todos os vínculos de CC das demais situações, inclusive documentos mistos.
            const costs = array(raw.centroCusto).flatMap(c => {
                const relPcos = array(c.relPcoItem).filter(rel => {
                    const group = pcos.find(p => p.numSeqItem === rel.numSeqPai);
                    return !group || group.codSit !== 'DSP101';
                });
                if (!relPcos.length && !array(c.relDespesaAnular).length && !array(c.relEncargo).length) return [];
                allowed(c,['numSeqItem','codCentroCusto','mesReferencia','anoReferencia','codUgBenef','codSIORG','relPcoItem','relDespesaAnular','relEncargo'],'Centro de custo');
                requireValue(c,'numSeqItem'); requireValue(c,'codCentroCusto'); requireValue(c,'codUgBenef'); requireValue(c,'codSIORG');
                if (!(+c.mesReferencia>=1 && +c.mesReferencia<=12) || !/^20\d{2}$/.test(value(c,'anoReferencia'))) throw new Error('Referência inválida do centro de custo.');
                const link = (rel,groups,annul) => {
                    allowed(rel,['numSeqPai','numSeqItem','codNatDespDet','vlr'],'Vínculo do centro de custo');
                    const pco=groups.find(p=>p.numSeqItem===rel.numSeqPai), item=pco && pco.items.find(i=>i.numSeqItem===rel.numSeqItem);
                    // Sem natureza detalhada (leitura pelo termo), vale a que o SIAFI informar para o item.
                    if (!item || value(rel,'codNatDespDet') && !/^\d{8}$/.test(rel.codNatDespDet)) throw new Error('Vínculo inválido do centro de custo.');
                    return {...c,rel,pco,item,annul,cents:money(requireValue(rel,'vlr'))};
                };
                const charge = rel => {
                    allowed(rel,['numSeqItem','codNatDespDet','vlr'],'Vínculo do centro de custo com o encargo');
                    const e=encargos.find(x=>x.numSeqItem===rel.numSeqItem);
                    if (!e || value(rel,'codNatDespDet') && !/^\d{8}$/.test(rel.codNatDespDet)) throw new Error('Vínculo inválido do centro de custo com o encargo.');
                    return {...c,rel,pco:e.holder,item:e.self,annul:false,enc:true,cents:money(requireValue(rel,'vlr'))};
                };
                return [...relPcos.map(rel=>link(rel,pcos,false)),...array(c.relDespesaAnular).map(rel=>link(rel,annulments,true)),...array(c.relEncargo).map(charge)];
            });
            for (const p of pcos) for (const i of p.items) {
                const assigned=costs.filter(c=>c.pco===p && c.item===i);
                if (p.codSit==='DSP001' || assigned.length) matchSum(sum(assigned.map(c=>c.cents)),i.cents,'Rateio de CC × empenho ' + i.numEmpe);
            }
            for (const a of annulments) for (const i of a.items) {
                const assigned=costs.filter(c=>c.pco===a && c.item===i);
                if (assigned.length) matchSum(sum(assigned.map(c=>c.cents)),i.cents,'Rateio de CC × despesa a anular ' + i.numEmpe);
            }
            for (const e of encargos) {
                const assigned=costs.filter(c=>c.item===e.self);
                if (assigned.length) matchSum(sum(assigned.map(c=>c.cents)),e.cents,'Rateio de CC × encargo ' + e.numEmpe);
            }
            return {raw,ug,year,type,basic,creditor,gross,balance,origins,pcos,deductions,encargos,annulments,payments,costs};
        }
        const fingerprint = raw => {
            const s=Codec.stringify(raw); let h=2166136261;
            for (let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619);
            return (h>>>0).toString(16)+'-'+s.length;
        };
        // Estimativa de requisições por documento; serve apenas para o percentual de progresso.
        function plan(p) {
            let n=2+4+2*p.origins.length+3;
            p.pcos.forEach((g,i)=>{n+=(i?1:0)+1+(contractChoice(g)!==null?1:0)+2*g.items.length-1;});
            if(p.deductions.length){n+=3;p.deductions.forEach((d,i)=>{n+=(i?1:0)+2+(d.pre?2:0)+2*d.items.length;});}
            if(p.encargos.length){n+=3;p.encargos.forEach((e,i)=>{n+=(i?1:0)+4+2*e.items.length;});}
            if(p.annulments.length){n+=3+1;p.annulments.forEach(a=>{n+=2*a.items.length-1;});}
            n+=7;
            if(p.costs.length)n+=3+2*new Set(p.costs.map(c=>(c.annul?'A':c.enc?'E':'P')+c.pco.numSeqItem+'/'+c.item.numSeqItem)).size+new Set(p.costs.map(c=>c.codCentroCusto)).size;
            return n+2;
        }
        const draftName = p => ('XML' + p.year + 'NF' + p.origins[0].numDocOrigem.replace(/[^a-z0-9]/gi,'') + 'C' + p.creditor.slice(-6)).slice(0,30).toUpperCase();
        return {array,value,flag,contractChoice,sum,money,brMoney,fromBR,date,process,parse,nodeObject,prepare,plan,fingerprint,draftName,digits};
    })();
    // END CORE

// BEGIN TERMO
// Lê o Termo de Liquidação (SLDC) em PDF e monta a mesma estrutura do XML DH001.
// Nada é presumido em silêncio: o que o termo não traz vira aviso, e linha não reconhecida interrompe a leitura.
const Termo=(()=>{
 const RE={cnpj:/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/,cpf:/^\d{3}\.\d{3}\.\d{3}-\d{2}$/,date:/^(\d{2})\/(\d{2})\/(\d{4})$/,money:/^\d{1,3}(?:\.\d{3})*,\d{2}$/,account:/^\d(?:\.\d{1,2}){5,6}$/,ne:/^20\d{2}NE\d{6}$/,sit:/^[A-Z]{3}\d{3}$/,month:/^(20\d{2})-(\d{2})$/,percent:/^(\d{1,3}),(\d{1,4})\s*%$/};
 const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toUpperCase();
 const digits=s=>String(s||'').replace(/\D/g,'');
 const toMoney=s=>{if(!RE.money.test(s))throw new Error('Valor não reconhecido no termo: '+s);return s.replace(/\./g,'').replace(',','.');};
 const cents=s=>{const [a,b]=s.split('.');return Number(a)*100+Number(b);};
 const fromCents=n=>Math.trunc(n/100)+'.'+String(n%100).padStart(2,'0');
 const toDate=s=>{const m=RE.date.exec(s);if(!m)throw new Error('Data não reconhecida no termo: '+s);return m[3]+'-'+m[2]+'-'+m[1];};
 const pad=n=>String(n).padStart(2,'0');
 // A página do SIAFI altera Array.prototype (reduce, toJSON…): somas e cópias são feitas à mão.
 const sum=list=>{let total=0;for(let i=0;i<list.length;i++)total+=cents(list[i].vlr);return total;};
 const collapse=(v,key)=>{if(Array.isArray(v)){const out=[];for(let i=0;i<v.length;i++)out.push(collapse(v[i]));return out.length===1&&key!=='avisos'?out[0]:out;}if(v&&typeof v==='object'){const out={};for(const k of Object.keys(v))out[k]=collapse(v[k],k);return out;}return v;};
 // Último dia do mês anterior ao vencimento (regra observada nos XML: apuração = mês do pagamento).
 function previousMonth(iso){let y=+iso.slice(0,4),m=+iso.slice(5,7)-1;if(m===0){m=12;y--;}const last=new Date(Date.UTC(y,m,0)).getUTCDate();return {year:String(y),month:pad(m),lastDay:y+'-'+pad(m)+'-'+pad(last)};}
 // Feriados nacionais (fixos e móveis) para achar o primeiro dia útil de um mês.
 function holiday(y,m,d){
  if(['1-1','4-21','5-1','9-7','10-12','11-2','11-15','11-20','12-25'].includes(m+'-'+d))return true;
  const a=y%19,b=Math.floor(y/100),c=y%100,dd=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-dd-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,mm=Math.floor((a+11*h+22*l)/451);
  const easter=Date.UTC(y,Math.floor((h+l-7*mm+114)/31)-1,(h+l-7*mm+114)%31+1),day=Date.UTC(y,m-1,d);
  return [-48,-47,-2,60].some(offset=>easter+offset*864e5===day);
 }
 function firstBusinessDay(year,month){
  for(let d=1;d<=10;d++){const w=new Date(Date.UTC(year,month-1,d)).getUTCDay();if(w!==0&&w!==6&&!holiday(year,month,d))return year+'-'+pad(month)+'-'+pad(d);}
  throw new Error('Não foi possível achar um dia útil no início de '+pad(month)+'/'+year+'.');
 }
 function extenso(totalCents){
  const U=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'],D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  const triple=n=>{if(n===100)return 'cem';const parts=[],rest=n%100;if(n>=100)parts.push(C[Math.floor(n/100)]);if(rest>=20)parts.push(D[Math.floor(rest/10)]+(rest%10?' e '+U[rest%10]:''));else if(rest)parts.push(U[rest]);return parts.join(' e ');};
  const whole=n=>{
   if(!n)return 'zero';
   const parts=[];let rest=n;
   for(const [size,one,many]of [[1e9,'bilhão','bilhões'],[1e6,'milhão','milhões'],[1e3,'mil','mil'],[1,'','']]){const q=Math.floor(rest/size);rest%=size;if(q)parts.push({q,text:size===1e3&&q===1?'mil':triple(q)+(size>1?' '+(q===1?one:many):'')});}
   let out=parts[0].text;
   for(let i=1;i<parts.length;i++)out+=(i===parts.length-1&&(parts[i].q<100||parts[i].q%100===0)?' e ':', ')+parts[i].text;
   return out;
  };
  const reais=Math.floor(totalCents/100),centavos=totalCents%100,out=[];
  if(reais)out.push(reais===1?'um real':whole(reais)+(reais>=1e6&&reais%1e6===0?' de':'')+' reais');
  if(centavos||!reais)out.push(whole(centavos)+(centavos===1?' centavo':' centavos'));
  return out.join(' e ');
 }
 function rowsOf(items){
  const sorted=items.filter(i=>String(i.s).trim()).map(i=>({s:String(i.s).replace(/\s+/g,' ').trim(),x:i.x,y:i.y})).sort((a,b)=>b.y-a.y||a.x-b.x);
  const rows=[];
  for(const it of sorted){const last=rows[rows.length-1];if(last&&Math.abs(last.y-it.y)<=2.5)last.cells.push(it);else rows.push({y:it.y,cells:[it]});}
  for(const row of rows){row.cells.sort((a,b)=>a.x-b.x);row.text=row.cells.map(c=>c.s).join(' ');
   // As tabelas são lidas palavra a palavra, porque cada gerador de PDF agrupa o texto de um jeito
   // ("-", "R$", "10,00", "-" separados ou "-R$ 10,00-" num bloco só). "-" e "R$" são só a moldura contábil do valor.
   row.data=[];
   for(const word of row.text.split(' ')){
    const clean=word.replace(/^-?R\$/,'').replace(/^-?(\d{1,3}(?:\.\d{3})*,\d{2})-?$/,'$1');
    if(clean==='%'&&row.data.length)row.data[row.data.length-1]+='%';
    else if(clean&&!/^-+$/.test(clean))row.data.push(clean);
   }}
  return rows;
 }
 function build(pages,config={}){
  const ug=String(config.ug||'');if(!/^\d{6}$/.test(ug))throw new Error('UG emitente não identificada para ler o termo.');
  const siorg=String(config.siorg||'999999');
  const rows=pages.flatMap(rowsOf),all=rows.map(r=>r.text).join('\n');
  if(!/Termo de Liquida/i.test(all)||!/INFORMA[CÇ][OÕ]ES DO SIAFI/i.test(all))throw new Error('Este PDF não parece ser um Termo de Liquidação.');
  if(/Servi[cç]os Terceirizados\s*-\s*SLDST/i.test(all))throw new Error('termo de serviços terceirizados: use o XML da planilha (aba "7- Arquivo xml"). Esse termo não traz a divisão do valor por empenho, e as notas e o ISSQN ficam em anexos separados. Depois de carregar o XML, use "Revisar e complementar" se precisar acrescentar algo.');
  const avisos=[];
  const np=(/Termo de Liquida\S+[^\n]*?\b(20\d{2}(?:NP|RP|RB)\d{6})\b/i.exec(all)||[])[1]||'';
  const type=np?np.slice(4,6).toUpperCase():/\bN\S\s+RP\b/.test(all)?'RP':'NP';
  let sp=(/Solicita\S+ de Provid\S+\s+N\S*\s*(\d+\/20\d{2})/i.exec(all)||[])[1]||'';
  // ---- 1) Dados gerais
  const first=pages.length?rowsOf(pages[0]):[];
  const cut=first.findIndex(r=>/^2\)\s/.test(r.text)),general=cut<0?first:first.slice(0,cut);
  const after=(label,test)=>{for(const r of general){const i=r.cells.findIndex(c=>plain(c.s)===label);if(i>=0){const hit=r.cells.slice(i+1).find(c=>test.test(c.s));if(hit)return hit.s;}}return '';};
  const generalText=general.map(r=>r.text).join('\n');
  const doc=after('CNPJ',RE.cnpj)||after('CPF',RE.cpf)||after('CNPJ/CPF',/^[\d./-]{14,18}$/)||(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/.exec(generalText)||[])[0]||'';
  const creditor=digits(doc);if(![11,14].includes(creditor.length))throw new Error('CNPJ/CPF do credor não encontrado no termo.');
  const holderName=(after('NOME',/\S/)||after('RAZAO SOCIAL',/\S/)).replace(/\s+/g,' ').trim();
  const contrato=after('CONTRATO',/^\d[\w./-]*$/)||(/^Contrato\s+(\d[\w./-]*)/m.exec(generalText)||[])[1]||'';
  const bankCell=general.flatMap(r=>r.cells).map(c=>RE.date.test(c.s)?null:/^(\d{1,3})\s*\/\s*(\d[\dXx-]*)\s*\/\s*([\dXx][\w-]*)$/.exec(c.s)).find(Boolean)||/\b(\d{3})\s\/\s(\d{3,5}[\dXx-]*)\s\/\s([\dXx-]+)\b/.exec(generalText);
  // Pagamento por fatura: no lugar da conta, o termo traz o número da lista (2026LF…).
  const payList=(general.flatMap(r=>r.cells).map(c=>/^(20\d{2}LF\d{6})$/.exec(c.s)).find(Boolean)||[])[1]||'';
  if(!bankCell&&!payList)throw new Error('Dados bancários (banco / agência / conta) ou lista de faturas não encontrados no termo.');
  // Planilha de água, energia, correios, mercadoria e telefonia: o XML dela escreve " - Retenção DARF".
  const utilities=/AGUA, CORREIOS, ENERGIA/.test(plain(all));
  const obsLabel=general.flatMap(r=>r.cells).find(c=>/^OBSERVAC(?:OES|AO)\b/.test(plain(c.s)));
  if(!obsLabel)throw new Error('Campo Observações não encontrado no termo.');
  const right=general.flatMap(r=>r.cells.filter(c=>c.x>obsLabel.x+12));
  const left=Math.min(...right.filter(c=>c.s.length>20).map(c=>c.x));
  let obs=general.flatMap(r=>r.cells.filter(c=>Math.abs(c.x-left)<=3)).sort((a,b)=>b.y-a.y).map(c=>c.s).join(' ').replace(/\s+/g,' ').trim();
  // A frase final só remete aos anexos do próprio termo; não faz parte do histórico do documento hábil.
  obs=obs.replace(/\s*Documentos de Origem conforme\b.*$/i,'').trim();
  // Sobras da montagem da planilha ("186). . Período") viram um ponto só.
  obs=obs.replace(/\.(?:\s*\.)+/g,'.').replace(/\s+/g,' ').trim();
  if(!obs)throw new Error('Observações vazias no termo.');
  const periodo=(/Per[ií]odo:?\s*(20\d{2}-\d{2})/i.exec(obs)||[])[1]||'';
  if(!sp)sp=(/\(PROAD\s+(\d+\/20\d{2})\)/i.exec(obs)||/PROAD\s+(\d+\/20\d{2})/i.exec(obs)||[])[1]||'';
  // ---- Seções
  let section='',dar=null,basic=null,liquid=null,totalPco=null,totalDed=null,pendingList='',looseCosts=false;
  const origins=[],pco=[],ded=[],ads=[],enc=[],cc=[],darRows=[];
  for(const row of rows){
   const t=plain(row.text),d=row.data;
   // Vem antes dos títulos: em alguns modelos a linha do líquido cita "Principal com Orçamento".
   if(/LIQUIDO A PAGAR/.test(t)){const v=d.find(s=>RE.money.test(s));if(v)liquid=toMoney(v);continue;}
   if(/ANEXO DAR\s*-/.test(t)){section='dar';continue;}
   if(/DADOS DE DOCUMENTOS DE ORIGEM/.test(t)){section='origem';continue;}
   if(/^\d\.1\)/.test(t)){section='basico';continue;}
   if(/PRINCIPAL COM ORCAMENTO/.test(t)){section='pco';continue;}
   if(/^\d[\d.]*\)\s*ENCARGOS?\b/.test(t)){section='enc';continue;}
   if(/PRINCIPAL SEM ORCAMENTO|OUTROS LANCAMENTOS|\) ?COMPENSAC|\) ?CREDITOS?\b/.test(t)&&/^\d/.test(t)){section='fora';continue;}
   if(/^\d[\d.]*\)\s*DESPESAS? A ANULAR/.test(t)){section='ads';continue;}
   if(/^\d[\d.]*\)\s*DEDUCOES/.test(t)){if(section!=='dar')section='ded';continue;}
   if(/CENTROS? DE CUSTOS?/.test(t)&&/^\d/.test(t)){section='cc';continue;}
   if(/^\d\)\s*RESPONSAVEIS/.test(t)){section='';continue;}
   if(section==='fora'&&d.some(s=>RE.money.test(s)))throw new Error('O termo traz uma aba que o robô ainda não preenche: '+row.text);
   if(section==='basico'&&d.some(s=>RE.date.test(s))&&d.some(s=>RE.money.test(s))){
    // Colunas: Nº NP | emissão | vencimento | PROAD principal | ateste | valor.
    const dates=d.filter(s=>RE.date.test(s)),proc=d.find(s=>/^\d+\/20\d{2}$/.test(s)),value=d.filter(s=>RE.money.test(s));
    // Alguns modelos trazem uma quarta data (TRD) depois do ateste.
    if(dates.length<3||dates.length>4||value.length!==1||basic)throw new Error('Dados básicos do termo fora do formato esperado (emissão, vencimento, ateste e valor): '+row.text);
    basic={dtEmis:toDate(dates[0]),dtVenc:toDate(dates[1]),dtAteste:toDate(dates[2]),process:proc||'',vlr:toMoney(value[0])};continue;
   }
   if(section==='origem'&&RE.month.test(d[0]||'')){
    const number=d.slice(3,-1).join(' ');
    if(d.length<5||!RE.date.test(d[2])||!RE.money.test(d[d.length-1])||!number||number.length>17)throw new Error('Documento de origem fora do formato esperado: '+row.text);
    origins.push({codIdentEmit:digits(d[1]),dtEmis:toDate(d[2]),numDocOrigem:number,vlr:toMoney(d[d.length-1])});continue;
   }
   if(section==='origem'&&(RE.cnpj.test(d[0]||'')||RE.cpf.test(d[0]||''))){
    // Modelos com a nota no próprio termo: emitente | emissão | número | valor.
    const number=d.slice(2,-1).join(' ');
    if(d.length<4||!RE.date.test(d[1])||!RE.money.test(d[d.length-1])||!number||number.length>17)throw new Error('Documento de origem fora do formato esperado: '+row.text);
    origins.push({codIdentEmit:digits(d[0]),dtEmis:toDate(d[1]),numDocOrigem:number,vlr:toMoney(d[d.length-1])});continue;
   }
   if(section==='pco'){
    if(/^TOTAL\b/.test(t)){const v=d.find(s=>RE.money.test(s));if(v)totalPco=toMoney(v);continue;}
    if(RE.sit.test(d[0]||'')){
     // Com contrato: coluna Sim/Não ou conta de contrato preenchida (três contas na linha).
     // Contas vêm com pontos (3.3.2.3.1.01.00) ou, na conta de ativo de mercadoria, só com os 9 dígitos.
     const accounts=d.filter(s=>RE.account.test(s)||/^\d{9}$/.test(s)),ne=d.find(s=>RE.ne.test(s)),value=d.find(s=>RE.money.test(s)),word=plain(d[1]);
     if(!value&&!ne)continue; // linha reservada do modelo, sem lançamento
     const contract=word==='SIM'||word!=='NAO'&&accounts.length===3,found=d.slice(d.indexOf(ne)+1).find(s=>/^\d{1,2}$/.test(s)),sub=found?found.padStart(2,'0'):'';
     if(!value||!ne||!sub||accounts.length!==(contract?3:2))throw new Error('Linha do Principal com Orçamento incompleta no termo: '+row.text);
     pco.push({sit:d[0],contract,contractAccount:contract?digits(accounts[0]):'',ne,sub,vpd:digits(accounts[accounts.length-2]),payable:digits(accounts[accounts.length-1]),vlr:toMoney(value)});
    }
    continue;
   }
   if(section==='ded'){
    if(/VALOR GLOSADO/.test(t)){if(d.some(s=>RE.money.test(s)))throw new Error('O termo traz valor glosado; esse lançamento ainda não é preenchido pelo robô.');continue;}
    if(/TOTAL DEDUCOES/.test(t)){const v=d.find(s=>RE.money.test(s));if(v)totalDed=toMoney(v);continue;}
    // Lista de faturas do DOB001: pode vir na linha da dedução ou na linha vizinha da mesma célula.
    const list=(/\b(20\d{2}LF\d{6})\b/.exec(row.text)||[])[1]||'';
    if(RE.sit.test(d[0]||'')){
     const due=d.find(s=>RE.date.test(s)),values=d.filter(s=>RE.money.test(s)),codes=d.filter(s=>/^\d{3,6}$/.test(s));
     if(!values.length)continue;
     if(!due||values.length>2)throw new Error('Dedução fora do formato esperado no termo: '+row.text);
     ded.push({sit:d[0],due:toDate(due),codes,label:t,list:list||pendingList,base:values.length===2?toMoney(values[0]):'',vlr:toMoney(values[values.length-1])});pendingList='';
    }else if(list){const last=ded[ded.length-1];if(last&&/^DOB/.test(last.sit)&&!last.list)last.list=list;else pendingList=list;}
    continue;
   }
   if(section==='enc'){
    if(RE.sit.test(d[0]||'')){
     // Colunas: situação | empenho / subitem | VPD | contas a pagar | cód. retenção | alíquota | vencimento | valor.
     const accounts=d.filter(s=>RE.account.test(s)),ne=d.find(s=>RE.ne.test(s)),value=d.find(s=>RE.money.test(s)),due=d.find(s=>RE.date.test(s)),rate=d.map(s=>RE.percent.exec(s)).find(Boolean);
     if(!value&&!ne)continue;
     const tail=d.slice(d.indexOf(ne)+1),sub=tail.find(s=>/^\d{2}$/.test(s)),code=tail.find(s=>/^\d{3,6}$/.test(s)&&s!==sub);
     if(!value||!ne||!sub||accounts.length!==2||!code||!due||!rate)throw new Error('Encargo incompleto no termo: '+row.text);
     enc.push({sit:d[0],ne,sub,vpd:digits(accounts[0]),payable:digits(accounts[1]),code,rate:Number(rate[1])*100+Number(rate[2].padEnd(2,'0').slice(0,2)),due:toDate(due),vlr:toMoney(value)});
    }
    continue;
   }
   if(section==='ads'){
    if(/LIQUIDO A PAGAR/.test(t)){const v=d.find(s=>RE.money.test(s));if(v)liquid=toMoney(v);continue;}
    if(RE.sit.test(d[0]||'')){
     const accounts=d.filter(s=>RE.account.test(s)),ne=d.find(s=>RE.ne.test(s)),value=d.find(s=>RE.money.test(s));
     if(!value&&!ne)continue;
     const sub=d[d.indexOf(ne)+1];
     if(!value||!ne||!/^\d{2}$/.test(sub||'')||!accounts.length)throw new Error('Despesa a anular incompleta no termo: '+row.text);
     ads.push({sit:d[0],ne,sub,vpd:digits(accounts[0]),vlr:toMoney(value),payroll:/DESCONTO EM FOLHA/.test(t)});
    }
    continue;
   }
   if(/LIQUIDO A PAGAR/.test(t)){const v=d.find(s=>RE.money.test(s));if(v)liquid=toMoney(v);continue;}
   if(section==='cc'&&!RE.sit.test(d[0]||'')&&d.length>=3&&d.every(s=>RE.money.test(s)))looseCosts=true;
   if(section==='cc'&&RE.sit.test(d[0]||'')){
    // Trincas competência | centro | valor, e o total no fim. Centro sem valor (célula "-") é ignorado.
    const rest=d.slice(1),parts=[],total=rest.length&&RE.money.test(rest[rest.length-1])?rest.pop():'';
    while(rest.length>=2&&RE.month.test(rest[0])){
     const month=rest.shift(),code=rest.shift(),value=RE.money.test(rest[0]||'')?rest.shift():'';
     if(!/^\d{1,6}$/.test(code))throw new Error('Centro de custo fora do formato esperado: '+row.text);
     if(value)parts.push({month,code,vlr:toMoney(value)});
    }
    if(!parts.length)continue;
    if(rest.length||!total||sum(parts)!==cents(toMoney(total)))throw new Error('Rateio de centros de custo não fecha com o total da linha: '+row.text);
    cc.push({sit:d[0],parts});continue;
   }
   if(section==='dar'){
    if(RE.sit.test(d[0]||'')&&d.some(s=>RE.date.test(s))){dar={sit:d[0],due:toDate(d.find(s=>RE.date.test(s)))};continue;}
    if(d.length===8&&RE.date.test(d[1])&&RE.money.test(d[2])&&RE.percent.test(d[6])&&RE.money.test(d[7])){
     const p=RE.percent.exec(d[6]);
     darRows.push({nf:d[0],dtEmis:toDate(d[1]),vlrNf:toMoney(d[2]),city:d[3],revenue:d[4],base:toMoney(d[5]),rate:Number(p[1])+'.'+p[2].padEnd(3,'0'),vlr:toMoney(d[7])});
    }
   }
  }
  // ---- Conferências do próprio termo
  if(!basic)throw new Error('Dados básicos do SIAFI não encontrados no termo.');
  if(!basic.process)throw new Error('PROAD principal não encontrado no termo.');
  if(!origins.length)throw new Error('Documentos de origem não encontrados no termo (confira o Anexo Documentos Fiscais).');
  if(!pco.length)throw new Error('Principal com Orçamento não encontrado no termo.');
  if(liquid===null)throw new Error('Líquido a pagar não encontrado no termo.');
  const gross=cents(basic.vlr);
  if(totalPco!==null&&cents(totalPco)!==sum(pco))throw new Error('O total do Principal com Orçamento não fecha com as linhas lidas do termo.');
  if(totalDed!==null&&cents(totalDed)!==sum(ded))throw new Error('O total de deduções não fecha com as linhas lidas do termo.');
  if(gross-sum(ded)-sum(ads)!==cents(liquid))throw new Error('Bruto − deduções − despesa a anular não fecha com o líquido a pagar do termo.');
  const year=np?np.slice(0,4):basic.dtEmis.slice(0,4);
  // Observações no padrão do XML que o SIGEO gera para o mesmo termo (referência: NP da Unimed de 11/11/2026):
  //  documento hábil e OB → texto completo, com "Notas Fiscais" por extenso;
  //  DARF → "NFs … (PROAD …). <objeto resumido>. Contrato …. Período …. Retenção DARF.";
  //  DAR  → "Retenção ISSQN NF <nº> <objeto resumido>. Contrato …. Período …."
  const sentences=obs.split(/\.\s+/),head=sentences[0].replace(/\.$/,'')+'.';
  const description=sentences.slice(1).find(s=>!/^(?:Contrato|Per[ií]odo)\b/i.test(s))||'';
  let subject=description.replace(/^Presta[cç][aã]o d[eo]s?\s+/i,'').split(',')[0].replace(/\.$/,'').trim();
  subject=subject?subject.charAt(0).toUpperCase()+subject.slice(1)+'.':'';
  const closing=(contrato?' Contrato '+contrato+'.':'')+(periodo?' Período '+periodo+'.':'');
  const fullObs=obs.replace(/^NFs\b/,'Notas Fiscais');
  // Regra observada nos XML: o pré-doc repete a observação completa quando ela é curta; quando não cabe, usa a forma resumida.
  const PREDOC_FULL=234,predocObs=suffix=>(obs+suffix).length<=PREDOC_FULL?obs+suffix:head+(subject?' '+subject:'')+closing+suffix;
  const darObs=nf=>'Retenção ISSQN NF '+nf+(subject?' '+subject:'')+closing;
  // Campo da conta de passivo em cada situação (nos XML do SIGEO: DSP003 usa a classificação C).
  // Campos de VPD e de passivo em cada situação (XML do SIGEO e capturas): DSP003 → A e C; DSP901 (reembolso) → C e B.
  const CLASSES={DSP003:['numClassA','numClassC'],DSP901:['numClassC','numClassB']};
  // ---- Principal com orçamento: um grupo por situação/contrato
  const groups=[];
  for(const line of pco){
   let group=groups.find(g=>g.codSit===line.sit&&g.contract===line.contract&&g.account===line.contractAccount);
   if(!group){group={codSit:line.sit,contract:line.contract,account:line.contractAccount,lines:[]};groups.push(group);}
   group.lines.push(line);
  }
  const pcoXml=groups.map((g,gi)=>({numSeqItem:String(gi+1),codSit:g.codSit,codUgEmpe:ug,indrTemContrato:g.contract?'1':'0',...(g.contract?{numClassD:g.account,txtInscrE:creditor}:{}),
   pcoItem:g.lines.map((l,i)=>{l.pai=String(gi+1);l.seq=String(i+1);return {numSeqItem:l.seq,numEmpe:l.ne,codSubItemEmpe:l.sub,indrLiquidado:'1',vlr:l.vlr,[(CLASSES[g.codSit]||['numClassA','numClassB'])[0]]:l.vpd,[(CLASSES[g.codSit]||['numClassA','numClassB'])[1]]:l.payable};})}));
  // ---- Deduções
  const dedXml=[];let darfRef=null;
  // O DARF vem antes na ordem do SIGEO; a referência do DAR acompanha o mês de apuração do DARF.
  ded.sort((x,y)=>(/^DDF/.test(y.sit)?1:0)-(/^DDF/.test(x.sit)?1:0));
  const cpfMask=creditor.length===11?creditor.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4'):'';
  // Nos XML da Unimed o DARF leva o PROAD da solicitação; nas demais planilhas, o PROAD principal.
  const darfProcess=creditor.slice(0,8)==='16513178'&&sp?sp:basic.process;
  const taxDay=iso=>firstBusinessDay(+iso.slice(0,4),+iso.slice(5,7));
  for(const line of ded){
   if(/^DDF/.test(line.sit)){
    if(line.codes.length<1||line.codes.length>2||!line.base)throw new Error('Retenção federal sem código de retenção ou base de cálculo no termo.');
    const ref=previousMonth(line.due);darfRef=darfRef||ref;
    const suffix=/INSS/.test(line.label)?' Retenção INSS.':/IRRF|\bIR\b/.test(line.label)?' Retenção IRRF.':utilities?' - Retenção DARF':' Retenção DARF.';
    dedXml.push({numSeqItem:String(dedXml.length+1),codSit:line.sit,dtVenc:line.due,dtPgtoReceb:taxDay(line.due),codUgPgto:ug,vlr:line.vlr,txtInscrA:line.codes[0],...(line.codes[1]?{txtInscrB:line.codes[1]}:{}),
     itemRecolhimento:{numSeqItem:'1',codRecolhedor:creditor,vlr:line.vlr,vlrBaseCalculo:line.base},
     predoc:{txtObser:predocObs(suffix),predocDARF:{codTipoDARF:'DFC',codRecurso:'3',dtPrdoApuracao:ref.lastDay,txtProcesso:darfProcess}}});
   }else if(line.sit==='DOB001'){
    // Dedução paga por OB fatura (ISSQN de outros municípios), como na captura dos credenciados.
    if(!line.list)throw new Error('DOB001 sem o número da lista de faturas (2026LF…) no termo.');
    dedXml.push({numSeqItem:String(dedXml.length+1),codSit:'DOB001',dtVenc:line.due,dtPgtoReceb:line.due,codUgPgto:ug,vlr:line.vlr,
     predoc:{txtObser:predocObs(' Retenção ISSQN.'),predocOB:{codTipoOB:'OBD',codCredorDevedor:'00000000000191',codNumLista:line.list,numDomiBancFavo:{banco:'001',agencia:'1615',conta:'FATURA'},numDomiBancPgto:{banco:'001',conta:'UNICA'},txtProcesso:basic.process}}});
   }else if(line.sit==='DDR001'){
    if(!dar||!darRows.length)throw new Error('O termo tem ISSQN, mas o Anexo DAR não foi encontrado no PDF.');
    if(sum(darRows)!==cents(line.vlr))throw new Error('O Anexo DAR não fecha com o ISSQN do termo.');
    // Referência do DAR: mês de apuração do DARF; sem DARF, o mês da emissão. Pagamento: vencimento do documento hábil.
    const ref=darfRef||{month:basic.dtEmis.slice(5,7),year:basic.dtEmis.slice(0,4)};
    for(const r of darRows){
     if(!origins.some(o=>o.numDocOrigem===r.nf))throw new Error('O Anexo DAR cita a NF '+r.nf+', que não está nos documentos de origem.');
     dedXml.push({numSeqItem:String(dedXml.length+1),codSit:'DDR001',dtVenc:dar.due,dtPgtoReceb:basic.dtVenc,codUgPgto:ug,vlr:r.vlr,txtInscrA:r.city,txtInscrB:r.revenue,
      itemRecolhimento:{numSeqItem:'1',codRecolhedor:creditor,vlr:r.vlr},
      predoc:{txtObser:darObs(r.nf),predocDAR:{codRecurso:'3',mesReferencia:ref.month,anoReferencia:ref.year,codUgTmdrServ:ug,numNf:r.nf,codMuniNf:r.city,dtEmisNf:r.dtEmis,vlrNf:r.vlrNf,numAliqNf:r.rate}}});
    }
   }else throw new Error('Dedução ainda sem leitura pelo termo: '+line.sit);
  }
  // ---- Encargos (INSS patronal): base = valor do documento, conferida pela alíquota do termo.
  const encXml=enc.map((e,i)=>{
   e.seq=String(i+1);
   if(Math.abs(Math.round(gross*e.rate/10000)-cents(e.vlr))>1)throw new Error('O valor do encargo '+e.sit+' não confere com a alíquota sobre o valor do documento.');
   const ref=previousMonth(e.due);
   return {numSeqItem:e.seq,codSit:e.sit,indrLiquidado:'1',dtVenc:e.due,dtPgtoReceb:taxDay(e.due),codUgPgto:ug,vlr:e.vlr,codUgEmpe:ug,numEmpe:e.ne,codSubItemEmpe:e.sub,txtInscrA:e.code,numClassA:e.vpd,numClassB:e.payable,
    itemRecolhimento:{numSeqItem:'1',codRecolhedor:ug,vlr:e.vlr,vlrBaseCalculo:basic.vlr},
    predoc:{txtObser:(obs+' INSS Patronal.'+(holderName?' '+holderName+'.':'')+(cpfMask?' CPF '+cpfMask:'')).trim(),predocDARF:{codTipoDARF:'DFC',codRecurso:'3',dtPrdoApuracao:ref.lastDay,txtProcesso:basic.process}}};
  });
  avisos.push('Datas de pagamento não constam do termo. Usei: documento hábil'+(dedXml.some(x=>x.codSit==='DDR001')?' e ISSQN por DAR':'')+' no vencimento do documento ('+basic.dtVenc.split('-').reverse().join('/')+')'+(dedXml.some(x=>/^DDF/.test(x.codSit))||encXml.length?'; DARF no primeiro dia útil do mês do vencimento':'')+(dedXml.some(x=>x.codSit==='DOB001')?'; DOB001 no próprio vencimento':'')+'. Confira no rascunho.');
  // ---- Despesa a anular
  if(new Set(ads.map(a=>a.sit)).size>1)throw new Error('O termo traz mais de uma situação de despesa a anular.');
  const adsXml=ads.length?[{numSeqItem:'1',codSit:ads[0].sit,codUgEmpe:ug,despesaAnularItem:ads.map((a,i)=>{a.seq=String(i+1);return {numSeqItem:a.seq,numEmpe:a.ne,codSubItemEmpe:a.sub,indrLiquidado:'1',vlr:a.vlr,numClassA:a.vpd};})}]:[];
  // Informações adicionais no padrão do SIGEO; o número das OBs do desconto não consta do termo.
  let info='';
  if(ads.length&&ads.every(a=>a.payroll)){
   const total=sum(ads),text=String(Math.floor(total/100)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+String(total%100).padStart(2,'0');
   info='Desconto em folha no valor de R$'+text+' ('+extenso(total)+').';
   avisos.push('Informações adicionais: complete no rascunho o trecho "Conforme 2026OB…" com as OBs do desconto em folha, que o termo não traz.');
  }
  // ---- Centros de custo
  const ccXml=[];
  const push=(part,rel)=>{const m=RE.month.exec(part.month);ccXml.push({numSeqItem:String(ccXml.length+1),codCentroCusto:part.code,mesReferencia:m[2],anoReferencia:m[1],codUgBenef:ug,codSIORG:siorg,...rel});};
  // Uma linha de rateio por situação vale para todos os itens dela (divisão proporcional).
  // Várias linhas da mesma situação: cada linha pertence ao item de mesmo valor (ex.: Cemig com dois empenhos).
  const jobs=[],bySit=new Map();
  for(const line of cc){if(!bySit.has(line.sit))bySit.set(line.sit,[]);bySit.get(line.sit).push(line);}
  for(const [sit,lines]of bySit){
   const kind=/^ADS/.test(sit)?'ads':/^ENC/.test(sit)?'enc':'pco',every=(kind==='ads'?ads:kind==='enc'?enc:pco).filter(x=>x.sit===sit);
   if(!every.length)throw new Error('Centro de custo de '+sit+' sem lançamento correspondente no termo.');
   if(lines.length===1&&sum(lines[0].parts)===sum(every)){jobs.push({line:lines[0],kind,targets:every});continue;}
   const free=every.slice();
   for(const line of lines){
    const index=free.findIndex(x=>cents(x.vlr)===sum(line.parts));
    if(index<0)throw new Error('Rateio de centros de custo de '+sit+' (R$ '+fromCents(sum(line.parts)).replace('.',',')+') não corresponde a nenhum item lançado no termo.');
    jobs.push({line,kind,targets:free.splice(index,1)});
   }
  }
  for(const {line,kind,targets}of jobs){
   const total=sum(targets);
   // O termo dá o rateio por situação. Com mais de um item, cada centro é dividido na proporção dos itens;
   // o último item e o último centro absorvem os centavos, de modo que linhas e colunas fecham exatamente.
   const remaining=line.parts.map(p=>cents(p.vlr)),shares=[];
   targets.forEach((target,ti)=>{
    let rowLeft=cents(target.vlr);
    shares.push(line.parts.map((part,pi)=>{
     let v;
     if(ti===targets.length-1)v=remaining[pi];
     else if(pi===line.parts.length-1)v=rowLeft;
     else v=Number(BigInt(cents(part.vlr))*BigInt(cents(target.vlr))/BigInt(total));
     rowLeft-=v;remaining[pi]-=v;return v;
    }));
    if(rowLeft!==0)throw new Error('Não foi possível dividir o rateio de '+line.sit+' entre os itens sem sobra.');
   });
   if(remaining.some(v=>v!==0)||shares.some(r=>r.some(v=>v<0)))throw new Error('Não foi possível dividir o rateio de '+line.sit+' entre os itens.');
   if(targets.length>1)avisos.push('O termo traz um único rateio para '+targets.length+' itens de '+line.sit+': cada centro de custo foi dividido na proporção dos itens.');
   line.parts.forEach((part,pi)=>{
    const rels=targets.map((target,ti)=>({...(kind==='enc'?{}:{numSeqPai:kind==='ads'?'1':target.pai}),numSeqItem:target.seq,vlr:fromCents(shares[ti][pi])})).filter(r=>cents(r.vlr)>0);
    if(rels.length)push(part,kind==='ads'?{relDespesaAnular:rels}:kind==='enc'?{relEncargo:rels}:{relPcoItem:rels});
   });
  }
  if(ccXml.length)avisos.push('Natureza de despesa detalhada dos rateios: será usada a que o SIAFI informar para cada item.');
  else if(looseCosts)avisos.push('O termo traz valores de centro de custo sem situação, competência e código: o rateio NÃO foi lido. Inclua os centros de custo em "Revisar e complementar" ou no rascunho.');
  // Cabeçalho do termo, guardado só para reimprimir o termo depois de um complemento.
  const startIndex=first.findIndex(r=>/^1\)\s*INFORMA/i.test(r.text));let titulo='';
  for(let i=startIndex-1;i>=0&&!titulo;i--){const c=first[i].cells[0].s;if(c.length>8&&c===c.toUpperCase()&&/[A-ZÀ-Ú]{4}/.test(c)&&!/\d{2}\/\d{2}\/\d{4}/.test(c)&&!/TERMO DE LIQUIDA|PROAD|SOLICITA/.test(plain(c)))titulo=c;}
  const secao=((first.find(r=>/^Se[cç][aã]o de Liquida/i.test(r.cells[0].s))||{cells:[{s:''}]}).cells[0].s);
  const raw={codUgEmit:ug,anoDH:year,codTipoDH:type,origemTermo:{np,sp,nome:holderName,secao,titulo,avisos},
   dadosBasicos:{dtEmis:basic.dtEmis,dtVenc:basic.dtVenc,codUgPgto:ug,vlr:basic.vlr,txtObser:fullObs,...(info?{txtInfoAdic:info}:{}),txtProcesso:basic.process,dtAteste:basic.dtAteste,codCredorDevedor:creditor,dtPgtoReceb:basic.dtVenc,docOrigem:origins},
   pco:pcoXml,
   ...(dedXml.length?{deducao:dedXml}:{}),
   ...(encXml.length?{encargo:encXml}:{}),
   ...(adsXml.length?{despesaAnular:adsXml}:{}),
   ...(ccXml.length?{centroCusto:ccXml}:{}),
   dadosPgto:payList
    ?{codCredorDevedor:'00000000000191',vlr:liquid,predoc:{txtObser:fullObs,predocOB:{codTipoOB:'OBD',codCredorDevedor:'00000000000191',codNumLista:payList,numDomiBancFavo:{banco:'001',agencia:'1615',conta:'FATURA'},numDomiBancPgto:{banco:'001',conta:'UNICA'},txtProcesso:basic.process}}}
    :{codCredorDevedor:creditor,vlr:liquid,predoc:{txtObser:fullObs,predocOB:{codTipoOB:'OBC',codCredorDevedor:creditor,numDomiBancFavo:{banco:bankCell[1].padStart(3,'0'),agencia:bankCell[2],conta:bankCell[3]},numDomiBancPgto:{banco:'001',conta:'UNICA'},txtProcesso:basic.process}}}};
  // Mesma forma do XML: listas de um único elemento viram o próprio elemento.
  return collapse(raw);
 }
 async function read(lib,buffer,progress=()=>{},Bytes=Uint8Array){
  if(!lib||typeof lib.getDocument!=='function')throw new Error('O leitor de PDF não foi carregado. Use o XML.');
  const task=lib.getDocument({data:new Bytes(buffer),isEvalSupported:false,disableFontFace:true,useWorkerFetch:false,useSystemFonts:false,stopAtErrors:true});
  const doc=await task.promise,pages=[];
  try{
   if(doc.numPages>40)throw new Error('PDF com páginas demais para um termo de liquidação.');
   for(let n=1;n<=doc.numPages;n++){
    const page=await doc.getPage(n),content=await page.getTextContent(),list=[];
    for(let k=0;k<content.items.length;k++){const i=content.items[k];if(typeof i.str==='string')list.push({s:i.str,x:Number(i.transform[4]),y:Number(i.transform[5])});}
    pages.push(list);
    progress(n,doc.numPages);
   }
  }finally{try{await task.destroy();}catch(_){}}
  if(!pages.some(p=>p.length))throw new Error('O PDF não tem texto legível (parece digitalizado). Use o PDF gerado pelo sistema.');
  return pages;
 }
 return {build,read,rowsOf,extenso,firstBusinessDay};
})();
// END TERMO

// BEGIN EDITOR
// Painel de complemento manual: espelha as abas do SIAFI sobre o mesmo documento que o robô envia.
// Tudo o que é digitado aqui passa pela mesma conferência (Core.prepare) antes de poder ir ao SIAFI.
const Editor=(()=>{
 const A=Core.array,CLASSES={DSP003:['numClassA','numClassC'],DSP901:['numClassC','numClassB']},classes=sit=>CLASSES[sit]||['numClassA','numClassB'],BB='00000000000191';
 const PCO_SITS=['DSP001','DSP003','DSP051','DSP101','DSP201','DSP901'],DED_KINDS=[['DDF055','DARF — IN 1234 (DDF055)'],['DDF050','DARF — INSS retido (DDF050)'],['DDF054','DARF — IRRF (DDF054)'],['DDR001','ISSQN por DAR (DDR001)'],['DOB001','Dedução por OB fatura (DOB001)'],['DOB001-','Glosa por DOB001, sem pré-doc'],['DOB039','Conta vinculada por OB crédito (DOB039)']];
 const text=(o,k)=>{const v=o&&o[k];return v==null||typeof v==='object'?'':String(v).trim();};
 const pad=n=>String(n).padStart(2,'0');
 let counter=0;const uid=()=>'r'+(++counter);
 const cents=s=>{try{return Core.money(String(s||'0'));}catch(_){return NaN;}};
 const fromCents=n=>Math.trunc(n/100)+'.'+String(n%100).padStart(2,'0');
 const brl=s=>{const c=cents(s);return Number.isFinite(c)?Core.brMoney(c):String(s||'');};
 // Aceita "1.234,56", "1234,56" e "1234.56"; o que não for número segue como digitado, para a conferência apontar.
 const moneyIn=s=>{const t=String(s||'').replace(/[\sR$]/g,'');if(!t)return '';const n=/,\d{1,2}$/.test(t)?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;return /^\d+(\.\d{1,2})?$/.test(n)?n:t;};
 const brDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):String(s||'');
 const account=s=>/^\d{9}$/.test(s||'')?s.replace(/^(\d)(\d)(\d)(\d)(\d)(\d{2})(\d{2})$/,'$1.$2.$3.$4.$5.$6.$7'):String(s||'');
 const person=s=>/^\d{14}$/.test(s||'')?s.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5'):/^\d{11}$/.test(s||'')?s.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4'):String(s||'');
 const total=list=>{let n=0;for(const row of list){const c=cents(row.vlr);if(Number.isFinite(c))n+=c;}return n;};

 // ---------- documento do robô → modelo de edição
 function fromRaw(raw){
  const b=raw.dadosBasicos&&typeof raw.dadosBasicos==='object'?raw.dadosBasicos:{},meta=raw.origemTermo&&typeof raw.origemTermo==='object'&&!Array.isArray(raw.origemTermo)?raw.origemTermo:{};
  const m={type:text(raw,'codTipoDH')||'NP',ug:text(raw,'codUgEmit'),year:text(raw,'anoDH'),siorg:'999999',
   meta:{np:text(meta,'np'),sp:text(meta,'sp'),nome:text(meta,'nome'),secao:text(meta,'secao'),titulo:text(meta,'titulo'),analise:text(meta,'analise'),conferencia:text(meta,'conferencia')},
   basic:{dtEmis:text(b,'dtEmis'),dtVenc:text(b,'dtVenc'),dtAteste:text(b,'dtAteste'),dtPgtoReceb:text(b,'dtPgtoReceb'),txtProcesso:text(b,'txtProcesso'),codCredorDevedor:text(b,'codCredorDevedor'),vlr:text(b,'vlr'),txtObser:text(b,'txtObser'),txtInfoAdic:text(b,'txtInfoAdic')},
   origins:A(b.docOrigem).map(o=>({id:uid(),codIdentEmit:text(o,'codIdentEmit'),dtEmis:text(o,'dtEmis'),numDocOrigem:text(o,'numDocOrigem'),vlr:text(o,'vlr')})),
   items:[],deds:[],encs:[],ads:[],cc:[],pay:null};
  const key={},withoutCC=new Set();
  for(const g of A(raw.pco)){
   const sit=text(g,'codSit');
   for(const it of A(g.pcoItem)){
    const row={id:uid(),sit,contractAccount:text(g,'numClassD'),ne:text(it,'numEmpe'),sub:text(it,'codSubItemEmpe'),classA:text(it,classes(sit)[0]),payable:text(it,classes(sit)[1]),vlr:text(it,'vlr')};
    key['P|'+text(g,'numSeqItem')+'|'+text(it,'numSeqItem')]=row.id;if(sit==='DSP101')withoutCC.add(row.id);m.items.push(row);
   }
  }
  const tax=(d,enc)=>{
   const item=A(d.itemRecolhimento)[0]||{},pre=d.predoc&&typeof d.predoc==='object'?d.predoc:null,darf=pre&&pre.predocDARF||{},dar=pre&&pre.predocDAR||{},ob=pre&&pre.predocOB||{},sit=text(d,'codSit');
   const row={id:uid(),sit,dtVenc:text(d,'dtVenc'),dtPgtoReceb:text(d,'dtPgtoReceb'),vlr:text(d,'vlr'),inscrA:text(d,'txtInscrA'),inscrB:text(d,'txtInscrB'),base:text(item,'vlrBaseCalculo'),recolhedor:text(item,'codRecolhedor'),
    hasPre:!!pre,obs:text(pre,'txtObser'),apuracao:text(darf,'dtPrdoApuracao'),processo:text(darf,'txtProcesso')||text(ob,'txtProcesso'),
    nf:text(dar,'numNf'),nfData:text(dar,'dtEmisNf'),nfValor:text(dar,'vlrNf'),aliquota:text(dar,'numAliqNf'),mesRef:text(dar,'mesReferencia'),anoRef:text(dar,'anoReferencia'),
    lista:text(ob,'codNumLista'),favorecido:text(ob,'codCredorDevedor'),obTipo:text(ob,'codTipoOB'),obBanco:text(ob.numDomiBancFavo,'banco'),obAgencia:text(ob.numDomiBancFavo,'agencia'),obConta:text(ob.numDomiBancFavo,'conta')};
   if(enc)Object.assign(row,{ne:text(d,'numEmpe'),sub:text(d,'codSubItemEmpe'),classA:text(d,'numClassA'),payable:text(d,'numClassB')});
   return row;
  };
  for(const d of A(raw.deducao)){const row=tax(d,false);m.deds.push(row);}
  for(const e of A(raw.encargo)){const row=tax(e,true);key['E|'+text(e,'numSeqItem')]=row.id;m.encs.push(row);}
  for(const g of A(raw.despesaAnular))for(const it of A(g.despesaAnularItem)){
   const row={id:uid(),ne:text(it,'numEmpe'),sub:text(it,'codSubItemEmpe'),classA:text(it,'numClassA'),vlr:text(it,'vlr')};
   key['A|'+text(g,'numSeqItem')+'|'+text(it,'numSeqItem')]=row.id;m.ads.push(row);
  }
  for(const c of A(raw.centroCusto)){
   if(text(c,'codSIORG'))m.siorg=text(c,'codSIORG');
   const base={month:text(c,'anoReferencia')+'-'+pad(text(c,'mesReferencia')),code:text(c,'codCentroCusto')};
   for(const r of A(c.relPcoItem)){const target=key['P|'+text(r,'numSeqPai')+'|'+text(r,'numSeqItem')]||'';if(!withoutCC.has(target))m.cc.push({id:uid(),...base,target,vlr:text(r,'vlr'),ndd:text(r,'codNatDespDet')});}
   for(const r of A(c.relEncargo))m.cc.push({id:uid(),...base,target:key['E|'+text(r,'numSeqItem')]||'',vlr:text(r,'vlr'),ndd:text(r,'codNatDespDet')});
   for(const r of A(c.relDespesaAnular))m.cc.push({id:uid(),...base,target:key['A|'+text(r,'numSeqPai')+'|'+text(r,'numSeqItem')]||'',vlr:text(r,'vlr'),ndd:text(r,'codNatDespDet')});
  }
  const pay=A(raw.dadosPgto)[0]||{},pre=pay.predoc&&typeof pay.predoc==='object'?pay.predoc:{},ob=pre.predocOB||{},favo=ob.numDomiBancFavo||{},pag=ob.numDomiBancPgto||{};
  const paid=cents(text(pay,'vlr')),open=cents(m.basic.vlr)-total(m.deds)-total(m.ads)-paid;
  m.pay={saldo:Number.isFinite(open)&&open>0?fromCents(open):'',tipo:text(ob,'codTipoOB')||'OBC',favorecido:text(pay,'codCredorDevedor')||m.basic.codCredorDevedor,obs:text(pre,'txtObser')||m.basic.txtObser,lista:text(ob,'codNumLista'),banco:text(favo,'banco'),agencia:text(favo,'agencia'),conta:text(favo,'conta'),pagBanco:text(pag,'banco')||'001',pagConta:text(pag,'conta')||'UNICA',processo:text(ob,'txtProcesso')||m.basic.txtProcesso,vlr:text(pay,'vlr')};
  return m;
 }
 // Líquido = bruto − deduções − despesa a anular − saldo que fica para pagamento posterior.
 function liquid(m){const gross=cents(m.basic.vlr),later=m.pay&&m.pay.saldo?cents(m.pay.saldo):0;return Number.isFinite(gross)&&Number.isFinite(later)?gross-total(m.deds)-total(m.ads)-later:NaN;}

 // ---------- modelo de edição → documento do robô
 function toRaw(m){
  const ug=m.ug,creditor=m.basic.codCredorDevedor,put=(o,k,v)=>{if(v!==''&&v!=null)o[k]=v;return o;};
  const raw={codUgEmit:ug,anoDH:m.year||m.basic.dtEmis.slice(0,4),codTipoDH:m.type,origemTermo:{...m.meta,avisos:['Documento complementado no painel de edição.'],editado:'1'}};
  const b={dtEmis:m.basic.dtEmis,dtVenc:m.basic.dtVenc,codUgPgto:ug,vlr:m.basic.vlr,txtObser:m.basic.txtObser};
  put(b,'txtInfoAdic',m.basic.txtInfoAdic);put(b,'txtProcesso',m.basic.txtProcesso);put(b,'dtAteste',m.basic.dtAteste);b.codCredorDevedor=creditor;put(b,'dtPgtoReceb',m.basic.dtPgtoReceb);
  b.docOrigem=m.origins.map(o=>({codIdentEmit:o.codIdentEmit,dtEmis:o.dtEmis,numDocOrigem:o.numDocOrigem,vlr:o.vlr}));
  raw.dadosBasicos=b;
  // Principal: um grupo por situação + conta de contrato, na ordem em que aparecem.
  const groups=[],ref={};
  for(const row of m.items){
   let g=groups.find(x=>x.sit===row.sit&&x.account===row.contractAccount);
   if(!g){g={sit:row.sit,account:row.contractAccount,rows:[]};groups.push(g);}
   g.rows.push(row);ref[row.id]={kind:'P',pai:String(groups.indexOf(g)+1),seq:String(g.rows.length),sit:row.sit};
  }
  raw.pco=groups.map((g,gi)=>{
   const head={numSeqItem:String(gi+1),codSit:g.sit,codUgEmpe:ug,indrTemContrato:g.account?'1':'0'};
   if(g.account){if(g.sit==='DSP001'){head.numClassD=g.account;head.txtInscrE=creditor;}else{head.txtInscrD=creditor;head.numClassD=g.account;}}
   head.pcoItem=g.rows.map((row,i)=>put(put({numSeqItem:String(i+1),numEmpe:row.ne,codSubItemEmpe:row.sub,indrLiquidado:'1',vlr:row.vlr},classes(g.sit)[0],row.classA),classes(g.sit)[1],row.payable));
   return head;
  });
  const predocDARF=row=>({txtObser:row.obs,predocDARF:put(put({codTipoDARF:'DFC',codRecurso:'3'},'dtPrdoApuracao',row.apuracao),'txtProcesso',row.processo)});
  const deds=m.deds.map((row,i)=>{
   const d={numSeqItem:String(i+1),codSit:row.sit};put(d,'dtVenc',row.dtVenc);put(d,'dtPgtoReceb',row.dtPgtoReceb);d.codUgPgto=ug;d.vlr=row.vlr;
   if(row.sit==='DOB039'){
    d.txtInscrA=row.inscrA||creditor;
    d.predoc={txtObser:row.obs,predocOB:put({codTipoOB:'OBC',codCredorDevedor:row.favorecido||creditor,numDomiBancFavo:{banco:row.obBanco,agencia:row.obAgencia,conta:row.obConta},numDomiBancPgto:{conta:'UNICA'}},'txtProcesso',row.processo)};
    return d;
   }
   if(row.sit==='DOB001'){
    if(row.hasPre)d.predoc={txtObser:row.obs,predocOB:put({codTipoOB:'OBD',codCredorDevedor:row.favorecido||BB,codNumLista:row.lista,numDomiBancFavo:{banco:'001',agencia:'1615',conta:'FATURA'},numDomiBancPgto:{banco:'001',conta:'UNICA'}},'txtProcesso',row.processo)};
    return d;
   }
   put(d,'txtInscrA',row.inscrA);put(d,'txtInscrB',row.inscrB);
   d.itemRecolhimento=put({numSeqItem:'1',codRecolhedor:row.recolhedor||creditor,vlr:row.vlr},'vlrBaseCalculo',row.base);
   d.predoc=row.sit==='DDR001'?{txtObser:row.obs,predocDAR:{codRecurso:'3',mesReferencia:row.mesRef,anoReferencia:row.anoRef,codUgTmdrServ:ug,numNf:row.nf,codMuniNf:row.inscrA,dtEmisNf:row.nfData,vlrNf:row.nfValor,numAliqNf:row.aliquota}}:predocDARF(row);
   return d;
  });
  if(deds.length)raw.deducao=deds;
  const encs=m.encs.map((row,i)=>{
   ref[row.id]={kind:'E',seq:String(i+1)};
   const e={numSeqItem:String(i+1),codSit:row.sit,indrLiquidado:'1'};put(e,'dtVenc',row.dtVenc);put(e,'dtPgtoReceb',row.dtPgtoReceb);
   Object.assign(e,{codUgPgto:ug,vlr:row.vlr,codUgEmpe:ug,numEmpe:row.ne,codSubItemEmpe:row.sub});put(e,'txtInscrA',row.inscrA);put(e,'numClassA',row.classA);put(e,'numClassB',row.payable);
   e.itemRecolhimento=put({numSeqItem:'1',codRecolhedor:row.recolhedor||ug,vlr:row.vlr},'vlrBaseCalculo',row.base);e.predoc=predocDARF(row);
   return e;
  });
  if(encs.length)raw.encargo=encs;
  if(m.ads.length)raw.despesaAnular=[{numSeqItem:'1',codSit:'ADS001',codUgEmpe:ug,despesaAnularItem:m.ads.map((row,i)=>{ref[row.id]={kind:'A',pai:'1',seq:String(i+1)};return put({numSeqItem:String(i+1),numEmpe:row.ne,codSubItemEmpe:row.sub,indrLiquidado:'1',vlr:row.vlr},'numClassA',row.classA);})}];
  const costs=[];
  for(const row of m.cc){
   const target=ref[row.target];if(!target)throw new Error('Há um rateio de centro de custo sem lançamento escolhido.');
   if(target.sit==='DSP101')continue; // Nunca produzir rateio para DSP101, nem no complemento manual.
   const month=/^(20\d{2})-(\d{1,2})$/.exec(row.month)||['','',''];
   const rel=put(put(target.kind==='E'?{numSeqItem:target.seq}:{numSeqPai:target.pai,numSeqItem:target.seq},'codNatDespDet',row.ndd),'vlr',row.vlr);
   costs.push({numSeqItem:String(costs.length+1),codCentroCusto:row.code,mesReferencia:month[2]?pad(month[2]):'',anoReferencia:month[1],codUgBenef:ug,codSIORG:m.siorg,[target.kind==='E'?'relEncargo':target.kind==='A'?'relDespesaAnular':'relPcoItem']:rel});
  }
  if(costs.length)raw.centroCusto=costs;
  const net=liquid(m),fatura=m.pay.tipo==='OBD',favored=fatura?(m.pay.favorecido&&m.pay.favorecido!==creditor?m.pay.favorecido:BB):creditor;
  const ob={codTipoOB:m.pay.tipo,codCredorDevedor:favored};
  if(fatura){ob.codNumLista=m.pay.lista;ob.numDomiBancFavo={banco:'001',agencia:'1615',conta:'FATURA'};}
  else ob.numDomiBancFavo={banco:/^\d{1,2}$/.test(m.pay.banco)?m.pay.banco.padStart(3,'0'):m.pay.banco,agencia:m.pay.agencia,conta:m.pay.conta};
  ob.numDomiBancPgto={banco:m.pay.pagBanco||'001',conta:m.pay.pagConta||'UNICA'};put(ob,'txtProcesso',m.pay.processo);
  raw.dadosPgto={codCredorDevedor:favored,vlr:Number.isFinite(net)&&net>=0?fromCents(net):m.pay.vlr,predoc:{txtObser:m.pay.obs,predocOB:ob}};
  return raw;
 }
 function check(m){
  try{const raw=toRaw(m),p=Core.prepare(raw);return {ok:true,raw,p};}
  catch(error){return {ok:false,message:error&&error.message?error.message:String(error)};}
 }
 function targets(m){
  const list=[];
  for(const row of m.items)list.push({id:row.id,label:row.sit+' · '+(row.ne||'sem empenho')+'/'+(row.sub||'--')+' · R$ '+brl(row.vlr),vlr:row.vlr,sit:row.sit,ne:row.ne});
  for(const row of m.encs)list.push({id:row.id,label:row.sit+' · '+(row.ne||'sem empenho')+'/'+(row.sub||'--')+' · R$ '+brl(row.vlr),vlr:row.vlr,sit:row.sit,ne:row.ne});
  for(const row of m.ads)list.push({id:row.id,label:'ADS001 · '+(row.ne||'sem empenho')+'/'+(row.sub||'--')+' · R$ '+brl(row.vlr),vlr:row.vlr,sit:'ADS001',ne:row.ne});
  return list;
 }

 const CSS=`
.sred{--ink:#16231f;--muted:#5d6f69;--line:#cdd8d2;--paper:#f6f4ee;--card:#fffdf8;--green:#075c51;--green2:#13866d;--warn:#9a4a12;font:13px/1.45 "Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:var(--ink);background:var(--paper);min-height:100vh;box-sizing:border-box;padding:0 0 96px}
.sred *{box-sizing:border-box}.sred [hidden]{display:none!important}
.sred header{position:sticky;top:0;z-index:5;background:var(--green);color:#fff;padding:10px 22px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.sred header h1{font-size:15px;margin:0;font-weight:600;letter-spacing:.01em;flex:1;min-width:220px}.sred header small{display:block;font-weight:400;opacity:.8;font-size:11.5px}
.sred button{font:inherit;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:6px;padding:6px 11px;cursor:pointer}.sred button:hover{border-color:var(--green2)}.sred button:focus-visible,.sred input:focus-visible,.sred select:focus-visible,.sred textarea:focus-visible{outline:2px solid var(--green2);outline-offset:1px}
.sred button:disabled{opacity:.5;cursor:not-allowed}.sred header button{border-color:#ffffff55;background:transparent;color:#fff}.sred header button.go{background:#fff;color:var(--green);font-weight:600;border-color:#fff}
.sred main{max-width:1180px;margin:0 auto;padding:16px 22px}
.sred section{background:var(--card);border:1px solid var(--line);border-radius:8px;margin:0 0 14px;padding:12px 14px 14px}
.sred h2{font-size:11.5px;text-transform:uppercase;letter-spacing:.09em;color:var(--green);margin:0 0 10px;display:flex;align-items:center;gap:10px}.sred h2 span{flex:1}.sred h2 em{font-style:normal;color:var(--muted);letter-spacing:0;text-transform:none;font-variant-numeric:tabular-nums}
.sred .row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-end;padding:8px 0;border-top:1px dashed var(--line)}.sred .row:first-of-type{border-top:0;padding-top:0}
.sred label{display:flex;flex-direction:column;gap:2px;font-size:10.5px;color:var(--muted);flex:1 1 120px;min-width:0}.sred label.w1{flex:0 1 74px}.sred label.w2{flex:0 1 128px}.sred label.w3{flex:1 1 200px}.sred label.wide{flex:1 1 100%}
.sred input,.sred select,.sred textarea{font:inherit;color:var(--ink);border:1px solid var(--line);border-radius:5px;padding:5px 7px;background:#fff;width:100%;min-width:0}.sred textarea{min-height:52px;resize:vertical}
.sred input.money{text-align:right;font-variant-numeric:tabular-nums}.sred input[readonly]{background:#eef2ef;color:var(--muted)}
.sred .tag{font-weight:700;color:var(--green);font-size:12px;flex:0 0 62px;align-self:center}.sred .del{flex:0 0 auto;color:var(--warn);border-color:transparent;background:transparent;padding:5px 6px}.sred .add{margin-top:8px}
.sred .hint{color:var(--muted);font-size:11.5px;margin:6px 0 0}
.sred footer{position:fixed;left:0;right:0;bottom:0;background:#fffdf8;border-top:2px solid var(--green);padding:9px 22px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;z-index:6}
.sred footer .eq{display:flex;gap:14px;font-variant-numeric:tabular-nums;flex-wrap:wrap}.sred footer .eq div{display:flex;flex-direction:column;font-size:10.5px;color:var(--muted)}.sred footer .eq b{font-size:14px;color:var(--ink)}.sred footer .eq i{font-style:normal;align-self:flex-end;color:var(--muted);padding-bottom:1px}
.sred footer .msg{flex:1;min-width:220px;font-size:12.5px}.sred footer .msg.ok{color:var(--green)}.sred footer .msg.bad{color:var(--warn);font-weight:600}
.sred .termo{background:#fff;color:#000;max-width:800px;margin:18px auto;padding:26px 30px;border:1px solid var(--line);font:10.5px/1.35 Arial,Helvetica,sans-serif}
.sred .termo h3{text-align:center;font-size:13px;margin:0}.sred .termo h4{text-align:center;font-size:12px;margin:2px 0}.sred .termo .band{background:#bdbdbd;text-align:center;font-weight:700;padding:2px;margin:2px 0 10px}
.sred .termo h5{font-size:10.5px;margin:12px 0 3px;border-bottom:1px solid #000}.sred .termo table{width:100%;border-collapse:collapse;margin:0 0 4px}.sred .termo th,.sred .termo td{border:1px solid #000;padding:2px 4px;text-align:center;vertical-align:middle}
.sred .termo th{font-size:9.5px}.sred .termo td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.sred .termo td.l{text-align:left}.sred .termo tr.t td{font-weight:700;background:#e6e6e6}
.sred .termo .net{display:flex;justify-content:space-between;background:#bdbdbd;font-weight:700;font-size:12px;padding:3px 6px;margin:6px 0}.sred .termo .foot{margin-top:14px;color:#555;font-size:9px}
@media print{.sred{background:#fff;padding:0}.sred header,.sred footer,.sred main{display:none!important}.sred .termo{border:0;margin:0;max-width:none;padding:0}@page{size:A4;margin:14mm}}
@media (prefers-reduced-motion:no-preference){.sred button{transition:border-color .12s}}`;

 function mount(doc,host,options){
  const m=fromRaw(options.raw),win=doc.defaultView;let timer=0,last=null,view='edit';
  const h=(tag,props,...kids)=>{const el=doc.createElement(tag);if(props)for(const k of Object.keys(props)){if(k==='class')el.className=props[k];else if(k==='text')el.textContent=props[k];else if(k.slice(0,2)==='on')el.addEventListener(k.slice(2),props[k]);else if(props[k]!==false&&props[k]!=null)el.setAttribute(k,props[k]===true?'':props[k]);}for(const kid of kids)if(kid!=null)el.appendChild(typeof kid==='string'?doc.createTextNode(kid):kid);return el;};
  const style=doc.createElement('style');style.textContent=CSS;(host.nodeType===11?host:(doc.head||doc.documentElement)).appendChild(style);
  const root=h('div',{class:'sred'}),main=h('main'),sheet=h('div',{class:'termo',hidden:true});
  const status=h('div',{class:'msg',role:'status','aria-live':'polite'}),equation=h('div',{class:'eq'});
  const apply=h('button',{class:'go',type:'button',text:'Aplicar ao robô',onclick:()=>{const r=check(m);if(!r.ok){refresh();return;}options.onApply(r.raw);}});
  const toggle=h('button',{type:'button',text:'Gerar termo',onclick:()=>{view=view==='edit'?'termo':'edit';paint();}});
  const print=h('button',{type:'button',text:'Imprimir / salvar PDF',hidden:true,onclick:()=>{try{win.print();}catch(_){}}});
  const save=h('button',{type:'button',text:'Salvar em arquivo',onclick:()=>{
   let raw;try{raw=toRaw(m);}catch(error){status.className='msg bad';status.textContent=error.message;return;}
   const name=('documento-'+(m.origins[0]?m.origins[0].numDocOrigem:'siafi')+'.json').replace(/[^\w.-]+/g,'_');
   try{const url=win.URL.createObjectURL(new win.Blob([Codec.stringify({formato:'sigeo-siafi-documento',versao:1,documentos:[raw]})],{type:'application/json'})),a=h('a',{href:url,download:name});root.appendChild(a);a.click();a.remove();win.setTimeout(()=>win.URL.revokeObjectURL(url),4000);}
   catch(error){status.className='msg bad';status.textContent='Não foi possível salvar o arquivo: '+error.message;}
  }});
  const title=h('h1',null,'Complemento manual',h('small',{text:(options.label||'Documento')+' · nada vai ao SIAFI até você aplicar e salvar o rascunho no robô'}));
  const close=typeof options.onClose==='function'?h('button',{type:'button',text:'Fechar sem aplicar',onclick:options.onClose}):null;
  root.append(h('header',null,title,save,toggle,print,...(close?[close]:[]),apply),main,sheet,h('footer',null,equation,status));
  host.appendChild(root);

  const changed=()=>{win.clearTimeout(timer);timer=win.setTimeout(refresh,160);};
  function field(label,obj,key,kind,cls,extra){
   let input;
   if(kind==='select'){input=h('select');for(const opt of extra){const [v,t]=Array.isArray(opt)?opt:[opt,opt];const o=h('option',{value:v,text:t});input.appendChild(o);}input.value=obj[key];input.addEventListener('change',()=>{obj[key]=input.value;if(cls==='rebuild'||(extra&&extra.rebuild))build();else changed();});}
   else if(kind==='area'){input=h('textarea');input.value=obj[key]||'';input.addEventListener('input',()=>{obj[key]=input.value.replace(/\s+/g,' ').trim();changed();});}
   else{
    input=h('input',{type:kind==='date'?'date':kind==='month'?'month':'text',class:kind==='money'?'money':null,inputmode:kind==='money'?'decimal':kind==='digits'?'numeric':null,autocomplete:'off'});
    input.value=kind==='money'?(obj[key]?brl(obj[key]):''):(obj[key]||'');
    input.addEventListener('input',()=>{obj[key]=kind==='money'?moneyIn(input.value):kind==='digits'?input.value.replace(/\D/g,''):input.value.trim();changed();});
    if(kind==='money')input.addEventListener('blur',()=>{if(Number.isFinite(cents(obj[key]))&&obj[key]!=='')input.value=brl(obj[key]);});
   }
   return h('label',{class:cls&&cls!=='rebuild'?cls:null},label,input);
  }
  const remove=(list,row,after)=>h('button',{class:'del',type:'button',title:'Excluir esta linha','aria-label':'Excluir esta linha',text:'✕',onclick:()=>{const i=list.indexOf(row);if(i>=0)list.splice(i,1);if(after)after(row);build();}});
  const dropCosts=row=>{m.cc=m.cc.filter(c=>c.target!==row.id);};
  const section=(name,sum,rows,addLabel,add,hint)=>h('section',null,h('h2',null,h('span',{text:name}),sum!=null?h('em',{text:'R$ '+Core.brMoney(sum)}):null),...rows,addLabel?h('button',{class:'add',type:'button',text:'+ '+addLabel,onclick:()=>{add();build();}}):null,hint?h('p',{class:'hint',text:hint}):null);

  function build(){
   const b=m.basic,parts=[];
   parts.push(section('Dados básicos',null,[
    h('div',{class:'row'},field('Tipo',m,'type','select','w1',['NP','RP','RB']),field('Credor (CNPJ/CPF)',b,'codCredorDevedor','digits','w2'),field('Nome / razão social (só no termo)',m.meta,'nome','text','w3'),field('Valor do documento',b,'vlr','money','w2')),
    h('div',{class:'row'},field('Emissão contábil',b,'dtEmis','date','w2'),field('Vencimento',b,'dtVenc','date','w2'),field('Ateste',b,'dtAteste','date','w2'),field('Pagamento previsto',b,'dtPgtoReceb','date','w2'),field('Processo',b,'txtProcesso','text','w2')),
    h('div',{class:'row'},field('Observação',b,'txtObser','area','wide')),
    h('div',{class:'row'},field('Informações adicionais',b,'txtInfoAdic','area','wide'))]));
   parts.push(section('Documentos de origem',total(m.origins),m.origins.map(o=>h('div',{class:'row'},field('Emitente',o,'codIdentEmit','digits','w2'),field('Emissão',o,'dtEmis','date','w2'),field('Número',o,'numDocOrigem','text'),field('Valor',o,'vlr','money','w2'),remove(m.origins,o))),
    'Documento de origem',()=>m.origins.push({id:uid(),codIdentEmit:b.codCredorDevedor,dtEmis:'',numDocOrigem:'',vlr:''})));
   parts.push(section('Principal com orçamento',total(m.items),m.items.map(row=>h('div',{class:'row'},field('Situação',row,'sit','select','rebuild',PCO_SITS.includes(row.sit)?PCO_SITS:[row.sit,...PCO_SITS]),field('Conta de contrato',row,'contractAccount','digits','w2'),field('Empenho',row,'ne','text','w2'),field('Subitem',row,'sub','digits','w1'),field(row.sit==='DSP201'?'Conta de ativo':'VPD',row,'classA','digits','w2'),field('Contas a pagar',row,'payable','digits','w2'),field('Valor',row,'vlr','money','w2'),remove(m.items,row,dropCosts))),
    'Empenho',()=>{const prev=m.items[0]||{};m.items.push({id:uid(),sit:prev.sit||'DSP001',contractAccount:prev.contractAccount||'',ne:'',sub:prev.sub||'',classA:prev.classA||'',payable:prev.payable||'213110400',vlr:''});},
    'Linhas com a mesma situação e a mesma conta de contrato formam um grupo no SIAFI. Contas com 9 dígitos, sem pontos.'));
   // Deduções
   const kind=h('select',{'aria-label':'Tipo de dedução a incluir'});for(const [v,t]of DED_KINDS)kind.appendChild(h('option',{value:v,text:t}));
   const addDed=h('button',{class:'add',type:'button',text:'+ Dedução',onclick:()=>{
    const sit=kind.value.replace('-',''),due=m.deds.length?m.deds[m.deds.length-1].dtVenc:'';
    m.deds.push({id:uid(),sit,dtVenc:due,dtPgtoReceb:'',vlr:'',inscrA:'',inscrB:'',base:'',recolhedor:b.codCredorDevedor,hasPre:kind.value!=='DOB001-',obs:b.txtObser,apuracao:'',processo:b.txtProcesso,nf:m.origins[0]?m.origins[0].numDocOrigem:'',nfData:m.origins[0]?m.origins[0].dtEmis:'',nfValor:m.origins[0]?m.origins[0].vlr:'',aliquota:'',mesRef:b.dtEmis.slice(5,7),anoRef:b.dtEmis.slice(0,4),lista:'',favorecido:sit==='DOB039'?b.codCredorDevedor:BB,obTipo:sit==='DOB039'?'OBC':'',obBanco:'',obAgencia:'',obConta:''});if(sit==='DOB039'){const row=m.deds[m.deds.length-1];row.inscrA=b.codCredorDevedor;row.processo='';}build();}});
   parts.push(h('section',null,h('h2',null,h('span',{text:'Deduções'}),h('em',{text:'R$ '+Core.brMoney(total(m.deds))})),...m.deds.map(row=>{
    const common=[h('span',{class:'tag',text:row.sit}),field('Vencimento',row,'dtVenc','date','w2'),field('Pagamento',row,'dtPgtoReceb','date','w2')];
    let specific;
    if(row.sit==='DOB039')specific=[field('Inscrição (credor)',row,'inscrA','digits','w2'),field('Banco',row,'obBanco','digits','w1'),field('Agência',row,'obAgencia','text','w1'),field('Conta vinculada',row,'obConta','text','w2')];
    else if(row.sit==='DOB001')specific=row.hasPre?[field('Lista de faturas',row,'lista','text','w2'),field('Favorecido',row,'favorecido','digits','w2'),field('Processo',row,'processo','text','w2')]:[h('span',{class:'hint',text:'sem pré-doc (glosa)'})];
    else if(row.sit==='DDR001')specific=[field('Município',row,'inscrA','digits','w1'),field('Receita',row,'inscrB','digits','w1'),field('NF',row,'nf','text','w1'),field('Emissão NF',row,'nfData','date','w2'),field('Valor NF',row,'nfValor','money','w2'),field('Alíquota %',row,'aliquota','text','w1'),field('Mês ref.',row,'mesRef','digits','w1'),field('Ano ref.',row,'anoRef','digits','w1')];
    else specific=[field('Cód. receita',row,'inscrA','digits','w1'),field('Natureza rend.',row,'inscrB','digits','w1'),field('Base de cálculo',row,'base','money','w2'),field('Apuração',row,'apuracao','date','w2'),field('Processo',row,'processo','text','w2')];
    return h('div',{class:'row'},...common,...specific,field('Valor',row,'vlr','money','w2'),remove(m.deds,row),row.sit==='DOB001'&&!row.hasPre?null:field('Observação do pré-doc',row,'obs','area','wide'));
   }),h('div',{class:'row'},h('label',{class:'w3'},'Incluir',kind),addDed)));
   parts.push(section('Encargos',total(m.encs),m.encs.map(row=>h('div',{class:'row'},h('span',{class:'tag',text:row.sit}),field('Empenho',row,'ne','text','w2'),field('Subitem',row,'sub','digits','w1'),field('VPD',row,'classA','digits','w2'),field('Contas a pagar',row,'payable','digits','w2'),field('Cód. receita',row,'inscrA','digits','w1'),field('Vencimento',row,'dtVenc','date','w2'),field('Pagamento',row,'dtPgtoReceb','date','w2'),field('Apuração',row,'apuracao','date','w2'),field('Base de cálculo',row,'base','money','w2'),field('Valor',row,'vlr','money','w2'),remove(m.encs,row,dropCosts),field('Observação do pré-doc',row,'obs','area','wide'))),
    'Encargo ENC101',()=>m.encs.push({id:uid(),sit:'ENC101',ne:'',sub:'',classA:'',payable:'',inscrA:'',inscrB:'',dtVenc:'',dtPgtoReceb:'',apuracao:'',base:b.vlr,vlr:'',recolhedor:m.ug,hasPre:true,obs:b.txtObser,processo:b.txtProcesso}),'O encargo não entra no líquido; o recolhedor é a própria UG.'));
   parts.push(section('Despesa a anular',total(m.ads),m.ads.map(row=>h('div',{class:'row'},h('span',{class:'tag',text:'ADS001'}),field('Empenho',row,'ne','text','w2'),field('Subitem',row,'sub','digits','w1'),field('VPD',row,'classA','digits','w2'),field('Valor',row,'vlr','money','w2'),remove(m.ads,row,dropCosts))),
    'Despesa a anular',()=>{const first=m.items[0]||{};m.ads.push({id:uid(),ne:first.ne||'',sub:first.sub||'',classA:first.classA||'',vlr:''});},'Abate do líquido. O empenho e o subitem precisam existir no principal.'));
   const list=targets(m).filter(t=>t.sit!=='DSP101'),options_=[['','— escolha o lançamento —'],...list.map(t=>[t.id,t.label])];
   const forbidden=new Set(m.items.filter(item=>item.sit==='DSP101').map(item=>item.id));
   m.cc=m.cc.filter(c=>!forbidden.has(c.target));
   if(list.length)parts.push(section('Centros de custo',total(m.cc),m.cc.map(row=>h('div',{class:'row'},field('Lançamento',row,'target','select','w3',options_),field('Competência',row,'month','month','w2'),field('Centro de custo',row,'code','digits','w1'),field('Valor',row,'vlr','money','w2'),remove(m.cc,row))),
    'Centro de custo',()=>{const prev=m.cc[m.cc.length-1]||{};m.cc.push({id:uid(),target:prev.target||(list[0]?list[0].id:''),month:prev.month||'',code:'',vlr:'',ndd:''});},'A soma dos centros de cada lançamento precisa fechar com o valor dele.'));
   const p=m.pay,net=liquid(m),shown={vlr:Number.isFinite(net)&&net>=0?fromCents(net):''};
   const netField=field('Líquido (calculado)',shown,'vlr','money','w2');netField.lastChild.readOnly=true;netField.lastChild.setAttribute('data-net','1');
   parts.push(section('Pagamento',null,[h('div',{class:'row'},field('Tipo de OB',p,'tipo','select','rebuild',[['OBC','OB crédito (OBC)'],['OBD','OB fatura (OBD)']]),...(p.tipo==='OBD'?[field('Lista de faturas',p,'lista','text','w2')]:[field('Banco',p,'banco','digits','w1'),field('Agência',p,'agencia','text','w1'),field('Conta',p,'conta','text','w2')]),field('Processo',p,'processo','text','w2'),field('Saldo a pagar depois',p,'saldo','money','w2'),netField),h('div',{class:'row'},field('Observação do pré-doc',p,'obs','area','wide'))]));
   parts.push(section('Responsáveis (só no termo)',null,[h('div',{class:'row'},field('Responsável pela análise',m.meta,'analise','text'),field('Responsável pela conferência',m.meta,'conferencia','text'))]));
   main.replaceChildren(...parts);refresh();
  }
  function refresh(){
   last=check(m);
   const gross=cents(m.basic.vlr),net=liquid(m),cell=(label,value)=>h('div',null,label,h('b',{text:Number.isFinite(value)&&value>=0?Core.brMoney(value):'—'}));
   equation.replaceChildren(cell('Bruto',gross),h('i',{text:'−'}),cell('Deduções',total(m.deds)),h('i',{text:'−'}),cell('A anular',total(m.ads)),...(m.pay.saldo?[h('i',{text:'−'}),cell('Saldo p/ depois',cents(m.pay.saldo))]:[]),h('i',{text:'='}),cell('Líquido',net),...(m.encs.length?[h('i',{text:'·'}),cell('Encargos',total(m.encs))]:[]));
   status.className='msg '+(last.ok?'ok':'bad');status.textContent=last.ok?'Fecha. Pode aplicar ao robô.':last.message;apply.disabled=!last.ok;
   const netInput=main.querySelector('input[data-net]');if(netInput)netInput.value=Number.isFinite(net)&&net>=0?Core.brMoney(net):'';
   for(const em of main.querySelectorAll('h2 em')){const name=em.previousSibling.textContent,map={'Documentos de origem':m.origins,'Principal com orçamento':m.items,'Deduções':m.deds,'Encargos':m.encs,'Despesa a anular':m.ads,'Centros de custo':m.cc};if(map[name])em.textContent='R$ '+Core.brMoney(total(map[name]));}
  }
  function paint(){
   const termo=view==='termo';main.hidden=termo;sheet.hidden=!termo;print.hidden=!termo;toggle.textContent=termo?'Voltar à edição':'Gerar termo';
   if(termo)sheet.replaceChildren(...termoNodes(m,h,options));
  }
  build();paint();
  return {model:m,check:()=>check(m),build,refresh,root};
 }

 // ---------- termo de liquidação a partir do que está no painel
 function termoNodes(m,h,options){
  const b=m.basic,money=s=>s===''?'':'R$ '+brl(s),tbl=(heads,rows,foot)=>h('table',null,h('thead',null,h('tr',null,...heads.map(t=>h('th',{text:t})))),h('tbody',null,...rows.map(cells=>h('tr',null,...cells.map(c=>typeof c==='object'&&c&&c.n!=null?h('td',{class:'n',text:c.n}):typeof c==='object'&&c&&c.l!=null?h('td',{class:'l',text:c.l}):h('td',{text:String(c==null?'':c)})))),...(foot?[h('tr',{class:'t'},...foot.map(c=>typeof c==='object'&&c&&c.n!=null?h('td',{class:'n',text:c.n}):h('td',{text:String(c==null?'':c)})))]:[])));
  const span=(n,textValue)=>({span:n,text:textValue});
  const out=[],net=liquid(m),list=targets(m),byId={};for(const t of list)byId[t.id]=t;
  let sectionNumber=2;const next=name=>'4.'+(++sectionNumber)+') '+name;
  const rate=row=>{const base=cents(row.base),v=cents(row.vlr);return base>0&&Number.isFinite(v)?(v*100/base).toFixed(2).replace('.',',')+'%':'';};
  out.push(h('h3',{text:m.meta.secao||'Seção de Liquidação de Despesas de Custeio - SLDC'}),h('h4',{text:'Termo de Liquidação Nº '+(m.meta.np||'— (a registrar)')}),m.meta.sp?h('h4',{text:'Solicitação de Providência Nº '+m.meta.sp}):null,h('div',{class:'band',text:m.meta.titulo||(m.type==='RP'?'PAGAMENTO DE AUTÔNOMO':'LIQUIDAÇÃO DE DESPESA')}));
  out.push(h('h5',{text:'1) INFORMAÇÕES GERAIS - DADOS BÁSICOS'}),tbl([b.codCredorDevedor.length===11?'CPF':'CNPJ',b.codCredorDevedor.length===11?'Nome':'Razão Social','Dados Bancários','Observações'],[[person(b.codCredorDevedor),m.meta.nome,m.pay.tipo==='OBD'?m.pay.lista:[m.pay.banco,m.pay.agencia,m.pay.conta].join(' / '),{l:b.txtObser}]]));
  if(b.txtInfoAdic)out.push(tbl(['Informações adicionais'],[[{l:b.txtInfoAdic}]]));
  out.push(h('h5',{text:'4) INFORMAÇÕES DO SIAFI'}),h('h5',{text:'4.1) DADOS BÁSICOS'}),tbl(['Nº '+m.type,'Data de Emissão Contábil','Data de Vencimento','PROAD Principal','Data de Ateste','Valor do Documento'],[[m.meta.np,brDate(b.dtEmis),brDate(b.dtVenc),b.txtProcesso,brDate(b.dtAteste),{n:money(b.vlr)}]]));
  out.push(h('h5',{text:'4.1.1) DADOS BÁSICOS - Dados de Documentos de Origem'}),tbl(['Emitente','Data de Emissão','Número Documento','Valor do Documento'],m.origins.map(o=>[person(o.codIdentEmit),brDate(o.dtEmis),o.numDocOrigem,{n:money(o.vlr)}]),['Total Geral','','',{n:money(fromCents(total(m.origins)))}]));
  out.push(h('h5',{text:'4.2) PRINCIPAL COM ORÇAMENTO'}),tbl(['Situação - Princ. Orç.','Contrato','Conta Contrato','N.º do Empenho','Subitem','VPD / Ativo','Contas a pagar','Valor'],m.items.map(r=>[r.sit,r.contractAccount?'Sim':'Não',account(r.contractAccount),r.ne,r.sub,account(r.classA),account(r.payable),{n:money(r.vlr)}]),['TOTAL','','','','','','',{n:money(fromCents(total(m.items)))}]));
  const dar=m.deds.filter(r=>r.sit==='DDR001'),others=m.deds.filter(r=>r.sit!=='DDR001');
  const dedRows=others.map(r=>[r.sit,r.sit==='DOB039'?'Retenção Conta Vinculada':r.sit==='DOB001'?'Dedução por OB'+(r.hasPre?' - lista '+r.lista:' (sem pré-doc)'):'Retenções Federais DARF',brDate(r.dtVenc),r.inscrA,r.inscrB,{n:money(r.base)},rate(r),{n:money(r.vlr)}]);
  if(dar.length)dedRows.push(['DDR001','Retenções de Impostos Recolhíveis por DAR (ISSQN)',brDate(dar[0].dtVenc),'','',{n:''},'',{n:money(fromCents(total(dar)))}]);
  out.push(h('h5',{text:next('DEDUÇÕES')}),tbl(['Cód. Situação','Descrição Pagamento','Data de Vencimento','Cód. Retenção','Natureza rendimento','Base de Cálculo','Alíquota','Valor Retenção'],dedRows,['TOTAL DEDUÇÕES','','','','','','',{n:money(fromCents(total(m.deds)))}]));
  if(m.ads.length)out.push(h('h5',{text:next('DESPESAS A ANULAR')}),tbl(['Cód. Situação','N.º do Empenho','Subitem','VPD','Valor'],m.ads.map(r=>['ADS001',r.ne,r.sub,account(r.classA),{n:money(r.vlr)}])));
  if(m.pay.saldo)out.push(tbl(['Saldo liquidado para pagamento posterior'],[[{n:money(m.pay.saldo)}]]));
  out.push(h('div',{class:'net'},h('span',{text:'LÍQUIDO A PAGAR'}),h('span',{text:Number.isFinite(net)&&net>=0?'R$ '+Core.brMoney(net):'—'})));
  if(m.encs.length)out.push(h('h5',{text:next('ENCARGOS')}),tbl(['Cód. Situação','Nº do Empenho / Subitem','VPD','Contas a pagar','Cód. Retenção','Alíquota','Data de Vencimento','Valor'],m.encs.map(r=>[r.sit,r.ne+' / '+r.sub,account(r.classA),account(r.payable),r.inscrA,rate(r),brDate(r.dtVenc),{n:money(r.vlr)}])));
  if(m.cc.length)out.push(h('h5',{text:next('CENTROS DE CUSTOS')}),tbl(['Situação','N.º do Empenho','Competência (AAAA-MM)','Cód. C. Custo','Valor C. Custo'],m.cc.map(r=>{const t=byId[r.target]||{};return [t.sit||'',t.ne||'',r.month,r.code,{n:money(r.vlr)}];}),['TOTAL','','','',{n:money(fromCents(total(m.cc)))}]));
  if(dar.length)out.push(h('h5',{text:'ANEXO DAR - Retenções de ISSQN'}),tbl(['Nº Documento','Data Emissão','Valor Documento','Cód. Município','Cód. Receita','Alíquota','Vencimento','Valor DAR'],dar.map(r=>[r.nf,brDate(r.nfData),{n:money(r.nfValor)},r.inscrA,r.inscrB,String(r.aliquota).replace('.',',')+'%',brDate(r.dtVenc),{n:money(r.vlr)}]),['Total Geral','','','','','','',{n:money(fromCents(total(dar)))}]));
  out.push(h('h5',{text:'5) RESPONSÁVEIS'}),tbl(['RESPONSÁVEL PELA ANÁLISE','RESPONSÁVEL PELA CONFERÊNCIA','Data de Liquidação'],[[m.meta.analise||' ',m.meta.conferencia||' ',brDate(b.dtEmis)]]));
  out.push(h('p',{class:'foot',text:'Termo gerado no painel de complemento do robô SIGEO–SIAFI'+(options&&options.version?' v'+options.version:'')+(options&&options.label?' a partir de '+options.label:'')+'. Regularidade fiscal e aspectos tributários: conforme o termo de origem.'}));
  return out.filter(Boolean);
 }
 return {fromRaw,toRaw,check,mount,termoNodes,CSS};
})();
// END EDITOR

    // BEGIN QUEUE CORE
    const Queue = (() => {
        const liveStatuses=['opening','filling','saving','paused'];
        // Nome do rascunho: fornecedor e número da nota, dentro do limite de 30 caracteres do SIAFI.
        // Ex.: "UNIMED BELO HORIZONTE NF 2161834" não cabe → "UNIMED BELO NF 2161834". Repetido ganha " 2", " 3"…
        function draftLabel(prefix,supplier,number,taken){
            const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
            const digitsOnly=clean(number).replace(/ /g,''),tail=(/^\d+$/.test(digitsOnly)?'NF ':'')+(digitsOnly||'SEM NUMERO');
            const skip=/^(?:LTDA|SA|S|A|ME|EPP|EIRELI|CIA|DE|DA|DO|DAS|DOS|E)$/;
            let head=[clean(prefix==='XML'?'':prefix),clean(supplier).split(' ').filter(word=>!skip.test(word)).join(' ')].filter(Boolean).join(' ');
            const fit=(room)=>{if(room<3)return '';if(head.length<=room)return head;let cut=head.slice(0,room);if(head.charAt(room)!==' '&&cut.includes(' '))cut=cut.slice(0,cut.lastIndexOf(' '));return cut.trim();};
            const build=suffix=>{const end=tail+suffix,start=fit(30-end.length-1);return (start?start+' '+end:end).slice(-30).trim();};
            let name=build('');
            for(let n=2;taken&&taken.has(name)&&n<1000;n++)name=build(' '+n);
            return name;
        }
        function create(raws,indexes,prefix,id,history,suppliers={},mode='draft',draftHistory=history){
            if(!['draft','register'].includes(mode))throw new Error('Operação não reconhecida.');
            if(!indexes.length)throw new Error('Selecione pelo menos uma NP.');
            const fingerprints=new Set(),documentKeys=new Set(),taken=new Set(history.map(h=>h.nome));
            const items=indexes.map(index=>{
                const raw=raws[index];let p;
                try{p=Core.prepare(raw);}catch(e){throw new Error('Documento '+(index+1)+': '+e.message);}
                const hash=Core.fingerprint(raw);
                const documentKey=Core.fingerprint({ug:p.ug,year:p.year,type:p.type,creditor:p.creditor,origins:p.origins.map(o=>[o.numDocOrigem,o.dtEmis,o.cents].join('|')).sort()});
                if(mode==='register'&&documentKeys.has(documentKey))throw new Error('O lote contém duas versões do mesmo documento de origem. Revise a seleção para evitar NP duplicada.');
                documentKeys.add(documentKey);
                if(fingerprints.has(hash))throw new Error('O XML contém o mesmo documento mais de uma vez. Confira as notas antes de iniciar.');
                fingerprints.add(hash);
                if(mode==='register'&&p.type!=='NP')throw new Error('O registro definitivo está disponível somente para NP. O documento '+(index+1)+' é '+p.type+'.');
                const previous=history.find(h=>h.hash===hash||(mode==='register'&&h.documentKey===documentKey));
                const draft=mode==='register'?draftHistory.find(h=>h.hash===hash):null;
                const supplier=String(raw.origemTermo&&raw.origemTermo.nome||suppliers[p.creditor]||'');
                const name=(mode==='draft'?previous?.nome:draft?.nome)||draftLabel(prefix,supplier,p.origins[0].numDocOrigem,taken);
                taken.add(name);
                // autoName: o nome pode ser refeito com a razão social que o SIAFI mostrar, antes de salvar.
                return {id:id+':'+index,sourceIndex:index,raw,hash,documentKey,name,autoName:!previous&&!draft,status:previous?'existing':'pending',registration:mode==='register'&&previous?{numero:previous.numero,documentos:previous.documentos,emissao:previous.emissao}:null,note:p.origins.map(o=>o.numDocOrigem).join(', '),creditor:p.creditor,gross:p.gross,ug:p.ug,year:p.year};
            });
            const pendingNames=items.filter(i=>i.status==='pending').map(i=>i.name);
            if(new Set(pendingNames).size!==pendingNames.length)throw new Error('Os nomes de rascunho ficaram repetidos. Informe um prefixo nas opções.');
            if(new Set(items.map(i=>i.ug+'/'+i.year)).size!==1)throw new Error('A série deve usar uma única UG emitente e um único exercício.');
            return {version:2,mode,id,createdAt:Date.now(),updatedAt:Date.now(),index:0,status:'opening',items,launch:null,events:[]};
        }
        const isLive=q=>!!q&&liveStatuses.includes(q.status);
        const summary=q=>({total:q.items.length,saved:q.items.filter(i=>i.status==='saved').length,registered:q.items.filter(i=>i.status==='registered').length,existing:q.items.filter(i=>i.status==='existing').length,pending:q.items.filter(i=>i.status==='pending').length,index:q.index,status:q.status});
        async function run(q,io){
            const success=q.mode==='register'?'registered':'saved';
            if(q.status==='paused'||q.status==='cancelled'||q.status==='completed')return q;
            if(q.items.some(item=>Core.fingerprint(item.raw)!==item.hash)){q.status='paused';q.reason='O conteúdo preparado foi alterado. Encerre a série e analise novamente o XML original.';await io.save(q);return q;}
            const current=q.items[q.index];
            if(current&&['filling','saving'].includes(current.status)){
                const proof=io.history().find(h=>h.queueId===q.id&&h.itemId===current.id&&h.hash===current.hash);
                if(proof){current.status=success;current.savedAt=proof.em;current.name=proof.nome||current.name;if(q.mode==='register')current.registration={numero:proof.numero,documentos:proof.documentos,emissao:proof.emissao};q.index++;q.status='opening';q.launch=null;await io.save(q);}
                else{current.status='uncertain';q.status='paused';q.reason='A página mudou sem confirmação durável da operação. Confira no SIAFI antes de reiniciar.';await io.save(q);return q;}
            }
            while(q.index<q.items.length){
                const item=q.items[q.index];
                if(item.status===success||item.status==='existing'){q.index++;await io.save(q);continue;}
                if(item.status!=='pending'){q.status='paused';q.reason='Este documento requer conferência antes de continuar.';await io.save(q);return q;}
                try{
                    io.check();
                    const p=Core.prepare(item.raw); // Validate again after page navigation.
                    q.status='opening';await io.save(q);io.progress(q);
                    const opened=await io.open(q);
                    if(opened?.navigating)return q;
                    io.check();item.status='filling';q.status='filling';await io.save(q);io.progress(q);
                    await io.fill(p,item,q);
                    io.check();item.status=success;item.savedAt=new Date().toISOString();q.index++;q.status='opening';q.launch=null;await io.save(q);io.progress(q);
                }catch(e){
                    if(e?.navigation)return q;
                    if(q.status!=='cancelled'){
                        const proof=io.history().find(h=>h.queueId===q.id&&h.itemId===item.id&&h.hash===item.hash);
                        if(proof){item.status=success;item.savedAt=proof.em;item.name=proof.nome||item.name;if(q.mode==='register')item.registration={numero:proof.numero,documentos:proof.documentos,emissao:proof.emissao};q.index++;q.launch=null;}
                        else item.status=q.status==='opening'?'pending':q.status==='saving'?'uncertain':'error';
                        q.reason=e.message;q.errorAt=new Date().toISOString();q.failedPhase=q.status;q.status=proof&&q.index>=q.items.length?'completed':'paused';
                        if(q.status==='completed')q.finishedAt=new Date().toISOString();
                    }
                    await io.save(q);io.progress(q);return q;
                }
            }
            q.status='completed';q.finishedAt=new Date().toISOString();await io.save(q);io.progress(q);return q;
        }
        const canRestartBeforeSave=q=>!!q&&q.status==='paused'&&q.failedPhase==='filling'&&q.items[q.index]?.status==='error'&&!q.items.some(item=>['filling','saving','uncertain'].includes(item.status));
        return {create,draftLabel,isLive,summary,run,canRestartBeforeSave};
    })();
    // END QUEUE CORE

// BEGIN NETWORK CORE
const Network=(()=>{
 const P='form_manterDocumentoHabil:';
 const plainTag=node=>String(node?.localName||node?.tagName||'').toLowerCase();
 const descendants=root=>Array.from(root.getElementsByTagName('*'));
 const find=(root,id)=>root.getElementById?.(id)||descendants(root).find(el=>el.getAttribute('id')===id)||null;
 const controls=form=>descendants(form).filter(el=>['input','select','textarea'].includes(plainTag(el)));
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toUpperCase();
 const getValue=el=>el?String(el.value??el.getAttribute('value')??''):'';
 const dataControl=el=>el&&!['button','submit','reset','image','file'].includes(String(el.type||el.getAttribute('type')||'').toLowerCase());
 const fieldId=id=>id.startsWith(P)||id.startsWith('formRascunho:')||id.startsWith('frmMenu:')?id:P+id;
 const actionNames=new Set(['abaDadosBasicosId','btnAlterarDadosBasicos','btnRegistrar','jsDoRegistrar','btnConfirmarTipoDoc','tableDocsOrigem_painel_incluir','tableDocsOrigem_painel_confirmar','btnConfirmarDadosBasicos','abaPrincipalComOrcamentoId','abaDeducaoId','abaDadosPagRecId','abaDetacustos','abaDespesaAnularId','lista_DespAnular_painel_incluir','lista_DespAnular_painel_confirmar','abaEncargosId','listaEncargo_painel_incluir','listaEncargo_painel_confirmar','botao_ConfirmarSituacao','lista_PCO_painel_incluir','lista_PCO_painel_confirmar','botoes_situacao_PCO_btn_incluir_outra','listaDeducao_painel_incluir','listaDeducao_painel_confirmar','lista_DPgtoOB_painel_incluir','lista_DPgtoOB_painel_confirmar','btnConfirmarPredoc','salvarRascunho_botao','jsAbrirProximaAba','jsCarregarNovaAba','jsMudouTipoPredocOB','jsAtualizarItem']);
 function permitted(id,derived=false){
  if(/homologar|gerop|gercomp|excluir|limpar|cancelar/i.test(id))return false;
  if(/registrar/i.test(id)&&!['form_manterDocumentoHabil:btnRegistrar','form_manterDocumentoHabil:jsDoRegistrar'].includes(id))return false;
  if(['frmMenu:botaoAcessoRapidoVerificaTipoTransacao','frmMenu:botaoAcessoRapido','formRascunho:btnConfirmar'].includes(id))return true;
  if(!id.startsWith(P))return false;
  const local=id.slice(P.length);
  return actionNames.has(local)||/^listaDeducao:\d+:(?:btnPredoc|deducao_tabela_recolhimentos_painel_(?:incluir|confirmar))$/.test(local)||/^listaEncargo:\d+:(?:btnPredoc|encargos_tabela_recolhimentos_painel_(?:incluir|confirmar))$/.test(local)||/^lista_DPgtoOB:\d+:btnPredoc$/.test(local)||/^(?:codigoTipoDocHabil|credorDevedor|pagadoraRecebedora|codigoUGEmpenho|codFavorecido)_sp$/.test(local)||derived&&/^(?:lista_PCO:\d+:)?j_id\d+$/.test(local);
 }
 function serialize(form){
  const pairs=[];
  for(const el of controls(form)){
   const name=el.getAttribute('name'),type=String(el.type||el.getAttribute('type')||'').toLowerCase();
   if(!name||el.disabled||el.hasAttribute('disabled')||!dataControl(el))continue;
   if(['checkbox','radio'].includes(type)&&!el.checked)continue;
   if(plainTag(el)==='select'&&el.multiple){for(const option of Array.from(el.options))if(option.selected)pairs.push([name,getValue(option)]);}
   else pairs.push([name,getValue(el)]);
  }
  return pairs;
 }
 function eventOptions(el,event='onchange'){
  const code=el?.getAttribute(event)||'',pairs=[];
  for(const m of code.matchAll(/['"]parameters['"]\s*:\s*\{([^}]+)\}/g))for(const pair of m[1].matchAll(/['"]([^'"]+)['"]\s*:\s*['"]([^'"]*)['"]/g))pairs.push([pair[1],pair[2]]);
  const action=pairs.find(([key,value])=>key===value&&key.startsWith(P))?.[0];
  const region=code.match(/['"]containerId['"]\s*:\s*['"]([^'"]+)['"]/)?.[1];
  return {action,region,pairs};
 }
 function messages(doc){
  const boxes=descendants(doc).filter(el=>el.getAttribute('id')==='mensagens');
  const values=[];
  for(const box of boxes)for(const el of descendants(box))if(/(?:^|\s)rich-messages-label(?:\s|$)/.test(el.getAttribute('class')||'')){
   const s=el.textContent.replace(/\s+/g,' ').trim();if(s&&!values.includes(s))values.push(s);
  }
  for(const el of descendants(doc))if(/(?:^|\s)rich-messages-label(?:\s|$)/.test(el.getAttribute('class')||'')&&/\bER\d{4}\b/.test(el.textContent)){const s=el.textContent.replace(/\s+/g,' ').trim();if(!values.includes(s))values.push(s);}
  return values;
 }
 // Extract JSON literals from inline bootstrap code without executing JavaScript.
 function jsonLiterals(text){
  const out=[];let tries=0;
  for(let start=0;start<text.length&&tries<400;start++){
   const ch=text[start];if(ch!=='{'&&ch!=='[')continue;
   let depth=0,quote='',escaped=false,end=start;
   for(;end<text.length&&end-start<1500000;end++){
    const c=text[end];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote='';continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='{'||c==='[')depth++;else if(c==='}'||c===']'){depth--;if(depth===0)break;}
   }
   if(depth!==0)continue;tries++;
   try{out.push(JSON.parse(text.slice(start,end+1)));start=end;}catch(_){}
  }
  return out;
 }
 function costModels(doc,raw=''){
  const found=new Map();
  const pick=(source,keys)=>{const out={};for(const key of keys)if(Object.prototype.hasOwnProperty.call(source||{},key))out[key]=Codec.clone(source[key]);return out;};
  function project(value){
   const result=pick(value,['uuid','situacao','grupo','efeito','codigoUgEmpenho','codigoEmpenho','subelemento','exigeNDD','ndd','valor','mascaraNdd']);
   result.docHabil=pick(value.docHabil,['codigoOrgao','codigoUgEmitente','codigoSiorg','usaCentroCustoGenerico','dataReferencia']);
   result.itens=Array.isArray(value.itens)?value.itens.map(item=>pick(item,['uuid','ndd','mesAnoReferencia','unidadeSiorg','codigoUgBeneficiada','codigoOrgao','valor','editMode','modelNDD','codigoCentroCusto','tituloCentroCusto','uuidItemDH','operacao','ccGenerico'])):[];
   return result;
  }
  function walk(value,depth=0){
   if(typeof value==='string'&&depth<4&&/^[\s]*[\[{]/.test(value)){try{walk(JSON.parse(value),depth+1);}catch(_){}return;}
   if(!value||typeof value!=='object'||depth>25)return;
   if(value.uuid&&value.codigoEmpenho&&value.situacao&&value.docHabil)found.set(String(value.uuid),project(value));
   for(const key of Object.keys(value))walk(value[key],depth+1);
  }
  const sources=[raw];
  for(const el of descendants(doc)){
   if(plainTag(el)==='script')sources.push(el.textContent);
   for(const a of Array.from(el.attributes||[]))if(/codigoEmpenho|docHabil/.test(a.value))sources.push(a.value);
  }
  for(const source of sources){
   for(const literal of jsonLiterals(source))walk(literal);
   for(const m of source.matchAll(/"(?:\\.|[^"\\])*"/g))if(/codigoEmpenho/.test(m[0])){try{walk(JSON.parse(m[0]));}catch(_){}}
   // Also support JSON carried inside one quoted JavaScript argument.
   for(const m of source.matchAll(/'(\[(?:\\.|[^'\\])*\]|\{(?:\\.|[^'\\])*\})'/g)){
    const decoded=m[1].replace(/\\'/g,"'").replace(/\\"/g,'"').replace(/\\\\/g,'\\');
    try{walk(JSON.parse(decoded));}catch(_){}
   }
  }
  return Array.from(found.values());
 }
 class Session{
  constructor({document,url,fetch,check=()=>{},log=()=>{}}){
   this.doc=document;this.url=url;this.fetch=fetch;this.check=check;this.log=log;this.requests=[];this.costGroups=[];this.pending=[];this.lastMessages=[];this.lastRaw='';this.lastData='';this.needsSync=false;this.sessionLost=false;
  }
  el(id,required=true){const el=find(this.doc,fieldId(id));if(!el&&required)throw new Error('Campo não disponível no formulário recebido: '+id);return el;}
  put(id,value,kind='text'){
   if(value===undefined||value===null||value==='')return;
   const el=this.el(id);if(!dataControl(el))throw new Error('O identificador aponta para um botão: '+id);
   let target=String(value);
   if(plainTag(el)==='select'){
    const options=Array.from(el.options||el.getElementsByTagName('option'));
    const option=options.find(o=>getValue(o)===target)||options.find(o=>norm(o.textContent)===norm(target))||options.find(o=>/^\d+$/.test(target)&&/^\d+$/.test(o.textContent.trim())&&+o.textContent===+target);
    if(!option)throw new Error('Opção '+target+' não disponível em '+id);target=getValue(option);
    for(const o of options){o.selected=o===option;if(o===option)o.setAttribute('selected','selected');else o.removeAttribute('selected');}
   }else if(kind==='money')target=Core.brMoney(Core.money(target));
   else if(kind==='date')target=Core.date(target);
   else if(kind==='process')target=Core.process(target);
   else if(kind==='decimal')target=target.replace('.',',');
   else if(kind==='accounting'){
    const template=getValue(el),slots=(template.match(/[\d_]/g)||[]).length;
    if(/[._]/.test(template)&&slots===Core.digits(target).length){let i=0;const digits=Core.digits(target);target=template.replace(/[\d_]/g,()=>digits[i++]);}
    else if(/^\d{9}$/.test(target))target=target.replace(/^(\d)(\d)(\d)(\d)(\d)(\d{2})(\d{2})$/,'$1.$2.$3.$4.$5.$6.$7');
   }
   el.value=target;
   if(plainTag(el)==='textarea')el.textContent=target;else el.setAttribute('value',target);
   if(getValue(el)!==target)throw new Error('Valor não aceito no campo '+id);
  }
  variables(values,prefix){
   for(const [key,value]of Object.entries(values)){
    const match=/^(txtInscr|numClass)([A-J])$/.exec(key);if(!match||!value)continue;
    const token=(match[1]==='txtInscr'?'campoInscricao':'campoClassificacao')+match[2];
    const fields=descendants(this.doc).filter(el=>['input','select','textarea'].includes(plainTag(el))&&dataControl(el)&&String(el.getAttribute('id')||'').startsWith(P+prefix)&&String(el.getAttribute('id')||'').includes(token));
    if(fields.length!==1)throw new Error('Campo variável '+key+' exige um único campo editável; encontrados '+fields.length+'.');
    this.put(fields[0].getAttribute('id'),value,match[1]==='numClass'?'accounting':'text');
   }
  }
  async request(method,url,body,headers={},cleanup=false){
   this.check(cleanup);if(this.sessionLost)throw new Error('O acesso ao SIAFI foi encerrado. Entre novamente no sistema.');const target=new URL(url,this.url),base=new URL(this.url);
   if(target.origin!==base.origin||!/\/siafi\d{4}\/(?:cpr-dochabil|cpr\/api|tabelas\/api)\//.test(target.pathname))throw new Error('Endereço fora das transações autorizadas.');
   const started=Date.now(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
   let response;
   try{
    response=await this.fetch(target.href,{method,body,headers,credentials:'same-origin',redirect:'follow',signal:controller.signal});
    if(!response.ok){if(response.status===401)this.sessionLost=true;throw new Error('SIAFI respondeu HTTP '+response.status+'.');}
    if(response.url&&new URL(response.url).origin!==base.origin)throw new Error('A sessão redirecionou para outra origem.');
    const raw=await response.text();
    if(/ER0580|não é permitido o uso de sessões simultâneas/i.test(raw)){this.sessionLost=true;throw new Error('(ER0580) O SIAFI encerrou o acesso por controle de sessões. Feche as abas do SIAFI e entre novamente.');}
    if(response.url&&/\/(?:senha|security|oauth2?)\/|\/login\.jsf/i.test(new URL(response.url).pathname)){this.sessionLost=true;throw new Error('O acesso ao SIAFI foi encerrado. Entre novamente no sistema.');}
    this.needsSync=true;
    this.requests.push({metodo:method,caminho:target.pathname,status:response.status,ms:Date.now()-started,...(cleanup?{finalizacao:true}:{})});
    return {raw,status:response.status,url:response.url||target.href};
   }catch(e){
    this.requests.push({metodo:method,caminho:target.pathname,status:response?.status||0,ms:Date.now()-started,erro:e.name==='AbortError'?'Tempo de resposta excedido.':this.sessionLost?'Acesso ao SIAFI encerrado.':'Requisição interrompida.',...(this.sessionLost?{sessaoEncerrada:true}:{}),...(cleanup?{finalizacao:true}:{})});
    if(e.name==='AbortError')throw new Error('O SIAFI não respondeu em 45 segundos. Confira o rascunho antes de tentar novamente.');throw e;
   }finally{clearTimeout(timer);}
  }
  apply(raw){
   const incoming=new DOMParser().parseFromString(raw,'text/html');
   if(descendants(incoming).some(el=>plainTag(el)==='input'&&el.getAttribute('type')==='password'))throw new Error('A sessão do SIAFI precisa ser restabelecida.');
   const updates=descendants(incoming).filter(el=>plainTag(el)==='meta'&&el.getAttribute('name')==='Ajax-Update-Ids');
   if(!updates.length)throw new Error('Resposta sem atualização RichFaces. A execução foi interrompida.');
   const ids=new Set();for(const meta of updates)for(const id of (meta.getAttribute('content')||'').split(','))if(id.trim())ids.add(id.trim());
   for(const id of ids){const next=find(incoming,id),previous=find(this.doc,id);if(next&&previous)previous.replaceWith(this.doc.importNode(next,true));}
   const state=descendants(incoming).find(el=>el.getAttribute('name')==='javax.faces.ViewState');
   if(state)for(const el of descendants(this.doc))if(el.getAttribute('name')==='javax.faces.ViewState'){el.value=getValue(state);el.setAttribute('value',getValue(state));}
   this.lastMessages=messages(incoming);this.lastRaw=raw;
   // Retorno do comando (ex.: 'C' confirmado, 'M' pede escolha em janela). CDATA não sobrevive ao parser HTML.
   this.lastData=(/<span id="_ajax:data"><!\[CDATA\[\s*'?([^'\]]*?)'?\s*\]\]><\/span>/.exec(raw)||[])[1]||'';
   const models=costModels(incoming,raw);if(models.length)this.costGroups=models;
   // AT0094 (favorecido do empenho diferente do credor) é advertência: o SIAFI registra o item mesmo assim,
   // como nas capturas do encargo (favorecido 510001) e dos credenciados. Fica anotada para conferência.
   // AT0132 é a advertência equivalente no pagamento por OB fatura (favorecido 00000000000191), vista na captura da Cemig.
   const tolerated=m=>/\((?:AT0094|AT0132)\)/.test(m);
   for(const m of this.lastMessages)if(tolerated(m)){const note='Advertência do SIAFI: '+m;if(!this.pending.includes(note))this.pending.push(note);}
   if(this.lastMessages.some(m=>/\b(?:ER\d{4}|AT\d{4})\b/.test(m)&&!tolerated(m)))throw new Error(this.lastMessages.filter(m=>!tolerated(m)).join(' | '));
   return incoming;
  }
  async ajax(action,options={}){
   const id=fieldId(action);if(!permitted(id,!!options.derived))throw new Error('Comando bloqueado: '+action);
   const formId=options.formId||(id.startsWith('frmMenu:')?'frmMenu':id.startsWith('formRascunho:')?'formRascunho':'form_manterDocumentoHabil');
   const form=find(this.doc,formId);if(!form)throw new Error('Formulário não encontrado: '+formId);
   const command=formId==='frmMenu'?getValue(find(this.doc,'frmMenu:acessoRapido')).trim().toUpperCase():'';
   if(formId==='frmMenu'&&!['INCDH','PAINEL'].includes(command))throw new Error('O robô só pode abrir INCDH ou retornar ao PAINEL.');
   if(options.cleanup&&!(formId==='frmMenu'&&command==='PAINEL'))throw new Error('Finalização fora do retorno ao Painel.');
   const el=find(this.doc,id),inferred=eventOptions(el,'onclick');
   const region=options.region||inferred.region||(formId==='frmMenu'?'_viewRoot':'reg_frm_dh');
   const params=new URLSearchParams([['AJAXREQUEST',region],...serialize(form)]);
   for(const [key,value]of [...(inferred.pairs||[]),...(options.pairs||[])])params.set(key,value);
   params.set(id,id);if(options.single)params.set('ajaxSingle',options.single===true?id:options.single);
   params.set('AJAX:EVENTS_COUNT','1');
   const state=params.get('javax.faces.ViewState');if(!state||state==='[REDIGIDO]')throw new Error('Estado da sessão ausente. Recarregue o SIAFI antes de executar.');
   const actionURL=new URL(form.getAttribute('action')||this.url,this.url).href;
   this.log(id.slice(id.indexOf(':')+1));
   const response=await this.request('POST',actionURL,params.toString(),{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8','Accept':'text/html, application/xhtml+xml, application/xml'},!!options.cleanup);
   return this.apply(response.raw);
  }
  async changed(id){
   const field=this.el(id),opts=eventOptions(field);
   if(!opts.action)throw new Error('Não foi identificado o comando de alteração de '+id+'.');
   return this.ajax(opts.action,{derived:true,region:opts.region,pairs:opts.pairs});
  }
  async tab(id){await this.ajax(id);await this.ajax('jsAbrirProximaAba');await this.ajax('jsCarregarNovaAba');}
  assertMoney(id,cents){const el=this.el(id);const text=plainTag(el)==='input'?getValue(el):el.textContent;if(Core.fromBR(text)!==cents)throw new Error('Valor retornado pelo SIAFI diverge do XML: '+id);}
  async json(method,path,body){
   const origin=new URL(this.url),year=origin.pathname.match(/\/siafi(20\d{2})\//)?.[1];if(!year)throw new Error('Exercício ausente na sessão.');
   const target=origin.origin+'/siafi'+year+path;
   const response=await this.request(method,target,body===undefined?undefined:Codec.stringify(body),{'Accept':'application/json, text/plain, */*',...(body===undefined?{}:{'Content-Type':'application/json'})});
   if(response.status===204||!response.raw)return null;
   try{return JSON.parse(response.raw);}catch(_){throw new Error('Resposta JSON inválida do SIAFI.');}
  }
  async open(p){
   const fresh=this.el('codigoTipoDocHabil_input',false)&&!this.el('credorDevedor_input',false);
   if(!fresh){
    const menu=find(this.doc,'frmMenu');if(!menu)throw new Error('Abra o Painel do Usuário do SIAFI antes de executar.');
    this.put('frmMenu:acessoRapido','INCDH');
    await this.ajax('frmMenu:botaoAcessoRapidoVerificaTipoTransacao');
    const currentMenu=find(this.doc,'frmMenu'),params=new URLSearchParams(serialize(currentMenu));params.set('frmMenu:botaoAcessoRapido','Acionar');
    const result=await this.request('POST',new URL(currentMenu.getAttribute('action')||this.url,this.url).href,params.toString(),{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'});
    this.doc=new DOMParser().parseFromString(result.raw,'text/html');this.url=result.url;
   }
   if(!this.el('codigoTipoDocHabil_input',false)||this.el('credorDevedor_input',false)||getValue(this.el('numeroDocumentoHabil_input',false)).trim())throw new Error('A INCDH não abriu uma inclusão nova.');
   if(Core.digits(getValue(this.el('ugEmitente_input'))).padStart(6,'0')!==p.ug)throw new Error('A UG da sessão difere da UG emitente do XML.');
   const sessionYear=new URL(this.url).pathname.match(/\/siafi(20\d{2})\//)?.[1];if(sessionYear!==p.year)throw new Error('O exercício do SIAFI difere do XML.');
   this.costGroups=[];this.pending=[];
  }
  async preparePanel(){
   if(this.sessionLost)throw new Error('O acesso ao SIAFI foi encerrado. Entre novamente no sistema.');
   this.put('frmMenu:acessoRapido','PAINEL');
   await this.ajax('frmMenu:botaoAcessoRapidoVerificaTipoTransacao',{cleanup:true});
   const form=find(this.doc,'frmMenu');if(!form)throw new Error('O menu atualizado do SIAFI não foi localizado.');
   const action=new URL(form.getAttribute('action')||this.url,this.url),base=new URL(this.url);
   if(action.origin!==base.origin||!/\/siafi\d{4}\/cpr-dochabil\//.test(action.pathname))throw new Error('O retorno ao Painel recebeu um endereço não reconhecido.');
   const pairs=serialize(form).filter(([name])=>!name.startsWith('AJAX'));
   const params=new URLSearchParams(pairs);params.set('frmMenu:acessoRapido','PAINEL');params.set('frmMenu:botaoAcessoRapido','Acionar');
   if(!params.get('javax.faces.ViewState')||params.get('javax.faces.ViewState')==='[REDIGIDO]')throw new Error('O retorno ao Painel ficou sem o estado atualizado da sessão.');
   // This form must be submitted by the current browser document, once, after
   // durable save proof. It is deliberately not another background fetch.
   return {method:'POST',action:action.href,pairs:Array.from(params)};
  }
 }
 return {Session,find,controls,serialize,permitted,messages,eventOptions,costModels,jsonLiterals,getValue,fieldId,norm,plainTag};
})();
// END NETWORK CORE

// BEGIN NETWORK DRIVER
const Driver=(()=>{
 function echo(session,id,wanted){const el=session.el(id);if(el.textContent.trim()!==wanted)throw new Error('O SIAFI retornou um dado diferente do XML: '+id);}
 async function basic(s,p){
  s.put('codigoTipoDocHabil_input',p.type);
  await s.ajax('codigoTipoDocHabil_sp',{region:'form_manterDocumentoHabil:codigoTipoDocHabil_reg_cv'});
  await s.ajax('btnConfirmarTipoDoc');
  const fields=[['pagadoraRecebedora_input','codUgPgto','text'],['dataEmissao_calendarInputDate','dtEmis','date'],['dataVencimento_calendarInputDate','dtVenc','date'],['processo_input','txtProcesso','process'],['dataAteste_calendarInputDate','dtAteste','date'],['valorPrincipalDocumento_input','vlr','money'],['credorDevedor_input','codCredorDevedor','text'],['observacao','txtObser','text'],['informacoesAdicionais','txtInfoAdic','text']];
  for(const [id,key,kind]of fields)s.put(id,p.basic[key]??(key==='codUgPgto'?p.ug:''),kind);
  await s.ajax('credorDevedor_sp',{region:'form_manterDocumentoHabil:credorDevedor_reg_cv'});
  // Razão social que o SIAFI mostra para o credor; usada no nome do rascunho.
  const shown=s.el('nomeCredorDevedor',false);s.creditorName=shown?shown.textContent.replace(/\s+/g,' ').trim():'';
  for(let i=0;i<p.origins.length;i++){
   const o=p.origins[i],prefix='tableDocsOrigem:'+i+':';
   await s.ajax('tableDocsOrigem_painel_incluir');
   s.put(prefix+'emitenteDocOrigem_input',o.codIdentEmit);s.put(prefix+'dataEmissaoDocOrigem_calendarInputDate',o.dtEmis,'date');s.put(prefix+'numeroDocOrigem_input',o.numDocOrigem);s.put(prefix+'valorDocOrigem_input',o.vlr,'money');
   await s.ajax('tableDocsOrigem_painel_confirmar');s.assertMoney(prefix+'valorDocOrigem_output',o.cents);
  }
  // The server can redraw observations while adding origin documents.
  for(const [id,key,kind]of fields)s.put(id,p.basic[key]??(key==='codUgPgto'?p.ug:''),kind);
  await s.ajax('btnConfirmarDadosBasicos');s.assertMoney('valorPrincipalDocumento_output',p.gross);
  for(const [id,key]of [['dataEmissao_outputText','dtEmis'],['dataVencimento_outputText','dtVenc'],['dataAteste_outputText','dtAteste']])if(p.basic[key])echo(s,id,Core.date(p.basic[key]));
 }
 async function principal(s,p){
  await s.tab('abaPrincipalComOrcamentoId');let cumulative=0;
  for(let n=0;n<p.pcos.length;n++){
   const group=p.pcos[n];if(n)await s.ajax('botoes_situacao_PCO_btn_incluir_outra',{single:true});
   s.put('campo_situacao_input',group.codSit);await s.ajax('botao_ConfirmarSituacao');
   const contract=Core.contractChoice(group),advance=Core.flag(group,'indrDespesaAntecipada');
   // Situações sem a pergunta "Tem contrato?" (ex.: DSP901, reembolso) seguem direto quando o documento não tem contrato.
   if(contract!==null&&(contract||s.el('PCO_sct_temContrato',false))){s.put('PCO_sct_temContrato',contract?'true':'false');await s.changed('PCO_sct_temContrato');}
   if(advance!==null&&s.el('PCO_sct_despesaAntecipada',false)){
    const el=s.el('PCO_sct_despesaAntecipada'),target=advance?'true':'false';
    if(Network.getValue(el)!==target){s.put('PCO_sct_despesaAntecipada',target);await s.changed('PCO_sct_despesaAntecipada');}
   }
   s.put('codigoUGEmpenho_input',group.codUgEmpe||p.ug);s.variables(group,'PCO_');
   for(let i=0;i<group.items.length;i++){
    if(i)await s.ajax('lista_PCO_painel_incluir');
    const item=group.items[i],prefix='lista_PCO:'+i+':';
    s.put(prefix+'PCO_item_num_empenho_input',item.numEmpe);s.put(prefix+'PCO_item_num_subitem_input',item.codSubItemEmpe);
    const liquidated=Core.flag(item,'indrLiquidado',true)?'true':'false';
    if(Network.getValue(s.el(prefix+'liquidado_item'))!==liquidated){s.put(prefix+'liquidado_item',liquidated);await s.changed(prefix+'liquidado_item');}
    s.variables(item,prefix+'PCO_item_');s.put(prefix+'PCO_item_valor_item_input',item.vlr,'money');
    await s.ajax('lista_PCO_painel_confirmar');cumulative+=item.cents;s.assertMoney('collapseTotaisPCO_valor_total',cumulative);
   }
  }
 }
 async function predoc(s,pre){
  if(pre.kind==='predocDARF'){
   const type=s.el('tipoDARF_out',false);if(type&&!/DARF Cont[aá]bil/i.test(type.textContent))throw new Error('O formulário não apresentou DARF Contábil.');
   s.put('predocDarfModal_recursoItens',pre.data.codRecurso);s.put('predocDarfModal_periodoApuracao_calendarInputDate',pre.data.dtPrdoApuracao,'date');s.put('predocDarfModal_processo_input',pre.data.txtProcesso,'process');
  }else if(pre.kind==='predocDAR'){
   for(const [id,key,kind]of [['recursoDar','codRecurso'],['mesReferenciaDAR','mesReferencia'],['anoReferenciaDAR','anoReferencia'],['ugTomadoraDar_input','codUgTmdrServ'],['municipioNFDar_input','codMuniNf'],['nfRecibo_input','numNf'],['dataEmissaoNfDar_calendarInputDate','dtEmisNf','date'],['serieNF_input','numSerieNf'],['subserieNfDar_input','numSubSerieNf'],['aliquotaNFDar_input','numAliqNf','decimal'],['valorNfDar_input','vlrNf','money']])s.put(id,pre.data[key],kind);
  }else{
   // OB crédito como antes; OB fatura conforme a captura do DOB001 de 11/11/2026 (favorecido, lista e conta FATURA).
   const fatura=pre.data.codTipoOB==='OBD';
   s.put('tipoOBSelect',fatura?'OB_FATURA':'OB_CREDITO');await s.ajax('jsMudouTipoPredocOB');
   s.put('codFavorecido_input',pre.data.codCredorDevedor);
   // Na dedução o favorecido é digitado (e validado pelo SIAFI); no pagamento ele já vem travado da linha do pagamento.
   const favoredField=s.el('codFavorecido_input',false);
   if(fatura&&favoredField&&!favoredField.disabled&&!favoredField.hasAttribute('disabled')&&!favoredField.hasAttribute('readonly'))await s.ajax('codFavorecido_sp',{region:'form_manterDocumentoHabil:codFavorecido_reg_cv'});
   s.put('processoid_input',pre.data.txtProcesso,'process');s.put('taxaid_input',pre.data.vlrTaxaCambio,'decimal');
   if(fatura)s.put('numeroLista_input',pre.data.codNumLista);
   for(const [prefix,data]of [['favorecido_',pre.data.numDomiBancFavo],['pagador_',pre.data.numDomiBancPgto]])for(const key of ['banco','agencia','conta']){
    const v=data[key];s.put(prefix+key+'_input',key==='banco'&&/^\d{1,2}$/.test(String(v||''))?String(v).padStart(3,'0'):v);
   }
  }
  // O texto segue como veio. Só é reduzido se o campo declarar um limite ou se o SIAFI recusar a observação (ER0008).
  const declared=Number(s.el('observacaoPredoc').getAttribute('maxlength'))||0;
  let text=String(pre.observation||'').replace(/\s+/g,' ').trim();
  const shorten=max=>{
   const note='Observação de pré-doc reduzida a '+max+' caracteres por limite do SIAFI. Confira o texto no rascunho.';
   if(!s.pending.includes(note))s.pending.push(note);
   return text.slice(0,max).replace(/\s+\S*$/,'')||text.slice(0,max);
  };
  if(declared>0&&text.length>declared)text=shorten(declared);
  s.put('observacaoPredoc',text);
  try{await s.ajax('btnConfirmarPredoc');}
  catch(error){
   if(!/ER0008\)[^|]*Observa/i.test(String(error&&error.message))||text.length<=234)throw error;
   text=shorten(234);s.put('observacaoPredoc',text);await s.ajax('btnConfirmarPredoc');
  }
 }
 async function deductions(s,p){
  if(!p.deductions.length)return;
  await s.tab('abaDeducaoId');let cumulative=0;
  for(let n=0;n<p.deductions.length;n++){
   const deduction=p.deductions[n];if(n)await s.ajax('listaDeducao_painel_incluir');
   s.put('campo_situacao_input',deduction.codSit);await s.ajax('botao_ConfirmarSituacao',{single:true});
   const prefix='listaDeducao:'+n+':';
   function fields(){s.put(prefix+'inputUgPagadoraDeducao_input',deduction.codUgPgto||p.ug);s.put(prefix+'dataVencimentoDeducao_calendarInputDate',deduction.dtVenc,'date');s.put(prefix+'dataPagamentoDeducao_calendarInputDate',deduction.dtPgtoReceb,'date');s.variables(deduction,prefix);s.put(prefix+'inputValorDeducao_input',deduction.vlr,'money');}
   fields();
   for(let j=0;j<deduction.items.length;j++){
    const item=deduction.items[j],row=prefix+'deducao_tabela_recolhimentos:'+j+':deducao_tabela_recolhimentos_';
    await s.ajax(prefix+'deducao_tabela_recolhimentos_painel_incluir');
    s.put(row+'recolhedor_input',item.codRecolhedor);s.put(row+'base_calculo_input',item.vlrBaseCalculo,'money');s.put(row+'valor_recolhimento_input',item.vlr,'money');
    await s.ajax(prefix+'deducao_tabela_recolhimentos_painel_confirmar');
   }
   fields();await s.ajax('listaDeducao_painel_confirmar');
   if(s.lastData==='M')throw new Error('O SIAFI abriu a janela para escolher o item do Principal que recebe a dedução. Essa janela ainda não foi capturada: nada foi salvo.');
   cumulative+=deduction.cents;s.assertMoney('collapseTotaisDeducao_valor_total',cumulative);
   if(deduction.pre){await s.ajax(prefix+'btnPredoc');await predoc(s,deduction.pre);}
  }
 }
 // Aba Encargos, conforme a captura do RP de 11/11/2026.
 async function encargos(s,p){
  if(!p.encargos.length)return;
  await s.tab('abaEncargosId');let cumulative=0;
  for(let n=0;n<p.encargos.length;n++){
   const charge=p.encargos[n];if(n)await s.ajax('listaEncargo_painel_incluir');
   s.put('campo_situacao_input',charge.codSit);await s.ajax('botao_ConfirmarSituacao',{single:true});
   const prefix='listaEncargo:'+n+':';
   function fields(){
    s.put(prefix+'inputUgPagadoraEncargo_input',charge.codUgPgto||p.ug);s.put(prefix+'inputUgEmpenhoEncargo_input',charge.codUgEmpe||p.ug);
    s.put(prefix+'empenhoEncargo_input',charge.numEmpe);s.put(prefix+'subitemEmpenhoEncargo_input',charge.codSubItemEmpe);
    s.put(prefix+'dataVencimentoEncargo_calendarInputDate',charge.dtVenc,'date');s.put(prefix+'dataPagamentoEncargo_calendarInputDate',charge.dtPgtoReceb,'date');
    s.put(prefix+'liquidado_item','true');s.variables(charge,prefix);s.put(prefix+'inputValorEncargo_input',charge.vlr,'money');
   }
   fields();
   for(let j=0;j<charge.items.length;j++){
    const item=charge.items[j],row=prefix+'encargos_tabela_recolhimentos:'+j+':encargos_tabela_recolhimentos_';
    await s.ajax(prefix+'encargos_tabela_recolhimentos_painel_incluir');
    s.put(row+'recolhedor_input',item.codRecolhedor);s.put(row+'base_calculo_input',item.vlrBaseCalculo,'money');s.put(row+'valor_recolhimento_input',item.vlr,'money');
    await s.ajax(prefix+'encargos_tabela_recolhimentos_painel_confirmar');
   }
   fields();await s.ajax('listaEncargo_painel_confirmar');cumulative+=charge.cents;s.assertMoney('collapseTotaisEncargo_valor_total',cumulative);
   await s.ajax(prefix+'btnPredoc');await predoc(s,charge.pre);
  }
 }
 async function payment(s,p){
  await s.tab('abaDadosPagRecId');s.put('dataPrevistaPagamento_calendarInputDate',p.basic.dtPgtoReceb,'date');
  const payment=p.payments[0],existing=s.el('lista_DPgtoOB:0:codigoFavorecido_output',false);
  if(s.el('lista_DPgtoOB:1:codigoFavorecido_output',false))throw new Error('Foi apresentado mais de um pagamento.');
  if(existing){if(Core.digits(existing.textContent)!==payment.favored)throw new Error('O favorecido gerado pelo SIAFI ('+existing.textContent.trim()+') difere do favorecido do pagamento. Ajuste manual necessário.');s.assertMoney('lista_DPgtoOB:0:valorPredoc_output',payment.cents);}
  else{await s.ajax('lista_DPgtoOB_painel_incluir',{single:true});s.put('lista_DPgtoOB:0:codigoFavorecido_input',payment.favored);s.put('lista_DPgtoOB:0:valorPredoc_input',payment.vlr,'money');await s.ajax('lista_DPgtoOB_painel_confirmar');s.assertMoney('lista_DPgtoOB:0:valorPredoc_output',payment.cents);}
  await s.ajax('lista_DPgtoOB:0:btnPredoc');await predoc(s,payment.pre);
 }
 // Aba Despesa a Anular, conforme a captura de 10/11/2026 (ADS001, um item, retorno 'C').
 async function annulments(s,p){
  if(!p.annulments.length)return;
  await s.tab('abaDespesaAnularId');let cumulative=0;
  const group=p.annulments[0];
  s.put('campo_situacao_input',group.codSit);await s.ajax('botao_ConfirmarSituacao');
  s.put('codigoUGEmpenho_input',group.codUgEmpe||p.ug);s.variables(group,'DespAnular_');
  for(let i=0;i<group.items.length;i++){
   if(i)await s.ajax('lista_DespAnular_painel_incluir');
   const item=group.items[i],prefix='lista_DespAnular:'+i+':';
   s.put(prefix+'DespAnular_item_num_empenho_input',item.numEmpe);s.put(prefix+'DespAnular_item_num_subitem_input',item.codSubItemEmpe);
   const liquidated=s.el(prefix+'liquidado_item');
   if(Network.getValue(liquidated)!=='true')throw new Error('O SIAFI não apresentou a despesa a anular como item liquidado.');
   s.variables(item,prefix+'DespAnular_item_');s.put(prefix+'DespAnular_item_valor_item_input',item.vlr,'money');
   // O campo "Liquidado?" vem travado em SIM e o navegador o envia mesmo assim; a requisição repete a captura.
   await s.ajax('lista_DespAnular_painel_confirmar',{pairs:[[liquidated.getAttribute('name'),'true']]});
   if(s.lastData==='M')throw new Error('O SIAFI abriu a janela para escolher o item do Principal que recebe a despesa a anular (há mais de um item no empenho '+item.numEmpe+'). Essa janela ainda não foi capturada: nada foi salvo. Envie a captura dessa etapa para concluir a automação.');
   if(s.lastData!=='C')throw new Error('O SIAFI não confirmou a despesa a anular (retorno "'+s.lastData+'"). Nada foi salvo.');
   cumulative+=item.cents;s.assertMoney('collapseTotaisDespAnular_valor_total',cumulative);
   const shown=s.el(prefix+'DespAnular_item_num_empenho_output',false);
   if(shown&&shown.textContent.trim()!==item.numEmpe)throw new Error('O SIAFI retornou outro empenho na despesa a anular.');
  }
 }
 const uuid=()=>crypto.randomUUID?crypto.randomUUID():('10000000-1000-4000-8000-100000000000').replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(c)/4).toString(16));
 function referenceDate(value){
  if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)){Core.date(value);return {day:value,wire:value};}
  const numeric=typeof value==='number'||typeof value==='string'&&/^\d{12,14}$/.test(value);
  if(!numeric&&!(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)))throw new Error('A data de referência de Detacustos veio em um formato não reconhecido.');
  const date=new Date(numeric?Number(value):value);
  if(!Number.isFinite(date.getTime()))throw new Error('A data de referência de Detacustos é inválida.');
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const piece=type=>parts.find(part=>part.type===type).value;
  return {day:piece('year')+'-'+piece('month')+'-'+piece('day'),wire:date.toISOString()};
 }
 function emptyCostRow(item){
  const noCode=item.codigoCentroCusto===undefined||item.codigoCentroCusto===null||item.codigoCentroCusto==='';
  return item.editMode===true&&noCode&&!String(item.tituloCentroCusto||'').trim()&&!item.ccGenerico&&!item.operacao;
 }
 async function costs(s,p){
  if(!p.costs.length)return;
  await s.tab('abaDetacustos');
  const groups=new Map();
  for(const cost of p.costs){const key=(cost.annul?'A':cost.enc?'E':'P')+cost.pco.numSeqItem+'/'+cost.item.numSeqItem;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(cost);}
  if(!s.costGroups.length)throw new Error('O SIAFI não forneceu os identificadores dos itens de Detacustos em um formato reconhecido. Baixe o diagnóstico; nenhum rascunho foi confirmado.');
  const cache=new Map(),used=new Set();
  // O rateio do principal segue a captura original e é obrigatório. O rateio da despesa a anular usa o mesmo
  // mecanismo, mas ainda não foi capturado: qualquer diferença vira pendência visível, sem tentar adivinhar.
  const soft=message=>Object.assign(new Error(message),{soft:true});
  for(const assigned of groups.values()){
   try{await one(assigned);}
   catch(error){
    if(!assigned[0].annul||!error.soft)throw error;
    s.pending.push('Rateio de centros de custo da despesa a anular ('+assigned[0].item.numEmpe+') não foi incluído: '+error.message+' Inclua manualmente no rascunho.');
   }
  }
  async function one(assigned){
   const example=assigned[0],fail=message=>example.annul?soft(message):new Error(message);
   let matches=s.costGroups.filter(item=>!used.has(String(item.uuid))&&item.situacao===example.pco.codSit&&String(item.codigoEmpenho)===example.item.numEmpe&&String(item.subelemento).padStart(2,'0')===example.item.codSubItemEmpe);
   // Dois grupos da mesma situação no mesmo empenho (com e sem contrato) distinguem-se pelo valor.
   if(matches.length>1)matches=matches.filter(item=>Math.round(Math.abs(Number(item.valor))*100)===example.item.cents);
   if(matches.length>1&&new Set(matches.map(item=>Codec.stringify({...item,uuid:'',itens:[]}))).size===1)matches=matches.slice(0,1);
   if(matches.length!==1)throw fail((matches.length?'Vínculo ambíguo':'Item não apresentado')+' em Detacustos: '+example.pco.codSit+' '+example.item.numEmpe+'.');
   const model=Codec.clone(matches[0]);
   if(Math.round(Number(model.valor)*100)!==example.item.cents)throw fail('O valor do item de Detacustos diverge do documento.');
   used.add(String(model.uuid));
   if(String(model.docHabil.codigoUgEmitente).padStart(6,'0')!==p.ug)throw new Error('UG emitente de Detacustos divergente.');
   if(model.docHabil.dataReferencia!==undefined&&model.docHabil.dataReferencia!==null&&model.docHabil.dataReferencia!==''){
    const reference=referenceDate(model.docHabil.dataReferencia);
    if(reference.day!==p.basic.dtEmis)throw new Error('A data de referência de Detacustos diverge da emissão do XML (SIAFI: '+Core.date(reference.day)+'; XML: '+Core.date(p.basic.dtEmis)+').');
    model.docHabil.dataReferencia=reference.wire;
   }
   const previous=model.itens||[];
   if(!Array.isArray(previous)||previous.length>1||previous.some(item=>!emptyCostRow(item)))throw fail('O item já contém rateio de centro de custo. A inclusão deve começar vazia.');
   const items=[],ndd=Core.digits(model.ndd);
   if(!/^\d{8}$/.test(ndd))throw fail('O SIAFI não informou a natureza de despesa detalhada do item em Detacustos.');
   for(const cost of assigned){
    if(cost.rel.codNatDespDet&&ndd!==cost.rel.codNatDespDet)throw fail('Natureza de despesa de Detacustos difere do XML.');
    const org=Number(model.docHabil.codigoOrgao),key=org+'/'+cost.codCentroCusto;
    if(!cache.has(key)){
     const result=await s.json('PUT','/cpr/api/cpr-dh/itens-centro-custo/centros-custo/',{codigo:cost.codCentroCusto,orgao:{codigo:org}});
     const list=Array.isArray(result)?result:[];const match=list.filter(row=>String(row.codigo)===String(cost.codCentroCusto));
     if(match.length!==1)throw new Error('Centro de custo não encontrado no órgão da sessão: '+cost.codCentroCusto);cache.set(key,match[0]);
    }
    const itemId=items.length===0&&previous[0]?.uuid?previous[0].uuid:uuid();
    items.push({uuid:itemId,ndd,mesAnoReferencia:cost.anoReferencia+'-'+String(cost.mesReferencia).padStart(2,'0')+'-01T03:00:00.000Z',unidadeSiorg:cost.codSIORG,codigoUgBeneficiada:Number(cost.codUgBenef),codigoOrgao:org,valor:cost.cents/100,editMode:true,modelNDD:ndd.replace(/^(\d)(\d)(\d{2})(\d{2})(\d{2})$/,'$1.$2.$3.$4.$5'),codigoCentroCusto:cost.codCentroCusto});
   }
   model.itens=items;
   const result=await s.json('PUT','/cpr/api/cpr-dh/itens-centro-custo/validar/',model);
   if(!result||!Array.isArray(result.mensagens)||!Array.isArray(result.itensCCValidos))throw fail('Resposta de validação de Detacustos não reconhecida.');
   if(result.mensagens.length)throw fail('Validação de Detacustos: '+Codec.stringify(result.mensagens));
   if(result.itensCCValidos.length!==items.length||items.some(item=>!result.itensCCValidos.includes(item.uuid)))throw fail('O SIAFI não validou todos os centros de custo.');
   const payload=items.map(item=>({...item,tituloCentroCusto:cache.get(Number(model.docHabil.codigoOrgao)+'/'+item.codigoCentroCusto).titulo,editMode:false,uuidItemDH:model.uuid,operacao:'I'}));
   await s.ajax('jsAtualizarItem',{pairs:[['param',Codec.stringify(payload)]]});
   model.itens=payload;
  }
 }
 async function save(s,name,p){
  await s.ajax('salvarRascunho_botao');
  // A abertura do modal também é uma requisição: confirmar a data persistida no formulário.
  await verifyEmission(s,p,{allowNavigation:false});
  s.put('formRascunho:inputRascunho',name);await s.ajax('formRascunho:btnConfirmar');
  if(!s.lastMessages.some(message=>/IN0002/.test(message)&&/Salvar Rascunho realizada \(o\) com sucesso/i.test(message)))throw new Error('O SIAFI não confirmou o salvamento do rascunho. Confira antes de repetir.');
 }
 function registeredResult(raw,p){
  // A prova de registro vem exclusivamente do modal retornado pelo SIAFI, não de um contador local.
  const doc=new DOMParser().parseFromString(raw,'text/html');
  const result=doc.getElementById('modalRegistrarCodigoDocumentoHabil');
  if(!result)return null;
  const legend=Array.from(result.getElementsByTagName('legend')).find(x=>/Documento Hábil Registrado/i.test(x.textContent));
  const match=/N[úu]mero do Documento H[áa]bil Registrado:\s*(20\d{2}(?:NP|RP|RB)\d{6})/i.exec(legend?.textContent||'');
  if(!match||match[1].slice(0,4)!==p.year||match[1].slice(4,6)!==p.type)throw new Error('O retorno do SIAFI não trouxe um número de DH coerente. Confira o registro antes de continuar.');
  const table=doc.getElementById('form_manterDocumentoHabil:tableNsGeradas');
  const documentos=table?Array.from(table.getElementsByTagName('a')).map(x=>x.textContent.trim()).filter(x=>/^\d{6}\/20\d{2}[A-Z]{2}\d{6}$/.test(x)):[];
  return {numero:match[1],documentos:[...new Set(documentos)],emissao:p.basic.dtEmis,at:new Date().toISOString()};
 }
 async function restoreEmission(s,p){
  // O SIAFI pode restaurar a emissão do dia ao modificar outras abas.
  // Após os centros de custo, executar o MESMO fluxo de Alterar Dados Básicos
  // registrado no SIAFI em 13/11/2026, não apenas escrever em um campo existente.
  await s.tab('abaDadosBasicosId');
  const enabled=el=>!!el&&!el.disabled&&!el.hasAttribute('disabled');
  const change=s.el('btnAlterarDadosBasicos',false);
  if(enabled(change)){
   await s.ajax('btnAlterarDadosBasicos');
  }else if(!enabled(s.el('btnConfirmarDadosBasicos',false))){
   throw new Error('O SIAFI não ofereceu Alterar nem edição ativa de Dados Básicos. Salvamento/registro bloqueado.');
  }
  // A captura manual validou primeiro a UG pagadora e só então alterou a data.
  const ug=s.el('pagadoraRecebedora_input',false);
  if(!ug||Core.digits(Network.getValue(ug))!==Core.digits(p.ug))throw new Error('UG pagadora não conferiu ao reabrir Dados Básicos. Salvamento/registro bloqueado.');
  await s.ajax('pagadoraRecebedora_sp',{region:'form_manterDocumentoHabil:pagadoraRecebedora_reg_cv'});
  const input=s.el('dataEmissao_calendarInputDate',false);
  if(!enabled(input)||!enabled(s.el('btnConfirmarDadosBasicos',false)))throw new Error('O SIAFI não abriu Dados Básicos em modo de edição. Salvamento/registro bloqueado.');
  const wanted=Core.date(p.basic.dtEmis);
  s.put('dataEmissao_calendarInputDate',p.basic.dtEmis,'date');
  if(Network.getValue(s.el('dataEmissao_calendarInputDate')).trim()!==wanted)throw new Error('A data não permaneceu no campo editável. Salvamento/registro bloqueado.');
  await s.ajax('btnConfirmarDadosBasicos');
  // A evidência deve vir da RESPOSTA desse POST, não de uma cópia anterior do formulário.
  const returned=new DOMParser().parseFromString(s.lastRaw||'','text/html');
  const confirmed=Network.find(returned,'form_manterDocumentoHabil:dataEmissao_outputText');
  if(!confirmed||confirmed.textContent.trim()!==wanted){
   throw new Error('O SIAFI não confirmou a emissão contábil '+wanted+' após Alterar Dados Básicos'+(confirmed?' (retornou '+confirmed.textContent.trim()+')':' (resposta sem a data confirmada)')+'. Salvamento/registro bloqueado.');
  }
  await verifyEmission(s,p,{allowNavigation:false});
 }
 async function verifyEmission(s,p,{allowNavigation=true}={}){
  // O XML e o termo convertido usam dadosBasicos.dtEmis. Não registrar em data distinta.
  let shown=s.el('dataEmissao_outputText',false),input=s.el('dataEmissao_calendarInputDate',false);
  if(!shown&&!input&&allowNavigation){await s.tab('abaDadosBasicosId');shown=s.el('dataEmissao_outputText',false);input=s.el('dataEmissao_calendarInputDate',false);}
  const expected=Core.date(p.basic.dtEmis);
  if(!shown&&!input)throw new Error('Não foi possível reler a Data de Emissão Contábil do SIAFI. Registro bloqueado.');
  if(shown&&shown.textContent.trim()!==expected)throw new Error('Emissão contábil diverge: documento '+expected+'; SIAFI '+shown.textContent.trim()+'. Registro bloqueado.');
  if(input&&Network.getValue(input).trim()&&Network.getValue(input).trim()!==expected)throw new Error('Data de emissão do formulário diverge do documento. Registro bloqueado.');
 }
 async function register(s,p,beforeCommit){
  if(p.type!=='NP')throw new Error('Registro definitivo permitido apenas para NP nesta versão.');
  await verifyEmission(s,p);
  await s.ajax('btnRegistrar');
  if(s.lastData.trim().toLowerCase()!=='true')throw new Error('O SIAFI não autorizou a etapa de registro. Nenhum comando definitivo foi enviado.');
  await verifyEmission(s,p,{allowNavigation:false});
  // Depois de marcar duravelmente como "saving", qualquer timeout vira pendência de conferência, sem novo POST.
  await beforeCommit();
  let error=null;
  try{await s.ajax('jsDoRegistrar');}catch(e){error=e;}
  const result=registeredResult(s.lastRaw,p);
  if(!result)throw new Error('O SIAFI não retornou comprovante de NP registrada. Confira a INCDH antes de uma nova tentativa.'+(error?' '+error.message:''));
  return result;
 }
 async function fill(s,p,{name,phase=()=>{},beforeSave=async()=>{},mode='draft'}){
  const steps=[['Dados básicos',basic],['Empenhos',principal],['Deduções',deductions],['Encargos',encargos],['Despesa a anular',annulments],['Pagamento',payment],['Centros de custo',costs]];
  for(const [label,fn]of steps){if(label==='Despesa a anular'&&!p.annulments.length||label==='Encargos'&&!p.encargos.length)continue;phase(label);await fn(s,p);}
  phase('Conferir emissão contábil');
  await restoreEmission(s,p);
  if(mode==='register'){
   phase('Registrar NP');s.registration=await register(s,p,beforeSave);
  }else{
   phase('Salvar rascunho');await verifyEmission(s,p);await beforeSave();await save(s,typeof name==='function'?name():name,p);
  }
  return s.pending.slice();
 }
 return {basic,principal,predoc,deductions,encargos,annulments,payment,costs,save,fill,register,registeredResult,verifyEmission,restoreEmission,referenceDate,emptyCostRow};
})();
// END NETWORK DRIVER

// BEGIN RUNTIME
// Equivale ao @match https://siafi.tesouro.gov.br/*
if(location.hostname!=='siafi.tesouro.gov.br'){console.warn('[Robô SIAFI] Execute com a aba do SIAFI (siafi.tesouro.gov.br) aberta.');return;}
if(window.top!==window.self){console.warn('[Robô SIAFI] No console, deixe o seletor de contexto em "top" e execute de novo.');return;}
const recoveryMode=!document.getElementById('frmMenu')&&/ER0580/.test(document.body?.textContent||'');
if(!document.getElementById('frmMenu')&&!recoveryMode){console.warn('[Robô SIAFI] Abra o Painel do Usuário do SIAFI e execute de novo.');return;}
if(document.getElementById('sigeo-siafi-robo')){console.info('[Robô SIAFI] O painel já está aberto nesta página (se o Tampermonkey ainda estiver ativo, desative o script nele).');return;}
const VERSION='0.8.7.1',DEFAULT_UG='080008',QUEUE_SLOT='sigeoSiafiNetworkQueueV2',TRACE_SLOT='sigeoSiafiTraceV3',UI_SLOT='sigeoSiafiUiV3',RETURN_SLOT='sigeoSiafiReturnV3',SUPPLIERS_KEY='siafi_robo_fornecedores_v1',HISTORY_KEY='siafi_robo_rascunhos_v1',REGISTERED_KEY='siafi_robo_nps_registradas_v1';
const originalPage=typeof unsafeWindow!=='undefined'?unsafeWindow:window;
const requestFetch=originalPage.fetch.bind(originalPage);
let parseTimer,documents=[],prepared=null,running=false,stopped=false,syncing=false,blocked=false,session=null,currentPhase='',tabState={},leaseKey='',leaseTimer=null,queue=null,ready=false;
let expanded=false,publicMessage='',lastTrace=null,returnState=null,handedOff=false;
let reading=null,docSource='',fileLabel='',planBase=0,planTotal=0,clearArmed=false;
const events=[];
const id=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const instance=id();
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.setAttribute('class',cls);if(text!==undefined)el.textContent=text;return el;};
const panel=make('aside');panel.id='sigeo-siafi-robo';panel.setAttribute('aria-label','Robô SIAFI');panel.setAttribute('data-open','false');
const css=make('style');css.textContent=`
#sigeo-siafi-robo{position:fixed;right:14px;bottom:14px;width:252px;max-width:calc(100vw - 28px);z-index:2147483646;background:rgba(255,255,255,.76);color:#183c34;border:1px solid rgba(7,92,81,.23);border-radius:14px;box-shadow:0 5px 20px #12382d18;backdrop-filter:blur(9px);font:13px/1.4 system-ui,Arial;overflow:hidden}
#sigeo-siafi-robo[data-open=true]{width:338px;background:rgba(255,255,255,.93)}
#sigeo-siafi-robo *{box-sizing:border-box;font-family:inherit}#sigeo-siafi-robo [hidden]{display:none!important}
#sigeo-siafi-robo button{font-size:12px;line-height:1.3;cursor:pointer;color:#075c51;border-radius:8px;border:1px solid #075c5130;background:#fff;padding:8px 10px;box-shadow:none;text-transform:none}
#sigeo-siafi-robo button:disabled{opacity:.5;cursor:default}#sigeo-siafi-robo .sr-head{display:flex;align-items:center;gap:6px;padding:5px 7px}
#sigeo-siafi-robo .sr-toggle{display:flex;flex:1;align-items:center;text-align:left;border:0;background:transparent;gap:8px;padding:6px;min-width:0}
#sigeo-siafi-robo .sr-dot{height:8px;width:8px;border-radius:50%;background:#13866d;flex:none}#sigeo-siafi-robo .sr-heading{font-weight:650;font-size:12px;display:block}
#sigeo-siafi-robo .sr-pill{font-size:11px;color:#506b64;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
#sigeo-siafi-robo .sr-stop{font-size:11px;padding:6px 8px;background:#fff8f2;color:#82552b}#sigeo-siafi-robo .sr-body{padding:8px 13px 12px;max-height:65vh;overflow:auto}
#sigeo-siafi-robo .sr-help{color:#566b65;margin:0 0 9px;font-size:12px}#sigeo-siafi-robo label{display:block;font-size:12px;margin:7px 0 4px;font-weight:600}
#sigeo-siafi-robo textarea,#sigeo-siafi-robo select,#sigeo-siafi-robo input{display:block;width:100%;border:1px solid #ccd9d3;border-radius:7px;padding:7px;background:#ffffffde;color:#233f35;font-size:12px}
#sigeo-siafi-robo textarea{height:92px;resize:vertical;font-family:monospace;font-size:11px}#sigeo-siafi-robo .sr-preview{font-size:12px;margin:8px 0;color:#3f5e52}
#sigeo-siafi-robo .sr-primary{display:block;width:100%;background:#075c51;color:#fff;font-weight:650;border:0;padding:10px;margin-top:9px}
#sigeo-siafi-robo .sr-state{font-size:12px;margin:8px 0 0;white-space:pre-wrap}#sigeo-siafi-robo .sr-options{border-top:1px solid #d9e2dc;margin-top:11px;padding-top:8px}
#sigeo-siafi-robo summary{cursor:pointer;font-size:11px;color:#647b70}#sigeo-siafi-robo .sr-options button{margin:7px 4px 0 0;font-size:11px}
#sigeo-siafi-robo .sr-journal{max-height:100px;overflow:auto;white-space:pre-wrap;font:10px/1.4 monospace;color:#64746d;background:#f7faf7;padding:6px;border-radius:5px}
#sigeo-siafi-robo .sr-version{font-size:10px;color:#819088;margin-top:8px}#sigeo-siafi-robo .sr-preview{white-space:pre-line}
#sigeo-siafi-robo .sr-progress{padding:2px 13px 10px}#sigeo-siafi-robo .sr-progress-top{display:flex;align-items:baseline;gap:8px;margin-bottom:5px}
#sigeo-siafi-robo .sr-pct{font-size:20px;line-height:1;font-weight:700;color:#075c51;font-variant-numeric:tabular-nums;min-width:48px}
#sigeo-siafi-robo .sr-progress-text{font-size:11px;color:#506b64;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
#sigeo-siafi-robo .sr-track{height:6px;border-radius:3px;background:#dfe9e4;overflow:hidden}#sigeo-siafi-robo .sr-fill{height:100%;width:0;border-radius:3px;background:#13866d;transition:width .25s ease}
#sigeo-siafi-robo .sr-file{display:block;width:100%;border-style:dashed;padding:10px;font-weight:600}#sigeo-siafi-robo[data-drop=true]{border-color:#13866d;box-shadow:0 0 0 3px #13866d33}
#sigeo-siafi-robo .sr-edit{border-style:solid;margin-top:8px;font-weight:600}#sigeo-siafi-robo .sr-actions{display:flex;gap:6px;margin-top:9px;flex-wrap:wrap}#sigeo-siafi-robo .sr-actions .sr-primary{flex:1;width:auto;margin-top:0}#sigeo-siafi-robo .sr-clear{flex:none;color:#566b65}
#sigeo-siafi-robo .sr-register{background:#f4f9f5;color:#075c51;border-color:#338a77;flex:1;font-weight:700}#sigeo-siafi-robo .sr-results{border-top:1px solid #d9e2dc;margin-top:12px;padding-top:8px}#sigeo-siafi-robo .sr-result-title{font-size:12px;font-weight:700;margin:2px 0 6px}#sigeo-siafi-robo .sr-result-row{display:flex;gap:6px;align-items:center;margin:3px 0;font-variant-numeric:tabular-nums}#sigeo-siafi-robo .sr-result-row code{flex:1;font-size:12px;color:#124d46;user-select:all}#sigeo-siafi-robo .sr-result-row button{padding:5px 7px}#sigeo-siafi-robo .sr-extra{font-size:10px;color:#687b74;overflow-wrap:anywhere}#sigeo-siafi-robo .sr-result-actions{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
@media (prefers-reduced-motion:reduce){#sigeo-siafi-robo .sr-fill{transition:none}}
`;
const head=make('div','sr-head'),toggle=make('button','sr-toggle');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir painel de rascunhos');
const dot=make('span','sr-dot'),heading=make('span'),headingText=make('span','sr-heading','SIAFI · NP e rascunhos'),pill=make('span','sr-pill','Abrir');heading.append(headingText,pill);toggle.append(dot,heading);head.append(toggle);
const body=make('div','sr-body');body.hidden=true;
const subtitle=make('p','sr-help','Escolha o termo (PDF) ou o XML. Salve um rascunho ou registre uma NP depois de conferir.');
const fileInput=make('input');fileInput.type='file';fileInput.accept='.pdf,.xml,.json,application/pdf,text/xml,application/xml,application/json';fileInput.multiple=true;fileInput.hidden=true;fileInput.setAttribute('aria-hidden','true');fileInput.tabIndex=-1;
const label=make('label',null,'Ou cole o XML');label.setAttribute('for','sigeo-siafi-xml');
const source=make('textarea');source.id='sigeo-siafi-xml';source.placeholder='Cole o XML aqui';source.setAttribute('aria-label','XML das notas');
const selection=make('select');selection.setAttribute('aria-label','Notas selecionadas');selection.hidden=true;
const preview=make('p','sr-preview','');
const state=make('p','sr-state','');state.setAttribute('aria-live','polite');
const progress=make('div','sr-progress');progress.hidden=true;progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');progress.setAttribute('aria-label','Progresso');
const progressTop=make('div','sr-progress-top'),progressPct=make('strong','sr-pct','0%'),progressText=make('span','sr-progress-text',''),progressTrack=make('div','sr-track'),progressFill=make('div','sr-fill');
progressTop.append(progressPct,progressText);progressTrack.append(progressFill);progress.append(progressTop,progressTrack);
const options=make('details','sr-options'),optionsTitle=make('summary',null,'Opções e diagnóstico');options.append(optionsTitle);
const prefixLabel=make('label',null,'Prefixo dos nomes (opcional)'),prefix=make('input');prefix.value='';prefix.placeholder='fornecedor + nota';prefix.maxLength=12;prefixLabel.setAttribute('for','sigeo-siafi-prefixo');prefix.id='sigeo-siafi-prefixo';
const journal=make('pre','sr-journal');
function button(text,fn,parent=body,cls=''){const b=make('button',cls,text);b.type='button';b.onclick=fn;parent.appendChild(b);return b;}
const pick=button('Escolher termo (PDF) ou XML',()=>fileInput.click(),body,'sr-file');
body.replaceChildren(subtitle,pick,fileInput,label,source,selection,preview);
const edit=button('Revisar e complementar',()=>openEditor(),body,'sr-file sr-edit');edit.title='Abre em outra aba um espelho das abas do SIAFI para conferir, alterar e acrescentar lançamentos antes de salvar';
const actions=make('div','sr-actions');body.append(actions);
const results=make('section','sr-results');results.setAttribute('aria-label','Números de documentos hábeis registrados');results.hidden=true;body.append(results);
panel.append(css,head,progress,body);document.body.appendChild(panel);
for(const type of ['click','keydown','change','input'])panel.addEventListener(type,event=>event.stopPropagation());
const friendlyPhase={'Abrindo INCDH':'Preparando a nota','Dados básicos':'Dados da nota','Empenhos':'Empenhos','Deduções':'Retenções','Encargos':'Encargos','Despesa a anular':'Despesa a anular','Pagamento':'Pagamento','Centros de custo':'Rateios','Salvar rascunho':'Salvando','Conferir emissão contábil':'Revisando a data','Registrar NP':'Registrando NP','Retorno ao Painel':'Finalizando'};
function setExpanded(value){expanded=!!value;panel.setAttribute('data-open',expanded?'true':'false');body.hidden=!expanded;toggle.setAttribute('aria-expanded',String(expanded));toggle.setAttribute('aria-label',expanded?'Recolher painel de rascunhos':'Abrir painel de rascunhos');}
toggle.onclick=()=>setExpanded(!expanded);
function log(message,type='info'){
 const clean=String(message).replace(/https?:\/\/[^\s<>]+/g,'[endereço omitido]');
 events.push({em:new Date().toISOString(),fase:currentPhase,tipo:type,mensagem:clean});if(events.length>600)events.shift();
 if(type==='erro'){publicMessage=clean;setExpanded(true);}
 journal.textContent=events.slice(-8).map(e=>e.mensagem).join('\n');
}
function tabCall(kind,value){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('O navegador não respondeu ao guardar o estado da série.')),8000);const done=result=>{clearTimeout(timer);resolve(result);};try{if(kind==='get')GM_getTab(done);else GM_saveTab(value,()=>done(value));}catch(error){clearTimeout(timer);reject(error);}});}
async function persistQueue(q){queue=q;q.updatedAt=Date.now();tabState[QUEUE_SLOT]=Codec.stringify(q);await tabCall('save',tabState);}
function history(){try{const rows=JSON.parse(GM_getValue(HISTORY_KEY,'[]'));return Array.isArray(rows)?rows:[];}catch(_){return [];}}
function registrations(){try{const rows=JSON.parse(GM_getValue(REGISTERED_KEY,'[]'));return Array.isArray(rows)?rows.filter(r=>/^20\d{2}NP\d{6}$/.test(r.numero||'')):[];}catch(_){return [];}}
function check(cleanup=false){
 if(stopped&&!cleanup)throw new Error('Série interrompida. Confira os rascunhos antes de repetir.');
 if(leaseKey){const value=JSON.parse(GM_getValue(leaseKey,'null'));if(value?.id!==instance)throw new Error('Outra execução assumiu esta sessão. A série parou.');}
}
function release(){if(leaseTimer)clearInterval(leaseTimer);leaseTimer=null;if(leaseKey){try{const old=JSON.parse(GM_getValue(leaseKey,'null'));if(old?.id===instance)GM_setValue(leaseKey,'null');}catch(_){}leaseKey='';}}
function acquire(ug,year){
 leaseKey='siafi_robo_net_lock_'+ug+'_'+year;
 const current=JSON.parse(GM_getValue(leaseKey,'null'));if(current?.id!==instance&&current?.ate>Date.now()){leaseKey='';throw new Error('Já existe outra série em execução para esta UG e exercício.');}
 const renew=()=>{const current=JSON.parse(GM_getValue(leaseKey,'null'));if(current?.id&&current.id!==instance){stopped=true;return;}GM_setValue(leaseKey,Codec.stringify({id:instance,ate:Date.now()+65000}));};
 GM_setValue(leaseKey,Codec.stringify({id:instance,ate:Date.now()+65000}));check();leaseTimer=setInterval(renew,5000);
}
function indexes(){return selection.value==='all'?documents.map((_,i)=>i):/^\d+$/.test(selection.value)?[+selection.value]:[];}
function suppliers(){try{const data=JSON.parse(GM_getValue(SUPPLIERS_KEY,'{}'));return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}catch(_){return {};}}
function queueSummary(){if(!queue)return '';const s=Queue.summary(queue);return queue.mode==='register'?s.registered+' NP(s) registrada(s)'+(s.existing?' · '+s.existing+' já registrada(s)':''):s.saved+' salvo(s)'+(s.existing?' · '+s.existing+' já existente(s)':'');}
function queueNotes(){return queue?queue.items.flatMap(item=>(item.notes||[]).map(note=>'NF '+item.note.split(',')[0]+': '+note)):[];}
function completionMessage(){const notes=queueNotes();return queueSummary()+'.'+(notes.length?'\nAtenção — '+notes.join('\n'):'');}
function percent(){
 if(reading)return Math.min(100,Math.round(reading.done/Math.max(1,reading.total)*100));
 if(queue&&running){
  const total=Math.max(1,queue.items.length),done=queue.items.filter(x=>['saved','registered','existing'].includes(x.status)).length;
  const within=planTotal&&done<total?Math.min(.98,Math.max(0,((session?.requests.length||0)-planBase)/planTotal)):0;
  return Math.min(99,Math.floor((done+within)/total*100));
 }
 return syncing||handedOff?99:100;
}
function render(){
 renderRegistrations();
 const busy=running||syncing||handedOff,loading=!!reading,locked=busy||loading||recoveryMode;
 source.disabled=locked;selection.disabled=locked;prefix.disabled=locked;pick.disabled=locked;start.disabled=locked||!ready||blocked;registerButton.disabled=locked||!ready||blocked;stop.disabled=!running||syncing;stop.hidden=!running||syncing;finish.hidden=!queue||queue.status==='completed';finish.disabled=busy;
 clear.disabled=busy||loading;clear.textContent=clearArmed?'Confirmar limpeza':'Limpar';
 edit.hidden=!documents.length||recoveryMode;edit.disabled=locked;
 returnButton.hidden=!blocked||recoveryMode||!!session?.sessionLost||busy;
 const pct=percent();progress.hidden=!(busy||loading);progressFill.style.width=pct+'%';progressPct.textContent=pct+'%';progress.setAttribute('aria-valuenow',String(pct));
 if(loading)progressText.textContent=reading.label;
 else if(running&&queue){const total=queue.items.length;progressText.textContent=(total>1?'Nota '+Math.min(queue.index+1,total)+' de '+total+' · ':'')+(friendlyPhase[currentPhase]||'Preparando');}
 else progressText.textContent=busy?'Atualizando o Painel…':'';
 progress.setAttribute('aria-valuetext',pct+'% — '+progressText.textContent);
 if(syncing||handedOff)pill.textContent='Atualizando o Painel…';
 else if(loading)pill.textContent=pct+'% · Lendo o arquivo';
 else if(running){const item=queue?.items[queue.index];pill.textContent=pct+'% · '+(item?'NF '+item.note.split(',')[0]+' · ':'')+(friendlyPhase[currentPhase]||'Preparando');}
 else if(blocked||recoveryMode)pill.textContent='Acesso ao SIAFI';
 else if(queue?.status==='completed')pill.textContent=queueSummary();else if(queue?.status==='paused')pill.textContent='Tentativa interrompida';else pill.textContent=documents.length?'Pronto para conferir':'Escolha o termo ou o XML';
 state.textContent=publicMessage||(running?'Aguarde a conclusão para usar o SIAFI.':queue?.status==='completed'?completionMessage()+' Você já pode usar o SIAFI.':'');
 dot.style.background=blocked||recoveryMode?'#b77035':running||syncing||loading?'#c19b33':'#13866d';
}
function renderRegistrations(){
 const records=registrations(),current=queue?.mode==='register'?queue.items.map(x=>x.registration?.numero).filter(Boolean):[];
 const selected=current.length?records.filter(x=>current.includes(x.numero)):records.slice(-12).reverse();
 results.replaceChildren();results.hidden=!selected.length;
 if(!selected.length)return;
 results.append(make('div','sr-result-title',(current.length?'NPs desta série':'Últimas NPs registradas')+' ('+selected.length+')'));
 for(const item of selected){
  const row=make('div','sr-result-row'),value=make('code',null,item.numero);
  const copy=button('Copiar',()=>copyNumbers(item.numero),row);copy.setAttribute('aria-label','Copiar '+item.numero);
  row.prepend(value);results.append(row);
  if(item.documentos?.length)results.append(make('div','sr-extra','Documentos contábeis: '+item.documentos.join(' · ')));
 }
 const action=make('div','sr-result-actions');button('Copiar todos',()=>copyNumbers(selected.map(x=>x.numero).join('\n')),action);results.append(action);
}
async function copyNumbers(value){
 try{
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function')await navigator.clipboard.writeText(value);
  else{const area=make('textarea');area.value=value;document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw new Error('Cópia indisponível');}
  publicMessage=value.includes('\n')?'Números de NP copiados (um por linha).':'NP '+value+' copiada.';
 }catch(_){publicMessage='Não foi possível copiar automaticamente. Selecione o número no visor e use Ctrl+C.';}
 render();
}
function choose(){
 prepared=null;
 try{
  const chosen=indexes();if(!chosen.length){preview.textContent='';return;}
  let total=0,existing=0,last=null;const saved=history();
  for(const index of chosen){const p=Core.prepare(documents[index]);total+=p.gross;last=p;if(saved.some(row=>row.hash===Core.fingerprint(p.raw)))existing++;}
  prepared=chosen;
  const lines=[];if(fileLabel)lines.push('Arquivo: '+fileLabel);
  lines.push(chosen.length+' nota(s) · R$ '+Core.brMoney(total)+(existing?' · '+existing+' com rascunho salvo':''));
  lines.push('Emissão contábil: '+(chosen.length===1?Core.date(last.basic.dtEmis):'conforme cada documento')+' (será conferida antes do registro).');
  if(chosen.length===1){
   const retained=Core.sum(last.deductions.map(d=>d.cents)),annulled=Core.sum(last.annulments.map(a=>a.cents));
   if(retained)lines.push('Retenções: R$ '+Core.brMoney(retained));
   if(annulled)lines.push('Despesa a anular: R$ '+Core.brMoney(annulled));
   if(retained||annulled||last.balance)lines.push('Líquido: R$ '+Core.brMoney(Core.sum(last.payments.map(x=>x.cents))));
   if(last.balance)lines.push('⚠ Saldo sem pagamento neste documento: R$ '+Core.brMoney(last.balance)+' (bruto − deduções − líquido). Confirme que é intencional.');
   const charged=Core.sum(last.encargos.map(e=>e.cents));if(charged)lines.push('Encargos (não entram no líquido): R$ '+Core.brMoney(charged));
   if(last.type!=='NP')lines.push('Tipo de documento: '+last.type);
   for(const note of Core.array(last.raw.origemTermo?.avisos))lines.push('• '+note);
  }
  preview.textContent=lines.join('\n');
 }catch(error){preview.textContent=error.message;}
}
function setDocuments(list){
 documents=list;selection.replaceChildren();
 if(documents.length>1){const all=make('option',null,'Todas as notas ('+documents.length+')');all.value='all';selection.appendChild(all);}
 for(let i=0;i<documents.length;i++){const o=make('option');o.value=String(i);try{const p=Core.prepare(documents[i]);o.textContent='NF '+p.origins[0].numDocOrigem+' · R$ '+Core.brMoney(p.gross);}catch(_){o.textContent='Documento '+(i+1);}selection.appendChild(o);}
 selection.hidden=documents.length<2;selection.value=documents.length>1?'all':'0';choose();
}
function resetInput(){clearTimeout(parseTimer);source.value='';fileInput.value='';documents=[];prepared=null;docSource='';fileLabel='';selection.replaceChildren();selection.hidden=true;preview.textContent='';}
function analyzeXML(){
 if(running||syncing||reading)return;
 try{docSource='xml';fileLabel='';setDocuments(Core.parse(source.value));}
 catch(error){documents=[];prepared=null;docSource='';selection.hidden=true;preview.textContent=source.value.trim()?error.message:'';}
 render();
}
// O SIAFI altera o Array do navegador, e o leitor de PDF recusa-se a rodar assim. Por isso ele é carregado
// num quadro oculto e vazio, com JavaScript intacto, sem tocar em nada da página.
let pdfRealm=null;
function pdfLibrary(){
 if(pdfRealm)return pdfRealm;
 let main='',worker='';
 try{main=GM_getResourceText('pdfjs')||'';worker=GM_getResourceText('pdfjsWorker')||'';}catch(_){}
 if(main.length<1000||worker.length<1000)throw new Error('o leitor de PDF não foi baixado (cdn.jsdelivr.net). Use o XML.');
 const frame=document.createElement('iframe');frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;frame.title='Leitor de PDF';frame.style.cssText='display:none!important;width:0;height:0;border:0';
 panel.appendChild(frame);
 const view=frame.contentWindow,realm=view&&(view.wrappedJSObject||view);
 try{
  for(const code of [main,worker]){const tag=view.document.createElement('script');tag.textContent=code;(view.document.head||view.document.documentElement).appendChild(tag);}
  if(!realm.pdfjsLib||!realm.pdfjsWorker){realm.eval(main);realm.eval(worker);}
 }catch(_){}
 if(!realm||!realm.pdfjsLib||!realm.pdfjsWorker){frame.remove();throw new Error('o navegador bloqueou o leitor de PDF nesta página. Use o XML e envie o diagnóstico.');}
 const probe=[];for(const key in new realm.Array())probe.push(key);
 if(probe.length){frame.remove();throw new Error('não foi possível isolar o leitor de PDF da página do SIAFI.');}
 pdfRealm={lib:realm.pdfjsLib,Bytes:realm.Uint8Array};return pdfRealm;
}
// A UG vem do cabeçalho do SIAFI; ao abrir a INCDH o robô confere de novo com a sessão.
function sessionUG(){return (/C[oó]digo da UG:\s*(\d{6})/.exec(document.body?.textContent||'')||[])[1]||DEFAULT_UG;}
async function loadFiles(files){
 if(running||syncing||handedOff||recoveryMode||reading||!files.length)return;
 reading={done:0,total:files.length,label:'Abrindo o arquivo…'};publicMessage='';clearArmed=false;setExpanded(true);render();
 try{
  const list=[],names=[];
  for(let f=0;f<files.length;f++){
   const file=files[f];
   try{
    if(file.size>15e6)throw new Error('arquivo acima de 15 MB.');
    if(/\.pdf$/i.test(file.name)||file.type==='application/pdf'){
     await carregarLeitorPdf();const reader=pdfLibrary(),pages=await Termo.read(reader.lib,await file.arrayBuffer(),(page,total)=>{reading.done=f+page/total*.95;reading.label='Lendo o termo · página '+page+' de '+total;render();},reader.Bytes);
     reading.label='Conferindo os valores do termo…';render();
     list.push(Termo.build(pages,{ug:sessionUG()}));
    }else if(/\.json$/i.test(file.name)){
     // Documento salvo pelo painel de complemento.
     let data=null;try{data=JSON.parse(await file.text());}catch(_){}
     if(!data||data.formato!=='sigeo-siafi-documento'||!Array.isArray(data.documentos)||!data.documentos.length)throw new Error('não é um documento salvo pelo painel de complemento.');
     for(let i=0;i<data.documentos.length;i++)list.push(data.documentos[i]);
    }else{reading.label='Lendo o XML…';render();list.push(...Core.parse(await file.text()));}
   }catch(error){throw new Error(file.name+': '+error.message);}
   names.push(file.name);reading.done=f+1;render();
  }
  clearTimeout(parseTimer);source.value='';docSource='file';fileLabel=names.join(', ');setDocuments(list);
  if(!prepared&&preview.textContent)throw new Error(preview.textContent);
  log('Arquivo lido: '+fileLabel+'.');
 }catch(error){resetInput();log(error.message,'erro');}
 finally{reading=null;try{await persistTrace();}catch(_){}render();}
}
// Complemento manual: Chrome continua usando uma aba separada, como na versão validada.
// Firefox: evita a janela about:blank, que pode ter um compartimento isolado (Xray/USERSCRIPT_WORLD),
// e monta o mesmo Editor dentro de Shadow DOM em tela cheia, na aba atual.
let editorWindow=null,editorOverlay=null,editorPrintStyle=null;
function closeEmbeddedEditor(){
 if(editorOverlay){editorOverlay.remove();editorOverlay=null;}
 if(editorPrintStyle){editorPrintStyle.remove();editorPrintStyle=null;}
}
function openEmbeddedEditor(index,label,onApply){
 closeEmbeddedEditor();
 const layer=make('div');layer.id='sigeo-siafi-editor-overlay';
 layer.style.cssText='position:fixed!important;inset:0!important;z-index:2147483647!important;overflow:auto!important;display:block!important;background:#f6f4ee!important;isolation:isolate!important';
 const shadow=layer.attachShadow({mode:'open'});
 // A tela de edição fica isolada dos estilos do SIAFI, sem iframe, pop-up ou scripts externos.
 const hostStyle=document.createElement('style');
 hostStyle.textContent=':host{display:block;width:100%;min-height:100%;color-scheme:light}';
 shadow.appendChild(hostStyle);
 const printStyle=document.createElement('style');
 printStyle.textContent='@media print{body>*:not(#sigeo-siafi-editor-overlay){display:none!important}#sigeo-siafi-editor-overlay{position:static!important;inset:auto!important;overflow:visible!important}}';
 (document.head||document.documentElement).appendChild(printStyle);editorPrintStyle=printStyle;
 for(const type of ['click','keydown','change','input','submit'])layer.addEventListener(type,event=>event.stopPropagation());
 document.body.appendChild(layer);editorOverlay=layer;
 try{
  Editor.mount(document,shadow,{raw:Codec.clone(documents[index]),label,version:VERSION,
   onClose:closeEmbeddedEditor,onApply:raw=>onApply(raw,closeEmbeddedEditor)});
 }catch(error){closeEmbeddedEditor();throw error;}
}
function openEditor(){
 if(running||syncing||handedOff||reading||recoveryMode||!documents.length)return;
 const index=selection.value==='all'||selection.hidden?(documents.length===1?0:-1):Number(selection.value);
 if(!(index>=0)||!documents[index]){publicMessage='Escolha uma nota na lista para complementar (uma de cada vez).';setExpanded(true);render();return;}
 const label=(fileLabel||'XML colado').replace(/ \(editado\)$/,'');
 const onApply=async(raw,close)=>{
  if(running||syncing||handedOff||reading)return;
  const list=documents.slice();list[index]=raw;clearTimeout(parseTimer);source.value='';docSource='file';fileLabel=label+' (editado)';setDocuments(list);
  if(list.length>1){selection.value=String(index);choose();}
  publicMessage='Complemento aplicado. Confira o resumo antes de salvar rascunhos ou gerar NP.';setExpanded(true);
  try{await persistTrace();}catch(_){}
  render();try{close();}catch(_){}
 };
 // Firefox não acessa necessariamente callbacks/DOM da aba about:blank no mesmo mundo do Tampermonkey.
 // No Chrome, a aba separada permanece idêntica à versão anterior.
 if(/\b(?:Firefox|FxiOS)\b/i.test(navigator.userAgent)){
  try{openEmbeddedEditor(index,label,onApply);}
  catch(error){log('Não foi possível abrir o complemento manual no Firefox: '+error.message,'erro');}
  return;
 }
 let win=null;try{win=window.open('about:blank','_blank');}catch(_){}
 if(!win){
  try{openEmbeddedEditor(index,label,onApply);}catch(error){log('Não foi possível abrir o complemento manual: '+error.message,'erro');}
  return;
 }
 let page=null;try{page=win.document;}catch(_){}
 if(!page){
  try{win.close();}catch(_){}
  try{openEmbeddedEditor(index,label,onApply);}catch(error){log('Não foi possível abrir o complemento manual: '+error.message,'erro');}
  return;
 }
 try{if(editorWindow&&editorWindow!==win&&!editorWindow.closed)editorWindow.close();}catch(_){}
 editorWindow=win;
 try{
  page.title='Complemento manual · robô SIAFI';if(!page.body)page.documentElement.appendChild(page.createElement('body'));page.body.style.margin='0';
  Editor.mount(page,page.body,{raw:Codec.clone(documents[index]),label,version:VERSION,
   onApply:raw=>onApply(raw,()=>win.close())});
 }catch(error){try{win.close();}catch(_){}log('Não foi possível abrir o painel de complemento: '+error.message,'erro');}
}
async function clearAll(){
 if(running||syncing||handedOff||reading)return;
 const live=!!queue&&Queue.isLive(queue);
 if(live&&!clearArmed){clearArmed=true;publicMessage='Há uma tentativa interrompida. Confira os rascunhos no SIAFI e clique em Confirmar limpeza para descartá-la.';render();return;}
 clearArmed=false;
 try{
  if(queue){if(live){queue.status='cancelled';await persistQueue(queue);}queue=null;delete tabState[QUEUE_SLOT];}
  resetInput();publicMessage=blocked&&!recoveryMode?'Entrada limpa. Clique em Voltar ao Painel antes de usar o SIAFI.':'';
  await persistTrace();
 }catch(error){log(error.message,'erro');}
 render();
}
function cloneLiveDocument(){
 const cloned=new DOMParser().parseFromString(document.documentElement.outerHTML,'text/html');
 for(const el of Network.controls(document.documentElement)){
  if(!el.id)continue;const target=Network.find(cloned,el.id);if(!target)continue;
  if(Network.plainTag(target)==='textarea')target.textContent=el.value;
  else if(Network.plainTag(target)==='select'){for(const option of Array.from(target.options))option.selected=option.value===el.value;}
  else{target.value=el.value;target.setAttribute('value',el.value);if(el.checked)target.setAttribute('checked','checked');else target.removeAttribute('checked');}
 }
 Network.find(cloned,'sigeo-siafi-robo')?.remove();return cloned;
}
function trace(){return {versao:VERSION,geradoEm:new Date().toISOString(),fase:currentPhase,serie:queue,eventos:events.slice(-400),requisicoes:session?.requests||lastTrace?.requisicoes||[],configuracoesCustos:session?.costGroups||lastTrace?.configuracoesCustos||[],confirmacoes:history().slice(-60),retornoPainel:returnState,sessaoEncerrada:!!session?.sessionLost||recoveryMode};}
async function persistTrace(){lastTrace=trace();tabState[TRACE_SLOT]=Codec.stringify(lastTrace);tabState[UI_SLOT]=Codec.stringify({source:source.value,prefix:prefix.value,selection:selection.value,docSource,fileLabel,docs:docSource==='file'?documents:[]});if(returnState)tabState[RETURN_SLOT]=Codec.stringify(returnState);await tabCall('save',tabState);}
function submitPanel(descriptor){
 const submit=originalPage.HTMLFormElement?.prototype?.submit;if(typeof submit!=='function')throw new Error('O navegador não disponibilizou o retorno normal ao Painel.');
 const form=make('form');form.setAttribute('method','POST');form.setAttribute('action',descriptor.action);form.setAttribute('target','_self');form.setAttribute('accept-charset','UTF-8');form.style.display='none';
 for(const [name,value]of descriptor.pairs){const input=make('input');input.type='hidden';input.setAttribute('name',name);input.value=value;input.setAttribute('value',value);form.appendChild(input);}
 document.body.appendChild(form);Reflect.apply(submit,form,[]);
}
async function returnToPanel(){
 if(!session||handedOff||!session.needsSync&&!session.sessionLost)return false;
 blocked=true;
 if(session.sessionLost){returnState={status:'session_error',at:new Date().toISOString()};publicMessage='O SIAFI encerrou o acesso. Feche as abas do SIAFI e entre novamente. Os rascunhos já confirmados estão no histórico.';await persistTrace();render();return false;}
 syncing=true;currentPhase='Retorno ao Painel';publicMessage='Concluindo e atualizando o Painel…';render();
 try{
  const descriptor=await session.preparePanel();
  returnState={status:'submitted',at:new Date().toISOString(),owner:instance,leaseKey};
  await persistTrace();handedOff=true;render();submitPanel(descriptor);return true;
 }catch(error){
  handedOff=false;returnState={status:session.sessionLost?'session_error':'failed',at:new Date().toISOString()};
  log(error.message,'erro');
  publicMessage=session.sessionLost?'O SIAFI encerrou o acesso. Feche suas abas e entre novamente.':'Os rascunhos confirmados foram preservados. Clique em Voltar ao Painel antes de usar o SIAFI.';
  await persistTrace();setExpanded(true);return false;
 }finally{syncing=false;render();}
}
const runOperation=async(mode)=>{
 if(running||syncing||handedOff||recoveryMode||reading)return;
 clearArmed=false;
 try{
  if(blocked)throw new Error('Atualize o Painel do SIAFI antes de iniciar outra tentativa.');
  if(queue&&Queue.isLive(queue)&&!Queue.canRestartBeforeSave(queue))throw new Error('Há uma tentativa pendente. Confira os rascunhos e use Encerrar tentativa nas opções.');
  if(!documents.length&&source.value.trim())analyzeXML();if(!documents.length)throw new Error(preview.textContent||'Escolha o termo em PDF ou cole o XML.');choose();if(!prepared)throw new Error(preview.textContent||'Confira o arquivo.');
  const liveForm=document.getElementById('form_manterDocumentoHabil'),fresh=!!document.getElementById('form_manterDocumentoHabil:codigoTipoDocHabil_input')&&!document.getElementById('form_manterDocumentoHabil:credorDevedor_input')&&!(document.getElementById('form_manterDocumentoHabil:numeroDocumentoHabil_input')?.value||'').trim();
  if(liveForm&&!fresh)throw new Error('Salve seu trabalho e abra o Painel do Usuário antes de usar o robô.');
  const stored=mode==='register'?registrations():history();
  if(mode==='register'){
   const toRegister=prepared.map(index=>Core.prepare(documents[index]));
   if(toRegister.some(p=>p.type!=='NP'))throw new Error('A opção Gerar NP aceita somente documentos NP. Use Salvar rascunhos para RP/RB.');
   const outstanding=prepared.filter(index=>!stored.some(row=>row.hash===Core.fingerprint(documents[index])));
   if(outstanding.length){
    const dates=Array.from(new Set(toRegister.map(p=>Core.date(p.basic.dtEmis)))).join(', ');
    if(!originalPage.confirm('REGISTRO DEFINITIVO NO SIAFI\n\nGerar '+outstanding.length+' NP(s) na UG '+toRegister[0].ug+'?\nEmissão contábil do(s) documento(s): '+dates+'\n\nO SIAFI atribuirá os números de NP. Esta ação não salva apenas rascunhos.'))return;
   }
  }
  const q=Queue.create(documents,prepared,prefix.value,id(),stored,suppliers(),mode,history());
  stopped=false;acquire(q.items[0].ug,q.items[0].year);running=true;session=null;returnState=null;publicMessage='';planBase=0;planTotal=0;await persistQueue(q);await persistTrace();setExpanded(false);render();
  session=new Network.Session({document:cloneLiveDocument(),url:location.href,fetch:requestFetch,check,log:()=>render()});
  await Queue.run(q,{
   save:persistQueue,history:()=>mode==='register'?registrations():history(),check,progress:()=>render(),
   open:async()=>{currentPhase='Abrindo INCDH';log('Abrindo INCDH para o documento '+(q.index+1)+' de '+q.items.length+'.');const current=Core.prepare(q.items[q.index].raw);planBase=session.requests.length;planTotal=Core.plan(current);render();await session.open(current);return {};},
   fill:async(p,item)=>{
    const since=Date.now();const notes=await Driver.fill(session,p,{mode,name:()=>item.name,phase:label=>{currentPhase=label;log('NF '+item.note+' · '+label);render();},beforeSave:async()=>{
     // Nome final com a razão social do SIAFI, usado apenas no histórico de rascunhos.
     const official=session.creditorName||'';
     if(official){
      const known=suppliers();if(known[p.creditor]!==official){known[p.creditor]=official;try{GM_setValue(SUPPLIERS_KEY,Codec.stringify(known));}catch(_){}}
      if(mode==='draft'&&item.autoName){const taken=new Set(history().map(row=>row.nome));for(const other of q.items)if(other!==item)taken.add(other.name);item.name=Queue.draftLabel(prefix.value,official,p.origins[0].numDocOrigem,taken);}
     }
     q.status='saving';item.status='saving';await persistQueue(q);}});
    if(mode==='register'){
     if(!session.registration?.numero)throw new Error('SIAFI sem número da NP registrada. Confira no sistema.');
     item.registration=session.registration;
     const h=registrations();
     h.push({hash:item.hash,nome:item.name,em:new Date().toISOString(),queueId:q.id,itemId:item.id,numero:item.registration.numero,documentKey:item.documentKey,documentos:item.registration.documentos,emissao:item.registration.emissao,nota:item.note,ug:item.ug});
     GM_setValue(REGISTERED_KEY,Codec.stringify(h.slice(-2000)));
    }else{const h=history();h.push({hash:item.hash,nome:item.name,em:new Date().toISOString(),queueId:q.id,itemId:item.id});GM_setValue(HISTORY_KEY,Codec.stringify(h.slice(-2000)));}
    if(p.balance)notes.push('Saldo de R$ '+Core.brMoney(p.balance)+' ficou liquidado sem pagamento neste documento.');
    if(notes.length){item.notes=notes;for(const note of notes)log(note,'aviso');}
    planTotal=0;log(mode==='register'?'NP '+item.registration.numero+' registrada (retorno oficial do SIAFI) em '+((Date.now()-since)/1000).toFixed(1)+' s.':'Rascunho '+item.name+' salvo com IN0002 em '+((Date.now()-since)/1000).toFixed(1)+' s.','sucesso');await persistTrace();
   }
  });
  if(q.status==='completed'){await persistQueue(q);resetInput();publicMessage=completionMessage();log(queueSummary()+'.','sucesso');if(queueNotes().length||mode==='register')setExpanded(true);}else if(q.reason)log(q.reason,'erro');
 }catch(error){log(error.message,'erro');}
 finally{
  if(session?.needsSync||session?.sessionLost)blocked=true;
  running=false;await persistTrace();
  if(session?.needsSync||session?.sessionLost){await returnToPanel();}
  if(!handedOff)release();render();
 }
};
const start=button('Salvar rascunhos',()=>runOperation('draft'),actions,'sr-primary');
const registerButton=button('Gerar NP',()=>runOperation('register'),actions,'sr-register');
registerButton.title='Registra a NP definitivamente no SIAFI, após confirmação. Não gera apenas rascunhos.';
const clear=button('Limpar',clearAll,actions,'sr-clear');clear.title='Limpa o arquivo e o resultado para começar outra nota';
const stop=button('Parar',()=>{stopped=true;publicMessage='Parando após concluir a solicitação em andamento…';log(publicMessage);render();},head,'sr-stop');stop.hidden=true;
const returnButton=button('Voltar ao Painel',async()=>{await returnToPanel();if(!handedOff)release();render();});returnButton.hidden=true;
body.append(state,options);options.append(prefixLabel,prefix);
const finish=button('Encerrar tentativa',async()=>{if(running||syncing||!queue)return;clearArmed=false;queue.status='cancelled';await persistQueue(queue);queue=null;delete tabState[QUEUE_SLOT];await tabCall('save',tabState);publicMessage='';choose();render();},options);finish.hidden=true;
const download=button('Baixar diagnóstico',()=>{
 const blob=new Blob([Codec.stringify(trace())],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='diagnostico_robo_siafi_'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
},options);
options.append(journal,make('div','sr-version','Versão '+VERSION+' (sem Tampermonkey) · rascunhos ou registro de NP'));
function guardPage(event){
 if(recoveryMode)return;
 if(!(running||syncing||blocked||handedOff)||panel.contains(event.target))return;
 if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
 event.preventDefault();event.stopImmediatePropagation();
 if(!blocked){publicMessage='Aguarde a conclusão para usar o SIAFI.';render();}
}
document.addEventListener('click',guardPage,true);document.addEventListener('submit',guardPage,true);document.addEventListener('keydown',guardPage,true);
document.addEventListener('focusin',event=>{if(!recoveryMode&&(running||syncing||blocked||handedOff)&&!panel.contains(event.target)&&['input','select','textarea','button','a'].includes(Network.plainTag(event.target)))toggle.focus?.({preventScroll:true});},true);
source.addEventListener('input',()=>{clearTimeout(parseTimer);documents=[];prepared=null;docSource='';fileLabel='';parseTimer=setTimeout(analyzeXML,250);});selection.onchange=choose;
fileInput.addEventListener('change',()=>{const files=Array.from(fileInput.files||[]);fileInput.value='';loadFiles(files);});
panel.addEventListener('dragover',event=>{if(!Array.from(event.dataTransfer?.types||[]).includes('Files'))return;event.preventDefault();event.stopPropagation();panel.setAttribute('data-drop','true');});
panel.addEventListener('dragleave',()=>panel.removeAttribute('data-drop'));
panel.addEventListener('drop',event=>{panel.removeAttribute('data-drop');const files=Array.from(event.dataTransfer?.files||[]);if(!files.length)return;event.preventDefault();event.stopPropagation();loadFiles(files);});
start.disabled=true;
(async()=>{
 try{
  tabState=await tabCall('get')||{};
  if(tabState[TRACE_SLOT]){lastTrace=JSON.parse(tabState[TRACE_SLOT]);events.push(...(lastTrace.eventos||[]).slice(-350));currentPhase=lastTrace.fase||'';}
  if(tabState[QUEUE_SLOT]){queue=JSON.parse(tabState[QUEUE_SLOT]);if(Queue.isLive(queue)&&!Queue.canRestartBeforeSave(queue)){queue.status='paused';queue.reason='A página mudou. Confira os rascunhos antes de repetir a tentativa.';await persistQueue(queue);}}
  if(tabState[UI_SLOT]){const ui=JSON.parse(tabState[UI_SLOT]);source.value=ui.source||'';prefix.value=ui.prefix==='XML'?'':(ui.prefix||'');
   if(ui.docSource==='file'&&Array.isArray(ui.docs)&&ui.docs.length){docSource='file';fileLabel=String(ui.fileLabel||'');setDocuments(ui.docs);}else if(source.value)analyzeXML();
   if(documents.length&&ui.selection&&Array.from(selection.options).some(o=>o.value===ui.selection)){selection.value=ui.selection;choose();}}
  if(tabState[RETURN_SLOT]){
   returnState=JSON.parse(tabState[RETURN_SLOT]);
   if(returnState.owner&&/^siafi_robo_net_lock_\d{6}_\d{4}$/.test(returnState.leaseKey||'')){const lock=JSON.parse(GM_getValue(returnState.leaseKey,'null'));if(lock?.id===returnState.owner)GM_setValue(returnState.leaseKey,'null');}
   if(recoveryMode){returnState.status='session_error';returnState.at=new Date().toISOString();}
   else if(returnState.status==='submitted'&&/\/painel(?:\/painel)?\.jsf/i.test(location.href)){returnState.status=Date.now()-Date.parse(returnState.at)<30000?'visible_panel':'manual_return';}
  }
  ready=true;
  if(recoveryMode){blocked=true;publicMessage='O SIAFI encerrou o acesso (ER0580). Feche as abas do sistema e entre novamente. O diagnóstico e as confirmações foram preservados.';setExpanded(true);label.hidden=true;source.hidden=true;selection.hidden=true;start.hidden=true;pick.hidden=true;clear.hidden=true;download.hidden=false;options.open=true;}
  else if(queue?.status==='paused'){publicMessage=queue.reason||'Tentativa interrompida. Confira as opções.';}
  else if(queue?.status==='completed'&&(queueNotes().length||queue.mode==='register'))setExpanded(true);
  log(recoveryMode?'ER0580 observado na página do SIAFI.':'Painel do robô pronto.');await persistTrace();
 }catch(error){publicMessage='Não foi possível preparar o robô: '+error.message;log(publicMessage,'erro');}
 render();
})();
// BEGIN ATUALIZADOR
// Versão do navegador (sem Tampermonkey): avisa quando há versão nova publicada no GitHub,
// mostra a versão atual e a nova e só atualiza com a autorização de quem está usando.
// Roda dentro do RUNTIME do robô, por isso enxerga running, syncing, blocked, handedOff, reading, panel e log.
(()=>{
 const BASE='https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/',KEY='sigeo-robo:',store=window.localStorage;
 const read=key=>{try{return store.getItem(KEY+key);}catch(_){return null;}};
 const installed=read('codigo-versao')||VERSION;
 const busy=()=>running||syncing||blocked||handedOff||!!reading;
 const card=id=>{
  document.getElementById(id)?.remove();
  const box=make('div');box.id=id;box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');
  box.style.cssText='position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;width:470px;max-width:calc(100vw - 24px);background:#fff;color:#183c34;border:2px solid #075c51;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:16px 18px;font:14px/1.45 system-ui,"Segoe UI",Arial,sans-serif;text-align:left';
  for(const type of ['click','keydown','mousedown'])box.addEventListener(type,event=>event.stopPropagation());
  document.body.appendChild(box);return box;
 };
 const line=(box,text,css)=>{const el=make('div',null,text);el.style.cssText=css||'margin:0 0 6px';box.appendChild(el);return el;};
 const row=box=>{const el=make('div');el.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:10px';box.appendChild(el);return el;};
 const btn=(parent,text,primary,fn)=>{const b=make('button',null,text);b.type='button';b.style.cssText=(primary?'background:#075c51;color:#fff;border:1px solid #075c51;font-weight:700;':'background:#fff;color:#075c51;border:1px solid #075c5155;')+'border-radius:8px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer';b.addEventListener('click',fn);parent.appendChild(b);return b;};
 // 1) Aviso depois de instalar ou atualizar (uma vez só).
 const from=read('atualizado-de');
 if(from!==null){
  try{store.removeItem(KEY+'atualizado-de');}catch(_){}
  const notes=read('novidades')||'',box=card('sigeo-robo-atualizado');
  line(box,from?'✓ Robô SIAFI atualizado da versão '+from+' para a versão '+installed+'.':'✓ Robô SIAFI instalado · versão '+installed+'.','font-weight:700;font-size:15px;color:#075c51;margin:0 0 6px');
  if(notes)line(box,'Novidades: '+notes);
  btn(row(box),'OK',true,()=>box.remove());
  log(from?'Robô atualizado da versão '+from+' para a '+installed+'.':'Robô instalado na versão '+installed+'.');
 }
 // 2) Verificar se há versão nova e perguntar antes de atualizar.
 (async()=>{
  if(recoveryMode)return;
  let info=null;
  try{
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
   const response=await fetch(BASE+'versao.json',{cache:'no-store',credentials:'omit',signal:ctl.signal});clearTimeout(timer);
   if(response.ok)info=await response.json();
  }catch(_){log('Não foi possível verificar se há versão nova do robô (sem acesso ao GitHub).');return;}
  if(!info||!info.robo||!info.arquivo||!/^[0-9a-f]{64}$/.test(info.sha256||'')||info.robo===installed)return;
  const box=card('sigeo-robo-atualizacao');
  line(box,'Nova versão do Robô SIAFI disponível','font-weight:700;font-size:15px;color:#075c51;margin:0 0 6px');
  line(box,'Você está na versão '+installed+'. A versão publicada é a '+info.robo+'.');
  if(info.novidades)line(box,'Novidades: '+info.novidades);
  const msg=line(box,'Deseja atualizar agora?','margin:4px 0 0;font-weight:600');
  const actions=row(box);
  const yes=btn(actions,'Atualizar agora',true,async()=>{
   if(busy()){msg.textContent='Termine a série em andamento antes de atualizar.';return;}
   yes.disabled=true;later.disabled=true;msg.textContent='Baixando a versão '+info.robo+'…';
   let code;
   try{
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
    const response=await fetch(BASE+info.arquivo+'?v='+encodeURIComponent(info.robo),{cache:'no-store',credentials:'omit',signal:ctl.signal});clearTimeout(timer);
    if(!response.ok)throw new Error('HTTP '+response.status);
    const bytes=await response.arrayBuffer(),digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));let hex='';
    for(let i=0;i<digest.length;i++)hex+=digest[i].toString(16).padStart(2,'0');
    if(hex!==info.sha256)throw new Error('o arquivo baixado não conferiu');
    if(busy())throw new Error('uma série foi iniciada; atualize depois');
    code=new TextDecoder('utf-8').decode(bytes);
    store.setItem(KEY+'codigo',code);store.setItem(KEY+'codigo-versao',info.robo);store.setItem(KEY+'novidades',String(info.novidades||''));store.setItem(KEY+'atualizado-de',installed);
   }catch(error){msg.textContent='Não foi possível atualizar agora ('+error.message+'). Você continua na versão '+installed+'.';yes.disabled=false;later.disabled=false;return;}
   // Troca do robô na própria página: só com o robô parado; a versão nova monta o próprio painel.
   box.remove();panel.remove();
   window.__sigeoRoboOk=0;
   try{const tag=document.createElement('script');tag.textContent='window.__sigeoRoboOk=1;\n'+code;(document.head||document.documentElement).appendChild(tag);tag.remove();}catch(_){}
   if(window.__sigeoRoboOk!==1){try{(0,eval)(code);}catch(error){alert('Robô SIAFI atualizado para a versão '+info.robo+'. Clique de novo no favorito Robô SIAFI para abri-lo.');}}
  });
  const later=btn(actions,'Agora não',false,()=>{box.remove();log('Atualização para a versão '+info.robo+' adiada. O robô vai perguntar de novo no próximo uso.');});
 })();
})();
// END ATUALIZADOR
console.info('[Robô SIAFI] v'+VERSION+' (sem Tampermonkey) carregado. O painel está no canto inferior direito.');
// END RUNTIME
})();
