import {
  DocumentIcon,
  ExternalLinkIcon,
  GearIcon,
  GridViewIcon,
  Gutter,
  LinkIcon,
  PlusIcon,
  SearchIcon,
} from '@payloadcms/ui'
import Link from 'next/link'
import type { PayloadRequest } from 'payload'

import { adminLogo } from './AdminBrand'

const collections = '/admin/collections'
const globals = '/admin/globals'

const tasks = [
  {
    href: collections + '/services',
    title: 'Servicios',
    detail: 'Actualiza lo que ofrece la empresa y elige qué servicios destacar.',
    create: 'Añadir servicio',
    Icon: GridViewIcon,
  },
  {
    href: collections + '/projects',
    title: 'Trabajos realizados',
    detail: 'Muestra los trabajos de limpieza con fotos y una breve descripción.',
    create: 'Añadir trabajo',
    Icon: SearchIcon,
  },
  {
    href: collections + '/pages',
    title: 'Páginas del sitio',
    detail: 'Edita los textos y las imágenes de las páginas que has creado.',
    create: 'Crear página',
    Icon: DocumentIcon,
  },
  {
    href: collections + '/media',
    title: 'Fotos y archivos',
    detail: 'Encuentra las imágenes que puedes usar en páginas, servicios y trabajos.',
    create: 'Subir archivo',
    Icon: PlusIcon,
  },
]

const settings = [
  {
    href: globals + '/company-settings',
    title: 'Datos de la empresa',
    detail: 'Teléfono, WhatsApp, dirección y redes sociales.',
    Icon: GearIcon,
  },
  {
    href: globals + '/navigation',
    title: 'Menú del sitio',
    detail: 'Elige qué páginas aparecen en el menú y en qué orden.',
    Icon: LinkIcon,
  },
]

export default async function AdminShortcuts({
  initPageResult,
}: {
  initPageResult: { req: PayloadRequest }
}) {
  const { req } = initPageResult
  const navigation = await req.payload.findGlobal({
    slug: 'navigation',
    depth: 0,
    overrideAccess: false,
    req,
  })
  const homePage = navigation.homePage
  const homeID = typeof homePage === 'object' ? homePage?.id : homePage
  const homeHref = homeID ? collections + '/pages/' + homeID : globals + '/navigation'

  return (
    <Gutter className="magie-dashboard">
      <div className="magie-dashboard__inner">
            <header className="magie-dashboard__hero">
              <div className="magie-dashboard__intro">
                <p className="magie-dashboard__brand">MAGIE Facility Service C&D</p>
                <h1>Panel de administración</h1>
                <p>
                  {homeID
                    ? 'Actualiza la portada y el contenido que ven tus clientes.'
                    : 'Crea y publica una página desde «Páginas del sitio» para poder elegirla como portada.'}
                </p>
                <div className="magie-dashboard__actions">
                  <Link className="magie-dashboard__button magie-dashboard__button--primary" href={homeHref}>
                    {homeID ? 'Editar portada' : 'Elegir portada'}
                  </Link>
                  <Link className="magie-dashboard__button" href="/" target="_blank" rel="noopener noreferrer">
                    Ver sitio público <ExternalLinkIcon aria-hidden="true" />
                    <span className="magie-dashboard__sr-only"> (abre en otra pestaña)</span>
                  </Link>
                </div>
              </div>
            <img className="magie-dashboard__logo" src={adminLogo} alt="" width={165} height={165} />
          </header>

            <section aria-labelledby="magie-content-heading">
              <h2 id="magie-content-heading">Contenido del sitio</h2>
              <ul className="magie-dashboard__grid">
                {tasks.map(({ href, title, detail, create, Icon }) => (
                  <li key={href} className="magie-dashboard__card">
                    <div className="magie-dashboard__icon"><Icon aria-hidden="true" /></div>
                    <h3><Link href={href}>{title}</Link></h3>
                    <p>{detail}</p>
                    <Link className="magie-dashboard__create" href={href + '/create'}>{create}</Link>
                  </li>
                ))}
              </ul>
            </section>

                      <section aria-labelledby="magie-settings-heading">
                        <h2 id="magie-settings-heading">Ajustes frecuentes</h2>
                        <ul className="magie-dashboard__settings">
                          {settings.map(({ href, title, detail, Icon }) => (
                            <li key={href}>
                              <Link href={href} className="magie-dashboard__setting">
                                <span className="magie-dashboard__icon"><Icon aria-hidden="true" /></span>
                                <span><strong>{title}</strong><span>{detail}</span></span>
                                <span className="magie-dashboard__arrow" aria-hidden="true">→</span>
                              </Link>
                      </li>
            ))}
                    </ul>
        </section>

            <aside className="magie-dashboard__tip" aria-label="Ayuda para publicar">
              <strong>¿Vas a editar contenido?</strong>
              <p>Elige el idioma antes de escribir. Guarda un borrador para seguir después o pulsa «Publicar» cuando los cambios estén listos para tus clientes.</p>
            </aside>
          </div>
        </Gutter>
        )
}
