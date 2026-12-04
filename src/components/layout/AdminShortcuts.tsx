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

import styles from './admin-dashboard.module.css'

const collections = '/admin/collections'
const globals = '/admin/globals'

const tasks = [
  {
    href: collections + '/pages',
    title: 'Páginas del sitio',
    detail: 'Cambia los textos e imágenes de Inicio, Contacto y las demás páginas.',
    action: 'Editar páginas',
    create: 'Crear página',
    Icon: DocumentIcon,
  },
  {
    href: collections + '/services',
    title: 'Servicios',
    detail: 'Actualiza lo que ofrece la empresa y elige qué servicios destacar.',
    action: 'Gestionar servicios',
    create: 'Añadir servicio',
    Icon: GridViewIcon,
  },
  {
    href: collections + '/projects',
    title: 'Trabajos realizados',
    detail: 'Muestra los trabajos de limpieza con fotos y una breve descripción.',
    action: 'Ver trabajos',
    create: 'Añadir trabajo',
    Icon: SearchIcon,
  },
  {
    href: collections + '/media',
    title: 'Fotos y archivos',
    detail: 'Encuentra las imágenes que puedes usar en páginas, servicios y trabajos.',
    action: 'Abrir biblioteca',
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
  {
    href: globals + '/site-settings',
    title: 'Configuración del sitio',
    detail: 'Mensajes de WhatsApp, buscadores e ícono del sitio.',
    Icon: GridViewIcon,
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
    <Gutter className={styles.dashboard}>
      <div className={styles.inner}>
        <header className={styles.pageHeader}>
          <div>
            <p className={styles.eyebrow}>MAGIE · Espacio de gestión</p>
            <h1>Panel de administración</h1>
            <p>Todo lo que necesitas para cuidar la presencia de tu empresa.</p>
          </div>
          <Link className={styles.siteLink} href="/" target="_blank" rel="noopener noreferrer">
            Ver sitio público <ExternalLinkIcon aria-hidden="true" />
            <span className={styles.srOnly}> (abre en otra pestaña)</span>
          </Link>
        </header>

        <section className={styles.hero} aria-labelledby="magie-welcome-heading">
          <div className={styles.heroCopy}>
            <span className={styles.heroLabel}>Tu empresa, en buenas manos</span>
            <h2 id="magie-welcome-heading">Tu sitio, siempre al día.</h2>
            <p>{homeID
              ? 'Actualiza tu portada, presenta tus servicios y muestra lo mejor de tu trabajo.'
              : 'Comienza creando una página. Después podrás elegirla como portada de tu sitio.'}</p>
            <Link className={styles.primaryButton} href={homeHref}>
              {homeID ? 'Editar página de inicio' : 'Elegir página de inicio'}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.heroNote}>
            <DocumentIcon aria-hidden="true" />
            <strong>Un cambio a la vez.</strong>
            <span>Edita, revisa y publica cuando todo esté listo.</span>
          </div>
        </section>

        <div className={styles.workspace}>
          <section aria-labelledby="magie-content-heading">
            <div className={styles.sectionHeading}>
              <div><p className={styles.eyebrow}>Contenido</p><h2 id="magie-content-heading">¿Qué quieres actualizar?</h2></div>
              <span className={styles.sectionHint}>Elige por dónde empezar</span>
            </div>
            <ul className={styles.grid}>
              {tasks.map(({ href, title, detail, action, create, Icon }) => (
                <li key={href} className={styles.card}>
                  <span className={styles.icon}><Icon aria-hidden="true" /></span>
                  <h3><Link href={href}>{title}</Link></h3>
                  <p>{detail}</p>
                  <div className={styles.cardActions}>
                    <Link className={styles.cardLink} href={href}>{action}<span aria-hidden="true">→</span></Link>
                    <Link className={styles.createLink} href={href + '/create'}><PlusIcon aria-hidden="true" />{create}</Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <aside className={styles.guide} aria-labelledby="magie-guide-heading">
            <span className={styles.guideLabel}>Una guía para ti</span>
            <h2 id="magie-guide-heading">Publicar es más fácil<br />de lo que parece.</h2>
            <p className={styles.guideIntro}>Sigue estos pasos al editar tus páginas, servicios o trabajos.</p>
            <ol className={styles.steps}>
              <li><span aria-hidden="true">01</span><div><h3>Elige el idioma</h3><p>Usa el selector superior antes de cambiar los textos.</p></div></li>
              <li><span aria-hidden="true">02</span><div><h3>Edita con calma</h3><p>Abre el contenido y cambia lo que necesites. Guarda un borrador si vas a continuar después.</p></div></li>
              <li><span aria-hidden="true">03</span><div><h3>Revisa y publica</h3><p>Cuando esté listo, pulsa «Publicar cambios» y comprueba el resultado en el sitio público.</p></div></li>
            </ol>
            <div className={styles.guideTip}><strong>¿Borrador o publicado?</strong><p>El borrador queda para tu revisión. El contenido publicado es el que ven tus clientes.</p></div>
          </aside>
        </div>

        <section aria-labelledby="magie-settings-heading">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Empresa y preferencias</p><h2 id="magie-settings-heading">Ajustes frecuentes</h2></div>
          </div>
          <ul className={styles.settings}>
            {settings.map(({ href, title, detail, Icon }) => (
              <li key={href}>
                <Link href={href} className={styles.setting}>
                  <span className={styles.settingIcon}><Icon aria-hidden="true" /></span>
                  <span className={styles.settingCopy}><strong>{title}</strong><span>{detail}</span></span>
                  <span className={styles.arrow} aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.help} aria-labelledby="magie-help-heading">
          <div><p className={styles.eyebrow}>Ayuda rápida</p><h2 id="magie-help-heading">Encuentra lo que buscas</h2></div>
          <div className={styles.questions}>
            <details>
              <summary>¿Dónde cambio el teléfono, WhatsApp o las redes sociales?</summary>
              <p>En <Link href={globals + '/company-settings'}>Datos de la empresa</Link>. Usa las pestañas «Contacto» y «Redes sociales» y pulsa «Guardar». Estos datos se comparten entre las páginas que los utilizan.</p>
            </details>
            <details>
              <summary>¿Cómo edito los textos de Contacto y de las demás páginas?</summary>
              <p>Entra en <Link href={collections + '/pages'}>Páginas del sitio</Link>, abre el título de la página y recorre sus pestañas. Elige el idioma, edita el contenido y publica tus cambios.</p>
            </details>
            <details>
              <summary>¿Por qué todavía no veo mi cambio en la web?</summary>
              <p>Comprueba que editaste el idioma correcto y que el cambio está publicado. Luego recarga el sitio público. En los datos de la empresa y otros ajustes, utiliza «Guardar».</p>
            </details>
          </div>
        </section>
        <footer className={styles.footer}>MAGIE Facility Service C&amp;D <span>Administración del sitio web</span></footer>
      </div>
    </Gutter>
  )
}
