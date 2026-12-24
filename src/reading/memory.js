import { embedLocal } from './providers.js'

export const defaultEmbedding = 'embeddinggemma:latest'

// Keep whole question/answer pairs and restore their conversational order
// after ranking. The two most recent turns have priority over older matches.
export function historyWindow(turns, matches = []) {
  const indices = turns.map((_, i) => i).reverse()
  const order = new Set([...indices.slice(0, 2), ...matches, ...indices.slice(2)])
  const chosen = []
  let budget = 3600
  for (const index of order) {
    const turn = turns[index]
    if (!turn?.answer) continue
    const length = turn.question.length + turn.answer.length
    if (chosen.length && length > budget) continue
    chosen.push(index)
    budget -= length
    if (chosen.length === 6 || budget <= 0) break
  }
  return chosen.sort((a, b) => a - b)
}

function similarity(a, b) {
  if (a.length !== b.length) throw new Error('Cambió el modelo de memoria')
  // Ollama returns unit-length vectors.
  let score = 0
  for (let i = 0; i < a.length; i++) score += a[i] * b[i]
  return score
}

// Search only this reading. Queries are never cached. Document vectors live
// in the hook for this thread, never in localStorage or in chat messages.
export async function recall(model, query, documents, cache, signal) {
  const gemma = /embeddinggemma/i.test(model)
  const question = gemma ? 'task: search result | query: ' + query : query
  const sources = documents.map(doc => gemma ? 'title: none | text: ' + doc : doc)
  const key = text => model + '\n' + text
  const missing = [...new Set(sources.filter(text => !cache.has(key(text))))]
  const pending = [question, ...missing]
  // A cold first batch needs room to load the model. Each additional
  // batch of new documents gets four seconds, with a hard overall limit.
  const timeout = AbortSignal.timeout(Math.min(28000, 12000 + Math.floor(missing.length / 16) * 4000))
  const deadline = signal ? AbortSignal.any([signal, timeout]) : timeout
  let vector
  for (let i = 0; i < pending.length; i += 16) {
    const batch = pending.slice(i, i + 16)
    const values = await embedLocal(model, batch, deadline)
    deadline.throwIfAborted()
    values.forEach((value, j) => {
      if (i + j === 0) vector = value
      else cache.set(key(batch[j]), Float32Array.from(value))
    })
  }
  return sources.map((source, index) => ({ index, score: similarity(vector, cache.get(key(source))) }))
    .sort((a, b) => b.score - a.score || b.index - a.index)
    .map(entry => entry.index)
}
