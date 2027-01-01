// Acesso à pasta da SGCV no Google Drive. Regras de segurança, para nunca sobrecarregar o computador:
// 1) UMA operação de cada vez, com pausa entre elas; 2) nada é lido sem um clique; 3) nenhuma varredura: abre só a pasta escolhida;
// 4) limite de itens, de tempo e de tamanho; 5) botão Parar. Os arquivos da SGCV só são lidos, nunca alterados.
const Freio = (() => {
  const F = { agora: 0, max: 0, total: 0, vez: 0, avisa: () => {} }; let fila = Promise.resolve(), preso = false;
  const PAUSA = 40, LIMITE = 25000;
  // "salvar" não é cancelado pelo botão Parar
  F.um = (f, salvar) => { const vez = F.vez, p = fila.then(async () => { if (!salvar && F.vez !== vez) throw new Error('leitura interrompida'); if (preso) throw new Error('a pasta parou de responder. Recarregue a página para tentar de novo'); F.agora++; F.total++; F.max = Math.max(F.max, F.agora); F.avisa(); let tm;
      try { return await Promise.race([f(), new Promise((_, no) => { tm = setTimeout(() => { preso = true; no(new Error('a pasta demorou demais e a leitura foi interrompida')); }, LIMITE); })]); }
      finally { clearTimeout(tm); F.agora--; await new Promise(r => setTimeout(r, PAUSA)); F.avisa(); } }); fila = p.catch(() => {}); return p; };
  F.para = () => { F.vez++; };
  // devolve uma função que interrompe a tarefa se o usuário apertar Parar
  F.tarefa = () => { const vez = F.vez; return () => { if (F.vez !== vez) throw new Error('leitura interrompida'); }; };
  return F;
})();
const Pastas = (() => {
  const X = { contratos: null, lendo: null, proc: new Map(), subs: null, tipos: new Map(), onde: '', enc: null, encLido: false }, MAXI = 800, MAXT = 25 * 1048576;
  const nk = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[°º]/g, 'o').replace(/\s+/g, ' ').trim().toUpperCase();
  const PULA = /^(BKP|BACKUP|OLD|ANTIG|LIXEIRA|SISTEMA CONTA VINCULADA|\.|\$)/, RESG = /RESGATE/, RET = /RETEN[CÇ]/;
  const nomeCt = n => { const m = /(\d{2}SR\d{3})(?!\d)/i.exec(n) || /(?:^|[^\d])(\d{2})[ _-]+(\d{5})(?!\d)/.exec(n); if (!m) {
    if(/PROAD/i.test(n))return null;
    const a=/(?:^|\D)(\d{5})[-_ ]+(20\d\d)(?!\d)/.exec(n);
    return a ? {ct:a[2].slice(2)+'-'+a[1],emp:n.slice(a.index+a[0].length).replace(/^[\s._-]+/,'')} : null;
  } return { ct: m[2] ? `${m[1]}-${m[2]}` : m[1].toUpperCase(), emp: n.slice(m.index + m[0].length).replace(/^[\s._-]+/, '').trim() }; };
  // lista UMA pasta, sem entrar nas de dentro
  const lista = d => Freio.um(async () => { const o = []; for await (const [k, h] of d.entries()) { o.push([k, h]); if (o.length >= MAXI) break; } return o; });
  const dirs = async d => (await lista(d)).filter(([k, h]) => h.kind === 'directory' && !PULA.test(nk(k)));
  const arq = h => Freio.um(() => h.getFile());
  const junta = (l, enc) => { let n = 0; for (const [k, h] of l) { const i = nomeCt(k); if (!i) continue; n++; const a = X.contratos.get(i.ct) || { ct: i.ct, emp: i.emp, h: [], enc }; a.h.push(h); a.emp ||= i.emp; X.contratos.set(i.ct, a); } return n; };
  // no máximo duas listagens: a pasta escolhida e "CONTRATOS VIGENTES" dentro dela
  X.varre = (raiz, sub) => X.lendo ??= (async () => { X.contratos = new Map(); X.lidas?.clear(); X.proc.clear(); X.subs = null; X.enc = null; X.encLido = false; const eu = nomeCt(raiz.name), l = await dirs(sub || raiz); X.onde = (sub || raiz).name;
    if (!sub && eu && l.some(([k]) => RESG.test(nk(k)) || RET.test(nk(k)))) { X.contratos.set(eu.ct, { ...eu, h: [raiz], enc: false }); return; }
    X.enc = l.find(([k]) => /CONTRATOS? ENCERRAD/.test(nk(k)))?.[1] || null; if (junta(l, false)) return;
    const v = l.find(([k]) => /CONTRATOS? VIGENTE/.test(nk(k))); if (v) { const m = await dirs(v[1]); X.onde = v[0]; if (junta(m, false)) return; X.subs = m; } else X.subs = l; })().catch(e => { X.contratos = null; throw e; }).finally(() => { X.lendo = null; });
  X.encerrados = async () => { if (!X.enc) return; junta(await dirs(X.enc), true); X.encLido = true; };
  const TIPO = { ferias: /FERIAS/, rescisao: /RESCIS/, decimo: /^13|DECIMO/ };
  // contrato > RETENÇÃO ou contrato > RESGATE > tipo: duas ou três listagens
  X.processos = async (ct, op) => { const c = X.contratos?.get(ct); if (!c) return []; const o = [];
    const le = async (d, cam) => { for (const [k, h] of await dirs(d)) { const m = /(20\d\d)[-_. ]?(\d\d)(?!\d)/.exec(k), p = /PROAD\D*(\d{2,6})\s*[-_/ ]+\s*(20\d\d)/i.exec(k); if (!m && !p) continue; o.push({ nome: k, cam: cam + '/' + k, h, mes: m ? `${m[1]}-${m[2]}` : p[2], n: p ? `${p[1]}/${p[2]}` : '' }); } };
    for (const raiz of c.h) for (const [k, h] of await dirs(raiz)) { if (op === 'retencao') { if (RET.test(nk(k))) await le(h, k); } else if (RESG.test(nk(k))) { const T = await dirs(h); X.tipos.set(ct, T.map(([t]) => ({ nome: t, op: Object.keys(TIPO).find(q => TIPO[q].test(nk(t))) || null }))); for (const [t, g] of T) if (TIPO[op].test(nk(t))) await le(g, k + '/' + t); } }
    return o.sort((a, b) => b.mes.localeCompare(a.mes) || b.nome.localeCompare(a.nome)); };
  const xls = (l, cam) => l.filter(([k, h]) => h.kind === 'file' && /\.xls[mx]$/i.test(k) && !/^~\$/.test(k)).map(([k, h]) => ({ nome: cam + k, h }));
  const planilhas = async d => { const l = await lista(d), o = xls(l, ''); for (const [k, h] of l.filter(([k, h]) => h.kind === 'directory' && /ANALISE/.test(nk(k)) && !PULA.test(nk(k))).slice(0, 3)) o.push(...xls(await lista(h), k + '/')); return o; };
  const ordem = (n, op) => { n = nk(n.split('/').pop()); if (/CHECK ?LIST|EXTRATO|CONTROLE SALDO/.test(n)) return 9; if (op === 'retencao') return /ANALISE/.test(n) && RET.test(n) ? 0 : /ANALISE/.test(n) ? 1 : 9; return RET.test(n) ? 9 : /ANALISE/.test(n) ? 0 : /RESGATE|SOLICITA|REQUER|PLANILHA/.test(n) ? 1 : 9; };
  // abre UMA planilha: a análise mais recente; se não houver, o pedido da empresa. Tenta no máximo quatro arquivos.
  X.abre = async (pr, op, so) => { const L = (await planilhas(pr.h)).map(a => ({ ...a, o: ordem(a.nome, op) })).filter(a => a.o < 9), alts = L.map(a => a.nome), erros = [], segue = Freio.tarefa(); let c = so ? L.filter(a => a.nome === so) : L.sort((a, b) => a.o - b.o).slice(0, 6); if (c.filter(a => a.o === c[0]?.o).length > 1) for (const a of c) if (a.o === c[0].o) { a.f = await arq(a.h); a.mt = a.f.lastModified; } c.sort((a, b) => a.o - b.o || (b.mt || 0) - (a.mt || 0));
    for (const a of c.slice(0, 4)) { segue(); try { const f = a.f || await arq(a.h); a.mt = f.lastModified; if (f.size > MAXT) throw new Error('arquivo grande demais para abrir com segurança'); const y = await Importar.planilha(f); if (op === 'retencao' ? y.ret : y.m === op) return { x: y, alts, erros, fonte: { cam: pr.cam, nome: a.nome, mt: a.mt } }; } catch (e) { if (/interrompida|responder/.test(e.message)) throw e; erros.push(a.nome + ': ' + e.message); } }
    return { x: null, alts, erros, fonte: null }; };
  // Localiza o pedido sem alterar a seleção das planilhas de análise.
  X.localizaSaldo = async (ct, op, numero, caminho, log) => {
    const segue=Freio.tarefa();
    if(!X.contratos?.has(ct)&&X.enc&&!X.encLido)await X.encerrados();
    segue();
    const c=X.contratos?.get(ct);
    if(!c){log.localizacao='contrato não localizado';return null}
    const chave=n=>String(n||'').trim().replace(/^0+(?=\d)/,'').replace(/\s*[-_. ]+\s*(?=20\d\d$)/,'/');
    const alvo=chave(numero);
    const L=await X.processos(ct,op);
    segue();
    if(caminho){
      const fonte=L.filter(q=>q.cam===caminho&&(!q.n||chave(q.n)===alvo));
      if(fonte.length===1){log.localizacao='pasta de origem';return fonte[0]}
    }
    const corresponde=k=>{
      const m=/(?:^|\D)(\d{1,7})\s*[-_. /]+\s*(20\d\d)(?!\d)/g;
      return Array.from(k.matchAll(m)).some(a=>chave(a[1]+'/'+a[2])===alvo);
    };
    let achados=L.filter(q=>q.n?chave(q.n)===alvo:corresponde(q.nome));
    if(!achados.length&&/^\d{1,7}\/20\d\d$/.test(alvo))for(const raiz of c.h.slice(0,3)){
      const visita=async(h,cam,nivel)=>{
        segue();
        for(const [k,a] of await dirs(h)){
          if(corresponde(k)&&(!/PROAD/i.test(k)||corresponde(k.slice(k.search(/PROAD/i)))))achados.push({cam:cam+k,h:a});
          else if(nivel<2&&/RESGATE|PROAD|FERIAS|RESCIS|DECIMO|^13|^20\d\d$/.test(nk(k))&&++visitadas<=12)
            await visita(a,cam+k+'/',nivel+1);
        }
      };
      let visitadas=0;
      await visita(raiz,'',0);
    }
    log.localizacao=achados.length>1?'mais de uma pasta do PROAD':achados.length?'contrato e número do PROAD':'pasta do PROAD não localizada';
    return achados.length===1?achados[0]:null;
  };
  X.extratos = async (ct, anda, alvo, normaliza, omitir) => {
    const segue = Freio.tarefa(), P = [], l = [], b = [];
    const d = {lista:[], arquivos:[], vistas:0, candidatos:0, lidos:0, mensais:0, semPeriodo:0, divergentes:0, falhas:0, grandes:0, outros:0};
    if (alvo) P.push(alvo);
    else if (X.contratos?.has(ct)) {
      for(const h of (X.contratos.get(ct).h||[]).slice(0,3))P.push({h,cam:'Contrato',mes:'9999',raiz:true});
      for (const op of ['retencao','decimo','ferias','rescisao']) {
        const cache = X.proc.get(ct+'|'+op);
        P.push(...(Array.isArray(cache)&&cache.length ? cache : await X.processos(ct,op)));
      }
      P.sort((a,b)=>b.mes.localeCompare(a.mes));
    }
    const Q = P.filter(q=>!omitir||q.h!==omitir.h&&q.cam!==omitir.cam).slice(0,30);
    const nome = k => nk(k).replace(/[^A-Z0-9]+/g,' ');
    const falha = e => { if (/interrompida|responder/.test(e.message)) throw e; d.falhas++; };
    async function examina(h,cam,sub) {
      segue();
      let itens;
      try { itens=await lista(h); } catch(e){falha(e);return;}
      d.vistas++;
      for(const [k,a] of itens) {
        if(a.kind!=='file'||/^~\$/.test(k))continue;
        const n=nome(k);
        if(!/EXTRATO|SIGEC|CONTRATOS GOV.*LANCAMENTO|ANALITICO.*LANCAMENTO|LANCAMENTO.*ANALITICO|SALDOS? POR RUBRICA/.test(n))continue;
        if(!/\.xls[xm]$/i.test(k)){d.outros++;if(d.arquivos.length<20)d.arquivos.push({arquivo:cam+'/'+k,resultado:'formato não suportado'});continue;}
        l.push({cam:cam+'/'+k,h:a});
      }
      if(sub)for(const [k,a] of itens.filter(([k,a])=>a.kind==='directory'&&!PULA.test(nk(k))&&/ANALISE|EXTRATO|SALDO|CONTRATOS GOV|SIGEC|RELATORIO|DOCUMENTO/.test(nome(k))).slice(0,4))
        await examina(a,cam+'/'+k,false);
    }
    for(const [i,p] of Q.entries()){anda(i+1,Q.length);await examina(p.h,p.cam,!!alvo||p.raiz);}
    d.candidatos=l.length;
    for(const a of l.slice(8,16))d.arquivos.push({arquivo:a.cam,resultado:'limite de leitura atingido'});
    for(const a of l.slice(0,8)){
      const item={arquivo:a.cam,resultado:'falha de leitura'};d.arquivos.push(item);
      segue();
      try {
        const f=await arq(a.h);
        if(f.size>MAXT){d.grandes++;item.resultado='acima de 25 MB';continue;}
        const x=await Importar.planilha(f);segue();
        if(!x.ext){d.falhas++;item.resultado='planilha sem extrato reconhecido';continue;}
        d.lidos++;
        if(x.ct && normaliza(x.ct)!==ct){d.divergentes++;item.resultado='contrato divergente';continue;}
        if(!x.meses.length){d.semPeriodo++;item.resultado='período ausente';continue;}
        if(x.meses.length===1){d.mensais++;item.resultado='somente um mês';continue;}
        item.resultado='candidato não selecionado';x.cam=a.cam;b.push(x);d.lista.push(x);
      }catch(e){falha(e);}
    }
    segue();
    b.sort((a,b)=>(b.data||'').localeCompare(a.data||''));
    return {...d, total:P.length, validos:b.length, bom:b[0]||null};
  };
  // Lê, uma por vez, as planilhas que formam o saldo: controle da SGCV, retenções mensais e análises de resgate. Só leitura, com botão Parar.
  X.lidas = new Map();
  X.reune = async (ct, { anda, normaliza, exts, numero, ano }) => {
    const segue = Freio.tarefa(), c = X.contratos?.get(ct), o = { controles: [], rets: [], resg: [], falhas: [], lidos: 0 }; if (!c) return o;
    const guarda = async (k, f) => { if (X.lidas.has(k)) return X.lidas.get(k); segue(); const v = await f(); X.lidas.set(k, v); return v; }, passa = e => { if (/interrompida|responder/.test(e.message)) throw e; };
    const ctl = []; for (const h of c.h.slice(0, 3)) for (const [k, a] of await lista(h)) if (a.kind === 'file' && /^CONTROLE SALDO/.test(nk(k)) && /\.xls[xm]$/i.test(k) && !/^~\$/.test(k)) ctl.push([k, a]);
    const R = await X.processos(ct, 'retencao'), G = []; for (const op of ['ferias', 'rescisao', 'decimo']) for (const p of await X.processos(ct, op)) G.push({ op, p });
    const ini = [...(exts || []).flatMap(x => x.mret?.[0] || x.meses[0] || []), ...R.map(p => p.mes).filter(m => /-/.test(m))].sort()[0]?.slice(0, 4) || '', uteis = G.filter(({ p }) => ctl.length || !p.mes || p.mes.slice(0, 4) >= ini || Saldo.numero(p.n) === Saldo.numero(numero)), ret = R.slice(0, 36), res = uteis.sort((a, b) => b.p.mes.localeCompare(a.p.mes)).slice(0, 60), total = ctl.length + ret.length + res.length; let i = 0; const passo = () => anda(++i, total);
    if (uteis.length > res.length) o.falhas.push(`Há mais de 60 resgates neste contrato. Os ${uteis.length - res.length} mais antigos não entraram na soma.`);
    for (const [k, h] of ctl.slice(0, 2)) { passo(); try { const x = await guarda(ct + '|' + k, async () => { const f = await arq(h); if (f.size > MAXT) throw new Error('arquivo grande demais'); return Importar.planilha(f); }); if (x.ctrl) { o.controles.push({ ...x, cam: k }); o.lidos++; } } catch (e) { passa(e); o.falhas.push(`Não consegui ler “${k}”: ${e.message}.`); } }
    const B = o.base = Saldo.partida([...o.controles, ...(exts || [])]), M = B ? B.ctrl ? Object.keys(B.meses).sort() : B.mret?.length ? B.mret : B.meses : [], fim = M.at(-1) || '', corte = ano ? ano + '-12' : '9999-99';
    for (const p of ret) { passo(); if (/^20\d\d-\d\d$/.test(p.mes) && p.mes < fim && p.mes <= corte) continue; try { const q = await guarda('r|' + p.cam, () => X.abre(p, 'retencao')); if (q.x?.ct && normaliza(q.x.ct) !== ct) { o.falhas.push(`A retenção em “${p.nome}” é de outro contrato.`); continue; } if (q.x) { o.rets.push({ ...q.x, cam: p.cam }); o.lidos++; } else o.falhas.push(`Não há análise de retenção legível em “${p.nome}”.`); } catch (e) { passa(e); o.falhas.push(`Não consegui ler a retenção em “${p.nome}”: ${e.message}.`); } }
    const desde = M[0] || o.rets.map(r => r.comp.slice(0, 7)).sort()[0] || '';
    for (const { op, p } of res) { passo(); const n = Saldo.numero(p.n), eu = n && n === Saldo.numero(numero); if (!eu && (B?.ctrl && B.libs?.[n] || desde && p.mes.slice(0, 4) < desde.slice(0, 4))) continue;
      try { const q = await guarda(op + '|' + p.cam, () => X.abre(p, op)); if (q.x) { o.resg.push({ n: p.n, m: op, x: q.x, cam: p.cam }); o.lidos++; } else if (q.erros?.length && !eu) o.falhas.push(`Não consegui ler o resgate em “${p.nome}”. Ele não foi descontado.`); } catch (e) { passa(e); if (!eu) o.falhas.push(`Não consegui ler o resgate em “${p.nome}”: ${e.message}. Ele não foi descontado.`); } }
    return o;
  };
  // Retenções só dos meses pedidos, para a remuneração
  X.meses = async (ct, M, normaliza) => { const segue = Freio.tarefa(), o = {}; for (const p of await X.processos(ct, 'retencao')) { if (!M.includes(p.mes)) continue; segue(); const k = 'r|' + p.cam; let q = X.lidas.get(k); if (!q) X.lidas.set(k, q = await X.abre(p, 'retencao')); const x = q.x; if (!x || x.ct && normaliza(x.ct) !== ct || x.comp.slice(0, 7) !== p.mes) continue; o[p.mes] = o[p.mes] ? { ...x, w: [...o[p.mes].w, ...x.w] } : x; } return o; };
  // Em qual contrato está a pasta deste PROAD? Só lista pastas, uma por vez.
  X.achaContrato = async (numero, op, anda) => { const segue = Freio.tarefa(), alvo = Saldo.numero(numero), o = [], L = [...X.contratos.values()].filter(c => !c.enc).slice(0, 60); if (!/^\d{1,7}\/20\d\d$/.test(alvo)) return o; let i = 0;
    for (const c of L) { segue(); anda(++i, L.length); const k = c.ct + '|' + op; let P = X.proc.get(k); if (!Array.isArray(P)) X.proc.set(k, P = await X.processos(c.ct, op)); const a = P.find(p => p.n && Saldo.numero(p.n) === alvo); if (a) o.push({ ct: c.ct, emp: c.emp, cam: a.cam }); } return o; };
  return X;
})();
