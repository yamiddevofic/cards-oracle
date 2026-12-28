import { ReadingMismatch } from './checkReading.js'
import { clouds, cloudName, isCloud } from './clouds.js'

// What can go wrong with the AI, said once: what is happening, what can be
// done about it and which door leads there. Every place that shows a problem
// takes its words from here.
const causes = {
  // On this computer
  closed: ['No encuentro la IA de su computador', 'Abra Ollama en este equipo y reintente. La mesa la busca en localhost:11434.'],
  blocked: ['Ollama no deja entrar a esta página', 'Agregue la dirección de este sitio a OLLAMA_ORIGINS, reinicie Ollama y reintente.'],
  missing: ['El modelo elegido no está instalado', 'Elija uno de la lista o instálelo primero en Ollama.', 'Elegir otro modelo'],
  memory: ['No hay memoria suficiente para el modelo', 'Cierre otras aplicaciones y reintente, o elija un modelo más pequeño.', 'Elegir otro modelo'],
  heavy: ['El modelo no terminó de abrirse', 'Esperé varios minutos y no empezó a escribir. Reintente o, si se repite, elija un modelo más pequeño.', 'Elegir otro modelo'],
  busy: ['La IA sigue ocupada', 'Esperé un rato y no se liberó. Reintente en un momento.'],
  slow: ['La respuesta no alcanzó a llegar', 'Esperé varios minutos. Reintente o, si se repite, elija un modelo más pequeño.', 'Elegir otro modelo'],
  stuck: ['Ollama dejó de responder', 'Se quedó a mitad de la respuesta. Ciérrelo, ábralo de nuevo y reintente.'],
  login: ['Este modelo pide iniciar sesión en Ollama', 'Inicie sesión en Ollama o elija un modelo local.', 'Elegir otro modelo'],
  unfit: ['Este modelo no admite chat', 'Elija un modelo de generación de texto.', 'Elegir otro modelo'],
  broken: ['Ollama no pudo ejecutar el modelo', 'Reinicie Ollama y reintente. Si se repite, elija otro modelo.', 'Elegir otro modelo'],
  // In the cloud. {nube} is the name of the service.
  offline: ['No hay internet', 'Esta IA necesita conexión. Reintente cuando vuelva o elija un modelo instalado en su computador.'],
  unreachable: ['No se pudo llegar a {nube}', 'Revise la conexión y los permisos de red del navegador, y reintente.'],
  nokey: ['Falta la clave de {nube}', 'Agréguela en Ajustes para que Jess pueda responder.', 'Agregar la clave'],
  key: ['{nube} rechazó la clave', 'Revise que la clave esté completa y siga activa.', 'Revisar la clave'],
  credit: ['Falta saldo en {nube}', 'Crédito o límite de gasto insuficiente. Revise su saldo o elija un modelo gratuito.', 'Elegir otro modelo'],
  denied: ['{nube} denegó el acceso', 'Revise los permisos de la clave y las restricciones del proveedor.', 'Revisar la clave'],
  limit: ['{nube} alcanzó el límite de solicitudes', 'Espere un momento y reintente, o elija otro modelo.', 'Elegir otro modelo'],
  privacy: ['Ningún proveedor cumple sus ajustes de privacidad', 'Revise esos ajustes en {nube} o elija otro modelo.', 'Elegir otro modelo'],
  route: ['Ese modelo no está disponible en {nube}', 'Revise el identificador o elija otro modelo.', 'Elegir otro modelo'],
  late: ['{nube} tardó demasiado en responder', 'Reintente o elija otro modelo.', 'Elegir otro modelo'],
  unavailable: ['No hay un proveedor disponible para este modelo', 'Reintente más tarde o elija otro modelo.', 'Elegir otro modelo'],
  rejected: ['{nube} rechazó la solicitud', 'Revise que el modelo admita chat de texto o elija otro.', 'Elegir otro modelo'],
  service: ['{nube} no pudo completar la solicitud', 'Reintente o elija otro modelo.', 'Elegir otro modelo'],
  // The answer itself
  interrupted: ['La respuesta quedó incompleta', 'Se interrumpió la conexión con la IA. Reintente.'],
  short: ['La respuesta quedó incompleta', 'El modelo alcanzó el límite de texto. Reintente o elija otro modelo.', 'Elegir otro modelo'],
  spent: ['El modelo agotó el límite antes de responder', 'Elija uno que pueda responder directamente.', 'Elegir otro modelo'],
  empty: ['El modelo respondió sin texto', 'Revise que admita chat o elija otro.', 'Elegir otro modelo'],
  filtered: ['El proveedor filtró la respuesta', 'Pregunte con otras palabras o elija otro modelo.', 'Elegir otro modelo'],
  format: ['La IA respondió en un formato inesperado', 'Reintente. Si se repite, elija otro modelo.', 'Elegir otro modelo'],
  mismatch: ['La IA confundió sus cartas', 'Descarté esa respuesta para no enredarle. Reintente o, si se repite, elija otro modelo.', 'Elegir otro modelo'],
}

// These do not get better by asking for the next card. The reader decides
// when it is worth another try.
const stubborn = new Set(['memory', 'heavy', 'busy', 'slow', 'stuck', 'login', 'unfit', 'broken', 'empty', 'spent'])
export const isStubborn = kind => stubborn.has(kind)

const elsewhere = () => !!globalThis.location && !/^(?:localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname)

const named = (text, provider) => text.replaceAll('{nube}', cloudName(provider))

function advice(kind, facts, provider) {
  const text = named(causes[kind][1], provider)
  if (kind === 'limit' && clouds[provider]?.free) return text + ' ' + clouds[provider].terms
  if (kind === 'memory' && facts) return 'Necesita ' + facts.needs + ' GB y hay ' + facts.free + ' GB libres. ' + text
  if (kind === 'closed' && elsewhere()) return text + ' Si el navegador pide permiso para usar su red local, acéptelo.'
  return text
}

export class ProviderError extends Error {
  constructor(message, { status, kind = '', facts, provider } = {}) {
    super(status ? message + ' (' + status + ')' : message)
    this.status = status
    this.kind = kind
    this.facts = facts
    this.provider = provider
  }
}

export const issue = (kind, { status, facts, provider } = {}) =>
  new ProviderError(named(causes[kind][0], provider) + '. ' + advice(kind, facts, provider), { status, kind, facts, provider })

export function kindOf(error, provider) {
  if (error instanceof ReadingMismatch) return 'mismatch'
  if (error instanceof ProviderError) return error.kind
  if (error?.name === 'TimeoutError') return isCloud(provider) ? 'late' : 'slow'
  if (error?.name === 'SyntaxError') return 'format'
  if (provider === 'ollama') return 'closed'
  return globalThis.navigator?.onLine === false ? 'offline' : 'unreachable'
}

// The same problem as something to show: a title, what to do and the name of
// the button that leads to the settings. `mending` is whether it needs them.
export function trouble(error, provider) {
  const kind = kindOf(error, provider)
  const service = error?.provider || provider
  if (causes[kind]) return { kind, title: named(causes[kind][0], service), text: advice(kind, error?.facts, service), door: causes[kind][2] || 'Ajustes' }
  const [, title, text] = /^(.*?)\.\s+(.*)$/s.exec(error.message) || [null, error.message, 'Puede intentarlo otra vez.']
  return { kind: 'other', title, text, door: 'Ajustes' }
}
export const troubleOf = (kind, provider) => trouble(issue(kind, { provider }))

export function connectionError(error, provider) {
  if (error instanceof ProviderError) return error.message
  const { title, text } = trouble(error, provider)
  return title + '. ' + text
}

// What is happening while there is no answer yet. Only what is known is said:
// a slow answer proves nothing about the memory or about other programs, and
// it usually arrives. Those causes are named when the provider reports them.
const waits = {
  queue: 'Termino otra respuesta y sigo con esta.',
  opening: 'El modelo se está cargando. La primera respuesta tarda un poco más.',
  busy: 'La IA está ocupada. Espero un momento y vuelvo a intentarlo.',
  slow: 'Sigo preparando la respuesta. Las primeras palabras pueden tardar unos minutos.',
  late: 'Sigo preparando la respuesta. Aparecerá aquí en cuanto empiece.',
}
export const waitText = stage => waits[stage] || ''

// What a failed request says about the connection. An answer that arrived and
// was discarded still proves that the AI is there.
const arrived = new Set(['', 'other', 'mismatch', 'short', 'format', 'filtered'])
export function afterFailure(problem) {
  return arrived.has(problem.kind) ? { state: 'success' } :
    { state: 'error', kind: problem.kind, title: problem.title, detail: problem.title + '. ' + problem.text }
}
