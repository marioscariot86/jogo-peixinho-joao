# Jogo Peixinho João

[Jogar no navegador](https://marioscariot86.github.io/jogo-peixinho-joao/game/)

Escolha Rio ou Mar e deslize o dedo para cima para lançar a linha. Para atingir 40 m, arraste cerca de um quinto da tela ou segure o botão por 1,5 s e solte. Após a fisgada, toque no molinete para recolher. No Rio, procure o dinossauro entre as árvores à direita.

O [prompt consolidado](PROMPT.md) registra como o jogo deve funcionar. A pasta contém uma versão jogável e os arquivos editáveis. Para jogar sem internet, abra game/index.html num navegador com JavaScript habilitado. Para navegar entre jogo e revisão com os mesmos caminhos da versão online, use o servidor local.

## Executar no computador

Na raiz do projeto, execute com Python 3.9 ou posterior.

```sh
python3 -m http.server 3000 --directory game
```

Abra http://localhost:3000/ ou http://localhost:3000/revisao/. O progresso fica no navegador, por endereço. O ZIP não inclui dados pessoais da partida.

## Arquivos editáveis

- **src/jogo.html e src/jogo.js** contêm a interface, a animação, o clima, os controles e a pesca.
- **src/revisao.html e src/revisao.js** apresentam comparações e decisões individuais. A escolha fica no navegador e pode ser copiada para o chat. Não altera o jogo automaticamente.
- **src/especies.json** guarda os identificadores, grupos, iscas, contornos, fotos, notas, créditos, referências e aprovações. Os índices começam em zero e correspondem aos áudios e ao progresso. Não reordene.
- **src/pranchas.json** e **assets/arte** descrevem as folhas de ilustrações. Cada campo art contém chave, posição horizontal, posição vertical, largura e altura. O jogo seleciona as ilustrações aprovadas com done. As outras continuam com foto.
- **assets** reúne fotos, ilustrações, cenários, imagem do molinete, fonte e 134 gravações. Os PNGs gerados estão em assets/originais. Consulte [os créditos](documentacao/CREDITOS.md).
- **game** é a distribuição pronta para uso. Cada página inclui seus recursos. Edite os arquivos em src e reconstrua para evitar perder mudanças.

## Reconstruir e testar

```sh
python3 build.py
node testes/capturas.cjs
node testes/celular.cjs
```

A montagem usa apenas a biblioteca padrão de Python. O teste de capturas simula 506 partidas. O teste de celular usa Playwright com Chromium em /usr/bin/chromium e requer o servidor na porta 3000. No computador sem essas dependências, ajuste o caminho do navegador no teste e instale Playwright se necessário. O jogo em si não depende de Node ou Playwright.
