# Disparada das Feras — A Copa dos Ventos

**v0.18.0 · Desempenho adaptativo**

Corrida arcade em 3D para navegador. [Jogar no GitHub Pages](https://jogoiarexx-blip.github.io/Disparada-das-Feras/)

![Lina e Pingo na Feira dos Cataventos](capa.webp)

## CP19 · Desempenho durante a corrida

Pause depois de alguns segundos para ver os FPS, a resolução interna da imagem e o modo de desenho (WebGL ou CPU). O P95 mostra o tempo em que 95% dos últimos quadros se encaixam. Quanto menor, melhor. A medição considera até 120 intervalos de quadro da corrida, limitados a 250 ms cada. A pausa, o passeio e a reprise não entram na amostra.

O jogo reduz a resolução após oito quadros consecutivos acima de 25 ms ou uma média persistente acima de 23 ms. A recuperação é gradual após 2,5 segundos de fluidez estável. O ajuste também funciona na projeção por CPU, inclusive com tela dividida. O painel e os botões mantêm o tamanho da tela.

Para comparar o custo de desenho em CPU, rode `node bench-cp14.mjs` e depois `node bench-cp14.mjs --slow`. O segundo comando simula queda sustentada antes da medição. Os tempos medem a projeção isolada em Node, sem navegador.

## CP18 · Direção por deslize e turbo

Mantenha o dedo em uma seta e deslize até a outra para inverter a curva. Se pressionar as duas, vale a última. Ao soltar essa seta, a outra volta a responder. Dá para manter GÁS pressionado enquanto vira e pula.

O raio indica PRONTO quando há pelo menos 35 de fôlego disponível e ATIVO durante o impulso. Na recarga, mostra quanto você tem dos 35 necessários. No modo manual, GÁS fica abaixo do salto e o item fica acima do turbo.

## CP17 · Controles móveis e backup

Em **Opções**, escolha aceleração automática ou desligue-a para usar o botão **GÁS**. Ajuste o tamanho dos botões e troque o lado da direção. A aceleração automática é o padrão em dispositivos de toque quando ainda não há preferência salva. A escola continua com aceleração guiada.

Para guardar o progresso, abra **Opções → Baixar backup** e salve o arquivo JSON. Para recuperá-lo neste ou em outro aparelho, use **Restaurar backup**, selecione o arquivo e confirme a substituição do progresso atual. O arquivo inclui o perfil: feras, fichas, copas, missões, maestria, cosméticos e recordes. Configurações e fantasmas de contra-relógio permanecem no navegador e não são incluídos. Faça cópias antes de limpar os dados do navegador.

## CP16 · Escola de montaria e corrida livre

Entre em **Escola de montaria** para praticar curva, salto, defesa e onda de vento com a fera selecionada. Repita um trecho ou avance até liberar Biruta. O progresso é salvo neste navegador.

Em **Opções**, escolha entre 1 e 5 voltas na corrida livre e ligue ou desligue os itens. Os recordes e as missões ficam reservados às provas de 3 voltas com itens. [Controles, regras e testes](docs/CP16_ESCOLA.md).

## CP15 · Pisos, passadas e chegada

Em **Opções**, ajuste o volume e use **Testar passada** para ouvir a fera selecionada em terra, madeira, pedra e mosaico. No **Passeio 3D**, compare as tábuas do Porto com as galerias iluminadas da Mina e da Vila.

Depois da corrida, **Resultados** pula a cena de chegada e **Rever chegada** mostra novamente a animação. A classificação e as recompensas são registradas antes da cena.

Veja os [detalhes do CP15 e o comparativo de desempenho](docs/CP15_CHEGADA.md).

## CP14 · Passeio 3D

No menu, abra **Passeio 3D** e use as setas para trocar de pista. Arraste a barra até o trecho desejado. A câmera começa a 151 m da largada, perto da primeira passagem temática. Use **Correr** para disputar uma prova livre desde a largada.

Em **Opções → Clima das pistas**, escolha Dinâmico, Calmo ou Intenso. Veja [os novos trechos das 12 pistas, as animações e o teste de desempenho](docs/CP14_PASSEIO.md).

## CP13 · Missões e pilotos

Em **Missões**, escolha uma das quatro copas e entre direto em uma corrida livre. Cada pista oferece três estrelas. A pausa mostra o progresso e o resultado indica o bônus recebido na chegada.

Em **Pilotos**, combine Lina, Dito, Nara ou Zeca com qualquer fera disponível. A escolha fica salva no perfil. No duelo, cada jogador escolhe o próprio piloto.

Veja as [regras das missões e as mudanças visuais](docs/CP13_MISSOES.md).

## CP12 · Maestria das feras

Abra **Maestria** para ver o progresso por montaria e experimentar as coroas de cobre, prata e ouro. Termine provas livres e de copa para ganhar XP. Pódio, volta limpa e barreira rompida com turbo rendem um ponto extra cada.

Procure os losangos amarelos com um raio. Nas 12 pistas, pule, desvie ou quebre as barreiras com turbo para abrir passagem por três segundos. Em **Opções** escolha Passeio, Festival ou Lenda para as corridas livres e duelos. As copas usam Festival.

Veja os [detalhes do CP12](docs/CP12_MAESTRIA.md) para animações, clima, otimizações, recompensas e testes.

## CP11 · Duelo no sofá

No menu, abra **2 jogadores**, escolha as duas feras liberadas, uma pista e de zero a seis bots. Os dois lados usam uma só simulação, os mesmos cestos e eventos. A partida termina quando os dois jogadores completam três voltas. O duelo é local no computador, sem fichas, recordes de carreira ou avanço de copa.

| Ação | J1 à esquerda | J2 à direita |
|---|---|---|
| Correr, frear e virar | WASD | Setas |
| Salto | Espaço | Enter ou numérico 0 |
| Turbo | Q | / ou numérico 1 |
| Item | E | . ou numérico 2 |
| Derrapagem | Shift esquerdo | Shift direito |

Com um controle, ele dirige J2 e o teclado fica disponível para J1. Com dois já conectados na largada, o primeiro dirige J1 e o segundo J2. Use RT/LT, direcional, A, B, X e RB. A perda de um controle pausa a partida. Reconecte e retome com Start ou continue com o teclado.

A câmera abre a largada e mostra a fera de frente na chegada. A opção de efeitos reduzidos desliga esses movimentos e a animação do pódio. Os perfis de qualidade compartilham a cena 3D. A tela dividida reduz o alcance de detalhes e limita a resolução total.

## v0.8.0 — Copa Vendaval

Completa as quatro copas e os doze traçados do GDD. A Vendaval é liberada pelo pódio da Brasa; na corrida livre todas as pistas ficam disponíveis desde o começo.

| Circuito | Rota segura | Desafio do atalho |
|---|---|---|
| Observatório Azul | Caminho externo entre cúpulas | Alinhe com os anéis verdes e bandeiras contra três correntes de vento. |
| Escada da Lua | Escadaria principal | Salte e alinhe o pouso nas três plataformas lunares. |
| Coroa de Ventania | Avenida da coroa | Combine toldo, balsa móvel e fole numa única sequência. |

Biruta (ema) pode ser liberada acertando o treino de salto existente ou comprada por 180 fichas. Trovão (anta) é liberado ao concluir Vendaval ou comprado por 320 fichas. As nove montarias incluem Quica e as oito previstas no GDD, com IDs anteriores intactos.

**Espelhado:** vença as quatro copas para liberar o botão na seleção de pistas (ou M no teclado). A câmera, cenário, minimapa, avisos e direção do jogador são refletidos. O modo está disponível na corrida livre e no contra-relógio, com recordes e fantasmas separados da versão normal.

**Gráficos:** céu noturno procedural, lua e estrelas no WebGL, água animada por shader Lambert com neblina, partículas de vento, sombra de contato usando textura radial compartilhada, partidas com arcos temáticos, modelos próprios de Biruta/Trovão e detalhes dos arreios e mochilas. A geometria de cada setor está dividida em núcleo e detalhe sem duplicar triângulos; os detalhes são descartados primeiro à distância. O modo CPU usa as cores baked e continua funcionando sem efeitos GPU.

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

Em **Jogar**, use as setas para ver as nove montarias. Quica é a quarta, logo depois de Mandacaru. Suas patas traseiras impulsionam juntas e o salto é 12% mais alto que o de Pingo, com a mesma duração. Quica acelera rápido e exige mais cuidado nas curvas e nos impactos.

Use **Testar grátis** para experimentar o salto de uma fera bloqueada. O treino não gasta fichas. Para comprar, escolha a montaria e confirme o preço na tela seguinte. No controle, use A para selecionar e confirmar, B para voltar e X para treinar. A compra fica salva no navegador. As fichas são ganhas em corridas livres e copas.

| Montaria | Preço | Outra forma de liberar |
|---|---:|---|
| Pingo, Faísca e Mandacaru | Grátis | Disponíveis no início |
| Quica, canguru | 120 fichas | Exclusiva da estrebaria |
| Aruá, caracol | 160 fichas | Concluir a Copa Brisa |
| Braseiro, lobo-guará | 220 fichas | Concluir a Copa Chuva |
| Jurema, perereca | 260 fichas | Concluir a Copa Brasa |
| Biruta, ema | 180 fichas | Concluir a escola ou acertar o treino da estrebaria |
| Trovão, anta | 320 fichas | Concluir a Copa Vendaval |

Comprar uma fera não libera copas. Ao retomar uma copa, a montaria escolhida no início continua na competição.

## Escolha sua prova

Em **Jogar**, escolha uma fera e abra **Escolher pista**. Pingo é equilibrada, Faísca recupera velocidade rápido e Mandacaru resiste melhor a impactos. Termine a Copa Brisa para liberar Aruá, o caracol especialista em curvas. Chegue entre os três primeiros na classificação geral da Brisa para disputar a Copa Chuva. Complete a Chuva em qualquer posição para liberar Braseiro, o lobo-guará veloz nas retas.

- **Corrida livre** permite escolher qualquer uma das doze pistas, incluindo as da Vendaval. Use as setas e Enter ou o direcional e A.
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

O progresso usa armazenamento local com recordes independentes e importa o recorde da Feira da versão 0.2. O [GDD](GDD_Disparada_das_Feras_v1.0.md) descreve as regras de corrida e as metas de desempenho.

## Bibliotecas e fontes

- [Three.js r160](three-license.txt)
- [Lilita One](lilita-one-license.txt)
- [Nunito](nunito-license.txt)


## CP10 — v0.9.0 · Identidade, oficina e menu
- Acesso direto a campeonato, corrida livre, contra-relógio, estrebaria, personalização, treinamento, recordes e opções.
- 12 circuitos com marcos arquitetônicos próprios, acabamento de pista, paletas e clima definidos por dados.
- 24 cosméticos (8 lenços, 8 selas, 8 rastros), prévia 3D, coleção permanente e equipamento por fera; preço 60/120/180 fichas. Atributos e física inalterados.
- Novos ciclos de passada por espécie, orelhas de Pingo, leque de Biruta, poses de largada, pouso, impacto e resultado.
- LOD de silhueta de rivais distantes, partículas instanciadas na GPU, marcas agrupadas, filtragem anisotrópica por perfil e shader de clima compartilhado.
- Perfis Auto/Econômico/Alto, efeitos reduzidos, som, câmera e aceleração automática persistentes.
- Testes físicos, migração do save, compra atômica e smoke CPU das 12 pistas. Sem medição real da GTX 1050.
