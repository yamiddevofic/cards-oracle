// The twelve signs of the western tropical zodiac: each one is thirty degrees
// of the yearly path of the Sun, counted from the March equinox.
export const zodiacSources = [
  ['Alan Leo · Astrology for All, 1899', 'https://archive.org/details/astrologyforall00leogoog'],
  ['Signos: elementos, modalidades y regentes', 'https://en.wikipedia.org/wiki/Astrological_sign'],
  ['El hombre zodiacal: signos y cuerpo', 'https://en.wikipedia.org/wiki/Zodiac_Man'],
  ['Decanatos', 'https://en.wikipedia.org/wiki/Decan_(astrology)'],
  ['Libro T · Golden Dawn', 'https://www.mr-kaplan.com/Library/Mathers/Book-T.html'],
]

export const elements = {
  fuego: { name: 'Fuego', about: 'Impulso, entusiasmo y deseo de actuar.', need: 'moverse y creer en algo' },
  tierra: { name: 'Tierra', about: 'Cuerpo, recursos y gusto por lo concreto.', need: 'construir y ver resultados' },
  aire: { name: 'Aire', about: 'Ideas, palabras y trato con los demás.', need: 'pensar, conversar y comparar' },
  agua: { name: 'Agua', about: 'Emoción, memoria e intuición.', need: 'sentir y crear confianza' },
}
export const modes = {
  cardinal: { name: 'Cardinal', about: 'Abre una estación. Empieza y toma la iniciativa.' },
  fijo: { name: 'Fijo', about: 'Está en mitad de la estación. Sostiene y profundiza.' },
  mutable: { name: 'Mutable', about: 'Cierra la estación. Se adapta y prepara el cambio.' },
}
export const planets = {
  Sol: { glyph: '☉', about: 'Lo que da vida y centro: la identidad, la vitalidad y el deseo de brillar.' },
  Luna: { glyph: '☽', about: 'Lo que siente y recuerda: el refugio, los hábitos y la necesidad de cuidado.' },
  Mercurio: { glyph: '☿', about: 'Lo que piensa y comunica: la palabra, el aprendizaje y el intercambio.' },
  Venus: { glyph: '♀', about: 'Lo que atrae y valora: el afecto, el gusto y los acuerdos.' },
  Marte: { glyph: '♂', about: 'Lo que impulsa y defiende: el deseo, la acción y el conflicto.' },
  Júpiter: { glyph: '♃', about: 'Lo que expande: la confianza, el sentido y las oportunidades.' },
  Saturno: { glyph: '♄', about: 'Lo que da forma y límite: el tiempo, la responsabilidad y la madurez.' },
  Urano: { glyph: '♅', about: 'Lo que rompe la costumbre: el cambio, la libertad y la invención.' },
  Neptuno: { glyph: '♆', about: 'Lo que disuelve fronteras: el sueño, la inspiración y la confusión.' },
  Plutón: { glyph: '♇', about: 'Lo que transforma a fondo: el poder, la pérdida y la renovación.' },
}

const sign = (id, name, glyph, dates, element, mode, ruler, modern, image, body, words, data) =>
  ({ id, name, glyph, dates, element, mode, ruler, modern, image, body, words, ...data })

export const signs = [
  sign('aries', 'Aries', '♈', '20 o 21 de marzo a 19 o 20 de abril', 'fuego', 'cardinal', 'Marte', '', 'El carnero', 'La cabeza', ['Iniciativa', 'Franqueza', 'Valor'], {
    essence: 'Abre el zodiaco con el equinoccio de marzo. Es el impulso de empezar: prefiere actuar y corregir en el camino antes que esperar el momento perfecto.',
    gifts: 'Abre caminos, dice lo que piensa y se repone rápido. Tiene energía para ir de primero cuando nadie se anima.',
    shadow: 'La prisa puede volverlo impulsivo. A veces convierte una diferencia en pelea o abandona lo que ya no le parece nuevo.',
    love: 'Muestra el interés sin rodeos y necesita sentir vida en el vínculo. Le ayuda escuchar hasta el final antes de responder.',
    work: 'Rinde al iniciar proyectos, competir y resolver urgencias. Le conviene rodearse de quien sepa terminar.',
    balance: 'Antes de reaccionar, elija qué vale la pena defender.' }),
  sign('tauro', 'Tauro', '♉', '20 o 21 de abril a 20 o 21 de mayo', 'tierra', 'fijo', 'Venus', '', 'El toro', 'El cuello', ['Constancia', 'Disfrute', 'Seguridad'], {
    essence: 'Es la primavera ya instalada en el hemisferio norte, donde nació el zodiaco. Busca lo que dura, lo que se puede tocar y lo que se disfruta sin afán.',
    gifts: 'Su voluntad es firme. Sostiene lo que empieza, cuida los recursos y transmite calma.',
    shadow: 'La firmeza puede volverse terquedad. Le cuesta soltar una costumbre, una posesión o una idea aunque ya no sirva.',
    love: 'Demuestra el afecto con presencia, contacto y hechos. Necesita confianza y le ayuda hablar de sus celos antes de encerrarse.',
    work: 'Rinde con ritmo propio y metas concretas. Tiene buen criterio para el valor de las cosas.',
    balance: 'Pregúntese si lo que conserva todavía le alimenta.' }),
  sign('geminis', 'Géminis', '♊', '21 de mayo a 20 o 21 de junio', 'aire', 'mutable', 'Mercurio', '', 'Los gemelos', 'Los hombros y los brazos', ['Curiosidad', 'Palabra', 'Versatilidad'], {
    essence: 'Dos figuras que conversan. Conoce el mundo preguntando, comparando y poniendo en contacto a personas e ideas.',
    gifts: 'Aprende rápido, se adapta y encuentra la palabra justa. Responde bien ante un imprevisto.',
    shadow: 'Puede dispersarse, quedarse en la superficie o decir una cosa hoy y otra mañana. Le aburre una sola ocupación.',
    love: 'Se enamora conversando. Necesita ligereza y novedad, y le ayuda decir también lo que siente, no solo lo que piensa.',
    work: 'Rinde al comunicar, enseñar, vender o escribir. Le conviene cerrar un tema antes de abrir tres.',
    balance: 'Escoja una pregunta y quédese con ella un poco más.' }),
  sign('cancer', 'Cáncer', '♋', '21 o 22 de junio a 22 de julio', 'agua', 'cardinal', 'Luna', '', 'El cangrejo', 'El pecho', ['Memoria', 'Cuidado', 'Refugio'], {
    essence: 'El cangrejo lleva su casa a cuestas. Protege lo que ama y recuerda con el corazón lo que otros ya olvidaron.',
    gifts: 'Tiene gran memoria y sensibilidad. Sabe cuidar, crear hogar y percibir el ánimo de los demás.',
    shadow: 'Teme el rechazo y la burla. Puede retirarse sin explicar, guardar heridas o cuidar tanto que asfixia.',
    love: 'Se entrega cuando se siente a salvo. Le ayuda pedir lo que necesita en lugar de esperar que lo adivinen.',
    work: 'Rinde donde hay confianza y un propósito cercano. Cuida bien equipos, clientes y tradiciones.',
    balance: 'Distinga entre protegerse y esconderse.' }),
  sign('leo', 'Leo', '♌', '22 o 23 de julio a 22 o 23 de agosto', 'fuego', 'fijo', 'Sol', '', 'El león', 'Los costados', ['Calidez', 'Creación', 'Dignidad'], {
    essence: 'Lo rige el Sol y le gusta dar calor. Quiere crear algo que lleve su firma y ser reconocido por lo que es.',
    gifts: 'Es generoso, leal y afectuoso. Anima a otros y da la cara cuando hace falta.',
    shadow: 'Puede depender del aplauso, tomar una crítica como una ofensa o dejarse llevar por la emoción del momento.',
    love: 'Ama con gestos grandes y espera ser elegido. Le ayuda reconocer al otro con la misma luz que pide.',
    work: 'Rinde al dirigir, enseñar y crear. Le conviene compartir el mérito.',
    balance: 'Haga algo valioso sin contárselo a nadie.' }),
  sign('virgo', 'Virgo', '♍', '23 de agosto a 22 o 23 de septiembre', 'tierra', 'mutable', 'Mercurio', '', 'La doncella con la espiga', 'El vientre', ['Precisión', 'Servicio', 'Mejora'], {
    essence: 'La espiga recuerda la cosecha: separar el grano de la paja. Mira de cerca, ordena y busca que las cosas funcionen.',
    gifts: 'Es práctico y analítico. Aprovecha lo que hay, nota el detalle y ayuda con hechos.',
    shadow: 'La crítica puede volverse dureza, con otros o consigo. Le cuesta dar algo por terminado.',
    love: 'Quiere en lo cotidiano: resuelve, acompaña y recuerda. Le ayuda recibir cuidado sin corregir la manera.',
    work: 'Rinde donde se valora la calidad. Le conviene decidir desde el comienzo qué es suficiente.',
    balance: 'Agradezca algo tal como está, sin mejorarlo.' }),
  sign('libra', 'Libra', '♎', '22 o 23 de septiembre a 22 o 23 de octubre', 'aire', 'cardinal', 'Venus', '', 'La balanza', 'La cadera y las nalgas', ['Equilibrio', 'Encuentro', 'Belleza'], {
    essence: 'Llega con el equinoccio de septiembre, cuando el día y la noche duran casi lo mismo. Se conoce en el encuentro con otra persona.',
    gifts: 'Tiene trato amable, sentido de la justicia y buen gusto. Escucha las dos partes y acerca posiciones.',
    shadow: 'Puede dudar demasiado, ceder para evitar un disgusto o impacientarse cuando se rompe la armonía.',
    love: 'Necesita reciprocidad y conversación. Le ayuda decir lo que no le gusta antes de acumularlo.',
    work: 'Rinde al negociar, diseñar y asesorar. Le conviene ponerle fecha a sus decisiones.',
    balance: 'Diga primero lo que usted quiere y después pregunte al otro.' }),
  sign('escorpio', 'Escorpio', '♏', '23 o 24 de octubre a 21 o 22 de noviembre', 'agua', 'fijo', 'Marte', 'Plutón', 'El escorpión', 'Los genitales', ['Intensidad', 'Lealtad', 'Transformación'], {
    essence: 'Baja a lo que no se dice. Prefiere una verdad incómoda a una paz de apariencia y sabe volver a empezar.',
    gifts: 'Juzga con claridad, guarda un secreto y no se asusta ante una crisis. Va hasta el fondo.',
    shadow: 'Puede ser celoso, severo o desconfiado. Le cuesta perdonar y a veces controla para no sentirse vulnerable.',
    love: 'Se entrega entero o no se entrega. Le ayuda preguntar directamente en lugar de poner a prueba.',
    work: 'Rinde al investigar, reparar y manejar situaciones delicadas. Le conviene elegir sus batallas.',
    balance: 'Suelte una cuenta pendiente que ya no cambia nada.' }),
  sign('sagitario', 'Sagitario', '♐', '22 de noviembre a 21 de diciembre', 'fuego', 'mutable', 'Júpiter', '', 'El arquero', 'Los muslos', ['Sentido', 'Aventura', 'Confianza'], {
    essence: 'El arquero apunta lejos. Busca un horizonte, una explicación o una fe que haga más ancha la vida.',
    gifts: 'Es intuitivo, optimista y franco. Contagia confianza y aprende de cada viaje.',
    shadow: 'Puede ser inquieto, exagerar o prometer de más. A veces confunde su opinión con la verdad.',
    love: 'Necesita libertad y proyectos compartidos. Le ayuda quedarse cuando la conversación se pone difícil.',
    work: 'Rinde al enseñar, explorar y abrir mercados. Le conviene revisar los detalles antes de lanzarse.',
    balance: 'Acerque el blanco: ¿cuál es el primer paso de esta semana?' }),
  sign('capricornio', 'Capricornio', '♑', '21 o 22 de diciembre a 19 o 20 de enero', 'tierra', 'cardinal', 'Saturno', '', 'La cabra con cola de pez', 'Las rodillas', ['Responsabilidad', 'Meta', 'Paciencia'], {
    essence: 'Sube la montaña paso a paso. Comienza con el solsticio de diciembre y sabe que lo valioso toma tiempo.',
    gifts: 'Es serio, justo y disciplinado. Cumple lo que promete y piensa a largo plazo.',
    shadow: 'Puede volverse pesimista, escéptico o frío. Le cuesta descansar y pedir ayuda.',
    love: 'Demuestra el afecto con compromiso y apoyo. Le ayuda decir con palabras lo que da por sabido.',
    work: 'Rinde al organizar, dirigir y sostener. Le conviene celebrar los avances y no solo la llegada.',
    balance: 'Reserve un rato que no tenga que servir para nada.' }),
  sign('acuario', 'Acuario', '♒', '20 o 21 de enero a 18 o 19 de febrero', 'aire', 'fijo', 'Saturno', 'Urano', 'El aguador', 'Las pantorrillas y los tobillos', ['Independencia', 'Ideas', 'Comunidad'], {
    essence: 'Vierte para todos el agua que lleva. Piensa en el grupo y en el futuro, y defiende el derecho a ser diferente.',
    gifts: 'Es independiente, fiel a sus principios y original. Ve una solución donde otros repiten la costumbre.',
    shadow: 'Puede distanciarse de lo que siente, llevar la contraria por reflejo o dispersarse en ideas que no aterriza.',
    love: 'Ama desde la amistad y el respeto por el espacio. Le ayuda mostrar que también necesita al otro.',
    work: 'Rinde al innovar y trabajar por una causa. Le conviene explicar su idea con un ejemplo sencillo.',
    balance: 'Pregunte a alguien cómo está y quédese a escuchar la respuesta.' }),
  sign('piscis', 'Piscis', '♓', '19 o 20 de febrero a 19 o 20 de marzo', 'agua', 'mutable', 'Júpiter', 'Neptuno', 'Los dos peces', 'Los pies', ['Empatía', 'Imaginación', 'Entrega'], {
    essence: 'Dos peces nadan en direcciones opuestas, unidos por un lazo. Cierra el zodiaco con la capacidad de sentir lo que sienten los demás.',
    gifts: 'Es sensible, paciente y generoso. Imagina, perdona y consuela.',
    shadow: 'Puede evadirse, confundirse o cargar con penas ajenas. Le cuesta poner límites y a veces se muestra tímido.',
    love: 'Ama con ternura y tiende a idealizar. Le ayuda mirar los hechos además de las señales.',
    work: 'Rinde en lo artístico, lo espiritual y el cuidado. Le conviene una rutina que le devuelva a tierra.',
    balance: 'Antes de ayudar, pregúntese si eso le corresponde.' }),
].map((entry, i, all) => ({ ...entry, place: i, opposite: all[(i + 6) % 12]?.id }))
signs.forEach((entry, i) => { entry.opposite = signs[(i + 6) % 12].id })

export const signOf = id => signs.find(entry => entry.id === id) || null
export const signNamed = name => signs.find(entry => entry.name === name) || null

const axes = ['Yo y el otro', 'Lo propio y lo compartido', 'La pregunta y el sentido', 'El hogar y el mundo', 'La persona y el grupo', 'El orden y la entrega']
export const axisOf = entry => axes[entry.place % 6]

// The longitude of the Sun with the low precision formula of the Astronomical
// Almanac: about a hundredth of a degree, a quarter of an hour, around now.
const radians = Math.PI / 180
export function solarLongitude(time) {
  const n = time / 86400000 + 2440587.5 - 2451545
  const g = (357.528 + 0.9856003 * n) * radians
  const longitude = 280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)
  return ((longitude % 360) + 360) % 360
}
const placeAt = time => Math.floor(solarLongitude(time) / 30)

// The Sun does not change sign on the same day every year. The day is taken
// with the time of Colombia, five hours behind Greenwich.
const zone = 5 * 3600000
export function solarSign(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '')
  if (!match) return null
  const start = new Date(0)
  start.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  const from = start.getTime() + zone, to = from + 86400000 - 1
  const first = placeAt(from), last = placeAt(to)
  const chosen = signs[placeAt(from + 43200000)]
  if (first === last) return { sign: chosen, change: null }
  let a = from, b = to
  while (b - a > 60000) {
    const middle = (a + b) / 2
    if (placeAt(middle) === first) a = middle
    else b = middle
  }
  // The formula is not good enough to say the minute.
  const quarter = Math.min(95, Math.round((b - from) / 900000))
  return { sign: chosen, change: { before: signs[first], after: signs[last], at: String(Math.floor(quarter / 4)).padStart(2, '0') + ':' + String(quarter % 4 * 15).padStart(2, '0') } }
}

// The cards that the Golden Dawn gives to each sign: a major arcana for the
// sign, another for its ruler and one numbered card for every ten degrees.
const suits = { fuego: 'Bastos', agua: 'Copas', aire: 'Espadas', tierra: 'Oros' }
const ranks = ['Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']
// The decans follow the planets from the slowest to the fastest, with Mars at
// both ends of the year.
const wheel = ['Marte', 'Sol', 'Venus', 'Mercurio', 'Luna', 'Saturno', 'Júpiter']
export function decansOf(entry) {
  const base = { cardinal: 0, fijo: 3, mutable: 6 }[entry.mode]
  return [0, 1, 2].map(i => ({
    card: ranks[base + i] + ' de ' + suits[entry.element], planet: wheel[(entry.place * 3 + i) % 7],
    degrees: i * 10 + '° a ' + (i + 1) * 10 + '°',
  }))
}
const byDecan = new Map(signs.flatMap(entry => decansOf(entry).map(({ card, planet, degrees }) => [card, { sign: entry, planet, degrees }])))
export const decanOfCard = title => byDecan.get(title) || null
