import { DECK_OPTIONS } from '../src/constants/decks.js'
import { decks } from '../src/reading/decks.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'
import { originalScan, preview } from '../src/reading/artwork.js'
import { backs } from '../src/reading/backs.js'
import { aspects, domains, kierSources, levels, symbolonSources } from '../src/reading/guides.js'
import { traditionalMeaning } from '../src/reading/heritage.js'
import { schoolPairsFor, schoolStudy } from '../src/reading/escuelaMarsella.js'
import { marsellaSources } from '../src/reading/marsella.js'
import { documented } from '../src/reading/pairings.js'
import { association } from '../src/reading/traditions.js'
import { profile } from '../src/reading/links/profiles.js'
import { deckStories, storyPath } from '../src/lore/deckStories.js'
import { deckLessons } from '../src/lore/deckLessons.js'
import { head, loader } from './loader.mjs'
import { absolute, brand, cardName, cardPath, deckPath, home, spreadPath } from '../src/sharing/links.js'

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = (path, text) => `<a href="${esc(path)}">${esc(text)}</a>`
const paragraph = text => text ? `<p>${esc(text)}</p>` : ''
const heading = text => `<h2>${esc(text)}</h2>`
const logo = `<img src="/favicon.svg" alt="" width="48" height="48"><span>${brand} <small>Tarot online</small></span>`

const collections = {
  'rider-waite': ['Tarot Rider-Waite', 'En las ilustraciones de 1909, hasta las cartas numeradas cuentan una historia. Observe los gestos y objetos de la escena antes de comparar los dos sentidos.'],
  egipcio: ['Tarot egipcio de Kier', 'Cada lámina reúne tres planos. Lea la parte superior, la escena central y la franja inferior como distintas perspectivas de su pregunta.'],
  'baraja-espanola': ['Baraja española', 'Los oros, las copas, las espadas y los bastos reúnen diez naipes por palo. Compare sus figuras y los sentidos invertidos que admite esta baraja de 40 cartas.'],
  oraculo: ['Oráculo con baraja española', 'Dos barajas forman un solo oráculo. Distinga las series I y II para descubrir cómo cambia el mensaje de un mismo naipe según el ejemplar que aparece.'],
  angel: ['Tarot de los ángeles', 'Explore los ángeles, sus cualidades y las actitudes que puede llevar a la vida cotidiana. En este mazo cada figura tiene una sola orientación.'],
  marsella: ['Tarot de Marsella', 'El modelo de Conver restaurado por Yoav Ben-Dov reúne 78 cartas.'],
  fenestra: ['Tarot Fenestra', 'El Tarot Fenestra reinterpreta la tradición de Rider-Waite con otras ilustraciones. Observe qué detalle llama primero su atención y compárelo con la carta de 1909.'],
  symbolon: ['Oráculo Symbolon', 'Doce personajes y 66 encuentros componen este oráculo. Explore signos, planetas y tres maneras de mirar cada escena como problema, camino o resultado.'],
}
const byName = Object.fromEntries(spreads.map(s => [s.name, s]))
const layouts = [
  [freeSpread(1), 'Carta del día', 'Una sola carta para empezar el día con una pregunta concreta. Elija un mazo, escriba «Carta del día» en su consulta y confirme la tirada de una carta.',
    'Antes de leer el significado, elija un detalle del dibujo. Anote qué le recuerda y vuelva a esa imagen al final del día. ¿Qué ocurrió que le hizo mirarla de otra manera?'],
  [byName['Línea del tiempo'], 'Tirada de tres cartas', 'La línea del tiempo conecta pasado, presente y futuro posible. Pruebe con una decisión que todavía pueda cambiar y lea las tres cartas en orden.',
    'Empiece por el centro. Compare lo que pide el presente con la experiencia de la izquierda. La carta de la derecha le invita a pensar qué cambiaría si hoy tomara otro rumbo.'],
  [byName['Situación, obstáculo y consejo'], 'Situación, obstáculo y consejo', 'Tres cartas para un problema concreto. La primera muestra lo que ocurre, la segunda lo que lo complica y la tercera un paso que está en su mano.',
    'Lea juntas las dos primeras cartas y resuma el problema en una frase. Después mire el consejo. ¿Responde a lo que ocurre o a la resistencia que apareció en el centro?'],
  [byName['Mente, cuerpo y espíritu'], 'Mente, cuerpo y espíritu', 'Una pausa para revisar cómo está. Cada carta mira un plano distinto, desde lo que piensa hasta lo que le da sentido a su día.',
    'Busque cuál de las tres cartas le resulta más tranquila y cuál más tensa. Pregúntese qué necesitaría la segunda para parecerse un poco a la primera.'],
  [byName['Decisión'], 'Tirada de decisión', 'Cinco cartas para comparar dos caminos. Tres hablan de lo que le mueve y las otras dos muestran lo que ofrece y lo que pide cada opción.',
    'Nombre las dos opciones antes de barajar. Compare cada una con la carta de sus valores, no con la que más le guste. Dejar todo como está también puede ser una opción.'],
  [byName['Sí o no'], 'Tirada de sí o no', 'Cinco cartas inclinan la balanza. Al derecho suman hacia el sí, invertidas hacia el no, y la del centro cuenta doble.',
    'Cuente primero la orientación de las cartas y después lea sus imágenes. El recuento señala una tendencia. Las cartas le dicen de qué depende y qué dato le falta.'],
  [byName['Relación'], 'Tirada de relación', 'Tres cartas para un vínculo de pareja, amistad, familia o trabajo. Muestran su lugar, el papel de la otra persona y el rumbo que comparten.',
    'La segunda carta describe un papel en la escena. No revela lo que la otra persona siente o piensa. Úsela para preparar una conversación, no para sustituirla.'],
  [byName['La herradura'], 'Tirada de la herradura', 'Siete cartas en arco van del pasado a un resultado posible. En la base está la estrategia, la forma de actuar que mejor responde al presente.',
    'Lea el arco de izquierda a derecha y deténgase en la cuarta carta. Compárela con los obstáculos de la sexta. ¿La estrategia le ayuda a prevenirlos o tiene que ajustarla?'],
  [byName['La pirámide'], 'Pirámide de seis cartas', 'Tres cartas forman la base, dos muestran las influencias y una ocupa la cima. Use la pirámide para distinguir los recursos y límites de una decisión.',
    'Recorra cada lado desde la base hasta la cima. ¿Por qué camino es más fácil avanzar? Contraste la influencia externa con lo que ocurre en su mundo interior.'],
  [byName['El cuadro'], 'Cuadro de nueve cartas', 'En una cuadrícula de tres por tres, cada fila representa pensamientos, emociones o acciones. Las columnas recorren el tiempo desde el pasado hasta un futuro posible.',
    'Lea primero la columna central. Compare lo que piensa ahora con lo que siente y lo que hace. Después siga una fila completa y busque el punto en el que algo cambia.'],
  [byName['Cruz Celta'], 'Cruz Celta de once cartas', 'Esta variante de la Cruz Celta añade una undécima carta como síntesis. Observe la situación, las relaciones y las influencias que escapan a su control.',
    'Lea las posiciones 3, 1 y 5 como una secuencia temporal. Vuelva al consejo de la sexta carta al llegar a la síntesis. ¿Qué acción concreta tienen en común?'],
  [byName['Las doce casas'], 'Tirada de las doce casas', 'Doce cartas en rueda repasan las áreas de su vida según las casas del zodiaco. Es una buena tirada para un cumpleaños o un cambio de etapa.',
    'Empiece por la casa que más le preocupa y mire la que tiene enfrente. Hogar y vocación, por ejemplo, suelen explicarse la una a la otra. Deje el resto para otro momento.'],
  [freeSpread(3), 'Tirada libre', 'Elija desde una carta hasta el mazo completo y decida qué representa cada lugar. En la tirada libre las cartas se leen en el orden en que las elige.',
    'Asigne una pregunta a cada lugar antes de sacar las cartas. Para comparar dos opciones puede dedicarles una carta a cada una y reservar una tercera para lo que comparten.'],
]
const isFree = spread => !spread.source && spread.positions.length !== 1
const amount = spread => isFree(spread) ? 'Usted elige' : spread.positions.length === 1 ? '1 carta' : spread.positions.length + ' cartas'

// The same drawing as the picker of the table, for pages without scripts.
function diagram(points, labels) {
  const across = 2 * Math.max(...points.map(([x]) => Math.abs(x))) + 1
  const down = 2 * Math.max(...points.map(([, y]) => Math.abs(y))) + 1
  const unit = Math.min(160 / (across * .8), 104 / (down * 1.18), 46)
  const w = unit * .6, h = w * 1.6
  const n = value => Number(value.toFixed(1))
  return `<svg class="diagram" viewBox="-80 -52 160 104" aria-hidden="true">${points.map(([x, y], i) =>
    `<g transform="translate(${n(x * unit * .8)} ${n(y * unit * 1.18)})"><rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(Math.max(1.4, w * .11))}"/>${
      labels ? `<text y="${n(w * .2)}" font-size="${n(Math.min(11, w * .6))}" text-anchor="middle">${i + 1}</text>` : ''}</g>`).join('')}</svg>`
}

const cover = key => decks[key][key === 'rider-waite' ? 16 : key === 'fenestra' ? 17 : 0]
// The big scans only travel when they are drawn in 3D.
const cards = list => list.map(card => card.image).join(' ')

function deckLinks() {
  return `<ul class="deck-links">${Object.entries(collections).map(([key, [name]], i) =>
    `<li><a href="${deckPath(key)}"><span class="slot" data-scene="collection" data-index="${i}" data-cards="${cover(key).image}">
      <img loading="lazy" decoding="async" width="126" height="214" src="${preview(cover(key).image)}" alt=""></span>
      <strong>${name}</strong><small>${decks[key].length} cartas</small></a></li>`).join('')}</ul>`
}

function layoutTiles(current) {
  return `<ul class="layout-tiles">${layouts.filter(([s]) => s !== current).map(([spread, title]) =>
    `<li><a href="${spreadPath(spread)}"><span class="layout-art">${diagram(spread.points)}</span><strong>${esc(title)}</strong><small>${esc(spread.about)}</small></a></li>`).join('')}</ul>`
}

const arrow = '<span aria-hidden="true">→</span>'

// The front page. Every word and every link is here, in reading order: the 3D
// scene of src/landing only draws behind them. `data-tray` is a panel pressed
// into the cloth and `data-scene` a place where cards are laid.
function landing() {
  const waite = decks['rider-waite']
  const pick = numbers => numbers.map(n => waite[n - 1])
  const hermit = waite[8]
  const image = card => `<img loading="lazy" fetchpriority="low" decoding="async" width="126" height="214" src="${preview(card.image)}" alt="">`
  return `${loader}
  <div id="root">
    <div class="oracle loading-table">
      <header><h1 class="brand">${logo}</h1></header>
      <div>${heading('Tarot online gratis en español')}${paragraph(home.description)}
        <a href="#guia">Explorar la guía de tarot</a>
        <noscript>Active JavaScript en el navegador para barajar y elegir sus cartas.</noscript>
      </div>
    </div>
  </div>
  <section class="guide-index" id="guia" aria-labelledby="guide-title">
    <div class="opening">
      <h2 id="guide-title">Tiradas de tarot gratis en español</h2>
      <p data-quote="/tiradas/">Elija un mazo, escriba su pregunta y vaya revelando sus cartas. Es gratis y no tiene que registrarse.</p>
    </div>
    <section class="how" aria-label="Cómo funciona" data-step="2">
      <div class="how-pin">
        <ol class="how-steps">
          <li><h3>Pregunte</h3><p>Escriba lo que le preocupa. Entre más concreta sea la pregunta, más útil será la lectura.</p></li>
          <li><h3>Baraje y corte</h3><p>Las cartas se barajan sobre la mesa. Elija una tirada, corte el mazo y quédese con un montón.</p></li>
          <li><h3>Revele</h3><p>Escoja sus cartas y voltéelas. Cada posición responde una parte de su pregunta.</p></li>
        </ol>
        <div class="how-stage" data-scene="ritual" data-back="${backs['rider-waite']}" data-cards="${cards(pick([18, 8, 19]))}">
          <div class="how-cards">${pick([18, 8, 19]).map(image).join('')}</div>
          <p class="how-question" aria-hidden="true">¿Qué necesito ver en este cambio de trabajo?</p>
          <div class="how-labels" aria-hidden="true"><span>Pasado</span><span>Presente</span><span>Futuro posible</span></div>
        </div>
      </div>
    </section>

    <section class="finds" aria-labelledby="finds-title">
      <h2 id="finds-title">Lo que encuentra aquí</h2>
      <ul>
        <li><div class="tray" data-tray data-scene="decks" data-cards="${cards(Object.keys(collections).map(cover))}"><div class="tray-cards">${pick([17, 1, 2]).map(image).join('')}</div></div>
          <h3>Ocho mazos y oráculos</h3><p>Cinco mazos de tarot, una baraja española y dos oráculos para comparar.</p></li>
        <li><div class="tray" data-tray data-scene="lesson" data-back="${backs['rider-waite']}" data-cards="${cards(pick([7, 17, 11, 6, 9]))}"><div class="tray-diagram">${diagram(byName['Decisión'].points, true)}</div>
          <p class="tray-tag" aria-hidden="true"><b>Sus valores</b> Lo que quiere cuidar al elegir</p></div>
          <h3>Posiciones explicadas</h3><p>Cada lugar de la tirada le dice qué representa y qué preguntarse.</p></li>
        <li><div class="tray tray-chat" data-tray aria-hidden="true"><span class="said">¿Qué tirada me ayuda a decidir?</span>
          <span class="jess-spot" data-jess></span><span class="told-by">Le sirve <b>Decisión</b>. Compara dos caminos con lo que de verdad le importa.</span></div>
          <h3>Jess, su tarotista</h3><p>Le ayuda a preguntar, resuelve sus dudas y completa lo que dicen sus cartas.</p></li>
        <li><div class="tray tray-note" data-tray data-scene="keepsake" data-cards="${waite[13].image}"><div class="tray-cards">${image(waite[13])}</div>
          <p class="note-slip" aria-hidden="true">Hoy me quedo con la calma de la figura. Volver a leerla el domingo.</p></div>
          <h3>Su cuaderno</h3><p>Sus lecturas y notas quedan guardadas en este navegador.</p></li>
      </ul>
    </section>

    <section class="spread-index" aria-labelledby="spreads-title">
      <h2 id="spreads-title">Una tirada para cada pregunta</h2>
      <div class="spread-columns">
        <div class="spread-stage" aria-hidden="true"><div data-tray data-scene="spreads" data-back="${backs['rider-waite']}" data-cards="${cards(pick([19, 17, 8, 2, 14, 1, 10, 3, 21, 7, 18, 11]))}"></div></div>
        <ul class="spread-list">${layouts.map(([spread, title]) =>
          `<li><a href="${spreadPath(spread)}">${diagram(spread.points)}<span><strong>${esc(title)}</strong><small>${esc(spread.about)}</small></span><em>${amount(spread)}</em></a></li>`).join('')}</ul>
      </div>
      <a class="guide-route" href="/tiradas/">Cómo elegir una tirada ${arrow}</a>
    </section>

    <section class="deck-index" aria-labelledby="decks-title">
      <h2 id="decks-title">El significado de las cartas</h2>
      <p data-quote="/cartas/">Abra un mazo y consulte los símbolos de cada carta, con su significado al derecho e invertida cuando la tradición los distingue.</p>
      ${deckLinks()}
      <a class="guide-route" href="/cartas/">Ver la guía de cartas ${arrow}</a>
      <a class="guide-route" href="/mazos/">Conocer la historia de cada mazo ${arrow}</a>
    </section>

    <section class="about" aria-labelledby="about-title">
      <figure>
        <div class="tray" data-tray data-scene="portrait" data-back="${backs['rider-waite']}" data-cards="${hermit.image}"><div class="tray-cards">${image(hermit)}</div></div>
        <figcaption>${link(cardPath('rider-waite', hermit), 'El Ermitaño')}, ilustrado por Pamela Colman Smith en 1909</figcaption>
      </figure>
      <div>
        <h2 id="about-title">Qué es La Mesa Roja</h2>
        <p class="large">Un espacio para parar un momento y pensar las cosas con calma.</p>
        <p>Reúne siete mazos y trece formas de leerlos. Las cartas no deciden por usted, pero sí ayudan a ver el asunto desde otro lado.</p>
        <p>Cada ficha cita sus fuentes para que consulte el original y saque sus propias conclusiones.</p>
        <a class="guide-route" href="/tiradas/tres-cartas/">Empiece con tres cartas ${arrow}</a>
      </div>
    </section>

    <section class="closing" data-altar aria-labelledby="closing-title">
      <h2 id="closing-title">¿Qué quiere consultar hoy?</h2>
      <a class="primary" href="#root">Volver a la mesa</a>
      <p class="guide-remark">Las lecturas son para reflexionar. Las decisiones las toma usted.</p>
    </section>
  </section>`
}

function sourceLinks(sources) {
  return `<div class="page-sources">${sources.map(([label, url]) =>
    `<a href="${esc(url)}" rel="noreferrer" target="_blank">${esc(label)} ↗</a>`).join('')}</div>`
}

function faceInfo(key, card, flipped) {
  const face = flipped ? card.reversed : card.upright
  if (!face) return ''
  const oriented = { ...card, inverted: flipped }
  const tradition = traditionalMeaning(oriented)
  const symbol = association(oriented)
  const keys = face.keys && !face.meaning.startsWith(face.keys) && card.tradition !== 'angels'
  const side = flipped ? 'invertida' : 'derecho'
  return `<section id="${side}" data-quote="${cardPath(key, card)}${flipped ? '#invertida' : ''}"
    data-quote-title="${esc(cardName(card) + (flipped ? ' · Invertida' : ''))}" data-quote-image="${card.image}">
    ${heading(flipped ? 'Carta invertida' : card.reversed ? 'Al derecho' : 'Significado')}
    ${keys ? `<p class="page-keys">${esc(face.keys)}</p>` : ''}
    <p class="face-meaning">${esc(face.meaning)}</p>
    ${paragraph(symbol?.step || tradition?.action)}
    ${tradition && card.tradition !== 'waite' ? paragraph(tradition.note) : ''}
  </section>`
}

function relatedCards(key, card) {
  if (key !== 'rider-waite' && key !== 'baraja-espanola') return ''
  const pairs = []
  for (const other of decks[key]) {
    if (card === other) continue
    const rule = documented([card, other])
    if (!rule) continue
    pairs.push(`<h3>${link(cardPath(key, other), cardName(card) + ' y ' + cardName(other))}</h3>
      ${paragraph(rule.note)}${sourceLinks([[rule.source, rule.href]])}`)
    if (pairs.length === 3) break
  }
  return pairs.length ? heading('Combinaciones de cartas') + pairs.join('') : ''
}

function cardInfo(key, card) {
  const { guide } = card
  if (key === 'symbolon') {
    return heading('La escena') + paragraph(guide.scene) + paragraph(guide.symbol) +
      guide.actors.map(a => `<h3>${esc(a.role)} · ${esc(a.sign)} · ${esc(a.planet)}</h3>${paragraph(a.value)}`).join('') +
      guide.views.map((v, i) => heading(aspects[i]) + paragraph(v)).join('') + sourceLinks(symbolonSources)
  }
  if (key === 'egipcio') {
    return heading(guide.principle) + paragraph(guide.imprint) +
      guide.planes.map(({ sign, reading }, i) => `<h3>${levels[i]} · ${domains[i]}</h3>
        ${paragraph(sign)}${paragraph(reading)}`).join('') + sourceLinks(kierSources)
  }
  const tradition = traditionalMeaning(card)
  if (key === 'marsella') {
    const study = schoolStudy(card)
    const pairs = schoolPairsFor(card)
    return heading('Estudios de la escuela') + paragraph(study.observation) + paragraph(study.prompt) +
      paragraph('Síntesis propia del curso aportado. Los detalles de la restauración estudiada pueden variar en este mazo.') +
      sourceLinks(study.links) +
      (pairs.length ? `<details><summary>Parejas del curso</summary>${pairs.map(pair =>
        `<h3>${esc(pair.title)}</h3>${paragraph(pair.note)}${sourceLinks([['Publicación original', pair.href]])}`).join('')}</details>` : '') +
      heading('Créditos de las imágenes') +
      paragraph('CBD Tarot de Marseille by Dr. Yoav Ben-Dov. Licencia CC BY-NC-SA 3.0 para uso no comercial, con atribución y compartir igual.') +
      sourceLinks([marsellaSources[0], ['Licencia CC BY-NC-SA 3.0', 'https://creativecommons.org/licenses/by-nc-sa/3.0/']])
  }
  if (key === 'rider-waite') {
    const symbol = association(card)
    return heading(symbol.label) + paragraph(symbol.image) + paragraph(tradition.note) +
      sourceLinks([[tradition.author + ' · ' + tradition.location, tradition.href], ['Ilustración original de 1909', originalScan(card)]]) +
      link(cardPath('fenestra', card), 'Comparar con ' + card.title + ' de Fenestra')
  }
  if (key === 'fenestra') {
    const symbol = association(card)
    return heading('Para reflexionar') + paragraph('Observe la imagen de ' + card.title + '. ¿Qué detalle le recuerda ' + symbol.idea + '?') +
      link(cardPath('rider-waite', card), 'Ver ' + card.title + ' en Rider-Waite')
  }
  if (tradition) return sourceLinks([[tradition.author + ' · ' + tradition.location, tradition.href]])
  if (key === 'angel') return heading('Para reflexionar') + paragraph('¿Qué podría hacer hoy para ' + profile(card)[0] + '?')
  const twin = decks.oraculo.find(c => c.number !== card.number && c.title.split(' · ')[0] === card.title.split(' · ')[0])
  return twin ? link(cardPath(key, twin), 'Comparar con ' + cardName(twin)) : ''
}

function excerpt(value) {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length <= 160 ? text : text.slice(0, 158).replace(/\s+\S*$/, '').replace(/[.,;:]$/, '') + '…'
}

function cardPage(key, card, i, cards) {
  const name = cardName(card)
  const deck = collections[key][0]
  const previous = cards.at(i - 1)
  const next = cards[(i + 1) % cards.length]
  const label = name + ' · ' + deck
  const lead = key === 'rider-waite' ? association(card).image + ' ' + traditionalMeaning(card).note : card.upright.meaning
  const shortName = name.split(/: |,? \(/)[0]
  const title = shortName + ' · Significado en ' + nameForTitle(key)
  return {
    path: cardPath(key, card), title: (title.length > 55 ? shortName + ' · ' + deck : title) + ' | ' + brand,
    description: excerpt(label + '. ' + lead),
    name, label: deck, card, parents: [['/cartas/', 'Cartas'], [deckPath(key), deck]],
    content: () => `<div class="card-article">
      <div class="card-print"><img src="${card.image}" alt="${esc(label)}" fetchpriority="high"></div>
      <div>${faceInfo(key, card, false)}${faceInfo(key, card, true)}${cardInfo(key, card)}${relatedCards(key, card)}</div>
    </div>
    <div class="page-neighbors">${link(cardPath(key, previous), '← ' + cardName(previous))}
      ${link(cardPath(key, next), cardName(next) + ' →')}</div>`,
  }
}

function nameForTitle(key) {
  return {
    oraculo: 'el oráculo español', angel: 'el tarot de los ángeles', egipcio: 'el tarot egipcio',
    'baraja-espanola': 'la baraja española', 'rider-waite': 'Rider-Waite', marsella: 'Marsella', fenestra: 'Fenestra', symbolon: 'Symbolon',
  }[key]
}

function deckPage(key, cards) {
  const [name, description] = collections[key]
  return {
    path: deckPath(key), title: name + ' y el significado de sus ' + cards.length + ' cartas | ' + brand,
    name, description, label: cards.length + ' cartas', parents: [['/cartas/', 'Cartas']],
    image: cover(key).image,
    content: () => paragraph(description) + `<p>${link(storyPath(key), 'Conozca la historia de este mazo')}</p><ul class="card-list">${cards.map((c, i) =>
      `<li><a href="${cardPath(key, c)}"><img src="${preview(c.image)}" width="124" height="204" alt="" decoding="async" ${i < 6 ? '' : 'loading="lazy"'}>
        ${esc(cardName(c))}</a></li>`).join('')}</ul>`,
  }
}

const storyFigure = ({ src, width, height, alt, caption, credit, href }) => `<figure><img src="${src}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async">
  <figcaption>${esc(caption)} ${link(href, credit)}</figcaption></figure>`
// The history of a deck, the same one that opens over the table.
function storyPage(key) {
  const { when, lead, facts, chapters, people, gallery, unknown, sources } = deckStories[key]
  const { points, groups, tip, example, beside } = deckLessons[key]
  const all = decks[key]
  const small = (at, alt = '') => `<img src="${preview(all[at].image)}" width="124" height="214" alt="${esc(alt)}" loading="lazy" decoding="async">`
  const [deck] = collections[key]
  const name = 'Historia: ' + deck
  return {
    path: storyPath(key), name, title: deck + ' · Su historia y origen | ' + brand, description: excerpt(lead), label: when,
    parents: [['/mazos/', 'Historia de los mazos']], image: cover(key).image,
    content: () => `<div class="story-page">${paragraph(lead)}
      <dl>${facts.map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      <dl class="story-points">${points.map(([name, text]) => `<div><dt>${esc(name)}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl>
      ${heading('Cómo está armado')}<ul class="story-groups">${groups.map(({ name, count, card, text }) =>
        `<li>${small(card)}<div><strong>${esc(name)}</strong><small>${count} cartas</small>${paragraph(text)}</div></li>`).join('')}</ul>
      ${tip ? paragraph(tip) : ''}
      ${heading('Aprenda a leer una carta')}<div class="story-example"><div>${example.cards.map(at => small(at, 'Carta ' + cardName(all[at]))).join('')}</div>
        <ol>${example.steps.map(([name, text]) => `<li><strong>${esc(name)}</strong>${paragraph(text)}</li>`).join('')}</ol></div>
      ${chapters.map(([title, ...text], i) => heading(title) + text.map(paragraph).join('') +
        (beside[i] ? `<div class="story-figures">${beside[i].map(at => storyFigure(gallery[at])).join('')}</div>` : '')).join('')}
      ${people.length ? `<div class="${key === 'marsella' ? 'story-people-grid' : 'story-people-list'}">${people.map(one => `<section class="story-one${one.picture ? '' : ' story-person-no-picture'}">${one.picture ? storyFigure(one.picture) : ''}<div><h2>${esc(one.name)}</h2><small>${esc(one.role + ' · ' + one.life)}</small>${paragraph(one.text)}</div></section>`).join('')}</div>` : ''}
      ${unknown ? heading('Lo que no se sabe') + paragraph(unknown) : ''}
      ${sourceLinks(sources)}
      <p>${link(deckPath(key), 'Ver el significado de sus ' + decks[key].length + ' cartas')}</p></div>`,
  }
}

function layoutPage([spread, name, description, example]) {
  const free = isFree(spread)
  return {
    path: spreadPath(spread), title: name + ' en el tarot | ' + brand,
    name, description, label: 'Tiradas de tarot', parents: [['/tiradas/', 'Tiradas']],
    content: () => paragraph(description) + `<div class="layout-figure">${diagram(spread.points, true)}</div>` +
      (free ? '' : heading(spread.positions.length === 1 ? 'Qué representa la carta' : 'Qué representa cada posición') +
        '<ol class="layout-steps">' + spread.positions.map((name, i) =>
          `<li><strong>${esc(name)}</strong><p>${esc(spread.meanings[i])}</p><em>${esc(spread.prompts[i])}</em></li>`).join('') + '</ol>') +
      heading('Cómo leer las cartas') + paragraph(example) +
      (spread.source ? sourceLinks([['Fuente de la tirada', spread.source]]) : '') +
      heading('Otras tiradas de tarot') + layoutTiles(spread),
  }
}

export function sitePages() {
  const pages = [
    { ...home, name: brand, label: 'Tarot online gratis', content: landing },
    { path: '/cartas/', name: 'Significado de las cartas', title: 'Significado de las cartas del tarot y los oráculos | ' + brand,
      description: 'Consulte las cartas de siete mazos en español. Compare las imágenes, los símbolos y el significado al derecho e invertido de cada carta.',
      label: 'Guía de tarot', content: () => paragraph('Abra un mazo para explorar sus cartas. Si compara dos versiones de un arcano, fíjese en qué cambia en la imagen y en cómo eso afecta su interpretación.') + deckLinks() },
    { path: '/tiradas/', name: 'Tiradas de tarot', title: 'Tiradas de tarot y cómo leer cada posición | ' + brand,
      description: 'Desde la carta del día hasta la Cruz Celta, elija una tirada según su pregunta. Descubra qué significa cada posición con ejemplos para practicar.',
      label: 'Guía de tarot', content: () => paragraph('Una pregunta sencilla se lee bien con pocas cartas. Cuando el asunto tiene varias caras, elija una tirada con más posiciones.') + layoutTiles() },
    { path: '/mazos/', name: 'Historia de los mazos', title: 'Historia y origen de los mazos de tarot y oráculo | ' + brand,
      description: 'Conozca quién hizo cada mazo, en qué época nació y de dónde salieron sus dibujos, con imágenes históricas y fuentes.',
      label: 'Guía de tarot', content: () => paragraph('Siga el rastro de las imágenes, los talleres y las personas que dieron forma a cada tradición.') + `<ul class="story-list">${Object.keys(collections).map((key, i) => `<li><a href="${storyPath(key)}">
        <span class="story-number" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><img src="${preview(cover(key).image)}" width="82" height="142" alt="" loading="lazy">
        <span class="story-copy"><small>${esc(deckStories[key].when)}</small><strong>${esc(collections[key][0])}</strong><span class="story-summary">${esc(deckStories[key].lead)}</span></span><span class="story-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul>` },
    ...Object.keys(collections).map(storyPage),
    ...layouts.map(layoutPage),
    ...['mensaje', 'frase'].map(kind => {
      const name = kind === 'mensaje' ? 'Mensaje de tarot' : 'Una frase para reflexionar'
      const description = 'Le compartieron ' + (kind === 'mensaje' ? 'un mensaje de su lectura' : 'un fragmento de texto') + ' en La Mesa Roja. Abra el enlace completo para leerlo.'
      return { path: '/compartir/' + kind + '/', name, title: name + ' | ' + brand, label: 'Le compartieron esto',
        description, private: true, content: () => `<p class="missing-text">${description}</p>` }
    }),
  ]
  for (const { value } of DECK_OPTIONS) {
    const cards = decks[value]
    pages.push(deckPage(value, cards), ...cards.map((c, i) => cardPage(value, c, i, cards)))
  }
  return new Map(pages.map(page => [page.path, page]))
}

export const socialPath = page => page.path === '/' ? '/social/la-mesa-roja.jpg' : '/social' + page.path.slice(0, -1) + '.jpg'

function metadata(page) {
  const url = absolute(page.path)
  const image = absolute(socialPath(page))
  const alt = page.name + ' · ' + page.label + (page.card || page.image ? '. Ilustración del mazo sobre terciopelo rojo.' : '. Tres cartas con motivos dorados sobre terciopelo rojo.')
  const crumbs = [['/', brand], ...page.parents || [], [page.path, page.name]]
  const graph = page.path === '/' ? [
    { '@type': 'WebSite', '@id': url + '#sitio', name: brand, alternateName: 'La Mesa Roja Tarot', url, inLanguage: 'es' },
    { '@type': 'WebApplication', name: brand, url, image, description: page.description, inLanguage: 'es',
      applicationCategory: 'EntertainmentApplication', operatingSystem: 'Web', isAccessibleForFree: true,
      isPartOf: { '@id': url + '#sitio' } },
  ] : [
    { '@type': page.card || page.path.startsWith('/tiradas/') && page.path !== '/tiradas/' ? 'WebPage' : 'CollectionPage',
      name: page.name, url, description: page.description, image, inLanguage: 'es',
      isPartOf: { '@type': 'WebSite', name: brand, url: absolute('/') } },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([path, name], i) =>
      ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })) },
  ]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
  const props = {
    'og:site_name': brand, 'og:locale': 'es_CO', 'og:type': page.card ? 'article' : 'website',
    'og:url': url, 'og:title': page.title, 'og:description': page.description,
    'og:image': image, 'og:image:type': 'image/jpeg', 'og:image:width': 1200, 'og:image:height': 630, 'og:image:alt': alt,
  }
  const names = {
    description: page.description, robots: page.private ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    'twitter:card': 'summary_large_image', 'twitter:title': page.title, 'twitter:description': page.description,
    'twitter:image': image, 'twitter:image:alt': alt,
  }
  return [
    `<title>${esc(page.title)}</title>`, `<link rel="canonical" href="${esc(url)}">`,
    ...Object.entries(names).map(([name, value]) => `<meta name="${name}" content="${esc(value)}">`),
    ...Object.entries(props).map(([prop, value]) => `<meta property="${prop}" content="${esc(value)}">`),
    page.private ? '' : `<script type="application/ld+json">${json}</script>`,
  ].join('\n    ')
}

function article(page) {
  const crumbs = [['/', 'Inicio'], ...page.parents || []]
  return `<div class="public-page">
    <header><a href="/" class="brand">${logo}</a><a class="primary" href="/">Ir a la mesa</a></header>
    <main>
      <nav aria-label="Ruta de navegación">${crumbs.map(([path, name]) => link(path, name)).join('<span aria-hidden="true">/</span>')}</nav>
      <article>
        <small>${esc(page.label)}</small>
        <h1>${esc(page.name)}</h1>
        <div id="page-actions"></div>
        <div id="shared-content" data-nosnippet></div>
        <div data-quote="${page.path}" data-quote-title="${esc(page.name)}"${page.card ? ` data-quote-image="${page.card.image}"` : ''}>${page.content()}</div>
      </article>
      <div class="guide-end"><p>Las cartas ofrecen una lectura simbólica para reflexionar.</p>
        <a class="primary" href="/">Hacer una tirada gratis</a></div>
    </main>
  </div>`
}

// `ahead`: the scripts of the table, which only the build knows by name.
export function renderPage(template, page, ahead = '') {
  return template.replace(/<title>[^<]*<\/title>/, () => metadata(page))
    .replace('</head>', () => page.path === '/' ? `  ${head}\n${ahead}  </head>` : '</head>')
    .replace('<div id="root"></div>', () => page.path === '/' ? page.content() : article(page))
}

export function sitemap(pages) {
  const urls = [...pages.values()].filter(page => !page.private)
    .map(page => `  <url><loc>${esc(absolute(page.path))}</loc></url>`)
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, '</urlset>'].join('\n')
}
