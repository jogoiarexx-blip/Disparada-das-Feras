# CP09 — v0.8.0 · Vendaval e gráficos

## Escopo
- 12 pistas originais (4 copas), incluindo Observatório Azul, Escada da Lua e Coroa de Ventania. Totais e IDs existentes preservados.
- Eventos físicos e visuais por relógio canônico: correntes de vento com zona protegida alternada, plataformas que exigem alinhamento e salto, e sequência de toldo/balsa/fole. Erros reduzem velocidade; erros de plataforma/balsa/toldo têm recuperação curta. Rotas seguras disponíveis para todas as nove feras.
- Biruta e Trovão usam silhuetas e retratos próprios, novos parâmetros e animações existentes adaptadas. A escola completa ainda não existe; Biruta é liberada por salto perfeito no treino atual, com compra alternativa coerente com a estrebaria.
- Progressão Vendaval, preservação de perfil versão 1, 12 recordes normais. Vencer todas as quatro copas libera o modo espelhado de corrida livre e contra-relógio, com 12 recordes de prova e chaves de fantasma independentes. Reflexão do mundo sem duplicar dados de física; câmera, minimapa, comandos e avisos de direção se adaptam.
- Água: material Lambert com shader que modula ondas de cor e espuma, neblina padrão, sem textura externa nem passagem de tela. Céu noturno com estrelas/lua procedural; partículas de vento num lote de pontos. Sombra de contato radial compartilhada, sem mapa de sombra dinâmico.
- Cada lote de 30 m foi particionado em núcleo e detalhe sem duplicar triângulos. A parte de detalhes usa distância de 60–100 m segundo o orçamento adaptativo; a silhueta do cenário continua visível à distância. Geometrias e materiais preservados por setor; três texturas reutilizadas de 64×64 (duas superfícies, uma sombra). As placas têm correção de reflexão para manter texto legível.
- Arcos específicos da Vendaval; detalhes adicionais de mochila, fivelas, sela e arreio. Sem substituir a direção visual low-poly.

## Testes
- 27 provas novas com as nove montarias em Vendaval (216 chegadas registradas), classificações únicas, progresso, retomada da copa e todas as doze pistas com contra-relógio.
- Testes de zona protegida, falha de salto, sequência da Coroa, desbloqueio real da quarta copa, recordes independentes, chaves de fantasmas e conversão de direção espelhada.
- Teste unitário da injeção do shader da água e dos mapas compartilhados.
- Smoke CPU de 14 quadros, novas feras, trocas entre pistas e reflexão (incluindo mudança de modo na mesma pista); estados LOD verificados.
- O WebGL em GPU dedicada, p95 e consumo de memória em GTX 1050/Android seguem sem medições de hardware. O smoke de navegador deve conferir seleção, corrida e efeitos observáveis; não equivale a percorrer todas as rotas manualmente.

## Pendente do GDD
Campanha com vinhetas e final animado, escola completa, personalização cosmética, duelo local em tela dividida, remapeamento, assistência, acessibilidade e testes em dispositivos reais. As feras são procedurais; modelos GLB e KTX2 são uma etapa futura.
