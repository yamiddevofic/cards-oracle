// Index in catalogue order, upright then reversed. Each face supplies a
// motivation and a particular way of modifying the NEXT card's motivation.
// * is an infinitive phrase, never an assertion about the reader's life.
// The short tags select an application to the question, not a new meaning.
export const tarot = [
  // I · El Mago
  ['poner a prueba una habilidad tuya', 'El Mago deja una forma de comprobar si puedes *. Haz una versión pequeña con lo que tienes a mano.', 'act'],
  ['saber si una promesa se sostiene', 'La promesa de * pierde fuerza si nadie puede mostrarte cómo se haría en la práctica.', 'verify'],
  // II · La Sacerdotisa
  ['entender lo que intuyes y aún no sabes explicar', 'Tal vez ya intuyes qué te falta para *, pero todavía no encuentras las palabras para pedirlo.', 'listen'],
  ['decir algo que llevas tiempo callando', 'Quedarte con una duda por miedo a formularla puede dificultar justo lo que buscas, que es *.', 'speak'],
  // III · La Emperatriz
  ['darle tiempo y cuidado a algo que empieza', 'Lo que puede ayudarte a * se parece más a un cultivo que a un esfuerzo de una sola vez. Importa lo que puedas sostener cada día.', 'care'],
  ['recibir el cuidado que también das', 'Si para * tienes que estar siempre disponible, el precio puede ser quedarte sin tiempo para ti.', 'limit'],
  // IV · El Emperador
  ['saber con qué límites y apoyos cuentas', 'Para * hay una decisión que conviene tomar de antemano. ¿Qué te corresponde decidir y qué necesita el acuerdo de alguien más?', 'limit'],
  ['recuperar margen de decisión', 'El afán de controlar cada detalle para * puede acabar quitándote la libertad de cambiar de plan.', 'limit'],
  // V · El Hierofante
  ['encontrar orientación en una experiencia compartida', 'Si quieres *, busca a alguien que ya haya pasado por ahí y pregúntale por el error que más le enseñó.', 'learn'],
  ['apartarte de una costumbre que ya no te sirve', 'Quizá la regla que aprendiste para hacer las cosas «bien» sea precisamente lo que hoy te impide *.', 'free'],
  // VI · Los Amantes
  ['elegir sin traicionar algo que valoras', 'El deseo de * pesa en tu elección. También cuenta qué compromiso estarías aceptando al decir que sí.', 'bond'],
  ['resolver dos lealtades que chocan', 'Si has de faltar a una promesa para *, hay dos compromisos que necesitan renegociarse.', 'speak'],
  // VII · El Carro
  ['reunir fuerzas dispersas en una sola dirección', 'Decidir que quieres * aclara también qué iniciativas pueden esperar sin que pierdas el rumbo.', 'act'],
  ['recobrar el rumbo cuando todo tira de ti', 'Intentar tres caminos a la vez para * puede agotarte antes de saber cuál funciona.', 'pace'],
  // VIII · Fuerza
  ['mantenerte firme sin herir', 'La fuerza para * se nota en un momento preciso, cuando podrías imponerte y consigues sostener tu postura sin levantar la voz.', 'care'],
  ['volver a confiar en tu capacidad', 'Si te asusta no poder *, recuerda qué hiciste la última vez que actuaste a pesar de sentir ese mismo miedo.', 'trust'],
  // IX · El Ermitaño
  ['escuchar tu criterio lejos del ruido', 'Antes de pedir otra opinión sobre cómo *, prueba a escribir qué elegirías si nadie fuera a juzgarte.', 'listen'],
  ['salir de un aislamiento que ya pesa', 'Guardar silencio quizá te protegió al principio. Ahora puede privarte de la ayuda que necesitas para *.', 'speak'],
  // X · La Rueda de la Fortuna
  ['adaptarte a un cambio inesperado', 'Un cambio de circunstancias puede abrir otra vía para *. Lo que antes dependía de esperar quizá ya depende de una decisión tuya.', 'move'],
  ['dejar de repetir una historia conocida', 'Si vuelves a tropezar en el mismo punto al intentar *, fíjate en la decisión que tomas justo antes de que se repita.', 'verify'],
  // XI · Justicia
  ['llegar a un acuerdo que puedas defender', 'El deseo de * pone a prueba tu criterio. ¿Aceptarías las mismas condiciones si ocuparas el otro lugar?', 'verify'],
  ['corregir una decisión tomada a medias', 'Cuando tienes muchas ganas de *, es fácil pedirle menos pruebas a la versión que te favorece.', 'verify'],
  // XII · El Colgado
  ['ver el asunto desde el otro lado', 'Hacer una pausa puede mostrarte una vía para * que no se ve mientras insistes en la solución de siempre.', 'listen'],
  ['poner fin a una espera que se prolonga', 'Esperar a tener certeza absoluta antes de * también es una decisión y tiene un coste.', 'pace'],
  // XIII · Muerte
  ['cerrar una etapa que ya cumplió su función', 'Para * tal vez necesites despedirte de una manera de hacer las cosas que en su día sí te sirvió.', 'free'],
  ['conservar algo valioso mientras cambia el resto', 'Puedes querer * y a la vez echar de menos lo que ese cambio dejaría atrás. La nostalgia por sí sola no resuelve la elección.', 'free'],
  // XIV · Templanza
  ['conciliar dos necesidades sin agotarte', 'Prueba a variar la proporción, el tiempo o la frecuencia. Para * quizá baste un ajuste donde pensabas que tocaba elegir un extremo.', 'pace'],
  ['recuperar un ritmo que puedas sostener', 'El apuro por * puede llevarte de un extremo al otro antes de que un solo cambio tenga tiempo de surtir efecto.', 'pace'],
  // XV · El Diablo
  ['satisfacer un deseo que se ha vuelto exigente', 'Si la única manera de * parece ser aceptar algo que te ata, revisa quién puso esa condición y si aún tiene poder sobre ti.', 'limit'],
  ['recuperar la libertad de decir que no', 'Quizá ahora puedas * sin pagar el precio que antes dabas por inevitable.', 'free'],
  // XVI · La Torre
  ['reorientarte después de perder una certeza', 'Si se cae el plan con el que contabas para *, distingue la parte del deseo que sigue en pie de la forma que habías imaginado darle.', 'move'],
  ['recomponer lo que quedó tras un contratiempo', 'Seguir repasando el momento en que algo se rompió puede quitarte la energía que hoy necesitas para *.', 'free'],
  // XVII · La Estrella
  ['recobrar la ilusión después de una etapa difícil', 'La confianza para * puede volver al descubrir que algo pequeño vuelve a ilusionarte, incluso antes de tener garantías.', 'trust'],
  ['reconocer tus avances cuando cuesta verlos', 'Si solo cuentas como progreso el momento de conseguir tu objetivo, quizá pases por alto lo que ya te acerca a *.', 'trust'],
  // XVIII · La Luna
  ['distinguir una intuición de un temor', 'Las ganas de * pueden llenar los silencios con la respuesta que más deseas o la que más temes. Ambas merecen comprobarse.', 'verify'],
  ['salir de una sospecha sin alimentar otra', 'Al separar lo que viste de lo que imaginaste, quizá descubras que sí hay margen para *.', 'verify'],
  // XIX · El Sol
  ['disfrutar abiertamente de un logro', 'Tal vez has sido tan prudente que aún no has dicho en voz alta cuánto te ilusiona *. Mostrar ese entusiasmo también da información a los demás.', 'enjoy'],
  ['volver a disfrutar mientras llega un resultado', 'Si dejas toda la alegría para el día en que logres *, la espera puede hacerte perder de vista un avance que ya merece celebrarse.', 'enjoy'],
  // XX · Juicio
  ['responder de otra manera a una situación conocida', 'Volver a una decisión pasada tiene sentido si ahora puedes usar lo aprendido para *, incluso si entonces elegiste otra cosa.', 'verify'],
  ['resolver una decisión pendiente sin seguir castigándote', 'Reprocharte lo que debiste hacer entonces puede convertirse en otra manera de aplazar la decisión de *.', 'act'],
  // XXI · El Mundo
  ['cerrar un ciclo y quedarte con lo aprendido', 'Quizá ya tienes lo que necesitabas aprender para *. La dificultad puede estar en reconocer que una etapa terminó.', 'enjoy'],
  ['terminar un asunto que quedó abierto', 'Un cabo suelto puede ocupar más espacio del que merece y dejarte con la sensación de que aún no puedes *.', 'act'],
  // 0 · El Loco
  ['empezar sin conocer de antemano todo el camino', 'Para * puedes permitirte un ensayo sin prometerte que será definitivo. Poder volver atrás cambia el riesgo del primer paso.', 'move'],
  ['salir de la incertidumbre de un solo salto', 'Las ganas de * pueden hacerte saltar antes de mirar dónde vas a caer. El punto ciego está en lo que das por resuelto sin comprobarlo.', 'verify'],

  // Oros · As a Diez
  ['convertir una oportunidad en algo tangible', 'Para * puede bastar con poner a trabajar un recurso que ya está disponible, aunque sea pequeño.', 'act'],
  ['evitar un gasto que luego no puedas sostener', 'Una oportunidad de * puede parecer barata si solo cuentas lo que cuesta empezar y dejas fuera lo que costará mantenerla.', 'verify'],
  ['hacer sitio a dos compromisos a la vez', 'Si quieres *, mira tu semana más difícil. Es ahí donde sabrás qué otra prioridad tendría que ceder un poco.', 'pace'],
  ['recuperar el control de tu tiempo', 'Añadir otro compromiso para * puede empeorar justo el desorden que intentas resolver.', 'limit'],
  ['hacer mejor un trabajo entre varias personas', 'Alguien que conozca una parte del problema que tú no dominas puede ahorrarte varios intentos al buscar cómo *.', 'bond'],
  ['acordar quién se ocupa de cada parte', 'Dos personas pueden estar de acuerdo en * y, aun así, imaginar resultados muy distintos. Hace falta comparar ejemplos.', 'speak'],
  ['proteger lo que tanto te costó conseguir', 'Reservar algo te da seguridad, pero guardarlo todo puede dejarte sin los medios para *.', 'limit'],
  ['soltar algo que guardas por miedo a perderlo', 'El coste de aferrarte a lo conocido se ve mejor si calculas cuántas ocasiones de * estás dejando pasar.', 'free'],
  ['conseguir apoyo en un momento de escasez', 'El temor de quedar en deuda al pedir ayuda puede hacer que intentes * con menos recursos de los que podrías tener.', 'care'],
  ['consolidar una ayuda que empieza a funcionar', 'La ayuda que te permitió salir del apuro puede ser el primer peldaño para *, si aclaras cuánto tiempo estará disponible.', 'trust'],
  ['dar y recibir en una proporción justa', 'Cuando alguien ofrece ayuda para *, la letra pequeña del intercambio importa tanto como la cantidad ofrecida.', 'bond'],
  ['dejar de dar más de lo que recibes', 'Si para * una parte pone siempre el tiempo y la otra decide siempre las condiciones, el intercambio merece revisarse.', 'limit'],
  ['saber si está dando fruto lo que has invertido', 'El tiempo que llevas intentando * puede hacer que cueste cambiar de método aun cuando los resultados ya te piden un ajuste.', 'pace'],
  ['dejar de gastar esfuerzo en algo que no avanza', 'La frustración de no ver frutos puede hacerte abandonar demasiado pronto o invertir todavía más con tal de *. Pon una fecha a la evaluación.', 'verify'],
  ['dominar una destreza con la práctica', 'Para * elige la parte que peor sale y repítela cambiando un solo detalle. Así podrás saber qué la mejora.', 'learn'],
  ['recuperar el interés por algo que dejaste a medias', 'Quizá el obstáculo para * sea la monotonía de practicar a solas. Una corrección a tiempo puede cambiar el ejercicio entero.', 'learn'],
  ['disfrutar de tu independencia', 'La autonomía que has ganado te permite * a tu manera, incluso si eso significa renunciar a una aprobación externa.', 'enjoy'],
  ['volver a sostenerte con tus propios recursos', 'Si para * descuidas lo que te da independencia, el beneficio inmediato puede salirte caro más adelante.', 'limit'],
  ['construir una seguridad que puedas compartir', 'Al pensar en * cuenta también qué hábito o recurso quedaría para quienes vienen después de ti.', 'care'],
  ['resolver diferencias sobre lo que se comparte', 'El deseo de * puede poner al descubierto un acuerdo familiar que nadie se tomó el trabajo de hacer explícito.', 'speak'],
  // Oros · Figuras
  ['aprender algo que puedas usar en la práctica', 'El primer intento de * vale por lo que te enseña. Elige uno que te permita ver el resultado en poco tiempo.', 'learn'],
  ['prepararte mejor antes de comprometer recursos', 'Entusiasmarte con la posibilidad de * puede llevarte a pagar por adelantado por algo que aún no sabes si usarás.', 'verify'],
  ['cumplir con lo prometido aun en los días difíciles', 'El Caballero de Oros mide el deseo de * en días corrientes. Lo decisivo es qué podrías seguir haciendo cuando pase el entusiasmo.', 'pace'],
  ['salir de una rutina que perdió su sentido', 'Si llevas tiempo haciendo lo mismo para *, pregúntate qué parte repites por costumbre aunque haya dejado de ayudar.', 'move'],
  ['expresar afecto con una ayuda concreta', 'Un gesto tan cotidiano como cubrir una tarea puede darle a alguien el tiempo que le falta para *.', 'care'],
  ['atender lo tuyo sin desentenderte de los demás', 'Para * quizá tengas que reservarte el mismo tiempo que tan fácilmente encuentras para resolver asuntos ajenos.', 'care'],
  ['administrar con criterio lo que depende de ti', 'La prueba de tu plan para * está en si podrías mantenerlo durante una temporada menos favorable.', 'verify'],
  ['poner un límite a lo que estás dispuesto a pagar', 'La prisa por obtener una ventaja para * puede ocultar quién acabará asumiendo el coste.', 'limit'],

  // Copas · As a Diez
  ['darle voz a un sentimiento que empieza', 'Una forma de * puede ser admitir que algo te ilusiona, incluso sin saber todavía qué harás con ese sentimiento.', 'speak'],
  ['entender por qué te cuesta mostrar lo que sientes', 'Si para * necesitas ocultar lo que sientes, los demás solo pueden responder a la parte que les dejas ver.', 'listen'],
  ['construir un vínculo en el que haya reciprocidad', 'El deseo de * adquiere otra dimensión si alguien quiere dar ese paso contigo. Una señal de reciprocidad sería que también tomara la iniciativa.', 'bond'],
  ['aclarar lo que cada parte entiende por compromiso', 'Puede que ambos hablen de * y estén ofreciendo cosas muy distintas a cambio.', 'bond'],
  ['compartir una buena noticia con tu gente', 'La posibilidad de * puede depender de recuperar una complicidad que suele aparecer cuando se reúnen sin una tarea de por medio.', 'enjoy'],
  ['encontrar tu lugar cuando cambia un grupo', 'Para * tal vez sea hora de hablar de lo que sigue una vez que se acabe la celebración.', 'move'],
  ['recuperar las ganas de aceptar una propuesta', 'El cansancio de oír las mismas ofertas puede hacerte pasar por alto una manera diferente de *.', 'listen'],
  ['dar otra oportunidad a una idea descartada', 'Algo que antes no te decía gran cosa puede tener ahora justo el ingrediente que faltaba para *.', 'move'],
  ['dar espacio a una decepción sin perder lo que queda', 'Mirar solo lo que salió mal puede ocultarte dos cosas que aún conservas y que podrían servirte para *.', 'care'],
  ['recuperar un apoyo después de una decepción', 'Volver a hablar con alguien que estuvo cerca en un momento difícil puede ayudarte a *, sin tener que recuperar la relación tal como era.', 'bond'],
  ['recuperar algo bueno de otra época', 'Es posible que tus ganas de * tengan mucho que ver con cómo te sentías entonces. Quizá quieras recuperar esa sensación más que repetir la historia.', 'listen'],
  ['darle un futuro distinto a un vínculo antiguo', 'Para * puede hacerte falta conocer de nuevo a alguien a quien creías conocer de memoria.', 'move'],
  ['elegir entre varias posibilidades que ilusionan', 'De todas las formas de * que imaginas, hay una prueba reveladora. ¿Cuál seguirías eligiendo si tuvieras que hacer también la parte aburrida?', 'verify'],
  ['comprometerte con una opción real', 'Descartar una fantasía deja más tiempo y energía para *. La renuncia puede doler incluso cuando la elección te conviene.', 'act'],
  ['dejar atrás algo que ya no te llena', 'Quizá para * tengas que alejarte de algo que sigue siendo valioso, pero que ya no responde a lo que necesitas.', 'free'],
  ['sentir seguridad antes de despedirte de algo conocido', 'Las ganas de * pueden convivir con el temor de perder un lugar conocido. Mira qué te sigue ofreciendo ese lugar hoy.', 'trust'],
  ['disfrutar de algo que llevas tiempo deseando', 'Si al fin pudieras *, ¿qué parte del logro disfrutarías incluso si no se lo contaras a nadie?', 'enjoy'],
  ['averiguar qué te falta después de conseguir lo que querías', 'Tal vez el alivio que esperas al * dure menos que el esfuerzo de conseguirlo. Importa qué necesidad quedaría sin cubrir.', 'listen'],
  ['sentirte en casa con la gente que quieres', 'En tu idea de * también pesa la imagen de con quién querrías compartir ese momento al volver a casa.', 'care'],
  ['acercar la convivencia real al hogar que imaginas', 'Si para * todos tienen que fingir que están de acuerdo, la apariencia de armonía puede costar más que el desacuerdo.', 'speak'],
  // Copas · Figuras
  ['explorar un sentimiento que te tomó por sorpresa', 'Una frase dicha casi de pasada puede revelarte cuánto deseas *. Antes de descartarla como una ocurrencia, escucha qué te movió.', 'listen'],
  ['asimilar una respuesta que no esperabas', 'Una respuesta que duele puede llevarte a renunciar demasiado pronto a *. Distingue el mensaje que recibiste de lo que dedujiste de él.', 'verify'],
  ['acercarte a alguien con una propuesta sincera', 'La idea de * puede tomar forma de invitación. Observa si dejas espacio para que la otra persona proponga algo distinto.', 'bond'],
  ['distinguir una promesa de una intención pasajera', 'La belleza de una propuesta para * puede distraerte de un dato más fiable, lo que ocurre después de hacerla.', 'verify'],
  ['entender lo que sientes antes de responder', 'Si escuchas por un momento tu primera reacción al imaginar que puedes *, quizá aparezca una necesidad que te cuesta pedir.', 'listen'],
  ['separar tu malestar del que percibes en los demás', 'Antes de intentar * por aliviar el malestar de alguien más, reconoce qué parte de ese malestar has hecho tuya.', 'limit'],
  ['acompañar una emoción intensa sin perder la calma', 'Para * puede servirte aplazar una respuesta hasta poder escuchar algo que te incomoda sin sentir que debes resolverlo en el acto.', 'care'],
  ['tomar una decisión sin dejar que la culpa mande', 'Si solo estás considerando * para evitar el enfado o la decepción de alguien, tu respuesta podría cambiar al desaparecer esa presión.', 'limit'],

  // Espadas · As a Diez
  ['decidir con un criterio claro', 'Una sola pregunta puede despejar el camino para *. ¿Qué tendría que ser verdad para que cambiaras de opinión?', 'verify'],
  ['corregir una conclusión apresurada', 'Al intentar * puedes estar tratando una interpretación como si fuera un hecho. Vuelve a las palabras exactas que escuchaste.', 'verify'],
  ['ganar tiempo para elegir entre dos salidas', 'Mantener dos opciones abiertas te protege de equivocarte por ahora, pero también aplaza la posibilidad de *.', 'pace'],
  ['destrabar una decisión que ya pesa', 'Si pedir más información ya no cambia lo que harías para *, quizá estés aplazando la pérdida que supone elegir.', 'act'],
  ['aceptar una verdad que duele', 'El dolor que supondría admitir lo ocurrido puede estar condicionando tu manera de *. Pon en palabras lo que dolió sin intentar explicarlo todavía.', 'speak'],
  ['reparar una herida que ya reconoces', 'Para * podría ayudarte un gesto de reparación muy concreto, reconocer el daño sin añadir una justificación al final de la frase.', 'care'],
  ['recuperar claridad después de una pausa', 'La necesidad de * puede sentirse urgente cuando llevas demasiado tiempo sin parar. Mira qué parte sigue siendo urgente después de descansar.', 'pace'],
  ['salir de un cansancio que no cede al parar', 'Si dedicas cada pausa a pensar cómo *, hasta el descanso se vuelve otra tarea.', 'pace'],
  ['hacer valer tu posición en un desacuerdo', 'Podrías tener razón y aun así perder la cooperación que necesitas para *. Piensa en cómo quedaría el vínculo después de ganar la discusión.', 'limit'],
  ['poner fin a una disputa sin dejar otra herida', 'Un primer acuerdo sobre lo que dejarán de discutir puede abrir más espacio para * que otra explicación de quién tuvo la culpa.', 'bond'],
  ['pasar a una etapa más tranquila', 'Tomar distancia puede ayudarte a *. La pista está en qué preocupación sigue contigo aun después de cambiar de escenario.', 'move'],
  ['dejar de revivir una conversación pasada', 'Seguir preparando la respuesta perfecta para una discusión pasada puede quitarte la ocasión de * en el presente.', 'free'],
  ['guardar una parte de tus planes en privado', 'Si eliges un rodeo para *, cuida la diferencia entre reservar algo tuyo y omitir un dato que otra persona necesita para decidir.', 'speak'],
  ['saber qué versión merece tu confianza', 'Un comentario de terceros podría cambiar tu manera de *. Antes de actuar, averigua quién presenció realmente lo que se cuenta.', 'verify'],
  ['recuperar opciones donde parecía no haberlas', 'Quizá hayas descartado una forma de * por una prohibición que supones, aunque nadie te la haya formulado.', 'free'],
  ['cambiar una condición que te deja sin margen', 'Para * primero conviene distinguir un obstáculo que depende de ti de otro que solo se mueve si lo negocias.', 'limit'],
  ['dejar de dar vueltas a una preocupación', 'El miedo a no conseguir * puede estar cobrándote por adelantado el dolor de algo que aún no ha ocurrido.', 'listen'],
  ['dejar de convertir un error en un juicio sobre ti', 'Si una amistad te dijera que le cuesta *, quizá le ofrecerías una salida que no te estás concediendo a ti.', 'care'],
  ['poner fin a un esfuerzo que ya no te lleva a ninguna parte', 'Que se haya agotado una manera de * no significa que se hayan agotado todas. La que ya llegó al límite no necesita otra prueba.', 'free'],
  ['recuperar estabilidad después de un final difícil', 'El primer alivio después de una etapa dura puede darte ocasión de *. Conserva margen por si necesitas ir más despacio.', 'trust'],
  // Espadas · Figuras
  ['comprobar una afirmación antes de tomar partido', 'La Sota de Espadas pone a prueba lo que has oído sobre cómo *. Una buena pregunta aquí admite una respuesta que te sorprenda.', 'verify'],
  ['evitar que una versión sin confirmar te lleve a actuar', 'Si un rumor te empuja a *, averigua qué parte se añadió al pasar de una persona a otra.', 'verify'],
  ['defender una idea antes de que pierda su oportunidad', 'Actuar rápido para * puede darle ventaja a tu propuesta, siempre que hayas escuchado la objeción de quien tendría que ponerla en práctica.', 'act'],
  ['defenderte sin responder con otro ataque', 'La urgencia de * se puede colar en el tono de un mensaje y convertir una petición en una acusación.', 'speak'],
  ['escuchar sin renunciar a tu criterio', 'Para * conviene dejar una condición explícita y otra abierta a negociación. Esa diferencia permite escuchar sin ceder en lo esencial.', 'limit'],
  ['revisar un juicio que hiciste demasiado pronto', 'La seguridad con la que defiendes tu manera de * puede estar cerrando la puerta a un dato incómodo.', 'listen'],
  ['explicar en qué se basa tu decisión', 'La forma en que decidas * tendrá más peso si puedes explicar qué criterio usarías incluso cuando el resultado no te favorezca.', 'verify'],
  ['hacerte oír cuando alguien impone su criterio', 'El argumento más brillante a favor de * pierde valor si nadie tiene permiso de cuestionarlo.', 'speak'],

  // Bastos · As a Diez
  ['darle salida al entusiasmo por una idea', 'El entusiasmo por * merece una primera prueba ahora que tienes energía. Mantenla lo bastante pequeña para poder cambiarla.', 'act'],
  ['volver a arrancar cuando falta inspiración', 'Esperar a que vuelvan las ganas para * puede dejarte en el punto de partida. A veces el interés aparece después de empezar.', 'act'],
  ['elegir un rumbo más allá de lo conocido', 'Antes de cruzar el umbral para *, imagina cómo sería un día corriente al otro lado, con sus obligaciones incluidas.', 'move'],
  ['explorar un cambio sin arriesgar todo de golpe', 'El miedo a equivocarte puede disfrazarse de planificación. Quizá ya sepas lo suficiente para probar una manera reversible de *.', 'trust'],
  ['saber si un plan que ya lanzaste va por buen camino', 'Si ya diste el primer paso para *, la siguiente pista puede venir de cómo alguien responde a lo que le ofreciste.', 'listen'],
  ['adaptar tus planes a una demora', 'Para * necesitas saber qué depende de una respuesta externa y qué puedes adelantar mientras llega.', 'pace'],
  ['celebrar una base que construiste con otros', 'Un logro compartido puede darte la confianza para *. Antes de pasar al siguiente reto, reconoce quién hizo posible llegar hasta aquí.', 'enjoy'],
  ['recuperar estabilidad en un acuerdo colectivo', 'Si el plan para * depende de un acuerdo anterior, comprueba qué parte de ese acuerdo sigue en pie para todos.', 'bond'],
  ['abrirte paso entre propuestas que compiten', 'Puede haber acuerdo en * y una pelea sobre quién decide cómo hacerlo. Separar esas dos discusiones permite avanzar.', 'speak'],
  ['convertir una rivalidad en colaboración', 'Incluso alguien que discrepa de tu método podría ayudarte a * si encuentran una tarea en la que ambos tengan algo que ganar.', 'bond'],
  ['ver reconocido el mérito de un esfuerzo', 'Si nadie fuera a felicitarte por * al final del camino, ¿seguirías eligiendo el mismo recorrido?', 'enjoy'],
  ['reconocer tu esfuerzo aunque pase inadvertido', 'La falta de reconocimiento puede hacerte dudar de tu capacidad de *. Busca una medida del avance que no dependa de los aplausos.', 'trust'],
  ['sostener tu postura bajo presión', 'Para * quizá tengas que defender una sola condición con firmeza y dejar que las demás se discutan.', 'limit'],
  ['dejar de defender tantos frentes a la vez', 'Cada discusión en la que entras consume algo de la energía que necesitas para *. Elige la que sí puede cambiar el resultado.', 'limit'],
  ['aprovechar un momento de avance rápido', 'Si se acelera la posibilidad de *, comprueba que todos entendieron lo mismo antes de que una decisión rápida se convierta en varias.', 'act'],
  ['despejar una demora que interrumpe tus planes', 'Cuando la prisa por * entra en los mensajes, una demora puede leerse como rechazo y acabar en una discusión innecesaria.', 'speak'],
  ['conservar fuerzas para el último tramo', 'Para * puedes apoyarte en lo aprendido durante un esfuerzo largo. Revisa qué precaución te sigue protegiendo y cuál solo te agota.', 'pace'],
  ['bajar la guardia sin quedar a merced de otros', 'Si todavía esperas tener que defenderte como antes, podrías pasar por alto una ayuda que facilitaría *.', 'trust'],
  ['terminar lo que prometiste aunque ya pese', 'Hacerte cargo de todo para * puede acabar dejándote sin tiempo para la única parte que de verdad necesita tu mano.', 'limit'],
  ['repartir una carga que ya no puedes sostener a solas', 'Para * necesitas un relevo concreto. Pedir ayuda sin aclarar quién asume cada tarea puede sumar otra obligación, la de supervisarlo todo.', 'bond'],
  // Bastos · Figuras
  ['explorar una posibilidad que acaba de entusiasmarte', 'La curiosidad por * puede llevarte más lejos si haces una prueba antes de convertir la idea en una obligación.', 'learn'],
  ['recuperar el impulso después del primer tropiezo', 'Si las ganas de * se apagaron al primer obstáculo, separa lo que te atraía de la idea del esfuerzo que exige aprender a hacerla.', 'learn'],
  ['pasar de hacer planes a ponerte en marcha', 'El impulso de * puede sacarte de la indecisión. Mira también qué dejarías a medias si partieras hoy mismo.', 'move'],
  ['medir el esfuerzo antes de lanzarte', 'La urgencia de * puede llevarte a prometer un ritmo que solo aguantarás los primeros días.', 'pace'],
  ['atreverte a mostrar una iniciativa propia', 'Mostrar lo que te ilusiona de * puede sumar a alguien que hasta ahora no sabía cómo participar.', 'trust'],
  ['volver a tu proyecto sin medirte por el éxito ajeno', 'Si el deseo de * apareció al ver lo que otra persona consiguió, mira si todavía lo querrías de no poder compararte con ella.', 'listen'],
  ['dar rumbo a una iniciativa compartida', 'Para * puedes proponer el destino y dejar que quienes te acompañen elijan cómo recorrer su parte del camino.', 'act'],
  ['lograr que se escuchen otras propuestas', 'La insistencia en una sola manera de * puede silenciar justo a quien tiene que advertirte de un obstáculo.', 'listen'],
]
