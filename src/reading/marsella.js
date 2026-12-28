// Interpretaciones originales para La Mesa Roja. El marco de observación
// toma como referencia la escuela de Jodorowsky y Costa, junto a la lectura abierta de Ben-Dov.
export const marsellaSources = [
  ['CBD Tarot de Marseille · imágenes de Yoav Ben-Dov', 'https://cbdtarot.com/about/share-and-use/'],
  ['Escuela gratuita de tarot de Jodorowsky · índice', 'https://laviainterior.com/escuela-gratuita-de-tarot-iniciatico/'],
  ['Yoav Ben-Dov · lectura abierta', 'https://cbdtarot.com/'],
  ['Jodorowsky y Marianne Costa · La vía del tarot', 'https://www.siruela.com/archivos/Catalogos/Lista2013.pdf#page=13'],
  ['Claves de los arcanos menores · Divinarum', 'https://www.divinarum.com/es/tarot/arcanos-menores'],
]
// Frases originales para la lectura de La Mesa Roja. Las columnas de respuesta
// separan lo que la carta puede aportar, lo que complica el asunto y una causa
// posible. Así una posición de recursos no convierte la inversión en consejo.
const majors = [
 ['El Mago','Recursos disponibles y comienzo','La dispersión puede impedir que una habilidad se convierta en obra.','La mesa reúne herramientas y la mano levanta una vara.','la posibilidad de convertir lo que ya tiene en un primer paso','la habilidad para empezar con los medios disponibles','dispersarse entre varias opciones o prometer más de lo que puede sostener','empezar con entusiasmo sin elegir qué va a mantener'],
 ['La Papisa','Gestación y saber interior','Guardar silencio demasiado tiempo puede detener una decisión.','El libro abierto sobre las rodillas invita a estudiar y dejar madurar lo que aún no está listo.','un saber que todavía se está formando','la paciencia para observar antes de decidir','esperar certeza total o reservarse lo que necesita expresar','guardar silencio o aplazar una decisión hasta tener todas las respuestas'],
 ['La Emperatriz','Creatividad y expresión','La creatividad puede quedarse en ideas sin encontrar salida.','El águila y el cetro acompañan una figura que reúne pensamiento y capacidad de crear.','una idea que busca expresión concreta','la facilidad para imaginar y comunicar una posibilidad','quedarse en la idea sin terminar de expresarla','abrir nuevas posibilidades sin llevar una de ellas a la práctica'],
 ['El Emperador','Estructura y estabilidad','La necesidad de control puede endurecer los límites.','El trono y las piernas cruzadas sugieren una base firme.','una estructura que busca orden y estabilidad','la capacidad de poner límites y sostener un plan','convertir el orden en control rígido','repetir una regla conocida aunque ya no resuelva el problema'],
 ['El Papa','Transmisión y orientación','Una autoridad puede imponer su criterio o perder credibilidad.','La bendición y las figuras inferiores muestran el intercambio entre quien enseña y quien aprende.','una enseñanza o regla que influye en la elección','la experiencia de aprender de otros y transmitir lo que sirve','seguir una norma por lealtad aunque haya dejado de servir','aplicar una regla aprendida sin volver a examinarla'],
 ['El Enamorado','Elección y vínculos','La presión ajena puede dificultar una elección propia.','Las figuras se miran en distintas direcciones bajo el arco de Cupido.','una elección atravesada por deseos y expectativas','la capacidad de reconocer varias opciones y los vínculos implicados','decidir según la aprobación de otras personas','dar más peso a las expectativas ajenas que al deseo propio'],
 ['El Carro','Dirección y avance','El impulso sin coordinación puede llevar a perder el rumbo.','El conductor está sobre un carro con dos caballos.','un avance que necesita rumbo y coordinación','la voluntad para avanzar hacia una meta','acelerar antes de coordinar prioridades','avanzar con impulsos que tiran en direcciones distintas'],
 ['La Justicia','Medida y responsabilidad','Un juicio rígido puede ignorar circunstancias importantes.','La espada y la balanza reúnen decisión y evaluación.','una decisión que pide medir sus consecuencias','el criterio para sopesar responsabilidades','aplicar una regla sin considerar las circunstancias','intentar resolver con un juicio tajante algo que requiere medida'],
 ['El Ermitaño','Prudencia y experiencia','El aislamiento puede prolongarse más de lo necesario.','La lámpara ilumina una parte del camino.','un avance lento que busca perspectiva','la experiencia para avanzar paso a paso','aislarse o esperar más de lo necesario','retirarse para entender, pero no volver a entrar en la situación'],
 ['La Rueda de la Fortuna','Ciclos y cambio','Aferrarse a una posición puede dificultar el giro de las circunstancias.','La rueda y su manivela muestran movimiento.','un ciclo que cambia las posiciones','la flexibilidad para responder a circunstancias cambiantes','esperar que el ciclo cambie por sí solo','esperar un giro externo sin usar el margen de acción disponible'],
 ['La Fuerza','Dominio consciente de la energía','La tensión entre impulso y control puede agotar.','Las manos sobre la boca del animal sugieren una fuerza que se relaciona con el instinto.','una relación que busca equilibrar impulso y control','la capacidad de tratar el impulso con paciencia','gastar fuerzas intentando dominar cada reacción','oscilar entre contenerse demasiado y reaccionar con fuerza'],
 ['El Colgado','Pausa y cambio de perspectiva','Una espera prolongada puede convertirse en inmovilidad.','La figura suspendida invierte la perspectiva habitual.','una pausa que permite mirar desde otro ángulo','la disposición a considerar lo que antes quedaba fuera','convertir la pausa en aplazamiento','esperar una perspectiva distinta sin cambiar la respuesta'],
 ['Arcano XIII','Transformación y cierre','Resistirse a cerrar una etapa puede mantener algo agotado.','El esqueleto y la guadaña cortan formas en el suelo. La imagen habla de transformación, sin anunciar una muerte literal.','el cierre de una etapa o una forma de actuar','la capacidad de retirar lo agotado para dejar lugar a otra cosa','prolongar algo que ya no funciona','volver a una forma conocida después de que dejó de servir'],
 ['La Templanza','Intercambio y ajuste','La falta de medida puede interrumpir el intercambio.','El líquido pasa de un recipiente a otro.','un intercambio que necesita una medida más clara','la capacidad de conversar y ajustar sin romper el vínculo','ceder demasiado o evitar una conversación incómoda','adaptarse tanto a los demás que se posterga el propio ajuste'],
 ['El Diablo','Deseo y energía material','Un apego puede estrechar el margen de elección.','Las figuras atadas y la figura central permiten observar deseo, poder y vínculos.','un deseo intenso junto con los vínculos que lo acompañan','la fuerza para reconocer el deseo y decidir cómo usarlo','quedar atado a algo que ofrece alivio inmediato','repetir algo que alivia a corto plazo aunque luego limite la elección'],
 ['La Casa Dios','Apertura y ruptura de estructuras','Una sacudida puede dejar a la vista una tensión pendiente.','La parte alta de la torre se abre y caen figuras.','una estructura que ya no contiene lo que ocurre','la capacidad de reconocer una tensión y reorganizarse','esperar a que una crisis obligue a cambiar','mantener una estructura agrietada hasta que la tensión estalla'],
 ['La Estrella','Generosidad y confianza','Dar sin atender las propias necesidades puede desgastar.','La figura vierte agua sobre tierra y agua bajo las estrellas.','una disposición a compartir que necesita medida','la confianza para compartir sin descuidar lo propio','dar más de lo que puede reponer','ofrecer ayuda o recursos sin reservar lo necesario'],
 ['La Luna','Imaginación y sensibilidad','La incertidumbre puede hacer confundir una impresión con un hecho.','Los animales y el crustáceo aparecen bajo la luna.','una percepción sensible ante algo incierto','la capacidad de percibir matices y atender la imaginación','tomar una impresión como si ya fuera un hecho','responder a suposiciones antes de comprobar qué sabe'],
 ['El Sol','Claridad y encuentro','La búsqueda de aprobación puede opacar el propio criterio.','Dos figuras se acercan bajo el sol.','una claridad que crece en el encuentro con otros','la posibilidad de hablar con claridad y construir confianza','esperar aprobación antes de confiar en su criterio','buscar validación externa antes de reconocer lo que ya ve'],
 ['El Juicio','Llamado y renovación','Una decisión postergada puede necesitar una revisión sincera.','La trompeta despierta a las figuras.','un asunto pendiente que pide respuesta','la disposición a escuchar una llamada y revisar lo pendiente','aplazar la respuesta por temor a sus consecuencias','dejar una decisión pendiente hasta que la presión se acumula'],
 ['El Mundo','Integración y realización','El deseo de completar todo puede impedir reconocer lo logrado.','La figura central está rodeada por una corona y cuatro seres.','una etapa de integración y culminación','la capacidad de reunir lo aprendido y reconocer lo conseguido','seguir corrigiendo algo que ya está completo','evitar cerrar una etapa hasta sentirse completamente preparado'],
 ['El Loco','Movimiento libre y potencial','Avanzar sin dirección puede dejar recursos atrás.','El caminante lleva un atado y un bastón mientras un animal se acerca.','un movimiento abierto que todavía busca dirección','la capacidad de explorar y adaptarse a lo que encuentra','avanzar sin mirar qué recursos o compromisos deja atrás','volver a empezar sin incorporar lo aprendido en el intento anterior'],
]
// Los temas numéricos siguen los títulos del índice aportado.
const ranks = [
 ['Potencial','Una posibilidad está disponible para desarrollarse','un impulso nuevo que todavía necesita forma','la fuerza para iniciar algo','esperar a que todo esté listo para empezar','dar un primer paso sin exigir un resultado perfecto','empezar con un paso pequeño'],
 ['Acumulación','Dos fuerzas se reúnen y preparan el desarrollo','dos opciones o fuerzas que todavía buscan acuerdo','la capacidad de combinar recursos y perspectivas','quedarse entre dos opciones sin probar un rumbo','mantener dos posibilidades abiertas para no elegir','elegir qué posibilidad probar primero'],
 ['Estallido','Lo reunido puede expresarse como creación o ruptura','una iniciativa que empieza a tomar forma','la capacidad de convertir una idea en avance','expandirse antes de consolidar lo que ya comenzó','abrir otro frente antes de terminar el primero','terminar una parte antes de abrir otra'],
 ['Seguridad','Lo construido busca una base estable','una base que puede sostener lo conseguido','la capacidad de crear estabilidad y continuidad','aferrarse a una rutina que ya no ayuda','repetir una fórmula conocida porque ofrece seguridad','ajustar una rutina que ya se volvió rígida'],
 ['Tentación','Un deseo de cambio pone a prueba lo establecido','una tensión que obliga a revisar lo establecido','el valor para reconocer lo que pide cambiar','responder a la fricción como si fuera una lucha','reaccionar al desacuerdo antes de entenderlo','nombrar el desacuerdo que impide avanzar'],
 ['Belleza','Las partes se reflejan y buscan una relación armónica','un ajuste que permite reconocer lo que sí avanza','la capacidad de equilibrar el esfuerzo y sus resultados','esperar aprobación o armonía antes de avanzar','postergar una decisión hasta que todas las partes estén conformes','reconocer un avance concreto sin esperar aprobación'],
 ['Tentación de actuar','La energía disponible pide elegir cómo continuar','una acción que necesita dirección para dar resultado','la decisión de sostener un rumbo','confundir insistencia con progreso','repetir la misma acción aunque el resultado no cambie','elegir un rumbo y sostenerlo'],
 ['Perfección','La organización alcanza una forma completa en su ámbito','un sistema que puede organizar lo que está en marcha','la habilidad para ordenar y completar tareas','hacer demasiadas cosas en paralelo','complicar la tarea para evitar darla por terminada','ordenar las tareas por prioridad'],
 ['Crisis','Una tensión puede abrir paso a una nueva construcción','una presión que puede obligar a cambiar de forma','la resistencia para atravesar una etapa exigente','seguir por resistencia cuando el esfuerzo ya se agotó','aguantar más de la cuenta para no reconocer un límite','poner un límite al esfuerzo antes del desgaste'],
 ['Cierre','Un ciclo culmina y prepara el siguiente','un ciclo que llega a su límite y deja experiencia','la capacidad de cerrar y aprovechar lo aprendido','cargar las mismas obligaciones al comenzar otra etapa','seguir llevando una carga cuando el ciclo ya terminó','cerrar una tarea y dejar la carga que ya terminó'],
 ['Aprendizaje','La figura explora su capacidad y duda entre observar más o ensayar una acción','una figura que aprende probando y observando','la curiosidad para aprender y ensayar','probar posibilidades sin elegir una para practicar','empezar de nuevo cada vez que aparece una dificultad','elegir algo concreto para practicar'],
 ['Movimiento','La figura lleva al mundo una capacidad adquirida','un impulso que pide convertirse en acción','el empuje para empezar con energía','actuar con intensidad y perder continuidad cuando baja la novedad','arrancar con fuerza y cambiar de rumbo antes de sostener el cambio','sostener un rumbo cuando pase el entusiasmo inicial'],
 ['Cuidado','La figura conoce y administra su ámbito','una capacidad que puede cuidarse y sostenerse','la capacidad de cuidar y mantener lo que importa','cuidar o controlar tanto que no deja crecer','hacer por los demás lo que también necesitan aprender a sostener','cuidar lo importante sin hacer todo por los demás'],
 ['Dirección','La figura asume responsabilidad por lo que domina','un criterio que puede dirigir recursos y decisiones','la experiencia para decidir y asumir responsabilidad','querer controlar cada detalle y perder flexibilidad','mantener el control aunque el contexto ya haya cambiado','dirigir con claridad y permitir ajustes'],
]
const suits = {
  oros: ['Oros','los recursos, el cuerpo y el trabajo cotidiano','los recursos y las tareas concretas'],
  copas: ['Copas','los afectos, la receptividad y los vínculos','los afectos y la vida compartida'],
  espadas: ['Espadas','las ideas, las palabras y las decisiones','las ideas y la comunicación'],
  bastos: ['Bastos','el deseo, la creatividad y la acción','sus proyectos y su trabajo creativo'],
}
const names = ['As','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Sota','Caballero','Reina','Rey']
export function marsellaCards() {
  const major = majors.map(([title, keys, reverse, scene, direct, resource, challenge, cause], i) => ({
    number: i + 1, title, image: '/images/marsella/' + (i + 1) + '.jpg', tradition: 'marsella', scene,
    upright: { keys, meaning: keys + '. ' + direct + '. A favor, ' + resource + '. El riesgo es ' + cause + '.' },
    reversed: { keys: reverse, meaning: reverse + ' La dificultad puede aparecer al ' + cause + '.' },
  }))
  const minor = Object.entries(suits).flatMap(([suit, [label, field, focus]], si) => names.map((rank, ri) => {
    const number = 23 + si * 14 + ri
    const [theme, , direct, strength, shadow, cause] = ranks[ri]
    const keys = theme + ' · ' + label + ' · ' + direct
    const meaning = theme + ': ' + direct + ' en ' + field + '. Su recurso es ' + strength + ' en ' + focus + '.'
    const reverse = theme + ' en tensión: ' + shadow + ' en ' + field + '. La repetición puede sostenerse cuando se tiende a ' + cause + '.'
    return { number, title: rank + ' de ' + label, suit, tradition: 'marsella', image: '/images/marsella/' + number + '.jpg',
      upright: { keys, meaning }, reversed: { keys: theme + ' en tensión', meaning: reverse } }
  }))
  return [...major, ...minor]
}

const majorResponse = card => {
  const row = majors[card.number - 1]
  return row && { direct: row[4], resource: row[5], challenge: row[6], cause: 'la tendencia a ' + row[7], shadow: 'la dificultad de ' + row[7] }
}

// Response phrases follow the card's rank and suit, then the spread position.
// Marseille pip cards have no single fixed scene, so they combine the number's
// stage with the suit's field instead of borrowing Rider–Waite illustrations.
export function marsellaResponse(card, mode = 'direct') {
  if (card?.tradition !== 'marsella') return null
  if (card.number <= 22) return majorResponse(card)?.[mode] || majorResponse(card)?.direct || null
  const rank = ranks[(card.number - 23) % 14]
  const suit = suits[card.suit]
  if (!rank || !suit) return null
  const area = suit[2]
  if (mode === 'resource') return rank[3] + ' en ' + area
  if (mode === 'challenge') return rank[4] + ' en ' + area
  if (mode === 'cause') return 'la tendencia a ' + rank[5]
  if (mode === 'shadow') return rank[4] + ' en ' + area
  return rank[2] + ' en ' + suit[1]
}
export function marsellaMeaning(card) {
  const face = card.inverted ? card.reversed : card.upright
  return { author: 'Tradición de Marsella', location: 'Lectura simbólica', href: marsellaSources[1][1], note: face.meaning }
}

// Acciones breves para enlazar cartas en una tirada.
const majorActions = [
 ['usar los recursos disponibles','reunir la atención antes de actuar'],
 ['estudiar antes de revelar lo aprendido','dar salida a lo que lleva tiempo guardado'],
 ['dar forma a una idea creativa','encontrar una salida para la creatividad retenida'],
 ['establecer límites que den estabilidad','aflojar un control demasiado rígido'],
 ['transmitir lo aprendido con cuidado','revisar el uso de la autoridad'],
 ['elegir con conciencia de los vínculos','separar el deseo propio de la presión ajena'],
 ['coordinar las fuerzas para avanzar','recuperar el rumbo antes de acelerar'],
 ['sopesar las consecuencias de una decisión','considerar lo que un juicio rígido deja fuera'],
 ['avanzar al ritmo que permite la experiencia','revisar cuánto aislamiento resulta útil'],
 ['reconocer el giro de las circunstancias','soltar una posición que ya está cambiando'],
 ['manejar el impulso con atención','dar descanso a la tensión acumulada'],
 ['mirar la situación desde otra perspectiva','revisar una espera que se prolonga'],
 ['cerrar una forma de actuar agotada','reconocer la resistencia a un cierre'],
 ['ajustar el intercambio entre dos partes','recuperar la medida en lo que se comparte'],
 ['reconocer el deseo y sus vínculos','recuperar margen ante un apego'],
 ['observar lo que revela una ruptura','revisar la tensión bajo una estructura'],
 ['compartir recursos con confianza','reservar recursos para cuidarse'],
 ['distinguir las impresiones de los hechos','dar tiempo a una emoción incierta'],
 ['compartir lo que se entiende con claridad','recuperar el criterio propio'],
 ['responder a una decisión pendiente','revisar lo que se ha postergado'],
 ['integrar lo que se ha conseguido','reconocer lo que ya está completo'],
 ['explorar un camino abierto','dar dirección a un movimiento disperso'],
]
export function marsellaProfile(card) {
  const reversed = Number(Boolean(card.inverted))
  const action = card.number <= 22 ? majorActions[card.number - 1][reversed] :
    (reversed ? 'revisar si puede ' : '') + ranks[(card.number - 23) % 14][6] + ' en ' + suits[card.suit][2]
  const next = 'Al ' + action + ', conviene considerar *.'
  return [action, next, 'act']
}
