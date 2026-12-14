#!/usr/bin/env python3
"""Gera a versão do navegador (sem Tampermonkey) do Robô SIAFI a partir do userscript do Tampermonkey.

Uso, na pasta SIAFI/robo-np:
    python3 fonte/gerar.py CAMINHO/DO/SCRIPT.user.js --versao 0.8.8 --novidades "O que mudou, em uma ou duas frases."

Escreve, na pasta SIAFI/robo-np:
    robo-siafi.js          o robô adaptado (é o que o favorito baixa)
    versao.json            versão publicada, SHA-256 e novidades (o robô consulta para avisar de versão nova)
    instalador-console.txt plano B de instalação pelo Console
    index.html             página de instalação com o botão do favorito

A lógica do robô não muda: só as funções do Tampermonkey (GM_*) são trocadas por equivalentes do navegador
e é acrescentado o atualizador (fonte/atualizador.js), que pergunta antes de instalar uma versão nova.
Se o script do Tampermonkey mudar algum trecho que esta adaptação usa, o gerador para com uma mensagem.
"""
import argparse, datetime, hashlib, html, json, pathlib, re, sys

AQUI = pathlib.Path(__file__).resolve().parent
SAIDA = AQUI.parent

CABECALHO = '''/*
 * SIGEO - Robô SIAFI (NP e rascunhos) · v{versao} · VERSÃO SEM TAMPERMONKEY
 * Gerado por SIAFI/robo-np/fonte/gerar.py a partir do userscript do Tampermonkey.
 * Mesma lógica do robô; muda só o "encanamento":
 *   GM_getValue/GM_setValue  -> localStorage do site do SIAFI (prefixo "sigeo-robo:")
 *   GM_getTab/GM_saveTab     -> sessionStorage (estado por aba, sobrevive à recarga da página)
 *   GM_getResourceText       -> pdf.js baixado de cdn.jsdelivr.net e conferido por SHA-256
 *   unsafeWindow             -> window (o código roda direto na página)
 * Abre pelo favorito "Robô SIAFI": https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/
 */'''

AMBIENTE = r'''// END CODEC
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
const PDF_RESOURCES={__RECURSOS__};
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
// END AMBIENTE'''


def troca(texto, antigo, novo, vezes=1):
    achados = texto.count(antigo)
    if achados != vezes:
        sys.exit(f'ERRO: esperava {vezes} ocorrência(s) de {antigo[:70]!r} no script, achei {achados}. '
                 'O script do Tampermonkey mudou neste ponto; ajuste fonte/gerar.py.')
    return texto.replace(antigo, novo)


def adaptar(fonte, versao):
    fim = fonte.find('// ==/UserScript==')
    if fim < 0:
        sys.exit('ERRO: não achei o cabeçalho ==UserScript== do Tampermonkey.')
    cabecalho = fonte[:fim]
    recursos = {}
    for nome, url, sha in re.findall(r'@resource\s+(\w+)\s+(\S+?)#sha256=([0-9a-f]{64})', cabecalho):
        recursos[nome] = {'url': url, 'sha256': sha}
    if set(recursos) != {'pdfjs', 'pdfjsWorker'}:
        sys.exit(f'ERRO: @resource do leitor de PDF não reconhecidos: {sorted(recursos)}')
    js = CABECALHO.format(versao=versao) + fonte[fim + len('// ==/UserScript=='):]
    rec = ','.join(f"\n {n}:{{url:{json.dumps(r['url'])},sha256:{json.dumps(r['sha256'])}}}" for n, r in recursos.items()) + '\n'
    js = troca(js, '// END CODEC', AMBIENTE.replace('__RECURSOS__', rec))
    js = troca(js, 'const reader=pdfLibrary(),pages=await Termo.read(', 'await carregarLeitorPdf();const reader=pdfLibrary(),pages=await Termo.read(')
    # Mensagens que citavam o Tampermonkey.
    for antigo, novo in [
        ("'O leitor de PDF não foi carregado pelo Tampermonkey. Reinstale o script ou use o XML.'", "'O leitor de PDF não foi carregado. Use o XML.'"),
        ("'O Tampermonkey não respondeu ao preparar a série.'", "'O navegador não respondeu ao guardar o estado da série.'"),
        ("'o Tampermonkey não baixou o leitor de PDF (cdn.jsdelivr.net). Reinstale o script com acesso à internet ou use o XML.'", "'o leitor de PDF não foi baixado (cdn.jsdelivr.net). Use o XML.'"),
    ]:
        js = troca(js, antigo, novo)
    js = troca(js, '// BEGIN RUNTIME\nif(window.top!==window.self)return;', """// BEGIN RUNTIME
// Equivale ao @match https://siafi.tesouro.gov.br/*
if(location.hostname!=='siafi.tesouro.gov.br'){console.warn('[Robô SIAFI] Execute com a aba do SIAFI (siafi.tesouro.gov.br) aberta.');return;}
if(window.top!==window.self){console.warn('[Robô SIAFI] No console, deixe o seletor de contexto em "top" e execute de novo.');return;}""")
    js = troca(js, "if(!document.getElementById('frmMenu')&&!recoveryMode)return;",
               "if(!document.getElementById('frmMenu')&&!recoveryMode){console.warn('[Robô SIAFI] Abra o Painel do Usuário do SIAFI e execute de novo.');return;}")
    js = troca(js, "if(document.getElementById('sigeo-siafi-robo'))return;",
               "if(document.getElementById('sigeo-siafi-robo')){console.info('[Robô SIAFI] O painel já está aberto nesta página (se o Tampermonkey ainda estiver ativo, desative o script nele).');return;}")
    js, n = re.subn(r"const VERSION='[^']*'", f"const VERSION='{versao}'", js)
    if n != 1:
        sys.exit('ERRO: não achei a constante VERSION do robô.')
    js = troca(js, "'Versão '+VERSION+' · rascunhos ou registro de NP'", "'Versão '+VERSION+' (sem Tampermonkey) · rascunhos ou registro de NP'")
    atualizador = (AQUI / 'atualizador.js').read_text(encoding='utf-8').rstrip('\n')
    js = troca(js, '// END RUNTIME', atualizador + "\nconsole.info('[Robô SIAFI] v'+VERSION+' (sem Tampermonkey) carregado. O painel está no canto inferior direito.');\n// END RUNTIME")
    if re.search(r'\bGM_\w+\(', js.split('// END AMBIENTE', 1)[1]) is None:
        sys.exit('ERRO: o robô não usa mais as funções GM_; confira a adaptação.')
    return js


def favorito():
    linhas = (AQUI / 'favorito.js').read_text(encoding='utf-8').strip().split('\n')
    corpo = ''.join(l.strip() for l in linhas)
    corpo = ''.join(c if ord(c) < 128 else '\\u%04x' % ord(c) for c in corpo)
    if '%' in corpo or '#' in corpo:
        sys.exit('ERRO: o favorito não pode conter % ou #.')
    return 'javascript:void(' + corpo + ');'


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('tampermonkey', help='userscript do Tampermonkey (.user.js ou .txt)')
    p.add_argument('--versao', required=True, help='versão publicada, ex.: 0.8.8')
    p.add_argument('--novidades', default='', help='o que mudou, para o aviso de atualização')
    p.add_argument('--data', default=datetime.date.today().isoformat())
    a = p.parse_args()
    if not re.fullmatch(r'[0-9][0-9A-Za-z.\-]*', a.versao):
        sys.exit('ERRO: versão inválida.')
    js = adaptar(pathlib.Path(a.tampermonkey).read_text(encoding='utf-8'), a.versao)
    dados = js.encode('utf-8')
    (SAIDA / 'robo-siafi.js').write_bytes(dados)
    sha = hashlib.sha256(dados).hexdigest()
    (SAIDA / 'versao.json').write_text(json.dumps({'robo': a.versao, 'arquivo': 'robo-siafi.js', 'sha256': sha,
                                                   'publicado': a.data, 'novidades': a.novidades},
                                                  ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    fav = favorito()
    linhas = js.split('\n')
    codigo = '[\n' + ',\n'.join(json.dumps(l, ensure_ascii=True) for l in linhas) + '\n].join("\\n")'
    inst = (AQUI / 'instalador-modelo.js').read_text(encoding='utf-8')
    inst = inst.replace('__VERSAO__', a.versao).replace('__CODE__', codigo).replace('__BOOKMARK__', json.dumps(fav, ensure_ascii=True))
    (SAIDA / 'instalador-console.txt').write_text(inst, encoding='utf-8')
    pagina = (AQUI / 'pagina-modelo.html').read_text(encoding='utf-8').replace('__FAVORITO__', html.escape(fav, quote=True))
    (SAIDA / 'index.html').write_text(pagina, encoding='utf-8')
    print(f'Gerado: robô v{a.versao} · {len(dados)} bytes · sha256 {sha}')


if __name__ == '__main__':
    main()
