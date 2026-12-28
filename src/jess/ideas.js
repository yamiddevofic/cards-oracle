// Open questions in the present and about what depends on the reader. They
// can be used as they are or as a starting point.
export const ideas = [
  ['amor', 'Amor', [
    '¿Qué necesito cuidar hoy en mi relación?',
    '¿Qué me impide abrirme a un nuevo vínculo?',
    '¿Cómo puedo expresar lo que siento sin exigir una respuesta?',
    '¿Qué aprendo de la relación que terminó?',
  ]],
  ['trabajo', 'Trabajo', [
    '¿Qué me ayudaría a crecer en mi trabajo este mes?',
    '¿Qué me frena para buscar otro empleo?',
    '¿Cómo puedo repartir mejor las tareas con mi equipo?',
    '¿Qué debo tener en cuenta antes de empezar mi negocio?',
  ]],
  ['decision', 'Decisiones', [
    '¿Qué gano y qué dejo atrás si acepto esta oferta?',
    '¿Qué criterio pesa más entre quedarme y mudarme?',
    '¿Es buen momento para dar este paso?',
    '¿Qué estoy evitando mirar de esta decisión?',
  ]],
  ['familia', 'Familia', [
    '¿Cómo puedo poner un límite con cariño en mi familia?',
    '¿Qué conversación pendiente me haría bien tener en casa?',
    '¿Qué papel estoy ocupando en este conflicto familiar?',
  ]],
  ['bienestar', 'Bienestar', [
    '¿Qué necesito soltar para descansar mejor?',
    '¿Qué hábito pequeño me haría bien esta semana?',
    '¿Qué emoción pide atención en este momento?',
  ]],
  ['camino', 'Camino personal', [
    '¿Qué fortaleza mía no estoy aprovechando?',
    '¿Qué quiero empezar y qué me detiene?',
    '¿Qué necesito aprender de la etapa que estoy viviendo?',
    'Carta del día',
  ]],
]

const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Which spread suits a question. The rest are always one touch away.
export function suggestSpread(question) {
  const q = fold(question || '')
  if (!q.trim()) return null
  if (/\b(o|entre)\b.*\b(o|y)\b|\b(elegir|elijo|decidir|decision|opcion|opciones|alternativa|oferta|quedarme|mudarme)\b/.test(q)) return 'Decisión'
  if (/^¿?\s*(debo|deberia|puedo|me conviene|es (?:buen|buena|el|un)|vale la pena|funcionara|saldra|volvera|lo conseguire|voy a|habra|sera)\b/.test(q)) return 'Sí o no'
  if (/\b(pareja|relacion|novi[oa]|amor|vinculo|espos[oa]|mi ex|amig[oa])\b/.test(q)) return 'Relación'
  if (/\b(descans\w*|cuerpo|energia|bienestar|habito|emocion|salud|animo)\b/.test(q)) return 'Mente, cuerpo y espíritu'
  if (/\b(impide|frena|obstaculo|problema|conflicto|dificultad|dificil|bloque\w*|evitando)\b/.test(q)) return 'Situación, obstáculo y consejo'
  if (/\b(ano|vida|general|todo|panorama)\b/.test(q)) return 'Las doce casas'
  return 'Línea del tiempo'
}
