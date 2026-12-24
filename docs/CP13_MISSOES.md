# CP13 · Missões e pilotos · v0.12.0

## Como ganhar as 36 estrelas

Abra **Missões** no menu principal, escolha a copa e pressione **Correr** no cartão da pista. O atalho inicia uma corrida livre com a montaria selecionada e sem comprar item de largada. Também é possível cumprir as metas durante as provas das copas.

Cada objetivo precisa ser alcançado em uma única prova de três voltas. É possível ganhar as três estrelas de uma pista em corridas diferentes. Confira os contadores na pausa. Ao cruzar a linha de chegada, cada estrela inédita rende 10 fichas, já incluídas no total do resultado. Há 360 fichas de bônus no conjunto das 12 pistas.

- Pistas normais e espelhadas compartilham as estrelas e mantêm recordes separados.
- Treino, contra-relógio, duelo e provas abandonadas não pagam estrelas.
- As faixas de turbo no chão e os turbos de fôlego têm contadores distintos. Para completar uma derrapagem, faça a curva até as faíscas ficarem azuis e solte o comando. A indicação de texto continua disponível com efeitos reduzidos.
- Perfis antigos começam sem estrelas, com Lina selecionada. Saldo, compras, maestria, copas e tempos anteriores são preservados.

## Pilotos

Todos os quatro pilotos estão disponíveis desde o início. A escolha vale para as nove montarias e é independente de coroa, sela, lenço e rastro. No duelo, J1 e J2 podem escolher separadamente sem substituir a preferência do perfil.

| Piloto | Detalhe visual |
| --- | --- |
| Lina | Bolsa de entregas e trança |
| Dito | Óculos de aviador e asas |
| Nara | Capa de folhas e flores |
| Zeca | Mochila com catavento animado |

As prévias mostram uma versão suave dos gestos de vitória. O piloto não altera a física nem os atributos da fera. Vozes próprias seguem pendentes.

## Cenários e renderização

Os detalhes regionais de vegetação, fachadas, arquibancadas e sinalização entram nas malhas estáticas dos setores da pista. Os modelos de piloto são compartilhados entre as montarias. O catavento tem uma malha móvel separada. A derrapagem e o turbo reutilizam o material do cenário e exibem um efeito por câmera. A opção de efeitos reduzidos desliga essas faíscas e esteiras.

A sombra de contato no WebGL usa dois triângulos e a textura compartilhada. Na renderização por CPU, um gradiente com teste de profundidade evita a mancha opaca sob a montaria. O pré-aquecimento dos shaders ocorre na primeira renderização WebGL.

## Verificação

Rode `npm test` para executar as corridas de regressão, as regras de progresso, os testes de perfil, o duelo e as prévias em CPU. O teste de missões simula os resultados das 12 pistas e exercita os comandos de derrapagem, faixa e turbo em uma corrida. O teste visual de CPU percorre quatro pilotos em nove montarias e alterna os efeitos na segunda câmera.

Use `node bench-duel.mjs` para medir o tempo de desenho por CPU em três trechos da Feira. Essa medição não inclui o navegador ou uma GPU física.
