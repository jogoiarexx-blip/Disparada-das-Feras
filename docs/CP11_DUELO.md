# CP11 · v0.10.0

O duelo no sofá usa tela dividida vertical no computador. O jogador escolhe duas feras do perfil, uma das 12 pistas normais e de zero a seis bots. Pode repetir a mesma montaria. Os participantes largam lado a lado. Os dois pilotos seguem as mesmas regras de velocidade, curva, derrapagem, fôlego, impacto e salto. O segundo piloto usa comandos independentes e não é controlado pela IA.

Cada metade exibe posição, volta, velocidade, energia, item e avisos. O relógio e o minimapa são comuns. O primeiro a terminar aguarda o segundo. O resultado distingue o vencedor do duelo da classificação geral com bots. Revanche e troca de pista ou feras estão disponíveis. O duelo não altera o saldo e os recordes individuais. A orientação dos comandos está no README.

Em WebGL o jogo usa duas passagens com scissor e viewport no mesmo contexto, geometria, materiais, texturas e modelos compartilhados. O renderizador CPU usa duas regiões do mesmo canvas. Os dois modos têm um único relógio de simulação. Cada câmera faz descarte de setores e reduz detalhes de rivais distantes. Os marcos de terreno, reforços de cais, vegetação do mangue, ornamentos e arreios entram nos lotes existentes. Pingo, Faísca, Mandacaru, Aruá e Braseiro usam geometria mais densa no focinho, cabeça e corpo próximos dos pilotos. Cada espécie tem detalhes específicos nas costas. O início recebe uma abertura de câmera, a chegada mostra a fera de frente e os resultados apresentam um pódio com retratos.

Execute `npm test` para reproduzir as verificações de corrida, duelos, reconexão simulada, salvamento e projeção CPU. Os ensaios com controles simulados não medem latência nem limitações de teclas simultâneas de um teclado físico. Sem benchmark de GPU dedicada. O duelo foi pensado para teclado e controles e não inclui dois conjuntos de comandos de toque.

## Ensaio do renderizador por CPU

Execute `node bench-duel.mjs`. São 20 desenhos por ponto de prova com os dois pilotos e seis bots na Feira, descartando os cinco primeiros e extraindo a mediana dos 15 restantes. No executor local, antes e depois do ajuste de detalhe em tela dividida, a mediana na largada passou de 26,1 para 17,6 ms, aos 100 m de 22,8 para 15,2 ms e aos 490 m de 19,5 para 13,4 ms. O ensaio usa canvas simulado, sem a cópia final para o navegador, sem áudio e sem física. Não representa o FPS do jogo completo.

A versão revisada reserva o centro do HUD para o cronômetro. A projeção por CPU usa até 310 mil pixels no duelo e geometria simplificada para os bots. Com WebGL, a qualidade automática reage após oito quadros lentos seguidos.
