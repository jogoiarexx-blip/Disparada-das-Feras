// Cada volta usa 900 metros de progresso. As bifurcações têm distâncias físicas próprias.
export const circuits=[
 {
  id:'feira',name:'Feira dos Cataventos',color:'#ffae39',difficulty:'Fácil',feature:'Toldos',
  tip:'À esquerda fica a ponte. Pela direita, salte no verde para surfar até os toldos.',
  points:[[0,0,0],[0,1,-95],[-44,5,-148],[-122,4,-172],[-171,0,-133],[-162,1,-58],[-212,7,12],[-201,6,85],[-140,6,134],[-66,2,142],[0,0,101]],
  pads:[[64,-3],[166,3],[237,-3],[325,2.8],[409,-3.4],[496,-3],[585,-2.5],[676,3],[751,-3],[834,2.8]],
  obstacles:[[143,0],[201,3],[265,-3],[375,0],[428,3],[558,4.7,1],[532,-4.8],[653,0],[718,3],[814,-3],[865,0]],
  baskets:[112,290,450,628,785]
 },
 {
  id:'pomar',name:'Pomar Suspenso',color:'#9ee369',difficulty:'Média',feature:'Rampas',
  tip:'Colha frutas pela esquerda ou pegue as três rampas à direita. Salte no verde para ganhar turbo e fôlego.',
  points:[[0,0,0],[8,3,-66],[-43,11,-122],[-114,18,-111],[-167,11,-142],[-222,4,-91],[-193,6,-21],[-224,12,50],[-186,16,121],[-122,8,96],[-52,4,147],[10,0,100],[-10,0,48]],
  pads:[[60,3],[135,-2.8],[216,3.5],[292,-3],[350,0],[441,3.4],[571,-3.4],[686,-2],[763,3],[842,-3]],
  obstacles:[[117,-3],[176,2],[251,0],[313,4],[391,-3.5],[461,-2],[523,-5],[603,-1.6],[704,2],[789,-2],[862,3]],
  baskets:[95,265,414,555,738]
 },
 {
  id:'porto',name:'Porto das Jangadas',color:'#55e2ff',difficulty:'Difícil',feature:'Balsas',
  tip:'Siga pelo cais à esquerda ou alinhe a fera com as faixas verdes nas balsas. Se sair da faixa, salte para evitar a água.',
  points:[[0,0,0],[0,1,-94],[-55,3,-141],[-129,2,-93],[-215,0,-106],[-246,1,-34],[-172,3,18],[-193,1,95],[-121,0,149],[-49,2,138],[-63,5,61],[-5,0,41]],
  pads:[[52,-2],[128,3],[205,0],[265,3.8],[366,-3],[428,2],[556,-2.4],[663,0],[739,-3.4],[827,3.3]],
  obstacles:[[105,2],[161,-2],[239,3],[330,-2],[402,0],[455,-4],[530,-3.6],[588,-1.5],[692,-2],[765,2],[847,0]],
  baskets:[85,225,348,470,803]
 },
 {
  id:'vila',rain:true,name:'Vila das Goteiras',color:'#66efff',difficulty:'Média',feature:'Calhas',
  tip:'Entre na calha azul à direita para ganhar velocidade. Alinhe a saída com a faixa central antes de escorregar.',
  points:[[0,0,0],[-4,2,-78],[-66,6,-129],[-127,8,-86],[-202,3,-120],[-235,0,-52],[-186,5,14],[-203,10,90],[-142,7,132],[-87,2,63],[-20,0,98]],
  pads:[[56,3],[156,-3],[231,0],[305,3],[389,-3],[452,3],[523,-3],[665,0],[758,-3],[849,2]],
  obstacles:[[104,-3],[172,0],[262,3],[345,-2],[432,1],[553,-1.5],[586,5.7,1],[698,-3],[773,0],[821,3]],
  baskets:[86,206,323,435,738]
 },
 {
  id:'mangue',rain:true,name:'Mangue de Vidro',color:'#9deeb6',difficulty:'Difícil',feature:'Raízes',
  tip:'A lama firme fica à esquerda. Pelo atalho da direita, desvie das três raízes ou salte sobre elas.',
  points:[[0,1,0],[11,2,-74],[-35,3,-123],[-104,1,-104],[-163,0,-145],[-215,1,-94],[-173,3,-28],[-222,2,58],[-158,1,126],[-88,2,146],[-79,1,71],[-21,0,57]],
  pads:[[49,-3],[118,0],[197,3],[278,-3],[353,0],[453,3],[566,-3],[688,3],[778,-2],[854,1]],
  obstacles:[[85,3],[164,0],[230,-3],[320,3],[406,-2],[513,2.55,1],[555,5.2,1],[599,2.8,1],[683,-2],[749,0],[831,3]],
  baskets:[107,214,367,526,790]
 },
 {
  id:'queda',rain:true,name:'Cachoeira Invertida',color:'#c6afff',difficulty:'Difícil',feature:'Colunas',
  tip:'Use a faixa violeta à direita e salte no verde para pegar a coluna de vento. Sem impulso, a aterrissagem é na areia.',
  points:[[0,1,0],[-15,8,-98],[-97,19,-147],[-157,12,-91],[-228,2,-53],[-196,8,9],[-222,12,83],[-155,21,131],[-92,10,86],[-14,4,130],[22,0,71]],
  pads:[[62,-3],[136,2],[245,-3],[297,3],[390,-2],[442,3],[538,-3],[658,3],[718,-3],[806,2]],
  obstacles:[[97,1],[180,-3],[271,0],[353,3],[415,0],[590,-2],[674,0],[771,3],[832,-2],[867,1]],
  baskets:[120,238,320,460,745]
 },
 {
  id:'fornos',cup:'brasa',name:'Serra dos Fornos',color:'#ff9b50',difficulty:'Difícil',feature:'Foles',
  tip:'A rota segura contorna os fornos. À direita, observe os três foles: amarelo anuncia a rajada, vermelho exige salto.',
  points:[[0,0,0],[5,3,-96],[-55,14,-166],[-151,18,-155],[-214,7,-103],[-184,2,-35],[-236,6,31],[-194,19,106],[-125,23,143],[-48,9,104],[19,2,58]],
  pads:[[55,-3],[136,3],[245,-3],[325,2.8],[422,-3],[680,3],[762,-3],[849,2.8]],
  obstacles:[[102,2],[201,-3],[290,0],[372,3],[455,-3],[675,-2],[733,3],[813,-3],[869,0]],
  baskets:[90,228,369,460,745]
 },
 {
  id:'mina',cup:'brasa',name:'Mina do Sol',color:'#ffcf62',difficulty:'Difícil',feature:'Vagonetes',
  tip:'A galeria externa é segura. Pela direita, desvie dos vagonetes móveis nos trilhos ou salte sobre eles.',
  points:[[0,0,0],[0,-3,-72],[-74,-8,-98],[-125,-10,-170],[-204,-7,-128],[-233,-4,-60],[-175,1,7],[-216,5,72],[-156,7,120],[-96,3,93],[-13,1,136],[31,0,57]],
  pads:[[49,3],[147,-3],[232,3],[318,-3],[393,2],[453,-3],[685,-3],[760,3],[842,-3]],
  obstacles:[[100,0],[178,3],[267,-3],[356,2],[435,0],[674,3],[713,-3],[796,0],[859,2]],
  baskets:[81,211,338,459,770]
 },
 {
  id:'carnaval',cup:'brasa',name:'Carnaval das Cinzas',color:'#ff79cb',difficulty:'Difícil',feature:'Alegorias',
  tip:'Corra pela avenida externa ou salte no ritmo das três alegorias flutuantes. Um salto perdido custa velocidade.',
  points:[[0,0,0],[-5,2,-101],[-72,6,-151],[-133,3,-107],[-202,2,-158],[-247,5,-79],[-190,7,-8],[-234,12,68],[-166,10,141],[-95,5,106],[-32,0,152],[35,2,80]],
  pads:[[56,3],[138,-3],[224,0],[306,3],[390,-3],[454,2],[685,-3],[745,3],[826,-3]],
  obstacles:[[106,3],[176,0],[287,-3],[358,3],[430,-2],[678,-3],[725,3],[798,0],[867,-3]],
  baskets:[93,238,365,462,768]
 },
 {
  id:'observatorio',cup:'vendaval',name:'Observatório Azul',color:'#70eaff',difficulty:'Lenda',feature:'Ventos',
  tip:'O caminho alto atravessa três correntes de ar. Siga os anéis verdes e as bandeiras para escolher o lado protegido.',
  points:[[0,3,0],[9,8,-85],[-59,18,-137],[-127,28,-111],[-184,28,-157],[-232,16,-85],[-195,12,-10],[-239,23,63],[-163,32,138],[-86,19,113],[-20,9,142],[32,4,62]],
  pads:[[53,-3],[145,3],[227,0],[313,-3],[398,3],[454,-2],[687,3],[755,-3],[831,3]],
  obstacles:[[98,3],[184,0],[288,-3],[352,3],[426,-2],[675,3],[729,-3],[799,0],[868,-3]],
  baskets:[91,220,371,455,764]
 },
 {
  id:'lua',cup:'vendaval',name:'Escada da Lua',color:'#b8a5ff',difficulty:'Lenda',feature:'Plataformas',
  tip:'A escadaria principal é segura. No caminho elevado, salte nas três fendas iluminadas para encadear plataformas.',
  points:[[0,0,0],[0,5,-73],[-55,17,-128],[-124,30,-99],[-174,41,-143],[-232,32,-80],[-197,17,-3],[-241,12,58],[-179,25,126],[-104,30,101],[-33,15,144],[24,2,70]],
  pads:[[48,3],[137,-3],[218,0],[311,3],[398,-3],[455,2],[687,-3],[754,3],[837,-3]],
  obstacles:[[100,0],[178,3],[288,-3],[354,2],[432,0],[676,3],[727,-3],[797,0],[863,2]],
  baskets:[83,214,365,460,773]
 },
 {
  id:'coroa',cup:'vendaval',name:'Coroa de Ventania',color:'#ffe275',difficulty:'Lenda',feature:'Desafios',
  tip:'A reta da coroa reúne três provas: salte nos toldos, alinhe na balsa e cruze o fole antes da rajada.',
  points:[[0,0,0],[3,5,-95],[-74,16,-155],[-149,11,-108],[-221,23,-134],[-252,31,-63],[-184,20,2],[-230,28,74],[-164,38,148],[-93,23,94],[-18,11,138],[38,3,52]],
  pads:[[54,-3],[141,3],[223,0],[312,-3],[395,3],[456,-3],[684,3],[754,-3],[840,3]],
  obstacles:[[103,3],[175,0],[287,-3],[359,3],[430,-2],[677,-3],[730,3],[802,0],[869,-3]],
  baskets:[87,219,375,457,772]
 }
]
export const crossings=[490,540,590]
export const targets=[3.5,2.65,4.95]
export const tolerance=1.45
