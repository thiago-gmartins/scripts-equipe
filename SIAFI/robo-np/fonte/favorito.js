(async function(){
var H='siafi.tesouro.gov.br',K='sigeo-robo:',B='https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/';
if(location.hostname!==H){alert('Abra o SIAFI (siafi.tesouro.gov.br), entre no Painel do Usuário e clique de novo no favorito Robô SIAFI.');return;}
var c=localStorage.getItem(K+'codigo');
if(!c||c.indexOf('BEGIN ATUALIZADOR')<0){
var antes=c?(localStorage.getItem(K+'codigo-versao')||'anterior').replace('-navegador',''):'';
try{
var a=new AbortController(),t=setTimeout(function(){a.abort();},15000);
var j=await(await fetch(B+'versao.json',{cache:'no-store',credentials:'omit',signal:a.signal})).json();
var b=await(await fetch(B+j.arquivo+'?v='+encodeURIComponent(j.robo),{cache:'no-store',credentials:'omit',signal:a.signal})).arrayBuffer();
clearTimeout(t);
var d=new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x='';
for(var i=0;i<d.length;i++)x+=(d[i]<16?'0':'')+d[i].toString(16);
if(x!==j.sha256)throw new Error('o arquivo baixado não conferiu');
c=new TextDecoder('utf-8').decode(b);
localStorage.setItem(K+'codigo',c);localStorage.setItem(K+'codigo-versao',j.robo);localStorage.setItem(K+'novidades',j.novidades||'');localStorage.setItem(K+'atualizado-de',antes);
}catch(e){if(!c){alert('Não foi possível baixar o Robô SIAFI do GitHub ('+e.message+'). Use o instalador pelo console, indicado na página de instalação.');return;}}
}
window.__sigeoRoboOk=0;
try{var s=document.createElement('script');s.textContent='window.__sigeoRoboOk=1;\n'+c;(document.head||document.documentElement).appendChild(s);s.remove();}catch(e){}
if(window.__sigeoRoboOk!==1){try{(0,eval)(c);}catch(e){alert('O navegador bloqueou o robô nesta página ('+e.message+').');}}
})()
