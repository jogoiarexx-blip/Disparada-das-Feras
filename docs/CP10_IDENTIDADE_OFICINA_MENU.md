# CP10 — v0.9.0 · Identidade das pistas, animação, oficina e menu

## Entregas
- Menu principal com capa original e dez entradas: Jogar, Campeonato, Corrida livre, Contra-relógio, Estrebaria, Personalizar, Treinamento, Recordes, Opções e Como jogar. Atalhos de corrida selecionam a fera já disponível e abrem a escolha de pista; o botão Jogar conserva a escolha da montaria. Menu adaptado a retrato e paisagem.
- Mapa de identidade das 12 pistas em identity.mjs: quatro marcos por circuito (48 no total), acabamento e cores de pista, estrutura da largada e atmosfera. Exemplos: mercado com cobertura, jardins suspensos, guindastes portuários, aquedutos, raízes, mirantes de cascata, fornalhas, galerias de cristal, alegorias, portais de astros, terraços e salões da coroa. Layout/colisões/atalhos preservados.
- Uma coleção de 24 cosméticos, oito cores por categoria (lenço, sela, rastro), preço 60/120/180 fichas, prévia de itens bloqueados, seleção independente por montaria. Original grátis. Compra e equipamento gravados juntos antes de debitar; nenhuma alteração nos atributos, física, recordes, saves de copas ou fantasmas. A coleção é compartilhada entre as feras.
- Nove ciclos de passada, proporções e fases por espécie, orelhas móveis de Pingo e leque de Biruta, preparação, inclinação, salto, pouso, reação ao impacto e breve pose no resultado.
- Clima por pista: pólen, pétalas, maresia, chuva, bruma, spray, brasas, poeira, confete, vento e estrelas; um shader de partículas reutilizado com tipos de movimento e cor. Chuva simplificada no fallback CPU; a GPU ainda precisa ser testada fisicamente.
- Perfis econôm./auto/alto (resolução, distância LOD, quantidade de partículas, anisotropia), redução de efeitos, câmera, som e aceleração automática. Persistência local; os avisos de segurança de pista continuam sempre ativos.
- Rivais distantes em silhueta low-poly com uma malha fundida, detalhes do percurso agrupados em setores, partículas de turbo/impacto instanciadas na GPU (fallback CPU anterior), marcador agrupado, materiais e texturas existentes compartilhados. Alteração de cor por atributo de vértice, sem multiplicar materiais/variantes. Pré-compilação shader uma vez ao iniciar o renderizador.

## Verificação
- npm test: suites CP01–CP09 preservadas; compras atômicas, migração, corrupção de cosmético, 24 itens, paletas/clima e poses das nove feras.
- Smoke CPU: 22 quadros, todas as 12 pistas, quatro trocas espelhadas/normais, cosméticos, LOD distante, perfil econômico, redução de efeitos.
- Metas de FPS/p95, RAM e draw calls do GDD não são números medidos nesta etapa: o ambiente atual usa fallback CPU. Sem alegar ganho numérico de FPS.
- Não implementa multiplayer, escola completa, modelos GLB nem compressão KTX2. As texturas procedurais continuam pequenas e compartilhadas; a capa continua WebP.
