// The twenty-two letters of the Hebrew alphabet. What is said of each one
// comes from three places that do not always agree, and they are kept apart:
//   · the shape and the ancient name, from the history of the alphabet;
//   · the group, the element or the sign, from the Séfer Yetzirá;
//   · the card, from the Golden Dawn (Book T), used by Rider-Waite decks.
// The Egyptian deck of Kier counts its letters from El Mago instead.
export const letterSources = [
  ['Séfer Yetzirá · traducción de W. Wynn Westcott, 1893', 'https://en.wikisource.org/wiki/Sepher_Yetzirah/Sepher_Yetzirah'],
  ['Libro T · Golden Dawn', 'https://www.mr-kaplan.com/Library/Mathers/Book-T.html'],
  ['Origen de los nombres de las letras', 'https://en.wikipedia.org/wiki/Phoenician_alphabet'],
]

export const groups = {
  madre: { name: 'Letras madres', one: 'Letra madre', about: 'Tres letras que el Séfer Yetzirá asocia con los elementos: el aire queda en medio y mantiene en equilibrio el agua y el fuego.' },
  doble: { name: 'Letras dobles', one: 'Letra doble', about: 'Siete letras que admiten dos sonidos, uno suave y otro fuerte. Por eso cada una lleva un par de opuestos y se asocia con uno de los siete astros visibles.' },
  simple: { name: 'Letras simples', one: 'Letra simple', about: 'Doce letras de un solo sonido. Cada una corresponde a un signo del zodiaco y a una facultad humana.' },
}

const letter = (glyph, name, value, sense, group, data, meaning, question) => ({ glyph, name, value, sense, group, ...data, meaning, question })

// `card` is the number of the major arcana in the Rider-Waite numbering, with
// La Fuerza in 8, La Justicia in 11 and El Loco in 22.
export const letters = [
  letter('א', 'Álef', 1, 'Buey', 'madre', { element: 'Aire', card: 22 },
    'Es la primera letra y casi no suena: es el aliento que hace posible las demás. Como el buey que abre el surco, habla de la fuerza que todavía no ha tomado una forma.',
    '¿Qué está por empezar, aunque aún no sepa cómo nombrarlo?'),
  letter('ב', 'Bet', 2, 'Casa', 'doble', { pair: ['Vida', 'Muerte'], planet: 'Mercurio', yetzira: 'Luna', card: 1 },
    'La casa da un adentro a lo que estaba disperso. Invita a preparar un lugar para lo que se quiere sostener.',
    '¿Qué necesita un techo, un orden o un límite para poder crecer?'),
  letter('ג', 'Guímel', 3, 'Camello', 'doble', { pair: ['Paz', 'Guerra'], planet: 'Luna', yetzira: 'Marte', card: 2 },
    'El camello cruza el desierto con lo que guardó antes de salir. Habla del recorrido largo y de las reservas interiores.',
    '¿Qué lleva consigo que le permita atravesar un tramo sin respuestas?'),
  letter('ד', 'Dálet', 4, 'Puerta', 'doble', { pair: ['Sabiduría', 'Necedad'], planet: 'Venus', yetzira: 'Sol', card: 3 },
    'La puerta une dos espacios y también puede cerrarse. Pregunta por lo que se deja entrar y por el momento de abrir.',
    '¿Qué puerta depende de usted abrir o cerrar?'),
  letter('ה', 'He', 5, 'Ventana', 'simple', { sign: 'aries', faculty: 'El habla', month: 'Nisán', card: 4 },
    'La ventana deja pasar la luz sin salir de casa. Unida al habla, recuerda que nombrar algo ya cambia la manera de verlo.',
    '¿Qué se aclararía si lo dijera en voz alta?'),
  letter('ו', 'Vav', 6, 'Gancho', 'simple', { sign: 'tauro', faculty: 'El pensamiento', month: 'Iyar', card: 5 },
    'El gancho junta lo que estaba separado. En hebreo esta letra también es la conjunción «y»: suma en lugar de escoger.',
    '¿Qué dos cosas podría unir en lugar de oponerlas?'),
  letter('ז', 'Zayin', 7, 'Arma', 'simple', { sign: 'geminis', faculty: 'El movimiento', month: 'Siván', card: 6 },
    'El filo separa y distingue. Sirve para defender y también para decidir, que es cortar con una de las opciones.',
    '¿Qué diferencia necesita ver antes de elegir?'),
  letter('ח', 'Jet', 8, 'Cerco', 'simple', { sign: 'cancer', faculty: 'La vista', month: 'Tamuz', card: 7 },
    'El cerco protege un espacio propio. Su nombre antiguo se discute; la idea de recinto habla de lo que se cuida y de lo que se deja fuera.',
    '¿Qué límite le da seguridad y cuál le encierra?'),
  letter('ט', 'Tet', 9, 'Rueda', 'simple', { sign: 'leo', faculty: 'El oído', month: 'Av', card: 8 },
    'Su forma se cierra sobre sí misma, como quien guarda algo dentro. Habla de una fuerza que no necesita mostrarse para existir.',
    '¿Qué fuerza tranquila ya tiene y no está usando?'),
  letter('י', 'Yod', 10, 'Mano', 'simple', { sign: 'virgo', faculty: 'El trabajo', month: 'Elul', card: 9 },
    'Es la letra más pequeña y el trazo con el que se empiezan a dibujar las otras. La mano convierte una idea en obra.',
    '¿Qué gesto pequeño podría hacer hoy?'),
  letter('כ', 'Kaf', 20, 'Palma', 'doble', { final: 'ך', pair: ['Riqueza', 'Pobreza'], planet: 'Júpiter', yetzira: 'Venus', card: 10 },
    'La palma abierta recibe y ofrece. Como la rueda de su carta, recuerda que lo que llega también pasa.',
    '¿Qué puede recibir y qué conviene soltar?'),
  letter('ל', 'Lámed', 30, 'Aguijada', 'simple', { sign: 'libra', faculty: 'El deseo sexual', month: 'Tishrei', card: 11 },
    'La vara que orienta al buey corrige el rumbo sin cargar el peso. Es la única letra que sobresale por encima de la línea: enseña y señala.',
    '¿Qué le está enseñando esta situación sobre su propia medida?'),
  letter('מ', 'Mem', 40, 'Agua', 'madre', { final: 'ם', element: 'Agua', card: 12 },
    'El agua no tiene forma propia y sostiene lo que flota en ella. Habla de lo que madura en silencio cuando se deja de forzar.',
    '¿Qué cambiaría si por un momento dejara de empujar?'),
  letter('נ', 'Nun', 50, 'Serpiente o pez', 'simple', { final: 'ן', sign: 'escorpio', faculty: 'El olfato', month: 'Jeshván', card: 13 },
    'La serpiente deja la piel y el pez vive donde otros no respiran. Habla de seguir con vida a través de un cambio de forma.',
    '¿Qué piel ya le queda pequeña?'),
  letter('ס', 'Sámej', 60, 'Pilar', 'simple', { sign: 'sagitario', faculty: 'El sueño', month: 'Kislev', card: 14 },
    'El apoyo permite descansar sin caer. Su contorno redondo sugiere amparo por todos los lados.',
    '¿En qué o en quién puede apoyarse mientras avanza?'),
  letter('ע', 'Ayin', 70, 'Ojo', 'simple', { sign: 'capricornio', faculty: 'El enojo', month: 'Tevet', card: 15 },
    'El ojo ve la superficie de las cosas y puede quedarse atrapado en ella. Pregunta por la manera de mirar.',
    '¿Qué ve distinto cuando se le pasa el enojo?'),
  letter('פ', 'Pe', 80, 'Boca', 'doble', { final: 'ף', pair: ['Gracia', 'Indignación'], planet: 'Marte', yetzira: 'Mercurio', card: 16 },
    'La boca alimenta, besa y también derriba. Habla del poder de una palabra dicha a tiempo o a destiempo.',
    '¿Qué palabra repara y cuál rompe en este asunto?'),
  letter('צ', 'Tsade', 90, 'Anzuelo o papiro', 'simple', { final: 'ץ', sign: 'acuario', faculty: 'El gusto', card: 17 },
    'El anzuelo trae a la superficie lo que estaba en el fondo. El origen de su nombre es incierto; su carta la acerca a la esperanza.',
    '¿Qué deseo antiguo vale la pena volver a mirar?'),
  letter('ק', 'Qof', 100, 'Mono o aguja', 'simple', { sign: 'piscis', faculty: 'La risa', month: 'Adar', card: 18 },
    'Baja por debajo de la línea, hacia lo que no se ve a primera vista. Habla de lo instintivo, de los sueños y de la risa que afloja el miedo.',
    '¿Qué temor cambia de tamaño cuando se le pone luz?'),
  letter('ר', 'Resh', 200, 'Cabeza', 'doble', { pair: ['Fertilidad', 'Desolación'], planet: 'Sol', yetzira: 'Saturno', card: 19 },
    'La cabeza dirige y da la cara. Unida al Sol, habla de claridad y de comenzar otra vez con la frente en alto.',
    '¿Qué se ve con claridad en este momento?'),
  letter('ש', 'Shin', 300, 'Diente', 'madre', { element: 'Fuego', card: 20 },
    'Sus tres puntas parecen llamas. Como el diente que tritura y el fuego que transforma, vuelve alimento lo que era duro.',
    '¿Qué necesita transformarse para poder aprovecharlo?'),
  letter('ת', 'Tav', 400, 'Marca', 'doble', { pair: ['Poder', 'Servidumbre'], planet: 'Saturno', yetzira: 'Júpiter', card: 21 },
    'Es la última letra y su nombre significa señal, como la firma al final de una obra. Habla de cerrar bien y de dejar constancia.',
    '¿Qué conviene dar por terminado?'),
].map((entry, i) => ({ ...entry, place: i + 1, id: entry.name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase() }))

export const letterOf = id => letters.find(entry => entry.id === id) || null
export const letterOfSign = sign => letters.find(entry => entry.sign === sign) || null
export const letterOfPlanet = planet => letters.find(entry => entry.planet === planet) || null
export const letterOfWaite = number => letters.find(entry => entry.card === number) || null
// Kier numbers the letters with the cards: Álef is El Mago and Tav, El Regreso.
export const letterOfKier = number => letters[number - 1] || null
