import assert from 'node:assert/strict'
import {isEditableWhyPath} from '../src/lib/visual-editor'
const page = {whyChooseUs:{benefits:[{title:'A',description:'B'}], steps:[{title:'C',description:'D'}], commitments:[{text:'E'}]}}
for (const path of ['whyChooseUs.headline','whyChooseUs.intro','whyChooseUs.benefits.0.title','whyChooseUs.steps.0.description','whyChooseUs.commitments.0.text']) assert.equal(isEditableWhyPath(path,page),true,path)
for (const path of ['__proto__.admin','whyChooseUs.__proto__','role','heroImage','_status','whyChooseUs.benefits.1.title','whyChooseUs.benefits.-1.title','whyChooseUs.benefits.01.title','whyChooseUs.steps.0.icon','whyChooseUs.commitments.0.title','whyChooseUs.benefits.0.title.x',null,{}]) assert.equal(isEditableWhyPath(path,page),false,String(path))
console.log('PASS: solo se aceptan los campos y las filas editables de la página actual.')
