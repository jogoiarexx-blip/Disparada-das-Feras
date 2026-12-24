# CP14 · Passeio 3D · v0.13.0

**Passeio 3D** abre uma visita pela rota principal sem adversários. As setas trocam de pista. A barra de posição percorre os 900 metros do circuito e pausa a câmera. O botão **Avançar** retoma o movimento. Com efeitos reduzidos, o passeio já começa pausado. No controle, use o direcional para trocar de pista, Iniciar para pausar ou retomar, B para voltar e A para correr.

**Correr** inicia uma prova livre de três voltas desde o grid, na versão normal da pista. A visita não gasta fichas, não gera progresso e não substitui a copa salva.

## Duas passagens por circuito

Os trechos de 176 a 224 m e de 778 a 826 m receberam estruturas específicas de cada região. A inclinação visual das curvas varia com a curvatura e volta a zero no grid e nas bifurcações. A posição dos obstáculos, as linhas de passagem, os tempos de volta e a trajetória usada pela simulação foram preservados.

| Pista | Trecho | Atmosfera |
| --- | --- | --- |
| Feira dos Cataventos | Rua dos guarda-sóis | Pólen |
| Pomar Suspenso | Pérgola de frutas | Pétalas |
| Porto das Jangadas | Ponte dos veleiros | Maresia |
| Vila das Goteiras | Galeria das águas | Chuva com abrigo na galeria |
| Mangue de Vidro | Túnel de raízes | Névoa e pontos luminosos |
| Cachoeira Invertida | Garganta azul | Gotas ascendentes |
| Serra dos Fornos | Corredor das forjas | Brasas |
| Mina do Sol | Gruta de âmbar | Poeira dourada |
| Carnaval das Cinzas | Passarela dos arcos | Confetes |
| Observatório Azul | Órbitas celestes | Rajadas |
| Escada da Lua | Via das constelações | Estrelas |
| Coroa de Ventania | Galeria real | Vento dourado |

## Clima e animações

O modo **Dinâmico** combina variações de tempo com a aproximação das passagens. **Calmo** remove as partículas e o efeito de poças. **Intenso** mantém a atividade alta. A preferência é local. Efeitos reduzidos desativam as partículas e estabilizam o clima, inclusive no duelo. Nenhuma opção altera a aderência ou o resultado da prova.

As nove feras transferem o peso antes das curvas. Pingo mexe a cabeça na preparação, Faísca se alonga no turbo, Mandacaru alarga o apoio e Aruá desliza com três segmentos ondulantes sob o casco. Braseiro estende o corpo no salto, Quica se agacha antes da largada, Jurema comprime o corpo no pouso, Biruta acompanha a passada com o pescoço e Trovão abaixa a cabeça na arrancada.

## Renderização e validação

As passagens entram nos lotes existentes de 30 m. O clima ocupa uma malha dinâmica que usa o material e a textura do cenário, sem programa de partículas exclusivo. O limite é de 144 partículas no perfil alto, 110 no automático e 54 em tela dividida, no econômico ou em escala reduzida. A CPU descarta grupos de 48 triângulos fora da câmera e as faces traseiras de volumes fechados. O piso e as superfícies abertas conservam os dois lados.

Execute `npm test`. As verificações do CP14 cobrem geometria, opções de clima, orçamento de partículas, nove posturas, 48 vistas do passeio e o retorno à corrida. Doze amostras do passeio a 167 m, uma por circuito, ficaram idênticas em bytes antes e depois da otimização de descarte.

### Medição local em CPU

`node bench-cp14.mjs` desenha duas vistas com seis rivais, descarta dez quadros de aquecimento e mede os 40 seguintes. As duas versões usaram o mesmo roteiro, com resolução de janela simulada de 1363 × 936 e limite interno do renderizador de CPU. Valores em milissegundos por quadro, sem navegador, física ou GPU dedicada.

| Amostra | Mediana CP13 | Mediana CP14 | P95 CP13 | P95 CP14 |
| --- | ---: | ---: | ---: | ---: |
| Feira, largada | 16,85 | 10,61 | 17,39 | 11,89 |
| Feira, 178 m | 13,93 | 8,91 | 14,45 | 11,18 |
| Vila, 151 m | 13,83 | 8,15 | 14,14 | 8,48 |
| Mina, 207 m | 12,12 | 8,59 | 12,46 | 9,27 |
| Coroa, 490 m | 10,89 | 6,75 | 12,41 | 7,10 |
| Retorno à Feira | 17,28 | 10,01 | 19,22 | 10,71 |

Os tempos dependem da máquina e da carga do sistema. A validação em uma GPU física e em aparelhos móveis continua pendente.
