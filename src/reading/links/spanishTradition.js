// Selected motifs from the course, chapter VII. Read the court as a role,
// not as a diagnosis or a fixed description of a person's appearance.
// Page numbers are for this edition, including the separate reversed pages.
export const spanishCourse = 'https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page='

const meanings = [
  // Oros
  [82, 'Una ocasión favorable en lo material. La suerte cobra sentido en lo que se hace con ella.', 'La inseguridad o la espera pueden dejar pasar una buena oportunidad.'],
  [88, 'El reparto pone a prueba los intereses de quienes se asocian.', 'Una propuesta de reparto necesita una revisión especial de sus condiciones.'],
  [94, 'Las cuentas se enredan cuando las decisiones de gasto se toman de oídas.', 'Una salida de dinero precipitada compromete lo que estaba reservado.'],
  [100, 'Base económica firme desde la que puede crecer un negocio.', 'El dinero ocupa tanto espacio que se le pide resolver asuntos de otra índole.'],
  [106, 'Conviene mirar dos veces una ventaja aparente. Importa el criterio de quien negocia.', 'Una emoción puede condicionar un trato que parecía razonable.'],
  [112, 'La búsqueda de comodidad puede alimentar la sensación de que siempre falta algo.', 'Una versión poco sincera deja en duda el beneficio que se persigue.'],
  [118, 'El rendimiento de lo que se ha cultivado. Un buen consejo ayuda a valorar la cosecha.', 'Los frutos se desperdician por cómo se administran.'],
  [137, 'Figura práctica que cuida la imagen que proyecta y se mueve con seguridad.', 'El afán de aparentar puede hacer que se gaste lo que no se ha ganado.', 138],
  [145, 'Movimiento que trae una mejora perceptible, en especial en asuntos de trabajo o dinero.', 'Una ocupación absorbente limita la posibilidad de moverse.'],
  [155, 'Figura acostumbrada a manejar bienes. Su capacidad de decisión nace de los recursos que controla.', 'El afán de acumular desplaza otros criterios a la hora de decidir.', 156],
  // Copas
  [80, 'La casa y la familia como lugar de pertenencia y de intimidad.'],
  [86, 'Encuentro entre dos personas que se reconocen y se entregan a un vínculo.'],
  [92, 'El alivio de una solución puede tomar la forma de una celebración.'],
  [98, 'Intimidad correspondida, con posibilidad de un compromiso estable.'],
  [104, 'Una reunión grata o una mediación puede favorecer un cambio afectivo.'],
  [110, 'Reencuentro y nostalgia. La imagen conservada en la memoria puede dar lugar a decepción.'],
  [116, 'El mundo de los sueños y la intuición, con la posibilidad de un afecto correspondido.'],
  [134, 'Figura muy receptiva que decide desde lo que siente.'],
  [143, 'Llegada de una propuesta o de un cambio de ambiente que mejora el ánimo.'],
  [151, 'Figura comprensiva que ofrece ayuda gracias a su capacidad para escuchar.'],
  // Espadas
  [81, 'Un corte o una resolución difícil pone fin a la ambigüedad.', 'La dureza de una decisión puede agravar una crisis en vez de resolverla.'],
  [87, 'Dos posiciones se enfrentan y el desacuerdo puede abrir distancia.', 'El conflicto se mantiene porque discutir se ha vuelto parte del vínculo.'],
  [93, 'Un desenlace doloroso obliga a buscar sosiego.', 'Una herida reciente puede expresarse con palabras hirientes.'],
  [99, 'Una situación conflictiva se estanca y limita la capacidad de respuesta.', 'Se mantiene el bloqueo. Cobra peso la sensación de estar a merced de lo que ocurre.'],
  [105, 'La tensión de una relación pone en duda un apoyo que parecía seguro.', 'Una reacción desmedida puede dañar también a quien la inicia.'],
  [111, 'Una herida sin resolver hace más difícil confiar y seguir adelante.'],
  [117, 'El precio de ganar una disputa puede ser mayor que el de retirarse.'],
  [135, 'Figura de palabra incisiva. La franqueza puede aclarar un asunto o abrir una herida.', 'La información parcial puede utilizarse para inclinar una disputa.', 136],
  [144, 'Una noticia difícil llega de golpe y exige decidir cómo responder.'],
  [153, 'Figura exigente cuya autoridad puede inspirar respeto o temor.', 'Una autoridad sin rumbo puede impedir que otros avancen.', 154],
  // Bastos
  [79, 'Una oportunidad de progreso pone a prueba la determinación de empezar.', 'El impulso inicial se debilita al faltar voluntad para sostenerlo.'],
  [85, 'Duda ante dos caminos posibles, sobre todo en el terreno del trabajo.'],
  [91, 'Los méritos y la preparación abren paso a un cambio de posición.'],
  [97, 'Una oferta inesperada puede dar una salida estable a un problema.'],
  [103, 'La falta de interés y los obstáculos dejan una iniciativa en suspenso.'],
  [109, 'Traslado o viaje ligado a una obligación, a menudo de trabajo.'],
  [115, 'La confianza en un proyecto ayuda a sostenerlo frente a la competencia.'],
  [133, 'Figura decidida que tiene claro qué persigue y se pone en marcha.'],
  [142, 'Cambio que se emprende con la mirada puesta en el futuro.'],
  [149, 'Figura que conoce el valor de lo que se consigue con esfuerzo y asume el compromiso.'],
]

// Contemporary applications written for this table. The page reference
// belongs to the traditional note only, never to this exercise.
const actions = [
  // Oros
  ['Elige una oportunidad que puedas aprovechar con lo que ya tienes. Averigua qué hace falta para reservarla.',
    'Antes de descartar una opción por inseguridad, comprueba qué requisito te falta de verdad.'],
  ['Si se reparten beneficios, aclaren también quién cubre un imprevisto.',
    'Vuelve a hacer la cuenta incluyendo las obligaciones que ya tenía cada parte al aceptar.'],
  ['Pide la cifra original de un gasto que te han contado de segunda mano antes de comprometerte.',
    'Antes de hacer una compra, identifica qué pago previsto se quedaría sin cubrir.'],
  ['Separa lo que puedes invertir en una idea de lo que necesitas para sostenerte mientras crece.',
    'Piensa qué problema seguiría ahí aunque mañana tuvieras el dinero que pides.'],
  ['Comprueba qué gana la persona que te ofrece una ventaja y qué espera a cambio.',
    'Si hoy aceptaras por gratitud o por enfado, ¿qué condición te costaría defender después?'],
  ['Dale una medida a la comodidad que buscas. ¿En qué momento podrías decir «ya es suficiente»?',
    'Contrasta la ventaja que te describieron con lo que recibirías una vez descontados los gastos.'],
  ['Compara el último resultado con lo que invertiste para conseguirlo. Identifica qué parte del esfuerzo merece repetirse.',
    'Revisa qué pasó con lo que ganaste la última vez antes de proponerte ganar más.'],
  ['Busca a quien conozca los detalles prácticos del acuerdo y pídele que te señale un gasto fácil de pasar por alto.',
    '¿Qué gasto dejarías de hacer si nadie pudiera enterarse de cuánto pagaste?'],
  ['Mide la mejora en una semana corriente. Calcula cuánto tiempo o dinero quedaría libre al terminarla.',
    'Busca en tu agenda qué compromiso te absorbe tanto que ya no puedes aceptar algo que te interesa.'],
  ['Aclara quién dispone de los recursos y qué margen de decisión te deja su apoyo.',
    'Ponle nombre a lo que costaría proteger esa ventaja si para conservarla tuvieras que decidir a solas.'],
  // Copas
  ['Piensa en el momento del día en que más te gusta llegar a casa. ¿Qué hace falta para que alguien más pueda sentir lo mismo?'],
  ['Cuenta a la otra persona qué te gustaría construir en común y escucha cómo lo imagina ella.'],
  ['Antes de dar por resuelto el asunto, confirma qué cambió para que hoy puedas celebrarlo.'],
  ['Habla de lo que significa para ti comprometerte. Deja que la otra persona lo describa con sus propias palabras.'],
  ['Busca una ocasión tranquila para juntar a quienes tienen algo pendiente, si ambas partes lo desean.'],
  ['Recuerda cómo era un día común de aquella época, incluido lo que hoy preferirías dejar atrás.'],
  ['Separa una señal que recibiste de la historia que imaginaste a partir de ella.'],
  ['Escucha la emoción que apareció primero. Dale un nombre antes de elegir qué vas a contestar.'],
  ['Prueba a cambiar el lugar de una conversación que siempre se atasca en el mismo punto.'],
  ['Antes de ofrecer una solución, pregunta si la otra persona quiere una idea o necesita que la escuches.'],
  // Espadas
  ['Escribe en una frase qué queda decidido y qué seguirá abierto después de tomar esa decisión.',
    'Revisa si puedes mantener el límite sin añadir una consecuencia que solo haría más difícil reparar el daño.'],
  ['Pide a cada parte que nombre el punto exacto en que dejó de estar de acuerdo con la otra.',
    'Observa qué tema queda sin tratar cada vez que la discusión vuelve al mismo reproche.'],
  ['Deja para otro momento la conversación más exigente si todavía estás asimilando lo ocurrido.',
    'Escribe lo que quieres decir. Léelo de nuevo y conserva la petición que hay debajo del reproche.'],
  ['Identifica qué respuesta esperas para seguir y qué parte sí puedes adelantar mientras llega.',
    'Elige una decisión pequeña que aún te corresponda aunque el asunto principal esté detenido.'],
  ['Comprueba con quién puedes contar antes de actuar como si un apoyo anterior siguiera disponible.',
    'Imagina qué tendrás que reparar mañana si contestas tal como te apetece ahora.'],
  ['Para volver a confiar, prueba con un compromiso cuyo cumplimiento sea fácil de comprobar.'],
  ['Antes de responder, decide qué parte del vínculo querrías conservar incluso si ganas la discusión.'],
  ['Ensaya decir el hecho que te incomoda sin añadir una conclusión sobre las intenciones de quien lo hizo.',
    'Pregunta qué ocurrió inmediatamente antes y después de la parte de la historia que te contaron.'],
  ['Confirma qué plazo real tienes para contestar una noticia que llegó de improviso.'],
  ['Aclara quién puede decidir sobre este asunto y a quién tendría que escuchar antes.',
    'Si una decisión depende de alguien que vacila, acuerden cuándo volver a revisarla y quién puede resolver mientras tanto.'],
  // Bastos
  ['Haz una primera prueba lo bastante pequeña para poder repetirla mañana.',
    'Identifica qué parte del comienzo depende de una energía que no tienes todos los días.'],
  ['Compara lo que estarías haciendo dentro de un mes en cada camino, una vez pasada la novedad.'],
  ['Reúne una muestra de lo que ya sabes hacer y úsala para pedir una responsabilidad que te interese.'],
  ['Averigua durante cuánto tiempo se mantendrían las condiciones de la propuesta que estás considerando.'],
  ['Separa lo que te impide avanzar de lo que ya no te interesa hacer. Cada cosa pide una decisión distinta.'],
  ['Cuenta también el tiempo de ida y vuelta al valorar lo que te exige un compromiso.'],
  ['Elige un criterio para valorar tu propio avance antes de mirar lo que han hecho otras personas.'],
  ['Di qué resultado quieres y qué primer paso asumirías tú para alcanzarlo.'],
  ['Antes de cambiar de rumbo, decide qué te gustaría encontrar al llegar y cómo podrías comprobarlo.'],
  ['Pregunta a alguien con experiencia qué tarea invisible sostiene el resultado que admiras.'],
]

export function spanishMeaning({ number, inverted }) {
  const [first, upright, reverse, second] = meanings[number - 1]
  const page = inverted && second || first
  return { note: inverted ? reverse : upright, action: actions[number - 1][inverted ? 1 : 0],
    author: 'El Rey de Copas', location: 'Cap. VII, p. ' + page, href: spanishCourse + page }
}
