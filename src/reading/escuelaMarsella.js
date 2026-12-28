import { majorSources, rankSources, courtSources, methodSources } from './cursoFuentes.js'
import { marsellaMeaning } from './marsella.js'

// Síntesis propias del curso aportado. Las referencias remiten a sus publicaciones.
export const schoolIndex = 'https://laviainterior.com/escuela-gratuita-de-tarot-iniciatico/'
const learning = [['ver','Aprender a ver'],['espejo','Tarot espejo'],['pregunta','Preguntas al consultante'],['voz','Voz del tarot']]
const prompts = [
 '¿Qué herramientas tiene ya a mano?', '¿Qué conocimiento necesita tiempo para madurar?',
 '¿Qué idea necesita expresión?', '¿Qué límites sostienen su proyecto?',
 '¿Qué aprende de una guía y qué criterio conserva?', '¿Qué vínculos intervienen en su elección?',
 '¿Cómo coordina sus impulsos?', '¿Qué necesita sopesar antes de decidir?',
 '¿Qué ilumina su experiencia y qué queda por conocer?', '¿Qué cambia y qué puede poner en movimiento?',
 '¿Cómo se relaciona con sus impulsos?', '¿Qué cambia cuando mira desde otra posición?',
 '¿Qué forma de actuar está terminando?', '¿Qué necesita circular entre las partes?',
 '¿Qué deseo le da energía y dónde siente un apego?', '¿Qué revela la apertura de una estructura?',
 '¿Qué puede compartir y qué necesita reservar?', '¿Qué impresión merece contrastarse con los hechos?',
 '¿Qué claridad puede compartir?', '¿Qué decisión pide una respuesta?',
 '¿Qué partes de su experiencia puede reunir?', '¿Qué lleva consigo al emprender el camino?',
]
const observations = [
 'La mesa y los instrumentos invitan a distinguir los recursos disponibles de la habilidad para usarlos. La presentación puede ocultar lo que todavía falta aprender.',
 'El libro y el espacio recogido sugieren un saber que se cultiva en silencio. La reserva puede favorecer el estudio o impedir que lo aprendido encuentre expresión.',
 'La corona y el emblema del águila vinculan la creación con el pensamiento. Una idea necesita una forma en la que pueda expresarse.',
 'El asiento y el cetro hablan de una estructura que sostiene la voluntad. Conviene observar cuándo los límites protegen y cuándo se convierten en control.',
 'La bendición y las figuras que acompañan al Papa permiten pensar en la transmisión. Una enseñanza cobra vida cuando quien la recibe puede hacerla propia.',
 'Las miradas y los gestos reúnen distintas influencias alrededor de una elección. El deseo propio puede convivir con expectativas ajenas.',
 'El carro reúne fuerzas que pueden tirar en direcciones diferentes. La imagen invita a coordinar el impulso con un rumbo que tenga sentido.',
 'La espada y la balanza relacionan discernimiento y medida. Decidir implica reconocer qué pesa en cada lado y qué consecuencia se acepta.',
 'La lámpara ilumina una parte del camino. La experiencia permite avanzar con prudencia y compartir lo aprendido cuando llega el momento.',
 'La rueda sugiere que una posición puede cambiar. Observe qué parte del ciclo depende de sus decisiones y qué parte exige adaptación.',
 'La figura y el animal permiten explorar cómo se relacionan la conciencia y el impulso. La energía puede encauzarse con atención y tacto.',
 'La suspensión altera el punto de vista. Una pausa puede ayudar a estudiar lo que antes quedaba fuera de la mirada.',
 'La figura que trabaja el suelo sugiere una transformación activa. Puede ser necesario retirar una forma agotada para que otra crezca.',
 'El paso del líquido entre recipientes representa un intercambio. La medida y el cuidado permiten que distintas necesidades se comuniquen.',
 'Las figuras enlazadas permiten observar deseo, creatividad y apego. Reconocer dónde se deposita la energía abre margen para elegir.',
 'La apertura de la casa permite mirar lo que una estructura mantenía dentro. Un cambio puede liberar energía y pedir una nueva organización.',
 'El agua que fluye hacia el entorno invita a pensar en la generosidad y la pertenencia. Compartir también requiere atender los propios recursos.',
 'La luz lunar y las figuras bajo ella sugieren receptividad e imaginación. Una impresión puede explorarse con calma y contrastarse con lo que se sabe.',
 'Las figuras bajo el sol evocan vitalidad compartida. La claridad crece cuando el reconocimiento circula entre las personas.',
 'La llamada del ángel sugiere despertar y responder a algo pendiente. Una renovación puede requerir escuchar también a los demás.',
 'La figura central y los cuatro seres permiten observar la integración de distintos ámbitos. Conviene reconocer qué se ha reunido y qué queda por vivir.',
 'El caminante lleva su equipaje sin un destino fijado en la imagen. Su movimiento invita a distinguir libertad, dirección y cargas que ya no necesita.',
]
const rankThemes = [
 ['Potencial','Una capacidad está disponible y espera una elección para tomar forma.'],
 ['Acumulación','Se reúnen experiencias o recursos antes de actuar. La receptividad puede ayudar a preparar el siguiente paso.'],
 ['Creación','Lo acumulado se expresa con fuerza. Conviene observar si esa energía construye o deshace una forma.'],
 ['Seguridad','Una base estable permite sostener lo conseguido. Revise cuánto espacio deja para el movimiento.'],
 ['Tentación','Un deseo pone a prueba lo establecido. Puede abrir una búsqueda o llevar a repetir una reacción.'],
 ['Belleza','Las partes se reflejan y buscan una relación armoniosa. Observe qué forma de encuentro las reúne.'],
 ['Acción','La energía disponible pide una dirección. Elegir cómo actuar importa tanto como el impulso.'],
 ['Perfección','Los elementos buscan una forma completa dentro de su ámbito. Observe qué medida permite sostenerla.'],
 ['Crisis','Una tensión señala que la forma actual necesita revisión. La crisis puede preparar una nueva construcción.'],
 ['Cierre','El ciclo llega a su culminación y anuncia otro. Reconozca lo adquirido antes de continuar.'],
 ['Aprendizaje','La figura explora su capacidad y duda entre observar más o ensayar una acción.'],
 ['Movimiento','La figura lleva al mundo una capacidad adquirida. Su avance pide aceptar el cambio de circunstancias.'],
 ['Cuidado','La figura conoce y administra su ámbito. El cuidado puede volverse excesivo si pierde apertura.'],
 ['Dirección','La figura asume responsabilidad por lo que domina. Su criterio necesita conservar flexibilidad.'],
]
const fields = {
 oros: 'En oros, observe los recursos, el cuerpo y las condiciones materiales.',
 copas: 'En copas, observe los afectos, la receptividad y los vínculos.',
 espadas: 'En espadas, observe las ideas, las palabras y las decisiones.',
 bastos: 'En bastos, observe el deseo, la creatividad y la acción.',
}
export function schoolStudy(card) {
 if (card?.tradition !== 'marsella') return null
 if (card.number <= 22) {
  const i = card.number - 1
  return { prompt: prompts[i], observation: card.inverted ? marsellaMeaning(card).note : observations[i],
   links: learning.map(([key,label]) => [label, majorSources[card.number][key]]) }
 }
 const rank = (card.number - 23) % 14
 const [theme, detail] = rankThemes[rank]
 const href = rank < 10 ? rankSources[rank] : courtSources[rank - 10]
 return { theme, observation: marsellaMeaning(card).note || detail + ' ' + fields[card.suit],
  prompt: '¿Cómo se expresa «' + theme.toLowerCase() + '» en ' + card.suit + '?',
  links: [[rank < 10 ? 'Estudio del número' : 'Estudio de figuras', href]] }
}
export const schoolMethods = [
 ['Índice público de la escuela', schoolIndex],
 ['Lectura según la posición', methodSources.lectura],
 ['Método de lectura', methodSources.metodo],
 ['Lectura transpersonal', methodSources.transpersonal],
 ['Dos formas de lectura', methodSources.lectura2],
 ['Parejas que suman 21', methodSources.parejas21],
 ['Parejas de mellizos · primera parte', methodSources.mellizos],
 ['Parejas de mellizos · continuación', methodSources.mellizos2],
 ['Parejas de mellizos · cierre', methodSources.mellizos3],
 ['Estudio de los números', methodSources.numeros],
 ['Arcanos menores', methodSources.menores],
 ['El tarot y el miedo', methodSources.miedo],
 ['Las doce deformaciones', methodSources.deformaciones],
 ['Bases de Marsella', methodSources.bases],
]

// Las parejas 21 y los mellizos siguen las agrupaciones del curso.
const sumPairs = [
 [1,20,'inicio y renovación','Un primer ensayo puede recibir una respuesta que lo transforme en trabajo compartido.'],
 [2,19,'estudio y experiencia','Lo aprendido en privado encuentra claridad al vivirse y compartirse.'],
 [3,18,'creación y receptividad','Una creación puede crecer cuando hay espacio para imaginar y recibir.'],
 [4,17,'estructura y generosidad','Una base firme puede sostener aquello que se ofrece al entorno.'],
 [5,16,'enseñanza y apertura','Una guía puede ayudar a revisar una estructura de creencias y descubrir un criterio propio.'],
 [6,15,'elección y deseo','El deseo da energía a la elección. Conviene observar qué la impulsa y qué la ata.'],
 [7,14,'avance y ajuste','El avance necesita coordinar fuerzas y ajustar el intercambio entre ellas.'],
 [8,13,'medida y transformación','Una decisión puede dar forma a un cierre y abrir espacio a un cambio.'],
 [9,12,'prudencia y pausa','El estudio solitario puede profundizarse al suspender la búsqueda de respuestas.'],
 [10,11,'ciclo y fuerza','Ante un giro de las circunstancias, reconocer el impulso ayuda a responder.'],
]
const twins = [
 [1,11,'herramientas e impulso','La destreza del Mago encuentra en la Fuerza la invitación a reconocer su propia energía.'],
 [2,12,'estudio y perspectiva','La reserva de la Papisa puede ponerse en relación con la pausa y el cambio de mirada del Colgado.'],
 [3,13,'creación y transformación','La expresión creadora de la Emperatriz se relaciona con la capacidad del XIII de retirar formas agotadas.'],
 [4,14,'estructura y ajuste','La firmeza del Emperador encuentra en Templanza una manera de ajustar sus decisiones.'],
 [5,15,'autoridad y libertad creativa','El Papa transmite una tradición. El Diablo permite explorar el deseo y la creatividad que ponen a prueba sus límites.'],
 [6,16,'elección y apertura','Una elección puede hacerse más visible cuando se abre una estructura que parecía cerrada.'],
 [7,17,'avance y generosidad','El Carro busca dirección y la Estrella cuida lo que fluye en su entorno. Ambas perspectivas pueden complementarse.'],
 [8,18,'criterio e imaginación','La medida de Justicia se enriquece al examinar las impresiones que despierta la Luna.'],
 [9,19,'prudencia y claridad','La luz limitada del Ermitaño puede convertirse en claridad compartida bajo el Sol.'],
 [10,20,'ciclo y llamado','El giro de la Rueda y la llamada del Juicio permiten reconocer cuándo toca responder a un cambio.'],
]
const names = ['El Loco','El Mago','La Papisa','La Emperatriz','El Emperador','El Papa',
 'El Enamorado','El Carro','La Justicia','El Ermitaño','La Rueda de la Fortuna','La Fuerza',
 'El Colgado','Arcano XIII','La Templanza','El Diablo','La Casa Dios','La Estrella',
 'La Luna','El Sol','El Juicio','El Mundo']
const pairRows = [
 ...sumPairs.map(row => [...row,methodSources.parejas21]),
 ...twins.map((row,i) => [...row,i < 3 ? methodSources.mellizos : i < 6 ? methodSources.mellizos2 : methodSources.mellizos3]),
 [1,21,'inicio y realización','El primer gesto del Mago puede leerse junto a la integración del Mundo.','https://www.facebook.com/alejandrojodorowsky/posts/10158083860260059'],
 [3,4,'creación y estructura','La Emperatriz y el Emperador permiten observar cómo se expresan y sostienen las ideas.','https://www.facebook.com/alejandrojodorowsky/posts/10158083860260059'],
 [7,19,'avance y claridad','La dirección del Carro se relaciona con la claridad compartida del Sol.','https://www.facebook.com/alejandrojodorowsky/posts/10158083860260059'],
]
export function schoolPair(cards) {
 if (cards.length !== 2 || cards.some(c => c?.tradition !== 'marsella' || c.number > 22)) return null
 const [a,b] = cards.map(c => c.number)
 const pair = pairRows.find(([x,y]) => (a === x && b === y) || (a === y && b === x))
 if (!pair) return null
 const [, , theme, note, href] = pair
 return { theme, note, prompt: '¿Cómo se relacionan ' + theme + ' en esta situación?', href }
}
export function schoolPairsFor(card) {
 if (card?.tradition !== 'marsella' || card.number > 22) return []
 return pairRows.filter(([a,b]) => a === card.number || b === card.number).map(([a,b,theme,note,href]) => ({
  title: names[a] + ' + ' + names[b], theme, note, href,
 }))
}
