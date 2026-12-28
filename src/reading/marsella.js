// Interpretaciones originales para La Mesa Roja. El marco de observación
// toma como referencia la escuela de Jodorowsky y Costa, junto a la lectura abierta de Ben-Dov.
export const marsellaSources = [
  ['CBD Tarot de Marseille · imágenes de Yoav Ben-Dov', 'https://cbdtarot.com/about/share-and-use/'],
  ['Escuela gratuita de tarot de Jodorowsky · índice', 'https://laviainterior.com/escuela-gratuita-de-tarot-iniciatico/'],
  ['Yoav Ben-Dov · lectura abierta', 'https://cbdtarot.com/'],
  ['Jodorowsky y Marianne Costa · La vía del tarot', 'https://www.siruela.com/archivos/Catalogos/Lista2013.pdf#page=13'],
]
const majors = [
  ['El Mago','Recursos disponibles y comienzo','La dispersión puede impedir que una habilidad se convierta en obra.','La mesa reúne herramientas y la mano levanta una vara. Observe qué recurso tiene ya a mano.'],
  ['La Papisa','Gestación y saber interior','Guardar silencio demasiado tiempo puede detener una decisión.','El libro abierto sobre las rodillas invita a estudiar y dejar madurar lo que aún no está listo.'],
  ['La Emperatriz','Creatividad y expresión','La creatividad puede quedarse en ideas sin encontrar salida.','El águila y el cetro acompañan una figura que reúne pensamiento y capacidad de crear.'],
  ['El Emperador','Estructura y estabilidad','La necesidad de control puede endurecer los límites.','El trono y las piernas cruzadas sugieren una base firme. Pregunte qué estructura necesita sostener.'],
  ['El Papa','Transmisión y orientación','Una autoridad puede imponer su criterio o perder credibilidad.','La bendición y las figuras inferiores muestran el intercambio entre quien enseña y quien aprende.'],
  ['El Enamorado','Elección y vínculos','La presión ajena puede dificultar una elección propia.','Las figuras se miran en distintas direcciones bajo el arco de Cupido. Observe hacia dónde se orienta cada una.'],
  ['El Carro','Dirección y avance','El impulso sin coordinación puede llevar a perder el rumbo.','El conductor está sobre un carro con dos caballos. Importa cómo se coordinan fuerzas distintas.'],
  ['La Justicia','Medida y responsabilidad','Un juicio rígido puede ignorar circunstancias importantes.','La espada y la balanza reúnen decisión y evaluación. Mire qué necesita ser sopesado.'],
  ['El Ermitaño','Prudencia y experiencia','El aislamiento puede prolongarse más de lo necesario.','La lámpara ilumina una parte del camino. La experiencia ayuda a avanzar paso a paso.'],
  ['La Rueda de la Fortuna','Ciclos y cambio','Aferrarse a una posición puede dificultar el giro de las circunstancias.','La rueda y su manivela muestran movimiento. Distinga lo que cambia de lo que puede accionar.'],
  ['La Fuerza','Dominio consciente de la energía','La tensión entre impulso y control puede agotar.','Las manos sobre la boca del animal sugieren una fuerza que se relaciona con el instinto.'],
  ['El Colgado','Pausa y cambio de perspectiva','Una espera prolongada puede convertirse en inmovilidad.','La figura suspendida invierte la perspectiva habitual. Observe qué se ve al detenerse.'],
  ['Arcano XIII','Transformación y cierre','Resistirse a cerrar una etapa puede mantener algo agotado.','El esqueleto y la guadaña cortan formas en el suelo. La imagen habla de transformación, sin anunciar una muerte literal.'],
  ['La Templanza','Intercambio y ajuste','La falta de medida puede interrumpir el intercambio.','El líquido pasa de un recipiente a otro. Pregunte qué necesita circular con mayor calma.'],
  ['El Diablo','Deseo y energía material','Un apego puede estrechar el margen de elección.','Las figuras atadas y la figura central permiten observar deseo, poder y vínculos.'],
  ['La Casa Dios','Apertura y ruptura de estructuras','Una sacudida puede dejar a la vista una tensión pendiente.','La parte alta de la torre se abre y caen figuras. Observe qué se libera al cambiar una estructura.'],
  ['La Estrella','Generosidad y confianza','Dar sin atender las propias necesidades puede desgastar.','La figura vierte agua sobre tierra y agua bajo las estrellas. El gesto conecta recursos y entorno.'],
  ['La Luna','Imaginación y sensibilidad','La incertidumbre puede hacer confundir una impresión con un hecho.','Los animales y el crustáceo aparecen bajo la luna. Observe las respuestas instintivas ante lo incierto.'],
  ['El Sol','Claridad y encuentro','La búsqueda de aprobación puede opacar el propio criterio.','Dos figuras se acercan bajo el sol. La escena invita a mirar cómo se comparte la claridad.'],
  ['El Juicio','Llamado y renovación','Una decisión postergada puede necesitar una revisión sincera.','La trompeta despierta a las figuras. Pregunte qué asunto pide una respuesta.'],
  ['El Mundo','Integración y realización','El deseo de completar todo puede impedir reconocer lo logrado.','La figura central está rodeada por una corona y cuatro seres. Observe cómo se relaciona el conjunto.'],
  ['El Loco','Movimiento libre y potencial','Avanzar sin dirección puede dejar recursos atrás.','El caminante lleva un atado y un bastón mientras un animal se acerca. Observe su rumbo y su equipaje.'],
]
// Los temas numéricos siguen los títulos del índice aportado.
const ranks = [
  ['Potencial','Una posibilidad está disponible para desarrollarse'],
  ['Acumulación','Dos fuerzas se reúnen y preparan el desarrollo'],
  ['Estallido','Lo reunido puede expresarse como creación o ruptura'],
  ['Seguridad','Lo construido busca una base estable'],
  ['Tentación','Un deseo de cambio pone a prueba lo establecido'],
  ['Belleza','Las partes se reflejan y buscan una relación armónica'],
  ['Tentación de actuar','La energía disponible pide elegir cómo continuar'],
  ['Perfección','La organización alcanza una forma completa en su ámbito'],
  ['Crisis','Una tensión puede abrir paso a una nueva construcción'],
  ['Cierre','Un ciclo culmina y prepara el siguiente'],
  ['Aprendizaje','Una figura observa y ensaya'],
  ['Movimiento','Una figura lleva su impulso al terreno de la acción'],
  ['Cuidado','Una figura cultiva y administra su capacidad'],
  ['Dirección','Una figura asume responsabilidad por sus recursos'],
]
const suits = {
  oros: ['Oros','los recursos y el cuerpo','la seguridad material'],
  copas: ['Copas','los afectos y los vínculos','la expresión emocional'],
  espadas: ['Espadas','las ideas y las decisiones','la claridad al comunicar'],
  bastos: ['Bastos','la acción y la creatividad','la iniciativa cotidiana'],
}
const names = ['As','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Sota','Caballero','Reina','Rey']
export function marsellaCards() {
  const major = majors.map(([title, keys, reverse, scene], i) => ({
    number: i + 1, title, image: '/images/marsella/' + (i + 1) + '.jpg', tradition: 'marsella', scene,
    upright: { keys, meaning: keys + '. ' + scene },
    reversed: { keys: reverse, meaning: reverse },
  }))
  const minor = Object.entries(suits).flatMap(([suit, [label, field, focus]], si) => names.map((rank, ri) => {
    const number = 23 + si * 14 + ri
    const [theme, action] = ranks[ri]
    const keys = theme + ' · ' + label
    const meaning = action + ' en relación con ' + field + '. La lectura se centra en ' + focus + '.'
    const reverse = 'La dificultad para sostener ' + focus + ' puede expresar ' + theme.toLowerCase() + ' de forma desequilibrada. Revise qué necesita ajustar.'
    return { number, title: rank + ' de ' + label, suit, tradition: 'marsella', image: '/images/marsella/' + number + '.jpg',
      upright: { keys, meaning }, reversed: { keys: theme + ' en tensión', meaning: reverse } }
  }))
  return [...major, ...minor]
}
export function marsellaMeaning(card) {
  const face = card.inverted ? card.reversed : card.upright
  return { author: 'Tradición de Marsella', location: 'Escuela gratuita', href: marsellaSources[1][1], note: face.meaning }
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
    (reversed ? 'revisar cómo se expresa ' : 'observar cómo se desarrolla ') +
    ranks[(card.number - 23) % 14][0].toLowerCase() + ' en ' + suits[card.suit][0].toLowerCase()
  const next = 'Al ' + action + ', conviene considerar *.'
  return [action, next, 'act']
}
