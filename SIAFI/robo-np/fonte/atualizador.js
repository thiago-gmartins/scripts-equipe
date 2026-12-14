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
