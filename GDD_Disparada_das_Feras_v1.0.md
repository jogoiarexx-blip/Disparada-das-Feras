# Disparada das Feras
## A Copa dos Ventos

**Game Design Document • v1.0 • 17 de dezembro de 2026**  
Corrida arcade 3D com montarias fantásticas • 1 ou 2 jogadores locais • 8 competidores

**Proposta de pré-produção.** Os números abaixo são parâmetros para testar no protótipo. O escopo completo prevê quatro copas, doze circuitos e oito espécies de montaria.

## 1. A corrida que queremos jogar

Na última curva da Feira dos Cataventos, você vê o líder jogar uma fruta explosiva na ponte. O pavio pisca. Dá para desviar pela feira e garantir o segundo lugar. Você escolhe a ponte. Salta no clarão, pega a onda de vento e passa por cima do toldo vermelho. A capivara abre as patas, aterrissa na rua de cima e cruza a linha com o rival logo atrás.

Essa é a promessa de **Disparada das Feras**. Quem entende a pista pode transformar uma armadilha numa oportunidade de ultrapassagem.

A referência de ritmo é Bomberman Fantasy Race, do primeiro PlayStation. A direção visual combina formas poligonais expressivas, festas de rua brasileiras e bichos fantásticos. As montarias correm, derrapam, se assustam e comemoram. O piloto se inclina para manter o equilíbrio.

### Mundo e motivação

Todo ano, as ilhas flutuantes de Ventania se aproximam durante três dias. Os moradores montam pontes, esticam lonas e transformam suas ruas num campeonato. A dupla campeã escolhe o trajeto da primeira caravana do ano. Lina, uma entregadora que conhece os atalhos entre os mercados, quer incluir sua pequena ilha na rota.

Cada copa abre com uma vinheta curta e termina com uma nova parte do mapa ganhando movimento. Ao concluir a última, o jogador vê a caravana chegar à ilha de Lina com a dupla escolhida à frente. Todas as cenas podem ser puladas.

### Critérios de design

- **A montaria deve ter peso.** Uma curva fechada exige antecipação. A animação mostra as patas buscando apoio antes da mudança de direção.
- **O ataque deve admitir resposta.** Toda ameaça exibe área, direção e tempo até o impacto. Evitar, defender e aproveitar a onda são decisões diferentes.
- **A pista ensina pelo cenário.** Fitas no chão marcam impulsos, toldos listrados aceitam pousos e bandeiras duplas indicam onde rotas se reencontram.
- **Uma derrota deve ensinar algo.** A tela final mostra o melhor setor e uma oportunidade concreta, como um salto perdido ou uma curva feita no barro.

## 2. Estrutura da partida

Escolher modo, piloto e fera → observar a pista durante cinco segundos → largar → disputar três voltas → receber pontos e fichas → rever setores ou correr de novo.

Uma prova padrão dura de dois a quatro minutos. O jogador pode pular a apresentação. Acelerando nos últimos 0,35 s antes da largada, ganha impulso por 0,7 s. Antecipar apenas cancela o bônus.

| Modo | Regras |
|---|---|
| Copa dos Ventos | Três provas por copa. A soma de pontos define o pódio. |
| Corrida livre | Escolha de pista, uma a cinco voltas, dificuldade e itens ligados ou desligados. |
| Contra o relógio | Sem adversários físicos ou itens aleatórios. Salva o fantasma da melhor volta limpa por pista e versão da física. |
| Duelo no sofá | Tela dividida vertical, dois controles ou teclado e controle. Permite até seis bots. |
| Escola de montaria | Quatro lições curtas sobre curvas, salto, defesa e onda de vento. Repetição imediata do trecho. |

## 3. Condução e controles

| Ação | Teclado | Controle | Celular em paisagem |
|---|---|---|---|
| Direção | A / D | Analógico esquerdo | Área deslizante esquerda |
| Acelerar | W | RT | Automático por padrão |
| Frear | S | LT | Pedal esquerdo |
| Saltar | Espaço | A | Pata |
| Inclinar na curva | Shift | RB | Seta curva |
| Usar item | E | X | Ícone do item |
| Gastar fôlego | Q | B | Asa |
| Olhar para trás | R | Y | Espelho |
| Pausar | Esc | Menu | Pausa |

**Base de teste.** Velocidade de cruzeiro de 20 m/s, 2,6 s para atingir 90% desse valor, salto de 0,65 s em piso plano e redução de 25% na terra fofa. Frear parado por 0,5 s inicia marcha a ré. Permitir remapeamento e zona morta regulável.

**Curvas.** Segurar inclinação com direção lateral inicia derrapagem acima de 10 m/s. Após 0,6 s, as patas soltam faíscas e o jogador pode soltar o botão para ganhar 15 de fôlego. Acima de 1,8 s, a fera começa a escorregar para fora. Uma mesma curva só paga novamente depois de 0,4 s com direção centralizada.

**Fôlego.** A barra começa em 50 e vai até 100. Cada disparada custa 35 e aumenta a velocidade em 22% por 1,1 s. Recuperação de 4 por segundo fora da disparada. Pousar alinhado a até 20° da pista rende 8, uma vez por salto de rampa. Bônus de velocidade simultâneos usam o maior valor e respeitam o teto de 130% da velocidade normal.

**Salto.** Aceitar o comando até 100 ms antes do pouso ou 90 ms depois de sair de uma borda. No ar, reduzir a direção para 40%. A sombra de contato indica o ponto abaixo do corpo. O piloto pode corrigir a trajetória, mas precisa escolher o rumo antes da rampa.

## 4. Mecânica central — Surfar o estouro

A fruta-pavio é o item mais comum. Um toque a lança aproximadamente 14 m adiante. Segurar por 0,35 s e soltar deixa a fruta atrás da montaria. O pavio começa no contato com o chão e dura 1,2 s. O anel externo de 5 m permanece fixo enquanto um segundo círculo encolhe até o centro.

| Estado no momento do estouro | Resultado |
|---|---|
| Dentro do raio, no chão | Perde 30% da velocidade por 0,65 s e mantém a direção. |
| Saltou nos últimos 0,20 s dentro do raio | Ganha 25% de velocidade por 0,9 s e 1,2 m de altura extra. |
| Já estava no ar fora da janela perfeita | Passa ileso, sem impulso. |
| Escudo ativo e salto perdido | Consome o escudo e mantém a velocidade. |
| Fora do anel | Segue normalmente. |

A fruta afeta inclusive quem a lançou. Resolver primeiro o salto perfeito, depois a defesa e por último o dano. Aplicar apenas um efeito por grupo de explosões simultâneas. Após sofrer dano, oferecer 1,5 s de proteção visível. O salto perfeito não pode ser repetido no ar.

**Como ensinar.** Na escola, uma fruta fixa reaparece antes de uma rampa baixa. Na primeira tentativa, congelar a ação quando faltarem 0,20 s e destacar o comando de salto. Na segunda, retirar a pausa. Na terceira, colocar um rival fantasma na rota externa para mostrar a vantagem.

### Itens e contrajogo

Um espaço por corredor. Cestos reaparecem em 3 s. Se o espaço estiver ocupado, o cesto permanece disponível para outro piloto.

| Item | Efeito | Resposta |
|---|---|---|
| Fruta-pavio | Explosão anunciada pela contração do anel | Saltar ou sair do raio |
| Casca de jatobá | Bloqueia um impacto durante 5 s | Esperar a casca se abrir |
| Mel de vento | Recupera 40 de fôlego | Disputar a linha mais curta |
| Cipó de mola | Deixa uma mola por 5 s que projeta o primeiro corredor para cima | Contornar ou alinhar o pouso para alcançar uma varanda |
| Rajada de penas | Empurra até 1,5 m para o lado em cone frontal de 8 m | Sair do cone ou usar a casca. Limitar o empurrão na beira de precipícios |

| Posição | Fruta | Casca | Mel | Cipó | Rajada |
|---|---:|---:|---:|---:|---:|
| 1º–2º | 35% | 30% | 10% | 20% | 5% |
| 3º–5º | 35% | 20% | 20% | 10% | 15% |
| 6º–8º | 25% | 15% | 35% | 10% | 15% |

Usar a posição no instante da coleta. No contra-relógio, substituir cestos por frutas fixas de treino ativadas ao cruzar um marcador. Reiniciar o ciclo a cada volta.

## 5. Pilotos e montarias

Os pilotos definem aparência, voz e comemoração. Toda combinação é permitida. Lina carrega uma bolsa de entregas, Dito usa óculos de aviador, Nara veste uma capa de folhas e Zeca leva um catavento na mochila. Os quatro começam disponíveis.

Cada fera tem 15 pontos. **V** representa velocidade, **A** aceleração, **C** controle em curva, **S** salto e **R** resistência a impactos. A escala vai de 1 a 5.

| Fera | Aparência e comportamento | V | A | C | S | R |
|---|---|---:|---:|---:|---:|---:|
| Pingo | Capivara com crina de espuma. Previsível em qualquer pista. | 3 | 3 | 3 | 3 | 3 |
| Faísca | Cutia com listras luminosas. Retoma rápido após erros. | 2 | 5 | 4 | 2 | 2 |
| Mandacaru | Tatu de placas floridas. Aguenta disputas na ponte. | 4 | 2 | 2 | 2 | 5 |
| Biruta | Ema de cauda em leque. Especialista em telhados. | 3 | 3 | 3 | 5 | 1 |
| Aruá | Caracol de casco rolante. Faz curvas muito fechadas. | 2 | 2 | 5 | 2 | 4 |
| Braseiro | Lobo-guará com juba de brasa. Exige espaço para embalar. | 5 | 2 | 2 | 3 | 3 |
| Jurema | Perereca com patas de folha. Combina arrancada e salto. | 2 | 4 | 3 | 5 | 1 |
| Trovão | Anta com chifres de nuvem. Veloz e difícil de virar. | 5 | 1 | 1 | 3 | 5 |

Por ponto acima de 3, aplicar +2% de velocidade, +6% de aceleração, +5% de resposta lateral, +6% de altura ou −3 pontos percentuais de perda no impacto. Inverter o ajuste abaixo de 3. Manter a duração base do salto ajustando a gravidade. Todas as feras devem conseguir completar a rota principal e alcançar os atalhos com a técnica correta.

## 6. As quatro copas

| Copa e circuito | Decisão característica | Risco de errar |
|---|---|---|
| Brisa • Feira dos Cataventos | Ponte larga ou toldos com salto de onda | Cair na rua inferior |
| Brisa • Pomar Suspenso | Encadear rampas entre árvores ou colher itens no chão | Perder a próxima rampa |
| Brisa • Porto das Jangadas | Cruzar balsas alinhadas ou seguir o cais | Cair na água |
| Chuva • Vila das Goteiras | Aproveitar calhas rápidas com pouca direção | Escorregar na saída |
| Chuva • Mangue de Vidro | Costurar raízes por dentro ou correr na lama firme | Bater nas raízes |
| Chuva • Cachoeira Invertida | Pegar uma coluna de vento para a rota alta | Pousar na areia |
| Brasa • Serra dos Fornos | Ler os foles e atravessar antes da rajada | Ser desviado para o acostamento |
| Brasa • Mina do Sol | Seguir os trilhos entre vagonetes ou usar a galeria | Frear atrás de um vagão |
| Brasa • Carnaval das Cinzas | Saltar entre carros alegóricos em movimento | Voltar à avenida externa |
| Vendaval • Observatório Azul | Escolher o lado da cúpula conforme as bandeiras | Enfrentar vento contrário |
| Vendaval • Escada da Lua | Alternar saltos curtos e curvas nas plataformas | Cair um nível |
| Vendaval • Coroa de Ventania | Combinar toldos, balsas e foles numa última subida | Perder a reta elevada da chegada |

### Planta jogável da primeira pista

Feira dos Cataventos tem 900 m na linha principal, largura de 12 m nas ruas e 8 m na ponte. A volta ideal sem obstáculos leva cerca de 45 s a 20 m/s. A primeira volta ensina a rota segura. Nas seguintes, o jogador pode preparar a entrada no atalho.

| Distância | Construção e objetivo |
|---|---|
| 0–150 m | Reta de largada com oito posições em duas colunas. Primeiros cestos aos 105 m. |
| 150–320 m | Curva à esquerda de 100°. Bandeiras no lado externo e faixa de barro no interior. Ensinar a inclinação. |
| 320–490 m | Rua em S. Segunda fileira de cestos aos 370 m. O arco do mercado enquadra a ponte. |
| 490–660 m | Rota principal pela ponte. À direita, uma fruta fixa dispara a 24 m do salto. A rota dos toldos mede 145 m e economiza 25 m. |
| 660–800 m | Reencontro em rua de 16 m. Separar as faixas por 30 m antes de permitir colisões entre rotas. |
| 800–900 m | Última curva e chegada. Manter a visão da linha livre, sem novos cestos. |

A 20 m/s, os 24 m sincronizam o pavio com a chegada à rampa. Para acomodar outras velocidades, no treino ajustar o gatilho pela velocidade de entrada. Na copa, cada corredor ativa sua própria fruta de cenário, identificada por um anel tracejado. Ela só afeta esse corredor. Frutas lançadas por pilotos usam anel contínuo e afetam todos.

O atalho deve poupar aproximadamente 1,25 s quando perfeito. Um erro leva à rua inferior com saída após uma curva extra de 35 m. Posicionar portões de validação antes da divisão e após o reencontro. Cada rota usa um marcador intermediário equivalente para evitar cortes.

## 7. Campeonato e recompensas

Distribuir 12, 9, 7, 5, 4, 3, 2 e 1 ponto do primeiro ao oitavo. Desempatar por vitórias e depois pela colocação na última corrida. Pódio libera a próxima copa. O jogador pode repetir uma copa sem perder o melhor resultado.

- Pingo, Faísca e Mandacaru ficam disponíveis no início. Completar a escola libera Biruta.
- Concluir cada copa, em qualquer colocação, libera respectivamente Aruá, Braseiro, Jurema e Trovão.
- Cada prova concluída em copa ou corrida livre rende 30 fichas, mais 20 pela vitória ou 10 pelo restante do pódio. Uma volta limpa rende 5 extras uma vez por prova.
- Lenços custam 60 fichas, selas 120 e rastros 180. A coleção inicial tem oito de cada. A loja mostra o cosmético equipado antes da compra.
- Vencer as quatro copas libera pistas espelhadas. Recordes espelhados ficam separados.

**Exemplo.** Segundo, primeiro e quarto lugares somam 26 pontos e 120 fichas antes dos bônus de volta limpa. Já dá para comprar uma sela.

## 8. Rivais e justiça

Cada pista possui uma linha central, faixas de ultrapassagem, velocidades recomendadas por curva e pontos de decisão. O bot calcula se consegue alcançar uma rota pelo ângulo, velocidade e fôlego atuais. Se a entrada estiver bloqueada, recua para a linha principal.

| Nível | Tempo de reação | Chance de tentar surfar uma onda visível | Estilo |
|---|---:|---:|---|
| Passeio | 0,55 s | 10% | Prefere a rota larga e freia cedo |
| Festival | 0,32 s | 40% | Disputa cestos e testa atalhos |
| Lenda | 0,18 s | 75% | Guarda disparadas para saídas de curva |

Os rivais usam os mesmos limites de velocidade, inventário e recuperação do jogador. Variar personalidade entre defensor, explorador e velocista. A escolha de tentar um salto não garante acerto. Registrar erros por curva para detectar bots presos ou excessivamente precisos.

Ao cair, retornar em 1,2 s ao último ponto seguro válido, com 50% da velocidade e 1,5 s sem colisão. Se ficar travado por três segundos acelerando, oferecer reposicionamento. No contra-relógio, invalidar a volta reposicionada.

## 9. Apresentação, câmera e acessibilidade

**Menu.** Praça da feira ao entardecer. A fera escolhida reage ao cursor e o piloto sobe na sela ao confirmar. O mapa das ilhas serve de seleção de copa. Mostrar tempo estimado, dificuldade e recorde antes da partida.

**Câmera.** Terceira pessoa, 5,5 m atrás e 2,4 m acima. Antecipar curvas olhando 8 m à frente. Suavizar o movimento vertical para que cada passada não balance o horizonte. Ampliar o campo de visão de 65° a 73° na disparada. Permitir desativar essa mudança.

**HUD.** Posição e volta no topo esquerdo, item e aviso traseiro no direito, fôlego em três segmentos abaixo da montaria e mapa no canto inferior. Em tela dividida, manter um mapa compartilhado e indicadores individuais. O centro deve ficar livre para ler os anéis.

**Arte.** Silhuetas reconhecíveis de costas, texturas pintadas, sombras simples e efeitos curtos. A largada mostra cada animal se preparando de maneira própria. Pingo sacode as orelhas, Mandacaru firma as garras e Biruta abre a cauda. Prever repouso, corrida, inclinação bilateral, salto, pouso, impacto, vitória e derrota.

**Som e leitura.** Diferenciar casco, pata e garra por superfície. O pavio chia mais rápido antes do estouro. Uma rajada curta de ar confirma o salto perfeito. Reforçar todos os avisos com forma e movimento. Oferecer contraste alto, redução de flashes, vibração opcional, aceleração automática e assistência para permanecer na pista. Assistência de direção usa recordes separados.

## 10. Implementação e desempenho

Proposta de plataforma inicial em navegador com Three.js, TypeScript e distribuição estática no GitHub Pages. A campanha funciona localmente sem conta. A versão inicial prioriza teclado e controle. O modo de dois jogadores mira computadores. Multiplayer pela internet fica fora da primeira versão.

- Simular a 60 passos por segundo com interpolação visual. Usar colisão simplificada por cápsula e sondas de solo. Separar animação do corpo físico.
- Definir cada pista por curvas, largura, superfícies, portões, ramificações, pontos de retorno e eventos. Classificar por voltas válidas e avanço equivalente entre portões.
- Carregar apenas a pista atual. Compartilhar materiais, geometrias e atlas entre barracas, cercas, bandeiras e arquibancadas. Agrupar por setor para descartar trechos invisíveis.
- Usar modelos GLB, texturas WebP ou KTX2 com alternativa compatível, três níveis de detalhe e sombras de contato no perfil econômico. Reaproveitar partículas e limitar efeitos distantes.
- Salvar perfil e resultados em IndexedDB com versão de esquema, cópia anterior e exportação JSON. Gravar após cada prova. Retomar a copa na prova seguinte. Se o armazenamento falhar, avisar e oferecer exportação.
- Guardar amostras do fantasma a 15 Hz com posição, orientação e estado da montaria. Interpolar na reprodução. Mudanças de física preservam o tempo histórico e desativam fantasmas incompatíveis.

### Metas a validar com oito corredores

| Perfil | Resolução alvo | Meta | Ajuste inicial |
|---|---|---|---|
| PC com GTX 1050 | 1080p | 60 fps | Até 180 chamadas de desenho na câmera principal |
| Android intermediário | 720p dinâmica | 30 fps | Até 100 chamadas, sem sombras dinâmicas |
| PC em tela dividida | 900p total | 60 fps desejados, 30 mínimos | Reduzir plateia e distância de detalhes por câmera |

Medir tempo de quadro no percentil 95 na largada, na ponte com quatro efeitos simultâneos e após cinco trocas de pista. Comparar uso de memória antes e depois das trocas. Meta de transferência inicial de até 15 MB para menu, primeira pista e três feras. Nenhuma dessas metas foi medida nesta etapa.

## 11. Plano de produção

| Etapa | Entrega | Condição para avançar |
|---|---|---|
| CP01 | Pingo, pista simplificada da Feira, câmera e cronômetro | Completar três voltas com teclado e controle, sem contar cortes ou marcha a ré |
| CP02 | Derrapagem, fôlego, fruta e toldos | Demonstrar dano, esquiva, salto perfeito e retorno pela rua inferior |
| CP03 | Sete bots, ranking e recuperação | Rodar 20 corridas completas sem travamentos nem posições duplicadas na chegada |
| CP04 | Feira com arte final de referência, três feras, cinco itens e HUD | Testar leitura do pavio no celular e desempenho com oito corredores |
| CP05 | Copa Brisa, premiação e salvamento | Fechar o navegador após a segunda prova e concluir a copa com a pontuação preservada |
| CP06 | Escola, contra-relógio e fantasma | Reproduzir uma volta sem divergência visual nos portões |
| CP07 | Duelo local | Dois jogadores completam a prova com comandos independentes e reconexão de controle |
| CP08 | Copas Chuva e Brasa, coleção e loja | Validar todas as rotas com todas as feras disponíveis e conferir saldos |
| CP09 | Vendaval, final e pistas espelhadas | Concluir campanha em perfil novo e repetir sem duplicar desbloqueios |
| CP10 | Ajustes, acessibilidade e pacote web | Validar matriz de dispositivos, atualização de saves e carregamento em subdiretório |

### Decisão após o primeiro protótipo

Antes de produzir as outras onze pistas, colocar cinco pessoas para jogar a Feira sem explicação verbal. Registrar quando perceberam o anel, quantas tentaram o salto e qual rota escolheram na terceira volta. A meta é que quatro consigam surfar uma onda em até três corridas e que pelo menos três consigam explicar por que acertaram.

Se a maioria só desviar, melhorar a indicação do momento de salto antes de aumentar a recompensa. Se todos usarem os toldos sem hesitar, testar um cesto defensivo exclusivo da ponte. Se a corrida continuar divertida mesmo sem itens, a condução está pronta para sustentar o contra-relógio.
