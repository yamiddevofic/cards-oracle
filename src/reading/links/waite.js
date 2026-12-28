// A. E. Waite, The Pictorial Key to the Tarot, part III, §§ 2–4.
// Original Spanish précis, one selected sense per face. Some of Waite's
// alternatives are incompatible. Do not silently replace these with modern
// reversals or turn a historical omen into a claim about a person's life.
export const waiteBook = 'https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html'

const trumps = [
  ['Destreza y voluntad. El recurso decisivo es saber emplear lo que ya se tiene.', 'Inquietud y descrédito. La habilidad que se exhibe puede despertar recelos.'],
  ['Saber reservado. Algo permanece en silencio aunque ya se intuya su importancia.', 'El fervor de una convicción puede encubrir un conocimiento superficial.'],
  ['Fecundidad e iniciativa. Algo empieza a dar fruto aunque su forma siga abierta.', 'Un asunto enredado se aclara. Waite también recoge la vacilación ante lo que sale a la luz.'],
  ['Autoridad protectora. La estabilidad nace de dar forma y respaldo a una decisión.', 'La autoridad puede ceder por compasión o entorpecer por falta de madurez.'],
  ['Una alianza formal puede ofrecer guía y también exigir obediencia.', 'Concordia en el grupo, con el riesgo de ceder demasiado por mantenerla.'],
  ['Atracción y unión después de una prueba. El afecto pesa en la elección.', 'Un proyecto de unión tropieza con desacuerdos o con una decisión poco meditada.'],
  ['Victoria disputada. La confianza que permite avanzar puede volverse presunción.', 'El rumbo se pierde en una disputa y la victoria queda en entredicho.'],
  ['Coraje y generosidad al ejercer el poder. Hay mérito en saber contener la fuerza.', 'La autoridad oscila entre la imposición y la falta de firmeza, con riesgo de discordia.'],
  ['Prudencia y reserva. La discreción también puede ocultar parte de lo que se sabe.', 'El miedo se disfraza de cautela y lleva a esconderse más de la cuenta.'],
  ['Un giro favorable de las circunstancias abre la posibilidad de ascenso.', 'El movimiento se intensifica. La abundancia puede rebasar la medida de lo útil.'],
  ['Equidad y rectitud. El mérito y la responsabilidad pesan en el fallo.', 'El juicio se vuelve parcial cuando se aplica una norma con excesiva severidad.'],
  ['Discernimiento adquirido a través de una prueba o una renuncia voluntaria.', 'El interés propio entra en relación con la presión o los intereses del grupo.'],
  ['Fin de una forma de vida o de una empresa. Se rompe una continuidad.', 'Inercia. Una situación permanece inmóvil incluso después de agotar sus posibilidades.'],
  ['Buena administración. La moderación permite acomodar necesidades distintas.', 'Intereses en competencia impiden que las partes se mezclen bien.'],
  ['Una fuerza vehemente exige un esfuerzo extraordinario y estrecha el margen de elección.', 'La debilidad o la ceguera ante un hábito acentúan su dominio.'],
  ['Un contratiempo imprevisto derriba la seguridad de una estructura que parecía firme.', 'La sacudida puede ser menor y, aun así, dejar una sensación persistente de encierro.'],
  ['Waite conserva dos lecturas opuestas, la experiencia de pérdida y la esperanza de un horizonte mejor.', 'El orgullo puede ocultar la sensación de no poder cambiar las cosas.'],
  ['Peligro de error. Con poca luz, un temor puede confundirse con una señal confiable.', 'La confusión pierde fuerza, aunque persisten silencios y cambios de ánimo.'],
  ['Bienestar tangible y alegría compartida, especialmente en una unión.', 'La alegría se mantiene, aunque con menos intensidad o alcance.'],
  ['Renovación. El resultado de una revisión permite ocupar una posición diferente.', 'Una deliberación puede prolongarse por falta de ánimo o concluir en un fallo.'],
  ['Recompensa y éxito. También se asocia al viaje o al cambio de residencia.', 'Permanencia que deriva en estancamiento. El movimiento queda suspendido.'],
  ['Exceso y falta de medida. El arrojo del viajero puede convertirse en insensatez.', 'Descuido o distracción. La atención se aleja de un riesgo que ya está a la vista.'],
]

const coins = [
  ['Prosperidad material que permite disfrutar de una satisfacción concreta.', 'La riqueza puede estar presente y, aun así, resultar poco provechosa para quien la posee.'],
  ['Movimiento entre la diversión y el apuro. También puede mediar una noticia escrita.', 'Alegría fingida. La apariencia de soltura puede esconder el esfuerzo que cuesta sostenerla.'],
  ['Oficio reconocido. Una tarea hecha con destreza da reputación a quien la realiza.', 'El trabajo pierde calidad cuando se atiende a pequeñeces y se descuida el oficio.'],
  ['Seguridad de las posesiones y apego a lo recibido, incluso por herencia.', 'Una demora o una oposición deja en suspenso aquello que se creía asegurado.'],
  ['Necesidad material. La escasez puede poner a prueba los apoyos más próximos.', 'Desorden en los recursos y discordia sobre cómo afrontar la escasez.'],
  ['El regalo o la gratificación hacen visible quién dispone de medios para dar.', 'El deseo de tener lo ajeno puede distorsionar la percepción de lo recibido.'],
  ['Negocio, dinero e intercambio. Puede haber discusión sobre el valor de lo producido.', 'Inquietud por una cantidad que se piensa prestar o poner en manos de otra persona.'],
  ['Trabajo por encargo y destreza que aún se está formando mediante la práctica.', 'La ambición o el provecho excesivo pueden torcer el uso de una habilidad.'],
  ['La prudencia y el buen juicio permiten disfrutar con seguridad de lo conseguido.', 'Un proyecto pierde consistencia al fallar la confianza en un acuerdo.'],
  ['Patrimonio, linaje y casa familiar. Importa lo que se transmite entre generaciones.', 'El azar vuelve más incierta la conservación de lo recibido.'],
  ['Estudio aplicado, reflexión o noticias acerca de un asunto práctico.', 'Gasto sin medida o noticias que obligan a revisar cómo se usan los recursos.'],
  ['Servicio responsable. El valor de esta figura está en cumplir una tarea útil.', 'La calma pasa a ser inercia cuando se dejan obligaciones sin atender.'],
  ['Generosidad nacida de la seguridad y de disponer de medios propios.', 'La incertidumbre sobre lo que se posee alimenta la desconfianza.'],
  ['Inteligencia para los negocios y capacidad de convertir el cálculo en un resultado.', 'El afán de provecho puede comprometer la integridad de una decisión.'],
]

const cups = [
  ['La casa del afecto. Alimento, alegría y abundancia que se pueden ofrecer.', 'La inestabilidad altera la confianza en el lugar o vínculo que daba sustento.'],
  ['Afinidad correspondida que puede tomar forma de amistad, amor o alianza.', 'Pasión. El énfasis pasa de la afinidad mutua a la intensidad del deseo.'],
  ['Un asunto llega a buen término y el alivio se vuelve celebración compartida.', 'Conclusión rápida de un asunto. El disfrute puede pasar de la medida.'],
  ['Hastío por saturación. Una nueva oferta pierde atractivo cuando nada parece satisfacer.', 'Una novedad, un aprendizaje o un encuentro despiertan de nuevo el interés.'],
  ['Pérdida parcial. Lo que se recibe queda por debajo de lo esperado, pero algo se conserva.', 'Noticias, reencuentros o alianzas que vuelven a poner un vínculo en juego.'],
  ['La dicha se alimenta de recuerdos, especialmente de la infancia y de lo que ya pasó.', 'El acento se desplaza del recuerdo a lo que está por renovarse.'],
  ['Imágenes seductoras de la imaginación que aún carecen de sustancia duradera.', 'La voluntad toma el relevo de la fantasía y se concreta en un proyecto.'],
  ['Una empresa o un interés va perdiendo la importancia que se le había dado.', 'Alegría intensa y festejo. Waite recoge aquí un giro hacia el disfrute.'],
  ['Satisfacción, concordia y bienestar palpable. El placer de saborear un resultado favorable.', 'Waite recoge la franqueza, la lealtad y la libertad, junto a otra lectura que advierte de errores.'],
  ['Plenitud del afecto. El descanso emocional alcanza al hogar y a las amistades.', 'Una tranquilidad aparente puede ocultar un enfado que aún no se ha dicho.'],
  ['Un mensaje o una imagen que surge de la reflexión y empieza a cobrar forma.', 'La inclinación por algo puede convertirse en apego o en seducción engañosa.'],
  ['Acercamiento de un mensajero. Una propuesta o invitación cobra importancia.', 'Una oferta atractiva exige discernir entre simpatía y artificio.'],
  ['Inteligencia afectuosa. La capacidad de imaginar se traduce en cuidado y ayuda.', 'Las lecturas oscilan entre la bondad y la duda sobre en quién depositar la confianza.'],
  ['Responsabilidad y equidad al poner la inteligencia creadora al servicio de otros.', 'Una posición de confianza puede prestarse al doble discurso o al trato desigual.'],
]

const swords = [
  ['Triunfo por la fuerza de una decisión que puede llegar al exceso.', 'La misma intensidad que permite vencer puede dejar consecuencias difíciles de reparar.'],
  ['Tregua entre fuerzas armadas. El equilibrio existe, aunque la tensión continúa.', 'La concordia se debilita si las palabras y los actos van en direcciones distintas.'],
  ['Ruptura, ausencia o separación que dispersa lo que estaba unido.', 'La confusión que queda tras una separación hace difícil ordenar lo ocurrido.'],
  ['Retiro y vigilancia. Apartarse de la actividad permite conservar fuerzas.', 'Prudencia al administrar y prevenir. La cautela puede llegar a ser mezquindad.'],
  ['Una victoria deja tras de sí pérdida de estima, de posición o de confianza.', 'El costo del enfrentamiento persiste. Hay algo perdido que requiere duelo.'],
  ['Un traslado, un intermediario o una salida práctica permiten cruzar una dificultad.', 'Algo reservado se declara en público. Puede tratarse de una confesión o propuesta.'],
  ['Un plan ingenioso se pone a prueba y conserva la posibilidad de fallar.', 'Consejos y advertencias circulan junto a comentarios cuya fiabilidad es dudosa.'],
  ['Una crisis o una censura restringen el poder de actuar, en principio de forma temporal.', 'Un imprevisto o una oposición aumentan la inquietud y complican la salida.'],
  ['Desaliento ante una demora o un fracaso temido. La decepción ocupa el pensamiento.', 'Sospecha y duda. El temor puede sentirse como una forma de encierro.'],
  ['Aflicción al alcanzar un límite doloroso. Waite advierte contra leer la imagen literalmente.', 'Una ventaja o una recuperación de poder que puede durar poco.'],
  ['Vigilancia y examen minucioso. Importa quién observa y qué intenta averiguar.', 'Algo imprevisto deja al descubierto una falta de preparación.'],
  ['Valor y pericia para defender una posición, con la posibilidad de un enfrentamiento.', 'La acción se vuelve imprudente cuando la audacia excede la capacidad.'],
  ['La experiencia de la ausencia o de una separación marca el juicio de esta figura.', 'Una opinión rígida puede ocultar prejuicio o una intención poco clara.'],
  ['Autoridad para juzgar, ordenar y hacer cumplir una decisión.', 'El poder de juzgar se vuelve dañino si se usa con crueldad.'],
]

const wands = [
  ['El principio creador de una empresa. Una iniciativa encuentra su origen y su impulso.', 'Un comienzo pierde vigor o queda empañada la alegría que prometía.'],
  ['La amplitud de lo conseguido puede convivir con una insatisfacción íntima.', 'Una sorpresa despierta entusiasmo y también temor ante lo desconocido.'],
  ['Una empresa en marcha encuentra en el intercambio y la cooperación una vía para crecer.', 'La adversidad empieza a ceder. Se abre una pausa en un esfuerzo prolongado.'],
  ['Refugio, descanso y armonía en una obra que ya empieza a dar prosperidad.', 'Se conserva el tono favorable. Aumentan el bienestar y la belleza de lo construido.'],
  ['Competencia por una oportunidad. Hasta una rivalidad de juego puede exigir esfuerzo real.', 'La competencia se convierte en disputa, con desacuerdos sobre las reglas.'],
  ['Victoria reconocida o noticia que responde a una esperanza largamente sostenida.', 'La espera se prolonga y surge el temor de perder una ventaja o un apoyo.'],
  ['Valor para defender una posición ventajosa en el debate o la negociación.', 'La ansiedad y la indecisión ponen en riesgo una posición que podía defenderse.'],
  ['Un asunto cobra velocidad y se acerca a término. También se asocia a las flechas del amor.', 'Los celos o el conflicto interior pueden precipitar una discusión.'],
  ['Resistencia ante una oposición. La fortaleza también puede consistir en saber esperar.', 'Los obstáculos se acumulan y ponen a prueba la capacidad de resistir.'],
  ['Opresión por exceso de carga, incluso cuando esa carga procede del propio éxito.', 'Contratiempos, complicaciones o intrigas que dificultan llevar el asunto a término.'],
  ['Un mensajero leal trae una noticia singular, a veces relacionada con la familia.', 'Una noticia incómoda o cambiante despierta indecisión.'],
  ['Partida, desplazamiento o mudanza impulsada por un temperamento rápido.', 'Una interrupción o desacuerdo divide lo que avanzaba en una dirección.'],
  ['Una presencia cálida y emprendedora favorece el trato y los asuntos prácticos.', 'Puede indicar ayuda y buena administración. El entorno puede matizarlo con rivalidad.'],
  ['Iniciativa honrada y sentido de responsabilidad hacia las personas próximas.', 'Se conserva la buena intención, expresada con mayor austeridad y exigencia.'],
]

const readings = [...trumps, ...coins, ...cups, ...swords, ...wands]
const ranks = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Tenga', 'Page', 'Knight', 'Queen', 'King']
const suits = ['Pentacles', 'Cups', 'Swords', 'Wands']

export function waiteMeaning({ number, inverted }) {
  const minor = number - 23
  // The main entry has no separate reversed Two of Cups. See § 4.
  const extra = number === 38 && inverted
  const section = extra ? '4' : minor < 0 ? '3' : '2'
  const anchor = extra ? 'Two.--Favourable in things of pleasure' : minor < 0 ? 'The Greater Arcana And Their Divinatory Meanings'
    : suits[Math.floor(minor / 14)] + ': ' + ranks[minor % 14]
  return {
    author: 'A. E. Waite', location: 'Parte III, § ' + section,
    href: waiteBook + '#:~:text=' + encodeURIComponent(anchor),
    note: readings[number - 1][inverted ? 1 : 0],
  }
}
