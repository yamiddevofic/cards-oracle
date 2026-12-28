// Índice de la Escuela Gratuita de Tarot Iniciático, actualizado el 06/12/2022.
// Los enlaces y títulos proceden del índice aportado. Los comentarios son de la mesa.
export const schoolIndex = 'https://laviainterior.com/escuela-gratuita-de-tarot-iniciatico/'
const majors = [
 ['2IK6djB','3mbLRy8','3kr0QUz','2RSH1fF'],
 ['3jkF57w','2TmqOMR','37J7Atz','3wwctiG'],
 ['3ko5ClF','2TfXZ4S','2HuvFte','3wKkGQx'],
 ['2HOnZBK','2HMLdZv','3e7b6z0','3hYBQpb'],
 ['2HOnZBK','2HMLdZv','3e7b6z0','34qGgNK'],
 ['35Yjo8F','353lODD','3eylb88','3hZaSO9'],
 ['36mtpwF','38t6mTz','n9.cl/p3inx','3fq9yCi'],
 ['3f9N8U5','3fjat5L','36UPUci','32Xib0H'],
 ['35ZkbaL','3la2Sb0','2J0xKht','37kBUZA'],
 ['39IwdYn','2VAlcjh','3qOOXLy','33HOQru'],
 ['342uut6','342uut6','3mxslfc','3m82Kt9'],
 ['2sfEku_cVA','2WqFvjB','3oiUZmk','3r66OxL'],
 ['2TQLpSJGyL','cutt.ly/ijkppzv','35BdLxX','cutt.ly/Ojkpfrg'],
 ['2_rDoIMu2j','39TAWoq','3sHs3Hb','2Y0r5Yq'],
 ['3anLGzB6c5','39PGS1E','2YffPaN','3c3sllI'],
 ['3gQY2YijUO','2MYvYPe','3tvwCoo','36HCNfm'],
 ['3wQlaK_4QK','3sTYAZX','3bIa0cj','3aAlBcP'],
 ['3Pgoyv5jMv','2NRV3M8','3pJbg3N','3kbmMDK'],
 ['40lW9xk4SP','3e8PFja','3bUykYo','3uRqSpF'],
 ['40lW9xk4SP','3e8PFja','3bUykYo','3beRLMt'],
 ['4hEaaoLalN','3bWUr0s','2P1m8x8','3qlVeNG'],
 ['4hD2L_Q9_H','30QZtWZ','3cAZCmY','3bTi9vr'],
]
const minor = [
 ['Potencial','3JDfkgO'],['Acumulación y preparación','35oZgQK'],
 ['Estallido, creación o destrucción','370KMXA'],['Seguridad material','3Dtagta'],
 ['Tentación','3IVVwno'],['Belleza y reflejo','3DrI21V'],['Tentación','3wS0HTg'],
 ['Perfección en cuatro ámbitos','3J1ed9C'],['Crisis y nueva construcción','3NOVDnP'],
 ['Cierre y comienzo del ciclo siguiente','3GKrKms'],
]
const courts = [
 ['Pajes','3NdErs3'],['Caballeros','3m7cGFK'],
 ['Reinas','3NSqbVU'],['Reyes','3tadbCK'],
]
const link = id => id.includes('/') ? 'https://' + id : 'https://bit.ly/' + id
const learning = ['Aprender a ver','Tarot espejo','Preguntas al consultante','Voz del tarot']
const majorPrompts = [
 '¿Qué herramientas tiene ya a mano?', '¿Qué conocimiento necesita tiempo para madurar?',
 '¿Qué idea necesita expresión?', '¿Qué límites sostienen su proyecto?',
 '¿Qué aprende de una guía y qué criterio conserva?', '¿Qué vínculos intervienen en su elección?',
 '¿Cómo coordina sus impulsos?', '¿Qué necesita sopesar antes de decidir?',
 '¿Qué ilumina su experiencia y qué queda por conocer?', '¿Qué cambia y qué puede poner en movimiento?',
 '¿Cómo se relaciona con sus impulsos?', '¿Qué cambia cuando mira desde otra posición?',
 '¿Qué forma de actuar está terminando?', '¿Qué necesita circular entre las partes?',
 '¿Qué deseo le da energía y dónde siente un apego?', '¿Qué revela la apertura de una estructura?',
 '¿Qué puede compartir y qué necesita reservar?', '¿Qué impresión merece contrastarse con los hechos?',
 '¿Qué claridad puede compartir?', '¿Qué decisión pide una respuesta?',
 '¿Qué partes de su experiencia puede reunir?', '¿Qué lleva consigo al emprender el camino?',
]
export function schoolStudy(card) {
 if (card?.tradition !== 'marsella') return null
 if (card.number <= 22) {
   const i = card.number - 1
   const ids = majors[card.number % 22]
   return { prompt: majorPrompts[i], links: ids.map((id, j) => [learning[j], j === 0 && card.number >= 11 && card.number <= 21 ? 'https://fb.watch/' + id + '/' : link(id)]) }
 }
 const rank = (card.number - 23) % 14
 if (rank < 10) {
   const [theme, id] = minor[rank]
   return { theme, prompt: '¿Cómo se expresa «' + theme.toLowerCase() + '» en ' + card.suit + '?', links: [['Estudio del número', link(id)]] }
 }
 const [theme, id] = courts[rank - 10]
 return { theme, prompt: '¿Qué actitud representa esta figura en su situación?', links: [['Estudio de figuras · ' + theme, link(id)]] }
}
export const schoolMethods = [
 ['Índice público de la escuela', schoolIndex],
 ['Lectura según la posición', link('3H2Rg5G')],
 ['Método de lectura · primera parte', link('3femAlx')],
 ['Método de lectura · segunda parte', link('3K6tZBs')],
 ['Parejas del tarot', link('3FX5X93')],
 ['Parejas de mellizos', link('3C3MnFV')],
 ['Parejas de mellizos · continuación', link('3Dlcc5L')],
 ['Parejas de mellizos · cierre', link('3wQKc7F')],
 ['Estudio de los ases', link('3JDfkgO')],
 ['Rectángulo mágico', link('3RAxrak')],
 ['Las doce deformaciones', link('3JCV1jC')],
 ['El tarot y el miedo', link('3FZpQMx')],
 ['Cómo comenzar a leer para consultantes', link('3tZCpFc')],
 ['Estudio del arcano XXI', link('acortar.link/akLBit')],
 ['La canción de los números', 'https://fb.watch/582ImVvDKL/'],
]
// Parejas nombradas en el índice. Se conserva el orden de sus nombres.
const pairs = [
 [1,21,'inicio y realización','¿Qué recurso del comienzo sigue presente al completar el recorrido?','3H4fGw4'],
 [3,4,'creación y estructura','¿Qué estructura permite sostener lo que se crea?','3H4fGw4'],
 [7,19,'avance y claridad','¿Qué se vuelve más claro al actuar?','3H4fGw4'],
 [8,10,'medida y cambio','¿Cómo cambia su criterio cuando giran las circunstancias?','3qlSPpx'],
 [14,17,'intercambio y confianza','¿Qué necesita circular para sostener la confianza?','3qlSPpx'],
 [12,15,'pausa y deseo','¿Qué se descubre al observar un deseo durante una pausa?','3qlSPpx'],
 [2,5,'conocimiento reservado y transmisión','¿Qué quiere estudiar antes de compartirlo?','3qp9OYg'],
 [11,18,'fuerza y sensibilidad','¿Cómo se relaciona el impulso con lo que siente?','3qp9OYg'],
 [16,9,'ruptura y prudencia','¿Qué conviene observar con calma después de un cambio?','3qp9OYg'],
 [1,11,'habilidad e impulso','¿Cómo se relacionan sus herramientas con su energía?','3C3MnFV'],
 [2,12,'estudio y pausa','¿Qué puede comprender al suspender la acción?','3C3MnFV'],
 [3,13,'creación y transformación','¿Qué forma necesita cambiar para que algo nuevo crezca?','3C3MnFV'],
 [4,14,'estructura y ajuste','¿Dónde necesita flexibilidad una estructura?','3Dlcc5L'],
 [5,15,'autoridad y deseo','¿Cómo influyen los valores compartidos en su deseo?','3Dlcc5L'],
 [6,16,'elección y ruptura','¿Qué elección aparece al cambiar una estructura?','3Dlcc5L'],
 [7,17,'avance y generosidad','¿Qué recursos puede compartir mientras avanza?','3wQKc7F'],
 [8,18,'criterio e imaginación','¿Qué impresión necesita comprobar antes de juzgar?','3wQKc7F'],
 [9,19,'prudencia y claridad','¿Qué puede compartir de lo que aprendió a solas?','3wQKc7F'],
 [10,20,'ciclo y llamado','¿Qué decisión pide el cambio de ciclo?','3wQKc7F'],
]
export function schoolPair(cards) {
 if (cards.length !== 2 || cards.some(c => c?.tradition !== 'marsella' || c.number > 22)) return null
 const [a,b] = cards.map(c => c.number)
 const pair = pairs.find(([x,y]) => (a === x && b === y) || (a === y && b === x))
 if (!pair) return null
 const [, , theme, prompt, id] = pair
 return { theme, prompt, href: link(id) }
}


const names = ['El Loco','El Mago','La Papisa','La Emperatriz','El Emperador','El Papa',
 'El Enamorado','El Carro','La Justicia','El Ermitaño','La Rueda de la Fortuna','La Fuerza',
 'El Colgado','Arcano XIII','La Templanza','El Diablo','La Casa Dios','La Estrella',
 'La Luna','El Sol','El Juicio','El Mundo']
export function schoolPairsFor(card) {
 if (card?.tradition !== 'marsella' || card.number > 22) return []
 return pairs.filter(([a,b]) => a === card.number || b === card.number).map(([a,b,theme,prompt,id]) => ({
   title: names[a] + ' + ' + names[b], theme, prompt, href: link(id),
 }))
}
