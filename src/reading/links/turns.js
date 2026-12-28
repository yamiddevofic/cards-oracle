// Applications written for this table, distinct from the documented pairs.
// The direction matters. A wish that tempts a leap is different from
// taking a second risk after a first success.
export function turningPoint([a, b], topic) {
  if (a.tradition !== 'waite') return
  const reverse = a.number === 45 && b.number === 22
  if (!reverse && !(a.number === 22 && b.number === 45)) return
  if (reverse) {
    if (a.inverted) return b.inverted
      ? 'Si el último logro le dejó con hambre de algo más, el impulso puede ser subir la apuesta enseguida. El Loco invertido sugiere que la prisa por repetir la experiencia podría ocultar qué le faltó la primera vez.'
      : 'A veces hace falta conseguir lo que se deseaba para descubrir que se quería otra cosa. Después del Nueve de Copas invertido, El Loco permite probar un camino distinto sin tener que defender la meta anterior.'
    return b.inverted
      ? 'Después de un acierto, es tentador pensar que el siguiente salto saldrá igual de bien. El Loco invertido señala el riesgo de confundir la satisfacción del Nueve de Copas con una garantía que ya no tiene.'
      : 'Aquí el gusto de haber llegado viene antes que el salto. El Nueve de Copas le deja elegir la siguiente aventura por curiosidad, sin tener que demostrar que le faltaba algo para ser feliz.'
  }
  if (b.inverted) return a.inverted
    ? 'El Loco invertido quiere llegar cuanto antes y el Nueve de Copas invertido pregunta qué queda después del primer gusto. La urgencia podría venir de querer acallar una incomodidad que conseguir el premio apenas aliviaría.'
    : 'El Loco abre una puerta que ilusiona. El Nueve de Copas invertido sugiere que quizá le entusiasma más empezar de cero que la vida cotidiana a la que llevaría ese comienzo.'
  if (!a.inverted) return 'El Loco permite probar algo sin saber si saldrá bien. El Nueve de Copas cambia la medida del éxito. Incluso si el intento se queda en una experiencia breve, puede darle un gusto que llevaba tiempo aplazando.'
  switch (topic) {
    case 'return': return 'El alivio de volver a estar juntos puede sentirse tan cerca que el motivo de la ruptura pase a segundo plano. Con El Loco invertido, el brindis del Nueve de Copas puede ser la ilusión del reencuentro, todavía sin un acuerdo sobre lo que vendría después.'
    case 'love': return 'El Nueve de Copas muestra lo que a usted le haría feliz. Junto a El Loco invertido, el riesgo es dar por compartido ese deseo y avanzar como si la otra persona ya hubiera dicho que sí.'
    case 'enterprise': return 'Con El Loco invertido puede estar dando por seguro el salto al imaginar la libertad de trabajar por su cuenta. El Nueve de Copas aclara qué le seduce del resultado, pero deja abierta la pregunta de si el negocio puede sostenerlo.'
    case 'job': case 'work': return 'Puede que ya esté saboreando el alivio de un cambio laboral. El Nueve de Copas da forma a ese deseo y El Loco invertido señala qué podría pasar por alto en las condiciones del trabajo por querer llegar cuanto antes.'
    case 'money': return 'El Nueve de Copas pone el disfrute por delante de sus ojos. El Loco invertido advierte que al imaginar el momento de estrenar o de cobrar puede perder de vista lo que le tocará pagar después.'
    default: return 'El Loco invertido está a punto de saltar y usted ya puede imaginar el brindis del Nueve de Copas. Ahí está la trampa de esta pareja. Cuanto más fácil es imaginar lo feliz que le haría ese final, más seguro puede parecerle el salto.'
  }
}
