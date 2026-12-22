# Checkpoint v0.7.0 — expansão e gráficos (22/12/2026)

## Auditoria da base v0.6.0
- Havia seis pistas, duas copas, animais com animações procedurais, atalhos, cinco itens e fantasmas.
- O cenário já era agrupado por setor de 30 m e compartilhava geometrias e cores. Não havia mapa de texturas de superfície compartilhado, céu temático por circuito, pré-compilação de materiais ou resolução adaptativa.
- O registro das copas estava acoplado aos índices 0–2 e 3–5; a expansão preserva essas chaves e IDs.

## Entrega
- Copa Brasa: três traçados, rotas bifurcadas, eventos específicos (foles, vagonetes e saltos), HUD, decoração e sinalização. Os eventos usam o mesmo tempo da simulação para IA e visual.
- Jurema acrescentada mantendo os IDs das seis feras anteriores.
- Atualização aditiva ao perfil versão 1, com nove posições de recorde e chave independente da copa Brasa.
- Materiais de piso e objetos partilham duas texturas de detalhe de 64×64 com mipmaps e anisotropia; geometria baked e descarte por setor conservados; descarte de materiais das placas sem liberar texturas globais.
- Paleta de céu/neblina/água por pista, brasas/confete com um lote de pontos, efeitos e iluminação baked; redução adaptativa de escala (0,63–1,0) e decoração distante; pré-compilação de materiais WebGL antes da primeira renderização.
- O fallback CPU ignora os mapas de detalhe mantendo a cor baked e usa a paleta da pista.

## Testes
- Suite v0.6.0 preservada, com adaptação do número de pistas e IDs válidos.
- 21 corridas novas com sete feras em três pistas; 168 chegadas, classificação sem duplicatas, retomada da copa, premiação e desbloqueio da montaria; teste de sucesso/falha dos eventos, texturas e histerese de resolução.
- Smoke CPU automatizado: 8 quadros, trocas de pistas repetidas, Jurema e projeção da geometria com canvas simulado.
- Ainda não medido em uma GPU real: tempo de quadro p95, draw calls e uso de memória na GTX 1050/Android. Chromium local sem binário executável: o smoke WebGL e a inspeção visual no navegador permanecem pendentes.

## Próximos checkpoints
Copa Vendaval (Observatório Azul, Escada da Lua e Coroa de Ventania), pistas espelhadas, Trovão/Biruta, cosméticos, escola completa, tela dividida e validação de desempenho nos dispositivos do GDD. As três pistas novas ainda precisam de teste humano para calibrar vantagens, telegráficos e dificuldade.

## Verificação publicada
O GitHub Pages concluiu a publicação inicial. No navegador remoto, a estrebaria mostrou sete animais, o seletor exibiu a Copa Brasa com as três pistas e o bloqueio de campanha correto. Serra dos Fornos abriu em corrida livre, exibiu a largada com oito competidores e a aceleração respondeu (67 km/h no teste). Sem erros de console originados do jogo durante esse percurso curto. A contagem antiga da capa foi detectada no smoke e corrigida para 3 copas e 9 pistas. A inspeção visual foi limitada à largada e início da Serra; não confirma os efeitos WebGL em GPU dedicada.
