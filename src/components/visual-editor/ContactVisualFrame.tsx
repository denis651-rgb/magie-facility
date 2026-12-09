'use client'

import ContactPageView, {type ContactViewProps} from '@/components/contact/ContactPageView'
import {useVisualPage} from './useVisualPage'
import './visual-frame.css'
import './contact-visual-frame.css'
import {PageVisualContext} from './PageVisualContext'

export default function ContactVisualFrame(props: ContactViewProps) {
  const {page,editable,send} = useVisualPage(props.page)
  return <div className={editable ? 'why-visual-frame contact-visual-frame is-editing' : 'why-visual-frame contact-visual-frame'}>
    <PageVisualContext.Provider value={{page,editable,locale:props.locale,send}}>
      <ContactPageView {...props} page={page} controls={{editable,page,onChange:(path,value)=>send({type:'change',path,value})}} />
    </PageVisualContext.Provider>
  </div>
}
