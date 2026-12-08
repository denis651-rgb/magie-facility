import assert from 'node:assert/strict'
import {isNativeHomePath} from '../src/lib/home-visual-editor'
import {isRemainingTextPath} from '../src/lib/remaining-visual-editor'
import {cleanHomeContent,getHomeUI} from '../src/lib/home-content'
const page={home:[{headline:'A',pillars:[{title:'Pilar',text:'Texto'}],compareItems:[{tag:'Caso',title:'Título',description:'Descripción'}],cantons:[{label:'Bern'}]}]}
for(const path of ['home.0.headline','home.0.intro','home.0.pillars.0.title','home.0.compareItems.0.description','home.0.cantons.0.label']) assert.equal(isNativeHomePath(path,page),true,path)
for(const path of ['home.1.headline','home.0.pillars.1.title','home.0.pillars.00.title','home.0.pillars.-1.title','home.0.pillars.0.id','home.0.compareItems.0.beforeImage','home.0.testimonials.0.rating','home.0.__proto__','_status',null,{}]) assert.equal(isNativeHomePath(path,page),false,String(path))
assert.equal(isRemainingTextPath('services','servicesContent.introText'),true)
assert.equal(isRemainingTextPath('services','projectsContent.title'),false)
assert.equal(isRemainingTextPath('projects','projectsContent.title'),true)
assert.equal(isRemainingTextPath('projects','projectsContent.__proto__'),false)
assert.deepEqual(cleanHomeContent(JSON.parse('{"__proto__":"x","ui.quoteShort":"Consultar"}')),{'ui.quoteShort':'Consultar'})
assert.equal(getHomeUI('es',{'ui.quoteShort':'Consultar'}).quoteShort,'Consultar')
console.log('PASS: campos nativos de Inicio, límites de filas y separación de Servicios y Trabajos.')
