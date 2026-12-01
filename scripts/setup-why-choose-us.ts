/** Aplica la propuesta a una página existente, sin cambiar título, URL, texto previo ni menú. */
import { getPayload } from "payload";
import config from "../src/payload.config";

const payload = await getPayload({ config });
try {
  const slug = process.argv[2];
  if (!slug)
    throw new Error(
      "Indica el slug de la página existente: payload run scripts/setup-why-choose-us.ts por-que-elegirnos",
    );
  const result = await payload.find({
    collection: "pages",
    locale: "es",
    fallbackLocale: false,
    depth: 0,
    limit: 2,
    where: { slug: { equals: slug } },
  });
  if (result.docs.length !== 1)
    throw new Error(
      "No se encontró una única página con ese identificador. No se modificó contenido.",
    );
  const page = result.docs[0];
  const existing = Object.fromEntries(
    Object.entries(page.whyChooseUs || {}).filter(([, value]) => value != null),
  );
  await payload.update({
    collection: "pages",
    id: page.id,
    locale: "es",
    depth: 0,
    data: {
      pageDesign: "why-choose-us",
      whyChooseUs: {
        eyebrow: "Una elección que se nota",
        headline: "Tu espacio merece una atención especial.",
        intro:
          "Cada espacio tiene su ritmo y sus necesidades. En MAGIE queremos ayudarte a cuidarlo con una propuesta de limpieza y mantenimiento adaptada a ti.",
        buttonLabel: "Solicitar presupuesto",
        benefitsTitle: "Los detalles hacen la diferencia.",
        benefitsIntro:
          "Estas son las bases de la atención que queremos ofrecerte. Una forma de trabajar que empieza por entender lo que necesitas.",
        benefits: [
          {
            icon: "mission",
            title: "Tu espacio, tu propuesta",
            description:
              "Definimos contigo qué necesitas cuidar, qué tareas priorizar y qué alcance tendrá el servicio.",
          },
          {
            icon: "seguridad",
            title: "Cuidado en cada detalle",
            description:
              "El tipo de superficie, el uso del espacio y sus particularidades orientan la planificación del trabajo.",
          },
          {
            icon: "responsabilidad",
            title: "Claridad desde el inicio",
            description:
              "Acordamos las tareas y condiciones antes de empezar para que sepas qué incluye tu propuesta.",
          },
          {
            icon: "puntualidad",
            title: "Organización que acompaña",
            description:
              "Coordinamos los horarios y la frecuencia contigo, teniendo en cuenta la actividad de tus espacios.",
          },
          {
            icon: "calidad",
            title: "Atención al resultado",
            description:
              "Escuchar tus observaciones nos ayuda a identificar los detalles que necesitan especial atención.",
          },
          {
            icon: "compromiso",
            title: "Una conversación cercana",
            description:
              "Cuéntanos tus dudas y necesidades. Empezamos por escucharte para preparar el siguiente paso.",
          },
        ],
        processTitle: "Del primer contacto a un espacio cuidado.",
        processIntro:
          "Un recorrido sencillo para organizar el servicio contigo, paso a paso.",
        steps: [
          {
            title: "Te escuchamos",
            description:
              "Cuéntanos qué tipo de espacio tienes y qué necesitas resolver.",
          },
          {
            title: "Preparamos la propuesta",
            description:
              "Concretamos el alcance, las condiciones y el presupuesto del servicio.",
          },
          {
            title: "Coordinamos el trabajo",
            description:
              "Acordamos contigo los detalles necesarios para organizar la atención.",
          },
          {
            title: "Revisamos contigo",
            description:
              "Recogemos tus observaciones sobre el resultado y las próximas necesidades.",
          },
        ],
        commitmentsTitle: "Lo importante, desde el principio.",
        commitmentsIntro:
          "La confianza se construye con expectativas claras y una comunicación que te permita tomar decisiones.",
        commitments: [
          { text: "Una propuesta con alcance y condiciones definidos." },
          { text: "Atención a las particularidades de tu espacio." },
          { text: "Un canal de contacto para tus consultas." },
        ],
        ctaTitle: "Cuéntanos qué espacio quieres cuidar.",
        ctaDescription:
          "Hablemos de tus necesidades y de cómo podemos ayudarte. El primer paso es una conversación.",
        reviewed: false,
        ...existing,
      },
    },
  });
  console.log(
    `Diseño aplicado a la página ${page.id}. Se conservan título, URL, contenido anterior y estado de publicación. Revisa la propuesta desde el panel.`,
  );
} finally {
  await payload.destroy();
}
