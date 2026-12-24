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
    ['talk', /\b(deci[r]|habl|convers|mensaje para|escribirle|explicar|amistad|amig[ao])/],
    ['choice', /\b(elegir|decis|decid|opcion|conviene|arriesg|camino elijo|dar el paso)/],
    ['day', /\b(hoy|del dia|para el dia|esta semana|manana)\b/],
  ]
  return tests.find(([,re]) => re.test(q))?.[0]
}

// Four kinds of question: look for evidence, clarify a relationship,
// weigh a choice, or understand a need. The pivot card picks the column.
const scenarios = {
  return: [
    '¿Qué ha cambiado en la razón por la que se separaron, aparte de las ganas de volver?',
    'Si volvieran a hablar, ¿qué acuerdo necesitarías escuchar con palabras claras?',
    'Imagina la primera diferencia después del reencuentro. ¿Qué harías esta vez para que acabara de otra manera?',
    '¿Echas de menos a esa persona tal como es hoy o a quien eras tú en esa relación?',
  ],
  others: [
    'Distingue una frase que esa persona sí dijo de la conclusión que sacaste al escucharla.',
    'Puedes preguntarle «¿Cómo viviste tú ese momento?» y dejar que la respuesta te sorprenda.',
    'Una invitación que admita un no te dará más información que insistir en descifrar sus silencios.',
    '¿Qué cambiaría para ti saber lo que siente esa persona y qué podrías decidir aun sin saberlo?',
  ],
  chores: [
    'Al hacer la cuenta de las tareas de casa, incluye quién se da cuenta de que algo falta y quién se encarga de reponerlo.',
    'Prueben un acuerdo de una semana en el que cada cual se encargue de una tarea completa, sin recordatorios.',
    'Intercambien una tarea durante unos días y después comparen el tiempo que en realidad les llevó.',
    '¿En qué momento de la semana notas que la casa te pide más tiempo del que puedes darle?',
  ],
  enterprise: [
    '¿Quién pagaría por la primera versión de lo que ofreces, además de decir que le gusta?',
    'Antes de cerrar un trato, pide a cada parte que describa qué va a entregar y qué espera recibir.',
    'Prueba con un encargo pequeño y cuenta también las horas de preparación que nadie te paga.',
    '¿Te entusiasma el oficio que harías cada día o, sobre todo, la libertad que imaginas al trabajar por tu cuenta?',
  ],
  job: [
    '¿Qué condición del puesto te haría cambiar de opinión si la conocieras hoy?',
    'Pide un ejemplo de cómo se organiza el equipo cuando hay más trabajo del que cabe en la jornada.',
    'Compara un martes cualquiera en las dos opciones, incluido el trayecto y la hora de salida.',
    'Si la paga fuera la misma, ¿seguirías queriendo hacer ese cambio?',
  ],
  team: [
    'En el próximo reparto, cuenta también las horas de revisar y corregir el trabajo de otros.',
    'Pregunten «¿Quién se hace cargo de esta parte si el plazo se mueve?» antes de dar el reparto por cerrado.',
    'Elijan una entrega pequeña, una persona que la prepare y otra que pueda darla por terminada.',
    '¿Qué tarea sigues asumiendo porque te costaría ver que alguien la hace de otra manera?',
  ],
  work: [
    'Comprueba qué criterio se usará para valorar tu trabajo antes de dedicarle más horas.',
    'Una conversación útil en el trabajo podría empezar con «¿Qué debería dejar pendiente para hacer bien esto?»',
    'Elige qué tarea laboral vale una hora más de tu día y a cuál se la quitarías.',
    'Al acabar la jornada, distingue el cansancio por el volumen de trabajo del que te deja no poder decidir cómo hacerlo.',
  ],
  love: [
    '¿Qué gesto se ha repetido lo suficiente para confiar en él, incluso sin una promesa?',
    'Prueba a decir «Esto es lo que yo quiero compartir. ¿Qué te gustaría a ti?»',
    'Si el vínculo siguiera tal como está hoy durante unos meses, ¿seguirías eligiéndolo?',
    '¿Qué te sostiene hoy en ese vínculo y qué estás confiando en recibir algún día?',
  ],
  family: [
    '¿Qué parte de esa responsabilidad familiar te pidieron y cuál asumiste sin que se hablara?',
    'En casa podrías decir «Puedo ocuparme de esto, pero necesito que el resto lo acordemos entre todos».',
    'Prueba a cambiar un solo acuerdo familiar durante una semana antes de darlo por definitivo.',
    '¿Seguirías cumpliendo ese papel en tu familia si nadie se sintiera decepcionado al verte cambiar?',
  ],
  money: [
    'Incluye en la cuenta los gastos que reaparecen al mes siguiente.',
    'Aclaren por escrito qué parte es un regalo, un gasto compartido o una cantidad que se espera recuperar.',
    'Compara el coste de decidir ahora con el de esperar al próximo ingreso.',
    '¿Qué necesidad esperas resolver con ese dinero una vez que haya pasado la satisfacción de tenerlo?',
  ],
  project: [
    '¿Qué tendría que pasar en una prueba pequeña para que valiera la pena dedicarle otro mes al proyecto?',
    'Enséñale una primera versión a alguien y pídele que describa para qué le serviría.',
    'Haz primero la parte del proyecto de la que más dudas. El resultado puede cambiar el resto del plan.',
    'Si tuvieras que recortar el proyecto a la mitad, ¿qué parte conservarías incluso sin reconocimiento?',
  ],
  trip: [
    'Mira el tiempo, el coste y la compañía con los que contarías al llegar.',
    'Pregunta a alguien que ya esté allí qué le costó más de lo que había previsto.',
    'Antes de decidir, imagina un día normal allí, desde que te levantas hasta que vuelves a casa.',
    '¿Qué ganas al irte y qué dificultad podría viajar contigo al nuevo lugar?',
  ],
  study: [
    'Comprueba lo aprendido intentando explicárselo sin apuntes a otra persona.',
    'Pide que te señalen un solo error que puedas corregir en el próximo intento.',
    'Prueba una tarea real de esa área antes de comprometerte con todo el programa.',
    '¿Seguirías queriendo aprender eso aunque nadie te diera un título por hacerlo?',
  ],
  talk: [
    '¿Qué frase escuchaste realmente y qué parte estás completando tú?',
    'Puedes empezar con «Quiero comprobar que entendí bien lo que me dijiste».',
    'Escribe lo que quieres decir en dos líneas y deja una sola petición que se pueda contestar.',
    '¿Qué respuesta temes escuchar y cómo podrías dejar espacio para una diferente?',
  ],
  choice: [
    '¿Qué dato concreto cambiaría tu elección si lo conocieras hoy?',
    '¿Quién tendría que asumir una consecuencia de esa elección sin haber participado en ella?',
    'Ensaya durante un día la parte reversible de esa elección y observa qué cuesta más de lo previsto.',
    '¿Qué opción seguirías prefiriendo si no tuvieras que justificarla ante nadie?',
  ],
  day: [
    'Al final del día, compara lo que imaginabas por la mañana con lo que de verdad pasó.',
    'En tu próxima conversación, espera un instante antes de ofrecerte a resolver algo.',
    'Antes de acabar el día, haz la parte más pequeña que te permita comprobar si merece otro intento.',
    'Al cerrar el día, recuerda en qué momento dejaste de mirar la hora y qué estabas haciendo.',
  ],
}
const column = {
  verify: 0, learn: 0, limit: 0, bond: 1, care: 1, speak: 1,
  act: 2, move: 2, pace: 2, free: 3, enjoy: 3, listen: 3, trust: 3,
}
export function situation(topic, tag) {
  return scenarios[topic]?.[column[tag]]
}
