// Ilustrações em SVG para o painel e a banca de itens.
const skins=['#d89044','#e5712d','#a07c62','#5dd69d','#eb6935','#d98747','#72d96a']
const ears=[
 '<circle cx="22" cy="37" r="11"/><circle cx="22" cy="37" r="5" fill="#7b4229" stroke="none"/>',
 '<path d="M33 37Q11 41 11 11Q32 10 33 37Z"/><path fill="#ffb38c" stroke="none" d="M26 31Q17 28 17 17Q24 18 26 31"/>',
 '<path fill="#62433e" d="M31 43Q7 36 17 18Q34 21 31 43"/>',
 '<path fill="none" stroke="#217b6d" stroke-width="8" d="M30 38L25 15"/><circle fill="#ffc935" cx="25" cy="15" r="9"/>',
 '<path fill="#5b2a2b" d="M15 44L12 7 40 26Z"/><path fill="#ffb850" stroke="none" d="M18 34L18 17 33 30Z"/>',
 '<path d="M34 36Q5 37 10 4Q34 6 34 36Z"/><path fill="#f59285" stroke="none" d="M29 31Q16 27 15 11Q26 14 29 31"/>'
]
const tufts=[
 '<path fill="#ffca44" d="M33 30L31 17 43 20 48 10 55 20 67 16 62 30"/>',
 '<path fill="#ffdf63" d="M35 29L43 16 47 31 56 12 63 29 54 38 47 32Z"/>',
 '<path fill="#584239" d="M20 42Q24 12 50 11Q77 12 81 42L60 33 50 39 39 33Z"/><path fill="#ffbc32" d="M43 24L50 16 57 24 50 31Z"/>',
 '<path stroke="#238479" fill="none" d="M42 35Q58 23 59 36Q55 44 50 37"/>',
 '<path fill="#ffba20" d="M31 34L39 13 46 21 57 5 59 23 71 19 66 36 51 42Z"/>',
 '<path fill="#fff2ce" d="M42 33Q50 19 58 33L50 44Z"/>'
]
export function portrait(id){
 if(id===7)return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#27334b" stroke-width="4" stroke-linejoin="round"><path d="M25 74 Q23 52 40 40 L43 23 Q54 8 72 22 Q86 33 75 48 L60 62 76 92 28 91Z" fill="#b9ace8"/><path d="M70 37 L96 48 69 54Z" fill="#ffba42"/><circle cx="64" cy="33" r="6" fill="#27334b"/><path d="M45 23L35 8 51 16 58 3 65 19" fill="#f8cf69"/><path d="M25 75L8 60 18 86" fill="#79c7ea"/></g></svg>'
 if(id===8)return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#213c55" stroke-width="4" stroke-linejoin="round"><path d="M15 45 Q15 18 35 24 Q50 14 64 24 Q85 17 85 45 L78 82 Q50 98 22 82Z" fill="#7294aa"/><path d="M26 33L32 4 44 31M56 31L69 4 76 36" fill="#d5f4ff"/><ellipse cx="50" cy="73" rx="20" ry="16" fill="#466b83"/><circle cx="30" cy="50" r="6" fill="#213c55"/><circle cx="70" cy="50" r="6" fill="#213c55"/><path d="M43 76h14" stroke="#c3e4ee"/></g></svg>'

 if(id===6)return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#183343" stroke-width="4"><ellipse cx="50" cy="64" rx="39" ry="29" fill="#67ca6a"/><circle cx="24" cy="32" r="17" fill="#9cf17f"/><circle cx="76" cy="32" r="17" fill="#9cf17f"/><circle cx="25" cy="33" r="8" fill="#19243e"/><circle cx="75" cy="33" r="8" fill="#19243e"/><path d="M24 63 Q50 84 76 63" fill="none"/><path d="M43 20L52 8 59 20 51 34Z" fill="#fada55"/></g></svg>'
 const ear=ears[id],long=id===5
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#152341" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" fill="'+skins[id]+'">'+
 '<g class="headArt">'+ear+'<g transform="translate(100 0) scale(-1 1)">'+ear+'</g>'+
 '<path d="M14 65Q10 26 50 25Q90 26 86 65Q94 93 50 95Q6 93 14 65Z"/>'+tufts[id]+
 '<ellipse fill="#ffe5b4" stroke="none" cx="50" cy="74" rx="'+(long?24:29)+'" ry="19"/>'+
 '<g class="roundEyes" fill="#19243e"><ellipse cx="30" cy="53" rx="4" ry="7"/><ellipse cx="70" cy="53" rx="4" ry="7"/><g stroke="none" fill="white"><circle cx="29" cy="49" r="2.3"/><circle cx="69" cy="49" r="2.3"/></g></g>'+
 '<path class="happyEyes" fill="none" d="M24 56Q31 44 37 56M63 56Q70 44 77 56"/>'+
 '<path stroke="#f47f68" d="M21 65l7 1m44 0 7-1"/><path fill="#17223b" d="M41 61Q50 57 59 61Q58 69 50 69Q42 68 41 61Z"/>'+
 '<path class="smile" fill="#f16b6a" d="M39 76Q50 81 61 76Q50 96 39 76Z"/><path class="ouch" d="M42 84Q50 73 58 84" fill="none"/></g></g></svg>'
}
export const pricesStart=[0,10,12,8,6,8]
export const hints=[
 'Comece sem item e colete os círculos na pista.',
 'Toque para lançar. Segure e solte para deixar a fruta atrás.',
 'Bloqueie um impacto nos próximos cinco segundos.',
 'Recupere até 40 pontos de fôlego para usar o turbo.',
 'Deixe uma mola que lança o primeiro rival que passar.',
 'Empurre os rivais que estão até oito metros à frente.'
]
const art=[
 '<circle cx="24" cy="24" r="19" fill="#163551"/><path stroke="white" fill="none" d="M17 18C17 8 34 9 32 18C31 23 24 22 24 28M24 34v1"/>',
 '<path d="M24 16Q5 6 6 27Q9 47 23 41Q38 47 42 26Q44 8 24 16" fill="#ff384d"/><path d="M23 14Q24 1 39 4Q38 16 23 14Z" fill="#9bfa4d"/><path d="M14 25Q14 21 18 21" stroke="white"/>',
 '<path fill="#ffb442" d="M24 3L43 12Q42 35 24 44Q5 35 5 12Z"/><path fill="#17bfd1" d="M24 9L36 16Q36 29 24 37Q12 29 12 16Z"/><path stroke="white" fill="none" d="M17 22L22 27 31 17"/>',
 '<path fill="#ffac1c" d="M24 3Q7 21 8 29A16 15 0 0 0 40 29Q41 21 24 3Z"/><path fill="#fff271" stroke="none" d="M24 16L15 31 24 28 21 39 34 22 25 25Z"/>',
 '<path d="M10 42L37 34 10 26 37 18 10 11" stroke-width="9" fill="none"/><path d="M10 42L37 34 10 26 37 18 10 11" stroke-width="4" stroke="#7df575" fill="none"/><path d="M21 13Q24 2 39 5Q33 17 21 13Z" fill="#98f239"/>',
 '<path fill="#65eaff" d="M5 34Q5 11 43 5Q42 21 34 24L25 23 30 29Q23 38 5 34Z"/><path stroke="white" d="M7 37L33 15M24 40L36 36"/>'
]
export function badge(id){
 return '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#0f2142" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+art[id]+'</g></svg>'
}
export function payForStart(data,id,save){
 const cost=pricesStart[id]
 if(!Number.isInteger(id)||cost===undefined||cost>data.coins)return false
 if(!cost)return true
 const coins=data.coins-cost
 try{save(JSON.stringify({...data,version:1,coins}))}catch{return false}
 data.coins=coins
 return true
}
