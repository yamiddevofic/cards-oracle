// These are readings of the illustrations on this table. The position of
// the encounter matters: it can introduce, connect or gather two voices.
// The second view of a plate is what it proposes. It only closes the encounter
// for whoever asked for advice; the rest read what may come of it.
function symbolon(cards, advice) {
  const close = views => views[advice ? 1 : 2]
  const pairs = cards.filter(c => c.guide.actors.length === 2)
  if (!pairs.length) return
  const { title, actors, theme, views, symbol } = pairs[0].guide
  const bySign = c => c.guide.actors[0].sign
  const singles = cards.filter(c => c.guide.actors.length === 1)
  const people = singles.map(bySign)
  if (singles.length === 2 && actors.every(actor => people.includes(actor.sign))) {
    const [first, last] = singles
    const i = cards.indexOf(pairs[0])
    const start = first.guide.link[0]
    const end = last.guide.link[0]
    if (i === 0) return [views[0], 'En «' + title + '» se juntan dos necesidades. Primero, ' + start + '. Luego, ' + end + '.', close(views)].join(' ')
    if (i === 1) return ['Entre el deseo de ' + start + ' y el de ' + end + ' aparece «' + title + '».', symbol, views[2]].join(' ')
    return ['Al principio busca ' + start + '. El deseo de ' + end + ' complica ese impulso. «' + title + '» reúne las dos voces.', views[0], close(views)].join(' ')
  }
  if (cards.length !== 2) return
  if (singles.length && actors.some(a => a.sign === people[0])) {
    const other = actors.find(a => a.sign !== people[0])
    const { sign, planet } = singles[0].guide.actors[0]
    const label = sign + ' (' + planet + ')'
    const need = singles[0].guide.link[0]
    if (cards[0] === singles[0]) return [label + ' quiere ' + need + '. En «' + title + '» se encuentra con ' + other.sign + ' (' + other.planet + ').', theme, close(views)].join(' ')
    return [views[0], 'Al quedar a solas con ' + label + ', cobra importancia la necesidad de ' + need + '.', close(singles[0].guide.views)].join(' ')
  }
  const shared = actors.find(a => pairs[1]?.guide.actors.some(other => other.sign === a.sign))
  if (!shared) return
  const [first, last] = pairs.map(c => c.guide.actors.find(a => a.sign !== shared.sign))
  return [shared.role + ' (' + shared.sign + ') está en las dos cartas.',
    'Primero, junto a ' + first.sign + ', necesita ' + pairs[0].guide.link[0] + '. Después, junto a ' + last.sign + ', necesita ' + pairs[1].guide.link[0] + '.',
    close(pairs[1].guide.views)].join(' ')
}

function kier([a, b, c]) {
  if (!c) return
  if (a.number === 1 && b.number === 23 && c.number === 70) return [
    a.inverted ? 'En El Mago invertido, la duda deja los útiles en la mesa.' : 'El Mago elige una herramienta y pone en marcha una intención.',
    b.inverted ? 'Con El Labrador invertido el primer surco cuesta demasiado. Fíjese en qué apoyo falta antes de abrir el siguiente.' :
      'El Labrador cambia la pregunta. Más que empezar, importa saber quién volverá mañana a cuidar lo sembrado.',
    c.inverted ? 'En Cooperación invertida queda a la vista una tarea que todos creían que haría otra persona. Conviene ponerle responsable y fecha.' :
      'En Cooperación, un artesano depende de la precisión del otro. Acuerden qué parte debe estar lista para que la siguiente persona pueda continuar.',
  ].join(' ')
  if (a.number === 28 && b.number === 47 && c.number === 58) return [
    a.inverted ? 'Que se despeje La Incertidumbre puede dar alivio. Aún queda por saber qué sostiene esa confianza.' :
      'La Incertidumbre muestra dos posturas, actuar ya o quedarse observando.',
    b.inverted ? 'Conjetura invertida señala cuánto pesa una explicación inquietante que aún no ha comprobado.' :
      'En Conjetura, la figura que cruza el umbral sugiere probar una hipótesis sin cerrar las demás puertas.',
    c.inverted ? 'La prisa de Recapacitación invertida puede convertir el primer indicio en veredicto. Busque un dato independiente antes de decidir.' :
      'El cubo de Recapacitación tiene un ojo en cada cara. ¿Qué detalle de su explicación cambiaría al mirarla desde el otro lado?',
  ].join(' ')
}

export function encounter(cards, advice) {
  if (cards[0].tradition === 'symbolon') return symbolon(cards, advice)
  if (cards[0].tradition === 'kier') return kier(cards)
}
