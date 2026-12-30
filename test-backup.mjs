import assert from 'node:assert/strict'
import {profile} from './cup.mjs'
import {exportBackup,importBackup} from './backup.mjs'
import {preferences} from './cosmetics.mjs'
const original=profile();original.coins=420;original.school=15;original.trained=true;original.purchased=[3];original.records[0]=87.5
assert.deepEqual(importBackup(exportBackup(original)),original)
assert.throws(()=>importBackup('{'))
assert.throws(()=>importBackup(JSON.stringify({format:'other',version:1,profile:{}})))
const tampered=JSON.parse(exportBackup(original));tampered.profile.coins=-1
assert.throws(()=>importBackup(JSON.stringify(tampered)))
assert.throws(()=>importBackup('x'.repeat(1024*1024+1)))
assert.deepEqual(preferences({touchSize:'large',touchSide:'swapped',autoGas:false}).touchSize,'large')
assert.equal(preferences({touchSize:'invalid',touchSide:'invalid'}).touchSide,'normal')
console.log('CP17 • Backup completo do perfil, validação e preferências de toque OK.')
