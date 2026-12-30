// O botão inicial mantém a captura mesmo ao deslizar para a outra seta.
export function bindTouch(buttons, running, setKey){
 const active=new Map()
 const arrows=Array.from(buttons).filter(b=>['left','right'].includes(b.dataset.key))
 function sync(){
  let direction
  for(const entry of active.values())if(entry.arrow)direction=entry.target
  for(const b of buttons){
   const down=arrows.includes(b)?direction===b:Array.from(active.values()).some(p=>p.target===b)
   b.classList.toggle('held',down)
   setKey(b.dataset.key,down)
  }
 }
 for(const b of buttons){
  b.onpointerdown=e=>{
   e.preventDefault()
   if(!running())return
   b.setPointerCapture(e.pointerId)
   active.set(e.pointerId,{origin:b,target:b,arrow:arrows.includes(b)})
   sync()
  }
  b.onpointermove=e=>{
   const p=active.get(e.pointerId)
   if(!p?.arrow||p.origin!==b)return
   const target=arrows.find(a=>{
    const r=a.getBoundingClientRect()
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-18&&e.clientY<=r.bottom+18
   })
   if(target&&target!==p.target){p.target=target;sync()}
  }
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
   if(active.get(e.pointerId)?.origin!==b)return
   active.delete(e.pointerId)
   sync()
  }
 }
 return ()=>{active.clear();sync()}
}
