# Disparada das Feras — A Copa dos Ventos

**CP02 · Feira dos Cataventos**  
Corrida arcade em 3D para navegador. Dispute três voltas contra sete rivais ou treine o salto dos toldos numa seção curta da pista.

![Lina e Pingo na Feira dos Cataventos](capa.webp)

## Jogar

Escolha **Jogar**, use as setas para trocar a montaria e selecione **Correr** ou **Treinar salto**. Pingo é equilibrada, Faísca acelera e vira rápido, Mandacaru resiste melhor a impactos. Os recordes ficam salvos no navegador. O treino não altera o recorde da corrida.

| Ação | Teclado | Controle |
|---|---|---|
| Acelerar e frear | W e S ou ↑ e ↓ | RT e LT |
| Direção | A e D ou ← e → | Analógico esquerdo |
| Pular | Espaço | A |
| Turbo | Q | B |
| Usar fruta | E | X |
| Derrapar | Shift e direção | RB e direção |
| Pausa | Esc | Menu |

No celular, use a tela na horizontal. A aceleração é automática. Segure a direção em uma curva para derrapar e solte para recuperar fôlego. O treino inclui aceleração automática e câmera lenta na aproximação do salto.

### Atalho

Na faixa laranja à direita, pule quando a barra chegar à área verde para surfar a onda e alcançar os toldos. Um salto antecipado evita o dano, mas leva à rua de baixo. Sem pular, a fruta tira velocidade. A ponte à esquerda é a rota segura. Os três caminhos se reencontram antes da última curva.

Toque no comando da fruta e solte para lançá-la à frente. Segure por pelo menos 0,35 s e solte para deixá-la atrás.

## Executar localmente

Os arquivos publicados na raiz são estáticos e carregam Three.js, fontes e imagem da própria pasta. Em um terminal com Python 3, execute `python -m http.server 8080` e abra [localhost](http://localhost:8080). A página usa módulos JavaScript e requer HTTP ou HTTPS. O renderizador por software é usado se o navegador não puder criar um contexto WebGL.

Os testes da simulação usam Node.js 20 ou superior. Execute `npm test` na raiz. O repositório está preparado para o GitHub Pages com a branch `main` e a pasta `/ (root)`.

## Escopo

Esta versão contém uma pista e três montarias. O [GDD](GDD_Disparada_das_Feras_v1.0.md) também descreve recursos de etapas futuras, como as demais copas e o multiplayer local.

## Bibliotecas e fontes

- [Three.js r160](three-license.txt)
- [Lilita One](lilita-one-license.txt)
- [Nunito](nunito-license.txt)
