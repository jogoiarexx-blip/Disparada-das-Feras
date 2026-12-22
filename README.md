# Disparada das Feras — A Copa dos Ventos

**v0.7.0 · Copa Brasa e identidade visual dos circuitos**

Corrida arcade em 3D para navegador. [Jogar no GitHub Pages](https://jogoiarexx-blip.github.io/Disparada-das-Feras/)

![Lina e Pingo na Feira dos Cataventos](capa.webp)

## v0.7.0 — Copa Brasa

Nove circuitos, sete feras e três copas. A Brasa desbloqueia ao obter pódio na Chuva; todas as pistas são acessíveis gratuitamente pela corrida livre. O progresso anterior continua válido.

| Circuito novo | Rota segura | Atalho |
|---|---|---|
| Serra dos Fornos | Contorno de pedra | Três foles sincronizados; verde livre, amarelo anuncia, vermelho ativa a rajada |
| Mina do Sol | Galeria externa | Trilhos com três vagonetes que se movem lateralmente; desvie ou salte |
| Carnaval das Cinzas | Avenida externa | Três vãos entre alegorias coloridas; salte ou sofra redução de velocidade |

Jurema, a perereca com patas de folha, passa a fazer parte da estrebaria (260 fichas ou conclusão da Brasa). Mantém os atributos do GDD e não substitui Quica.

O cenário mantém lotes de 30 metros e apenas a pista selecionada em memória. Duas texturas de detalhe compartilhadas de 64×64, com repetição, mipmaps e anisotropia de até 4×, atendem pisos e objetos; as cores continuam baked. O céu usa gradientes próprios por pista; Brasa tem brasas/confete em um único lote de partículas. Eventos físicos, sinalização e HUD compartilham o relógio da corrida. No WebGL, materiais são pré-compilados antes do primeiro quadro de cada cenário; resolução e alcance de decoração se adaptam ao tempo de quadro. O fallback CPU mantém cores por pista, sem texturas GPU ou partículas de shader.

## Largada no festival

![Lina e Quica diante do semáforo da Feira dos Cataventos](docs/largada-quica.png)

As três luzes vermelhas acendem em sequência. Acelere quando aparecer **ACELERE AGORA** e saia com impulso no verde. Durante a corrida, use **V** para alternar entre as câmeras próxima e ampla. Na pausa, use o botão da câmera ou Y no controle. A preferência fica salva no navegador.

À esquerda, acompanhe volta, tempo e posição. À direita, o retrato da montaria reage a saltos, disparadas e impactos. Ao lado dele ficam a barra vertical de fôlego e o item. O minimapa mostra a bifurcação e destaca seu marcador com uma borda branca.

### Itens de largada

Na seleção de pista, abra **Itens de largada** com o botão na tela, a tecla **I** ou **RB** no controle. Escolha uma opção com as setas, o direcional ou o toque. Confirme em **Comprar e correr**, com Enter ou com A. A banca é exclusiva da corrida livre. A corrida livre comum continua gratuita.

| Item | Fichas por prova |
|---|---:|
| Sem item | 0 |
| Fruta-pavio | 10 |
| Casca de jatobá | 12 |
| Mel de vento | 8 |
| Cipó de mola | 6 |
| Rajada de penas | 8 |

A confirmação desconta as fichas e inicia a corrida. Reiniciar pela pausa mantém o item de largada sem nova cobrança. Encerrar ou abandonar a prova encerra o benefício. Correr de novo pela tela de resultado inicia uma nova corrida gratuita.

## Estrebaria

Em **Jogar**, use as setas para ver as sete montarias. Quica é a quarta, logo depois de Mandacaru. Suas patas traseiras impulsionam juntas e o salto é 12% mais alto que o de Pingo, com a mesma duração. Quica acelera rápido e exige mais cuidado nas curvas e nos impactos.

Use **Testar grátis** para experimentar o salto de uma fera bloqueada. O treino não gasta fichas. Para comprar, escolha a montaria e confirme o preço na tela seguinte. No controle, use A para selecionar e confirmar, B para voltar e X para treinar. A compra fica salva no navegador. As fichas são ganhas em corridas livres e copas.

| Montaria | Preço | Outra forma de liberar |
|---|---:|---|
| Pingo, Faísca e Mandacaru | Grátis | Disponíveis no início |
| Quica, canguru | 120 fichas | Exclusiva da estrebaria |
| Aruá, caracol | 160 fichas | Concluir a Copa Brisa |
| Braseiro, lobo-guará | 220 fichas | Concluir a Copa Chuva |
| Jurema, perereca | 260 fichas | Concluir a Copa Brasa |

Comprar uma fera não libera copas. Ao retomar uma copa, a montaria escolhida no início continua na competição.

## Escolha sua prova

Em **Jogar**, escolha uma fera e abra **Escolher pista**. Pingo é equilibrada, Faísca recupera velocidade rápido e Mandacaru resiste melhor a impactos. Termine a Copa Brisa para liberar Aruá, o caracol especialista em curvas. Chegue entre os três primeiros na classificação geral da Brisa para disputar a Copa Chuva. Complete a Chuva em qualquer posição para liberar Braseiro, o lobo-guará veloz nas retas.

- **Corrida livre** permite escolher qualquer uma das nove pistas, incluindo as da Brasa. Use as setas e Enter ou o direcional e A.
- **Iniciar copa** (C no teclado, X no controle) começa pela primeira pista da copa selecionada. São três voltas por pista contra sete rivais. Depois de cada prova, o resultado fica salvo neste navegador. Use **Continuar copa** para retomar com a mesma montaria. Cada copa tem seu próprio progresso.
- **Contra-relógio** (T no teclado, Y no controle) oferece três voltas individuais. Uma fruta fixa é ativada antes dos 250 m de cada volta. Evite quedas, impactos e saídas de pista. O melhor tempo limpo por pista fica salvo ao terminar a prova, com o fantasma gravado a 15 Hz. O fantasma não tem colisão. Esse modo não altera a classificação, as fichas nem os recordes de corrida.
- **Treinar salto** fica na tela das feras. O treino tem aceleração automática e câmera lenta na aproximação dos toldos. Não rende fichas nem altera recordes.

| Circuito | À esquerda | À direita |
|---|---|---|
| Feira dos Cataventos | Ponte segura | Salte no verde para surfar o estouro até os toldos. Se errar, siga pela rua de baixo. |
| Pomar Suspenso | Frutas no chão | Encadeie três saltos no verde. Cada acerto dá turbo e 8 de fôlego. |
| Porto das Jangadas | Cais | Siga as marcas verdes nas três passagens ou salte sobre a água. Uma queda custa 1,2 s e metade da velocidade. |
| Vila das Goteiras | Ruas da vila | Entre na calha azul para acelerar e alinhe a saída com a faixa verde. |
| Mangue de Vidro | Lama firme | Desvie das três raízes ou salte sobre elas para ganhar impulso. |
| Cachoeira Invertida | Trilha de pedra | Salte no verde para alcançar a via elevada. Um erro leva à areia. |
| Serra dos Fornos | Contorno | Leia os foles e salte durante a rajada. |
| Mina do Sol | Galeria | Desvie dos vagonetes móveis. |
| Carnaval das Cinzas | Avenida | Salte nos três vãos da via elevada. |

A copa distribui 12, 9, 7, 5, 4, 3, 2 e 1 ponto. Vitórias e depois posição na última prova decidem empates. Cada corrida livre ou de copa vale 30 fichas, mais 20 pela vitória ou 10 pelo segundo ou terceiro lugar. Completar ao menos uma volta sem impactos, quedas ou acostamento rende mais 5. A loja de cosméticos ainda não está disponível.

## Comandos

| Ação | Teclado | Controle |
|---|---|---|
| Acelerar e frear | W e S ou ↑ e ↓ | RT e LT |
| Direção | A e D ou ← e → | Analógico esquerdo |
| Pular | Espaço | A |
| Turbo | Q | B |
| Usar item | E | X |
| Derrapar | Shift e direção | RB e direção |
| Pausa | Esc | Menu |

No celular, use a tela na horizontal. A aceleração é automática. Segure a direção em uma curva para derrapar e solte para recuperar fôlego. O treino inclui aceleração automática e câmera lenta na aproximação do salto.

Comece a acelerar nos últimos 0,35 s da contagem para ganhar impulso. Toque no comando da fruta e solte para lançá-la à frente. Segure por pelo menos 0,35 s e solte para deixá-la atrás.

## Itens

Os círculos com interrogação sorteiam um item conforme a posição na coleta. Se já houver um item guardado, o próximo piloto ainda poderá coletar o círculo. Jogador e rivais têm acesso aos mesmos itens.

| Item | Efeito |
|---|---|
| Fruta-pavio | Explode após 1,2 s. Salte no fim da contagem para surfar a onda. |
| Casca de jatobá | Bloqueia um impacto durante 5 s. |
| Mel de vento | Recupera até 40 de fôlego. |
| Cipó de mola | Deixa uma mola por 5 s que lança o primeiro piloto que a acionar. |
| Rajada de penas | Desloca os rivais no cone à frente em até 1,5 m. |

## Executar localmente

Os arquivos publicados na raiz são estáticos e carregam Three.js, fontes e imagem da própria pasta. Em um terminal com Python 3, execute `python -m http.server 8080` e abra [localhost](http://localhost:8080). A página usa módulos JavaScript e requer HTTP ou HTTPS. O renderizador por software é usado se o navegador não puder criar um contexto WebGL.

Os testes da simulação usam Node.js 20 ou superior. Execute `npm test` na raiz (simulação e smoke de renderização CPU). O repositório está preparado para o GitHub Pages com a branch `main` e a pasta `/ (root)`.

## Escopo

O progresso usa armazenamento local com recordes independentes e importa o recorde da Feira da versão 0.2. O [GDD](GDD_Disparada_das_Feras_v1.0.md) também descreve recursos de etapas futuras, como as demais copas e o multiplayer local.

## Bibliotecas e fontes

- [Three.js r160](three-license.txt)
- [Lilita One](lilita-one-license.txt)
- [Nunito](nunito-license.txt)
