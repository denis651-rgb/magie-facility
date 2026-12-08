import assert from 'node:assert/strict'
import {isEditableAboutPath,isAboutImagePath,aboutMultilineFields} from '../src/lib/about-visual-editor'

const page = {about:{values:[{label:'Responsabilidad'}]}}
for (const path of ['about.bannerTitle','about.bannerSubtitle','about.introText','about.mission','about.vision','about.purposeTitle','about.values.0.label']) assert.equal(isEditableAboutPath(path,page),true,path)
for (const field of ['statsTitle','experienceValue','experienceLabel','citiesValue','citiesLabel','trainedStaffValue','trainedStaffLabel']) assert.equal(isEditableAboutPath(`about.${field}`,page),true,field)
for (const path of ['about.approved','about.firstImage','heroImage','_status','about.values.1.label','about.values.-1.label','about.values.01.label','about.values.0.id','about.__proto__','about.constructor','about.values.0.label.x',null,{}]) assert.equal(isEditableAboutPath(path,page),false,String(path))
for (const path of ['heroImage','about.firstImage','about.secondImage']) assert.equal(isAboutImagePath(path),true)
for (const path of ['__proto__','constructor','contact.logo','about.values.0.label',null,{}]) assert.equal(isAboutImagePath(path),false)
assert.ok(aboutMultilineFields.has('purposeTitle'))
assert.ok(aboutMultilineFields.has('mission'))
console.log('PASS: campos e imágenes de Nuestra Empresa limitados a la página y a sus filas existentes.')
