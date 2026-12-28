// A practical way to test a reading. Use only the topic given in the
// question. A job application, a shared home and a reconciliation call for
// different evidence even when the same two cards come up.
export function topicOf(input) {
  const q = input.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const tests = [
    ['return', /\b(mi ex\b|mi expareja|reconciliar|(?:volver[a]?|regresar[a]?) con(?:migo| mi (?:pareja|novi[oa]|espos[oa]))|volver a estar juntos|retomar la relacion)/],
    ['others', /\b(que (?:le pasa|siente|piensa|oculta)|me (?:busca|quier[ea]|ama|engana|extrana|llama|escribira)|sus intenciones)\b/],
    ['chores', /\b((?:tareas|oficios|responsabilidades|limpieza) (?:de (?:la )?casa|en (?:la )?casa|del hogar|domestic[oa]s?)|trabajo domestico|convivencia|quehaceres|lavar los platos|hacer la compra)/],
    ['enterprise', /\b(emprend|negocio|independizar|client|freelance|vender|empresa propia|mi tienda|abrir (?:una |mi )?tienda)/],
    ['job', /\b(renunci|cambiar de trabajo|cambio de empleo|busc[ao]r? (?:un )?trabajo|contratara|oferta (?:de trabajo|laboral)|nuevo empleo|entrevista|ascenso|aceptar el puesto)/],
    ['team', /\b(equipo|repart|deleg|coordinar|distribu|companer[oa]s de trabajo)/],
    ['work', /\b(empleo|trabaj|laboral|profesi|jef[ae]|salario|sueldo|oficina)/],
    ['love', /\b(am(?:or|o a)|pareja|novi[oa]|matrimonio|espos[ao]|sentimental|enamor|cita romantica|nuestra relacion|mi relacion|relacion a distancia|correspondido)/],
    ['family', /\b(famili|pap[ai]|mama|padre|madre|herman[oa]|hij[oa]|abuel[ao]|crianza)/],
    ['money', /\b(dinero|ahorr|inversi|invertir|invertimos|pagar|comprar|deuda|finanz|prestamo|econom)/],
    ['project', /\b(proyecto|idea|creativ|publicar|lanzar|iniciar algo)/],
    ['trip', /\b(viaj|mudar|mudanza|traslad|vivir en|irme a|cambio de ciudad|emigr)/],
    ['study', /\b(estudi|carrera|profesor|tesis|curso|universidad|examen|aprender)/],
    ['friends', /\b(amistad|amig[ao]|compania para|soledad|(?:me siento|sentirme|estar|estoy|quedarme) (?:muy |tan )?sol[ao]\b|conocer gente|vida social|encajar|parche)/],
    ['talk', /\b(deci[r]|habl|convers|mensaje para|escribirle|explicar)/],
    ['choice', /\b(elegir|decis|decid|opcion|conviene|arriesg|camino elijo|dar el paso)/],
    ['day', /\b(hoy|del dia|para el dia|esta semana|manana)\b/],
  ]
  return tests.find(([,re]) => re.test(q))?.[0]
}

// Something to try, for whoever asked for advice: check a fact, talk with
// somebody, do something small, or look at what one wants. The pivot card
// picks which. Each one is said the way one would say it to a friend.
const scenarios = {
  return: [
    'Antes de buscar un reencuentro, mire si ya cambió lo que los separó, no solo las ganas de volver.',
    'Si vuelven a hablar, diga con palabras claras qué necesitaría que fuera distinto.',
    'Piense en el problema que más se repetía y en qué haría usted diferente esta vez.',
    'Pregúntese si extraña a esa persona como es hoy o la época que vivieron.',
  ],
  others: [
    'Quédese con lo que esa persona sí dijo o hizo, y deje aparte lo que usted se imagina.',
    'Lo más directo es preguntarle cómo se siente y escuchar la respuesta.',
    'Hágale una invitación sencilla. Lo que responda le dirá más que sus silencios.',
    'Decida qué haría usted aunque nunca llegara a saber lo que siente esa persona.',
  ],
  chores: [
    'Hagan una lista de todas las tareas de la casa, también la de darse cuenta de lo que falta.',
    'Prueben una semana en la que cada quien se encargue de una tarea completa, sin que se la recuerden.',
    'Cambien de tarea unos días y después comparen cuánto tiempo les quitó.',
    'Fíjese en qué momento de la semana la casa le pesa más y empiece por ese.',
  ],
  enterprise: [
    'Averigüe quién pagaría de verdad por lo que ofrece, no solo a quién le gusta.',
    'Antes de cerrar un trato, dejen claro qué entrega y qué recibe cada parte.',
    'Empiece con un encargo pequeño y cuente también las horas que nadie le paga.',
    'Piense si le gusta el trabajo de cada día o, sobre todo, la idea de no tener jefe.',
  ],
  job: [
    'Pregunte por la condición del puesto que más le preocupa antes de decidir.',
    'Pida que le cuenten cómo se organizan cuando hay más trabajo del que alcanza a hacerse.',
    'Compare un día normal en las dos opciones, con el trayecto y la hora de salida.',
    'Piense si haría el cambio aunque la paga fuera la misma.',
  ],
  team: [
    'En el próximo reparto, cuenten también las horas de revisar y corregir.',
    'Dejen claro quién se encarga de cada parte si cambia la fecha de entrega.',
    'Elijan una entrega pequeña, con una persona que la haga y otra que la revise.',
    'Suelte una tarea que podría hacer otra persona, aunque la haga distinto a usted.',
  ],
  work: [
    'Averigüe con qué criterio van a valorar su trabajo antes de dedicarle más horas.',
    'Pregunte qué puede dejar para después y así hacer bien lo importante.',
    'Escoja la tarea que más vale la pena y dele una hora que hoy se va en otra.',
    'Al acabar la jornada, mire si le cansa la cantidad de trabajo o no poder decidir cómo hacerlo.',
  ],
  love: [
    'Fíjese en los gestos que se repiten, más que en las promesas.',
    'Dígale a esa persona qué quiere usted y pregúntele qué quiere ella.',
    'Hagan juntos un plan sencillo esta semana y vea cómo se siente después.',
    'Separe lo que hoy sí recibe en esa relación de lo que espera recibir algún día.',
  ],
  family: [
    'Mire qué parte de esa carga le pidieron y cuál asumió sin que nadie lo hablara.',
    'Diga en casa de qué puede encargarse y qué necesita que acuerden entre todos.',
    'Cambien un solo acuerdo durante una semana y vean cómo funciona.',
    'Piense si seguiría haciendo lo mismo aunque a alguien no le gustara verle cambiar.',
  ],
  money: [
    'Haga la cuenta con los gastos que vuelven cada mes.',
    'Aclaren por escrito si es un regalo, un gasto compartido o un préstamo.',
    'Compare cuánto le cuesta decidir ahora y cuánto esperar al próximo ingreso.',
    'Piense para qué quiere ese dinero, más allá del gusto de tenerlo.',
  ],
  project: [
    'Haga una prueba pequeña y decida desde antes qué resultado le haría seguir.',
    'Muéstrele una primera versión a alguien y pregúntele para qué le serviría.',
    'Empiece por la parte de la que más dudas tiene.',
    'Si tuviera que quedarse con la mitad del proyecto, escoja la parte que haría por gusto.',
  ],
  trip: [
    'Haga cuentas del tiempo, la plata y la compañía que tendría al llegar.',
    'Pregúntele a alguien que ya viva allí qué fue lo más difícil.',
    'Imagine un día normal allá, desde que se levanta hasta que vuelve a la casa.',
    'Haga una lista de lo que gana al irse y de lo que se llevaría igual a cualquier parte.',
  ],
  study: [
    'Explíquele a alguien lo que aprendió, sin mirar los apuntes. Así verá qué falta.',
    'Pida que le señalen un solo error y corríjalo en el próximo intento.',
    'Haga una tarea real de esa área antes de comprometerse con todo el programa.',
    'Piense si querría aprenderlo aunque no le dieran un título.',
  ],
  friends: [
    'Mire en qué momentos de la semana sí hay gente cerca y empiece por ahí.',
    'Escríbale hoy a una persona con la que ya se lleve bien, aunque hablen poco.',
    'Invite a alguien a un plan corto y sencillo, como un café o una caminata.',
    'Busque un grupo alrededor de algo que ya le guste y vaya varias veces. La confianza llega de verse seguido.',
  ],
  talk: [
    'Separe lo que de verdad le dijeron de lo que usted entendió.',
    'Empiece por lo que siente, en una frase corta, y después pregunte cómo lo ve la otra persona.',
    'Escriba en dos líneas lo que quiere decir y pida una sola cosa.',
    'Decida antes de hablar qué es lo más importante para usted y dígalo de primero.',
  ],
  choice: [
    'Busque el dato que más podría cambiar su decisión.',
    'Hable con la persona a la que también le afecta esa decisión.',
    'Pruebe durante un día la parte que se puede deshacer y vea qué le cuesta.',
    'Escoja como si no tuviera que darle explicaciones a nadie y vea qué opción queda.',
  ],
  day: [
    'Al final del día, compare lo que esperaba por la mañana con lo que pasó.',
    'En su próxima conversación, escuche hasta el final antes de responder.',
    'Haga hoy la parte más pequeña de eso que ha ido dejando para después.',
    'Fíjese en qué momento del día se siente mejor y qué está haciendo.',
  ],
}
const column = {
  verify: 0, learn: 0, limit: 0, bond: 1, care: 1, speak: 1,
  act: 2, move: 2, pace: 2, free: 3, enjoy: 3, listen: 3, trust: 3,
}
export function situation(topic, tag) {
  return scenarios[topic]?.[column[tag]]
}

// Keep a specific association only when the question supports it. A keyword
// is one possible reading of the card, not evidence about the person's life.
export const keyContexts = [
  [/\blegal/i, /\b(?:legal|judicial|jur[ií]dic|abogad|juicio|demanda|tribunal|contrato|ley)/i],
  [/figura (paterna|materna)|influencias? (masculina|femenina)/i, /familia|padre|madre|papá|mamá|matern|patern|masculin|femenin/i],
  [/drogas|alcohol/i, /drogas|alcohol|adicci[oó]n|consumo/i],
]
