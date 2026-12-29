import { signs, signNamed, solarSign } from './zodiac.js'
import { planetList, planetNamed } from './planets.js'

// One canonical house record per life area. Sign and planet combinations are
// composed from this table at runtime instead of storing 288 repeated essays.
export const houses = [
  { number: 1, name: 'Identidad', area: 'presencia, cuerpo, iniciativa y comienzos' },
  { number: 2, name: 'Recursos', area: 'dinero, bienes, talentos, valores y seguridad' },
  { number: 3, name: 'Comunicación', area: 'aprendizaje, ideas, conversaciones, entorno y trayectos cortos' },
  { number: 4, name: 'Hogar y raíces', area: 'familia, hogar, pertenencia, intimidad y raíces' },
  { number: 5, name: 'Creatividad', area: 'creación, juego, disfrute, romance y expresión personal' },
  { number: 6, name: 'Rutinas', area: 'trabajo diario, hábitos, servicio, organización y cuidado cotidiano' },
  { number: 7, name: 'Vínculos', area: 'pareja, asociaciones, acuerdos y relaciones de igual a igual' },
  { number: 8, name: 'Recursos compartidos', area: 'intimidad, recursos compartidos, confianza, cambios y cierres' },
  { number: 9, name: 'Horizonte', area: 'estudios superiores, creencias, sentido, viajes y horizontes nuevos' },
  { number: 10, name: 'Vocación', area: 'vocación, rumbo profesional, responsabilidad y presencia pública' },
  { number: 11, name: 'Comunidad', area: 'amistades, grupos, redes, proyectos compartidos y aspiraciones' },
  { number: 12, name: 'Mundo interior', area: 'retiro, descanso, mundo interior, imaginación y patrones que se trabajan en privado' },
]

export const astrologyHouseSources = [
  ['Cafe Astrology · Signos en las cúspides de las doce casas', 'https://cafeastrology.com/natal/signsonhouses.html'],
  ['Cafe Astrology · Regentes de casas en casas', 'https://cafeastrology.com/natal/rulersofhousesinhouses.html'],
  ['Astrodienst · Ruler / regente de una casa', 'https://www.astro.com/astrowiki/en/Ruler'],
  ['Cafe Astrology · Lectura de una carta natal y hora de nacimiento', 'https://cafeastrology.com/articles/how-to-read-natal-chart-report.html'],
]

const house = number => houses.find(item => item.number === Number(number)) || null
const rulerOf = sign => planetNamed(sign?.ruler)

export function signInHouse(sign, number) {
  const place = house(number)
  if (!sign || !place) return null
  return {
    key: 'sign-cusp:' + sign.id + ':house:' + place.number,
    sign: sign.id, house: place.number, kind: 'sign-on-house-cusp',
    text: `${sign.name} en la cúspide de casa ${place.number} (${place.name}: ${place.area}). El signo describe el estilo con que se vive esa área: ${sign.essence} Claves: ${sign.words.join(', ')}. Su regente tradicional es ${sign.ruler}.`,
  }
}

export function rulerInHouse(sign, number) {
  const place = house(number), ruler = rulerOf(sign)
  if (!sign || !place || !ruler) return null
  return {
    key: 'ruler:' + sign.id + ':house:' + place.number,
    sign: sign.id, planet: ruler.id, house: place.number, kind: 'ruler-in-house',
    text: `Regente tradicional de ${sign.name}: ${ruler.name} en casa ${place.number} (${place.name}: ${place.area}). El planeta describe qué función o energía se activa: ${ruler.essence} La casa señala dónde se pone en juego. Al relacionarlo con ${sign.name}, conecte el tema de la casa donde está ese signo con esta área de vida.`,
  }
}

export function solarHouseReading(sign, sunHouse, rulerHouse) {
  const sun = house(sunHouse), rulerPlace = house(rulerHouse), ruler = rulerOf(sign)
  if (!sign || !ruler) return []
  return [
    sun && {
      key: 'sun:' + sign.id + ':house:' + sun.number, kind: 'sun-in-house',
      text: `Sol en ${sign.name}, casa ${sun.number} (${sun.name}: ${sun.area}). El signo aporta el cómo: ${sign.essence} La casa indica el área en que puede expresarse el propósito solar.`,
    },
    rulerPlace && {
      key: 'solar-ruler:' + sign.id + ':house:' + rulerPlace.number, kind: 'solar-ruler-in-house',
      text: `${ruler.name}, regente tradicional de ${sign.name}, en casa ${rulerPlace.number} (${rulerPlace.name}: ${rulerPlace.area}). El planeta aporta el qué: ${ruler.essence} Lea la casa del Sol como escenario del propósito y la casa del regente como otra área donde esa función se concreta.`,
    },
  ].filter(Boolean)
}

const folded = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const houseNames = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'septima', 'octava', 'novena', 'decima', 'decimoprimera', 'decimosegunda']
const houseAliases = [
  ['uno', 'una', 'primero'], ['dos', 'segundo'], ['tres', 'tercero'], ['cuatro', 'cuarto'],
  ['cinco', 'quinto'], ['seis', 'sexto'], ['siete', 'septimo'], ['ocho', 'octavo'],
  ['nueve', 'noveno'], ['diez', 'decimo'], ['once', 'undecima', 'onceava'], ['doce', 'duodecima', 'doceava'],
]

function mentionedHouses(query) {
  const text = folded(query)
  const found = new Set()
  for (const place of houses) {
    const number = String(place.number)
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][place.number - 1].toLowerCase()
    const names = [houseNames[place.number - 1], folded(place.name), ...houseAliases[place.number - 1]]
    if (new RegExp('\\bcasa\\s+(?:' + number + '|' + roman + '|' + names.join('|') + ')\\b').test(text)) found.add(place.number)
  }
  return found
}

const astrologyQuestion = /\b(astrolog\w*|signos?\b|zodiaco|planetas?|regentes?|cuspide|carta natal|sol|luna)\b/i

// Small, normalized search records. The exact combo, when known, is added as
// one generated record; embeddings rank these facts but never guess a house.
export function astrologyDocuments(query, profile = {}) {
  const text = folded(query)
  const mentionedSigns = signs.filter(sign => new RegExp('(?:^|\\W)' + folded(sign.name) + '(?:$|\\W)').test(text))
  const mentionedPlanets = planetList.filter(planet => new RegExp('(?:^|\\W)' + folded(planet.name) + '(?:$|\\W)').test(text))
  const housesMentioned = mentionedHouses(query)
  const houseWord = /\bcasas?\b/.test(text)
  const broad = /\b(?:todas|cada|los doce|las doce|12|cada una)\b/.test(text)
  const asksAboutHouses = housesMentioned.size > 0 || (houseWord && (astrologyQuestion.test(query) || mentionedSigns.length || mentionedPlanets.length ||
    /\b(?:cada|todas|las doce|los doce|12)\s+casas?\b/.test(text)))
  if (!astrologyQuestion.test(query) && !mentionedSigns.length && !mentionedPlanets.length && !asksAboutHouses) return []
  const calculatedSun = profile?.nacimiento ? solarSign(profile.nacimiento) : null
  const confirmedSign = calculatedSun?.change && [calculatedSun.change.before, calculatedSun.change.after].find(sign => sign.name === profile?.signoNatal)
  const chartSign = calculatedSun && !calculatedSun.change ? calculatedSun.sign : confirmedSign || null
  const storedSign = profile?.signo ? signNamed(profile.signo) : null
  const relevantHouses = broad && asksAboutHouses ? houses : housesMentioned.size
    ? houses.filter(item => housesMentioned.has(item.number))
    : asksAboutHouses ? houses : []
  const selectedSigns = mentionedSigns.length ? mentionedSigns : (chartSign || storedSign ? [chartSign || storedSign] : [])
  const docs = [...relevantHouses.map(place => ({ key: 'house:' + place.number, kind: 'house', text: `Casa ${place.number}, ${place.name}: área de ${place.area}. En una lectura natal indica dónde se expresa una función o estilo, no un resultado inevitable.` }))]
  docs.push(...selectedSigns.map(sign => ({ key: 'sign:' + sign.id, kind: 'sign', text: `Signo ${sign.name}: estilo y filtro de expresión. ${sign.essence} Palabras clave: ${sign.words.join(', ')}. Regente tradicional: ${sign.ruler}.` })))
  const rulers = selectedSigns.map(rulerOf).filter(Boolean)
  const planets = [...new Map([...mentionedPlanets, ...rulers].map(planet => [planet.id, planet])).values()]
  docs.push(...planets.map(planet => ({ key: 'planet:' + planet.id, kind: 'planet', text: `Planeta ${planet.name}: función o energía que se activa. ${planet.essence}` })))
  const composeAll = broad && relevantHouses.length === 12 && selectedSigns.length === 1
  if (selectedSigns.length <= 2) {
    for (const sign of selectedSigns) {
      for (const place of relevantHouses) {
        const cusp = signInHouse(sign, place.number), ruler = rulerInHouse(sign, place.number)
        docs.push(composeAll ? { ...cusp, exhaustive: true } : cusp, composeAll ? { ...ruler, exhaustive: true } : ruler)
      }
    }
  }
  // Houses entered in the profile are already normalized and can be recalled
  // without sending the date of birth to the embedding provider.
  const savedSign = mentionedSigns[0] || chartSign || storedSign
  if (savedSign) {
    if (Number.isInteger(profile?.casaSol)) docs.push(...solarHouseReading(savedSign, profile.casaSol, null))
    if (Number.isInteger(profile?.casaRegente)) docs.push(...solarHouseReading(savedSign, null, profile.casaRegente))
  }
  else if (Number.isInteger(profile?.casaSol) || Number.isInteger(profile?.casaRegente)) {
    for (const [kind, key] of [['Sol', 'casaSol'], ['regente', 'casaRegente']]) {
      const place = house(profile[key])
      if (place) docs.push({ key: 'personal:' + key + ':' + place.number, kind: 'placement', text: `Casa natal indicada por quien consulta: su ${kind} está en casa ${place.number}, ${place.name}, área de ${place.area}. La fecha cae en un cambio de signo o no se conoce el signo; no se debe adivinar el signo ni su regente.` })
    }
  }
  const unique = [...new Map(docs.filter(Boolean).map(item => [item.key, item])).values()]
  // When the question explicitly asks for one sign across all twelve houses,
  // every house is requested, so keep those 24 composed facts together.
  if (composeAll) return [...unique.filter(item => item.exhaustive), ...unique.filter(item => !item.exhaustive)]
  return unique
}
