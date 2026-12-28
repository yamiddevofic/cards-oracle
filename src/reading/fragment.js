// A piece of the text that the reader selected to ask about it.
export const quoteLimit = 400

export function cleanQuote(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  return clean.length > quoteLimit ? clean.slice(0, quoteLimit).replace(/\s+\S*$/, '') + '…' : clean
}

export const quoteStarters = ['¿Qué quiere decir esto?', '¿Qué tiene que ver con mi pregunta?', 'Deme un ejemplo sencillo']

// Going on from an answer quotes how it begins, which is what it answers.
export const opening = text => cleanQuote(String(text || '').split(/\n{2,}/)[0])
