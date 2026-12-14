/*
 * ROBÔ SIAFI v__VERSAO__ (sem Tampermonkey) — INSTALADOR PELO CONSOLE (plano B)
 * Use só se a página de instalação não funcionar no seu navegador:
 * https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/
 * Cole este conteúdo no Console (F12) com o Painel do SIAFI aberto e aperte Enter.
 * Cada execução: 1) guarda/atualiza o robô neste navegador, só para siafi.tesouro.gov.br;
 *                2) abre o robô (se o Painel do Usuário estiver aberto);
 *                3) até você confirmar, mostra o botão "Robô SIAFI" para arrastar à barra de favoritos.
 * Depois de arrastar o botão para a barra, o robô abre por ali, sem DevTools.
 */
(function(){
 'use strict';
 if(location.hostname!=='siafi.tesouro.gov.br'){console.warn('[Robô SIAFI] Abra o SIAFI (siafi.tesouro.gov.br) e execute nessa aba.');return;}
 const VERSAO='__VERSAO__';
 const CODIGO=__CODE__;
 const FAVORITO=__BOOKMARK__;
 const K='sigeo-robo:';
 // 1) Instalar / atualizar
 try{localStorage.setItem(K+'codigo',CODIGO);localStorage.setItem(K+'codigo-versao',VERSAO);}
 catch(e){console.error('[Robô SIAFI] Não foi possível guardar o robô neste navegador: '+e.message);}
 console.info('[Robô SIAFI] Robô v'+VERSAO+' guardado neste navegador.');
 // 2) Abrir o robô agora (mesmo caminho que o favorito usa)
 window.__sigeoRoboOk=0;
 try{const s=document.createElement('script');s.textContent='window.__sigeoRoboOk=1;\n'+CODIGO;(document.head||document.documentElement).appendChild(s);s.remove();}catch(_){}
 if(window.__sigeoRoboOk!==1){try{(0,eval)(CODIGO);}catch(e){console.error('[Robô SIAFI] Não foi possível abrir o robô: '+e.message);}}
 // 3) Botão para a barra de favoritos
 if(localStorage.getItem(K+'favorito-ok-v3')==='1'||document.getElementById('sigeo-robo-favorito'))return;
 const el=(tag,css,text)=>{const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!=null)e.textContent=text;return e;};
 const box=el('div','position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;width:440px;max-width:calc(100vw - 24px);background:#fff;color:#183c34;border:2px solid #075c51;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:16px 18px;font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;text-align:left');
 box.id='sigeo-robo-favorito';box.setAttribute('role','dialog');box.setAttribute('aria-label','Adicionar o Robô SIAFI aos favoritos');
 const title=el('div','font-weight:700;font-size:15px;margin:0 0 6px;color:#075c51','✓ Robô SIAFI instalado neste navegador');
 const text=el('div','margin:0 0 12px','Para abrir o robô sem o DevTools, arraste o botão verde abaixo até a barra de favoritos (logo abaixo do endereço do site). Se a barra não aparece, aperte Ctrl+Shift+B.');
 const link=el('a','display:block;text-align:center;background:#075c51;color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:12px;border-radius:9px;cursor:grab;margin:0 0 10px;user-select:none','⭐ Robô SIAFI');
 link.href=FAVORITO;link.title='Arraste este botão para a barra de favoritos';
 const msg=el('div','font-size:12.5px;color:#82552b;min-height:18px;margin:0 0 8px','');msg.setAttribute('aria-live','polite');
 link.addEventListener('click',ev=>{ev.preventDefault();msg.textContent='Não é para clicar: segure o botão com o mouse e arraste até a barra de favoritos.';});
 const row=el('div','display:flex;gap:8px;flex-wrap:wrap');
 const btn=(label,primary,fn)=>{const b=el('button',(primary?'background:#e8f3ef;font-weight:700;':'background:#fff;')+'border:1px solid #075c5155;color:#075c51;border-radius:8px;padding:7px 10px;font:inherit;font-size:12.5px;cursor:pointer',label);b.type='button';b.addEventListener('click',ev=>{ev.stopPropagation();fn();});row.appendChild(b);return b;};
 btn('Já arrastei — não mostrar mais',true,()=>{try{localStorage.setItem(K+'favorito-ok-v3','1');}catch(_){}box.remove();});
 btn('Copiar endereço (plano B)',false,async()=>{
  try{await navigator.clipboard.writeText(FAVORITO);msg.textContent='Copiado. Crie um favorito chamado "Robô SIAFI" e cole no campo URL.';}
  catch(_){const t=el('textarea','position:fixed;left:-9999px');t.value=FAVORITO;document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch(__){}t.remove();msg.textContent=ok?'Copiado. Crie um favorito chamado "Robô SIAFI" e cole no campo URL.':'Não foi possível copiar automaticamente.';}
 });
 btn('Fechar',false,()=>box.remove());
 for(const type of ['click','keydown','mousedown'])box.addEventListener(type,ev=>ev.stopPropagation());
 box.append(title,text,link,msg,row);document.body.appendChild(box);
})();
