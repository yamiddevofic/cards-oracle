import { wantsAdvice } from './intent.js'

// Provenance and compact extracts shared by the illustrated sheets and chat.
// Plates are written for this application. A reference to a book indicates
// the framework used, never a verbatim translation of a card interpretation.
export const kierSources = [
  ['J. Iglesias Janeiro · La cábala de predicción, lección XII', 'https://www.academia.edu/39685698/LA_CABALA_DE_PREDICCION_CON_LOS_78_ARCANOS_DE_LOS_TAROTS_EGIPCIOS_AL_FINAL_DEL_TEXTO'],
  ['Bibiana Rovira · Planos y signos, pp. 11–18', 'https://img.travessa.com.br/capitulo/PENSAMENTO/TARO_EGIPCIO_KIER_O_CONHECIMENTO_INICIATICO_DO_LIVRO_DE_THOTH-9786587236834.pdf#page=11'],
  ['Editorial Kier · El manual del tarot egipcio', 'https://www.editorialkier.com.ar/catalogo/detalle.php?idCatalogo=113&menu=catalogo&tematica=56'],
  ['Editorial Kier · Edición de 78 cartas', 'https://www.editorialkier.com.ar/catalogo/detalle.php?idCatalogo=315&menu=catalogo&tematica=6'],
]
export const symbolonSources = [
  ['Königsfurt-Urania · Peter Orban, Ingrid Zinnel y Thea Weller', 'https://www.koenigsfurt-urania.com/product-author/orban-peter/'],
  ['Joan Bunning · La guía y sus tres lecturas', 'https://www.learntarot.org/sydesc.htm'],
  ['Symbolon Cards · Los doce personajes', 'https://symbolon.cards/?catid=2&id=26&view=article'],
  ['U.S. Games Systems · Symbolon Deck', 'https://www.usgamesinc.com/tarot-and-inspiration/all-products/symbolon-deck.html'],
]
export const levels = ['Superior', 'Medio', 'Inferior']
export const domains = ['Espiritual', 'Mental', 'Físico']
export const aspects = ['Problema', 'Camino', 'Resultado']
// Kier numbers the majors from El Mago to El Regreso. Their letters,
// including the final Tav, must not be re-indexed to start at El Loco.
const hebrew = 'אבגדהוזחטיכלמנסעפצקרשת'
const keys = [
  'El padre como inicio de una obra',
  'La madre y la imaginación que da forma',
  'Crear, sostener y renovar lo creado',
  'La autoridad que convierte voluntad en obra',
  'Aprender mediante la iniciación',
  'La conciencia ante una elección moral',
  'El espíritu que dirige la acción material',
  'La medida entre rigor y moderación',
  'El amor que protege con prudencia',
  'Lo que vuelve por sus consecuencias',
  'La fuerza moral frente al impulso',
  'El servicio elegido libremente',
  'La continuidad tras perder una forma',
  'La afinidad entre opuestos y el afecto correspondido',
  'La voluntad ante la atracción del misterio',
  'Lo que el derrumbe deja al descubierto',
  'La esperanza que anima a investigar',
  'La ambigüedad de lo entrevisto',
  'La fecundidad de dos fuerzas reunidas',
  'Del juicio interior a la decisión',
  'Reunir lo conservado y lo nuevo',
  'El aprendizaje del alma a través de sus experiencias',
]

export function correspondence(number) {
  if (number <= 22) return { letter: hebrew[number - 1], key: keys[number - 1] }
  const sum = n => Math.floor(n / 10) + n % 10
  const step = n => Math.floor(n / 10) + ' + ' + (n % 10) + ' = ' + sum(n)
  return { calculation: step(number) + (sum(number) >= 10 ? ' → ' + step(sum(number)) : '') }
}

export const variation = {
  21: 'En esta lámina están impresos Acuario y Urano. En la lección XII del texto de Iglesias Janeiro consultado se nombra a Neptuno.',
  28: 'Esta lámina lleva el signo de Marte. El texto de Iglesias Janeiro consultado menciona a Plutón para este número.',
  55: 'Aquí se ve el signo de Marte. La correspondencia planetaria en la lección XII consultada es Plutón.',
  71: 'La letra que ve al pie es Ñ. La transcripción consultada de la lección XII recoge S.',
}

const normalized = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export function guideHint(card, full = false, question = '') {
  const advice = wantsAdvice(question)
  const g = card.guide
  if (!g) return ''
  const q = normalized(question)
  if (card.tradition === 'kier') {
    const details = g.planes.map(({ sign, reading }, i) => {
      const target = [levels[i], domains[i]].some(name => q.includes(normalized(name)))
      return levels[i] + ' · ' + sign + (full || target ? ' — ' + reading : '')
    })
    const imprint = /letra|numero|planeta|signo|astrol|correspondencia|reduccion|tradicion/.test(q) || full
    const { letter, key, calculation } = correspondence(card.number)
    return [g.principle, imprint && g.imprint, imprint && (letter ? letter + ' · ' + key : calculation), ...details].filter(Boolean).join(' | ')
  }
  if (card.tradition === 'symbolon') {
    const parts = [g.actors.map(p => p.role + ' (' + p.sign + ' · ' + p.planet + ')').join(' y '), g.scene]
    if (full || /simbol|imagen|escena|dibujo/.test(q)) parts.push(g.symbol)
    g.views.forEach((v, i) => {
      // «Camino» is what the plate advises.
      if ((full && (i !== 1 || advice)) || q.includes(normalized(aspects[i]))) parts.push(aspects[i] + ' — ' + v)
    })
    return parts.join(' | ')
  }
  return ''
}

export function guideInstruction(tradition) {
  if (tradition === 'kier') return 'Egipcio de Kier. Use los signos de esta lámina y su sentido en la orientación indicada. Arriba se encuentra el plano espiritual, en medio el mental y abajo el físico. Una inversión cambia la lectura, no el dibujo ni el nombre de los planos. No uses palos ni equivalencias de otros tarots.'
  if (tradition === 'symbolon') return 'Symbolon explora personajes interiores. Los personajes de una escena no son cartas adicionales. Conecte el dibujo y sus signos con el problema, el camino o la posible integración. Son puntos de vista, no sucesos futuros ni diagnósticos. Evite palos, inversiones y arcanos de tarot.'
  return ''
}
