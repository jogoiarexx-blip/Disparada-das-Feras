# CP12 • Maestria das feras • v0.11.0

## Como jogar

Abra **Maestria** no menu para acompanhar as nove feras. Escolha uma delas para abrir a prévia da coroa no piloto. A coroa de cobre exige 3 XP, a de prata 10 XP e a de ouro 20 XP. A corrida livre e as provas de copa concluídas dão 3 XP por fera, mais 1 por cada objetivo alcançado na prova. Os objetivos são chegar ao pódio, concluir pelo menos uma volta limpa e quebrar uma barreira com turbo. A experiência e a escolha de coroa são independentes por montaria. Nenhuma coroa custa fichas ou altera atributos.

Os perfis anteriores mantêm saldo, compras, melhores tempos e copas em andamento. Todas as feras começam com 0 XP porque os perfis anteriores não registravam esses objetivos por fera. O equipamento é salvo antes de alterar o perfil em memória. O duelo usa os visuais do perfil, sem gerar XP, fichas ou recordes. O treino e o contra-relógio também não geram XP.

## Obstáculos e adversários

Cada pista recebeu duas barreiras de raio na rota comum, separadas de caixas, bifurcações, cestos e faixas de turbo. As quatro copas têm silhuetas diferentes. A placa elevada e o aviso no painel ajudam a ler a aproximação. Desvie ou pule. Romper uma barreira com turbo recupera 8 de fôlego e libera a passagem durante 3 segundos para todos os corredores. Uma casca absorve o impacto sem quebrar a barreira. Os dois jogadores veem a mesma barreira em tela dividida. O treino e o contra-relógio conservam o percurso anterior e a física dos fantasmas.

Em **Opções**, escolha a dificuldade para corridas livres e duelos. As copas usam Festival para manter uma regra única entre etapas e retomadas.

| Nível | Intervalo entre decisões | Chance de tentar surfar uma onda detectada | Média simulada em 3 voltas |
|---|---|---|---|
| Passeio | 0,55 s | 10% | 146,48 s |
| Festival | 0,32 s | 40% | 131,71 s |
| Lenda | 0,18 s | 75% | 124,68 s |

Cada média reúne os sete bots em uma prova por pista, 84 chegadas por nível. O piloto de controle apenas acelera. As médias são verificações de balanceamento e podem mudar em disputas humanas. As decisões levam em conta o alcance lateral, bloqueios, curvas, energia, uso defensivo e ofensivo de itens e a previsão de cruzamento de obstáculos. Os bots usam o mesmo limite de velocidade de cada fera. A reação de planejamento é periódica, enquanto a execução do salto usa o passo fixo da física.

## Arte e desempenho

A câmera ganhou altura para ler os avisos. As passadas transferem peso ao virar e amortecem o salto. Aruá gira a espiral do casco, Braseiro equilibra a cauda, Mandacaru firma as patas e a flor reage à inclinação. Os modelos de jogadores usam peças articuladas, enquanto os bots distantes continuam com silhuetas simplificadas.

O céu usa seis lotes de nuvens em vez de 18 malhas individuais. Coroas do mesmo tipo compartilham a geometria. Cada barreira visível usa uma malha com a placa incluída. As pistas compartilham texturas e o programa de piso com parâmetros de umidade, sem criar uma textura por pista. A neblina varia ao longo da prova. No WebGL há luz ambiente colorida, rajadas, espuma e reflexos estilizados no piso das pistas da Chuva e do Porto. O perfil econômico desativa o efeito de poças. Efeitos reduzidos congelam as variações de clima e preservam as sinalizações. A renderização por CPU simplifica água, luz e partículas.

## Testes

Execute `npm test`. A suíte inclui os testes anteriores, 36 provas com níveis distintos, 120 travessias, compra e migração do perfil, bloqueio e equipamento de coroas, prévias nas nove feras e desenho dos quatro tipos de barreira por CPU. Execute `node bench-duel.mjs` para o ensaio isolado de projeção em tela dividida. A contagem de lotes de nuvens descreve a estrutura da cena. Não mede o total de chamadas após descarte, FPS ou desempenho em GPU dedicada.
