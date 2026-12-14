# Robô SIAFI · NP e rascunhos (sem Tampermonkey)

Página de instalação para a equipe: https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/

| Arquivo | Para que serve |
|---|---|
| `robo-siafi.js` | O robô. É o que o favorito baixa e executa na página do SIAFI. |
| `versao.json` | Versão publicada e soma SHA-256 de `robo-siafi.js`. O favorito consulta este arquivo a cada clique. |
| `index.html` | Página de instalação com o botão para arrastar até a barra de favoritos. |
| `instalador-console.txt` | Plano B: instalação pelo Console (F12), com o robô dentro. |
| `importar-historico-tampermonkey.txt` | Traz do Tampermonkey o histórico de rascunhos e NPs (evita NP duplicada). |

## Publicar uma versão nova
1. Substitua `robo-siafi.js` pelo arquivo novo.
2. Em `versao.json`, troque `robo` pela nova versão e `sha256` pela soma do arquivo novo
   (`sha256sum robo-siafi.js`). Se a soma não conferir, o favorito não instala a versão nova e continua com a anterior.
3. Depois do merge na `main`, o GitHub Pages leva alguns minutos para publicar. Cada colega recebe a versão nova
   no próximo clique no favorito.
