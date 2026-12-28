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
  ['Elija una oportunidad que pueda aprovechar con lo que ya tiene. Averigüe qué hace falta para reservarla.',
    'Antes de descartar una opción por inseguridad, compruebe qué requisito le falta de verdad.'],
  ['Si se reparten beneficios, aclaren también quién cubre un imprevisto.',
    'Vuelva a hacer la cuenta incluyendo las obligaciones que ya tenía cada parte al aceptar.'],
  ['Pida la cifra original de un gasto que le han contado de segunda mano antes de comprometerse.',
    'Antes de hacer una compra, identifique qué pago previsto se quedaría sin cubrir.'],
  ['Separe lo que puede invertir en una idea de lo que necesita para sostenerse mientras crece.',
    'Piense qué problema seguiría ahí aunque mañana tuviera el dinero que pide.'],
  ['Compruebe qué gana la persona que le ofrece una ventaja y qué espera a cambio.',
    'Si hoy aceptara por gratitud o por enfado, ¿qué condición le costaría defender después?'],
  ['Dele una medida a la comodidad que busca. ¿En qué momento podría decir «ya es suficiente»?',
    'Contraste la ventaja que le describieron con lo que recibiría una vez descontados los gastos.'],
  ['Compare el último resultado con lo que invirtió para conseguirlo. Identifique qué parte del esfuerzo merece repetirse.',
    'Revise qué pasó con lo que ganó la última vez antes de proponerle ganar más.'],
  ['Busque a quien conozca los detalles prácticos del acuerdo y pídale que le señale un gasto fácil de pasar por alto.',
    '¿Qué gasto dejaría de hacer si nadie pudiera enterarse de cuánto pagó?'],
  ['Mida la mejora en una semana corriente. Calcule cuánto tiempo o dinero quedaría libre al terminarla.',
    'Busque en su agenda qué compromiso le absorbe tanto que ya no puede aceptar algo que le interesa.'],
  ['Aclare quién dispone de los recursos y qué margen de decisión le deja su apoyo.',
    'Póngale nombre a lo que costaría proteger esa ventaja si para conservarla tuviera que decidir a solas.'],
  // Copas
  ['Piense en el momento del día en que más le gusta llegar a casa. ¿Qué hace falta para que alguien más pueda sentir lo mismo?'],
  ['Cuente a la otra persona qué le gustaría construir en común y escuche cómo lo imagina ella.'],
  ['Antes de dar por resuelto el asunto, confirme qué cambió para que hoy pueda celebrarlo.'],
  ['Hable de lo que significa para usted comprometerse. Deje que la otra persona lo describa con sus propias palabras.'],
  ['Busque una ocasión tranquila para juntar a quienes tienen algo pendiente, si ambas partes lo desean.'],
  ['Recuerde cómo era un día común de aquella época, incluido lo que hoy preferiría dejar atrás.'],
  ['Separe una señal que recibió de la historia que imaginó a partir de ella.'],
  ['Escuche la emoción que apareció primero. Dele un nombre antes de elegir qué va a contestar.'],
  ['Pruebe a cambiar el lugar de una conversación que siempre se atasca en el mismo punto.'],
  ['Antes de ofrecer una solución, pregunte si la otra persona quiere una idea o necesita que la escuche.'],
  // Espadas
  ['Escriba en una frase qué queda decidido y qué seguirá abierto después de tomar esa decisión.',
    'Revise si puede mantener el límite sin añadir una consecuencia que solo haría más difícil reparar el daño.'],
  ['Pida a cada parte que nombre el punto exacto en que dejó de estar de acuerdo con la otra.',
    'Observe qué tema queda sin tratar cada vez que la discusión vuelve al mismo reproche.'],
  ['Deje para otro momento la conversación más exigente si todavía está asimilando lo ocurrido.',
    'Escriba lo que quiere decir. Léalo de nuevo y conserve la petición que hay debajo del reproche.'],
  ['Identifique qué respuesta espera para seguir y qué parte sí puede adelantar mientras llega.',
    'Elija una decisión pequeña que aún le corresponda aunque el asunto principal esté detenido.'],
  ['Compruebe con quién puede contar antes de actuar como si un apoyo anterior siguiera disponible.',
    'Imagine qué tendrá que reparar mañana si contesta tal como le apetece ahora.'],
  ['Para volver a confiar, pruebe con un compromiso cuyo cumplimiento sea fácil de comprobar.'],
  ['Antes de responder, decida qué parte del vínculo querría conservar incluso si gana la discusión.'],
  ['Ensaye decir el hecho que le incomoda sin añadir una conclusión sobre las intenciones de quien lo hizo.',
    'Pregunte qué ocurrió inmediatamente antes y después de la parte de la historia que le contaron.'],
  ['Confirme qué plazo real tiene para contestar una noticia que llegó de improviso.'],
  ['Aclare quién puede decidir sobre este asunto y a quién tendría que escuchar antes.',
    'Si una decisión depende de alguien que vacila, acuerden cuándo volver a revisarla y quién puede resolver mientras tanto.'],
  // Bastos
  ['Haga una primera prueba lo bastante pequeña para poder repetirla mañana.',
    'Identifique qué parte del comienzo depende de una energía que no tiene todos los días.'],
  ['Compare lo que estaría haciendo dentro de un mes en cada camino, una vez pasada la novedad.'],
  ['Reúna una muestra de lo que ya sabe hacer y úsela para pedir una responsabilidad que le interese.'],
  ['Averigüe durante cuánto tiempo se mantendrían las condiciones de la propuesta que está considerando.'],
  ['Separe lo que le impide avanzar de lo que ya no le interesa hacer. Cada cosa pide una decisión distinta.'],
  ['Cuente también el tiempo de ida y vuelta al valorar lo que le exige un compromiso.'],
  ['Elija un criterio para valorar su propio avance antes de mirar lo que han hecho otras personas.'],
  ['Diga qué resultado quiere y qué primer paso asumiría usted para alcanzarlo.'],
  ['Antes de cambiar de rumbo, decida qué le gustaría encontrar al llegar y cómo podría comprobarlo.'],
  ['Pregunte a alguien con experiencia qué tarea invisible sostiene el resultado que admira.'],
]

export function spanishMeaning({ number, inverted }) {
  const [first, upright, reverse, second] = meanings[number - 1]
  const page = inverted && second || first
  return { note: inverted ? reverse : upright, action: actions[number - 1][inverted ? 1 : 0],
    author: 'El Rey de Copas', location: 'Cap. VII, p. ' + page, href: spanishCourse + page }
}
