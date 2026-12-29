// What somebody needs to begin with each deck: what it is good for, how it is
// put together and one card explained step by step. `cards` are positions in
// the deck. `beside` puts the pictures of its history next to their chapter.
const suits = (first, size, rest) => rest.map(([name, text], i) => ({ name, count: size, card: first + i * size, text }))
const tarot = [
  { name: 'Arcanos mayores', count: 22, card: 18, text: 'Los momentos grandes de la vida: un comienzo, una pérdida, un cambio. «Arcano» quiere decir secreto.' },
  ...suits(22, 14, [
    ['Oros', 'La plata, el cuerpo y las cosas que se pueden tocar.'],
    ['Copas', 'Los sentimientos y las relaciones.'],
    ['Espadas', 'Las ideas, las palabras y las peleas.'],
    ['Bastos', 'Las ganas, los proyectos y el esfuerzo.'],
  ]),
]

export const deckLessons = {
  'rider-waite': {
    points: [
      ['Sirve para', 'Mirar una situación por partes: qué pasó, qué está pasando y hacia dónde va.'],
      ['Es diferente porque', 'En todas las cartas hay una escena. Basta con mirar qué hace la gente del dibujo.'],
      ['Le conviene si', 'Está empezando. Muchos libros y cursos enseñan con estas imágenes.'],
    ],
    groups: tarot,
    tip: 'Cada palo tiene diez cartas numeradas y cuatro personajes: sota, caballero, reina y rey.',
    example: {
      cards: [38], title: 'Tres de Copas',
      steps: [
        ['Qué se ve', 'Tres mujeres levantan sus copas en un brindis. A sus pies hay frutas.'],
        ['Qué quiere decir', 'Las copas hablan de sentimientos. Tres personas que brindan son amistad y celebración.'],
        ['En una pregunta', 'Si pregunta «¿Cómo van mis amistades?», la carta habla de pasarla bien en grupo.'],
      ],
    },
    beside: { 1: [0] },
  },
  fenestra: {
    points: [
      ['Sirve para', 'Lo mismo que Rider-Waite: mirar una situación por partes y con calma.'],
      ['Es diferente porque', 'Cada escena está detrás de una ventana, con dibujos suaves y muchos detalles.'],
      ['Le conviene si', 'Ya conoce Rider-Waite y quiere ver las mismas cartas con otra cara.'],
    ],
    groups: tarot,
    tip: 'Fíjese en el marco: los arcanos mayores tienen uno y los menores, otro.',
    example: {
      cards: [38], title: 'Tres de Copas',
      steps: [
        ['Qué se ve', 'Tres mujeres juntan sus copas en alto. Una está de espaldas, como si usted estuviera en la reunión.'],
        ['Qué quiere decir', 'Lo mismo que en Rider-Waite: amistad, encuentro y motivo para celebrar.'],
        ['En una pregunta', 'Si pregunta «¿Acepto la invitación?», la carta muestra un rato bueno con gente cercana.'],
      ],
    },
    beside: { 2: [0, 1] },
  },
  egipcio: {
    points: [
      ['Sirve para', 'Ver un mismo asunto en tres niveles: lo que lo inspira, lo que se siente y lo que pasa en la práctica.'],
      ['Es diferente porque', 'Cada carta trae su nombre escrito abajo y está dividida en tres partes.'],
      ['Le conviene si', 'Le gusta detenerse en los símbolos y leer una carta por capas.'],
    ],
    groups: [
      { name: 'Arcanos mayores', count: 22, card: 1, text: 'Van del 1 al 22. Son los temas grandes: la justicia, la esperanza, el triunfo.' },
      { name: 'Arcanos menores', count: 56, card: 22, text: 'Van del 23 al 78. No tienen palos. Cada una lleva un nombre que ya da la pista, como «Amistad».' },
    ],
    example: {
      cards: [18], title: 'La Inspiración',
      steps: [
        ['Arriba', 'Un sol con rayos que terminan en manos. La inspiración les llega a los dos.'],
        ['En el centro', 'Una pareja se toma de la mano. La unión es de parte y parte.'],
        ['Abajo', 'Tres flores dentro de un círculo. Es lo que nace de estar juntos.'],
        ['En una pregunta', 'Si pregunta por una pareja o un socio, la carta habla de una alegría compartida que puede dar fruto.'],
      ],
    },
    beside: { 2: [0] },
  },
  'baraja-espanola': {
    points: [
      ['Sirve para', 'Preguntas del día a día: la plata, la familia, el trabajo, una visita.'],
      ['Es diferente porque', 'Casi no tiene escenas. Se lee por el palo, el número y las cartas que caen al lado.'],
      ['Le conviene si', 'Quiere respuestas cortas y ya conoce estos naipes de jugar con ellos.'],
    ],
    groups: suits(0, 10, [
      ['Oros', 'La plata, los bienes y lo material.'],
      ['Copas', 'El cariño, la familia y las amistades.'],
      ['Espadas', 'Los problemas, los desacuerdos y las decisiones.'],
      ['Bastos', 'El trabajo y el esfuerzo.'],
    ]),
    tip: 'Cada palo va del as al siete y termina con tres figuras: sota, caballo y rey.',
    example: {
      cards: [18], title: 'Caballo de Copas',
      steps: [
        ['Qué se ve', 'Un jinete avanza con una copa en la mano. El marco tiene un corte arriba: así se sabe que es de copas.'],
        ['Qué quiere decir', 'Copas es cariño, y el caballo va en camino. Es alguien que se acerca con buenos sentimientos.'],
        ['En una pregunta', 'Si pregunta «¿Cómo va mi relación?», la carta habla de una persona cariñosa y soñadora.'],
      ],
    },
    beside: { 0: [0], 2: [1] },
  },
  oraculo: {
    points: [
      ['Sirve para', 'Recibir un mensaje concreto. Cada naipe tiene un tema propio, como «Viaje» o «Amistad».'],
      ['Es diferente porque', 'El mismo naipe aparece dos veces, y cada copia dice algo distinto.'],
      ['Cómo se lee', 'La tirada clásica usa 42 cartas en seis líneas de siete. Lea de derecha a izquierda y pruebe una línea completa a la vez.'],
      ['Le conviene si', 'Prefiere una idea clara por carta en lugar de una escena para interpretar.'],
    ],
    groups: [
      { name: 'Primera serie', count: 38, card: 0, text: 'Lleva la marca I. Le faltan la Sota de Oros y el Caballo de Copas, que representan a quien consulta.' },
      { name: 'Segunda serie', count: 40, card: 38, text: 'Lleva la marca II. Es la baraja completa, con otros mensajes.' },
    ],
    tip: 'La marca I o II aparece en el nombre. La tirada clásica prueba primero la línea de abajo, de derecha a izquierda; las demás sirven de respaldo.',
    example: {
      cards: [21, 61], title: 'Los dos Cuatros de Espadas',
      steps: [
        ['Qué se ve', 'El mismo dibujo dos veces: cuatro espadas que apuntan al centro.'],
        ['El de la serie I', 'Su tema es «Buenos consejos»: escuchar a alguien que entienda su situación.'],
        ['El de la serie II', 'Su tema es «Amistad»: la confianza que va y viene entre amigos.'],
        ['En una pregunta', 'Antes de leer, mire la marca. El naipe es igual, pero el mensaje cambia.'],
      ],
    },
    beside: { 1: [0] },
  },
  angel: {
    points: [
      ['Sirve para', 'Recibir un mensaje para el día o una actitud que le acompañe.'],
      ['Es diferente porque', 'No hay palos ni cartas invertidas. Cada figura habla por sí sola.'],
      ['Le conviene si', 'Quiere sacar una sola carta y quedarse con una idea.'],
    ],
    groups: [
      { name: 'Los primeros coros', count: 21, card: 0, text: 'De los serafines a los principados. Son siete grupos con tres cartas cada uno.' },
      { name: 'Ángeles y arcángeles', count: 16, card: 28, text: 'Los más conocidos, como Miguel, Gabriel y Rafael.' },
      { name: 'Otros seres', count: 41, card: 39, text: 'Hadas, gnomos y ángeles con una tarea. También figuras para lo difícil, como la envidia.' },
    ],
    example: {
      cards: [27], title: 'Arcángel Miguel',
      steps: [
        ['Qué se ve', 'Un ángel clava su lanza en un dragón. Está en plena lucha.'],
        ['Qué quiere decir', 'Habla de defender lo justo y de tener valor cuando llega un cambio.'],
        ['En una pregunta', 'Si pregunta por una injusticia en el trabajo, la carta habla de tener valor para hacerle frente.'],
      ],
    },
    beside: { 1: [0, 1, 2] },
  },
  symbolon: {
    points: [
      ['Sirve para', 'Entender lo que pasa por dentro, sobre todo cuando quiere dos cosas a la vez.'],
      ['Es diferente porque', 'Une personajes con la astrología. No tiene arcanos, palos ni cartas invertidas.'],
      ['Le conviene si', 'Su pregunta es sobre cómo se siente o por qué repite algo.'],
    ],
    groups: [
      { name: 'Personajes', count: 12, card: 3, text: 'Uno por cada signo del zodiaco. La Madre, por ejemplo, es Cáncer.' },
      { name: 'Encuentros', count: 66, card: 13, text: 'Muestran qué pasa cuando dos personajes se juntan: a veces se ayudan y a veces chocan.' },
    ],
    tip: 'Mire las cuatro esquinas: arriba están los signos y abajo, sus planetas.',
    example: {
      cards: [13], title: 'Dos caras de Eva',
      steps: [
        ['Las esquinas', 'A la izquierda, Cáncer y la Luna: La Madre. A la derecha, Tauro y Venus: La Amante.'],
        ['Qué se ve', 'Una mujer frente a un espejo doble. En un lado carga un bebé y en el otro lleva joyas.'],
        ['Qué quiere decir', 'Las dos son ella. Quiere cuidar a otros y también disfrutar de lo suyo.'],
        ['En una pregunta', 'Si pregunta «¿Por qué estoy sin ánimo?», la carta habla de cuidar mucho a otros y tener poco tiempo propio.'],
      ],
    },
    beside: { 1: [0] },
  },
}

deckLessons.marsella = {
  points: [
    ['Sirve para','Explorar una situación observando las imágenes, sus gestos y sus relaciones.'],
    ['Es diferente porque','Los menores numerados muestran los símbolos de cada palo y sus adornos.'],
    ['Le conviene si','Quiere practicar la observación de figuras y números del tarot de Marsella.'],
  ],
  groups: tarot,
  tip: 'La Justicia ocupa el VIII y la Fuerza el XI. El Loco no lleva número en la lámina.',
  example: { cards: [5], title: 'El Enamorado', steps: [
    ['Qué se ve','Tres figuras se relacionan bajo la flecha de Cupido. Observe las miradas.'],
    ['Qué quiere decir','La escena permite explorar una elección y los vínculos que intervienen.'],
    ['En una pregunta','Al decidir entre dos proyectos, identifique qué compromiso representa cada figura para usted.'],
  ] },
  beside: {},
}
