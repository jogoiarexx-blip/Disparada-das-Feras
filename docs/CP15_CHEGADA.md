# CP15 · Pisos, passadas e chegada · v0.14.0

## O que experimentar

- Na Feira, compare a terra com o tablado da ponte. No Porto, procure as emendas da madeira. Na Vila, observe o piso de pedra e o reflexo das poças em WebGL. No Observatório, no Carnaval e na Coroa, procure os desenhos de mosaico.
- Em **Opções**, ajuste o volume e toque no botão de **Testar passada**. Cada toque reproduz o piso indicado e prepara o próximo. A legenda informa o último som tocado. Selecione outra fera na estrebaria para mudar o timbre.
- Ao pousar ou bater, observe o efeito no chão. O piso define a cor do pouso. As pistas molhadas exibem respingos. O modo de efeitos reduzidos desliga o efeito de contato e abre o resultado diretamente.
- No fim da corrida, a câmera mostra o piloto e a montaria por 2,6 segundos. Use **Resultados**, Enter, Espaço ou Esc para pular. Em **Rever chegada**, a animação é reproduzida com o resultado registrado. É uma cena comemorativa, sem reconstrução dos últimos metros da disputa.

## Regras de chegada

O primeiro colocado vê a vantagem sobre o segundo. Os demais veem a distância em tempo até o líder. No duelo, a cena destaca quem venceu entre os dois jogadores, mesmo se um rival controlado pelo jogo tiver chegado antes. No contra-relógio, o destaque é a melhor volta limpa da tentativa. O treino mantém o retorno imediato.

A cena usa uma cópia dos dados visuais do corredor. A classificação, as fichas, as estrelas e o XP são processados antes da exibição. Pular ou rever a cena não executa a simulação nem grava o perfil novamente.

## Renderização e áudio

Os quatro padrões ocupam os canais RGBA de uma única textura compartilhada de 64 × 64 pixels, 16 KiB no nível principal. A malha do piso informa ao shader qual canal usar. As coordenadas seguem o percurso e as faixas de orientação ficam fora da máscara de poças. Luzes e sombras nas passagens são gravadas nas cores dos vértices durante a construção dos setores. A projeção por CPU usa as cores e marcas geométricas, sem o shader de textura fina ou reflexos.

O áudio é sintetizado localmente. Cada uma das nove feras tem uma cadência própria. Quatro materiais resultam em 36 combinações de passada, com sons de pouso separados. As amostras são criadas no primeiro uso e reutilizadas. O duelo distribui os sons entre os canais esquerdo e direito. A emissão de partículas reutiliza os vetores do conjunto existente.

## Testes

Execute `npm test`. O teste de interface com DOM simulado e desenho por CPU inicia uma prova pelo passeio, percorre três voltas, pula a cena, revê a chegada três vezes e inicia outra prova. Ele verifica que o perfil foi gravado uma vez. Outros testes cobrem os 36 sons, a reutilização de buffers, os contatos dos dois jogadores, a vitória de J2, o controle de efeitos e as 12 pistas.

### Comparação em tela dividida por CPU

Mediana de três execuções de `node bench-cp14.mjs` em cada versão. Cada execução descarta dez quadros de aquecimento e mede quarenta por trecho. A janela simulada tem 1363 × 936 pixels, com duas vistas e seis rivais. Valores em milissegundos de desenho por quadro.

| Local | CP14 p50 | CP15 p50 | CP14 p95 | CP15 p95 |
| --- | ---: | ---: | ---: | ---: |
| Feira, largada | 10,40 | 10,15 | 11,48 | 10,50 |
| Feira, 178 m | 8,73 | 8,72 | 9,05 | 9,07 |
| Vila, 151 m | 8,13 | 8,17 | 9,72 | 8,64 |
| Mina, 207 m | 8,50 | 8,56 | 9,03 | 9,28 |
| Coroa, 490 m | 6,76 | 6,72 | 7,19 | 7,10 |
| Feira, após trocas | 9,89 | 9,86 | 10,24 | 10,32 |

As medianas variaram até 0,25 ms neste ambiente. A medição exclui o navegador, o áudio e a simulação física. O desempenho em GPU dedicada e em celulares ainda precisa ser medido.
