import assert from 'node:assert/strict'
import test from 'node:test'
import { sitePages } from '../scripts/pages.mjs'
import { ideas } from '../src/jess/ideas.js'
import { greeting, topics } from '../src/jess/knowledge.js'
import { birthCards } from '../src/lore/birthCards.js'
import { plainCards } from '../src/reading/plainCards.js'
import { deckLessons } from '../src/lore/deckLessons.js'
import { deckStories } from '../src/lore/deckStories.js'
import { groups, letters } from '../src/lore/letters.js'
import { numbers, places } from '../src/lore/numbers.js'
import { elements, modes, planets, signs } from '../src/lore/zodiac.js'
import { decks } from '../src/reading/decks.js'
import { optionalPrompts } from '../src/reading/intake.js'
import { questions } from '../src/reading/profile.js'
import { spreads } from '../src/reading/spreads.js'
import { quoteStarters } from '../src/reading/fragment.js'
import { cloudIssue, cloudIssues } from '../src/cloud/cloud.js'
import { roles } from '../src/shell/role.js'
import { issue, trouble, waitText } from '../src/reading/trouble.js'

// The whole site speaks to the reader as «usted». A single «tu» in the middle
// of a reading sounds as if somebody else were talking.
const informal = /(?<![\p{L}])(?:tú|tus?|ti|te|contigo|tuy[oa]s?|eres|estás|tienes|puedes|quieres|necesitas|sientes|debes|sabes|cuentas con|obtienes|deberás|podrás|serás|encontrarás|\p{L}+(?:[aei]rte|[áé]ndote))(?![\p{L}])/iu

// These end like «ayudarte», but nobody is being addressed.
const innocent = /(?<![\p{L}])(?:marte|estandarte|p?arte|aparte|muerte|suerte|fuerte|c?orte|com?parte|reparte|(?:con|in|ad|di|sub)?vierte)(?![\p{L}])/giu

function check(name, texts) {
  for (const text of texts.filter(Boolean)) assert.doesNotMatch(text.replace(innocent, ''), informal, name)
}

test('El sitio trata de usted en la mesa, en Jess y en las preguntas', () => {
  check('Jess', topics.flatMap(({ title, text }) => [title, text]))
  check('Saludos', ['setup', 'question', 'cut', 'pick', 'read', 'study', 'detail', 'message', 'settings', 'saved', 'guide', 'people', 'account', 'role', 'me', 'register', 'history', 'profile', 'astrologia', 'numerologia', 'khabala', 'mazos'].map(greeting))
  const said = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(said) : []
  check('Astrología', said([signs, elements, modes, planets]))
  check('Numerología', said([places, numbers]))
  check('Khábala', said([letters, groups]))
  check('Cartas en palabras sencillas', plainCards.flat())
  check('Lecciones de los mazos', said(Object.values(deckLessons)))
  check('Historia de los mazos', said(Object.values(deckStories)).filter(text => !/^(?:https?:|\/)/.test(text)))
  check('Carta natal', said(birthCards))
  check('Ideas', ideas.flatMap(([, , list]) => list))
  check('Tiradas', spreads.flatMap(s => [s.about, ...s.positions, ...s.prompts, ...s.meanings, ...(s.leads || []).map(([, lead]) => lead)]))
  check('Fragmentos', quoteStarters)
  check('Avisos', ['closed', 'blocked', 'missing', 'memory', 'heavy', 'busy', 'slow', 'stuck', 'login', 'unfit', 'broken', 'offline', 'unreachable', 'nokey', 'key',
    'credit', 'denied', 'limit', 'privacy', 'route', 'late', 'unavailable', 'rejected', 'service', 'interrupted', 'short', 'spent', 'empty', 'filtered', 'format', 'mismatch']
    .flatMap(kind => { const { title, text, door } = trouble(issue(kind)); return [title, text, door] }))
  check('Cuenta', cloudIssues.flatMap(kind => [cloudIssue(kind).title, cloudIssue(kind).text]))
  check('Cómo usa la mesa', Object.values(roles).flatMap(({ name, about }) => [name, about]))
  check('Esperas', ['queue', 'opening', 'busy', 'slow', 'late'].map(stage => { assert.ok(waitText(stage), stage); return waitText(stage) }))
  check('Sobre usted', questions.flatMap(q => [q.title, q.why, q.short]))
  check('Aclaraciones', ['', 'trabajo', 'amor', 'viaje'].flatMap(optionalPrompts))
})

test('Las páginas y los significados de los mazos también tratan de usted', () => {
  // Words of the scans, such as «Tu», are not on the page as text.
  check('Páginas', [...sitePages().values()].map(page => page.description))
  const said = Object.entries(decks).flatMap(([deck, cards]) => cards.flatMap(card => [card.upright, card.reversed, card.tradition]
    .flat().filter(text => typeof text === 'string').map(text => deck + ' ' + card.number + ': ' + text)))
  assert.ok(said.length > 100)
  check('Mazos', said)
  // «La carta muestra», never «muestre»: the card is the one that speaks.
  for (const text of said) assert.doesNotMatch(text, /(?:: |\. )(?:Muestre|Sugiera|Represente|Indique|Anuncie|Advierta) /i)
})
