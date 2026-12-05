import assert from 'node:assert/strict'
import {keepLocalHome} from '../scripts/portable-content'
const incoming=[{headline:'Nuevo título',compareItems:[{tag:'Oficina',title:'Nuevo caso',description:'Nueva descripción'}],pillars:[{title:'Pilar actualizado',text:'Descripción actualizada'}]}]
const previous=[{id:'home-local',headline:'Anterior',intro:'Introducción local',compareItems:[{id:'comparación-local',tag:'Oficina',title:'Antes',description:'Anterior',beforeImage:31,afterImage:32}],pillars:[{id:'pilar-local',title:'Antes',text:'Antes'}]}]
const merged=keepLocalHome(incoming,previous)!
assert.equal(merged[0].headline,'Nuevo título')
assert.equal(merged[0].intro,'Introducción local')
assert.equal(merged[0].id,'home-local')
assert.deepEqual(merged[0].compareItems?.[0],{id:'comparación-local',tag:'Oficina',title:'Nuevo caso',description:'Nueva descripción',beforeImage:31,afterImage:32})
assert.equal(merged[0].pillars?.[0].id,'pilar-local')
assert.equal(merged[0].pillars?.[0].title,'Pilar actualizado')
assert.equal(previous[0].headline,'Anterior')
assert.deepEqual(keepLocalHome(incoming,undefined),incoming)
console.log('PASS: importación de Inicio conserva las fotos, IDs y campos locales omitidos.')
