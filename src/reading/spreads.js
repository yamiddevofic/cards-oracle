// Coordinates are in card units, relative to the middle of the spread.
// Reading lines use the positions in the order the cards were drawn. They stay
// the same when the layout adapts to a different screen.
// Every position says what it stands for (`meanings`) and what to ask of it
// (`prompts`). Neither presumes the gender or the circumstances of the reader.
// `leads` begins the answer that a card gives there. It says whether the place
// describes something (`now`), looks ahead (`end`) or asks for a step (`way`).
// A third text begins it instead when nobody asked for advice. `key` names the
// places that answer the question of the whole spread, `why` those that answer
// why something happens, and `advice` those that always propose a step.
function layout({ cards, ...spread }) {
  return {
    ...spread,
    positions: cards.map(([name]) => name),
    prompts: cards.map(([, prompt]) => prompt),
    meanings: cards.map(([, , meaning]) => meaning),
    leads: cards.map(([, , , lead]) => lead),
    points: cards.map(([, , , , x, y]) => [x, y]),
  }
}

const doubleOracleSpread = layout({
  name: 'Oráculo clásico · dos barajas', kind: 'fondo', deck: 'oraculo', oracleMethod: true,
  about: 'Extensión de 42 cartas: seis líneas de siete. Empiece por la línea inferior y lea cada una de derecha a izquierda, enlazando sus claves como símbolos; avance si necesita más contexto. Si ninguna basta, compare las columnas paralelas desde la derecha. La figura de consulta queda aparte.',
  key: [0, 1, 2, 3, 4, 5, 6], why: [0, 1, 2, 3, 4, 5, 6],
  lines: Array.from({ length: 6 }, (_, row) => [
    'Línea ' + (row + 1) + ' · de derecha a izquierda', ...Array.from({ length: 7 }, (_, col) => row * 7 + col + 1),
  ]),
  cards: Array.from({ length: 42 }, (_, i) => {
    const row = Math.floor(i / 7) + 1
    const col = i % 7 + 1
    const edge = col === 1 ? 'extremo derecho' : col === 7 ? 'extremo izquierdo' : 'posición ' + col + ' desde la derecha'
    const meaning = row === 1
      ? 'Primera línea del oráculo. Léala completa de derecha a izquierda y enlace sus claves como símbolos.'
      : 'Línea de respaldo ' + row + '. Úsela completa si las líneas anteriores no bastan para responder.'
    return [
      'Línea ' + row + ' · ' + edge,
      '¿Qué aporta esta carta a la frase de la línea?',
      meaning,
      ['now', row === 1 ? 'Lo primero que aparece es' : 'Si hace falta continuar, lo siguiente es'],
      4 - col,
      3.5 - row,
    ]
  }),
})

export const spreads = [
  layout({
    name: 'Línea del tiempo', kind: 'inicio',
    key: [2], why: [0],
    about: 'Lo que viene de atrás, lo que ocurre hoy y hacia dónde apunta.',
    lines: [['Pasado, presente y futuro posible', 1, 2, 3]],
    source: 'https://tarotster.com/tarot-spreads/three-card',
    cards: [
      ['Pasado', '¿Qué experiencia sigue influyendo en usted?', 'La raíz del asunto. Una experiencia o una costumbre que todavía pesa en lo que pregunta.', ['now', 'Lo que todavía influye en esto es'], -1, 0],
      ['Presente', '¿Qué pide su atención hoy?', 'El momento actual. Lo que tiene delante y puede observar o cambiar ahora.', ['now', 'Lo que hoy pide su atención es'], 0, 0],
      ['Futuro posible', '¿A dónde le lleva el rumbo actual?', 'La dirección que toma el asunto si todo sigue igual. Es una posibilidad, no un destino.', ['end', 'Si todo sigue igual, el camino lleva a'], 1, 0],
    ],
  }),
  layout({
    name: 'La pirámide', kind: 'fondo',
    key: [5], why: [0],
    about: 'Una base de recursos y límites que sostiene el siguiente paso.',
    lines: [
      ['Base', 1, 2, 3], ['Camino desde el origen', 1, 4, 6], ['Camino desde los límites', 3, 5, 6],
      ['Influencias y cima', 4, 5, 6], ['Apoyos y recursos', 4, 2, 5],
    ],
    source: 'https://reflecta.cards/en/learn/tarot/spreads/six-pyramid/',
    cards: [
      ['Origen', '¿Dónde nace su pregunta?', 'El punto de partida. De dónde sale la pregunta y qué la mantiene viva.', ['now', 'Su pregunta nace de'], -1, 1],
      ['Recursos', '¿Con qué apoyo cuenta?', 'Lo que ya tiene a favor, como capacidades, personas o experiencia.', ['now', 'Lo que tiene a favor es'], 0, 1],
      ['Límites', '¿Qué límite conviene reconocer?', 'Lo que frena o pide cuidado. Reconocerlo evita gastar fuerzas donde no toca.', ['now', 'Lo que pide cuidado es'], 1, 1],
      ['Influencia externa', '¿Qué sucede a su alrededor?', 'El entorno. Personas, plazos y circunstancias que no dependen de usted.', ['now', 'Lo que pesa a su alrededor es'], -0.5, 0],
      ['Mundo interior', '¿Qué necesita cambiar dentro de usted?', 'Lo que ocurre por dentro. Deseos, dudas y creencias que inclinan la balanza.', ['now', 'Lo que se mueve dentro de usted es'], 0.5, 0],
      ['La cima', '¿Qué paso reúne todo lo anterior?', 'La síntesis. El paso que aprovecha la base y tiene en cuenta las dos influencias.', ['way', 'El paso que reúne todo es', 'Lo que une todo lo anterior es'], 0, -1],
    ],
  }),
  layout({
    name: 'El cuadro', kind: 'fondo',
    key: [8], why: [6],
    about: 'Lo que piensa, siente y hace a lo largo del tiempo.',
    lines: [
      ['Mente', 1, 2, 3], ['Emociones', 4, 5, 6], ['Acciones', 7, 8, 9],
      ['Pasado', 1, 4, 7], ['Presente', 2, 5, 8], ['Futuro posible', 3, 6, 9],
      ['Diagonal desde la mente', 1, 5, 9], ['Diagonal desde las acciones', 7, 5, 3],
    ],
    source: 'https://tarottechnique.com/tarot-spreads/9-card-tarot-spread-guide/',
    cards: [
      ['Mente · pasado', '¿Qué idea heredó?', 'Una idea aprendida que aún orienta su manera de ver el asunto.', ['now', 'La idea que aún le orienta es'], -1, -1],
      ['Mente · presente', '¿Cómo está mirando la situación?', 'Lo que piensa ahora y la forma en que se lo explica.', ['now', 'Lo que hoy ocupa su mente es'], 0, -1],
      ['Mente · futuro posible', '¿Qué perspectiva podría explorar?', 'Otra manera de entenderlo que todavía no ha probado.', ['way', 'Otra forma de verlo es'], 1, -1],
      ['Emociones · pasado', '¿Qué emoción permanece?', 'Un sentimiento antiguo que vuelve cuando aparece este tema.', ['now', 'Lo que su ánimo aún recuerda es'], -1, 0],
      ['Emociones · presente', '¿Qué siente ahora?', 'El centro del cuadro. La emoción que conecta lo que piensa con lo que hace.', ['now', 'Lo que hoy mueve sus emociones es'], 0, 0],
      ['Emociones · futuro posible', '¿Qué le gustaría sentir?', 'El estado de ánimo al que apunta el camino actual.', ['end', 'Su ánimo apunta a'], 1, 0],
      ['Acciones · pasado', '¿Qué hizo antes?', 'Lo que ya intentó y lo que dejó como resultado.', ['now', 'Lo que marcó sus intentos anteriores es'], -1, 1],
      ['Acciones · presente', '¿Qué hace hoy?', 'Lo que hace en este momento, aunque sea por costumbre.', ['now', 'Lo que guía sus pasos de hoy es'], 0, 1],
      ['Acciones · futuro posible', '¿Qué podría probar mañana?', 'Un paso que puede ensayar para que algo cambie.', ['way', 'Lo que puede probar ahora es', 'Lo que se abre en sus acciones es'], 1, 1],
    ],
  }),
  layout({
    name: 'Cruz Celta', kind: 'fondo',
    key: [0, 5], why: [2], advice: [5],
    about: 'Una mirada completa al asunto, su entorno y lo que no controla.',
    lines: [
      ['Eje del tiempo', 3, 1, 5], ['El otro y usted', 4, 1, 2],
      ['Consejo y síntesis', 6, 7, 11], ['Evolución y vínculos', 7, 8, 9], ['Lo que no controla', 8, 9, 10],
    ],
    source: 'https://www.euroresidentes.com/entretenimiento/curso-tarot/20-tirada-de-la-cruz-celta/',
    cards: [
      ['Resultado', '¿Qué desenlace está imaginando?', 'El corazón de la cruz. El desenlace que se perfila con lo que hay sobre la mesa.', ['end', 'Con lo que hay sobre la mesa, el asunto va hacia'], -1.5, 0.5],
      ['Consultante', '¿Cómo participa en esta situación?', 'Su papel en el asunto y la actitud con la que llega a la consulta.', ['now', 'Lo que usted pone en este asunto es'], -0.5, 0.5],
      ['Pasado', '¿Qué huella ha dejado el pasado?', 'Lo que ya ocurrió y aún deja huella en el presente.', ['now', 'La huella que sigue presente es'], -1.5, -0.5],
      ['El otro', '¿Qué otra perspectiva merece espacio?', 'La otra parte. Una persona, una institución o un punto de vista distinto del suyo.', ['now', 'Lo que representa la otra parte es'], -2.5, 0.5],
      ['Futuro posible', '¿Qué podría surgir de seguir así?', 'Lo que podría venir después si nada cambia.', ['end', 'Si nada cambia, el camino lleva a'], -1.5, 1.5],
      ['Consejo', '¿Qué puede hacer ahora?', 'La actitud o el gesto que puede ayudarle en este momento.', ['way', 'Lo que puede ayudarle ahora es'], 0.5, 1.5],
      ['Evolución emocional', '¿Cómo cambian sus sentimientos?', 'Cómo pueden moverse sus emociones a medida que avanza el asunto.', ['end', 'Sus emociones se mueven hacia'], 1.5, 1.5],
      ['Lo práctico', '¿Qué detalle concreto debe atender?', 'Los hechos concretos. Tiempo, dinero, salud o tareas que piden atención.', ['now', 'El detalle concreto que pide atención es'], 1.5, 0.5],
      ['Relaciones', '¿Qué papel juega su círculo cercano?', 'Las personas cercanas y la forma en que participan.', ['now', 'Lo que trae su círculo cercano es'], 1.5, -0.5],
      ['Destino y suerte', '¿Qué queda fuera de su control?', 'Lo que queda fuera de sus manos y conviene aceptar como parte del camino.', ['now', 'Lo que no está en sus manos es'], 1.5, -1.5],
      ['Síntesis', '¿Qué tienen en común las demás cartas?', 'La carta que reúne a las otras diez y les da un hilo común.', ['now', 'El hilo que une todas las cartas es'], 2.5, 1.5],
    ],
  }),
  layout({
    name: 'Situación, obstáculo y consejo', kind: 'inicio',
    key: [2], why: [1], advice: [2],
    about: 'Qué ocurre, qué lo complica y qué puede hacer.',
    lines: [['Del problema al consejo', 1, 2, 3]],
    source: 'https://tarotster.com/tarot-spreads/three-card',
    cards: [
      ['Situación', '¿Qué está ocurriendo de verdad?', 'Una imagen del momento. Lo que ocurre, sin adornos ni suposiciones.', ['now', 'Lo que está en juego es'], -1, 0],
      ['Obstáculo', '¿Qué lo hace difícil?', 'Lo que complica el asunto. Puede venir de fuera o ser una resistencia propia.', ['now', 'Lo que lo hace difícil es'], 0, 0],
      ['Consejo', '¿Qué paso está en su mano?', 'La actitud o la acción que ayuda a rodear ese obstáculo.', ['way', 'El paso que está en su mano es'], 1, 0],
    ],
  }),
  layout({
    name: 'Mente, cuerpo y espíritu', kind: 'inicio',
    key: [2], why: [0],
    about: 'Una pausa para revisar cómo está en tres planos.',
    lines: [['Los tres planos', 1, 2, 3]],
    source: 'https://tarotster.com/tarot-spreads/three-card',
    cards: [
      ['Mente', '¿Qué idea ocupa su cabeza?', 'Sus pensamientos. Lo que da vueltas, planea o teme.', ['now', 'Lo que ocupa su cabeza es'], -1, 0],
      ['Cuerpo', '¿Qué necesita su cuerpo hoy?', 'Lo físico y lo cotidiano. Energía, descanso, hábitos y entorno.', ['now', 'Lo que su cuerpo le pide mirar es'], 0, 0],
      ['Espíritu', '¿Qué le da sentido a lo que hace?', 'Lo que le da sentido. Valores, fe, vocación o deseo profundo.', ['way', 'Lo que le da sentido es'], 1, 0],
    ],
  }),
  layout({
    name: 'Relación', kind: 'vinculos',
    key: [2], why: [0],
    about: 'Su lugar, el de la otra persona y el rumbo que comparten.',
    lines: [['El vínculo y su rumbo', 1, 2, 3]],
    source: 'https://tarotster.com/tarot-spreads',
    cards: [
      ['Usted', '¿Qué aporta a este vínculo?', 'Lo que pone en la relación y cómo la vive.', ['now', 'Lo que usted pone en este vínculo es'], -1, 0],
      ['La otra persona', '¿Qué lugar ocupa en esta historia?', 'El papel que ocupa la otra persona en la escena. No revela lo que siente ni lo que piensa.', ['now', 'Lo que la otra persona representa en esta historia es'], 0, 0],
      ['Hacia dónde va', '¿Qué rumbo comparten?', 'El rumbo que toma el vínculo si ambos siguen como hasta ahora.', ['end', 'Si siguen como hasta ahora, el vínculo va hacia'], 1, 0],
    ],
  }),
  layout({
    name: 'Decisión', kind: 'decidir',
    key: [3, 4],
    about: 'Compare dos caminos con lo que de verdad le importa.',
    lines: [['Lo que le mueve', 1, 2, 3], ['Las dos opciones según sus valores', 4, 3, 5]],
    source: 'https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/making-tough-choices-a-5-card-tarot-spread-for-decision-making',
    cards: [
      ['Motivación', '¿Qué le empuja a decidir ahora?', 'Por qué esta decisión importa y qué le empuja a tomarla.', ['now', 'Lo que le empuja a decidir es'], -1, 0.5],
      ['Resultado ideal', '¿Qué le gustaría que ocurriera?', 'Lo que espera conseguir, elija lo que elija.', ['way', 'Lo que espera conseguir es'], 0, 0.5],
      ['Sus valores', '¿Qué no quiere sacrificar?', 'El criterio para comparar. Lo que quiere cuidar al elegir.', ['way', 'El criterio para comparar es'], 1, 0.5],
      ['Primera opción', '¿Qué se abre y qué se cierra por aquí?', 'El camino que nombra primero en su pregunta, con lo que ofrece y lo que pide.', ['end', 'La primera opción le lleva a'], -0.8, -0.5],
      ['Segunda opción', '¿Qué se abre y qué se cierra por allá?', 'El otro camino, incluida la opción de dejar todo como está.', ['end', 'La segunda opción le lleva a'], 0.8, -0.5],
    ],
  }),
  layout({
    name: 'Sí o no', kind: 'decidir', balance: true,
    key: [2],
    about: 'Cinco cartas inclinan la balanza. La del centro cuenta doble.',
    lines: [['Antes del centro', 1, 2, 3], ['Después del centro', 3, 4, 5]],
    source: 'https://www.periodicodeibiza.es/pitiusas/ibiza/2021/06/14/1274311/tarot-no.html',
    cards: [
      ['Punto de partida', '¿Desde dónde hace la pregunta?', 'Desde dónde pregunta. Al derecho suma hacia el sí e invertida, hacia el no.', ['now', 'Lo que hay detrás de su pregunta es'], -2, 0],
      ['Lo que influye', '¿Qué empuja la respuesta?', 'Una circunstancia que inclina la balanza hacia uno de los dos lados.', ['now', 'Lo que empuja la respuesta es'], -1, 0],
      ['El centro', '¿Qué pesa más que todo lo demás?', 'El corazón de la pregunta. Su orientación cuenta doble.', ['now', 'Lo que más pesa en su pregunta es'], 0, 0],
      ['Lo que falta', '¿Qué dato le falta por saber?', 'Lo que aún no sabe y podría cambiar la respuesta.', ['now', 'Lo que le falta por mirar es'], 1, 0],
      ['Hacia dónde apunta', '¿Qué ocurriría después?', 'La tendencia que asoma después de responder.', ['end', 'Después de responder, el camino lleva a'], 2, 0],
    ],
  }),
  layout({
    name: 'La herradura', kind: 'fondo',
    key: [6, 3], why: [0], advice: [3],
    about: 'Siete pasos desde lo que fue hasta un resultado posible.',
    lines: [['La llegada', 1, 2, 3], ['El presente y lo que lo rodea', 3, 4, 5], ['La salida', 5, 6, 7]],
    source: 'https://laopinion.com/2020/07/05/como-es-la-tirada-de-la-herradura-en-el-tarot/',
    cards: [
      ['Pasado', '¿Qué trae el asunto hasta aquí?', 'Lo que ya pasó y explica cómo empezó todo.', ['now', 'Lo que explica cómo empezó es'], -3, -0.9],
      ['Presente', '¿Qué está vivo en este momento?', 'El estado actual de la pregunta.', ['now', 'Lo que está vivo ahora es'], -2, -0.15],
      ['Futuro cercano', '¿Qué asoma a corto plazo?', 'Lo que puede aparecer pronto y conviene tener en cuenta.', ['end', 'A corto plazo, el asunto va hacia'], -1, 0.5],
      ['Estrategia', '¿Qué forma de actuar le conviene?', 'La base de la herradura. La manera de actuar que mejor responde al presente.', ['way', 'La forma de actuar que le conviene es'], 0, 0.9],
      ['Los demás', '¿Cómo participan las otras personas?', 'La influencia de quienes le rodean y lo que esperan.', ['now', 'Lo que traen las otras personas es'], 1, 0.5],
      ['Obstáculos', '¿Qué puede entorpecer el camino?', 'Las dificultades que debe prever antes de avanzar.', ['now', 'Lo que puede entorpecer el camino es'], 2, -0.15],
      ['Resultado posible', '¿Dónde desemboca este camino?', 'Hacia dónde lleva el recorrido si sigue la estrategia de la base.', ['end', 'Con esa estrategia, el camino lleva a'], 3, -0.9],
    ],
  }),
  layout({
    name: 'Las doce casas', kind: 'fondo',
    about: 'Un repaso a todas las áreas de su vida, como una rueda zodiacal.',
    lines: [
      ['Lo personal', 1, 2, 3], ['La raíz y el juego', 4, 5, 6], ['Lo compartido', 7, 8, 9], ['El mundo y el descanso', 10, 11, 12],
      ['Usted y los demás', 1, 7], ['Casa y vocación', 4, 10], ['Lo propio y lo compartido', 2, 8],
    ],
    source: 'https://astrostyle.com/tarot/zodiac-spread-astrology-tarot-reading/',
    cards: [
      ['Casa 1 · Identidad', '¿Qué quiere empezar?', 'Su presencia, sus aspiraciones y la manera en que empieza las cosas.', ['now', 'Lo que marca su manera de empezar es'], -3, 0],
      ['Casa 2 · Recursos', '¿Qué valora y cómo lo cuida?', 'Dinero, posesiones y sensación de seguridad.', ['now', 'Lo que pide cuidado en sus recursos es'], -2, 0.8],
      ['Casa 3 · Comunicación', '¿Qué conversación está pendiente?', 'Palabras, ideas, trámites y relaciones del día a día.', ['now', 'Lo que está pendiente en sus conversaciones es'], -1, 1.4],
      ['Casa 4 · Hogar', '¿Qué le hace sentir en casa?', 'Familia, raíces y vida privada.', ['now', 'Lo que se mueve en su hogar es'], 0, 1.6],
      ['Casa 5 · Creatividad', '¿Qué le divierte o le enamora?', 'Creación, juego, romance y todo lo que hace por gusto.', ['now', 'Lo que aparece en lo que hace por gusto es'], 1, 1.4],
      ['Casa 6 · Rutinas', '¿Qué hábito le sostiene?', 'Trabajo diario, orden y cuidado del cuerpo.', ['now', 'Lo que pide atención en sus rutinas es'], 2, 0.8],
      ['Casa 7 · Alianzas', '¿Con quién hace equipo?', 'Pareja, socios y acuerdos entre dos.', ['now', 'Lo que está en juego en sus alianzas es'], 3, 0],
      ['Casa 8 · Intimidad', '¿Qué comparte en confianza?', 'Vínculos profundos, dinero compartido y transformaciones.', ['now', 'Lo que está en juego en la intimidad es'], 2, -0.8],
      ['Casa 9 · Horizontes', '¿Qué le gustaría aprender?', 'Viajes, estudios y creencias que amplían su mundo.', ['way', 'Lo que puede ampliar su mundo es'], 1, -1.4],
      ['Casa 10 · Vocación', '¿Qué huella quiere dejar?', 'Carrera, metas y reconocimiento público.', ['now', 'Lo que cuenta en su vocación es'], 0, -1.6],
      ['Casa 11 · Comunidad', '¿Con quién comparte sus planes?', 'Amistades, grupos y proyectos de futuro.', ['now', 'Lo que traen sus amistades y grupos es'], -1, -1.4],
      ['Casa 12 · Mundo interior', '¿Qué conviene soltar?', 'Descanso, sueños y aquello que ya no necesita cargar.', ['now', 'Lo que ocurre en su mundo interior es'], -2, -0.8],
    ],
  }),
  doubleOracleSpread,
]

export const kinds = [['inicio', 'Para empezar'], ['decidir', 'Para decidir'], ['vinculos', 'Vínculos'], ['fondo', 'En profundidad']]

// The yes-or-no count. It only leans when the cards could come out reversed;
// otherwise every draw would say yes. It is an invitation to look closer.
export function balance(spread, cards, reverse) {
  if (!spread.balance || cards.length !== spread.positions.length) return null
  const middle = (cards.length - 1) / 2
  const either = cards.every(card => card.reversed)
  const some = cards.some(card => card.inverted)
  // A saved reading does not record whether reversals were on. Five upright
  // cards say nothing then.
  if (either && !some && reverse === undefined) return null
  const possible = either && (some || reverse === true)
  if (!possible) {
    return { lean: 'abierta', text: 'Esta tirada no usó cartas invertidas, así que no hay recuento de sí o no. Lea las cinco cartas como argumentos para su decisión.' }
  }
  const no = cards.reduce((sum, card, i) => sum + (card.inverted ? (i === middle ? 2 : 1) : 0), 0)
  const yes = cards.length + 1 - no
  const lean = yes === no ? 'abierta' : yes > no ? 'sí' : 'no'
  const count = 'Al derecho suman ' + yes + ' e invertidas, ' + no + '. La del centro cuenta doble.'
  return { lean, yes, no, text: (lean === 'abierta' ? 'La balanza queda en empate. ' : 'La balanza se inclina hacia el ' + lean + '. ') + count + ' Es una tendencia para pensar, no una certeza.' }
}

export function freeSpread(count) {
  const cols = Math.min(count, Math.ceil(Math.sqrt(count * 1.55)))
  const rows = Math.ceil(count / cols)
  return {
    name: 'Tirada libre',
    about: count === 1 ? 'Una sola carta para una pregunta concreta.' : 'Usted decide cuántas cartas y qué representa cada una.',
    positions: Array.from({ length: count }, (_, i) => 'Carta ' + (i + 1)),
    prompts: Array.from({ length: count }, (_, i) => [
      '¿Qué detalle de la imagen le recuerda a su pregunta?',
      '¿Qué añade esta carta a la anterior?',
      '¿Qué le invita a mirar de otra forma?',
      '¿Qué parte del mensaje puede poner en práctica?',
    ][i % 4]),
    meanings: Array.from({ length: count }, (_, i) => count === 1 ? 'La respuesta a su pregunta en una sola imagen.' : i
      ? 'Se lee después de la carta ' + i + ' y matiza lo que dijo.' : 'Abre la lectura y marca el tema.'),
    key: [count - 1],
    leads: Array.from({ length: count }, (_, i) => count === 1 ? ['way', 'Le ayudaría', 'Lo que más pesa en esto es'] : !i ? ['now', 'Lo primero que aparece es']
      : i < count - 1 ? ['now', 'A eso se suma'] : ['way', 'El paso que queda en su mano es', 'En conjunto, lo que más pesa es']),
    points: Array.from({ length: count }, (_, i) => {
      const row = Math.floor(i / cols)
      const inRow = Math.min(cols, count - row * cols)
      return [i % cols - (inRow - 1) / 2, row - (rows - 1) / 2]
    }),
  }
}

// Only the brief invitation says how many cards to choose. The cloth
// stays clear of counters, including in the free spread.
const small = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho',
  'diecinueve', 'veinte', 'veintiuna', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
  'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve']
const tens = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta']
export function howMany(n) {
  const words = small[n] || tens[Math.floor(n / 10)] + (n % 10 ? ' y ' + small[n % 10] : '')
  return words + (n === 1 ? ' carta' : ' cartas')
}
