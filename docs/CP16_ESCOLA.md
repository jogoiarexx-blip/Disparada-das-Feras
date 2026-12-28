# CP16 · Escola de montaria e corrida livre

Entre em **Escola de montaria** e escolha uma aula em qualquer ordem. A aceleração é automática. Na defesa e nos saltos, a direção é guiada. Cada tentativa começa no trecho do exercício e permite repetir, trocar de aula ou voltar ao menu.

| Aula | Teclado | Controle | Tela de toque |
| --- | --- | --- | --- |
| Curva perfeita | Shift + ← | RB + ← | Segure ← |
| Salto sobre a caixa | Espaço | A | ↑ |
| Defesa com casca | E | X | Toque na casca |
| Onda de vento | Espaço | A | ↑ |

Na curva, solte ao ver a barra verde para recuperar 15 de fôlego. No Pomar, salte a caixa. Na defesa, use a casca antes de bater. Na onda, espere o anel fechar. Na primeira aproximação, a ação para a cerca de 0,20 s do estouro e o salto libera o relógio. Na segunda tentativa a ação continua. Da terceira em diante, um fantasma segue pela ponte sem colidir. As tentativas recomeçam ao recarregar o jogo.

A escola reutiliza duas pistas, a fruta, o escudo, a montagem do fantasma e os controles do jogo. Os exercícios não geram fichas, XP, missões ou recordes. O perfil guarda as quatro conclusões e libera Biruta. A compra, o treino rápido na estrebaria e os desbloqueios de perfis antigos continuam válidos.

## Corrida livre

Em **Opções**, configure voltas e itens. A escolha vale também para o botão **Correr** do passeio. Com os itens desligados, a banca fica bloqueada e todos correm sem cestos. As faixas de turbo e os atalhos continuam ativos.

As corridas personalizadas dão fichas e XP. Para manter comparáveis os tempos e objetivos, só corridas de três voltas com itens entram nos recordes e nas missões. Abrir uma prova por **Missões** já aplica essas regras, preservando as preferências. Copas, duelos e contra-relógios mantêm sua duração original.

## Verificação

Execute `npm test`. O teste do CP16 percorre 90 tentativas com nove feras e dez configurações de prova com oito participantes. O teste de interface usa um relógio controlado e renderização por CPU, conclui a escola, repete uma aula após falha, verifica o congelamento e salva uma corrida curta sem sobrescrever o recorde. A simulação de entradas não mede o desempenho de celulares, controles físicos ou GPUs.
