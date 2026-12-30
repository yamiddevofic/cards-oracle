// What Jess knows about this site by heart. It answers from here without
// any AI or network, so nothing that is typed leaves the device.
export const topics = [
  {
    id: 'empezar', title: '¿Cómo hago una tirada?', words: 'como empez comenz tirada hacer usar funciona pasos instruccion jugar leer',
    text: 'Toque el cofre para abrirlo y después uno de los siete mazos: se abre en la mesa y los demás se guardan en el cofre. Después toque «Empezar», diga para quién es la lectura y escriba la pregunta. El mazo se baraja siete veces. Después escoge la tirada, corta en uno de los tres montones, elige sus cartas y las va revelando. Cada carta le responde apenas la revela. Si son varias, al final le entrego todo en un solo mensaje.',
  },
  {
    id: 'mazo', title: '¿Qué mazo elijo?', words: 'mazo mazos baraja cual elijo elegir diferencia rider waite egipcio kier symbolon angeles fenestra oraculo espanola',
    text: 'Si está empezando, le recomiendo Rider-Waite: cada carta muestra una escena y se entiende fácil. La Baraja Española va al grano. Egipcio de Kier trae tres planos por lámina, Symbolon trabaja con personajes y signos, y Fenestra es otra versión de Rider-Waite. El Oráculo reúne dos barajas españolas: distingue cada copia y tiene una tirada clásica de 42 cartas en seis líneas, leídas de derecha a izquierda. Para cambiar de mazo antes de empezar, toque «Cambiar de mazo» o el cofre.',
  },
  {
    id: 'tirada', title: '¿Qué tirada me conviene?', words: 'tirada tiradas cual conviene disposicion cruz celta piramide cuadro herradura casas decision si no recomienda',
    text: 'Para una duda sencilla bastan tres cartas. Si está entre dos caminos, use «Decisión». Si necesita una orientación rápida, pruebe «Sí o no». Y si el asunto tiene muchas partes, la Cruz Celta o La herradura lo revisan con más detalle.',
  },
  {
    id: 'posiciones', title: '¿Qué significa cada posición?', words: 'posicion posiciones lugar lugares significa sitio orden cada', positions: true,
    text: 'La posición es la pregunta que responde cada carta. Una misma carta dice algo distinto en «Pasado» que en «Consejo». Lea primero la posición y luego mire la imagen.',
  },
  {
    id: 'pregunta', title: '¿Cómo formulo una buena pregunta?', words: 'pregunta preguntas preguntar formular formulo escribir redactar consulta buena ideas idea',
    text: 'Pregunte en presente y por algo que dependa de usted. «¿Qué me impide hoy buscar otro empleo?» sirve más que «¿Conseguiré empleo?». Cuente la situación concreta y evite preguntar qué piensa otra persona, porque eso las cartas no lo saben.',
  },
  {
    id: 'invertidas', title: '¿Qué es una carta invertida?', words: 'invertida invertidas reves boca abajo girada derecho orientacion al',
    text: 'Es una carta que sale al revés. Habla de lo mismo que al derecho, pero frenado, en exceso o guardado. Puede activar o quitar las invertidas en Ajustes antes de empezar. Ángeles y Symbolon siempre se leen al derecho.',
  },
  {
    id: 'sino', title: '¿Cómo funciona «Sí o no»?', words: 'si no balanza respuesta recuento cuenta doble centro',
    text: 'Salen cinco cartas. Cada una al derecho suma para el sí, cada invertida para el no, y la del centro vale doble. El resultado es una tendencia, no una orden. Si el mazo no usa invertidas no hay conteo, y las cartas quedan como argumentos.',
  },
  {
    id: 'ia', title: '¿Quién escribe la interpretación?', words: 'ia inteligencia artificial ollama openrouter gemini google groq openai chatgpt claude mistral deepseek grok gratis pago limite modelo quien escribe interpreta interpretacion mensaje robot',
    text: 'Si no configura nada, la lectura se arma en su dispositivo con los significados del mazo. En Ajustes puede conectar Ollama, que trabaja en su computador, o un servicio en la nube con su propia clave: OpenRouter, Google Gemini y Groq tienen uso gratis con un límite, y OpenAI, Claude, Mistral, DeepSeek, xAI y Cerebras son de pago. Ajustes dice el límite de cada uno. Cada mensaje dice si lo escribí con IA o si se armó en su dispositivo.',
  },
  {
    id: 'privacidad', title: '¿Qué pasa con mis datos?', words: 'dato datos privacidad privado seguro seguridad guarda guardan registro servidor almacena quien ve',
    text: 'No necesita cuenta. Las lecturas, las personas, las notas y los ajustes se quedan en este navegador, y la fecha de nacimiento siempre va cifrada. Con un código, todo queda cifrado y nadie más lo ve en este equipo. Si entra a su cuenta, se copian a ella las lecturas y los perfiles. Solo si activa una IA se le envían la pregunta, las cartas y un resumen de sus respuestas, nunca la fecha exacta.',
  },
  {
    id: 'sobreti', title: '¿Para qué sirve el perfil de cada persona?', words: 'sobre ti perfil persona personas hombre mujer genero trato masculino femenino neutro habla edad hijos pareja trabajo oficio vives nacimiento contexto',
    text: 'La primera vez que consulta para alguien le pregunto cómo tratarle, su fecha de nacimiento, su situación afectiva, si tiene hijos, a qué se dedica y con quién vive. Lo tengo en cuenta en sus lecturas y no lo vuelvo a preguntar. Todo es opcional, y puede cambiarlo o borrarlo en Menú › Personas si es tarotista, o en Menú › Mi perfil si consulta por curiosidad.',
  },
  {
    id: 'zoom', title: '¿Puedo ver una carta de cerca?', words: 'zoom acercar ampliar grande cerca detalle detalles ver imagen agrandar',
    text: 'Sí. Abra una carta y tóquela, use la rueda del mouse o separe dos dedos sobre ella. También tiene los botones de la lupa. Arrástrela para moverla y tóquela otra vez para volver a verla completa.',
  },
  {
    id: 'historial', title: '¿Dónde quedan mis lecturas?', words: 'historial guardar guardada lecturas recuperar anterior copia descargar exportar borrar',
    text: 'En Menú › Historial. Se guardan solas al revelar la última carta y siguen ahí al cerrar el navegador. Desde ahí también las busca, descarga una copia, la restaura, borra todo o apaga el guardado.',
  },
  {
    id: 'registrar', title: '¿Puedo anotar una lectura que hice con cartas de verdad?', words: 'registrar registro anotar presencial real fisica fisicas verdad propia manual vida',
    text: 'Sí, si usa la mesa como tarotista. En Menú › Registrar una lectura. La fecha y la hora ya vienen puestas. Escriba para quién fue, la pregunta, la tirada y las cartas que salieron. Si quiere, cuente también lo que se respondió. Queda en su historial como las demás.',
  },
  {
    id: 'cuenta', title: '¿Cómo entro con mi cuenta?', words: 'cuenta google entrar iniciar sesion correo dispositivo celular sincronizar',
    text: 'La cuenta es para tarotistas: guarda sus consultas, sus clientes y sus lecturas para encontrarlos en cualquier dispositivo. En Menú › Cuenta y privacidad toque «Continuar con Google» o pida un enlace a su correo. Si no ve esa opción, elija «Soy tarotista» en Menú › Cómo usa la mesa.',
  },
  {
    id: 'tarotista', title: '¿Qué cambia si soy tarotista?', words: 'tarotista curioso curiosa cliente clientes consultante consultantes rol uso profesional',
    text: 'Si es tarotista, puede entrar a su cuenta, guardar a sus clientes en Personas y registrar las lecturas que hace con sus propias cartas. Si consulta por curiosidad, tiene su perfil y su historial en este navegador, sin cuenta. Lo cambia cuando quiera en Menú › Cómo usa la mesa, y no se borra nada.',
  },
  {
    id: 'codigo', title: '¿Cómo evito que otros vean mis lecturas?', words: 'codigo clave proteger bloquear otros alguien mismo computador compartido cifrar',
    text: 'Ponga un código en el menú, en la opción de privacidad. Sus lecturas y perfiles quedan cifrados, y el sitio lo pide al abrir. Otra persona puede entrar sin él para consultar, pero no ve nada suyo. Guárdelo bien, porque no se puede recuperar.',
  },
  {
    id: 'astrologia', title: '¿Dónde veo los signos y los planetas?', words: 'astrologia signo signos zodiaco solar horoscopo ascendente planeta planetas venus marte mercurio jupiter saturno urano neptuno pluton constelacion',
    text: 'En Menú › Astrología están los doce signos con su elemento, su regente y las cartas asociadas, y los diez planetas con lo que significan. Si su carta tiene un planeta, tóquelo en «Asociaciones» y se abre su explicación. En «Conocer mi signo» escribe una fecha y le digo cuál es, sin guardarla. Si nació un día en que el Sol cambia de signo, le muestro los dos.',
  },
  {
    id: 'historia', title: '¿De dónde viene cada mazo?', words: 'historia origen autor autora creador creadores fundador viene antiguo antiguedad ilustrador artista editorial hizo hicieron pamela waite kier royo',
    text: 'En Menú › Historia de los mazos hay una página para cada uno: quién lo hizo, en qué época, de dónde salieron sus dibujos y qué no se sabe. También puede abrirla con «Ver más» junto al mazo.',
  },
  {
    id: 'numerologia', title: '¿Qué es la numerología tántrica?', words: 'numerologia tantrica numero numeros alma karma don destino camino cuerpo',
    text: 'Son cinco números que salen de la fecha de nacimiento: alma, karma, don, destino y camino. Cada uno se relaciona con uno de los cuerpos del kundalini yoga, y no usa las cartas. Están en Menú › Numerología, con el significado de cada número en cada posición.',
  },
  {
    id: 'natal', title: '¿Qué es la carta natal del tarot?', words: 'natal nacimiento arcano personalidad raiz carta tarot',
    text: 'Es el arcano que resulta de sumar el día, el mes y el año de nacimiento. Es suya, no una carta que haya salido. La ve en el perfil de cada persona y la tengo en cuenta como contexto en sus lecturas.',
  },
  {
    id: 'khabala', title: '¿Qué son las letras hebreas de las cartas?', words: 'khabala kabala cabala letra letras hebrea hebreas hebreo alef golden dawn',
    text: 'Varias tradiciones asocian los arcanos mayores con las veintidós letras hebreas. En Menú › Khábala está cada letra con su sentido. Si una carta tiene asociaciones, aparecen al final de su detalle y desde ahí puede abrirlas.',
  },
  {
    id: 'biblioteca', title: '¿Dónde consulto una carta?', words: 'biblioteca carta cartas significado significados buscar consultar combinar combinacion',
    text: 'En Menú › Biblioteca de cartas están las cartas de los siete mazos. Busque por nombre o por número. Si escribe dos o tres separadas por comas, por ejemplo «1, 2i, 3», le muestro cómo se leen juntas. La letra i indica que la carta está invertida.',
  },
  {
    id: 'significados', title: '¿Dónde quedan los significados?', words: 'significados guardados guardar nota notas propio propios explicacion explicaciones resumen relacion editar borrar',
    text: 'En Menú › Significados guardados. Ahí están los que usted escribió para recordar y las explicaciones mías que guardó. Puede leerlos, editarlos o borrarlos. Los suyos se tienen en cuenta en próximas lecturas; los míos son solo para releer.',
  },
  {
    id: 'mensaje', title: '¿Puedo seguir preguntando?', words: 'seguir preguntando duda dudas conversar conversacion aclarar profundizar despues mensaje',
    text: 'Claro que sí. En «Su mensaje» toque «Seguir conversando». Si sacó una sola carta, toque «Seguir preguntando» en su respuesta. Con una IA conectada podemos conversar sobre toda la lectura o sobre una sola carta, siempre con las cartas que ya salieron.',
  },
  {
    id: 'fragmento', title: '¿Puedo preguntar por una frase?', words: 'frase frases fragmento parte texto palabra seleccionar subrayar marcar entiendo aclarar explicar cita citar citada respuesta respuestas',
    text: 'Sí. Seleccione la frase que quiera, en una carta, en el mensaje, en una respuesta mía, en la biblioteca o en la guía, y toque «Preguntar a Jess». La frase queda citada arriba de su pregunta; si es de su lectura, la aclaro con sus cartas y la conversación a la vista. Para eso necesito una IA conectada.',
  },
  {
    id: 'detalle', title: '¿Dónde está el significado de la carta?', words: 'detalle detalles tradicion simbolos simbolo fuentes origen explicacion significado carta profundizar completo',
    text: 'Al revelar una carta le doy primero la respuesta a su pregunta y cómo se relaciona con las otras. El significado, la tradición, los símbolos, las fuentes y su nota están en «Ver el detalle».',
  },
  {
    id: 'compartir', title: '¿Cómo comparto una lectura?', words: 'compartir enviar whatsapp enlace imagen frase amigo',
    text: 'El mensaje y cada carta tienen un botón para compartir. También puede seleccionar una frase y enviar solo esa parte. Su pregunta nunca se incluye.',
  },
  {
    id: 'sinconexion', title: '¿Funciona sin internet?', words: 'internet conexion offline sin red descargar instalar app',
    text: 'Sí. En Ajustes › Sin conexión puede dejar lista una copia con la mesa y los siete mazos. Sin internet le funciona la lectura propia de la mesa, y también la IA si usa Ollama con un modelo instalado.',
  },
  {
    id: 'sonido', title: '¿Cómo quito el sonido?', words: 'sonido silenciar ruido volumen audio musica',
    text: 'En Menú › Ajustes › Tirada, desactive «Sonido de las cartas» y guarde.',
  },
  {
    id: 'futuro', title: '¿El tarot predice el futuro?', words: 'futuro predice predecir adivina adivinar verdad real cierto certeza creer funciona destino',
    text: 'Aquí no lo usamos para eso. Las cartas le ayudan a mirar su situación desde otro ángulo, y la decisión siempre es suya. Si es un tema de salud, legal o de plata, consulte con una persona profesional.',
  },
  {
    id: 'jess', title: '¿Quién es usted?', words: 'quien eres jess asistente nombre tu tarotista',
    text: 'Soy Jess, la tarotista de esta mesa. Resuelvo dudas sobre el sitio, explico las tiradas y le ayudo a plantear su pregunta. Con una IA conectada también complemento su lectura: el mensaje final, las interpretaciones y la relación entre las cartas. Soy un personaje digital: me duermo si la mesa del inicio queda quieta, y cuando tengo una respuesta prendo el bombillo.',
  },
]

const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const common = new Set('a al la el lo los las de del en un una y o que es me mi con por para se te tu hay esta este como cual cuando puedo quiero'.split(' '))

// Match whole words by their beginning, so «guardadas» finds «guardada».
// Rare words weigh more than those that several topics share.
const index = topics.map(topic => ({ topic, words: [...new Set((topic.words + ' ' + fold(topic.title)).split(' ').filter(w => !common.has(w)))] }))
const weight = word => 1 / index.filter(({ words }) => words.includes(word)).length

export function answer(text) {
  const terms = fold(text).split(' ').filter(term => term.length > 1 && !common.has(term))
  if (!terms.length) return null
  const scored = index.map(({ topic, words }) => {
    let score = 0, hits = 0
    for (const term of terms) {
      const word = words.find(w => w === term) || (term.length > 3 && words.find(w => w.length > 3 && (w.startsWith(term) || term.startsWith(w))))
      if (!word) continue
      hits++
      score += weight(word) * (word === term ? 1 : 0.8)
    }
    return { topic, score, share: hits / terms.length }
  }).sort((a, b) => b.score - a.score)
  const [best] = scored
  return best.score >= 0.45 && best.share >= 0.3 ? best.topic : null
}

const places = {
  setup: ['mazo', 'empezar', 'futuro'], question: ['pregunta', 'privacidad', 'tirada'], mix: ['empezar', 'invertidas'], ready: ['empezar', 'invertidas'],
  spreads: ['tirada', 'posiciones', 'sino'], cut: ['posiciones', 'empezar'], pick: ['posiciones', 'invertidas'], read: ['posiciones', 'invertidas', 'mensaje'],
  study: ['detalle', 'fragmento', 'zoom'], detail: ['fragmento', 'significados', 'invertidas'], message: ['mensaje', 'fragmento', 'historial'], conversation: ['mensaje', 'ia', 'privacidad'],
  library: ['biblioteca', 'invertidas', 'mazo'], saved: ['significados', 'privacidad'], history: ['historial', 'registrar', 'codigo'], settings: ['ia', 'privacidad', 'sinconexion'],
  profile: ['sobreti', 'privacidad'], people: ['sobreti', 'privacidad'], account: ['codigo', 'cuenta', 'privacidad'], role: ['tarotista', 'privacidad', 'historial'], me: ['sobreti', 'privacidad'], register: ['registrar', 'historial'],
  astrologia: ['astrologia', 'natal'], numerologia: ['numerologia', 'natal'], khabala: ['khabala', 'astrologia'], mazos: ['historia', 'mazo', 'biblioteca'], appropriati: ['historia', 'mazo', 'ia'], guide: ['empezar', 'mazo', 'tirada'],
}
// Clients, accounts and written down readings are matters of tarot readers.
const readers = ['cuenta', 'registrar']
export const suggested = (place, role) => (places[place] || places.setup).filter(id => role === 'tarotista' || !readers.includes(id)).map(id => topics.find(topic => topic.id === id))

const greetings = {
  setup: 'Abra el cofre y elija el mazo que más le guste. Si duda entre varios, le explico en qué se diferencian.',
  question: 'Cuénteme qué quiere consultar. Si no sabe cómo preguntarlo, le doy ideas.',
  mix: 'Ya se está barajando el mazo. Vaya pensando bien su pregunta.',
  ready: 'El mazo está listo. Puede barajar otra vez o elegir la tirada.',
  spreads: 'Cada tirada mira el asunto de una forma distinta. Le ayudo a escoger.',
  cut: 'Corte por donde quiera. Ningún montón es mejor que otro.',
  pick: 'Elija con calma. Cada carta va a ocupar una posición de la tirada.',
  read: 'Toque una carta para revelarla. Si quiere, le explico qué significa cada posición.',
  study: 'Esta es la respuesta de su carta. Si quiere saber de dónde sale, abra el detalle.',
  detail: 'Aquí está todo sobre la carta: su significado, su tradición y sus fuentes.',
  message: 'Este es su mensaje. Si algo no le queda claro, pregúnteme.',
  conversation: 'Podemos hablar de toda la tirada o de una sola carta.',
  mazos: 'Aquí le cuento de dónde viene cada mazo y quién lo hizo.',
  appropriati: 'Elija un triunfo, una persona y un tono para jugar a dedicar versos, como en la Italia del Renacimiento.',
  library: 'Aquí están todas las cartas. Puede combinar dos o tres para leerlas juntas.',
  saved: 'Aquí cuida lo que escribió sobre sus cartas y lo que me pidió guardar.',
  history: 'Estas son las lecturas que ha guardado. Toque una para volver a abrirla.',
  people: 'Aquí están las personas para quienes consulta. Lo que me cuente de cada una no lo vuelvo a preguntar.',
  account: 'Aquí decide quién puede ver sus lecturas.',
  role: 'Cuénteme cómo usa la mesa y le muestro lo que necesita.',
  me: 'Cuénteme de usted lo que quiera. No se lo vuelvo a preguntar.',
  register: 'Anote una tirada que hizo con sus cartas. Si no recuerda algún nombre, sirve el número.',
  astrologia: 'Toque un signo o un planeta para conocerlo, o escriba una fecha si no sabe cuál es su signo.',
  numerologia: 'Escriba una fecha de nacimiento y le muestro sus cinco números.',
  khabala: 'Cada letra guarda una imagen. Toque la que le llame la atención.',
  settings: 'Aquí define quién escribe las lecturas y qué se guarda.',
  profile: 'Responda solo lo que quiera. Todo queda cifrado en este dispositivo.',
  guide: 'Con gusto le ayudo a encontrar lo que busca en la guía.',
}
export const greeting = place => greetings[place] || greetings.setup

// Facts for the optional AI answer. Short, so that small models keep them.
export const facts = topics.filter(topic => topic.id !== 'jess').map(topic => topic.title + ' ' + topic.text).join('\n')
