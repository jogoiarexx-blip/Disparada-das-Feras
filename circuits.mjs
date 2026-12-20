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
 }
]
export const crossings=[490,540,590]
export const targets=[3.5,2.65,4.95]
export const tolerance=1.45
