# Portada de Servicios

## Revisión previa

Referencia observada en navegador: https://wornerclean.com.bo/servicios/ . Se revisaron escritorio (1280 × 720) y móvil (375 × 812), además de scroll y estilos calculados.

Confirmado: fotografía de fondo con cover y posición centrada, oscurecimiento, marca pequeña sobre título grande blanco, contenido alineado a la izquierda y encabezado que se fija arriba al desplazarse. La altura medida de la portada fue aproximadamente 342 px en escritorio y 276 px en móvil. El título de referencia midió aproximadamente 89,6 px y 30 px respectivamente. Los tamaños corresponden a esas vistas, no a una regla universal de la referencia.

No se pudieron confirmar la trayectoria ni los tiempos originales de entrada, ni un parallax de fondo. Los estilos de algunos módulos indicaban animaciones ya terminadas y no bastan para identificar sus efectos. No se atribuyen a la referencia las animaciones implementadas.

## Arquitectura e implementación

La página configurada se resuelve en `src/app/(frontend)/[locale]/paginas/[slug]/page.tsx` y usa `ServicesLanding.tsx`. El encabezado único proviene del layout público y `PublicHeader.tsx`, que conserva sus enlaces, selector de idiomas, botón de presupuesto y posición sticky.

El proyecto utiliza Next.js, React, TypeScript y CSS nativo. No hay Tailwind ni Motion instalados y no se añadieron dependencias. El catálogo, el pie de página, las rutas y la integración de WhatsApp no se modificaron en esta tarea. Los textos de presentación del antiguo Hero se conservan debajo de la nueva portada.

La nueva portada se implementa en `ServicesHero.tsx` y `services-hero.css`. La imagen usa Next Image con prioridad, tamaños adaptables y geometría reservada. `next.config.ts` permite optimizar `/media/paginas/*`, cuyo endpoint valida que cada imagen pertenezca a una página publicada.

El encabezado se integra mediante estilos condicionados a la presencia de la portada de Servicios. Al navegar a Nosotros se verificó que recupera su fondo blanco y su diseño anterior.

## Animaciones de la guía

- Fondo: escala 1,06 → 1 durante 1,4 s, ease-out.
- Texto superior: opacidad y desplazamiento de 20 px, 650 ms, retraso 150 ms.
- Título: opacidad y desplazamiento de 35 px, 850 ms, retraso 300 ms, cubic-bezier(.22,1,.36,1). Sin desenfoque.
- Subtítulo: opacidad y desplazamiento de 15 px, 650 ms, retraso 500 ms.
- Parallax: 16% del desplazamiento del Hero, limitado entre 0 y 72 px. Usa requestAnimationFrame y listener pasivo mientras el Hero es visible. Desconecta listeners, observer y frames al desmontar.
- Sin parallax en pantallas de hasta 800 px. `prefers-reduced-motion: reduce` desactiva entradas y desplazamiento. La preferencia también se comprueba antes de registrar el listener de scroll.

Estas animaciones son propuestas de la guía del usuario, no efectos originales confirmados.

## Administración

En **Páginas → Servicios → Contenido de Servicios → Portada**:

- La **Imagen principal** existente es la fotografía del fondo.
- Texto superior, título y subtítulo son campos opcionales y traducibles.
- Ajustes visuales: oscurecimiento entre 0,45 y 0,85, y activación del parallax.
- Se reutiliza el punto de enfoque nativo de la imagen (`focalX`, `focalY`). Se ajustó el enfoque vertical de la misma imagen al 20%, después de verificar que solo se usa como portada de Servicios. No se sustituyó el archivo.
- Si falta el texto superior se usa el nombre de la empresa. Si falta el título de portada se usa el título de página.

Migración aplicada localmente: `20261118_053612_services_hero`. Incluye campos tanto en páginas como en versiones. Se deben ejecutar las migraciones pendientes al desplegar en otro servidor.

## Verificación y límites

- Build de producción y comprobación TypeScript correctos. El proyecto no tiene un comando lint configurado.
- Vistas de 1440 × 900, 768 × 1024 y 375 × 812 sin desbordamiento horizontal.
- Imagen optimizada cargada y sin errores de consola en la sesión final.
- Tiempos y retrasos CSS verificados en el navegador.
- Desplazamiento de fondo limitado a 72 px observado en escritorio, encabezado a top 0 y transform del fondo desactivado en móvil.
- Menú móvil abre y navega. El diseño del encabezado de Nosotros permanece blanco.
- Campos del CMS y render público probados mediante una página temporal en español, alemán, francés e italiano, eliminada al finalizar. Probados overlay configurable, parallax desactivable e imagen optimizada HTTP 200.
- La página empresarial existente sigue teniendo contenido español. Las pruebas de los demás idiomas no publican traducciones empresariales que no se hayan redactado.
- La regla de movimiento reducido se verificó en la implementación; no se cambió la preferencia de accesibilidad del equipo para simularla.

Diferencias deliberadas: altura de escritorio de 72svh conforme a la guía propuesta, texto centrado en móvil, fotografía y colores de MAGIE y tipografía existente Segoe UI. No se copian logotipo, textos, colores ni fuente de Worner Clean.

## Archivos de esta tarea

- `src/components/services/ServicesHero.tsx` (nuevo).
- `src/components/services/services-hero.css` (nuevo).
- `src/components/services/ServicesLanding.tsx`.
- `src/blocks/ServicesFields.ts`.
- `next.config.ts`.
- `src/payload-types.ts` y `src/migrations/index.ts`.
- `src/migrations/20261118_053612_services_hero.ts` y su snapshot JSON.
- Este documento.
