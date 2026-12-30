import {profile} from './cup.mjs'

const sorted=value=>Array.isArray(value)?value.map(sorted):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,sorted(value[k])])):value
export function exportBackup(data){
 const normalized=profile(JSON.stringify({...data,version:1}))
 return JSON.stringify({format:'disparada-das-feras',version:1,profile:{...normalized,version:1}},null,2)
}
export function importBackup(text){
 if(typeof text!=='string'||text.length>1024*1024)throw Error('Arquivo inválido ou muito grande.')
 let backup
 try{backup=JSON.parse(text)}catch{throw Error('O arquivo não é um JSON válido.')}
 if(backup?.format!=='disparada-das-feras'||backup.version!==1||!backup.profile||backup.profile.version!==1)throw Error('Este arquivo não é um backup compatível.')
 const saved={...backup.profile};delete saved.version
 const clean=profile(JSON.stringify(backup.profile))
 if(JSON.stringify(sorted(saved))!==JSON.stringify(sorted(clean)))throw Error('O backup contém dados inválidos ou incompatíveis.')
 return clean
}
