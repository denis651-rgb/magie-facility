import {isServicesSectionCopyKey} from './services-section-copy'

const services=new Set(['heroEyebrow','heroTitle','heroSubtitle','introTitle','introText','approachTitle','approachText','catalogTitle','catalogIntro','allLabel','readLabel','emptyText','quoteTitle','quoteText','quoteLabel'])
const projects=new Set(['eyebrow','title','intro','countLabel','projectContactLabel','emptyTitle','emptyText','contactTitle','contactText','contactLabel'])
export function isRemainingTextPath(kind:string,path:unknown):path is string {
  if (typeof path!=='string') return false
  const parts=path.split('.')
  if (kind === 'services' && parts.length === 3 && parts[0] === 'servicesContent' && parts[1] === 'sectionCopy') return isServicesSectionCopyKey(parts[2])
  return parts.length===2 && (kind==='services' && parts[0]==='servicesContent' && services.has(parts[1]) || kind==='projects' && parts[0]==='projectsContent' && projects.has(parts[1]))
}
