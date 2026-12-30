import assert from 'node:assert/strict'
import {bindTouch} from './touch.mjs'
const keys={}
const buttons=['left','right','gas','jump'].map((key,i)=>({
 dataset:{key},classList:{toggle(){}},setPointerCapture(){},
 getBoundingClientRect:()=>({left:i*70,right:i*70+60,top:0,bottom:60})
}))
const [left,right,gas,jump]=buttons
let playing=true
const clear=bindTouch(buttons,()=>playing,(k,v)=>keys[k]=v)
const finger=(pointerId,clientX)=>({pointerId,clientX,clientY:30,preventDefault(){}})
gas.onpointerdown(finger(1))
left.onpointerdown(finger(2))
left.onpointermove(finger(2,65))
assert(keys.gas&&keys.left&&!keys.right)
left.onpointermove(finger(2,90))
jump.onpointerdown(finger(3))
assert(keys.gas&&keys.right&&!keys.left&&keys.jump)
left.onlostpointercapture(finger(2))
assert(!keys.right&&keys.jump&&keys.gas)
left.onpointerdown(finger(4))
right.onpointerdown(finger(5))
assert(keys.right&&!keys.left)
right.onpointercancel(finger(5))
assert(keys.left&&!keys.right)
clear()
playing=false
gas.onpointerdown(finger(6))
assert(!Object.values(keys).some(Boolean))
console.log('CP18 • Deslize, três dedos, inversão, perda de captura e pausa OK.')
