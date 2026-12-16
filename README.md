# Jogo Peixinho João

[Jogar no navegador](https://jogo-peixinho-joao.builtprimrose4.chatgpt.site) · [Ver as 67 ilustrações da coleção](documentacao/Colecao-Joao.pdf)

Escolha Rio, Mar ou Barco e deslize o dedo para cima para lançar a linha. Para atingir 40 m, arraste cerca de um quinto da tela ou segure o botão por 1,5 s e solte. Após a fisgada, toque no molinete para recolher. No Rio, procure o dinossauro entre as árvores à direita.

Em **Barco**, lance da proa durante o passeio pela margem. Ocas, cachoeira, sumaúma e ipês passam ao fundo, enquanto jacarés e vitórias-régias cruzam a água. As iscas e espécies são as do Rio, com tubarão a cada terceira captura. O peixe cai no piso do barco e entra na mesma coleção.

O [prompt consolidado](PROMPT.md) registra como o jogo deve funcionar. Para jogar sem internet, baixe [game/index.html](game/index.html) e abra o arquivo num navegador com JavaScript habilitado. Para navegar entre jogo e revisão com os mesmos caminhos da versão online, use o servidor local.

O link de jogo é hospedado no Sites. Para manter esse endereço nas próximas versões, publique o conteúdo de `game/` no mesmo projeto do Sites após testar a atualização. O envio ao GitHub por si só não atualiza o jogo online.

## Executar no computador

Na raiz do projeto, execute com Python 3.9 ou posterior.

```sh
python3 -m http.server 3000 --directory game
```

Abra http://localhost:3000/ ou http://localhost:3000/revisao/. O progresso fica no navegador, por endereço. O ZIP não inclui dados pessoais da partida.

## Arquivos editáveis

- **src/jogo.html e src/jogo.js** contêm a interface, a animação, o clima, os controles e a pesca.
- **src/barco.js** anima o percurso e usa as imagens de ocas, floresta, proa e jacaré em **assets/cenas**.
- **src/arte.js** desenha a mesma ilustração no anzol, na captura, na coleção, na ficha e na revisão.
- **src/revisao.html e src/revisao.js** exibem cada ilustração. Na revisão, abra “Comparar com a foto original” para ver a fotografia, as notas e as fontes.
- **src/especies.json** guarda os identificadores, grupos, iscas, contornos, fotos, notas, créditos, referências e aprovações. Os índices começam em zero e correspondem aos áudios e ao progresso. Não reordene.
- **src/pranchas.json** e **assets/arte** descrevem as folhas de ilustrações. Cada campo art contém chave, posição horizontal, posição vertical, largura e altura. Em seis espécies, o campo extras inclui pequenas extensões do recorte para preservar nadadeiras. As 67 ilustrações estão ativas. A montagem do jogo exige ilustrações aprovadas e exclui as fotos originais.
- **assets** reúne fotos, ilustrações, cenários, imagem do molinete, fonte e 134 gravações. Os PNGs gerados estão em assets/originais. Consulte [os créditos](documentacao/CREDITOS.md).
- **game** é a distribuição pronta para uso. Cada página inclui seus recursos. Edite os arquivos em src e reconstrua para evitar perder mudanças.

## Reconstruir e testar

```sh
python3 build.py
node testes/capturas.cjs
node testes/celular.cjs
node testes/barco.cjs
node testes/ilustracoes.cjs
node testes/lancamento.cjs
```

A montagem usa apenas a biblioteca padrão de Python. O teste de capturas simula 506 partidas. O teste de ilustrações verifica quatro exibições por espécie. Os testes de celular, ilustrações e lançamento usam Playwright com Chromium em /usr/bin/chromium e requerem o servidor na porta 3000. No computador sem essas dependências, ajuste o caminho do navegador no teste e instale Playwright se necessário. O jogo em si não depende de Node ou Playwright.
