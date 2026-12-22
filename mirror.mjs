// A física permanece nas coordenadas canônicas. A apresentação reflete o mundo,
// e o comando do jogador é convertido na fronteira da simulação.
export const mirrorSteer=(steer,mirrored)=>mirrored?-steer:steer
export const mirrorMini=([x,y],mirrored)=>[mirrored?330-x:x,y]
export function mirrorText(s,mirrored){
 if(!mirrored)return s
 const swaps={'direita':'esquerda','esquerda':'direita','Direita':'Esquerda','Esquerda':'Direita','←':'→','→':'←'}
 return s.replace(/direita|esquerda|Direita|Esquerda|←|→/g,m=>swaps[m])
}
