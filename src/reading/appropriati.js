import { chat } from './providers.js'
import { decks } from './decks.js'
import { agree } from './profile.js'

// Tarocchi Appropriati: Renaissance Italian salon pastime (16th–17th centuries)
// where a trump card was playfully adapted to a real person through brief verse.
export const appropriatiDecks = [
  { id: 'marsella', label: 'Marsella' },
  { id: 'rider-waite', label: 'Rider-Waite' },
  { id: 'fenestra', label: 'Fenestra' },
]

export const appropriatiTones = [
  { id: 'cortesano', label: 'Cortesano', about: 'Halago elegante, con aire de salón renacentista.' },
  { id: 'humoristico', label: 'Humorístico', about: 'Ligero, ingenioso y cómplice, para arrancar una sonrisa.' },
  { id: 'ironico', label: 'Irónico', about: 'Sátira amable y aguda, al estilo de las cortes italianas.' },
]

export function majorArcana(deckId = 'marsella') {
  const list = decks[deckId] || decks.marsella
  return list.slice(0, 22)
}

export function randomArcanum(deckId = 'marsella', exclude = null) {
  const cards = majorArcana(deckId)
  const pool = exclude === null ? cards : cards.filter(card => card.number !== exclude)
  return pool[Math.floor(Math.random() * pool.length)]
}

// 22 distinct Renaissance-inspired motifs, one per trump (1..22), in respectful «usted».
const motifs = {
  1: {
    cortesano: ['Sobre la mesa guarda mil recursos,', 'y en cada gesto enciende un nuevo asombro;', 'sabe volver en oro los discursos', 'sin que el oficio le fatigue el hombro.'],
    humoristico: ['Saca de la chistera tres pretextos,', 'dos tazas de café y un buen sombrero;', 'promete resolver todos los textos', 'y aún no ha buscado el último lapicero.'],
    ironico: ['Con cuatro trucos viste la jornada', 'y cobra aplausos como gran artista;', 'cuando parece magia consumada,', 'fue solo el plano vuelto malabarista.'],
  },
  2: {
    cortesano: ['Entre columnas calla con mesura,', 'como quien lee un libro de oro viejo;', 'su calma es faro, porte y hermosura,', 'y en su silencio cabe un buen consejo.'],
    humoristico: ['Todo lo sabe antes que se diga,', 'mas guarda el dato bajo siete llaves;', 'ni con un postre suelta lo que intriga,', 'y aún sonríe entre sus gestos suaves.'],
    ironico: ['No afirma nada, nunca se equivoca,', 'prefiere el velo al juicio pasajero;', 'el mundo discute y se sofoca,', 'mientras anota todo en su tintero.'],
  },
  3: {
    cortesano: ['Donde se sienta nace primavera,', 'da gracia, abrigo y vuelo al pensamiento;', 'basta su trato afable y su manera', 'para volver jardín el aposento.'],
    humoristico: ['Cuida las plantas, la sala y la cena,', 'y todavía le sobra una sonrisa;', 'si alguien se queja, le sirve otra buena', 'taza caliente sin perder la prisa.'],
    ironico: ['Todo lo adorna con gentil decoro,', 'manda en el gusto, dicta la estación;', 'quien le discute pierde su tesoro', 'y encima sale dando la razón.'],
  },
  4: {
    cortesano: ['Tiene en la voz la calma de la piedra', 'y en el criterio firme una muralla;', 'crece el respeto allí donde no medra', 'el ruido vano que el rigor acalla.'],
    humoristico: ['Tiene un horario hasta para la siesta', 'y un reglamento impreso en la nevera;', 'cuando sonríe —cosa poco expuesta—', 'lo celebra el salón entero afuera.'],
    ironico: ['Se sienta recto como en trono antiguo,', 'dicta las normas con ceño sereno;', 'lo que decide nunca es algo ambiguo,', 'salvo si cambia el viento y no es tan bueno.'],
  },
  5: {
    cortesano: ['Guarda el oficio de los buenos guías,', 'sabe escuchar con porte y con doctrina;', 'trae el sabor de antiguas cortesías', 'y en cada charla un rumbo ilumina.'],
    humoristico: ['Tiene una cita para cada duda', 'y tres anécdotas antes del almuerzo;', 'su bendición jamás es cosa muda:', 'dura dos rondas y pide su esfuerzo.'],
    ironico: ['Siempre conoce un libro más antiguo', 'para cerrar cualquier conversación;', 'habla con calma, tono muy contiguo,', 'y nadie osa alzar la objeción.'],
  },
  6: {
    cortesano: ['Brilla en su pecho el arte de la alianza,', 'el don de unir afecto y cortesía;', 'quien le conoce guarda la esperanza', 'de hallar espejo en su galantería.'],
    humoristico: ['Mira a la izquierda, mira a la derecha,', 'y el menú entero vuelve una novela;', 'hasta elegir el postre se sospecha', 'que pide voto, coro y centinela.'],
    ironico: ['Habla de amores como de sonetos', 'y a cada duda le abre una ventana;', 'elige bien sus gestos más discretos,', 'mas cambia de opinión por la mañana.'],
  },
  7: {
    cortesano: ['Va por la vida con segura rienda,', 'firme la vista y limpia la victoria;', 'abre camino donde no hay contienda', 'y al paso deja huella de memoria.'],
    humoristico: ['Llega tan rápido que el viento cede,', 'casi derrapa al dar la media vuelta;', 'ni el semáforo en rojo le detiene', 'cuando una idea nueva anda suelta.'],
    ironico: ['Conduce el carro con aire triunfal,', 'anuncia metas antes de partir;', 'lo más curioso del gran arsenal', 'es decidir a dónde quiere ir.'],
  },
  8: {
    cortesano: ['Pesa en su juicio gracia y rectitud,', 'mide el favor sin inclinar la mano;', 'es su presencia espejo de virtud', 'y trato claro, noble y soberano.'],
    humoristico: ['Divide el queso con precisión suiza', 'y cada cuenta sale sin un peso;', 'no hay excusa que escape a su pesquisa', 'ni deuda antigua que logre ileso.'],
    ironico: ['Tiene balanza en cada comentario,', 'reparte méritos con pulso frío;', 'si alguien se pasa en tono temerario,', 'le dicta sentencia sin desafío.'],
  },
  9: {
    cortesano: ['Lleva en la mano una quietud serena', 'que alumbra lejos más que mil antorchas;', 'sabe el valor de la palabra plena', 'y el paso lento que la prisa acorcha.'],
    humoristico: ['Apaga el ruido, guarda el teléfono', 'y se enamora de su propio sillón;', 'sale de fiesta en tono muy monótono', 'y a las nueve ya pide su rincón.'],
    ironico: ['Mora en la altura de su buen criterio,', 'baja despacio solo a saludar;', 'todo lo mira con aire de imperio,', 'aunque a veces se olvide de escuchar.'],
  },
  10: {
    cortesano: ['Danza con gracia al son de la fortuna,', 'sabe girar sin perder la elegancia;', 'no se desvela ni en la noche bruna', 'y vuelve juego toda circunstancia.'],
    humoristico: ['Ayer planeaba una vida tranquila,', 'hoy ya reservó vuelo a otro lugar;', 'cambia de rumbo sin perder la fila', 'y nadie alcanza nunca a adivinar.'],
    ironico: ['Jura que busca paz y cosa estable,', 'mientras le da otra vuelta al almanaque;', 'su suerte gira con giro impecable,', 'pero jamás se sienta en el atraque.'],
  },
  11: {
    cortesano: ['Vence con calma lo que ruge fiero,', 'doma el tumulto con la mano suave;', 'su trato dulce, firme y verdadero', 'es de las almas la mejor llave.'],
    humoristico: ['Aguanta filas, juntas y discursos', 'sin que le tiemble un gesto en la mirada;', 'calma leones con pequeños cursos', 'y luego pide agua bien helada.'],
    ironico: ['Con una frase blanda y bien medida', 'desarma al bravo que quería reñir;', 'es tan cortés en toda la partida', 'que nadie nota que logró vencer.'],
  },
  12: {
    cortesano: ['Ve lo que oculta el ángulo distinto', 'y halla armonía donde el resto duda;', 'sin prisa explora el propio laberinto', 'y en la quietud encuentra voz desnuda.'],
    humoristico: ['Mira el problema casi boca abajo', 'y dice que así piensa mucho mejor;', 'pierde las horas con cierto desparpajo,', 'pero al final da el giro ganador.'],
    ironico: ['Se llama «pausa» a no mover un dedo', 'y «perspectiva» a ver pasar el día;', 'cuelga los planes con gentil denuedo', 'y lo convierte todo en filosofía.'],
  },
  13: {
    cortesano: ['Limpia el jardín con mano decidida', 'para que brote nueva primavera;', 'sabe cerrar con gracia una partida', 'y abrir la puerta a luz más verdadera.'],
    humoristico: ['Barre el cajón de cosas del pasado', 'y bota hasta los cables de hace un año;', 'deja el salón desnudo y renovado', 'aunque el vecino grite que es extraño.'],
    ironico: ['Corta por sano con sonrisa fina,', 'llama «renuevo» a un giro radical;', 'donde termina la vieja rutina,', 'deja a la corte en pose teatral.'],
  },
  14: {
    cortesano: ['Mezcla con arte fuego y agua clara,', 'templa el ardor con mano delicada;', 'en su presencia el ánimo repara', 'su justa calma y su medida amada.'],
    humoristico: ['Sirve dos copas en medida exacta,', 'ni mucha prisa ni mucho reposo;', 'calma el debate apenas se desata', 'y salva al grupo cuando está furioso.'],
    ironico: ['No toma bando ni en asunto leve,', 'busca el matiz con pulso de orfebre;', 'dice «depende» en frase muy breve', 'y deja a todos contando su fiebre.'],
  },
  15: {
    cortesano: ['Enciende el baile con chispa traviesa,', 'pone picante al verso del salón;', 'su risa audaz anima la promesa', 'y da calor a toda reunión.'],
    humoristico: ['Promete hoy dejar los antojitos,', 'mas cae al dulce antes de las tres;', 'seduce a todos con sus chistecitos', 'y vuelve fiesta el martes otra vez.'],
    ironico: ['Critica el vicio con copa en la mano', 'y ríe a solas de la tentación;', 'tiene un encanto sutil y mundano', 'que deja en vilo a la discreción.'],
  },
  16: {
    cortesano: ['Con una frase limpia el aire espeso', 'y abre los muros hacia el cielo abierto;', 'su franca luz derriba todo exceso', 'y deja el patio claro y descubierto.'],
    humoristico: ['Dice la verdad que nadie pedía', 'justo en el medio del brindis formal;', 'caen las copas, se acaba la porfía', 'y luego todos ríen del vendaval.'],
    ironico: ['Tira el castillo por pura elocuencia,', 'llama «sincero» al rayo repentino;', 'cobra prestigio por su impertinencia', 'y siempre sale ileso del camino.'],
  },
  17: {
    cortesano: ['Vierte luz clara en medio de la noche,', 'como una estrella fiel sobre el sendero;', 'lleva en su calma gracia sin reproche', 'y en su mirada un brillo verdadero.'],
    humoristico: ['Tiene un plan nuevo, bello y reluciente', 'aun cuando llueve desde la mañana;', 'reparte ánimo a toda la gente', 'y abre ventanas aunque esté lejana.'],
    ironico: ['Habla de estrellas con aire inspirado', 'mientras se olvida dónde deja el pan;', 'pinta promesas de cielo dorado', 'que los demás aplauden por afán.'],
  },
  18: {
    cortesano: ['Guarda el misterio dulce de la luna,', 'sabe de sueños, música y marea;', 'entre las sombras no teme ninguna', 'y vuelve poesía lo que pasea.'],
    humoristico: ['Dice una cosa, insinúa tres nuevas,', 'y deja al cuarto lleno de preguntas;', 'cuenta misterios entre luces breves', 'y al otro día ya no las adjunta.'],
    ironico: ['Se envuelve en niebla con arte exquisito', 'para esquivar respuestas de verdad;', 'todo lo vuelve un suave requisito', 'de pura y fina ambigüedad.'],
  },
  19: {
    cortesano: ['Trae claridad apenas cruza el suelo,', 'como el buen sol que abriga sin herir;', 'abre el salón, despeja todo velo', 'y vuelve fácil hasta el sonreír.'],
    humoristico: ['Entra con brillo, música y buen modo,', 'saluda a todos por su primer nombre;', 'si hay mala cara la convierte en codo', 'alegre y vivo antes que se asombre.'],
    ironico: ['Brilla tan alto y con tanto esmero', 'que hasta la sombra pide gafas hoy;', 'entra primero, sale de primero,', 'y al paso cuenta cuánto luz les doy.'],
  },
  20: {
    cortesano: ['Su voz despierta lo que estaba quieto,', 'llama a lo noble con sonido claro;', 'trae noticias de un rumbo perfecto', 'y en cada encuentro brilla como faro.'],
    humoristico: ['Trae trompeta cuando llega tarde', 'y anuncia todo como gran primicia;', 'no hay pequeño chisme que no guarde', 'para soltarlo lleno de pericia.'],
    ironico: ['Toca clarines por cada detalle,', 'dicta el resumen antes del final;', 'nadie se duerme cuando habla en la calle:', 'su voz convierte todo en festival.'],
  },
  21: {
    cortesano: ['Corona el baile con aire completo,', 'abraza el rumbo entero del salón;', 'su trato une gracia y gran respeto', 'en una sola y viva celebración.'],
    humoristico: ['Hace de todo y todo le sale,', 'habla tres lenguas y cocina bien;', 'ni el calendario sabe cuánto vale', 'cuando organiza viajes en vaivén.'],
    ironico: ['Se siente dueño de la galería,', 'cierra los actos con venia gentil;', 'todo lo abarca con soberanía', 'y deja al resto el aplauso sutil.'],
  },
  22: {
    cortesano: ['Camina libre con bolsa ligera,', 'lleva en el pecho risa y horizonte;', 'no ata su paso a ninguna barrera', 'y encuentra senda en cualquier monte.'],
    humoristico: ['Sale sin mapa, vuelve con historia,', 'pierde las llaves pero halla un café;', 'llama «aventura» a su mala memoria', 'y todos siguen sin saber por qué.'],
    ironico: ['Brinda al azar con porte despreocupado,', 'cruza el salón saltando el protocolo;', 'mientras los otros cuidan el estrado,', 'se lleva el premio divertido y solo.'],
  },
}

const clean = text => String(text || '').replace(/\s+/g, ' ').trim().slice(0, 80)

export function localVerse(card, { name = '', trait = '', tone = 'cortesano' } = {}) {
  const person = clean(name)
  const detail = clean(trait)
  const entry = motifs[card?.number] || motifs[1]
  const lines = entry[tone] || entry.cortesano
  const header = person ? `A ${person} · ${card.title}` : card.title
  const postscript = detail
    ? tone === 'cortesano'
      ? `Y en su gracia se nota ${detail}.`
      : tone === 'humoristico'
        ? `Todo el salón lo sabe: ${detail}.`
        : `Dígalo la corte: ${detail}.`
    : ''
  return {
    title: header,
    lines,
    note: postscript,
    text: [header, '', ...lines, ...(postscript ? ['', postscript] : [])].join('\n'),
  }
}

export function appropriatiMessages(card, { name = '', trait = '', tone = 'cortesano' } = {}) {
  const person = clean(name)
  const detail = clean(trait)
  const toneGuide = {
    cortesano: 'Use un tono cortesano, elegante y elogioso, como un cumplido ingenioso del Renacimiento.',
    humoristico: 'Use un tono humorístico, ligero y cómplice, pensado para arrancar una sonrisa sin ofender.',
    ironico: 'Use un tono irónico y de sátira amable de salón, con filo y gracia pero sin crueldad.',
  }[tone] || 'Use un tono cortesano y amable.'
  return [
    {
      role: 'system',
      content: [
        'Usted es Jess jugando al «Tarocchi Appropriati», el pasatiempo literario de salón de la Italia renacentista (siglos XVI y XVII).',
        'No haga adivinación, ni predicciones, ni lecturas esotéricas: esto es solo literatura y juego cortesano.',
        'Escriba únicamente una estrofa breve de 4 versos rimados (cuarteta o redondilla) en español natural y musical, sin introducción, sin notas ni explicación.',
        'Trate siempre de usted, nunca de tú. Evite insultos o comentarios hirientes.',
        toneGuide,
      ].join(' '),
    },
    {
      role: 'user',
      content: [
        `Triunfo elegido: ${card.title} (arcano ${card.number}).`,
        person ? `Persona a quien se dedica: ${person}.` : 'Sin nombre específico: dedíquelo a la figura que evoca el triunfo.',
        detail ? `Rasgo o detalle para tejer en el verso: ${detail}.` : '',
        'Entregue solo los 4 versos, uno por línea.',
      ].filter(Boolean).join('\n'),
    },
  ]
}

export async function composeVerse(config, card, input, signal, update = () => {}, profile) {
  const messages = appropriatiMessages(card, input)
  const text = await chat(config, messages, {
    signal,
    count: 1,
    update: partial => update(agree(partial, profile)),
    study: true,
  })
  signal?.throwIfAborted()
  return agree(text.replace(/^["“«]+|["”»]+$/g, '').trim(), profile)
}
