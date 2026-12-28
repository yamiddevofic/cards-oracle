// Tantric numerology as it is taught in Kundalini Yoga. Five numbers come out
// of a birth date. Every sum is reduced until it falls between 1 and 11: ten
// and eleven stay, and 22 or 33 are not kept apart as «master numbers».
export const numberSources = [
  ['3HO · Yogic Numerology', 'https://www.3ho.org/library/yogic-numerology/'],
  ['Yoga Today · Tantric Numerology', 'https://www.yogatoday.com/blog/use-tantric-numerology-to-explore-your-souls-desire'],
]

const digits = text => [...String(text)].reduce((sum, digit) => sum + Number(digit), 0)

// The reduction, with every step it took: '1 + 9 + 8 + 6 = 24 → 2 + 4 = 6'.
export function reduce(text) {
  const written = String(text)
  let sum = digits(written)
  const steps = [[...written].map(Number).join(' + ') + ' = ' + sum]
  while (sum > 11) {
    const next = digits(sum)
    steps.push([...String(sum)].join(' + ') + ' = ' + next)
    sum = next
  }
  // The day 10 and the month 11 are already between 1 and 11.
  const plain = Number(written)
  if (written.length <= 2 && plain >= 1 && plain <= 11) return { value: plain, steps: [String(plain)] }
  return { value: sum, steps }
}

export const places = [
  { id: 'alma', name: 'Alma', from: 'El día en que nació', short: 'Lo que nutre su interior',
    about: 'Habla de la relación con usted: lo que le alimenta por dentro y lo que necesita escuchar para sentirse en paz.' },
  { id: 'karma', name: 'Karma', from: 'El mes en que nació', short: 'Cómo se relaciona con el mundo',
    about: 'Habla del trato con los demás y con lo externo: los obstáculos que se repiten y la lección que traen.' },
  { id: 'don', name: 'Don', from: 'Las dos últimas cifras del año', short: 'Lo que le sale con naturalidad',
    about: 'Es un talento que viene dado. Se tiene a mano incluso sin darse cuenta, y conviene reconocerlo para usarlo.' },
  { id: 'destino', name: 'Destino', from: 'Las cuatro cifras del año', short: 'Lo que otros reconocen en usted',
    about: 'Es una cualidad ya trabajada, que los demás suelen notar antes. Se comparte con quienes nacieron ese mismo año.' },
  { id: 'camino', name: 'Camino', from: 'Todas las cifras de la fecha', short: 'La dirección de su vida',
    about: 'Muestra el rumbo que da sentido a los otros cuatro números: aquello que se aprende y se ofrece a lo largo de la vida.' },
]

// The ten bodies and the command that unites them. For each number: the body,
// what it is, how it feels when it is balanced and when it is not, a practice
// for daily life, and what it says in each of the five places.
const number = (body, idea, balanced, lacking, practice, alma, karma, don, destino, camino) =>
  ({ body, idea, balanced, lacking, practice, at: { alma, karma, don, destino, camino } })

export const numbers = {
  1: number('Cuerpo del alma', 'El origen, la humildad y la creatividad que nace de adentro.',
    'Actúa desde el corazón y siente que hace parte de algo más grande.',
    'Se queda en la cabeza, duda de lo que siente o busca afuera un permiso que ya tiene.',
    'Antes de decidir, deje la mano sobre el pecho un minuto y pregúntese qué sabe ya.',
    'Le nutre crear y escuchar el corazón antes que el razonamiento.',
    'El aprendizaje es relacionarse desde la sencillez, sin imponerse ni esconderse.',
    'Sabe empezar: da vida a una idea donde no había nada.',
    'Los demás reconocen en usted autenticidad e iniciativa.',
    'La dirección es pasar de la cabeza al corazón y crear desde allí.'),
  2: number('Mente negativa o protectora', 'El discernimiento que advierte riesgos y el anhelo de pertenecer.',
    'Distingue lo que conviene y se entrega a vínculos que le hacen bien.',
    'Ve peligro en todo, o se aferra a relaciones que le dañan por no quedarse a solas.',
    'Ante un temor, escriba qué le advierte y qué parte es solo costumbre.',
    'Le nutre pertenecer: un vínculo leal, un grupo o un propósito.',
    'El aprendizaje es poner límites sin alejarse y acercarse sin perderse.',
    'Percibe lo que puede salir mal y sabe prevenirlo con calma.',
    'Los demás reconocen en usted lealtad y buen juicio.',
    'La dirección es elegir con cuidado a qué y a quién se entrega.'),
  3: number('Mente positiva', 'La alegría, el humor y la capacidad de ver posibilidades.',
    'Encuentra una salida, contagia ánimo y mantiene la esperanza.',
    'Se desanima, o dice que sí a todo y no mide las consecuencias.',
    'Por cada obstáculo que nombre, diga también una posibilidad real.',
    'Le nutren la risa, el juego y las personas que creen en usted.',
    'El aprendizaje es sostener el optimismo sin negar lo que cuesta.',
    'Ve opciones donde otras personas solo ven un problema.',
    'Los demás reconocen en usted cercanía y buen ánimo.',
    'La dirección es servir de aliento con los pies en la tierra.'),
  4: number('Mente neutral', 'La calma que escucha las dos partes antes de responder.',
    'Mira el conjunto, comprende y actúa sin dejarse arrastrar.',
    'Se queda en la duda, pospone o siente que nada le alcanza para decidir.',
    'Escuche primero la advertencia, después la posibilidad, y decida tras nueve respiraciones.',
    'Le nutren el silencio, la meditación y el tiempo para pensar.',
    'El aprendizaje es decidir a tiempo, sin esperar una certeza completa.',
    'Puede mediar, porque comprende puntos de vista contrarios.',
    'Los demás reconocen en usted serenidad y sentido de justicia.',
    'La dirección es responder desde la compasión y no desde la reacción.'),
  5: number('Cuerpo físico', 'El equilibrio, la enseñanza y el sacrificio que tiene sentido.',
    'Cuida su cuerpo, enseña con el ejemplo y reparte bien su energía.',
    'Da más de lo que tiene, descuida el cuerpo o vive en los extremos.',
    'Sostenga una rutina corta de movimiento o descanso, aunque sean diez minutos.',
    'Le nutre habitar el cuerpo: moverse, comer bien y descansar.',
    'El aprendizaje es ayudar sin sacrificarse de más.',
    'Sabe explicar y llevar una idea a la práctica.',
    'Los demás reconocen en usted a alguien que enseña y equilibra.',
    'La dirección es transmitir lo aprendido con una vida equilibrada.'),
  6: number('Línea del arco', 'La intuición, la concentración y la palabra que se cumple.',
    'Enfoca su atención, confía en lo que presiente y mantiene su integridad.',
    'Se dispersa, se sobresalta con facilidad o promete más de lo que puede cumplir.',
    'Elija una sola tarea y termínela antes de abrir otra.',
    'Le nutren la oración, la meditación o cualquier forma de recogimiento.',
    'El aprendizaje es la constancia: que lo que dice y lo que hace coincidan.',
    'Presiente el momento oportuno y sabe concentrarse.',
    'Los demás reconocen en usted rectitud y presencia.',
    'La dirección es enfocar la intención y sostenerla.'),
  7: number('Aura', 'La protección, la elevación y el espacio propio.',
    'Transmite seguridad, eleva el ánimo de otros y pone distancia cuando hace falta.',
    'Absorbe lo ajeno, se protege de más o le cuesta confiar.',
    'Al llegar a casa, haga un gesto que marque que el día quedó afuera.',
    'Le nutren un espacio propio y la sensación de estar a salvo.',
    'El aprendizaje es abrirse sin perder la protección.',
    'Sabe acoger: a su lado otras personas se sienten seguras.',
    'Los demás reconocen en usted presencia y amparo.',
    'La dirección es elevar a otros mientras cuida su propio espacio.'),
  8: number('Cuerpo pránico', 'La energía vital, el valor y la capacidad de sanar.',
    'Respira hondo, actúa sin miedo y renueva sus fuerzas.',
    'Se agota, teme que no alcance o intenta controlarlo todo.',
    'Haga tres pausas al día para respirar lento y profundo.',
    'Le nutren el aire, el movimiento y la confianza en que habrá suficiente.',
    'El aprendizaje es usar la fuerza sin dominar y recibir sin temor.',
    'Tiene vitalidad para reponerse y para animar a los demás.',
    'Los demás reconocen en usted valor y capacidad de reparar.',
    'La dirección es poner su energía al servicio de lo que sana.'),
  9: number('Cuerpo sutil', 'La sensibilidad, el refinamiento y la maestría paciente.',
    'Capta los matices, aprende con calma y profundiza.',
    'Pasa por alto señales, se vuelve ingenuo ante otros o se exige perfección.',
    'Practique algo pequeño cada día hasta conocerlo a fondo.',
    'Le nutren el misterio, el arte y todo lo que se aprende despacio.',
    'El aprendizaje es leer entre líneas sin suponer lo que no sabe.',
    'Percibe detalles y significados que otros no notan.',
    'Los demás reconocen en usted delicadeza y conocimiento.',
    'La dirección es dominar un oficio o una práctica y compartirla.'),
  10: number('Cuerpo radiante', 'El coraje, la nobleza y la presencia que no se esconde.',
    'Se muestra como es, sostiene su palabra y da valentía a otros.',
    'Va de todo a nada: evita el conflicto o quiere brillar a cualquier precio.',
    'Haga hoy algo que venía evitando, aunque le salga a medias.',
    'Le nutre atreverse y no reducirse para encajar.',
    'El aprendizaje es comprometerse del todo, sin la trampa de todo o nada.',
    'Tiene una presencia que convoca y da valor.',
    'Los demás reconocen en usted coraje y dignidad.',
    'La dirección es vivir con valentía e invitar a otros a hacerlo.'),
  11: number('Mando de los diez cuerpos', 'La capacidad de integrar todo lo anterior y expresarlo.',
    'Reúne sus recursos y los usa según lo que pide cada momento.',
    'Se dispersa entre muchas capacidades o espera de sí más de lo humano.',
    'Al cerrar el día, nombre un recurso que usó y uno que olvidó.',
    'Le nutre sentir que todas sus partes tienen un lugar.',
    'El aprendizaje es ordenar sus fuerzas en lugar de usarlas todas a la vez.',
    'Puede adaptarse y encontrar en usted lo que la situación necesita.',
    'Los demás reconocen en usted amplitud y dominio.',
    'La dirección es integrar lo que sabe y ponerlo al servicio de algo mayor.'),
}

const written = /^(\d{4})-(\d{2})-(\d{2})$/

// The five numbers of a valid date, or null.
export function tantricChart(date) {
  const match = written.exec(date || '')
  if (!match) return null
  const [, year, month, day] = match
  const parts = { alma: String(Number(day)), karma: String(Number(month)), don: year.slice(2), destino: year,
    camino: String(Number(day)) + Number(month) + year }
  return places.map(place => ({ ...place, ...calculate(place.id, parts[place.id]) }))
}

function calculate(id, text) {
  if (id !== 'don') return reduce(text)
  // «00» leaves nothing to add. The method has no zero, and it is said so.
  if (text === '00') return { value: 0, steps: ['0 + 0 = 0'] }
  const sum = digits(text)
  if (sum <= 11) return { value: sum, steps: [text[0] + ' + ' + text[1] + ' = ' + sum] }
  return reduce(text)
}

export const numberNote = 'Para calcularlos no se usan las cartas. El 10 y el 11 se conservan; cualquier otra suma, también 22 y 33, se reduce.'
