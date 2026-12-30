import { useContext } from 'react'
import { DECK_OPTIONS } from '../constants/decks'
import { ReadingTools } from './readingTools'
import { reference } from './personal'
import { studyData, deepen } from './deepen'
import { summaryData, summarize } from './summary'
import JessAnswer from './JessAnswer'

const labelOf = deck => DECK_OPTIONS.find(d => d.value === deck).label

// Whatever Jess is asked about, on the table or in the library. A change of
// face, query, note, axis or model is another question, with its own `id`.
// The answers live in this table only and contain no credentials.
function useSubject(library, question) {
  const { deck, notes, book, config, question: original, clarifications, profile } = useContext(ReadingTools)
  const which = library || deck
  return {
    which, config, profile, deckName: labelOf(which),
    question: library ? question || '' : original, clarifications: library ? [] : clarifications,
    notesFor: (cards, keys) => library ? Object.fromEntries(keys.map(indices => [indices.join('-'), book[reference(library, cards, indices)]])) : notes,
  }
}

// How two or three cards are related.
export default function Insight({ cards, group, spread, question, library }) {
  const { which, config, profile, notesFor, ...subject } = useSubject(library, question)
  const data = studyData({ cards, group, spread, ...subject, notes: notesFor(cards, [group.indices, ...group.indices.map(i => [i])]) })
  const id = JSON.stringify([config.provider, config.model, !!library, group.key, data])
  const oracleColumn = !library && spread?.oracleMethod && !group.sequence
  const fullOracle = !library && spread?.oracleMethod && group.indices.length >= (oracleColumn ? 6 : 7)
  const groupName = fullOracle ? oracleColumn ? 'esta paralela completa' : 'esta línea completa'
    : oracleColumn ? 'esta columna vertical' : 'estas cartas juntas'
  const label = fullOracle ? 'Leer ' + (oracleColumn ? 'la paralela' : 'la línea') + ' completa con Jess'
    : oracleColumn ? 'Leer esta columna con Jess' : 'Pedir a Jess que profundice'
  return <JessAnswer key={id} id={id} label={label} waiting={'Leo ' + groupName + '…'} need="Conectar una IA para profundizar"
    entry={{ ref: reference(which, cards, group.indices), question: subject.question }}
    ask={(signal, update) => deepen(config, data, group, signal, update, profile)}/>
}

// One card in a few lines: its picture, its meaning and its tradition, read
// from the question and from the place it has in the spread.
export function CardSummary({ cards, index = 0, spread, question, library, revealed }) {
  const { which, config, profile, notesFor, ...subject } = useSubject(library, question)
  const data = summaryData({ cards, index, spread, revealed, ...subject, notes: notesFor(cards, [[index]]) })
  const id = JSON.stringify(['resumen', config.provider, config.model, !!library, data])
  return <JessAnswer key={id} id={id} label="Resumir con Jess" waiting="Resumo esta carta…" need="Conectar una IA para resumir"
    entry={{ ref: reference(which, cards, [index]), question: subject.question }}
    ask={(signal, update) => summarize(config, data, signal, update, profile)}/>
}
