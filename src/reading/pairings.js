// Short, original paraphrases. Keep a documented rule separate from the
// application of that rule to the querent's particular cards.
const bunning = 'https://www.learntarot.com/'
const waite = 'https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html'
const peralta = 'https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page='
const course = 'https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page='
const bookT = 'https://jantetteroo.com/wp-content/uploads/2023/02/Mathers_and_felkin_golden_dawn_book_t_th.pdf#page='

function rule(kind, note, source, href) {
  return { kind, note, source, href }
}

function orderedWaite(note, rank) {
  return {
    ...rule('Pareja documentada en este orden', note, 'A. E. Waite · III, § 2', waite + '#:~:text=Wands%3A%20' + rank),
    ordered: true,
  }
}

// Each entry is listed on the author's page for the first card. Her
// reinforcing/opposing pairs are symmetric, their role in the spread isn't.
const pairs = {
  'El Loco': ['00', {
    'El Hierofante': 'El deseo de probar un camino propio pone en cuestión una costumbre aprendida.',
    'Cuatro de Oros': 'Antes de dar el salto, distingue lo que de verdad necesitas conservar de lo que sujetas por miedo.',
    Juicio: 'Una revisión sincera de lo vivido puede dejarte en libertad de empezar de otra manera.',
    'Tres de Bastos': 'La curiosidad y la mirada a largo plazo invitan a explorar un terreno desconocido.',
  }],
  'La Sacerdotisa': ['02', {
    'El Ermitaño': 'Ambas cartas invitan a hacer silencio para reconocer una respuesta propia.',
    'Cuatro de Espadas': 'Una pausa sin distracciones puede aclarar una impresión que aún cuesta explicar.',
    'Ocho de Bastos': 'La prisa por poner un plan en marcha compite con la necesidad de escuchar primero.',
  }],
  'El Hierofante': ['05', {
    'Los Amantes': 'Una elección personal puede poner a prueba los valores que heredaste de tu entorno.',
    'Tres de Oros': 'Aprender dentro de un grupo permite reconocer qué puedes aportar y qué necesitas practicar.',
    'Ocho de Oros': 'Una enseñanza compartida se convierte en destreza al practicarla una y otra vez.',
  }],
  'Los Amantes': ['06', {
    'El Ermitaño': 'La cercanía pide dejar espacio para que cada persona piense por su cuenta.',
    'Tres de Espadas': 'El deseo de unión hace más importante poner en palabras aquello que duele.',
    'Dos de Copas': 'La elección de acercarse cobra sentido en los gestos de reciprocidad.',
    'Diez de Copas': 'Una decisión compartida invita a pensar en el bienestar de todo el círculo cercano.',
  }],
  'El Carro': ['07', {
    Fuerza: 'La firmeza al dirigir y la paciencia al persuadir ofrecen dos maneras de afrontar la misma resistencia.',
    'Ocho de Espadas': 'Antes de insistir en una dirección, conviene separar los impedimentos reales de las dudas.',
    'Seis de Bastos': 'Avanzar con un propósito claro facilita reconocer lo conseguido y a quienes lo hicieron posible.',
  }],
  Fuerza: ['08', {
    'Ocho de Copas': 'Sostener un esfuerzo y reconocer cuándo retirarse pueden exigir el mismo valor.',
    'El Colgado': 'La paciencia se expresa al permitir que una situación madure sin forzar una respuesta.',
    'Nueve de Bastos': 'La resistencia se refuerza. Decide qué parte del esfuerzo merece todavía tu energía.',
  }],
  'El Ermitaño': ['09', {
    'Dos de Copas': 'Un tiempo a solas puede ayudarte a saber qué quieres ofrecer en un encuentro.',
    'Tres de Copas': 'El deseo de retirarse contrasta con el alivio que puede dar la compañía.',
    'Ocho de Copas': 'La búsqueda de sentido invita a dejar atrás algo que ya no te satisface.',
  }],
  'La Rueda de la Fortuna': ['10', {
    'Dos de Espadas': 'Aunque se aplace una decisión, las circunstancias pueden seguir cambiando.',
    'Cuatro de Oros': 'El afán de conservar lo conocido puede restarte margen para adaptarte a un cambio.',
    'Ocho de Bastos': 'El ritmo se acelera. Distingue qué pide una respuesta pronta y qué puede esperar.',
  }],
  Justicia: ['11', {
    'Siete de Espadas': 'Revisa si el atajo que parece conveniente deja una responsabilidad sin atender.',
    Juicio: 'Reconocer el propio papel en una decisión permite revisar sus consecuencias y reparar lo necesario.',
    'Diez de Bastos': 'La responsabilidad se cruza con la sobrecarga. Aclara qué parte del peso te corresponde.',
    'Siete de Oros': 'Antes de decidir si continuar, compara el esfuerzo invertido con los resultados observables.',
  }],
  'El Colgado': ['12', {
    'Cuatro de Oros': 'Soltar un poco de control puede mostrar una alternativa que antes no veías.',
    'Diez de Bastos': 'Detenerte permite distinguir entre una renuncia elegida y una carga asumida por costumbre.',
    'Cuatro de Espadas': 'La pausa gana importancia. Deja descansar el asunto antes de intentar mirarlo desde otro ángulo.',
  }],
  Muerte: ['13', {
    Juicio: 'La posibilidad de empezar de nuevo invita a reconocer qué etapa necesita terminar.',
    'Cinco de Copas': 'El cierre de una etapa pide dar tiempo a la tristeza por lo que se deja atrás.',
    'Ocho de Copas': 'La decisión de alejarte cobra sentido al admitir que algo ya cumplió su propósito.',
  }],
  'El Diablo': ['15', {
    'Cuatro de Bastos': 'La posibilidad de disfrutar con libertad invita a identificar qué compromiso te ata en exceso.',
    'Siete de Copas': 'Una fantasía atractiva puede ocultar el precio de mantener un hábito.',
    'Ocho de Espadas': 'La sensación de estar atrapado se intensifica. Examina qué límite podrías cuestionar sin ponerte en riesgo.',
  }],
  'La Luna': ['18', {
    'El Sol': 'Lo que parecía confuso se puede contrastar con un hecho que esté a plena vista.',
    'Siete de Copas': 'La imaginación se amplifica. Comprueba qué parte de una posibilidad nace de un deseo o un temor.',
    'Dos de Espadas': 'La duda puede crecer cuando evitas mirar una parte incómoda de la decisión.',
  }],
  'El Sol': ['19', {
    'El Mundo': 'El logro se entiende mejor cuando puedes nombrar qué has aprendido al completar el proceso.',
    'Seis de Bastos': 'El reconocimiento externo se une al disfrute de ver el propio avance.',
    'Ocho de Copas': 'Recuperar la ilusión puede requerir apartarse de una experiencia que agota.',
  }],
  Juicio: ['20', {
    'Cinco de Copas': 'Revisar lo ocurrido puede convertir el arrepentimiento en una oportunidad de reparar algo.',
    'Nueve de Espadas': 'La culpa puede dificultar una evaluación serena de tus actos.',
    'Siete de Oros': 'Mirar los frutos de un esfuerzo permite decidir si quieres seguir por el mismo camino.',
  }],
  'El Mundo': ['21', {
    'Cinco de Bastos': 'Un objetivo compartido pide reconciliar esfuerzos que tiran en distintas direcciones.',
    'Diez de Copas': 'La sensación de haber completado algo se amplía al compartirla con quienes te importan.',
    'Diez de Oros': 'Al cerrar una etapa, mira qué recursos o aprendizajes pueden seguir sirviendo a otras personas.',
  }],
  'El Emperador': ['04', {
    'La Emperatriz': 'La disciplina y el cuidado piden equilibrio. Demasiada estructura puede ahogar lo que quieres ver crecer.',
    'Siete de Copas': 'Un límite claro ayuda a elegir entre posibilidades que dispersan la atención.',
    'Cinco de Espadas': 'La voluntad de ganar a toda costa pone a prueba el respeto por las reglas.',
    'El Hierofante': 'Las normas compartidas dan fuerza a la autoridad. Conviene revisar a quién sirven.',
    Justicia: 'La autoridad gana legitimidad cuando aplica un criterio justo.',
    'Dos de Bastos': 'La iniciativa personal cobra peso al asumir la responsabilidad de decidir.',
    'Tres de Bastos': 'Ambas cartas piden hacerse cargo del rumbo que se elige.',
    'Cuatro de Oros': 'La necesidad de control se refuerza. Revisa cuánto necesitas sujetar para sentirte a salvo.',
  }],
  'La Emperatriz': ['03', {
    Muerte: 'Para dar espacio a algo que nace puede hacer falta dejar terminar otra etapa.',
    'Cuatro de Oros': 'El impulso de compartir encuentra resistencia en el miedo a perder lo que se tiene.',
    'Los Amantes': 'El placer compartido puede ser una forma de cuidar el vínculo.',
    'La Estrella': 'La generosidad de ambas cartas favorece dar y recibir afecto.',
    'Nueve de Copas': 'El disfrute cobra importancia. También cuenta saber recibir lo que te hace bien.',
    'Siete de Oros': 'Lo que has cuidado pide una pausa para observar sus frutos.',
    'Diez de Oros': 'El cuidado toma forma en algo tangible que se puede compartir.',
  }],
  'El Mago': ['01', {
    'La Sacerdotisa': 'Hay una tensión entre intervenir y escuchar primero lo que todavía no se ha dicho.',
    'El Colgado': 'El impulso de actuar encuentra una pausa que permite cambiar de perspectiva.',
    'Siete de Copas': 'La concentración se dispersa cuando todas las opciones siguen abiertas.',
    'Cuatro de Espadas': 'La necesidad de actuar compite con la de recuperar fuerzas.',
    'Ocho de Espadas': 'La sensación de estar sin salida contrasta con las herramientas que ya tienes.',
    'El Carro': 'La voluntad gana dirección cuando eliges una sola meta.',
    'Dos de Bastos': 'Tomar la iniciativa pone a prueba la confianza en tus propios medios.',
    'Ocho de Bastos': 'Una idea puede ponerse en marcha con rapidez si el siguiente paso está claro.',
    'Ocho de Oros': 'La habilidad se vuelve útil con la práctica sostenida y atenta.',
  }],
  'La Torre': ['16', {
    'El Carro': 'Un cambio brusco cuestiona cuánto puedes controlar del rumbo elegido.',
    Templanza: 'El contraste entre ruptura y moderación invita a recuperar el equilibrio por etapas.',
    'La Estrella': 'La sacudida y la calma se iluminan mutuamente. Mira qué puede devolverte confianza.',
    'Seis de Bastos': 'La necesidad de reconocimiento queda expuesta cuando cambia el escenario.',
    'Diez de Copas': 'La imagen de armonía se pone a prueba ante una ruptura de expectativas.',
    Muerte: 'Las dos imágenes de cambio señalan qué estructura ha dejado de sostenerte.',
    'El Sol': 'Algo que descoloca también puede hacer visible lo que antes costaba entender.',
    'Cinco de Oros': 'La inestabilidad acentúa la necesidad de buscar un apoyo concreto.',
  }],
  'La Estrella': ['17', {
    'El Diablo': 'La esperanza permite cuestionar una dependencia que parecía inamovible.',
    'La Luna': 'La confianza convive con la incertidumbre. Separa una intuición de un temor.',
    'Dos de Espadas': 'La apertura emocional se cruza con el impulso de protegerse y callar.',
    'Nueve de Espadas': 'La esperanza ofrece otra perspectiva sobre una preocupación insistente.',
    'El Loco': 'La confianza compartida por ambas cartas deja sitio para empezar de nuevo.',
    'Seis de Copas': 'La generosidad puede recuperar una forma sencilla de compartir.',
    'Diez de Copas': 'La ilusión cobra sentido al imaginar un bienestar que también incluya a los demás.',
  }],
  Templanza: ['14', {
    'Cinco de Bastos': 'Para cooperar hay que encontrar una medida común entre intereses que compiten.',
    'Siete de Copas': 'La moderación ayuda a distinguir un deseo viable entre muchos impulsos.',
    'Cinco de Espadas': 'El deseo de imponerse dificulta encontrar un punto de acuerdo.',
    'El Mundo': 'Ambas cartas reúnen partes distintas en un conjunto que tiene sentido.',
    'Dos de Copas': 'El entendimiento se fortalece cuando ambas partes pueden ajustar el acuerdo.',
    'Tres de Copas': 'Sumar fuerzas requiere que cada persona encuentre su sitio en el grupo.',
    'Dos de Oros': 'La flexibilidad ayuda a equilibrar dos demandas que cambian.',
    'Tres de Oros': 'La cooperación mejora al combinar habilidades distintas en una tarea concreta.',
  }],
}

// Peralta Gil's named examples. Respect the order of the three-card rows
// and don't import them into the custom double oracle.
const examples = {
  'As de Oros|Siete de Copas': [51, 'La seguridad material y la satisfacción afectiva pueden sostener una unión.'],
  'As de Oros|As de Copas|Siete de Oros': [51, 'La combinación pone el acento en un mensaje importante que merece ser comunicado.'],
  'Caballo de Copas|As de Copas': [119, 'El autor contempla un cambio de vivienda o una nueva forma de sentirse en casa en un vínculo.'],
  'As de Oros|Siete de Copas|Tres de Oros': [119, 'El autor vincula este grupo con sentirse a salvo tanto en lo afectivo como en lo que se piensa.'],
  'Tres de Copas|Tres de Espadas': [132, 'En el ejemplo del autor, una distancia interrumpe la expresión de cariño.'],
}

function fromPeralta(note, page, kind) {
  return rule(kind, note, 'Antonio Peralta Gil · p. ' + page, peralta + page)
}

export function documented(cards) {
  const [a, b] = cards
  if (a.tradition === 'waite') {
    if (cards.length !== 2) return
    const seven = cards.find(c => c.title === 'Siete de Copas')
    if (seven?.inverted && cards.some(c => c.title === 'Tres de Copas' && !c.inverted)) {
      return rule('Pareja documentada', 'Waite asocia esta pareja con la posibilidad de lograr algo. Aclarar qué quieres permite compartir un resultado concreto.', 'A. E. Waite · III, § 4', waite)
    }
    if (a.inverted || b.inverted) return
    // Here Waite specifies which card follows. The reverse order is not
    // the same rule, unlike Bunning's reinforcing or opposing pairs.
    if (a.title === 'Diez de Bastos' && b.title === 'Nueve de Espadas') {
      return orderedWaite('Para Waite, el éxito pierde su fruto cuando a la carga del Diez de Bastos le sigue la inquietud del Nueve de Espadas. Puedes haber cumplido la meta a costa de seguir pensando en el trabajo al acostarte.', 'Ten')
    }
    if (a.title === 'Sota de Bastos' && b.title === 'Sota de Copas') {
      return orderedWaite('Waite ve un matiz de rivalidad cuando la Sota de Copas sigue a la de Bastos. Es posible que el interés por una noticia y las ganas de ser quien la trae estén compitiendo. Conviene distinguir ambos motivos.', 'Page')
    }
    for (const [first, second] of [[a, b], [b, a]]) {
      const entry = pairs[first.title]
      const note = entry?.[1][second.title]
      if (note) return rule('Pareja documentada', note, 'Joan Bunning · ' + first.title, bunning + 'maj' + entry[0] + '.htm')
    }
  } else if (a.suit && !a.oracle && !cards.some(c => c.inverted)) {
    const key = cards.map(c => c.title).join('|')
    const example = examples[key] || (cards.length === 2 && examples[b.title + '|' + a.title])
    if (example) return fromPeralta(example[1], example[0], cards.length === 2 ? 'Pareja documentada' : 'Trío documentado')
  }
}

// [two upright, three upright, two reversed, three reversed]. A missing
// entry is deliberate. Avoid transferring demeaning or diagnostic readings.
const waiteRanks = {
  As: ['comprobar una apariencia engañosa', 'reconocer un primer logro', 'examinar una rivalidad', 'revisar los excesos'],
  Dos: ['buscar un acuerdo', 'afianzar la seguridad', 'aclarar una desconfianza', 'atender un temor'],
  Tres: ['dar tiempo a las cosas', 'unir esfuerzos', 'recuperar seguridad', 'recobrar la calma'],
  Cuatro: ['observar qué te quita el sueño', 'reservar tiempo para reflexionar', 'aclarar una disputa', 'atender la inquietud'],
  Cinco: ['mantener la atención', 'sostener una decisión', 'reconsiderar un revés', 'examinar una vacilación'],
  Seis: ['reconocer una irritación', 'valorar lo conseguido', 'revisar un tropiezo', 'disfrutar de lo recibido'],
  Siete: ['prestar atención a una noticia', null, null, 'dar espacio al gozo'],
  Ocho: ['aprender algo nuevo', 'examinar un compromiso compartido', 'hacer frente a un contratiempo', 'examinar qué se muestra en público'],
  Nueve: ['atender a lo que recibes', 'reconocer un logro', 'valorar una pequeña ganancia', 'evitar una imprudencia'],
  Diez: ['preparar un cambio', 'adaptarse a una situación nueva', 'contrastar una expectativa con los hechos', 'asimilar una decepción'],
  Sota: ['atender una inquietud', 'reconocer una disputa', 'revisar el entorno social', 'detectar la falta de iniciativa'],
  Caballero: ['explorar la cercanía', 'abrir un debate', 'observar qué te hace reaccionar', 'afrontar un encuentro difícil'],
  Reina: ['valorar una amistad sincera', null, 'revisar una tarea compartida', 'examinar los excesos'],
  Rey: ['escuchar un consejo', 'consultar otras perspectivas', 'revisar los proyectos', 'aclarar un intercambio comercial'],
}

// El Rey de Copas applies the second set if *any* of the cards is reversed.
const spanishRanks = {
  As: [78, 'verificar una promesa', 'confiar en el propio criterio', 'revisar una rivalidad', 'cuidar lo que se expone'],
  Dos: [84, 'concretar un pacto', 'afianzar la seguridad', 'revisar los términos del acuerdo', 'dar nombre a un temor'],
  Tres: [90, 'tener paciencia', 'prepararse para un giro inesperado', 'cuidar el bienestar', 'recuperar la serenidad'],
  Cuatro: [96, 'contemplar otro ángulo', 'atender los desvelos', 'aclarar una disputa', 'dar espacio a la inquietud'],
  Cinco: [102, 'mantenerse alerta', 'sostener una decisión propia', 'revisar un contratiempo', 'reconocer los límites de una situación'],
  Seis: [108, 'reconocer una irritación', 'examinar los motivos de un regalo', 'prevenir un tropiezo', 'valorar lo recibido'],
  Siete: [114, 'examinar un negocio', 'revisar la confianza', 'observar a quién se presta un servicio', 'dar espacio al disfrute'],
  Sota: [132, 'medir las palabras', 'revisar una actitud despreocupada', 'observar el comportamiento en grupo', 'revisar la falta de compromiso'],
  Caballero: [140, 'contemplar un cambio de casa', 'considerar un desplazamiento corto', 'cuidar el amor propio', 'prever imprevistos'],
  Rey: [147, 'escuchar un consejo', 'identificar con qué apoyo cuentas', 'revisar la viabilidad de un plan', 'aclarar intereses comerciales'],
}

function commonRank(cards) {
  if (cards.some(c => !c.suit || c.oracle)) return
  const ranks = cards.map(c => c.title.split(' de ')[0].replace(/^Caballo$/, 'Caballero'))
  if (!ranks.every(r => r === ranks[0]) || new Set(cards.map(c => c.suit)).size !== cards.length) return
  return ranks[0]
}

const plurals = {
  As: 'ases', Dos: 'doses', Tres: 'treses', Cuatro: 'cuatros', Cinco: 'cincos',
  Seis: 'seises', Siete: 'sietes', Ocho: 'ochos', Nueve: 'nueves', Diez: 'dieces',
  Sota: 'sotas', Caballero: 'caballeros', Reina: 'reinas', Rey: 'reyes',
}

export function repeatedRank(cards) {
  const rank = commonRank(cards)
  if (!rank) return
  const spanish = cards[0].tradition !== 'waite'
  const reversed = cards.filter(c => c.inverted).length
  if (!spanish && reversed && reversed !== cards.length) return
  const row = (spanish ? spanishRanks : waiteRanks)[rank]
  const idea = row?.[cards.length - 2 + (reversed ? 2 : 0) + (spanish ? 1 : 0)]
  if (!idea) return
  const subject = (rank === 'Sota' || rank === 'Reina' ? 'Las ' : 'Los ') +
    (cards.length === 2 ? 'dos ' : 'tres ') + plurals[rank]
  const note = subject + ' de distintos palos invitan a ' + idea + '.'
  return spanish
    ? rule('Rango repetido', note, 'El Rey de Copas · p. ' + row[0], course + row[0])
    : rule('Rango repetido', note, 'A. E. Waite · III, § 5', waite)
}

// A second historical reading for upright trios. Do not equate the court
// offices of Book T with Waite's or apply these to the two-deck oracle.
const goldenDawnTrios = {
  As: [49, 'los recursos que acompañan un logro'],
  Dos: [50, 'la posibilidad de reorganizar tareas o acuerdos'],
  Tres: [50, 'la importancia de comprobar una versión antes de aceptarla'],
  Cuatro: [50, 'la constancia que requiere el trabajo cotidiano'],
  Cinco: [50, 'el desacuerdo que conviene resolver antes de avanzar'],
  Seis: [50, 'el valor de una ganancia concreta'],
  Siete: [49, 'las condiciones de un pacto'],
  Ocho: [49, 'los desplazamientos y cambios de entorno'],
  Nueve: [49, 'el intercambio de mensajes'],
  Diez: [49, 'lo que se intercambia al comprar o vender'],
}
const peraltaTrios = {
  As: [43, 'una oportunidad imprevista'],
  Dos: [44, 'el tiempo que necesita una decisión en equipo'],
  Tres: [44, 'la adaptación a un giro repentino'],
  Cinco: [46, 'una disputa que afecta al grupo'],
  Seis: [46, 'la diferencia entre expectativas y resultados'],
  Siete: [47, 'la prudencia ante el resentimiento'],
  Sota: [42, 'la influencia del entorno sobre la propia madurez'],
  Caballero: [41, 'un cambio de ambiente cercano'],
  Rey: [41, 'el apoyo de un círculo nuevo'],
}

export function trioTradition(cards) {
  if (cards.length !== 3 || cards.some(c => c.inverted)) return
  const tarot = cards[0].tradition === 'waite'
  const row = (tarot ? goldenDawnTrios : peraltaTrios)[commonRank(cards)]
  if (!row) return
  const [page, idea] = row
  const note = 'Otra lectura del trío destaca ' + idea + '.'
  return tarot ? rule('Trío de un mismo rango', note, 'Golden Dawn · Book T, PDF p. ' + page, bookT + page)
    : fromPeralta(note, page, 'Trío de un mismo rango')
}

// The row is the card being read, the column a flanking suit. In particular
// an Espada surrounded by Copas and a Copa surrounded by Espadas differ.
const surroundings = {
  oros: {
    copas: 'la estabilidad que aporta un vínculo',
    espadas: 'el obstáculo que limita tus recursos',
    bastos: 'el esfuerzo necesario para conseguir estabilidad',
  },
  copas: {
    oros: 'el apoyo concreto que da seguridad al vínculo',
    espadas: 'la dificultad que hace falta afrontar para acercarse',
    bastos: 'el trabajo de sostener el vínculo día a día',
  },
  espadas: {
    oros: 'los recursos que ayudan a resolver el conflicto',
    copas: 'la posibilidad de reparar un vínculo',
    bastos: 'la actividad que permite salir del atasco',
  },
  bastos: {
    oros: 'el fruto material del trabajo',
    copas: 'el apoyo afectivo en lo que emprendes',
    espadas: 'la dificultad que frena un proyecto',
  },
}

function spanishSuits(cards) {
  const center = cards[1].suit
  const sides = [...new Set([cards[0].suit, cards[2]?.suit])].filter(s => s && s !== center)
  if (!sides.length) return
  const [first, second] = sides.map(s => surroundings[center][s])
  const name = center[0].toUpperCase() + center.slice(1)
  const note = 'Al leer ' + name + ' junto a ' + sides.join(' y ') + ', observa ' + first + (second ? ' y ' + second : '') + '.'
  return fromPeralta(note, center === 'oros' || center === 'copas' ? 22 : center === 'bastos' ? 23 : 24, 'Influencia de los palos')
}

const opposite = { bastos: 'copas', copas: 'bastos', oros: 'espadas', espadas: 'oros' }
const affinity = { espadas: ['copas', 'bastos'], bastos: ['espadas', 'oros'] }
const friendly = (a, b) => affinity[a]?.includes(b) || affinity[b]?.includes(a)
const emphasis = { bastos: 'la iniciativa', copas: 'la sensibilidad', oros: 'la estabilidad material', espadas: 'el discernimiento' }

function dignities([left, middle, right]) {
  const a = left.suit, b = middle.suit, c = right.suit
  // Book T gives the two outer cards precedence when they oppose each
  // other. Strength describes emphasis and never changes the printed face.
  let note
  if (opposite[a] === c) {
    note = 'Los extremos, ' + a + ' y ' + c + ', se contrarrestan. En el centro sigue destacando ' + emphasis[b] + '.'
  } else if (a === b && b === c) {
    note = 'El mismo palo a ambos lados intensifica el tema central, ' + emphasis[b] + ', incluso si resulta difícil.'
  } else if (a === c && a === opposite[b]) {
    note = 'Las dos cartas de ' + a + ' restan fuerza al palo de ' + b + ' en el centro. Conviene dar más espacio a los extremos.'
  } else {
    const effect = side => {
      if (side === b) return 'La repetición de ' + b + ' refuerza el tema central.'
      if (side === opposite[b]) return 'El palo de ' + side + ' ofrece resistencia a ' + emphasis[b] + '.'
      if (friendly(side, b)) return 'El palo de ' + side + ' apoya ' + emphasis[b] + ' en el centro.'
    }
    const effects = [...new Set([a, c])].map(effect).filter(Boolean)
    if (effects.length) note = effects.join(' ').replace(/\ba el /g, 'al ')
  }
  if (note) return rule('Dignidades elementales', note, 'Golden Dawn · Book T, Of the Dignities', bookT + 50)
}

// Bunning's suit contrasts are a second lens, distinct from the Golden
// Dawn's three-card dignities. Direction is our application to the spread.
const suitPairs = {
  bastos: {
    bastos: 'Dos impulsos se suman. Elige dónde concentrar esa energía antes de empezar otra cosa.',
    copas: 'La acción deja paso a una pregunta sobre cómo se siente lo que estás haciendo.',
    espadas: 'La idea inicial necesita pasar por una revisión crítica antes de avanzar.',
    oros: 'El entusiasmo encuentra una medida concreta en el tiempo y los recursos disponibles.',
  },
  copas: {
    copas: 'La segunda carta amplía la dimensión emocional de la primera. Distingue lo que deseas de lo que recibes.',
    bastos: 'Lo que sientes busca una forma de expresarse en un gesto.',
    espadas: 'Poner en palabras una emoción puede aclarar qué parte de ella corresponde a los hechos.',
    oros: 'Un deseo de cercanía pide una forma práctica de sostenerlo.',
  },
  espadas: {
    espadas: 'Se intensifica el análisis. Una pregunta precisa puede ser más útil que seguir multiplicando hipótesis.',
    bastos: 'Una decisión se pone a prueba al actuar. Ensaya primero un paso que puedas revisar.',
    copas: 'La emoción matiza el juicio. Importa tanto lo que dices como el efecto que puede tener en quien escucha.',
    oros: 'La experiencia concreta permite contrastar una idea con lo que sucede en la práctica.',
  },
  oros: {
    oros: 'Se acentúa la parte tangible de la consulta. Revisa qué recurso tienes y cuál necesitas todavía.',
    bastos: 'Aparece una tensión entre proteger lo conseguido y asumir el riesgo de probar algo nuevo.',
    copas: 'Junto a lo que resulta práctico, también cuenta cómo te hace sentir.',
    espadas: 'Lo que parecía funcionar por costumbre merece una pregunta que ponga a prueba sus razones.',
  },
}

export function suitRule(cards) {
  if (cards.some(c => !c.suit)) return
  if (cards[0].tradition !== 'waite') return spanishSuits(cards)
  if (cards.length === 3) return dignities(cards)
  if (cards.every(c => /^(Sota|Caballero) de /.test(c.title)) && cards[0].title.split(' ')[0] !== cards[1].title.split(' ')[0]) {
    return rule('Figuras de la corte', 'La Sota tantea una posibilidad y el Caballero la lleva más lejos. Compara la intensidad de ambas actitudes.', 'Joan Bunning · Sota y Caballero', bunning + 'chrkpk.htm')
  }
  const [left, right] = cards.map(c => c.suit)
  const part = left === right || ([left, right].includes('oros') && ![left, right].includes('espadas')) ? 2 : 1
  return rule('Contraste de palos', suitPairs[left][right], 'Joan Bunning · Pares de palos', bunning + 'chst' + part + '.htm')
}

export const contrast = rule('Método de lectura', 'Se comparan los dos significados para buscar qué se refuerza o qué entra en tensión.', 'Joan Bunning · Lección 15', bunning + 'less15.htm')

// Supporting card references for the two worked examples. These sources
// discuss the individual cards, not a prescribed meaning of the whole trio.
export function exampleSources([first, , last]) {
  if (first.tradition !== 'waite') return []
  if (last.title === 'El Mago') {
    return [rule('Carta de cierre', 'El Mago aporta la capacidad de actuar con intención y aprovechar los propios recursos.', 'Joan Bunning · El Mago', bunning + 'maj01.htm')]
  }
  return [
    rule('Primera figura', 'El Caballero de Oros pone en primer plano la constancia y la cautela.', 'Joan Bunning · Caballero de Oros', bunning + 'pkn.htm'),
    rule('Figura central', 'La Sota de Espadas plantea examinar con honestidad lo que se afirma.', 'Joan Bunning · Sota de Espadas', bunning + 'spg.htm'),
    rule('Carta de cierre', 'El As de Copas abre una posibilidad de acercamiento y expresión emocional.', 'Joan Bunning · As de Copas', bunning + 'ca.htm'),
  ]
}
