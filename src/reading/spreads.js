// Coordinates are in card units, relative to the middle of the spread.
// Reading lines use the positions in the order the cards were drawn. They stay
// the same when the layout adapts to a different screen.
export const spreads = [
  {
    name: 'Línea del tiempo',
    lines: [['Pasado, presente y futuro posible', 1, 2, 3]],
    source: 'https://tarotster.com/tarot-spreads/three-card',
    positions: ['Pasado', 'Presente', 'Futuro posible'],
    prompts: ['¿Qué experiencia sigue influyendo en ti?', '¿Qué pide tu atención hoy?', '¿A dónde te lleva el rumbo actual?'],
    points: [[-1, 0], [0, 0], [1, 0]],
  },
  {
    name: 'La pirámide',
    lines: [
      ['Base', 1, 2, 3], ['Camino desde el origen', 1, 4, 6], ['Camino desde los límites', 3, 5, 6],
      ['Influencias y cima', 4, 5, 6], ['Apoyos y recursos', 4, 2, 5],
    ],
    source: 'https://reflecta.cards/en/learn/tarot/spreads/six-pyramid/',
    positions: ['Origen', 'Recursos', 'Límites', 'Influencia externa', 'Mundo interior', 'La cima'],
    prompts: ['¿Dónde nace tu pregunta?', '¿Con qué apoyo cuentas?', '¿Qué límite conviene reconocer?', '¿Qué sucede a tu alrededor?', '¿Qué necesita cambiar dentro de ti?', '¿Qué paso reúne todo lo anterior?'],
    points: [[-1, 1], [0, 1], [1, 1], [-0.5, 0], [0.5, 0], [0, -1]],
  },
  {
    name: 'El cuadro',
    lines: [
      ['Mente', 1, 2, 3], ['Emociones', 4, 5, 6], ['Acciones', 7, 8, 9],
      ['Pasado', 1, 4, 7], ['Presente', 2, 5, 8], ['Futuro posible', 3, 6, 9],
      ['Diagonal desde la mente', 1, 5, 9], ['Diagonal desde las acciones', 7, 5, 3],
    ],
    source: 'https://tarottechnique.com/tarot-spreads/9-card-tarot-spread-guide/',
    positions: ['Mente', 'Emociones', 'Acciones'].flatMap(row => ['pasado', 'presente', 'futuro posible'].map(t => row + ' · ' + t)),
    prompts: ['¿Qué idea heredaste?', '¿Cómo estás mirando la situación?', '¿Qué perspectiva podrías explorar?', '¿Qué emoción permanece?', '¿Qué sientes ahora?', '¿Qué te gustaría sentir?', '¿Qué hiciste antes?', '¿Qué haces hoy?', '¿Qué podrías probar mañana?'],
    points: Array.from({ length: 9 }, (_, i) => [i % 3 - 1, Math.floor(i / 3) - 1]),
  },
  {
    name: 'Cruz Celta',
    lines: [
      ['Eje del tiempo', 3, 1, 5], ['El otro y tú', 4, 1, 2],
      ['Consejo y síntesis', 6, 7, 11], ['Evolución y vínculos', 7, 8, 9], ['Lo que no controlas', 8, 9, 10],
    ],
    source: 'https://www.euroresidentes.com/entretenimiento/curso-tarot/20-tirada-de-la-cruz-celta/',
    positions: ['Resultado', 'Consultante', 'Pasado', 'El otro', 'Futuro posible', 'Consejo', 'Evolución emocional', 'Lo práctico', 'Relaciones', 'Destino y suerte', 'Síntesis'],
    prompts: ['¿Qué desenlace estás imaginando?', '¿Cómo participas en esta situación?', '¿Qué huella ha dejado el pasado?', '¿Qué otra perspectiva merece espacio?', '¿Qué podría surgir de seguir así?', '¿Qué puedes hacer ahora?', '¿Cómo cambian tus sentimientos?', '¿Qué detalle concreto debes atender?', '¿Qué papel juega tu círculo cercano?', '¿Qué queda fuera de tu control?', '¿Qué tienen en común las demás cartas?'],
    points: [[-1.5, 0.5], [-0.5, 0.5], [-1.5, -0.5], [-2.5, 0.5], [-1.5, 1.5], [0.5, 1.5], [1.5, 1.5], [1.5, 0.5], [1.5, -0.5], [1.5, -1.5], [2.5, 1.5]],
  },
]

export function freeSpread(count) {
  const cols = Math.min(count, Math.ceil(Math.sqrt(count * 1.55)))
  const rows = Math.ceil(count / cols)
  return {
    name: 'Tirada libre',
    positions: Array.from({ length: count }, (_, i) => 'Carta ' + (i + 1)),
    prompts: Array.from({ length: count }, (_, i) => [
      '¿Qué detalle de la imagen te recuerda a tu pregunta?',
      '¿Qué añade esta carta a la anterior?',
      '¿Qué te invita a mirar de otra forma?',
      '¿Qué parte del mensaje puedes poner en práctica?',
    ][i % 4]),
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
