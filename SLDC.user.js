// ==UserScript==
// @name         SIGEO - Dados de documentos fiscais
// @namespace    http://tampermonkey.net/
// @version      11.40.39
// @updateURL    https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDC.user.js
// @downloadURL  https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDC.user.js
// @description  SLDC 2027 • Consultas às planilhas, DANFSe v2.0 e XML nacional da NFS-e.
// @match        https://exe.sigeo.jt.jus.br/*
// @match        https://proad.trt3.jus.br/*
// @run-at       document-start
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_openInTab
// @connect      servicodados.ibge.gov.br
// @connect      api.sigeo.jt.jus.br
// @connect      proad.trt3.jus.br
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      www.google.com
// @connect      raw.githubusercontent.com
// @connect      docs.google.com
// @connect      sheets.googleapis.com
// @grant GM_addStyle
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
// ==/UserScript==

// Verificação independente da periodicidade do Tampermonkey. Não executa código remoto.
(function avisoVersaoSLDC() {
    'use strict';
    if (window !== window.top || location.hostname !== 'exe.sigeo.jt.jus.br') return;
    const url = 'https://raw.githubusercontent.com/thiago-gmartins/scripts-equipe/main/SLDC.user.js';
    const atual = typeof GM_info !== 'undefined' && GM_info.script?.version || '11.40.39';
    function conferir() {
        try {
            GM_xmlhttpRequest({
                method: 'GET', url: url + '?t=' + Date.now(), anonymous: true, timeout: 15000,
                onload(r) {
                    if (r.status !== 200) return;
                    const cab = String(r.responseText || '').slice(0,4096).split('// ==/UserScript==')[0];
                    if (!cab.startsWith('// ==UserScript==') || !/^\/\/\s*@name\s+SIGEO - Dados de documentos fiscais\s*$/m.test(cab)) return;
                    const nova = cab.match(/^\/\/\s*@version\s+(\d+(?:\.\d+)+)\s*$/m)?.[1];
                    if (!nova) return;
                    const a = atual.split('.').map(Number), b = nova.split('.').map(Number);
                    let maior = false;
                    for (let i=0; i<Math.max(a.length,b.length); i++) {
                        const dif = (b[i] || 0) - (a[i] || 0);
                        if (dif) { maior = dif > 0; break; }
                    }
                    if (!maior || document.getElementById('sldc-aviso-versao')) return;
                    const faixa = document.createElement('div');
                    faixa.id = 'sldc-aviso-versao';
                    faixa.setAttribute('role','status');
                    faixa.style.cssText='position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#9a4205;color:white;padding:10px;text-align:center;font:14px Arial,sans-serif';
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.style.cssText = 'color:white;text-decoration:underline;font-weight:bold';
                    link.textContent = 'SLDC • Versão ' + nova + ' disponível. Você usa a ' + atual + '. Clique aqui para atualizar.';
                    const fechar = document.createElement('button');
                    fechar.type='button';
                    fechar.textContent='×';
                    fechar.setAttribute('aria-label','Fechar aviso de atualização');
                    fechar.style.cssText='margin-left:16px;background:transparent;border:0;color:white;cursor:pointer;font-size:18px';
                    fechar.onclick=()=>faixa.remove();
                    faixa.append(link,fechar);
                    document.body.appendChild(faixa);
                }
            });
        } catch (e) { console.warn('[SLDC] Falha ao verificar atualização', e); }
    }
    if (document.body) conferir();
    else document.addEventListener('DOMContentLoaded', conferir, {once:true});
})();

// ─── Configuração global de log ─────────────────────────────────────────────
// Mude para true para reativar os logs de diagnóstico no console.
const SIGEO_DEBUG = false;
function logDebug(...args) {
    if (SIGEO_DEBUG) console.log(...args);
}

(function () {
    'use strict';

    // Proteção redundante ao @noframes: nunca inicializar dentro de iframes
    // (o módulo de autônomos cria um iframe de background controlado pela
    // página principal — o script não deve rodar dentro dele).
    if (window !== window.top) return;

    // Canal SIGEO ↔ PROAD. Precisa ser definido ANTES da guarda de domínio:
    // no domínio PROAD a IIFE retorna logo após iniciar o trabalhador, portanto
    // constantes declaradas mais abaixo nunca seriam inicializadas naquela aba.
    // O protocolo continua versionado para impedir respostas de workers antigos.
    const PROAD_PROTOCOLO = 'v114029';
    const PROAD_CHAVES = {
        pedido:   `proad_trd_pedido_${PROAD_PROTOCOLO}`,
        resposta: `proad_trd_resposta_${PROAD_PROTOCOLO}`,
        vivo:     `proad_trd_worker_vivo_${PROAD_PROTOCOLO}`
    };

    // No PROAD o script não é o robô: é o trabalhador que atende os pedidos
    // do SIGEO com fetch same-origin (o postback exige mesma origem por CSRF).
    if (location.hostname.endsWith('proad.trt3.jus.br')) {
        iniciarTrabalhadorProad();
        return;
    }

    let hoje = new Date();
    let padraoFiltroDataInicialAteste = new Date(hoje);
    padraoFiltroDataInicialAteste.setDate(hoje.getDate() - 14);

    const CSV_MIN_IBGE_MUNICIPIOS_MG = "00104;Abadia dos Dourados|00203;Abaeté|00302;Abre Campo|00401;Acaiaca|00500;Açucena|00609;Água Boa|00708;Água Comprida|00807;Aguanil|00906;Águas Formosas|01003;Águas Vermelhas|01102;Aimorés|01201;Aiuruoca|01300;Alagoa|01409;Albertina|01508;Além Paraíba|01607;Alfenas|01631;Alfredo Vasconcelos|01706;Almenara|01805;Alpercata|01904;Alpinópolis|02001;Alterosa|02050;Alto Caparaó|53509;Alto Jequitibá|02100;Alto Rio Doce|02209;Alvarenga|02308;Alvinópolis|02407;Alvorada de Minas|02506;Amparo do Serra|02605;Andradas|02803;Andrelândia|02852;Angelândia|02902;Antônio Carlos|03009;Antônio Dias|03108;Antônio Prado de Minas|03207;Araçaí|03306;Aracitaba|03405;Araçuaí|03504;Araguari|03603;Arantina|03702;Araponga|03751;Araporã|03801;Arapuá|03900;Araújos|04007;Araxá|04106;Arceburgo|04205;Arcos|04304;Areado|04403;Argirita|04452;Aricanduva|04502;Arinos|04601;Astolfo Dutra|04700;Ataléia|04809;Augusto de Lima|04908;Baependi|05004;Baldim|05103;Bambuí|05202;Bandeira|05301;Bandeira do Sul|05400;Barão de Cocais|05509;Barão do Monte Alto|05608;Barbacena|05707;Barra Longa|05905;Barroso|06002;Bela Vista de Minas|06101;Belmiro Braga|06200;Belo Horizonte|06309;Belo Oriente|06408;Belo Vale|06507;Berilo|06655;Berizal|06606;Bertópolis|06705;Betim|06804;Bias Fortes|06903;Bicas|07000;Biquinhas|07109;Boa Esperança|07208;Bocaina de Minas|07307;Bocaiúva|07406;Bom Despacho|07505;Bom Jardim de Minas|07604;Bom Jesus da Penha|07703;Bom Jesus do Amparo|07802;Bom Jesus do Galho|07901;Bom Repouso|08008;Bom Sucesso|08107;Bonfim|08206;Bonfinópolis de Minas|08255;Bonito de Minas|08305;Borda da Mata|08404;Botelhos|08503;Botumirim|08701;Brás Pires|08552;Brasilândia de Minas|08602;Brasília de Minas|08800;Braúnas|08909;Brazópolis|09006;Brumadinho|09105;Bueno Brandão|09204;Buenópolis|09253;Bugre|09303;Buritis|09402;Buritizeiro|09451;Cabeceira Grande|09501;Cabo Verde|09600;Cachoeira da Prata|09709;Cachoeira de Minas|02704;Cachoeira de Pajeú|09808;Cachoeira Dourada|09907;Caetanópolis|10004;Caeté|10103;Caiana|10202;Cajuri|10301;Caldas|10400;Camacho|10509;Camanducaia|10608;Cambuí|10707;Cambuquira|10806;Campanário|10905;Campanha|11002;Campestre|11101;Campina Verde|11150;Campo Azul|11200;Campo Belo|11309;Campo do Meio|11408;Campo Florido|11507;Campos Altos|11606;Campos Gerais|11903;Cana Verde|11705;Canaã|11804;Canápolis|12000;Candeias|12059;Cantagalo|12109;Caparaó|12208;Capela Nova|12307;Capelinha|12406;Capetinga|12505;Capim Branco|12604;Capinópolis|12653;Capitão Andrade|12703;Capitão Enéas|12802;Capitólio|12901;Caputira|13008;Caraí|13107;Caranaíba|13206;Carandaí|13305;Carangola|13404;Caratinga|13503;Carbonita|13602;Careaçu|13701;Carlos Chagas|13800;Carmésia|13909;Carmo da Cachoeira|14006;Carmo da Mata|14105;Carmo de Minas|14204;Carmo do Cajuru|14303;Carmo do Paranaíba|14402;Carmo do Rio Claro|14501;Carmópolis de Minas|14550;Carneirinho|14600;Carrancas|14709;Carvalhópolis|14808;Carvalhos|14907;Casa Grande|15003;Cascalho Rico|15102;Cássia|15300;Cataguases|15359;Catas Altas|15409;Catas Altas da Noruega|15458;Catuji|15474;Catuti|15508;Caxambu|15607;Cedro do Abaeté|15706;Central de Minas|15805;Centralina|15904;Chácara|16001;Chalé|16100;Chapada do Norte|16159;Chapada Gaúcha|16209;Chiador|16308;Cipotânea|16407;Claraval|16506;Claro dos Poções|16605;Cláudio|16704;Coimbra|16803;Coluna|16902;Comendador Gomes|17009;Comercinho|17108;Conceição da Aparecida|15201;Conceição da Barra de Minas|17306;Conceição das Alagoas|17207;Conceição das Pedras|17405;Conceição de Ipanema|17504;Conceição do Mato Dentro|17603;Conceição do Pará|17702;Conceição do Rio Verde|17801;Conceição dos Ouros|17836;Cônego Marinho|17876;Confins|17900;Congonhal|18007;Congonhas|18106;Congonhas do Norte|18205;Conquista|18304;Conselheiro Lafaiete|18403;Conselheiro Pena|18502;Consolação|18601;Contagem|18700;Coqueiral|18809;Coração de Jesus|18908;Cordisburgo|19005;Cordislândia|19104;Corinto|19203;Coroaci|19302;Coromandel|19401;Coronel Fabriciano|19500;Coronel Murta|19609;Coronel Pacheco|19708;Coronel Xavier Chaves|19807;Córrego Danta|19906;Córrego do Bom Jesus|19955;Córrego Fundo|20003;Córrego Novo|20102;Couto de Magalhães de Minas|20151;Crisólita|20201;Cristais|20300;Cristália|20409;Cristiano Otoni|20508;Cristina|20607;Crucilândia|20706;Cruzeiro da Fortaleza|20805;Cruzília|20839;Cuparaque|20870;Curral de Dentro|20904;Curvelo|21001;Datas|21100;Delfim Moreira|21209;Delfinópolis|21258;Delta|21308;Descoberto|21407;Desterro de Entre Rios|21506;Desterro do Melo|21605;Diamantina|21704;Diogo de Vasconcelos|21803;Dionísio|21902;Divinésia|22009;Divino|22108;Divino das Laranjeiras|22207;Divinolândia de Minas|22306;Divinópolis|22355;Divisa Alegre|22405;Divisa Nova|22454;Divisópolis|22470;Dom Bosco|22504;Dom Cavati|22603;Dom Joaquim|22702;Dom Silvério|22801;Dom Viçoso|22900;Dona Euzébia|23007;Dores de Campos|23106;Dores de Guanhães|23205;Dores do Indaiá|23304;Dores do Turvo|23403;Doresópolis|23502;Douradoquara|23528;Durandé|23601;Elói Mendes|23700;Engenheiro Caldas|23809;Engenheiro Navarro|23858;Entre Folhas|23908;Entre Rios de Minas|24005;Ervália|24104;Esmeraldas|24203;Espera Feliz|24302;Espinosa|24401;Espírito Santo do Dourado|24500;Estiva|24609;Estrela Dalva|24708;Estrela do Indaiá|24807;Estrela do Sul|24906;Eugenópolis|25002;Ewbank da Câmara|25101;Extrema|25200;Fama|25309;Faria Lemos|25408;Felício dos Santos|25606;Felisburgo|25705;Felixlândia|25804;Fernandes Tourinho|25903;Ferros|25952;Fervedouro|26000;Florestal|26109;Formiga|26208;Formoso|26307;Fortaleza de Minas|26406;Fortuna de Minas|26505;Francisco Badaró|26604;Francisco Dumont|26703;Francisco Sá|26752;Franciscópolis|26802;Frei Gaspar|26901;Frei Inocêncio|26950;Frei Lagonegro|27008;Fronteira|27057;Fronteira dos Vales|27073;Fruta de Leite|27107;Frutal|27206;Funilândia|27305;Galiléia|27339;Gameleiras|27354;Glaucilândia|27370;Goiabeira|27388;Goianá|27404;Gonçalves|27503;Gonzaga|27602;Gouveia|27701;Governador Valadares|27800;Grão Mogol|27909;Grupiara|28006;Guanhães|28105;Guapé|28204;Guaraciaba|28253;Guaraciama|28303;Guaranésia|28402;Guarani|28501;Guarará|28600;Guarda-Mor|28709;Guaxupé|28808;Guidoval|28907;Guimarânia|29004;Guiricema|29103;Gurinhatã|29202;Heliodora|29301;Iapu|29400;Ibertioga|29509;Ibiá|29608;Ibiaí|29657;Ibiracatu|29707;Ibiraci|29806;Ibirité|29905;Ibitiúra de Minas|30002;Ibituruna|30051;Icaraí de Minas|30101;Igarapé|30200;Igaratinga|30309;Iguatama|30408;Ijaci|30507;Ilicínea|30556;Imbé de Minas|30606;Inconfidentes|30655;Indaiabira|30705;Indianópolis|30804;Ingaí|30903;Inhapim|000;Inhaúma|109;Inimutaba|158;Ipaba|208;Ipanema|307;Ipatinga|406;Ipiaçu|505;Ipuiúna|604;Iraí de Minas|703;Itabira|802;Itabirinha|901;Itabirito|32008;Itacambira|32107;Itacarambi|32206;Itaguara|32305;Itaipé|32404;Itajubá|32503;Itamarandiba|32602;Itamarati de Minas|32701;Itambacuri|32800;Itambé do Mato Dentro|32909;Itamogi|33006;Itamonte|33105;Itanhandu|33204;Itanhomi|33303;Itaobim|33402;Itapagipe|33501;Itapecerica|33600;Itapeva|33709;Itatiaiuçu|33758;Itaú de Minas|33808;Itaúna|33907;Itaverava|34004;Itinga|34103;Itueta|34202;Ituiutaba|34301;Itumirim|34400;Iturama|34509;Itutinga|34608;Jaboticatubas|34707;Jacinto|34806;Jacuí|34905;Jacutinga|35001;Jaguaraçu|35050;Jaíba|35076;Jampruca|35100;Janaúba|35209;Januária|35308;Japaraíba|35357;Japonvar|35407;Jeceaba|35456;Jenipapo de Minas|35506;Jequeri|35605;Jequitaí|35704;Jequitibá|35803;Jequitinhonha|35902;Jesuânia|36009;Joaíma|36108;Joanésia|36207;João Monlevade|36306;João Pinheiro|36405;Joaquim Felício|36504;Jordânia|36520;José Gonçalves de Minas|36553;José Raydan|36579;Josenópolis|36652;Juatuba|36702;Juiz de Fora|36801;Juramento|36900;Juruaia|36959;Juvenília|37007;Ladainha|37106;Lagamar|37205;Lagoa da Prata|37304;Lagoa dos Patos|37403;Lagoa Dourada|37502;Lagoa Formosa|37536;Lagoa Grande|37601;Lagoa Santa|37700;Lajinha|37809;Lambari|37908;Lamim|38005;Laranjal|38104;Lassance|38203;Lavras|38302;Leandro Ferreira|38351;Leme do Prado|38401;Leopoldina|38500;Liberdade|38609;Lima Duarte|38625;Limeira do Oeste|38658;Lontra|38674;Luisburgo|38682;Luislândia|38708;Luminárias|38807;Luz|38906;Machacalis|39003;Machado|39102;Madre de Deus de Minas|39201;Malacacheta|39250;Mamonas|39300;Manga|39409;Manhuaçu|39508;Manhumirim|39607;Mantena|39805;Mar de Espanha|39706;Maravilhas|39904;Maria da Fé|40001;Mariana|40100;Marilac|40159;Mário Campos|40209;Maripá de Minas|40308;Marliéria|40407;Marmelópolis|40506;Martinho Campos|40530;Martins Soares|40555;Mata Verde|40605;Materlândia|40704;Mateus Leme|71501;Mathias Lobato|40803;Matias Barbosa|40852;Matias Cardoso|40902;Matipó|41009;Mato Verde|41108;Matozinhos|41207;Matutina|41306;Medeiros|41405;Medina|41504;Mendes Pimentel|41603;Mercês|41702;Mesquita|41801;Minas Novas|41900;Minduri|42007;Mirabela|42106;Miradouro|42205;Miraí|42254;Miravânia|42304;Moeda|42403;Moema|42502;Monjolos|42601;Monsenhor Paulo|42700;Montalvânia|42809;Monte Alegre de Minas|42908;Monte Azul|43005;Monte Belo|43104;Monte Carmelo|43153;Monte Formoso|43203;Monte Santo de Minas|43401;Monte Sião|43302;Montes Claros|43450;Montezuma|43500;Morada Nova de Minas|43609;Morro da Garça|43708;Morro do Pilar|43807;Munhoz|43906;Muriaé|44003;Mutum|44102;Muzambinho|44201;Nacip Raydan|44300;Nanuque|44359;Naque|44375;Natalândia|44409;Natércia|44508;Nazareno|44607;Nepomuceno|44656;Ninheira|44672;Nova Belém|44706;Nova Era|44805;Nova Lima|44904;Nova Módica|45000;Nova Ponte|45059;Nova Porteirinha|45109;Nova Resende|45208;Nova Serrana|36603;Nova União|45307;Novo Cruzeiro|45356;Novo Oriente de Minas|45372;Novorizonte|45406;Olaria|45455;Olhos-d'Água|45505;Olímpio Noronha|45604;Oliveira|45703;Oliveira Fortes|45802;Onça de Pitangui|45851;Oratórios|45877;Orizânia|45901;Ouro Branco|46008;Ouro Fino|46107;Ouro Preto|46206;Ouro Verde de Minas|46255;Padre Carvalho|46305;Padre Paraíso|46552;Pai Pedro|46404;Paineiras|46503;Pains|46602;Paiva|46701;Palma|46750;Palmópolis|46909;Papagaios|47105;Pará de Minas|47006;Paracatu|47204;Paraguaçu|47303;Paraisópolis|47402;Paraopeba|47600;Passa Quatro|47709;Passa Tempo|47808;Passa Vinte|47501;Passabém|47907;Passos|47956;Patis|48004;Patos de Minas|48103;Patrocínio|48202;Patrocínio do Muriaé|48301;Paula Cândido|48400;Paulistas|48509;Pavão|48608;Peçanha|48707;Pedra Azul|48756;Pedra Bonita|48806;Pedra do Anta|48905;Pedra do Indaiá|49002;Pedra Dourada|49101;Pedralva|49150;Pedras de Maria da Cruz|49200;Pedrinópolis|49309;Pedro Leopoldo|49408;Pedro Teixeira|49507;Pequeri|49606;Pequi|49705;Perdigão|49804;Perdizes|49903;Perdões|49952;Periquito|50000;Pescador|50109;Piau|50158;Piedade de Caratinga|50208;Piedade de Ponte Nova|50307;Piedade do Rio Grande|50406;Piedade dos Gerais|50505;Pimenta|50539;Pingo-d'Água|50570;Pintópolis|50604;Piracema|50703;Pirajuba|50802;Piranga|50901;Piranguçu|51008;Piranguinho|51107;Pirapetinga|51206;Pirapora|51305;Piraúba|51404;Pitangui|51503;Piumhi|51602;Planura|51701;Poço Fundo|51800;Poços de Caldas|51909;Pocrane|52006;Pompéu|52105;Ponte Nova|52131;Ponto Chique|52170;Ponto dos Volantes|52204;Porteirinha|52303;Porto Firme|52402;Poté|52501;Pouso Alegre|52600;Pouso Alto|52709;Prados|52808;Prata|52907;Pratápolis|53004;Pratinha|53103;Presidente Bernardes|53202;Presidente Juscelino|53301;Presidente Kubitschek|53400;Presidente Olegário|53608;Prudente de Morais|53707;Quartel Geral|53806;Queluzito|53905;Raposos|54002;Raul Soares|54101;Recreio|54150;Reduto|54200;Resende Costa|54309;Resplendor|54408;Ressaquinha|54457;Riachinho|54507;Riacho dos Machados|54606;Ribeirão das Neves|54705;Ribeirão Vermelho|54804;Rio Acima|54903;Rio Casca|55108;Rio do Prado|55009;Rio Doce|55207;Rio Espera|55306;Rio Manso|55405;Rio Novo|55504;Rio Paranaíba|55603;Rio Pardo de Minas|55702;Rio Piracicaba|55801;Rio Pomba|55900;Rio Preto|56007;Rio Vermelho|56106;Ritápolis|56205;Rochedo de Minas|56304;Rodeiro|56403;Romaria|56452;Rosário da Limeira|56502;Rubelita|56601;Rubim|56700;Sabará|56809;Sabinópolis|56908;Sacramento|57005;Salinas|57104;Salto da Divisa|57203;Santa Bárbara|57252;Santa Bárbara do Leste|57278;Santa Bárbara do Monte Verde|57302;Santa Bárbara do Tugúrio|57336;Santa Cruz de Minas|57377;Santa Cruz de Salinas|57401;Santa Cruz do Escalvado|57500;Santa Efigênia de Minas|57609;Santa Fé de Minas|57658;Santa Helena de Minas|57708;Santa Juliana|57807;Santa Luzia|57906;Santa Margarida|58003;Santa Maria de Itabira|58102;Santa Maria do Salto|58201;Santa Maria do Suaçuí|59209;Santa Rita de Caldas|59407;Santa Rita de Ibitipoca|59308;Santa Rita de Jacutinga|59357;Santa Rita de Minas|59506;Santa Rita do Itueto|59605;Santa Rita do Sapucaí|59704;Santa Rosa da Serra|59803;Santa Vitória|58300;Santana da Vargem|58409;Santana de Cataguases|58508;Santana de Pirapama|58607;Santana do Deserto|58706;Santana do Garambéu|58805;Santana do Jacaré|58904;Santana do Manhuaçu|58953;Santana do Paraíso|59001;Santana do Riacho|59100;Santana dos Montes|59902;Santo Antônio do Amparo|60009;Santo Antônio do Aventureiro|60108;Santo Antônio do Grama|60207;Santo Antônio do Itambé|60306;Santo Antônio do Jacinto|60405;Santo Antônio do Monte|60454;Santo Antônio do Retiro|60504;Santo Antônio do Rio Abaixo|60603;Santo Hipólito|60702;Santos Dumont|60801;São Bento Abade|60900;São Brás do Suaçuí|60959;São Domingos das Dores|61007;São Domingos do Prata|61056;São Félix de Minas|61106;São Francisco|61205;São Francisco de Paula|61304;São Francisco de Sales|61403;São Francisco do Glória|61502;São Geraldo|61601;São Geraldo da Piedade|61650;São Geraldo do Baixio|61700;São Gonçalo do Abaeté|61809;São Gonçalo do Pará|61908;São Gonçalo do Rio Abaixo|25507;São Gonçalo do Rio Preto|62005;São Gonçalo do Sapucaí|62104;São Gotardo|62203;São João Batista do Glória|62252;São João da Lagoa|62302;São João da Mata|62401;São João da Ponte|62450;São João das Missões|62500;São João del Rei|62559;São João do Manhuaçu|62575;São João do Manteninha|62609;São João do Oriente|62658;São João do Pacuí|62708;São João do Paraíso|62807;São João Evangelista|62906;São João Nepomuceno|62922;São Joaquim de Bicas|62948;São José da Barra|62955;São José da Lapa|63003;São José da Safira|63102;São José da Varginha|63201;São José do Alegre|63300;São José do Divino|63409;São José do Goiabal|63508;São José do Jacuri|63607;São José do Mantimento|63706;São Lourenço|63805;São Miguel do Anta|63904;São Pedro da União|64100;São Pedro do Suaçuí|64001;São Pedro dos Ferros|64209;São Romão|64308;São Roque de Minas|64407;São Sebastião da Bela Vista|64431;São Sebastião da Vargem Alegre|64472;São Sebastião do Anta|64506;São Sebastião do Maranhão|64605;São Sebastião do Oeste|64704;São Sebastião do Paraíso|64803;São Sebastião do Rio Preto|64902;São Sebastião do Rio Verde|65008;São Tiago|65107;São Tomás de Aquino|65206;São Tomé das Letras|65305;São Vicente de Minas|65404;Sapucaí-Mirim|65503;Sardoá|65537;Sarzedo|65560;Sem-Peixe|65578;Senador Amaral|65602;Senador Cortes|65701;Senador Firmino|65800;Senador José Bento|65909;Senador Modestino Gonçalves|66006;Senhora de Oliveira|66105;Senhora do Porto|66204;Senhora dos Remédios|66303;Sericita|66402;Seritinga|66501;Serra Azul de Minas|66600;Serra da Saudade|66808;Serra do Salitre|66709;Serra dos Aimorés|66907;Serrania|66956;Serranópolis de Minas|67004;Serranos|67103;Serro|67202;Sete Lagoas|65552;Setubinha|67301;Silveirânia|67400;Silvianópolis|67509;Simão Pereira|67608;Simonésia|67707;Sobrália|67806;Soledade de Minas|67905;Tabuleiro|68002;Taiobeiras|68051;Taparuba|68101;Tapira|68200;Tapiraí|68309;Taquaraçu de Minas|68408;Tarumirim|68507;Teixeiras|68606;Teófilo Otoni|68705;Timóteo|68804;Tiradentes|68903;Tiros|69000;Tocantins|69059;Tocos do Moji|69109;Toledo|69208;Tombos|69307;Três Corações|69356;Três Marias|69406;Três Pontas|69505;Tumiritinga|69604;Tupaciguara|69703;Turmalina|69802;Turvolândia|69901;Ubá|70008;Ubaí|70057;Ubaporanga|70107;Uberaba|70206;Uberlândia|70305;Umburatiba|70404;Unaí|70438;União de Minas|70479;Uruana de Minas|70503;Urucânia|70529;Urucuia|70578;Vargem Alegre|70602;Vargem Bonita|70651;Vargem Grande do Rio Pardo|70701;Varginha|70750;Varjão de Minas|70800;Várzea da Palma|70909;Varzelândia|71006;Vazante|71030;Verdelândia|71071;Veredinha|71105;Veríssimo|71154;Vermelho Novo|71204;Vespasiano|71303;Viçosa|71402;Vieiras|71600;Virgem da Lapa|71709;Virgínia|71808;Virginópolis|71907;Virgolândia|72004;Visconde do Rio Branco|72103;Volta Grande|72202;Wenceslau Braz";
    var TABELA_MUNICIPIOS_IBGE_MG = {};

    const FILTRO_ATESTE_ATUAL = {
        filtroAplicado: false,
        dataAtesteInicio: '',
        dataAtesteFim: '',
    };

    // Configurar PDF.js worker
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    const config = {
        filtro: {
            urlBase: 'https://api.sigeo.jt.jus.br/sidof-service/documentosFiscais/jt',
            // Filtros passado na querystring junto à URL base acima
            filtrosUrlBase: ['pageSize', 'pageIndex', 'sortField', 'sortDirection', 'idUnidadeGestora', 'situacao', 'somenteNFeValidacao', 'somenteCTeValidacao', 'somenteSemContratacao', 'somenteComSaldo', 'somenteComGlosaDefinitiva', 'somenteComAtestePendenteAssinatura', 'somenteComRetencaoPrevidenciaria']
        },
        processandoLote: false
    };

    const Formatacao = {
        formatarCNPJApenasNumeros: (cnpj) => {
            if (!cnpj || typeof cnpj !== "string") {
                return '';
            }
            const numeros = cnpj.replace(/\D/g, '');
            return numeros.padStart(14, '0');
        }

        , formatarCPFApenasNumeros: (cnpj) => {
            if (!cnpj || typeof cnpj !== "string") {
                return '';
            }
            const numeros = cnpj.replace(/\D/g, '');
            return numeros.padStart(11, '0');
        }
        , formatarCNPJComPontuacao: (cnpj) => {
            let cnpjNumeros = Formatacao.formatarCNPJApenasNumeros(cnpj);
            let formatadoComPontuacao = cnpjNumeros.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
            return formatadoComPontuacao;
        }
        , formatarCPFComPontuacao: (numDoc) => {
            let cpfApenasNum = Formatacao.formatarCPFApenasNumeros(numDoc);
            let formatadoComPontuacao = cpfApenasNum.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            return formatadoComPontuacao;
        }

        , formatarValorBrasileiro: (valorPadraoAmericano) => {
            let numero = valorPadraoAmericano;

            if (!numero) {
                return '';
            }

            if (typeof valorPadraoAmericano === 'string') {
                let quantidadeCaracteres = valorPadraoAmericano.length;

                if (quantidadeCaracteres > 3) {
                    let posicao = quantidadeCaracteres - 3;
                    let separadorCentavos = valorPadraoAmericano.charAt(posicao);

                    if (separadorCentavos == ",") {
                        // Valor já em formato brasileiro ("1.234,56"): remove pontos de milhar e troca vírgula decimal
                        numero = parseFloat(valorPadraoAmericano.replaceAll('.', '').replace(',', '.'));
                    }
                    else {
                        numero = parseFloat(valorPadraoAmericano);
                    }
                }
            }

            return numero.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        , formatarDataBrasileira: (dataISO) => {
            if (!dataISO) return '';
            let txtISO = dataISO.includes ? dataISO : dataISO.toISOString();
            const partes = txtISO.includes('T') ? txtISO.split('T')[0].split('-') : txtISO.split(' ')[0].split('-');
            if (partes.length !== 3) return dataISO;
            const [ano, mes, dia] = partes;
            return `${dia}/${mes}/${ano}`;
        }
    };


    // ==========================================================================
    // ALERTA VISUAL — NF DE MÊS ANTERIOR
    // Independente dos badges do Google Sheets: não altera responsável, NP,
    // PROAD, cores existentes nem o filtro por responsável. Só é exibido para
    // notas com indicação de retenção previdenciária (INSS) no SIGEO.
    // Considera "mês anterior" qualquer emissão em mês-calendário anterior ao
    // mês atual (por exemplo: em setembro, agosto/julho/etc. são sinalizados).
    // ==========================================================================
    function _nfEhDeMesAnterior(dataEmissaoISO, dataReferencia = new Date()) {
        const m = String(dataEmissaoISO || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return false;

        const ano = Number(m[1]);
        const mes = Number(m[2]);
        if (!Number.isFinite(ano) || !Number.isFinite(mes) || mes < 1 || mes > 12) return false;

        const indiceEmissao = ano * 12 + (mes - 1);
        const indiceReferencia = dataReferencia.getFullYear() * 12 + dataReferencia.getMonth();
        return indiceEmissao < indiceReferencia;
    }

    function _formatarDataISOParaBR(dataEmissaoISO) {
        const m = String(dataEmissaoISO || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        return m ? `${m[3]}/${m[2]}/${m[1]}` : String(dataEmissaoISO || '');
    }

    function exibirBadgeNFMesAnterior(celulaRazaoSocial, dataEmissaoISO) {
        const ID_BADGE = 'sigeo-badge-nf-mes-anterior';
        const anterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (anterior) anterior.remove();

        if (!_nfEhDeMesAnterior(dataEmissaoISO)) return;

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.cssText = `
            display: inline-flex; align-items: center; gap: 4px;
            margin-left: 6px; padding: 2px 8px;
            border-radius: 12px; font-size: 11px; font-weight: 600;
            background: #fff7ed; color: #9a3412;
            vertical-align: middle; cursor: default; white-space: nowrap;
            border: 1px solid #fdba74;
            box-shadow: 0 1px 2px rgba(0,0,0,0.08);
        `;
        badge.textContent = '⚠ NF MÊS ANTERIOR';
        badge.title = `Atenção: NF emitida em ${_formatarDataISOParaBR(dataEmissaoISO)}, mês anterior ao atual. Conferir especialmente eventual prazo de retenção previdenciária (INSS).`;
        celulaRazaoSocial.appendChild(badge);
    }

    // ==========================================================================
    // ALERTA VISUAL — INSS VENCIDO
    // Só sinaliza quando o próprio registro indica retenção previdenciária.
    // O vencimento é calculado pelo dia 20 do mês seguinte à emissão da NF,
    // antecipado para sexta-feira quando cair em sábado/domingo. Feriados não
    // são inferidos aqui; o badge é preventivo e a planilha continua sendo a
    // referência final para a data exata de vencimento.
    // ==========================================================================
    function _registroTemRetencaoPrevidenciaria(registro) {
        if (!registro) return false;

        if (Array.isArray(registro?.retencoesPrevidenciarias)) {
            // Se a listagem já trouxe o array, ele é a evidência mais específica da NF.
            // Array vazio/zerado não deve virar alerta só porque o contrato admite INSS.
            return registro.retencoesPrevidenciarias.some(r => {
                const bruto = r?.valorRetencao;
                if (bruto === null || bruto === undefined || bruto === '') return true;
                if (typeof bruto === 'number') return bruto > 0;
                const s = String(bruto).trim();
                const n = s.includes(',')
                    ? Number(s.replace(/\./g, '').replace(',', '.'))
                    : Number(s);
                return !Number.isFinite(n) || n > 0;
            });
        }

        // Fallback para listagens que não tragam o array de retenções no payload.
        return String(registro?.contratacao?.retencaoPrevidenciaria || '').trim().toUpperCase() === 'SIM';
    }

    function _calcularVencimentoINSSPorEmissao(dataEmissaoISO) {
        const m = String(dataEmissaoISO || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return null;

        const ano = Number(m[1]);
        const mes = Number(m[2]);
        if (!Number.isFinite(ano) || !Number.isFinite(mes) || mes < 1 || mes > 12) return null;

        // Dia 20 do mês seguinte. O construtor Date ajusta automaticamente a virada do ano.
        const venc = new Date(ano, mes, 20, 12, 0, 0, 0);
        const diaSemana = venc.getDay();
        if (diaSemana === 6) venc.setDate(venc.getDate() - 1);      // sábado → sexta
        else if (diaSemana === 0) venc.setDate(venc.getDate() - 2); // domingo → sexta
        return venc;
    }

    function _dataLocalSemHora(data = new Date()) {
        return new Date(data.getFullYear(), data.getMonth(), data.getDate(), 12, 0, 0, 0);
    }

    function _formatarDateBR(data) {
        if (!(data instanceof Date) || Number.isNaN(data.getTime())) return '';
        return `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;
    }

    function exibirBadgeINSSVencido(celulaRazaoSocial, registro, dataEmissaoISO) {
        const ID_BADGE = 'sigeo-badge-inss-vencido';
        const anterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (anterior) anterior.remove();

        if (!_registroTemRetencaoPrevidenciaria(registro)) return;

        const vencimento = _calcularVencimentoINSSPorEmissao(dataEmissaoISO);
        if (!vencimento) return;

        const hojeLocal = _dataLocalSemHora(new Date());
        if (hojeLocal <= vencimento) return;

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.cssText = `
            display: inline-flex; align-items: center; gap: 4px;
            margin-left: 6px; padding: 2px 8px;
            border-radius: 12px; font-size: 11px; font-weight: 700;
            background: #fee2e2; color: #991b1b;
            vertical-align: middle; cursor: default; white-space: nowrap;
            border: 1px solid #f87171;
            box-shadow: 0 1px 2px rgba(0,0,0,0.08);
        `;
        badge.textContent = '⚠ INSS VENCIDO';
        badge.title = `Atenção: NF emitida em ${_formatarDataISOParaBR(dataEmissaoISO)} com indicação de retenção previdenciária. Vencimento calculado: ${_formatarDateBR(vencimento)}. Conferir a data exata na planilha, especialmente em caso de feriado.`;
        celulaRazaoSocial.appendChild(badge);
    }

    GM_addStyle(`
            .xml-viewer {
                position: fixed;
                top: 10px;
                right: 10px;
                bottom: 10px;
                left: 10px;
                background: white;
                z-index: 10000;
                overflow: auto;
                padding: 10px;
                border: 1px solid #ccc;
                box-shadow: 0 0 10px rgba(0,0,0,0.5);
            }
            .xml-tag { color: #800000; }
            .xml-tag-name { color: #0000ff; }
            .xml-attribute { color: #008000; }
            .xml-attr-name { color: #ff0000; }
            .xml-attr-value { color: #008000; }
            .xml-text { color: #000000; }
            .cdk-overlay-container:has(.mat-dialog-container) .mat-mdc-snack-bar-container {
                top: 80px !important; /* distância do topo do modal */
                bottom: auto !important;
                transform: translateX(-50%);
                left: 50%;
                position: fixed !important;
                z-index: 2000 !important; /* acima do modal, mas abaixo de tooltips */
            }
            .sigeo-tabela-saida th,
            .sigeo-tabela-saida td {
                padding: 8px 14px !important;
                white-space: nowrap !important;
                font-size: 13px !important;
                border-bottom: 1px solid #e0e0e0 !important;
            }
            .sigeo-tabela-saida tr { height: 42px !important; }
            .sigeo-tabela-saida thead th {
                background: #f5f5f5;
                position: sticky;
                top: 0;
                z-index: 2;
            }
            .snackbar {
                position: absolute;
                top: 0;
                left: 50%;
                transform: translateX(-50%);
                z-index: 12000;
            }
        `);

    let BEARER_TOKEN = null;

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — API v4 (instantâneo, sem Apps Script)
    // ==========================================================================

    // Saúde — layout atual conferido na planilha:
    // aba "1- Dados Liquidação", cabeçalho na linha 6.
    // Cruzamento: CNPJ=F, Nº Nota Fiscal=J, Data Emissão NF=L.
    // Badge: Responsável Análise=G, Conferência=H, Nº NP=B, PROAD do Ateste=I.
    // A leitura abaixo usa values:batchGet apenas nas colunas necessárias; as letras
    // correspondem ao layout atual e são usadas diretamente nos ranges da API.
    const SHEETS_SAUDE_SPREADSHEET_ID = '12qnsGsdX3gFIVb_gf6MOCNfsVReDQyq1hTTBtxlgv7c';
    const SHEETS_SAUDE_API_KEY = 'AIzaSyDbkoatR24LTk6ceAZ4t_ASKbwKUUW9_vU';
    // v11.40.34 — leitura robusta sem limite fixo de linhas: traz o cabeçalho,
    // resolve as colunas pelo nome e deixa a faixa aberta até a última linha usada.
    // Isso desacopla os badges da posição física das colunas na planilha.
    const SHEETS_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_SAUDE_SPREADSHEET_ID}/values/${encodeURIComponent("'1- Dados Liquidação'!B3:L")}`
        + `?majorDimension=ROWS&key=${SHEETS_SAUDE_API_KEY}`;

    // Cadastro de Saúde: CNPJ (C), PROAD Principal (F) e Situação de Vigência (I).
    // A consulta é independente da aba de liquidação/badge; quando houver histórico,
    // o registro Vigente é preferido e nunca se escolhe PROAD ambíguo.
    const SHEETS_CADASTRO_SAUDE_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_SAUDE_SPREADSHEET_ID}/values:batchGet`
        + `?ranges=${encodeURIComponent("'0- Cadastro Credenciados'!C4:C")}`
        + `&ranges=${encodeURIComponent("'0- Cadastro Credenciados'!F4:F")}`
        + `&ranges=${encodeURIComponent("'0- Cadastro Credenciados'!I4:I")}`
        + `&majorDimension=ROWS&key=${SHEETS_SAUDE_API_KEY}`;

    /**
     * Constrói um índice (Map) chaveado por "cnpj|numeroNF|dataEmissao" a partir do array
     * de linhas da planilha. Usado por saúde, manutenção e serviços para que o cruzamento
     * de cada nota da tela seja O(1) (busca direta no Map) em vez de O(n) (.filter() na
     * planilha inteira para cada nota). O índice é reconstruído UMA vez por download/poll
     * da planilha — não a cada nota consultada.
     */
    function construirIndicePlanilha(dados) {
        const indice = new Map();
        for (const linha of dados) {
            const chave = `${linha.cnpj}|${linha.numeroNF}|${linha.dataEmissao}`;
            const existentes = indice.get(chave);
            if (existentes) {
                existentes.push(linha);
            } else {
                indice.set(chave, [linha]);
            }
        }
        return indice;
    }


    // Resolve colunas da API pelo TEXTO DO CABEÇALHO, não pela posição fixa.
    // Assim, mover Nº NP, Data de Emissão Contábil ou qualquer outra coluna na
    // aba Dados não quebra badges nem o cruzamento CNPJ+NF+Data.
    function _normalizarCabecalhoSheets(valor) {
        return String(valor ?? '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLocaleLowerCase('pt-BR')
            .replace(/[º°\.]/g, '')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim().replace(/\s+/g, ' ');
    }

    function _indiceCabecalhoSheets(cabecalho, aliases) {
        const norm = (cabecalho || []).map(_normalizarCabecalhoSheets);
        for (const alias of aliases) {
            const alvo = _normalizarCabecalhoSheets(alias);
            const idx = norm.findIndex(v => v === alvo);
            if (idx >= 0) return idx;
        }
        return -1;
    }

    function _mapearTabelaSheetsPorCabecalho(data, aliasesPorCampo) {
        const rows = data?.values || [];
        if (!rows.length) return { indices: {}, dados: [] };

        // Procura nas primeiras linhas uma linha que contenha os campos-chave.
        let idxCab = -1;
        let indices = {};
        const limite = Math.min(rows.length, 8);
        for (let r = 0; r < limite; r++) {
            const tentativa = {};
            for (const [campo, aliases] of Object.entries(aliasesPorCampo)) {
                tentativa[campo] = _indiceCabecalhoSheets(rows[r], aliases);
            }
            if (tentativa.cnpj >= 0 && tentativa.numeroNF >= 0 && tentativa.dataEmissao >= 0) {
                idxCab = r;
                indices = tentativa;
                break;
            }
        }
        if (idxCab < 0) {
            console.warn('[SIGEO×Sheets] Cabeçalho não reconhecido após reorganização das colunas.', rows.slice(0, limite));
            return { indices: {}, dados: [] };
        }
        return { indices, dados: rows.slice(idxCab + 1) };
    }

    const _ALIASES_SHEETS_COMUNS = {
        respAnalise: ['Responsável pela Análise'],
        respConferencia: ['Responsável pela Conferência'],
        numeroNP: ['N.º NP / RP', 'Nº NP / RP', 'Nº NP'],
        proadAteste: ['PROAD do Ateste (SP)', 'PROAD do Ateste'],
        cnpj: ['n.º CNPJ/CPF', 'Nº CNPJ/CPF', 'CNPJ'],
        numeroNF: ['Nº Nota Fiscal / Fatura', 'Nº Nota Fiscal', 'Nº Nota Fiscal / Recibo'],
        dataEmissao: ['Data Emissão NF', 'Data Emissão DF']
    };

    function _montarDadosSheetsPorCabecalho(data, aliasesExtras = {}) {
        const aliases = { ..._ALIASES_SHEETS_COMUNS, ...aliasesExtras };
        const { indices, dados } = _mapearTabelaSheetsPorCabecalho(data, aliases);
        if (!dados.length) return [];
        const valor = (cols, campo) => indices[campo] >= 0 ? String(cols[indices[campo]] ?? '').trim() : '';
        return dados.map(cols => ({
            respAnalise:     valor(cols, 'respAnalise'),
            respConferencia: valor(cols, 'respConferencia'),
            numeroNP:        valor(cols, 'numeroNP'),
            proadAteste:     valor(cols, 'proadAteste'),
            cnpj:            normalizarCNPJLocal(valor(cols, 'cnpj')),
            numeroNF:        valor(cols, 'numeroNF'),
            dataEmissao:     normalizarDataLocal(valor(cols, 'dataEmissao')),
        })).filter(r => r.cnpj && r.numeroNF && r.dataEmissao);
    }

    // ─── Leitura enxuta de colunas via values:batchGet ────────────────────────
    // Cada valueRange corresponde a UMA coluna solicitada na URL. Todas começam
    // na mesma linha, portanto o índice interno preserva o alinhamento entre elas.
    // O Sheets omite apenas linhas vazias no FINAL de cada coluna; por isso usamos
    // o maior comprimento e tratamos posições ausentes como string vazia.
    function _colunasBatchGetSheets(data) {
        const colunas = (data?.valueRanges || []).map(vr =>
            (vr?.values || []).map(linha => String(linha?.[0] ?? '').trim())
        );
        const qtd = colunas.length ? Math.max(...colunas.map(c => c.length)) : 0;
        const valor = (indiceColuna, indiceLinha) => String(colunas[indiceColuna]?.[indiceLinha] ?? '').trim();
        return { colunas, qtd, valor };
    }

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — MANUTENÇÃO PREDIAL
    // Planilha: 3 - Manutenção Predial 2027 | Aba: Dados | cabeçalho linha 7.


    // A API busca somente as colunas necessárias ao cruzamento e ao badge.
    // ==========================================================================

    const SHEETS_MANUTENCAO_SPREADSHEET_ID = '1rdyW5qDfgR5TkutWo8-sC7LDvqUgWqLCj_f4BW0x6NU';
    const SHEETS_MANUTENCAO_API_KEY = 'AIzaSyBzja8CFG-883VyZXVpwRovQSc2UhYe-MY';
    // v11.40.34 — faixa contínua incluindo a linha de cabeçalho e sem limite fixo de linhas.
    const SHEETS_MANUTENCAO_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_MANUTENCAO_SPREADSHEET_ID}/values/${encodeURIComponent("'Dados'!B7:M")}`
        + `?majorDimension=ROWS&key=${SHEETS_MANUTENCAO_API_KEY}`;
    const SHEETS_CADASTRO_MANUTENCAO_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_MANUTENCAO_SPREADSHEET_ID}/values:batchGet`
        + `?ranges=${encodeURIComponent("'Cadastro'!A2:A")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!E2:E")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!G2:G")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!L2:L")}`
        + `&majorDimension=ROWS&key=${SHEETS_MANUTENCAO_API_KEY}`;

    const _sheetsCacheManutencao = {};
    let _dadosPlanilhaManutencao = null;
    let _indicePlanilhaManutencao = null;
    let _carregandoPlanilhaManutencao = false;
    let _callbacksPendentesManutencao = [];
    window._debugManutencao = () => _dadosPlanilhaManutencao;

    let _hashPlanilhaManutencao = null;
    let _pollingCarregandoManutencao = false;

    function montarDadosManutencaoAPartirDaAPI(data) {
        // v11.40.33: resolve Responsável/NP/PROAD/CNPJ/NF/Data pelo TEXTO do cabeçalho.
        // Se a estrutura voltar a ser batchGet por algum motivo, mantém compatibilidade defensiva.
        if (Array.isArray(data?.valueRanges)) {
            const { qtd, valor } = _colunasBatchGetSheets(data);
            const dados = [];
            for (let i = 0; i < qtd; i++) {
                const r = { respAnalise: valor(0,i), respConferencia: valor(1,i), numeroNP: valor(2,i), proadAteste: valor(3,i), cnpj: normalizarCNPJLocal(valor(4,i)), numeroNF: valor(5,i), dataEmissao: normalizarDataLocal(valor(6,i)) };
                if (r.cnpj && r.numeroNF && r.dataEmissao) dados.push(r);
            }
            return dados;
        }
        return _montarDadosSheetsPorCabecalho(data);
    }

    async function baixarPlanilhaManutencaoDaAPI({ silencioso = false } = {}) {
        if (!silencioso) logDebug('[SIGEO×Sheets-Man] Carregando planilha de manutenção predial via API...');
        // fetch() nativo em vez de GM_xmlhttpRequest: evita o bug confirmado de serialização
        // do GM_xmlhttpRequest no Tampermonkey em Manifest V3 (todas as chamadas concorrentes
        // ficam em fila, uma de cada vez). A URL é pública (só API key, sem OAuth) e o Sheets
        // API v4 libera CORS pra esse tipo de chamada.
        const res = await fetch(SHEETS_MANUTENCAO_API_URL, { method: 'GET', headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error(`[SIGEO×Sheets-Man] HTTP ${res.status} ao buscar planilha de manutenção`);
        const data = await res.json();
        return montarDadosManutencaoAPartirDaAPI(data);
    }

    function carregarPlanilhaManutencao() {
        return new Promise((resolve) => {
            // Leitura instantânea: se já existe cache carregado, não espera o polling.
            if (_dadosPlanilhaManutencao !== null) { resolve(_dadosPlanilhaManutencao); return; }
            if (_carregandoPlanilhaManutencao) { _callbacksPendentesManutencao.push(resolve); return; }

            _carregandoPlanilhaManutencao = true;
            baixarPlanilhaManutencaoDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilhaManutencao = dados;
                    _indicePlanilhaManutencao = construirIndicePlanilha(dados);
                    _hashPlanilhaManutencao = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets-Man] ${_dadosPlanilhaManutencao.length} registros de manutenção carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets-Man] Erro na API/parse da manutenção:', e);
                    _dadosPlanilhaManutencao = [];
                    _indicePlanilhaManutencao = new Map();
                    _hashPlanilhaManutencao = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilhaManutencao = false;
                    resolve(_dadosPlanilhaManutencao);
                    _callbacksPendentesManutencao.forEach(cb => cb(_dadosPlanilhaManutencao));
                    _callbacksPendentesManutencao = [];
                });
        });
    }

    function limparCacheManutencaoEReinjetar() {
        Object.keys(_sheetsCacheManutencao).forEach(k => delete _sheetsCacheManutencao[k]);
        document.querySelectorAll('[data-id="sigeo-badge-manutencao"]').forEach(badge => badge.remove());
        const filtroExistente = document.querySelector('#sigeo-filtro-responsavel');
        if (filtroExistente) filtroExistente.remove();
        const proc = window._sigeoProcessamento;
        if (proc && typeof proc.injetarBadgesManutencao === 'function') {
            return proc.injetarBadgesManutencao();
        }
        return Promise.resolve();
    }
    // Polling individual de manutenção removido — agora roda dentro do polling unificado
    // (ver iniciarPollingSheetsUnificado, logo após o módulo de saúde).

    async function consultarResponsaveisManutencaoEmLote(chaves) {
        await carregarPlanilhaManutencao();
        const indice = _indicePlanilhaManutencao || new Map();
        chaves.forEach(c => {
            if (_sheetsCacheManutencao[c.chaveCache] !== undefined) return;
            const linhas = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];
            if (linhas.length > 1) {
                _sheetsCacheManutencao[c.chaveCache] = {
                    duplicado: true,
                    responsavelAnalise: linhas.map(l => l.respAnalise).filter(Boolean).join(', ')
                };
            } else if (linhas.length === 1) {
                const linha = linhas[0];
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/NP(\d+)/i);
                const npAbrev = npMatch ? `NP${parseInt(npMatch[1], 10)}` : null;
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);
                _sheetsCacheManutencao[c.chaveCache] = {
                    responsavelAnalise:            linha.respAnalise || null,
                    responsavelConferencia:         linha.respConferencia || null,
                    responsavelAnaliseResumido:     (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido: (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCacheManutencao[c.chaveCache] = null;
            }
        });
    }

    // FIM MÓDULO MANUTENÇÃO PREDIAL
    // ==========================================================================

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — SERVIÇOS (DEMAIS DOCUMENTOS, NÃO SAÚDE/MANUTENÇÃO/ALUGUEL)
    // Planilha: 4 - Serviços 2027 | Aba: Dados | cabeçalho linha 7.


    // A API busca somente as colunas necessárias ao cruzamento e ao badge.
    // Critério de identificação da linha no SIGEO: registroEServico (já existente — tudo que NÃO é
    // Credenciado Saúde PJ, Manutenção Predial nem Aluguel).
    // ==========================================================================

    const SHEETS_SERVICOS_SPREADSHEET_ID = '1A9GLat4Gj77UZcdtTYmVp9q3aWfdu1XxADvZ3TPTWMw';
    const SHEETS_SERVICOS_API_KEY = 'AIzaSyByDD83eeY1emQoGKdmuM5iWGfqf5b_rBs';
    // v11.40.34 — faixa contínua incluindo a linha de cabeçalho e sem limite fixo de linhas.
    const SHEETS_SERVICOS_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_SERVICOS_SPREADSHEET_ID}/values/${encodeURIComponent("'Dados'!B4:N")}`
        + `?majorDimension=ROWS&key=${SHEETS_SERVICOS_API_KEY}`;
    const SHEETS_CADASTRO_SERVICOS_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_SERVICOS_SPREADSHEET_ID}/values:batchGet`
        + `?ranges=${encodeURIComponent("'Cadastro'!A2:A")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!E2:E")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!G2:G")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!L2:L")}`
        + `&majorDimension=ROWS&key=${SHEETS_SERVICOS_API_KEY}`;

    const _sheetsCacheServicos = {};
    let _dadosPlanilhaServicos = null;
    let _indicePlanilhaServicos = null;
    let _carregandoPlanilhaServicos = false;
    let _callbacksPendentesServicos = [];
    window._debugServicos = () => _dadosPlanilhaServicos;

    let _hashPlanilhaServicos = null;

    function montarDadosServicosAPartirDaAPI(data) {
        if (Array.isArray(data?.valueRanges)) {
            const { qtd, valor } = _colunasBatchGetSheets(data);
            const dados = [];
            for (let i = 0; i < qtd; i++) {
                const r = { respAnalise: valor(0,i), respConferencia: valor(1,i), numeroNP: valor(2,i), proadAteste: valor(3,i), cnpj: normalizarCNPJLocal(valor(4,i)), numeroNF: valor(5,i), dataEmissao: normalizarDataLocal(valor(6,i)) };
                if (r.cnpj && r.numeroNF && r.dataEmissao) dados.push(r);
            }
            return dados;
        }
        return _montarDadosSheetsPorCabecalho(data);
    }

    async function baixarPlanilhaServicosDaAPI({ silencioso = false, signal = null } = {}) {
        if (!silencioso) logDebug('[SIGEO×Sheets-Serv] Carregando planilha de serviços via API...');
        // fetch() nativo em vez de GM_xmlhttpRequest: essa URL é pública (autenticação só por
        // API key na query string, sem OAuth) e o Sheets API v4 já libera CORS pra chamadas
        // assim — então não precisamos do bypass cross-origin do Tampermonkey aqui. Isso evita
        // que essa requisição entre na fila de mensagens GM_xmlhttpRequest↔background script,
        // que pode represar quando há várias chamadas concorrentes (saúde, manutenção, XML, PDF).
        const res = await fetch(SHEETS_SERVICOS_API_URL, { method: 'GET', headers: { 'Accept': 'application/json' }, signal });
        if (!res.ok) throw new Error(`[SIGEO×Sheets-Serv] HTTP ${res.status} ao buscar planilha de serviços`);
        const data = await res.json();
        return montarDadosServicosAPartirDaAPI(data);
    }

    function carregarPlanilhaServicos() {
        return new Promise((resolve) => {
            // Leitura instantânea: se já existe cache carregado, não espera o polling.
            if (_dadosPlanilhaServicos !== null) { resolve(_dadosPlanilhaServicos); return; }
            if (_carregandoPlanilhaServicos) { _callbacksPendentesServicos.push(resolve); return; }

            _carregandoPlanilhaServicos = true;
            baixarPlanilhaServicosDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilhaServicos = dados;
                    _indicePlanilhaServicos = construirIndicePlanilha(dados);
                    _hashPlanilhaServicos = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets-Serv] ${_dadosPlanilhaServicos.length} registros de serviços carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets-Serv] Erro na API/parse de serviços:', e);
                    _dadosPlanilhaServicos = [];
                    _indicePlanilhaServicos = new Map();
                    _hashPlanilhaServicos = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilhaServicos = false;
                    resolve(_dadosPlanilhaServicos);
                    _callbacksPendentesServicos.forEach(cb => cb(_dadosPlanilhaServicos));
                    _callbacksPendentesServicos = [];
                });
        });
    }

    async function consultarResponsaveisServicosEmLote(chaves) {
        await carregarPlanilhaServicos();
        const indice = _indicePlanilhaServicos || new Map();
        chaves.forEach(c => {
            if (_sheetsCacheServicos[c.chaveCache] !== undefined) return;

            const correspondencias = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];

            if (correspondencias.length > 1) {
                _sheetsCacheServicos[c.chaveCache] = { duplicado: true, responsavelAnalise: correspondencias[0].respAnalise };
            } else if (correspondencias.length === 1) {
                const linha = correspondencias[0];
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/NP(\d+)/i);
                const npAbrev = npMatch ? `NP${parseInt(npMatch[1], 10)}` : null;
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);

                _sheetsCacheServicos[c.chaveCache] = {
                    responsavelAnalise:              linha.respAnalise || null,
                    responsavelConferencia:          linha.respConferencia || null,
                    responsavelAnaliseResumido:      (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido:  (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCacheServicos[c.chaveCache] = null;
            }
        });
    }

    // Badge específico para Serviços — mesmo visual e mesmas cores de saúde/manutenção (padrão único)
    function exibirBadgeServicos(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-servicos';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (!responsaveis) {
            badge.remove();
            return;
        } else if (responsaveis.duplicado) {
            badge.title = `Atenção: esta nota de serviços está registrada em duplicidade na planilha!\nResponsáveis encontrados: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `NP: ${responsaveis.numeroNP}`                        : '',
                responsaveis.npTextoAlerta          ? `Situação NP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Ateste: ${responsaveis.proadAteste}`           : '',
            ].filter(Boolean).join('\n');

            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                // 🟢 Verde — tem NP, está liquidado (mesmo padrão dos outros módulos)
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                // 🔵 Azul — tem responsável mas sem NP ainda (mesmo padrão dos outros módulos)
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

        celulaRazaoSocial.appendChild(badge);
    }

    // FIM MÓDULO SERVIÇOS
    // ==========================================================================

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — MERCADORIA (ÁGUA, CORREIOS, ENERGIA, MERCADORIA E TELEFONIA)
    // Planilha: 1 - Água, Correios, Energia, Mercadoria e Telefonia 2027 | Aba: Dados


    // A API busca somente as colunas necessárias ao cruzamento e ao badge.
    // Critério de identificação da linha no SIGEO: mesmo universo de registroEServico —
    // quem decide é a PLANILHA: a nota que estiver na planilha de mercadoria ganha este
    // badge; a que estiver na de serviços ganha o badge de serviços. Não há conflito
    // porque cada nota só existe em uma das duas planilhas.
    // ==========================================================================

    const SHEETS_MERCADORIA_SPREADSHEET_ID = '1nIuZX3Dxf_OBAF_XGztiX0bs04dg6r9zbMJlSGlkZqM';
    const SHEETS_MERCADORIA_API_KEY = 'AIzaSyANzDQDubMazEPPPswPPYRjppYTOzjV_II';
    // v11.40.34 — faixa contínua incluindo a linha de cabeçalho e sem limite fixo de linhas.
    const SHEETS_MERCADORIA_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_MERCADORIA_SPREADSHEET_ID}/values/${encodeURIComponent("'Dados'!B4:M")}`
        + `?majorDimension=ROWS&key=${SHEETS_MERCADORIA_API_KEY}`;
    const SHEETS_CADASTRO_MERCADORIA_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_MERCADORIA_SPREADSHEET_ID}/values:batchGet`
        + `?ranges=${encodeURIComponent("'Cadastro'!A2:A")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!E2:E")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!G2:G")}`
        + `&ranges=${encodeURIComponent("'Cadastro'!L2:L")}`
        + `&majorDimension=ROWS&key=${SHEETS_MERCADORIA_API_KEY}`;

    const _sheetsCacheMercadoria = {};
    let _dadosPlanilhaMercadoria = null;
    let _indicePlanilhaMercadoria = null;
    let _carregandoPlanilhaMercadoria = false;
    let _callbacksPendentesMercadoria = [];
    window._debugMercadoria = () => _dadosPlanilhaMercadoria;

    let _hashPlanilhaMercadoria = null;

    function montarDadosMercadoriaAPartirDaAPI(data) {
        if (Array.isArray(data?.valueRanges)) {
            const { qtd, valor } = _colunasBatchGetSheets(data);
            const dados = [];
            for (let i = 0; i < qtd; i++) {
                const r = { respAnalise: valor(0,i), respConferencia: valor(1,i), numeroNP: valor(2,i), proadAteste: valor(3,i), cnpj: normalizarCNPJLocal(valor(4,i)), numeroNF: valor(5,i), dataEmissao: normalizarDataLocal(valor(6,i)) };
                if (r.cnpj && r.numeroNF && r.dataEmissao) dados.push(r);
            }
            return dados;
        }
        return _montarDadosSheetsPorCabecalho(data);
    }

    const SHEETS_IPTU_API_URL = SHEETS_MERCADORIA_API_URL.replace(SHEETS_MERCADORIA_SPREADSHEET_ID,'1jf7qFADYDJwopk9L9linnHQ8zgyHtLuEn8ESSoJLCdc');
    // IPTU só participa da consulta de registros. Nunca seleciona destino de colagem.
    async function baixarPlanilhaMercadoriaDaAPI({ silencioso = false, signal = null } = {}) {
        const obter = async (url, origem) => {
            const r = await fetch(url,{headers:{Accept:'application/json'},signal});
            if (!r.ok) throw Error(origem + ' HTTP ' + r.status);
            return montarDadosMercadoriaAPartirDaAPI(await r.json()).map(row=>({...row,origemSLDC:origem}));
        };
        const ambas = await Promise.allSettled([obter(SHEETS_MERCADORIA_API_URL,'Mercadoria'),obter(SHEETS_IPTU_API_URL,'IPTU')]);
        for (const r of ambas) if (r.status==='rejected') console.warn('[SLDC] Consulta indisponível',r.reason.message);
        if(ambas.every(r=>r.status==='rejected')) throw Error('Consultas de Água e IPTU indisponíveis');
        return ambas.flatMap(r=>r.status==='fulfilled'? r.value:[]);
    }









    function carregarPlanilhaMercadoria() {
        return new Promise((resolve) => {
            // Leitura instantânea: se já existe cache carregado, não espera o polling.
            if (_dadosPlanilhaMercadoria !== null) { resolve(_dadosPlanilhaMercadoria); return; }
            if (_carregandoPlanilhaMercadoria) { _callbacksPendentesMercadoria.push(resolve); return; }

            _carregandoPlanilhaMercadoria = true;
            baixarPlanilhaMercadoriaDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilhaMercadoria = dados;
                    _indicePlanilhaMercadoria = construirIndicePlanilha(dados);
                    _hashPlanilhaMercadoria = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets-Merc] ${_dadosPlanilhaMercadoria.length} registros de mercadoria carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets-Merc] Erro na API/parse de mercadoria:', e);
                    _dadosPlanilhaMercadoria = [];
                    _indicePlanilhaMercadoria = new Map();
                    _hashPlanilhaMercadoria = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilhaMercadoria = false;
                    resolve(_dadosPlanilhaMercadoria);
                    _callbacksPendentesMercadoria.forEach(cb => cb(_dadosPlanilhaMercadoria));
                    _callbacksPendentesMercadoria = [];
                });
        });
    }

    async function consultarResponsaveisMercadoriaEmLote(chaves) {
        await carregarPlanilhaMercadoria();
        const indice = _indicePlanilhaMercadoria || new Map();
        chaves.forEach(c => {
            if (_sheetsCacheMercadoria[c.chaveCache] !== undefined) return;

            const correspondencias = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];

            if (correspondencias.length > 1) {
                _sheetsCacheMercadoria[c.chaveCache] = { duplicado: true, origemSLDC: [...new Set(correspondencias.map(x=>x.origemSLDC))].join(" / "), responsavelAnalise: correspondencias.map(l => l.respAnalise).filter(Boolean).join(', ') };
            } else if (correspondencias.length === 1) {
                const linha = correspondencias[0];
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/(NP|RP|RB)(\d+)/i);
                const npAbrev = npMatch ? `${npMatch[1].toUpperCase()}${parseInt(npMatch[2], 10)}` : null;
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);

                _sheetsCacheMercadoria[c.chaveCache] = {
                    origemSLDC: linha.origemSLDC, responsavelAnalise:              linha.respAnalise || null,
                    responsavelConferencia:          linha.respConferencia || null,
                    responsavelAnaliseResumido:      (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido:  (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCacheMercadoria[c.chaveCache] = null;
            }
        });
    }

    // Badge específico para Mercadoria — mesmo visual e mesmas cores dos demais módulos (padrão único)
    function exibirBadgeMercadoria(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-mercadoria';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (!responsaveis) {
            badge.remove();
            return;
        } else if (responsaveis.duplicado) {
            badge.title = `Atenção: há mais de um registro para esta chave!\nResponsáveis encontrados: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `NP/RP: ${responsaveis.numeroNP}`                     : '',
                responsaveis.npTextoAlerta          ? `Situação NP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Ateste: ${responsaveis.proadAteste}`           : '',
            ].filter(Boolean).join('\n');

            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                // 🟢 Verde — tem NP/RP, está liquidado (mesmo padrão dos outros módulos)
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                // 🔵 Azul — tem responsável mas sem NP/RP ainda (mesmo padrão dos outros módulos)
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

    if(responsaveis?.origemSLDC?.includes('IPTU')) badge.prepend(responsaveis.origemSLDC+' · ');
        celulaRazaoSocial.appendChild(badge);
    }

    // FIM MÓDULO MERCADORIA
    // ==========================================================================

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — UNIMED
    // Planilha: 6 - Liquidação Unimed 2027 | Aba: "2- Dados Liquidação"


    // Badge: Resp. Análise (col C=1), Resp. Conferência (col D=2), Nº NP (col G=5),
    //        PROAD Solicitação de Providência (col I=7)
    // Só recebe badge a linha cujo fornecedor é a Unimed (raiz de CNPJ 16513178),
    // então não há conflito com o badge de serviços.
    // ==========================================================================

    const SHEETS_UNIMED_API_URL = 'https://sheets.googleapis.com/v4/spreadsheets/1hertPEpmqNs3mEFYF2fbHYofmEUx7LujjBGEv3l1EUM/values/2-%20Dados%20Liquida%C3%A7%C3%A3o!B9:O?key=AIzaSyA674qMdVJGBqtlQCxO4N0pmT86_IMEqCc';

    const _sheetsCacheUnimed = {};
    let _dadosPlanilhaUnimed = null;
    let _indicePlanilhaUnimed = null;
    let _carregandoPlanilhaUnimed = false;
    let _callbacksPendentesUnimed = [];
    window._debugUnimed = () => _dadosPlanilhaUnimed;

    let _hashPlanilhaUnimed = null;

    function montarDadosUnimedAPartirDaAPI(data) {
        const rows = data.values || [];
        // Relativo ao início em coluna B: C=1(respAnalise), D=2(respConferencia),
        // G=5(Nº NP), I=7(PROAD Solicitação), K=9(Nº CNPJ), M=11(Nº Documento),
        // O=13(Data Emissão Documento).
        return rows.map(cols => ({
            respAnalise:        (cols[1]  || '').trim(),
            respConferencia:    (cols[2]  || '').trim(),
            numeroNP:           (cols[5]  || '').trim(),
            proadAteste:        (cols[7]  || '').trim(),
            cnpj:               normalizarCNPJLocal((cols[9]  || '').trim()),
            numeroNF:           (cols[11] || '').trim(),
            dataEmissao:        normalizarDataLocal((cols[13] || '').trim()),
        })).filter(r => r.cnpj && r.numeroNF && r.dataEmissao);
    }

    async function baixarPlanilhaUnimedDaAPI({ silencioso = false, signal = null } = {}) {
        if (!silencioso) logDebug('[SIGEO×Sheets-Unimed] Carregando planilha da Unimed via API...');
        const opts = { method: 'GET', headers: { 'Accept': 'application/json' } };
        if (signal) opts.signal = signal;
        const res = await fetch(SHEETS_UNIMED_API_URL, opts);
        if (!res.ok) throw new Error(`[SIGEO×Sheets-Unimed] HTTP ${res.status} ao buscar planilha da Unimed`);
        const data = await res.json();
        return montarDadosUnimedAPartirDaAPI(data);
    }

    function carregarPlanilhaUnimed() {
        return new Promise((resolve) => {
            if (_dadosPlanilhaUnimed !== null) { resolve(_dadosPlanilhaUnimed); return; }
            if (_carregandoPlanilhaUnimed) { _callbacksPendentesUnimed.push(resolve); return; }

            _carregandoPlanilhaUnimed = true;
            baixarPlanilhaUnimedDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilhaUnimed = dados;
                    _indicePlanilhaUnimed = construirIndicePlanilha(dados);
                    _hashPlanilhaUnimed = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets-Unimed] ${_dadosPlanilhaUnimed.length} registros da Unimed carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets-Unimed] Erro na API/parse da Unimed:', e);
                    _dadosPlanilhaUnimed = [];
                    _indicePlanilhaUnimed = new Map();
                    _hashPlanilhaUnimed = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilhaUnimed = false;
                    resolve(_dadosPlanilhaUnimed);
                    _callbacksPendentesUnimed.forEach(cb => cb(_dadosPlanilhaUnimed));
                    _callbacksPendentesUnimed = [];
                });
        });
    }

    async function consultarResponsaveisUnimedEmLote(chaves) {
        await carregarPlanilhaUnimed();
        const indice = _indicePlanilhaUnimed || new Map();
        chaves.forEach(c => {
            if (_sheetsCacheUnimed[c.chaveCache] !== undefined) return;

            const correspondencias = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];

            if (correspondencias.length > 1) {
                _sheetsCacheUnimed[c.chaveCache] = { duplicado: true, responsavelAnalise: correspondencias.map(l => l.respAnalise).filter(Boolean).join(', ') };
            } else if (correspondencias.length === 1) {
                const linha = correspondencias[0];
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/(NP|RP)(\d+)/i);
                const npAbrev = npMatch ? `${npMatch[1].toUpperCase()}${parseInt(npMatch[2], 10)}` : null;
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);

                _sheetsCacheUnimed[c.chaveCache] = {
                    responsavelAnalise:              linha.respAnalise || null,
                    responsavelConferencia:          linha.respConferencia || null,
                    responsavelAnaliseResumido:      (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido:  (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCacheUnimed[c.chaveCache] = null;
            }
        });
    }

    // Badge da Unimed — mesmo visual e mesmas cores dos demais módulos (padrão único)
    function exibirBadgeUnimed(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-unimed';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        if (!responsaveis) return;

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (responsaveis.duplicado) {
            badge.title = `Atenção: este documento da Unimed está registrado em duplicidade na planilha!\nResponsáveis encontrados: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `NP: ${responsaveis.numeroNP}`                        : '',
                responsaveis.npTextoAlerta          ? `Situação NP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Solicitação: ${responsaveis.proadAteste}`      : '',
            ].filter(Boolean).join('\n');

            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

        celulaRazaoSocial.appendChild(badge);
    }

    // FIM MÓDULO UNIMED
    // ==========================================================================

    // ==========================================================================
    // MÓDULO GOOGLE SHEETS — AUTÔNOMOS (RPA)
    // Planilha: 5 - Liquidação Instrutoria_autônomo 2027 | Aba: 1- Dados Liquidação
    // Cabeçalho efetivo na linha 9; dados a partir da 10.
    // Layout atual conferido: CPF=F, Nº RPA=N, Data Emissão Documento Fiscal=P.
    // A API busca somente Responsáveis/RP/PROAD/CPF/RPA/Data nas colunas atuais.
    // Critério de identificação da linha no SIGEO: registro.tipo === 'RPA'.
    // ==========================================================================

    const SHEETS_AUTONOMOS_SPREADSHEET_ID = '108iMWdgVMHhCZP7BEkcI_UtmFDN885H5vUoWSaTYiTI';
    const SHEETS_AUTONOMOS_API_KEY = 'AIzaSyBexhgT8nNc6OUIXDTyUJDZBvQQGoLYnbk';
    // API enxuta: somente C/D/G/I/L/N/P. Centro de custos NÃO vem do Sheets:
    // continua sendo calculado pelo robô a partir dos atestes do SIGEO.
    const SHEETS_AUTONOMOS_API_URL =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_AUTONOMOS_SPREADSHEET_ID}/values:batchGet`
        + `?ranges=${encodeURIComponent("'1- Dados Liquidação'!C10:C")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!D10:D")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!G10:G")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!I10:I")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!L10:L")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!N10:N")}`
        + `&ranges=${encodeURIComponent("'1- Dados Liquidação'!P10:P")}`
        + `&majorDimension=ROWS&key=${SHEETS_AUTONOMOS_API_KEY}`;

    const _sheetsCacheAutonomosResp = {};
    let _dadosPlanilhaAutonomos = null;
    let _indicePlanilhaAutonomos = null;
    let _carregandoPlanilhaAutonomos = false;
    let _callbacksPendentesAutonomos = [];
    window._debugAutonomosSheets = () => _dadosPlanilhaAutonomos;

    let _hashPlanilhaAutonomos = null;

    // CPF pode vir do Sheets como número (perde zeros à esquerda) ou notação científica —
    // mesmo tratamento do normalizarCNPJLocal, mas com 11 dígitos.
    function normalizarCPFLocal(val) {
        if (val === null || val === undefined) return '';
        let s = String(val).trim();
        if (!s) return '';
        if (/e\+?\d+$/i.test(s)) {
            const n = Number(s.replace(',', '.'));
            if (Number.isFinite(n)) {
                s = Math.trunc(n).toLocaleString('fullwide', { useGrouping: false });
            }
        }
        s = s.replace(/\.0+$/, '').replace(/\D/g, '');
        if (!s) return '';
        if (s.length > 11) s = s.slice(0, 11);
        return s.padStart(11, '0');
    }

    // Nº RPA: "08000826RA000262" — normaliza para maiúsculas e só alfanuméricos,
    // pra tolerar espaços/traços digitados na planilha.
    function normalizarRPALocal(val) {
        if (val === null || val === undefined) return '';
        return String(val).toUpperCase().replace(/[^A-Z0-9]/g, '');
    }

    function montarDadosAutonomosAPartirDaAPI(data) {
        const { qtd, valor } = _colunasBatchGetSheets(data);
        const dados = [];
        for (let i = 0; i < qtd; i++) {
            const r = {
                respAnalise:     valor(0, i), // C
                respConferencia: valor(1, i), // D
                numeroNP:        valor(2, i), // G — Nº RP
                proadAteste:     valor(3, i), // I — PROAD Solicitação
                cnpj:            normalizarCPFLocal(valor(4, i)), // L — CPF
                numeroNF:        normalizarRPALocal(valor(5, i)), // N — Nº RPA
                dataEmissao:     normalizarDataLocal(valor(6, i)), // P
            };
            if (r.cnpj && r.numeroNF && r.dataEmissao) dados.push(r);
        }
        return dados;
    }

    async function baixarPlanilhaAutonomosDaAPI({ silencioso = false, signal = null } = {}) {
        if (!silencioso) logDebug('[SIGEO×Sheets-Aut] Carregando planilha de autônomos via API...');
        const opts = { method: 'GET', headers: { 'Accept': 'application/json' } };
        if (signal) opts.signal = signal;
        const res = await fetch(SHEETS_AUTONOMOS_API_URL, opts);
        if (!res.ok) throw new Error(`[SIGEO×Sheets-Aut] HTTP ${res.status} ao buscar planilha de autônomos`);
        const data = await res.json();
        return montarDadosAutonomosAPartirDaAPI(data);
    }

    function carregarPlanilhaAutonomos() {
        return new Promise((resolve) => {
            if (_dadosPlanilhaAutonomos !== null) { resolve(_dadosPlanilhaAutonomos); return; }
            if (_carregandoPlanilhaAutonomos) { _callbacksPendentesAutonomos.push(resolve); return; }

            _carregandoPlanilhaAutonomos = true;
            baixarPlanilhaAutonomosDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilhaAutonomos = dados;
                    _indicePlanilhaAutonomos = construirIndicePlanilha(dados);
                    _hashPlanilhaAutonomos = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets-Aut] ${_dadosPlanilhaAutonomos.length} registros de autônomos carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets-Aut] Erro na API/parse de autônomos:', e);
                    _dadosPlanilhaAutonomos = [];
                    _indicePlanilhaAutonomos = new Map();
                    _hashPlanilhaAutonomos = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilhaAutonomos = false;
                    resolve(_dadosPlanilhaAutonomos);
                    _callbacksPendentesAutonomos.forEach(cb => cb(_dadosPlanilhaAutonomos));
                    _callbacksPendentesAutonomos = [];
                });
        });
    }

    async function consultarResponsaveisAutonomosEmLote(chaves) {
        await carregarPlanilhaAutonomos();
        const indice = _indicePlanilhaAutonomos || new Map();
        chaves.forEach(c => {
            if (_sheetsCacheAutonomosResp[c.chaveCache] !== undefined) return;

            const correspondencias = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];

            if (correspondencias.length > 1) {
                _sheetsCacheAutonomosResp[c.chaveCache] = { duplicado: true, responsavelAnalise: correspondencias.map(l => l.respAnalise).filter(Boolean).join(', ') };
            } else if (correspondencias.length === 1) {
                const linha = correspondencias[0];
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/(NP|RP)(\d+)/i);
                const npAbrev = npMatch ? `${npMatch[1].toUpperCase()}${parseInt(npMatch[2], 10)}` : null;
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);

                _sheetsCacheAutonomosResp[c.chaveCache] = {
                    responsavelAnalise:              linha.respAnalise || null,
                    responsavelConferencia:          linha.respConferencia || null,
                    responsavelAnaliseResumido:      (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido:  (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCacheAutonomosResp[c.chaveCache] = null;
            }
        });
    }

    /**
     * Extrai a chave de cruzamento de um registro RPA do SIGEO:
     * CPF (11 dígitos) + Nº RPA normalizado + data de emissão ISO.
     */
    function extrairChaveRPADoRegistro(registro) {
        if (!registro) return null;

        const cpfRaw       = registro?.fornecedor?.documento || '';
        const numeroRPARaw = registro?.numero                || '';
        const dataEmissaoRaw = registro?.dataEmissao         || '';

        if (!cpfRaw || !numeroRPARaw || !dataEmissaoRaw) {
            console.warn('[SIGEO×Sheets-Aut] Campos insuficientes para RPA. cpf=', cpfRaw, '| rpa=', numeroRPARaw, '| data=', dataEmissaoRaw);
            return null;
        }

        const cnpj     = String(cpfRaw).replace(/\D/g, '').padStart(11, '0');
        const numeroNF = normalizarRPALocal(numeroRPARaw);

        let dataEmissao = '';
        const sData = String(dataEmissaoRaw).trim();
        const mISO  = sData.match(/^(\d{4})-(\d{2})-(\d{2})/);
        const mBR   = sData.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
        if (mISO) {
            dataEmissao = `${mISO[1]}-${mISO[2]}-${mISO[3]}`;
        } else if (mBR) {
            dataEmissao = `${mBR[3]}-${mBR[2]}-${mBR[1]}`;
        } else {
            try {
                const d = new Date(dataEmissaoRaw);
                if (!isNaN(d)) dataEmissao = d.toISOString().split('T')[0];
            } catch (_) {}
        }

        if (!dataEmissao) return null;

        return { cnpj, numeroNF, dataEmissao };
    }

    // Badge específico para Autônomos — mesmo visual e mesmas cores dos demais módulos (padrão único)
    function exibirBadgeAutonomos(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-autonomos';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (!responsaveis) {
            badge.remove();
            return;
        } else if (responsaveis.duplicado) {
            badge.title = `Atenção: este RPA está registrado em duplicidade na planilha!\nResponsáveis encontrados: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `Nº RP: ${responsaveis.numeroNP}`                     : '',
                responsaveis.npTextoAlerta          ? `Situação RP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Solicitação: ${responsaveis.proadAteste}`      : '',
            ].filter(Boolean).join('\n');

            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                // 🟢 Verde — tem RP, está liquidado
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                // 🔵 Azul — tem responsável mas sem RP ainda
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

        celulaRazaoSocial.appendChild(badge);
    }

    /**
     * Polling unificado MERCADORIA + AUTÔNOMOS — UM timer de 5 segundos.
     * Cada planilha está em um projeto próprio do Google Cloud (chaves de API distintas),
     * então as cotas não se misturam entre si nem com os módulos existentes.
     *
     * Por que 5s (e não 2s): a cota do Sheets API é de 300 leituras/min POR PROJETO.
     * Com 15 usuários, 5s ⇒ 12 req/min por usuário ⇒ 180 req/min no projeto (60% da
     * cota), sobrando folga para o gatilho de foco, múltiplas abas abertas e retries.
     * A 2s seriam 450 req/min ⇒ estouro da cota (HTTP 429) e badges parados.
     */
    let _pollingMercAutRodando = false;
    let _reinjetandoBadgesMercAut = false;
    let _reinjecaoPendenteMercAut = { mercadoria: false, autonomos: false, unimed: false };

    async function reinjetarBadgesMercAut({ mercadoria = false, autonomos = false, unimed = false } = {}) {
        if (mercadoria) {
            Object.keys(_sheetsCacheMercadoria).forEach(k => delete _sheetsCacheMercadoria[k]);
            document.querySelectorAll('[data-id="sigeo-badge-mercadoria"]').forEach(badge => badge.remove());
        }
        if (autonomos) {
            Object.keys(_sheetsCacheAutonomosResp).forEach(k => delete _sheetsCacheAutonomosResp[k]);
            document.querySelectorAll('[data-id="sigeo-badge-autonomos"]').forEach(badge => badge.remove());
        }
        if (unimed) {
            Object.keys(_sheetsCacheUnimed).forEach(k => delete _sheetsCacheUnimed[k]);
            document.querySelectorAll('[data-id="sigeo-badge-unimed"]').forEach(badge => badge.remove());
        }
        if (mercadoria || autonomos || unimed) {
            const filtroExistente = document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistente) filtroExistente.remove();
        }

        const proc = window._sigeoProcessamento;
        if (!proc) return;

        if (_reinjetandoBadgesMercAut) {
            if (mercadoria) _reinjecaoPendenteMercAut.mercadoria = true;
            if (autonomos)  _reinjecaoPendenteMercAut.autonomos = true;
            if (unimed)     _reinjecaoPendenteMercAut.unimed = true;
            return;
        }

        _reinjetandoBadgesMercAut = true;
        try {
            let pendMerc = mercadoria;
            let pendAut  = autonomos;
            let pendUni  = unimed;
            do {
                _reinjecaoPendenteMercAut.mercadoria = false;
                _reinjecaoPendenteMercAut.autonomos = false;
                _reinjecaoPendenteMercAut.unimed = false;

                const tarefas = [];
                if (pendMerc && typeof proc.injetarBadgesMercadoria === 'function') {
                    tarefas.push(proc.injetarBadgesMercadoria());
                }
                if (pendAut && typeof proc.injetarBadgesAutonomosSheets === 'function') {
                    tarefas.push(proc.injetarBadgesAutonomosSheets());
                }
                if (pendUni && typeof proc.injetarBadgesUnimed === 'function') {
                    tarefas.push(proc.injetarBadgesUnimed());
                }
                await Promise.all(tarefas);

                pendMerc = _reinjecaoPendenteMercAut.mercadoria;
                pendAut  = _reinjecaoPendenteMercAut.autonomos;
                pendUni  = _reinjecaoPendenteMercAut.unimed;
            } while (pendMerc || pendAut || pendUni);
        } finally {
            _reinjetandoBadgesMercAut = false;
        }
    }

    (function iniciarPollingMercadoriaAutonomos() {
        const INTERVALO_MS = 5000; // ver justificativa da cota no comentário acima

        async function executarCicloMercAut() {
            if (_pollingMercAutRodando) return;
            _pollingMercAutRodando = true;

            try {
                const [resultadoMerc, resultadoAut, resultadoUni] = await Promise.allSettled([
                    baixarPlanilhaMercadoriaDaAPI({ silencioso: true }),
                    baixarPlanilhaAutonomosDaAPI({ silencioso: true }),
                    baixarPlanilhaUnimedDaAPI({ silencioso: true })
                ]);

                let alterouMerc = false;
                let alterouAut = false;
                let alterouUni = false;

                if (resultadoMerc.status === 'fulfilled') {
                    const dadosMerc = resultadoMerc.value;
                    const hashMerc = JSON.stringify(dadosMerc);
                    if (_hashPlanilhaMercadoria !== hashMerc) {
                        _dadosPlanilhaMercadoria = dadosMerc;
                        _indicePlanilhaMercadoria = construirIndicePlanilha(dadosMerc);
                        _hashPlanilhaMercadoria = hashMerc;
                        alterouMerc = true;
                        logDebug(`[SIGEO×Sheets-Merc] ${dadosMerc.length} registros de mercadoria carregados`);
                    }
                } else {
                    console.warn('[SIGEO×Sheets-Merc] Polling mercadoria: erro silencioso, tentará novamente em 5s.', resultadoMerc.reason);
                }

                if (resultadoAut.status === 'fulfilled') {
                    const dadosAut = resultadoAut.value;
                    const hashAut = JSON.stringify(dadosAut);
                    if (_hashPlanilhaAutonomos !== hashAut) {
                        _dadosPlanilhaAutonomos = dadosAut;
                        _indicePlanilhaAutonomos = construirIndicePlanilha(dadosAut);
                        _hashPlanilhaAutonomos = hashAut;
                        alterouAut = true;
                        logDebug(`[SIGEO×Sheets-Aut] ${dadosAut.length} registros de autônomos carregados`);
                    }
                } else {
                    console.warn('[SIGEO×Sheets-Aut] Polling autônomos: erro silencioso, tentará novamente em 5s.', resultadoAut.reason);
                }

                if (resultadoUni.status === 'fulfilled') {
                    const dadosUni = resultadoUni.value;
                    const hashUni = JSON.stringify(dadosUni);
                    if (_hashPlanilhaUnimed !== hashUni) {
                        _dadosPlanilhaUnimed = dadosUni;
                        _indicePlanilhaUnimed = construirIndicePlanilha(dadosUni);
                        _hashPlanilhaUnimed = hashUni;
                        alterouUni = true;
                        logDebug(`[SIGEO×Sheets-Unimed] ${dadosUni.length} registros da Unimed carregados`);
                    }
                } else {
                    console.warn('[SIGEO×Sheets-Unimed] Polling Unimed: erro silencioso, tentará novamente em 5s.', resultadoUni.reason);
                }

                if (alterouMerc || alterouAut || alterouUni) {
                    logDebug(`[SIGEO×Sheets-Merc/Aut/Uni] Dados atualizados — reinjeção. Mercadoria=${alterouMerc}; Autônomos=${alterouAut}; Unimed=${alterouUni}`);
                    await reinjetarBadgesMercAut({ mercadoria: alterouMerc, autonomos: alterouAut, unimed: alterouUni });
                }
            } finally {
                _pollingMercAutRodando = false;
            }
        }

        // Gatilho de foco de janela — mesma lógica do polling saúde+manutenção.
        window.addEventListener('focus', () => {
            if (!_pollingMercAutRodando) {
                logDebug('[SIGEO×Sheets-Merc/Aut] Janela ganhou foco — buscando atualização imediata.');
                executarCicloMercAut();
            }
        });

        // Primeiro ciclo imediato — aquece a conexão logo na inicialização.
        executarCicloMercAut();
        setInterval(executarCicloMercAut, INTERVALO_MS);

        logDebug('[SIGEO×Sheets-Merc/Aut/Uni] Polling unificado Mercadoria + Autônomos + Unimed ativo — 1 timer a cada 5s.');
    })();

    // FIM MÓDULO AUTÔNOMOS (SHEETS) + POLLING MERCADORIA/AUTÔNOMOS
    // ==========================================================================


    // Cache em memória por sessão
    const _sheetsCache = {};
    let _dadosPlanilha = null;
    let _indicePlanilha = null;
    let _carregandoPlanilha = false;
    let _callbacksPendentes = [];

    /**
     * Carrega todos os dados da planilha via API v4 — uma única vez por sessão.
     */
    let _hashPlanilha = null;
    let _pollingCarregandoPlanilha = false;

    // Índice CNPJ → PROAD Principal do cadastro de credenciados.
    // É separado do cache da aba de liquidação porque precisa funcionar ANTES
    // de a nota ser preenchida na planilha e, portanto, antes de existir badge.
    let _indiceCadastroSaudeProad = null;
    let _promessaCadastroSaudeProad = null;

    function montarIndiceCadastroSaudeProad(data) {
        const cnpjs = data?.valueRanges?.[0]?.values || [];
        const proads = data?.valueRanges?.[1]?.values || [];
        const situacoes = data?.valueRanges?.[2]?.values || [];
        const total = Math.max(cnpjs.length, proads.length, situacoes.length);
        const agrupado = new Map();

        for (let i = 0; i < total; i++) {
            const cnpj = normalizarCNPJLocal(cnpjs[i]?.[0] || '');
            const proad = _pProc(proads[i]?.[0] || '');
            const situacao = String(situacoes[i]?.[0] || '').trim();
            if (!cnpj || !proad) continue;
            if (!agrupado.has(cnpj)) agrupado.set(cnpj, []);
            agrupado.get(cnpj).push({ proad, situacao });
        }

        const indice = new Map();
        for (const [cnpj, linhas] of agrupado) {
            const vigentes = linhas.filter(x => /vigente/i.test(x.situacao));
            const universo = vigentes.length ? vigentes : linhas;
            const proadsUnicos = [...new Set(universo.map(x => x.proad).filter(Boolean))];
            if (proadsUnicos.length === 1) {
                indice.set(cnpj, proadsUnicos[0]);
            } else if (proadsUnicos.length > 1) {
                console.warn(`[SIGEO×Sheets-Saúde] CNPJ ${cnpj} possui mais de um PROAD Principal utilizável:`, proadsUnicos);
            }
        }
        return indice;
    }

    async function carregarIndiceCadastroSaudeProad() {
        if (_indiceCadastroSaudeProad) return _indiceCadastroSaudeProad;
        if (_promessaCadastroSaudeProad) return _promessaCadastroSaudeProad;

        _promessaCadastroSaudeProad = (async () => {
            try {
                const res = await fetch(SHEETS_CADASTRO_SAUDE_API_URL, {
                    method: 'GET', headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                _indiceCadastroSaudeProad = montarIndiceCadastroSaudeProad(data);
                logDebug(`[SIGEO×Sheets-Saúde] ${_indiceCadastroSaudeProad.size} CNPJ(s) com PROAD Principal carregados do cadastro`);
                return _indiceCadastroSaudeProad;
            } catch (e) {
                console.error('[SIGEO×Sheets-Saúde] Falha ao carregar CNPJ → PROAD Principal:', e);
                // Mantém mapa vazio nesta sessão; o processamento de Saúde cai para
                // a busca global por NF+CNPJ, sem usar um PROAD possivelmente errado do SIGEO.
                _indiceCadastroSaudeProad = new Map();
                return _indiceCadastroSaudeProad;
            } finally {
                _promessaCadastroSaudeProad = null;
            }
        })();

        return _promessaCadastroSaudeProad;
    }

    async function obterProadPrincipalSaudePorCnpj(cnpj) {
        const chave = normalizarCNPJLocal(cnpj);
        if (!chave) return null;
        const indice = await carregarIndiceCadastroSaudeProad();
        return indice.get(chave) || null;
    }

    function montarDadosSaudeAPartirDaAPI(data) {
        if (Array.isArray(data?.valueRanges)) {
            const { qtd, valor } = _colunasBatchGetSheets(data);
            const dados = [];
            for (let i = 0; i < qtd; i++) {
                const r = { respAnalise: valor(0,i), respConferencia: valor(1,i), numeroNP: valor(2,i), proadAteste: valor(3,i), cnpj: normalizarCNPJLocal(valor(4,i)), numeroNF: valor(5,i), dataEmissao: normalizarDataLocal(valor(6,i)) };
                if (r.cnpj && r.numeroNF && r.dataEmissao) dados.push(r);
            }
            return dados;
        }
        return _montarDadosSheetsPorCabecalho(data);
    }

    async function baixarPlanilhaSaudeDaAPI({ silencioso = false } = {}) {
        if (!silencioso) logDebug('[SIGEO×Sheets] Carregando planilha via API...');
        // fetch() nativo em vez de GM_xmlhttpRequest: mesma migração feita em manutenção e
        // serviços, pra evitar o bug confirmado de serialização do GM_xmlhttpRequest no
        // Tampermonkey MV3.
        const res = await fetch(SHEETS_API_URL, { method: 'GET', headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error(`[SIGEO×Sheets] HTTP ${res.status} ao buscar planilha`);
        const data = await res.json();
        return montarDadosSaudeAPartirDaAPI(data);
    }

    /**
     * Carrega todos os dados da planilha via API v4 — leitura instantânea quando já existe cache.
     */
    function carregarPlanilha() {
        return new Promise((resolve) => {
            if (_dadosPlanilha !== null) { resolve(_dadosPlanilha); return; }
            if (_carregandoPlanilha) { _callbacksPendentes.push(resolve); return; }

            _carregandoPlanilha = true;
            baixarPlanilhaSaudeDaAPI({ silencioso: false })
                .then(dados => {
                    _dadosPlanilha = dados;
                    _indicePlanilha = construirIndicePlanilha(dados);
                    _hashPlanilha = JSON.stringify(dados);
                    logDebug(`[SIGEO×Sheets] ${_dadosPlanilha.length} registros carregados`);
                })
                .catch(e => {
                    console.error('[SIGEO×Sheets] Erro na API/parse:', e);
                    _dadosPlanilha = [];
                    _indicePlanilha = new Map();
                    _hashPlanilha = JSON.stringify([]);
                })
                .finally(() => {
                    _carregandoPlanilha = false;
                    resolve(_dadosPlanilha);
                    _callbacksPendentes.forEach(cb => cb(_dadosPlanilha));
                    _callbacksPendentes = [];
                });
        });
    }

    function normalizarCNPJLocal(val) {
        if (val === null || val === undefined) return '';
        let s = String(val).trim();
        if (!s) return '';

        // Corrige CNPJ/CPF vindo do Google Sheets ou Excel em formato numérico/científico
        // Ex.: 18286492000199.0 ou 1.8286492000199E13
        if (/e\+?\d+$/i.test(s)) {
            const n = Number(s.replace(',', '.'));
            if (Number.isFinite(n)) {
                s = Math.trunc(n).toLocaleString('fullwide', { useGrouping: false });
            }
        }

        s = s.replace(/\.0+$/, '').replace(/\D/g, '');
        if (!s) return '';

        // CNPJ deve ficar com 14 dígitos. Se vier maior por causa do expoente, usa os 14 primeiros dígitos úteis.
        if (s.length > 14) s = s.slice(0, 14);
        return s.padStart(14, '0');
    }


    // ── Cadastro → PROAD Principal (Serviços / Manutenção / Mercadoria) ─────
    // O Cadastro é a fonte preferencial. Em caso de ambiguidade, o robô não
    // escolhe arbitrariamente: cai para o PROAD informado pelo SIGEO.
    const _cadastrosProadGerais = {
        manutencao: { url: SHEETS_CADASTRO_MANUTENCAO_API_URL, indice: null, promessa: null, nome: 'Manutenção' },
        servicos:   { url: SHEETS_CADASTRO_SERVICOS_API_URL, indice: null, promessa: null, nome: 'Serviços' },
        mercadoria: { url: SHEETS_CADASTRO_MERCADORIA_API_URL, indice: null, promessa: null, nome: 'Mercadoria' }
    };

    function normalizarContratoEmpenhoCadastro(valor) {
        return String(valor || '')
            .trim().toUpperCase()
            .replace(/\s+/g, '')
            .replace(/^0+(?=\d)/, '');
    }

    function montarIndiceCadastroProadGeral(data) {
        const contratos = data?.valueRanges?.[0]?.values || [];
        const cnpjs = data?.valueRanges?.[1]?.values || [];
        const proads = data?.valueRanges?.[2]?.values || [];
        const situacoes = data?.valueRanges?.[3]?.values || [];
        const total = Math.max(contratos.length, cnpjs.length, proads.length, situacoes.length);
        const linhas = [];
        for (let i = 0; i < total; i++) {
            const contrato = normalizarContratoEmpenhoCadastro(contratos[i]?.[0] || '');
            const cnpj = normalizarCNPJLocal(cnpjs[i]?.[0] || '');
            const proad = _pProc(proads[i]?.[0] || '');
            const situacao = String(situacoes[i]?.[0] || '').trim();
            if (!proad || (!contrato && !cnpj)) continue;
            linhas.push({ contrato, cnpj, proad, situacao });
        }
        return linhas;
    }

    function _proadUnicoCadastro(linhas) {
        const proads = [...new Set((linhas || []).map(x => x.proad).filter(Boolean))];
        return proads.length === 1 ? proads[0] : null;
    }

    function _vigentesCadastro(linhas) {
        const vigentes = (linhas || []).filter(x => /vigente/i.test(x.situacao || ''));
        return vigentes.length ? vigentes : (linhas || []);
    }

    function resolverProadNoIndiceCadastro(linhas, contratoEmpenho, cnpj) {
        const contrato = normalizarContratoEmpenhoCadastro(contratoEmpenho);
        const doc = normalizarCNPJLocal(cnpj);

        // 1) contrato + CNPJ; 2) contrato; 3) CNPJ. Sempre prefere Vigente.
        const tentativas = [];
        if (contrato && doc) tentativas.push({ criterio: 'contrato+cnpj', linhas: linhas.filter(x => x.contrato === contrato && x.cnpj === doc) });
        if (contrato) tentativas.push({ criterio: 'contrato', linhas: linhas.filter(x => x.contrato === contrato) });
        if (doc) tentativas.push({ criterio: 'cnpj', linhas: linhas.filter(x => x.cnpj === doc) });

        for (const tentativa of tentativas) {
            if (!tentativa.linhas.length) continue;
            const universo = _vigentesCadastro(tentativa.linhas);
            const proad = _proadUnicoCadastro(universo);
            if (proad) return { proad, criterio: tentativa.criterio };
        }
        return null;
    }


    // v11.40.24 — resolução ESTRITA usada somente pela Manutenção Predial.
    // Se contrato e CNPJ existem, eles precisam ser coerentes entre si. Isso impede
    // que um codigoContrato antigo/desalinhado selecione o PROAD de outro fornecedor
    // pelo fallback "contrato apenas".
    async function obterProadPrincipalManutencaoSeguro(contratoEmpenho, cnpj) {
        const linhas = await carregarIndiceCadastroProadGeral('manutencao');
        const contrato = normalizarContratoEmpenhoCadastro(contratoEmpenho);
        const doc = normalizarCNPJLocal(cnpj);

        if (contrato && doc) {
            const porAmbos = linhas.filter(x => x.contrato === contrato && x.cnpj === doc);
            if (porAmbos.length) {
                const proad = _proadUnicoCadastro(_vigentesCadastro(porAmbos));
                if (proad) return { proad, criterio: 'contrato+cnpj' };
            }

            // Contrato + CNPJ não casaram. NÃO tenta contrato sozinho: se o contrato
            // pertencer a outro fornecedor, isso contaminaria a NF atual.
            const linhasContrato = linhas.filter(x => x.contrato === contrato);
            if (linhasContrato.length) {
                const cnpjsContrato = [...new Set(linhasContrato.map(x => x.cnpj).filter(Boolean))];
                if (cnpjsContrato.length && !cnpjsContrato.includes(doc)) {
                    console.warn(
                        `[SIGEO×PROAD] Manutenção: contrato ${contrato} não pertence ao CNPJ ${doc} no Cadastro; `
                        + `contrato isolado será ignorado por segurança.`
                    );
                }
            }

            // CNPJ sozinho só é aceito se apontar para um único PROAD vigente.
            const porCnpj = linhas.filter(x => x.cnpj === doc);
            if (porCnpj.length) {
                const proad = _proadUnicoCadastro(_vigentesCadastro(porCnpj));
                if (proad) return { proad, criterio: 'cnpj' };
            }
            return null;
        }

        // Quando só uma chave existe, preserva exatamente o comportamento anterior.
        if (contrato) {
            const porContrato = linhas.filter(x => x.contrato === contrato);
            if (porContrato.length) {
                const proad = _proadUnicoCadastro(_vigentesCadastro(porContrato));
                if (proad) return { proad, criterio: 'contrato' };
            }
        }
        if (doc) {
            const porCnpj = linhas.filter(x => x.cnpj === doc);
            if (porCnpj.length) {
                const proad = _proadUnicoCadastro(_vigentesCadastro(porCnpj));
                if (proad) return { proad, criterio: 'cnpj' };
            }
        }
        return null;
    }

    async function carregarIndiceCadastroProadGeral(tipo) {
        const cfg = _cadastrosProadGerais[tipo];
        if (!cfg?.url) return [];
        if (cfg.indice) return cfg.indice;
        if (cfg.promessa) return cfg.promessa;

        cfg.promessa = (async () => {
            try {
                const res = await fetch(cfg.url, { method: 'GET', headers: { 'Accept': 'application/json' } });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                cfg.indice = montarIndiceCadastroProadGeral(await res.json());
                logDebug(`[SIGEO×Sheets-${cfg.nome}] ${cfg.indice.length} linha(s) de Cadastro carregadas para PROAD Principal`);
            } catch (e) {
                console.warn(`[SIGEO×Sheets-${cfg.nome}] Cadastro de PROAD Principal indisponível:`, e);
                cfg.indice = [];
            } finally {
                cfg.promessa = null;
            }
            return cfg.indice;
        })();
        return cfg.promessa;
    }

    async function obterProadPrincipalCadastroGeral(tipo, contratoEmpenho, cnpj) {
        const linhas = await carregarIndiceCadastroProadGeral(tipo);
        return resolverProadNoIndiceCadastro(linhas, contratoEmpenho, cnpj);
    }

    async function obterProadPrincipalServicosOuMercadoria(contratoEmpenho, cnpj) {
        const [servicos, mercadoria] = await Promise.all([
            obterProadPrincipalCadastroGeral('servicos', contratoEmpenho, cnpj),
            obterProadPrincipalCadastroGeral('mercadoria', contratoEmpenho, cnpj)
        ]);
        if (servicos && !mercadoria) return { ...servicos, origem: 'cadastro-servicos', destino: 'servicos' };
        if (mercadoria && !servicos) return { ...mercadoria, origem: 'cadastro-mercadoria', destino: 'mercadoria' };
        if (servicos && mercadoria && servicos.proad === mercadoria.proad) {
            // Se o mesmo cadastro apareceu nos dois universos, preserva a classificação
            // por existência da nota nos índices já carregados quando possível.
            return { ...servicos, origem: 'cadastro-servicos+mercadoria', destino: null };
        }
        if (servicos && mercadoria) {
            console.warn('[SIGEO×Sheets] Cadastro ambíguo entre Serviços e Mercadoria; usando SIGEO como fallback.', { servicos, mercadoria });
        }
        return null;
    }

    function obterContratoEmpenhoParaCadastro(documento, registroSelecionado) {
        return registroSelecionado?.contratacao?.codigoContrato
            || documento?.contratacao?.codigoContrato
            || registroSelecionado?.contratacao?.numeroEmpenho
            || documento?.contratacao?.numeroEmpenho
            || registroSelecionado?.contratoEmpenho
            || documento?.contratoEmpenho
            || '';
    }

    function limparCacheSaudeEReinjetar() {
        Object.keys(_sheetsCache).forEach(k => delete _sheetsCache[k]);
        document.querySelectorAll('[data-id="sigeo-badge-responsaveis"]').forEach(badge => badge.remove());
        const filtroExistente = document.querySelector('#sigeo-filtro-responsavel');
        if (filtroExistente) filtroExistente.remove();
        const proc = window._sigeoProcessamento;
        if (proc && typeof proc.injetarBadgesSaude === 'function') {
            return proc.injetarBadgesSaude();
        }
        return Promise.resolve();
    }

    /**
     * Polling unificado Saúde + Manutenção — UM ÚNICO timer de 2 segundos.
     * EXATAMENTE igual à versão de referência (só saúde + manutenção), sem nenhuma
     * alteração — é o padrão que precisa continuar rápido.
     *
     * Por quê unificado: ter dois setInterval independentes (um para saúde, outro para
     * manutenção) podia disparar duas reinjeções de badges quase ao mesmo tempo, dobrando
     * o trabalho de DOM e dando sensação de "tranco" na tela. Aqui as duas APIs são
     * consultadas em paralelo dentro do MESMO ciclo, mas cada módulo só redesenha os
     * próprios badges (sem reprocessar o que não mudou) — e existe um guard que evita
     * reinjeções sobrepostas, enfileirando só mais uma passada se uma mudança nova chegar
     * enquanto a reinjeção anterior ainda está em andamento.
     */
    let _pollingSheetsUnificadoRodando = false;
    let _reinjetandoBadgesSheets = false;
    let _reinjecaoPendente = { saude: false, manutencao: false };

    async function reinjetarBadgesUnificado({ saude = false, manutencao = false } = {}) {
        if (saude) {
            Object.keys(_sheetsCache).forEach(k => delete _sheetsCache[k]);
            document.querySelectorAll('[data-id="sigeo-badge-responsaveis"]').forEach(badge => badge.remove());
        }
        if (manutencao) {
            Object.keys(_sheetsCacheManutencao).forEach(k => delete _sheetsCacheManutencao[k]);
            document.querySelectorAll('[data-id="sigeo-badge-manutencao"]').forEach(badge => badge.remove());
        }
        if (saude || manutencao) {
            const filtroExistente = document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistente) filtroExistente.remove();
        }

        const proc = window._sigeoProcessamento;
        if (!proc) return;

        // Se já existe uma reinjeção em andamento, só marca o que ficou pendente
        // e deixa o loop abaixo cuidar de rodar mais uma passada sem esperar o próximo ciclo de 2s.
        if (_reinjetandoBadgesSheets) {
            if (saude) _reinjecaoPendente.saude = true;
            if (manutencao) _reinjecaoPendente.manutencao = true;
            return;
        }

        _reinjetandoBadgesSheets = true;
        try {
            let pendSaude = saude;
            let pendManutencao = manutencao;
            do {
                _reinjecaoPendente.saude = false;
                _reinjecaoPendente.manutencao = false;

                const tarefas = [];
                if (pendSaude && typeof proc.injetarBadgesSaude === 'function') {
                    tarefas.push(proc.injetarBadgesSaude());
                }
                if (pendManutencao && typeof proc.injetarBadgesManutencao === 'function') {
                    tarefas.push(proc.injetarBadgesManutencao());
                }
                await Promise.all(tarefas);

                pendSaude = _reinjecaoPendente.saude;
                pendManutencao = _reinjecaoPendente.manutencao;
            } while (pendSaude || pendManutencao);
        } finally {
            _reinjetandoBadgesSheets = false;
        }
    }

    (function iniciarPollingSheetsUnificado() {
        const INTERVALO_MS = 5000; // 5s: com 15 usuários = 180 req/min por projeto (cota Sheets API = 300/min/projeto)

        async function executarCicloSaudeManutencao() {
            if (_pollingSheetsUnificadoRodando) return;
            _pollingSheetsUnificadoRodando = true;

            try {
                const [resultadoSaude, resultadoManutencao] = await Promise.allSettled([
                    baixarPlanilhaSaudeDaAPI({ silencioso: true }),
                    baixarPlanilhaManutencaoDaAPI({ silencioso: true })
                ]);

                let alterouSaude = false;
                let alterouManutencao = false;

                if (resultadoSaude.status === 'fulfilled') {
                    const dadosSaude = resultadoSaude.value;
                    const hashSaude = JSON.stringify(dadosSaude);
                    if (_hashPlanilha !== hashSaude) {
                        _dadosPlanilha = dadosSaude;
                        _indicePlanilha = construirIndicePlanilha(dadosSaude);
                        _hashPlanilha = hashSaude;
                        alterouSaude = true;
                        logDebug(`[SIGEO×Sheets] ${dadosSaude.length} registros carregados`);
                    }
                } else {
                    console.warn('[SIGEO×Sheets] Polling saúde: erro silencioso, tentará novamente em 5s.', resultadoSaude.reason);
                }

                if (resultadoManutencao.status === 'fulfilled') {
                    const dadosManutencao = resultadoManutencao.value;
                    const hashManutencao = JSON.stringify(dadosManutencao);
                    if (_hashPlanilhaManutencao !== hashManutencao) {
                        _dadosPlanilhaManutencao = dadosManutencao;
                        _indicePlanilhaManutencao = construirIndicePlanilha(dadosManutencao);
                        _hashPlanilhaManutencao = hashManutencao;
                        alterouManutencao = true;
                        logDebug(`[SIGEO×Sheets-Man] ${dadosManutencao.length} registros de manutenção carregados`);
                    }
                } else {
                    console.warn('[SIGEO×Sheets-Man] Polling manutenção: erro silencioso, tentará novamente em 5s.', resultadoManutencao.reason);
                }

                if (alterouSaude || alterouManutencao) {
                    logDebug(`[SIGEO×Sheets] Dados atualizados — reinjeção de badges. Saúde=${alterouSaude}; Manutenção=${alterouManutencao}`);
                    await reinjetarBadgesUnificado({ saude: alterouSaude, manutencao: alterouManutencao });
                }
            } finally {
                _pollingSheetsUnificadoRodando = false;
            }
        }

        // Gatilho de foco de janela — cobre o cenário de duas telas onde a aba nunca fica
        // oculta, mas o usuário clica na janela do SIGEO depois de editar a planilha.
        window.addEventListener('focus', () => {
            if (!_pollingSheetsUnificadoRodando) {
                logDebug('[SIGEO×Sheets] Janela ganhou foco — buscando atualização imediata de saúde/manutenção.');
                executarCicloSaudeManutencao();
            }
        });

        // Primeiro ciclo imediato — aquece a conexão logo na inicialização.
        executarCicloSaudeManutencao();
        // Ciclos seguintes a cada 2s.
        setInterval(executarCicloSaudeManutencao, INTERVALO_MS);

        logDebug('[SIGEO×Sheets] Polling unificado Saúde + Manutenção ativo — 1 timer a cada 5s, reinjeção independente por módulo.');
    })();

    /**
     * Polling de SERVIÇOS — timer 100% independente do polling saúde+manutenção acima.
     * Não compartilha guard, não compartilha Promise.all/allSettled, não compartilha
     * setInterval. Mesmo que a API de Serviços demore mais pra responder (range maior,
     * mais registros), ela NUNCA atrasa a atualização de saúde/manutenção, porque roda
     * em um ciclo totalmente à parte.
     */
    let _reinjetandoBadgesServicos = false;
    let _reinjecaoPendenteServicos = false;

    async function reinjetarBadgesServicosIsolado() {
        Object.keys(_sheetsCacheServicos).forEach(k => delete _sheetsCacheServicos[k]);
        document.querySelectorAll('[data-id="sigeo-badge-servicos"]').forEach(badge => badge.remove());
        const filtroExistente = document.querySelector('#sigeo-filtro-responsavel');
        if (filtroExistente) filtroExistente.remove();

        const proc = window._sigeoProcessamento;
        if (!proc || typeof proc.injetarBadgesServicos !== 'function') return;

        if (_reinjetandoBadgesServicos) {
            _reinjecaoPendenteServicos = true;
            return;
        }

        _reinjetandoBadgesServicos = true;
        try {
            do {
                _reinjecaoPendenteServicos = false;
                await proc.injetarBadgesServicos();
            } while (_reinjecaoPendenteServicos);
        } finally {
            _reinjetandoBadgesServicos = false;
        }
    }

    (function iniciarPollingServicos() {
        const INTERVALO_MS = 5000; // intervalo MÍNIMO entre o fim de uma busca e o início da próxima (5s: cota de 300 req/min/projeto com 15 usuários)

        // Loop auto-agendado em vez de setInterval fixo: a próxima busca só é agendada
        // depois que a anterior TERMINA, esperando o INTERVALO_MS a partir daí. Isso elimina
        // o "ciclo pulado" — se o fetch demorar 3s, a próxima tentativa começa ~3s+2s depois,
        // em vez de competir com um timer fixo de 2s e ser descartada repetidamente.
        let _cicloServicosEmExecucao = false;
        let _timeoutServicosHandle = null;
        let _abortControllerServicos = null;
        let _retomarImediatamenteServicos = false;

        async function cicloServicos() {
            if (_cicloServicosEmExecucao) return; // já tem um ciclo rodando
            _cicloServicosEmExecucao = true;
            _abortControllerServicos = new AbortController();
            const _tFetchInicio = performance.now();
            try {
                const dadosServicos = await baixarPlanilhaServicosDaAPI({ silencioso: true, signal: _abortControllerServicos.signal });
                const _tFetchFim = performance.now();
                const hashServicos = JSON.stringify(dadosServicos);
                if (_hashPlanilhaServicos !== hashServicos) {
                    _dadosPlanilhaServicos = dadosServicos;
                    _indicePlanilhaServicos = construirIndicePlanilha(dadosServicos);
                    _hashPlanilhaServicos = hashServicos;
                    logDebug(`[SIGEO×Sheets-Serv] ${dadosServicos.length} registros de serviços carregados`);
                    logDebug(`[SIGEO×Sheets-Serv][TEMPO] fetch API = ${(_tFetchFim - _tFetchInicio).toFixed(1)}ms`);
                    logDebug('[SIGEO×Sheets-Serv] Dados atualizados — redesenhando badges de serviços...');
                    const _tReinjecaoInicio = performance.now();
                    await reinjetarBadgesServicosIsolado();
                    const _tReinjecaoFim = performance.now();
                    logDebug(`[SIGEO×Sheets-Serv][TEMPO] reinjeção completa = ${(_tReinjecaoFim - _tReinjecaoInicio).toFixed(1)}ms | CICLO TOTAL = ${(_tReinjecaoFim - _tFetchInicio).toFixed(1)}ms`);
                } else {
                    logDebug(`[SIGEO×Sheets-Serv][TEMPO] fetch API = ${(_tFetchFim - _tFetchInicio).toFixed(1)}ms | sem mudanças, nada a redesenhar`);
                }
            } catch (e) {
                if (e.name === 'AbortError') {
                    logDebug('[SIGEO×Sheets-Serv][TEMPO] fetch cancelado (estava travado em segundo plano) — tentando de novo agora.');
                } else {
                    console.warn('[SIGEO×Sheets-Serv] Polling erro silencioso:', e);
                }
            } finally {
                _cicloServicosEmExecucao = false;
                _abortControllerServicos = null;
                clearTimeout(_timeoutServicosHandle);
                if (_retomarImediatamenteServicos) {
                    _retomarImediatamenteServicos = false;
                    _timeoutServicosHandle = setTimeout(cicloServicos, 0); // retomada instantânea pós-cancelamento
                } else {
                    _timeoutServicosHandle = setTimeout(cicloServicos, INTERVALO_MS);
                }
            }
        }

        // O navegador "throttla" (desacelera) o JS de abas em segundo plano — e isso não afeta
        // só o setTimeout, também pode CONGELAR uma requisição de rede já em andamento (o fetch
        // fica "preso" esperando a aba ganhar prioridade de novo, ainda que o servidor já tenha
        // respondido há tempos). Por isso, ao voltar a visibilidade: se um ciclo já está em
        // andamento (provavelmente travado), cancelamos via AbortController e marcamos retomada
        // imediata — em vez de só esperar o travado descongelar sozinho ou esperar mais 2s.
        // Gatilho 1: aba voltou a ficar visível (cenário de aba minimizada/trocada)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                if (_cicloServicosEmExecucao && _abortControllerServicos) {
                    logDebug('[SIGEO×Sheets-Serv] Aba voltou a ficar visível — cancelando fetch travado e buscando de novo.');
                    _retomarImediatamenteServicos = true;
                    _abortControllerServicos.abort();
                } else {
                    logDebug('[SIGEO×Sheets-Serv] Aba voltou a ficar visível — buscando atualização imediata.');
                    clearTimeout(_timeoutServicosHandle);
                    cicloServicos();
                }
            }
        });

        // Gatilho 2: janela do navegador ganhou foco (cenário de duas telas — a aba do SIGEO
        // nunca fica oculta, então visibilitychange nunca dispara; mas quando o usuário clica
        // na janela do SIGEO depois de editar a planilha em outra janela, window ganha focus).
        window.addEventListener('focus', () => {
            if (!_cicloServicosEmExecucao) {
                logDebug('[SIGEO×Sheets-Serv] Janela ganhou foco — buscando atualização imediata.');
                clearTimeout(_timeoutServicosHandle);
                cicloServicos();
            }
        });

        // Primeiro ciclo imediato — aquece a conexão com o Google Sheets logo na inicialização,
        // eliminando o "cold start" (DNS + TLS + primeira resposta) que acontecia justamente
        // no momento em que o usuário voltava ao SIGEO depois de editar a planilha.
        // Os ciclos seguintes continuam com o intervalo normal de 2s.
        _timeoutServicosHandle = setTimeout(cicloServicos, 0);

        logDebug('[SIGEO×Sheets-Serv] Polling serviços ativo — loop auto-agendado + gatilho de troca de aba, isolado de saúde/manutenção.');
    })();

    function normalizarDataLocal(val) {
        if (!val) return '';
        const mISO = val.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (mISO) return `${mISO[1]}-${mISO[2]}-${mISO[3]}`;
        const mBR = val.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
        if (mBR) return `${mBR[3]}-${mBR[2]}-${mBR[1]}`;
        return val;
    }

    async function consultarResponsaveisEmLote(chaves) {
        await carregarPlanilha();
        const indice = _indicePlanilha || new Map();
        chaves.forEach(c => {
            if (_sheetsCache[c.chaveCache] !== undefined) return;
            const linhas = indice.get(`${c.cnpj}|${c.numeroNF}|${c.dataEmissao}`) || [];
            if (linhas.length > 1) {
                // Duplicidade detectada — armazena objeto especial
                _sheetsCache[c.chaveCache] = {
                    duplicado: true,
                    responsavelAnalise: linhas.map(l => l.respAnalise).filter(Boolean).join(', ')
                };
            } else if (linhas.length === 1) {
                const linha = linhas[0];
                // Abreviar NP: só se o valor contiver "NP", ex: 2026NP002501 → NP2501
                const npRaw = linha.numeroNP || '';
                const npMatch = npRaw.match(/NP(\d+)/i);
                const npAbrev = npMatch ? `NP${parseInt(npMatch[1], 10)}` : null;

                // Texto vermelho: se tiver texto no campo NP que não seja NP nem DH
                const temTextoDiverso = npRaw && !npMatch && !npRaw.match(/^DH/i);

                _sheetsCache[c.chaveCache] = {
                    responsavelAnalise:            linha.respAnalise || null,
                    responsavelConferencia:         linha.respConferencia || null,
                    responsavelAnaliseResumido:     (linha.respAnalise || '').split(' ')[0] || null,
                    responsavelConferenciaResumido: (linha.respConferencia || '').split(' ')[0] || null,
                    numeroNP:        npAbrev,
                    npTextoAlerta:   temTextoDiverso ? npRaw : null,
                    proadAteste:     linha.proadAteste || null,
                };
            } else {
                _sheetsCache[c.chaveCache] = null;
            }
        });
    }

    function consultarResponsaveisSheets(cnpj, numeroNF, dataEmissao) {
        const chaveCache = `${cnpj}|${numeroNF}|${dataEmissao}`;
        return consultarResponsaveisEmLote([{ cnpj, numeroNF, dataEmissao, chaveCache }])
            .then(() => {
                const val = _sheetsCache[chaveCache];
                return val ? { responsavelAnalise: val, responsavelConferencia: null,
                               responsavelAnaliseResumido: val.split(' ')[0],
                               responsavelConferenciaResumido: null } : null;
            });
    }

    // ==========================================================================
    /**
     * Extrai CNPJ, número e data de emissão do registro SIGEO para consulta ao Sheets.
     */
    function extrairChaveNFDoRegistro(registro) {
        if (!registro) return null;

        // Campos confirmados pela inspeção do objeto real do SIGEO:
        const cnpjRaw      = registro?.fornecedor?.documento || '';
        const numeroNFRaw  = registro?.numero                || '';
        const dataEmissaoRaw = registro?.dataEmissao         || '';

        if (!cnpjRaw || !numeroNFRaw || !dataEmissaoRaw) {
            console.warn('[SIGEO×Sheets] Campos insuficientes. Chaves:', JSON.stringify(Object.keys(registro || {})), '| cnpj=', cnpjRaw, '| nf=', numeroNFRaw, '| data=', dataEmissaoRaw, '| registro completo=', JSON.stringify(registro));
            return null;
        }

        const cnpj    = String(cnpjRaw).replace(/\D/g, '').padStart(14, '0');
        const numeroNF = String(numeroNFRaw).trim();

        let dataEmissao = '';
        const sData = String(dataEmissaoRaw).trim();
        const mISO  = sData.match(/^(\d{4})-(\d{2})-(\d{2})/);
        const mBR   = sData.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
        if (mISO) {
            dataEmissao = `${mISO[1]}-${mISO[2]}-${mISO[3]}`;
        } else if (mBR) {
            dataEmissao = `${mBR[3]}-${mBR[2]}-${mBR[1]}`;
        } else {
            try {
                const d = new Date(dataEmissaoRaw);
                if (!isNaN(d)) dataEmissao = d.toISOString().split('T')[0];
            } catch (_) {}
        }

        if (!dataEmissao) {
            console.warn('[SIGEO×Sheets] Não foi possível normalizar a data:', dataEmissaoRaw);
            return null;
        }

        return { cnpj, numeroNF, dataEmissao };
    }

    /**
     * Injeta o badge de responsáveis ao lado do ícone 🩺.
     */
    function exibirBadgeResponsaveis(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-responsaveis';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (!responsaveis) {
            badge.remove();
            return;
        } else if (responsaveis.duplicado) {
            badge.title = `Atenção: esta nota está registrada em duplicidade na planilha!\nResponsáveis encontrados: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `NP: ${responsaveis.numeroNP}`                        : '',
                responsaveis.npTextoAlerta          ? `Situação NP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Ateste: ${responsaveis.proadAteste}`           : '',
            ].filter(Boolean).join('\n');

            // Se tiver texto de alerta (ex: DEVOLVIDO), exibe badge vermelho
            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                // 🟢 Verde — tem NP, está liquidado
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                // 🔵 Azul — tem responsável mas sem NP ainda
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

        celulaRazaoSocial.appendChild(badge);
    }

    // Badge específico para Manutenção Predial — mesmo visual, ID diferente
    function exibirBadgeManutencao(celulaRazaoSocial, responsaveis) {
        const ID_BADGE = 'sigeo-badge-manutencao';
        const badgeAnterior = celulaRazaoSocial.querySelector(`[data-id="${ID_BADGE}"]`);
        if (badgeAnterior) badgeAnterior.remove();

        const badge = document.createElement('span');
        badge.setAttribute('data-id', ID_BADGE);
        badge.style.verticalAlign = 'middle';

        if (!responsaveis) {
            badge.remove();
            return;
        } else if (responsaveis.duplicado) {
            badge.title = `Atenção: nota de manutenção duplicada!\nResponsáveis: ${responsaveis.responsavelAnalise || '?'}`;
            badge.style.cssText += `
                display: inline-flex; align-items: center; gap: 4px;
                margin-left: 6px; padding: 2px 8px;
                border-radius: 10px; font-size: 11px; font-weight: bold;
                background: #ffebee; color: #b71c1c;
                vertical-align: middle; cursor: default; white-space: nowrap;
                border: 1.5px solid #e53935;
            `;
            badge.textContent = '⚠️ Duplicado!';
        } else {
            const nomeCompleto = responsaveis.responsavelAnalise || '?';
            const partes = [nomeCompleto];
            if (responsaveis.numeroNP)    partes.push(responsaveis.numeroNP);
            if (responsaveis.proadAteste) partes.push(`PROAD ${responsaveis.proadAteste}`);

            badge.title = [
                responsaveis.responsavelAnalise     ? `Análise: ${responsaveis.responsavelAnalise}`         : '',
                responsaveis.responsavelConferencia ? `Conferência: ${responsaveis.responsavelConferencia}` : '',
                responsaveis.numeroNP               ? `NP: ${responsaveis.numeroNP}`                        : '',
                responsaveis.npTextoAlerta          ? `Situação NP: ${responsaveis.npTextoAlerta}`          : '',
                responsaveis.proadAteste            ? `PROAD Ateste: ${responsaveis.proadAteste}`           : '',
            ].filter(Boolean).join('\n');

            if (responsaveis.npTextoAlerta) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #fee2e2; color: #7f1d1d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #fca5a5;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = `${nomeCompleto} · ${responsaveis.npTextoAlerta}${responsaveis.proadAteste ? ` · PROAD ${responsaveis.proadAteste}` : ''}`;
            } else if (responsaveis.numeroNP) {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dcfce7; color: #14532d;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #86efac;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            } else {
                badge.style.cssText += `
                    display: inline-flex; align-items: center; gap: 4px;
                    margin-left: 6px; padding: 2px 8px;
                    border-radius: 12px; font-size: 11px; font-weight: 500;
                    background: #dbeafe; color: #1e3a5f;
                    vertical-align: middle; cursor: default; white-space: normal;
                    border: 1px solid #93c5fd;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                `;
                badge.textContent = partes.join(' · ');
            }
        }

        celulaRazaoSocial.appendChild(badge);
    }

    // ==========================================================================

    const CORES = {
        TRANSPARENTE: 'transparent',
        VERDE_CLARO: '#e8f5e9',
        AMARELO_CLARO: '#fff9c4',
        VERMELHO_CLARO: '#ffebee',
        PRETO: 'black'
    };

    // ══════════════════════════════════════════════════════════════════════════
    // MÓDULO PROAD — TRD (Termo de Recebimento Definitivo)   ·   arquitetura v2
    // --------------------------------------------------------------------------
    // POR QUE ASSIM: o PROAD tem filtro anti-CSRF. O GET atravessa de outra
    // origem, mas o POST do rowSelect volta 403 — o servidor emite um cookie
    // `csfcfc` novo a cada GET e exige recebê-lo de volta, o que só acontece em
    // requisição same-site. Nenhum cabeçalho resolve isso de forma confiável.
    //
    // SOLUÇÃO: o mesmo userscript roda também no PROAD (@match), e lá ele vira um
    // TRABALHADOR. O lado SIGEO manda o pedido por GM_setValue; o trabalhador
    // executa com fetch same-origin (sem CSRF, sem 403), processa o PDF na
    // própria aba e devolve um JSON pequeno. Os 573 KB do PDF nunca trafegam
    // entre as abas.
    //
    // Se não houver aba do PROAD aberta, o cliente abre uma em segundo plano e
    // a fecha sozinho após 60 s de ociosidade.
    // ══════════════════════════════════════════════════════════════════════════

    const PROAD_CFG = {
        base: 'https://proad.trt3.jus.br',
        caminhoFicha: '/proad/pages/fichadoprocesso.xhtml',
        paginaLeve: '/proad/pages/estoutratando.xhtml',   // usada para abrir o trabalhador
        filtroTRD: /(?:^|[^A-Za-z0-9])TRD(?:$|[^A-Za-z0-9])|Recebimento[\s_-]*Definitivo|Termo[^]{0,40}Recebimento/i,
        maxTrdsPorProcesso: 5,          // 4 providências em paralelo + 1 tentativa no principal
        timeoutPedidoMs: 14000,       // trabalhador tem prazos internos menores e deve responder antes daqui
        timeoutAbrirAbaMs: 7000,
        ociosidadeParaFecharMs: 60000
    };

    function proadLog(...args) { logDebug('[SIGEO×PROAD]', ...args); }

    // ─── Normalizadores ────────────────────────────────────────────────────────
    // Declarados como `function` (não `const`) de propósito: assim ficam
    // disponíveis por hoisting mesmo quando o trabalhador retorna cedo na IIFE.
    function _pSemEspacos(s) { return String(s || '').replace(/\s+/g, ''); }
    function _pSoDigitos(s)  { return String(s || '').replace(/\D/g, ''); }
    function _pProc(s)  { const m = _pSemEspacos(s).match(/(\d+)\/(\d{4})/); return m ? `${Number(m[1])}/${m[2]}` : null; }
    function _pData(s)  { const m = String(s || '').match(/(\d{2})\s*\/\s*(\d{2})\s*\/\s*(\d{4})/); return m ? `${m[1]}/${m[2]}/${m[3]}` : null; }
    function _pValor(s) { const m = _pSemEspacos(s).match(/[\d.]+,\d{2}/); return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) : null; }
    function _pPausa(ms) { return new Promise(r => setTimeout(r, ms)); }

    function _pSemAcentos(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function _pUnicos(lista) {
        return [...new Set((lista || []).filter(Boolean))];
    }

    // Número de NF usado na comparação interna. Remove apenas formatação e zeros
    // à esquerda; não presume que todo bloco com quatro dígitos seja ano.
    function _pNumeroNota(s) {
        const d = _pSoDigitos(s);
        return d ? d.replace(/^0+(?=\d)/, '') : '';
    }

    function _pEhAno(s) {
        return /^20\d{2}$/.test(String(s || '').trim());
    }

    function _pNumeroNotaParaPROAD(documento, registro) {
        // Prioriza o número fiscal real. `numeroDocumento` pode ser uma chave
        // interna longa da NFS-e (ex.: 202600000000380), não o nº fiscal 380.
        const candidatos = [
            { origem: 'SIGEO.numero', valor: registro?.numero },
            { origem: 'XML.numero', valor: documento?.xml?.numero },
            { origem: 'XML.numeroNota', valor: documento?.xml?.numeroNota },
            { origem: 'SIGEO.documentoFiscalNumero', valor: registro?.documentoFiscalNumero },
            { origem: 'SIGEO.numeroDocumento', valor: registro?.numeroDocumento },
            { origem: 'documento.numero', valor: documento?.numero }
        ];

        for (const c of candidatos) {
            const normalizado = _pNotaDeReferencia(c.valor);
            if (!normalizado) continue;

            const chaveInterna = String(registro?.numeroDocumento || '').trim();
            const chaveNormalizada = _pNotaDeReferencia(chaveInterna);
            if (
                chaveInterna
                && _pSoDigitos(chaveInterna).length >= 10
                && chaveNormalizada
                && chaveNormalizada !== normalizado
                && c.origem !== 'SIGEO.numeroDocumento'
            ) {
                console.log(
                    `[SIGEO×PROAD] número fiscal para busca: ${normalizado} `
                    + `(fonte ${c.origem}); ignorando chave interna ${chaveInterna}`
                );
            }
            return normalizado;
        }
        return '';
    }

    // Há TRDs com 2025/202 (ano/número) e outros com 2375913/2026
    // ou 2672/2026 (número/ano). Detecta de que lado está o ano.
    // Algumas NFS-e do SIGEO também trazem uma CHAVE INTERNA sem barra:
    // AAAA + zeros de preenchimento + número fiscal, ex. 202600000000380.
    function _pNotaDeReferencia(ref) {
        const s = String(ref || '').trim();

        // v11.40.11 — algumas faturas de telecom usam número/MMYYYY no próprio
        // identificador fiscal, por exemplo 011096193/072026. No SIGEO, a mesma
        // NF aparece sem a barra e sem o zero inicial: 11096193072026.
        // A regra é deliberadamente restrita: o lado direito precisa ser MMYYYY
        // com mês válido, portanto não altera os formatos tradicionais número/AAAA.
        const mNumeroMesAno = s.match(/^\s*(\d{1,20})\s*\/\s*((?:0?[1-9]|1[0-2])20\d{2})\s*$/);
        if (mNumeroMesAno) {
            return _pNumeroNota(`${mNumeroMesAno[1]}${mNumeroMesAno[2]}`);
        }

        const m = s.match(/(\d{1,20})\s*\/\s*(\d{1,20})/);
        if (m) {
            const a = m[1], b = m[2];
            if (_pEhAno(a) && !_pEhAno(b)) return _pNumeroNota(b);
            if (_pEhAno(b) && !_pEhAno(a)) return _pNumeroNota(a);
            if (_pEhAno(b)) return _pNumeroNota(a);
            if (_pEhAno(a)) return _pNumeroNota(b);
            return _pNumeroNota(a);
        }

        const digitos = _pSoDigitos(s);

        // Regra restrita para não mutilar números fiscais longos:
        // ano plausível + pelo menos 5 zeros de padding + nº final de até 8 dígitos.
        const chaveInterna = digitos.match(/^(20\d{2})0{5,}([1-9]\d{0,7})$/);
        if (chaveInterna) {
            const fiscal = _pNumeroNota(chaveInterna[2]);
            if (fiscal) {
                console.log(`[SIGEO×PROAD] chave interna de NFS-e normalizada: ${digitos} → NF ${fiscal}`);
                return fiscal;
            }
        }

        return _pNumeroNota(s);
    }

    function _pCompFlexivel(s) {
        const bruto = String(s || '').replace(/\u00a0/g, ' ');
        const n = _pSemAcentos(bruto).toLowerCase();
        const meses = {
            janeiro: 1, jan: 1, fevereiro: 2, fev: 2, marco: 3, mar: 3,
            abril: 4, abr: 4, maio: 5, mai: 5, junho: 6, jun: 6,
            julho: 7, jul: 7, agosto: 8, ago: 8, setembro: 9, set: 9, sept: 9,
            outubro: 10, out: 10, novembro: 11, nov: 11, dezembro: 12, dez: 12
        };

        // Segurança: competência NÃO é inferida de números soltos. Só são aceitos
        // padrões inequívocos de mês/ano. Se nada confiável for encontrado, retorna
        // null para a planilha sinalizar ausência em vez de inventar um valor.
        const anoMaximo = new Date().getFullYear() + 1;
        const normalizarAno = (txt) => {
            const raw = String(txt || '').trim();
            const ano = Number(raw.length === 2 ? `20${raw}` : raw);
            return Number.isInteger(ano) && ano >= 2000 && ano <= anoMaximo ? ano : null;
        };
        const formatar = (mes, anoTxt) => {
            const ano = normalizarAno(anoTxt);
            return ano ? `${String(Number(mes)).padStart(2, '0')}/${ano}` : null;
        };

        // 1) Forma textual compacta — a mais segura em TRDs:
        //    julho.26 | junho/2025 | março-2026
        // Tem prioridade sobre datas por extenso como "18 de agosto de 2026".
        const reMesCompacto = /\b(janeiro|jan|fevereiro|fev|marco|mar|abril|abr|maio|mai|junho|jun|julho|jul|agosto|ago|setembro|set|sept|outubro|out|novembro|nov|dezembro|dez)\s*[\/.\-]\s*(20\d{2}|\d{2})\b/g;
        for (const m of n.matchAll(reMesCompacto)) {
            const r = formatar(meses[m[1]], m[2]);
            if (r) return r;
        }

        // 2) Forma numérica inequívoca — 07/2026, 07.2026 ou 07-2026.
        // Regras de borda impedem:
        //    04/08/2026 -> NÃO extrair 04/2008 nem 08/2026
        //    R$ 5.160,73 -> NÃO extrair 05/2016
        //    2144/2024   -> NÃO extrair trecho interno como competência
        const reNum = /(?<![\d\/])(0?[1-9]|1[0-2])\s*[\/.\-]\s*(20\d{2}|\d{2})(?![\d\/,])/g;
        for (const m of bruto.matchAll(reNum)) {
            const ini = m.index || 0;
            const contexto = _pSemAcentos(bruto.slice(Math.max(0, ini - 55), ini)).toLowerCase();
            const depois = bruto.slice(ini + m[0].length, ini + m[0].length + 45);

            // v11.40.15 — não tratar o primeiro DD/MM de um intervalo de datas como
            // competência MM/AA. Ex.: "11/07 a 10/08/2026" antes virava 11/2007.
            // A segunda data completa já é bloqueada pelas bordas do próprio reNum.
            if (/^\s*(?:a|à|ate|até|-)\s*\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*(?:20)?\d{2}\b/i.test(depois)) {
                continue;
            }

            // Mesmo com a forma MM/AAAA, não aceita se estiver claramente rotulada
            // como outro identificador.
            if (/(?:proad|processo|contrato|doc(?:umento)?|ptres|nota\s+fiscal|\bnf)\s*(?:n[ºo°]?\s*)?[:#.-]?\s*$/.test(contexto)) {
                continue;
            }

            const r = formatar(m[1], m[2]);
            if (r) return r;
        }

        // 3) "julho de 2026". Só aceita quando NÃO faz parte de uma data civil
        // completa ("18 de agosto de 2026"), comum no rodapé/assinaturas.
        const reMesDeAno = /\b(janeiro|jan|fevereiro|fev|marco|mar|abril|abr|maio|mai|junho|jun|julho|jul|agosto|ago|setembro|set|sept|outubro|out|novembro|nov|dezembro|dez)\s+de\s+(20\d{2}|\d{2})\b/g;
        for (const m of n.matchAll(reMesDeAno)) {
            const ini = m.index || 0;
            const antes = n.slice(Math.max(0, ini - 28), ini);
            if (/\b\d{1,2}\s+de\s*$/.test(antes)) continue; // data: "18 de agosto..."
            const r = formatar(meses[m[1]], m[2]);
            if (r) return r;
        }

        // 4) Último recurso: mês por extenso logo após o rótulo, com o ano vindo
        // do próprio trecho — "AGOSTO – 3/08/2026 a 18/08/2026". As regras acima
        // não pegam porque o ano não está colado ao mês e as datas completas são
        // (corretamente) bloqueadas. Olha só o começo do trecho: mais adiante
        // viria a data de assinatura do rodapé, que não é competência.
        const cabeca = n.slice(0, 60);
        const mMes = cabeca.match(/\b(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/);
        if (mMes) {
            const mAno = n.slice(0, 140).match(/\b(20\d{2})\b/);
            if (mAno) {
                const r = formatar(meses[mMes[1]], mAno[1]);
                if (r) return r;
            }
        }

        return null;
    }

    function _pNormalizarTextoTRD(textoBruto) {
        return String(textoBruto || '')
            .replace(/\u00a0/g, ' ')
            // Nº(s) da(s) Nota(s) Fiscal(is) -> Nº da Nota Fiscal
            .replace(/\((?:s|es|is|ns|ais)\)/gi, '')
            .replace(/[ \t]+/g, ' ')
            .replace(/\r/g, '');
    }

    function _pTemCompetenciaMultipla(trecho) {
        const s = String(trecho || '').replace(/\u00a0/g, ' ');

        // Forma compacta usada no Termo de Recebimento da Saúde Ocupacional:
        // "07 e 08 /2026". Nesse caso não há uma competência única para a planilha.
        if (/\b(0?[1-9]|1[0-2])\s*(?:e|,|;)\s*(0?[1-9]|1[0-2])\s*\/\s*(20\d{2})\b/i.test(s)) {
            return true;
        }

        // Também cobre "07/2026 e 08/2026", sem capturar pedaços de datas
        // DD/MM/AAAA ou identificadores como PROAD/contrato número/ano.
        const unicas = new Set();
        for (const m of s.matchAll(/(?<![\d\/])(0?[1-9]|1[0-2])\s*\/\s*(20\d{2})(?![\d\/])/g)) {
            unicas.add(`${String(Number(m[1])).padStart(2, '0')}/${m[2]}`);
            if (unicas.size > 1) return true;
        }
        return false;
    }

    function _pExtrairNotasDoTrecho(trecho) {
        let s = String(trecho || '').replace(/\u00a0/g, ' ');
        const notas = [];

        // Primeiro consome referências com barra para não transformar o ano em NF.
        s = s.replace(/\b\d{1,20}\s*\/\s*\d{1,20}\b/g, ref => {
            notas.push(_pNotaDeReferencia(ref));
            return ' ';
        });

        // Descrições de documento às vezes usam NF_2026_153 ou NF-2026-153.
        s = s.replace(/\b20\d{2}\s*[_-]\s*\d{1,20}\b/g, ref => {
            notas.push(_pNotaDeReferencia(ref.replace(/[_-]/g, '/')));
            return ' ';
        });
        s = s.replace(/\b\d{1,20}\s*[_-]\s*20\d{2}\b/g, ref => {
            notas.push(_pNotaDeReferencia(ref.replace(/[_-]/g, '/')));
            return ' ';
        });

        // Restaram números simples: ex. 63304 ou o segundo item de "2025/202 e 203".
        for (const m of s.matchAll(/\b\d{1,20}\b/g)) {
            if (_pEhAno(m[0])) continue;
            notas.push(_pNumeroNota(m[0]));
        }
        return _pUnicos(notas);
    }

    function _pExtrairBlocosNotasTRD(t) {
        const blocos = [];
        // Formas observadas: "Nº da Nota Fiscal Eletrônica" e
        // "Notas Fiscais Eletrônicas" (sem Nº). Evita a frase introdutória.
        const rotulo = /(?:N[ºo°]\s*(?:da\s*)?Nota(?:s)?\s+Fiscal(?:is)?(?:\s+Eletr[ôo]nica(?:s)?)?|Notas\s+Fiscais\s+Eletr[ôo]nicas?|Nota\s+Fiscal\s+Eletr[ôo]nica\s+n[ºo°])/gi;
        let m;
        while ((m = rotulo.exec(t)) !== null) {
            const antes = t.slice(Math.max(0, m.index - 70), m.index);
            // Não confundir "Datas de emissão das Notas Fiscais..." nem
            // "Valor Global das Notas Fiscais..." com o campo que lista as NFs.
            if (/(?:emiss[ãa]o|valor\s+global)[^]{0,35}$/i.test(antes)) continue;

            const ini = rotulo.lastIndex;
            const resto = t.slice(ini, ini + 600);
            const corte = resto.search(/\b(?:Data(?:s)?\s+de\s+emiss|M[êe]s\s+de\s+compet[êe]ncia|Valor\s+Global|DADOS\s+PARA\s+O\s+CENTRO|Observa[çc][õo]es?|Processo\s+(?:PROAD|e\s*-?\s*PAD)|Contrato\s+n?[ºo°]?|Fornecedor\s*\/\s*Prestador|CNPJ\s+n?[ºo°]?|Objeto\s+(?:recebido)?|Belo\s+Horizonte)\b/i);
            const bloco = (corte >= 0 ? resto.slice(0, corte) : resto).trim();

            // Campo de tabela começa diretamente com número ou "NF ...".
            // Menções em texto corrido ("notas fiscais eletrônicas supracitadas") não.
            if (/^(?:(?:NF(?:S\s*-?\s*e)?\s*(?:n\s*\.?\s*[ºo°]?\s*)?)|(?:N\s*\.?\s*[ºo°]?\s*)|(?:Nota\s+Fiscal\s*:?\s*))?\d/i.test(bloco)) {
                blocos.push(bloco);
            }
        }
        return blocos;
    }

    function _pExtrairNotasTRD(t) {
        // 1) Modelo Saúde/Unimed: várias NFS-e aparecem numa frase corrida.
        // Essa é a evidência mais forte para TRDs de múltiplas notas e deve ser
        // resolvida antes das referências individuais.
        const listasCorridas = [];
        const reLista = /\bNFS?\s*-\s*e(?:s)?\b\s*([0-9\s,;._\/-]{3,320}?)(?=\s+e\s+aos?\s+documentos|\s+e\s+os\s+documentos|\s+colacionad|\s+PROAD\b|\s+referente\b|\s+relativ|\s+compet[êe]ncia\b|\s+contrat|\s+CNPJ\b|$)/gi;
        let ml;
        while ((ml = reLista.exec(t)) !== null) {
            listasCorridas.push(..._pExtrairNotasDoTrecho(ml[1]));
        }
        if (listasCorridas.length) return _pUnicos(listasCorridas);

        // 2) Referências explícitas fortes em texto corrido:
        // "NF 2026/2632", "NF 2632/2026", "Nota Fiscal 2632".
        //
        // Alguns PDFs gerados pelo Word embaralham visualmente os dígitos do
        // campo tabular. O mesmo TRD costuma repetir a NF corretamente no corpo.
        // Quando existe essa segunda referência explícita, ela prevalece sobre
        // qualquer fragmento lido da tabela. NÃO concatenamos dígitos.
        const notasExplicitas = [];
        // O lookbehind descarta "Data de emissão da Nota Fiscal ..." (nunca traz NF) e
        // o \b + lookahead impedem capturar só o "1" de "19/08/2026": a trava antiga
        // olhava depois da captura e o "9/08/2026" restante não a acionava.
        const reExplicita = /(?<!Data\s+de\s+emiss[ãa]o\s+da\s+)(?:\bNF(?:S\s*-?\s*e)?\b|Nota\s+Fiscal(?:\s+Eletr[ôo]nica)?(?:\s+n\s*\.?\s*[ºo°]?)?)\s*[:#._-]?\s*((?:20\d{2}\s*[\/_-]\s*)?\d{1,20}(?:\s*\/\s*(?:20\d{2}|(?:0?[1-9]|1[0-2])20\d{2}))?)\b(?!\s*[\/-]\s*\d)/gi;
        let me;
        while ((me = reExplicita.exec(t)) !== null) {
            const antes = t.slice(Math.max(0, me.index - 100), me.index);
            const depois = t.slice(me.index + me[0].length, me.index + me[0].length + 24);

            // Rótulos de tabela não são referências à NF. Sem esta trava,
            // "Valor Global da Nota Fiscal Eletrônica 33.740,77" vira NF 33.
            if (/(?:Data(?:s)?\s+de\s+emiss[ãa]o\s+da|Valor\s+Global\s+da)\s*$/i.test(antes)) continue;

            // Nunca aceita o dia de uma data como NF.
            // Ex.: "Data de emissão da Nota Fiscal Eletrônica 19/08/2026".
            if (/^\s*\/\s*\d{1,2}\s*\/\s*20\d{2}\b/.test(depois)) continue;

            let ref = me[1].replace(/_/g, '/');
            ref = ref.replace(/(20\d{2})-(\d+)/, '$1/$2').replace(/(\d+)-(20\d{2})/, '$1/$2');
            const nf = _pNotaDeReferencia(ref);
            if (nf) notasExplicitas.push(nf);
        }
        // 3) Campo tabular padrão.
        //
        // Importante: alguns TRDs com várias NFs repetem o rótulo apenas uma vez:
        //     Nº(s) da(s) Nota(s) Fiscal(is) Eletrônica(s)  2518/2026
        //                                                  2519/2026
        // Nesse layout a etapa de referência explícita acima encontra apenas a primeira
        // NF, porque a segunda linha não repete "NF"/"Nota Fiscal". Antes retornávamos
        // imediatamente e nunca chegávamos ao bloco tabular.
        //
        // Para preservar a proteção contra PDFs fragmentados, NÃO juntamos tabela e
        // referência explícita indiscriminadamente. Só ampliamos a lista quando o bloco
        // tabular contém ao menos uma das NFs explícitas; essa sobreposição confirma que
        // estamos lendo o mesmo campo, permitindo acrescentar com segurança as demais NFs.
        const notasTabela = [];
        for (const bloco of _pExtrairBlocosNotasTRD(t)) {
            notasTabela.push(..._pExtrairNotasDoTrecho(bloco));
        }

        if (notasExplicitas.length) {
            const explicitas = _pUnicos(notasExplicitas);
            const tabela = _pUnicos(notasTabela);
            const conjuntoExplicitas = new Set(explicitas);
            const haSobreposicaoSegura = tabela.some(nf => conjuntoExplicitas.has(nf));

            if (haSobreposicaoSegura) {
                const combinadas = _pUnicos([...explicitas, ...tabela]);
                if (combinadas.length > explicitas.length) {
                    console.log(
                        `[PROAD worker] TRD com múltiplas NFs no mesmo campo: `
                        + `referência explícita ${explicitas.join(', ')} ampliada pelo bloco tabular para `
                        + `${combinadas.join(', ')}.`
                    );
                }
                return combinadas;
            }

            return explicitas;
        }

        if (notasTabela.length) return _pUnicos(notasTabela);

        // 4) JasperReports observado no PROAD 3243/2025:
        // o pdf.js extrai TODOS os rótulos primeiro e só depois os valores:
        //
        // "Número da nota fiscal eletrônica: ... Data ... Competência ... 3243/2025
        //  ePAD 24599/2024 ... 2026/380 21/07/2026 07/2026 ..."
        //
        // Nesse layout não existe proximidade textual entre o rótulo e a NF.
        // O fallback abaixo é propositalmente MUITO restrito:
        // somente ANO/NÚMERO (ano plausível à esquerda), dentro do cabeçalho do TRD.
        // Isso não casa PROAD/ePAD 3243/2025, contratos número/ano, datas DD/MM/AAAA
        // ou competência MM/AAAA, pois neles o ano está à direita.
        const cabecalho = String(t || '').slice(0, 5000);
        const anosNumero = [];
        for (const x of cabecalho.matchAll(/\b(20\d{2})\s*\/\s*([1-9]\d{0,11})\b/g)) {
            const ano = Number(x[1]);
            const numero = _pNumeroNota(x[2]);
            if (ano < 2000 || ano > new Date().getFullYear() + 1) continue;
            if (!numero) continue;
            anosNumero.push(numero);
        }

        return _pUnicos(anosNumero);
    }

    function _pExtrairProadPrincipalTRD(t) {
        // Limita a procura ao cabeçalho para não capturar referências a outros
        // PROADs nas observações de um TRD complementar.
        const cab = String(t || '').slice(0, 3000);
        let m = cab.match(/Processo\s+PROAD\s+(?:principal\s*)?(?:n[ºo°]\s*)?:?\s*(\d+\s*\/\s*20\d{2})/i);
        if (m) return _pProc(m[1]);

        // Ex.: "Processo e-PAD - (PRINCIPAL) 42548/2023 PROAD 1990/2024".
        m = cab.match(/Processo\s+e\s*-?\s*PAD[^]{0,180}?\bPROAD\s*(?:n[ºo°]\s*)?:?\s*(\d+\s*\/\s*20\d{2})/i);
        if (m) return _pProc(m[1]);

        m = cab.match(/PROAD\s+principal\s*(?:n[ºo°]\s*)?:?\s*(\d+\s*\/\s*20\d{2})/i);
        return m ? _pProc(m[1]) : null;
    }

    function _pExtrairProadPagamentoTRD(t) {
        // Alguns modelos modernos trazem explicitamente o processo usado para o
        // pagamento/solicitação. Se estiver no próprio TRD, não precisamos procurar
        // outra providência apenas para descobrir este número.
        const cab = String(t || '').slice(0, 3500);
        const m = cab.match(/Processo\s+PROAD\s+(?:de\s+)?pagamento\s*(?:n[ºo°]\s*)?:?\s*(\d+\s*\/\s*20\d{2})/i);
        return m ? _pProc(m[1]) : null;
    }

    function _pNotasMarcadasNaDescricao(descricao) {
        const texto = String(descricao || '');
        const notas = [];
        const re = /(?:\bNF(?:S\s*-?\s*e)?\b|Nota\s+Fiscal(?:\s+Eletr[ôo]nica)?(?:\s+n?[ºo°])?)\s*[:#._-]?\s*((?:20\d{2}\s*[\/_-]\s*)?\d{1,20}(?:\s*\/\s*(?:20\d{2}|(?:0?[1-9]|1[0-2])20\d{2}))?)/gi;
        let m;
        while ((m = re.exec(texto)) !== null) {
            let ref = m[1].replace(/_/g, '/');
            ref = ref.replace(/(20\d{2})-(\d+)/, '$1/$2').replace(/(\d+)-(20\d{2})/, '$1/$2');
            notas.push(_pNotaDeReferencia(ref));
        }
        return _pUnicos(notas);
    }

    function proadDescricaoMencionaNota(descricao, numeroNota) {
        const alvo = _pNotaDeReferencia(numeroNota);
        if (!alvo) return false;
        const marcadas = _pNotasMarcadasNaDescricao(descricao);
        if (marcadas.includes(alvo)) return true;

        // Fallback apenas para priorização de candidatos. A confirmação real
        // continua sendo feita dentro do PDF pelo array trd.notas.
        const esc = alvo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return /(?:TRD|Recebimento|Nota|NF)/i.test(String(descricao || ''))
            && new RegExp(`(^|\\D)0*${esc}(\\D|$)`).test(String(descricao || ''));
    }

    // ─── Leitura da ficha e dos documentos ─────────────────────────────────────
    // "16/07/2026" → epoch. Usado para ordenar candidatos por proximidade entre a
    // juntada do documento e o ateste da nota.
    function _pDataParaMs(d) {
        const m = String(d || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
        return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null;
    }

    function proadListarDocumentos(doc) {
        const linhas = [...doc.querySelectorAll('tr')].filter(tr => {
            if (tr.hasAttribute('data-rk')) return true;
            const t = (tr.textContent || '').replace(/\s+/g, ' ').trim();
            return /DOCUMENTO|TRD|Recebimento|Termo|Medi[cç][aã]o|Nota|Certid/i.test(t)
                && /\b\d{1,8}\b/.test(t);
        });

        return linhas.map((tr, indice) => {
            const tds = [...tr.querySelectorAll('td')]
                .map(td => td.textContent.replace(/\s+/g, ' ').trim());

            const elNumero = tr.querySelector('[id$="docNumero"], [id$="numeroDocumento"]');
            const elDesc = tr.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]');

            const numero = (elNumero?.textContent || '').replace(/\s+/g, ' ').trim()
                || tds.find(v => /^\d{1,8}$/.test(v)) || '';

            let descricao = (elDesc?.textContent || '').replace(/\s+/g, ' ').trim();
            if (!descricao) {
                descricao = tds.find(v =>
                    /DOCUMENTO|TRD|Recebimento|Termo|Medi[cç][aã]o|Nota|Certid/i.test(v)
                    && !/^\d+$/.test(v)
                ) || tds.join(' ');
            }

            let rowKey = tr.getAttribute('data-rk')
                || tr.querySelector('[data-rk]')?.getAttribute('data-rk')
                || '';
            if (!rowKey) {
                const onclick = tr.getAttribute('onclick') || tr.innerHTML || '';
                const m = onclick.match(/(?:instantSelectedRowKey|selection)[^:=]*[:=]["']?([^,"' }<]+)/i);
                if (m) rowKey = m[1];
            }

            return {
                rowKey,
                numero,
                descricao,
                // A linha tem dois tooltips (assinantes e cadastro); só o segundo traz a
                // data. Fallback: a coluna "Data da Juntada" da própria tabela.
                cadastradoEm: ([...tr.querySelectorAll('.ui-tooltip-text')]
                    .map(el => (el.textContent || '').match(/Cadastrado\s+por[\s\S]{0,160}?em\s*(\d{2}\/\d{2}\/\d{4})/i))
                    .find(Boolean) || [])[1]
                    || (tds.find(v => /^\d{2}\/\d{2}\/\d{4}/.test(v)) || null),
                assinantes: (tr.querySelector('img[alt*="Assinado por"]')?.getAttribute('alt') || '')
                    .replace(/^Assinado por:\s*/i, '').replace(/^\[|\]\s*$/g, '').trim(),
                _indiceDom: indice
                };
                }).filter(d => d.descricao && (d.numero || d.rowKey));
    }

    // Parser tolerante aos layouts reais de TRD encontrados no PROAD.
    // A informação decisiva para o casamento é o array `notas`, sempre normalizado.
    function proadParseTRD(textoBruto) {
        const t = _pNormalizarTextoTRD(textoBruto);
        const pega = re => { const m = t.match(re); return m ? m[1] : null; };

        const notas = _pExtrairNotasTRD(t);

        // Saúde e alguns modelos não rotulam o CNPJ de forma uniforme; mantém fallback
        // para o primeiro CNPJ em formato completo encontrado no termo.
        const cnpjRotulado = pega(/CNPJ\s*n?[ºo°]?\s*:?\s*(\d{2}[.\s]?\d{3}[.\s]?\d{3}[\/\s]?\d{4}[-\s]?\d{2})/i);
        const cnpjSolto = pega(/(\d{2}\.\s?\d{3}\.\d{3}\/\s?\d{4}\s?-\s?\d{2})/);

        // Usa janelas locais porque a ordem dos itens extraídos de tabelas PDF pode
        // colocar o valor entre "MM" e "/AAAA", por exemplo.
        const mData = /Data(?:s)?\s+de\s+emiss[ãa]o/i.exec(t);
        const janelaData = mData ? t.slice(mData.index, mData.index + 420) : '';
        const datasEmissao = _pUnicos(
            [...janelaData.matchAll(/\b\d{2}\s*\/\s*\d{2}\s*\/\s*\d{4}\b/g)]
                .map(x => _pData(x[0]))
        );

        // Alguns TRDs agrupam as notas por competência, repetindo o rótulo:
        //     Mês de competência do serviço: 04/2026
        //     NF 2745/2026 ... NF 18386/2026
        //     Mês de competência do serviço: 06/2026
        //     NF 5399/2026 ...
        // Nesses casos a competência correta é a do bloco onde a nota aparece.
        const competenciaPorNota = {};
        {
            const reBloco = /M[êe]s\s+de\s+compet[êe]ncia[^:\n]*:?\s*(0?[1-9]|1[0-2])\s*\/\s*(20\d{2})/gi;
            const marcos = [];
            let mb;
            while ((mb = reBloco.exec(t)) !== null) {
                marcos.push({
                    indice: mb.index,
                    fimRotulo: mb.index + mb[0].length,
                    competencia: `${String(Number(mb[1])).padStart(2, '0')}/${mb[2]}`
                });
            }
            // Só faz sentido mapear quando há mais de um bloco: com um só, a
            // competência global já responde e evita-se qualquer efeito colateral.
            if (marcos.length > 1) {
                // Restringe às notas que o parser já reconheceu no documento. Sem isto o
                // mapa recolhe valores, datas e referências a documentos das Observações
                // — inclusive o número do próprio PROAD, que casaria com uma NF homônima.
                const notasLegitimas = new Set(notas);
                for (let i = 0; i < marcos.length; i++) {
                    const ini = marcos[i].fimRotulo;
                    const fim = (i + 1 < marcos.length) ? marcos[i + 1].indice : t.length;
                    const bloco = t.slice(ini, fim);
                    for (const nf of _pExtrairNotasDoTrecho(bloco)) {
                        if (notasLegitimas.has(nf) && !competenciaPorNota[nf]) {
                            competenciaPorNota[nf] = marcos[i].competencia;
                        }
                    }
                }
            }
        }

        const mComp = /M[êe]s\s+de\s+compet[êe]ncia/i.exec(t);
        let janelaComp = '';
        if (mComp) {
            // Em muitos PDFs de tabela o pdf.js entrega TODOS os rótulos primeiro
            // e só depois os valores. Por isso 260 caracteres era pouco para alcançar
            // "julho.26" no TRD da LA Viagens. Vai até o fim do cabeçalho, limitado
            // a 900 caracteres, antes de Centro de Custos/Observações.
            const ini = mComp.index;
            const resto = t.slice(ini, ini + 900);
            const corte = resto.search(/\b(?:Distribui[çc][ãa]o\s+dos\s+gastos|DADOS\s+PARA\s+O\s+CENTRO|Observa[çc][õo]es?)\b/i);
            janelaComp = corte > 0 ? resto.slice(0, corte) : resto;
        }
        let competenciaMultipla = _pTemCompetenciaMultipla(janelaComp);
        let competencia = competenciaMultipla ? null : _pCompFlexivel(janelaComp);

        // v11.40.10 — alguns Termos de Recebimento usam data completa em vez de
        // mês/ano: "Data de competência do serviço (DD/MM/AAAA) 26/08/2026".
        // Quando houver exatamente um mês/ano nesse campo, converte para MM/AAAA.
        // Se aparecerem meses/anos distintos, preserva a regra de segurança e
        // deixa a competência vazia, sem escolher arbitrariamente.
        if (!competencia && !competenciaMultipla) {
            const competenciasPorData = _pUnicos(
                [...t.matchAll(/\bData\s+de\s+compet[êe]ncia(?:\s+do\s+servi[çc]o)?(?:\s*\([^)]{0,60}\))?\s*:?\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(20\d{2})\b/gi)]
                    .map(m => {
                        const dia = Number(m[1]);
                        const mes = Number(m[2]);
                        const ano = Number(m[3]);
                        const anoAtual = new Date().getFullYear();
                        if (dia < 1 || dia > 31 || mes < 1 || mes > 12 || ano < 2000 || ano > anoAtual + 1) {
                            return null;
                        }
                        return `${String(mes).padStart(2, '0')}/${ano}`;
                    })
                    .filter(Boolean)
            );

            if (competenciasPorData.length === 1) {
                competencia = competenciasPorData[0];
            } else if (competenciasPorData.length > 1) {
                competenciaMultipla = true;
                competencia = null;
            }
        }

        if (competenciaMultipla) {
            console.log('[PROAD worker] TRD com mais de uma competência explícita; Competência ficará em branco na planilha.');
        }

        // Fallback para PDFs em que o pdf.js extrai primeiro todos os rótulos da
        // tabela e só depois os valores. Nesses casos, o valor da competência pode
        // aparecer depois de Centro de Custos/PTRES (ex.: "julho.26"). A busca
        // continua restrita ao trecho posterior ao rótulo e para antes de
        // Observações/Belo Horizonte, evitando confundir datas de assinatura.
        if (!competencia && !competenciaMultipla && mComp) {
            const restoAmplo = t.slice(mComp.index, mComp.index + 2400);
            // Não corta em "Belo Horizonte": alguns PDFs (como o TRD da NF
            // 63304) extraem o rodapé da cidade ANTES do valor "julho.26".
            // O limite seguro é Observações, pois a competência pertence ao cabeçalho.
            const corteFinal = restoAmplo.search(/\bObserva[çc][ãa]o(?:es)?\b/i);
            const blocoAmplo = corteFinal > 0 ? restoAmplo.slice(0, corteFinal) : restoAmplo;
            competencia = _pCompFlexivel(blocoAmplo);
        }

        // Modelo Saúde/Unimed:
        // "... referente aos serviços prestados da competência 07/2026 ..."
        if (!competencia && !competenciaMultipla) {
            const mc = t.match(/\bcompet[êe]ncia\s*(?:do\s+servi[çc]o\s*)?(?:[:\-]\s*)?(0?[1-9]|1[0-2])\s*\/\s*(20\d{2})\b/i);
            if (mc) {
                const ano = Number(mc[2]);
                const anoAtual = new Date().getFullYear();
                if (ano >= 2000 && ano <= anoAtual + 1) {
                    competencia = `${String(Number(mc[1])).padStart(2, '0')}/${mc[2]}`;
                }
            }
        }

        const contrato = (pega(/Contrato\s*n?[ºo°]?\s*:?\s*([A-Z0-9.-]+(?:\/20\d{2})?)/i) || '')
            .replace(/\s+/g, '').trim() || null;

        const mValorGlobal = /Valor\s*Global\s+da(?:s)?\s+Nota(?:s)?\s+Fiscal(?:is)?(?:\s+Eletr[ôo]nica(?:s)?)?/i.exec(t);
        let valorGlobal = null;
        if (mValorGlobal) {
            const janelaValor = t.slice(mValorGlobal.index, mValorGlobal.index + 300);
            const corteValor = janelaValor.search(/\b(?:Valor\s+Contratual|Valor\s+Mensal|DADOS\s+PARA|Observa[çc][õo]es?|Distribui[çc][ãa]o|Belo\s+Horizonte)\b/i);
            const blocoValor = corteValor > 0 ? janelaValor.slice(0, corteValor) : janelaValor;
            valorGlobal = _pValor(blocoValor);
        }

        return {
            proadPrincipal: _pExtrairProadPrincipalTRD(t),
            proadPagamento: _pExtrairProadPagamentoTRD(t),
            contrato,
            protocolo: (pega(/N[ºo°]\s*do\s*protocolo\s*:?\s*([\d\s]{3,20}?)\s*(?:Prestador|Fornecedor)/i) || '').trim() || null,
            fornecedor: (pega(/(?:Fornecedor\s*\/\s*)?Prestador\s+de\s+Servi[çc]o[s]?\s*([^]{3,220}?)(?=\s*CNPJ\b)/i) || '')
                .replace(/\s+/g, ' ').trim() || null,
            cnpj: _pSoDigitos(cnpjRotulado || cnpjSolto).slice(0, 14) || null,
            notas,
            datasEmissao,
            dataEmissao: datasEmissao[0] || null,
            competencia,
            // Vazio quando o TRD tem competência única; preenchido quando ela varia
            // por grupo de notas dentro do mesmo documento.
            competenciaPorNota,
            valorGlobal,
            complementar: /\bTRD\s+(?:[ée]\s+)?complementar\b|\bcomplementar\s+ao\s+TRD\b/i.test(t),
            // Não tenta deduzir o número do DOC pelo corpo: TRD complementar pode citar
            // DOCs anteriores. O DOC atual vem da própria ficha do PROAD (`cand.numero`).
            semTexto: _pSemEspacos(t).length < 200
        };
    }

    // Relatório de Medição é usado SOMENTE como fallback de Manutenção Predial
    // quando nenhum TRD da NF é localizado. Reutiliza a leitura segura da NF/CNPJ
    // do parser de TRD, mas nunca herda competência: esse campo deve ficar vazio.
    function proadParseRelatorioMedicao(textoBruto) {
        const base = proadParseTRD(textoBruto);
        const t = _pNormalizarTextoTRD(textoBruto);

        // O relatório de manutenção traz na própria capa "Nota Fiscal: 39".
        // Essa referência tem prioridade porque as páginas seguintes podem conter
        // DANFSe, chave de acesso e datas que não podem virar número de NF.
        const notasCapa = [];
        const cabecalho = t.slice(0, 3500);
        for (const m of cabecalho.matchAll(/Nota\s+Fiscal\s*:?\s*(\d{1,20})(?!\s*\/\s*20\d{2})/gi)) {
            const nf = _pNumeroNota(m[1]);
            if (nf) notasCapa.push(nf);
        }

        return {
            ...base,
            notas: notasCapa.length ? _pUnicos(notasCapa) : (base.notas || []),
            competencia: null,
            tipoDocumento: 'relatorio-medicao'
        };
    }

    function _pTextoPdfEmOrdemVisual(items) {
        // O getTextContent() do pdf.js não garante ordem de leitura visual.
        // PDFs gerados pelo Word podem entregar os dígitos de uma mesma linha
        // fora de sequência. Reconstruímos as linhas pelas coordenadas do item.
        const tokens = (items || [])
            .filter(it => String(it?.str || '').trim())
            .map((it, indice) => {
                const tr = Array.isArray(it.transform) ? it.transform : [];
                const x = Number(tr[4]);
                const y = Number(tr[5]);
                const h = Math.abs(Number(it.height)) || Math.abs(Number(tr[3])) || 10;
                const w = Math.abs(Number(it.width)) || 0;
                return {
                    str: String(it.str || '').trim(),
                    x: Number.isFinite(x) ? x : 0,
                    y: Number.isFinite(y) ? y : 0,
                    h,
                    w,
                    indice
                };
            });

        if (!tokens.length) return '';

        // Primeiro Y decrescente (topo -> base no sistema do PDF), depois X.
        tokens.sort((a, b) => {
            const tol = Math.max(1.8, Math.min(4.5, Math.max(a.h, b.h) * 0.28));
            if (Math.abs(a.y - b.y) <= tol) return (a.x - b.x) || (a.indice - b.indice);
            return b.y - a.y;
        });

        const linhas = [];
        for (const tok of tokens) {
            let melhor = null;
            let melhorDif = Infinity;

            // Normalmente a linha correta está entre as últimas poucas criadas.
            for (let j = Math.max(0, linhas.length - 6); j < linhas.length; j++) {
                const linha = linhas[j];
                const tol = Math.max(1.8, Math.min(4.5, Math.max(tok.h, linha.hMed || tok.h) * 0.30));
                const dif = Math.abs(tok.y - linha.y);
                if (dif <= tol && dif < melhorDif) {
                    melhor = linha;
                    melhorDif = dif;
                }
            }

            if (!melhor) {
                melhor = { y: tok.y, hMed: tok.h, itens: [] };
                linhas.push(melhor);
            }
            melhor.itens.push(tok);
            melhor.y = (melhor.y * (melhor.itens.length - 1) + tok.y) / melhor.itens.length;
            melhor.hMed = (melhor.hMed * (melhor.itens.length - 1) + tok.h) / melhor.itens.length;
        }

        linhas.sort((a, b) => b.y - a.y);

        return linhas.map(linha => {
            linha.itens.sort((a, b) => (a.x - b.x) || (a.indice - b.indice));
            let out = '';
            let fimAnterior = null;
            for (const it of linha.itens) {
                // PDF.js frequentemente divide uma MESMA palavra/número em itens
                // consecutivos. Só insere espaço quando existe separação gráfica real.
                //
                // Ex. Word/PDF observado:
                //   item "263" imediatamente seguido de item "2/2026"
                // deve reconstruir "2632/2026", e não "263 2/2026".
                if (out) {
                    const gap = fimAnterior === null ? Infinity : (it.x - fimAnterior);
                    const toleranciaContato = Math.max(
                        0.45,
                        Math.min(1.35, (Number(it.h) || Number(linha.hMed) || 10) * 0.075)
                    );

                    // Gap positivo acima da tolerância = separação visual real.
                    // Pequeno overlap/contato = fragmentos do mesmo conteúdo.
                    if (!Number.isFinite(gap) || gap > toleranciaContato) out += ' ';
                }
                out += it.str;
                fimAnterior = it.x + (it.w || 0);
            }
            return out.replace(/\s+/g, ' ').trim();
        }).filter(Boolean).join('\n');
    }

    async function proadTextoDoPdf(buffer) {
        if (typeof pdfjsLib === 'undefined') throw new Error('pdf.js indisponível nesta aba');
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        const pdf = await pdfjsLib.getDocument({ data: buffer.slice(0) }).promise;
        let texto = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const pagina = await pdf.getPage(i);
            const c = await pagina.getTextContent();
            const visual = _pTextoPdfEmOrdemVisual(c.items);
            texto += visual + '\n';
        }
        return texto;
    }

    // ─── Assinaturas digitais (dicionário /Type /Sig dentro do PDF) ────────────
    function _pdfParaLatin1(u8) {
        let s = ''; const CH = 0x8000;
        for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
        return s;
    }

    async function _pdfInflar(bytes) {
        try {
            const ds = new DecompressionStream('deflate');
            const escritor = ds.writable.getWriter();
            escritor.write(bytes).catch(() => {});
            escritor.close().catch(() => {});
            const leitor = ds.readable.getReader();
            const partes = []; let total = 0;
            try {
                while (true) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); total += value.length; }
            } catch (e) { /* lixo no fim do stream: fica com o que já veio */ }
            if (!total) return null;
            const saida = new Uint8Array(total); let off = 0;
            for (const p of partes) { saida.set(p, off); off += p.length; }
            return saida;
        } catch (e) { return null; }
    }

    // Assinaturas ICP-Brasil não preenchem /Name: o nome vem do certificado PKCS#7
    function _pdfNomeDoCertificado(corpus, posSig) {
        const iC = corpus.lastIndexOf('/Contents', posSig);
        if (iC < 0 || posSig - iC > 300000) return null;
        const ini = corpus.indexOf('<', iC), fim = corpus.indexOf('>', ini);
        if (ini < 0 || fim < 0) return null;
        const hex = corpus.slice(ini + 1, fim).replace(/[^0-9A-Fa-f]/g, '');
        let der = ''; const n = hex.length - (hex.length % 2);
        for (let i = 0; i < n; i += 2) der += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
        const cand = der.match(/[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{9,58}(?::\d{8,14})?/g) || [];
        const bons = cand.map(c => c.trim()).filter(c => / /.test(c) &&
            !/^(BRASIL|ICP|AUTORIDADE|CERTIFICADORA|SECRETARIA|INSTITUTO|SERVICO|EMPRESA|CAIXA|SERPRO|VALID|SOLUTI|CERTISIGN|SERASA)/.test(c));
        return bons.sort((a, b) => b.length - a.length)[0] || null;
    }

    async function proadExtrairAssinaturas(buffer) {
        const u8 = new Uint8Array(buffer), bruto = _pdfParaLatin1(u8);
        let corpus = bruto;

        const re = /(^|[^d])stream\r?\n/g; let m;      // "stream" que não seja "endstream"
        while ((m = re.exec(bruto)) !== null) {
            const ini = m.index + m[0].length;
            let fim = bruto.indexOf('endstream', ini);
            if (fim < 0) continue;
            while (fim > ini && /[\r\n\s]/.test(bruto[fim - 1])) fim--;
            const inflado = await _pdfInflar(u8.subarray(ini, fim));
            if (inflado) corpus += '\n' + _pdfParaLatin1(inflado);
        }

        const fmt = d => { const x = String(d).match(/D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/);
            return x ? `${x[3]}/${x[2]}/${x[1]} ${x[4]}:${x[5]}` : null; };
        const ord = d => (String(d).match(/D:(\d{14})/) || ['', ''])[1];

        const achadas = []; const reSig = /\/Type\s*\/Sig/g; let s2;
        while ((s2 = reSig.exec(corpus)) !== null) {
            const t = corpus.slice(Math.max(0, s2.index - 700), s2.index + 400);
            let nome = (t.match(/\/Name\s*\(([^)]*)\)/) || [])[1] || null;
            const dt = (t.match(/\/M\s*\(?(D:\d{14})/) || t.match(/(D:\d{14})/) || [])[1] || null;
            if (!nome) nome = _pdfNomeDoCertificado(corpus, s2.index);
            if (nome || dt) achadas.push({ nome: nome ? nome.replace(/:\d+$/, '').trim() : null, data: fmt(dt), o: ord(dt) });
        }

        const unicas = [...new Map(achadas.map(a => [`${a.nome}|${a.data}`, a])).values()]
            .sort((a, b) => a.o.localeCompare(b.o));

        return {
            quantidade: unicas.length,
            assinaturas: unicas.map(({ nome, data }) => ({ nome, data })),
            ultimaAssinatura: unicas.length ? unicas[unicas.length - 1].data : null
        };
    }

    // ══════════════════════════════════════════════════════════════════════════
    // LADO PROAD — o trabalhador
    // Roda quando o script é injetado numa aba do proad.trt3.jus.br. Usa fetch
    // same-origin: os cookies e o token anti-CSRF funcionam normalmente.
    // ══════════════════════════════════════════════════════════════════════════
    function iniciarTrabalhadorProad() {
        // A guarda de domínio faz return antes da inicialização geral do
        // script, então o pdf.js precisa ser configurado aqui também —
        // sem isto, a leitura do PDF morre com "No GlobalWorkerOptions.workerSrc".
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        } else {
            console.error('[PROAD worker] pdf.js não carregou nesta aba — verifique o @require');
        }

        // Usa o MESMO canal versionado do cliente SIGEO.
        const CHAVES = PROAD_CHAVES;
        // Algumas unidades nomeiam o documento apenas como "DOCUMENTO - TRD".
        // A sigla é ambígua, então o conteúdo do PDF é conferido depois.
        // Atenção ao \b: em JavaScript o sublinhado é caractere de palavra, então
        // \bTRD\b NÃO casa em "DIA-01VT_DOC_TRD-Etapa-03" — que é justamente como
        // várias unidades nomeiam o arquivo. A fronteira precisa ser explícita.
        const FILTRO_TRD = /(?:^|[^A-Za-z0-9])TRD(?:$|[^A-Za-z0-9])|Recebimento[\s_-]*Definitivo|Termo[^]{0,40}Recebimento/i;
        const CONFIRMA_TRD = /TERMO\s+DE\s+RECEBIMENTO\s+DEFINITIVO|Atesto\s+o\s+recebimento\s+definitivo|recebimento\s+definitivo\s+do/i;

        function _pConfirmaConteudoTRD(texto, cand = null) {
            const bruto = String(texto || '');
            if (CONFIRMA_TRD.test(bruto)) return true;

            // Alguns PDFs da Secretaria de Saúde usam ligaturas/fontes que o pdf.js
            // converte em caracteres de controle no meio de "Definitivo".
            // Não reconstruímos a palavra: exigimos um conjunto forte de sinais.
            const limpo = bruto
                .replace(/[\u0000-\u001f\u007f]/g, ' ')
                .replace(/[ \t]+/g, ' ');

            const tituloRecebimento = /\bTermo\s+de\s+Recebimento\b/i.test(limpo);
            const atesteRecebimento = /\batesta\s+o\s+recebimento\b|\bAtesto\s+o\s+recebimento\b/i.test(limpo);
            const mencionaNf = /\bNFS?\s*-\s*e\b|\bNota(?:s)?\s+Fiscal(?:is)?\b/i.test(limpo);
            const descricaoEhTRD = !!cand && FILTRO_TRD.test(String(cand.descricao || ''));

            return descricaoEhTRD && tituloRecebimento && atesteRecebimento && mencionaNf;
        }
        // Fallback específico de Manutenção: aceita somente documentos explicitamente
        // descritos/confirmados como Relatório de Medição. Não confunde planilha de
        // medição, NF isolada ou outro documento com um TRD.
        const FILTRO_MEDICAO = /relat[oó]rio[\s_-]*(?:de[\s_-]*)?medi[cç][aã]o/i;
        const CONFIRMA_MEDICAO = /relat[oó]rio\s+de\s+medi[cç][aã]o|Medi[cç][aã]o\s+\d+\s*\/\s*20\d{2}\s*-\s*Termo\s+de\s+Recebimento/i;

        // Algumas unidades formalizam o ateste por CI/Comunicação Interna, em vez de TRD.
        // A descrição sozinha NUNCA basta: o conteúdo precisa mencionar a NF/Fatura exata
        // e declarar, de forma forte, que os serviços foram conferidos/prestados/atestados.
        const FILTRO_CI_ATESTE = /(?:^|\b)CI(?:\b|\s)|comunica[cç][aã]o\s+interna/i;
        const CONFIRMA_CI_ATESTE = /(?:servi[cç]os?|objeto)[^]{0,180}?(?:foram\s+)?(?:conferidos?|atestados?|efetivamente\s+prestados?|recebidos?)[^]{0,180}?(?:conformidade|prestados?|executados?|acordado)|(?:atesto|atestamos|certifico|informo)[^]{0,220}?(?:servi[cç]os?|objeto)[^]{0,180}?(?:prestados?|executados?|recebidos?|conferidos?)/i;
        const MAX_TRDS = 2;   // no máximo 2 TRDs cegos por processo; orçamento total limita ainda mais

        const anunciarVivo = () => { try { GM_setValue(CHAVES.vivo, Date.now()); } catch (e) {} };
        anunciarVivo();
        setInterval(anunciarVivo, 2000);

        const CACHE_FICHAS = new Map();     // "22725/2026" → ficha
        const CACHE_FICHAS_EM_CURSO = new Map(); // deduplica GET simultâneo da mesma ficha
        const CACHE_TRD_DOC = new Map();    // "proc|DOC|rowKey" → PDF já baixado/parseado
        const CACHE_TRD_NOTA = new Map();   // "proc|NF" → DOC já confirmado (inclui TRDs com várias NFs)

        // A certidão da providência referencia o DOC do TRD, não a nota. Num TRD que
        // cobre várias NFs (Unimed: 8 notas no DOC 437), o vínculo PODE ser o mesmo
        // para todas — mas só quando a certidão cita o DOC diretamente. Ver v11.38.1.
        const CACHE_SOLICITACAO_DOC = new Map();   // "proc|DOC[|NF]" → { numero, situacao, docCertidao }
        const CACHE_SOLICITACAO_NOTA = new Map();  // "proc|NF" → prova PROAD+NF antes de localizar TRD

        // v11.40.7 — cobertura da busca corrente. O worker serializa os pedidos, então
        // um único objeto ativo é suficiente e evita poluir todas as assinaturas de função.
        let _pCoberturaAtiva = null;
        function _pCoberturaInc(campo, qtd = 1) {
            if (!_pCoberturaAtiva) return;
            _pCoberturaAtiva[campo] = Number(_pCoberturaAtiva[campo] || 0) + Number(qtd || 0);
        }
        function _pResumoCobertura() {
            const c = _pCoberturaAtiva || {};
            return `cobertura: ${c.providencias || 0} providência(s) candidata(s); `
                + `${c.certidoes || 0} certidão(ões) lida(s); `
                + `${c.trdCandidatos || 0} TRD(s) listado(s) / ${c.trdPdfs || 0} PDF(s) de TRD lido(s); `
                + `${c.genericosCandidatos || 0} documento(s) genérico(s) candidato(s) / ${c.genericosPdfs || 0} PDF(s) lido(s)`
                + ((c.genericosSemTexto || 0) ? `; ${c.genericosSemTexto} sem camada de texto` : '');
        }

        // Texto já extraído de uma certidão, por idArquivo. Guarda a EVIDÊNCIA, nunca
        // o veredito: cada nota revalida o seu próprio bloco sobre este texto. Assim
        // oito notas fazem oito validações independentes com um único download.
        const CACHE_CERTIDAO_TEXTO = new Map();    // idArquivo → texto do PDF
        const CACHE_MEDICAO_DOC = new Map();  // fallback: Relatório de Medição já lido
        const CACHE_MEDICAO_NOTA = new Map(); // "proc|NF" → relatório confirmado
        const CACHE_CI_DOC = new Map();       // "proc|DOC|rowKey" → PDF/texto/assinaturas do CI
        const CACHE_CI_NOTA = new Map();      // "proc|NF" → CI de ateste confirmado
        const MAX_PROVIDENCIAS_RAPIDAS = 4;
        // A ficha do principal pode ser mais pesada do que uma providência. Ela agora é
        // fallback, portanto pode ter um pouco mais de tolerância sem travar o caminho rápido.
        const TIMEOUT_FICHA_MS = 4200;
        const TIMEOUT_LISTA_MS = 2200;
        const TIMEOUT_POSTBACK_MS = 2800;
        const TIMEOUT_PDF_MS = 3200;

        async function _pFetchRapido(url, options = {}, timeoutMs = 2500, rotulo = 'requisição') {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                return await fetch(url, { ...options, signal: controller.signal });
            } catch (e) {
                if (e?.name === 'AbortError') {
                    throw new Error(`${rotulo} excedeu ${timeoutMs} ms`);
                }
                throw e;
            } finally {
                clearTimeout(timer);
            }
        }

        function _pProcessoAtualDaPagina() {
            try {
                // Em aba recém-aberta pelo SIGEO, o script inicia em document-start,
                // antes de existir body. A URL direta da ficha já é suficiente para
                // identificar o processo alvo nesse primeiro instante.
                let pelaUrl = null;
                try {
                    const u = new URL(location.href);
                    const n = u.searchParams.get('numeroProtocolo');
                    const a = u.searchParams.get('numeroAno');
                    if (n && a) pelaUrl = _pProc(`${n}/${a}`);
                } catch (_) {}

                if (!document?.body) return pelaUrl;

                // Depois que a página carregou, o cabeçalho visível prevalece, pois
                // navegações AJAX do PROAD podem deixar a URL defasada.
                const texto = String(document.body.innerText || '').replace(/\s+/g, ' ');
                const semOriginal = texto
                    .replace(/PROAD\s+ORIGINAL\s+n\.?\s*\d{1,6}\s*\/\s*20\d{2}/ig, ' ')
                    .replace(/PROAD\s+DE\s+ORIGEM\s+n\.?\s*\d{1,6}\s*\/\s*20\d{2}/ig, ' ');

                const padroes = [
                    /\bFicha\s+do\s+Processo[^]{0,180}?\bPROAD\s+n\.?\s*(\d{1,6}\s*\/\s*20\d{2})/i,
                    /\bPROAD\s+n\.?\s*(\d{1,6}\s*\/\s*20\d{2})/i
                ];
                for (const re of padroes) {
                    const m = semOriginal.match(re);
                    if (m) {
                        const p = _pProc(m[1]);
                        if (p) return p;
                    }
                }
                return pelaUrl;
            } catch (_) {
                return null;
            }
        }

        async function _pAguardarProcessoPronto(alvo, timeoutMs = 5000) {
            const chave = _pProc(alvo);
            const limite = Date.now() + timeoutMs;
            while (Date.now() < limite) {
                const atual = _pProcessoAtualDaPagina();
                if (atual === chave && document?.body) {
                    // Não exige data-rk aqui. Basta a área de documentos ter surgido;
                    // proadListarDocumentos() possui fallbacks próprios.
                    const txt = String(document.body.innerText || '');
                    if (/Documentos/i.test(txt) && document.readyState !== 'loading') return true;
                }
                await _pPausa(80);
            }
            return _pProcessoAtualDaPagina() === chave && !!document?.body;
        }

        function _pFichaAtualDoProcesso(chave) {
            try {
                const alvo = _pProc(chave);
                if (!alvo || _pProcessoAtualDaPagina() !== alvo || !document?.body) return null;
                return {
                    url: location.href,
                    html: document.documentElement?.outerHTML || '',
                    doc: document,
                    origemDomAtual: true
                };
            } catch (_) {
                return null;
            }
        }

        async function lerFicha(numero, ano, opcoes = null) {
            const chave = `${Number(numero)}/${ano}`;
            const forcarFetch = !!opcoes?.forcarFetch;

            // v11.36.18 — modo de recuperação após dynamiccontent 404:
            // NÃO consulta o DOM vivo e NÃO reutiliza CACHE_FICHAS.
            // A ficha precisa vir de um GET real para obter ViewState/form atuais
            // e permitir um rowSelect sintético independente do viewer já aberto.
            if (forcarFetch) {
                const url = `${location.origin}/proad/pages/fichadoprocesso.xhtml`
                    + `?faces-redirect=true&numeroProtocolo=${numero}&numeroAno=${ano}`
                    + `&_trdRetry=${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

                const r = await _pFetchRapido(
                    url,
                    { credentials: 'include', cache: 'no-store' },
                    TIMEOUT_FICHA_MS,
                    `ficha fresca ${chave}`
                );
                if (!r.ok) throw new Error(`ficha fresca HTTP ${r.status}`);

                const html = await r.text();
                const ficha = {
                    url,
                    html,
                    doc: new DOMParser().parseFromString(html, 'text/html'),
                    origemFetchForcado: true
                };
                CACHE_FICHAS.set(chave, ficha);
                return ficha;
            }

            const fichaAtual = _pFichaAtualDoProcesso(chave);
            if (fichaAtual) {
                CACHE_FICHAS.set(chave, fichaAtual);
                return fichaAtual;
            }
            if (CACHE_FICHAS.has(chave)) return CACHE_FICHAS.get(chave);
            if (CACHE_FICHAS_EM_CURSO.has(chave)) return await CACHE_FICHAS_EM_CURSO.get(chave);

            const promessa = (async () => {
                const url = `${location.origin}/proad/pages/fichadoprocesso.xhtml`
                    + `?faces-redirect=true&numeroProtocolo=${numero}&numeroAno=${ano}`;
                const r = await _pFetchRapido(url, { credentials: 'include' }, TIMEOUT_FICHA_MS, `ficha ${chave}`);
                if (!r.ok) throw new Error(`ficha HTTP ${r.status}`);
                const html = await r.text();
                const ficha = { url, html, doc: new DOMParser().parseFromString(html, 'text/html') };
                CACHE_FICHAS.set(chave, ficha);
                return ficha;
            })();

            CACHE_FICHAS_EM_CURSO.set(chave, promessa);
            try {
                return await promessa;
            } finally {
                CACHE_FICHAS_EM_CURSO.delete(chave);
            }
        }

        // ── Índice das providências da seção ───────────────────────────────────
        // Fallback para quando não há PROAD Principal utilizável. A busca principal
        // de Saúde usa o Cadastro de Credenciados; esta lista só entra como rede de segurança.
        const LISTAS_PROVIDENCIAS = [
            '/proad/pages/estoutratando.xhtml',
            '/proad/pages/minhasareastratando.xhtml'
        ];
        let _indiceProvidencias = null;

        function _pExtrairProvidenciasDeDocumento(d) {
            const itens = [];
            for (const tr of d.querySelectorAll('tr')) {
                const t = tr.textContent.replace(/\s+/g, ' ').trim();
                const numero = (t.match(/(\d{3,6}\/20\d{2})/) || [])[1];
                if (!numero) continue;
                itens.push({
                    numero,
                    origem: (t.match(/(?:Originad[ao]\s+no\s+PROAD|PROAD\s+de\s+origem)\s*n\.?[ºo°]?\s*(\d+\/20\d{2})/i) || [])[1] || null,
                    area: (t.match(/para\s+(SLD[CS])\s+-/) || [])[1] || null,
                    texto: t
                });
            }
            return itens;
        }

        async function carregarIndiceProvidencias(forcarAtualizacao = false) {
            if (_indiceProvidencias && !forcarAtualizacao) return _indiceProvidencias;
            const encontradas = new Map();

            // As duas listas são independentes: carregar em paralelo evita somar dois
            // timeouts quando uma delas estiver lenta. Em uma REVALIDAÇÃO negativa, não
            // reutiliza o DOM nem o cache do navegador: documentos/providências podem ter
            // sido juntados depois que a aba worker foi aberta.
            const respostas = await Promise.allSettled(LISTAS_PROVIDENCIAS.map(async caminho => {
                // No caminho normal, o DOM atual é o atalho mais rápido. No refresh forçado,
                // faz GET real para enxergar providências criadas após a abertura da aba.
                if (!forcarAtualizacao && location.pathname === caminho) {
                    return { caminho, html: document.documentElement.outerHTML };
                }
                const r = await _pFetchRapido(
                    location.origin + caminho,
                    { credentials: 'include', cache: forcarAtualizacao ? 'no-store' : 'default' },
                    TIMEOUT_LISTA_MS,
                    `lista ${caminho}${forcarAtualizacao ? ' (atualização)' : ''}`
                );
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return { caminho, html: await r.text() };
            }));

            for (const resp of respostas) {
                if (resp.status !== 'fulfilled') {
                    console.warn('[PROAD worker] lista:', resp.reason?.message || resp.reason);
                    continue;
                }
                const { html } = resp.value;
                const d = new DOMParser().parseFromString(html, 'text/html');
                for (const item of _pExtrairProvidenciasDeDocumento(d)) {
                    if (!item.numero || encontradas.has(item.numero)) continue;
                    // Estas páginas são listas de providências atualmente em tratamento.
                    // Pela regra de negócio, somente elas podem servir de Solicitação.
                    item.situacao = 'Em Aberto';
                    item.emAberto = true;
                    encontradas.set(item.numero, item);
                }
            }

            _indiceProvidencias = [...encontradas.values()];
            console.log(`[PROAD worker] índice: ${_indiceProvidencias.length} providência(s)`);
            return _indiceProvidencias;
        }

        async function _pProvidenciasVinculadasPeloIndice(chavePrincipal, numeroNota, cnpj) {
            const principal = _pProc(chavePrincipal);
            if (!principal) return [];

            const esc = principal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const rePrincipal = new RegExp(`(^|\\D)${esc.replace('/', '\\/')}(\\D|$)`);
            const filtrarLigadas = lista => (lista || []).filter(p => {
                if (_pProc(p.origem) === principal) return true;
                if (_pProc(p.numero) === principal) return false;
                return rePrincipal.test(String(p.texto || ''));
            });

            // Caminho realmente instantâneo: antes de qualquer fetch, olha a própria página
            // do trabalhador. Se a providência vinculada já está visível, segue direto para ela.
            const visiveis = LISTAS_PROVIDENCIAS.includes(location.pathname)
                ? filtrarLigadas(_pExtrairProvidenciasDeDocumento(document).map(p => ({
                    ...p, situacao: 'Em Aberto', emAberto: true
                })))
                : [];
            if (visiveis.length) {
                return _pOrdenarProvidenciasRapido(
                    visiveis, _pNotaDeReferencia(numeroNota), cnpj
                ).slice(0, MAX_PROVIDENCIAS_RAPIDAS);
            }

            let todas = [];
            try {
                todas = await carregarIndiceProvidencias();
            } catch (e) {
                console.warn('[PROAD worker] índice de providências indisponível:', e.message);
                return [];
            }

            let ligadas = filtrarLigadas(todas);

            // v11.40.3 — o índice é mantido em memória enquanto a aba worker permanece
            // aberta. Se nenhuma providência do principal aparece, atualiza UMA vez as
            // listas reais antes de concluir que não há vínculo. Isso cobre solicitações
            // criadas durante o expediente sem transformar toda consulta em fetch extra.
            if (!ligadas.length) {
                try {
                    console.log(`[PROAD worker] ${principal}: nenhuma providência vinculada no índice em memória; atualizando o índice uma vez`);
                    const atualizadas = await carregarIndiceProvidencias(true);
                    ligadas = filtrarLigadas(atualizadas);
                    if (ligadas.length) {
                        console.log(`[PROAD worker] ${principal}: atualização encontrou ${ligadas.length} providência(s) vinculada(s)`);
                    }
                } catch (e) {
                    console.warn(`[PROAD worker] ${principal}: falha ao atualizar índice de providências:`, e?.message || e);
                }
            }

            return _pOrdenarProvidenciasRapido(
                ligadas,
                _pNotaDeReferencia(numeroNota),
                cnpj
            ).slice(0, MAX_PROVIDENCIAS_RAPIDAS);
        }

        function _pPontuarProvidencia(prov, nota, cnpj) {
            const texto = String(prov?.texto || '');
            let pontos = 0;
            if (nota && proadDescricaoMencionaNota(texto, nota)) pontos += 10000;
            const cnpjLimpo = _pSoDigitos(cnpj);
            if (cnpjLimpo && _pSoDigitos(texto).includes(cnpjLimpo)) pontos += 5000;
            if (prov?.emAberto) pontos += 500;
            const m = String(prov?.numero || '').match(/^(\d+)\/(20\d{2})$/);
            if (m) {
                if (Number(m[2]) === new Date().getFullYear()) pontos += 100;
                pontos += Math.min(Number(m[1]) / 100000, 0.99);
            }
            return pontos;
        }

        function _pOrdenarProvidenciasRapido(providencias, nota, cnpj) {
            return [...(providencias || [])].sort((a, b) => {
                const d = _pPontuarProvidencia(b, nota, cnpj) - _pPontuarProvidencia(a, nota, cnpj);
                if (d) return d;
                const nb = Number((String(b.numero || '').match(/^(\d+)/) || [0, 0])[1]);
                const na = Number((String(a.numero || '').match(/^(\d+)/) || [0, 0])[1]);
                return nb - na;
            });
        }

        // Sem PROAD principal, a chave passa a ser nota + CNPJ. O número da nota
        // costuma estar na própria descrição ("..._NF_2026_153"), então dá para
        // escolher onde entrar antes de baixar qualquer PDF.
        async function procurarTRDPorNotaECnpj(numeroNota, cnpj, tetoPdfs) {
            const nota = _pNotaDeReferencia(numeroNota);
            const cnpjLimpo = _pSoDigitos(cnpj);
            const orcamento = { restante: Math.max(1, Number(tetoPdfs) || 4) };
            if (!nota) return { encontrado: false, motivo: 'sem número de nota para procurar' };

            const todas = await carregarIndiceProvidencias();
            if (!todas.length) return { encontrado: false, motivo: 'nenhuma providência nas listas da seção' };

            const ordenadas = _pOrdenarProvidenciasRapido(todas, nota, cnpjLimpo);
            const fortes = ordenadas.filter(p => _pPontuarProvidencia(p, nota, cnpjLimpo) >= 5000);
            const fila = (fortes.length ? fortes : ordenadas).slice(0, MAX_PROVIDENCIAS_RAPIDAS);

            const alvosFortes = [], alvosCegos = [];
            for (const prov of fila) {
                try {
                    const [n, a] = prov.numero.split('/');
                    const ficha = await lerFicha(n, a);
                    const trds = proadListarDocumentos(ficha.doc)
                        .filter(d => FILTRO_TRD.test(d.descricao))
                        .sort((x, y) => Number(y.numero || 0) - Number(x.numero || 0));
                    for (const doc of trds) {
                        const alvo = { prov, ficha, doc };
                        (proadDescricaoMencionaNota(doc.descricao, nota) ? alvosFortes : alvosCegos).push(alvo);
                    }
                } catch (e) {
                    console.warn(`[PROAD worker] não foi possível ler a ficha ${prov.numero}:`, e.message);
                }
            }

            const candidatos = alvosFortes.length ? alvosFortes : alvosCegos;
            const incertosSemCnpj = [];
            for (const alvo of candidatos) {
                if (orcamento.restante <= 0) break;
                try {
                    const analisado = await analisarDocumentoTRD(alvo.prov.numero, alvo.ficha, alvo.doc, orcamento);
                    if (!analisado || analisado.esgotado || !analisado.valido) continue;
                    const { trd } = analisado;
                    if (!trd.notas.includes(nota)) continue;
                    if (cnpjLimpo && trd.cnpj && trd.cnpj !== cnpjLimpo) continue;

                    const registro = montarRegistroTRD(analisado, alvo.prov.numero, alvo.doc,
                        `providência ${alvo.prov.numero}${alvo.prov.origem ? ` (origem ${alvo.prov.origem})` : ''} — localizada por nota + CNPJ`,
                        alvo.prov.numero, nota);
                    registro.casouPelaNota = true;
                    registro.buscaSemProadPrincipal = true;
                    if (cnpjLimpo && !trd.cnpj) {
                        registro.avisoCnpj = 'NF confere, mas o CNPJ não pôde ser lido no TRD; confira manualmente';
                        incertosSemCnpj.push(registro);
                        continue;
                    }
                    return registro;
                } catch (e) {
                    console.warn(`[PROAD worker] ${alvo.prov.numero} DOC ${alvo.doc.numero}:`, e.message);
                }
            }

            if (incertosSemCnpj.length === 1) return incertosSemCnpj[0];
            if (incertosSemCnpj.length > 1) return {
                encontrado: false,
                motivo: `mais de um TRD menciona a nota ${nota}, mas o CNPJ não pôde ser confirmado`
            };
            return {
                encontrado: false,
                motivo: `nota ${nota} não localizada na busca rápida (${fila.length} providência(s), até ${Number(tetoPdfs) || 4} PDF(s))`
            };
        }


        function _pDecodificarEntidadesHtml(s) {
            return String(s || '')
                .replace(/&amp;/gi, '&')
                .replace(/&quot;/gi, '"')
                .replace(/&#39;/gi, "'")
                .replace(/&lt;/gi, '<')
                .replace(/&gt;/gi, '>');
        }

        function _pResolverUrlSemSuperDecodificar(valor, base = location.href) {
            if (!valor) return null;
            let s = _pDecodificarEntidadesHtml(valor).trim();
            if (/^(?:blob:|data:application\/pdf)/i.test(s)) return s;
            if (/^javascript:|^about:/i.test(s)) return null;
            try { return new URL(s, base).href; } catch (_) { return null; }
        }

        function _pArquivoDoViewer(viewerUrl, base = location.href) {
            try {
                const u = new URL(_pDecodificarEntidadesHtml(viewerUrl), base);
                if (!u.searchParams.has('file')) return null;

                // URLSearchParams.get() JÁ faz a decodificação necessária do parâmetro.
                // Não chamar decodeURIComponent novamente: tokens/URLs assinadas podem
                // conter %2F, %2B, %3D etc. e a superdecodificação causa HTTP 404.
                let arquivo = u.searchParams.get('file');
                if (!arquivo) return null;

                // Alguns viewers do PROAD deixam parâmetros que pertencem ao arquivo
                // fora do valor "file". Reanexa parâmetros não pertencentes ao PDF.js.
                const paramsViewer = new Set([
                    'file','page','zoom','pagemode','nameddest','search','phrase',
                    'locale','sidebarView','scrollMode','spreadMode'
                ]);
                const extras = [];
                for (const [k,v] of u.searchParams.entries()) {
                    if (!paramsViewer.has(k)) extras.push([k,v]);
                }

                let urlArquivo = _pResolverUrlSemSuperDecodificar(arquivo, u.href);
                if (!urlArquivo) return null;
                if (extras.length) {
                    const f = new URL(urlArquivo);
                    for (const [k,v] of extras) {
                        if (!f.searchParams.has(k)) f.searchParams.append(k,v);
                    }
                    urlArquivo = f.href;
                }
                return urlArquivo;
            } catch (_) { return null; }
        }

        function _pNormalizarUrlPdfVisivel(valor, base = location.href) {
            if (!valor) return null;
            const s = _pDecodificarEntidadesHtml(valor).trim();
            if (/^(?:blob:|data:application\/pdf)/i.test(s)) return s;

            const urlViewer = _pResolverUrlSemSuperDecodificar(s, base);
            if (!urlViewer) return null;

            const arquivo = _pArquivoDoViewer(urlViewer, base);
            if (arquivo) return arquivo;

            // Pode ser PDF direto ou servlet/endpoint sem extensão.
            if (/^https?:|^blob:/i.test(urlViewer)) return urlViewer;
            return null;
        }

        function _pEhReferenciaPdfProvavel(valor, base = location.href) {
            if (!valor) return false;
            const s = _pDecodificarEntidadesHtml(String(valor)).trim();
            if (/^(?:blob:|data:application\/pdf)/i.test(s)) return true;

            let u;
            try { u = new URL(s, base); } catch (_) { return false; }

            // O documento do PROAD é servido pelo próprio PROAD. Nunca segue
            // links de menu, portal, Keycloak, logout ou outros hosts.
            if (u.origin !== location.origin) return false;

            const alvo = `${u.pathname}${u.search}`.toLowerCase();
            return (
                /\.pdf(?:$|[?#])/i.test(alvo)
                || /\/documentviewer\//i.test(alvo)
                || /pdfviewer\.html\.xhtml/i.test(alvo)
                || /dynamiccontent\.properties\.xhtml/i.test(alvo)
                || u.searchParams.has('arquivoProtocoloSelecionadoRandomUuid')
                || u.searchParams.has('pfdrid')
                || u.searchParams.has('file')
            );
        }

        function _pCandidatosPdfDoTexto(texto, base = location.href) {
            const saida = [];
            const vistos = new Set();
            const adicionar = (v, b = base) => {
                if (!v || !_pEhReferenciaPdfProvavel(v, b)) return;
                const bruto = _pDecodificarEntidadesHtml(v).trim();
                const viewer = _pResolverUrlSemSuperDecodificar(bruto, b);
                if (viewer) {
                    const arquivo = _pArquivoDoViewer(viewer, b);
                    for (const u of [arquivo, viewer]) {
                        if (u && _pEhReferenciaPdfProvavel(u, b) && !vistos.has(u)) {
                            vistos.add(u); saida.push(u);
                        }
                    }
                    return;
                }
                const n = _pNormalizarUrlPdfVisivel(bruto, b);
                if (n && _pEhReferenciaPdfProvavel(n, b) && !vistos.has(n)) {
                    vistos.add(n); saida.push(n);
                }
            };

            const bruto = String(texto || '');

            // 1) Resposta partial-response JSF: cada <update> costuma conter CDATA HTML.
            try {
                const xml = new DOMParser().parseFromString(bruto, 'application/xml');
                for (const up of xml.querySelectorAll('update')) {
                    const html = up.textContent || '';
                    const d = new DOMParser().parseFromString(html, 'text/html');
                    for (const el of d.querySelectorAll('embed[src], object[data], iframe[src]')) {
                        adicionar(el.getAttribute('src') || el.getAttribute('data'), base);
                    }
                    for (const a of d.querySelectorAll('a[href]')) {
                        const h = a.getAttribute('href');
                        if (_pEhReferenciaPdfProvavel(h, base)) adicionar(h, base);
                    }
                }
            } catch (_) {}

            // 2) HTML normal/intermediário.
            try {
                const d = new DOMParser().parseFromString(bruto, 'text/html');
                for (const el of d.querySelectorAll('embed[src], object[data], iframe[src]')) {
                    adicionar(el.getAttribute('src') || el.getAttribute('data'), base);
                }
                for (const a of d.querySelectorAll('a[href]')) {
                    const h = a.getAttribute('href');
                    if (_pEhReferenciaPdfProvavel(h, base)) adicionar(h, base);
                }
            } catch (_) {}

            // 3) Strings/atributos escapados presentes em scripts ou XML.
            const limpo = _pDecodificarEntidadesHtml(bruto).replace(/\\\//g, '/');
            const regexUrls = /(?:https?:\/\/[^\s"'<>]+|\/[A-Za-z0-9_./%-]+(?:\?[^\s"'<>]+)?)/g;
            for (const m of limpo.matchAll(regexUrls)) {
                const v = m[0];
                if (_pEhReferenciaPdfProvavel(v, base)) adicionar(v, base);
            }

            // 4) Caso clássico do PDF.js em que só conseguimos ver "file=...".
            // Captura até aspas/markup, NÃO para no primeiro '&', para não truncar token.
            for (const m of limpo.matchAll(/(?:[?&]|\b)file=([^"'<>\s]+)/gi)) {
                let f = m[1].replace(/[),;]+$/,'');
                // Se vier percent-encoded do raw text, uma única decodificação é suficiente.
                try { f = decodeURIComponent(f); } catch (_) {}
                adicionar(f, base);
            }

            return saida;
        }

        function _pUrlPdfVisivel(doc) {
            try {
                const saida = [];
                const vistos = new Set();
                const adicionar = (v, base = location.href) => {
                    if (!v) return;
                    const viewer = _pResolverUrlSemSuperDecodificar(v, base);
                    const arquivo = viewer ? _pArquivoDoViewer(viewer, base) : null;
                    for (const u of [arquivo, viewer, _pNormalizarUrlPdfVisivel(v, base)]) {
                        if (u && !vistos.has(u)) { vistos.add(u); saida.push(u); }
                    }
                };

                const els = [...doc.querySelectorAll('embed[src], object[data], iframe[src]')];
                els.sort((a, b) => ((b.offsetParent !== null) ? 1 : 0) - ((a.offsetParent !== null) ? 1 : 0));
                for (const el of els) adicionar(el.getAttribute('src') || el.getAttribute('data'));
                for (const a of doc.querySelectorAll('a[href]')) {
                    const h = a.getAttribute('href');
                    if (/pdf|download|documento|arquivo|file=|visualiz/i.test(h || '')) adicionar(h);
                }

                if (saida.length) return saida[0];
                const candidatos = _pCandidatosPdfDoTexto(doc.documentElement?.innerHTML || '', location.href);
                return candidatos[0] || null;
            } catch (_) { return null; }
        }

        function _pLinhaSelecionada(row) {
            if (!row) return false;
            return row.getAttribute('aria-selected') === 'true'
                || row.classList.contains('ui-state-highlight')
                || row.classList.contains('p-highlight')
                || !!row.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked');
        }

        async function _pSelecionarNoDomVivo(ficha, candidato) {
            if (!ficha?.origemDomAtual || ficha.doc !== document) return null;
            const rowKey = typeof candidato === 'object' ? candidato?.rowKey : candidato;
            const numeroDoc = typeof candidato === 'object' ? String(candidato?.numero || '') : '';
            const descricaoDoc = typeof candidato === 'object' ? String(candidato?.descricao || '') : '';
            const rows = [...document.querySelectorAll('tr')];
            let row = rowKey ? rows.find(tr => String(tr.getAttribute('data-rk') || tr.querySelector('[data-rk]')?.getAttribute('data-rk') || '') === String(rowKey)) : null;
            if (!row && numeroDoc) row = rows.find(tr => { const t=(tr.textContent||'').replace(/\s+/g,' ').trim(); return new RegExp(`(^|\\D)${numeroDoc.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(\\D|$)`).test(t) && (!descricaoDoc || t.includes(descricaoDoc.slice(0,40))); });
            if (!row) return null;

            // Se o DOC já está selecionado no PROAD (como o DOC 323 do caso da NF 172),
            // usa diretamente o PDF que o próprio PROAD já carregou.
            const urlAntes = _pUrlPdfVisivel(document);
            if (_pLinhaSelecionada(row) && urlAntes) return urlAntes;

            // Fallback robusto para a página viva: deixa o próprio PrimeFaces executar
            // o rowSelect real, em vez de reconstruir manualmente o postback.
            try {
                const alvoClique = row.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]')
                    || row.querySelector('td:nth-child(3)')
                    || row;
                alvoClique.dispatchEvent(new MouseEvent('click', {
                    bubbles: true, cancelable: true, view: window
                }));
            } catch (_) {
                try { row.click(); } catch (_) { return null; }
            }

            const limite = Date.now() + 1800;
            while (Date.now() < limite) {
                await new Promise(r => setTimeout(r, 60));
                const urlAgora = _pUrlPdfVisivel(document);
                const selecionou = _pLinhaSelecionada(row);
                if (urlAgora && (selecionou || urlAgora !== urlAntes)) return urlAgora;
            }
            return null;
        }

        async function selecionar(ficha, candidato) {
            const doc = ficha.doc;
            const rowKey = typeof candidato === 'object' ? candidato?.rowKey : candidato;

            // Preferência absoluta quando estamos na própria ficha aberta no navegador:
            // usa o viewer/rowSelect real do PROAD. Isso evita diferenças de ViewState,
            // action e componentes JSF entre processos.
            const urlDomVivo = await _pSelecionarNoDomVivo(ficha, candidato);
            if (urlDomVivo) return urlDomVivo;

            // A linha é a âncora mais confiável. Em páginas atualizadas parcialmente
            // pelo JSF alguns ids internos mudam, mas data-rk permanece sendo a chave
            // usada pelo rowSelect.
            const row = [...doc.querySelectorAll('tr[data-rk]')]
                .find(tr => String(tr.getAttribute('data-rk')) === String(rowKey));

            const elDesc = row?.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]')
                || doc.querySelector('[id$="docDescricao"], [id$="descricaoDocumento"]');

            if (!row && !elDesc) throw new Error('linha do documento não encontrada');

            const form = row?.closest('form') || elDesc?.closest('form');
            if (!form) throw new Error('formulário da lista de documentos não encontrado');

            // Mantém o id que já funciona nos layouts antigos; se o wrapper
            // panelListaDocumentos não existir, sobe da linha até o componente
            // PrimeFaces que efetivamente contém a tabela.
            let componenteTabela = elDesc?.closest('[id$="panelListaDocumentos"]') || null;
            if (!componenteTabela && row) {
                const tabela = row.closest('table[id]');
                if (tabela) {
                    let idTabela = tabela.id.replace(/_data$/, '');
                    componenteTabela = doc.getElementById(idTabela) || tabela;
                }
            }
            if (!componenteTabela) throw new Error('componente da lista de documentos não encontrado');

            const idTabela = componenteTabela.id.replace(/_data$/, '');
            const idForm = form.id;
            const viewState = form.querySelector('input[name="jakarta.faces.ViewState"]')
                || doc.querySelector('input[name="jakarta.faces.ViewState"]');
            if (!viewState?.value) throw new Error('ViewState do PROAD não encontrado');

            const p = new URLSearchParams({
                'jakarta.faces.partial.ajax': 'true',
                'jakarta.faces.source': idTabela,
                'jakarta.faces.partial.execute': idTabela,
                'jakarta.faces.partial.render': '@all',
                'jakarta.faces.behavior.event': 'rowSelect',
                'jakarta.faces.partial.event': 'rowSelect',
                [`${idTabela}_instantSelectedRowKey`]: rowKey,
                [`${idTabela}_selection`]: rowKey,
                [idForm]: idForm,
                'jakarta.faces.ViewState': viewState.value
            });

            // IMPORTANTE: em navegação JSF a location.href pode não acompanhar a
            // ficha visível. O POST precisa ir para a ACTION do formulário atual.
            let destino = form.getAttribute('action') || ficha.url || location.href;
            try { destino = new URL(destino, location.origin).href; } catch (_) {}

            const r = await _pFetchRapido(destino, {
                method: 'POST', credentials: 'include',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest'
                },
                body: p.toString()
            }, TIMEOUT_POSTBACK_MS, 'seleção do documento TRD');
            if (!r.ok) throw new Error(`postback HTTP ${r.status}`);
            const resposta = await r.text();

            // Não escolhe uma única URL por regex. O PROAD pode devolver viewer +
            // endpoint assinado com query/token. Preserva todos os candidatos e deixa
            // baixarPdf() confirmar qual deles realmente começa com %PDF.
            const candidatosPdf = _pCandidatosPdfDoTexto(resposta, destino);

            // NUNCA injeta o viewer que está aberto no DOM quando "ficha" veio de fetch.
            // O DOM pode estar mostrando outro processo/DOC (ex.: TRD DOC 323 do principal),
            // cujo dynamiccontent/RandomUuid é transitório e pode estar expirado.
            // Para ficha viva, _pSelecionarNoDomVivo() já foi tentado no início da função.
            if (!candidatosPdf.length) throw new Error('resposta sem URL de PDF');
            return { candidatosPdf, origem: 'postback', rowKey: candidato?.rowKey || '' };
        }

        // COMPROVADO em 22/08/2026 (9 testes, 3 processos de anos diferentes):
        // o data-rk da linha do documento É o idArquivo, e
        //     /proad/pages/exibirarquivo?idArquivo=<data-rk>
        // devolve 200 application/pdf sem postback, ViewState, dynamiccontent ou uuid.
        // Este é o caminho principal; o mecanismo antigo continua como fallback.
        async function baixarPdfDireto(rowKey) {
            if (!rowKey || !/^\d+$/.test(String(rowKey))) return null;
            const url = `${location.origin}/proad/pages/exibirarquivo?idArquivo=${rowKey}`;
            try {
                const r = await _pFetchRapido(url, { credentials: 'include' },
                    TIMEOUT_PDF_MS, 'download direto do PDF');
                if (!r.ok) {
                    console.log(`[PROAD worker] direto: idArquivo=${rowKey} → HTTP ${r.status}`);
                    return null;
                }
                const buf = await r.arrayBuffer();
                const inicio = new TextDecoder().decode(new Uint8Array(buf).slice(0, 5));
                if (!inicio.startsWith('%PDF')) {
                    console.log(`[PROAD worker] direto: idArquivo=${rowKey} → não é PDF`);
                    return null;
                }
                return buf;
            } catch (e) {
                console.log(`[PROAD worker] direto: idArquivo=${rowKey} → ${e.message}`);
                return null;
            }
        }

        async function baixarPdf(referencia, profundidade = 0, visitados = null) {
            if (!referencia) throw new Error('URL do PDF não encontrada');
            if (!visitados) visitados = new Set();

            // Caminho direto: dispensa toda a cadeia JSF quando há rowKey.
            if (profundidade === 0 && referencia && typeof referencia === 'object' && referencia.rowKey) {
                const direto = await baixarPdfDireto(referencia.rowKey);
                if (direto) return direto;
            }

            let candidatos = [];
            if (typeof referencia === 'string') candidatos = [referencia];
            else if (Array.isArray(referencia)) candidatos = referencia;
            else if (Array.isArray(referencia.candidatosPdf)) candidatos = referencia.candidatosPdf;
            else if (referencia.url) candidatos = [referencia.url];

            candidatos = candidatos.filter(Boolean);
            let ultimoErro = null;
            let erro404Dynamic = null;

            for (const bruto of candidatos) {
                const url = _pNormalizarUrlPdfVisivel(bruto, location.href) || bruto;
                if (!url || visitados.has(url)) continue;
                visitados.add(url);

                try {
                    if (/^data:application\/pdf/i.test(url)) {
                        const b64 = url.split(',')[1] || '';
                        const bin = atob(b64);
                        const arr = new Uint8Array(bin.length);
                        for (let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
                        return arr.buffer;
                    }

                    const r = await _pFetchRapido(url, { credentials: 'include' }, TIMEOUT_PDF_MS, 'download do TRD');
                    if (!r.ok) {
                        ultimoErro = new Error(`PDF HTTP ${r.status}`);
                        if (r.status === 404 && /dynamiccontent\.properties\.xhtml/i.test(url)) {
                            erro404Dynamic = new Error(`PDF HTTP 404 dynamiccontent`);
                            erro404Dynamic.url = url;
                        }
                        console.warn(`[PROAD worker] candidato de PDF falhou HTTP ${r.status}: ${url}`);
                        continue;
                    }

                    const buf = await r.arrayBuffer();
                    const bytes = new Uint8Array(buf);
                    const inicio = new TextDecoder().decode(bytes.slice(0, 8));
                    if (inicio.startsWith('%PDF')) return buf;

                    // HTML/viewer intermediário: extrai TODAS as URLs candidatas e tenta.
                    if (profundidade < 3) {
                        const tipo = r.headers?.get?.('content-type') || '';
                        if (/html|xml|text|javascript/i.test(tipo) || inicio.startsWith('<!DOCT') || inicio.startsWith('<html') || inicio.startsWith('<?xml')) {
                            const textoResp = new TextDecoder('utf-8').decode(bytes);
                            const proximos = _pCandidatosPdfDoTexto(textoResp, url)
                                .filter(u => !visitados.has(u));
                            if (proximos.length) {
                                try {
                                    return await baixarPdf(proximos, profundidade + 1, visitados);
                                } catch (e) {
                                    ultimoErro = e;
                                    if (/\bPDF HTTP 404(?: dynamiccontent)?\b/i.test(String(e?.message || e || ''))) {
                                        erro404Dynamic = e;
                                    }
                                }
                            }
                        }
                    }

                    ultimoErro = new Error('resposta do viewer não contém PDF');
                } catch (e) {
                    ultimoErro = e;
                }
            }

            // Se em qualquer nível o dynamiccontent recém-gerado respondeu 404,
            // preserva esse diagnóstico. Não deixa um HTML/viewer genérico sobrescrevê-lo,
            // pois _pPdfCertidaoComRetry404 precisa deste sinal para refazer rowSelect.
            throw erro404Dynamic || ultimoErro || new Error('nenhum candidato de PDF válido');
        }

        async function _pPdfTRDComRetry404(chaveProcesso, ficha, cand) {
            const uuidDaRef = (referencia) => {
                try {
                    const candidatos = typeof referencia === 'string' ? [referencia]
                        : Array.isArray(referencia) ? referencia
                        : Array.isArray(referencia?.candidatosPdf) ? referencia.candidatosPdf
                        : referencia?.url ? [referencia.url] : [];
                    for (const bruto of candidatos) {
                        const s = String(bruto || '');
                        const m = s.match(/[?&]arquivoProtocoloSelecionadoRandomUuid=([^&#"'<>\s]+)/i);
                        if (m) return decodeURIComponent(m[1]);
                        try {
                            const u = new URL(s, location.href);
                            const v = u.searchParams.get('arquivoProtocoloSelecionadoRandomUuid');
                            if (v) return v;
                        } catch (_) {}
                    }
                } catch (_) {}
                return null;
            };

            const tentativa = async (fichaUsada, candUsado, numeroTentativa) => {
                // Atalho comprovado: idArquivo = data-rk, sem postback nenhum.
                const direto = await baixarPdfDireto(candUsado.rowKey);
                if (direto) {
                    console.log(`[PROAD worker] ${chaveProcesso} DOC ${candUsado.numero}: `
                        + `PDF direto (idArquivo=${candUsado.rowKey})`);
                    return { buf: direto, ficha: fichaUsada, cand: candUsado, uuid: null };
                }

                const ref = await selecionar(fichaUsada, candUsado);
                const uuid = uuidDaRef(ref);
                console.log(
                    `[PROAD worker] ${chaveProcesso} DOC ${candUsado.numero}: `
                    + `tentativa TRD ${numeroTentativa} (via postback)`
                    + (uuid ? ` · UUID ${uuid}` : ' · UUID não exposto')
                );
                const buf = await baixarPdf(ref);
                return { buf, ficha: fichaUsada, cand: candUsado, uuid };
            };

            let primeiraUuid404 = null;
            try {
                return await tentativa(ficha, cand, 1);
            } catch (e) {
                const msg = String(e?.message || e || '');
                if (!/\bPDF HTTP 404(?: dynamiccontent)?\b/i.test(msg)) throw e;
                try {
                    const uErro = String(e?.url || '');
                    primeiraUuid404 = (uErro.match(/[?&]arquivoProtocoloSelecionadoRandomUuid=([^&#]+)/i) || [])[1] || null;
                } catch (_) {}

                console.warn(
                    `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: dynamiccontent 404 no TRD; `
                    + `refazendo ficha + rowSelect uma única vez.`
                );

                CACHE_FICHAS.delete(chaveProcesso);
                CACHE_FICHAS_EM_CURSO.delete(chaveProcesso);
                await _pPausa(90);

                const [numero, ano] = chaveProcesso.split('/');
                const fichaNova = await lerFicha(numero, ano, { forcarFetch: true });
                console.log(
                    `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: `
                    + `ficha fresca obtida por GET forçado; DOM vivo ignorado no retry.`
                );
                const docsNovos = proadListarDocumentos(fichaNova.doc);

                const numeroAlvo = String(cand.numero || '').replace(/^0+/, '') || '0';
                const candNovo = docsNovos.find(d => {
                    const nDoc = String(d.numero || '').replace(/^0+/, '') || '0';
                    return nDoc === numeroAlvo;
                }) || docsNovos.find(d =>
                    String(d.descricao || '').trim() === String(cand.descricao || '').trim()
                );

                if (!candNovo) {
                    throw new Error(
                        `retry 404 TRD: DOC ${cand.numero} não encontrado na ficha fresca ${chaveProcesso}`
                    );
                }

                const segunda = await tentativa(fichaNova, candNovo, 2);
                if (segunda.uuid && primeiraUuid404 && segunda.uuid === primeiraUuid404) {
                    console.warn(
                        `[PROAD worker] ${chaveProcesso} DOC ${candNovo.numero}: `
                        + `ATENÇÃO — mesmo após GET forçado o UUID permaneceu igual (${segunda.uuid}).`
                    );
                }
                console.log(
                    `[PROAD worker] ${chaveProcesso} DOC ${candNovo.numero}: retry TRD após 404 concluído com sucesso.`
                );
                return segunda;
            }
        }

        async function analisarDocumentoTRD(chaveProcesso, ficha, cand, orcamento = null) {
            const chaveDoc = `${chaveProcesso}|${cand.numero || ''}|${cand.rowKey || ''}`;
            if (CACHE_TRD_DOC.has(chaveDoc)) return CACHE_TRD_DOC.get(chaveDoc);
            if (orcamento && orcamento.restante <= 0) return { esgotado: true };
            if (orcamento) orcamento.restante--;
            _pCoberturaInc('trdPdfs');

            const obtidoPdf = await _pPdfTRDComRetry404(chaveProcesso, ficha, cand);
            const buf = obtidoPdf.buf;
            const texto = await proadTextoDoPdf(buf);
            const trd = proadParseTRD(texto);
            const valido = !!(trd.semTexto || _pConfirmaConteudoTRD(texto, cand));
            const assinaturas = valido
                ? await proadExtrairAssinaturas(buf)
                : { quantidade: 0, assinaturas: [], ultimaAssinatura: null };
            const analisado = { valido, trd, assinaturas };
            CACHE_TRD_DOC.set(chaveDoc, analisado);

            if (valido) {
                console.log(
                    `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: TRD reconhecido; `
                    + `NF(s): ${(trd.notas || []).join(', ') || '(nenhuma)'}; `
                    + `competência: ${trd.competencia || '(não localizada)'}`
                );
                if ((trd.notas || []).some(n => /^\d{1,2}$/.test(String(n)))) {
                    console.warn(
                        `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: `
                        + `NF muito curta detectada após parsing (${(trd.notas || []).join(', ')}); `
                        + `possível fragmentação residual do PDF.`
                    );
                }
                for (const nf of (trd.notas || [])) {
                    CACHE_TRD_NOTA.set(`${chaveProcesso}|${nf}`, { cand, analisado });
                }
            }
            return analisado;
        }

        function montarRegistroTRD(analisado, chaveProcesso, cand, origem, solicitacaoProvidencia = null, notaAlvo = null) {
            const trd = analisado.trd || {};

            // Num TRD que agrupa notas por competência, vale a do bloco onde a nota
            // pesquisada aparece — não a primeira do documento.
            const nota = _pNotaDeReferencia(notaAlvo);
            const porNota = (nota && trd.competenciaPorNota) ? trd.competenciaPorNota[nota] : null;
            if (porNota && porNota !== trd.competencia) {
                console.log(`[PROAD worker] DOC ${cand.numero}: competência da NF ${nota} é `
                    + `${porNota} (o documento agrupa por competência; a primeira era ${trd.competencia})`);
            }

            return {
                encontrado: true,
                proadConsultado: chaveProcesso,
                solicitacaoProvidencia: _pProc(solicitacaoProvidencia) || _pProc(trd.proadPagamento) || null,
                ondeEstava: origem,
                ...trd,
                competencia: porNota || trd.competencia,
                ...(analisado.assinaturas || {}),
                docNumero: cand.numero,
                descricao: cand.descricao,
                assinantesNaFicha: cand.assinantes
            };
        }

        async function analisarDocumentoMedicao(chaveProcesso, ficha, cand, orcamento = null) {
            const chaveDoc = `${chaveProcesso}|${cand.numero || ''}|${cand.rowKey || ''}`;
            if (CACHE_MEDICAO_DOC.has(chaveDoc)) return CACHE_MEDICAO_DOC.get(chaveDoc);
            if (orcamento && orcamento.restante <= 0) return { esgotado: true };
            if (orcamento) orcamento.restante--;

            const buf = await baixarPdfDireto(cand.rowKey)
                || await baixarPdf(await selecionar(ficha, cand));
            const texto = await proadTextoDoPdf(buf);
            const medicao = proadParseRelatorioMedicao(texto);
            // Ao contrário do TRD, relatório sem camada de texto NÃO é aceito como
            // fallback: é preciso confirmar com segurança o tipo e a NF no conteúdo.
            const valido = !!CONFIRMA_MEDICAO.test(_pSemAcentos(texto));
            const assinaturas = valido
                ? await proadExtrairAssinaturas(buf)
                : { quantidade: 0, assinaturas: [], ultimaAssinatura: null };
            const analisado = { valido, trd: medicao, assinaturas };
            CACHE_MEDICAO_DOC.set(chaveDoc, analisado);

            if (valido) {
                for (const nf of (medicao.notas || [])) {
                    CACHE_MEDICAO_NOTA.set(`${chaveProcesso}|${nf}`, { cand, analisado });
                }
            }
            return analisado;
        }

        async function procurarMedicaoEmProcesso(chaveProcesso, numeroNota, cnpj, origem, solicitacaoProvidencia = null, maxCegos = Number.POSITIVE_INFINITY) {
            const [numero, ano] = chaveProcesso.split('/');
            const ficha = await lerFicha(numero, ano);
            const todos = proadListarDocumentos(ficha.doc)
                .filter(d => FILTRO_MEDICAO.test(d.descricao))
                .sort((a, b) => Number(b.numero || 0) - Number(a.numero || 0));
            if (!todos.length) return { ficha, registro: null, totalCandidatos: 0 };

            const nota = _pNotaDeReferencia(numeroNota);
            const cnpjAlvo = _pSoDigitos(cnpj);
            if (!nota) return { ficha, registro: null, totalCandidatos: todos.length };

            const hit = CACHE_MEDICAO_NOTA.get(`${chaveProcesso}|${nota}`);
            if (hit?.analisado?.valido) {
                const cnpjLido = _pSoDigitos(hit.analisado.trd?.cnpj);
                if (!cnpjAlvo || !cnpjLido || cnpjLido === cnpjAlvo) {
                    const registro = montarRegistroTRD(hit.analisado, chaveProcesso, hit.cand, origem, solicitacaoProvidencia, nota);
                    registro.casouPelaNota = true;
                    registro.tipoDocumento = 'relatorio-medicao';
                    registro.competencia = null;
                    registro.totalRelatoriosNoProcesso = todos.length;
                    return { ficha, registro, totalCandidatos: todos.length };
                }
            }

            // Primeiro tenta títulos que citam explicitamente a NF; depois percorre TODOS
            // os demais Relatórios de Medição. A confirmação continua sendo pelo conteúdo
            // do PDF (tipo do documento + NF exata + CNPJ quando disponível).
            const prioritarios = todos.filter(c => proadDescricaoMencionaNota(c.descricao, nota));
            const restantes = todos.filter(c => !prioritarios.includes(c));
            const limiteCegos = Number.isFinite(Number(maxCegos))
                ? Math.max(0, Number(maxCegos))
                : restantes.length;
            const candidatos = [...prioritarios, ...restantes.slice(0, limiteCegos)];

            console.log(
                `[PROAD worker] ${chaveProcesso}: ${todos.length} Relatório(s) de Medição visível(is); `
                + `NF ${nota}: ${prioritarios.length} candidato(s) pelo título + `
                + `${Math.max(0, candidatos.length - prioritarios.length)} por varredura documental`
            );

            const docsTestados = [];
            for (const cand of candidatos) {
                const docNum = String(cand.numero || '?');
                try {
                    const analisado = await analisarDocumentoMedicao(
                        chaveProcesso, ficha, cand, { restante: 1 }
                    );
                    if (!analisado || analisado.esgotado) continue;

                    const notasLidas = analisado.trd?.notas || [];
                    docsTestados.push(`${docNum}${notasLidas.length ? `[NF:${notasLidas.join(',')}]` : '[NF:?]'}`);

                    if (!analisado.valido) {
                        console.log(`[PROAD worker] ${chaveProcesso} DOC ${docNum}: candidato de medição descartado pelo conteúdo.`);
                        continue;
                    }
                    if (!notasLidas.includes(nota)) {
                        console.log(
                            `[PROAD worker] ${chaveProcesso} DOC ${docNum}: Relatório de Medição válido, `
                            + `mas NF ${nota} não casou; NF(s) lida(s): ${notasLidas.join(', ') || '(nenhuma)'}`
                        );
                        continue;
                    }

                    const cnpjLido = _pSoDigitos(analisado.trd?.cnpj);
                    if (cnpjAlvo && cnpjLido && cnpjLido !== cnpjAlvo) {
                        console.warn(
                            `[PROAD worker] ${chaveProcesso} DOC ${docNum}: NF ${nota} encontrada no Relatório de Medição, `
                            + `mas CNPJ diverge (${cnpjLido} × ${cnpjAlvo}).`
                        );
                        continue;
                    }

                    const registro = montarRegistroTRD(analisado, chaveProcesso, cand, origem, solicitacaoProvidencia, nota);
                    registro.casouPelaNota = true;
                    registro.notaCasada = nota;
                    registro.tipoDocumento = 'relatorio-medicao';
                    registro.competencia = null;
                    registro.totalRelatoriosNoProcesso = todos.length;
                    console.log(`[PROAD worker] ${chaveProcesso} DOC ${docNum}: Relatório de Medição CONFIRMADO para NF ${nota}.`);
                    return { ficha, registro, totalCandidatos: todos.length };
                } catch (e) {
                    docsTestados.push(`${docNum}[erro]`);
                    console.warn(`[PROAD worker] ${chaveProcesso} DOC ${docNum}: falha ao analisar Relatório de Medição — ${e?.message || e}`);
                }
            }

            console.log(
                `[PROAD worker] ${chaveProcesso}: nenhum Relatório de Medição confirmou a NF ${nota}. `
                + `DOC(s) testado(s): ${docsTestados.join(' · ') || '(nenhum)'}`
            );
            return { ficha, registro: null, totalCandidatos: todos.length };
        }


        function _pExtrairNotaFaturaCI(texto, numeroNota = null) {
            const t = String(texto || '').replace(/\s+/g, ' ');
            const alvo = _pNotaDeReferencia(numeroNota);

            // Quando já sabemos a NF/Fatura buscada, exigimos essa referência exata.
            if (alvo) {
                const esc = String(Number(alvo) || alvo).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const reAlvo = new RegExp(
                    `\\b(?:Fatura|NF(?:S?\\s*-?\\s*e)?|Nota\\s+Fiscal)`
                    + `(?:\\s+(?:de\\s+)?n(?:[úu]mero|[ºo°])|\\s*n[ºo°])?\\s*[:#.-]?\\s*0*${esc}\\b`,
                    'i'
                );
                return reAlvo.test(t) ? alvo : null;
            }

            // Fallback para indexação/cache quando o chamador ainda não forneceu a nota.
            const m = t.match(
                /\b(?:Fatura|NF(?:S?\s*-?\s*e)?|Nota\s+Fiscal)(?:\s+(?:de\s+)?n(?:[úu]mero|[ºo°])|\s*n[ºo°])?\s*[:#.-]?\s*(\d{1,20})\b/i
            );
            return m ? _pNumeroNota(m[1]) : null;
        }

        function _pExtrairCompetenciaCI(texto) {
            const t = String(texto || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');

            // "Fatura de" pode aparecer primeiro em "Fatura de número 2581311" e só
            // depois em "tarifas constantes da fatura de JULHO/2026". Percorre TODAS
            // as ocorrências para não parar na primeira, que não contém competência.
            const indices = [];
            for (const m of t.matchAll(/\bfatura\s+de\b/gi)) indices.push(m.index);
            for (const m of t.matchAll(/\bcompet[eê]ncia\b/gi)) indices.push(m.index);
            for (const m of t.matchAll(/\breferente\s+(?:ao|aos|à|as?)\s+(?:m[eê]s|per[ií]odo)\b/gi)) indices.push(m.index);
            for (const m of t.matchAll(/\bservi[cç]os?\s+(?:de|do|da|referentes?\s+a)\b/gi)) indices.push(m.index);

            for (const idx of [...new Set(indices)].sort((a, b) => a - b)) {
                const trecho = t.slice(idx, idx + 240);
                const comp = _pCompFlexivel(trecho);
                if (comp) return comp;
            }
            return null;
        }

        function _pProadReferenciadoCI(texto) {
            // Lê apenas o cabeçalho. Ex.: "PROAD: 25037/2026".
            const cab = String(texto || '').slice(0, 2200);
            const m = cab.match(/\bPROAD\s*(?:n[ºo°]?\s*)?:?\s*(\d{3,6}\s*\/\s*20\d{2})\b/i);
            return m ? _pProc(m[1]) : null;
        }

        function _pConfirmaConteudoCI(texto, numeroNota, cand = null) {
            const t = String(texto || '').replace(/\s+/g, ' ').trim();
            const descricaoEhCI = !!cand && FILTRO_CI_ATESTE.test(String(cand.descricao || ''));
            if (!descricaoEhCI || !t || !CONFIRMA_CI_ATESTE.test(t)) return false;
            return !!_pExtrairNotaFaturaCI(t, numeroNota);
        }

        function proadParseCIAutorizacao(textoBruto, numeroNota = null) {
            const t = _pNormalizarTextoTRD(textoBruto);
            const nota = _pExtrairNotaFaturaCI(t, numeroNota);
            const contrato = (() => {
                const m = t.match(/\bcontrato\s+([A-Z0-9.\/-]{4,80})/i);
                return m ? String(m[1]).trim() : null;
            })();
            const valor = (() => {
                const m = t.match(/\bvalor\s+total\s+de\s+R\$\s*([\d.]+,\d{2})/i);
                return m ? _pValor(m[1]) : null;
            })();
            return {
                proadPrincipal: null,
                proadPagamento: null,
                proadReferenciadoCI: _pProadReferenciadoCI(t),
                contrato,
                fornecedor: null,
                cnpj: null,
                notas: nota ? [nota] : [],
                datasEmissao: [],
                dataEmissao: null,
                competencia: _pExtrairCompetenciaCI(t),
                competenciaPorNota: {},
                valorGlobal: valor,
                complementar: false,
                semTexto: _pSemEspacos(t).length < 120,
                tipoDocumento: 'ci-ateste'
            };
        }

        async function analisarDocumentoCI(chaveProcesso, ficha, cand, numeroNota) {
            const chaveDoc = `${chaveProcesso}|${cand.numero || ''}|${cand.rowKey || ''}`;
            let base = CACHE_CI_DOC.get(chaveDoc);
            if (!base) {
                const buf = await baixarPdfDireto(cand.rowKey)
                    || await baixarPdf(await selecionar(ficha, cand));
                const texto = await proadTextoDoPdf(buf);
                // Assinaturas são extraídas uma única vez por CI; o casamento da nota
                // continua sendo revalidado para cada NF/Fatura pesquisada.
                let assinaturas = await proadExtrairAssinaturas(buf);

                // Alguns CIs do PROAD exibem o carimbo de assinatura na própria página,
                // mas o PDF final não preserva um dicionário /Type /Sig (ex.: CI SEML 188/2026).
                // Nesses casos aceita SOMENTE timestamp visual completo dd/mm/aaaa hh:mm,
                // que é muito mais específico que a data civil do cabeçalho.
                if (!assinaturas?.ultimaAssinatura) {
                    const visuais = [...String(texto || '').matchAll(/\b(\d{2})\/(\d{2})\/(20\d{2})\s+(\d{2}):(\d{2})\b/g)]
                        .map(m => ({
                            texto: `${m[1]}/${m[2]}/${m[3]} ${m[4]}:${m[5]}`,
                            ordem: `${m[3]}${m[2]}${m[1]}${m[4]}${m[5]}`
                        }))
                        .sort((a, b) => a.ordem.localeCompare(b.ordem));
                    if (visuais.length) {
                        assinaturas = {
                            quantidade: 0,
                            assinaturas: [],
                            ultimaAssinatura: visuais[visuais.length - 1].texto,
                            dataVisualCI: true
                        };
                    }
                }
                base = { texto, assinaturas };
                CACHE_CI_DOC.set(chaveDoc, base);
            }

            const valido = _pConfirmaConteudoCI(base.texto, numeroNota, cand);
            const ci = proadParseCIAutorizacao(base.texto, numeroNota);
            const analisado = { valido, trd: ci, assinaturas: valido ? base.assinaturas : { quantidade: 0, assinaturas: [], ultimaAssinatura: null } };

            if (valido && ci.notas?.length) {
                for (const nf of ci.notas) CACHE_CI_NOTA.set(`${chaveProcesso}|${nf}`, { cand, analisado });
                console.log(
                    `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: CI de ateste reconhecido; `
                    + `NF/Fatura ${(ci.notas || []).join(', ')}; competência ${ci.competencia || '(não localizada)'}`
                );
            }
            return analisado;
        }

        async function procurarCIEmProcesso(chaveProcesso, numeroNota, origem, solicitacaoProvidencia = null, maxCegos = 4) {
            const [numero, ano] = chaveProcesso.split('/');
            const ficha = await lerFicha(numero, ano);
            const todos = proadListarDocumentos(ficha.doc)
                .filter(d => FILTRO_CI_ATESTE.test(d.descricao))
                .sort((a, b) => Number(b.numero || 0) - Number(a.numero || 0));
            if (!todos.length) return { ficha, registro: null, totalCandidatos: 0 };

            const nota = _pNotaDeReferencia(numeroNota);
            if (!nota) return { ficha, registro: null, totalCandidatos: todos.length };

            const hit = CACHE_CI_NOTA.get(`${chaveProcesso}|${nota}`);
            if (hit?.analisado?.valido) {
                const registro = montarRegistroTRD(hit.analisado, chaveProcesso, hit.cand, origem, solicitacaoProvidencia, nota);
                registro.casouPelaNota = true;
                registro.tipoDocumento = 'ci-ateste';
                registro.totalCIsNoProcesso = todos.length;
                return { ficha, registro, totalCandidatos: todos.length };
            }

            const prioritarios = todos.filter(c => proadDescricaoMencionaNota(c.descricao, nota));
            const restantes = todos.filter(c => !prioritarios.includes(c));
            const candidatos = [...prioritarios, ...restantes.slice(0, Math.max(0, maxCegos))];
            const docsTestados = [];

            console.log(
                `[PROAD worker] ${chaveProcesso}: ${todos.length} CI(s)/Comunicação(ões) Interna(s) visível(is); `
                + `NF/Fatura ${nota}: ${prioritarios.length} candidata(s) pelo título + `
                + `${Math.max(0, candidatos.length - prioritarios.length)} candidata(s) por varredura documental`
            );

            for (const cand of candidatos) {
                docsTestados.push(String(cand.numero || '?'));
                try {
                    const analisado = await analisarDocumentoCI(chaveProcesso, ficha, cand, nota);
                    if (!analisado?.valido || !(analisado.trd?.notas || []).includes(nota)) continue;
                    const registro = montarRegistroTRD(analisado, chaveProcesso, cand, origem, solicitacaoProvidencia, nota);
                    registro.casouPelaNota = true;
                    registro.notaCasada = nota;
                    registro.tipoDocumento = 'ci-ateste';
                    registro.totalCIsNoProcesso = todos.length;
                    return { ficha, registro, totalCandidatos: todos.length };
                } catch (e) {
                    console.warn(`[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: falha ao analisar CI — ${e?.message || e}`);
                }
            }
            console.log(
                `[PROAD worker] ${chaveProcesso}: nenhuma CI confirmou a NF/Fatura ${nota}. `
                + `DOC(s) testado(s): ${docsTestados.join(', ') || '(nenhum)'}`
            );
            return { ficha, registro: null, totalCandidatos: todos.length };
        }

        // v11.40.7 — fallback final por CONTEÚDO, não por nome do arquivo.
        // Só roda depois de TRD/CI/Medição falharem. É propositalmente restrito:
        // poucos documentos, NF exata no PDF e linguagem forte de recebimento/ateste.
        const MAX_ATESTE_GENERICO = 5;
        const EXCLUI_ATESTE_GENERICO = /certid|consulta|optante|regularidade|nota\s+fiscal|nfs?\s*-?\s*e|danfe|empenho|contrato|proposta|or[cç]amento|boleto|darf|guia|comprovante|extrato/i;

        function _pOrdenarDocumentosGenericos(docs, numeroNota, dataReferencia) {
            const nota = _pNotaDeReferencia(numeroNota);
            const refMs = _pDataParaMs(dataReferencia);
            return [...(docs || [])].sort((a, b) => {
                const ma = nota && proadDescricaoMencionaNota(a.descricao, nota) ? 1 : 0;
                const mb = nota && proadDescricaoMencionaNota(b.descricao, nota) ? 1 : 0;
                if (ma !== mb) return mb - ma;
                const da = _pDataParaMs(a.cadastradoEm), db = _pDataParaMs(b.cadastradoEm);
                if (refMs && da && db) {
                    const dif = Math.abs(da - refMs) - Math.abs(db - refMs);
                    if (dif) return dif;
                } else if (refMs && da) return -1;
                else if (refMs && db) return 1;
                return Number(b.numero || 0) - Number(a.numero || 0);
            });
        }

        async function procurarAtesteGenericoEmProcesso(
            chaveProcesso, numeroNota, cnpj, origem,
            solicitacaoProvidencia = null, permitirRelatorioMedicao = false,
            dataReferencia = null, maxDocs = MAX_ATESTE_GENERICO
        ) {
            const nota = _pNotaDeReferencia(numeroNota);
            if (!nota) return null;
            const [numero, ano] = String(chaveProcesso || '').split('/');
            if (!numero || !ano) return null;

            // Fallback negativo deve olhar uma ficha realmente atual.
            const ficha = await lerFicha(numero, ano, { forcarFetch: true });
            const todos = proadListarDocumentos(ficha.doc);
            const conhecidos = d => FILTRO_TRD.test(d.descricao || '')
                || FILTRO_CI_ATESTE.test(d.descricao || '')
                || FILTRO_MEDICAO.test(d.descricao || '');
            const elegiveis = _pOrdenarDocumentosGenericos(
                todos.filter(d => !conhecidos(d) && !EXCLUI_ATESTE_GENERICO.test(d.descricao || '')),
                nota, dataReferencia
            ).slice(0, Math.max(1, Number(maxDocs) || MAX_ATESTE_GENERICO));

            _pCoberturaInc('genericosCandidatos', elegiveis.length);
            if (!elegiveis.length) return null;
            console.log(`[PROAD worker] ${chaveProcesso}: fallback por conteúdo — `
                + `${elegiveis.length} documento(s) recente(s) serão testados para NF ${nota}: `
                + elegiveis.map(d => `DOC ${d.numero} (${d.descricao})`).join(' | '));

            const cnpjAlvo = _pSoDigitos(cnpj);
            for (const cand of elegiveis) {
                try {
                    _pCoberturaInc('genericosPdfs');
                    const obtido = await _pPdfTRDComRetry404(chaveProcesso, ficha, cand);
                    const texto = await proadTextoDoPdf(obtido.buf);
                    if (_pSemEspacos(texto).length < 100) {
                        _pCoberturaInc('genericosSemTexto');
                        console.log(`[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: fallback genérico sem camada de texto útil; ignorando.`);
                        continue;
                    }

                    let tipo = '';
                    let parsed = null;
                    const tSemAcentos = _pSemAcentos(texto);
                    if (_pConfirmaConteudoTRD(texto, cand)) {
                        tipo = 'trd-generico';
                        parsed = proadParseTRD(texto);
                    } else if (permitirRelatorioMedicao && CONFIRMA_MEDICAO.test(tSemAcentos)) {
                        tipo = 'relatorio-medicao-generico';
                        parsed = proadParseRelatorioMedicao(texto);
                    } else if (CONFIRMA_CI_ATESTE.test(String(texto || '').replace(/\s+/g, ' '))) {
                        tipo = 'ci-ateste-generico';
                        parsed = proadParseTRD(texto);
                    } else {
                        continue;
                    }

                    const notas = (parsed?.notas || []).map(_pNotaDeReferencia).filter(Boolean);
                    if (!notas.includes(nota)) continue;
                    const cnpjLido = _pSoDigitos(parsed?.cnpj);
                    if (cnpjAlvo && cnpjLido && cnpjAlvo !== cnpjLido) {
                        console.warn(`[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: NF ${nota} aparece, mas CNPJ do PDF (${cnpjLido}) diverge do alvo (${cnpjAlvo}); rejeitando fallback genérico.`);
                        continue;
                    }

                    const assinaturas = await proadExtrairAssinaturas(obtido.buf);
                    const analisado = { valido: true, trd: parsed, assinaturas };
                    const registro = montarRegistroTRD(
                        analisado, chaveProcesso, cand,
                        `${origem} — localizado pelo conteúdo do PDF`,
                        solicitacaoProvidencia, nota
                    );
                    registro.casouPelaNota = true;
                    registro.notaCasada = nota;
                    registro.tipoDocumento = tipo;
                    registro.fallbackPorConteudo = true;
                    if (tipo === 'relatorio-medicao-generico') registro.competencia = null;
                    console.log(`[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: fallback por conteúdo CONFIRMADO para NF ${nota} (${tipo}).`);
                    return registro;
                } catch (e) {
                    console.warn(`[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: fallback por conteúdo falhou — ${e?.message || e}`);
                }
            }
            return null;
        }

async function procurarTRDEmProcesso(chaveProcesso, numeroNota, origem, solicitacaoProvidencia = null, orcamento = null, maxCegos = MAX_TRDS, dataReferencia = null, permitirAtualizacaoNegativa = true) {
                    const [numero, ano] = chaveProcesso.split('/');
                    // A segunda passagem, acionada apenas após resultado negativo, força uma
                    // ficha realmente nova. A primeira continua usando os atalhos/cache atuais.
                    const ficha = await lerFicha(numero, ano, permitirAtualizacaoNegativa ? null : { forcarFetch: true });
                    const todosCandidatos = proadListarDocumentos(ficha.doc)
                        .filter(d => FILTRO_TRD.test(d.descricao))
                        .sort((a, b) => Number(b.numero || 0) - Number(a.numero || 0));
                    _pCoberturaInc('trdCandidatos', todosCandidatos.length);
                    if (!todosCandidatos.length) {
                        if (permitirAtualizacaoNegativa) {
                            console.log(`[PROAD worker] ${chaveProcesso}: nenhum TRD no snapshot atual; atualizando a ficha uma vez antes de concluir`);
                            const orcamentoRetry = { restante: Math.max(2, Number(orcamento?.restante) || 0) };
                            return await procurarTRDEmProcesso(
                                chaveProcesso, numeroNota, origem, solicitacaoProvidencia,
                                orcamentoRetry, maxCegos, dataReferencia, false
                            );
                        }
                        return { ficha, registro: null, totalCandidatos: 0 };
                    }

                    const notaNormalizada = _pNotaDeReferencia(numeroNota);
                    if (notaNormalizada) {
                        const hit = CACHE_TRD_NOTA.get(`${chaveProcesso}|${notaNormalizada}`);
                        if (hit?.analisado?.valido) {
                            const registro = montarRegistroTRD(hit.analisado, chaveProcesso, hit.cand, origem, solicitacaoProvidencia, notaNormalizada);
                            registro.casouPelaNota = true;
                            // v11.36.22 — indispensável para TRDs com várias NFs:
                            // a certidão precisa saber QUAL NF deste TRD está sendo validada.
                            registro.notaCasada = notaNormalizada;
                            registro.totalTRDsNoProcesso = todosCandidatos.length;
                            return { ficha, registro, totalCandidatos: todosCandidatos.length };
                        }
                    }

                    const mencionaNota = cand =>
                        !!notaNormalizada && proadDescricaoMencionaNota(cand.descricao, notaNormalizada);
                    const prioritarios = todosCandidatos.filter(mencionaNota);

                    // Sem menção à nota no título, o desempate é a data de juntada: num contrato
                    // com muitas medições o TRD da nota é juntado perto do ateste dela. Só a
                    // numeração decrescente fazia o robô olhar apenas os TRDs mais novos — foi
                    // assim que o DOC 60 (NF 88, juntado no mesmo dia do ateste) ficou de fora.
                    const refMs = _pDataParaMs(dataReferencia);
                    const restantes = todosCandidatos
                        .filter(c => !mencionaNota(c))
                        .sort((a, b) => {
                            const da = _pDataParaMs(a.cadastradoEm), db = _pDataParaMs(b.cadastradoEm);
                            if (refMs && da && db) {
                                const dif = Math.abs(da - refMs) - Math.abs(db - refMs);
                                if (dif !== 0) return dif;
                            } else if (refMs && da) { return -1; }
                            else if (refMs && db) { return 1; }
                            return Number(b.numero || 0) - Number(a.numero || 0);
                        });

                    if (refMs && restantes.length) {
                        console.log(`[PROAD worker] ${chaveProcesso}: ordenando ${restantes.length} candidato(s) `
                            + `pela proximidade de ${dataReferencia} → `
                            + restantes.slice(0, 4).map(c => `DOC ${c.numero}${c.cadastradoEm ? '(' + c.cadastradoEm + ')' : ''}`).join(', '));
                    }

                    const candidatos = [
                        ...prioritarios,
                        ...restantes.slice(0, Math.max(0, maxCegos))
                    ];

                    let primeiro = null;
                    for (const cand of candidatos) {
                        const analisado = await analisarDocumentoTRD(chaveProcesso, ficha, cand, orcamento);
                        if (!analisado || analisado.esgotado) break;
                        if (!analisado.valido) continue;

                        const registro = montarRegistroTRD(analisado, chaveProcesso, cand, origem, solicitacaoProvidencia, notaNormalizada);
                        registro.casouPelaNota = !!(notaNormalizada && (analisado.trd.notas || []).includes(notaNormalizada));
                        registro.totalTRDsNoProcesso = todosCandidatos.length;
                        if (registro.casouPelaNota) {
                            registro.notaCasada = notaNormalizada;
                            return { ficha, registro, totalCandidatos: todosCandidatos.length };
                        }

                        console.log(
                            `[PROAD worker] ${chaveProcesso} DOC ${cand.numero}: TRD válido, `
                            + `mas NF ${notaNormalizada || numeroNota} não casou; `
                            + `NF(s) lida(s) no PDF: ${(analisado.trd.notas || []).join(', ') || '(nenhuma)'}`
                        );

                        if (!primeiro) primeiro = registro;
                    }
                    // Resultado negativo pode estar baseado numa ficha mantida em memória
                    // antes da juntada do documento. Faz UMA segunda passagem com GET real.
                    if (permitirAtualizacaoNegativa) {
                        console.log(`[PROAD worker] ${chaveProcesso}: NF ${notaNormalizada || numeroNota || '?'} não casou no snapshot atual; atualizando a ficha uma vez`);
                        const orcamentoRetry = { restante: Math.max(2, Number(orcamento?.restante) || 0) };
                        const atualizado = await procurarTRDEmProcesso(
                            chaveProcesso, numeroNota, origem, solicitacaoProvidencia,
                            orcamentoRetry, maxCegos, dataReferencia, false
                        );
                        if (atualizado?.registro?.casouPelaNota) {
                            console.log(`[PROAD worker] ${chaveProcesso}: atualização da ficha localizou a NF ${notaNormalizada || numeroNota}`);
                            return atualizado;
                        }
                    }

                    return { ficha, registro: primeiro, totalCandidatos: todosCandidatos.length };
                }

                // A aba Providências é um selectOneButton (formAbas:selecionarAba) com
                // valor "tabFichaProvidencias" e evento "change". Só carrega por postback.
                async function listarProvidencias(ficha) {
                    const componente = ficha.doc.querySelector('[id$="selecionarAba"]');
                    if (!componente) return [];
                    const idComponente = componente.id;
                    const idForm = componente.closest('form').id;
                    const viewState = ficha.doc.querySelector('input[name="jakarta.faces.ViewState"]').value;
                    const radio = [...componente.querySelectorAll('input[type="radio"]')]
                        .find(i => /providencias/i.test(i.getAttribute('value') || ''));
                    if (!radio) return [];

                    const p = new URLSearchParams({
                        'jakarta.faces.partial.ajax': 'true',
                        'jakarta.faces.source': idComponente,
                        'jakarta.faces.partial.execute': '@all',
                        'jakarta.faces.partial.render': '@all',
                        'jakarta.faces.behavior.event': 'change',
                        'jakarta.faces.partial.event': 'change',
                        [idComponente]: radio.getAttribute('value'),
                        [idForm]: idForm,
                        'jakarta.faces.ViewState': viewState
                    });

                    const r = await _pFetchRapido(ficha.url, {
                        method: 'POST', credentials: 'include',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                            'Faces-Request': 'partial/ajax', 'X-Requested-With': 'XMLHttpRequest'
                        },
                        body: p.toString()
                    }, TIMEOUT_POSTBACK_MS, 'aba Providências');
                    if (!r.ok) throw new Error(`aba Providências HTTP ${r.status}`);
                    const texto = await r.text();

                    const d = new DOMParser().parseFromString(
                        texto.replace(/<!\[CDATA\[|\]\]>/g, ''), 'text/html');

                    return [...d.querySelectorAll('tr')].map(tr => {
                        const celulas = [...tr.querySelectorAll('td')]
                            .map(td => td.textContent.replace(/\$\(function\(\)[\s\S]*?\}\);/g, ' ')
                                .replace(/\s+/g, ' ').trim());
                        const numero = celulas.find(x => /^\d{3,6}\/20\d{2}$/.test(x));
                        if (!numero) return null;
                        // A célula de situação vem colada com data e script: basta o começo.
                        const bruta = celulas.find(x => /^(Em Aberto|Fechad|Cancelad)/i.test(x)) || '';
                        const situacao = (bruta.match(/^(Em Aberto|Fechad[ao]|Cancelad[ao])/i) || [''])[0];
                        return {
                            numero,
                            situacao,
                            emAberto: /^Em Aberto/i.test(bruta),
                            texto: celulas.join(' ')
                        };
                    }).filter(Boolean);
                }

                async function _pBuscarProvidenciasEmParalelo(providencias, chavePrincipal, numeroNota, orcamento) {
                    const fila = (providencias || [])
                        .filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || ''))
                        .slice(0, MAX_PROVIDENCIAS_RAPIDAS);
                    if (!fila.length || (orcamento && orcamento.restante <= 0)) return null;

                    // Apesar do nome histórico da função, a execução agora é SEQUENCIAL.
                    // O PrimeFaces mantém estado de documento selecionado por sessão: duas
                    // providências/rowSelect simultâneas podem invalidar dynamiccontent.
                    //
                    // Cada providência pode conter mais de um TRD do mesmo pagamento.
                    // Testa até 2 termos, em ordem, e para assim que a NF casar.
                    for (const prov of fila) {
                        if (orcamento && orcamento.restante <= 0) break;

                        const limiteLocal = Math.min(2, Math.max(1, orcamento?.restante || 2));
                        const orcamentoLocal = { restante: limiteLocal };

                        try {
                            const achado = await procurarTRDEmProcesso(
                                prov.numero,
                                numeroNota,
                                `providência ${prov.numero}${prov.situacao ? ` [${prov.situacao}]` : ''} (de ${chavePrincipal})`,
                                prov.numero,
                                orcamentoLocal,
                                limiteLocal
                            );

                            if (orcamento) {
                                const consumidos = limiteLocal - Math.max(0, orcamentoLocal.restante);
                                orcamento.restante = Math.max(0, orcamento.restante - consumidos);
                            }

                            if (!achado.registro?.casouPelaNota) {
                                // v11.36.24 — não tenta reconstruir a NF a partir de fragmentos
                                // do PDF. A certidão da PRÓPRIA providência precisa provar
                                // explicitamente NF pesquisada ↔ mesmo DOC do TRD.
                                if (achado.registro?.docNumero) {
                                    const confirmacao = await _pCertidaoConfirmaTRDdaNotaNaProvidencia(
                                        prov,
                                        chavePrincipal,
                                        numeroNota,
                                        achado.registro
                                    );

                                    if (confirmacao?.numero === _pProc(prov.numero)) {
                                        const notaAlvo = _pNotaDeReferencia(numeroNota);
                                        achado.registro.casouPelaNota = true;
                                        achado.registro.notaCasada = notaAlvo;
                                        achado.registro.solicitacaoProvidencia = confirmacao.numero;
                                        achado.registro.solicitacaoSituacao = confirmacao.situacao || prov.situacao || '';
                                        achado.registro.docCertidao = confirmacao.docCertidao || '';
                                        achado.registro.vinculoConfirmadoPorCertidao = true;
                                        achado.registro.proadPrincipalSIGEO = chavePrincipal;

                                        // Cacheia pelo número correto APENAS depois da confirmação documental.
                                        if (notaAlvo) {
                                            const candCache = {
                                                numero: achado.registro.docNumero,
                                                descricao: achado.registro.descricao || '',
                                                assinantes: achado.registro.assinantesNaFicha || []
                                            };
                                            const analisadoCache = CACHE_TRD_DOC.get(
                                                `${_pProc(prov.numero)}|${achado.registro.docNumero || ''}|${achado.registro.rowKey || ''}`
                                            );
                                            // Não depende desse cache auxiliar para funcionar; apenas evita
                                            // nova varredura quando já houver análise indexada por NF.
                                            if (!CACHE_TRD_NOTA.has(`${_pProc(prov.numero)}|${notaAlvo}`)) {
                                                const hitExistente = [...CACHE_TRD_DOC.entries()]
                                                    .find(([k, v]) =>
                                                        k.startsWith(`${_pProc(prov.numero)}|${achado.registro.docNumero}|`)
                                                        && v?.valido
                                                    );
                                                if (hitExistente) {
                                                    CACHE_TRD_NOTA.set(
                                                        `${_pProc(prov.numero)}|${notaAlvo}`,
                                                        { cand: candCache, analisado: hitExistente[1] }
                                                    );
                                                }
                                            }
                                        }

                                        console.log(
                                            `[PROAD worker] TRD da NF ${notaAlvo || numeroNota} confirmado pela CERTIDÃO `
                                            + `da providência ${prov.numero} DOC ${achado.registro.docNumero}; `
                                            + `texto do TRD tinha NF fragmentada: ${(achado.registro.notas || []).join(', ') || '(nenhuma)'}`
                                        );
                                        return achado.registro;
                                    }
                                }
                                continue;
                            }

                            achado.registro.solicitacaoProvidencia = prov.numero;
                            achado.registro.solicitacaoSituacao = prov.situacao || '';
                            achado.registro.proadPrincipalSIGEO = chavePrincipal;
                            console.log(
                                `[PROAD worker] TRD da NF ${_pNotaDeReferencia(numeroNota) || numeroNota} `
                                + `confirmado na providência ${prov.numero} DOC ${achado.registro.docNumero}`
                            );
                            return achado.registro;
                        } catch (e) {
                            console.warn(
                                `[PROAD worker] providência ${prov.numero}: falha ao procurar TRD da NF `
                                + `${_pNotaDeReferencia(numeroNota) || numeroNota}: ${e?.message || e}`
                            );
                        }
                    }
                    return null;
                }

                // v11.40.20 — caminho específico da Manutenção Predial.
                // Em vez de varrer TODAS as providências procurando TRD e só depois voltar
                // a todas elas procurando Relatório de Medição, resolve uma providência por vez:
                // TRD → Relatório de Medição → próxima providência.
                // A tentativa de TRD usa UMA ficha fresca e não refaz a mesma ficha após
                // resultado negativo; o Relatório reaproveita essa ficha pelo cache.
                async function _pBuscarAtesteManutencaoNasProvidencias(
                    providencias, chavePrincipal, numeroNota, cnpj, orcamento, tentadas = null
                ) {
                    const fila = (providencias || [])
                        .filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || ''))
                        .slice(0, MAX_PROVIDENCIAS_RAPIDAS);
                    if (!fila.length) return null;

                    for (const prov of fila) {
                        const procProv = _pProc(prov?.numero);
                        if (!procProv) continue;
                        if (tentadas?.has(procProv)) continue;
                        if (tentadas) tentadas.add(procProv);
                        if (orcamento && orcamento.restante <= 0) break;

                        const limiteLocal = Math.min(2, Math.max(1, orcamento?.restante || 2));
                        const orcamentoLocal = { restante: limiteLocal };

                        // 1) Mantém TRD como primeira preferência, mas sem a segunda
                        // atualização automática da ficha quando o resultado for negativo.
                        try {
                            const achado = await procurarTRDEmProcesso(
                                procProv,
                                numeroNota,
                                `providência ${procProv}${prov.situacao ? ` [${prov.situacao}]` : ''} (de ${chavePrincipal})`,
                                procProv,
                                orcamentoLocal,
                                limiteLocal,
                                null,
                                false
                            );

                            if (orcamento) {
                                const consumidos = limiteLocal - Math.max(0, orcamentoLocal.restante);
                                orcamento.restante = Math.max(0, orcamento.restante - consumidos);
                            }

                            if (achado.registro?.casouPelaNota) {
                                achado.registro.solicitacaoProvidencia = procProv;
                                achado.registro.solicitacaoSituacao = prov.situacao || '';
                                achado.registro.proadPrincipalSIGEO = chavePrincipal;
                                console.log(`[PROAD worker] Manutenção: TRD da NF ${_pNotaDeReferencia(numeroNota) || numeroNota} confirmado na providência ${procProv} DOC ${achado.registro.docNumero}`);
                                return achado.registro;
                            }

                            // Preserva a regra existente dos TRDs cujo número da NF ficou
                            // fragmentado no texto: a certidão da própria providência pode
                            // confirmar explicitamente NF ↔ DOC antes de aceitar o resultado.
                            if (achado.registro?.docNumero) {
                                const confirmacao = await _pCertidaoConfirmaTRDdaNotaNaProvidencia(
                                    prov, chavePrincipal, numeroNota, achado.registro
                                );
                                if (confirmacao?.numero === procProv) {
                                    const notaAlvo = _pNotaDeReferencia(numeroNota);
                                    achado.registro.casouPelaNota = true;
                                    achado.registro.notaCasada = notaAlvo;
                                    achado.registro.solicitacaoProvidencia = procProv;
                                    achado.registro.solicitacaoSituacao = confirmacao.situacao || prov.situacao || '';
                                    achado.registro.docCertidao = confirmacao.docCertidao || '';
                                    achado.registro.vinculoConfirmadoPorCertidao = true;
                                    achado.registro.proadPrincipalSIGEO = chavePrincipal;
                                    console.log(`[PROAD worker] Manutenção: TRD da NF ${notaAlvo || numeroNota} confirmado pela CERTIDÃO da providência ${procProv} DOC ${achado.registro.docNumero}`);
                                    return achado.registro;
                                }
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] Manutenção: falha ao procurar TRD da NF ${_pNotaDeReferencia(numeroNota) || numeroNota} na providência ${procProv}: ${e?.message || e}`);
                        }

                        // 2) Sem TRD confirmado nesta providência, tenta imediatamente o
                        // Relatório de Medição da MESMA NF antes de abrir a providência seguinte.
                        try {
                            const medicao = await procurarMedicaoEmProcesso(
                                procProv,
                                numeroNota,
                                cnpj,
                                `relatório de medição na providência ${procProv}${prov.situacao ? ` [${prov.situacao}]` : ''} (de ${chavePrincipal})`,
                                procProv,
                                Number.POSITIVE_INFINITY
                            );
                            if (medicao.registro?.casouPelaNota) {
                                medicao.registro.solicitacaoProvidencia = procProv;
                                medicao.registro.solicitacaoSituacao = prov.situacao || '';
                                medicao.registro.proadPrincipalSIGEO = chavePrincipal;
                                medicao.registro.competencia = null;
                                console.log(`[PROAD worker] Manutenção: Relatório de Medição da NF ${_pNotaDeReferencia(numeroNota) || numeroNota} confirmado na providência ${procProv} DOC ${medicao.registro.docNumero}`);
                                return medicao.registro;
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] Manutenção: medição na providência ${procProv}: ${e?.message || e}`);
                        }
                    }
                    return null;
                }

                async function _pBuscarMedicoesEmProvidenciasParalelo(providencias, chavePrincipal, numeroNota, cnpj) {
                    const fila = (providencias || [])
                        .filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || ''))
                        .slice(0, MAX_PROVIDENCIAS_RAPIDAS);
                    if (!fila.length) return null;

                    for (const prov of fila) {
                        try {
                            const achado = await procurarMedicaoEmProcesso(
                                prov.numero,
                                numeroNota,
                                cnpj,
                                `relatório de medição na providência ${prov.numero}${prov.situacao ? ` [${prov.situacao}]` : ''} (de ${chavePrincipal})`,
                                prov.numero,
                                Number.POSITIVE_INFINITY
                            );
                            if (!achado.registro?.casouPelaNota) continue;
                            achado.registro.solicitacaoProvidencia = prov.numero;
                            achado.registro.solicitacaoSituacao = prov.situacao || '';
                            achado.registro.proadPrincipalSIGEO = chavePrincipal;
                            achado.registro.competencia = null;
                            return achado.registro;
                        } catch (e) {
                            console.warn(`[PROAD worker] medição na providência ${prov.numero}: ${e?.message || e}`);
                        }
                    }
                    return null;
                }

                function _pSolicitacaoSeguraParaNota(providencias, numeroNota) {
                    const nota = _pNotaDeReferencia(numeroNota);
                    if (!nota) return null;
                    const candidatas = [];
                    const vistas = new Set();
                    for (const p of (providencias || [])) {
                        const numero = _pProc(p?.numero);
                        if (!numero || vistas.has(numero)) continue;
                        if (!proadDescricaoMencionaNota(p?.texto || '', nota)) continue;
                        vistas.add(numero);
                        candidatas.push(numero);
                    }
                    return candidatas.length === 1 ? candidatas[0] : null;
                }

                async function _pIdentificarProvidenciaPorDocumentos(providencias, numeroNota) {
                    const nota = _pNotaDeReferencia(numeroNota);
                    if (!nota) return null;
                    const fila = (providencias || []).slice(0, MAX_PROVIDENCIAS_RAPIDAS);
                    const resultados = await Promise.allSettled(fila.map(async p => {
                        const proc = _pProc(p?.numero);
                        if (!proc) return null;
                        const [n, a] = proc.split('/');
                        const ficha = await lerFicha(n, a); // normalmente já está em cache
                        const menciona = proadListarDocumentos(ficha.doc)
                            .some(d => proadDescricaoMencionaNota(d.descricao, nota));
                        return menciona ? proc : null;
                    }));
                    const unicas = _pUnicos(resultados
                        .filter(r => r.status === 'fulfilled' && r.value)
                        .map(r => r.value));
                    return unicas.length === 1 ? unicas[0] : null;
                }


                function _pTextoReferenciaDocPrincipal(
                    texto, chavePrincipal, docNumero, competencia = null, numeroNota = null
                ) {
                    const t = String(texto || '').replace(/\s+/g, ' ').trim();
                    const principal = _pProc(chavePrincipal);
                    const doc = String(docNumero || '').replace(/\D/g, '');
                    if (!t || !principal) return false;

                    const escPrincipal = principal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                        .replace('/', '\\s*\\/\\s*');

                    // A certidão pode citar outros processos, mas para prova por PROAD+NF
                    // o principal precisa aparecer explicitamente. Se só houver outro PROAD,
                    // o vínculo é rejeitado.
                    const proads = [...t.matchAll(/\b(\d{3,6}\s*\/\s*20\d{2})\b/g)]
                        .map(m => _pProc(m[1]))
                        .filter(Boolean);
                    if (proads.length && !proads.includes(principal)) return false;

                    // Competência explicitamente rotulada continua sendo uma trava adicional.
                    if (competencia) {
                        const comp = String(competencia).replace(/\s+/g, '');
                        const reComp = new RegExp(
                            `(?:compet[eê]ncia|per[ií]odo)[^]{0,80}?${comp.replace('/', '\\s*\\/\\s*')}`,
                            'i'
                        );
                        const temRotuloComp = /(?:compet[eê]ncia|per[ií]odo)/i.test(t);
                        if (temRotuloComp && !reComp.test(t)) return false;
                    }

                    // v11.40.6 — PROAD + NF é uma prova independente do TRD.
                    // Essa etapa vem ANTES de qualquer requisito de DOC, permitindo confirmar
                    // a Solicitação mesmo quando o documento de ateste ainda não foi localizado.
                    const nota = _pNotaDeReferencia(numeroNota);
                    let mNota = null;
                    if (nota) {
                        // v11.40.6 — não compara a NF por representação textual literal.
                        // Captura qualquer referência explicitamente rotulada como NF/Nota Fiscal
                        // e normaliza pelo mesmo núcleo usado no SIGEO. Assim, 14, 14/2026,
                        // 2026/14 e 202600000000014 representam a mesma NF fiscal 14.
                        const reRefsNF = /(?<!Data\s+de\s+emiss[ãa]o\s+da\s+)(?:\bNF(?:S?\s*-?\s*e)?(?:\s+n[ºo°]?)?|Nota\s+Fiscal(?:\s+Eletr[ôo]nica)?(?:\s+n?[ºo°])?)\s*[:#._-]?\s*((?:20\d{2}\s*[\/_-]\s*)?\d{1,20}(?:\s*\/\s*20\d{2})?)\b(?!\s*[\/-]\s*\d)/gi;
                        let mr;
                        while ((mr = reRefsNF.exec(t)) !== null) {
                            let ref = String(mr[1] || '').replace(/_/g, '/');
                            ref = ref.replace(/(20\d{2})-(\d+)/, '$1/$2').replace(/(\d+)-(20\d{2})/, '$1/$2');
                            if (_pNotaDeReferencia(ref) === nota) {
                                mNota = { index: mr.index, 0: mr[0], refNormalizada: nota };
                                break;
                            }
                        }
                        const citaPrincipal = new RegExp(`\\b${escPrincipal}\\b`, 'i').test(t);
                        if (mNota && citaPrincipal) {
                            return { ok: true, modo: 'proad-nf', nota };
                        }
                    }

                    // Daqui para baixo, as provas dependem de um DOC de TRD conhecido.
                    if (!doc) return false;
                    const escDoc = String(Number(doc) || doc).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

                    // Forma clássica: "documento 323" / "doc. 323".
                    const reDocDireto = new RegExp(
                        `\\b(?:documento|doc\\.?)(?:\\s+n[ºo°]?)?\\s*[:#.-]?\\s*0*${escDoc}\\b`,
                        'i'
                    );
                    if (reDocDireto.test(t)) return { ok: true, modo: 'doc-direto' };

                    // Saúde/Unimed: DOC aparece apenas dentro do bloco da NF.
                    if (!nota || !mNota) return false;
                    const inicio = mNota.index;
                    const resto = t.slice(inicio, inicio + 700);
                    const prox = resto.slice(mNota[0].length).search(
                        /\bNF(?:S?\s*-?\s*e)?(?:\s+n[ºo°]?)?\s*[:#.-]?\s*\d+\b/i
                    );
                    const blocoNF = prox >= 0
                        ? resto.slice(0, mNota[0].length + prox)
                        : resto;

                    if (!/\bDocumentos?\s*:/i.test(blocoNF)) return false;
                    if (!new RegExp(`\\b0*${escDoc}\\b`, 'i').test(blocoNF)) return false;
                    if (!/\bTermos?\s+de\s+Recebimentos?\b|\bRecebimento\s+Definitivo\b|\bTRD\b/i.test(blocoNF)) return false;

                    return { ok: true, modo: 'bloco-nf', nota };
                }

                async function _pConfirmarSolicitacaoPorProadNFAntesDoTRD(
                    providencias, chavePrincipal, numeroNota
                ) {
                    const principal = _pProc(chavePrincipal);
                    const nota = _pNotaDeReferencia(numeroNota);
                    if (!principal || !nota) return null;

                    const chaveCache = `${principal}|${nota}`;
                    if (CACHE_SOLICITACAO_NOTA.has(chaveCache)) {
                        return CACHE_SOLICITACAO_NOTA.get(chaveCache);
                    }

                    const fila = [];
                    const vistos = new Set();
                    for (const p of (providencias || [])) {
                        const proc = _pProc(p?.numero);
                        const aberta = p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || '');
                        if (!proc || !aberta || vistos.has(proc)) continue;
                        vistos.add(proc);
                        fila.push(p);
                        if (fila.length >= MAX_PROVIDENCIAS_RAPIDAS) break;
                    }
                    if (!fila.length) return null;

                    const confirmados = [];
                    const diag = (nivel, mensagem) => {
                        const fn = nivel === 'erro' ? console.error
                            : nivel === 'aviso' ? console.warn : console.log;
                        try { fn.call(console, `[PROAD worker][solicitação-prévia] ${mensagem}`); } catch (_) {}
                    };

                    for (const p of fila) {
                        const proc = _pProc(p.numero);
                        try {
                            const [n, a] = proc.split('/');
                            // A prova prévia serve justamente para evitar resultado baseado em
                            // snapshot antigo: usa ficha fresca da providência.
                            const ficha = await lerFicha(n, a, { forcarFetch: true });
                            const todosDocs = proadListarDocumentos(ficha.doc);
                            const docs = todosDocs
                                .filter(d => /certid|solicita[cç][aã]o\s+de\s+provid[eê]ncia|pagamento/i.test(d.descricao || ''))
                                .sort((x, y) => {
                                    const sx = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(x.descricao || '') ? 1 : 0;
                                    const sy = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(y.descricao || '') ? 1 : 0;
                                    return (sy - sx) || (Number(y.numero || 0) - Number(x.numero || 0));
                                })
                                .slice(0, 2);

                            if (!docs.length) {
                                diag('aviso', `${proc}: sem Certidão/Solicitação candidata para provar ${principal} + NF ${nota}.`);
                                continue;
                            }

                            for (const cand of docs) {
                                try {
                                    _pCoberturaInc('certidoes');
                                    const texto = await obterTextoCertidao(proc, ficha, cand, diag);
                                    const prova = _pTextoReferenciaDocPrincipal(
                                        texto, principal, '', null, nota
                                    );
                                    if (!prova?.ok || prova.modo !== 'proad-nf') continue;

                                    confirmados.push({
                                        numero: proc,
                                        situacao: p?.situacao || 'Em Aberto',
                                        docCertidao: cand.numero || '',
                                        descricaoCertidao: cand.descricao || '',
                                        modoConfirmacao: 'proad-nf',
                                        notaConfirmada: nota,
                                        temTRDNoSnapshot: todosDocs.some(d => FILTRO_TRD.test(d.descricao || ''))
                                    });
                                    diag('info', `${proc} DOC ${cand.numero}: Solicitação comprovada ANTES do TRD por ${principal} + NF ${nota}.`);
                                    break;
                                } catch (e) {
                                    diag('aviso', `${proc} DOC ${cand.numero || '?'}: ${e?.message || e}`);
                                }
                            }
                        } catch (e) {
                            diag('aviso', `${proc}: falha ao validar certidão antes do TRD — ${e?.message || e}`);
                        }
                    }

                    const unicos = [];
                    const procVistos = new Set();
                    for (const c of confirmados) {
                        if (procVistos.has(c.numero)) continue;
                        procVistos.add(c.numero);
                        unicos.push(c);
                    }

                    if (unicos.length === 1) {
                        CACHE_SOLICITACAO_NOTA.set(chaveCache, unicos[0]);
                        return unicos[0];
                    }
                    if (unicos.length > 1) {
                        diag('aviso', `AMBIGUIDADE: ${unicos.length} providências Em Aberto citam ${principal} + NF ${nota}: ${unicos.map(x => x.numero).join(', ')}. Nada será preenchido.`);
                    }
                    return null;
                }

                function _pAplicarSolicitacaoPreConfirmada(registro, vinculo, chavePrincipal, numeroNota) {
                    if (!registro || !vinculo?.numero) return registro;
                    const nota = vinculo.notaConfirmada || _pNotaDeReferencia(numeroNota) || null;
                    registro.solicitacaoProvidencia = vinculo.numero;
                    registro.solicitacaoSituacao = vinculo.situacao || 'Em Aberto';
                    registro.solicitacaoIdentificadaPor = `PROAD ${chavePrincipal} + NF ${nota || numeroNota} explicitamente citados na certidão (prova anterior ao TRD)`;
                    registro.docCertidaoSolicitacao = vinculo.docCertidao || '';

                    if (registro.docNumero) {
                        CACHE_SOLICITACAO_DOC.set(
                            `${chavePrincipal}|${registro.docNumero}|${nota || ''}`,
                            {
                                numero: vinculo.numero,
                                situacao: vinculo.situacao || 'Em Aberto',
                                docCertidao: vinculo.docCertidao || '',
                                modoConfirmacao: 'proad-nf',
                                notaConfirmada: nota
                            }
                        );
                    }
                    return registro;
                }

                function _pUuidDynamicContent(referencia) {
                    try {
                        const candidatos = typeof referencia === 'string' ? [referencia]
                            : Array.isArray(referencia) ? referencia
                            : Array.isArray(referencia?.candidatosPdf) ? referencia.candidatosPdf
                            : referencia?.url ? [referencia.url] : [];
                        for (const bruto of candidatos) {
                            const s = String(bruto || '');
                            const m = s.match(/[?&]arquivoProtocoloSelecionadoRandomUuid=([^&#"'<>\s]+)/i);
                            if (m) return decodeURIComponent(m[1]);
                            try {
                                const u = new URL(s, location.href);
                                const v = u.searchParams.get('arquivoProtocoloSelecionadoRandomUuid');
                                if (v) return v;
                            } catch (_) {}
                        }
                    } catch (_) {}
                    return null;
                }

                function _pCertidaoVinculaNotaAoDocEstritamente(
                    texto, chavePrincipal, numeroNota, docNumero, competencia = null
                ) {
                    const t = String(texto || '').replace(/\s+/g, ' ').trim();
                    const principal = _pProc(chavePrincipal);
                    const nota = _pNotaDeReferencia(numeroNota);
                    const doc = String(docNumero || '').replace(/\D/g, '');
                    if (!t || !principal || !nota || !doc) return false;

                    // Se a certidão citar PROAD(s), o principal precisa estar entre eles.
                    const proads = [...t.matchAll(/\b(\d{3,6}\s*\/\s*20\d{2})\b/g)]
                        .map(m => _pProc(m[1]))
                        .filter(Boolean);
                    if (proads.length && !proads.includes(principal)) return false;

                    // Se houver rótulo EXPLÍCITO de competência/período, precisa ser o mesmo do TRD.
                    // Não usa "referente a" como rótulo: essa expressão também aparece em frases
                    // genéricas com vários meses e causava falso negativo.
                    if (competencia) {
                        const comp = String(competencia).replace(/\s+/g, '');
                        const temRotuloComp = /(?:compet[eê]ncia|per[ií]odo)/i.test(t);
                        if (temRotuloComp) {
                            const escComp = comp.replace('/', '\\s*\\/\\s*');
                            const reComp = new RegExp(
                                `(?:compet[eê]ncia|per[ií]odo)[^]{0,80}?${escComp}`,
                                'i'
                            );
                            if (!reComp.test(t)) return false;
                        }
                    }

                    // A NF pesquisada precisa estar explicitamente escrita na certidão.
                    const escNota = String(Number(nota) || nota)
                        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const reNF = new RegExp(
                        `\\b(?:NF(?:S?\\s*-?\\s*e)?|Nota\\s+Fiscal(?:\\s+Eletr[ôo]nica)?)`
                        + `(?:\\s+n[ºo°]?)?\\s*[:#.-]?\\s*0*${escNota}\\b`,
                        'i'
                    );
                    const mNF = reNF.exec(t);
                    if (!mNF) return false;

                    // Analisa somente o bloco dessa NF, até a próxima NF.
                    const resto = t.slice(mNF.index, mNF.index + 900);
                    const depoisInicio = resto.slice(mNF[0].length);
                    const prox = depoisInicio.search(
                        /\b(?:NF(?:S?\s*-?\s*e)?|Nota\s+Fiscal(?:\s+Eletr[ôo]nica)?)(?:\s+n[ºo°]?)?\s*[:#.-]?\s*\d+\b/i
                    );
                    const bloco = prox >= 0
                        ? resto.slice(0, mNF[0].length + prox)
                        : resto;

                    const escDoc = String(Number(doc) || doc)
                        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

                    // Forma direta: DOC 4 / documento 4.
                    const reDocDireto = new RegExp(
                        `\\b(?:DOC\\.?|documento)(?:\\s+n[ºo°]?)?\\s*[:#.-]?\\s*0*${escDoc}\\b`,
                        'i'
                    );
                    if (reDocDireto.test(bloco)) return true;

                    // Forma em lista: "... 3, 4 e 5 Termos de Recebimento".
                    // Exige o nº do DOC no mesmo bloco da NF E menção inequívoca a TRD/recebimento.
                    const temDoc = new RegExp(`\\b0*${escDoc}\\b`, 'i').test(bloco);
                    const temTRD = /\bTRD\b|\bTermos?\s+de\s+Recebimentos?\b|\bRecebimento\s+Definitivo\b/i.test(bloco);

                    return temDoc && temTRD;
                }

                async function _pCertidaoConfirmaTRDdaNotaNaProvidencia(
                    prov, chavePrincipal, numeroNota, registroTRD
                ) {
                    const proc = _pProc(prov?.numero);
                    if (!proc || !registroTRD?.docNumero) return null;

                    const [n, a] = proc.split('/');
                    const ficha = await lerFicha(n, a);
                    const docs = proadListarDocumentos(ficha.doc)
                        .filter(d => /certid|solicita[cç][aã]o\s+de\s+provid[eê]ncia|pagamento/i.test(d.descricao || ''))
                        .sort((x, y) => {
                            const sx = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(x.descricao || '') ? 1 : 0;
                            const sy = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(y.descricao || '') ? 1 : 0;
                            return (sy - sx) || (Number(y.numero || 0) - Number(x.numero || 0));
                        })
                        .slice(0, 2);

                    const diag = (nivel, mensagem) => {
                        const fn = nivel === 'erro' ? console.error
                            : nivel === 'aviso' ? console.warn : console.log;
                        try { fn.call(console, `[PROAD worker][fallback-certidão] ${mensagem}`); } catch (_) {}
                    };

                    for (const cand of docs) {
                        try {
                            const textoPdf = await obterTextoCertidao(proc, ficha, cand, diag);
                            const ok = _pCertidaoVinculaNotaAoDocEstritamente(
                                textoPdf,
                                chavePrincipal,
                                numeroNota,
                                registroTRD.docNumero,
                                registroTRD.competencia || null
                            );
                            if (!ok) continue;

                            diag(
                                'info',
                                `${proc} DOC ${cand.numero}: certidão CONFIRMOU NF `
                                + `${_pNotaDeReferencia(numeroNota) || numeroNota} ↔ TRD DOC ${registroTRD.docNumero}`
                                + (registroTRD.competencia ? ` / ${registroTRD.competencia}` : '')
                            );
                            return {
                                numero: proc,
                                situacao: prov?.situacao || '',
                                docCertidao: cand.numero || '',
                                descricaoCertidao: cand.descricao || ''
                            };
                        } catch (e) {
                            diag('aviso', `${proc} DOC ${cand.numero || '?'}: ${e?.message || e}`);
                        }
                    }
                    return null;
                }

                // Ponto ÚNICO de leitura de certidão. Guarda a evidência bruta (o texto) por
                // idArquivo; quem chama continua validando por nota. Dois caminhos usam este
                // helper: a descoberta da Solicitação e o fallback de confirmação na
                // providência — antes só o primeiro aproveitava o cache.
                async function obterTextoCertidao(proc, ficha, cand, diag) {
                    const chave = cand?.rowKey || '';
                    if (chave && CACHE_CERTIDAO_TEXTO.has(chave)) {
                        const texto = CACHE_CERTIDAO_TEXTO.get(chave);
                        diag('info', `${proc} DOC ${cand.numero}: texto da certidão reaproveitado `
                            + `(${texto.length} chars, sem novo download)`);
                        return texto;
                    }
                    diag('info', `${proc} DOC ${cand.numero}: selecionando documento e obtendo PDF.`);
                    const obtido = await _pPdfCertidaoComRetry404(proc, ficha, cand, diag);
                    const texto = await proadTextoDoPdf(obtido.buf);
                    if (chave) CACHE_CERTIDAO_TEXTO.set(chave, texto);
                    return texto;
                }

                async function _pPdfCertidaoComRetry404(proc, ficha, cand, diag) {
                    const tentativa = async (fichaUsada, candUsado, numeroTentativa) => {
                        // Atalho comprovado (inclusive para esta certidão): idArquivo = data-rk.
                        const direto = await baixarPdfDireto(candUsado.rowKey);
                        if (direto) {
                            diag('info', `${proc} DOC ${candUsado.numero}: PDF direto `
                                + `(idArquivo=${candUsado.rowKey}, ${(direto.byteLength / 1024).toFixed(0)} KB)`);
                            return { buf: direto, ficha: fichaUsada, cand: candUsado, uuid: null };
                        }

                        const ref = await selecionar(fichaUsada, candUsado);
                        const uuid = _pUuidDynamicContent(ref);
                        diag('info', `${proc} DOC ${candUsado.numero}: tentativa ${numeroTentativa} (via postback)`
                            + (uuid ? ` · UUID ${uuid}` : ' · UUID não exposto na resposta'));
                        const buf = await baixarPdf(ref);
                        return { buf, ficha: fichaUsada, cand: candUsado, uuid };
                    };

                    try {
                        return await tentativa(ficha, cand, 1);
                    } catch (e) {
                        const msg = String(e?.message || e || '');
                        if (!/\bPDF HTTP 404(?: dynamiccontent)?\b/i.test(msg)) throw e;

                        diag('aviso', `${proc} DOC ${cand.numero}: dynamiccontent retornou 404; `
                            + 'refazendo ficha + rowSelect uma única vez para obter UUID novo.');

                        // O ViewState e o RandomUuid são temporários. Não reaproveita a ficha
                        // estática do primeiro postback: força uma GET nova do processo.
                        CACHE_FICHAS.delete(proc);
                        CACHE_FICHAS_EM_CURSO.delete(proc);
                        await _pPausa(90);

                        const [n, a] = proc.split('/');
                        const fichaNova = await lerFicha(n, a);
                        const docsNovos = proadListarDocumentos(fichaNova.doc);
                        const numeroAlvo = String(cand.numero || '').replace(/^0+/, '') || '0';
                        const candNovo = docsNovos.find(d => {
                            const nDoc = String(d.numero || '').replace(/^0+/, '') || '0';
                            return nDoc === numeroAlvo;
                        }) || docsNovos.find(d => String(d.descricao || '').trim() === String(cand.descricao || '').trim());

                        if (!candNovo) throw new Error(`retry 404: DOC ${cand.numero} não encontrado na ficha fresca ${proc}`);

                        const segunda = await tentativa(fichaNova, candNovo, 2);
                        diag('info', `${proc} DOC ${candNovo.numero}: retry após 404 concluído com sucesso.`);
                        return segunda;
                    }
                }

                async function _pIdentificarProvidenciaPorDocPrincipal(
                    providencias, chavePrincipal, registroTRD
                ) {
                    if (!registroTRD || registroTRD.solicitacaoProvidencia) return null;

                    const diagnosticos = registroTRD.diagnosticosSolicitacao
                        || (registroTRD.diagnosticosSolicitacao = []);
                    const diag = (nivel, mensagem) => {
                        const item = { nivel, mensagem: String(mensagem || '') };
                        diagnosticos.push(item);
                        const fn = nivel === 'erro' ? console.error
                            : nivel === 'aviso' ? console.warn : console.log;
                        try { fn.call(console, `[PROAD worker][solicitação] ${item.mensagem}`); } catch (_) {}
                    };

                    const docNumero = String(registroTRD.docNumero || '').replace(/\D/g, '');
                    if (!docNumero) {
                        diag('aviso', 'TRD encontrado, mas sem número de DOC para validar a Solicitação.');
                        return null;
                    }

                    diag('info', `Iniciando validação da Solicitação para TRD DOC ${docNumero} do PROAD ${chavePrincipal}.`);

                    // Mantém a ordenação existente, mas NÃO executa as providências em paralelo.
                    // O PrimeFaces usa estado de sessão + dynamiccontent temporário; múltiplos
                    // rowSelect simultâneos podem invalidar o RandomUuid uns dos outros.
                    const fila = _pOrdenarProvidenciasRapido(
                        providencias || [], null, registroTRD.cnpj || ''
                    ).sort((a, b) => {
                        const aa = a?.emAberto === true || /^Em Aberto/i.test(a?.situacao || '');
                        const bb = b?.emAberto === true || /^Em Aberto/i.test(b?.situacao || '');
                        return Number(bb) - Number(aa);
                    }).slice(0, 5);
                    const confirmados = [];

                    for (const p of fila) {
                        const proc = _pProc(p?.numero);
                        if (!proc) {
                            diag('aviso', 'Providência candidata sem número de processo válido.');
                            continue;
                        }

                        try {
                            diag('info', `${proc}: abrindo ficha da providência.`);
                            const [n, a] = proc.split('/');
                            const ficha = await lerFicha(n, a);

                            const todosDocs = proadListarDocumentos(ficha.doc);
                            const docs = todosDocs
                                .filter(d =>
                                    /certid|solicita[cç][aã]o\s+de\s+provid[eê]ncia|pagamento/i.test(d.descricao || '')
                                )
                                .sort((x, y) => {
                                    // Certidão/Solicitação primeiro; depois mais recente.
                                    const sx = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(x.descricao || '') ? 1 : 0;
                                    const sy = /CERTID[AÃ]O\s*-\s*Solicita[cç][aã]o\s+de\s+Provid[eê]ncia/i.test(y.descricao || '') ? 1 : 0;
                                    return (sy - sx) || (Number(y.numero || 0) - Number(x.numero || 0));
                                })
                                .slice(0, 2);

                            if (!docs.length) {
                                diag('aviso', `${proc}: nenhum documento candidato a Certidão/Solicitação. `
                                    + `Documentos visíveis: ${todosDocs.slice(0, 6).map(d => `DOC ${d.numero}: ${d.descricao}`).join(' | ') || '(nenhum)'}`);
                                continue;
                            }

                            diag('info', `${proc}: candidato(s) ${docs.map(d => `DOC ${d.numero} — ${d.descricao}`).join(' | ')}`);

                            // Também sequencial dentro da mesma providência: o segundo DOC só é
                            // aberto se o primeiro não confirmar. Isso preserva o estado JSF.
                            for (const cand of docs) {
                                try {
                                    const textoPdf = await obterTextoCertidao(proc, ficha, cand, diag);

                                    const confirma = _pTextoReferenciaDocPrincipal(
                                        textoPdf,
                                        chavePrincipal,
                                        docNumero,
                                        registroTRD.competencia || null,
                                        registroTRD.notaCasada || registroTRD.numeroNota || null
                                    );

                                    if (!confirma || !confirma.ok) {
                                        diag('aviso', `${proc} DOC ${cand.numero}: PDF lido (${textoPdf.length} chars), `
                                            + `mas NÃO confirmou ${chavePrincipal} / DOC ${docNumero} / ${registroTRD.competencia || 'sem competência'}. `
                                            + `Início: "${textoPdf.replace(/\s+/g, ' ').slice(0, 180)}"`);
                                        continue;
                                    }

                                    const resumoProva = confirma.modo === 'proad-nf'
                                        ? `${chavePrincipal} + NF ${confirma.nota || registroTRD.notaCasada || registroTRD.numeroNota || '?'}`
                                        : confirma.modo === 'bloco-nf'
                                            ? `bloco da NF ${confirma.nota || '?'} + TRD DOC ${docNumero}`
                                            : `${chavePrincipal} / DOC ${docNumero}`
                                                + (registroTRD.competencia ? ` / ${registroTRD.competencia}` : '');
                                    diag('info', `${proc} DOC ${cand.numero}: PDF lido (${textoPdf.length} chars) e vínculo CONFIRMADO por ${resumoProva}.`);

                                    const confirmado = {
                                        numero: proc,
                                        situacao: p?.situacao || '',
                                        docCertidao: cand.numero || '',
                                        descricaoCertidao: cand.descricao || '',
                                        // 'doc-direto' → vale para todas as NFs do TRD
                                        // 'bloco-nf'   → só vale para a NF cujo bloco foi conferido
                                        // 'proad-nf'   → prova direta do par PROAD+NF; só vale para esta NF
                                        modoConfirmacao: confirma.modo,
                                        notaConfirmada: confirma.nota || null
                                    };

                                    // Com uma única providência aberta, a prova encerra a busca.
                                    // Com várias, não escolhe a primeira por ordem: coleta todas as
                                    // confirmações e só aceita se houver uma única providência compatível.
                                    confirmados.push(confirmado);
                                    if (fila.length === 1) {
                                        diag('info', `Solicitação confirmada: ${proc}. Encerrando busca.`);
                                        return confirmado;
                                    }
                                    break;
                                    } catch (e) {
                                    diag('erro', `${proc} DOC ${cand.numero || '?'}: FALHOU ao obter/ler o PDF — ${e?.message || e}`);
                                }
                            }
                        } catch (e) {
                            diag('erro', `${proc}: falha antes/durante a validação da certidão — ${e?.message || e}`);
                        }
                    }

                    if (confirmados.length === 1) {
                        const unico = confirmados[0];
                        diag('info', `Solicitação confirmada de forma unívoca entre ${fila.length} providência(s): ${unico.numero}.`);
                        return unico;
                    }
                    if (confirmados.length > 1) {
                        diag('aviso', `AMBIGUIDADE: ${confirmados.length} providências confirmaram a mesma evidência (${confirmados.map(x => x.numero).join(', ')}). Solicitação não preenchida.`);
                        return null;
                    }
                    diag('info', `${fila.length} providência(s) candidatas percorridas; nenhuma confirmou DOC, bloco NF ou o par PROAD+NF pesquisado.`);
                    return null;
                }

                async function _pEnriquecerSolicitacaoDoPrincipal(
                    registro, chavePrincipal, providenciasConhecidas, numeroNota, cnpj, fichaPrincipal = null
                ) {
                    if (!registro?.casouPelaNota || registro.solicitacaoProvidencia) return registro;

                    // A chave depende de COMO a certidão confirmou o vínculo:
                    //   doc-direto → a certidão cita "documento 437": independe da nota
                    //   bloco-nf   → o 437 só foi aceito dentro do bloco daquela NF, então
                    //                generalizar pularia a conferência do bloco das demais
                    //   proad-nf   → a certidão citou o PROAD principal + a NF exata; prova
                    //                específica desta nota, também sem generalização
                    // Consulta as duas: a específica primeiro, a geral depois.
                    const chaveDocNota = `${chavePrincipal}|${registro.docNumero}|${registro.notaCasada || registro.numeroNota || ''}`;
                    const chaveDoc = `${chavePrincipal}|${registro.docNumero}`;
                    const jaConhecidaNota = CACHE_SOLICITACAO_DOC.get(chaveDocNota);
                    const jaConhecidaDoc = CACHE_SOLICITACAO_DOC.get(chaveDoc);
                    const jaConhecida = jaConhecidaNota || jaConhecidaDoc;
                    if (jaConhecida) {
                        registro.solicitacaoProvidencia = jaConhecida.numero;
                        registro.solicitacaoSituacao = jaConhecida.situacao || '';
                        const modoCache = jaConhecida.modoConfirmacao || (jaConhecidaNota ? 'nota-especifica' : 'doc-direto');
                        registro.solicitacaoIdentificadaPor = modoCache === 'proad-nf'
                            ? `PROAD ${chavePrincipal} + NF ${jaConhecida.notaConfirmada || _pNotaDeReferencia(numeroNota) || numeroNota} explicitamente citados na certidão (em cache)`
                            : modoCache === 'trd-providencia'
                                ? `NF ${jaConhecida.notaConfirmada || _pNotaDeReferencia(numeroNota) || numeroNota} confirmada em TRD da própria providência Em Aberto (em cache)`
                                : modoCache === 'bloco-nf' || modoCache === 'nota-especifica'
                                    ? `bloco da NF ${jaConhecida.notaConfirmada || _pNotaDeReferencia(numeroNota) || numeroNota} validado na certidão (em cache)`
                                    : `referência explícita ao DOC ${registro.docNumero} (em cache)`;
                        registro.docCertidaoSolicitacao = jaConhecida.docCertidao || '';
                        console.log(`[PROAD worker] solicitação ${jaConhecida.numero} reaproveitada do cache `
                            + (jaConhecidaNota
                                ? `para a NF ${jaConhecida.notaConfirmada || _pNotaDeReferencia(numeroNota) || numeroNota} do DOC ${registro.docNumero}`
                                : `para o DOC ${registro.docNumero} (prova direta generalizável)`));
                        return registro;
                    }

                    const reunidas = [];
                    const vistos = new Set();
                    const adicionar = p => {
                        const n = _pProc(p?.numero);
                        if (!n || vistos.has(n) || /^Cancelad/i.test(p?.situacao || '')) return;
                        vistos.add(n);
                        reunidas.push(p);
                    };

                    for (const p of (providenciasConhecidas || [])) adicionar(p);

                    // O índice da seção é rápido, mas pode ser parcial/paginado. Já a aba
                    // "Providências" do processo principal é a fonte completa. Quando o TRD
                    // está no principal, consulta AS DUAS fontes em paralelo e faz merge.
                    const fontes = await Promise.allSettled([
                        _pProvidenciasVinculadasPeloIndice(
                            chavePrincipal, numeroNota, cnpj
                        ),
                        fichaPrincipal
                            ? Promise.race([
                                listarProvidencias(fichaPrincipal),
                                new Promise(resolve => setTimeout(() => resolve([]), 3400))
                              ])
                            : Promise.resolve([])
                    ]);

                    for (const fonte of fontes) {
                        if (fonte.status !== 'fulfilled') continue;
                        for (const p of (fonte.value || [])) adicionar(p);
                    }

                    if (!reunidas.length) {
                        registro.solicitacaoDiagnostico = 'nenhuma providência vinculada localizada';
                        console.warn(
                            `[PROAD worker] ${chavePrincipal}: TRD DOC ${registro.docNumero} encontrado, `
                            + `mas nenhuma providência vinculada foi listada`
                        );
                        return registro;
                    }

                    // Providência Em Aberto serve apenas para PRIORIZAR a leitura.
                    // Nunca preenche sem abrir a certidão e confirmar o vínculo com o DOC do TRD.
                    const abertas = [];
                    const abertasVistas = new Set();
                    for (const p of reunidas) {
                        const n = _pProc(p?.numero);
                        if (!n || abertasVistas.has(n)) continue;
                        const emAberto = p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || '');
                        if (!emAberto) continue;
                        abertasVistas.add(n);
                        abertas.push(p);
                    }

                    // Regra de negócio: Solicitação só pode vir de providência Em Aberto.
                    // Se todas já foram concluídas/fechadas, não percorre certidões antigas.
                    if (!abertas.length) {
                        registro.solicitacaoDiagnostico = 'nenhuma providência em aberto; Solicitação não pesquisada';
                        console.log(
                            `[PROAD worker] ${chavePrincipal}: nenhuma providência Em Aberto; `
                            + `mantendo TRD DOC ${registro.docNumero} e deixando Solicitação vazia.`
                        );
                        return registro;
                    }

                    let vinculo = null;

                    if (abertas.length === 1) {
                        const unica = abertas[0];
                        console.log(
                            `[PROAD worker] ${chavePrincipal}: única providência Em Aberto ${unica.numero}; `
                            + `abrindo a certidão para validar referência ao TRD DOC ${registro.docNumero}`
                        );

                        // Caso comum e rápido: valida primeiro APENAS a única providência aberta.
                        vinculo = await Promise.race([
                            _pIdentificarProvidenciaPorDocPrincipal(
                                [unica], chavePrincipal, registro
                            ),
                            new Promise(resolve => setTimeout(() => resolve(null), 5200))
                        ]);

                        if (!vinculo) {
                            // v11.40.2 — fallback seguro para providência única.
                            // Há certidões que confirmam o PROAD/empresa/objeto, mas não escrevem o número
                            // do DOC do TRD que está no processo principal. Nesse caso NÃO aceitamos a
                            // providência só por ser única: abrimos o TRD da própria providência e exigimos
                            // casamento exato com a mesma NF. Se ambos os TRDs tiverem competência, ela
                            // também precisa coincidir.
                            const procUnica = _pProc(unica.numero);
                            if (procUnica) {
                                console.log(
                                    `[PROAD worker] ${chavePrincipal}: certidão da única providência ${procUnica} `
                                    + `não confirmou o DOC ${registro.docNumero}; tentando o TRD da própria providência `
                                    + `para validar a NF ${_pNotaDeReferencia(numeroNota) || numeroNota}`
                                );
                                try {
                                    const achadoProv = await procurarTRDEmProcesso(
                                        procUnica,
                                        numeroNota,
                                        `validação da Solicitação ${procUnica} por TRD próprio (de ${chavePrincipal})`,
                                        procUnica,
                                        { restante: 4 },
                                        4
                                    );
                                    const regProv = achadoProv?.registro;
                                    const compPrincipal = String(registro.competencia || '').replace(/\s+/g, '');
                                    const compProvidencia = String(regProv?.competencia || '').replace(/\s+/g, '');
                                    const competenciaOk = !compPrincipal || !compProvidencia || compPrincipal === compProvidencia;

                                    if (regProv?.casouPelaNota && competenciaOk) {
                                        vinculo = {
                                            numero: procUnica,
                                            situacao: unica.situacao || 'Em Aberto',
                                            docCertidao: '',
                                            docTRDProvidencia: regProv.docNumero || '',
                                            modoConfirmacao: 'trd-providencia',
                                            nota: regProv.notaCasada || _pNotaDeReferencia(numeroNota) || null
                                        };
                                        console.log(
                                            `[PROAD worker] Solicitação confirmada por TRD próprio: ${procUnica} `
                                            + `DOC ${regProv.docNumero || '?'} casa com a NF ${_pNotaDeReferencia(numeroNota) || numeroNota}`
                                            + (compPrincipal && compProvidencia ? ` e competência ${compProvidencia}` : '')
                                            + `. Vinculando à Solicitação.`
                                        );
                                    } else if (regProv?.casouPelaNota && !competenciaOk) {
                                        console.warn(
                                            `[PROAD worker] ${procUnica}: TRD próprio casa com a NF, mas a competência diverge `
                                            + `(${compProvidencia || '(vazia)'} × ${compPrincipal || '(vazia)'}); Solicitação não preenchida.`
                                        );
                                    } else {
                                        console.warn(
                                            `[PROAD worker] ${procUnica}: nenhum TRD próprio confirmou a NF `
                                            + `${_pNotaDeReferencia(numeroNota) || numeroNota}; Solicitação não preenchida.`
                                        );
                                    }
                                } catch (e) {
                                    console.warn(
                                        `[PROAD worker] ${procUnica}: falha ao validar a Solicitação pelo TRD próprio — ${e?.message || e}`
                                    );
                                }
                            }

                            if (!vinculo) {
                                registro.solicitacaoDiagnostico =
                                    `única providência em aberto ${unica.numero} não pôde ser validada pela certidão nem por TRD próprio da mesma NF`;
                                console.warn(
                                    `[PROAD worker] ${chavePrincipal}: a única providência Em Aberto ${unica.numero} `
                                    + `NÃO foi preenchida porque nem a certidão confirmou o DOC ${registro.docNumero} `
                                    + `nem um TRD da própria providência confirmou a mesma NF.`
                                );
                                return registro;
                            }
                        }
                    } else {
                        // Com mais de uma, testa SOMENTE as providências Em Aberto.
                        const filaValidacao = abertas;

                        console.log(
                            `[PROAD worker] ${chavePrincipal}: ${abertas.length} providência(s) em aberto; `
                            + `validando por leitura de certidão a referência ao TRD DOC ${registro.docNumero} em`,
                            filaValidacao.map(p => `${p.numero}${p.situacao ? ` [${p.situacao}]` : ''}`)
                        );

                        vinculo = await Promise.race([
                            _pIdentificarProvidenciaPorDocPrincipal(
                                filaValidacao, chavePrincipal, registro
                            ),
                            new Promise(resolve => setTimeout(() => resolve(null), 6200))
                        ]);

                        if (!vinculo) {
                            registro.solicitacaoDiagnostico =
                                `nenhuma certidão validou explicitamente o DOC ${registro.docNumero}`;
                            console.warn(
                                `[PROAD worker] ${chavePrincipal}: nenhuma certidão das providências `
                                + `${filaValidacao.map(p => p.numero).join(', ')} confirmou com segurança `
                                + `o DOC ${registro.docNumero}`
                            );
                            return registro;
                        }
                    }

                    registro.solicitacaoProvidencia = vinculo.numero;
                    registro.solicitacaoSituacao = vinculo.situacao || '';
                    registro.solicitacaoIdentificadaPor = vinculo.modoConfirmacao === 'trd-providencia'
                        ? `NF ${vinculo.nota || _pNotaDeReferencia(numeroNota) || numeroNota} confirmada em TRD da própria providência Em Aberto`
                        : vinculo.modoConfirmacao === 'proad-nf'
                            ? `PROAD ${chavePrincipal} + NF ${vinculo.notaConfirmada || _pNotaDeReferencia(numeroNota) || numeroNota} explicitamente citados na certidão`
                            : `referência explícita ao DOC ${registro.docNumero} do PROAD principal`;
                    registro.docCertidaoSolicitacao = vinculo.docCertidao || '';
                    if (vinculo.docTRDProvidencia) registro.docTRDProvidenciaSolicitacao = vinculo.docTRDProvidencia;

                    // Só generaliza para as outras NFs do TRD quando a certidão citou o DOC
                    // diretamente. No formato Saúde/Unimed a confirmação está amarrada ao bloco
                    // da NF, e cada nota precisa ter o seu bloco conferido.
                    const entrada = {
                        numero: vinculo.numero,
                        situacao: vinculo.situacao || '',
                        docCertidao: vinculo.docCertidao || '',
                        modoConfirmacao: vinculo.modoConfirmacao || '',
                        notaConfirmada: vinculo.notaConfirmada || vinculo.nota || null
                    };
                    if (vinculo.modoConfirmacao === 'doc-direto') {
                        CACHE_SOLICITACAO_DOC.set(chaveDoc, entrada);
                    } else {
                        CACHE_SOLICITACAO_DOC.set(chaveDocNota, entrada);
                        if (vinculo.modoConfirmacao === 'trd-providencia') {
                            console.log(`[PROAD worker] vínculo confirmado pelo TRD da própria providência para a NF `
                                + `${vinculo.nota || '?'}: cache restrito a esta nota.`);
                        } else if (vinculo.modoConfirmacao === 'proad-nf') {
                            console.log(`[PROAD worker] vínculo confirmado por PROAD + NF explícitos na certidão `
                                + `(${chavePrincipal} / NF ${vinculo.notaConfirmada || '?'}): cache restrito a esta nota.`);
                        } else {
                            console.log(`[PROAD worker] vínculo confirmado pelo bloco da NF `
                                + `${vinculo.notaConfirmada || '?'}: cache restrito a esta nota, `
                                + `as demais NFs do DOC ${registro.docNumero} serão conferidas uma a uma`);
                        }
                    }

                    console.log(
                        `[PROAD worker] solicitação ${vinculo.numero} vinculada ao TRD DOC ${registro.docNumero} `
                        + (vinculo.modoConfirmacao === 'trd-providencia'
                            ? `por TRD da própria providência que confirmou a mesma NF`
                            : vinculo.modoConfirmacao === 'proad-nf'
                                ? `por PROAD principal + NF explicitamente citados na certidão`
                                : `por referência explícita na certidão`)
                    );
                    return registro;
                }

                async function resolverPedido({ proad, numeroNota, cnpj, tetoPdfs, permitirRelatorioMedicao = false, dataReferencia = null }) {
                    const inicio = performance.now();
                    _pCoberturaAtiva = {
                        providencias: 0, certidoes: 0, trdCandidatos: 0, trdPdfs: 0,
                        genericosCandidatos: 0, genericosPdfs: 0, genericosSemTexto: 0
                    };
                    const chave = _pProc(proad);
                    // Defesa no próprio worker: toda a busca usa a referência fiscal normalizada.
                    numeroNota = _pNotaDeReferencia(numeroNota) || numeroNota;
                    const teto = Math.max(1, Number(tetoPdfs) || 5);
                    const orcamento = { restante: teto };
                    let diagnosticoPrincipal = '';
                    let solicitacaoPreConfirmada = null;
                    // v11.40.20: evita revisitar, no fallback final de medição, providências
                    // que a busca integrada da Manutenção já verificou nesta mesma NF.
                    const providenciasAtesteManutencaoTentadas = new Set();

                    if (!chave) {
                        const r = await procurarTRDPorNotaECnpj(numeroNota, cnpj, Math.min(teto, 4));
                        r.tempoBuscaMs = Math.round(performance.now() - inicio);
                        // O fallback de Relatório de Medição é propositalmente limitado
                        // a um PROAD principal conhecido: sem essa âncora, a busca global
                        // poderia casar relatório de outra contratação com a mesma NF.
                        return r;
                    }

                    const [numero, ano] = chave.split('/');

                    // Primeiro dispara as duas fontes leves. A providência vinculada
                    // é preferida porque normalmente contém poucos documentos e evita abrir
                    // dezenas de TRDs do processo principal.
                    const promessaVinculadasIndice = _pProvidenciasVinculadasPeloIndice(
                        chave, numeroNota, cnpj
                    ).catch(() => []);
                    const promessaFichaPrincipal = lerFicha(numero, ano)
                        .then(ficha => ({ ficha, erro: null }))
                        .catch(erro => ({ ficha: null, erro }));

                    const vinculadasIndice = await promessaVinculadasIndice;
                    _pCoberturaInc('providencias', vinculadasIndice.length);
                    if (vinculadasIndice.length) {
                        if (permitirRelatorioMedicao) {
                            // v11.40.20 — Manutenção: percorre cada providência uma única vez,
                            // tentando TRD e imediatamente Relatório de Medição antes da próxima.
                            // Não faz a prova prévia em todas as certidões, porque o próprio TRD/
                            // Relatório confirmado pela NF já identifica com segurança a providência.
                            console.log(`[PROAD worker] ${chave}: ${vinculadasIndice.length} providência(s) vinculada(s) — Manutenção: tentando TRD → medição por providência`);
                            const emIndice = await _pBuscarAtesteManutencaoNasProvidencias(
                                vinculadasIndice, chave, numeroNota, cnpj, orcamento,
                                providenciasAtesteManutencaoTentadas
                            );
                            if (emIndice) {
                                emIndice.tempoBuscaMs = Math.round(performance.now() - inicio);
                                return emIndice;
                            }
                        } else {
                            // v11.40.6 — antes de procurar TRD dentro da providência, verifica a
                            // prova mais barata e independente: certidão que cite PROAD + NF.
                            solicitacaoPreConfirmada = await _pConfirmarSolicitacaoPorProadNFAntesDoTRD(
                                vinculadasIndice, chave, numeroNota
                            );

                            if (solicitacaoPreConfirmada) {
                                console.log(
                                    `[PROAD worker] ${chave}: Solicitação ${solicitacaoPreConfirmada.numero} `
                                    + `já comprovada por PROAD + NF; a busca do TRD seguirá independente dessa prova.`
                                );

                                // Se a ficha fresca da própria providência já mostrou um TRD,
                                // aproveita esse caminho curto. Se não mostrou, não gasta timeout
                                // procurando às cegas e segue direto para o processo principal.
                                if (solicitacaoPreConfirmada.temTRDNoSnapshot) {
                                    const provConfirmada = vinculadasIndice.find(
                                        p => _pProc(p?.numero) === _pProc(solicitacaoPreConfirmada.numero)
                                    ) || {
                                        numero: solicitacaoPreConfirmada.numero,
                                        situacao: solicitacaoPreConfirmada.situacao || 'Em Aberto',
                                        emAberto: true
                                    };
                                    const trdNaProvidencia = await _pBuscarProvidenciasEmParalelo(
                                        [provConfirmada], chave, numeroNota, orcamento
                                    );
                                    if (trdNaProvidencia) {
                                        _pAplicarSolicitacaoPreConfirmada(
                                            trdNaProvidencia, solicitacaoPreConfirmada, chave, numeroNota
                                        );
                                        trdNaProvidencia.tempoBuscaMs = Math.round(performance.now() - inicio);
                                        return trdNaProvidencia;
                                    }
                                }
                                console.log(`[PROAD worker] ${chave}: seguindo para o TRD do processo principal.`);
                            } else {
                                console.log(`[PROAD worker] ${chave}: ${vinculadasIndice.length} providência(s) vinculada(s) pelo índice da seção — tentando TRD antes do principal`);
                                const emIndice = await _pBuscarProvidenciasEmParalelo(
                                    vinculadasIndice, chave, numeroNota, orcamento
                                );
                                if (emIndice) {
                                    emIndice.tempoBuscaMs = Math.round(performance.now() - inicio);
                                    return emIndice;
                                }
                            }
                        }
                    }

                    // v11.40.7 — se o índice da seção não revelou a vinculação, consulta
                    // a aba Providências DO PRÓPRIO processo antes de varrer TRDs antigos.
                    // Foi o que faltou no 2139/2024: a 26304/2026 existia, mas o índice
                    // rápido não expunha a origem e o robô lia vários TRDs antigos primeiro.
                    let principalAntecipado = null;
                    let providenciasFichaAntecipadas = [];
                    if (!vinculadasIndice.length && !solicitacaoPreConfirmada) {
                        principalAntecipado = await promessaFichaPrincipal;
                        if (principalAntecipado?.ficha) {
                            try {
                                providenciasFichaAntecipadas = (await listarProvidencias(principalAntecipado.ficha))
                                    .filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || ''));
                                _pCoberturaInc('providencias', providenciasFichaAntecipadas.length);
                                if (providenciasFichaAntecipadas.length) {
                                    console.log(`[PROAD worker] ${chave}: ${providenciasFichaAntecipadas.length} providência(s) Em Aberto localizada(s) na ficha principal — tentando ANTES dos TRDs antigos.`);
                                    if (permitirRelatorioMedicao) {
                                        const rapido = await _pBuscarAtesteManutencaoNasProvidencias(
                                            providenciasFichaAntecipadas, chave, numeroNota, cnpj,
                                            { restante: Math.min(4, teto) },
                                            providenciasAtesteManutencaoTentadas
                                        );
                                        if (rapido) {
                                            rapido.tempoBuscaMs = Math.round(performance.now() - inicio);
                                            return rapido;
                                        }
                                    } else {
                                        solicitacaoPreConfirmada = await _pConfirmarSolicitacaoPorProadNFAntesDoTRD(
                                            providenciasFichaAntecipadas, chave, numeroNota
                                        );
                                        if (solicitacaoPreConfirmada) {
                                            const provConfirmada = providenciasFichaAntecipadas.find(
                                                p => _pProc(p?.numero) === _pProc(solicitacaoPreConfirmada.numero)
                                            ) || { numero: solicitacaoPreConfirmada.numero, situacao: 'Em Aberto', emAberto: true };
                                            if (solicitacaoPreConfirmada.temTRDNoSnapshot) {
                                                const rapido = await _pBuscarProvidenciasEmParalelo(
                                                    [provConfirmada], chave, numeroNota, { restante: Math.min(4, teto) }
                                                );
                                                if (rapido) {
                                                    _pAplicarSolicitacaoPreConfirmada(rapido, solicitacaoPreConfirmada, chave, numeroNota);
                                                    rapido.tempoBuscaMs = Math.round(performance.now() - inicio);
                                                    return rapido;
                                                }
                                            }
                                        } else {
                                            const rapido = await _pBuscarProvidenciasEmParalelo(
                                                providenciasFichaAntecipadas, chave, numeroNota, { restante: Math.min(4, teto) }
                                            );
                                            if (rapido) {
                                                rapido.tempoBuscaMs = Math.round(performance.now() - inicio);
                                                return rapido;
                                            }
                                        }
                                    }
                                }
                            } catch (e) {
                                console.warn(`[PROAD worker] ${chave}: falha na tentativa antecipada pelas Providências do principal — ${e?.message || e}`);
                            }
                        }
                    }

                    // v11.35.1: se ESTE trabalhador já está exatamente no PROAD
                    // principal solicitado, tente o TRD no DOM já carregado antes de
                    // consultar listas/providências. No caso do principal pesado isso
                    // evita o falso "não localizado" causado por timeout do GET.
                    let fichaPrincipalJaAberta = _pFichaAtualDoProcesso(chave);
                    if (fichaPrincipalJaAberta) {
                        // A ficha foi aberta especificamente para este pedido. Aguarda a
                        // lista de documentos estabilizar antes de concluir que não há TRD.
                        const limiteDocs = Date.now() + 2200;
                        while (!proadListarDocumentos(document).length && Date.now() < limiteDocs) {
                            await _pPausa(80);
                        }
                        fichaPrincipalJaAberta = _pFichaAtualDoProcesso(chave) || fichaPrincipalJaAberta;

                        // A coluna de documentos é rolável: o DOM só contém o trecho visível.
                        // Em processos grandes isso mostra um punhado de TRDs em vez de todos —
                        // era o que escondia o DOC 60 (NF 88) entre os 21 do 38305/2025.
                        try {
                            const doDom = proadListarDocumentos(fichaPrincipalJaAberta.doc).length;
                            const [n, a] = chave.split('/');
                            const fichaCompleta = await lerFicha(n, a, { forcarFetch: true });
                            const doFetch = proadListarDocumentos(fichaCompleta.doc).length;
                            if (doFetch > doDom) {
                                console.log(`[PROAD worker] ${chave}: DOM lista ${doDom} documento(s), `
                                    + `a ficha baixada lista ${doFetch} — usando a completa`);
                                fichaPrincipalJaAberta = fichaCompleta;
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] ${chave}: não consegui comparar com a ficha baixada `
                                + `(${e.message}); seguindo com o DOM`);
                        }

                        CACHE_FICHAS.set(chave, fichaPrincipalJaAberta);
                        try {
                            const candidatosAbertos = proadListarDocumentos(fichaPrincipalJaAberta.doc)
                                .filter(d => FILTRO_TRD.test(d.descricao))
                                .sort((a, b) => Number(b.numero || 0) - Number(a.numero || 0));
                            console.log(`[PROAD worker] ${chave} já aberto: ${candidatosAbertos.length} TRD(s) visível(is)`,
                                candidatosAbertos.slice(0, 6).map(d => `DOC ${d.numero}: ${d.descricao}`));

                            const noPrincipalAberto = await procurarTRDEmProcesso(
                                chave, numeroNota, `PROAD ${chave} (já aberto)`, null,
                                { restante: 5 }, 5, dataReferencia
                            );
                            if (noPrincipalAberto.registro?.casouPelaNota) {
                                noPrincipalAberto.registro.proadPrincipalSIGEO = chave;
                                noPrincipalAberto.registro.tempoBuscaMs = Math.round(performance.now() - inicio);
                                noPrincipalAberto.registro.origemFichaJaAberta = true;
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(
                                        noPrincipalAberto.registro, solicitacaoPreConfirmada, chave, numeroNota
                                    );
                                } else {
                                    await _pEnriquecerSolicitacaoDoPrincipal(
                                        noPrincipalAberto.registro,
                                        chave,
                                        [],
                                        numeroNota,
                                        cnpj,
                                        fichaPrincipalJaAberta
                                    );
                                }
                                return noPrincipalAberto.registro;
                            }
                        } catch (e) {
                            diagnosticoPrincipal = `principal aberto: ${e.message}`;
                            console.warn(`[PROAD worker] principal já aberto ${chave}: falha ao abrir/analisar documento:`, e.message);
                        }
                    }

                    // As providências do índice já foram tentadas antes do principal aberto.
                    // A promessa da ficha principal continua rodando em paralelo desde o início.

                    // Só agora usa a ficha principal. Se ela tiver estourado o prazo, a busca
                    // não é abortada: apenas perdemos esse fallback específico.
                    const principal = principalAntecipado || await promessaFichaPrincipal;
                    const fichaPrincipal = principal.ficha;
                    let providenciasFicha = providenciasFichaAntecipadas.length ? providenciasFichaAntecipadas : [];

                    if (fichaPrincipal && !providenciasFicha.length) {
                        try {
                            providenciasFicha = await listarProvidencias(fichaPrincipal);
                            _pCoberturaInc('providencias', providenciasFicha.filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || '')).length);
                        } catch (e) {
                            console.warn('[PROAD worker] falha ao abrir Providências do principal:', e.message);
                        }
                    } else {
                        console.warn(`[PROAD worker] principal ${chave} indisponível:`, principal.erro?.message || principal.erro);
                    }

                    // Junta as providências obtidas pelos dois caminhos e evita repetir as que
                    // já foram tentadas pelo índice da seção.
                    const jaTentadas = new Set(vinculadasIndice.map(p => _pProc(p.numero)));
                    const adicionais = _pOrdenarProvidenciasRapido(
                        providenciasFicha
                            .filter(p => p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || ''))
                            .filter(p => !jaTentadas.has(_pProc(p.numero))),
                        _pNotaDeReferencia(numeroNota), cnpj
                    ).slice(0, MAX_PROVIDENCIAS_RAPIDAS);

                    if (!permitirRelatorioMedicao && !solicitacaoPreConfirmada && (vinculadasIndice.length || adicionais.length)) {
                        solicitacaoPreConfirmada = await _pConfirmarSolicitacaoPorProadNFAntesDoTRD(
                            [...vinculadasIndice, ...adicionais], chave, numeroNota
                        );
                        if (solicitacaoPreConfirmada) {
                            console.log(
                                `[PROAD worker] ${chave}: Solicitação ${solicitacaoPreConfirmada.numero} `
                                + `comprovada pela certidão; mantendo a busca do documento de ateste separada.`
                            );
                        }
                    }

                    if (adicionais.length && !solicitacaoPreConfirmada) {
                        const emProvidencia = permitirRelatorioMedicao
                            ? await _pBuscarAtesteManutencaoNasProvidencias(
                                adicionais, chave, numeroNota, cnpj, orcamento,
                                providenciasAtesteManutencaoTentadas
                              )
                            : await _pBuscarProvidenciasEmParalelo(
                                adicionais, chave, numeroNota, orcamento
                              );
                        if (emProvidencia) {
                            emProvidencia.tempoBuscaMs = Math.round(performance.now() - inicio);
                            return emProvidencia;
                        }
                    }

                    // O processo principal é o último fallback e só é consultado se sua ficha
                    // conseguiu carregar. Uma lentidão do principal nunca mais transforma uma
                    // providência válida em "TRD não localizado" antes de ela ser tentada.
                    if (fichaPrincipal) {
                        const orcamentoPrincipal = { restante: 3 };
                        try {
                            const noPrincipal = await procurarTRDEmProcesso(
                                chave, numeroNota, `PROAD ${chave}`, null, orcamentoPrincipal, 3, dataReferencia
                            );
                            if (noPrincipal.registro?.casouPelaNota) {
                                noPrincipal.registro.proadPrincipalSIGEO = chave;
                                noPrincipal.registro.tempoBuscaMs = Math.round(performance.now() - inicio);
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(
                                        noPrincipal.registro, solicitacaoPreConfirmada, chave, numeroNota
                                    );
                                } else {
                                    await _pEnriquecerSolicitacaoDoPrincipal(
                                        noPrincipal.registro,
                                        chave,
                                        [...vinculadasIndice, ...adicionais],
                                        numeroNota,
                                        cnpj,
                                        fichaPrincipal
                                    );
                                }
                                return noPrincipal.registro;
                            }
                        } catch (e) {
                            diagnosticoPrincipal = `principal: ${e.message}`;
                            console.warn(`[PROAD worker] principal ${chave}:`, e.message);
                        }
                    }

                    // v11.40.6 — se a Solicitação já foi provada pela certidão mas o TRD
                    // não apareceu no principal, tenta o TRD da própria providência SOMENTE agora.
                    // Assim a prova da Solicitação não fica dependente do TRD e o caminho comum
                    // evita gastar tempo abrindo documentos da providência antes do principal.
                    if (solicitacaoPreConfirmada) {
                        const todasProv = [...vinculadasIndice, ...adicionais];
                        const provConfirmada = todasProv.find(
                            p => _pProc(p?.numero) === _pProc(solicitacaoPreConfirmada.numero)
                        ) || {
                            numero: solicitacaoPreConfirmada.numero,
                            situacao: solicitacaoPreConfirmada.situacao || 'Em Aberto',
                            emAberto: true
                        };
                        try {
                            const noTRDdaProvidencia = await _pBuscarProvidenciasEmParalelo(
                                [provConfirmada], chave, numeroNota, { restante: 4 }
                            );
                            if (noTRDdaProvidencia) {
                                _pAplicarSolicitacaoPreConfirmada(
                                    noTRDdaProvidencia, solicitacaoPreConfirmada, chave, numeroNota
                                );
                                noTRDdaProvidencia.tempoBuscaMs = Math.round(performance.now() - inicio);
                                return noTRDdaProvidencia;
                            }
                        } catch (e) {
                            console.warn(
                                `[PROAD worker] ${chave}: Solicitação ${solicitacaoPreConfirmada.numero} comprovada, `
                                + `mas falhou a busca de TRD dentro da própria providência: ${e?.message || e}`
                            );
                        }
                    }

                    // Fallback geral: algumas unidades usam CI/Comunicação Interna como documento
                    // de ateste no lugar do TRD. Só procura depois de esgotar TRDs e somente
                    // em providências Em Aberto ou no PROAD principal conhecido.
                    const providenciasParaCI = [];
                    const vistosCI = new Set();
                    for (const p of [...vinculadasIndice, ...adicionais]) {
                        const n = _pProc(p?.numero);
                        const aberta = p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || '');
                        if (!n || !aberta || vistosCI.has(n)) continue;
                        vistosCI.add(n);
                        providenciasParaCI.push(p);
                    }

                    for (const prov of providenciasParaCI) {
                        try {
                            const achadoCI = await procurarCIEmProcesso(
                                prov.numero,
                                numeroNota,
                                `CI de ateste na providência ${prov.numero} [Em Aberto] (de ${chave})`,
                                prov.numero,
                                2
                            );
                            if (achadoCI.registro?.casouPelaNota) {
                                achadoCI.registro.proadPrincipalSIGEO = chave;
                                achadoCI.registro.solicitacaoSituacao = prov.situacao || 'Em Aberto';
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(
                                        achadoCI.registro, solicitacaoPreConfirmada, chave, numeroNota
                                    );
                                }
                                achadoCI.registro.tempoBuscaMs = Math.round(performance.now() - inicio);
                                return achadoCI.registro;
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] CI na providência ${prov.numero}:`, e.message);
                        }
                    }

                    if (fichaPrincipal) {
                        try {
                            const noPrincipalCI = await procurarCIEmProcesso(
                                chave,
                                numeroNota,
                                `CI de ateste no PROAD ${chave}`,
                                null,
                                Number.POSITIVE_INFINITY
                            );
                            if (noPrincipalCI.registro?.casouPelaNota) {
                                const regCI = noPrincipalCI.registro;
                                regCI.proadPrincipalSIGEO = chave;
                                regCI.tempoBuscaMs = Math.round(performance.now() - inicio);
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(
                                        regCI, solicitacaoPreConfirmada, chave, numeroNota
                                    );
                                }

                                // O próprio CI pode trazer "PROAD: 25037/2026". Só transforma
                                // isso em Solicitação se o mesmo processo também estiver listado
                                // como providência Em Aberto do principal.
                                const refCI = _pProc(regCI.proadReferenciadoCI || '');
                                const abertasCI = providenciasParaCI;
                                const abertaReferenciada = refCI
                                    ? abertasCI.find(p => _pProc(p?.numero) === refCI)
                                    : null;
                                if (!regCI.solicitacaoProvidencia && abertaReferenciada) {
                                    regCI.solicitacaoProvidencia = refCI;
                                    regCI.solicitacaoSituacao = abertaReferenciada.situacao || 'Em Aberto';
                                    regCI.solicitacaoIdentificadaPor = 'PROAD explicitamente citado no CI e confirmado Em Aberto';
                                } else if (!regCI.solicitacaoProvidencia) {
                                    // Segunda possibilidade segura: exatamente uma providência Em Aberto
                                    // menciona a NF/Fatura na própria linha da aba Providências.
                                    const seguraPorNota = _pSolicitacaoSeguraParaNota(abertasCI, numeroNota);
                                    if (seguraPorNota) {
                                        const pSegura = abertasCI.find(p => _pProc(p?.numero) === seguraPorNota);
                                        regCI.solicitacaoProvidencia = seguraPorNota;
                                        regCI.solicitacaoSituacao = pSegura?.situacao || 'Em Aberto';
                                        regCI.solicitacaoIdentificadaPor = 'providência Em Aberto que menciona a NF/Fatura';
                                    }
                                }
                                return regCI;
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] CI de ateste no principal ${chave}:`, e.message);
                        }
                    }

                    // Manutenção Predial: somente depois de esgotar a busca de TRD,
                    // tenta Relatório de Medição da MESMA NF. Pode estar em providência
                    // vinculada ou diretamente no PROAD principal.
                    if (permitirRelatorioMedicao) {
                        const providenciasParaMedicao = [];
                        const vistosMedicao = new Set();
                        for (const p of [...vinculadasIndice, ...adicionais]) {
                            const n = _pProc(p?.numero);
                            if (!n || vistosMedicao.has(n) || providenciasAtesteManutencaoTentadas.has(n)) continue;
                            vistosMedicao.add(n);
                            providenciasParaMedicao.push(p);
                        }

                        if (providenciasParaMedicao.length) {
                            const emProvidencia = await _pBuscarMedicoesEmProvidenciasParalelo(
                                providenciasParaMedicao, chave, numeroNota, cnpj
                            );
                            if (emProvidencia) {
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(
                                        emProvidencia, solicitacaoPreConfirmada, chave, numeroNota
                                    );
                                }
                                emProvidencia.tempoBuscaMs = Math.round(performance.now() - inicio);
                                return emProvidencia;
                            }
                        }

                        if (fichaPrincipal) {
                            try {
                                let solicitacaoSegura = _pSolicitacaoSeguraParaNota(
                                    providenciasParaMedicao, numeroNota
                                );
                                if (!solicitacaoSegura && providenciasParaMedicao.length) {
                                    solicitacaoSegura = await _pIdentificarProvidenciaPorDocumentos(
                                        providenciasParaMedicao, numeroNota
                                    );
                                }
                                const noPrincipal = await procurarMedicaoEmProcesso(
                                    chave,
                                    numeroNota,
                                    cnpj,
                                    `relatório de medição no PROAD ${chave}`,
                                    solicitacaoSegura,
                                    Number.POSITIVE_INFINITY
                                );
                                if (noPrincipal.registro?.casouPelaNota) {
                                    noPrincipal.registro.proadPrincipalSIGEO = chave;
                                    noPrincipal.registro.tempoBuscaMs = Math.round(performance.now() - inicio);
                                    noPrincipal.registro.competencia = null;
                                    if (solicitacaoPreConfirmada) {
                                        _pAplicarSolicitacaoPreConfirmada(
                                            noPrincipal.registro, solicitacaoPreConfirmada, chave, numeroNota
                                        );
                                    }
                                    return noPrincipal.registro;
                                }
                            } catch (e) {
                                console.warn(`[PROAD worker] relatório de medição no principal ${chave}:`, e.message);
                            }
                        }
                    }

                    // v11.40.7 — ÚLTIMA rede de segurança: títulos desconhecidos.
                    // Primeiro testa documentos genéricos das providências Em Aberto e,
                    // por fim, poucos documentos recentes do principal. A confirmação
                    // continua exigindo NF exata no PDF + linguagem forte de ateste.
                    const processosFallback = [];
                    const vistosFallback = new Set();
                    for (const p of [...vinculadasIndice, ...adicionais, ...providenciasFichaAntecipadas]) {
                        const proc = _pProc(p?.numero);
                        const aberta = p?.emAberto === true || /^Em Aberto/i.test(p?.situacao || '');
                        if (!proc || !aberta || vistosFallback.has(proc)) continue;
                        vistosFallback.add(proc);
                        processosFallback.push({ processo: proc, solicitacao: proc, origem: `providência ${proc}` });
                        if (processosFallback.length >= 3) break;
                    }
                    if (!vistosFallback.has(chave)) {
                        processosFallback.push({ processo: chave, solicitacao: solicitacaoPreConfirmada?.numero || null, origem: `PROAD ${chave}` });
                    }

                    const genericosConfirmados = [];
                    for (const alvo of processosFallback) {
                        try {
                            const generico = await procurarAtesteGenericoEmProcesso(
                                alvo.processo, numeroNota, cnpj, alvo.origem,
                                alvo.solicitacao, permitirRelatorioMedicao,
                                dataReferencia, alvo.processo === chave ? 5 : 3
                            );
                            if (generico) {
                                generico.proadPrincipalSIGEO = chave;
                                if (solicitacaoPreConfirmada) {
                                    _pAplicarSolicitacaoPreConfirmada(generico, solicitacaoPreConfirmada, chave, numeroNota);
                                }
                                genericosConfirmados.push(generico);
                            }
                        } catch (e) {
                            console.warn(`[PROAD worker] ${alvo.processo}: fallback final por conteúdo indisponível — ${e?.message || e}`);
                        }
                    }

                    if (genericosConfirmados.length) {
                        const solicitacoes = [...new Set(genericosConfirmados
                            .map(r => _pProc(r?.solicitacaoProvidencia || ''))
                            .filter(Boolean))];
                        // Se duas providências diferentes comprovarem a mesma NF, não escolhe
                        // por ordem/recência. Um resultado no principal sem Solicitação não cria
                        // ambiguidade quando há exatamente uma providência comprovada.
                        if (solicitacoes.length > 1) {
                            console.warn(`[PROAD worker] ${chave} NF ${numeroNota}: fallback por conteúdo AMBÍGUO entre `
                                + `${solicitacoes.join(', ')}; nada será preenchido.`);
                        } else {
                            const escolhido = solicitacoes.length
                                ? (genericosConfirmados.find(r => _pProc(r?.solicitacaoProvidencia || '') === solicitacoes[0]) || genericosConfirmados[0])
                                : genericosConfirmados[0];
                            escolhido.tempoBuscaMs = Math.round(performance.now() - inicio);
                            return escolhido;
                        }
                    }

                    const tempo = Math.round(performance.now() - inicio);
                    const tentadas = vinculadasIndice.length + adicionais.length;
                    const resumoCobertura = _pResumoCobertura();
                    console.warn(`[PROAD worker] ${chave} NF ${numeroNota || '?'}: resultado negativo após ${resumoCobertura}.`);
                    return {
                        encontrado: false,
                        motivo: `TRD ou CI${permitirRelatorioMedicao ? ' ou Relatório de Medição' : ''} da nota ${numeroNota || '?'} não localizado na busca objetiva em ${chave}`
                            + (tentadas ? ` + ${tentadas} providência(s) vinculada(s)` : '')
                            + (solicitacaoPreConfirmada ? `; Solicitação ${solicitacaoPreConfirmada.numero} confirmada por PROAD+NF` : '')
                            + (!fichaPrincipal ? `; ficha principal indisponível (${principal.erro?.message || 'timeout'})` : '')
                            + (diagnosticoPrincipal ? `; ${diagnosticoPrincipal}` : '')
                            + `; ${resumoCobertura}`
                            + ` (${tempo} ms)`,
                        proadConsultado: chave,
                        tempoBuscaMs: tempo,
                        solicitacaoProvidencia: solicitacaoPreConfirmada?.numero || '',
                        solicitacaoSituacao: solicitacaoPreConfirmada?.situacao || '',
                        solicitacaoIdentificadaPor: solicitacaoPreConfirmada
                            ? `PROAD ${chave} + NF ${_pNotaDeReferencia(numeroNota) || numeroNota} explicitamente citados na certidão; TRD não localizado`
                            : '',
                        docCertidaoSolicitacao: solicitacaoPreConfirmada?.docCertidao || ''
                    };
                }

        const PEDIDOS_EM_CURSO = new Set();
        const PEDIDOS_ENFILEIRADOS = new Set();
        let FILA_PEDIDOS_PROAD = Promise.resolve();

        function _pEnfileirarPedido(pedido) {
            if (!pedido || !pedido.id
                || PEDIDOS_EM_CURSO.has(pedido.id)
                || PEDIDOS_ENFILEIRADOS.has(pedido.id)) return;

            const alvo = _pProc(pedido.proad);

            // Abas de outro processo continuam ignorando o pedido.
            if (pedido.exigirProcessoAtual && alvo && _pProcessoAtualDaPagina() !== alvo) return;

            PEDIDOS_ENFILEIRADOS.add(pedido.id);

            // Claim imediato: o SIGEO sabe que a aba correta recebeu o pedido,
            // mesmo se ele precisar aguardar a NF anterior terminar.
            if (pedido.exigirProcessoAtual && alvo) {
                try {
                    GM_setValue(CHAVES.resposta, {
                        id: pedido.id, parcial: true, tipo: 'claim-alvo',
                        processoAtual: alvo, enfileirado: true, quando: Date.now()
                    });
                } catch (_) {}
            }

            FILA_PEDIDOS_PROAD = FILA_PEDIDOS_PROAD
                .catch(() => {})
                .then(async () => {
                    PEDIDOS_ENFILEIRADOS.delete(pedido.id);
                    console.log(
                        `[PROAD worker] iniciando pedido enfileirado ${pedido.id} · `
                        + `${alvo || '(sem PROAD)'} NF ${_pNotaDeReferencia(pedido.numeroNota) || pedido.numeroNota}`
                    );
                    await _pAtenderPedido(pedido);
                });
        }

        async function _pAtenderPedido(pedido) {
            if (!pedido || !pedido.id || PEDIDOS_EM_CURSO.has(pedido.id)) return;
            const alvo = _pProc(pedido.proad);

            // Reserva o id ANTES de aguardar o DOM. Os pulsos do cliente podem chegar
            // enquanto a aba ainda está carregando; sem esta reserva, a mesma aba
            // iniciaria várias execuções do mesmo pedido.
            PEDIDOS_EM_CURSO.add(pedido.id);

            // v11.36: pedidos com PROAD Principal conhecido são EXCLUSIVOS da aba
            // que está naquele processo. Abas em outros PROADs não respondem nem
            // iniciam fetches concorrentes.
            let claimAntecipado = false;
            if (pedido.exigirProcessoAtual && alvo) {
                const atualInicial = _pProcessoAtualDaPagina();
                if (atualInicial !== alvo) {
                    PEDIDOS_EM_CURSO.delete(pedido.id);
                    return;
                }

                // A URL/cabeçalho já confirma que ESTA é a aba dedicada correta.
                // Reivindica imediatamente; não espera o DOM completo para avisar o SIGEO.
                try {
                    GM_setValue(CHAVES.resposta, {
                        id: pedido.id, parcial: true, tipo: 'claim-alvo',
                        processoAtual: atualInicial, quando: Date.now()
                    });
                    claimAntecipado = true;
                } catch (_) {}

                await _pAguardarProcessoPronto(alvo, 6500);
                if (_pProcessoAtualDaPagina() !== alvo) {
                    PEDIDOS_EM_CURSO.delete(pedido.id);
                    return;
                }
            }

            const t0 = performance.now();
            const processoAtual = _pProcessoAtualDaPagina();
            const workerAlvo = !!(alvo && processoAtual === alvo);

            if (workerAlvo && !claimAntecipado) {
                try {
                    GM_setValue(CHAVES.resposta, {
                        id: pedido.id, parcial: true, tipo: 'claim-alvo',
                        processoAtual, quando: Date.now()
                    });
                } catch (_) {}
            }

            const notaPedidoNormalizada = _pNotaDeReferencia(pedido.numeroNota) || pedido.numeroNota;
            console.log('[PROAD worker] pedido exclusivo:', pedido.proad, 'nota', notaPedidoNormalizada,
                notaPedidoNormalizada !== pedido.numeroNota
                    ? `(recebida ${pedido.numeroNota}; normalizada)`
                    : (workerAlvo ? '(aba-alvo)' : '(fallback)'));

            let resposta;
            try {
                resposta = {
                    id: pedido.id, ok: true, dados: await resolverPedido(pedido),
                    workerAlvo, processoAtual
                };
            } catch (e) {
                resposta = {
                    id: pedido.id, ok: false, erro: e?.message || String(e),
                    workerAlvo, processoAtual
                };
            } finally {
                PEDIDOS_EM_CURSO.delete(pedido.id);
            }

            try {
                GM_setValue(CHAVES.resposta, resposta);
                console.log(`[PROAD worker] resposta em ${Math.round(performance.now() - t0)} ms`,
                    workerAlvo ? '(aba-alvo)' : '');
            } catch (e) {
                console.error('[PROAD worker] falha ao responder:', e);
            }
        }

        GM_addValueChangeListener(CHAVES.pedido, (nome, anterior, pedido, remoto) => {
            if (!remoto || !pedido || !pedido.id) return;
            _pEnfileirarPedido(pedido);
        });

        // Se a aba foi aberta DEPOIS que o SIGEO publicou o pedido, o listener não
        // recebe o valor antigo. Ao terminar de iniciar, lê o pedido pendente e assume
        // somente se esta aba estiver no processo solicitado.
        setTimeout(() => {
            try {
                const pendente = GM_getValue(CHAVES.pedido, null);
                if (pendente?.id && (Date.now() - Number(pendente.quando || 0)) < 20000) {
                    _pEnfileirarPedido(pendente);
                }
            } catch (_) {}
        }, 120);

        console.log('%c[PROAD worker] pronto — esta aba atende os pedidos do SIGEO',
            'color:#0a7;font-weight:bold');
    }

    // ══════════════════════════════════════════════════════════════════════════
    // LADO SIGEO — o cliente
    // ══════════════════════════════════════════════════════════════════════════
    const _cacheTRD = new Map();     // "19458/2026|35" → resultado
    const _cacheTRDEmCurso = new Map(); // evita duas buscas simultâneas da mesma NF/PROAD
    const PROAD_CACHE_PERSISTENTE = 'proad_trd_confirmados_v114008';
    const PROAD_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

    function _lerTRDPersistente(chave) {
        try {
            const todos = GM_getValue(PROAD_CACHE_PERSISTENTE, {}) || {};
            const item = todos[chave];
            if (!item || !item.quando || (Date.now() - item.quando) > PROAD_CACHE_TTL_MS) return null;
            return item.dados || null;
        } catch (_) { return null; }
    }

    function _gravarTRDPersistente(chave, dados) {
        if (!dados?.encontrado || dados?.avisoNota) return;

        // Um TRD encontrado diretamente no PROAD principal pode ainda precisar da
        // Solicitação de Providência. Não congela esse resultado incompleto por 30 dias:
        // na próxima consulta ele deve poder tentar novamente o vínculo por certidão.
        const origemNoPrincipal = !!(
            _pProc(dados?.proadConsultado)
            && _pProc(dados?.proadConsultado) === _pProc(dados?.proadPrincipalSIGEO)
        );
        if (
            origemNoPrincipal
            && dados?.tipoDocumento !== 'relatorio-medicao'
            && !dados?.solicitacaoProvidencia
        ) return;

        try {
            const todos = GM_getValue(PROAD_CACHE_PERSISTENTE, {}) || {};
            todos[chave] = { quando: Date.now(), dados };
            const chaves = Object.keys(todos);
            if (chaves.length > 250) {
                chaves.sort((a, b) => (todos[a]?.quando || 0) - (todos[b]?.quando || 0));
                for (const k of chaves.slice(0, chaves.length - 200)) delete todos[k];
            }
            GM_setValue(PROAD_CACHE_PERSISTENTE, todos);
        } catch (_) { /* cache é apenas otimização */ }
    }

    let _abaProadAberta = null;      // aba que NÓS abrimos (para fechar depois)
    let _timerFecharAba = null;

    function _trabalhadorEstaVivo() {
        try {
            const ultimo = GM_getValue(PROAD_CHAVES.vivo, 0);
            return (Date.now() - Number(ultimo || 0)) < 8000;
        } catch (e) { return false; }
    }

    async function _garantirTrabalhador() {
        if (_trabalhadorEstaVivo()) return true;

        proadLog('nenhuma aba do PROAD atendendo — abrindo uma em segundo plano');
        try {
            _abaProadAberta = GM_openInTab(PROAD_CFG.base + PROAD_CFG.paginaLeve,
                { active: false, insert: true, setParent: true });
        } catch (e) {
            proadLog('não consegui abrir a aba:', e.message);
            return false;
        }

        const limite = Date.now() + PROAD_CFG.timeoutAbrirAbaMs;
        while (Date.now() < limite) {
            await _pPausa(500);
            if (_trabalhadorEstaVivo()) { proadLog('trabalhador no ar'); return true; }
        }
        return false;
    }

    function _agendarFechamentoDaAba() {
        if (!_abaProadAberta) return;
        clearTimeout(_timerFecharAba);
        _timerFecharAba = setTimeout(() => {
            try { _abaProadAberta.close(); proadLog('aba do PROAD fechada por ociosidade'); } catch (e) {}
            _abaProadAberta = null;
        }, PROAD_CFG.ociosidadeParaFecharMs);
    }

    function _urlFichaProad(chave) {
        const p = _pProc(chave);
        if (!p) return PROAD_CFG.base + PROAD_CFG.paginaLeve;
        const [n, a] = p.split('/');
        return `${PROAD_CFG.base}${PROAD_CFG.caminhoFicha}?faces-redirect=true&numeroProtocolo=${n}&numeroAno=${a}`;
    }

    function _abrirAbaProadAlvo(chave) {
        try {
            proadLog(`abrindo trabalhador dedicado no PROAD ${chave}`);
            return GM_openInTab(_urlFichaProad(chave),
                { active: false, insert: true, setParent: true });
        } catch (e) {
            console.warn('[SIGEO×PROAD] não consegui abrir o PROAD alvo:', e.message);
            return null;
        }
    }

    function _enviarPedido(proad, numeroNota, cnpj, permitirRelatorioMedicao = false, dataReferencia = null) {
        return new Promise((resolve) => {
            const chaveAlvo = _pProc(proad);
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            let ouvinte = null, temporizador = null, timerAbrir = null, timerPulso = null;
            let houveClaimAlvo = false, encerrado = false;
            const iniciarTimeout = (ms) => {
                clearTimeout(temporizador);
                temporizador = setTimeout(() => encerrar(melhorNegativo || {
                    encontrado:false,
                    motivo: chaveAlvo
                        ? `a aba dedicada do PROAD ${chaveAlvo} não concluiu a leitura a tempo`
                        : 'o trabalhador do PROAD não respondeu a tempo'
                }), ms);
            };
            let abaDedicada = null;
            let melhorNegativo = null;

            const encerrar = (resultado) => {
                if (encerrado) return;
                encerrado = true;
                try { if (ouvinte !== null) GM_removeValueChangeListener(ouvinte); } catch (_) {}
                clearTimeout(temporizador); clearTimeout(timerAbrir); clearInterval(timerPulso);
                // v11.36.11: NÃO fecha automaticamente a aba dedicada.
                // Durante o diagnóstico precisamos preservar console, viewer e estado JSF
                // exatamente como ficaram após a leitura. O usuário pode fechá-la manualmente.
                if (abaDedicada) {
                    try {
                        console.log('[SIGEO×PROAD] aba dedicada mantida aberta para diagnóstico.');
                    } catch (_) {}
                }
                resolve(resultado);
            };

            const montarPedido = () => ({
                id, proad: chaveAlvo, numeroNota, cnpj, dataReferencia,
                tetoPdfs: PROAD_CFG.maxTrdsPorProcesso,
                permitirRelatorioMedicao: !!permitirRelatorioMedicao,
                exigirProcessoAtual: !!chaveAlvo,
                pulso: Date.now(), quando: Date.now()
            });
            const publicar = () => {
                try { GM_setValue(PROAD_CHAVES.pedido, montarPedido()); }
                catch (e) { encerrar({ encontrado:false, motivo:'falha ao enfileirar o pedido: '+e.message }); }
            };

            try {
                ouvinte = GM_addValueChangeListener(PROAD_CHAVES.resposta,
                    (nome, anterior, resposta, remoto) => {
                        if (!remoto || !resposta || resposta.id !== id) return;
                        if (resposta.parcial && resposta.tipo === 'claim-alvo') {
                            houveClaimAlvo = true;
                            clearTimeout(timerAbrir);
                            // A aba correta já assumiu. Dá tempo apenas para ela concluir
                            // TRD + certidão, sem reabrir trabalhador nem aceitar falso timeout.
                            iniciarTimeout(30000);
                            return;
                        }
                        const resultado = resposta.ok ? resposta.dados
                            : { encontrado:false, motivo: resposta.erro || 'falha no trabalhador PROAD' };

                        if (Array.isArray(resultado?.diagnosticosSolicitacao)
                            && resultado.diagnosticosSolicitacao.length) {
                            console.groupCollapsed(
                                `[SIGEO×PROAD] Diagnóstico da Solicitação — ${chaveAlvo || proad || '(sem PROAD)'} `
                                + `NF ${numeroNota || '?'}`
                            );
                            for (const d of resultado.diagnosticosSolicitacao) {
                                const msg = `[SIGEO×PROAD][Solicitação] ${d?.mensagem || d}`;
                                if (d?.nivel === 'erro') console.error(msg);
                                else if (d?.nivel === 'aviso') console.warn(msg);
                                else console.log(msg);
                            }
                            if (resultado?.solicitacaoDiagnostico) {
                                console.warn('[SIGEO×PROAD][Solicitação] Resultado:', resultado.solicitacaoDiagnostico);
                            }
                            console.groupEnd();
                        }

                        if (resultado?.encontrado) return encerrar(resultado);
                        melhorNegativo = resultado || melhorNegativo;
                        // Em modo exclusivo só a aba-alvo pode responder. Portanto a
                        // resposta negativa dela é final; não existe corrida com outras abas.
                        if (chaveAlvo && resposta.workerAlvo) return encerrar(melhorNegativo);
                        if (!chaveAlvo) return encerrar(melhorNegativo);
                    });
            } catch (e) {
                return encerrar({ encontrado:false, motivo:'GM_addValueChangeListener indisponível' });
            }

            publicar();

            if (chaveAlvo) {
                // Dá uma janela curta para uma aba JÁ aberta exatamente no processo.
                // Se ninguém reivindicar, abre uma aba dedicada diretamente na ficha.
                timerAbrir = setTimeout(() => {
                    if (encerrado || houveClaimAlvo) return;
                    abaDedicada = _abrirAbaProadAlvo(chaveAlvo);
                }, 500);

                // Re-publica o MESMO pedido com pulso novo. Isso garante que uma aba
                // recém-aberta em document-start receba o evento depois de carregar.
                timerPulso = setInterval(() => {
                    if (!encerrado && !houveClaimAlvo) publicar();
                }, 650);
            }

            iniciarTimeout(PROAD_CFG.timeoutPedidoMs);
        });
    }

    /**
     * Busca o TRD de uma nota. Delega ao trabalhador que roda na aba do PROAD.
     * Nunca lança: em caso de falha devolve { encontrado:false, motivo }.
     */
    async function buscarTRDnoPROAD(proadPrincipal, numeroNota, cnpj, permitirRelatorioMedicao = false, dataReferencia = null) {
        const chaveProc = _pProc(proadPrincipal);
        const notaBusca = _pNotaDeReferencia(numeroNota) || '';
        const sufixoModo = permitirRelatorioMedicao ? '|fallback-medicao' : '';
        const chaveCache = chaveProc
            ? `${chaveProc}|${notaBusca}${sufixoModo}`
            : `nota:${notaBusca}|cnpj:${_pSoDigitos(cnpj)}${sufixoModo}`;

        if (_cacheTRD.has(chaveCache)) return _cacheTRD.get(chaveCache);
        const persistido = _lerTRDPersistente(chaveCache);
        if (persistido) {
            _cacheTRD.set(chaveCache, persistido);
            proadLog(`⚡ TRD recuperado do cache: DOC ${persistido.docNumero || '?'} @ ${persistido.proadConsultado || ''}`);
            return persistido;
        }

        if (_cacheTRDEmCurso.has(chaveCache)) {
            return await _cacheTRDEmCurso.get(chaveCache);
        }

        if (!chaveProc && !notaBusca) {
            const r = { encontrado: false, motivo: 'sem PROAD principal e sem número de nota' };
            _cacheTRD.set(chaveCache, r);
            return r;
        }

        const promessa = (async () => {
            // Com PROAD Principal conhecido, _enviarPedido() trabalha em modo
            // exclusivo e abre diretamente a ficha correta se necessário. O worker
            // genérico só é necessário nos raros fallbacks sem PROAD principal.
            if (!chaveProc && !await _garantirTrabalhador()) {
                const motivo = 'nenhuma aba do PROAD respondeu (abra o PROAD logado e repita)';
                console.warn('[SIGEO×PROAD] ' + motivo);
                return { encontrado: false, motivo };
            }

            const resultado = await _enviarPedido(chaveProc, notaBusca, cnpj, permitirRelatorioMedicao, dataReferencia);
            if (!chaveProc) _agendarFechamentoDaAba();

            if (resultado.encontrado) {
                _cacheTRD.set(chaveCache, resultado);
                _gravarTRDPersistente(chaveCache, resultado);
                const rotuloDoc = resultado.tipoDocumento === 'relatorio-medicao' ? 'Relatório de Medição' : 'TRD';
                proadLog(`✅ ${rotuloDoc} DOC ${resultado.docNumero}`
                    + (resultado.tipoDocumento === 'relatorio-medicao' ? '' : ` · competência ${resultado.competencia}`)
                    + ` · última assinatura ${resultado.ultimaAssinatura}`
                    + (resultado.solicitacaoProvidencia
                        ? ` · solicitação ${resultado.solicitacaoProvidencia}`
                        : ` · solicitação não identificada`));
            } else {
                console.warn(`[SIGEO×PROAD] TRD não localizado para `
                    + `${chaveProc || '(sem PROAD)'} nota ${notaBusca}:`, resultado.motivo);
            }
            return resultado;
        })();

        _cacheTRDEmCurso.set(chaveCache, promessa);
        try {
            return await promessa;
        } finally {
            _cacheTRDEmCurso.delete(chaveCache);
        }
    }

    /**
     * Enriquece a linha com o TRD sem interromper o lote.
     * Saúde: o PROAD Principal vem do Cadastro de Credenciados (CNPJ → PROAD).
     * Demais módulos: mantém o PROAD da contratação informado pelo SIGEO.
     */
    async function enriquecerComTRD(documento, registroSelecionado, contexto = 'padrao', linhaInfo = null) {
        try {
            // Busca pelo número fiscal real, não pela chave interna longa da NFS-e.
            const numeroNota = _pNumeroNotaParaPROAD(documento, registroSelecionado) || null;
            documento.numeroFiscalNormalizado = numeroNota || '';

            const cnpj = registroSelecionado?.fornecedor?.documento
                || documento?.fornecedor?.documento
                || documento?.xml?.cnpj
                || null;
            const contratoEmpenho = obterContratoEmpenhoParaCadastro(documento, registroSelecionado);

            let proad = null;
            if (contexto === 'saude') {
                proad = await obterProadPrincipalSaudePorCnpj(cnpj);
                documento.origemProadTRD = proad ? 'cadastro-saude' : 'busca-global-nf-cnpj';
                documento.proadPrincipalCadastro = proad || '';
                documento.proadPrincipalTRD = proad || '';
                if (!proad) {
                    console.warn(`[SIGEO×PROAD] Saúde: CNPJ ${normalizarCNPJLocal(cnpj) || '(vazio)'} sem PROAD Principal inequívoco no Cadastro; fallback por NF+CNPJ.`);
                }
            } else if (contexto === 'manutencao') {
                const achado = await obterProadPrincipalManutencaoSeguro(contratoEmpenho, cnpj);
                if (achado) {
                    proad = achado.proad;
                    documento.proadPrincipalCadastro = proad;
                    documento.origemProadTRD = 'cadastro-manutencao';
                    documento.criterioProadCadastro = achado.criterio;
                } else if (linhaInfo) {
                    // Exceção: Cadastro não conseguiu resolver de forma coerente. Lê a
                    // contratação ATUAL da própria NF no modal do SIGEO, sem salvar nada.
                    const proadAtualSIGEO = await obterProadPrincipalAtualNoModalSIGEO(linhaInfo, numeroNota, 'Manutenção');
                    if (proadAtualSIGEO) {
                        proad = proadAtualSIGEO;
                        documento.origemProadTRD = 'sigeo-modal-atual';
                        console.log(
                            `[SIGEO×PROAD] Manutenção NF ${numeroNota || '?'}: `
                            + `usando contratação atual exibida pelo SIGEO → ${proad}`
                        );
                    }
                }
            } else if (contexto === 'servicos') {
                const ehNFSe = registroEhNFSe(registroSelecionado) || !!documento?.ehNFSe;

                if (ehNFSe) {
                    // v11.40.27 — NFS-e: a contratação ATUAL da própria NF é a fonte
                    // prioritária do PROAD. O Cadastro pode conter histórico do fornecedor
                    // e o campo processoAdministrativo da listagem/API pode estar defasado
                    // em relação à contratação que o modal efetivamente exibe.
                    documento.destinoPlanilha = 'servicos';

                    const cadastroServicos = await obterProadPrincipalCadastroGeral('servicos', contratoEmpenho, cnpj);
                    const proadCadastro = _pProc(cadastroServicos?.proad || '');
                    if (proadCadastro) documento.proadPrincipalCadastro = proadCadastro;

                    let proadAtualSIGEO = null;
                    if (linhaInfo) {
                        proadAtualSIGEO = await obterProadPrincipalAtualNoModalSIGEO(linhaInfo, numeroNota, 'Serviços');
                    }

                    if (proadAtualSIGEO) {
                        proad = proadAtualSIGEO;
                        documento.origemProadTRD = 'sigeo-modal-atual-nfse';
                        if (proadCadastro && proadCadastro !== proadAtualSIGEO) {
                            console.warn(
                                `[SIGEO×PROAD] Serviços NF ${numeroNota || '?'}: `
                                + `Cadastro histórico ${proadCadastro} diverge da contratação atual ${proadAtualSIGEO}; `
                                + 'prevalece a própria NFS-e.'
                            );
                        }
                        console.log(
                            `[SIGEO×PROAD] Serviços NF ${numeroNota || '?'}: `
                            + `PROAD atual confirmado na própria NFS-e → ${proad}`
                        );
                    } else if (proadCadastro) {
                        // Se o modal não puder ser lido, mantém um fallback funcional pelo
                        // Cadastro de Serviços, mas sem consultar Mercadoria para uma NFS-e.
                        proad = proadCadastro;
                        documento.origemProadTRD = 'cadastro-servicos-fallback-nfse';
                        documento.criterioProadCadastro = cadastroServicos?.criterio;
                        console.warn(
                            `[SIGEO×PROAD] Serviços NF ${numeroNota || '?'}: `
                            + `não foi possível ler a contratação atual; usando Cadastro de Serviços → ${proad}`
                        );
                    }
                } else {
                    // Documentos que NÃO são NFS-e continuam podendo pertencer ao universo
                    // Água/Correios/Energia/Mercadoria/Telefonia. Só aqui há confronto entre
                    // os dois Cadastros.
                    const achado = await obterProadPrincipalServicosOuMercadoria(contratoEmpenho, cnpj);
                    if (achado) {
                        proad = achado.proad;
                        documento.proadPrincipalCadastro = proad;
                        documento.origemProadTRD = achado.origem;
                        documento.criterioProadCadastro = achado.criterio;
                        if (!documento.destinoPlanilha && achado.destino) documento.destinoPlanilha = achado.destino;
                    } else if (linhaInfo) {
                        const proadAtualSIGEO = await obterProadPrincipalAtualNoModalSIGEO(linhaInfo, numeroNota, 'Serviços');
                        if (proadAtualSIGEO) {
                            proad = proadAtualSIGEO;
                            documento.origemProadTRD = 'sigeo-modal-atual';
                            console.log(
                                `[SIGEO×PROAD] Serviços NF ${numeroNota || '?'}: `
                                + `usando contratação atual exibida pelo SIGEO → ${proad}`
                            );
                        }
                    }
                }
            }

            // Fallback dos módulos não-Saúde: PROAD informado pelo SIGEO.
            if (!proad && contexto !== 'saude') {
                proad = _pProc(registroSelecionado?.contratacao?.processoAdministrativo || documento?.contratacao?.processoAdministrativo || '');
                documento.origemProadTRD = 'sigeo-fallback';
            }
            documento.proadPrincipalTRD = proad || '';
            // O ateste (ou, na falta, a emissão) orienta a escolha entre TRDs de um
            // contrato com muitas medições: o TRD da nota é juntado por perto.
            const dataReferencia = registroSelecionado?.dataAteste
                || documento?.dataAteste
                || registroSelecionado?.dataEmissao
                || documento?.xml?.dataEmissao
                || null;
            documento.trd = await buscarTRDnoPROAD(
                proad, numeroNota, cnpj, contexto === 'manutencao', dataReferencia
            );
        } catch (e) {
            console.warn('[SIGEO×PROAD] enriquecimento falhou:', e.message);
            documento.trd = { encontrado: false, motivo: e.message };
        }
    }

    // ─── Células da planilha ───────────────────────────────────────────────────
    // Competência TRD · Última assinatura TRD · TRD (documento).
    // A data de ateste do SIGEO segue na coluna 6: as duas ficam lado a lado,
    // sem comparação automática.
    function _celulasTRD(doc, incluirSolicitacao = false) {
        const t = doc?.trd;

        if (!t || !t.encontrado) {
            const motivo = t?.motivo || 'TRD não consultado';
            const solicitacaoConfirmada = _pProc(t?.solicitacaoProvidencia || '') || '';
            const titulo = solicitacaoConfirmada
                ? `Solicitação ${solicitacaoConfirmada} confirmada por PROAD+NF, mas TRD não localizado: ${motivo}`
                : `TRD não localizado: ${motivo}`;
            const aviso = { fundo: CORES.AMARELO_CLARO, titulo };
            const celulas = [_cel('', aviso), _cel('', aviso), _cel('TRD não localizado', aviso)];
            return incluirSolicitacao
                ? [_cel(solicitacaoConfirmada, aviso), ...celulas]
                : celulas;
        }

        const solicitacao = _pProc(t.solicitacaoProvidencia || '') || '';
        const ehMedicao = t.tipoDocumento === 'relatorio-medicao';
        const ehCI = t.tipoDocumento === 'ci-ateste';
        const rotuloDocumento = ehMedicao ? 'Relatório de Medição' : (ehCI ? 'CI/Comunicação Interna de ateste' : 'TRD');
        const detalhe = [
            ehMedicao ? 'Fallback: Relatório de Medição (nenhum TRD localizado)' : '',
            ehCI ? 'Fallback: CI/Comunicação Interna aceita como documento de ateste (nenhum TRD localizado)' : '',
            solicitacao ? `Solicitação de Providência: ${solicitacao}${t.solicitacaoSituacao ? ` [${t.solicitacaoSituacao}]` : ''}` : '',
            t.ondeEstava ? `Encontrado em: ${t.ondeEstava}` : '',
            t.descricao || '',
            t.contrato ? `Contrato ${t.contrato}` : '',
            t.fornecedor || '',
            t.notas?.length ? `Nota(s) no ${rotuloDocumento}: ${t.notas.join(', ')}` : '',
            (t.valorGlobal !== null && t.valorGlobal !== undefined)
                ? `Valor global: ${Formatacao.formatarValorBrasileiro(t.valorGlobal)}` : '',
            t.assinaturas?.length
                ? 'Assinaturas: ' + t.assinaturas.map(a => `${a.nome || '?'} (${a.data || 's/ data'})`).join(' · ')
                : 'Sem assinatura digital legível',
            t.avisoNota || '',
            t.avisoCnpj || '',
            t.totalTRDsNoProcesso > 1 ? `${t.totalTRDsNoProcesso} TRDs no processo` : '',
            t.semTexto ? 'PDF digitalizado: sem camada de texto' : ''
        ].filter(Boolean).join(' | ');

        const incerto = !!t.avisoNota || !!t.avisoCnpj || t.semTexto;
        const estilo = incerto ? { fundo: CORES.AMARELO_CLARO, titulo: detalhe } : { titulo: detalhe };
        const celulas = [
            // Relatório de Medição nunca fornece Competência TRD para a planilha.
            // CI de ateste fornece competência quando ela estiver explicitamente escrita no PDF.
            _cel(ehMedicao ? '' : (t.competencia || ''), estilo),
            _cel(t.ultimaAssinatura || '', estilo),
            _cel(`${ehMedicao ? 'MEDIÇÃO ' : (ehCI ? 'CI ' : '')}DOC ${t.docNumero || '?'} @ ${t.proadConsultado}`, estilo)
        ];

        if (!incluirSolicitacao) return celulas;

        const estiloSolicitacao = solicitacao
            ? estilo
            : {
                fundo: CORES.AMARELO_CLARO,
                titulo: `${rotuloDocumento} localizado, mas não foi possível identificar com segurança uma Solicitação de Providência Em Aberto referente à NF.`
              };
        return [_cel(solicitacao, estiloSolicitacao), ...celulas];
    }

    // Diagnóstico do canal entre as abas:  await __diagWorker()
    async function _diagWorker() {
        const ultimo = Number(GM_getValue(PROAD_CHAVES.vivo, 0) || 0);
        const idade = ultimo ? Math.round((Date.now() - ultimo) / 1000) : null;
        const r = {
            trabalhadorVisto: ultimo ? new Date(ultimo).toLocaleTimeString('pt-BR') : 'nunca',
            segundosDesdeOSinal: idade,
            consideradoVivo: _trabalhadorEstaVivo(),
            abaAbertaPorNos: !!_abaProadAberta
        };
        console.log('%c═══ CANAL SIGEO ↔ PROAD ═══', 'font-weight:bold;color:#0a7');
        console.log(JSON.stringify(r, null, 2));

        if (!r.consideradoVivo) {
            console.warn('Nenhuma aba do PROAD está anunciando presença. Verifique:');
            console.warn('  1. há uma aba aberta em proad.trt3.jus.br, logada?');
            console.warn('  2. no console DELA aparece "[PROAD worker] pronto"?');
            console.warn('  3. o Tampermonkey está habilitado naquela aba?');
            return r;
        }

        console.log('Enviando pedido de teste (19458/2026, nota 35)...');
        const inicio = Date.now();
        const dados = await _enviarPedido('19458/2026', '35');
        r.tempoSegundos = Math.round((Date.now() - inicio) / 1000);
        r.resposta = dados;
        console.log(JSON.stringify(r, null, 2));
        return r;
    }
    try { (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).__diagWorker = _diagWorker; }
    catch (e) { window.__diagWorker = _diagWorker; }

    // Teste manual no console do SIGEO:  await __testarTRD('19458/2026', '35')
    try { (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).__testarTRD = buscarTRDnoPROAD; }
    catch (e) { window.__testarTRD = buscarTRDnoPROAD; }


    class ProcessamentoDocsFiscais {
        document;
        resultadoConsultaTabela;
        dadosConsultaTabelaDocsFiscais;
        urlPadraoTabela = '/sidof-service/documentosFiscais/jt';
        xhrOriginalInterceptado = false;
        bearerToken = null;

        constructor(documentJanela) {
            this.document = documentJanela;
        }

        interceptarConsultaDadosTabela() {
            // Evita interceptar múltiplas vezes
            if (this.xhrOriginalInterceptado) {
                logDebug('[SIGEO Script] XHR já interceptado anteriormente.');
                return;
            }

            const originalOpen = XMLHttpRequest.prototype.open;

            // Guardar os getters originais de TODAS as propriedades de resposta
            const originalGetters = {
                response: Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response').get,
                responseText: Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText').get,
                responseJSON: Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseJSON')?.get
            };

            let self = this;

            // Sobrescrever XMLHttpRequest.open
            XMLHttpRequest.prototype.open = function (method, url) {
                this._url = url;
                this._method = method;
                this._dadosFiltrados = null; // Armazenar dados filtrados aqui

                this.addEventListener('load', function () {
                    try {
                        // Captura dados da tabela base
                        if (typeof url === 'string' && url.includes(self.urlPadraoTabela) && this.status === 200) {
                            let dados = null;
                            if (this.getResponseHeader('content-type')?.includes('application/json')) {
                                dados = JSON.parse(this.responseText);
                            } else {
                                dados = this.responseText;
                            }

                            self.resultadoConsultaTabela = {
                                url: url,
                                status: this.status,
                                response: dados
                            };

                            self.dadosConsultaTabelaDocsFiscais = dados?.results;
                            window._sigeoUltimosDadosTabela = dados?.results;
                            window.dispatchEvent(new CustomEvent('_sigeoTabelaAtualizada', { detail: dados }));

                            logDebug('[SIGEO Script] ❇ Dados capturados da tabela base:', self.resultadoConsultaTabela);

                            self.controlarExibicaoBotoesRobo();
                        }
                    } catch (e) {
                        console.error('[SIGEO Script] Erro ao capturar/parsing XHR:', e);
                    }
                });
                return originalOpen.apply(this, arguments);
            };

            // Interceptar RESPONSE (principal)
            Object.defineProperty(XMLHttpRequest.prototype, 'response', {
                get: function () {
                    // Se tem dados filtrados, retornar eles
                    if (this._dadosFiltrados !== null && this._dadosFiltrados != undefined) {
                        logDebug('[SIGEO] 📦 Retornando response filtrado - this._dadosFiltrados != null', this._dadosFiltrados);
                        return this._dadosFiltrados;
                    }

                    const originalResponse = originalGetters.response.call(this);

                    // Verificar se é a URL da tabela e se precisa filtrar
                    if (this._url?.includes(self.urlPadraoTabela) &&
                        this.readyState === 4 &&
                        this.status === 200) {

                        try {
                            logDebug(`Analisando resposta...`);
                            let dados = null;

                            // Parse baseado no tipo
                            if (typeof originalResponse === 'string') {
                                dados = JSON.parse(originalResponse);
                            } else if (typeof originalResponse === 'object') {
                                dados = originalResponse;
                            }

                            // Aplicar filtro se necessário
                            if (dados?.results && FILTRO_ATESTE_ATUAL.filtroAplicado && (FILTRO_ATESTE_ATUAL?.dataAtesteInicio || FILTRO_ATESTE_ATUAL?.dataAtesteFim)) {
                                logDebug('[SIGEO] 🔍 Filtrando response - Total original:', dados.results.length);

                                const resultadosOriginais = [...dados.results]; // Backup

                                dados.results = self.filtrarPorDataAteste(
                                    dados.results,
                                    FILTRO_ATESTE_ATUAL.dataAtesteInicio,
                                    FILTRO_ATESTE_ATUAL.dataAtesteFim
                                );

                                logDebug('[SIGEO] ✅ Filtrado:', dados.results.length, 'de', resultadosOriginais.length);

                                let h2 = document.querySelector("h2");

                                if (h2) {
                                    h2.textContent = `Documentos Fiscais (${dados.results.length}/${resultadosOriginais.length})`;
                                }
                                // Armazenar dados filtrados
                                this._dadosFiltrados = dados;
                                self.dadosConsultaTabelaDocsFiscais = dados?.results;

                                return dados;
                            }
                        } catch (e) {
                            console.error('[SIGEO] Erro ao filtrar response:', e);
                        }
                    }

                    return originalResponse;
                },
                configurable: true
            });

            this.xhrOriginalInterceptado = true;
        }

        filtrarPorDataAteste(resultados, dataInicio, dataFim) {
            if (!dataInicio && !dataFim) {
                return resultados; // Sem filtro, retorna tudo
            }

            return resultados.filter(item => {
                // Verificar se o item tem dataAteste
                // Ajuste o nome do campo conforme sua API (pode ser dataAteste, data_ateste, etc.)
                const dataAteste = item.dataAteste || item.data_ateste || item.DataAteste;

                if (!dataAteste) {
                    // Se não tem data ateste, decidir se inclui ou não
                    // Opção 1: Excluir itens sem data ateste
                    return false;

                    // Opção 2: Incluir itens sem data ateste
                    // return true;
                }

                // Converter para Date para comparação
                const dataAtesteDate = this.parseData(dataAteste);

                // Filtrar por data início
                if (dataInicio) {
                    const dataInicioDate = new Date(`${dataInicio}T00:00:00-03:00`);
                    dataInicioDate.setHours(0, 0, 0, 0); // Início do dia

                    if (dataAtesteDate < dataInicioDate) {
                        return false; // Data ateste antes do início
                    }
                }

                // Filtrar por data fim
                if (dataFim) {
                    const dataFimDate = new Date(`${dataFim}T00:00:00-03:00`);
                    dataFimDate.setHours(23, 59, 59, 999); // Fim do dia

                    if (dataAtesteDate > dataFimDate) {
                        return false; // Data ateste depois do fim
                    }
                }

                return true; // Passou nos filtros
            });
        }

        // NOVA FUNÇÃO: Parse de data flexível
        parseData(data) {
            if (!data) return null;

            // Se já é Date
            if (data instanceof Date) {
                return data;
            }

            // Se é string no formato ISO (2025-11-18T10:30:00)
            if (typeof data === 'string') {
                // Formato ISO ou yyyy-mm-dd
                if (data.includes('T') || data.includes('-')) {
                    return new Date(data);
                }

                // Formato dd/mm/yyyy
                if (data.includes('/')) {
                    const [dia, mes, ano] = data.split('/');
                    return new Date(`${ano}-${mes}-${dia}`);
                }
            }

            // Tentar conversão direta
            return new Date(data);
        }

        inicializarControleOpcoes() {
            this.interceptarConsultaDadosTabela();
        }

        adicionarListenerCheckboxes(callback) {
            const containerTabela = this.document.querySelector('mat-table[role="table"]'); // Ajuste conforme seletor real da tabela

            // Função para tratar mudança do checkbox
            function onCheckboxChange(event) {
                // logDebug(`onCheckboxChange(event) = ${event}`, event);
                callback(event);
            }
            // Remover antigas escutas para evitar duplicidade
            containerTabela.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                checkbox.removeEventListener('change', onCheckboxChange);
                checkbox.addEventListener('change', onCheckboxChange);
            });
        }

        buscarBotoesXmlPdfDaLinha = async (row) => {
            let botoes = {};

            // Botão de PDF direto
            let pdfIcon = Array.from(row.querySelectorAll("button mat-icon"))
                .find(function (icon) {
                    return icon.textContent.trim() === "picture_as_pdf";
                });
            if (pdfIcon) {
                botoes.pdf = pdfIcon.closest("button");
            }

            // Botão de menu (ícone description)
            let menuIcon = Array.from(row.querySelectorAll("button mat-icon"))
                .find(function (icon) {
                    return icon.textContent.trim() === "description";
                });
            if (menuIcon) {
                botoes.menu = menuIcon.closest("button");
            }

            // Botão de XML direto
            let xmlIcon = Array.from(row.querySelectorAll("button mat-icon"))
                .find(function (icon) {
                    return icon.classList.contains("icon_xml");
                });
            if (xmlIcon) {
                botoes.xml = xmlIcon.closest("button");
            }

            if (botoes.menu && (!botoes.pdf || !botoes.xml)) {
                botoes.menu.click();

                const overlay = await aguardarOverlay();

                if (overlay) {
                    const pdfIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                        .find(icon => icon.textContent.trim() === "picture_as_pdf");

                    const xmlIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                        .find(icon => icon.classList.contains("icon_xml"));

                    if (pdfIconOverlay) botoes.pdf = pdfIconOverlay.closest("button");
                    if (xmlIconOverlay) botoes.xml = xmlIconOverlay.closest("button");
                }
            }

            return botoes;

        }

        verificarIndicadoresPorLinha = async (indice, checkboxMarcado, matRow) => {
            let registro_correspondente = null;

            if (this.dadosConsultaTabelaDocsFiscais && this.dadosConsultaTabelaDocsFiscais.length > indice) {
                registro_correspondente = this.dadosConsultaTabelaDocsFiscais[indice];
            }

            // Verifica modificações na linha, como acrescentar marcação de que é saúde PJ:
            if (this.registroECredenciadoSaudePJ(registro_correspondente)) {

                // Seleciona a 2ª célula (Razão Social, pelo seu seletor nth-child)
                let celulaRazaoSocial = matRow.querySelector("mat-cell:nth-child(3)");

                if (celulaRazaoSocial) {

                    // Verifica se o ícone já existe
                    let iconePresente = celulaRazaoSocial.querySelector("span[data-tipo='creenciado-saude-pj']");

                    if (checkboxMarcado) {
                        // ✅ Adicionar ícone se não existir
                        if (!iconePresente) {
                            const icone = document.createElement('span');
                            icone.setAttribute('data-tipo', 'creenciado-saude-pj');
                            icone.textContent = '🩺';
                            icone.style.marginLeft = '3px';
                            icone.style.verticalAlign = 'middle';
                            celulaRazaoSocial.prepend(icone);
                        }

                        // ── GOOGLE SHEETS: badge já gerenciado pelo polling, não interfere ──
                        // ── FIM GOOGLE SHEETS ─────────────────────────────────

                    } else {
                        // ❌ Remover ícone ao desmarcar (mas manter o badge do Sheets)
                        if (iconePresente) iconePresente.remove();

                        if (indice in documentosBaixadosCliqueLinha) {
                            delete documentosBaixadosCliqueLinha[indice];
                        }
                    }
                }
            }

            if (this.registroEServico(registro_correspondente)) {
                let celulaRazaoSocial = matRow.querySelector("mat-cell:nth-child(3)");
                if (celulaRazaoSocial) {
                    let iconePresente = celulaRazaoSocial.querySelector("span[data-tipo='servico']");
                    if (checkboxMarcado) {
                        if (!iconePresente) {
                            const icone = document.createElement('span');
                            icone.setAttribute('data-tipo', 'servico');
                            icone.textContent = '🔧';
                            icone.style.marginLeft = '3px';
                            icone.style.verticalAlign = 'middle';
                            celulaRazaoSocial.prepend(icone);
                        }
                    } else {
                        if (iconePresente) iconePresente.remove();
                    }
                }
            }

            if (this.registroEAluguel(registro_correspondente)) {
                // Seleciona a 2ª célula (Razão Social, pelo seu seletor nth-child)
                let celulaRazaoSocial = matRow.querySelector("mat-cell:nth-child(3)");

                if (celulaRazaoSocial) {

                    // Verifica se o ícone já existe
                    let iconePresente = celulaRazaoSocial.querySelector("span[data-tipo='aluguel']");

                    if (checkboxMarcado) {
                        // ✅ Adicionar ícone se não existir
                        if (!iconePresente) {
                            const icone = document.createElement('span');
                            icone.setAttribute('data-tipo', 'aluguel');
                            icone.textContent = '🏢';

                            // Espaçamento entre texto e ícone (opcional)
                            icone.style.marginLeft = '3px';
                            icone.style.verticalAlign = 'middle';

                            celulaRazaoSocial.prepend(icone);
                        }
                    } else {
                        // ❌ Remover ícone se estiver presente
                        if (iconePresente) {
                            iconePresente.remove();
                        }
                    }
                }
            }

            if (this.registroÉManutençãoPredial(registro_correspondente)) {
                // Seleciona a 2ª célula (Razão Social, pelo seu seletor nth-child)
                let celulaRazaoSocial = matRow.querySelector("mat-cell:nth-child(3)");

                if (celulaRazaoSocial) {

                    // Verifica se o ícone já existe
                    let iconePresente = celulaRazaoSocial.querySelector("span[data-tipo='manutenção-predial']");

                    if (checkboxMarcado) {
                        // ✅ Adicionar ícone se não existir
                        if (!iconePresente) {
                            const icone = document.createElement('span');
                            icone.setAttribute('data-tipo', 'manutenção-predial');
                            icone.textContent = '👷';

                            // Espaçamento entre texto e ícone (opcional)
                            icone.style.marginLeft = '3px';
                            icone.style.verticalAlign = 'middle';

                            celulaRazaoSocial.prepend(icone);
                        }
                    } else {
                        // ❌ Remover ícone se estiver presente
                        if (iconePresente) {
                            iconePresente.remove();
                        }
                    }
                }
            }
        }

        // Como as opções de exportar do robô aparecem ao lado do botão Exportar CSV, nativo do SIGEO, verifica se o botão está visível.
        async analisarExibicaoComponenteSIGEO(eventoClique) {
            // logDebug(`Analisando exibição com parâmetros=`, eventoClique);

            const matRow = eventoClique.target.closest('mat-row');
            const matTable = matRow?.closest('mat-table') || this.document.querySelector("mat-table");

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));
            const indice = todasAsLinhas.indexOf(matRow);
            const checkboxMarcado = eventoClique.target.checked;
            // Pode marcar o checkbox de uma linha, ou o checkbox no cabeçalho, que marca e desmarca todas as linhas de uma vez
            const marcoCheckBoxIndividual = matRow;

            if (marcoCheckBoxIndividual) {
                this.verificarIndicadoresPorLinha(indice, checkboxMarcado, matRow);
            }
            else {
                for (let i = 0; i < todasAsLinhas.length; i++) {
                    this.verificarIndicadoresPorLinha(i, checkboxMarcado, todasAsLinhas[i]);
                }
            }

            const comp = this.document.querySelector('app-exportacao-csv');
            if (comp) {
                logDebug('Componente de exportação CSV visível.');
                this.verificarSeOpcoesSelecionadasSaoProcessaveis(comp);
            }
            else {
                // Pode ser que o componente está oculto por causa da mensagem de confirmação de selecionar itens de várias páginas.
                if (!checkboxMarcado) {
                    logDebug('Componente de exportação CSV oculto.');
                    this.removerBotoesRobo();
                }
                else {
                    let selecionouCheckboxTodos = !(marcoCheckBoxIndividual);
                    if (selecionouCheckboxTodos) {
                        const observer = new MutationObserver((mutations, obs) => {
                            const novoToolbar = document.querySelector('mat-toolbar');
                            if (novoToolbar) {
                                obs.disconnect(); // Para de observar
                                // logDebug(`Parando de observar após observador capturar componente mat-toolbar na página.`);
                                this.analisarExibicaoComponenteSIGEO(eventoClique);
                            }
                        });

                        // Observa mudanças no body ou container pai do toolbar
                        observer.observe(document.body, {
                            childList: true,
                            subtree: true
                        });

                        // Timeout de segurança (caso o usuário cancele a confirmação)
                        setTimeout(() => {
                            logDebug(`Parando de observar após timeout.`);
                            observer.disconnect();
                        }, 5000);
                    }
                }
            }

        }

        removerBotoesRobo() {
            const botaoCredenciadosSaude = this.document.getElementById('sigeo-botao-processar-credenciados-saude');

            if (botaoCredenciadosSaude) {
                botaoCredenciadosSaude.remove();
            }

            // Integração com módulo autônomo: atualiza botão de autônomos
            if (typeof window._sigeoAutonomoControlar === 'function') {
                window._sigeoAutonomoControlar();
            }
        }

        /**
         * Aguarda até que um número específico de mat-row sejam adicionadas à mat-table
         * @param {number} quantidadeEsperada - Número de mat-row esperadas
         * @param {number} timeout - Tempo máximo de espera em ms (padrão: 10000)
         * @returns {Promise<NodeList>} Promise que resolve com as mat-row encontradas
         */
        aguardarMatRows(quantidadeEsperada, timeout = 10000) {
            return new Promise((resolve, reject) => {
                const matTable = this.document.querySelector('mat-table');

                if (!matTable) {
                    reject(new Error('mat-table não encontrada no documento'));
                    return;
                }

                // Verifica se já existem as linhas necessárias
                const rowsExistentes = matTable.querySelectorAll('mat-row');
                if (rowsExistentes.length >= quantidadeEsperada) {
                    logDebug(`[SIGEO] ${rowsExistentes.length} mat-row já existentes (esperado: ${quantidadeEsperada})`);
                    resolve(rowsExistentes);
                    return;
                }

                let timeoutId;

                const observer = new MutationObserver((mutations) => {
                    const rows = matTable.querySelectorAll('mat-row');
                    logDebug(`[SIGEO] mat-row detectadas: ${rows.length}/${quantidadeEsperada}`);

                    if (rows.length >= quantidadeEsperada) {
                        clearTimeout(timeoutId);
                        observer.disconnect();
                        logDebug(`[SIGEO] ✓ ${rows.length} mat-row carregadas com sucesso!`);
                        resolve(rows);
                    }
                });

                // Configura o observer para detectar adição de elementos filhos
                observer.observe(matTable, {
                    childList: true,      // Observa adição/remoção de filhos diretos
                    subtree: true         // Observa toda a árvore de descendentes
                });

                // Timeout para evitar espera infinita
                timeoutId = setTimeout(() => {
                    observer.disconnect();
                    const rows = matTable.querySelectorAll('mat-row');
                    if (rows.length >= quantidadeEsperada) {
                        resolve(rows);
                    }
                    else {
                        logDebug(`Apenas ${rows.length} mat-row carregadas em ${timeout}ms (esperado: ${quantidadeEsperada}). Possivelmente devido ao filtro por data de ateste = `, FILTRO_ATESTE_ATUAL);
                        resolve(rows);
                    }

                }, timeout);
            });
        }

        async controlarExibicaoBotoesRobo() {
            // A interceptação do XHR também dispara em respostas que não são a
            // da tabela; nesses casos a lista vem indefinida.
            let quantidadeRegistros = this.dadosConsultaTabelaDocsFiscais?.length ?? 0;

            if (quantidadeRegistros > 0) {
                logDebug(`Preparando monitoramento da tabela após capturar ${quantidadeRegistros} registros.`);
                await this.aguardarMatRows(quantidadeRegistros);
                this.adicionarListenerCheckboxes((eventoClique) => this.analisarExibicaoComponenteSIGEO(eventoClique));
                // Injetar badges automaticamente ao carregar a tabela
                await this.injetarBadgesAutomaticamente();
            }
            else {
                logDebug(`Tabela não será monitorada porque recuperados 0 registros.`);
            }
        }

        adicionarFiltroResponsavel() {
            const ID_FILTRO = 'sigeo-filtro-responsavel';
            if (this.document.querySelector(`#${ID_FILTRO}`)) return;

            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            // Coletar nomes únicos dos badges visíveis na tela
            const nomesMap = new Map(); // normalizado → original
            matTable.querySelectorAll('[data-id="sigeo-badge-responsaveis"], [data-id="sigeo-badge-manutencao"], [data-id="sigeo-badge-servicos"], [data-id="sigeo-badge-mercadoria"], [data-id="sigeo-badge-autonomos"]').forEach(badge => {
                if (badge.textContent.includes('⚠️')) return;
                const nome = badge.textContent.split('·')[0].trim();
                if (nome) nomesMap.set(nome.toLowerCase(), nome);
            });
            const nomes = new Set(nomesMap.values());

            if (nomes.size === 0) return;

            // Criar container do filtro
            const container = this.document.createElement('div');
            container.id = ID_FILTRO;
            container.style.cssText = `
                display: inline-flex; align-items: center; gap: 8px;
                margin-left: 12px; padding: 4px 10px;
                background: #f0f4ff; border: 1px solid #93c5fd;
                border-radius: 8px; font-size: 12px; color: #1e3a5f;
            `;

            const label = this.document.createElement('span');
            label.textContent = '👤 Responsável:';
            label.style.fontWeight = '600';

            const select = this.document.createElement('select');
            select.style.cssText = `
                border: 1px solid #93c5fd; border-radius: 6px;
                padding: 2px 6px; font-size: 12px; color: #1e3a5f;
                background: white; cursor: pointer;
            `;

            // Opção padrão
            const optTodos = this.document.createElement('option');
            optTodos.value = '';
            optTodos.textContent = 'Todos';
            select.appendChild(optTodos);

            // Opção para sem responsável
            const optSem = this.document.createElement('option');
            optSem.value = '__sem__';
            optSem.textContent = 'Sem responsável';
            select.appendChild(optSem);

            // Nomes ordenados
            [...nomes].sort().forEach(nome => {
                const opt = this.document.createElement('option');
                opt.value = nome;
                opt.textContent = nome;
                select.appendChild(opt);
            });

            const contador = this.document.createElement('span');
            contador.id = 'sigeo-filtro-contador';
            contador.style.cssText = `
                font-size: 11px; color: #1e3a5f; font-weight: 500;
            `;

            // Evento de filtro
            select.addEventListener('change', () => {
                const selecionado = select.value;
                const todasLinhas = Array.from(matTable.querySelectorAll('mat-row'));
                let visiveis = 0;

                todasLinhas.forEach(row => {
                    if (!selecionado) {
                        row.style.display = '';
                        visiveis++;
                        return;
                    }

                    const badge = row.querySelector('[data-id="sigeo-badge-responsaveis"], [data-id="sigeo-badge-manutencao"], [data-id="sigeo-badge-servicos"], [data-id="sigeo-badge-mercadoria"], [data-id="sigeo-badge-autonomos"]');

                    if (selecionado === '__sem__') {
                        const visivel = !badge;
                        row.style.display = visivel ? '' : 'none';
                        if (visivel) visiveis++;
                        return;
                    }

                    const temResponsavel = badge && badge.textContent.includes(selecionado);
                    row.style.display = temResponsavel ? '' : 'none';
                    if (temResponsavel) visiveis++;
                });

                const total = todasLinhas.length;
                contador.textContent = selecionado ? `· ${visiveis} de ${total} registros` : '';
            });

            container.appendChild(label);
            container.appendChild(select);
            container.appendChild(contador);

            // Inserir abaixo dos filtros aplicados do SIGEO
            const anchorFiltro = 
                this.document.querySelector('.filtros-aplicados') ||
                this.document.querySelector('app-filtros-aplicados') ||
                this.document.querySelector('mat-chip-list') ||
                this.document.querySelector('mat-table');

            if (anchorFiltro) {
                anchorFiltro.parentElement.insertBefore(container, anchorFiltro);
            }
        }

        adicionarBotaoProximoComponenteExportarCSVDoSIGEO(botao, componenteCSVSIGEO) {
            if (componenteCSVSIGEO.nextSibling) {
                componenteCSVSIGEO.parentElement.insertBefore(botao, componenteCSVSIGEO.nextSibling);
            } else {
                componenteCSVSIGEO.parentElement.appendChild(botao);
            }
        }

        registroECredenciadoSaudePJ = (registro) => {
            if (!registro) {
                return false;
            }

            const TIPOS_DOCUMENTO_ACEITOS = ['NFS', 'NFe', 'NFSe'];

            const naoEhRPA = String(registro?.tipo || '').toUpperCase() !== 'RPA';
            const cadastroSaude = registro?.tipoCadastro?.id === 1
                || String(registro?.tipoCadastro?.nome || '').toLowerCase().trim() === 'credenciado de plano de saúde';

            return naoEhRPA && cadastroSaude;
        }

        registroEServico = (registro) => {
            if (!registro) return false;
            const tipo = String(registro?.tipo || '').toUpperCase();
            // Exclui RPA
            if (tipo === 'RPA') return false;
            // Exclui Credenciado Saúde PJ
            if (this.registroECredenciadoSaudePJ(registro)) return false;
            // Exclui Manutenção Predial
            if (this.registroÉManutençãoPredial(registro)) return false;
            // Exclui Aluguel
            if (this.registroEAluguel(registro)) return false;
            // Aceita NFSe, NFS, NFe, DDF e outros
            const TIPOS_ACEITOS = ['NFSE', 'NFS', 'NFE', 'DDF', 'NFE', 'AL'];
            return ['NFSE','NFS','NFE','DDF'].includes(tipo) || (!['RPA','AL'].includes(tipo));
        }

        registroEAluguel = (registro) => {
            if (!registro) {
                return false;
            }

            const TIPOS_DOCUMENTO_ACEITOS = ['AL'];

            let tipoDocFiscalAceito = TIPOS_DOCUMENTO_ACEITOS.includes(registro?.tipo);
            let cadastroAluguel = registro?.tipoCadastro?.id === 4 || String(registro?.tipoCadastro?.nome || '').toLowerCase().trim() === 'locador de imóveis';

            return tipoDocFiscalAceito && cadastroAluguel;
        }

        registroÉManutençãoPredial = (registro) => {
            if (!registro) {
                return false;
            }

            const TIPOS_DOCUMENTO_ACEITOS = ['NFS', 'NFe', 'NFSe', 'NFSE'];
            const CODIGOS_NATUREZA_RENDIMENTO_POSSIVEIS = [17003, 17004, 17099];
            const SIGLA_SETORES = ['SEGPRE', 'SENG'];
            const EXPRESSOES_OBJETO = ['Contratação continuada', 'Prestação de serviços', 'Manutenção predial'];

            let tipoDocFiscal = registro?.tipo;
            let codigosNaturezaRendimento = new Set(registro?.contratacao?.naturezasRendimento?.map(nr => nr.id));
            let setor = registro?.contratacao?.setor?.sigla || '';
            let objeto = registro?.contratacao?.objeto || '';

            let tipoDocFiscalAceito = TIPOS_DOCUMENTO_ACEITOS.includes(tipoDocFiscal);
            let codigoNaturezaRendimentoCompativel = codigosNaturezaRendimento.size == 0 || CODIGOS_NATUREZA_RENDIMENTO_POSSIVEIS.filter(cod => codigosNaturezaRendimento.has(cod)).length > 0;
            let setorCompativel = SIGLA_SETORES.includes(setor.toUpperCase());
            let objetoCompativel = EXPRESSOES_OBJETO.some(expressao => normalizarString(objeto).includes(normalizarString(expressao)));

            return tipoDocFiscalAceito && codigoNaturezaRendimentoCompativel && setorCompativel && objetoCompativel;
        }

        obterRegistrosSelecionadosCredenciadosSaudePJ = () => {
            let linhasSelecionadas = coletarLinhasSelecionadas();

            if (!linhasSelecionadas) {
                return [];
            }

            let registrosSelecionados = linhasSelecionadas.map(ls => ({
                ...this.dadosConsultaTabelaDocsFiscais[ls.indice],
                linha: ls
            })
            );


            registrosSelecionados = registrosSelecionados.filter(this.registroECredenciadoSaudePJ);

            return registrosSelecionados || [];
        }

        obterRegistrosSelecionadosServicos = () => {
            let linhasSelecionadas = coletarLinhasSelecionadas();
            if (!linhasSelecionadas) return [];
            let registrosSelecionados = linhasSelecionadas.map(ls => ({
                ...this.dadosConsultaTabelaDocsFiscais[ls.indice],
                linha: ls
            }));
            return registrosSelecionados.filter(this.registroEServico) || [];
        }

        obterRegistrosSelecionadosAlugueis = () => {
            let linhasSelecionadas = coletarLinhasSelecionadas();

            if (!linhasSelecionadas) {
                return [];
            }

            let registrosSelecionados = linhasSelecionadas.map(ls => ({
                ...this.dadosConsultaTabelaDocsFiscais[ls.indice],
                linha: ls
            })
            );


            registrosSelecionados = registrosSelecionados.filter(this.registroEAluguel);

            return registrosSelecionados || [];
        }

        obterRegistrosSelecionadosManutençãoPredial = () => {
            let linhasSelecionadas = coletarLinhasSelecionadas();

            if (!linhasSelecionadas) {
                return [];
            }

            let registrosSelecionados = linhasSelecionadas.map(ls => ({
                ...this.dadosConsultaTabelaDocsFiscais[ls.indice],
                linha: ls
            })
            );


            registrosSelecionados = registrosSelecionados.filter(this.registroÉManutençãoPredial);

            return registrosSelecionados || [];
        }

        verificarSeOpcoesSelecionadasSaoProcessaveis(componenteOriginalSIGEO) {

            let creenciadosSaudeSelecionados = this.obterRegistrosSelecionadosCredenciadosSaudePJ();
            let alugueisSelecionados = this.obterRegistrosSelecionadosAlugueis();
            let manutençõesPrediaisSelecionadas = this.obterRegistrosSelecionadosManutençãoPredial();

            let credenciadosSaude = creenciadosSaudeSelecionados.length > 0;
            let aluguel = alugueisSelecionados.length > 0;
            let manutencaoPredial = manutençõesPrediaisSelecionadas.length > 0;

            if (credenciadosSaude) {
                let botaoExistente = this.document.querySelector("#sigeo-botao-processar-credenciados-saude");
                if (!botaoExistente) {
                    logDebug(`Adicionando botão de credenciados de saúde após detectar ${creenciadosSaudeSelecionados.lenght} credenciados de saúde selecionados.`);
                    let botaoCredenciadosSaude = this.criarBotaoProcessarCredenciadosSaude();
                    this.adicionarBotaoProximoComponenteExportarCSVDoSIGEO(botaoCredenciadosSaude, componenteOriginalSIGEO);
                }
                else {
                    logDebug('Botão já existente.')
                }
                credenciadosSaudePJSelecionados = creenciadosSaudeSelecionados;
            }
            else {
                credenciadosSaudePJSelecionados.length = 0;
            }

            if (aluguel) {
                let botaoExistente = this.document.querySelector("#sigeo-botao-processar-alugueis");
                if (!botaoExistente) {
                    let botaoAlugueis = this.criarBotaoProcessarAlugueis();
                    this.adicionarBotaoProximoComponenteExportarCSVDoSIGEO(botaoAlugueis, componenteOriginalSIGEO);
                }
                else {
                    logDebug('Botão já existente.')
                }
                locatariosAlugueisSelecionados = alugueisSelecionados;
            }
            else {
                locatariosAlugueisSelecionados.length = 0;
            }

            if (manutencaoPredial) {
                let botaoExistente = this.document.querySelector("#sigeo-botao-processar-manutenção-predial");

                if (!botaoExistente) {
                    let botaoManutençãoPredial = this.criarBotaoProcessarManutençãoPredial();
                    this.adicionarBotaoProximoComponenteExportarCSVDoSIGEO(botaoManutençãoPredial, componenteOriginalSIGEO);
                }
                else {
                    logDebug('Botão já existente.');
                }
                manutencoesPredenciaisSelecionadas = manutençõesPrediaisSelecionadas;
            }
            else {
                manutencoesPredenciaisSelecionadas.length = 0;
            }

            let servicosSelecionadosAgora = this.obterRegistrosSelecionadosServicos();
            let temServicos = servicosSelecionadosAgora.length > 0;
            if (temServicos) {
                let botaoExistente = this.document.querySelector("#sigeo-botao-processar-servicos");
                if (!botaoExistente) {
                    let botaoServicos = this.criarBotaoProcessarServicos();
                    this.adicionarBotaoProximoComponenteExportarCSVDoSIGEO(botaoServicos, componenteOriginalSIGEO);
                }
                servicosSelecionados = servicosSelecionadosAgora;
            } else {
                servicosSelecionados.length = 0;
                const botaoExistente = this.document.querySelector("#sigeo-botao-processar-servicos");
                if (botaoExistente) botaoExistente.remove();
            }

            // Integração com módulo autônomo: verifica se há RPAs selecionados
            if (typeof window._sigeoAutonomoControlar === 'function') {
                window._sigeoAutonomoControlar();
            }

        }

        criarBotaoProcessarCredenciadosSaude() {
            const botao = this.document.createElement('button');
            botao.id = 'sigeo-botao-processar-credenciados-saude';
            botao.className = 'mat-focus-indicator mat-button mat-button-base';
            botao.onclick = processarLoteCredenciadosSaude;
            botao.innerHTML = `
                    <span class="mat-button-wrapper">
                        🩺
                        Processar credenciados saúde PJ 🤖
                    </span>
                    <span matripple="" class="mat-ripple mat-button-ripple"></span>
                    <span class="mat-button-focus-overlay"></span>
                `;

            return botao;
        }

        criarBotaoProcessarAlugueis() {
            const botao = this.document.createElement('button');
            botao.id = 'sigeo-botao-processar-alugueis';
            botao.className = 'mat-focus-indicator mat-button mat-button-base';
            botao.onclick = processarLoteAlugueis;
            botao.innerHTML = `
                    <span class="mat-button-wrapper">
                        🏢
                        Processar aluguéis 🤖
                    </span>
                    <span matripple="" class="mat-ripple mat-button-ripple"></span>
                    <span class="mat-button-focus-overlay"></span>
                `;

            return botao;
        }

        criarBotaoProcessarManutençãoPredial() {
            const botao = this.document.createElement('button');
            botao.id = 'sigeo-botao-processar-manutenção-predial';
            botao.className = 'mat-focus-indicator mat-button mat-button-base';
            botao.onclick = processarLoteManutençãoPredial;
            botao.innerHTML = `
                    <span class="mat-button-wrapper">
                        👷
                        Processar manutenção predial 🤖
                    </span>
                    <span matripple="" class="mat-ripple mat-button-ripple"></span>
                    <span class="mat-button-focus-overlay"></span>
                `;

            return botao;
        }

        async injetarBadgesSaude() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // Coletar todas as chaves dos credenciados saúde da página
            const itens = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                if (!this.registroECredenciadoSaudePJ(registro)) return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-responsaveis"]')) return;
                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF) return;
                itens.push({ matRow, celulaRazaoSocial, chaveNF });
            });

            if (itens.length === 0) {
                logDebug('[SIGEO×Sheets] Nenhum credenciado saúde PJ nesta página.');
                return;
            }

            logDebug(`[SIGEO×Sheets] Buscando ${itens.length} credenciados saúde PJ...`);
            // UMA única chamada para todas as notas da página
            const chaves = itens.map(i => ({ ...i.chaveNF, chaveCache: `${i.chaveNF.cnpj}|${i.chaveNF.numeroNF}|${i.chaveNF.dataEmissao}` }));
            await consultarResponsaveisEmLote(chaves);

            // Exibir resultados
            itens.forEach(({ celulaRazaoSocial, chaveNF }) => {
                const chaveCache = `${chaveNF.cnpj}|${chaveNF.numeroNF}|${chaveNF.dataEmissao}`;
                const valorCache = _sheetsCache[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeResponsaveis(celulaRazaoSocial, valorCache);
                }
            });

            // Adicionar filtro por responsável após exibir badges
            // Remove o anterior para recriar com nomes atualizados
            const filtroExistente = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistente) filtroExistente.remove();
            this.adicionarFiltroResponsavel();
        }

        async injetarBadgesManutencao() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // ── BADGES MANUTENÇÃO PREDIAL ──────────────────────────────────────
            const itensManu = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                if (!this.registroÉManutençãoPredial(registro)) return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-manutencao"]')) return;
                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF) return;
                itensManu.push({ matRow, celulaRazaoSocial, chaveNF });
            });

            if (itensManu.length === 0) return;

            const chavesManu = itensManu.map(i => ({ ...i.chaveNF, chaveCache: `man|${i.chaveNF.cnpj}|${i.chaveNF.numeroNF}|${i.chaveNF.dataEmissao}` }));
            await consultarResponsaveisManutencaoEmLote(chavesManu);
            itensManu.forEach(({ celulaRazaoSocial, chaveNF }) => {
                const chaveCache = `man|${chaveNF.cnpj}|${chaveNF.numeroNF}|${chaveNF.dataEmissao}`;
                const valorCache = _sheetsCacheManutencao[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeManutencao(celulaRazaoSocial, valorCache);
                }
            });
            const filtroExistenteManutencao = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistenteManutencao) filtroExistenteManutencao.remove();
            this.adicionarFiltroResponsavel();
            // ── FIM BADGES MANUTENÇÃO PREDIAL ─────────────────────────────────
        }

        async injetarBadgesServicos() {
            const _t0 = performance.now();
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // ── BADGES SERVIÇOS ──────────────────────────────────────────────
            const itensServ = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                if (!this.registroEServico(registro)) return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-servicos"]')) return;
                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF) return;
                itensServ.push({ matRow, celulaRazaoSocial, chaveNF });
            });
            const _t1 = performance.now();

            if (itensServ.length === 0) {
                logDebug(`[SIGEO×Sheets-Serv][TEMPO] 0 itens a processar (${todasAsLinhas.length} linhas na tela) — varredura: ${(_t1 - _t0).toFixed(1)}ms`);
                return;
            }

            const chavesServ = itensServ.map(i => ({ ...i.chaveNF, chaveCache: `serv|${i.chaveNF.cnpj}|${i.chaveNF.numeroNF}|${i.chaveNF.dataEmissao}` }));
            await consultarResponsaveisServicosEmLote(chavesServ);
            const _t2 = performance.now();

            itensServ.forEach(({ celulaRazaoSocial, chaveNF }) => {
                const chaveCache = `serv|${chaveNF.cnpj}|${chaveNF.numeroNF}|${chaveNF.dataEmissao}`;
                const valorCache = _sheetsCacheServicos[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeServicos(celulaRazaoSocial, valorCache);
                }
            });
            const _t3 = performance.now();

            const filtroExistenteServicos = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistenteServicos) filtroExistenteServicos.remove();
            this.adicionarFiltroResponsavel();
            const _t4 = performance.now();

            logDebug(`[SIGEO×Sheets-Serv][TEMPO] ${itensServ.length} itens de ${todasAsLinhas.length} linhas | varredura=${(_t1 - _t0).toFixed(1)}ms | cruzamento(Map)=${(_t2 - _t1).toFixed(1)}ms | desenho_badges=${(_t3 - _t2).toFixed(1)}ms | filtro_responsavel=${(_t4 - _t3).toFixed(1)}ms | TOTAL=${(_t4 - _t0).toFixed(1)}ms`);
            // ── FIM BADGES SERVIÇOS ────────────────────────────────────────────
        }

        async injetarBadgesMercadoria() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // ── BADGES MERCADORIA (Água, Correios, Energia, Mercadoria e Telefonia) ──
            // Mesmo universo de linhas dos serviços: quem decide é a planilha em que a
            // nota está cadastrada. Só desenha badge quando encontra correspondência.
            const itensMerc = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                if (!this.registroEServico(registro)) return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-mercadoria"]')) return;
                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF) return;
                itensMerc.push({ matRow, celulaRazaoSocial, chaveNF });
            });

            if (itensMerc.length === 0) return;

            const chavesMerc = itensMerc.map(i => ({ ...i.chaveNF, chaveCache: `merc|${i.chaveNF.cnpj}|${i.chaveNF.numeroNF}|${i.chaveNF.dataEmissao}` }));
            await consultarResponsaveisMercadoriaEmLote(chavesMerc);
            itensMerc.forEach(({ celulaRazaoSocial, chaveNF }) => {
                const chaveCache = `merc|${chaveNF.cnpj}|${chaveNF.numeroNF}|${chaveNF.dataEmissao}`;
                const valorCache = _sheetsCacheMercadoria[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeMercadoria(celulaRazaoSocial, valorCache);
                }
            });
            const filtroExistenteMercadoria = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistenteMercadoria) filtroExistenteMercadoria.remove();
            this.adicionarFiltroResponsavel();
            // ── FIM BADGES MERCADORIA ──────────────────────────────────────────
        }

        async injetarBadgesUnimed() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // ── BADGES UNIMED — só linhas cujo fornecedor é a Unimed (raiz de CNPJ) ──
            const itensUni = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                const cnpjFornecedor = String(registro?.fornecedor?.documento || '').replace(/\D/g, '');
                if (!cnpjFornecedor.startsWith(CNPJ_RAIZ_UNIMED)) return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-unimed"]')) return;
                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF) return;
                itensUni.push({ matRow, celulaRazaoSocial, chaveNF });
            });

            if (itensUni.length === 0) return;

            const chavesUni = itensUni.map(i => ({ ...i.chaveNF, chaveCache: `uni|${i.chaveNF.cnpj}|${i.chaveNF.numeroNF}|${i.chaveNF.dataEmissao}` }));
            await consultarResponsaveisUnimedEmLote(chavesUni);
            itensUni.forEach(({ celulaRazaoSocial, chaveNF }) => {
                const chaveCache = `uni|${chaveNF.cnpj}|${chaveNF.numeroNF}|${chaveNF.dataEmissao}`;
                const valorCache = _sheetsCacheUnimed[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeUnimed(celulaRazaoSocial, valorCache);
                }
            });
            const filtroExistenteUnimed = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistenteUnimed) filtroExistenteUnimed.remove();
            this.adicionarFiltroResponsavel();
            // ── FIM BADGES UNIMED ──────────────────────────────────────────────
        }

        async injetarBadgesAutonomosSheets() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));

            // ── BADGES AUTÔNOMOS (RPA) — cruzamento por CPF + Nº RPA + Data Emissão ──
            const itensAut = [];
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;
                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                if (String(registro?.tipo || '').toUpperCase() !== 'RPA') return;
                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;
                if (celulaRazaoSocial.querySelector('[data-id="sigeo-badge-autonomos"]')) return;
                const chaveRPA = extrairChaveRPADoRegistro(registro);
                if (!chaveRPA) return;
                itensAut.push({ matRow, celulaRazaoSocial, chaveRPA });
            });

            if (itensAut.length === 0) return;

            const chavesAut = itensAut.map(i => ({ ...i.chaveRPA, chaveCache: `aut|${i.chaveRPA.cnpj}|${i.chaveRPA.numeroNF}|${i.chaveRPA.dataEmissao}` }));
            await consultarResponsaveisAutonomosEmLote(chavesAut);
            itensAut.forEach(({ celulaRazaoSocial, chaveRPA }) => {
                const chaveCache = `aut|${chaveRPA.cnpj}|${chaveRPA.numeroNF}|${chaveRPA.dataEmissao}`;
                const valorCache = _sheetsCacheAutonomosResp[chaveCache];
                if (valorCache && valorCache !== '__loading__') {
                    exibirBadgeAutonomos(celulaRazaoSocial, valorCache);
                }
            });
            const filtroExistenteAutonomos = this.document.querySelector('#sigeo-filtro-responsavel');
            if (filtroExistenteAutonomos) filtroExistenteAutonomos.remove();
            this.adicionarFiltroResponsavel();
            // ── FIM BADGES AUTÔNOMOS ───────────────────────────────────────────
        }


        // Alertas preventivos independentes do cruzamento com o Google Sheets.
        // Só entram nesta rotina visual as notas com indicação de retenção
        // previdenciária (INSS) no SIGEO. Para elas, NF de mês anterior recebe
        // badge amarelo e, após o prazo calculado, também badge de INSS vencido.
        injetarAlertasNFMesAnterior() {
            const matTable = this.document.querySelector('mat-table');
            if (!matTable) return;

            const todasAsLinhas = Array.from(matTable.querySelectorAll('mat-row'));
            todasAsLinhas.forEach((matRow, indice) => {
                if (!this.dadosConsultaTabelaDocsFiscais || indice >= this.dadosConsultaTabelaDocsFiscais.length) return;

                const registro = this.dadosConsultaTabelaDocsFiscais[indice];
                // RPA não é nota fiscal; mantém o módulo de autônomos fora deste alerta.
                if (String(registro?.tipo || '').toUpperCase() === 'RPA') return;

                const celulaRazaoSocial = matRow.querySelector('mat-cell:nth-child(3)');
                if (!celulaRazaoSocial) return;

                const chaveNF = extrairChaveNFDoRegistro(registro);
                if (!chaveNF?.dataEmissao) {
                    const antigoMes = celulaRazaoSocial.querySelector('[data-id="sigeo-badge-nf-mes-anterior"]');
                    if (antigoMes) antigoMes.remove();
                    const antigoINSS = celulaRazaoSocial.querySelector('[data-id="sigeo-badge-inss-vencido"]');
                    if (antigoINSS) antigoINSS.remove();
                    return;
                }

                // O alerta de mês anterior só interessa aos casos com INSS no SIGEO.
                // Sem retenção previdenciária, remove qualquer badge residual e não sinaliza a NF.
                const temINSSNoSIGEO = _registroTemRetencaoPrevidenciaria(registro);
                if (!temINSSNoSIGEO) {
                    const antigoMes = celulaRazaoSocial.querySelector('[data-id="sigeo-badge-nf-mes-anterior"]');
                    if (antigoMes) antigoMes.remove();
                    const antigoINSS = celulaRazaoSocial.querySelector('[data-id="sigeo-badge-inss-vencido"]');
                    if (antigoINSS) antigoINSS.remove();
                    return;
                }

                exibirBadgeNFMesAnterior(celulaRazaoSocial, chaveNF.dataEmissao);
                exibirBadgeINSSVencido(celulaRazaoSocial, registro, chaveNF.dataEmissao);
            });
        }

        // Mantida para compatibilidade: usada na renderização inicial da tabela,
        // dispara as três buscas em paralelo (uma não espera a outra terminar).
        async injetarBadgesAutomaticamente() {
            await Promise.all([
                this.injetarAlertasNFMesAnterior(),
                this.injetarBadgesSaude(),
                this.injetarBadgesManutencao(),
                this.injetarBadgesServicos(),
                this.injetarBadgesMercadoria(),
                this.injetarBadgesUnimed(),
                this.injetarBadgesAutonomosSheets()
            ]);
        }

        criarBotaoProcessarServicos() {
            const botao = this.document.createElement('button');
            botao.id = 'sigeo-botao-processar-servicos';
            botao.className = 'mat-focus-indicator mat-button mat-button-base';
            botao.style.cssText = 'background-color:#2e7d32;color:white;margin-left:4px;';
            botao.onclick = processarLoteServicos;
            botao.innerHTML = `
                    <span class="mat-button-wrapper">
                        🔧
                        Processar demais documentos 🤖
                    </span>
                    <span matripple="" class="mat-ripple mat-button-ripple"></span>
                    <span class="mat-button-focus-overlay"></span>
                `;
            return botao;
        }
    }

    function xmlToHtml(node, level = 0) {
        const indent = level * 20;
        const container = document.createElement('div');
        if (level == 0) {
            container.style.overflowX = 'auto';
        }
        container.style.paddingLeft = `${indent}px`;

        // Helper: cria um <span> com classe e texto, sem interpretar HTML
        // (o XML da nota vem do fornecedor — nunca injetar via innerHTML).
        const spanSeguro = (classe, textoSpan) => {
            const s = document.createElement('span');
            s.className = classe;
            s.textContent = textoSpan;
            return s;
        };

        if (node.nodeType === Node.ELEMENT_NODE) {
            const tagElement = document.createElement('div');
            tagElement.className = 'xml-element';

            const openTag = document.createElement('span');
            openTag.className = 'xml-tag';
            openTag.appendChild(document.createTextNode('<'));
            openTag.appendChild(spanSeguro('xml-tag-name', node.nodeName));

            if (node.attributes.length > 0) {
                for (let attr of node.attributes) {
                    const attrSpan = document.createElement('span');
                    attrSpan.className = 'xml-attribute';
                    attrSpan.appendChild(document.createTextNode(' '));
                    attrSpan.appendChild(spanSeguro('xml-attr-name', attr.name));
                    attrSpan.appendChild(document.createTextNode('="'));
                    attrSpan.appendChild(spanSeguro('xml-attr-value', attr.value));
                    attrSpan.appendChild(document.createTextNode('"'));
                    openTag.appendChild(attrSpan);
                }
            }
            openTag.appendChild(document.createTextNode('>'));
            tagElement.appendChild(openTag);

            let hasElementChildren = false;
            for (let child of node.childNodes) {
                if (child.nodeType === Node.ELEMENT_NODE) {
                    hasElementChildren = true;
                    break;
                }
            }

            if (!hasElementChildren && node.textContent) {
                const textNode = document.createElement('span');
                textNode.className = 'xml-text';
                textNode.textContent = node.textContent;
                tagElement.appendChild(textNode);

                const closeTag = document.createElement('span');
                closeTag.className = 'xml-tag';
                closeTag.appendChild(document.createTextNode('</'));
                closeTag.appendChild(spanSeguro('xml-tag-name', node.nodeName));
                closeTag.appendChild(document.createTextNode('>'));
                tagElement.appendChild(closeTag);
            } else {
                for (let child of node.childNodes) {
                    if (child.nodeType === Node.ELEMENT_NODE) {
                        tagElement.appendChild(xmlToHtml(child, level + 1));
                    } else if (child.nodeType === Node.TEXT_NODE && child.textContent.trim() !== '') {
                        const textNode = document.createElement('div');
                        textNode.className = 'xml-text';
                        textNode.style.paddingLeft = `${(level + 1) * 20}px`;
                        textNode.textContent = child.textContent.trim();
                        tagElement.appendChild(textNode);
                    }
                }

                const closeTag = document.createElement('div');
                closeTag.className = 'xml-tag';
                closeTag.style.paddingLeft = `${indent}px`;
                closeTag.appendChild(document.createTextNode('</'));
                closeTag.appendChild(spanSeguro('xml-tag-name', node.nodeName));
                closeTag.appendChild(document.createTextNode('>'));
                tagElement.appendChild(closeTag);
            }

            container.appendChild(tagElement);
        } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
            const textNode = document.createElement('div');
            textNode.className = 'xml-text';
            textNode.textContent = node.textContent.trim();
            container.appendChild(textNode);
        }

        return container;
    }

    function converterTextoXmlParaXMLDoc(xmlString) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, "text/xml");
        const parseError = xmlDoc.getElementsByTagName("parsererror")[0];
        if (parseError) {
            throw new Error("Erro no parsing do XML: " + parseError.textContent);
        }
        return xmlDoc;
    }



    function mostrarVisualizacaoDoc(tipo, uuid) {
        if (!documentosProcessados) {
            logDebug(`Função executada sem documentos processados.`);
            return;
        }
        const doc = documentosProcessados.find(doc => doc.uuid == uuid);

        if (!doc) {
            console.warn(`Não foi localizado documento com uuid=${uuid}. Lista de todos documentos processados:`, documentosProcessados);
        }

        const trVisualizacao = document.getElementById("visualizacao-inline-" + uuid);
        const tdConteudo = document.getElementById("conteudo-visualizacao-" + uuid);

        if (!trVisualizacao || !tdConteudo) {
            console.warn(`Não foi localizado área de visualização com uuid=${uuid}. Lista de todos documentos processados:`, documentosProcessados);
        }


        let conteudo = '';

        if (tipo === 'xml' && doc.xml && doc.xml.xmlCompleto) {
            // Formatar e escapar o XML para exibição correta
            const xmlDoc = converterTextoXmlParaXMLDoc(doc.xml.xmlCompleto);
            const formattedXml = xmlToHtml(xmlDoc.documentElement, 0);


            // Div e botão fechar
            conteudo = `<div style="position:relative;margin-bottom:12px;">
                            <button type="button" class="btn-fechar-inline" style="position: absolute; right:0; top:0; background:#f44336; color:#fff; border:none; padding:4px 10px; cursor:pointer; border-radius:4px;">
                                Fechar
                            </button>
                        </div>`;
            // Adiciona DOM formatado dentro da td
            trVisualizacao.style.display = '';
            tdConteudo.innerHTML = conteudo;
            tdConteudo.appendChild(formattedXml);

            // Evento fechar botão
            tdConteudo.querySelector(".btn-fechar-inline").onclick = () => {
                trVisualizacao.style.display = 'none';
                tdConteudo.innerHTML = '';
            };
            return;
        }

        if (tipo === 'pdf' && doc.pdf && doc.pdf.arrayBuffer) {
            let conteudoPdf = '';
            if (doc.pdf.blobUrl) {
                conteudoPdf = `<iframe src="${doc.pdf.blobUrl}" style="width:100%;height:320px;border:none"></iframe>`;
            } else {
                const blob = doc.pdf.blob || new Blob([doc.pdf.arrayBuffer], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                doc.pdf.blobUrl = url;
                conteudoPdf = `<iframe src="${url}" style="width:100%;height:320px;border:none"></iframe>`;
            }

            conteudo = `<div style="position:relative;margin-bottom:12px;">
                            <button type="button" class="btn-fechar-inline" style="position: absolute; right:0; top:0; background:#f44336; color:#fff; border:none; padding:4px 10px; cursor:pointer; border-radius:4px;">
                                Fechar
                            </button>
                        </div>
                        <div style="clear:both;">${conteudoPdf}</div>`;
            trVisualizacao.style.display = '';
            tdConteudo.innerHTML = conteudo;

            tdConteudo.querySelector(".btn-fechar-inline").onclick = () => {
                trVisualizacao.style.display = 'none';
                tdConteudo.innerHTML = '';
            };
            return;
        }
    }
    const documentosProcessados = [];
    let credenciadosSaudePJSelecionados = [];
    let locatariosAlugueisSelecionados = [];
    let manutencoesPredenciaisSelecionadas = [];
    let servicosSelecionados = [];
    let aguardandoDocumento = null;

    let documentosBaixadosCliqueLinha = {};

    function parseCSV(texto) {
        const linhas = texto.split('\n');
        if (linhas.length === 0) return { headers: [], rows: [] };

        const headers = linhas[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        const rows = [];

        for (let i = 1; i < linhas.length; i++) {
            if (!linhas[i].trim()) continue;

            const valores = [];
            let dentroAspas = false;
            let valorAtual = '';

            for (let char of linhas[i]) {
                if (char === '"') {
                    dentroAspas = !dentroAspas;
                } else if (char === ',' && !dentroAspas) {
                    valores.push(valorAtual.trim());
                    valorAtual = '';
                } else {
                    valorAtual += char;
                }
            }
            valores.push(valorAtual.trim());

            if (valores.length === headers.length) {
                const obj = {};
                headers.forEach((header, idx) => {
                    obj[header] = valores[idx].replace(/^"|"$/g, '');
                });
                rows.push(obj);
            }
        }

        return { headers, rows };
    }

    // ========== EXTRAÇÃO DE DADOS DO PDF ==========
    function extrairDadosTextoReciboAluguel(texto) {
        let dados = {
            numero: '',
            cpfCnpj: '',
            dataEmissao: '',
            valor: '',
            textoCompleto: texto
        };

        // Regex para número do recibo de aluguel
        // Padrão observado: Nº 08000825AL0000073
        const regexNumero = /N[ºo]?\s*([0-9A-Z]+[A-Z]{0,2}[0-9]+)/i;
        const matchNumero = texto.match(regexNumero);
        if (matchNumero) {
            dados.numero = matchNumero[1];
        }

        // Regex para CPF/CNPJ
        // Formato: 12.345.678/0001-90 ou 12345678000190
        const regexCNPJ = /CPF\/CNPJ[\s:]*([\d.\-\/]{11,18})\b/i;
        const matchCNPJ = texto.match(regexCNPJ);
        if (matchCNPJ) {
            dados.cpfCnpj = matchCNPJ[1];
        }

        const regexDataEmissao = /Emitido\s+em:\s*(\d{2}\/\d{2}\/\d{4})/i;

        const matchDataEmissao = texto.match(regexDataEmissao);
        if (matchDataEmissao) {
            dados.dataEmissao = matchDataEmissao[1];
        }

        const regexValor = /(?:R?\$)\s*(\d{1,3}(?:[\.\s]\d{3})*(?:[.,]\d{2}))/i;

        const matchValor = texto.match(regexValor);
        if (matchValor) {
            dados.valor = matchValor[1]
                .replaceAll(/\./g, '')   // remove separadores de milhar
                .replace(',', '.');   // converte vírgula decimal para ponto
        }

        return dados;
    }
    async function extrairDadosPDFAluguel(blob) {
        try {
            logDebug('[SIGEO Script] Iniciando extração de dados do PDF de recibo de aluguel...');

            if (typeof pdfjsLib === 'undefined') {
                console.error('[SIGEO Script] PDF.js não carregado!');
                return null;
            }

            // Converter blob para ArrayBuffer
            const arrayBuffer = await blob.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            // Carregar o PDF
            const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
            logDebug(`[SIGEO Script] PDF carregado: ${pdf.numPages} página(s)`);

            let textoCompleto = '';

            // Extrair texto de todas as páginas
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                textoCompleto += pageText + '\n';
            }

            logDebug('[SIGEO Script] Texto extraído do PDF de aluguel:', textoCompleto);

            // Parsear dados da nota fiscal do texto
            const dadosPDF = extrairDadosTextoReciboAluguel(textoCompleto);

            const reader = new FileReader();
            reader.onload = function (e) {
                const arrayBuffer = reader.result;

                // Salve no seu doc/processamento atual:
                dadosPDF.arrayBuffer = arrayBuffer; // arrayBuffer pronto para PDF.js ou preview inline
                dadosPDF.blob = blob;               // blob reutilizável
            };
            reader.readAsArrayBuffer(blob);

            return dadosPDF;

        } catch (error) {
            console.error('[SIGEO Script] Erro ao extrair dados do PDF:', error);
            return null;
        }
    }


    async function extrairDadosPDF(blob) {
        try {
            logDebug('[SIGEO Script] Iniciando extração de dados do PDF...');

            if (typeof pdfjsLib === 'undefined') {
                console.error('[SIGEO Script] PDF.js não carregado!');
                return null;
            }

            // Converter blob para ArrayBuffer
            const arrayBuffer = await blob.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            // Carregar o PDF
            const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
            logDebug(`[SIGEO Script] PDF carregado: ${pdf.numPages} página(s)`);

            let textoCompleto = '';
            let linhasPDF = [];

            // Extrair texto de todas as páginas. Além do texto corrido, guardamos
            // as linhas com as coordenadas de cada pedaço: em notas com layout de
            // tabela (NFS-e paulistana, por exemplo) o rótulo fica numa linha e o
            // valor na linha de baixo — sem as coordenadas não dá para casar os dois.
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                textoCompleto += pageText + '\n';
                linhasPDF = linhasPDF.concat(montarLinhasPDF(textContent.items, pageNum));
            }

            logDebug('[SIGEO Script] Texto extraído do PDF:', textoCompleto);

            // Parsear dados da nota fiscal do texto
            const dadosPDF = parsearNotaFiscalPDF(textoCompleto, linhasPDF);

            const reader = new FileReader();
            reader.onload = function (e) {
                const arrayBuffer = reader.result;

                // Salve no seu doc/processamento atual:
                dadosPDF.arrayBuffer = arrayBuffer; // arrayBuffer pronto para PDF.js ou preview inline
                dadosPDF.blob = blob;               // blob reutilizável
            };
            reader.readAsArrayBuffer(blob);

            return dadosPDF;

        } catch (error) {
            console.error('[SIGEO Script] Erro ao extrair dados do PDF:', error);
            return null;
        }
    }

    // ========== LEITURA DO PDF POR COORDENADAS ==========
    // Agrupa os itens de texto do PDF.js em linhas pela coordenada Y, guardando
    // o X de cada pedaço. É o que permite ler tabelas em que o rótulo está numa
    // linha ("IRRF (R$)") e o valor na linha imediatamente abaixo ("9.727,04").
    function montarLinhasPDF(itens, pagina) {
        const TOLERANCIA_Y = 3;
        const linhas = [];

        (itens || []).forEach(item => {
            const texto = String(item?.str || '').trim();
            if (!texto) return;
            const x = Array.isArray(item.transform) ? item.transform[4] : 0;
            const y = Array.isArray(item.transform) ? item.transform[5] : 0;
            // Largura real do PDF.js; se não vier, estima pelo tamanho do texto.
            const largura = Number.isFinite(item?.width) && item.width > 0
                ? item.width
                : texto.length * 4.5;

            let linha = linhas.find(l => Math.abs(l.y - y) <= TOLERANCIA_Y);
            if (!linha) {
                linha = { y, pagina, itens: [] };
                linhas.push(linha);
            }
            linha.itens.push({ x, largura, centro: x + largura / 2, texto });
        });

        linhas.forEach(l => {
            l.itens.sort((a, b) => a.x - b.x);
            l.texto = l.itens.map(i => i.texto).join(' ');
        });

        // No PDF o Y cresce de baixo para cima: ordena de cima para baixo.
        linhas.sort((a, b) => b.y - a.y);
        return linhas;
    }

    const _REGEX_NUMERO_BR = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}$/;

    /**
     * Procura o valor associado a um rótulo: primeiro na mesma linha (à direita),
     * depois nas linhas seguintes, escolhendo o número mais alinhado horizontal-
     * mente ao rótulo — que é como as tabelas de tributos das NFS-e se organizam.
     */
    function valorNoRotuloOuAbaixo(linhas, regexRotulo, maxLinhasAbaixo = 2) {
        if (!Array.isArray(linhas)) return null;

        for (let i = 0; i < linhas.length; i++) {
            const linha = linhas[i];
            const indiceRotulo = linha.itens.findIndex(it => regexRotulo.test(it.texto));
            if (indiceRotulo === -1) continue;

            const rotulo = linha.itens[indiceRotulo];

            // 1) Valor na MESMA linha, logo depois do rótulo.
            for (let j = indiceRotulo + 1; j < linha.itens.length; j++) {
                const texto = linha.itens[j].texto.replace(/R\$/gi, '').trim();
                if (_REGEX_NUMERO_BR.test(texto)) return numeroDeTexto(texto);
                // Outro rótulo antes de qualquer número: o valor está abaixo.
                if (/[A-Za-zÀ-ÿ]{3}/.test(texto)) break;
            }

            // 2) Valor nas linhas de baixo, na MESMA COLUNA do rótulo. A comparação
            // é feita pelo centro (o rótulo costuma ser bem mais largo que o
            // número, e o número costuma vir alinhado à direita da coluna).
            const inicioRotulo = rotulo.x;
            const fimRotulo = rotulo.x + rotulo.largura;

            for (let k = i + 1; k <= Math.min(i + maxLinhasAbaixo, linhas.length - 1); k++) {
                const candidatos = linhas[k].itens
                    .map(it => ({ ...it, texto: it.texto.replace(/R\$/gi, '').trim() }))
                    .filter(it => _REGEX_NUMERO_BR.test(it.texto));

                if (!candidatos.length) continue;

                // Preferência: número cujo centro cai dentro da largura do rótulo.
                const TOLERANCIA_X = 12;
                const naColuna = candidatos.filter(
                    c => c.centro >= inicioRotulo - TOLERANCIA_X && c.centro <= fimRotulo + TOLERANCIA_X
                );
                const escolha = (naColuna.length ? naColuna : candidatos)
                    .sort((a, b) => Math.abs(a.centro - (inicioRotulo + fimRotulo) / 2)
                                  - Math.abs(b.centro - (inicioRotulo + fimRotulo) / 2))[0];

                return numeroDeTexto(escolha.texto);
            }
        }
        return null;
    }

    /**
     * Retenções lidas do PDF — usado como plano B quando o documento não tem XML
     * (caso das NFS-e municipais que chegam ao SIGEO só em PDF, como a de São Paulo).
     * Mantém a mesma regra do XML: Retenções Federais = IRRF + contribuições sociais
     * retidas (PIS + COFINS + CSLL), somando campo a campo.
     */
    // DANFSe v2.0: ler a linha inteira de valores, sem emprestar a coluna vizinha.
    function lerDanfseV2(linhas) {
        const linhasTexto = (linhas || []).map(l=>String(l.texto||'').replace(/\s+/g,' ').trim());
        if(!linhasTexto.some(t=>/DANFSe\s*v?2\.0\b/i.test(t))) return null;
        const abaixo = re => {
            const idx=linhasTexto.findIndex(t=>re.test(t));
            return idx<0?'':linhasTexto[idx+1]||'';
        };
        const campos = str => (str.match(/R\$\s*[\d.]+,\d{2}|(?:^|\s)[–—-](?=\s|$)/g)||[]).map(t=>numeroDeTexto(t));
        const fed=campos(abaixo(/\bIRRF\b.*Previdenci.ria.*Contribui..es Sociais/i));
        const linhaISS=abaixo(/BC ISSQN.*Reten..o do ISSQN.*ISSQN Apurado/i);
        const mun=campos(linhaISS);
        const totais=campos(abaixo(/Total das Reten..es.*VALOR L.QUIDO.*IBS/i));
        const trib=campos(abaixo(/Valor Total Apurado\s*-\s*IBS.*Valor Total Apurado\s*-\s*CBS/i));
        const [irrf,inss,contribuicoesSociais]=fed.length===3?fed:[null,null,null];
        const federais=irrf===null&&contribuicoesSociais===null?null:arredondar2((irrf||0)+(contribuicoesSociais||0));
        const [baseISSQN,issqnApurado]=mun.length===2?mun:[null,null];
        const issqnRetido=/n.o retido/i.test(linhaISS)?0:/retido pelo (tomador|intermedi.rio)/i.test(linhaISS)?issqnApurado:null;
        const revisarV2=fed.length!==3||issqnRetido===null||totais[0]==null||
            Math.round(totais[0]*100)!==Math.round(((federais||0)+(inss||0)+issqnRetido)*100);
        return {origem:'pdf',modelo:'DANFSe v2.0',irrf,inss,contribuicoesSociais,federais,baseISSQN,issqnRetido,issqnApurado,
            ibs:trib.length===2?trib[0]:null,cbs:trib.length===2?trib[1]:null,revisarV2};
    }

    function extrairRetencoesPDF(linhas) {
        const v2 = lerDanfseV2(linhas); if(v2) return v2;
        if (!Array.isArray(linhas) || !linhas.length) return null;

        const v = regex => valorNoRotuloOuAbaixo(linhas, regex);

        const inss = v(/contribui[çc][ãa]o\s+previdenci[áa]ria/i);
        const irrf = v(/\birrf\b/i);

        // A NFS-e paulistana já traz PIS + COFINS + CSLL somados em
        // "Contribuições Sociais - Retidas". Quando esse campo não existe,
        // somamos os três separadamente.
        let contribuicoesSociais = v(/contribui[çc][õo]es\s+sociais/i);
        let pis = null, cofins = null, csll = null;

        if (contribuicoesSociais === null) {
            pis = v(/\bpis(?:\/pasep)?\b/i);
            cofins = v(/\bcofins\b/i);
            csll = v(/\bcsll\b/i);
            const partes = [pis, cofins, csll].filter(n => n !== null);
            contribuicoesSociais = partes.length
                ? arredondar2(partes.reduce((a, b) => a + b, 0))
                : null;
        }

        const federais = (irrf === null && contribuicoesSociais === null)
            ? null
            : arredondar2((irrf || 0) + (contribuicoesSociais || 0));

        const issqnApurado = v(/valor\s+do\s+iss\b/i);
        const baseISSQN = v(/base\s+de\s+c[áa]lculo/i);

        // ISSQN retido só quando a nota diz explicitamente que houve retenção —
        // na dúvida a célula fica em branco, para não afirmar o que o PDF não diz.
        let issqnRetido = null;
        const textoTudo = linhas.map(l => l.texto).join(' ');
        if (/iss\s*retido[^a-z]{0,10}(sim|s\b|1\b)/i.test(textoTudo)) {
            issqnRetido = issqnApurado;
        } else if (/iss\s*retido[^a-z]{0,10}(n[ãa]o|n\b|2\b)/i.test(textoTudo)) {
            issqnRetido = 0;
        }

        if (federais === null && inss === null && issqnApurado === null) return null;

        return {
            inss, irrf, contribuicoesSociais, federais,
            issqnApurado, issqnRetido, baseISSQN,
            origem: 'pdf', modelo: ''
        };
    }

    /**
     * Número, valor e data lidos do PDF — usados APENAS para conferir o que o
     * SIGEO registrou (nunca para preencher a planilha). Notas sem XML não têm
     * fonte oficial legível por máquina; o papel do PDF aqui é levantar a mão
     * quando o que está na nota não bate com o que está no SIGEO.
     */
    function extrairTotaisPDF(linhas, texto) {
        const v = regex => valorNoRotuloOuAbaixo(linhas, regex);

        // Bruto da nota × líquido a pagar: em NFCom com retenção os dois diferem,
        // e o SIGEO pode ter registrado qualquer um dos dois legitimamente.
        const valorBruto =
            v(/valor\s+total\s+(?:d[ao]\s+)?(?:nff|nota|nfs?-?e|documento)/i) ??
            v(/valor\s+total\s+d[oa]\s+servi[çc]o/i) ??
            v(/valor\s+(?:total\s+)?d[oa]s?\s+servi[çc]os/i);

        const valorAPagar =
            v(/total\s+a\s+pagar/i) ??
            v(/valor\s+l[íi]quido/i);

        const textoPlano = String(texto || '');

        const casaData = textoPlano.match(
            /data\s*(?:e\s*hora)?\s*d[ae]?\s*emiss[ãa]o[^0-9]{0,25}(\d{2}\/\d{2}\/\d{4})/i
        );
        const dataEmissao = casaData ? casaData[1] : '';

        const casaNumero = textoPlano.match(
            /(?:n[úu]mero\s+da\s+nota|nota\s+fiscal\s+fatura\s+n[ºo]?|n[úu]mero\s+da\s+nfs?-?e)[^0-9]{0,12}(\d{1,12})/i
        );
        const numero = casaNumero ? casaNumero[1].replace(/^0+/, '') : '';

        return { valorBruto, valorAPagar, dataEmissao, numero };
    }

    // ========== PARSEAR NOTA FISCAL DO TEXTO DO PDF ==========
    function completarDanfseNacionalPDF(dados) {
        const linhas=dados.linhas;
        const abaixo = re => {
            const i=linhas.findIndex(l=>re.test(l.texto));
            return i<0?'':linhas[i+1]?.texto || '';
        };
        const doc = re => (abaixo(re).match(/^\s*(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}|\d{3}\.?\d{3}\.?\d{3}-?\d{2})\b/)?.[1]||'').replace(/\D/g,'');
        const prest=doc(/PRESTADOR\s*\/\s*FORNECEDOR.*CNPJ/i);
        const toma=doc(/TOMADOR\s*\/\s*ADQUIRENTE.*CNPJ/i);
        dados.cnpj=prest;
        dados.tomadorCnpj=toma || null;
        dados.destinatarioCnpj=linhas.some(l=>/DESTINAT.RIO . O PR.PRIO TOMADOR/i.test(l.texto))?toma:doc(/DESTINAT.RIO.*CNPJ/i);
        const cab=abaixo(/N.MERO DA NFS-e.*COMPET.NCIA.*EMISS.O/i).match(/^(\d+)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2})\/(\d{2})\/(\d{4})/);
        if(cab){
            dados.numero=dados.totais.numero=cab[1];
            dados.competencia=cab[2];
            dados.totais.dataEmissao=cab[3]+'/'+cab[4]+'/'+cab[5];
            dados.dataEmissao=cab[5]+'-'+cab[4]+'-'+cab[3]+'T00:00:00';
        }
        const iss=abaixo(/BC ISSQN.*ISSQN Apurado/i);
        const pct=iss.match(/(\d+(?:,\d+)?)\s*%/);
        dados.aliquotaISS=pct?numeroDeTexto(pct[1])/100:null;
        const local=abaixo(/SERVI.O PRESTADO.*Local da Presta..o/i).match(/\d\.\d{4}\.\d{2}\.\d{2}\s+(.+?)\s*\/\s*[A-Z]{2}\b/);
        if(local) dados.localPrestaçãoServiço=local[1].trim();
        const bruto=abaixo(/VALOR DA OPERA..O\s*\/\s*SERVI.O/i).match(/^R\$\s*([\d.]+,\d{2})/);
        if(bruto) dados.valorServicos=String(dados.totais.valorBruto=numeroDeTexto(bruto[1]));
        const total=abaixo(/Total das Reten..es.*VALOR L.QUIDO/i).match(/R\$\s*([\d.]+,\d{2})\s+R\$\s*([\d.]+,\d{2})/);
        if(total) dados.totais.valorAPagar=numeroDeTexto(total[2]);
    }

    function parsearNotaFiscalPDF(texto, linhas) {
        const dados = {
            numero: '',
            cnpj: '',
            razaoSocial: '',
            valorServicos: '',
            dataEmissao: '',
            material: '',
            textoCompleto: texto
        };

        // Regex para número da nota fiscal
        // Padrões comuns: "Nota Fiscal nº 123", "NF-e: 456", "Número: 789"
        const regexNumero = /(?:Número\s+da\s+Nota|N[úu]mero\s+da\s+NFS?-?\s*e?|Nota\s*Fiscal|NF\s*-?\s*e?|N[úu]mero|Nº)[\s:ºnº-]*(\d[\d.\/\-\.]*)/i;
        const matchNumero = texto.match(regexNumero);
        if (matchNumero) {
            dados.numero = matchNumero[1];
        }

        // Regex para CNPJ
        // Formato: 12.345.678/0001-90 ou 12345678000190
        const CNPJ_TRT3 = '01298583000141'; // já sem formatação

        const regexCNPJ = /(?:CNPJ|CPF|NIF)[\s:]*(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})/i;
        const matchCNPJ = texto.match(regexCNPJ);

        if (matchCNPJ) {
            const cnpjCapturado = matchCNPJ[1].replace(/\D/g, '');

            // Só atribui se não for o CNPJ do TRT3
            if (cnpjCapturado !== CNPJ_TRT3) {
                dados.cnpj = cnpjCapturado;
            }
        }

        // Regex para Razão Social
        // Geralmente aparece após "Razão Social:", "Prestador:", "Emitente:"
        const regexRazaoSocial = /(?:Raz[ãa]o\s*Social|Prestador|Emitente)[\s:]*([A-ZÀ-Ú][A-ZÀ-Ú\s\.&-]{10,100})/i;
        const matchRazaoSocial = texto.match(regexRazaoSocial);
        if (matchRazaoSocial) {
            dados.razaoSocial = matchRazaoSocial[1].trim();
        }

        const regexValor = /\bVALOR\b[^:=]*[:=]\s*R?\$?\s*(\d{1,3}(?:[\.\s]\d{3})*(?:[.,]\d{2}))/i;

        const matchValor = texto.match(regexValor);
        if (matchValor) {
            // Normaliza o número: remove separadores de milhar e troca vírgula por ponto
            dados.valorServicos = matchValor[1]
                .replace(/\./g, '')   // remove pontos de milhar
                .replace(',', '.');   // converte vírgula decimal para ponto
        }

        // Regex para Data de Emissão
        // Formatos: 01/12/2024, 01-12-2024, 2024-12-01
        const regexData = /(?:Data\s+e\s+Hora\s+da\s+emiss[ãa]o\s+da\s+NFS?-?\s?e?|Data\s*de?\s*Emiss[ãa]o|Emiss[ãa]o|Data)[\s:]*(\d{2}[\/\-]\d{2}[\/\-]\d{4})(?:\s+(\d{2}:\d{2}:\d{2}))?/i;
        const matchData = texto.match(regexData);
        if (matchData) {
            const dataStr = matchData[1];
            // Converter para formato ISO se necessário
            if (dataStr.match(/^\d{2}[\/\-]\d{2}[\/\-]\d{4}$/)) {
                const [dia, mes, ano] = dataStr.split(/[\/\-]/);
                dados.dataEmissao = `${ano}-${mes}-${dia}T00:00:00`;
            } else {
                dados.dataEmissao = dataStr + 'T00:00:00';
            }
        }

        // Extração do tomador do PDF
        const regexTomadorBloco = /TOMADOR\s+DO\s+SERVI[ÇC]O[\s\S]{0,200}?(?:CNPJ|CPF)[\s\/\w]*?([\d]{2}[\. ]?[\d]{3}[\. ]?[\d]{3}[\/]?[\d]{4}[-]?[\d]{2})[\s\S]{0,200}?Nome[^\n]*\n?([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖÙÚÛÜ\s\.&\-]{5,80})/i;
        const matchTomador = texto.match(regexTomadorBloco);
        if (matchTomador) {
            dados.tomadorCnpj = matchTomador[1].replace(/\D/g, '');
            dados.tomadorNome = matchTomador[2].trim();
        } else {
            // Padrão DANFE/NFe: busca CNPJ do TRT3 após DESTINATÁRIO
            const CNPJ_TRT3_PDF = '01298583000141';

            // Tenta achar dentro do bloco DESTINATÁRIO
            const regexDestBloco = /DESTINAT[AÁ]RIO[\s\S]{0,500}?(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})/i;
            const matchDest = texto.match(regexDestBloco);
            if (matchDest) {
                const cnpjDest = matchDest[1].replace(/\D/g, '');
                if (cnpjDest === CNPJ_TRT3_PDF) {
                    dados.tomadorCnpj = cnpjDest;
                }
            }

            // Fallback: busca o CNPJ do TRT3 em qualquer lugar do texto
            if (!dados.tomadorCnpj) {
                const regexCnpjNudo = /(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})/g;
                let m2;
                while ((m2 = regexCnpjNudo.exec(texto)) !== null) {
                    if (m2[1].replace(/\D/g, '') === CNPJ_TRT3_PDF) {
                        dados.tomadorCnpj = CNPJ_TRT3_PDF;
                        break;
                    }
                }
            }
        }

                const regexMunicipio = new RegExp('\\b(?:PREFEITURA\\s+DE|Prefeitura\\s+(?:Municipal\\s+)?de|MUNIC[IÍ]PIO\\s+DE)\\s+([A-ZÀ-Ÿ\\s\\-]+)', 'i');

        const matchMunicipio = texto.match(regexMunicipio);
        if (matchMunicipio) {
            const txtMunicipio = matchMunicipio[1];
            dados.municipio = txtMunicipio;
        }
        else {
            dados.municipio = null;
        }

        // Regex que captura números decimais antes do símbolo %
        // Aceita formatos: 2,01% ou 2.01% e também números inteiros como 1%
        const regexAliquota = /alíquota[^0-9]*?([\d]+(?:[.,][\d]+)?)\s*%/i;

        const matchAliquota = texto.match(regexAliquota);

        if (matchAliquota) {
            // Captura o número (grupo 1)
            let numero = matchAliquota[1];

            // Substitui vírgula por ponto para padronizar
            numero = numero.replace(',', '.');

            // Converte para número decimal (dividindo por 100)
            let numeroPontoFlutuante = parseFloat(numero);
            let ajustado = normalizarNumeroPercentual(numeroPontoFlutuante);
            dados.aliquotaISS = ajustado;
        }
        else {
            dados.aliquotaISS = null;
        }

        const regexMaterial = /m\s*a\s*t\s*e\s*r\s*i\s*a\s*[l|i]\s*s?[^:=]*[:=]\s*r?\s*\$?\s*(\d{1,3}(?:[\.\s]\d{3})*(?:[.,]\d{2}))/i;

        const matchMaterial = texto.match(regexMaterial);
        if (matchMaterial) {
            const valor = matchMaterial[1]
                .replace(/\./g, '')   // remove pontos de milhar
                .replace(',', '.');   // converte vírgula decimal para ponto

            dados.material = parseFloat(valor);
        } else {
            dados.material = null;
        }


        dados.localPrestaçãoServiço = extrairTextoPorRegex(texto, /local(?:\s+da\s+presta[çc]?[ãa]?o)?(?:\s+dos?\s+servi[çc]os?)?:\s*(.+?)(?:\n|$)/i);

        // Linhas com coordenadas + valores lidos do PDF. NÃO alimentam a
        // planilha: servem para conferir o que o SIGEO registrou.
        dados.linhas = Array.isArray(linhas) ? linhas : [];
        dados.retencoes = extrairRetencoesPDF(dados.linhas);
        dados.totais = extrairTotaisPDF(dados.linhas, texto);
        if (dados.retencoes?.modelo==='DANFSe v2.0') completarDanfseNacionalPDF(dados);

        // PDF digitalizado (imagem): o PDF.js não devolve texto nenhum. Sem esse
        // aviso o robô emitia linha em branco silenciosamente — que foi o que
        // aconteceu com a NFS-e de São Paulo.
        dados.semCamadaTexto = String(texto || '').replace(/\s/g, '').length < 40;
        if (dados.semCamadaTexto) {
            console.warn('[SIGEO Script] PDF sem camada de texto (documento digitalizado/imagem): ' +
                         'não é possível ler tomador, data e retenções pelo PDF.');
        }

        logDebug('[SIGEO Script] Dados extraídos do PDF:', dados);
        return dados;
    }

    function extrairTextoPorRegex(texto, regex) {
        if (!texto || !regex)
            return '';

        let matchTexto = texto.match(regex);

        if (matchTexto) {
            return matchTexto[1];
        }
    }


    // ========== COLETAR LINHAS SELECIONADAS ==========
    function coletarLinhasSelecionadas() {
        let rows = document.querySelectorAll("mat-row");
        let resultado = [];

        rows.forEach(function (row, index) {
            let checkbox = row.querySelector("input[type='checkbox']");
            if (checkbox && checkbox.checked) {
                let botoes = {};

                // Botão de PDF direto
                let pdfIcon = Array.from(row.querySelectorAll("button mat-icon"))
                    .find(function (icon) {
                        return icon.textContent.trim() === "picture_as_pdf";
                    });
                if (pdfIcon) {
                    botoes.pdf = pdfIcon.closest("button");
                }

                // Botão de menu (ícone description)
                let menuIcon = Array.from(row.querySelectorAll("button mat-icon"))
                    .find(function (icon) {
                        return icon.textContent.trim() === "description";
                    });
                if (menuIcon) {
                    botoes.menu = menuIcon.closest("button");
                }

                // Botão de XML direto
                let xmlIcon = Array.from(row.querySelectorAll("button mat-icon"))
                    .find(function (icon) {
                        return icon.classList.contains("icon_xml");
                    });
                if (xmlIcon) {
                    botoes.xml = xmlIcon.closest("button");
                }

                // ✓ NOVO: Botão de edição (lápis)
                let editIcon = Array.from(row.querySelectorAll("button mat-icon"))
                    .find(function (icon) {
                        return icon.textContent.trim() === "edit";
                    });
                if (editIcon) {
                    botoes.edit = editIcon.closest("button");
                }

                resultado.push({ row: row, botoes: botoes, indice: index });
            }
        });

        return resultado;
    }

    // ========== AGUARDAR OVERLAY ABRIR ==========
    function aguardarOverlay() {
        return new Promise((resolve) => {
            let finalizado = false;
            let observer = null;
            let tempoMaximo = null;

            const localizarOverlay = () => {
                // Não depende de .mat-menu-content (classe antiga do Angular Material).
                // Identifica o pane pelo conteúdo que efetivamente precisamos.
                const panes = [...document.querySelectorAll('.cdk-overlay-pane')].reverse();
                return panes.find(pane => {
                    const icones = [...pane.querySelectorAll('button mat-icon')];
                    return icones.some(icon =>
                        icon.textContent.trim() === 'picture_as_pdf'
                        || icon.classList.contains('icon_xml'));
                }) || null;
            };

            const concluir = (overlay) => {
                if (finalizado) return;
                finalizado = true;
                if (tempoMaximo) clearTimeout(tempoMaximo);
                if (observer) observer.disconnect();
                resolve(overlay);
            };

            observer = new MutationObserver(() => {
                const overlay = localizarOverlay();
                if (overlay) {
                    logDebug('[SIGEO Script] Overlay detectado');
                    concluir(overlay);
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });

            const existente = localizarOverlay();
            if (existente) {
                concluir(existente);
                return;
            }

            tempoMaximo = setTimeout(() => {
                console.warn('[SIGEO Script] Timeout aguardando overlay');
                concluir(null);
            }, 4000);
        });
    }


    // v11.40.25 — fallback excepcional pela contratação atual da própria NF.
    // Abre o modal de edição da LINHA ATUAL, confirma que é a NF esperada, lê o
    // PROAD mostrado em "Contratação" e fecha por Cancelar. Nunca confirma alteração.
    // Usado em Manutenção e Serviços quando o Cadastro não resolve o PROAD com segurança.
    async function obterProadPrincipalAtualNoModalSIGEO(linhaInfo, numeroNotaEsperado = null, contextoRotulo = 'SIGEO') {
        const botaoEditar = linhaInfo?.botoes?.edit;
        if (!botaoEditar) return null;

        const pausa = ms => new Promise(resolve => setTimeout(resolve, ms));
        const notaEsperada = _pNotaDeReferencia(numeroNotaEsperado) || '';

        const localizarDialogo = () => {
            const candidatos = [
                ...document.querySelectorAll(
                    'mat-dialog-container, .mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane'
                )
            ].reverse();
            return candidatos.find(el => {
                const t = String(el?.textContent || '').replace(/\s+/g, ' ').trim();
                return /Edi[cç][aã]o\s+de\s+Nota\s+Fiscal/i.test(t)
                    && /Contrata[cç][aã]o/i.test(t);
            }) || null;
        };

        const coletar = dialogo => {
            const partes = [];
            const add = v => {
                const s = String(v ?? '').replace(/\s+/g, ' ').trim();
                if (s) partes.push(s);
            };
            add(dialogo?.textContent);
            add(dialogo?.innerText);
            for (const el of dialogo?.querySelectorAll(
                'mat-select,.mat-select-trigger,.mat-select-value,.mat-select-value-text,'
                + '.mat-mdc-select-trigger,.mat-mdc-select-value,.mat-mdc-select-value-text,'
                + '[role="combobox"],input,textarea'
            ) || []) {
                add(el.textContent);
                add(el.innerText);
                add(el.value);
                add(el.getAttribute?.('aria-label'));
                add(el.getAttribute?.('aria-valuetext'));
                add(el.getAttribute?.('title'));
            }
            return partes.join(' | ');
        };

        const modalEhDaNotaEsperada = dialogo => {
            if (!notaEsperada) return true;
            const valores = [...(dialogo?.querySelectorAll('input') || [])]
                .map(el => String(el.value || '').trim())
                .filter(Boolean);
            if (valores.some(v => _pNotaDeReferencia(v) === notaEsperada)) return true;

            const texto = coletar(dialogo);
            const nums = texto.match(/\d{1,20}/g) || [];
            return nums.some(n => _pNotaDeReferencia(n) === notaEsperada);
        };

        const fecharSemSalvar = async dialogo => {
            const cancelar = [...(dialogo?.querySelectorAll('button') || [])]
                .find(btn => /^Cancelar$/i.test(String(btn.textContent || '').trim()));
            if (cancelar) cancelar.click();
            else {
                document.dispatchEvent(new KeyboardEvent('keydown', {
                    key: 'Escape', code: 'Escape', keyCode: 27, which: 27,
                    bubbles: true, cancelable: true
                }));
            }

            const limite = Date.now() + 1500;
            while (Date.now() < limite && localizarDialogo()) await pausa(50);
        };

        let dialogo = null;
        try {
            // Não reutiliza um modal antigo por engano.
            const antigo = localizarDialogo();
            if (antigo) await fecharSemSalvar(antigo);

            botaoEditar.click();
            const limiteAbertura = Date.now() + 4000;
            while (Date.now() < limiteAbertura) {
                await pausa(80);
                dialogo = localizarDialogo();
                if (dialogo && modalEhDaNotaEsperada(dialogo)) break;
            }

            if (!dialogo || !modalEhDaNotaEsperada(dialogo)) {
                console.warn(
                    `[SIGEO×PROAD] ${contextoRotulo} NF ${notaEsperada || '?'}: `
                    + 'não consegui confirmar o modal da própria nota; fallback antigo será mantido.'
                );
                if (dialogo) await fecharSemSalvar(dialogo);
                return null;
            }

            let proad = null;
            const limiteValor = Date.now() + 4000;
            while (Date.now() < limiteValor) {
                const texto = coletar(dialogo);
                const pos = texto.search(/Contrata[cç][aã]o/i);
                const janela = pos >= 0 ? texto.slice(pos, pos + 1800) : texto;
                const m = janela.match(/\bPROAD\s*[-–—:]?\s*(\d+\s*\/\s*20\d{2})\b/i)
                    || texto.match(/\bPROAD\s*[-–—:]?\s*(\d+\s*\/\s*20\d{2})\b/i);
                if (m) {
                    proad = _pProc(m[1]);
                    break;
                }
                await pausa(120);
            }

            if (proad) {
                console.log(
                    `[SIGEO×PROAD] ${contextoRotulo} NF ${notaEsperada || '?'}: `
                    + `contratação atual lida no SIGEO → ${proad}`
                );
            } else {
                console.warn(
                    `[SIGEO×PROAD] ${contextoRotulo} NF ${notaEsperada || '?'}: `
                    + 'modal correto abriu, mas o PROAD da Contratação não ficou legível.'
                );
            }

            await fecharSemSalvar(dialogo);
            return proad;
        } catch (e) {
            console.warn(
                `[SIGEO×PROAD] ${contextoRotulo} NF ${notaEsperada || '?'}: falha ao ler a contratação atual — `
                + `${e?.message || e}`
            );
            if (dialogo) {
                try { await fecharSemSalvar(dialogo); } catch (_) {}
            }
            return null;
        }
    }

    async function capturarAtestes(idDocumentoFiscal, tokenBearer) {
        const url = `https://api.sigeo.jt.jus.br/sidof-service/atestesDocumentosFiscais/jt?idDocumentoFiscal=${encodeURIComponent(idDocumentoFiscal)}&idUnidadeGestora=80008&apenasSemRegistroLiquidacao=false&sortField=data&sortDirection=desc&pageSize=20&pageIndex=0`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Bearer ' + tokenBearer,
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Erro na requisição: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            if (!Array.isArray(data.results)) {
                throw new Error('Formato inesperado da resposta: "results" não é um array');
            }

            // Itera pelos registros e monta o objeto desejado
            const atestes = data.results.map(registro => {
                const valor = registro.valor || 0;
                const valorPrimeiroGrau = registro.valorPrimeiroGrau || 0;
                return {
                    id: registro.id,
                    valor: valor,
                    valorGlosa: registro.valorGlosa || 0,
                    valorPrimeiroGrau: valorPrimeiroGrau,
                    valorSegundoGrau: valor - valorPrimeiroGrau
                };
            });

            return atestes;

        } catch (error) {
            console.error('Erro ao capturar atestes:', error);
            return [];
        }
    }


    async function capturarPDFAluguel(idDocumentoFiscal, tokenBearer) {
        const url = `https://api.sigeo.jt.jus.br/sidof-service/documentosFiscais/${encodeURIComponent(idDocumentoFiscal)}/arquivo/jt`
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Bearer ' + tokenBearer,
                    'Accept': 'application/json, text/plain, */*',
                    'Accept-Encoding': 'gzip, deflate, br, zstd',
                    'Accept-language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7'

                }
            });

            if (!response.ok) {
                throw new Error(`Erro na requisição: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();

            const dados = extrairDadosPDFAluguel(blob);

            return dados;

        } catch (error) {
            console.error('Erro ao capturar PDF do recibo de aluguel:', error);
            return null;
        }
    }

    async function capturarPDFNotaFiscal(idNotaFiscalServico, tokenBearer) {
        const url = `https://api.sigeo.jt.jus.br/sidof-service/notasFiscaisServico/pdf/${encodeURIComponent(idNotaFiscalServico)}/jt`
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': 'Bearer ' + tokenBearer,
                    'Accept': 'application/json, text/plain, */*',
                    'Accept-Encoding': 'gzip, deflate, br, zstd',
                    'Accept-language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7'

                }
            });

            if (!response.ok) {
                throw new Error(`Erro na requisição: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();

            const dados = await extrairDadosPDF(blob);

            return dados;

        } catch (error) {
            console.error('Erro ao capturar PDF:', error);
            return null;
        }
    }


    async function capturarXMLNotaFiscal(idNotaFiscalServico, tokenBearer, destino) {
        const url = `https://api.sigeo.jt.jus.br/sidof-service/notasFiscaisServico/xml/${encodeURIComponent(idNotaFiscalServico)}/jt`;

        return new Promise((resolve) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                headers: {
                    'Authorization': 'Bearer ' + tokenBearer,
                    'Accept': 'application/xml, text/xml, */*'
                },
                withCredentials: true, // importante para cookies
                responseType: 'blob',
                onload: async (res) => {
                    try {
                        logDebug('Status:', res.status);
                        logDebug('Response Headers:', res.responseHeaders);
                        // status HTTP real (GM ignora CORS, mas não ignora 403/401)
                        if (res.status !== 200) {
                            console.error('[SIGEO] Erro na requisição XML:', res.status, res.statusText);
                            resolve(null);
                            return;
                        }

                        // res.response já é um Blob quando responseType = 'blob'[web:183][web:191]
                        const blob = res.response;
                        const dados = await processarXMLBlob(blob, destino);
                        resolve(dados);
                    } catch (e) {
                        console.error('[SIGEO] Erro ao processar XML:', e);
                        resolve(null);
                    }
                },
                onerror: (err) => {
                    console.error('[SIGEO] Erro GM_xmlhttpRequest XML:', err);
                    resolve(null);
                }
            });
        });
    }

    // ========== PROCESSAR UMA LINHA (VERSÃO ATUALIZADA - XML + PDF) ==========
    async function processarLinhaCredenciadoSaude(linhaInfo, documento, registroSelecionado) {
        if (linhaInfo.botoes.menu && (!documento.xml || !documento.pdf)) {
            logDebug('[SIGEO Script] [2/3] Clicando no botão de menu...', linhaInfo.botoes.menu);
            linhaInfo.botoes.menu.click();

            const overlay = await aguardarOverlay();

            if (overlay) {
                const pdfIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                    .find(icon => icon.textContent.trim() === "picture_as_pdf");

                const xmlIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                    .find(icon => icon.classList.contains("icon_xml"));

                if (pdfIconOverlay) linhaInfo.botoes.pdf = pdfIconOverlay.closest("button");
                if (xmlIconOverlay) linhaInfo.botoes.xml = xmlIconOverlay.closest("button");
            }
        }

        // ========== PASSO 3: BAIXAR XML E PDF ==========
        if (!documento.xml || !documento.pdf) {
            logDebug('[SIGEO Script] [3/3] Baixando documentos...');
        }

        const idNF = registroSelecionado?.notaFiscalServico?.id;

        if (idNF && !documento.xml) {
            let dadosXML = await capturarXMLNotaFiscal(idNF, BEARER_TOKEN, documento);
            if (dadosXML) { documento.xml = dadosXML; documento.fontes.push('xml'); logDebug('[SIGEO Script] ✓ XML capturado via API', documento.xml); }
            else { console.warn('[SIGEO Script] XML não disponível para id=' + idNF); }
        }

        if (idNF && !documento.pdf) {
            let dadosPDF = await capturarPDFNotaFiscal(idNF, BEARER_TOKEN);
            if (dadosPDF) { documento.pdf = dadosPDF; documento.pdfTexto = dadosPDF.textoCompleto; documento.fontes.push('pdf'); logDebug('[SIGEO Script] ✓ PDF capturado via API id=' + idNF); }
            else { console.warn('[SIGEO Script] PDF não disponível para id=' + idNF); }
        }

        // Dados bancários
        if (registroSelecionado.fornecedor) {
            let idFornecedor = registroSelecionado.fornecedor.id;
            const promessaDadosBancarios = async () => {
                try {
                    const resp = await fetch(`https://api.sigeo.jt.jus.br/sidof-service/fornecedores/${idFornecedor}/contasBancarias/jt`, {
                        headers: {
                            'Authorization': `Bearer ${BEARER_TOKEN}`
                        }
                    });
                    const dadosBancarios = await resp.json();
                    return dadosBancarios;
                }
                catch (e) {
                    console.error(`Erro ao buscar dados bancários do fornecedor id=${idFornecedor}`, e);
                    return null;
                }

            };
            documento.dadosBancarios = await promessaDadosBancarios();
            // Saúde é o ÚNICO módulo que usa a conta do cadastro do fornecedor
            documento.origemContaBancaria = 'fornecedor';

        }

        // PROAD: busca o TRD e traz competência e data da última assinatura
        await enriquecerComTRD(documento, registroSelecionado, 'saude');
    }

    async function processarLinhaManutençãoPredial(linhaInfo, documento, registroSelecionado) {
        if (linhaInfo.botoes.menu && (!documento.xml || !documento.pdf)) {
            logDebug('[SIGEO Script] [2/3] Clicando no botão de menu...', linhaInfo.botoes.menu);
            linhaInfo.botoes.menu.click();

            const overlay = await aguardarOverlay();

            if (overlay) {
                const pdfIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                    .find(icon => icon.textContent.trim() === "picture_as_pdf");

                const xmlIconOverlay = Array.from(overlay.querySelectorAll("button mat-icon"))
                    .find(icon => icon.classList.contains("icon_xml"));

                if (pdfIconOverlay) linhaInfo.botoes.pdf = pdfIconOverlay.closest("button");
                if (xmlIconOverlay) linhaInfo.botoes.xml = xmlIconOverlay.closest("button");
            }
        }

        // ========== PASSO 3: BAIXAR XML E PDF DIRETO VIA API ==========
        const idNF_man = registroSelecionado?.notaFiscalServico?.id;

        if (idNF_man && !documento.xml) {
            let dadosXML = await capturarXMLNotaFiscal(idNF_man, BEARER_TOKEN, documento);
            if (dadosXML) {
                documento.xml = dadosXML;
                documento.fontes.push('xml');
                logDebug('[SIGEO Script] ✓ XML manutenção capturado via API', documento.xml);
            } else {
                console.warn('[SIGEO Script] XML não disponível para id=' + idNF_man);
            }
        }

        if (idNF_man && !documento.pdf) {
            let dadosPDF = await capturarPDFNotaFiscal(idNF_man, BEARER_TOKEN);
            if (dadosPDF) {
                documento.pdf = dadosPDF;
                documento.pdfTexto = dadosPDF.textoCompleto;
                documento.fontes.push('pdf');
                logDebug('[SIGEO Script] ✓ PDF manutenção capturado via API id=' + idNF_man);
            } else {
                console.warn('[SIGEO Script] PDF não disponível para id=' + idNF_man);
            }
        }

        // Conta bancária: SEMPRE do cadastro da contratação
        await definirContaBancariaContratacao(documento, registroSelecionado, BEARER_TOKEN);

        if (registroSelecionado.fornecedor) {
            const codigoIBGEMunicipio = registroSelecionado.contratacao?.contaBancaria?.fornecedor?.endereco?.codigoMunicipioIBGE;
            let municipioEstadoPrestador = '';

            if (codigoIBGEMunicipio) {
                try {
                    let dadosIBGE = await buscarMunicipioIBGE(codigoIBGEMunicipio);
                    municipioEstadoPrestador = `${dadosIBGE.nome}/${registroSelecionado.contratacao?.contaBancaria?.fornecedor?.endereco?.uf}`;
                }
                catch (erro) {
                    console.error(`❌ Erro ao buscar dados do município pelo código IBGE ${codigoIBGEMunicipio}:`, erro, erro?.message);
                }
                documento.municipioEstadoPrestador = municipioEstadoPrestador;
            }
        }

        // PROAD: localiza o TRD e traz competência e data da última assinatura.
        // Nunca interrompe o lote — falha vira célula amarela com o motivo.
        await enriquecerComTRD(documento, registroSelecionado, 'manutencao', linhaInfo);
    }

    async function processarLinha(linhaInfo, indiceDentreSelecionados, registroSelecionado, tipo) {
        logDebug(`[SIGEO Script] Processando linha ${indiceDentreSelecionados + 1}...`);

        const documento = {
            indice: indiceDentreSelecionados + 1,
            xml: null,
            csv: null,
            pdf: null,
            pdfTexto: null,
            status: 'processando',
            fontes: []
        };

        try {

            if (tipo == 'servico') {
                await processarLinhaServico(linhaInfo, documento, registroSelecionado);
            }

            if (tipo == 'credenciado') {
                await processarLinhaCredenciadoSaude(linhaInfo, documento, registroSelecionado);
            }


            if (tipo == 'aluguel') {
                let dadosPDF = await capturarPDFAluguel(registroSelecionado.id, BEARER_TOKEN);
                documento.pdf = dadosPDF;
                documento.pdfTexto = dadosPDF.textoCompleto;
                documento.fontes.push('pdf');
                logDebug(`[SIGEO Script] ✓ PDF capturado para recibo de aluguel id = ${registroSelecionado?.id}`, documento.pdf);
            }

            if (tipo == 'manutenção-predial') {
                await processarLinhaManutençãoPredial(linhaInfo, documento, registroSelecionado);
            }

            documento.valorDocumento = registroSelecionado.valor;
            documento.especialidade = registroSelecionado?.areaAtuacao?.descricao;
            let aliquotaISS = documento.xml?.servico?.valores?.aliquota || documento.pdf?.aliquotaISS;

            if (aliquotaISS) {
                let pontoFluatuanteISS = parseFloat(aliquotaISS);
                // Foi observado que em documentos do interior, a alíquota vem com o total percentual: 5 em vez de 0.05 para 5%, como ocorre em BH
                if (pontoFluatuanteISS >= 1) {
                    let numeroAjustado = normalizarNumeroPercentual(pontoFluatuanteISS);
                    logDebug(`Ajustando valor do alíquota originalmente = ${pontoFluatuanteISS} no documento para ${numeroAjustado}`)
                    documento.aliquotaISS = numeroAjustado;
                }
                else {
                    documento.aliquotaISS = pontoFluatuanteISS;
                }
                logDebug(`Formatado alíquota de valor = ${aliquotaISS} como ${documento.aliquotaISS}`);
            }
            else {
                documento.aliquotaISS = null;
            }

            // Captura informações do ateste
            let dadosAteste = await capturarAtestes(registroSelecionado.id, BEARER_TOKEN);
            if (dadosAteste && dadosAteste.length > 0) {
                documento.registrosAtestes = dadosAteste;

                let achatado = dadosAteste.reduce((acc, item, indice) => {
                    if (indice === 0) {
                        acc = { ...item };
                    }
                    else {
                        let chaves = Object.keys(item);
                        chaves.forEach(chave => acc[`${chave}_${indice}`] = item[chave]);
                    }
                });
                documento.ateste = achatado;

            }

            // Fechar overlay
            const overlayAberto = document.querySelector(".cdk-overlay-backdrop");
            if (overlayAberto) {
                overlayAberto.click();
            }

            documento.status = documento.fontes.length > 0 ? 'sucesso' : 'parcial';

        } catch (error) {
            console.error('[SIGEO Script] Erro ao processar linha:', error);
            documento.status = 'erro';
            documento.erro = error.message;
        }

        return documento;

    }

    // ========== PROCESSAR LOTE ==========
    async function processarLoteCredenciadosSaude() {
        if (config.processandoLote) {
            mostrarErroSnackbar('Já existe um processamento em andamento. Aguarde...');
            return;
        }

        config.processandoLote = true;
        documentosProcessados.length = 0;

        try {
            let linhasSelecionadas = credenciadosSaudePJSelecionados.map(c => c.linha);

            if (linhasSelecionadas.length === 0) {
                mostrarErroSnackbar('Nenhuma linha selecionada! Marque as checkboxes das notas fiscais que deseja processar.');
                config.processandoLote = false;
                return;
            }

            logDebug(`[SIGEO Script] Iniciando processamento de ${linhasSelecionadas.length} linha(s)...`);

            // Aquece em paralelo o índice CNPJ → PROAD Principal do Cadastro de Saúde.
            // Quando a primeira linha chegar ao TRD, normalmente a consulta já terminou.
            carregarIndiceCadastroSaudeProad().catch(() => {});

            exibirModalProgresso(linhasSelecionadas.length);


            for (let i = 0; i < linhasSelecionadas.length; i++) {
                atualizarProgresso(i + 1, linhasSelecionadas.length, 'processando');

                let documento = {};
                let dados_linha = await processarLinha(linhasSelecionadas[i], i, credenciadosSaudePJSelecionados[i], 'credenciado');
                documento = {
                    ...credenciadosSaudePJSelecionados[i]
                    , ...dados_linha
                }
                documento.linha = linhasSelecionadas[i];
                documento.uuid = crypto.randomUUID();
                validarTomadorFiscal(documento);

                                documento.codigoMunicipioISS = documento?.xml?.codigoMunicipio;
                documento.municipioISS = documento?.pdf?.municipio;

                if (documento.codigoMunicipioISS && documento.codigoMunicipioISS.toString().match(/\d+/g)) {
                    logDebug(`Atualizando município ISS pelo código obtido =${documento.codigoMunicipioISS}...`);
                    let municipioIBGE = municipioPorCodigoIBGE(documento.codigoMunicipioISS);
                    if (municipioIBGE) {
                        logDebug(`Substituindo documento.municipioISS = ${documento.municipioISS} do PDF por IBGE=${municipioIBGE}`);
                        documento.municipioISS = municipioIBGE;
                    }
                    else {
                        logDebug(`Não foi localizado município com código = ${documento.codigoMunicipioISS}`);
                    }
                }
                else {
                    logDebug(`Código de município nãp localizado, com valor =${documento.codigoMunicipioISS}. Atualizando valor atual = ${documento.municipioISS}`);
                    documento.municipioISS = municipioIBGEPorTexto(documento.municipioISS);
                    logDebug(`Atualizado nome do município ISS =${documento.municipioISS}`);
                }

                documentosProcessados.push(documento);
                logDebug(`documentos.push(documento)`, documento);

                atualizarProgresso(i + 1, linhasSelecionadas.length, documento.status);

                await new Promise(resolve => setTimeout(resolve, 800));
            }

            logDebug('[SIGEO Script] Buscando CSV para dados adicionais...');
            await simularCliqueCSV();

            setTimeout(() => {
                exibirModalCredenciadosSaudePJ();
            }, 1000);

        } catch (error) {
            console.error('[SIGEO Script] Erro no processamento em lote:', error);
            mostrarErroSnackbar('Erro no processamento: ' + error.message);
        } finally {
            config.processandoLote = false;
        }
    }


    async function processarLoteAlugueis() {
        if (config.processandoLote) {
            mostrarErroSnackbar('Já existe um processamento em andamento. Aguarde...');
            return;
        }

        config.processandoLote = true;
        documentosProcessados.length = 0;

        try {
            let linhasSelecionadas = locatariosAlugueisSelecionados.map(c => c.linha);

            if (linhasSelecionadas.length === 0) {
                mostrarErroSnackbar('Nenhuma linha selecionada! Marque as checkboxes das notas fiscais que deseja processar.');
                config.processandoLote = false;
                return;
            }

            logDebug(`[SIGEO Script] Iniciando processamento de ${linhasSelecionadas.length} linha(s)...`);

            exibirModalProgresso(linhasSelecionadas.length);

            for (let i = 0; i < linhasSelecionadas.length; i++) {
                atualizarProgresso(i + 1, linhasSelecionadas.length, 'processando');

                let documento = {};
                let dados_linha = await processarLinha(linhasSelecionadas[i], i, locatariosAlugueisSelecionados[i], 'aluguel');
                documento = {
                    ...locatariosAlugueisSelecionados[i]
                    , ...dados_linha
                }

                // Conta bancária: SEMPRE do cadastro da contratação
                try {
                    await definirContaBancariaContratacao(documento, locatariosAlugueisSelecionados[i], BEARER_TOKEN);
                } catch (e) {
                    console.warn('[SIGEO Aluguéis] Erro ao obter conta bancária da contratação:', e);
                }

                documento.linha = linhasSelecionadas[i];
                documento.uuid = crypto.randomUUID();
                documentosProcessados.push(documento);

                atualizarProgresso(i + 1, linhasSelecionadas.length, documento.status);

                await new Promise(resolve => setTimeout(resolve, 800));
            }

            logDebug('[SIGEO Script] Buscando CSV para dados adicionais...');
            await simularCliqueCSV();

            setTimeout(() => {
                exibirModalAlugueis();
            }, 1000);

        } catch (error) {
            console.error('[SIGEO Script] Erro no processamento em lote:', error);
            mostrarErroSnackbar('Erro no processamento: ' + error.message);
        } finally {
            config.processandoLote = false;
        }
    }

    async function processarLoteServicos() {
        if (config.processandoLote) {
            mostrarErroSnackbar('Já existe um processamento em andamento. Aguarde...');
            return;
        }
        config.processandoLote = true;
        documentosProcessados.length = 0;

        try {
            let linhasSelecionadas = servicosSelecionados.map(c => c.linha);
            if (linhasSelecionadas.length === 0) {
                mostrarErroSnackbar('Nenhuma linha selecionada!');
                config.processandoLote = false;
                return;
            }

            // Pré-carrega Cadastros e os dois índices de destino em paralelo.
            await Promise.all([
                carregarIndiceCadastroProadGeral('servicos'),
                carregarIndiceCadastroProadGeral('mercadoria'),
                carregarPlanilhaServicos(),
                carregarPlanilhaMercadoria()
            ]).catch(() => {});

            exibirModalProgresso(linhasSelecionadas.length);

            for (let i = 0; i < linhasSelecionadas.length; i++) {
                atualizarProgresso(i + 1, linhasSelecionadas.length, 'processando');

                let documento = {};
                let dados_linha = await processarLinha(linhasSelecionadas[i], i, servicosSelecionados[i], 'servico');
                documento = { ...servicosSelecionados[i], ...dados_linha };
                documento.linha = linhasSelecionadas[i];
                documento.uuid = crypto.randomUUID();

                // v11.40.27 — a natureza fiscal tem precedência sobre o histórico das planilhas.
                // Uma NFS-e nunca pode ser reclassificada como Mercadoria depois do processamento.
                if (registroEhNFSe(servicosSelecionados[i]) || documento?.ehNFSe || documento?.notaFiscalServico?.id) {
                    documento.destinoPlanilha = 'servicos';
                } else {
                    // Somente documentos que NÃO são NFS-e usam a existência da chave nas
                    // planilhas para escolher entre Serviços e Água/Mercadoria/etc.
                    try {
                        const cnpjChave = normalizarCNPJLocal(documento?.fornecedor?.documento || '');
                        const nfChave = String(documento?.numero || documento?.xml?.numero || '').trim();
                        const dataChave = normalizarDataLocal(Formatacao.formatarDataBrasileira(documento?.dataEmissao || documento?.xml?.dataEmissao || ''));
                        const chave = `${cnpjChave}|${nfChave}|${dataChave}`;
                        const emMercadoria = (_indicePlanilhaMercadoria?.get(chave) || []).some(r=>r.origemSLDC!=='IPTU');
                        const emServicos = (_indicePlanilhaServicos?.get(chave) || []).length > 0;
                        if (emMercadoria && !emServicos) documento.destinoPlanilha = 'mercadoria';
                        else if (emServicos && !emMercadoria) documento.destinoPlanilha = 'servicos';
                    } catch (e) {}
                }

                // Validação do tomador
                validarTomadorFiscal(documento);

                // Conta bancária: SEMPRE do cadastro da contratação
                try {
                    await definirContaBancariaContratacao(documento, servicosSelecionados[i], BEARER_TOKEN);
                } catch(e) {
                    console.warn('[SIGEO Serviços] Erro ao buscar conta bancária da contratação:', e);
                }

                documentosProcessados.push(documento);
                atualizarProgresso(i + 1, linhasSelecionadas.length, documento.status);
                await new Promise(resolve => setTimeout(resolve, 800));
            }

            await simularCliqueCSV();
            setTimeout(() => { exibirModalServicos(); }, 1000);

        } catch (error) {
            console.error('[SIGEO Serviços] Erro:', error);
            mostrarErroSnackbar('Erro: ' + error.message);
        } finally {
            config.processandoLote = false;
        }
    }

    // ─── CONTA BANCÁRIA: ORIGEM POR MÓDULO ──────────────────────────────────
    // Regra vigente: SAÚDE usa o cadastro do FORNECEDOR (primeira conta ativa
    // em /fornecedores/{id}/contasBancarias/jt). TODOS os demais módulos
    // (aluguéis, serviços, manutenção predial e autônomos) usam o cadastro da
    // CONTRATAÇÃO — a conta vinculada ao contrato/PROAD.
    //
    // Se true, quando a contratação não tiver conta bancária o robô cai para a
    // conta ativa do fornecedor em vez de deixar os campos em branco.
    const PERMITIR_FALLBACK_FORNECEDOR = false;

    // Cache por PROAD+documento para não repetir a mesma consulta no lote.
    const cacheContratacoesContaBancaria = new Map();

    async function buscarContaBancariaContratacao(proad, cnpjCpfFornecedor, token) {
        const chaveCache = `${proad || ''}|${cnpjCpfFornecedor || ''}`;
        if (cacheContratacoesContaBancaria.has(chaveCache)) {
            return cacheContratacoesContaBancaria.get(chaveCache);
        }

        let resultado = null;

        try {
            // 1) Filtra por PROAD principal
            let url = `https://api.sigeo.jt.jus.br/sidof-service/contratacoes/jt?pageSize=10&pageIndex=0`;
            if (proad) url += `&processoAdministrativo=${encodeURIComponent(proad)}`;
            const resp = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!resp.ok) throw new Error(resp.status);
            const data = await resp.json();
            for (const cont of (data?.results || [])) {
                if (cont?.contaBancaria) {
                    resultado = { contratacao: cont, contaBancaria: cont.contaBancaria };
                    break;
                }
            }

            // 2) Fallback: filtra por CNPJ/CPF do fornecedor
            if (!resultado && cnpjCpfFornecedor) {
                const url2 = `https://api.sigeo.jt.jus.br/sidof-service/contratacoes/jt?pageSize=10&pageIndex=0&cnpjCpfFornecedor=${cnpjCpfFornecedor}`;
                const resp2 = await fetch(url2, { headers: { 'Authorization': `Bearer ${token}` } });
                if (resp2.ok) {
                    const data2 = await resp2.json();
                    for (const cont of (data2?.results || [])) {
                        if (cont?.contaBancaria) {
                            resultado = { contratacao: cont, contaBancaria: cont.contaBancaria };
                            break;
                        }
                    }
                }
            }
        } catch (e) {
            console.warn('[SIGEO] buscarContaBancariaContratacao erro:', e);
        }

        cacheContratacoesContaBancaria.set(chaveCache, resultado);
        return resultado;
    }

    // Garante documento.contaBancariaContratacao: usa a conta já embutida no
    // registro da listagem e, se não houver, consulta o cadastro de contratações.
    async function definirContaBancariaContratacao(documento, registro, token) {
        let conta = registro?.contratacao?.contaBancaria
            || documento?.contratacao?.contaBancaria
            || null;

        if (!conta) {
            const proad = String(
                registro?.contratacao?.processoAdministrativo
                || documento?.contratacao?.processoAdministrativo
                || ''
            ).replace(/PROAD/gi, '').trim();
            const cnpjCpf = String(
                registro?.fornecedor?.documento
                || documento?.fornecedor?.documento
                || ''
            ).replace(/\D/g, '');

            const achado = await buscarContaBancariaContratacao(proad, cnpjCpf, token);
            conta = achado?.contaBancaria || null;
            if (achado?.contratacao && !documento.contratacao) {
                documento.contratacao = achado.contratacao;
            }
            if (!conta) {
                console.warn(`[SIGEO] Contratação sem conta bancária (PROAD=${proad || '?'}, doc=${cnpjCpf || '?'}).`);
            }
        }

        documento.contaBancariaContratacao = conta;
        documento.origemContaBancaria = 'contratacao';
        return conta;
    }

    // Fonte ÚNICA da conta usada tanto na tela quanto na cópia para a planilha.
    function obterContaBancariaParaSaida(doc) {
        if (doc?.origemContaBancaria === 'fornecedor') {
            return obterPrimeirosDadosBancariosAtivos(doc?.dadosBancarios);
        }

        const conta = doc?.contaBancariaContratacao
            || doc?.dadosBancarios?.contaBancaria
            || doc?.contratacao?.contaBancaria
            || null;

        if (conta) return conta;

        return PERMITIR_FALLBACK_FORNECEDOR
            ? obterPrimeirosDadosBancariosAtivos(doc?.dadosBancarios)
            : null;
    }

    function registroEhNFSe(registro) {
        // Sinal estrutural do próprio SIGEO: quando existe notaFiscalServico.id,
        // o documento é uma NFS-e. A planilha onde uma linha histórica foi encontrada
        // nunca pode transformar uma NFS-e em Mercadoria.
        return !!registro?.notaFiscalServico?.id;
    }

    function inferirDestinoPlanilhaServico(registroSelecionado) {
        // v11.40.27 — regra de precedência por natureza fiscal.
        // NFS-e é serviço por definição do próprio registro do SIGEO e deve permanecer
        // em Serviços, ainda que CNPJ+NF+data também exista/tenha existido na planilha
        // Água/Correios/Energia/Mercadoria/Telefonia.
        if (registroEhNFSe(registroSelecionado)) return 'servicos';

        // Para documentos que NÃO são NFS-e, preserva a regra histórica de destino
        // pela existência inequívoca da chave na planilha correspondente.
        const chave = extrairChaveNFDoRegistro(registroSelecionado);
        if (!chave) return null;
        const k = `${chave.cnpj}|${chave.numeroNF}|${chave.dataEmissao}`;
        const emServicos = (_indicePlanilhaServicos?.get(k) || []).length > 0;
        const emMercadoria = (_indicePlanilhaMercadoria?.get(k) || []).some(r=>r.origemSLDC!=='IPTU');
        if (emServicos && !emMercadoria) return 'servicos';
        if (emMercadoria && !emServicos) return 'mercadoria';
        return null;
    }

    async function processarLinhaServico(linhaInfo, documento, registroSelecionado) {
        const idNFServico = registroSelecionado?.notaFiscalServico?.id;
        const idDocFiscal = registroSelecionado?.id;

        // NFS-e nunca é Mercadoria. Grava isso antes do enriquecimento com PROAD/TRD
        // para que toda a cadeia use a classificação correta.
        documento.ehNFSe = !!idNFServico;
        documento.destinoPlanilha = idNFServico
            ? 'servicos'
            : (documento.destinoPlanilha || inferirDestinoPlanilhaServico(registroSelecionado));

        // Tenta XML via endpoint NFS-e
        if (idNFServico && !documento.xml) {
            const dadosXML = await capturarXMLNotaFiscal(idNFServico, BEARER_TOKEN, documento);
            if (dadosXML) { documento.xml = dadosXML; documento.fontes.push('xml'); }
        }

        // Tenta PDF via endpoint NFS-e
        if (idNFServico && !documento.pdf) {
            const dadosPDF = await capturarPDFNotaFiscal(idNFServico, BEARER_TOKEN);
            if (dadosPDF) { documento.pdf = dadosPDF; documento.pdfTexto = dadosPDF.textoCompleto; documento.fontes.push('pdf'); }
        }

        // Fallback para NFe de mercadoria: usa endpoint genérico de documentos fiscais
        if (!documento.pdf && idDocFiscal) {
            const dadosPDF = await capturarPDFAluguel(idDocFiscal, BEARER_TOKEN);
            if (dadosPDF) { documento.pdf = dadosPDF; documento.pdfTexto = dadosPDF.textoCompleto; documento.fontes.push('pdf-arquivo'); }
            logDebug('[SIGEO Serviços] PDF via /arquivo/jt id=' + idDocFiscal, !!dadosPDF);
        }

        // PROAD: busca o TRD e traz competência e data da última assinatura
        await enriquecerComTRD(documento, registroSelecionado, 'servicos', linhaInfo);
    }

    async function processarLoteManutençãoPredial() {
        if (config.processandoLote) {
            mostrarErroSnackbar('Já existe um processamento em andamento. Aguarde...');
            return;
        }

        config.processandoLote = true;
        documentosProcessados.length = 0;

        try {
            let linhasSelecionadas = manutencoesPredenciaisSelecionadas.map(c => c.linha);

            if (linhasSelecionadas.length === 0) {
                mostrarErroSnackbar('Nenhuma linha selecionada! Marque as checkboxes das notas fiscais que deseja processar.');
                config.processandoLote = false;
                return;
            }

            logDebug(`[SIGEO Script] Iniciando processamento de ${linhasSelecionadas.length} linha(s)...`);
            carregarIndiceCadastroProadGeral('manutencao').catch(() => {});

            exibirModalProgresso(linhasSelecionadas.length);

            for (let i = 0; i < linhasSelecionadas.length; i++) {
                atualizarProgresso(i + 1, linhasSelecionadas.length, 'processando');

                let documento = {};
                let dados_linha = await processarLinha(linhasSelecionadas[i], i, manutencoesPredenciaisSelecionadas[i], 'manutenção-predial');
                documento = {
                    ...manutencoesPredenciaisSelecionadas[i]
                    , ...dados_linha
                }
                documento.linha = linhasSelecionadas[i];
                documento.uuid = crypto.randomUUID();

                // Validação do tomador
                validarTomadorFiscal(documento);

                documentosProcessados.push(documento);

                atualizarProgresso(i + 1, linhasSelecionadas.length, documento.status);

                await new Promise(resolve => setTimeout(resolve, 800));
            }

            logDebug('[SIGEO Script] Buscando CSV para dados adicionais...');
            await simularCliqueCSV();

            setTimeout(() => {
                exibirModalManutençãoPredial();
            }, 1000);

        } catch (error) {
            console.error('[SIGEO Script] Erro no processamento em lote:', error);
            mostrarErroSnackbar('Erro no processamento: ' + error.message);
        } finally {
            config.processandoLote = false;
        }
    }

    // ========== MODAL DE PROGRESSO (ESTILO MATERIAL) ==========
    function exibirModalProgresso(total) {
        const modalExistente = document.getElementById('modal-progresso-sigeo');
        if (modalExistente) modalExistente.remove();

        const modal = document.createElement('div');
        modal.id = 'modal-progresso-sigeo';
        modal.innerHTML = `
            <div class="cdk-overlay-container">
                <div class="cdk-overlay-backdrop cdk-overlay-dark-backdrop cdk-overlay-backdrop-showing" style="opacity: 0.32;"></div>
                <div class="cdk-global-overlay-wrapper" style="justify-content: center; align-items: center;">
                    <div class="cdk-overlay-pane" style="max-width: 80vw; position: static;">
                        <div class="mat-dialog-container" style="
                            box-shadow: 0px 11px 15px -7px rgba(0, 0, 0, 0.2),
                                        0px 24px 38px 3px rgba(0, 0, 0, 0.14),
                                        0px 9px 46px 8px rgba(0, 0, 0, 0.12);
                            border-radius: 4px;
                            background: white;
                            padding: 24px;
                            min-width: 400px;
                        ">
                            <h2 class="mat-dialog-title" style="
                                margin: 0 0 20px 0;
                                font-size: 20px;
                                font-weight: 500;
                                line-height: 32px;
                                font-family: Roboto, sans-serif;
                                letter-spacing: 0.0125em;
                            ">⏳ Processando Documentos</h2>

                            <div class="mat-dialog-content" style="
                                margin: 0 -24px;
                                padding: 0 24px;
                                max-height: 65vh;
                                overflow: auto;
                            ">
                                <div style="margin-bottom: 16px;">
                                    <div style="
                                        font-size: 14px;
                                        color: rgba(0, 0, 0, 0.87);
                                        font-family: Roboto, sans-serif;
                                    ">
                                        <span id="progresso-atual">0</span> de <span id="progresso-total">${total}</span>
                                    </div>
                                    <div style="
                                        background: rgba(0, 0, 0, 0.12);
                                        height: 4px;
                                        border-radius: 4px;
                                        margin-top: 12px;
                                        overflow: hidden;
                                    ">
                                        <div id="barra-progresso" class="mat-progress-bar-fill" style="
                                            background: #3f51b5;
                                            height: 100%;
                                            width: 0%;
                                            transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                                        "></div>
                                    </div>
                                </div>
                                <div id="status-progresso" style="
                                    font-size: 14px;
                                    color: rgba(0, 0, 0, 0.6);
                                    min-height: 20px;
                                    font-family: Roboto, sans-serif;
                                ">
                                    Iniciando...
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }


    async function cliqueDetalhesModal(evento_clique) {
        // Recupere o ID do fornecedor da linha/modal/contexto!
        let botao = evento_clique.target.closest('button');
        const idFornecedor = botao.getAttribute('data-id-fornecedor');
        const uuid = botao.getAttribute('data-uuid');
        const tipoAcao = botao.getAttribute('data-tipo-acao');

        if (!idFornecedor) {
            console.error(`Não foi possível obter o id do fornecedor do botão.`, botao);
        }

        mostrarVisualizacaoDetalhes(tipoAcao, uuid, idFornecedor);
    }

    async function mostrarVisualizacaoDetalhes(tipo, uuid, idFornecedor) {
        if (!documentosProcessados) {
            logDebug(`Função executada sem documentos processados.`);
            return;
        }
        const doc = documentosProcessados.find(doc => doc.uuid == uuid);

        if (!doc) {
            console.warn(`Não foi localizado documento com uuid=${uuid}. Lista de todos documentos processados:`, documentosProcessados);
        }

        const trVisualizacao = document.getElementById(`visualizacao-inline-${uuid}`);
        const tdConteudo = document.getElementById(`conteudo-visualizacao-${uuid}`);

        if (!trVisualizacao || !tdConteudo) {
            console.warn(`Não foi localizado área de visualização com uuid=${uuid}. Lista de todos documentos processados:`, documentosProcessados);
        }


        let conteudo = `<div style="position:relative;margin-bottom:12px;">
                            <button type="button" class="btn-fechar-inline" style="position: absolute; right:0; top:0; background:#f44336; color:#fff; border:none; padding:4px 10px; cursor:pointer; border-radius:4px;">
                                Fechar
                            </button>
                        </div>
                        <div style="clear:both;" id="detalhes-${uuid}"></div>`;;

        if (tipo == 'contas-bancarias') {

            let registrosContasBancarias = `
                                            <tr class="mat-row cdk-row">
                                                <td colspan="6" style="padding: 5px 1px;max-width:1px;width:100%">Carregando contas bancárias...</td>
                                            </tr>
                `;
            let formatacaoConteudo = `
                    <table class="mat-table cdk-table mat-elevation-z8" style="margin-top:10px; width: 100%; border-collapse: collapse;" id="contas-bancarias-${idFornecedor}">
                        <thead>
                            <tr class="mat-header-row cdk-header-row">
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-documento mat-column-fornecedor-documento">Banco</th>
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-especialidade mat-column-fornecedor-especialidade">Agência</th>
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-valor-bruto-nf mat-column-fornecedor-valor-bruto-nf">Conta</th>
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-num-nf mat-column-fornecedor-num-nf">Tipo</th>
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-data-emissao mat-column-fornecedor-data-emissao">Ativa</th>
                                <th class="mat-header-cell cdk-header-cell cdk-column-fornecedor-data-ateste mat-column-fornecedor-data-ateste">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="linhas-contas-bancarias-${doc.uuid}">
                            ${registrosContasBancarias}
                        </tbody>
                    </table>
                `;
            // Adiciona DOM formatado dentro da td
            trVisualizacao.style.display = '';
            tdConteudo.innerHTML = conteudo;
            let containerDetalhes = tdConteudo.querySelector(`#detalhes-${uuid}`);
            containerDetalhes.innerHTML = formatacaoConteudo;

            // Evento fechar botão
            tdConteudo.querySelector(".btn-fechar-inline").onclick = () => {
                trVisualizacao.style.display = 'none';
                tdConteudo.innerHTML = '';
            };


            try {
                const dados = doc.dadosBancarios;
                const tbody = document.querySelector(`#linhas-contas-bancarias-${doc.uuid}`);
                tbody.innerHTML = '';


                function toPascalCase(str) {
                    return str
                        .toLowerCase()
                        .replace(/(?:^|\s|_|\-)(\w)/g, (_, c) => c ? c.toUpperCase() : '');
                }

                function cliqueBotaoCopiar(banco, agencia, conta) {
                    // Monta a string com tabulação entre os valores
                    let banco_formatado = (banco || '').replace(/\D/g, '').padStart(3, '0');

                    const textoParaCopiar = [banco_formatado, agencia, conta].join('\t');

                    copiarClipboard(textoParaCopiar);
                    mostrarSnackbar(`Dados bancários copiados para a área de transferência.`)
                }

                dados.forEach((item, indice) => {

                    let banco = `${item.agencia.banco.id} - ${item.agencia.banco.sigla}`
                    let codigoBanco = `${item.agencia.banco.id} `
                    let agencia = `${item.agencia.codigo.toString().length < 4 ? item.agencia.codigo.toString().padStart(4, '0') : item.agencia.codigo.toString()}`;
                    let digitoVerificador = (item.digitoVerificador != null && item.digitoVerificador !== '') ? `-${item.digitoVerificador}` : '';
                    let conta = `${item.numero}${digitoVerificador}`;
                    let tipo = `${toPascalCase(item.tipo)}`;
                    let ativa = `${item.ativa ? "Sim" : "Não"}`;
                    let htmlBotaoCopiar = `
                                <button id="botao-copiar-conta-bancaria-${doc.uuid}-${indice}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-uuid="${doc.uuid}" title="Copiar dados bancários para área de tranferência">
                                    <span class="mat-button-wrapper">
                                        <mat-icon _ngcontent-qdc-c259="" role="img" class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true" data-mat-icon-type="font">content_copy</mat-icon>
                                    </span>
                                </button>`;


                    tbody.innerHTML += `<tr class="mat-row cdk-row">
                                                    <td class="mat-cell cdk-cell" title="${banco}">${codigoBanco}</td>
                                                    <td class="mat-cell cdk-cell">${agencia}</td>
                                                    <td class="mat-cell cdk-cell">${conta}</td>
                                                    <td class="mat-cell cdk-cell">${tipo}</td>
                                                    <td class="mat-cell cdk-cell">${ativa}</td>
                                                    <td class="mat-cell cdk-cell">${htmlBotaoCopiar}</td>
                                                </tr>`;

                    let botaoCopiar = tbody.querySelector(`#botao-copiar-conta-bancaria-${doc.uuid}-${indice}`);
                    botaoCopiar.addEventListener('click', () => cliqueBotaoCopiar(`${item.agencia.banco.id}`, agencia, conta));
                });
            } catch (e) {
                console.error(`Erro ao buscar os dados bancários do uuid=${uuid}`, e);
                mostrarErroSnackbar(`Falha ao capturar dados bancários`);
            }

        }

        if (tipo == 'natureza-rendimentos') {

            const dados = doc.naturezasRendimento;
            let mensagemInicial = 'Carregando naturezas de rendimento...';

            if (!dados || dados.length == 0) {
                mensagemInicial = 'Não há naturezas de rendimento vinculadas a este documento fiscal.';
            }
            let registrosNaturezaRendimento = `
                                            <tr class="mat-row cdk-row">
                                                <td colspan="3" style="padding: 5px 1px;max-width:1px;width:100%">${mensagemInicial}</td>
                                            </tr>
                `;
            let formatacaoConteudo = `
                    <table class="mat-table cdk-table mat-elevation-z8" style="margin-top:10px; width: 100%; border-collapse: collapse;" id="natureza-rendimento-${idFornecedor}">
                        <thead>
                            <tr class="mat-header-row cdk-header-row">
                                <th class="mat-header-cell cdk-header-cell">Natureza de Rendimento</th>
                                <th class="mat-header-cell cdk-header-cell">Valor Bruto do Rendimento</th>
                                <th class="mat-header-cell cdk-header-cell">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="linhas-contas-bancarias-${doc.uuid}">
                            ${registrosNaturezaRendimento}
                        </tbody>
                    </table>
                `;
            // Adiciona DOM formatado dentro da td
            trVisualizacao.style.display = '';
            tdConteudo.innerHTML = conteudo;
            let containerDetalhes = tdConteudo.querySelector(`#detalhes-${uuid}`);
            containerDetalhes.innerHTML = formatacaoConteudo;

            // Evento fechar botão
            tdConteudo.querySelector(".btn-fechar-inline").onclick = () => {
                trVisualizacao.style.display = 'none';
                tdConteudo.innerHTML = '';
            };


            try {
                const tbody = document.querySelector(`#linhas-contas-bancarias-${doc.uuid}`);
                tbody.innerHTML = '';

                function cliqueBotaoCopiar(naturezaRendimento, valor) {
                    const textoParaCopiar = [naturezaRendimento, valor].join('\t');

                    copiarClipboard(textoParaCopiar);
                    mostrarSnackbar(`Dados bancários copiados para a área de transferência.`)
                }

                dados.forEach((item, indice) => {

                    let valor = `R$ ${Formatacao.formatarValorBrasileiro(item.baseCalculo)}`;
                    let descricao = `${item.naturezaRendimento.id} - ${item.naturezaRendimento.descricao}`;
                    let htmlBotaoCopiar = `
                                <button id="botao-copiar-natureza-rendimento-${doc.uuid}-${indice}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-uuid="${doc.uuid}" title="Copiar natureza de rendimento para área de tranferência">
                                    <span class="mat-button-wrapper">
                                        <mat-icon _ngcontent-qdc-c259="" role="img" class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true" data-mat-icon-type="font">content_copy</mat-icon>
                                    </span>
                                </button>`;


                    tbody.innerHTML += `<tr class="mat-row cdk-row">
                                                    <td class="mat-cell cdk-cell">${descricao}</td>
                                                    <td class="mat-cell cdk-cell">${valor}</td>
                                                    <td class="mat-cell cdk-cell">${htmlBotaoCopiar}</td>
                                                </tr>`;

                    let botaoCopiar = tbody.querySelector(`#botao-copiar-natureza-rendimento-${doc.uuid}-${indice}`);
                    botaoCopiar.addEventListener('click', () => cliqueBotaoCopiar(item.naturezaRendimento.id, Formatacao.formatarValorBrasileiro(item.baseCalculo)));
                });
            } catch (e) {
                console.error(e);
                detalhesDiv.querySelector('#contas_body').innerHTML =
                    `<tr class="mat-row cdk-row"><td colspan="3">Falha ao carregar naturezas de rendimento</td></tr>`;
            }

        }

    }

    function tratarBotaoContasBancarias(uuid) {

        const botaoContasBancarias = document.getElementById(`botao-contas-bancarias-${uuid}`);
        if (botaoContasBancarias) {
            botaoContasBancarias.addEventListener('click', cliqueDetalhesModal);
        }
        else {
            console.warn(`Botão de contas bancárias não encontrado para uuid=${uuid}`);
        }
    }

    function tratarBotaoNaturezaRendimentos(uuid) {
        const botao = document.getElementById(`botao-natureza-rendimentos-${uuid}`);
        // O botão é opcional: quando não há natureza de rendimento, não há evento a registrar.
        if (botao) botao.addEventListener('click', cliqueDetalhesModal);
    }

    // ========== MODAL FINAL (ATUALIZADO - SEM COLUNA ORDEM) ==========
    function exibirModalCredenciadosSaudePJ() {

        const modalProgresso = document.getElementById('modal-progresso-sigeo');
        if (modalProgresso) modalProgresso.remove();

        const previewTudo = gerarLinhasPreviewPorGrupo(documentosProcessados);

        const total = documentosProcessados.length;

        const modal = document.createElement('div');

        const montarTabelaLocalidade = (totalLocalidade, previewLocalidade) => {

            if (totalLocalidade == 0) {
                return `
                        <mat-card style="display: flex; align-items: center; gap: 8px; margin:0; align-items:flex-end;">
                            ℹ️ Não foram selecionados documentos fiscais."}.
                        </mat-card>
                `;
            }

            return `
                    <section style="margin-bottom: 30px;">
                        <h3>${totalLocalidade} documento${totalLocalidade > 1 ? "s" : ""}</h3>
                        <button id="copiar-tudo" mat-raised-button="" color="accent" class="mat-focus-indicator mat-raised-button mat-button-base mat-accent ng-star-inserted" style="">📋 Copiar para planilha — 1 colagem</button>
                        <div style="margin-top:7px;font-size:12px;color:#555;">Cole uma única vez a partir de “CNPJ”. O bloco é contínuo e contém somente campos do robô. Em Saúde, Viviane Renata entra como conferente somente para valores a partir de R$ 5.000,00; abaixo disso o campo fica vazio. Competência sai como AAAA-MM e Data TRD sem horário; hora e DOC ficam somente na conferência visual.</div>

                        <table class="mat-table cdk-table mat-elevation-z8" style="margin-top:10px; width: 100%; border-collapse: collapse;">
                            <thead>
                                <tr class="mat-header-row cdk-header-row">
                                <th class="mat-header-cell cdk-header-cell" style="position:sticky;left:0;z-index:4;background:white;min-width:112px;">Status</th>
                                <th class="mat-header-cell cdk-header-cell">CNPJ</th>
                                <th class="mat-header-cell cdk-header-cell">Tomador</th>
                                <th class="mat-header-cell cdk-header-cell">Banco</th>
                                <th class="mat-header-cell cdk-header-cell">Agência</th>
                                <th class="mat-header-cell cdk-header-cell">Conta</th>
                                <th class="mat-header-cell cdk-header-cell">Valor Bruto NF</th>
                                <th class="mat-header-cell cdk-header-cell">Nº Nota Fiscal</th>
                                <th class="mat-header-cell cdk-header-cell">Data Emissão NF</th>
                                <th class="mat-header-cell cdk-header-cell">Especialidade</th>
                                <th class="mat-header-cell cdk-header-cell">Natureza de Rendimento</th>
                                <th class="mat-header-cell cdk-header-cell">Município incidência ISS</th>
                                <th class="mat-header-cell cdk-header-cell">Alíquota ISS</th>
                                <th class="mat-header-cell cdk-header-cell">Data Ateste</th>
                                <th class="mat-header-cell cdk-header-cell">Valor 1º Grau</th>
                                <th class="mat-header-cell cdk-header-cell">Valor 2º Grau</th>
                                <th class="mat-header-cell cdk-header-cell">Solicitação de Providência</th>
                                <th class="mat-header-cell cdk-header-cell">Competência TRD</th>
                                <th class="mat-header-cell cdk-header-cell">Última assinatura TRD</th>
                                <th class="mat-header-cell cdk-header-cell">TRD (documento)</th>
                                <th class="mat-header-cell cdk-header-cell">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${previewLocalidade}
                            </tbody>
                        </table>
                    </section>`;
        };

        modal.id = 'modal-final-sigeo';
        modal.innerHTML = `
            <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: white; border-radius: 8px; width: 100%; max-width: 99vw; max-height: 95vh; overflow-y: auto; padding: 20px; font-family: Arial, sans-serif;">
                    <header style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 20px;">
                        <h2>🩺 Documentos processados dos credenciados de saúde PJ</h2>
                        <button id="fechar-modal-final" style="font-size: 20px; background: none; border: none; cursor: pointer;">✕</button>
                    </header>
                    ${montarTabelaLocalidade(total, previewTudo)}
                    <div id="visualizacao-xml" style="display:none; margin:24px 0; border:1px solid #ddd; padding:12px; background:#f3f3f3; max-height:300px; overflow:auto; font-family:monospace; font-size:13px;"></div>
                    <div id="visualizacao-pdf" style="display:none; margin:24px 0; border:1px solid #ddd; padding:12px; background:#fdf7ee; max-height:400px; overflow:auto;"></div>
                    <mat-dialog-actions class="mat-dialog-actions">
                        <button id="botao-fechar-modal" class="mat-focus-indicator mat-raised-button mat-button-base" type="button"><span class="mat-button-wrapper">Fechar</span><span matripple="" class="mat-ripple mat-button-ripple"></span><span class="mat-button-focus-overlay"></span>
                        </button>
                    </mat-dialog-actions>
                </div>
            </div>
                `;

        document.body.appendChild(modal);

        document.getElementById('fechar-modal-final').onclick = () => modal.remove();
        document.getElementById("botao-fechar-modal").onclick = () => modal.remove();

        // Funções para copiar texto no clipboard
        let tratarCliqueCopiar = (id_botao, dados_copia) => {
            let botao = document.getElementById(id_botao);

            if (botao) {
                botao.onclick = () => copiarClipboard(dados_copia);
            }
        }


        ligarBotaoColagemPlanilha('copiar-tudo', documentosProcessados, 'saude');

        documentosProcessados.forEach((doc, idx) => {
            const btnXml = document.getElementById(`botao-xml-${doc.uuid}`);
            if (btnXml) {
                btnXml.addEventListener('click', () => mostrarVisualizacaoDoc('xml', doc.uuid));
            }
            const btnPdf = document.getElementById(`botao-pdf-${doc.uuid}`);
            if (btnPdf) {
                btnPdf.addEventListener('click', () => mostrarVisualizacaoDoc('pdf', doc.uuid));
            }
            tratarBotaoContasBancarias(doc.uuid);
            tratarBotaoNaturezaRendimentos(doc.uuid);
        });
    }

    function obterPrimeiraNaturezaRendimento(registro) {
        let naturezasRendimento = registro?.naturezasRendimento;

        if (naturezasRendimento) {
            if (Array.isArray(naturezasRendimento) && naturezasRendimento.length > 0) return naturezasRendimento[0];
            if (typeof naturezasRendimento === 'object') {
                const valores = Object.values(naturezasRendimento);
                if (valores.length > 0) return valores[0];
            }
        }

        return null;
    }


    function obterCodigoNaturezaRendimento(registro) {
        let item = obterPrimeiraNaturezaRendimento(registro);

        if (item) {
            return item.naturezaRendimento.id;
        }
        else {
            logDebug(`Recebido natureza de rendimento que não é um array para recuperar a descrição da natureza de rendimento.`, registro);
        }

        return '';
    }

    function obterNaturezaRendimento(registro) {
        let item = obterPrimeiraNaturezaRendimento(registro);

        if (item) {
            let descricao = `${item.naturezaRendimento.id} - ${item.naturezaRendimento.descricao}`;
            return descricao;
        }
        else {
            logDebug(`Recebido natureza de rendimento que não é um array para recuperar a descrição da natureza de rendimento.`, registro);
        }

        return '';
    }

    function obterValorBrutoNaturezaRendimento(registro) {
        let naturezaRendimento = obterPrimeiraNaturezaRendimento(registro);

        if (naturezaRendimento) {
            let valor = `R$ ${Formatacao.formatarValorBrasileiro(naturezaRendimento.baseCalculo)}`;
            return valor;
        }
        else {
            logDebug(`Recebido natureza de rendimento que não é um array para recuperar a o valor bruto da natureza de rendimento.`, registro);
        }

        return '';
    }

    function obterPrimeirosDadosBancariosAtivos(dados_bancarios) {
        if (dados_bancarios && Array.isArray(dados_bancarios)) {
            // Retorna o primeiro banco na situação ativa
            for (let i = 0; i < dados_bancarios.length; i++) {
                let registro = dados_bancarios[i];

                if (registro.ativa) {
                    return registro;
                }
            }
        }
        return null;
    }

    function exibirModalAlugueis() {

        const modalProgresso = document.getElementById('modal-progresso-sigeo');
        if (modalProgresso) modalProgresso.remove();
        const copiaTudo = gerarLinhasCopiaPorColunas(documentosProcessados, ['numPROAD', 'numCNPJCPF', 'setor', 'numContrato', 'banco', 'agencia', 'conta', 'valorDocumento', 'numDocumento', 'dataEmissao', 'naturezaRendimentoPJ', 'dataVencimento', 'periodo', 'dataAteste', 'valorPrimeiroGrau', 'valorSegundoGrau']);
        const total = documentosProcessados.length;

        const modal = document.createElement('div');

        const montarTabela = (totalLocalidade) => {

            if (totalLocalidade == 0) {
                return `
                        <mat-card style="display: flex; align-items: center; gap: 8px; margin:0; align-items:flex-end;">
                            ℹ️ Não foram selecionados documentos fiscais de aluguéis."}.
                        </mat-card>
                `;
            }

            let cabecalho = `
                    <section style="margin-bottom: 30px;">
                        <h3>${totalLocalidade} documento${totalLocalidade > 1 ? "s" : ""}</h3>
                        <button id="copiar-tudo" mat-raised-button="" color="accent" class="mat-focus-indicator mat-raised-button mat-button-base mat-accent ng-star-inserted" style="">📋 Copiar todas as colunas 🤖</button>
                        <table class="mat-table cdk-table mat-elevation-z8" style="margin-top:10px; width: 100%; border-collapse: collapse;">
                            <thead>
                                <tr class="mat-header-row cdk-header-row">
                                    <th class="mat-header-cell cdk-header-cell">PROAD principal</th>
                                    <th class="mat-header-cell cdk-header-cell">Nº CNPJ/CPF</th>
                                    <th class="mat-header-cell cdk-header-cell">Setor</th>
                                    <th class="mat-header-cell cdk-header-cell">Contrato</th>
                                    <th class="mat-header-cell cdk-header-cell">Banco</th>
                                    <th class="mat-header-cell cdk-header-cell">Agência</th>
                                    <th class="mat-header-cell cdk-header-cell">Conta</th>
                                    <th class="mat-header-cell cdk-header-cell">Valor do documento</th>
                                    <th class="mat-header-cell cdk-header-cell">Nº documento</th>
                                    <th class="mat-header-cell cdk-header-cell">Data Emissão</th>
                                    <th class="mat-header-cell cdk-header-cell">Natureza de rendimento</th>
                                    <th class="mat-header-cell cdk-header-cell">Data vencimento</th>
                                    <th class="mat-header-cell cdk-header-cell">Período</th>
                                    <th class="mat-header-cell cdk-header-cell">Data Ateste</th>
                                    <th class="mat-header-cell cdk-header-cell">Valor 1º Grau</th>
                                    <th class="mat-header-cell cdk-header-cell">Valor 2º Grau</th>
                                    <th class="mat-header-cell cdk-header-cell">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                            `;

            let linhas = documentosProcessados.map(doc => {
                let botaoXML = '';

                let botaoPDF = '';

                if (doc.xml) {
                    botaoXML = htmlBotaoXML(doc.uuid);
                }

                if (doc.pdf) {
                    botaoPDF = htmlBotaoPDF(doc.uuid);
                }

                let itemBanco = obterContaBancariaParaSaida(doc);

                const numPROAD = (doc?.contratacao.processoAdministrativo || '').replace('PROAD', '').trim();
                const numCNPJCPF = doc?.fornecedor.tipoPessoa == 'FISICA' ? Formatacao.formatarCPFComPontuacao(doc.fornecedor.documento) : Formatacao.formatarCNPJComPontuacao(doc?.fornecedor?.documento);
                const setor = doc?.contratacao?.setor?.sigla || '';

                const numContrato = doc?.contratacao?.codigoContrato || '';
                const valorDocumento = Formatacao.formatarValorBrasileiro(doc.valor || '0');
                const valorPrimeiroGrau = Formatacao.formatarValorBrasileiro(doc?.ateste?.valorPrimeiroGrau || '0.00');
                const valorSegundoGrau = Formatacao.formatarValorBrasileiro(doc?.ateste?.valorSegundoGrau || '0.00');
                const numDocumento = doc.numero || '';
                const dataEmissao = Formatacao.formatarDataBrasileira(doc.dataEmissao || '');
                const dataAteste = Formatacao.formatarDataBrasileira(doc.dataAteste || '');
                const dataVencimento = Formatacao.formatarDataBrasileira(doc?.documentoAluguel?.dataVencimento || '');
                const periodo = `${Formatacao.formatarDataBrasileira(doc.periodoInicial)} a ${Formatacao.formatarDataBrasileira(doc.periodoFinal)}`
                let banco = '';
                let codigoBanco = '';
                let agencia = '';
                let conta = '';

                if (itemBanco) {
                    banco = `${itemBanco.agencia.banco.id} - ${itemBanco.agencia.banco.sigla}`
                    codigoBanco = `${itemBanco.agencia.banco.id}`;
                    agencia = `${itemBanco.agencia.codigo.toString().length < 4 ? itemBanco.agencia.codigo.toString().padStart(4, '0') : itemBanco.agencia.codigo.toString()}`;
                    let digitoVerificador = (itemBanco.digitoVerificador != null && itemBanco.digitoVerificador !== '') ? `-${itemBanco.digitoVerificador}` : '';
                    conta = `${itemBanco.numero}${digitoVerificador}`;
                }

                const ehPessoaJuridica = (doc?.fornecedor?.documento || '').replace(/[^0-9]/g, '').length === 14;
                const naturezaRendimento = ehPessoaJuridica ? obterNaturezaRendimento(doc) : '';
                let botaoNaturezaRendimentos = naturezaRendimento ? htmlBotaoNaturezaRendimentos(doc.uuid, doc.fornecedor.id) : '';
                const codigoNaturezaRendimento = ehPessoaJuridica ? obterCodigoNaturezaRendimento(doc) : '';


                // Bloco visualização inline oculto (td's com colspan total)
                const blocoVisualizacao = `
                                            <tr  class="mat-row cdk-row" id="visualizacao-inline-${doc.uuid}" style="display:none;">
                                                <td colspan="11" style="padding: 5px 1px;max-width:1px;width:100%" id="conteudo-visualizacao-${doc.uuid}"></td>
                                            </tr>
                                        `;

                const dadosSIGEO = {
                    cpfCNPJ: doc?.fornecedor.tipoPessoa == 'FISICA' ? Formatacao.formatarCPFComPontuacao(doc?.fornecedor.documento)
                        : Formatacao.formatarCNPJComPontuacao(doc?.fornecedor.documento),
                    valor: doc.valor,
                    numero: doc.numero,
                    dataEmissao: Formatacao.formatarDataBrasileira(doc.dataEmissao)
                }

                const dadosPDF = {
                    cpfCNPJ: doc?.pdf?.cpfCnpj,
                    valor: doc?.pdf?.valor,
                    numero: doc?.pdf?.numero,
                    dataEmissao: Formatacao.formatarDataBrasileira(doc?.pdf?.dataEmissao)
                }

                let { icone: iconeCpfCnpj, validacao: validacaoCpfCNPJ } = gerarIconeComValidacao('CNPJ', 'cpfCNPJ', dadosSIGEO, dadosPDF);
                let { icone: iconeValor, validacao: validacaoValor } = gerarIconeComValidacao('Valor', 'valor', dadosSIGEO, dadosPDF);
                let { icone: iconeNumero, validacao: validacaoNumero } = gerarIconeComValidacao('Número', 'numero', dadosSIGEO, dadosPDF);
                let { icone: iconDataEmissao, validacao: validacaoDataEmissao } = gerarIconeComValidacao('Data Emissão', 'dataEmissao', dadosSIGEO, dadosPDF);


                const tomadorIconeMan = '';

                let material = `
                    <tr class="mat-row cdk-row" style="height:44px;">
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;white-space:nowrap;">${numPROAD}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;white-space:nowrap;background-color:${validacaoCpfCNPJ.corStatus}">${numCNPJCPF}${iconeCpfCnpj}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;white-space:nowrap;">${setor}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;white-space:nowrap;">${numContrato}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;" title="${banco}">${codigoBanco}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;">${agencia}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;">${conta}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;background-color:${validacaoValor.corStatus}">${valorDocumento}${iconeValor}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;background-color:${validacaoNumero.corStatus}">${numDocumento}${iconeNumero}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;background-color:${validacaoDataEmissao.corStatus}">${dataEmissao}${iconDataEmissao}</td>
                        <td class="mat-cell cdk-cell" style="padding:6px 14px !important;" title="${naturezaRendimento}">${codigoNaturezaRendimento}</td>
                        <td class="mat-cell cdk-cell">${dataVencimento}</td>
                        <td class="mat-cell cdk-cell">${periodo}</td>
                        <td class="mat-cell cdk-cell">${dataAteste}</td>
                        <td class="mat-cell cdk-cell">${valorPrimeiroGrau}</td>
                        <td class="mat-cell cdk-cell">${valorSegundoGrau}</td>
                        <td class="mat-cell cdk-cell">
                            ${botaoPDF}${botaoXML}${botaoNaturezaRendimentos}
                        </td>
                    </tr>
                    ${blocoVisualizacao}
                    `;

                return material;

            });


            let rodape = `
                            </tbody>
                        </table>
                    </section>`;

            return `${cabecalho}${linhas.join('')}${rodape}`

        };

        modal.id = 'modal-alugueis-sigeo';
        modal.innerHTML = `
            <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: white; border-radius: 8px; width: 95%; max-width: 95vw; max-height: 95vh; overflow-y: auto; padding: 20px; font-family: Arial, sans-serif;">
                    <header style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 20px;">
                        <h2>🏢 Documentos processados de locação de imóveis</h2>
                        <button id="fechar-modal-final" style="font-size: 20px; background: none; border: none; cursor: pointer;">✕</button>
                    </header>
                    ${montarTabela(total)}
                    <div id="visualizacao-xml" style="display:none; margin:24px 0; border:1px solid #ddd; padding:12px; background:#f3f3f3; max-height:300px; overflow:auto; font-family:monospace; font-size:13px;"></div>
                    <div id="visualizacao-pdf" style="display:none; margin:24px 0; border:1px solid #ddd; padding:12px; background:#fdf7ee; max-height:400px; overflow:auto;"></div>
                    <mat-dialog-actions class="mat-dialog-actions">
                        <button id="botao-fechar-modal-credenciados-saude-pj-inferior" class="mat-focus-indicator mat-raised-button mat-button-base" type="button"><span class="mat-button-wrapper">Fechar</span><span matripple="" class="mat-ripple mat-button-ripple"></span><span class="mat-button-focus-overlay"></span>
                        </button>
                    </mat-dialog-actions>
                </div>
            </div>
                `;

        document.body.appendChild(modal);

        document.getElementById('fechar-modal-final').onclick = () => modal.remove();
        document.getElementById("botao-fechar-modal-credenciados-saude-pj-inferior").onclick = () => modal.remove();

        // Funções para copiar texto no clipboard
        let tratarCliqueCopiar = (id_botao, dados_copia) => {
            let botao = document.getElementById(id_botao);

            if (botao) {
                botao.onclick = () => copiarClipboard(dados_copia);
            }
        }


        tratarCliqueCopiar('copiar-tudo', copiaTudo);


        documentosProcessados.forEach((doc) => {
            const btnXml = document.getElementById(`botao-xml-${doc.uuid}`);
            if (btnXml) {
                btnXml.addEventListener('click', () => mostrarVisualizacaoDoc('xml', doc.uuid));
            }
            const btnPdf = document.getElementById(`botao-pdf-${doc.uuid}`);
            if (btnPdf) {
                btnPdf.addEventListener('click', () => mostrarVisualizacaoDoc('pdf', doc.uuid));
            }

            tratarBotaoContasBancarias(doc.uuid);
            tratarBotaoNaturezaRendimentos(doc.uuid);
        });
    }

    function _icTomador(doc) {
        if (doc.tomadorCnpj === null) return '<span title="Tomador não identificado na NF" style="color:gray;font-size:1.2em;">❓</span>';
        if (doc.tomadorOk) return '<span title="Tomador OK: ' + (doc.tomadorNome || '') + ' (' + (doc.tomadorFonte || '') + ')" style="color:green;font-size:1.2em;">✅</span>';
        return '<span title="Tomador divergente: ' + (doc.tomadorCnpj || '') + ' - ' + (doc.tomadorNome || '') + ' (' + (doc.tomadorFonte || '') + ')" style="color:red;font-size:1.2em;">⚠️</span>';
    }

    // ==========================================================================
    // SAÍDA PADRONIZADA — MANUTENÇÃO PREDIAL, SERVIÇOS E UNIMED (v11.10.0)
    // --------------------------------------------------------------------------
    // Regras acordadas:
    //  • Dados da nota fiscal SEMPRE priorizando o XML. Em Serviços, sem XML,
    //    cai para o que o SIGEO informar. Em Manutenção, as colunas de retenção
    //    da NF só são preenchidas quando há XML (é a fonte oficial).
    //  • Conta bancária SEMPRE do cadastro da contratação (obterContaBancariaParaSaida).
    //  • "Retenções Federais na NF" = IRRF + Contribuições Sociais Retidas.
    //  • "ISSQN na NF" = sempre o valor RETIDO.
    //  • Manutenção: se a "Retenção total INSS SIGEO" divergir do INSS do XML,
    //    a célula vai com o texto SIGEO em VERMELHO (inclusive na colagem).
    //  • Unimed: layout idêntico ao de hoje + colunas CONTRATO e Descrição.
    // ==========================================================================

    // Raiz do CNPJ da Unimed BH (16.513.178/0001-76) — tolera filiais.
    const CNPJ_RAIZ_UNIMED = '16513178';

    // Contratos da Unimed × descrição padrão da planilha (aba "0- Dados de Apoio").
    // Basta editar aqui quando os contratos mudarem de exercício.
    const CONTRATOS_UNIMED = {
        '339755': {
            mensalidade:    '1 - Plano Estadual Titular/Cônjuge - mensalidade',
            coparticipacao: '2 - Plano Estadual Titular/Cônjuge - coparticipação'
        },
        '339757': {
            mensalidade:    '3 - Plano Estadual Beneficiário Especial - mensalidade',
            coparticipacao: '4 - Plano Estadual Beneficiário Especial - coparticipação'
        },
        '339760': {
            mensalidade:    '5 - Plano Nacional Titular/Cônjuge - mensalidade',
            coparticipacao: '6 - Plano Nacional Titular/Cônjuge - coparticipação'
        },
        '339763': {
            mensalidade:    '7 - Plano Nacional Beneficiário Especial - mensalidade',
            coparticipacao: '8 - Plano Nacional Beneficiário Especial - coparticipação'
        }
    };

    const COLUNAS_MANUTENCAO = [
        'Proad Principal', 'Tomador Ok?', 'Nº Nota Fiscal', 'Valor Bruto NF', 'Data Emissão NF',
        'Data do Ateste', 'Base Cálculo INSS SIGEO', 'Retenção total INSS SIGEO',
        'Código Natureza de rendimento', 'Material', 'Retenções Federais na NF',
        'INSS na NF', 'ISSQN na NF', 'Banco', 'Agência', 'Conta',
        'Localidade da prestação', 'Instância Centro de Custos', '% Centro de custos',
        'Solicitação de Providência', 'Competência TRD', 'Última assinatura TRD', 'TRD (documento)'
    ];

    const COLUNAS_SERVICOS = [
        'Proad Principal', 'Tomador Ok?', 'Nº Nota Fiscal / Fatura', 'Valor Bruto DF',
        'Data Emissão DF', 'Data do Ateste', 'Natureza de Rendimento DARF',
        'Retenções Federais na NF', 'INSS na NF', 'ISSQN na NF', 'Banco', 'Agência', 'C/CORRENTE',
        'Instância Centro de Custos', '% Centro de custos',
        'Solicitação de Providência', 'Competência TRD', 'Última assinatura TRD', 'TRD (documento)'
    ];

    const COLUNAS_UNIMED = [
        'PROAD Principal', 'Nº CNPJ', 'Tomador Ok?', 'Nº Documento', 'Valor Documento',
        'Data Emissão Documento', 'Data de Ateste', 'Natureza de Rendimento DARF',
        'Banco', 'Agência', 'C/CORRENTE', 'CONTRATO', 'Descrição',
        'Valor IR e Contribuição', 'Base de cálculo ISSQN', 'ISSQN retido',
        'Valor centro de custos 1ª instância', 'Valor centro de custos 2ª instância'
    ];

    // ─── Utilitários numéricos e de escape ──────────────────────────────────
    function numeroDeTexto(valor) {
        if (valor === null || valor === undefined || valor === '') return null;
        if (typeof valor === 'number') return Number.isFinite(valor) ? valor : null;
        let s = String(valor).trim().replace(/R\$/gi, '').replace(/\s/g, '');
        if (!s) return null;
        if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return Number.isFinite(n) ? n : null;
    }

    function arredondar2(n) {
        return Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;
    }

    function formatarValorOuVazio(valor) {
        const n = numeroDeTexto(valor);
        return n === null ? '' : Formatacao.formatarValorBrasileiro(n);
    }

    function escaparHtml(texto) {
        return String(texto === null || texto === undefined ? '' : texto)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function escaparAtributo(texto) {
        return escaparHtml(texto).replace(/"/g, '&quot;');
    }

    /**
     * Célula da saída. `texto` é o que vai para a planilha; `html` (opcional) é o
     * que aparece na tela; `vermelho` pinta na tela E na colagem.
     */
    function _cel(texto, opcoes = {}) {
        return {
            texto: (texto === null || texto === undefined) ? '' : String(texto),
            html: opcoes.html || null,
            vermelho: !!opcoes.vermelho,
            titulo: opcoes.titulo || '',
            fundo: opcoes.fundo || ''
        };
    }

    // ─── Status visual da conferência (somente tela; nunca entra na colagem) ──
    function _montarStatusConferencia(divergencias = [], avisos = []) {
        const unicos = lista => [...new Set((lista || []).filter(Boolean).map(v => String(v).trim()).filter(Boolean))];
        const divs = unicos(divergencias);
        const warns = unicos(avisos);

        if (divs.length) {
            return {
                nivel: 'erro',
                rotulo: divs.length === 1 ? 'DIVERGÊNCIA' : `DIVERGÊNCIA · ${divs.length}`,
                titulo: ['Divergências encontradas:', ...divs.map(v => `• ${v}`), ...(warns.length ? ['Alertas adicionais:', ...warns.map(v => `• ${v}`)] : [])].join('\n')
            };
        }
        if (warns.length) {
            return {
                nivel: 'alerta',
                rotulo: warns.length === 1 ? 'REVISAR' : `REVISAR · ${warns.length}`,
                titulo: ['Pontos para revisão:', ...warns.map(v => `• ${v}`)].join('\n')
            };
        }
        return { nivel: 'ok', rotulo: 'OK', titulo: 'Conferência automática sem divergências ou alertas nos campos validados.' };
    }

    function _htmlStatusConferencia(status) {
        const s = status || _montarStatusConferencia();
        const paleta = s.nivel === 'erro'
            ? { fundo: '#ffebee', texto: '#b71c1c', borda: '#c62828', icone: '✕' }
            : s.nivel === 'alerta'
                ? { fundo: '#fff8e1', texto: '#8d5a00', borda: '#f9a825', icone: '⚠' }
                : { fundo: '#e8f5e9', texto: '#1b5e20', borda: '#2e7d32', icone: '✓' };
        return `<span title="${escaparAtributo(s.titulo || '')}" style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;padding:4px 8px;border-radius:999px;border:1px solid ${paleta.borda};background:${paleta.fundo};color:${paleta.texto};font-size:11px;font-weight:800;letter-spacing:.2px;box-shadow:0 1px 2px rgba(0,0,0,.08);"><span aria-hidden="true">${paleta.icone}</span>${escaparHtml(s.rotulo || '')}</span>`;
    }

    function _corStatusLinha(status) {
        if (status?.nivel === 'erro') return '#c62828';
        if (status?.nivel === 'alerta') return '#f9a825';
        return '#2e7d32';
    }

    // ─── Campos de controle para colagem segura nas planilhas ───────────────
    let _nomeUsuarioSIGEOCache = null;

    function _decodificarPayloadJWT(token) {
        try {
            const parte = String(token || '').split('.')[1];
            if (!parte) return null;
            const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
            const json = decodeURIComponent(atob(base64).split('').map(c =>
                '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
            return JSON.parse(json);
        } catch (e) { return null; }
    }

    function obterNomeUsuarioSIGEO() {
        if (_nomeUsuarioSIGEOCache) return _nomeUsuarioSIGEOCache;
        const p = _decodificarPayloadJWT(BEARER_TOKEN);
        let nome = String(p?.name || '').trim();
        if (!nome) nome = [p?.given_name, p?.family_name].filter(Boolean).join(' ').trim();
        if (!nome) nome = String(p?.preferred_username || '').trim();

        // Mesmo estilo já usado nas planilhas: nome curto (primeiro + último).
        // Ex.: "Thiago Gonçalves Martins" → "Thiago Martins".
        const partes = nome.split(/\s+/).filter(Boolean);
        if (partes.length > 2) nome = `${partes[0]} ${partes[partes.length - 1]}`;
        if (nome && nome === nome.toUpperCase()) {
            nome = nome.toLocaleLowerCase('pt-BR').replace(/(^|\s)\S/g, m => m.toLocaleUpperCase('pt-BR'));
        }
        _nomeUsuarioSIGEOCache = nome;
        return nome;
    }

    function dataLiquidacaoHojePlanilha() {
        try {
            return new Intl.DateTimeFormat('pt-BR', {
                timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric'
            }).format(new Date());
        } catch (e) {
            return new Date().toLocaleDateString('pt-BR');
        }
    }

    function competenciaTRDParaPlanilha(doc) {
        if (doc?.trd?.tipoDocumento === 'relatorio-medicao') return '';
        const c = String(doc?.trd?.competencia || '').trim();
        let m = c.match(/^(\d{2})\/(\d{4})$/);
        if (m) return `${m[2]}-${m[1]}`;
        m = c.match(/^(\d{4})-(\d{2})$/);
        return m ? c : '';
    }

    function dataAssinaturaTRDParaPlanilha(doc) {
        const s = String(doc?.trd?.ultimaAssinatura || '').trim();
        const m = s.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
        return m ? m[1] : '';
    }

    function solicitacaoTRDParaPlanilha(doc) {
        return _pProc(doc?.trd?.solicitacaoProvidencia || '') || '';
    }

    function gerarCopiaCampo(docs, getter) {
        return docs.map(doc => String(getter(doc) ?? '')).join('\n');
    }

    function gerarCopiaDuasColunas(docs, getterA, getterB) {
        return docs.map(doc => `${String(getterA(doc) ?? '')}\t${String(getterB(doc) ?? '')}`).join('\n');
    }

    function _copiarControleUsuario(docs) {
        const nome = obterNomeUsuarioSIGEO();
        if (!nome) {
            mostrarErroSnackbar('Não foi possível identificar o usuário do SIGEO. Recarregue a tela para renovar o token.');
            return;
        }
        copiarClipboard(gerarCopiaCampo(docs, () => nome));
    }

    function _copiarControleDataPeriodo(docs) {
        copiarClipboard(gerarCopiaDuasColunas(docs, () => dataLiquidacaoHojePlanilha(), competenciaTRDParaPlanilha));
    }

    function _copiarControleProvidenciaTRD(docs, incluirData = true) {
        const texto = incluirData
            ? gerarCopiaDuasColunas(docs, solicitacaoTRDParaPlanilha, dataAssinaturaTRDParaPlanilha)
            : gerarCopiaCampo(docs, solicitacaoTRDParaPlanilha);
        copiarClipboard(texto);
    }

    // ─── Colagem contínua nas planilhas reorganizadas (v11.34.1) ─────────────
    // Saúde começa em F (CNPJ). Os demais módulos começam em I (Responsável
    // pela Análise). A ordem segue os cabeçalhos conferidos em 06/10/2026.
    // A colagem inclui apenas o bloco contínuo de campos preenchidos pelo robô.

    const _CAMPOS_SAUDE_ROBO = [
        'cnpj', 'tomador', 'banco', 'agencia', 'conta', 'valorBruto',
        'numeroNF', 'dataEmissao', 'especialidade', 'naturezaRendimento',
        'municipioISS', 'aliquotaISS', 'dataAteste', 'percentualCentroCustos',
        'valorPrimeiroGrau', 'valorSegundoGrau'
    ];

    const _ORDEM_COLAGEM_ROBO = {
        // saude: F:AA (22 campos), conforme cabeçalho.
        saude: [
            "CNPJ", "Responsável pela Análise", "Responsável pela Conferência", "PROAD do Ateste (SP)",
            "Nº Nota Fiscal", "Valor Bruto NF", "Data Emissão NF", "Data de Liquidação",
            "Período", "Data TRD", "Tomador Ok?", "Banco",
            "Agência", "Conta", "Especialidade", "Natureza de rendimento",
            "Municipio de Incidência ISSQN", "Alíquota ISSQN", "Data de Ateste", "% Centro de custos",
            "Custo 1 - Valor 1ª instância", "Custo 1 - Valor 2ª instância"
        ],
        // servicos: H:AD (23 campos), conforme cabeçalho.
        servicos: [
            "Responsável pela Análise", "Responsável pela Conferência", "Proad Principal", "PROAD do Ateste",
            "Nº Nota Fiscal / Fatura", "Valor Bruto DF", "Data Emissão DF", "Data Liquidação",
            "Período", "Data Recbto Definitivo", "Tomador Ok?", "Data do Ateste",
            "Natureza de Rendimento DARF", "Retenções Federais na NF", "INSS na NF", "ISSQN na NF",
            "Banco", "Agência", "C/CORRENTE", "Instância C. Custo 1",
            "% C. Custo 1", "Valor C. Custo 1 - PCO 1", "Valor C. Custo 2"
        ],
        // manutencao: G:AG (27 campos), conforme cabeçalho.
        manutencao: [
            "Responsável pela Análise", "Responsável pela Conferência", "Proad Principal", "PROAD do Ateste",
            "Nº Nota Fiscal", "Valor Bruto NF", "Data Emissão NF", "Data Liquidação",
            "Período", "Data Recbto Definitivo", "Tomador Ok?", "Data do Ateste",
            "Base Cálculo INSS SIGEO", "Retenção total INSS SIGEO", "Código Natureza de rendimento", "Material",
            "Retenções Federais na NF", "INSS na NF", "ISSQN na NF", "Banco",
            "Agência", "Conta", "Localidade da Prestação", "Instância C. Custo 1",
            "% C. Custo 1", "Valor C. Custo 1 - PCO 1", "Valor C. Custo 2"
        ],
        // mercadoria: G:AC (23 campos), conforme cabeçalho.
        mercadoria: [
            "Responsável pela Análise", "Responsável pela Conferência", "Proad Principal", "PROAD do Ateste",
            "Nº Nota Fiscal / Fatura", "Valor Bruto DF", "Data Emissão NF", "Data Liquidação",
            "Período", "Data Recbto Definitivo", "Tomador OK?", "Data do Ateste",
            "Natureza de Rendimento DARF", "Retenções Federais na NF", "INSS na NF", "ISSQN na NF",
            "Banco", "Agência", "C/CORRENTE", "Instância C. Custo 1",
            "% C. Custo 1", "Valor C. Custo 1 - PCO 1", "Valor C. Custo 2"
        ]
    };

    function _cnpjParaPlanilha(doc) {
        const bruto = doc?.fornecedor?.documento || doc?.xml?.cnpj || '';
        // Planilhas: CNPJ sempre como 14 dígitos, sem qualquer pontuação.
        return normalizarCNPJLocal(bruto) || '';
    }

    function _valoresRobotSaudeSemCNPJ(doc) {
        const linha = gerarLinhasCopiaPorColunas([doc], _CAMPOS_SAUDE_ROBO);
        const valores = String(linha || '').split('\t');
        // CNPJ é inserido explicitamente no prefixo comum, sempre com 14 dígitos e sem pontuação.
        return valores.slice(1);
    }

    function _valoresRobotServicosComProad(doc) {
        // Na planilha atual de Demais Documentos o PROAD Principal faz parte
        // do bloco salmão e deve ser colado em K, antes do PROAD do Ateste.
        return montarLinhaServicos(doc).celulasCopia.map(c => c?.texto ?? '');
    }

    function _valoresRobotServicosSemProad(doc) {
        // Mercadoria não possui PROAD Principal dentro do bloco de colagem,
        // mas já possui as quatro colunas do centro de custos: Instância, %, valor 1ª e valor 2ª.
        const todos = _valoresRobotServicosComProad(doc);
        return todos.slice(1);
    }

    function _valoresRobotManutencaoComProad(doc) {
        // Na planilha atual de Manutenção o PROAD Principal também está dentro
        // do bloco salmão; CNPJ permanece fora do bloco de colagem.
        return montarLinhaManutencao(doc).celulasCopia.map(c => c?.texto ?? '');
    }

    const CONFERENTE_PADRAO_PLANILHA = 'Viviane Renata';

    function _conferenteParaPlanilha(doc, modulo) {
        if (modulo !== 'saude') return CONFERENTE_PADRAO_PLANILHA;

        // Saúde: Viviane confere somente documentos a partir de R$ 5.000,00.
        // Se o valor não puder ser lido com segurança, deixa vazio em vez de inferir.
        const valorBruto = numeroDeTexto(doc?.valorDocumento);
        return valorBruto !== null && valorBruto >= 5000
            ? CONFERENTE_PADRAO_PLANILHA
            : '';
    }

    function _linhaColagemContinua(doc, modulo, nomeUsuario, dataLiquidacao) {
        const periodo = competenciaTRDParaPlanilha(doc);
        const solicitacao = solicitacaoTRDParaPlanilha(doc);
        const dataTRD = dataAssinaturaTRDParaPlanilha(doc);
        const cnpj = _cnpjParaPlanilha(doc);
        const conferente = _conferenteParaPlanilha(doc, modulo);

        let valores;
        if (modulo === 'saude') {
            // F:AA. Fonte fiscal preservada: tomador, banco, agência, conta,
            // valor, NF, emissão, especialidade e demais campos, nesta ordem.
            const fiscal = _valoresRobotSaudeSemCNPJ(doc);
            valores = [
                cnpj, nomeUsuario, conferente, solicitacao,
                fiscal[5], fiscal[4], fiscal[6], dataLiquidacao, periodo, dataTRD,
                ...fiscal.slice(0, 4), ...fiscal.slice(7)
            ];
        } else if (modulo === 'servicos' || modulo === 'mercadoria' || modulo === 'manutencao') {
            // H:AD (Serviços), G:AC (Mercadoria) ou G:AG (Manutenção).
            // Fonte fiscal preservada: PROAD principal, tomador, NF, valor,
            // emissão, ateste e demais campos. CNPJ fica fora da colagem.
            const fiscal = modulo === 'manutencao'
                ? _valoresRobotManutencaoComProad(doc)
                : _valoresRobotServicosComProad(doc);
            valores = [
                nomeUsuario, conferente, fiscal[0], solicitacao,
                fiscal[2], fiscal[3], fiscal[4], dataLiquidacao, periodo, dataTRD,
                fiscal[1], ...fiscal.slice(5)
            ];
        } else {
            throw new Error(`Módulo de colagem não suportado: ${modulo}`);
        }

        const ordem = _ORDEM_COLAGEM_ROBO[modulo] || [];
        if (valores.length !== ordem.length) {
            throw new Error(`Ordem de colagem ${modulo} inconsistente: ${valores.length} valor(es) para ${ordem.length} coluna(s).`);
        }
        return valores;
    }

    function gerarTSVColagemContinua(docs, modulo) {
        const nomeUsuario = obterNomeUsuarioSIGEO();
        if (!nomeUsuario) {
            throw new Error('Não foi possível identificar o usuário logado no SIGEO.');
        }
        if (!_ORDEM_COLAGEM_ROBO[modulo]) {
            throw new Error(`Módulo de colagem desconhecido: ${modulo}`);
        }

        const dataLiquidacao = dataLiquidacaoHojePlanilha();
        return (docs || []).map(doc =>
            _linhaColagemContinua(doc, modulo, nomeUsuario, dataLiquidacao)
                .map(v => (v === null || v === undefined) ? '' : String(v))
                .join('\t')
        ).join('\n');
    }

    function copiarLinhaContinuaPlanilha(docs, modulo) {
        try {
            const texto = gerarTSVColagemContinua(docs, modulo);
            copiarClipboard(texto);
        } catch (e) {
            mostrarErroSnackbar('Não foi possível preparar a colagem: ' + e.message);
        }
    }

    function ligarBotaoColagemPlanilha(idBotao, docs, modulo) {
        const botao = document.getElementById(idBotao);
        if (!botao) {
            console.warn(`[SIGEO] Botão de colagem id=${idBotao} não localizado.`);
            return;
        }
        botao.onclick = () => copiarLinhaContinuaPlanilha(docs, modulo);
    }

    // ─── Fontes de dados comuns ─────────────────────────────────────────────
    function _proadPrincipal(doc) {
        return _pProc(doc?.proadPrincipalCadastro || doc?.proadPrincipalTRD || doc?.contratacao?.processoAdministrativo || '') || '';
    }

    function _tomadorCelula(doc) {
        const textoCopia = doc?.tomadorOk === true ? 'SIM' : 'NÃO';
        let html;
        if (doc.tomadorConflito) {
            html = `<span style="color:red" title="${escaparAtributo(doc.tomadorConflito)}">⚠️</span>`;
        } else if (!doc?.tomadorCnpj) {
            html = doc?.tomadorOk
                ? '<span style="color:green;font-size:1.3em;">✅</span>'
                : '<span title="Tomador não identificado na NF" style="color:gray;font-size:1.3em;">❓</span>';
        } else if (doc.tomadorOk) {
            html = `<span title="Tomador OK: ${escaparAtributo(doc.tomadorNome || '')} (${escaparAtributo(doc.tomadorFonte || '')})" style="color:green;font-size:1.3em;">✅</span>`;
        } else {
            html = `<span title="Tomador divergente: ${escaparAtributo(doc.tomadorCnpj)} - ${escaparAtributo(doc.tomadorNome || '')} (${escaparAtributo(doc.tomadorFonte || '')})" style="color:red;font-size:1.3em;">⚠️</span>`;
        }
        return _cel(textoCopia, { html });
    }

    function _contaBancariaPartes(doc) {
        const item = obterContaBancariaParaSaida(doc);
        if (!item) return { banco: '', bancoTitulo: '', agencia: '', conta: '' };
        const banco = item?.agencia?.banco?.id != null ? String(item.agencia.banco.id) : '';
        const bancoTitulo = item?.agencia?.banco?.sigla ? `${banco} - ${item.agencia.banco.sigla}` : banco;
        let agencia = item?.agencia?.codigo != null ? String(item.agencia.codigo) : '';
        if (agencia && agencia.length < 4) agencia = agencia.padStart(4, '0');
        const dv = (item?.digitoVerificador != null && item.digitoVerificador !== '')
            ? String(item.digitoVerificador) : '';
        const conta = `${item?.numero != null ? item.numero : ''}${dv}`;
        return { banco, bancoTitulo, agencia, conta };
    }

    // ─── Centro de custos: 1ª × 2ª instância ────────────────────────────────
    // Fonte: atestes do documento (API atestesDocumentosFiscais), onde
    // valorPrimeiroGrau = parcela da 1ª instância e
    // valorSegundoGrau  = valor do ateste − valorPrimeiroGrau (2ª instância).
    // Havendo mais de um ateste no documento, os valores são somados.
    function _centroCustosPartes(doc) {
        const registros = (Array.isArray(doc?.registrosAtestes) && doc.registrosAtestes.length)
            ? doc.registrosAtestes
            : (doc?.ateste ? [doc.ateste] : []);

        let v1 = 0;
        let v2 = 0;
        let temDados = false;

        registros.forEach(r => {
            const primeira = numeroDeTexto(r?.valorPrimeiroGrau);
            const segunda = numeroDeTexto(r?.valorSegundoGrau);
            if (primeira !== null || segunda !== null) temDados = true;
            v1 += (primeira || 0);
            v2 += (segunda || 0);
        });

        v1 = arredondar2(v1);
        v2 = arredondar2(v2);
        if (v1 < 0) v1 = 0;
        if (v2 < 0) v2 = 0;

        const total = arredondar2(v1 + v2);

        // Instância: 1 quando há valor na 1ª instância; 2 quando o valor está
        // exclusivamente na 2ª. O percentual é o aplicado à 1ª instância —
        // quando só existe 2ª instância, o rateio é de 100% para ela.
        let instancia = '';
        let percentual = null;

        if (temDados && total > 0) {
            if (v1 > 0) {
                instancia = '1';
                percentual = (v1 / total) * 100;
            } else {
                instancia = '2';
                percentual = 100;
            }
        }

        return { v1, v2, total, instancia, percentual, temDados, qtdAtestes: registros.length };
    }

    // Percentual no mesmo formato das linhas já preenchidas na planilha:
    // duas casas decimais, vírgula como separador e o símbolo de percentual
    // (ex.: 100,00% / 33,33%). Com o "%" colado junto, a planilha reconhece a
    // célula como percentual em vez de tratá-la como número solto.
    function formatarPercentual2(numero) {
        if (numero === null || numero === undefined || !Number.isFinite(Number(numero))) return '';
        return `${Number(numero).toFixed(2).replace('.', ',')}%`;
    }

    function _formatarValorCentroCusto(valor, temDados) {
        if (!temDados) return '';
        return Formatacao.formatarValorBrasileiro(valor) || '0,00';
    }

    function _tituloCentroCustos(cc) {
        if (!cc.temDados || !cc.instancia) {
            return 'Sem valores de ateste por instância — confira o rateio do centro de custos no SIGEO.';
        }
        const fmt = v => Formatacao.formatarValorBrasileiro(v) || '0,00';
        const soma = cc.qtdAtestes > 1 ? ` (soma de ${cc.qtdAtestes} atestes)` : '';
        return `1ª instância: ${fmt(cc.v1)} | 2ª instância: ${fmt(cc.v2)} | Total: ${fmt(cc.total)}${soma}`;
    }

    // Duas células: Instância do centro de custos e % aplicado.
    function _celulasCentroCustos(doc) {
        const cc = _centroCustosPartes(doc);
        const titulo = _tituloCentroCustos(cc);
        return [
            _cel(cc.instancia, { titulo, vermelho: !cc.instancia }),
            _cel(formatarPercentual2(cc.percentual), { titulo, vermelho: !cc.instancia })
        ];
    }

    // Quatro células para COLAGEM nas planilhas atuais: Instância, %, valor 1ª e valor 2ª.
    // A tela de conferência continua mostrando apenas Instância e %, para não aumentar largura.
    function _celulasCentroCustosCopia(doc) {
        const cc = _centroCustosPartes(doc);
        const titulo = _tituloCentroCustos(cc);
        return [
            _cel(cc.instancia, { titulo, vermelho: !cc.instancia }),
            _cel(formatarPercentual2(cc.percentual), { titulo, vermelho: !cc.instancia }),
            _cel(_formatarValorCentroCusto(cc.v1, cc.temDados), { titulo }),
            _cel(_formatarValorCentroCusto(cc.v2, cc.temDados), { titulo })
        ];
    }

    // ─── Localidade da prestação ────────────────────────────────────────────
    // Nome do município informado como local da prestação no XML. Quando o XML
    // não resolve, cai para o texto livre da nota e, por último, para o PDF.
    function _localidadePrestacao(doc) {
        const doXml = String(doc?.xml?.localidadePrestacao || '').trim();
        if (doXml) return doXml;

        const textoLivre = String(doc?.xml?.['localPrestaçãoServiço'] || '').trim();
        if (textoLivre) return municipioIBGEPorTexto(textoLivre) || textoLivre;

        const doPdf = String(doc?.pdf?.municipio || '').trim();
        if (doPdf) return municipioIBGEPorTexto(doPdf) || doPdf;

        return '';
    }

    function _celulaLocalidadePrestacao(doc) {
        const nome = _localidadePrestacao(doc);
        const codigo = String(doc?.xml?.codigoMunicipioPrestacao || '').trim();
        return _cel(nome, {
            vermelho: !nome,
            titulo: nome
                ? (codigo ? `Código IBGE do município de prestação: ${codigo}` : 'Localidade obtida do texto da nota fiscal.')
                : 'Localidade da prestação não localizada no XML — confira a nota fiscal.'
        });
    }

    // v11.40.26 — alguns XMLs chegam com valores monetários inteiros em centavos
    // (ex.: 11268450 em vez de 112684.50). Não corrige por aparência nem por tamanho:
    // só reconhece escala x100 quando DUAS fontes independentes confirmam o SIGEO:
    // 1) XML / 100 = valor SIGEO; 2) total dos atestes = valor SIGEO.
    // Assim a mesma escala pode ser aplicada com segurança às retenções do mesmo XML.
    function _fatorEscalaMonetariaXMLConfirmado(doc) {
        const valorXml = numeroDeTexto(doc?.xml?.valorServicos);
        const valorSigeo = numeroDeTexto(doc?.valor);
        if (valorXml === null || valorSigeo === null || valorSigeo <= 0) return 1;

        const cc = _centroCustosPartes(doc);
        const totalAtestes = cc?.temDados ? numeroDeTexto(cc.total) : null;
        if (totalAtestes === null) return 1;

        const bateSigeo = Math.abs(arredondar2(totalAtestes) - arredondar2(valorSigeo)) < 0.02;
        const xmlDiv100Bate = Math.abs(arredondar2(valorXml / 100) - arredondar2(valorSigeo)) < 0.02;
        return (bateSigeo && xmlDiv100Bate) ? 0.01 : 1;
    }

    function _retencoesXMLComEscalaSegura(doc) {
        const raw = doc?.xml?.retencoes || {};
        const fator = _fatorEscalaMonetariaXMLConfirmado(doc);
        if (fator === 1) return raw;

        const ajustado = { ...raw };
        for (const campo of [
            'inss', 'irrf', 'contribuicoesSociais', 'federais',
            'issqnApurado', 'issqnRetido', 'baseISSQN'
        ]) {
            const n = numeroDeTexto(raw?.[campo]);
            if (n !== null) ajustado[campo] = arredondar2(n * fator);
        }
        ajustado.escalaMonetariaCorrigida = true;
        ajustado.fatorEscalaMonetaria = fator;
        return ajustado;
    }

    // Dados da NF priorizando XML, com fallback opcional para o SIGEO.
    //
    // Exceção: NFCom (modelo 62). Ela NÃO é NFS-e — o XML entrega o líquido a
    // pagar (já descontadas as retenções), enquanto a coluna pede o valor BRUTO
    // do documento, que é o que o SIGEO registra. Nesses documentos o SIGEO
    // manda em número, valor e data; o XML fica só para as retenções e para a
    // conferência.
    function _dadosNotaPreferindoXML(doc, {
        fallbackSigeo = true,
        validarCnpjXml = false,
        validarDataXml = false
    } = {}) {
        const xml = doc?.xml || null;
        const ehNFCom = xml?.retencoes?.modelo === 'NFCom';

        const numeroXml  = String(xml?.numero || '').trim();
        const numeroSigeo = String(doc?.numero || '').trim();
        const valorXmlOriginal = numeroDeTexto(xml?.valorServicos);
        const fatorEscalaXml = _fatorEscalaMonetariaXMLConfirmado(doc);
        const valorXml = valorXmlOriginal === null ? null : arredondar2(valorXmlOriginal * fatorEscalaXml);
        const valorSigeo = numeroDeTexto(doc?.valor);
        const dataXml    = xml?.dataEmissao || '';
        const dataSigeo  = doc?.dataEmissao || '';
        const cnpjXml    = normalizarCNPJLocal(xml?.cnpj || '');
        const cnpjSigeo  = normalizarCNPJLocal(doc?.fornecedor?.documento || '');

        // Em NFCom o SIGEO é a fonte dos dados do documento.
        const numero = (ehNFCom && numeroSigeo)
            ? numeroSigeo
            : (numeroXml || (fallbackSigeo ? numeroSigeo : ''));

        let valor = (ehNFCom && valorSigeo !== null)
            ? valorSigeo
            : (valorXml !== null ? valorXml : (fallbackSigeo ? valorSigeo : null));

        const dataEmissao = (ehNFCom && dataSigeo)
            ? dataSigeo
            : (dataXml || (fallbackSigeo ? dataSigeo : ''));

        const divergencias = [];
        const camposDivergentes = [];
        if (xml?.retencoes?.modelo==='NFS-e nacional' && doc?.pdf?.retencoes?.modelo==='DANFSe v2.0') {
            const pdfRet=doc.pdf.retencoes;
            for (const [k,rotulo] of Object.entries({inss:'INSS',federais:'Retenções federais',issqnRetido:'ISSQN retido',ibs:'IBS',cbs:'CBS'})){
                const x=xml.retencoes[k], y=pdfRet[k];
                if ((x!=null&&y!=null || (!pdfRet.revisarV2 && ['federais','issqnRetido','inss'].includes(k))) &&
                    Math.round((x||0)*100)!==Math.round((y||0)*100)){
                    divergencias.push(rotulo+': conferir valores diferentes entre o XML e o DANFSe.');
                    camposDivergentes.push('valor');
                }
            }
        }
        if (xml?.retencoes?.avisosNacionais?.length) {
            divergencias.push(...xml.retencoes.avisosNacionais);
            camposDivergentes.push('valor');
        }
        let avisoValor = fatorEscalaXml !== 1
            ? `XML monetário recebido em escala x100; escala corrigida porque SIGEO e total dos atestes confirmam ${Formatacao.formatarValorBrasileiro(valorSigeo)}.`
            : '';

        // CNPJ: nova validação para Manutenção e Serviços. Quando existe XML,
        // ele é a referência documental; o PDF fica como fallback no caminho sem XML.
        if (validarCnpjXml && cnpjXml && cnpjSigeo && cnpjXml !== cnpjSigeo) {
            divergencias.push(`CNPJ: SIGEO ${cnpjSigeo} × XML ${cnpjXml}`);
            camposDivergentes.push('cnpj');
        }

        if (numeroXml && numeroSigeo) {
            const numeroXmlRef = _pNotaDeReferencia(numeroXml) || numeroXml.replace(/\D/g, '').replace(/^0+/, '');
            const numeroSigeoRef = _pNotaDeReferencia(doc?.numeroFiscalNormalizado || numeroSigeo)
                || numeroSigeo.replace(/\D/g, '').replace(/^0+/, '');
            if (numeroXmlRef && numeroSigeoRef && numeroSigeoRef !== numeroXmlRef) {
                divergencias.push(`Nº: SIGEO ${numeroSigeo} × XML ${numeroXml}`);
                camposDivergentes.push('numero');
            }
        }

        if (valorXml !== null && valorSigeo !== null &&
            arredondar2(valorXml) !== arredondar2(valorSigeo)) {

            const federais = numeroDeTexto(xml?.retencoes?.federais);
            const explicadoPelasRetencoes = ehNFCom && federais !== null &&
                Math.abs(arredondar2(valorXml + federais) - arredondar2(valorSigeo)) < 0.02;

            // Desempate conservador: se o total independente dos atestes coincide com o
            // valor do SIGEO e NÃO coincide com o XML, usa o SIGEO na coluna de valor.
            // A divergência continua sinalizada para conferência; não "corrige" XML no escuro.
            const ccValor = _centroCustosPartes(doc);
            const totalAtestes = ccValor?.temDados ? numeroDeTexto(ccValor.total) : null;
            const atesteConfirmaSIGEO = totalAtestes !== null &&
                Math.abs(arredondar2(totalAtestes) - arredondar2(valorSigeo)) < 0.02;
            const atesteConfirmaXML = totalAtestes !== null &&
                Math.abs(arredondar2(totalAtestes) - arredondar2(valorXml)) < 0.02;

            if (!ehNFCom && atesteConfirmaSIGEO && !atesteConfirmaXML) {
                valor = valorSigeo;
                avisoValor = `XML informa ${Formatacao.formatarValorBrasileiro(valorXml)}, mas o SIGEO informa ${Formatacao.formatarValorBrasileiro(valorSigeo)} e o total dos atestes confirma ${Formatacao.formatarValorBrasileiro(totalAtestes)}; valor do SIGEO usado na colagem.`;
            }

            if (explicadoPelasRetencoes) {
                // Diferença esperada da NFCom (bruto × líquido): não é erro.
                avisoValor = `Valor bruto do SIGEO (${Formatacao.formatarValorBrasileiro(valorSigeo)}); o XML da NFCom traz o líquido a pagar (${Formatacao.formatarValorBrasileiro(valorXml)} = bruto − retenções de ${Formatacao.formatarValorBrasileiro(federais)}).`;
            } else if (ehNFCom) {
                divergencias.push(`Valor: SIGEO ${Formatacao.formatarValorBrasileiro(valorSigeo)} × XML da NFCom ${Formatacao.formatarValorBrasileiro(valorXml)} — diferença não explicada pelas retenções`);
                camposDivergentes.push('valor');
            } else {
                divergencias.push(`Valor: SIGEO ${Formatacao.formatarValorBrasileiro(valorSigeo)} × XML ${Formatacao.formatarValorBrasileiro(valorXml)}`);
                camposDivergentes.push('valor');
            }
        }

        // Data de emissão: antes o XML era apenas escolhido como fonte. Agora,
        // nos módulos solicitados, a divergência SIGEO × XML é explicitamente marcada.
        if (validarDataXml && dataXml && dataSigeo) {
            const dataXmlFmt = Formatacao.formatarDataBrasileira(dataXml);
            const dataSigeoFmt = Formatacao.formatarDataBrasileira(dataSigeo);
            if (dataXmlFmt && dataSigeoFmt && dataXmlFmt !== dataSigeoFmt) {
                divergencias.push(`Emissão: SIGEO ${dataSigeoFmt} × XML ${dataXmlFmt}`);
                camposDivergentes.push('dataEmissao');
            }
        }

        return {
            numero,
            valor,
            dataEmissao,
            origem: ehNFCom ? 'sigeo' : (xml ? 'xml' : 'sigeo'),
            divergencias,
            camposDivergentes: [...new Set(camposDivergentes)],
            avisoValor
        };
    }

    // ─── Linha de MANUTENÇÃO PREDIAL ────────────────────────────────────────
    function montarLinhaManutencao(doc) {
        const xml = doc?.xml || null;
        const ret = _retencoesXMLComEscalaSegura(doc);
        const conferencia = _conferenciaPDF(doc, { validarCnpj: true });
        const alertaRetencao = xml ? null : _celulaRetencaoSemXML(conferencia);
        const nf = _dadosNotaPreferindoXML(doc, { validarCnpjXml: true, validarDataXml: true });
        const banco = _contaBancariaPartes(doc);

        // Retenção previdenciária apurada no SIGEO
        let baseCalcSigeo = null;
        let retencaoSigeo = null;
        if (Array.isArray(doc?.retencoesPrevidenciarias) && doc.retencoesPrevidenciarias.length > 0) {
            baseCalcSigeo = numeroDeTexto(doc.retencoesPrevidenciarias[0].valorBaseCalculo);
            retencaoSigeo = numeroDeTexto(doc.retencoesPrevidenciarias[0].valorRetencao);
        }

        // INSS do XML × Retenção total do SIGEO — regra já existente na Manutenção.
        const inssXml = (ret.inss === null || ret.inss === undefined) ? null : ret.inss;
        const semAmbos = (inssXml === null && (retencaoSigeo === null || retencaoSigeo === 0));
        const divergeINSS = !semAmbos && arredondar2(inssXml || 0) !== arredondar2(retencaoSigeo || 0);

        const celRetencaoSigeo = divergeINSS
            ? _cel('VER SIGEO', {
                vermelho: true,
                titulo: `Divergência de INSS — SIGEO: ${retencaoSigeo === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(retencaoSigeo)} × XML: ${inssXml === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(inssXml)}. Conferir antes de liquidar.`
              })
            : _cel(formatarValorOuVazio(retencaoSigeo));

        const celInssNota = divergeINSS
            ? _cel('VER SIGEO', {
                vermelho: true,
                titulo: `INSS da nota (XML): ${inssXml === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(inssXml)} × Retenção total do SIGEO: ${retencaoSigeo === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(retencaoSigeo)}.`
              })
            : _cel(formatarValorOuVazio(ret.inss));

        const material = numeroDeTexto(xml?.material) !== null
            ? numeroDeTexto(xml.material)
            : numeroDeTexto(doc?.pdf?.material);

        const divergencias = nf.divergencias.concat(conferencia.divergencias);
        // Para o Status, INSS XML × SIGEO só é uma divergência documental quando há XML.
        if (xml && divergeINSS) {
            divergencias.push(`INSS: SIGEO ${retencaoSigeo === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(retencaoSigeo)} × XML ${inssXml === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(inssXml)}`);
        }
        if (doc?.tomadorCnpj && doc?.tomadorOk === false) {
            divergencias.push(doc.tomadorConflito || `Tomador: NF informa ${doc.tomadorCnpj}${doc.tomadorNome ? ` - ${doc.tomadorNome}` : ''}`);
        }

        const avisos = [];
        if (doc.avisoFonteTomador) avisos.push(doc.avisoFonteTomador);
        if (!doc?.tomadorCnpj) avisos.push('Tomador não identificado automaticamente na nota.');
        if (conferencia.semTexto) avisos.push('PDF sem camada de texto: conferência manual necessária.');
        if (conferencia.avisosRetencao.length) avisos.push(...conferencia.avisosRetencao);

        // Alertas de prazo do INSS também entram no Status visual do modal.
        // Mantém a mesma regra dos badges da tela principal: só alerta quando
        // a própria NF possui indicação de retenção previdenciária no SIGEO.
        const dataEmissaoAlertaINSS = nf.dataEmissao || doc?.dataEmissao || '';
        const temINSSNoSIGEO = _registroTemRetencaoPrevidenciaria(doc);
        const nfMesAnteriorComINSS = temINSSNoSIGEO && _nfEhDeMesAnterior(dataEmissaoAlertaINSS);
        const vencimentoINSSAlerta = temINSSNoSIGEO ? _calcularVencimentoINSSPorEmissao(dataEmissaoAlertaINSS) : null;
        const inssVencidoAlerta = !!(vencimentoINSSAlerta && _dataLocalSemHora(new Date()) > vencimentoINSSAlerta);

        if (nfMesAnteriorComINSS) {
            avisos.push(`NF de mês anterior com INSS — emissão ${_formatarDataISOParaBR(dataEmissaoAlertaINSS)}.`);
        }
        if (inssVencidoAlerta) {
            avisos.push(`INSS vencido — vencimento calculado ${_formatarDateBR(vencimentoINSSAlerta)}. Conferir a data exata na planilha, especialmente em caso de feriado.`);
        }

        let statusVisual = _montarStatusConferencia(divergencias, avisos);

        // Quando não há divergência documental, substitui o rótulo genérico
        // "REVISAR" por um alerta explícito, para ficar visível sem hover.
        // INSS vencido tem prioridade sobre NF de mês anterior.
        if (!divergencias.length && inssVencidoAlerta) {
            statusVisual = {
                nivel: 'erro',
                rotulo: 'INSS VENCIDO',
                titulo: ['Atenção:', ...avisos.map(v => `• ${v}`)].join('\n')
            };
        } else if (!divergencias.length && nfMesAnteriorComINSS) {
            statusVisual = {
                nivel: 'alerta',
                rotulo: 'NF MÊS ANTERIOR',
                titulo: ['Atenção:', ...avisos.map(v => `• ${v}`)].join('\n')
            };
        }

        const tituloNota = divergencias.length
            ? `Divergência na conferência — ${divergencias.join(' | ')}. Conferir antes de liquidar.`
            : (conferencia.semTexto
                ? 'Documento sem XML e com PDF digitalizado (imagem): dados do SIGEO, sem conferência automática.'
                : '');

        const campos = new Set([...(nf.camposDivergentes || []), ...(conferencia.camposDivergentes || [])]);
        const fundoCampo = campo => campos.has(campo) ? CORES.VERMELHO_CLARO : '';

        const celulasPlanilha = [
                _cel(_proadPrincipal(doc)),
                _tomadorCelula(doc),
                _cel(_numeroSIGEOExato(doc), { titulo: tituloNota, fundo: fundoCampo('numero') }),
                _cel(formatarValorOuVazio(nf.valor), {
                    titulo: [tituloNota, nf.avisoValor].filter(Boolean).join(' | '),
                    fundo: fundoCampo('valor')
                }),
                _cel(Formatacao.formatarDataBrasileira(nf.dataEmissao || ''), { titulo: tituloNota, fundo: fundoCampo('dataEmissao') }),
                _cel(Formatacao.formatarDataBrasileira(doc?.dataAteste || '')),
                _cel(formatarValorOuVazio(baseCalcSigeo)),
                celRetencaoSigeo,
                _cel(obterCodigoNaturezaRendimento(doc)),
                _cel(formatarValorOuVazio(material)),
                _cel(formatarValorOuVazio(ret.federais), alertaRetencao || { titulo: _tituloFederaisXML(ret) }),
                celInssNota,
                _cel(formatarValorOuVazio(ret.issqnRetido), alertaRetencao || {}),
                _cel(banco.banco, { titulo: banco.bancoTitulo }),
                _cel(banco.agencia),
                _cel(banco.conta),
                _celulaLocalidadePrestacao(doc)
            ];
        const celulasCopiaPlanilha = [...celulasPlanilha];
        celulasCopiaPlanilha[2] = _cel(_numeroSIGEOParaColagem(doc), { titulo: tituloNota, fundo: fundoCampo('numero') });
        return {
            doc,
            statusVisual,
            // Colagem: Nº da NF vem sempre exatamente do SIGEO; inclui também os valores de centro de custos.
            celulasCopia: [...celulasCopiaPlanilha, ..._celulasCentroCustosCopia(doc)],
            // Tela: mantém apenas Instância e %, como antes.
            celulas: [...celulasPlanilha, ..._celulasCentroCustos(doc), ..._celulasTRD(doc, true)]
        };
    }

    // ─── Linha de SERVIÇOS ──────────────────────────────────────────────────
    // ─── Conferência SIGEO × nota, quando NÃO há XML ────────────────────────
    // Regra: sem XML (documento que não é NFS-e), a planilha leva SOMENTE o que
    // está no SIGEO — o PDF não é fonte, é conferente. Quando o que se lê na
    // nota não bate com o registro do SIGEO, a célula vai marcada, para a
    // conferência olhar antes de liquidar.
    function _conferenciaPDF(doc, { validarCnpj = false } = {}) {
        const resultado = {
            aplicavel: false,
            semTexto: false,
            divergencias: [],
            camposDivergentes: [],
            avisosRetencao: []
        };

        if (doc?.xml) return resultado;               // com XML, a fonte oficial já resolve
        const pdf = doc?.pdf;
        if (!pdf) return resultado;

        if (pdf.semCamadaTexto) {
            resultado.semTexto = true;
            return resultado;
        }

        resultado.aplicavel = true;

        const totais = pdf.totais || {};
        const fmt = n => Formatacao.formatarValorBrasileiro(n);

        // CNPJ do prestador: PDF é fallback de conferência quando não há XML.
        if (validarCnpj) {
            const cnpjSigeo = normalizarCNPJLocal(doc?.fornecedor?.documento || '');
            const cnpjPdf = normalizarCNPJLocal(pdf?.cnpj || '');
            if (cnpjSigeo && cnpjPdf && cnpjSigeo !== cnpjPdf) {
                resultado.divergencias.push(`CNPJ: SIGEO ${cnpjSigeo} × nota ${cnpjPdf}`);
                resultado.camposDivergentes.push('cnpj');
            }
        }

        // Valor: o SIGEO pode ter registrado o bruto OU o líquido a pagar — só
        // acusa quando não bate com nenhum dos dois lidos na nota.
        const valorSigeo = numeroDeTexto(doc?.valor);
        const lidos = [totais.valorBruto, totais.valorAPagar].filter(v => v !== null && v !== undefined);
        if (valorSigeo !== null && lidos.length) {
            const bate = lidos.some(v => arredondar2(v) === arredondar2(valorSigeo));
            if (!bate) {
                resultado.divergencias.push(
                    `Valor: SIGEO ${fmt(valorSigeo)} × nota ${lidos.map(fmt).join(' / ')}`
                );
                resultado.camposDivergentes.push('valor');
            }
        }

        // Número da nota
        const numeroSigeo = String(doc?.numero || '').replace(/\D/g, '').replace(/^0+/, '');
        const numeroPdf = String(totais.numero || '').replace(/\D/g, '').replace(/^0+/, '');
        if (numeroSigeo && numeroPdf && numeroSigeo !== numeroPdf) {
            resultado.divergencias.push(`Nº: SIGEO ${doc.numero} × nota ${totais.numero}`);
            resultado.camposDivergentes.push('numero');
        }

        // Data de emissão
        const dataSigeo = Formatacao.formatarDataBrasileira(doc?.dataEmissao || '');
        if (dataSigeo && totais.dataEmissao && dataSigeo !== totais.dataEmissao) {
            resultado.divergencias.push(`Emissão: SIGEO ${dataSigeo} × nota ${totais.dataEmissao}`);
            resultado.camposDivergentes.push('dataEmissao');
        }

        // Retenções: sem XML nada é preenchido, mas se a nota mostra retenção o
        // usuário precisa saber que existe algo a lançar à mão.
        const ret = pdf.retencoes;
        if(ret?.modelo==='DANFSe v2.0'){
            if(ret.ibs!=null) resultado.avisosRetencao.push('IBS apurado (informativo): '+fmt(ret.ibs));
            if(ret.cbs!=null) resultado.avisosRetencao.push('CBS apurada (informativo): '+fmt(ret.cbs));
        }
        if (ret?.revisarV2) resultado.divergencias.push("DANFSe v2.0: conferir retenções no PDF.");
        if (ret) {
            if (ret.federais !== null && ret.federais !== undefined && ret.federais > 0) {
                resultado.avisosRetencao.push(`Retenções federais na nota: ${fmt(ret.federais)}`);
            }
            if (ret.issqnRetido !== null && ret.issqnRetido !== undefined && ret.issqnRetido > 0) {
                resultado.avisosRetencao.push(`ISSQN retido na nota: ${fmt(ret.issqnRetido)}`);
            }

            const inssPdf = ret.inss;
            let inssSigeo = null;
            if (Array.isArray(doc?.retencoesPrevidenciarias) && doc.retencoesPrevidenciarias.length > 0) {
                inssSigeo = numeroDeTexto(doc.retencoesPrevidenciarias[0].valorRetencao);
            }
            if (inssPdf !== null && inssPdf !== undefined && inssPdf > 0 &&
                arredondar2(inssPdf) !== arredondar2(inssSigeo || 0)) {
                resultado.divergencias.push(
                    `INSS: SIGEO ${inssSigeo === null ? '(vazio)' : fmt(inssSigeo)} × nota ${fmt(inssPdf)}`
                );
                resultado.camposDivergentes.push('inss');
            }
        }

        return resultado;
    }

    // Título e marcação das células de retenção quando não há XML.
    function _celulaRetencaoSemXML(conferencia, extra = '') {
        if (conferencia.semTexto) {
            return {
                vermelho: true,
                titulo: 'Documento sem XML e com PDF digitalizado (imagem): não foi possível conferir a nota. Verifique manualmente.'
            };
        }
        if (conferencia.avisosRetencao.length) {
            return {
                vermelho: true,
                titulo: `Sem XML — a planilha traz apenas o SIGEO. ${conferencia.avisosRetencao.join(' | ')}. Conferir e lançar à mão se for o caso.`
            };
        }
        return {
            titulo: extra || 'Documento sem XML — colunas de retenção da nota ficam em branco (não há fonte oficial).'
        };
    }

    // Tooltip da célula de retenções federais quando a fonte é o XML.
    function _tituloFederaisXML(ret) {
        const partes = [];
        if ((ret?.irrf !== null && ret?.irrf !== undefined) ||
            (ret?.contribuicoesSociais !== null && ret?.contribuicoesSociais !== undefined)) {
            partes.push(`IRRF: ${formatarValorOuVazio(ret.irrf) || '0,00'} + Contribuições sociais retidas: ${formatarValorOuVazio(ret.contribuicoesSociais) || '0,00'}`);
        }
        if(ret?.modelo==='NFS-e nacional') {
            if(ret.ibs!=null) partes.push('IBS: '+formatarValorOuVazio(ret.ibs));
            if(ret.cbs!=null) partes.push('CBS: '+formatarValorOuVazio(ret.cbs));
            partes.push(...(ret.avisosNacionais||[]));
        }
        if (ret?.modelo === 'NFCom') {
            partes.push('NFCom (modelo 62): soma das retenções de todos os itens da fatura.');
        }
        return partes.join(' | ');
    }

    // Fonte ÚNICA do número fiscal na colagem: exatamente o que o SIGEO trouxe em doc.numero.
    // XML, PDF e TRD/PROAD continuam podendo ser usados para conferência e localização,
    // mas nunca alteram o número que será levado para a planilha.
    function _numeroSIGEOExato(doc) {
        return (doc?.numero === null || doc?.numero === undefined) ? '' : String(doc.numero);
    }

    // Ao colar TSV no Google Sheets, uma sequência apenas numérica iniciada por zero
    // pode ser convertida automaticamente em número (ex.: 00123 -> 123). O apóstrofo
    // é o marcador de texto do Sheets e não aparece visualmente na célula; assim, o
    // conteúdo exibido permanece exatamente 00123.
    function _numeroSIGEOParaColagem(doc) {
        const numero = _numeroSIGEOExato(doc);
        if (!numero) return '';
        return /^0\d+$/.test(numero) ? `'${numero}` : numero;
    }

    function _numeroFiscalParaPlanilha(valor, doc = null) {
        const original = String(valor ?? '').trim();
        if (!original) return '';

        const digitos = _pSoDigitos(original);
        const notaTRD = _pNotaDeReferencia(doc?.trd?.notaCasada || '');
        const notaBusca = _pNotaDeReferencia(doc?.numeroFiscalNormalizado || '');

        // Quando o próprio TRD já confirmou a NF, ele é a evidência mais forte
        // para substituir uma chave interna longa exibida pelo SIGEO.
        if (notaTRD && digitos.length >= 10) return notaTRD;

        // Formato clássico da chave interna NFS-e: AAAA + zeros + número fiscal.
        if (/^20\d{2}0{5,}[1-9]\d{0,7}$/.test(digitos)) {
            return _pNotaDeReferencia(digitos) || original;
        }

        // Se a busca PROAD e a representação exibida convergem para a mesma NF,
        // usa a forma fiscal normalizada; nunca troca um número curto divergente.
        const refOriginal = _pNotaDeReferencia(original);
        if (notaBusca && refOriginal && notaBusca === refOriginal) return notaBusca;

        return original;
    }

    function montarLinhaServicos(doc) {
        const xml = doc?.xml || null;
        const ret = _retencoesXMLComEscalaSegura(doc);
        const ehMercadoria = doc?.destinoPlanilha === 'mercadoria';
        const conferencia = _conferenciaPDF(doc, { validarCnpj: !ehMercadoria });
        const alertaRetencao = xml ? null : _celulaRetencaoSemXML(conferencia);
        const nf = _dadosNotaPreferindoXML(doc, {
            validarCnpjXml: !ehMercadoria,
            validarDataXml: !ehMercadoria
        });
        const banco = _contaBancariaPartes(doc);

        // Nova validação em Serviços: INSS do XML × Retenção Previdenciária do SIGEO.
        // Mercadoria/NFCom permanece fora desta regra nesta versão.
        let retencaoSigeo = null;
        if (Array.isArray(doc?.retencoesPrevidenciarias) && doc.retencoesPrevidenciarias.length > 0) {
            retencaoSigeo = numeroDeTexto(doc.retencoesPrevidenciarias[0].valorRetencao);
        }
        const inssXml = (ret.inss === null || ret.inss === undefined) ? null : numeroDeTexto(ret.inss);
        const semAmbosINSS = (inssXml === null || inssXml === 0) && (retencaoSigeo === null || retencaoSigeo === 0);
        const divergeINSS = !ehMercadoria && !!xml && !semAmbosINSS &&
            arredondar2(inssXml || 0) !== arredondar2(retencaoSigeo || 0);

        const divergencias = nf.divergencias.concat(conferencia.divergencias);
        if (divergeINSS) {
            divergencias.push(`INSS: SIGEO ${retencaoSigeo === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(retencaoSigeo)} × XML ${inssXml === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(inssXml)}`);
        }
        if (!ehMercadoria && doc?.tomadorCnpj && doc?.tomadorOk === false) {
            divergencias.push(doc.tomadorConflito || `Tomador: NF informa ${doc.tomadorCnpj}${doc.tomadorNome ? ` - ${doc.tomadorNome}` : ''}`);
        }

        const avisos = [];
        if (!ehMercadoria && doc.avisoFonteTomador) avisos.push(doc.avisoFonteTomador);
        if (!ehMercadoria && !doc?.tomadorCnpj) avisos.push('Tomador não identificado automaticamente na nota.');
        if (conferencia.semTexto) avisos.push('PDF sem camada de texto: conferência manual necessária.');
        if (conferencia.avisosRetencao.length) avisos.push(...conferencia.avisosRetencao);
        const statusVisual = _montarStatusConferencia(divergencias, avisos);

        const tituloNota = divergencias.length
            ? `Divergência na conferência — ${divergencias.join(' | ')}. Conferir antes de liquidar.`
            : (conferencia.semTexto
                ? 'Documento sem XML e com PDF digitalizado (imagem): dados do SIGEO, sem conferência automática.'
                : '');

        const campos = new Set([...(nf.camposDivergentes || []), ...(conferencia.camposDivergentes || [])]);
        const fundoCampo = campo => campos.has(campo) ? CORES.VERMELHO_CLARO : '';
        const celInssNota = divergeINSS
            ? _cel('VER SIGEO', {
                vermelho: true,
                fundo: CORES.VERMELHO_CLARO,
                titulo: `Divergência de INSS — SIGEO: ${retencaoSigeo === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(retencaoSigeo)} × XML: ${inssXml === null ? '(vazio)' : Formatacao.formatarValorBrasileiro(inssXml)}. Conferir antes de liquidar.`
              })
            : _cel(formatarValorOuVazio(ret.inss), alertaRetencao || {});

        const celulasPlanilha = [
                _cel(_proadPrincipal(doc)),
                _tomadorCelula(doc),
                _cel(_numeroSIGEOExato(doc), { titulo: tituloNota, fundo: fundoCampo('numero') }),
                _cel(formatarValorOuVazio(nf.valor), {
                    titulo: [tituloNota, nf.avisoValor].filter(Boolean).join(' | '),
                    fundo: fundoCampo('valor')
                }),
                _cel(Formatacao.formatarDataBrasileira(nf.dataEmissao || ''), { titulo: tituloNota, fundo: fundoCampo('dataEmissao') }),
                _cel(Formatacao.formatarDataBrasileira(doc?.dataAteste || '')),
                _cel(obterCodigoNaturezaRendimento(doc)),
                _cel(formatarValorOuVazio(ret.federais), alertaRetencao || { titulo: _tituloFederaisXML(ret) }),
                celInssNota,
                _cel(formatarValorOuVazio(ret.issqnRetido), alertaRetencao || {}),
                _cel(banco.banco, { titulo: banco.bancoTitulo }),
                _cel(banco.agencia),
                _cel(banco.conta)
            ];
        const celulasCopiaPlanilha = [...celulasPlanilha];
        celulasCopiaPlanilha[2] = _cel(_numeroSIGEOParaColagem(doc), { titulo: tituloNota, fundo: fundoCampo('numero') });
        return {
            doc,
            statusVisual,
            // Colagem: Nº da NF vem sempre exatamente do SIGEO; inclui também os valores de centro de custos nas colunas AD/AE.
            celulasCopia: [...celulasCopiaPlanilha, ..._celulasCentroCustosCopia(doc)],
            // Tela: mantém apenas Instância e %, como antes.
            celulas: [...celulasPlanilha, ..._celulasCentroCustos(doc), ..._celulasTRD(doc, true)]
        };
    }

    // ─── Unimed ─────────────────────────────────────────────────────────────
    function documentoEUnimed(doc) {
        const cnpj = String(doc?.fornecedor?.documento || '').replace(/\D/g, '');
        return cnpj.startsWith(CNPJ_RAIZ_UNIMED);
    }

    /**
     * Lê CONTRATO e tipo (mensalidade × coparticipação) da descrição do serviço.
     * Ex.: "CONTRATO: 00339763 - Mensalidade: 07/2026 - Assistencia Medica ..."
     *      "CONTRATO: 00339755 - Referencia 07/2026 - COPARTICIPACAO/CUSTO OPERACIONAL ..."
     */
    function extrairContratoDescricaoUnimed(doc) {
        const candidatos = [
            doc?.xml?.descricaoServico,
            doc?.xml?.servico?.discriminacao,
            doc?.pdf?.textoCompleto,
            doc?.pdfTexto,
            doc?.xml?.xmlCompleto
        ].filter(Boolean).map(String);

        for (const texto of candidatos) {
            const mContrato = texto.match(/CONTRATO\s*:?\s*0*(\d{4,})/i);
            if (!mContrato) continue;

            const contrato = mContrato[1];
            // Recorta o trecho após o contrato para não pegar palavra de outro bloco.
            const trecho = texto.slice(mContrato.index, mContrato.index + 400);
            let tipo = '';
            if (/COPARTICIPA[CÇ][AÃ]O/i.test(trecho)) tipo = 'coparticipacao';
            else if (/MENSALIDADE/i.test(trecho)) tipo = 'mensalidade';

            const mapa = CONTRATOS_UNIMED[contrato];
            const descricao = (mapa && tipo) ? mapa[tipo] : '';

            if (!descricao) {
                console.warn(`[SIGEO Unimed] Contrato ${contrato} (tipo="${tipo || 'não identificado'}") sem descrição cadastrada em CONTRATOS_UNIMED.`);
            }
            return { contrato, tipo, descricao };
        }

        console.warn('[SIGEO Unimed] Não foi possível localizar "CONTRATO:" na descrição do documento.', doc?.uuid);
        return { contrato: '', tipo: '', descricao: '' };
    }

    function montarLinhaUnimed(doc) {
        const banco = _contaBancariaPartes(doc);
        const ret = doc?.xml?.retencoes || {};
        const { contrato, descricao } = extrairContratoDescricaoUnimed(doc);
        const cc = _centroCustosPartes(doc);
        const tituloCC = _tituloCentroCustos(cc);

        const celulas = [
                _cel(_proadPrincipal(doc)),
                _cel(Formatacao.formatarCNPJApenasNumeros(doc?.fornecedor?.documento)),
                _tomadorCelula(doc),
                _cel(_numeroSIGEOExato(doc)),
                _cel(formatarValorOuVazio(doc?.valor)),
                _cel(Formatacao.formatarDataBrasileira(doc?.dataEmissao || '')),
                _cel(Formatacao.formatarDataBrasileira(doc?.dataAteste || '')),
                _cel(obterCodigoNaturezaRendimento(doc)),
                _cel(banco.banco, { titulo: banco.bancoTitulo }),
                _cel(banco.agencia),
                _cel(banco.conta),
                _cel(contrato),
                _cel(descricao, {
                    vermelho: !descricao,
                    titulo: descricao ? '' : 'Descrição não identificada — confira o contrato e o tipo (mensalidade/coparticipação) na nota.'
                }),
                // Tributos da nota (do XML): IRRF + contribuições sociais retidas,
                // base de cálculo do ISSQN e ISSQN retido.
                _cel(formatarValorOuVazio(ret.federais), {
                    titulo: (ret.irrf !== null && ret.irrf !== undefined) || (ret.contribuicoesSociais !== null && ret.contribuicoesSociais !== undefined)
                        ? `IRRF: ${formatarValorOuVazio(ret.irrf) || '0,00'} + Contribuições sociais retidas: ${formatarValorOuVazio(ret.contribuicoesSociais) || '0,00'}`
                        : ''
                }),
                _cel(formatarValorOuVazio(ret.baseISSQN)),
                _cel(formatarValorOuVazio(ret.issqnRetido)),
                // Centro de custos: valores rateados entre 1ª e 2ª instância.
                // Unimed permanece com o layout da v11.13.3, sem colunas TRD adicionais.
                _cel(_formatarValorCentroCusto(cc.v1, cc.temDados), { titulo: tituloCC, vermelho: !cc.temDados }),
                _cel(_formatarValorCentroCusto(cc.v2, cc.temDados), { titulo: tituloCC, vermelho: !cc.temDados })
            ];
        const celulasCopia = [...celulas];
        celulasCopia[3] = _cel(_numeroSIGEOParaColagem(doc));
        return { doc, celulas, celulasCopia };
    }

    // ─── Renderização: tela, TSV e HTML de colagem ──────────────────────────
    function _htmlBotoesDoc(doc) {
        const botaoXML = doc?.xml ? htmlBotaoXML(doc.uuid) : '';
        const botaoPDF = doc?.pdf ? htmlBotaoPDF(doc.uuid) : '';
        return `${botaoPDF}${botaoXML}`;
    }

    function montarTabelaSaida(colunas, linhas, opcoes = {}) {
        const idCopiar = opcoes.idCopiar || 'copiar-tudo';
        const titulo = opcoes.titulo || '';
        const total = linhas.length;
        const textoCopiar = opcoes.textoCopiar || '📋 Copiar bloco do robô';
        const botoesExtrasHtml = (opcoes.botoesExtras || []).map(b => `
            <button id="${escaparAtributo(b.id)}" mat-raised-button="" color="primary"
                    title="${escaparAtributo(b.title || '')}"
                    class="mat-focus-indicator mat-raised-button mat-button-base" style="margin-left:6px;">
                ${escaparHtml(b.texto)}
            </button>`).join('');
        const notaCopiaHtml = opcoes.notaCopia
            ? `<div style="margin-top:7px;font-size:12px;color:#555;">${escaparHtml(opcoes.notaCopia)}</div>` : '';

        const exibirStatus = !!opcoes.exibirStatus;
        const thStatus = exibirStatus
            ? '<th class="mat-header-cell cdk-header-cell" style="position:sticky;left:0;z-index:4;background:white;min-width:112px;">Status</th>'
            : '';
        const theadPadrao = `
            <tr class="mat-header-row cdk-header-row">
                ${thStatus}
                ${colunas.map(c => `<th class="mat-header-cell cdk-header-cell">${escaparHtml(c)}</th>`).join('')}
                <th class="mat-header-cell cdk-header-cell">Ações</th>
            </tr>`;

        const corpo = linhas.map(l => {
            const tds = l.celulas.map(c => {
                const estilos = [];
                if (c.vermelho) estilos.push('color:#c62828;font-weight:800;box-shadow:inset 0 -3px 0 #c62828;');
                if (c.fundo) estilos.push(`background-color:${c.fundo};`);
                const attrTitulo = c.titulo ? ` title="${escaparAtributo(c.titulo)}"` : '';
                const attrEstilo = estilos.length ? ` style="${estilos.join('')}"` : '';
                return `<td class="mat-cell cdk-cell"${attrTitulo}${attrEstilo}>${c.html || escaparHtml(c.texto)}</td>`;
            }).join('');
            const status = l.statusVisual || _montarStatusConferencia();
            const corStatus = _corStatusLinha(status);
            const tdStatus = exibirStatus
                ? `<td class="mat-cell cdk-cell" style="position:sticky;left:0;z-index:2;background:white;border-left:5px solid ${corStatus};box-shadow:2px 0 4px rgba(0,0,0,.05);">${_htmlStatusConferencia(status)}</td>`
                : '';
            const fundoLinha = status.nivel === 'erro'
                ? 'background:linear-gradient(90deg,rgba(198,40,40,.055),rgba(255,255,255,0) 32%);'
                : status.nivel === 'alerta'
                    ? 'background:linear-gradient(90deg,rgba(249,168,37,.055),rgba(255,255,255,0) 32%);'
                    : '';
            return `
                <tr class="mat-row cdk-row" style="${fundoLinha}">${tdStatus}${tds}<td class="mat-cell cdk-cell">${_htmlBotoesDoc(l.doc)}</td></tr>
                <tr class="mat-row cdk-row" id="visualizacao-inline-${l.doc.uuid}" style="display:none;">
                    <td colspan="${colunas.length + 1 + (exibirStatus ? 1 : 0)}" style="padding:5px 1px;max-width:1px;width:100%" id="conteudo-visualizacao-${l.doc.uuid}"></td>
                </tr>`;
        }).join('');

        return `
            <section style="margin-bottom:24px;">
                <h3 style="margin:6px 0;">${escaparHtml(titulo)}${titulo ? ' — ' : ''}${total} documento${total > 1 ? 's' : ''}</h3>
                <button id="${idCopiar}" mat-raised-button="" color="accent"
                        class="mat-focus-indicator mat-raised-button mat-button-base mat-accent ng-star-inserted">
                    ${escaparHtml(textoCopiar)}
                </button>
                ${botoesExtrasHtml}
                ${notaCopiaHtml}
                <div style="overflow-x:auto;width:100%;">
                    <table class="mat-table cdk-table mat-elevation-z8 sigeo-tabela-saida"
                           style="margin-top:10px;width:max-content;border-collapse:collapse;">
                        <thead>${opcoes.theadHtml || theadPadrao}</thead>
                        <tbody>${corpo}</tbody>
                    </table>
                </div>
            </section>`;
    }

    function gerarCopiaTSV(linhas) {
        return linhas.map(l => (l.celulasCopia || l.celulas).map(c => c.texto).join('\t')).join('\n');
    }

    function ligarBotaoCopiar(idBotao, linhas) {
        const botao = document.getElementById(idBotao);
        if (!botao) {
            console.warn(`[SIGEO] Botão de cópia id=${idBotao} não localizado.`);
            return;
        }
        // Cópia só de valores (TSV): a planilha de destino mantém preenchimento,
        // bordas, fonte e formatos de número intactos. A divergência de INSS é
        // sinalizada pelo texto "VER SIGEO" nas duas células envolvidas.
        botao.onclick = () => copiarClipboard(gerarCopiaTSV(linhas));
    }

    function ligarBotoesVisualizacao(linhas) {
        linhas.forEach(({ doc }) => {
            const btnXml = document.getElementById(`botao-xml-${doc.uuid}`);
            if (btnXml) btnXml.addEventListener('click', () => mostrarVisualizacaoDoc('xml', doc.uuid));
            const btnPdf = document.getElementById(`botao-pdf-${doc.uuid}`);
            if (btnPdf) btnPdf.addEventListener('click', () => mostrarVisualizacaoDoc('pdf', doc.uuid));
        });
    }

    function montarModalSaida({ id, titulo, secoesHtml }) {
        const modalProgresso = document.getElementById('modal-progresso-sigeo');
        if (modalProgresso) modalProgresso.remove();

        const anterior = document.getElementById(id);
        if (anterior) anterior.remove();

        const modal = document.createElement('div');
        modal.id = id;
        modal.innerHTML = `
            <div style="position:fixed; inset:0; background:rgba(0,0,0,0.7); z-index:999999; display:flex; align-items:center; justify-content:center; padding:8px;">
                <div style="background:white; border-radius:8px; width:100%; max-width:99vw; max-height:95vh; overflow-y:auto; padding:16px; font-family:Arial, sans-serif;">
                    <header style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                        <h2 style="margin:0;">${titulo}</h2>
                        <button id="${id}-fechar" style="font-size:20px; background:none; border:none; cursor:pointer;">✕</button>
                    </header>
                    ${secoesHtml}
                    <mat-dialog-actions class="mat-dialog-actions">
                        <button id="${id}-fechar-inferior" class="mat-focus-indicator mat-raised-button mat-button-base" type="button">
                            <span class="mat-button-wrapper">Fechar</span>
                        </button>
                    </mat-dialog-actions>
                </div>
            </div>`;

        document.body.appendChild(modal);
        document.getElementById(`${id}-fechar`).onclick = () => modal.remove();
        document.getElementById(`${id}-fechar-inferior`).onclick = () => modal.remove();
        return modal;
    }

    // ─── Modais ─────────────────────────────────────────────────────────────
    async function exibirModalServicos() {
        const unimed = documentosProcessados.filter(documentoEUnimed);
        const demais = documentosProcessados.filter(d => !documentoEUnimed(d));
        const mercadoriaDocs = demais.filter(d => d.destinoPlanilha === 'mercadoria');
        const servicosDocs = demais.filter(d => d.destinoPlanilha !== 'mercadoria');

        const linhasUnimed = unimed.map(montarLinhaUnimed);
        const linhasServicos = servicosDocs.map(montarLinhaServicos);
        const linhasMercadoria = mercadoriaDocs.map(montarLinhaServicos);

        if (documentosProcessados.length === 0) {
            montarModalSaida({
                id: 'modal-servicos-sigeo',
                titulo: '🔧 Documentos processados de Serviços',
                secoesHtml: '<mat-card>ℹ️ Nenhum documento de serviços.</mat-card>'
            });
            return;
        }

        let secoes = '';
        if (linhasUnimed.length) {
            secoes += montarTabelaSaida(COLUNAS_UNIMED, linhasUnimed, {
                idCopiar: 'copiar-tudo-unimed', titulo: '🏥 Unimed'
            });
        }
        if (linhasServicos.length) {
            secoes += montarTabelaSaida(COLUNAS_SERVICOS, linhasServicos, {
                idCopiar: 'copiar-tudo-servicos',
                titulo: linhasUnimed.length || linhasMercadoria.length ? '🔧 Serviços' : '',
                textoCopiar: '📋 Copiar para planilha — 1 colagem',
                notaCopia: 'Cole uma única vez a partir de “Responsável pela Análise”. O robô coloca o analista e, logo depois, Viviane Renata como conferente. Antes desse ponto ficam apenas os campos que não vêm do robô.',
                exibirStatus: true
            });
        }
        if (linhasMercadoria.length) {
            secoes += montarTabelaSaida(COLUNAS_SERVICOS, linhasMercadoria, {
                idCopiar: 'copiar-tudo-mercadoria-processada',
                titulo: '📦 Água / Correios / Energia / Mercadoria / Telefonia',
                textoCopiar: '📋 Copiar para planilha — 1 colagem',
                notaCopia: 'Cole uma única vez a partir de “Responsável pela Análise”. O robô coloca o analista e, logo depois, Viviane Renata como conferente. O bloco é contínuo, de I até AE; a última assinatura do TRD entra em Data Recbto Definitivo (R).'
            });
        }

        montarModalSaida({ id: 'modal-servicos-sigeo', titulo: '🔧 Documentos processados', secoesHtml: secoes });

        if (linhasUnimed.length) ligarBotaoCopiar('copiar-tudo-unimed', linhasUnimed);
        if (linhasServicos.length) {
            ligarBotaoColagemPlanilha('copiar-tudo-servicos', servicosDocs, 'servicos');
        }
        if (linhasMercadoria.length) {
            ligarBotaoColagemPlanilha('copiar-tudo-mercadoria-processada', mercadoriaDocs, 'mercadoria');
        }
        ligarBotoesVisualizacao([...linhasUnimed, ...linhasServicos, ...linhasMercadoria]);
    }

    async function exibirModalManutençãoPredial() {
        const linhas = documentosProcessados.map(montarLinhaManutencao);

        if (linhas.length === 0) {
            montarModalSaida({
                id: 'modal-manutenção-predial',
                titulo: '👷 Documentos processados de Manutenção predial',
                secoesHtml: '<mat-card>ℹ️ Não foram selecionados documentos fiscais de manutenção predial.</mat-card>'
            });
            return;
        }

        // Cabeçalho em duas linhas, com o agrupamento "Retenção Previdenciária"
        const semGrupo = COLUNAS_MANUTENCAO.filter(c => !/INSS SIGEO$/.test(c));
        const antesDoGrupo = semGrupo.slice(0, 6);   // até "Data do Ateste"
        const depoisDoGrupo = semGrupo.slice(6);     // do "Código Natureza de rendimento" em diante
        const theadHtml = `
            <tr class="mat-header-row cdk-header-row">
                <th rowspan="2" class="mat-header-cell cdk-header-cell" style="position:sticky;left:0;z-index:4;background:white;min-width:112px;">Status</th>
                ${antesDoGrupo.map(c => `<th rowspan="2" class="mat-header-cell cdk-header-cell">${escaparHtml(c)}</th>`).join('')}
                <th colspan="2" class="mat-header-cell cdk-header-cell" style="text-align:center;">Retenção Previdenciária</th>
                ${depoisDoGrupo.map(c => `<th rowspan="2" class="mat-header-cell cdk-header-cell">${escaparHtml(c)}</th>`).join('')}
                <th rowspan="2" class="mat-header-cell cdk-header-cell">Ações</th>
            </tr>
            <tr class="mat-header-row cdk-header-row">
                <th class="mat-header-cell cdk-header-cell">Base Cálculo INSS SIGEO</th>
                <th class="mat-header-cell cdk-header-cell">Retenção total INSS SIGEO</th>
            </tr>`;

        montarModalSaida({
            id: 'modal-manutenção-predial',
            titulo: '👷 Documentos processados de Manutenção predial',
            secoesHtml: montarTabelaSaida(COLUNAS_MANUTENCAO, linhas, {
                idCopiar: 'copiar-tudo',
                theadHtml,
                textoCopiar: '📋 Copiar para planilha — 1 colagem',
                notaCopia: 'Cole uma única vez a partir de “Responsável pela Análise”. O robô coloca o analista e, logo depois, Viviane Renata como conferente. O bloco é contínuo e contém somente campos do robô. Hora da assinatura e DOC ficam apenas na conferência visual.',
                exibirStatus: true
            })
        });

        ligarBotaoColagemPlanilha('copiar-tudo', documentosProcessados, 'manutencao');
        ligarBotoesVisualizacao(linhas);
    }


    function htmlBotaoXML(uuid) {
        return `
            <button id="botao-xml-${uuid}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-uuid="${uuid}" data-tipodoc="xml">
                                    <span class="mat-button-wrapper">
                                        <mat-icon role="img" class="mat-icon notranslate icon_xml sidof-font mat-icon-no-color" aria-hidden="true" title="Visualizar abaixo o XML do documento fiscal">description</mat-icon>
                                    </span>
                                </button>`;
    }

    function htmlBotaoPDF(uuid) {
        return `<button id="botao-pdf-${uuid}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-uuid="${uuid}" data-tipodoc="pdf">
                                    <span class="mat-button-wrapper">
                                        <mat-icon role="img" class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true" title="Visualizar abaixo o PDF do documento fiscal">picture_as_pdf</mat-icon>
                                    </span>
                                </button>`;
    }

    function htmlBotaoContasBancarias(uuid, idFornecedor) {
        return `
            <button id="botao-contas-bancarias-${uuid}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-id-fornecedor="${idFornecedor}"
                                    data-uuid="${uuid}" data-tipo-acao="contas-bancarias" title="Contas Bancárias">
                                    <span class="mat-button-wrapper">
                                        <mat-icon role="img" class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true">money</mat-icon>
                                    </span>
                                </button>`;
    }

    function htmlBotaoNaturezaRendimentos(uuid, idFornecedor) {
        return `
            <button id="botao-natureza-rendimentos-${uuid}" type="button"
                                    class="mat-focus-indicator mat-tooltip-trigger mat-button mat-icon-button mat-button-base"
                                    data-id-fornecedor="${idFornecedor}"
                                    data-uuid="${uuid}" data-tipo-acao="natureza-rendimentos" title="Natureza de Rendimentos">
                                    <span class="mat-button-wrapper">
                                        <mat-icon role="img" class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true">request_quote</mat-icon>
                                    </span>
                                </button>`;
    }

    function compararSIGEOComDadosReciboAluguel(nomeCampo, valorSIGEO, valorReciboAluguel) {
        let resultadoComparacao = {
            icone: '',
            mensagem: '',
            corStatus: ''
        };

        if (valorReciboAluguel != valorSIGEO) {
            resultadoComparacao.mensagem = `Campo ${nomeCampo} divergente entre SIGEO e Recibo de Aluguel:\nSIGEO: ${valorSIGEO}\nRecibo de Aluguel: ${valorReciboAluguel}`;
            resultadoComparacao.icone = 'question_mark';
            resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
        }
        else {
            resultadoComparacao.mensagem = `Campo ${nomeCampo} SIGEO igual ao Recibo de Aluguel :\nSIGEO: ${valorSIGEO}\nRecibo de Aluguel: ${valorReciboAluguel}`;
            resultadoComparacao.icone = 'check_circle';
            resultadoComparacao.corStatus = CORES.VERDE_CLARO;
        }


        return resultadoComparacao;
    }

    function compararSIGEOComDadosDaNF(nomeCampo, valorSIGEO, valorPDF, valorXML) {

        let resultadoComparacao = {
            icone: '',
            mensagem: '',
            corStatus: ''
        };

        if (!valorPDF && !valorXML) {
            resultadoComparacao.icone = 'info';
            resultadoComparacao.mensagem = `Campo ${nomeCampo} encontrado apenas no SIGEO.`;
            resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            return resultadoComparacao;
        }

        if (valorPDF && valorXML) {
            // Caso possua PDF e nota, privilegia XML, por ser um dado semi estruturado, ao passo que PDF é não estruturado
            let valorReferencia = valorXML;

            if (valorPDF != valorXML) {

                if (valorReferencia != valorSIGEO) {
                    if (valorSIGEO != valorPDF) {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} divergente entre todas as fontes:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                        resultadoComparacao.icone = 'question_mark';
                        resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                    }
                    else {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre SIGEO e PDF, com XML diferente:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                        resultadoComparacao.icone = 'info';
                        resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
                    }
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre XML e SIGEO apenas. PDF divergente :\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                    resultadoComparacao.icone = 'info';
                    resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
                }
            }
            else {
                if (valorReferencia != valorSIGEO) {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} divergente entre SIGEO e PDF/XML:\nSIGEO: ${valorSIGEO}\nXML e PDF: ${valorReferencia}`;
                    resultadoComparacao.icone = 'question_mark';
                    resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre PDF e XML com SIGEO:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
        }
        else {
            if (!valorPDF) {
                let valorReferencia = valorXML;

                if (valorReferencia != valorSIGEO) {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} ausente no PDF e divergente entre SIGEO e XML:\nSIGEO: ${valorSIGEO}\nXML: ${valorReferencia}`;
                    resultadoComparacao.icone = 'question_mark';
                    resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} SIGEO igual ao XML, PDF ausente :\nSIGEO: ${valorSIGEO}\nXML: ${valorReferencia}`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
            else {
                if (!valorXML) {
                    let valorReferencia = valorPDF;

                    if (valorReferencia != valorSIGEO) {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} ausente no XML e divergente entre SIGEO e PDF:\nSIGEO: ${valorSIGEO}\nPDF: ${valorReferencia}`;
                        resultadoComparacao.icone = 'question_mark';
                        resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                    }
                    else {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} SIGEO igual ao PDF, XML ausente :\nSIGEO: ${valorSIGEO}\nPDF: ${valorReferencia}`;
                        resultadoComparacao.icone = 'check_circle';
                        resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                    }
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} capturado apenas no SIGEO. PDF e XML ausentes`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
        }

        return resultadoComparacao;
    }

    function compararXMLePdfNFManutençãoPredial(nomeCampo, valorPDF, valorXML) {
        let resultadoComparacao = {
            icone: '',
            mensagem: '',
            corStatus: ''
        };

        if (!valorPDF && !valorXML) {
            resultadoComparacao.icone = 'info';
            resultadoComparacao.mensagem = `Campo ${nomeCampo} ausente no PDF e XML.`;
            resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            return resultadoComparacao;
        }

        if (valorPDF && valorXML) {
            if (valorPDF != valorXML) {
                resultadoComparacao.mensagem = `Campo ${nomeCampo} inexistente no SIGEO com valor diferente entre XML e PDF:\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                resultadoComparacao.icone = 'info';
                resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            }
            else {
                resultadoComparacao.mensagem = `Campo ${nomeCampo} inexistente no SIGEO igual entre PDF e XML:\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                resultadoComparacao.icone = 'check_circle';
                resultadoComparacao.corStatus = CORES.VERDE_CLARO;
            }
        }
        else {
            if (!valorPDF) {
                resultadoComparacao.mensagem = `Campo ${nomeCampo} inexistente no SIGEO ausente no PDF, presente apenas no XML:\nXML: ${valorXML}`;
                resultadoComparacao.icone = 'info';
                resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            }
            else {
                resultadoComparacao.mensagem = `Campo ${nomeCampo} inexistente no SIGEO ausente no XML, presente apenas no PDF:\PDF: ${valorPDF}`;
                resultadoComparacao.icone = 'info';
                resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            }
        }

        return resultadoComparacao;
    }

    function compararSIGEOComDadosDaNFXMLManutençãoPredial(nomeCampo, valorSIGEO, valorPDF, valorXML) {

        let resultadoComparacao = {
            icone: '',
            mensagem: '',
            corStatus: ''
        };

        if (!valorPDF && !valorXML) {
            resultadoComparacao.icone = 'info';
            resultadoComparacao.mensagem = `Campo ${nomeCampo} encontrado apenas no SIGEO.`;
            resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
            return resultadoComparacao;
        }

        if (valorPDF && valorXML) {
            // Caso possua PDF e nota, privilegia XML, por ser um dado semi estruturado, ao passo que PDF é não estruturado
            let valorReferencia = valorXML;

            if (valorPDF != valorXML) {

                if (valorReferencia != valorSIGEO) {
                    if (valorSIGEO != valorPDF) {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} divergente entre todas as fontes:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                        resultadoComparacao.icone = 'question_mark';
                        resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                    }
                    else {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre SIGEO e PDF, com XML diferente:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                        resultadoComparacao.icone = 'info';
                        resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
                    }
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre XML e SIGEO apenas. PDF divergente :\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                    resultadoComparacao.icone = 'info';
                    resultadoComparacao.corStatus = CORES.AMARELO_CLARO;
                }
            }
            else {
                if (valorReferencia != valorSIGEO) {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} divergente entre SIGEO e PDF/XML:\nSIGEO: ${valorSIGEO}\nXML e PDF: ${valorReferencia}`;
                    resultadoComparacao.icone = 'question_mark';
                    resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} igual entre PDF e XML com SIGEO:\nSIGEO: ${valorSIGEO}\nXML: ${valorXML}\nPDF: ${valorPDF}`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
        }
        else {
            if (!valorPDF) {
                let valorReferencia = valorXML;

                if (valorReferencia != valorSIGEO) {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} ausente no PDF e divergente entre SIGEO e XML:\nSIGEO: ${valorSIGEO}\nXML: ${valorReferencia}`;
                    resultadoComparacao.icone = 'question_mark';
                    resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} SIGEO igual ao XML, PDF ausente :\nSIGEO: ${valorSIGEO}\nXML: ${valorReferencia}`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
            else {
                if (!valorXML) {
                    let valorReferencia = valorPDF;

                    if (valorReferencia != valorSIGEO) {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} ausente no XML e divergente entre SIGEO e PDF:\nSIGEO: ${valorSIGEO}\PDF: ${valorReferencia}`;
                        resultadoComparacao.icone = 'question_mark';
                        resultadoComparacao.corStatus = CORES.VERMELHO_CLARO;
                    }
                    else {
                        resultadoComparacao.mensagem = `Campo ${nomeCampo} SIGEO igual ao PDF, XML ausente :\nSIGEO: ${valorSIGEO}\PDF: ${valorReferencia}`;
                        resultadoComparacao.icone = 'check_circle';
                        resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                    }
                }
                else {
                    resultadoComparacao.mensagem = `Campo ${nomeCampo} capturado apenas no SIGEO. PDF e XML ausentes`;
                    resultadoComparacao.icone = 'check_circle';
                    resultadoComparacao.corStatus = CORES.VERDE_CLARO;
                }
            }
        }

        return resultadoComparacao;
    }


    function gerarIconeComValidacao(nomeCampo, chaveCampo, dadosSIGEO, dadosPDF, dadosXML, tipo = 'aluguel') {

        let validacao;

        switch (tipo) {
            case 'credenciado':
                validacao = compararSIGEOComDadosDaNF(nomeCampo, dadosSIGEO[chaveCampo], dadosPDF[chaveCampo], dadosXML[chaveCampo]);
                break;
            case 'aluguel':
                validacao = compararSIGEOComDadosReciboAluguel(nomeCampo, dadosSIGEO[chaveCampo], dadosPDF[chaveCampo]);
                break;
            case 'manutenção-predial':
                validacao = compararSIGEOComDadosDaNFXMLManutençãoPredial(nomeCampo, dadosSIGEO[chaveCampo], dadosPDF[chaveCampo], dadosXML[chaveCampo]);
                break;
        }

        let icone = `<mat-icon class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true"
                                style=" font-size: 18px; vertical-align: middle;"
                                title="${validacao.mensagem}">
                                ${validacao.icone}
                            </mat-icon>`;
        return { icone: icone, validacao: validacao };
    }

    function gerarIconeComValidacaoXmlPdfApenas(nomeCampo, chaveCampo, dadosPDF, dadosXML, tipo = 'aluguel') {

        let validacao;

        switch (tipo) {
            case 'credenciado':
                validacao = compararSIGEOComDadosDaNF(nomeCampo, dadosSIGEO[chaveCampo], dadosPDF[chaveCampo], dadosXML[chaveCampo]);
                break;
            case 'aluguel':
                validacao = compararSIGEOComDadosReciboAluguel(nomeCampo, dadosSIGEO[chaveCampo], dadosPDF[chaveCampo]);
                break;
            case 'manutenção-predial':
                validacao = compararXMLePdfNFManutençãoPredial(nomeCampo, dadosPDF[chaveCampo], dadosXML[chaveCampo]);
                break;
        }

        let icone = `<mat-icon class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color" aria-hidden="true"
                                style=" font-size: 18px; vertical-align: middle;"
                                title="${validacao.mensagem}">
                                ${validacao.icone}
                            </mat-icon>`;
        return { icone: icone, validacao: validacao };
    }

    // Campos de TRD para os modais legados (montados em HTML direto).
    // Mesma informação das colunas dos módulos novos: sem validação, só traz.
    function _trdParaHtml(doc) {
        const t = doc?.trd;
        if (!t || !t.encontrado) {
            const motivo = t?.motivo || 'TRD não consultado';
            const attrs = ` style="background-color:${CORES.AMARELO_CLARO};"`
                + ` title="${escaparAtributo('TRD não localizado: ' + motivo)}"`;
            return {
                solicitacao: '', competencia: '', assinatura: '', documento: 'TRD não localizado',
                attrs, attrsSolicitacao: attrs
            };
        }

        const solicitacao = _pProc(t.solicitacaoProvidencia || '') || '';
        const detalhe = [
            solicitacao ? `Solicitação de Providência: ${solicitacao}${t.solicitacaoSituacao ? ` [${t.solicitacaoSituacao}]` : ''}` : '',
            t.ondeEstava ? `Encontrado em: ${t.ondeEstava}` : '',
            t.descricao || '',
            t.contrato ? `Contrato ${t.contrato}` : '',
            t.fornecedor || '',
            t.notas?.length ? `Nota(s) no TRD: ${t.notas.join(', ')}` : '',
            t.assinaturas?.length
                ? 'Assinaturas: ' + t.assinaturas.map(a => `${a.nome || '?'} (${a.data || 's/ data'})`).join(' · ')
                : '',
            t.avisoNota || '',
            t.avisoCnpj || ''
        ].filter(Boolean).join(' | ');
        const incerto = !!t.avisoNota || !!t.avisoCnpj || t.semTexto;
        const attrs = (incerto ? ` style="background-color:${CORES.AMARELO_CLARO};"` : '')
            + ` title="${escaparAtributo(detalhe)}"`;
        const attrsSolicitacao = solicitacao
            ? attrs
            : ` style="background-color:${CORES.AMARELO_CLARO};"`
                + ` title="${escaparAtributo('TRD localizado, mas a Solicitação de Providência referente à NF não foi identificada com segurança.')}"`;
        return {
            solicitacao: escaparHtml(solicitacao),
            competencia: escaparHtml(t.competencia || ''),
            assinatura: escaparHtml(t.ultimaAssinatura || ''),
            documento: escaparHtml(`DOC ${t.docNumero || '?'} @ ${t.proadConsultado || ''}`),
            attrs, attrsSolicitacao
        };
    }

    function gerarLinhasPreviewPorGrupo(docs) {
        return docs.map((doc) => {
            const trd = _trdParaHtml(doc);

            const dadosPDF = {
                cnpj: Formatacao.formatarCNPJComPontuacao(doc?.pdf?.cnpj),
                valorNF: doc?.pdf?.valorServicos,
                numeroNF: doc?.pdf?.numero,
                dataEmissaoNF: Formatacao.formatarDataBrasileira(doc?.pdf?.dataEmissao)
            };

            const dadosXML = {
                cnpj: Formatacao.formatarCNPJComPontuacao(doc?.xml?.cnpj),
                valorNF: doc?.xml?.valorServicos,
                numeroNF: doc?.xml?.numero,
                dataEmissaoNF: Formatacao.formatarDataBrasileira(doc?.xml?.dataEmissao)
            };

            const dadosSIGEO = {
                cnpj: Formatacao.formatarCNPJComPontuacao(doc?.fornecedor.documento),
                valorNF: doc.valorDocumento,
                numeroNF: doc.numero,
                dataEmissaoNF: Formatacao.formatarDataBrasileira(doc.dataEmissao)
            }

            logDebug(`Dados para comparação das fontes - Doc:`, doc);
            logDebug(`Dados para comparação das fontes - SIGEO:`, dadosSIGEO);
            logDebug(`Dados para comparação das fontes - XML:`, dadosXML);
            logDebug(`Dados para comparação das fontes - PDF:`, dadosPDF);

            const cnpj = Formatacao.formatarCNPJComPontuacao(doc?.fornecedor.documento || doc.xml?.cnpj || '');

            const especialidade = doc.especialidade || ''; // Modifique para seu campo real
            const valorBruto = Formatacao.formatarValorBrasileiro(doc.valorDocumento || '0.00');
            const valorPrimeiroGrau = Formatacao.formatarValorBrasileiro(doc?.ateste?.valorPrimeiroGrau || '0.00');
            const valorSegundoGrau = Formatacao.formatarValorBrasileiro(doc?.ateste?.valorSegundoGrau || '0.00');
            const numeroNF = doc.numero || doc.xml?.numero || '';
            const dataEmissao = Formatacao.formatarDataBrasileira(doc.dataEmissao || doc.xml?.dataEmissao || '');
            const dataAteste = doc.dataAteste || ''; // Modifique para seu campo real, ou reforce valor vazio
            const aliquotaISS = doc.aliquotaISS && !isNaN(doc.aliquotaISS) ? `${Formatacao.formatarValorBrasileiro(doc.aliquotaISS * 100)}% ` : '';
            const municipioISS = doc.municipioISS;
            let itemBanco = obterContaBancariaParaSaida(doc);
            const contasBancarias = Array.isArray(doc?.dadosBancarios) ? doc.dadosBancarios : [];
            const contasAtivas = contasBancarias.filter(c => !!c?.ativa);
            const qtdContasAtivas = contasAtivas.length;

            let botaoXML = '';

            let botaoPDF = '';

            if (doc.xml) {
                botaoXML = htmlBotaoXML(doc.uuid);
            }

            if (doc.pdf) {
                botaoPDF = htmlBotaoPDF(doc.uuid);
            }

            const naturezaRendimento = obterNaturezaRendimento(doc);
            const codigoNaturezaRendimento = obterCodigoNaturezaRendimento(doc);

            let banco = '';
            let agencia = '';
            let conta = '';
            let codigoBanco = '';

            if (itemBanco) {
                banco = itemBanco.agencia.banco.sigla;
                codigoBanco = itemBanco.agencia.banco.id;
                agencia = `${itemBanco.agencia.codigo.toString().length < 4 ? itemBanco.agencia.codigo.toString().padStart(4, '0') : itemBanco.agencia.codigo.toString()}`;
                let digitoVerificador = (itemBanco.digitoVerificador != null && itemBanco.digitoVerificador !== '') ? `-${itemBanco.digitoVerificador}` : '';
                conta = `${itemBanco.numero}${digitoVerificador}`;
            }

            let botaoContasBancarias = contasBancarias.length ? htmlBotaoContasBancarias(doc.uuid, doc.fornecedor.id) : '';
            let botaoNaturezaRendimentos = naturezaRendimento ? htmlBotaoNaturezaRendimentos(doc.uuid, doc.fornecedor.id) : '';

            // Bloco visualização inline oculto (td's com colspan total)
            const blocoVisualizacao = `
                <tr  class="mat-row cdk-row" id = "visualizacao-inline-${doc.uuid}" style = "display:none;" >
                    <td colspan="21" style="padding: 5px 1px;max-width:1px;width:100%" id="conteudo-visualizacao-${doc.uuid}"></td>
                                            </tr >
                `;


            let { icone: iconeCNPJ, validacao: validacaoCNPJ } = gerarIconeComValidacao('CNPJ', 'cnpj', dadosSIGEO, dadosPDF, dadosXML, 'credenciado');
            let { icone: iconeValorNF, validacao: validacaoValor } = gerarIconeComValidacao('Valor Bruto NF', 'valorNF', dadosSIGEO, dadosPDF, dadosXML, 'credenciado');
            let { icone: iconeNumero, validacao: validacaoNumero } = gerarIconeComValidacao('Número NF', 'numeroNF', dadosSIGEO, dadosPDF, dadosXML, 'credenciado');
            let { icone: iconeDataEmissao, validacao: validacaoDataEmissao } = gerarIconeComValidacao('Data emissão NF', 'dataEmissaoNF', dadosSIGEO, dadosPDF, dadosXML, 'credenciado');

            const divergenciasSaude = [];
            const avisosSaude = [];
            const registrarValidacaoSaude = (rotulo, validacao) => {
                if (!validacao) return;
                if (validacao.corStatus === CORES.VERMELHO_CLARO) divergenciasSaude.push(`${rotulo}: ${validacao.mensagem}`);
                else if (validacao.corStatus === CORES.AMARELO_CLARO) avisosSaude.push(`${rotulo}: ${validacao.mensagem}`);
            };
            registrarValidacaoSaude('CNPJ', validacaoCNPJ);
            registrarValidacaoSaude('Valor', validacaoValor);
            registrarValidacaoSaude('Número', validacaoNumero);
            registrarValidacaoSaude('Data de emissão', validacaoDataEmissao);

            if (doc.tomadorCnpj === null || !doc.tomadorCnpj) {
                avisosSaude.push('Tomador não identificado no XML nem no PDF. Conferir manualmente.');
            } else if (!doc.tomadorOk) {
                divergenciasSaude.push(doc.tomadorConflito || `Tomador divergente: ${doc.tomadorCnpj}${doc.tomadorNome ? ` - ${doc.tomadorNome}` : ''}`);
            }

            if (doc.avisoFonteTomador) avisosSaude.push(doc.avisoFonteTomador);
            if (!doc?.trd?.encontrado) {
                avisosSaude.push(`TRD não localizado${doc?.trd?.motivo ? `: ${doc.trd.motivo}` : '.'}`);
            } else if (doc?.trd?.avisoNota || doc?.trd?.avisoCnpj || doc?.trd?.semTexto) {
                avisosSaude.push('TRD localizado com ponto de revisão na vinculação documental.');
            }

            if (!Array.isArray(doc?.dadosBancarios)) {
                avisosSaude.push('Não foi possível confirmar as contas bancárias ativas do fornecedor.');
            } else if (qtdContasAtivas === 0) {
                avisosSaude.push('Nenhuma conta bancária ativa localizada no cadastro do fornecedor.');
            } else if (qtdContasAtivas > 1) {
                avisosSaude.push(`${qtdContasAtivas} contas bancárias ativas no cadastro do fornecedor — confira qual deve ser usada.`);
            }

            const statusSaude = _montarStatusConferencia(divergenciasSaude, avisosSaude);
            const corStatusSaude = _corStatusLinha(statusSaude);
            const alertaConta = qtdContasAtivas !== 1;
            const tituloConta = qtdContasAtivas > 1
                ? `${qtdContasAtivas} contas bancárias ativas no cadastro do fornecedor. O robô mantém a primeira ativa, mas a conta deve ser conferida.`
                : qtdContasAtivas === 0
                    ? 'Nenhuma conta bancária ativa localizada no cadastro do fornecedor.'
                    : 'Uma única conta bancária ativa localizada no cadastro do fornecedor.';

            const tomadorIcone = doc.tomadorConflito ? `<span style="color:red" title="${escaparAtributo(doc.tomadorConflito)}">⚠️</span>` : doc.tomadorCnpj === null
                ? '<span title="Tomador não identificado na NF" style="color:gray;">❓</span>'
                : doc.tomadorOk
                    ? `<span title="Tomador OK: ${doc.tomadorNome || ''} (${doc.tomadorFonte})" style="color:green;">✅</span>`
                    : `<span title="Tomador divergente: ${doc.tomadorCnpj} - ${doc.tomadorNome || ''} (${doc.tomadorFonte})" style="color:red;">⚠️</span>`;

            const estiloValidacaoSaude = validacao => {
                const forte = validacao?.corStatus === CORES.VERMELHO_CLARO
                    ? 'font-weight:800;box-shadow:inset 0 -3px 0 #c62828;'
                    : '';
                return `background-color:${validacao?.corStatus || 'transparent'};${forte}`;
            };
            const estiloConta = alertaConta
                ? `background:${CORES.AMARELO_CLARO};font-weight:700;box-shadow:inset 0 -3px 0 #f9a825;`
                : '';

            let material = `
                <tr class="mat-row cdk-row" style="${statusSaude.nivel === 'erro' ? 'background:linear-gradient(90deg,rgba(198,40,40,.055),rgba(255,255,255,0) 32%);' : statusSaude.nivel === 'alerta' ? 'background:linear-gradient(90deg,rgba(249,168,37,.055),rgba(255,255,255,0) 32%);' : ''}">
                        <td class="mat-cell cdk-cell" style="position:sticky;left:0;z-index:2;background:white;border-left:5px solid ${corStatusSaude};box-shadow:2px 0 4px rgba(0,0,0,.05);">${_htmlStatusConferencia(statusSaude)}</td>
                        <td class="mat-cell cdk-cell" style="${estiloValidacaoSaude(validacaoCNPJ)}">${cnpj}${iconeCNPJ}</td>
                        <td class="mat-cell cdk-cell" style="text-align:center">${tomadorIcone}</td>
                        <td class="mat-cell cdk-cell" title="${escaparAtributo([banco, tituloConta].filter(Boolean).join(' — '))}" style="${estiloConta}">${codigoBanco}</td>
                        <td class="mat-cell cdk-cell" title="${escaparAtributo(tituloConta)}" style="${estiloConta}">${agencia}</td>
                        <td class="mat-cell cdk-cell" title="${escaparAtributo(tituloConta)}" style="${estiloConta}">${conta}${alertaConta ? ' ⚠' : ''}</td>
                        <td class="mat-cell cdk-cell" style="${estiloValidacaoSaude(validacaoValor)}">${valorBruto}${iconeValorNF}</td>
                        <td class="mat-cell cdk-cell" style="${estiloValidacaoSaude(validacaoNumero)}">${numeroNF}${iconeNumero}</td>
                        <td class="mat-cell cdk-cell" style="${estiloValidacaoSaude(validacaoDataEmissao)}">${dataEmissao}${iconeDataEmissao}</td>
                        <td class="mat-cell cdk-cell">${especialidade}</td>
                        <td class="mat-cell cdk-cell" title="${naturezaRendimento}">${codigoNaturezaRendimento}</td>
                        <td class="mat-cell cdk-cell">${municipioISS}</td>
                        <td class="mat-cell cdk-cell">${aliquotaISS}</td>
                        <td class="mat-cell cdk-cell">${dataAteste}</td>
                        <td class="mat-cell cdk-cell">${valorPrimeiroGrau}</td>
                        <td class="mat-cell cdk-cell">${valorSegundoGrau}</td>
                        <td class="mat-cell cdk-cell"${trd.attrsSolicitacao}>${trd.solicitacao}</td>
                        <td class="mat-cell cdk-cell"${trd.attrs}>${trd.competencia}</td>
                        <td class="mat-cell cdk-cell"${trd.attrs}>${trd.assinatura}</td>
                        <td class="mat-cell cdk-cell"${trd.attrs}>${trd.documento}</td>
                        <td class="mat-cell cdk-cell">
                            ${botaoPDF}${botaoXML}${botaoContasBancarias}${botaoNaturezaRendimentos}
                        </td>
                    </tr >
                ${blocoVisualizacao}
            `;

            return material;
        }).join('');
    }

    function gerarLinhasCopiaPorColunas(docs, colunas) {
        // Mapeamento para busca pelo nome da coluna no objeto doc.xml ou doc
        const mapCampos = {
            tomador: doc => doc.tomadorOk === true ? 'SIM' : 'NÃO',
            cnpj: doc => Formatacao.formatarCNPJApenasNumeros(doc?.fornecedor.documento || doc.xml?.cnpj || ''),
            especialidade: doc => doc.especialidade || '',
            valorBruto: doc => Formatacao.formatarValorBrasileiro(doc.valorDocumento || ''),
            numeroNF: doc => _numeroSIGEOParaColagem(doc),
            dataEmissao: doc => Formatacao.formatarDataBrasileira(doc.dataEmissao || doc.xml?.dataEmissao || ''),
            dataAteste: doc => doc.dataAteste || ''
            // TRD e Solicitação de Providência trazidos do PROAD (ver módulo SIGEO×PROAD)
            , solicitacaoProvidencia: doc => _pProc(doc?.trd?.solicitacaoProvidencia || '') || ''
            , competenciaTRD: doc => doc?.trd?.competencia || ''
            , assinaturaTRD: doc => doc?.trd?.ultimaAssinatura || ''
            , documentoTRD: doc => doc?.trd?.encontrado
                ? `${doc.trd.tipoDocumento === 'relatorio-medicao' ? 'MEDIÇÃO ' : (doc.trd.tipoDocumento === 'ci-ateste' ? 'CI ' : '')}DOC ${doc.trd.docNumero || '?'} @ ${doc.trd.proadConsultado || ''}`
                : 'TRD/CI não localizado'
            , aliquotaISS: doc => (doc.aliquotaISS || '').toString().replace('.', ',') || ''
            , municipioISS: doc => doc.municipioISS || ''
            , numContrato: doc => doc?.contratacao?.codigoContrato || ''
            , valorDocumento: doc => Formatacao.formatarValorBrasileiro(doc.valor || '')
            , numDocumento: doc => _numeroSIGEOParaColagem(doc)
            , naturezaRendimento: doc => obterPrimeiraNaturezaRendimento(doc)?.naturezaRendimento?.id || ''
            , naturezaRendimentoPJ: doc => { const nums = (doc?.fornecedor?.documento || '').replace(/[^0-9]/g, ''); return nums.length === 14 ? (obterPrimeiraNaturezaRendimento(doc)?.naturezaRendimento?.id || '') : ''; }
            , banco: doc => {
                let item = obterContaBancariaParaSaida(doc);
                let codigoBanco = item?.agencia?.banco?.id || '';

                return codigoBanco;
            }


            , agencia: doc => {
                let item = obterContaBancariaParaSaida(doc);
                let codigoAgencia = item?.agencia?.codigo?.toString() || '';
                if (!codigoAgencia) {
                    return '';
                }

                if (codigoAgencia.length < 4) {
                    return codigoAgencia.padStart(4, '0');
                }
                return codigoAgencia;
            }
            , conta: doc => {
                let item = obterContaBancariaParaSaida(doc);
                // != null preserva DV "0" (número zero é falsy) e DVs alfanuméricos como "X"
                let digitoVerificador = (item?.digitoVerificador != null && item.digitoVerificador !== '') ? `${item.digitoVerificador}` : '';
                let conta = `${item?.numero || ''}${digitoVerificador}`;
                return conta;
            }
            , percentualCentroCustos: doc => formatarPercentual2(_centroCustosPartes(doc).percentual)
            , valorServidor: doc => ''
            , valorMagistrado: doc => ''
            , valorPrimeiroGrau: doc => Formatacao.formatarValorBrasileiro(doc?.ateste?.valorPrimeiroGrau || '0.00')
            , valorSegundoGrau: doc => Formatacao.formatarValorBrasileiro(doc?.ateste?.valorSegundoGrau || '0.00')
            , numPROAD: doc => (doc?.contratacao.processoAdministrativo || '').replace('PROAD', '').trim()
            , numCNPJCPF: doc => doc?.fornecedor.tipoPessoa == 'FISICA' ? Formatacao.formatarCPFApenasNumeros(doc.fornecedor.documento) : Formatacao.formatarCNPJApenasNumeros(doc?.fornecedor?.documento)
            , setor: doc => doc?.contratacao?.setor?.sigla || ''
            , dataVencimento: doc => Formatacao.formatarDataBrasileira(doc?.documentoAluguel?.dataVencimento || '')
            , periodo: doc => doc.periodoInicial && doc.periodoFinal ? `${Formatacao.formatarDataBrasileira(doc.periodoInicial)} a ${Formatacao.formatarDataBrasileira(doc.periodoFinal)}`
                : doc.periodoInicial ? `A partir de ${Formatacao.formatarDataBrasileira(doc.periodoInicial)}` : doc.periodoFinal ? `Até ${Formatacao.formatarDataBrasileira(doc.periodoInicial)}` : ''
            , inicioVigencia: doc => Formatacao.formatarDataBrasileira(doc?.contratacao?.dataInicioVigencia) || ''
            , fimVigencia: doc => Formatacao.formatarDataBrasileira(doc?.contratacao?.dataFimVigencia) || ''
            , calcularNaturezaRendimento: doc => doc?.contratacao?.calculaRetencaoNaturezaRendimento?.toUpperCase() == 'SIM' ? 'Sim' : 'Não'
            , calcularRetençãoPrevidenciária: doc => doc?.contratacao?.retencaoPrevidenciaria?.toUpperCase() == 'SIM' ? 'Sim' : 'Não'
            , baseCálculoRetençãoPrevidenciária: doc => {
                let retencoesPrevidenciárias = { valorBaseCalculo: '', valorRetencao: '' };

                if (doc?.retencoesPrevidenciarias && Array.isArray(doc?.retencoesPrevidenciarias)) {
                    if (doc?.retencoesPrevidenciarias.length > 0) {
                        let retencao = doc?.retencoesPrevidenciarias[0];

                        retencoesPrevidenciárias.valorBaseCalculo = Formatacao.formatarValorBrasileiro(retencao.valorBaseCalculo || '0.00');
                        retencoesPrevidenciárias.valorRetencao = Formatacao.formatarValorBrasileiro(retencao.valorRetencao || '0.00');
                    }
                }

                return retencoesPrevidenciárias.valorBaseCalculo;
            }
            , retençãoTotal: doc => {
                let retencoesPrevidenciárias = { valorBaseCalculo: '', valorRetencao: '' };

                if (doc?.retencoesPrevidenciarias && Array.isArray(doc?.retencoesPrevidenciarias)) {
                    if (doc?.retencoesPrevidenciarias.length > 0) {
                        let retencao = doc?.retencoesPrevidenciarias[0];

                        retencoesPrevidenciárias.valorBaseCalculo = Formatacao.formatarValorBrasileiro(retencao.valorBaseCalculo || '0.00');
                        retencoesPrevidenciárias.valorRetencao = Formatacao.formatarValorBrasileiro(retencao.valorRetencao || '0.00');
                    }
                }

                return retencoesPrevidenciárias.valorRetencao;
            },
            municipioEstadoPrestador: doc => doc?.municipioEstadoPrestador,
            localPrestaçãoServiço: doc => doc?.xml?.localPrestaçãoServiço || doc?.pdf?.localPrestaçãoServiço || '',
            material: doc => doc?.xml?.material ? Formatacao.formatarValorBrasileiro(doc?.xml?.material) : doc?.pdf?.material ? Formatacao.formatarValorBrasileiro(doc?.pdf?.material) : '',
            glosa: doc => Formatacao.formatarValorBrasileiro(doc?.ateste?.valorGlosa || '0.00'),
        };

        let copia = docs.map(doc => {
            return colunas.map(c => c in mapCampos ? mapCampos[c](doc) : '\t').join('\t');
        }).join('\n');


        return copia;
    }

    function mostrarErroSnackbar(mensagem) {
        // Remove snackbar anterior se existir
        let sn = document.getElementById('snackbar-msg');
        if (sn) sn.remove();

        const snackbar = document.createElement('div');
        snackbar.id = 'snackbar-msg';
        snackbar.textContent = mensagem;
        snackbar.style.backgroundColor = '#d32f2f'; // vermelho escuro (Material Error)
        snackbar.style.color = '#fff';
        snackbar.style.padding = '14px 24px';
        snackbar.style.borderRadius = '4px';
        snackbar.style.boxShadow = '0px 2px 10px rgba(0,0,0,0.3)';
        snackbar.style.fontFamily = 'Roboto, Arial, sans-serif';
        snackbar.style.fontSize = '14px';
        snackbar.style.zIndex = '10000';
        snackbar.style.opacity = '0';
        snackbar.style.transition = 'opacity 0.3s ease-in-out';

        document.body.appendChild(snackbar);
        requestAnimationFrame(() => {
            snackbar.style.opacity = '1';
        });

        setTimeout(() => {
            snackbar.style.opacity = '0';
            snackbar.addEventListener('transitionend', () => snackbar.remove());
        }, 3500);
    }

    function mostrarSnackbar(message) {
        // Remove snackbar anterior se existir
        let oldSnackbar = document.getElementById('snackbar-msg');
        if (oldSnackbar) oldSnackbar.remove();

        // Criar snackbar
        // div branca do modal — qualquer um dos modais de resultado
        const modalContent =
            document.querySelector('#modal-final-sigeo > div > div') ||
            document.querySelector('#modal-alugueis-sigeo > div > div') ||
            document.querySelector('#modal-manutenção-predial > div > div') ||
            document.querySelector('#modal-servicos-sigeo > div > div') ||
            document.querySelector('#modal-autonomos-sigeo > div > div');
        const snackbar = document.createElement('div');
        snackbar.id = 'snackbar-msg';
        snackbar.textContent = message;
        snackbar.style.backgroundColor = '#006d00';
        snackbar.style.color = '#fff';
        snackbar.style.padding = '14px 24px';
        snackbar.style.borderRadius = '4px';
        snackbar.style.boxShadow = '0px 2px 10px rgba(0,0,0,0.3)';
        snackbar.style.fontFamily = 'Roboto, Arial, sans-serif';
        snackbar.style.fontSize = '14px';
        snackbar.style.opacity = '0';
        snackbar.style.transition = 'opacity 0.3s ease-in-out';

        // Container do modal, com position: relative para conter a posição absoluta
        let container = document.getElementById('modal-final-sigeo') || document.querySelector('#modal-alugueis-sigeo > div > div');
        if (!container) container = document.body;

        // Se container não tem position, forçar relative para posicionar o snackbar
        const style = window.getComputedStyle(container);
        if (style.position === 'static') {
            container.style.position = 'relative';
        }

        if (modalContent) {
            modalContent.insertBefore(snackbar, modalContent.firstChild);
        } else {
            // Sem modal aberto: exibe fixo no topo da página.
            snackbar.style.cssText += 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:1000000;';
            document.body.appendChild(snackbar);
        }

        // Fade in
        requestAnimationFrame(() => {
            snackbar.style.opacity = '1';
        });

        // Fade out + remover após 5s
        setTimeout(() => {
            snackbar.style.opacity = '0';
            snackbar.addEventListener('transitionend', () => snackbar.remove());
        }, 2500);
    }

    function copiarClipboard(texto) {
        navigator.clipboard.writeText(texto).then(() => {
            mostrarSnackbar('Conteúdo copiado para a área de transferência.');
        }).catch(err => {
            mostrarErroSnackbar('Erro ao copiar para área de transferência: ' + err);
        });
    }


    function atualizarProgresso(atual, total, status) {
        const progressoAtual = document.getElementById('progresso-atual');
        const barraProgresso = document.getElementById('barra-progresso');
        const statusProgresso = document.getElementById('status-progresso');

        if (progressoAtual) progressoAtual.textContent = atual;
        if (barraProgresso) {
            const percentual = (atual / total) * 100;
            barraProgresso.style.width = percentual + '%';
        }
        if (statusProgresso) {
            const mensagens = {
                processando: `📄 Processando documento ${atual}...`,
                sucesso: `✓ Documento ${atual} processado com sucesso`,
                parcial: `⚠ Documento ${atual} processado parcialmente`,
                erro: `✗ Erro ao processar documento ${atual} `
            };
            statusProgresso.textContent = mensagens[status] || 'Processando...';
        }
    }

    // ========== SIMULAR CLIQUE CSV ==========
    async function simularCliqueCSV() {
        return new Promise((resolve) => {
            const componenteCSV = document.querySelector('app-exportacao-csv');
            if (!componenteCSV) {
                resolve(false);
                return;
            }

            const botaoCSV = componenteCSV.querySelector('button');
            if (botaoCSV) {
                logDebug('[SIGEO Script] Simulando clique no CSV...');
                botaoCSV.click();
                setTimeout(() => resolve(true), 1000);
            } else {
                resolve(false);
            }
        });
    }

    // ========== INTERCEPTAÇÃO ==========
    (function interceptarCreateObjectURL() {
        const originalCreateObjectURL = URL.createObjectURL;

        URL.createObjectURL = function (blob) {
            const url = originalCreateObjectURL(blob);

            logDebug('[SIGEO Script] Blob capturado:', blob.type, blob.size);

            // XML
            if (aguardandoDocumento && aguardandoDocumento.tipo === 'xml') {
                if (blob.type.includes('xml') || blob.type.includes('text')) {
                    processarXMLBlob(blob).then(dadosXML => {
                        if (aguardandoDocumento && aguardandoDocumento.resolve) {
                            aguardandoDocumento.resolve(dadosXML);
                        }
                        aguardandoDocumento = null;
                    });
                }

            }

            // PDF
            if (aguardandoDocumento && aguardandoDocumento.tipo === 'pdf') {
                if (blob.type.includes('pdf')) {
                    logDebug('[SIGEO Script] PDF detectado, extraindo dados...');
                    extrairDadosPDF(blob).then(dadosPDF => {
                        if (aguardandoDocumento && aguardandoDocumento.resolve) {
                            aguardandoDocumento.resolve(dadosPDF);
                        }
                        aguardandoDocumento = null;
                    });
                }
            }

            // CSV
            if (blob.type.includes('csv')) {
                processarCSVBlob(blob);
                setTimeout(() => {
                    document.querySelectorAll('a[download]').forEach(link => {
                        if (link.href === url) link.remove();
                    });
                }, 50);
            }

            return url;
        };
    })();

    (function interceptarXHR() {
        const originalOpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function (method, url) {
            this._requestUrl = url;
            return originalOpen.apply(this, arguments);
        };
    })();

    // ========== PROCESSAR XML BLOB ==========
    // Documentize contém fragmentos posicionados, não os campos fiscais de uma DPS.
    function tomadorDocumentize(xmlDoc) {
        const candidatos = [];
        for (const pagina of xmlDoc.querySelectorAll('page')) {
            const partes = Array.from(pagina.querySelectorAll('fragment'), el => ({
                x: parseFloat(el.getAttribute('x')), y: parseFloat(el.getAttribute('y')),
                t: el.textContent.trim()
            })).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.t);
            for (const inicio of partes.filter(p => /^TOMADOR(?:\s*\/\s*ADQUIRENTE)?$/i.test(p.t))) {
                const linha = partes.filter(p => Math.abs(p.y-inicio.y)<3).sort((a,b)=>a.x-b.x);
                if (!/^TOMADOR\/ADQUIRENTECNPJ\/CPF/i.test(linha.map(p=>p.t).join('').replace(/\s/g,''))) continue;
                const campo = linha.find(p=>/^CNPJ/i.test(p.t));
                if (!campo) continue;
                const limite = linha.find(p=>p.x>campo.x && /^(Indicador|Telefone)/i.test(p.t));
                const valor = partes.filter(p=>p.x>=campo.x-3 && p.x<(limite?.x ?? campo.x+130)-2 &&
                    campo.y-p.y>3 && campo.y-p.y<15).sort((a,b)=>a.x-b.x).map(p=>p.t).join('').replace(/\s/g,'');
                candidatos.push(/^(?:\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}|\d{3}\.?\d{3}\.?\d{3}-?\d{2})$/.test(valor)
                    ? valor.replace(/\D/g,'') : null);
            }
        }
        return candidatos.length===1 ? candidatos[0] : null;
    }

    // Não confundir prestador ou destinatário com tomador quando falta o XML.
    function lerBlocoTomadorPDF(pdf) {
        if (!pdf) return null;
        const fontes = [(pdf.linhas || []).map(l => l.texto).join('\n'), pdf.textoCompleto || ''];
        for (const texto of fontes) {
            const bloco = texto.split(/\bTOMADOR\s*(?:\/\s*ADQUIRENTE|DO[S]?\s+SERVI[ÇC]O[S]?)\b/i)[1];
            if (!bloco) continue;
            const trecho = bloco.slice(0,500).split(/\b(?:DESTINAT[ÁA]RIO|INTERMEDI[ÁA]RIO|PRESTADOR|SERVI[ÇC]O PRESTADO|TRIBUTA[ÇC][ÃA]O|ENDERE[ÇC]O|DESCRI[ÇC][ÃA]O|NOME)\b/i)[0];
            const campo = trecho.split(/\b(?:CNPJ|CPF)\b/i).slice(1).join(' ');
            const doc = campo.replace(/([.\/-])\s+(?=\d)/g,'$1').match(/(?:^|[^\d])(\d{2}\s*\.?\s*\d{3}\s*\.?\s*\d{3}\s*\/?\s*\d{4}\s*-?\s*\d{2}|\d{3}\.?\d{3}\.?\d{3}-?\d{2})(?!\d)/);
            if (doc) return doc[1].replace(/\D/g,'');
        }
        return null;
    }

    function validarTomadorFiscal(documento) {
        const limpar = v => String(v || '').replace(/[.\/\s-]/g,'');
        const xml = limpar(documento.xml?.tomadorCnpj || documento.tomadorXmlConvertido);
        const pdf = lerBlocoTomadorPDF(documento.pdf);
        const origem = documento.xml?.tomadorCnpj ? 'XML fiscal' : 'XML convertido';
        documento.tomadorFonte = [xml && origem, pdf && 'PDF'].filter(Boolean).join(' + ') || null;
        documento.tomadorCnpj = xml || pdf || null;
        documento.tomadorNome = documento.xml?.tomadorNome || null;
        documento.tomadorConflito = xml && pdf && xml !== pdf
            ? 'Tomador divergente: ' + origem + ' ' + xml + ' × PDF ' + pdf : '';
        documento.tomadorOk = !documento.tomadorConflito && documento.tomadorCnpj === '01298583000141';
        documento.avisoFonteTomador = documento.tomadorXmlConvertido
            ? 'XML convertido do DANFSe. Não é o XML fiscal original.'
            : !xml && pdf ? 'Tomador identificado apenas no PDF.'
            : xml && !pdf ? 'Tomador identificado apenas no XML.' : '';
    }

    function blocoNacional(doc) {
        const blocos = Array.from(doc.getElementsByTagNameNS('*','infNFSe'))
            .filter(el=>el.parentNode?.localName==='NFSe' && (el.namespaceURI?.includes('sped.fazenda.gov.br/nfse') ||
                Array.from(el.children).some(c=>c.localName==='DPS')));
        if (blocos.length>1) throw Error('Mais de uma NFS-e no XML. Conferir individualmente.');
        return blocos[0] || null;
    }
    function campoNacional(no,caminho) {
        for(const nome of caminho.split('/')){
            const filhos=Array.from(no?.children||[]).filter(c=>c.localName===nome);
            if(filhos.length!==1)return '';
            no=filhos[0];
        }
        return no?.textContent?.trim() || '';
    }
    function completarNacionalXML(dados,inf) {
        const ler = path=>campoNacional(inf,path);
        const dps = path=>ler('DPS/infDPS/'+path);
        dados.numero=ler('nNFSe')||dados.numero;
        dados.dataEmissao=dps('dhEmi')||ler('dhProc')||dados.dataEmissao;
        dados.competencia=dps('dCompet');
        dados.cnpj=ler('emit/CNPJ')||ler('emit/CPF')||dps('prest/CNPJ')||dps('prest/CPF');
        dados.razaoSocial=ler('emit/xNome')||dps('prest/xNome');
        dados.tomadorCnpj=dps('toma/CNPJ')||dps('toma/CPF')||null;
        dados.tomadorNome=dps('toma/xNome')||null;
        dados.destinatarioCnpj=dps('IBSCBS/dest/CNPJ')||dps('IBSCBS/dest/CPF')||null;
        const bruto=dps('valores/vServPrest/vServ');
        if(bruto)dados.valorServicos=bruto;
        const v=dados.servico.valores;
        v.valorServicos=dados.valorServicos;
        v.valorLiquidoNfse=ler('valores/vLiq');
        v.valorIss=ler('valores/vISSQN');
        v.baseCalculo=ler('valores/vBC');
        v.aliquota=ler('valores/pAliqAplic')||v.aliquota;
        dados.codigoTributacaoNacional=dps('serv/cServ/cTribNac');
        dados.municipioIncidencia=ler('xLocIncid');
    }
    async function processarXMLBlob(blob, destino) {
        try {
            const xmlText = await blob.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            if(xmlDoc.getElementsByTagName('parsererror').length) return null;
            if(xmlDoc.documentElement?.getAttribute('format')?.startsWith('documentize-xml/')) {
                if (destino) destino.tomadorXmlConvertido = tomadorDocumentize(xmlDoc);
                // Não usar o XML convertido para substituir valores ou retenções fiscais.
                return null;
            }
            const dadosXML = {
                numero: extrairValorXML(xmlDoc, ['Numero', 'numero', 'nNF', 'NumeroNF', 'NumeroNFe', 'nNFSe']),
                dataEmissao: extrairValorXML(xmlDoc, ['DataEmissao', 'dataEmissao', 'DataEmissaoNFe', 'dhEmi', 'dEmi', 'dhProc']),
                razaoSocial: extrairValorXML(xmlDoc, ['RazaoSocial', 'razaoSocial', 'xNome']),
                valorServicos: extrairValorXML(xmlDoc, ['ValorServicos', 'valorServicos', 'vNF', 'vServ', 'valor']),
                cnpj: extrairValorXML(xmlDoc, ['CNPJ', 'cnpj', 'Cnpj', 'CPF', 'Cpf', 'cpf', 'cnpj_cpf', 'cpf_cnpj', 'PrestadorCnpj']),
                tomadorCnpj: (() => {
                    // Padrão nacional NFS-e: tag <toma>
                    const tomaEls = xmlDoc.getElementsByTagNameNS('*', 'toma');
                    if (tomaEls.length > 0) {
                        const toma = tomaEls[0];
                        const cnpjEls = toma.getElementsByTagNameNS('*', 'CNPJ');
                        if (cnpjEls.length > 0) return cnpjEls[0].textContent.replace(/\D/g, '');
                        const cpfEls = toma.getElementsByTagNameNS('*', 'CPF');
                        if (cpfEls.length > 0) return cpfEls[0].textContent.replace(/\D/g, '');
                    }
                    // Padrão ABRASF: tag <Tomador><IdentificacaoTomador><CpfCnpj><Cnpj>
                    const tomadorEls = xmlDoc.getElementsByTagNameNS('*', 'Tomador');
                    if (tomadorEls.length > 0) {
                        const tomador = tomadorEls[0];
                        const cnpjEls = tomador.getElementsByTagNameNS('*', 'Cnpj');
                        if (cnpjEls.length > 0) return cnpjEls[0].textContent.replace(/\D/g, '');
                        const cpfEls = tomador.getElementsByTagNameNS('*', 'Cpf');
                        if (cpfEls.length > 0) return cpfEls[0].textContent.replace(/\D/g, '');
                    }
                    // Padrão ABRASF variante: tag <TomadorServico>
                    const tomServEls = xmlDoc.getElementsByTagNameNS('*', 'TomadorServico');
                    if (tomServEls.length > 0) {
                        const tomador = tomServEls[0];
                        const cnpjEls = tomador.getElementsByTagNameNS('*', 'Cnpj');
                        if (cnpjEls.length > 0) return cnpjEls[0].textContent.replace(/\D/g, '');
                        const cpfEls = tomador.getElementsByTagNameNS('*', 'Cpf');
                        if (cpfEls.length > 0) return cpfEls[0].textContent.replace(/\D/g, '');
                    }
                    // Padrão GovDigital (Poços de Caldas): <tomador><documento>
                    const tomMinEls = xmlDoc.getElementsByTagName('tomador');
                    if (tomMinEls.length > 0) {
                        const tomador = tomMinEls[0];
                        const docEls = tomador.getElementsByTagName('documento');
                        if (docEls.length > 0) return docEls[0].textContent.replace(/\D/g, '');
                    }
                    // Padrão NFe de mercadoria: <dest><CNPJ> ou <dest><CPF>
                    const destEls = xmlDoc.getElementsByTagNameNS('*', 'dest');
                    if (destEls.length > 0) {
                        const dest = destEls[0];
                        const cnpjEls = dest.getElementsByTagNameNS('*', 'CNPJ');
                        if (cnpjEls.length > 0) return cnpjEls[0].textContent.replace(/\D/g, '');
                        const cpfEls = dest.getElementsByTagNameNS('*', 'CPF');
                        if (cpfEls.length > 0) return cpfEls[0].textContent.replace(/\D/g, '');
                    }
                    // Padrão Ipatinga/meumunicipio: <CPFCNPJTomador><CNPJ> ou <CPF>
                    const cpfcnpjTomEls = xmlDoc.getElementsByTagName('CPFCNPJTomador');
                    if (cpfcnpjTomEls.length > 0) {
                        const cpfcnpjTom = cpfcnpjTomEls[0];
                        const cnpjEls = cpfcnpjTom.getElementsByTagName('CNPJ');
                        if (cnpjEls.length > 0) return cnpjEls[0].textContent.replace(/\D/g, '');
                        const cpfEls = cpfcnpjTom.getElementsByTagName('CPF');
                        if (cpfEls.length > 0) return cpfEls[0].textContent.replace(/\D/g, '');
                    }
                    return null;
                })(),
                tomadorNome: (() => {
                    // Padrão nacional
                    const tomaEls = xmlDoc.getElementsByTagNameNS('*', 'toma');
                    if (tomaEls.length > 0) {
                        const toma = tomaEls[0];
                        const nomeEls = toma.getElementsByTagNameNS('*', 'xNome');
                        if (nomeEls.length > 0) return nomeEls[0].textContent.trim();
                    }
                    // Padrão ABRASF: <Tomador><RazaoSocial>
                    const tomadorEls = xmlDoc.getElementsByTagNameNS('*', 'Tomador');
                    if (tomadorEls.length > 0) {
                        const tomador = tomadorEls[0];
                        const nomeEls = tomador.getElementsByTagNameNS('*', 'RazaoSocial');
                        if (nomeEls.length > 0) return nomeEls[0].textContent.trim();
                    }
                    // Padrão ABRASF variante: <TomadorServico><RazaoSocial>
                    const tomServEls2 = xmlDoc.getElementsByTagNameNS('*', 'TomadorServico');
                    if (tomServEls2.length > 0) {
                        const tomador = tomServEls2[0];
                        const nomeEls = tomador.getElementsByTagNameNS('*', 'RazaoSocial');
                        if (nomeEls.length > 0) return nomeEls[0].textContent.trim();
                    }
                    // Padrão GovDigital: <tomador><nome>
                    const tomMinEls2 = xmlDoc.getElementsByTagName('tomador');
                    if (tomMinEls2.length > 0) {
                        const tomador = tomMinEls2[0];
                        const nomeEls = tomador.getElementsByTagName('nome');
                        if (nomeEls.length > 0) return nomeEls[0].textContent.trim();
                    }
                    // Padrão NFe de mercadoria: <dest><xNome>
                    const destEls2 = xmlDoc.getElementsByTagNameNS('*', 'dest');
                    if (destEls2.length > 0) {
                        const dest = destEls2[0];
                        const nomeEls = dest.getElementsByTagNameNS('*', 'xNome');
                        if (nomeEls.length > 0) return nomeEls[0].textContent.trim();
                    }
                    // Padrão Ipatinga/meumunicipio: <RazaoSocialTomador>
                    const razaoSocTomEls = xmlDoc.getElementsByTagName('RazaoSocialTomador');
                    if (razaoSocTomEls.length > 0) return razaoSocTomEls[0].textContent.trim();
                    return null;
                })(),
                codigoMunicipio: extrairValorXML(xmlDoc, ['MunicipioIncidencia', 'CodigoMunicipio', 'cLocIncid']),
                optanteSimplesNacional: extrairValorXML(xmlDoc, ['OptanteSimplesNacional']),
                regimeEspecialTributacao: extrairValorXML(xmlDoc, ['RegimeEspecialTributacao']),
                naturezaOperacao: extrairValorXML(xmlDoc, 'NaturezaOperacao'),
                servico: {
                    valores: {
                        valorServicos: extrairValorXML(xmlDoc, ['ValorServicos']),
                        issRetido: extrairValorXML(xmlDoc, ['IssRetido']),
                        valorIss: extrairValorXML(xmlDoc, ['ValorIss']),
                        valorIssRetido: extrairValorXML(xmlDoc, ['ValorIssRetido']),
                        baseCalculo: extrairValorXML(xmlDoc, ['BaseCalculo']),
                        aliquota: extrairValorXML(xmlDoc, ['Aliquota', 'aliquota', 'alíquota', 'Alíquota', 'pAliqAplic']),
                        valorLiquidoNfse: extrairValorXML(xmlDoc, ['ValorLiquidoNfse']),
                    },
                    itemListaServico: extrairValorXML(xmlDoc, ['ItemListaServico']),
                    codigoTributacaoMunicipio: extrairValorXML(xmlDoc, ['CodigoTributacaoMunicipio']),
                    discriminacao: extrairValorXML(xmlDoc, ['Discriminacao'])
                },
                descricaoServico: extrairValorXML(xmlDoc, ['xDescServ', 'Discriminacao', 'DiscriminacaoServico', 'DescricaoServico']),
                localPrestaçãoServiço: extrairTextoPorRegex(xmlText, /local(?:\s+da\s+presta[çc]?[ãa]?o)?(?:\s+dos?\s+servi[çc]os?)?:\s*(.+?)(?:\n|$)/i),
                material: extrairTextoPorRegex(xmlText, /m\s*a\s*t\s*e\s*r\s*i\s*a\s*[l|i]\s*s?[^:=]*[:=]\s*r?\s*\$?\s*(\d{1,3}(?:[\.\s]\d{3})*(?:[.,]\d{2}))/i),
                // Retenções da NF (INSS, IRRF + contribuições sociais e ISSQN retido),
                // cobrindo padrão nacional (sped/nfse), ABRASF e Ipatinga/meumunicipio.
                retencoes: extrairRetencoesXML(xmlDoc),
                xmlCompleto: xmlText,
            };

            const nacional=blocoNacional(xmlDoc);
            if(nacional) completarNacionalXML(dadosXML,nacional);
            // Normaliza a data para ISO — o padrão Ipatinga entrega "11-08-2026" (dd-mm-aaaa).
            dadosXML.dataEmissao = normalizarDataXML(dadosXML.dataEmissao);

            // Localidade da prestação: nome do município (via código IBGE do XML
            // ou, na falta dele, pelo nome informado na própria nota).
            try {
                const localidade = await extrairLocalidadePrestacaoXML(xmlDoc, xmlText);
                dadosXML.codigoMunicipioPrestacao = localidade.codigo;
                dadosXML.localidadePrestacao = localidade.nome;
            } catch (e) {
                console.warn('[SIGEO Script] Falha ao extrair a localidade da prestação do XML:', e);
                dadosXML.codigoMunicipioPrestacao = '';
                dadosXML.localidadePrestacao = '';
            }

            if (dadosXML.material) {
                const valor = dadosXML.material
                    .replace(/\./g, '')   // remove milhares
                    .replace(',', '.');   // vírgula como decimal
                dadosXML.material = parseFloat(valor);
            }
            logDebug('[SIGEO Script] XML processado:', dadosXML);
            return dadosXML;
        } catch (error) {
            console.error('[SIGEO Script] Erro ao processar XML:', error);
            return null;
        }
    }

    async function processarCSVBlob(blob) {
        try {
            const csvText = await blob.text();
            const dadosCSV = parseCSV(csvText);

            // Associar dados CSV aos documentos processados na mesma ordem da seleção
            documentosProcessados.forEach((doc, indice) => {
                if (indice >= dadosCSV.rows.length) {
                    doc.csv = null;
                }
                else {
                    const linhaCSV = dadosCSV.rows[indice];
                    if (linhaCSV) {
                        doc.csv = linhaCSV;


                        let dataAteste = linhaCSV["Data Ateste"];

                        if (dataAteste) {
                            doc.dataAteste = dataAteste;
                        }
                    }
                }

            });

            logDebug('[SIGEO Script] CSV processado e associado');
        } catch (error) {
            console.error('[SIGEO Script] Erro ao processar CSV:', error);
        }
    }

    // ─── Localidade da prestação no XML ─────────────────────────────────────
    // Cache das consultas ao IBGE por código de município (evita repetir a
    // mesma chamada de rede dentro do lote).
    const _cacheMunicipiosIBGEPorCodigo = new Map();

    async function nomeMunicipioPorCodigoIBGE(codigoIBGE) {
        const codigo = String(codigoIBGE || '').replace(/\D/g, '');
        if (!codigo) return '';
        if (_cacheMunicipiosIBGEPorCodigo.has(codigo)) return _cacheMunicipiosIBGEPorCodigo.get(codigo);

        // 1) Tabela local de Minas Gerais (sem rede)
        let nome = '';
        try {
            nome = municipioPorCodigoIBGE(codigo) || '';
        } catch (e) {
            nome = '';
        }

        // 2) API do IBGE — cobre municípios de qualquer UF
        if (!nome && codigo.length >= 7) {
            try {
                const dados = await buscarMunicipioIBGE(codigo);
                nome = dados?.nome || '';
            } catch (e) {
                console.warn(`[SIGEO Script] Não foi possível obter o município do código IBGE ${codigo}:`, e?.message || e);
            }
        }

        _cacheMunicipiosIBGEPorCodigo.set(codigo, nome);
        return nome;
    }

    // Procura uma tag apenas DENTRO de um elemento pai (ignora prefixo de
    // namespace) — evita, por exemplo, pegar o município do endereço do
    // prestador quando o que se quer é o do bloco de serviço.
    function _valorTagDentroDe(xmlDoc, nomesPai, nomesFilho) {
        for (const pai of nomesPai) {
            const elementosPai = xmlDoc.getElementsByTagNameNS('*', pai);
            for (const elementoPai of elementosPai) {
                for (const filho of nomesFilho) {
                    const elementosFilho = elementoPai.getElementsByTagNameNS('*', filho);
                    if (elementosFilho.length > 0 && elementosFilho[0].textContent.trim()) {
                        return elementosFilho[0].textContent.trim();
                    }
                }
            }
        }
        return '';
    }

    /**
     * Localidade da prestação do serviço declarada no XML.
     * Cobre o padrão nacional da NFS-e (<serv><locPrest><cLocPrestacao>), o
     * ABRASF (<Servico><CodigoMunicipio>) e variantes que trazem o nome do
     * município por extenso. Retorna { codigo, nome }.
     */
    async function extrairLocalidadePrestacaoXML(xmlDoc, xmlText) {
        // 1) Código do município da prestação
        let codigo =
            _valorTagDentroDe(xmlDoc, ['locPrest', 'LocPrest', 'localPrestacao', 'LocalPrestacao'],
                              ['cLocPrestacao', 'cMunPrestacao', 'CodigoMunicipio', 'codigoMunicipio'])
            || extrairValorXML(xmlDoc, ['cLocPrestacao', 'CodigoMunicipioPrestacao',
                                        'CodigoMunicipioPrestacaoServico', 'MunicipioPrestacaoServico'])
            || _valorTagDentroDe(xmlDoc, ['Servico', 'servico', 'serv'],
                                 ['CodigoMunicipio', 'codigoMunicipio', 'cMunPrestacao'])
            || '';

        codigo = String(codigo).replace(/\D/g, '');

        let nome = codigo ? await nomeMunicipioPorCodigoIBGE(codigo) : '';

        // 2) Nome por extenso, quando o XML não traz código (ou ele não resolveu)
        if (!nome) {
            const textoNome =
                extrairValorXML(xmlDoc, ['xLocPrestacao', 'NomeMunicipioPrestacao', 'MunicipioPrestacao',
                                         'CidadePrestacao', 'LocalidadePrestacao'])
                || _valorTagDentroDe(xmlDoc, ['LocalPrestacao', 'localPrestacao', 'LocalidadePrestacao', 'locPrest'],
                                     ['Municipio', 'municipio', 'Cidade', 'cidade', 'NomeMunicipio', 'xMun'])
                || extrairTextoPorRegex(xmlText, /local(?:idade)?\s+d[ae]\s+presta[çc][ãa]o[^:<]*:\s*([^\n\r<;|]+)/i)
                || '';

            const limpo = String(textoNome || '').trim();
            if (limpo && !/^\d+$/.test(limpo)) {
                nome = municipioIBGEPorTexto(limpo) || limpo;
            }
        }

        // 3) Último recurso: município de incidência do ISSQN
        if (!nome) {
            const codigoIncidencia = String(
                extrairValorXML(xmlDoc, ['cLocIncid', 'MunicipioIncidencia']) || ''
            ).replace(/\D/g, '');
            if (codigoIncidencia) nome = await nomeMunicipioPorCodigoIBGE(codigoIncidencia);
        }

        return { codigo, nome: nome || '' };
    }

    function extrairValorXML(xmlDoc, possiveisNomes) {
        for (const nome of possiveisNomes) {
            const nomeLower = nome.toLowerCase();
            let elementos = [];

            // 🔍 Percorre todos os elementos do XML e compara o nome em minúsculas
            const todos = xmlDoc.getElementsByTagName('*');
            for (const el of todos) {
                const localName = (el.localName || el.baseName || el.tagName).toLowerCase();

                // compara ignorando case e eventuais prefixos de namespace (ns2:, ns3:, etc)
                const nomeSemPrefixo = localName.includes(':')
                    ? localName.split(':').pop()
                    : localName;

                if (nomeSemPrefixo === nomeLower && el.textContent) {
                    return el.textContent.trim();
                }
            }
        }

        return '';
    }


    /**
     * Normaliza a data vinda do XML para ISO (yyyy-mm-dd), aceitando:
     *  - ISO / ISO com hora  (padrão nacional: 2026-08-04T13:59:59-03:00)
     *  - dd-mm-aaaa          (padrão Ipatinga/meumunicipio: 11-08-2026)
     *  - dd/mm/aaaa
     */
    function normalizarDataXML(valor) {
        if (!valor) return valor;
        const s = String(valor).trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
        const m = s.match(/^(\d{2})[-\/](\d{2})[-\/](\d{4})/);
        if (m) return `${m[3]}-${m[2]}-${m[1]}`;
        return s;
    }

    // ─── Suporte à NFCom (modelo 62 — serviços de comunicação) ──────────────
    // Diferença estrutural que quebrava a leitura: na NFS-e as retenções vêm UMA
    // vez; na NFCom elas vêm REPETIDAS item a item (<det><imposto><retTrib>).
    // Como extrairValorXML devolve a PRIMEIRA ocorrência, a fatura de 141 itens
    // saía com a retenção do item 1 (ex.: 21,54) no lugar do total da nota.
    // Aqui, só para NFCom, somamos todas as ocorrências — dando preferência ao
    // grupo de totais quando ele existe, para nunca dobrar valor.
    function _ehNFCom(xmlDoc) {
        try {
            const raiz = xmlDoc?.documentElement;
            const nomeRaiz = String(raiz?.localName || raiz?.nodeName || '')
                .toLowerCase().replace(/^.*:/, '');
            if (nomeRaiz === 'nfcom' || nomeRaiz === 'infnfcom' || nomeRaiz === 'nfcomproc') return true;
            if (xmlDoc.getElementsByTagNameNS('*', 'infNFCom').length > 0) return true;
            return String(extrairValorXML(xmlDoc, ['mod'])).trim() === '62';
        } catch (e) {
            return false;
        }
    }

    function _elementosPorNomeLocal(xmlDoc, nome) {
        const alvo = String(nome).toLowerCase();
        return Array.from(xmlDoc.getElementsByTagName('*')).filter(el => {
            const local = String(el.localName || el.baseName || el.tagName || '').toLowerCase();
            return (local.includes(':') ? local.split(':').pop() : local) === alvo;
        });
    }

    // O elemento está dentro do bloco de TOTAIS da nota (e não de um item)?
    function _dentroDeTotaisXML(el) {
        for (let no = el.parentNode; no && no.nodeType === 1; no = no.parentNode) {
            const local = String(no.localName || no.nodeName || '').toLowerCase().replace(/^.*:/, '');
            if (local === 'total' || local === 'totais' || local === 'vrettribtot' || local === 'grettribtot') {
                return true;
            }
        }
        return false;
    }

    // Soma todas as ocorrências da primeira tag encontrada da lista.
    // Se alguma ocorrência estiver no bloco de totais, apenas ela é considerada.
    function _somarTagXML(xmlDoc, nomes) {
        for (const nome of nomes) {
            const elementos = _elementosPorNomeLocal(xmlDoc, nome);
            if (!elementos.length) continue;

            const nosTotais = elementos.filter(_dentroDeTotaisXML);
            const usar = nosTotais.length ? nosTotais : elementos;

            let soma = 0;
            let encontrou = false;
            usar.forEach(el => {
                const v = numeroDeTexto(el.textContent);
                if (v !== null) { soma += v; encontrou = true; }
            });

            if (encontrou) return arredondar2(soma);
        }
        return null;
    }

    /**
     * Extrai as retenções da nota fiscal a partir do XML.
     *
     * Regra acordada com a área: "Retenções Federais na NF" = IRRF + Contribuições
     * Sociais Retidas (PIS + COFINS + CSLL), somando campo a campo — nunca derivando
     * do total da nota — justamente para flagrar fornecedor que informa em campo errado.
     *
     * Padrões cobertos:
     *  - NFS-e nacional (sped/nfse): vRetCP, vRetIRRF, vRetCSLL, vRetPis, vRetCofins,
     *    vISSQN + tpRetISSQN (2/3 = retido). Alguns emitentes lançam PIS+COFINS+CSLL
     *    agregados em vRetCSLL; nesse caso vPis/vCofins do bloco <piscofins> são
     *    débito próprio e NÃO entram na soma (só entram quando as tags de retenção
     *    estão vazias e tpRetPisCofins indica retenção pelo tomador).
     *  - ABRASF / Ipatinga: ValorInss, ValorIr, ValorPis, ValorCofins, ValorCsll,
     *    ValorIssRetido ou ValorISS + ISSRetido.
     */
    function resumoNacional(inf,ret) {
        const valor=path=>numeroDeTexto(campoNacional(inf,path));
        const ibs=valor('IBSCBS/totCIBS/gIBS/vIBS') ?? valor('IBSCBS/totCIBS/vIBS');
        const cbs=valor('IBSCBS/totCIBS/gCBS/vCBS') ?? valor('IBSCBS/totCIBS/vCBS');
        const total=valor('valores/vTotalRet') ?? valor('valores/vTotRet');
        const tipo=campoNacional(inf,'DPS/infDPS/valores/trib/tribFed/piscofins/tpRetPisCofins');
        const soma=(ret.federais||0)+(ret.inss||0)+(ret.issqnRetido||0);
        const avisos=[];
        if(tipo==='3' && !(ret.contribuicoesSociais>0)) avisos.push('Conferir contribuições retidas. Valor agregado ausente ou zerado.');
        if(total!==null && Math.round(total*100)!==Math.round(soma*100)) avisos.push('O total retido diverge das retenções lidas no XML.');
        return {ibs,cbs,totalRetido:total,avisosNacionais:avisos};
    }
    function extrairRetencoesXML(xmlDoc) {
        const nacional=blocoNacional(xmlDoc);
        const ehNFCom = _ehNFCom(xmlDoc);

        const num = (...nomes) => {
            // NFCom: retenção é lançada item a item — soma tudo (ou usa o total).
            if (ehNFCom) {
                const somado = _somarTagXML(xmlDoc, nomes);
                if (somado !== null) return somado;
            }
            for (const nome of nomes) {
                const v = numeroDeTexto(extrairValorXML(xmlDoc, [nome]));
                if (v !== null) return v;
            }
            return null;
        };
        const txt = (...nomes) => String(extrairValorXML(xmlDoc, nomes) || '').trim().toUpperCase();

        // vRetPrev (previdência) e vIRRF são a grafia da NFCom/NF-e; as demais
        // cobrem NFS-e nacional, ABRASF e Ipatinga.
        const inss = num('vRetCP', 'vRetPrev', 'ValorInss', 'ValorINSS', 'InssRetido');
        const irrf = num('vRetIRRF', 'vIRRF', 'ValorIr', 'ValorIR', 'ValorIrrf');

        let csll   = num('vRetCSLL', 'ValorCsll');
        let pis    = num('vRetPis', 'ValorPis');
        let cofins = num('vRetCofins', 'ValorCofins');

        // Somente nos formatos legados, recorre ao bloco <piscofins> quando NENHUMA tag de retenção veio
        // preenchida — vários emitentes lançam PIS+COFINS+CSLL agregados em
        // vRetCSLL, e somar vPis/vCofins nesse caso duplicaria o valor.
        if (!nacional && csll === null && pis === null && cofins === null && txt('tpRetPisCofins') === '3') {
            pis = num('vPis');
            cofins = num('vCofins');
        }

        // v11.40.35 — ABRASF: alguns emissores informam as contribuições sociais
        // retidas agrupadas em ValorCsll e PIS/COFINS de débito próprio em
        // ValorPis/ValorCofins. Só excluímos esses dois campos da soma quando
        // o próprio XML confirma, centavo a centavo, a interpretação agrupada.
        // Não se cria retenção por diferença, não se usa alíquota presumida e
        // não se altera NFCom, padrão nacional ou XML sem evidência suficiente.
        if (!ehNFCom && csll > 0 && pis !== null && cofins !== null &&
            pis >= 0 && cofins >= 0 && (pis > 0 || cofins > 0) &&
            !['vRetCSLL', 'vRetPis', 'vRetCofins'].some(tag => _elementosPorNomeLocal(xmlDoc, tag).length)) {
            const nome = el => String(el?.localName || el?.nodeName || '').toLowerCase().replace(/^.*:/, '');
            const blocos = _elementosPorNomeLocal(xmlDoc, 'Valores').filter(el =>
                nome(el.parentNode) === 'servico' && nome(el.parentNode.parentNode) === 'infnfse');
            if (blocos.length === 1) {
                const filhos = Array.from(blocos[0].children || []);
                const campo = tag => {
                    const els = filhos.filter(el => nome(el) === tag.toLowerCase());
                    return els.length === 1 ? els[0].textContent.trim() : '';
                };
                const valor = tag => numeroDeTexto(campo(tag));
                const bruto = valor('ValorServicos');
                const liquido = valor('ValorLiquidoNfse');
                const ir = valor('ValorIr');
                const prev = valor('ValorInss');
                const flagISS = campo('IssRetido').toUpperCase();
                const iss = ['2', 'N', 'NAO', 'NÃO', 'FALSE'].includes(flagISS) ? 0
                    : ['1', 'S', 'SIM', 'TRUE'].includes(flagISS)
                        ? (valor('ValorIssRetido') ?? valor('ValorIss')) : null;
                const semOutrosAjustes = ['ValorDeducoes', 'OutrasRetencoes',
                    'DescontoIncondicionado', 'DescontoCondicionado'].every(tag => {
                    const v = valor(tag);
                    return v === 0 || (v === null && !filhos.some(el => nome(el) === tag.toLowerCase()));
                });
                const cent = v => Math.round(v * 100);
                if (semOutrosAjustes && [bruto, liquido, ir, prev, iss].every(v => v !== null && v >= 0) &&
                    bruto > 0 && liquido <= bruto &&
                    ir === irrf && prev === inss && valor('ValorCsll') === csll &&
                    valor('ValorPis') === pis && valor('ValorCofins') === cofins) {
                    const retencaoTotal = cent(bruto) - cent(liquido);
                    const agrupada = cent(ir) + cent(prev) + cent(iss) + cent(csll);
                    const separada = agrupada + cent(pis) + cent(cofins);
                    if (retencaoTotal === agrupada && retencaoTotal !== separada) {
                        pis = null;
                        cofins = null;
                        logDebug('[SIGEO] XML ABRASF: contribuições sociais agrupadas confirmadas pelo líquido da NF.');
                    }
                }
            }
        }

        // No padrão nacional, vPis/vCofins representam apuração própria.
        if (nacional && csll > 0) { pis = null; cofins = null; }
        const partesSociais = [csll, pis, cofins].filter(v => v !== null);
        const contribuicoesSociais = partesSociais.length
            ? arredondar2(partesSociais.reduce((a, b) => a + b, 0))
            : null;

        const federais = (irrf === null && contribuicoesSociais === null)
            ? null
            : arredondar2((irrf || 0) + (contribuicoesSociais || 0));

        // ISSQN: sempre o valor RETIDO.
        const issqnApurado = num('vISSQN', 'ValorISS', 'ValorIss');
        const valorIssRetido = num('ValorIssRetido');
        const tpRetISSQN = txt('tpRetISSQN');
        const flagRetido = txt('ISSRetido', 'IssRetido');

        let issqnRetido = null;
        if (valorIssRetido !== null) {
            issqnRetido = valorIssRetido;
        } else if (tpRetISSQN === '2' || tpRetISSQN === '3') {
            issqnRetido = issqnApurado;
        } else if (['SIM', 'S', '1', 'TRUE'].includes(flagRetido)) {
            issqnRetido = issqnApurado;
        } else if (tpRetISSQN === '1' || ['NAO', 'NÃO', 'N', '2', 'FALSE'].includes(flagRetido)) {
            issqnRetido = 0;
        }

        // Base de cálculo do ISSQN: no padrão nacional é o <vBC> irmão do <vISSQN>
        // (existe outro <vBC> no bloco IBSCBS, que NÃO serve); nos demais padrões,
        // vem em ValorBase/BaseCalculo.
        let baseISSQN = null;
        const elISSQN = Array.from(xmlDoc.getElementsByTagName('*'))
            .find(el => (el.localName || el.nodeName || '').toLowerCase().replace(/^.*:/, '') === 'vissqn');
        if (elISSQN && elISSQN.parentNode) {
            const irmao = Array.from(elISSQN.parentNode.children || [])
                .find(el => (el.localName || el.nodeName || '').toLowerCase().replace(/^.*:/, '') === 'vbc');
            if (irmao) baseISSQN = numeroDeTexto(irmao.textContent);
        }
        if (baseISSQN === null) baseISSQN = num('ValorBase', 'BaseCalculo', 'ValorBaseCalculo', 'BaseCalculoISS');

        return {
            inss, irrf, contribuicoesSociais, federais,
            issqnApurado, issqnRetido, baseISSQN,
            ...(nacional ? resumoNacional(nacional, {federais, inss, issqnRetido, contribuicoesSociais}) : {}),
            origem: 'xml',
            modelo: nacional ? 'NFS-e nacional' : ehNFCom ? 'NFCom' : ''
        };
    }

    function interceptarNavegacaoSPA() {
        const originalOpen = XMLHttpRequest.prototype.open;
        const originalSend = XMLHttpRequest.prototype.send;

        XMLHttpRequest.prototype.open = function (method, url) {
            this._url = url;
            this._method = method;

            if (url.includes('https://api.sigeo.jt.jus.br/sidof-service/documentosFiscais/jt?pageSize=')) {

                const urlObj = new URL(url, window.location.origin);
                const params = urlObj.searchParams;
                if (params.has('pageSize')) {
                    let campoPageSize = document.querySelector('mat-select')?.textContent || '';

                    logDebug(`Capturada requisição de documentos fiscais com url=${url} e campo pageSize = `, campoPageSize);

                    params.set('pageSize', campoPageSize);
                    url = urlObj.toString();
                    this._url = url;
                    logDebug('[SIGEO] Nova URL:', url);
                }

            }
            return originalOpen.call(this, method, url, arguments);
        };

        XMLHttpRequest.prototype.send = function (body) {
            const url = this._url;

            // Detectar requisições de mudança de tela
            if (url && url.includes('/menu/path/jt?sistema=SIDOF&path=/')) {
                this.addEventListener('load', function () {
                    if (this.status === 200) {
                        // Extrair nome da tela da URL
                        const match = url.match(/path=\/([^&]+)/);
                        const nomeTela = match ? match[1] : 'desconhecida';

                        logDebug(`[SIGEO] 🔄 Navegação detectada para tela: ${nomeTela}`);
                        logDebug(`[SIGEO] URL completa: ${url}`);


                        if (nomeTela.toLowerCase().includes('documentosFiscaisUG'.toLowerCase())) {
                            setTimeout(() => {
                                logDebug(`Iniciando robô na tela de documentos fiscais.`);

                                carregarTabelaIBGE();
                                let processamento = new ProcessamentoDocsFiscais(document);
                                processamento.inicializarControleOpcoes();
                                window._sigeoProcessamento = processamento;
                                adicionarFiltroDataAteste();
                            }, 500);
                        }
                    }
                });
            }

            if (!this._sigeoListenerAdicionado) {
                this._sigeoListenerAdicionado = true;

                this.addEventListener('load', function () {
                    if (typeof this._url === 'string' && this._url.includes('/protocol/openid-connect/token') && this.status === 200) {
                        const ct = this.getResponseHeader('content-type') || '';
                        if (ct.includes('application/json')) {
                            try {
                                const jsonResp = JSON.parse(this.responseText);
                                if (jsonResp.access_token) {
                                    BEARER_TOKEN = jsonResp.access_token;
                                    if (BEARER_TOKEN) {
                                        logDebug('[SIGEO] Token Bearer capturado via send');
                                    }
                                    else {
                                        logDebug('[SIGEO] Token Bearer vazio via send');
                                    }
                                }
                            } catch (e) {
                                console.error('[SIGEO] Erro ao avaliar token:', e);
                            }
                        }
                    }
                }, false);
            }
            return originalSend.apply(this, arguments);
        }
    }


    interceptarNavegacaoSPA();
    ajustarOpçõesAdicionais();

    // ── Interceptação antecipada da tabela ──────────────────────────────────
    // Instala o listener XHR para /sidof-service/documentosFiscais/jt
    // ANTES de qualquer navegação, para nunca perder a primeira resposta.
    (function interceptacaoAntecipada() {
        const URL_TABELA = '/sidof-service/documentosFiscais/jt';
        const _origOpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function (method, url) {
            if (typeof url === 'string' && url.includes(URL_TABELA)) {
                this.addEventListener('load', function () {
                    try {
                        if (this.status === 200 && (this.getResponseHeader('content-type') || '').includes('application/json')) {
                            const dados = JSON.parse(this.responseText);
                            if (dados?.results) {
                                window._sigeoUltimosDadosTabela = dados.results;
                                window.dispatchEvent(new CustomEvent('_sigeoTabelaAtualizada', { detail: dados }));
                                logDebug('[SIGEO] ⚡ interceptacaoAntecipada: tabela capturada,', dados.results.length, 'registros');
                            }
                        }
                    } catch (e) { /* silently ignore */ }
                });
            }
            return _origOpen.apply(this, arguments);
        };
    })();

    logDebug(`${new Date().toISOString()} - [SIGEO Script] v9.3 inicializado - Robô SIGEO ativado!`);

    // ── Inicialização robusta: garante que o robô sobe mesmo quando o
    //    usuário já está na tela de documentos fiscais ao carregar/recarregar
    //    a página, sem depender do evento de navegação SPA.
    (function inicializacaoRobusta() {
        let _roboCriado = false;

        function _eTelaDocsFiscais() {
            return !!(
                document.querySelector('app-documentofiscal-ug') ||
                window.location.href.includes('documentosFiscaisUG') ||
                (document.querySelector('h2') &&
                 document.querySelector('h2').textContent.includes('Documentos Fiscais'))
            );
        }

        function _subirRobo() {
            if (_roboCriado) return;
            _roboCriado = true;
            logDebug('[SIGEO Script] 🚀 Robô iniciado via inicializacaoRobusta');
            carregarTabelaIBGE();
            const processamento = new ProcessamentoDocsFiscais(document);
            processamento.inicializarControleOpcoes();
            window._sigeoProcessamento = processamento;
            adicionarFiltroDataAteste();

            // Se a tabela já foi carregada antes do robô subir, alimenta os dados agora
            if (window._sigeoUltimosDadosTabela && window._sigeoUltimosDadosTabela.length > 0) {
                logDebug('[SIGEO Script] ♻️ Recuperando dados da tabela já carregada:', window._sigeoUltimosDadosTabela.length, 'registros');
                processamento.dadosConsultaTabelaDocsFiscais = window._sigeoUltimosDadosTabela;
                processamento.controlarExibicaoBotoesRobo();
            }

            // Sempre que a tabela for (re)carregada, reconecta os listeners
            window.addEventListener('_sigeoTabelaAtualizada', function (e) {
                const proc = window._sigeoProcessamento;
                if (!proc) return;
                const dados = e.detail?.results;
                if (dados) {
                    proc.dadosConsultaTabelaDocsFiscais = dados;
                    proc.controlarExibicaoBotoesRobo();
                }
            });
        }

        // 1) Tenta imediatamente se DOM já tiver o componente Angular
        if (_eTelaDocsFiscais()) {
            _subirRobo();
            return;
        }

        // 2) Polling curto (50 ms × 120 = até 6 s) aguardando o Angular montar
        let _tentativas = 0;
        const _poll = setInterval(() => {
            _tentativas++;
            if (_eTelaDocsFiscais()) {
                clearInterval(_poll);
                _subirRobo();
                return;
            }
            if (_tentativas >= 120) {
                clearInterval(_poll);
                logDebug('[SIGEO Script] inicializacaoRobusta: tela de docs fiscais não detectada no tempo limite.');
            }
        }, 50);

        // 3) MutationObserver como fallback adicional — detecta quando o
        //    componente Angular é inserido no DOM após o Angular terminar
        //    de rotear (ex.: primeiro acesso, navegação direta pela URL)
        const _obs = new MutationObserver(() => {
            if (_eTelaDocsFiscais()) {
                _obs.disconnect();
                clearInterval(_poll);
                _subirRobo();
            }
        });
        if (document.body) {
            _obs.observe(document.body, { childList: true, subtree: true });
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                _obs.observe(document.body, { childList: true, subtree: true });
            });
        }
    })();

    function municipioPorCodigoIBGE(codigoIBGE) {
        if (!TABELA_MUNICIPIOS_IBGE_MG || TABELA_MUNICIPIOS_IBGE_MG.lenght == 0) {
            carregarTabelaIBGE();
        }

        let codigo = codigoIBGE.toString().startsWith('31') ? codigoIBGE : `31${codigoIBGE}`;

        if (codigo in TABELA_MUNICIPIOS_IBGE_MG) {
            return TABELA_MUNICIPIOS_IBGE_MG[codigo];
        }
        return '';
    }

    function normalizarString(str) {
        return (str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toUpperCase();
    }

    // Observou-se várias notas fiscais em que se captura município com o texto todo, como Prefeitura Municipal de Belo Horizonte  Secretaria Municipal de Fazenda - SMFA
    function municipioIBGEPorTexto(textoMunicipio) {
        const textoNormalizado = normalizarString(textoMunicipio);

        if (!TABELA_MUNICIPIOS_IBGE_MG || TABELA_MUNICIPIOS_IBGE_MG.lenght == 0) {
            carregarTabelaIBGE();
        }

        for (const [codigo, municipio] of Object.entries(TABELA_MUNICIPIOS_IBGE_MG)) {
            const municipioNormalizado = normalizarString(municipio);

            if (textoNormalizado.includes(municipioNormalizado)) {
                return municipio;
            }

        }

        return '';
    }

    function carregarTabelaIBGE() {
        let linhas = CSV_MIN_IBGE_MUNICIPIOS_MG.split('|');
        for (let i = 0; i < linhas.length; i++) {
            let campos = linhas[i].split(';');
            TABELA_MUNICIPIOS_IBGE_MG[`31${campos[0]}`] = campos[1].trim();
        }
        logDebug(`Tabela IBGE carregada`);
    }

    function normalizarNumeroPercentual(numero) {
        if (numero && !Number.isNaN(numero)) {
            let posicaoPontoDecimal = numero.toString().lastIndexOf('.');
            let quantidadeDigitos = 2; // Quantidade de dígitos do número decimal corresponde ao percentual

            if (posicaoPontoDecimal >= 0) {
                let quantidadeCasasDecimais = numero.toString().length - (posicaoPontoDecimal + 1); // Soma 1 para contar a partir do ponto decimal
                quantidadeDigitos += quantidadeCasasDecimais;
            }
            // Necessário usar o toFixed para resolver problemas como 2.01 que no javascript vira 0.020099999999999996 sem ajuste
            let numeroAjustado = (numero / 100).toFixed(quantidadeDigitos);
            return numeroAjustado;
        }
        return numero;

    }

    async function buscarMunicipioIBGE(codigoIBGE) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${codigoIBGE}`,
                headers: {
                    'Accept': 'application/json'
                },
                onload: function (response) {
                    try {
                        if (response.status === 200) {
                            const dados = JSON.parse(response.responseText);
                            logDebug('✅ Município encontrado:', dados.nome);
                            resolve(dados);
                        } else if (response.status === 404) {
                            reject(new Error(`Município com código ${codigoIBGE} não encontrado`));
                        } else {
                            reject(new Error(`Erro na API: ${response.status} - ${response.statusText}`));
                        }
                    } catch (e) {
                        reject(new Error(`Erro ao processar resposta: ${e.message}`));
                    }
                },
                onerror: function (error) {
                    reject(new Error(`Erro na requisição: ${error.statusText || 'Falha na conexão'}`));
                },
                ontimeout: function () {
                    reject(new Error('Timeout na requisição à API do IBGE'));
                },
                timeout: 10000 // 10 segundos
            });
        });
    }

    function ajustarOpçõesAdicionais() {
        const originalDefineProperty = Object.defineProperty;

        Object.defineProperty = function (obj, prop, descriptor) {
            // Qualquer erro no interceptor NÃO pode derrubar a aplicação:
            // em caso de falha, segue com o descriptor original intacto.
            try {
                // Interceptar pageSize
                if (prop === 'pageSize') {
                    descriptor = ajustarValorPadrãoQuantidadeRegistros(descriptor) || descriptor;
                }

                // Interceptar pageSizeOptions
                if (prop === 'pageSizeOptions') {
                    descriptor = adicionarNovasOpçõesQuantidadeRegistros(descriptor) || descriptor;
                }
            } catch (e) {
                console.warn('[SIGEO] Erro no interceptor de defineProperty (ignorado):', e);
            }

            return originalDefineProperty.call(this, obj, prop, descriptor);
        };
    }

    function adicionarFiltroDataAteste() {
        let telaAtualÉDocsFiscais = document.querySelector('app-documentofiscal-ug') || document.querySelector('h2')?.textContent == 'Documentos Fiscais';

        if (!telaAtualÉDocsFiscais) {
            logDebug(`Filtros de data de ateste não dicionados por não estarmos na tela de documentos fiscais.`);
            return;
        }

        // PARTE 2: Adicionar campos no dialog
        function observarDialogs() {
            if (!document.body) {
                setTimeout(observarDialogs, 100);
                return;
            }

            const observer = new MutationObserver(() => {
                const dialogs = document.querySelectorAll('.mat-dialog-container');

                dialogs.forEach(dialog => {
                    if (!dialog.dataset.customizado) {
                        const titulo = dialog.querySelector('h2[mat-dialog-title]');

                        if (titulo?.textContent.trim() === 'Opções de Filtro') {
                            dialog.dataset.customizado = 'true';
                            logDebug('✅ Dialog de filtro encontrado');

                            setTimeout(() => {
                                adicionarCamposDataAteste(dialog);
                                interceptarBotaoFiltrar(dialog);
                            }, 300);
                        }
                    }
                });
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            logDebug('✅ Observer configurado');
        }

        function adicionarCamposDataAteste(dialog) {
            let telaAtualÉDocsFiscais = document.querySelector('app-documentofiscal-ug') || document.querySelector('h2')?.textContent == 'Documentos Fiscais';

            if (!telaAtualÉDocsFiscais) {
                logDebug(`Filtros de data de ateste não dicionados por não estarmos na tela de documentos fiscais.`);
                return;
            }


            // Encontrar o mat-dialog-content
            const content = dialog.querySelector('mat-dialog-content');

            if (!content) {
                logDebug('❌ mat-dialog-content não encontrado');
                return;
            }

            // Criar container para os novos campos
            const container = document.createElement('div');
            container.style.cssText = `display: block;`;

            container.innerHTML = `
            <div style="margin-bottom: 12px;">
                <strong style="font-size: 12px; display: flex; align-items: center; gap: 8px;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                    </svg>
                    Período de Ateste
                </strong>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;padding-bottom:10px;">
                <div class="campo-data">
                    <label for="custom-ateste-inicio"
                           style="display: block; margin-bottom: 4px; font-size: 12px; color: #666; font-weight: 500;">
                        Data Início
                    </label>
                    <input type="date"
                           id="custom-ateste-inicio"
                           class="mat-input-element"
                           style="width: 80%; padding: .5rem; border: 1px solid #ccc; border-radius: 4px;
                                  font-size: 14px; transition: all 0.3s; font-family: inherit;">
                </div>

                <div class="campo-data">
                    <label for="custom-ateste-fim"
                           style="display: block; margin-bottom: 4px; font-size: 12px; color: #666; font-weight: 500;">
                        Data Fim
                    </label>
                    <input type="date"
                           id="custom-ateste-fim"
                           class="mat-input-element"
                           style="width: 80%; padding: .5rem; border: 1px solid #ccc; border-radius: 4px;
                                  font-size: 14px; transition: all 0.3s; font-family: inherit;">
                </div>
            </div>
        `;

            // Inserir no dialog, logo após o último mat-form-field
            const ultimoFormField = content.querySelector('mat-form-field:last-of-type');
            if (ultimoFormField) {
                ultimoFormField.parentNode.insertBefore(container, ultimoFormField.nextSibling);
            } else {
                content.appendChild(container);
            }

            // Adicionar estilo de hover nos inputs
            const style = document.createElement('style');
            style.textContent = `
            #custom-ateste-inicio:hover,
            #custom-ateste-fim:hover {
                border-color: #4CAF50;
            }
            #custom-ateste-inicio:focus,
            #custom-ateste-fim:focus {
                outline: none;
                border-color: #4CAF50;
                box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
            }
        `;
            document.head.appendChild(style);

            // Configurar eventos de mudança
            const inputInicio = container.querySelector('#custom-ateste-inicio');
            const inputFim = container.querySelector('#custom-ateste-fim');

            if (inputInicio && FILTRO_ATESTE_ATUAL.dataAtesteInicio) {
                inputInicio.value = FILTRO_ATESTE_ATUAL.dataAtesteInicio;
            }

            if (inputFim && FILTRO_ATESTE_ATUAL.dataAtesteFim) {
                inputFim.value = FILTRO_ATESTE_ATUAL.dataAtesteFim;
            }

            inputInicio.addEventListener('change', function () {
                FILTRO_ATESTE_ATUAL.dataAtesteInicio = this.value;
            });

            inputFim.addEventListener('change', function () {
                FILTRO_ATESTE_ATUAL.dataAtesteFim = this.value;
            });

            logDebug('✅ Campos adicionados ao dialog');
        }

        function interceptarBotaoFiltrar(dialog) {
            // Encontrar o botão "Filtrar" (geralmente tem color="primary")
            const botoes = dialog.querySelectorAll('button[mat-raised-button]');

            botoes.forEach(botao => {
                const texto = botao.textContent.trim();

                if (texto === 'Filtrar' || texto === 'Aplicar') {
                    logDebug('🔘 Botão de filtrar encontrado');

                    botao.addEventListener('click', function (e) {
                        logDebug('🔍 Filtro sendo aplicado com datas:', {
                            dataAtesteInicio: FILTRO_ATESTE_ATUAL.dataAtesteInicio,
                            dataAtesteFim: FILTRO_ATESTE_ATUAL.dataAtesteFim
                        });

                        FILTRO_ATESTE_ATUAL.filtroAplicado = true;
                        if (FILTRO_ATESTE_ATUAL.dataAtesteInicio || FILTRO_ATESTE_ATUAL.dataAtesteFim) {
                            adicionarChipsFiltroAteste();
                        }
                    }, true);
                }

                // Também interceptar o botão "Limpar"
                if (texto === 'Limpar') {
                    botao.addEventListener('click', function () {
                        logDebug('🗑️ Limpando filtros de data ateste');
                        FILTRO_ATESTE_ATUAL.dataAtesteInicio = null;
                        FILTRO_ATESTE_ATUAL.dataAtesteFim = null;

                        // Limpar os inputs
                        const inputInicio = dialog.querySelector('#custom-ateste-inicio');
                        const inputFim = dialog.querySelector('#custom-ateste-fim');

                        if (inputInicio) inputInicio.value = '';
                        if (inputFim) inputFim.value = '';
                    }, true);
                }
            });
        }

        function formatarData(dataISO) {
            if (!dataISO) return '';
            const [ano, mes, dia] = dataISO.split('-');
            return `${dia}/${mes}/${ano}`;
        }

        // Iniciar
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => { observarDialogs(); observarChips(); });
        } else {
            observarDialogs();
            observarChips();
        }

    }


    function adicionarChipsFiltroAteste() {
        // Encontrar o mat-chip-list na página
        const chipList = document.querySelector('mat-chip-list');

        if (!chipList) {
            setTimeout(adicionarChipsFiltroAteste, 500);
            return;
        }

        // logDebug('✅ mat-chip-list encontrado');

        const wrapper = chipList.querySelector('.mat-chip-list-wrapper');
        if (!wrapper) {
            logDebug('❌ mat-chip-list-wrapper não encontrado');
            return;
        }

        // Remover chips anteriores de data ateste (se existirem)
        const chipsAntigos = wrapper.querySelectorAll('.chip-custom-ateste');
        chipsAntigos.forEach(chip => chip.remove());

        // Adicionar chip para Data Início (se preenchida)
        if (FILTRO_ATESTE_ATUAL.dataAtesteInicio) {
            const chipInicio = criarChip(
                'Início data ateste: ' + formatarData(FILTRO_ATESTE_ATUAL.dataAtesteInicio),
                'dataAtesteInicio'
            );
            wrapper.appendChild(chipInicio);
            // logDebug('✅ Chip Data Início adicionado');
        }

        // Adicionar chip para Data Fim (se preenchida)
        if (FILTRO_ATESTE_ATUAL.dataAtesteFim) {
            const chipFim = criarChip(
                'Final data ateste: ' + formatarData(FILTRO_ATESTE_ATUAL.dataAtesteFim),
                'dataAtesteFim'
            );
            wrapper.appendChild(chipFim);
            // logDebug('✅ Chip Data Fim adicionado');
        }
    }

    function recarregarDadosTabela() {
        logDebug('[SIGEO] 🔄 Recarregando dados via clique nos botões...');

        // PASSO 1: Encontrar e clicar no botão de filtro
        const btnAbrirFiltro = document.querySelector('button[mattooltip="Opções de Filtro"]') ||
            document.querySelector('button mat-icon[data-mat-icon-type="font"]:contains("filter_list")') ||
            document.querySelector('button.mat-fab-filtro') ||
            document.querySelector('button[mat-mini-fab] mat-icon');

        if (!btnAbrirFiltro) {
            console.error('[SIGEO] ❌ Botão de filtro não encontrado');
            mostrarNotificacao('⚠️ Não foi possível recarregar. Aplique o filtro manualmente.', 'warning');
            return;
        }

        logDebug('[SIGEO] 1️⃣ Clicando no botão de filtro...');
        btnAbrirFiltro.click();

        // PASSO 2: Aguardar modal abrir e clicar em "Filtrar"
        setTimeout(() => {
            const dialog = document.querySelector('.mat-dialog-container');

            if (!dialog) {
                console.error('[SIGEO] ❌ Modal não abriu');
                return;
            }

            // Verificar se é o dialog correto (app-filtro-documento-fiscal)
            const appFiltro = dialog.querySelector('app-filtro-documento-fiscal');

            if (!appFiltro) {
                console.error('[SIGEO] ❌ Dialog incorreto');
                // Fechar dialog
                const btnCancelar = dialog.querySelector('button[mat-dialog-close], button:contains("Cancelar")');
                if (btnCancelar) btnCancelar.click();
                return;
            }

            logDebug('[SIGEO] 2️⃣ Modal aberto, procurando botão Filtrar...');

            // Encontrar botão "Filtrar"
            const btnFiltrar = dialog.querySelector('button[color="primary"]') ||
                Array.from(dialog.querySelectorAll('button[mat-raised-button][color="primary"]'))
                    .find(btn => btn.textContent.trim() === 'Filtrar');

            if (!btnFiltrar) {
                console.error('[SIGEO] ❌ Botão Filtrar não encontrado');
                const btnCancelar = dialog.querySelector('button[mat-dialog-close]');
                if (btnCancelar) btnCancelar.click();
                return;
            }

            logDebug('[SIGEO] 3️⃣ Clicando em Filtrar...');
            btnFiltrar.click();

            logDebug('[SIGEO] ✅ Dados recarregados com sucesso!');

        }, 500); // Aguardar 500ms para o modal renderizar
    }

    function criarChip(texto, propriedade) {
        // Criar estrutura do chip baseada no HTML existente
        const chip = document.createElement('mat-chip');
        chip.className = 'mat-chip mat-focus-indicator mat-primary mat-standard-chip mat-chip-with-trailing-icon ng-star-inserted chip-custom-ateste';
        chip.setAttribute('tabindex', '-1');
        chip.setAttribute('role', 'option');
        chip.setAttribute('aria-disabled', 'false');
        chip.dataset.propriedade = propriedade;

        // Ripple effect
        const ripple = document.createElement('div');
        ripple.className = 'mat-chip-ripple';

        // Texto do chip
        const textNode = document.createTextNode(' ' + texto + ' ');

        // Ícone de remoção
        const icon = document.createElement('mat-icon');
        icon.className = 'mat-icon notranslate mat-chip-remove mat-chip-trailing-icon material-icons mat-ligature-font mat-icon-no-color';
        icon.setAttribute('role', 'img');
        icon.setAttribute('matchipremove', '');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = 'cancel';
        icon.style.cursor = 'pointer';

        // Evento de clique no ícone para remover E recarregar
        icon.addEventListener('click', function (e) {
            e.stopPropagation();

            logDebug('🗑️ Removendo filtro:', propriedade);

            // 1. Limpar a configuração
            if (FILTRO_ATESTE_ATUAL) {
                FILTRO_ATESTE_ATUAL[propriedade] = null;
            }

            // 2. Remover o chip visualmente
            chip.remove();

            // 3. Limpar o input no dialog (se estiver aberto)
            const inputId = propriedade === 'dataAtesteInicio' ? 'custom-ateste-inicio' : 'custom-ateste-fim';
            const input = document.getElementById(inputId);
            if (input) {
                input.value = '';
            }

            // 4. IMPORTANTE: Recarregar os dados da tabela
            recarregarDadosTabela();

            logDebug('✅ Filtro removido e dados recarregados');
        });

        // Montar o chip
        chip.appendChild(ripple);
        chip.appendChild(textNode);
        chip.appendChild(icon);

        // Estilo de hover
        chip.addEventListener('mouseenter', function () {
            this.style.backgroundColor = '#e0e0e0';
            icon.style.color = '#f44336'; // Vermelho no hover
        });

        chip.addEventListener('mouseleave', function () {
            this.style.backgroundColor = '';
            icon.style.color = '';
        });

        return chip;
    }

    function formatarData(dataISO) {
        if (!dataISO) return '';
        const [ano, mes, dia] = dataISO.split('-');
        return `${dia}/${mes}/${ano}`;
    }

    // PARTE 3: Observer para detectar quando os chips aparecem
    function observarChips() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.tagName === 'MAT-CHIP-LIST') {
                        logDebug('🔍 mat-chip-list detectado');

                        // Aguardar um pouco para garantir que os chips do Angular foram renderizados
                        setTimeout(() => {
                            if (FILTRO_ATESTE_ATUAL.dataAtesteInicio || FILTRO_ATESTE_ATUAL.dataAtesteFim) {
                                adicionarChipsFiltroAteste();
                            }
                        }, 200);
                    }
                });
            });
        });

        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }





    // ============================================================
    // MÓDULO: Autônomos - Processar RPAs (v6.1.1 ajustado)
    // Integrado ao script principal sem interferência de escopo.
    // ============================================================
    ;
    (function initModuloAutonomos() {
  const URL_ATESTES = '/sidof-service/atestesDocumentosFiscais/jt';
  const URL_ARQUIVO_DOC = '/sidof-service/documentosFiscais/';
  const ID_UG = 80008;

  const DEBUG = SIGEO_DEBUG;

  const TEMPO_ESPERA_IFRAME = 25000;
  const TEMPO_ESPERA_MODAL = 8000;
  const TEMPO_ESPERA_FILTRO = 7000;
  const TEMPO_ESPERA_LINHA = 10000;
  const TEMPO_ESPERA_CAMPOS = 7000;

  let autonomosDadosTabela = [];
  let autonomosSelecionados = [];
  let documentosProcessados = [];

  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  GM_addStyle(`
    #sigeo-bg-host {
      position: fixed;
      width: 1px;
      height: 1px;
      left: -99999px;
      top: -99999px;
      opacity: 0.01;
      pointer-events: none;
      z-index: -1;
      overflow: hidden;
    }
    #sigeo-bg-host iframe {
      width: 1440px;
      height: 900px;
      border: 0;
    }
    #sigeo-botao-processar-autonomos {
      margin-left: 8px !important;
    }
    .sigeo-autonomo-badge {
      margin-right: 4px;
      vertical-align: middle;
    }
    #modal-autonomos-sigeo table th,
    #modal-autonomos-sigeo table td {
      border: 1px solid #d9d9d9;
      padding: 6px 8px;
      font-size: 12px;
      vertical-align: middle;
      white-space: nowrap;
    }
    #modal-autonomos-sigeo table th {
      background: #f5f5f5;
      position: sticky;
      top: 0;
      z-index: 2;
    }
    .sigeo-autonomo-ok { background: #e8f5e9; }
    .sigeo-autonomo-warn { background: #fff9c4; }
    .sigeo-autonomo-erro { background: #ffebee; }
  `);

  function autonomosLog(...args) {
    if (DEBUG) logDebug('[Autônomos]', ...args);
  }

  function autonomosWarn(...args) {
    console.warn('[Autônomos]', ...args);
  }

  function autonomosErr(...args) {
    console.error('[Autônomos]', ...args);
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function esperar(condicao, timeout = 10000, intervalo = 120) {
    const inicio = Date.now();
    while (Date.now() - inicio < timeout) {
      const valor = await condicao();
      if (valor) return valor;
      await sleep(intervalo);
    }
    return null;
  }

  function texto(el) {
    return String(el?.textContent || '').trim();
  }

  function somenteNumeros(valor) {
    return String(valor || '').replace(/\D/g, '');
  }

  function normalizarProad(valor) {
    return String(valor || '')
      .replace(/PROAD/gi, '')
      .trim()
      .replace(/\s+/g, '')
      .replace(/[^\d/]/g, '');
  }

  function normalizarNumeroEmpenho(valor) {
    const txt = String(valor || '').trim().toUpperCase();
    const match = txt.match(/(\d{4}NE\d{6})/i);
    return match ? match[1] : '';
  }

  function extrairEmpenhosTexto(valor) {
    const txt = String(valor || '').toUpperCase();
    const matches = txt.match(/\d{4}NE\d+/gi) || [];
    const vistos = new Set();
    const lista = [];

    for (const m of matches) {
      const emp = normalizarNumeroEmpenho(m);
      if (emp && !vistos.has(emp)) {
        vistos.add(emp);
        lista.push(emp);
      }
    }

    return lista;
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  }

  function clicarElemento(el) {
    if (!el) return false;
    try {
      el.scrollIntoView({ block: 'center', inline: 'center' });
    } catch {}
    el.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    if (typeof el.click === 'function') el.click();
    return true;
  }

  const FormatacaoAutonomos = {
    formatarValorBrasileiro(valor) {
      if (valor === null || valor === undefined || valor === '') return '';
      const num = typeof valor === 'string'
        ? Number(String(valor).replace(/\./g, '').replace(',', '.'))
        : Number(valor);
      if (Number.isNaN(num)) return '';
      return num.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },

    formatarDataBrasileira(dataISO) {
      if (!dataISO) return '';
      const txt = String(dataISO);
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(txt)) return txt;

      const partes = txt.includes('T')
        ? txt.split('T')[0].split('-')
        : txt.split(' ')[0].split('-');

      if (partes.length !== 3) return txt;
      const [ano, mes, dia] = partes;
      return `${dia}/${mes}/${ano}`;
    }
  };

  function copiarClipboard(textoCopiar) {
    navigator.clipboard.writeText(textoCopiar)
      .then(() => autonomosLog('Texto copiado.'))
      .catch(e => autonomosErr('Erro ao copiar:', e));
  }


  /**
   * Registra um listener no load do XHR já interceptado pelo script principal,
   * sem sobrescrever XMLHttpRequest.prototype.open novamente.
   * Captura os dados da tabela de documentos fiscais via evento customizado.
   */
  function registrarListenerTabelaAutonomos() {
    const URL_TABELA = '/sidof-service/documentosFiscais/jt';

    const originalOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      // Adiciona listener apenas nas chamadas à tabela de docs fiscais
      if (typeof url === 'string' && url.includes(URL_TABELA)) {
        this.addEventListener('load', function () {
          try {
            if (this.status === 200) {
              const ct = this.getResponseHeader('content-type') || '';
              if (ct.includes('application/json')) {
                const data = JSON.parse(this.responseText);
                if (Array.isArray(data?.results)) {
                  autonomosDadosTabela = data.results;
                  autonomosLog('Tabela capturada pelo módulo autônomo:', autonomosDadosTabela.length);
                  controlarExibicaoBotoesAutonomo();
                }
              }
            }
          } catch (e) {
            autonomosErr('Erro ao capturar tabela no listener autônomo:', e);
          }
        });
      }
      return originalOpen.apply(this, arguments);
    };
  }


  function extrairRegistroDaLinha(row, indice) {
    const txtLinha = texto(row);
    const cpfCnpj = txtLinha.match(/\d{2,3}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}|\d{3}\.?\d{3}\.?\d{3}-?\d{2}/)?.[0] || '';
    const numeroDoc = txtLinha.match(/\b\d{8,}RA\d+\b/i)?.[0] || '';
    const datas = txtLinha.match(/\b\d{2}\/\d{2}\/\d{4}\b/g) || [];
    const valor = txtLinha.match(/R\$\s*[\d.]+,\d{2}/)?.[0] || '';

    return {
      __fallback: true,
      __rowIndex: indice,
      tipo: /\bRPA\b/i.test(txtLinha) ? 'RPA' : '',
      numero: numeroDoc,
      numeroDocumento: numeroDoc,
      documentoFiscalNumero: numeroDoc,
      dataEmissao: datas[0] || '',
      dataAteste: datas[1] || '',
      valor: valor ? valor.replace(/[R$\s]/g, '').replace(/\./g, '').replace(',', '.') : '',
      fornecedor: { documento: cpfCnpj },
      linhaFallbackTexto: txtLinha
    };
  }

  function registroEAutonomo(registro, row = null) {
    if (registro && String(registro?.tipo || '').toUpperCase() === 'RPA') return true;
    if (row && /\bRPA\b/i.test(texto(row))) return true;
    return false;
  }

  function coletarLinhasSelecionadas() {
    const matTable = document.querySelector('mat-table');
    if (!matTable) return [];

    const rows = Array.from(matTable.querySelectorAll('mat-row'));
    const resultado = [];

    rows.forEach((row, indice) => {
      const checkbox = row.querySelector('input[type="checkbox"]');
      if (checkbox?.checked) {
        resultado.push({ indice, row, checkbox });
      }
    });

    return resultado;
  }

  function obterNomeFornecedorDaLinha(row) {
    // Tenta a célula com classe específica da coluna Fornecedor
    const celula = row.querySelector('mat-cell.cdk-column-fornecedor, mat-cell[class*="column-fornecedor"]');
    if (celula) {
      const clone = celula.cloneNode(true);
      clone.querySelectorAll('span[data-tipo], mat-icon, .mat-icon').forEach(el => el.remove());
      const txt = clone.textContent.trim();
      if (txt && !/^[\d.\-\/]+$/.test(txt)) return txt;
    }
    // Fallback: a célula do Fornecedor vem logo após a célula do CPF/CNPJ na mat-table.
    // Pega todas as células, localiza a que contém o CPF/CNPJ e retorna a PRÓXIMA.
    const celulas = Array.from(row.querySelectorAll('mat-cell'));
    for (let i = 0; i < celulas.length - 1; i++) {
      const txt = celulas[i].textContent.trim().replace(/[.\-\/]/g, '');
      // Identifica célula de CPF (11 dígitos) ou CNPJ (14 dígitos)
      if (/^\d{11}$/.test(txt) || /^\d{14}$/.test(txt)) {
        const clone = celulas[i + 1].cloneNode(true);
        clone.querySelectorAll('span[data-tipo], mat-icon, .mat-icon').forEach(el => el.remove());
        return clone.textContent.trim();
      }
    }
    return '';
  }

  function obterRegistrosSelecionadosAutonomos() {
    const linhasSelecionadas = coletarLinhasSelecionadas();
    if (!linhasSelecionadas.length) return [];

    return linhasSelecionadas
      .map(ls => {
        const registroXHR = autonomosDadosTabela[ls.indice];
        const registro = registroXHR || extrairRegistroDaLinha(ls.row, ls.indice);
        const nomeTela = obterNomeFornecedorDaLinha(ls.row);
        return { ...registro, __nomeFornecedorTela: nomeTela, linha: ls };
      })
      .filter(item => registroEAutonomo(item, item?.linha?.row || null));
  }

  function marcarLinhasAutonomo() {
    const matTable = document.querySelector('mat-table');
    if (!matTable) return;

    const rows = Array.from(matTable.querySelectorAll('mat-row'));
    rows.forEach((row, indice) => {
      const registro = autonomosDadosTabela[indice];
      const celulaNome = row.querySelector('mat-cell:nth-child(3)');
      if (!celulaNome) return;

      const badgeExistente = celulaNome.querySelector('[data-tipo="autonomo-rpa"]');
      const ehAutonomo = registroEAutonomo(registro, row);

      if (ehAutonomo) {
        if (!badgeExistente) {
          const badge = document.createElement('span');
          badge.setAttribute('data-tipo', 'autonomo-rpa');
          badge.className = 'sigeo-autonomo-badge';
          badge.textContent = '🧑‍💼';
          celulaNome.prepend(badge);
        }
      } else if (badgeExistente) {
        badgeExistente.remove();
      }
    });
  }

  function obterAnchorBotoes() {
    return (
      document.querySelector('app-exportacao-csv') ||
      Array.from(document.querySelectorAll('button, a, div, span'))
        .find(el => /Exportar para CSV/i.test((el.textContent || '').trim()))
        ?.closest('button, a, div') ||
      document.querySelector('mat-table')?.parentElement ||
      document.querySelector('table')?.parentElement ||
      document.querySelector('app-documentos-fiscais') ||
      document.body
    );
  }

  function criarBotaoProcessarAutonomos() {
    const botao = document.createElement('button');
    botao.id = 'sigeo-botao-processar-autonomos';
    botao.type = 'button';
    botao.className = 'mat-focus-indicator mat-button mat-button-base';
    botao.style.marginLeft = '8px';
    botao.innerHTML = `
      <span class="mat-button-wrapper">🧑‍💼 Processar autônomos 🤖</span>
      <span matripple="" class="mat-ripple mat-button-ripple"></span>
      <span class="mat-button-focus-overlay"></span>
    `;
    botao.onclick = processarLoteAutonomos;
    return botao;
  }

  function removerBotaoAutonomos() {
    document.getElementById('sigeo-botao-processar-autonomos')?.remove();
  }

  function controlarExibicaoBotoesAutonomo() {
    marcarLinhasAutonomo();
    autonomosSelecionados = obterRegistrosSelecionadosAutonomos();

    const anchor = obterAnchorBotoes();
    if (!anchor) return;

    let existente = document.getElementById('sigeo-botao-processar-autonomos');

    if (autonomosSelecionados.length > 0) {
      if (!existente) {
        existente = criarBotaoProcessarAutonomos();

        if (anchor.matches && anchor.matches('app-exportacao-csv')) {
          if (anchor.nextSibling) {
            anchor.parentElement.insertBefore(existente, anchor.nextSibling);
          } else {
            anchor.parentElement.appendChild(existente);
          }
        } else if (anchor.parentElement) {
          anchor.parentElement.insertBefore(existente, anchor.nextSibling || null);
        } else {
          document.body.appendChild(existente);
        }
      }
    } else {
      removerBotaoAutonomos();
    }
  }

  function adicionarListenerCheckboxes() {
    const matTable = document.querySelector('mat-table');
    if (!matTable) return;

    matTable.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      if (cb.dataset.autonomoListener === '1') return;
      cb.dataset.autonomoListener = '1';

      cb.addEventListener('change', async () => {
        await sleep(100);
        controlarExibicaoBotoesAutonomo();
      });
    });
  }

  function iniciarMonitorDOM() {
    // ── Execução imediata ────────────────────────────────────────────────────
    // Se o Angular já renderizou as linhas antes deste módulo inicializar,
    // o MutationObserver nunca dispara. Por isso rodamos agora e em polling
    // rápido até as mat-row aparecerem, sem esperar nenhum evento.
    let _jaRodouComLinhas = false;
    const _pollDOM = setInterval(() => {
      const rows = document.querySelectorAll('mat-table mat-row');
      if (rows.length > 0) {
        clearInterval(_pollDOM);
        _jaRodouComLinhas = true;
        adicionarListenerCheckboxes();
        marcarLinhasAutonomo();
        controlarExibicaoBotoesAutonomo();
        autonomosLog('✅ iniciarMonitorDOM: linhas detectadas no poll, marcação executada.');
      }
    }, 50);

    // Para o poll após 15s para não ficar rodando para sempre
    setTimeout(() => clearInterval(_pollDOM), 15000);

    // ── MutationObserver: captura renderizações futuras (paginação, filtros) ─
    const observer = new MutationObserver(() => {
      adicionarListenerCheckboxes();
      marcarLinhasAutonomo();
      controlarExibicaoBotoesAutonomo();
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        observer.observe(document.body, { childList: true, subtree: true });
      });
    }

    // ── Segurança: re-aplica a cada 3s ──────────────────────────────────────
    setInterval(() => {
      adicionarListenerCheckboxes();
      controlarExibicaoBotoesAutonomo();
    }, 3000);
  }

  async function capturarAtestes(idDocumentoFiscal, tokenBearer) {
    const url = `https://api.sigeo.jt.jus.br${URL_ATESTES}?idDocumentoFiscal=${encodeURIComponent(idDocumentoFiscal)}&idUnidadeGestora=${ID_UG}&apenasSemRegistroLiquidacao=false&sortField=data&sortDirection=desc&pageSize=20&pageIndex=0`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${tokenBearer}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

      const data = await response.json();
      if (!Array.isArray(data?.results)) return [];

      return data.results.map(registro => {
        const valor = Number(registro.valor || 0);
        const valorPrimeiroGrau = Number(registro.valorPrimeiroGrau || 0);

        return {
          id: registro.id,
          data: registro.data || registro.dataAteste || '',
          valor,
          valorGlosa: Number(registro.valorGlosa || 0),
          valorPrimeiroGrau,
          valorSegundoGrau: valor - valorPrimeiroGrau
        };
      });
    } catch (error) {
      autonomosErr('Erro ao capturar atestes:', error);
      return [];
    }
  }

  async function capturarPDFRPA(idDocumentoFiscal, tokenBearer) {
    const url = `https://api.sigeo.jt.jus.br${URL_ARQUIVO_DOC}${encodeURIComponent(idDocumentoFiscal)}/arquivo/jt`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${tokenBearer}`,
          'Accept': 'application/json, text/plain, */*'
        }
      });

      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

      const blob = await response.blob();
      return await extrairDadosPDFRPA(blob);
    } catch (error) {
      autonomosErr('Erro ao capturar PDF RPA:', error);
      return null;
    }
  }

  async function extrairDadosPDFRPA(blob) {
    try {
      if (typeof pdfjsLib === 'undefined') {
        autonomosErr('PDF.js não carregado.');
        return null;
      }

      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

      let textoCompleto = '';
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        textoCompleto += pageText + '\n';
      }

      const dados = extrairDadosTextoRPA(textoCompleto);
      dados.arrayBuffer = arrayBuffer;
      dados.blob = blob;
      return dados;
    } catch (error) {
      autonomosErr('Erro ao extrair PDF RPA:', error);
      return null;
    }
  }

  function extrairDadosTextoRPA(textoCompleto) {
    const dados = {
      cpf: '',
      dataEmissao: '',
      valor: '',
      textoCompleto
    };

    const regexCPF = /(?:CPF|CPF\/CNPJ)[\s:]*([\d.\-]{11,14})/i;
    const matchCPF = textoCompleto.match(regexCPF);
    if (matchCPF) dados.cpf = matchCPF[1].trim();

    const regexData = /(?:Emitido\s+em|Data\s+de\s+Emiss[ãa]o|Emiss[ãa]o)[\s:]*?(\d{2}\/\d{2}\/\d{4})/i;
    const matchData = textoCompleto.match(regexData);
    if (matchData) {
      const [dia, mes, ano] = matchData[1].split('/');
      dados.dataEmissao = `${ano}-${mes}-${dia}T00:00:00`;
    }

    const regexValor = /(?:Valor\s*(?:L[íi]quido|Bruto|Total)?|R\$\s*)(?:[^0-9]{0,10})?(\d{1,3}(?:\.\d{3})*,\d{2})/i;
    const matchValor = textoCompleto.match(regexValor);
    if (matchValor) {
      dados.valor = matchValor[1].replace(/\./g, '').replace(',', '.');
    }

    return dados;
  }

  function obterCnpjCpfBase(registro) {
    return somenteNumeros(
      registro?.fornecedor?.documento ||
      registro?.cpfCnpj ||
      registro?.documento ||
      ''
    );
  }

  function obterProadBase(registro) {
    return normalizarProad(
      registro?.contratacao?.processoAdministrativo ||
      registro?.processoAdministrativo ||
      registro?.proad ||
      registro?.linhaFallbackTexto ||
      ''
    );
  }

  function obterBancoAgenciaConta(registro) {
    const itemBanco =
      registro?.contratacao?.contaBancaria ||
      registro?.contaBancaria ||
      null;

    let banco = '';
    let agencia = '';
    let conta = '';

    if (itemBanco?.agencia?.banco?.id != null) {
      banco = somenteNumeros(itemBanco.agencia.banco.id);
    } else if (itemBanco?.agencia?.banco?.codigo != null) {
      banco = somenteNumeros(itemBanco.agencia.banco.codigo);
    }

    if (itemBanco?.agencia?.codigo != null) {
      agencia = somenteNumeros(itemBanco.agencia.codigo);
    }

    if (itemBanco?.numero != null) {
      conta = somenteNumeros(itemBanco.numero);
      if (itemBanco?.digitoVerificador != null && itemBanco.digitoVerificador !== '') {
        // Preserva DV alfanumérico (ex.: "X" do Banco do Brasil) — somenteNumeros o apagaria
        conta += String(itemBanco.digitoVerificador).replace(/[^0-9A-Za-z]/g, '').toUpperCase();
      }
    }

    return { banco, agencia, conta };
  }

  // Cache de contas bancárias por fornecedor para não repetir a mesma
  // requisição quando várias linhas do lote pertencem ao mesmo fornecedor.
  const cacheContasBancariasAutonomos = new Map();

  /**
   * Conta bancária do autônomo SEMPRE a partir do cadastro da CONTRATAÇÃO:
   *   1) conta já embutida no registro (registro.contratacao.contaBancaria);
   *   2) consulta a /contratacoes/jt por PROAD, com fallback por CPF/CNPJ;
   *   3) só se PERMITIR_FALLBACK_FORNECEDOR estiver ligado, cai para a
   *      primeira conta ATIVA do cadastro do fornecedor.
   * Formatação idêntica à da cópia em lote (banco = código; agência com 4
   * dígitos; conta = número + DV, preservando DVs alfanuméricos e DV zero).
   */
  function formatarContaBancariaAutonomo(item) {
    if (!item) return null;

    let banco = '';
    if (item?.agencia?.banco?.id != null) banco = String(item.agencia.banco.id);
    else if (item?.agencia?.banco?.codigo != null) banco = String(item.agencia.banco.codigo);

    let agencia = item?.agencia?.codigo != null ? String(item.agencia.codigo) : '';
    if (agencia && agencia.length < 4) agencia = agencia.padStart(4, '0');

    const dv = (item?.digitoVerificador != null && item.digitoVerificador !== '')
      ? String(item.digitoVerificador).replace(/[^0-9A-Za-z]/g, '').toUpperCase()
      : '';
    const conta = `${item?.numero != null ? item.numero : ''}${dv}`;

    if (!banco && !agencia && !conta) return null;
    return { banco, agencia, conta };
  }

  async function obterDadosBancariosAutonomo(registro) {
    // 1) Conta da contratação já presente no registro
    let dados = formatarContaBancariaAutonomo(
      registro?.contratacao?.contaBancaria || registro?.contaBancaria || null
    );
    if (dados) return dados;

    // 2) Consulta ao cadastro de contratações
    try {
      const proad = obterProadBase(registro);
      const cpfCnpj = obterCnpjCpfBase(registro);
      const achado = await buscarContaBancariaContratacao(proad, cpfCnpj, BEARER_TOKEN);
      dados = formatarContaBancariaAutonomo(achado?.contaBancaria);
      if (dados) return dados;
      autonomosWarn(`Contratação sem conta bancária (PROAD=${proad || '?'}, doc=${cpfCnpj || '?'}).`);
    } catch (e) {
      autonomosWarn('Falha ao buscar conta bancária no cadastro de contratações:', e);
    }

    // 3) Fallback opcional para o cadastro do fornecedor
    const idFornecedor = registro?.fornecedor?.id;
    if (PERMITIR_FALLBACK_FORNECEDOR && idFornecedor && BEARER_TOKEN) {
      try {
        let contas;
        if (cacheContasBancariasAutonomos.has(idFornecedor)) {
          contas = cacheContasBancariasAutonomos.get(idFornecedor);
        } else {
          const resp = await fetch(`https://api.sigeo.jt.jus.br/sidof-service/fornecedores/${idFornecedor}/contasBancarias/jt`, {
            headers: { 'Authorization': `Bearer ${BEARER_TOKEN}` }
          });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          contas = await resp.json();
          cacheContasBancariasAutonomos.set(idFornecedor, contas);
        }
        dados = formatarContaBancariaAutonomo(obterPrimeirosDadosBancariosAtivos(contas));
        if (dados) return dados;
      } catch (e) {
        autonomosWarn(`Falha ao buscar contas bancárias do fornecedor id=${idFornecedor}:`, e);
      }
    }

    return { banco: '', agencia: '', conta: '' };
  }

  function criarHostBackground() {
    let host = document.getElementById('sigeo-bg-host');
    if (host) host.remove();

    host = document.createElement('div');
    host.id = 'sigeo-bg-host';

    const iframe = document.createElement('iframe');
    iframe.setAttribute('title', 'SIGEO background');
    iframe.src = 'https://exe.sigeo.jt.jus.br/contratacoes?pageSize=100';

    host.appendChild(iframe);
    document.body.appendChild(host);

    return { host, iframe };
  }

  function destruirHostBackground() {
    const host = document.getElementById('sigeo-bg-host');
    if (host) host.remove();
  }

  async function esperarIframePronto(iframe) {
    return await esperar(() => {
      try {
        const doc = iframe.contentDocument;
        const win = iframe.contentWindow;
        if (!doc || !win || !doc.body) return null;
        if (!/Contratações/i.test(doc.body.innerText || '')) return null;
        return { doc, win };
      } catch {
        return null;
      }
    }, TEMPO_ESPERA_IFRAME, 180);
  }

  function bgTexto(el) {
    return String(el?.textContent || '').trim();
  }

  function bgIsVisible(win, el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = win.getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  }

  function bgClick(win, el) {
    if (!el) return false;
    try {
      el.scrollIntoView({ block: 'center', inline: 'center' });
    } catch {}
    el.dispatchEvent(new win.MouseEvent('pointerdown', { bubbles: true }));
    el.dispatchEvent(new win.MouseEvent('mousedown', { bubbles: true }));
    el.dispatchEvent(new win.MouseEvent('mouseup', { bubbles: true }));
    el.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
    if (typeof el.click === 'function') el.click();
    return true;
  }

  async function bgEsperar(condicao, timeout = 10000, intervalo = 100) {
    const inicio = Date.now();
    while (Date.now() - inicio < timeout) {
      const valor = await condicao();
      if (valor) return valor;
      await sleep(intervalo);
    }
    return null;
  }

  /**
   * Fecha todos os modais/dialogs abertos no iframe e aguarda a tela
   * de contratações estabilizar. Deve ser chamado antes de processar
   * cada documento quando o iframe é compartilhado entre múltiplos docs.
   */
  async function bgResetarEstadoIframe(doc, win) {
    autonomosLog('🔄 Resetando estado do iframe...');

    // Fecha qualquer dialog aberto (Cancelar, Fechar, ×, ESC)
    const tentativas = 3;
    for (let t = 0; t < tentativas; t++) {
      const dialogs = Array.from(doc.querySelectorAll('mat-dialog-container, .cdk-overlay-pane'));
      if (dialogs.length === 0) break;

      // Tenta fechar pelo botão Cancelar, depois Fechar, depois ×
      for (const regex of [/^cancelar$/i, /^fechar$/i, /^[×x✕]$/i]) {
        bgFecharDialogPorTexto(doc, win, regex);
      }

      // Tenta ESC
      doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(250);
    }

    // Aguarda qualquer overlay sumir
    await bgEsperar(() => {
      const overlays = doc.querySelectorAll('mat-dialog-container, .cdk-overlay-backdrop');
      return overlays.length === 0 ? true : null;
    }, 3000, 100);

    // Pausa para o Angular estabilizar (maior em lotes grandes)
    await sleep(500);
    autonomosLog('✅ Estado do iframe resetado.');
  }

  async function bgAbrirFiltro(doc, win) {
    // Não filtra por visibilidade — iframe oculto tem getBoundingClientRect = 0
    const botoes = Array.from(doc.querySelectorAll('button, mat-icon, .mat-icon, [aria-label], [title]'));

    const botao = botoes.find(el => {
      const ref = [
        bgTexto(el),
        el.getAttribute?.('aria-label') || '',
        el.getAttribute?.('title') || ''
      ].join(' ');
      return /filter|filtro/i.test(ref);
    });

    if (!botao) return false;
    bgClick(win, botao);
    await sleep(400);
    return true;
  }

  async function bgObterModalFiltro(doc) {
    return await bgEsperar(() => {
      const modais = Array.from(doc.querySelectorAll('mat-dialog-container, .cdk-overlay-pane, .mat-dialog-container'));
      return modais.find(el => /Opções de Filtro/i.test(bgTexto(el))) || null;
    }, TEMPO_ESPERA_FILTRO, 120);
  }

  async function bgLimparFiltro(doc, win) {
    const modal = await bgObterModalFiltro(doc);
    if (!modal) return false;

    const botoes = Array.from(modal.querySelectorAll('button'));
    const botaoLimpar = botoes.find(el => /^limpar$/i.test(bgTexto(el)));
    if (!botaoLimpar) return false;

    bgClick(win, botaoLimpar);
    await sleep(250);
    return true;
  }

  async function bgPreencherCpfCnpj(doc, win, cpfCnpj) {
    const modal = await bgObterModalFiltro(doc);
    if (!modal) return false;

    await bgLimparFiltro(doc, win);

    const inputs = Array.from(modal.querySelectorAll('input, textarea'));
    const input = inputs.find(el => {
      const ref = [
        el.getAttribute('placeholder') || '',
        el.getAttribute('aria-label') || '',
        el.getAttribute('formcontrolname') || '',
        el.name || '',
        el.id || ''
      ].join(' ');
      return /cpf|cnpj|credor/i.test(ref);
    });

    if (!input) return false;

    input.focus();
    input.value = '';
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
    input.value = cpfCnpj;
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
    input.dispatchEvent(new win.Event('change', { bubbles: true }));
    await sleep(160);

    return true;
  }

  async function bgAplicarFiltro(doc, win) {
    const modal = await bgObterModalFiltro(doc);
    if (!modal) return false;

    // Não filtra por visibilidade — iframe oculto
    const botoes = Array.from(modal.querySelectorAll('button'));
    const botaoFiltrar = botoes.find(el => /^filtrar$/i.test(bgTexto(el)));
    if (!botaoFiltrar) return false;

    bgClick(win, botaoFiltrar);
    await sleep(650);
    return true;
  }

  async function bgForcarPageSize(doc, win) {
    // Tenta expandir a quantidade de registros por página para 100.
    // Seletores cobrem Angular Material clássico e MDC; verifica se a
    // expansão de fato aconteceu (não confia só no clique).
    try {
      const linhasAntes = doc.querySelectorAll('mat-row, tbody tr').length;

      const seletorPageSize =
        doc.querySelector('mat-paginator mat-select') ||
        doc.querySelector('.mat-paginator-page-size mat-select') ||
        doc.querySelector('.mat-mdc-paginator-page-size mat-select') ||
        doc.querySelector('mat-select[aria-label*="página"], mat-select[aria-label*="page"], mat-select[formcontrolname*="pageSize"], mat-select[ng-reflect-value]');

      if (!seletorPageSize) {
        autonomosWarn('bgForcarPageSize: paginador não encontrado — seguirá com paginação manual.');
        return false;
      }

      bgClick(win, seletorPageSize);
      await sleep(400);
      const opcoes = Array.from(doc.querySelectorAll('mat-option'));
      // Prefere 100; se não tiver, pega o maior valor disponível
      const opcao100 = opcoes.find(el => bgTexto(el) === '100');
      const maiorOpcao = opcoes.reduce((max, el) => {
        const v = parseInt(bgTexto(el), 10);
        return v > (parseInt(bgTexto(max), 10) || 0) ? el : max;
      }, opcoes[0]);
      const alvo = opcao100 || maiorOpcao;
      if (!alvo) {
        autonomosWarn('bgForcarPageSize: nenhuma opção de pageSize encontrada.');
        return false;
      }

      bgClick(win, alvo);
      await sleep(800);

      // Verificação: a tabela recarregou com mais linhas (ou já cabia em 1 página)?
      const linhasDepois = doc.querySelectorAll('mat-row, tbody tr').length;
      const expandiu = linhasDepois > linhasAntes;
      autonomosLog(`bgForcarPageSize: pageSize solicitado=${bgTexto(alvo)}, linhas ${linhasAntes}→${linhasDepois}`);
      if (!expandiu && linhasAntes >= 5) {
        autonomosWarn('bgForcarPageSize: expansão não surtiu efeito — seguirá com paginação manual.');
      }
      return expandiu;
    } catch (e) {
      autonomosWarn('bgForcarPageSize: erro ao tentar expandir pageSize', e);
      return false;
    }
  }

  /**
   * Avança para a próxima página da tabela de contratações em background.
   * Retorna true se avançou (e a tabela recarregou), false se não há
   * próxima página ou o botão não foi encontrado.
   */
  async function bgAvancarPaginaContratacoes(doc, win) {
    const btn =
      doc.querySelector('button.mat-paginator-navigation-next') ||
      doc.querySelector('button.mat-mdc-paginator-navigation-next') ||
      doc.querySelector('button[aria-label*="róxima"], button[aria-label*="Next"]');

    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return false;

    const assinaturaAntes = Array.from(doc.querySelectorAll('mat-row, tbody tr'))
      .slice(0, 2).map(r => bgTexto(r)).join('|');

    bgClick(win, btn);

    // Espera a tabela realmente trocar de conteúdo (não só o clique)
    const mudou = await bgEsperar(() => {
      const assinatura = Array.from(doc.querySelectorAll('mat-row, tbody tr'))
        .slice(0, 2).map(r => bgTexto(r)).join('|');
      return (assinatura && assinatura !== assinaturaAntes) ? true : null;
    }, 5000, 150);

    await sleep(300); // Angular terminar de renderizar
    return !!mudou;
  }

  function bgLocalizarLinhaPorProad(doc, proadNormalizado) {
    if (!proadNormalizado) return null;
    const rows = Array.from(doc.querySelectorAll('mat-row, tr'));

    // 1ª passagem: busca exata normalizada (mais confiável)
    for (const row of rows) {
      const txt = bgTexto(row);
      if (!txt) continue;
      if (normalizarProad(txt).includes(proadNormalizado)) return row;
    }

    // 2ª passagem: tolerância a formatações alternativas
    // Ex: "3942/2026" pode aparecer como "3942/26", "03942/2026", "PROAD3942/2026" etc.
    const [numero, ano] = proadNormalizado.split('/');
    if (numero && ano) {
      const anoAbreviado = ano.slice(-2); // "2026" → "26"
      for (const row of rows) {
        const txt = normalizarProad(bgTexto(row));
        if (!txt) continue;
        // Tenta número/ano e número/anoAbreviado
        if (txt.includes(`${numero}/${ano}`) || txt.includes(`${numero}/${anoAbreviado}`)) return row;
        // Tenta com zeros à esquerda removidos
        if (txt.includes(`${parseInt(numero,10)}/${ano}`) || txt.includes(`${parseInt(numero,10)}/${anoAbreviado}`)) return row;
      }
    }

    return null;
  }

  function bgObterBotaoEditar(win, linha) {
    // Não usa bgIsVisible — iframe oculto tem todos getBoundingClientRect = 0
    const botoes = Array.from(linha.querySelectorAll('button, mat-icon, .mat-icon, [title], [aria-label], [role="button"]'));

    let botao = botoes.find(el => {
      const ref = [
        bgTexto(el),
        el.getAttribute?.('aria-label') || '',
        el.getAttribute?.('title') || '',
        el.className || ''
      ].join(' ');
      return /editar|edit/i.test(ref);
    });

    if (botao) return botao;

    const acoesCell = linha.querySelector('mat-cell:last-child, td:last-child');
    if (!acoesCell) return null;

    const clicaveis = Array.from(acoesCell.querySelectorAll('button, mat-icon, .mat-icon, [role="button"], div'));

    return clicaveis[0] || null;
  }

  async function bgAbrirModalEdicao(doc, win, linha) {
    const botaoEditar = bgObterBotaoEditar(win, linha);
    if (!botaoEditar) return null;

    bgClick(win, botaoEditar);

    return await bgEsperar(() => {
      const modais = Array.from(doc.querySelectorAll('mat-dialog-container, .cdk-overlay-pane, .mat-dialog-container'));
      return modais.find(el => /Editar Contratação/i.test(bgTexto(el))) || null;
    }, TEMPO_ESPERA_MODAL, 120);
  }

  async function bgAbrirAbaParametros(modal, win) {
    // IMPORTANTE: bgIsVisible falha em iframe oculto (dimensões = 0).
    // Buscamos a aba pelo texto SEM filtrar visibilidade.
    // Busca especificamente os elementos de aba (tab labels), não elementos genéricos
    const candidatos = Array.from(modal.querySelectorAll(
      '.mat-tab-label, .mat-mdc-tab, [role="tab"], mat-tab-label-content, .mat-tab-label-content'
    ));

    // Fallback: qualquer elemento que contenha EXATAMENTE o texto da aba
    // (não o modal inteiro que contém todas as abas)
    let aba = candidatos.find(el =>
      /Par[aâ]metros Adicionais/i.test(bgTexto(el)) &&
      bgTexto(el).length < 50
    );

    // Se não achou por seletor específico, tenta por texto curto em qualquer elemento
    if (!aba) {
      aba = Array.from(modal.querySelectorAll('*')).find(el => {
        const txt = bgTexto(el);
        return /Par[aâ]metros Adicionais/i.test(txt) && txt.length < 50;
      });
    }

    if (!aba) {
      // Diagnóstico: mostrar todas as abas encontradas
      autonomosWarn('bgAbrirAbaParametros: aba não encontrada. Elementos com texto de aba:');
      const tabHeaders = Array.from(modal.querySelectorAll('mat-tab-header, .mat-tab-header, [role="tablist"]'));
      tabHeaders.forEach((h, i) => {
        autonomosWarn(`  tabheader[${i}]:`, h.textContent?.trim()?.substring(0, 100));
      });
      // Fallback: tenta clicar no 3º item de qualquer tablist (Parâmetros Adicionais é a 3ª aba)
      const tabItems = Array.from(modal.querySelectorAll('[role="tab"], .mat-tab-label, .mat-mdc-tab'));
      autonomosWarn(`  tabs encontradas sem filtro de visibilidade: ${tabItems.length}`);
      tabItems.forEach((t, i) => autonomosWarn(`    tab[${i}]: "${bgTexto(t)}"`));

      if (tabItems.length >= 3) {
        autonomosWarn('bgAbrirAbaParametros: tentando clicar na 3ª tab por posição');
        bgClick(win, tabItems[2]);
        await sleep(1500);
        return true;
      }
      return false;
    }

    autonomosLog('bgAbrirAbaParametros: aba encontrada:', bgTexto(aba));
    bgClick(win, aba);

    // Aguarda ativamente os selects da aba aparecerem no DOM
    // em vez de usar sleep fixo (Angular renderiza de forma lazy)
    const apareceu = await bgEsperar(() => {
      const selects = Array.from(modal.querySelectorAll('mat-select, select'));
      // A aba "Parâmetros Adicionais" tem tipoAtividade — quando aparecer,
      // o número de selects aumenta (de ~4 para ~7+)
      const total = selects.length;
      const fcList = selects.map(s => s.getAttribute('formcontrolname') || '').join(',');
      autonomosLog(`bgAbrirAbaParametros: aguardando selects da aba... total=${total} fcs=${fcList}`);
      // Considera carregado quando aparecer mais de 4 selects (os 4 são de "Dados do Contrato")
      if (total > 4) return true;
      return null;
    }, 8000, 200);

    if (!apareceu) {
      autonomosWarn('bgAbrirAbaParametros: selects da aba Parâmetros não apareceram após 8s. Selects disponíveis:');
      Array.from(modal.querySelectorAll('mat-select, select')).forEach((s, i) => {
        const fc = s.getAttribute('formcontrolname') || s.getAttribute('ng-reflect-name') || '(sem fc)';
        autonomosWarn(`  [${i}] fc="${fc}" texto="${bgTextoSelect(s)}"`);
      });
    }

    return true;
  }

  function bgCheckboxPossuiEmpenhoPatronal(doc) {
    const candidatosDiretos = [
      'mat-checkbox[formcontrolname="recolhimentoPatronal"]',
      'mat-checkbox[ng-reflect-name="recolhimentoPatronal"]',
      'mat-checkbox[formcontrolname="possuiEmpenhoPatronal"]'
    ];

    for (const sel of candidatosDiretos) {
      const cb = doc.querySelector(sel);
      if (!cb) continue;

      const input = cb.querySelector('input[type="checkbox"]');
      if (input) return !!input.checked;

      const marcado =
        cb.classList.contains('mat-mdc-checkbox-checked') ||
        cb.classList.contains('mat-checkbox-checked') ||
        cb.getAttribute('aria-checked') === 'true';

      return !!marcado;
    }

    const checkboxes = Array.from(doc.querySelectorAll('mat-checkbox, .mat-mdc-checkbox'));
    for (const c of checkboxes) {
      const txt = bgTexto(c);
      if (!/patronal|empenho patronal|recolhimento patronal/i.test(txt)) continue;

      const input = c.querySelector('input[type="checkbox"]');
      if (input) return !!input.checked;

      const marcado =
        c.classList.contains('mat-mdc-checkbox-checked') ||
        c.classList.contains('mat-checkbox-checked') ||
        c.getAttribute('aria-checked') === 'true';

      return !!marcado;
    }

    return false;
  }

  function bgLerCampoCodigoNotaEmpenho(doc) {
    const input = doc.querySelector('input[formcontrolname="codigoNotaEmpenho"]');
    if (input && input.value) {
      return normalizarNumeroEmpenho(String(input.value).trim());
    }

    const formFields = Array.from(doc.querySelectorAll('mat-form-field'));
    for (const ff of formFields) {
      const rotulo = Array.from(ff.querySelectorAll('mat-label, label, .mdc-floating-label, .mat-mdc-floating-label, legend span'))
        .map(el => bgTexto(el)).join(' ');
      if (/nota\s*empenho/i.test(rotulo)) {
        const inp = ff.querySelector('input');
        if (inp && inp.value) {
          return normalizarNumeroEmpenho(String(inp.value).trim());
        }
      }
    }

    return '';
  }

  /**
   * Extrai o valor interno de um mat-select via contexto Angular (__ngContext__).
   * Isso lê o FormControl diretamente, independente de renderização do DOM.
   * Funciona mesmo com OnPush / lazy rendering / produção (sem ng-reflect-value).
   */
  function bgLerValorAngularSelect(el) {
    if (!el) return null;

    try {
      // Angular 9+: __ngContext__ é um array; o componente fica em índices variáveis
      const ctx = el.__ngContext__;
      if (ctx) {
        // Percorre o contexto procurando o MatSelect com propriedade 'value'
        for (let i = 0; i < ctx.length; i++) {
          const node = ctx[i];
          if (!node || typeof node !== 'object') continue;
          // MatSelect tem _value ou value
          if ('_value' in node && node._value !== undefined && node._value !== null) {
            return node._value;
          }
          if ('value' in node && node.value !== undefined && node.value !== null
              && typeof node.value !== 'function') {
            return node.value;
          }
        }
      }
    } catch(e) {}

    // Fallback Angular ivy: __ngContext__ pode ser o LView diretamente
    try {
      const lView = el.__ngContext__;
      if (Array.isArray(lView)) {
        const componentIdx = lView.findIndex(
          n => n && typeof n === 'object' && ('_value' in n || ('value' in n && typeof n.value !== 'function'))
        );
        if (componentIdx >= 0) {
          const comp = lView[componentIdx];
          return comp._value ?? comp.value ?? null;
        }
      }
    } catch(e) {}

    return null;
  }

  /**
   * Lê o valor de um mat-select pelo formcontrolname dentro do modal.
   * Busca em TODOS os mat-tab-body do modal (o iframe é oculto, então
   * getBoundingClientRect retorna zero para todos — visibilidade não funciona).
   * Por isso buscamos pelo nome do campo, que é estável.
   */
  function bgLerSelectPorFormControl(modal, formControlName) {
    // Lista de possíveis nomes para cada campo (variações do sistema)
    const aliases = {
      tipoAtividade:    ['tipoAtividadeContratacao', 'tipoAtividade', 'tipo_atividade'],
      ehServidorFederal:['servidorPublicoFederal', 'ehServidorFederal', 'servidorFederal', 'isServidorFederal'],
      situacao:         ['situacaoServidorFederal', 'situacao', 'situação', 'status']
    };

    const nomes = aliases[formControlName] || [formControlName];

    for (const nome of nomes) {
      const el = modal.querySelector(
        `mat-select[formcontrolname="${nome}"], mat-select[ng-reflect-name="${nome}"], ` +
        `select[formcontrolname="${nome}"], select[ng-reflect-name="${nome}"]`
      );
      if (!el) continue;

      // Estratégia 1: __ngContext__ — independe de renderização
      const valorAngular = bgLerValorAngularSelect(el);
      if (valorAngular !== null && valorAngular !== undefined && String(valorAngular).trim()) {
        const txt = typeof valorAngular === 'object'
          ? (valorAngular.nome || valorAngular.name || valorAngular.descricao ||
             valorAngular.label || valorAngular.value || JSON.stringify(valorAngular))
          : String(valorAngular);
        if (txt.trim()) {
          autonomosLog(`bgLerSelectPorFormControl [${nome}] via __ngContext__:`, txt.trim());
          return txt.trim();
        }
      }

      // Estratégia 2: texto visível no trigger
      const txt = bgTextoSelect(el);
      if (txt) {
        autonomosLog(`bgLerSelectPorFormControl [${nome}] via trigger DOM:`, txt);
        return txt;
      }
    }

    // Nenhum nome encontrou — dump de todos os mat-select do modal para diagnóstico
    autonomosWarn(`bgLerSelectPorFormControl [${formControlName}] NAO encontrado. Todos os selects do modal:`);
    modal.querySelectorAll('mat-select, select').forEach((el, i) => {
      const fc = el.getAttribute('formcontrolname') || el.getAttribute('ng-reflect-name') || '(sem fc)';
      autonomosWarn(`  [${i}] fc="${fc}" texto="${bgTextoSelect(el)}"`);
    });

    return '';
  }

  // Mantida por compatibilidade com outros usos no código
  function bgObterPainelParametros(modal) {
    return modal;
  }

  function bgTextoSelect(el) {
    if (!el) return '';
    const trigger = el.querySelector(
      '.mat-select-value-text span, .mat-mdc-select-value-text span, ' +
      '.mat-select-value-text, .mat-mdc-select-value-text'
    );
    if (trigger && trigger.textContent.trim()) return trigger.textContent.trim();
    const reflected = el.getAttribute('ng-reflect-value') || '';
    if (reflected.trim()) return reflected.trim();
    if (el.tagName === 'SELECT' && el.selectedIndex >= 0) {
      return el.options[el.selectedIndex]?.text?.trim() || '';
    }
    return '';
  }

  function bgCalcularCodigoIRRF(tipoAtividade, servidorFederal, situacao) {
    const tipo = String(tipoAtividade || '').toLowerCase().trim();
    const servidor = String(servidorFederal || '').toLowerCase().trim();
    const sit = String(situacao || '').toLowerCase().trim();

    // Código 1: Encargo de curso ou concurso + servidor federal Sim + NÃO inativo
    if (/encargo\s*de\s*curso\s*ou\s*concurso/i.test(tipo) && /sim/i.test(servidor) && !/inativo/i.test(sit)) {
      return '1';
    }
    // Código 2: Encargo de curso ou concurso + servidor federal Não
    if (/encargo\s*de\s*curso\s*ou\s*concurso/i.test(tipo) && /n[aã]o/i.test(servidor)) {
      return '2';
    }
    // Código 3: Prestador de serviço OU Encargo de curso/concurso + servidor federal Sim + Inativo
    if (/prestador\s*de\s*servi[cç]o/i.test(tipo)) {
      return '3';
    }
    if (/encargo\s*de\s*curso\s*ou\s*concurso/i.test(tipo) && /sim/i.test(servidor) && /inativo/i.test(sit)) {
      return '3';
    }

    return '';
  }

  function bgColetarCamposParametros(scope, win) {
    // modal = scope inteiro — a busca por formcontrolname filtra os campos corretos
    const modal = scope;

    // Diagnóstico: lista TODOS os formcontrolnames do modal para confirmar quais estão disponíveis
    const todosSelects = Array.from(modal.querySelectorAll('mat-select, select'));
    autonomosLog(`bgColetarCamposParametros: ${todosSelects.length} selects no modal:`);
    todosSelects.forEach((el, i) => {
      const fc = el.getAttribute('formcontrolname') || el.getAttribute('ng-reflect-name') || '(sem fc)';
      autonomosLog(`  [${i}] fc="${fc}" texto="${bgTextoSelect(el)}"`);
    });

    const empenhoPatronalMarcado = bgCheckboxPossuiEmpenhoPatronal(scope);
    const empenhoPatronal = empenhoPatronalMarcado
      ? bgLerCampoCodigoNotaEmpenho(scope)
      : '';

    // Lê por formcontrolname — único método confiável em iframe oculto
    // (visibilidade não funciona pois getBoundingClientRect retorna zero no iframe fora de tela)
    const tipoAtividade    = bgLerSelectPorFormControl(modal, 'tipoAtividade');
    const servidorFederal  = bgLerSelectPorFormControl(modal, 'ehServidorFederal');
    const situacao         = bgLerSelectPorFormControl(modal, 'situacao');
    const codigoIRRF       = bgCalcularCodigoIRRF(tipoAtividade, servidorFederal, situacao);

    return {
      possuiEmpenhoPatronal: empenhoPatronalMarcado,
      empenhoPatronal: String(empenhoPatronal || '').trim(),
      tipoAtividade,
      servidorFederal,
      situacao,
      codigoIRRF
    };
  }

  function bgCamposValidos(campos) {
    if (campos.possuiEmpenhoPatronal && !campos.empenhoPatronal) return false;
    // Aguarda até que tipoAtividade esteja preenchido (indica que a aba carregou)
    if (!campos.tipoAtividade) return false;
    return true;
  }

  async function bgEsperarCamposParametros(scope, win) {
    const inicio = Date.now();
    let ultimo = bgColetarCamposParametros(scope, win);

    while (Date.now() - inicio < TEMPO_ESPERA_CAMPOS) {
      const atual = bgColetarCamposParametros(scope, win);
      ultimo = atual;
      if (bgCamposValidos(atual)) return atual;
      await sleep(160);
    }

    return ultimo;
  }

  function bgObterBotaoListaNotas(modal, win) {
    const candidatos = Array.from(modal.querySelectorAll('[title], [aria-label], button, mat-icon, .mat-icon, [role="button"], div, span'))
      ;

    let alvo = candidatos.find(el => {
      const ref = [
        bgTexto(el),
        el.getAttribute?.('aria-label') || '',
        el.getAttribute?.('title') || '',
        el.getAttribute?.('mattooltip') || ''
      ].join(' ');
      return /Lista de notas de empenho/i.test(ref);
    });

    if (alvo) return alvo;

    const modalRect = modal.getBoundingClientRect();
    const cantoSuperiorDireito = candidatos
      .map(el => ({ el, rect: el.getBoundingClientRect() }))
      .filter(item =>
        item.rect.top >= modalRect.top &&
        item.rect.top <= modalRect.top + 120 &&
        item.rect.left >= modalRect.right - 260 &&
        item.rect.right <= modalRect.right + 5
      )
      .sort((a, b) => a.rect.left - b.rect.left);

    return cantoSuperiorDireito[0]?.el || null;
  }

  async function bgAbrirPopupNotas(modal, doc, win) {
    const alvo = bgObterBotaoListaNotas(modal, win);
    if (!alvo) return null;

    bgClick(win, alvo);
    await sleep(450);

    return await bgEsperar(() => {
      const dialogs = Array.from(doc.querySelectorAll('mat-dialog-container, .cdk-overlay-pane, .mat-dialog-container'))
        ;

      return dialogs.find(el => /Notas de Empenho/i.test(bgTexto(el))) ||
        dialogs.find(el => /Número|Data Emissão|Descrição|Valor/i.test(bgTexto(el))) ||
        null;
    }, 9000, 120);
  }

  function bgLerEmpenhosNoPopup(popup) {
    const encontrados = [];
    const vistos = new Set();

    const rows = Array.from(popup.querySelectorAll('mat-row, tr'));
    for (const row of rows) {
      const lista = extrairEmpenhosTexto(bgTexto(row));
      for (const emp of lista) {
        if (!vistos.has(emp)) {
          vistos.add(emp);
          encontrados.push(emp);
        }
      }
    }

    if (!encontrados.length) {
      const listaGeral = extrairEmpenhosTexto(popup.innerText || '');
      for (const emp of listaGeral) {
        if (!vistos.has(emp)) {
          vistos.add(emp);
          encontrados.push(emp);
        }
      }
    }

    return encontrados;
  }

  function bgFecharDialogPorTexto(doc, win, regex) {
    const botoes = Array.from(doc.querySelectorAll('button'));
    const botao = botoes.find(el => regex.test(bgTexto(el)));
    if (botao) bgClick(win, botao);
  }

  function obterEmpenhoRapido(registro) {
    const candidatos = [
      registro?.empenho,
      registro?.numeroEmpenho,
      registro?.notaEmpenho,
      registro?.codigoNotaEmpenho,
      registro?.contratacao?.empenho,
      registro?.contratacao?.numeroEmpenho,
      registro?.contratacao?.notaEmpenho,
      registro?.contratacao?.codigoNotaEmpenho
    ];

    for (const c of candidatos) {
      const val = normalizarNumeroEmpenho(String(c || '').trim());
      if (val) return val;
    }

    return '';
  }

  /**
   * Wrapper com retry para obterDadosContratacaoViaBackground.
   * Tenta até MAX_TENTATIVAS vezes. Se falhar, faz reset do iframe e tenta de novo.
   * Retorna o melhor resultado obtido (mesmo que parcial).
   */
  async function obterDadosContratacaoComRetry(registro, iframeCtx, maxTentativas = 3) {
    const cpfCnpj = obterCnpjCpfBase(registro);
    const proad   = obterProadBase(registro);

    for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
      autonomosLog(`🔁 Contratação tentativa ${tentativa}/${maxTentativas} — PROAD: ${proad}`);

      // Na 2ª tentativa em diante, reseta o iframe antes de tentar
      if (tentativa > 1 && iframeCtx) {
        autonomosLog('⚠️ Tentativa anterior falhou. Resetando iframe antes de nova tentativa...');
        await bgResetarEstadoIframe(iframeCtx.doc, iframeCtx.win);
        await sleep(500 * tentativa); // espera progressiva
      }

      const resultado = await obterDadosContratacaoViaBackground(registro, iframeCtx);

      // Considera sucesso se tiver ao menos empenho ou codigoIRRF
      const temDados = !!(resultado.empenho || resultado.codigoIRRF || resultado.tipoAtividade);
      if (temDados) {
        autonomosLog(`✅ Dados obtidos na tentativa ${tentativa}.`);
        return resultado;
      }

      autonomosLog(`⚠️ Tentativa ${tentativa} sem dados úteis (empenho/IRRF vazios).`);
    }

    autonomosWarn(`❌ Todas as ${maxTentativas} tentativas falharam para PROAD: ${proad}`);
    return { empenho: '', empenhoPatronal: '' };
  }

  async function obterDadosContratacaoViaBackground(registro, iframeCtx = null) {
    const cpfCnpj = obterCnpjCpfBase(registro);
    const proad = obterProadBase(registro);

    autonomosLog('CPF/CNPJ base:', cpfCnpj);
    autonomosLog('PROAD base:', proad);

    if (!cpfCnpj || !proad) {
      return { empenho: '', empenhoPatronal: '' };
    }

    // Se recebemos um iframe já pronto (lote), reutilizamos sem recriar
    const _reutilizando = !!(iframeCtx);
    let host = null;

    try {
      let doc, win;

      if (iframeCtx) {
        // Reutiliza o iframe compartilhado do lote
        doc = iframeCtx.doc;
        win = iframeCtx.win;
        autonomosLog('♻️ Reutilizando iframe compartilhado.');
        // Reset: fecha modais do documento anterior antes de começar o próximo
        await bgResetarEstadoIframe(doc, win);
      } else {
        // Fluxo individual: cria e aguarda iframe próprio
        const criado = criarHostBackground();
        host = criado.host;
        const iframe = criado.iframe;

        const pronto = await esperarIframePronto(iframe);
        if (!pronto) {
          autonomosWarn('Iframe background não ficou pronto.');
          return { empenho: '', empenhoPatronal: '' };
        }
        doc = pronto.doc;
        win = pronto.win;
      }

      autonomosLog('bgFlow: abrindo filtro...');
      if (!await bgAbrirFiltro(doc, win)) {
        autonomosWarn('Não abriu filtro em background.');
        return { empenho: '', empenhoPatronal: '' };
      }
      autonomosLog('bgFlow: filtro aberto. Preenchendo CPF/CNPJ:', cpfCnpj);

      if (!await bgPreencherCpfCnpj(doc, win, cpfCnpj)) {
        autonomosWarn('Não preencheu CPF/CNPJ em background.');
        return { empenho: '', empenhoPatronal: '' };
      }
      autonomosLog('bgFlow: CPF/CNPJ preenchido. Aplicando filtro...');

      if (!await bgAplicarFiltro(doc, win)) {
        autonomosWarn('Não aplicou filtro em background.');
        return { empenho: '', empenhoPatronal: '' };
      }
      autonomosLog('bgFlow: filtro aplicado. Aguardando tabela carregar...');

      // Aguarda a tabela aparecer após o filtro ser aplicado
      await bgEsperar(() => {
        const rows = doc.querySelectorAll('mat-row');
        return rows.length > 0 ? true : null;
      }, 8000, 150);
      await sleep(300);

      autonomosLog('bgFlow: tabela carregada. Expandindo pageSize...');

      // Expande pageSize para garantir que todos os PROADs apareçam sem paginação
      await bgForcarPageSize(doc, win);

      // Aguarda a tabela recarregar com o novo pageSize antes de buscar o PROAD
      // (sem isso, o PROAD pode não estar visível ainda)
      await bgEsperar(() => {
        const rows = doc.querySelectorAll('mat-row');
        return rows.length > 0 ? true : null;
      }, 5000, 150);
      await sleep(400); // pausa extra para o Angular terminar de renderizar

      // Diagnóstico: mostrar quantas linhas existem e seus textos
      const todasLinhas = Array.from(doc.querySelectorAll('mat-row, tr'));
      autonomosLog(`bgFlow: buscando PROAD "${proad}" em ${todasLinhas.length} linhas`);
      todasLinhas.slice(0, 5).forEach((r, i) => {
        autonomosLog(`  linha[${i}]: "${bgTexto(r).substring(0, 80)}"`);
      });

      // Busca o PROAD na página atual; se não achar, caminha pelas páginas
      // seguintes (essencial quando bgForcarPageSize falha ou o fornecedor
      // tem mais contratações do que cabe numa página).
      let linha = await bgEsperar(() => bgLocalizarLinhaPorProad(doc, proad), 2500, 120);

      const MAX_PAGINAS = 15;
      let paginaAtual = 1;
      while (!linha && paginaAtual < MAX_PAGINAS) {
        const avancou = await bgAvancarPaginaContratacoes(doc, win);
        if (!avancou) break; // não há próxima página (ou botão não encontrado)
        paginaAtual++;
        autonomosLog(`bgFlow: PROAD não estava na página anterior; buscando na página ${paginaAtual}...`);
        linha = bgLocalizarLinhaPorProad(doc, proad);
      }

      if (!linha) {
        autonomosWarn(`Não encontrou linha da contratação em background (varridas ${paginaAtual} página(s)).`);
        // Diagnóstico extra: mostrar todos os PROADs visíveis
        const linhasAtuais = Array.from(doc.querySelectorAll('mat-row, tr'));
        autonomosWarn(`Linhas disponíveis (${linhasAtuais.length}):`);
        linhasAtuais.forEach((r, i) => autonomosWarn(`  [${i}]: "${bgTexto(r).substring(0, 100)}"`));
        return { empenho: '', empenhoPatronal: '' };
      }
      autonomosLog('bgFlow: linha encontrada!');

      const modal = await bgAbrirModalEdicao(doc, win, linha);
      if (!modal) {
        autonomosWarn('Modal de edição não abriu em background.');
        return { empenho: '', empenhoPatronal: '' };
      }

      if (!await bgAbrirAbaParametros(modal, win)) {
        autonomosWarn('Aba parâmetros não abriu em background.');
        return { empenho: '', empenhoPatronal: '' };
      }

      const campos = await bgEsperarCamposParametros(modal, win);
      const empenhoDoCampo = normalizarNumeroEmpenho(campos.empenhoPatronal || '');

      const popup = await bgAbrirPopupNotas(modal, doc, win);
      const empenhosPopup = popup ? bgLerEmpenhosNoPopup(popup) : [];

      const listaFinal = [];
      const vistos = new Set();

      if (empenhoDoCampo) {
        vistos.add(empenhoDoCampo);
        listaFinal.push(empenhoDoCampo);
      }

      for (const emp of empenhosPopup) {
        if (emp && !vistos.has(emp)) {
          vistos.add(emp);
          listaFinal.push(emp);
        }
      }

      let empenhoPatronal = '';
      let empenho = '';

      if (listaFinal.length >= 2) {
        empenhoPatronal = listaFinal[0];
        empenho = listaFinal[1];
      } else if (listaFinal.length === 1) {
        empenho = listaFinal[0];
        empenhoPatronal = '';
      }

      autonomosLog('lista final de empenhos:', listaFinal);
      autonomosLog('empenho principal:', empenho);
      autonomosLog('empenho patronal:', empenhoPatronal);
      autonomosLog('tipoAtividade:', campos.tipoAtividade);
      autonomosLog('servidorFederal:', campos.servidorFederal);
      autonomosLog('situacao:', campos.situacao);
      autonomosLog('codigoIRRF:', campos.codigoIRRF);

      if (popup) {
        bgFecharDialogPorTexto(doc, win, /^fechar$/i);
        await sleep(120);
      }

      bgFecharDialogPorTexto(doc, win, /^cancelar$/i);
      await sleep(120);

      // Se estamos reutilizando o iframe, fecha também o modal de filtro
      // caso ainda esteja aberto, para não contaminar o próximo documento
      if (_reutilizando) {
        bgFecharDialogPorTexto(doc, win, /^fechar$/i);
        bgFecharDialogPorTexto(doc, win, /^cancelar$/i);
        await sleep(150);
      }

      return {
        empenho,
        empenhoPatronal: empenhoPatronal || '',
        tipoAtividade: campos.tipoAtividade || '',
        servidorFederal: campos.servidorFederal || '',
        situacao: campos.situacao || '',
        codigoIRRF: campos.codigoIRRF || ''
      };
    } catch (error) {
      autonomosErr('Erro no background:', error);
      return { empenho: '', empenhoPatronal: '' };
    } finally {
      // Só destrói o iframe se ele foi criado por esta chamada (não compartilhado)
      if (!_reutilizando && host) destruirHostBackground();
    }
  }

  function mostrarModalProgresso(textoValor) {
    const existente = document.getElementById('modal-progresso-sigeo');
    if (existente) existente.remove();

    const modal = document.createElement('div');
    modal.id = 'modal-progresso-sigeo';
    modal.innerHTML = `
      <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 999999; display:flex; align-items:center; justify-content:center;">
        <div style="background:#fff; padding:20px 24px; border-radius:8px; min-width:320px; font-family:Arial,sans-serif;">
          <h3 style="margin:0 0 10px 0;">🧑‍💼 Processando autônomos</h3>
          <div id="texto-progresso-autonomos">${textoValor}</div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function atualizarModalProgresso(textoValor) {
    const el = document.getElementById('texto-progresso-autonomos');
    if (el) el.textContent = textoValor;
  }

  function fecharModalProgresso() {
    const modal = document.getElementById('modal-progresso-sigeo');
    if (modal) modal.remove();
  }

  async function processarLinhaAutonomo(registroSelecionado, indice, iframeCtx = null) {
    const documento = {
      uuid: crypto.randomUUID(),
      indice: indice + 1,
      status: 'processando',
      pdf: null,
      pdfTexto: null,
      fontes: [],
      ...registroSelecionado
    };

    try {
      const [dadosPDF, atestes, dadosContratacao, dadosBancarios] = await Promise.all([
        capturarPDFRPA(registroSelecionado.id, BEARER_TOKEN),
        capturarAtestes(registroSelecionado.id, BEARER_TOKEN),
        iframeCtx ? obterDadosContratacaoComRetry(registroSelecionado, iframeCtx) : obterDadosContratacaoViaBackground(registroSelecionado, null),
        obterDadosBancariosAutonomo(registroSelecionado)
      ]);

      if (dadosPDF) {
        documento.pdf = dadosPDF;
        documento.pdfTexto = dadosPDF.textoCompleto;
        documento.fontes.push('pdf');
      }

      documento.registrosAtestes = atestes;

      if (atestes.length > 0) {
        documento.ateste = { ...atestes[0] };
        documento.dataAteste = atestes[0].data || '';
      }

      documento.empenhoPatronal = dadosContratacao.empenhoPatronal || '';
      documento.empenho = dadosContratacao.empenho || obterEmpenhoRapido(registroSelecionado);
      documento.tipoAtividade    = dadosContratacao.tipoAtividade    || '';
      documento.servidorFederal  = dadosContratacao.servidorFederal  || '';
      documento.situacaoContratacao = dadosContratacao.situacao      || '';
      documento.codigoIRRF       = dadosContratacao.codigoIRRF       || '';

      // Dados bancários pelo mesmo endpoint da saúde (primeira conta ativa),
      // com fallback automático para os dados da contratação.
      documento.bancoCalculado = dadosBancarios.banco;
      documento.agenciaCalculada = dadosBancarios.agencia;
      documento.contaCalculada = dadosBancarios.conta;

      documento.numeroDocumentoCalculado =
        registroSelecionado?.numero ||
        registroSelecionado?.numeroDocumento ||
        registroSelecionado?.documentoFiscalNumero ||
        '';

      documento.cpfCalculado =
        somenteNumeros(registroSelecionado?.fornecedor?.documento) ||
        somenteNumeros(documento?.pdf?.cpf) ||
        '';

      documento.nomeFornecedorCalculado =
        registroSelecionado?.__nomeFornecedorTela ||
        registroSelecionado?.fornecedor?.nome ||
        registroSelecionado?.fornecedor?.razaoSocial ||
        registroSelecionado?.fornecedor?.nomeFantasia ||
        '';

      const valorRegistro = Number(registroSelecionado?.valor || 0);
      const valorPdf = Number(documento?.pdf?.valor || 0);

      documento.valorDocumentoCalculado =
        valorRegistro > 0 ? valorRegistro : valorPdf;

      documento.dataEmissaoCalculada =
        documento?.pdf?.dataEmissao ||
        registroSelecionado?.dataEmissao ||
        '';

      documento.status = documento.fontes.length > 0 ? 'sucesso' : 'parcial';
    } catch (error) {
      autonomosErr('Erro ao processar linha:', error);
      documento.status = 'erro';
      documento.erro = error.message;
    }

    return documento;
  }

  async function processarLoteAutonomos() {
    if (!BEARER_TOKEN) {
      alert('Não consegui capturar o token do SIGEO ainda. Recarregue a tela de Documentos Fiscais e tente novamente.');
      return;
    }

    autonomosSelecionados = obterRegistrosSelecionadosAutonomos();
    if (!autonomosSelecionados.length) {
      alert('Nenhum documento RPA selecionado.');
      return;
    }

    documentosProcessados = [];
    mostrarModalProgresso(`Preparando ${autonomosSelecionados.length} documento(s)...`);

    // ── Iframe compartilhado ────────────────────────────────────────────────
    // Cria o iframe UMA vez para todo o lote. Isso evita recriação e espera
    // do Angular a cada documento, que é a principal causa de instabilidade.
    let iframeCompartilhado = null;
    if (autonomosSelecionados.length > 0) {
      atualizarModalProgresso('Carregando tela de contratações...');
      try {
        const criado = criarHostBackground();
        iframeCompartilhado = await esperarIframePronto(criado.iframe);
        if (iframeCompartilhado) {
          autonomosLog('✅ Iframe compartilhado pronto para o lote.');
        } else {
          autonomosWarn('⚠️ Iframe não ficou pronto. Processamento continuará sem contratação.');
        }
      } catch (e) {
        autonomosWarn('Erro ao criar iframe compartilhado:', e);
      }
    }

    try {
      for (let i = 0; i < autonomosSelecionados.length; i++) {
        atualizarModalProgresso(`Processando ${i + 1} de ${autonomosSelecionados.length}...`);
        const doc = await processarLinhaAutonomo(autonomosSelecionados[i], i, iframeCompartilhado);
        documentosProcessados.push(doc);
        // Pausa entre documentos — maior conforme o tamanho do lote
        if (i < autonomosSelecionados.length - 1) {
          const pausa = autonomosSelecionados.length > 10 ? 600 : 300;
          await sleep(pausa);
        }
      }

      fecharModalProgresso();
      exibirModalAutonomos();
    } catch (e) {
      fecharModalProgresso();
      autonomosErr('Erro no lote:', e);
      alert(`Erro ao processar lote de autônomos: ${e.message}`);
    } finally {
      destruirHostBackground();
    }
  }

  function gerarTextoCopia(documentos) {
    const linhas = documentos.map(doc => {
      const cc = _centroCustosPartes(doc);
      return [
        doc.codigoIRRF || '',
        doc.nomeFornecedorCalculado || '',
        somenteNumeros(doc.cpfCalculado),
        String((doc?.contratacao?.processoAdministrativo || doc?.processoAdministrativo || doc?.proad || '').replace('PROAD', '').trim()),
        doc.numeroDocumentoCalculado || '',
        FormatacaoAutonomos.formatarValorBrasileiro(doc.valorDocumentoCalculado),
        FormatacaoAutonomos.formatarDataBrasileira(doc.dataEmissaoCalculada),
        FormatacaoAutonomos.formatarDataBrasileira(doc.dataAteste || ''),
        doc.empenho || '',
        doc.bancoCalculado || '',
        doc.agenciaCalculada || '',
        doc.contaCalculada || '',
        formatarPercentual2(cc.percentual),
        _formatarValorCentroCusto(cc.v1, cc.temDados),
        _formatarValorCentroCusto(cc.v2, cc.temDados)
      ].join('\t');
    });

    return linhas.join('\n');
  }

  function exibirModalAutonomos() {
    const existente = document.getElementById('modal-autonomos-sigeo');
    if (existente) existente.remove();

    const total = documentosProcessados.length;
    const copiaTudo = gerarTextoCopia(documentosProcessados);

    const modal = document.createElement('div');
    modal.id = 'modal-autonomos-sigeo';

    const linhas = documentosProcessados.map(doc => {
      const nomeFornecedor = doc.nomeFornecedorCalculado || '';
      const numPROAD = String((doc?.contratacao?.processoAdministrativo || doc?.processoAdministrativo || doc?.proad || '').replace('PROAD', '').trim());
      const cpf = somenteNumeros(doc.cpfCalculado);
      const numDocumento = doc.numeroDocumentoCalculado || '';
      const valorDocumento = FormatacaoAutonomos.formatarValorBrasileiro(doc.valorDocumentoCalculado || 0);
      const dataEmissao = FormatacaoAutonomos.formatarDataBrasileira(doc.dataEmissaoCalculada || '');
      const dataAteste = FormatacaoAutonomos.formatarDataBrasileira(doc.dataAteste || '');
      const empenho = doc.empenho || '';
      const banco = doc.bancoCalculado || '';
      const agencia = doc.agenciaCalculada || '';
      const conta = doc.contaCalculada || '';
      const codigoIRRF = doc.codigoIRRF || '';
      const cc = _centroCustosPartes(doc);
      const percentualCentroCustos = formatarPercentual2(cc.percentual);
      const valorPrimeiraInstancia = _formatarValorCentroCusto(cc.v1, cc.temDados);
      const valorSegundaInstancia = _formatarValorCentroCusto(cc.v2, cc.temDados);

      let classeStatus = '';
      if (doc.status === 'sucesso') classeStatus = 'sigeo-autonomo-ok';
      if (doc.status === 'parcial') classeStatus = 'sigeo-autonomo-warn';
      if (doc.status === 'erro') classeStatus = 'sigeo-autonomo-erro';

      const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      return `
        <tr class="${classeStatus}">
          <td style="text-align:center; font-weight:bold;">${esc(codigoIRRF)}</td>
          <td>${esc(nomeFornecedor)}</td>
          <td>${esc(cpf)}</td>
          <td>${esc(numPROAD)}</td>
          <td>${esc(numDocumento)}</td>
          <td>${esc(valorDocumento)}</td>
          <td>${esc(dataEmissao)}</td>
          <td>${esc(dataAteste)}</td>
          <td>${esc(empenho)}</td>
          <td>${esc(banco)}</td>
          <td>${esc(agencia)}</td>
          <td>${esc(conta)}</td>
          <td>${esc(percentualCentroCustos)}</td>
          <td>${esc(valorPrimeiraInstancia)}</td>
          <td>${esc(valorSegundaInstancia)}</td>
        </tr>
      `;
    }).join('');

    modal.innerHTML = `
      <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 999999; display:flex; align-items:center; justify-content:center; padding:20px;">
        <div style="background:#fff; border-radius:8px; width:95%; max-width:95vw; max-height:95vh; overflow:auto; padding:20px; font-family:Arial,sans-serif;">
          <header style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <h2 style="margin:0;">🧑‍💼 Documentos processados de autônomos (${total})</h2>
            <button id="fechar-modal-autonomos" style="font-size:20px; background:none; border:none; cursor:pointer;">✕</button>
          </header>

          <div style="margin-bottom:12px;">
            <button id="copiar-tudo-autonomos" class="mat-focus-indicator mat-raised-button mat-button-base">
              📋 Copiar todas as colunas 🤖
            </button>
          </div>

          <div style="overflow:auto; border:1px solid #ddd;">
            <table style="width:100%; border-collapse:collapse;">
              <thead>
                <tr>
                  <th>Identificação do pagamento</th>
                  <th>Fornecedor</th>
                  <th>Nº CPF</th>
                  <th>PROAD principal</th>
                  <th>Nº documento</th>
                  <th>Valor do documento</th>
                  <th>Data de emissão</th>
                  <th>Data do ateste</th>
                  <th>Empenho</th>
                  <th>Banco</th>
                  <th>Agência</th>
                  <th>Conta</th>
                  <th>% Centro de Custos</th>
                  <th>Custo 1 - Valor 1ª instância</th>
                  <th>Custo 1 - Valor 2ª instância</th>
                </tr>
              </thead>
              <tbody>${linhas}</tbody>
            </table>
          </div>

          <div style="margin-top:16px; text-align:right;">
            <button id="fechar-modal-autonomos-inferior" class="mat-focus-indicator mat-raised-button mat-button-base">Fechar</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('fechar-modal-autonomos').onclick = () => modal.remove();
    document.getElementById('fechar-modal-autonomos-inferior').onclick = () => modal.remove();
    document.getElementById('copiar-tudo-autonomos').onclick = () => copiarClipboard(copiaTudo);
  }

  function init() {
    registrarListenerTabelaAutonomos();
    iniciarMonitorDOM();

    // Expõe a função no escopo externo para que o script principal
    // possa chamá-la ao marcar/desmarcar checkboxes
    window._sigeoAutonomoControlar = controlarExibicaoBotoesAutonomo;
    window._sigeoAutonomoRemover  = removerBotaoAutonomos;

    // ── Recuperação imediata ────────────────────────────────────────────────
    // Se a interceptação antecipada já capturou os dados da tabela antes deste
    // módulo ser inicializado, alimenta autonomosDadosTabela agora mesmo.
    if (Array.isArray(window._sigeoUltimosDadosTabela) && window._sigeoUltimosDadosTabela.length > 0) {
      autonomosDadosTabela = window._sigeoUltimosDadosTabela;
      autonomosLog('Dados recuperados imediatamente de _sigeoUltimosDadosTabela:', autonomosDadosTabela.length);
    }

    // Sempre que a tabela for (re)carregada pelo script principal, sincroniza
    window.addEventListener('_sigeoTabelaAtualizada', function (e) {
      if (Array.isArray(e.detail?.results)) {
        autonomosDadosTabela = e.detail.results;
        autonomosLog('Tabela sincronizada via _sigeoTabelaAtualizada:', autonomosDadosTabela.length);
        adicionarListenerCheckboxes();
        controlarExibicaoBotoesAutonomo();
      }
    });

    // Polling agora é tratado por iniciarMonitorDOM() acima

    // Detecta navegação SPA (pushState / popstate / hashchange)
    const _originalPushState = history.pushState.bind(history);
    history.pushState = function (...args) {
      _originalPushState(...args);
      setTimeout(() => { adicionarListenerCheckboxes(); controlarExibicaoBotoesAutonomo(); }, 800);
    };
    window.addEventListener('popstate', () => {
      setTimeout(() => { adicionarListenerCheckboxes(); controlarExibicaoBotoesAutonomo(); }, 800);
    });
    window.addEventListener('hashchange', () => {
      setTimeout(() => { adicionarListenerCheckboxes(); controlarExibicaoBotoesAutonomo(); }, 800);
    });

    autonomosLog('Script 6.1.2 carregado.');
  }

  init();
    })(); // fim initModuloAutonomos

})();


function adicionarNovasOpçõesQuantidadeRegistros(descriptor) {
    logDebug('🔍 Interceptado pageSizeOptions', descriptor);

    if (descriptor.get || descriptor.set) {
        const originalSet = descriptor.set;

        let opcoesInternas = [5, 10, 15, 20, 50, 100, 200];

        descriptor.get = function () {
            return opcoesInternas;
        };

        descriptor.set = function (value) {
            logDebug('📝 pageSizeOptions SET chamado com:', value);

            // Se tentar setar [5,10,15,20], adicionar mais opções
            if (Array.isArray(value) && value.length === 4 && value[0] === 5) {
                logDebug('⚠️ Expandindo opções de', value, 'para incluir 50, 100, 200');
                opcoesInternas = [5, 10, 15, 20, 50, 100, 200];
            } else {
                opcoesInternas = value;
            }

            if (originalSet) {
                originalSet.call(this, opcoesInternas);
            }
        };
    }
    else if ('value' in descriptor && Array.isArray(descriptor.value)) {
        if (descriptor.value.length === 4 && descriptor.value[0] === 5) {
            logDebug('✅ Alterando pageSizeOptions value');
            descriptor.value = [5, 10, 15, 20, 50, 100, 200];
        }
    }
    return descriptor;
}

function ajustarValorPadrãoQuantidadeRegistros(descriptor) {
    logDebug('🔍 Interceptado pageSize', descriptor);

    const VALOR_PADRAO_PAGESIZE = 20;

    // Se tem getter/setter
    if (descriptor.get || descriptor.set) {
        const originalSet = descriptor.set;

        let valorInterno = VALOR_PADRAO_PAGESIZE; // Valor padrão que queremos

        // Sobrescrever getter
        descriptor.get = function () {
            return valorInterno;
        };

        // Sobrescrever setter
        descriptor.set = function (value) {
            logDebug('📝 pageSize SET chamado com valor:', value);

            // Se tentar setar 5, bloqueia e mantém o valor atual
            if (value === 5) {
                logDebug('⚠️ Bloqueado! Mantendo', valorInterno, 'ao invés de', value);
            } else {
                valorInterno = value;
            }

            // Chamar setter original se existir
            if (originalSet) {
                originalSet.call(this, valorInterno);
            }
        };
        return descriptor;
    }

    // Se usa 'value' direto
    if ('value' in descriptor && descriptor.value === 5) {
        logDebug('✅ Alterando pageSize value de', descriptor.value, 'para', VALOR_PADRAO_PAGESIZE);
        descriptor.value = VALOR_PADRAO_PAGESIZE;
    }
    return descriptor;
}

