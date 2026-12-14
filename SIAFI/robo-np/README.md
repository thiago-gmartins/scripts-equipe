# Robô SIAFI · NP e rascunhos (sem Tampermonkey)

Página de instalação para a equipe: https://thiago-gmartins.github.io/scripts-equipe/SIAFI/robo-np/

## Como funciona
- **Favorito "Robô SIAFI"**: na primeira vez, baixa o robô do GitHub, confere a soma SHA-256 e guarda uma cópia no
  navegador. Nos usos seguintes, abre a cópia guardada.
- **Aviso de versão nova**: ao abrir, o robô consulta `versao.json`. Se houver versão nova, mostra na tela a versão em
  uso, a versão publicada e as novidades, e só atualiza se a pessoa clicar em **Atualizar agora** (com o robô parado).
  Depois de atualizar, mostra "atualizado da versão X para a Y". Sem acesso ao GitHub, o robô abre normalmente.

| Arquivo | Para que serve |
|---|---|
| `robo-siafi.js` | O robô adaptado para o navegador. Gerado, não editar à mão. |
| `versao.json` | Versão publicada, SHA-256 de `robo-siafi.js` e texto de novidades do aviso. |
| `index.html` | Página de instalação com o botão para arrastar até a barra de favoritos. |
| `instalador-console.txt` | Plano B: instalação pelo Console (F12), com o robô dentro. |
| `importar-historico-tampermonkey.txt` | Traz do Tampermonkey o histórico de rascunhos e NPs (evita NP duplicada). |
| `fonte/` | Gerador e partes usadas para montar os arquivos acima. |

## Publicar uma versão nova
Na pasta `SIAFI/robo-np`, com o userscript novo do Tampermonkey:

```
python3 fonte/gerar.py CAMINHO/DO/SCRIPT.user.js --versao 0.8.8 --novidades "O que mudou, em uma ou duas frases."
```

O gerador refaz `robo-siafi.js`, `versao.json`, `instalador-console.txt` e `index.html`. Se o script do Tampermonkey
tiver mudado algum trecho que a adaptação usa, ele para e diz qual. Depois do merge na `main`, o GitHub Pages leva
alguns minutos para publicar, e cada colega vê o aviso da versão nova no próximo uso do robô.
