// Index in catalogue order, upright then reversed. Each face supplies a
// motivation and a particular way of modifying the NEXT card's motivation.
// * is an infinitive phrase, never an assertion about the reader's life.
// The short tags select an application to the question, not a new meaning.
export const tarot = [
  // I · El Mago
  ['poner a prueba una habilidad suya', 'El Mago deja una forma de comprobar si puede *. Haga una versión pequeña con lo que tiene a mano.', 'act'],
  ['saber si una promesa se sostiene', 'La promesa de * pierde fuerza si nadie puede mostrarle cómo se haría en la práctica.', 'verify'],
  // II · La Sacerdotisa
  ['entender lo que intuye y aún no sabe explicar', 'Tal vez ya intuye qué le falta para *, pero todavía no encuentra las palabras para pedirlo.', 'listen'],
  ['decir algo que lleva tiempo callando', 'Quedarse con una duda por miedo a formularla puede dificultar justo lo que busca, que es *.', 'speak'],
  // III · La Emperatriz
  ['darle tiempo y cuidado a algo que empieza', 'Lo que puede ayudarle a * se parece más a un cultivo que a un esfuerzo de una sola vez. Importa lo que pueda sostener cada día.', 'care'],
  ['recibir el cuidado que también da', 'Si para * tiene que estar siempre disponible, el precio puede ser quedarse sin tiempo para usted.', 'limit'],
  // IV · El Emperador
  ['saber con qué límites y apoyos cuenta', 'Para * hay una decisión que conviene tomar de antemano. ¿Qué le corresponde decidir y qué necesita el acuerdo de alguien más?', 'limit'],
  ['recuperar margen de decisión', 'El afán de controlar cada detalle para * puede acabar quitándole la libertad de cambiar de plan.', 'limit'],
  // V · El Hierofante
  ['encontrar orientación en una experiencia compartida', 'Si quiere *, busque a alguien que ya haya pasado por ahí y pregúntele por el error que más le enseñó.', 'learn'],
  ['apartarse de una costumbre que ya no le sirve', 'Quizá la regla que aprendió para hacer las cosas «bien» sea precisamente lo que hoy le impide *.', 'free'],
  // VI · Los Amantes
  ['elegir sin traicionar algo que valora', 'El deseo de * pesa en su elección. También cuenta qué compromiso estaría aceptando al decir que sí.', 'bond'],
  ['resolver dos lealtades que chocan', 'Si ha de faltar a una promesa para *, hay dos compromisos que necesitan renegociarse.', 'speak'],
  // VII · El Carro
  ['reunir fuerzas dispersas en una sola dirección', 'Decidir que quiere * aclara también qué iniciativas pueden esperar sin que pierda el rumbo.', 'act'],
  ['recobrar el rumbo cuando todo tira de usted', 'Intentar tres caminos a la vez para * puede agotarle antes de saber cuál funciona.', 'pace'],
  // VIII · Fuerza
  ['mantenerse firme sin herir', 'La fuerza para * se nota en un momento preciso, cuando podría imponerse y consigue sostener su postura sin levantar la voz.', 'care'],
  ['volver a confiar en su capacidad', 'Si le asusta no poder *, recuerde qué hizo la última vez que actuó a pesar de sentir ese mismo miedo.', 'trust'],
  // IX · El Ermitaño
  ['escuchar su criterio lejos del ruido', 'Antes de pedir otra opinión sobre cómo *, pruebe a escribir qué elegiría si nadie fuera a juzgarle.', 'listen'],
  ['salir de un aislamiento que ya pesa', 'Guardar silencio quizá le protegió al principio. Ahora puede privarle de la ayuda que necesita para *.', 'speak'],
  // X · La Rueda de la Fortuna
  ['adaptarse a un cambio inesperado', 'Un cambio de circunstancias puede abrir otra vía para *. Lo que antes dependía de esperar quizá ya depende de una decisión suya.', 'move'],
  ['dejar de repetir una historia conocida', 'Si vuelve a tropezar en el mismo punto al intentar *, fíjese en la decisión que toma justo antes de que se repita.', 'verify'],
  // XI · Justicia
  ['llegar a un acuerdo que pueda defender', 'El deseo de * pone a prueba su criterio. ¿Aceptaría las mismas condiciones si ocupara el otro lugar?', 'verify'],
  ['corregir una decisión tomada a medias', 'Cuando tiene muchas ganas de *, es fácil pedirle menos pruebas a la versión que le favorece.', 'verify'],
  // XII · El Colgado
  ['ver el asunto desde el otro lado', 'Hacer una pausa puede mostrarle una vía para * que no se ve mientras insiste en la solución de siempre.', 'listen'],
  ['poner fin a una espera que se prolonga', 'Esperar a tener certeza absoluta antes de * también es una decisión y tiene un costo.', 'pace'],
  // XIII · Muerte
  ['cerrar una etapa que ya cumplió su función', 'Para * tal vez necesite despedirse de una manera de hacer las cosas que en su día sí le sirvió.', 'free'],
  ['conservar algo valioso mientras cambia el resto', 'Puede querer * y a la vez echar de menos lo que ese cambio dejaría atrás. La nostalgia por sí sola no resuelve la elección.', 'free'],
  // XIV · Templanza
  ['conciliar dos necesidades sin agotarse', 'Pruebe a variar la proporción, el tiempo o la frecuencia. Para * quizá baste un ajuste donde pensaba que tocaba elegir un extremo.', 'pace'],
  ['recuperar un ritmo que pueda sostener', 'El apuro por * puede llevarle de un extremo al otro antes de que un solo cambio tenga tiempo de surtir efecto.', 'pace'],
  // XV · El Diablo
  ['satisfacer un deseo que se ha vuelto exigente', 'Si la única manera de * parece ser aceptar algo que le ata, revise quién puso esa condición y si aún tiene poder sobre usted.', 'limit'],
  ['recuperar la libertad de decir que no', 'Quizá ahora pueda * sin pagar el precio que antes daba por inevitable.', 'free'],
  // XVI · La Torre
  ['reorientarse después de perder una certeza', 'Si se cae el plan con el que contaba para *, distinga la parte del deseo que sigue en pie de la forma que había imaginado darle.', 'move'],
  ['recomponer lo que quedó tras un contratiempo', 'Seguir repasando el momento en que algo se rompió puede quitarle la energía que hoy necesita para *.', 'free'],
  // XVII · La Estrella
  ['recobrar la ilusión después de una etapa difícil', 'La confianza para * puede volver al descubrir que algo pequeño vuelve a ilusionarle, incluso antes de tener garantías.', 'trust'],
  ['reconocer sus avance cuando cuesta verlos', 'Si solo cuenta como progreso el momento de conseguir su objetivo, quizá pase por alto lo que ya le acerca a *.', 'trust'],
  // XVIII · La Luna
  ['distinguir una intuición de un temor', 'Las ganas de * pueden llenar los silencios con la respuesta que más desea o la que más teme. Ambas merecen comprobarse.', 'verify'],
  ['salir de una sospecha sin alimentar otra', 'Al separar lo que vio de lo que imaginó, quizá descubra que sí hay margen para *.', 'verify'],
  // XIX · El Sol
  ['disfrutar abiertamente de un logro', 'Tal vez ha sido tan prudente que aún no ha dicho en voz alta cuánto le ilusiona *. Mostrar ese entusiasmo también da información a los demás.', 'enjoy'],
  ['volver a disfrutar mientras llega un resultado', 'Si deja toda la alegría para el día en que logre *, la espera puede hacerle perder de vista un avance que ya merece celebrarse.', 'enjoy'],
  // XX · Juicio
  ['responder de otra manera a una situación conocida', 'Volver a una decisión pasada tiene sentido si ahora puede usar lo aprendido para *, incluso si entonces eligió otra cosa.', 'verify'],
  ['resolver una decisión pendiente sin seguir castigándose', 'Reprocharse lo que debió hacer entonces puede convertirse en otra manera de aplazar la decisión de *.', 'act'],
  // XXI · El Mundo
  ['cerrar un ciclo y quedarse con lo aprendido', 'Quizá ya tiene lo que necesitaba aprender para *. La dificultad puede estar en reconocer que una etapa terminó.', 'enjoy'],
  ['terminar un asunto que quedó abierto', 'Un cabo suelto puede ocupar más espacio del que merece y dejarle con la sensación de que aún no puede *.', 'act'],
  // 0 · El Loco
  ['empezar sin conocer de antemano todo el camino', 'Para * puede permitirse un ensayo sin prometerse que será definitivo. Poder volver atrás cambia el riesgo del primer paso.', 'move'],
  ['salir de la incertidumbre de un solo salto', 'Las ganas de * pueden hacerle saltar antes de mirar dónde va a caer. El punto ciego está en lo que da por resuelto sin comprobarlo.', 'verify'],

  // Oros · As a Diez
  ['convertir una oportunidad en algo tangible', 'Para * puede bastar con poner a trabajar un recurso que ya está disponible, aunque sea pequeño.', 'act'],
  ['evitar un gasto que luego no pueda sostener', 'Una oportunidad de * puede parecer barata si solo cuenta lo que cuesta empezar y deja fuera lo que costará mantenerla.', 'verify'],
  ['hacer sitio a dos compromisos a la vez', 'Si quiere *, mire su semana más difícil. Es ahí donde sabrá qué otra prioridad tendría que ceder un poco.', 'pace'],
  ['recuperar el control de su tiempo', 'Añadir otro compromiso para * puede empeorar justo el desorden que intenta resolver.', 'limit'],
  ['hacer mejor un trabajo entre varias personas', 'Alguien que conozca una parte del problema que usted no domina puede ahorrarle varios intentos al buscar cómo *.', 'bond'],
  ['acordar quién se ocupa de cada parte', 'Dos personas pueden estar de acuerdo en * y, aun así, imaginar resultados muy distintos. Hace falta comparar ejemplos.', 'speak'],
  ['proteger lo que tanto le costó conseguir', 'Reservar algo le da seguridad, pero guardarlo todo puede dejarle sin los medios para *.', 'limit'],
  ['soltar algo que guarda por miedo a perderlo', 'El costo de aferrarse a lo conocido se ve mejor si calcula cuántas ocasiones de * está dejando pasar.', 'free'],
  ['conseguir apoyo en un momento de escasez', 'El temor de quedar en deuda al pedir ayuda puede hacer que intente * con menos recursos de los que podría tener.', 'care'],
  ['consolidar una ayuda que empieza a funcionar', 'La ayuda que le permitió salir del apuro puede ser el primer peldaño para *, si aclara cuánto tiempo estará disponible.', 'trust'],
  ['dar y recibir en una proporción justa', 'Cuando alguien ofrece ayuda para *, la letra pequeña del intercambio importa tanto como la cantidad ofrecida.', 'bond'],
  ['dejar de dar más de lo que recibe', 'Si para * una parte pone siempre el tiempo y la otra decide siempre las condiciones, el intercambio merece revisarse.', 'limit'],
  ['saber si está dando fruto lo que ha invertido', 'El tiempo que lleva intentando * puede hacer que cueste cambiar de método aun cuando los resultados ya le piden un ajuste.', 'pace'],
  ['dejar de gastar esfuerzo en algo que no avanza', 'La frustración de no ver frutos puede hacerle abandonar demasiado pronto o invertir todavía más con tal de *. Ponga una fecha a la evaluación.', 'verify'],
  ['dominar una destreza con la práctica', 'Para * elija la parte que peor sale y repítala cambiando un solo detalle. Así podrá saber qué la mejora.', 'learn'],
  ['recuperar el interés por algo que dejó a medias', 'Quizá el obstáculo para * sea la monotonía de practicar a solas. Una corrección a tiempo puede cambiar el ejercicio entero.', 'learn'],
  ['disfrutar de su independencia', 'La autonomía que ha ganado le permite * a su manera, incluso si eso significa renunciar a una aprobación externa.', 'enjoy'],
  ['volver a sostenerse con sus propios recursos', 'Si para * descuida lo que le da independencia, el beneficio inmediato puede salirle caro más adelante.', 'limit'],
  ['construir una seguridad que pueda compartir', 'Al pensar en * cuente también qué hábito o recurso quedaría para quienes vienen después de usted.', 'care'],
  ['resolver diferencias sobre lo que se comparte', 'El deseo de * puede poner al descubierto un acuerdo familiar que nadie se tomó el trabajo de hacer explícito.', 'speak'],
  // Oros · Figuras
  ['aprender algo que pueda usar en la práctica', 'El primer intento de * vale por lo que le enseña. Elija uno que le permita ver el resultado en poco tiempo.', 'learn'],
  ['prepararse mejor antes de comprometer recursos', 'Entusiasmarse con la posibilidad de * puede llevarle a pagar por adelantado por algo que aún no sabe si usará.', 'verify'],
  ['cumplir con lo prometido aun en los días difíciles', 'El Caballero de Oros mide el deseo de * en días corrientes. Lo decisivo es qué podría seguir haciendo cuando pase el entusiasmo.', 'pace'],
  ['salir de una rutina que perdió su sentido', 'Si lleva tiempo haciendo lo mismo para *, pregúntese qué parte repite por costumbre aunque haya dejado de ayudar.', 'move'],
  ['expresar afecto con una ayuda concreta', 'Un gesto tan cotidiano como cubrir una tarea puede darle a alguien el tiempo que le falta para *.', 'care'],
  ['atender lo suyo sin desentenderse de los demás', 'Para * quizá tenga que reservarse el mismo tiempo que tan fácilmente encuentra para resolver asuntos ajenos.', 'care'],
  ['administrar con criterio lo que depende de usted', 'La prueba de su plan para * está en si podría mantenerlo durante una temporada menos favorable.', 'verify'],
  ['poner un límite a lo que quiere pagar', 'La prisa por obtener una ventaja para * puede ocultar quién acabará asumiendo el costo.', 'limit'],

  // Copas · As a Diez
  ['darle voz a un sentimiento que empieza', 'Una forma de * puede ser admitir que algo le ilusiona, incluso sin saber todavía qué hará con ese sentimiento.', 'speak'],
  ['entender por qué le cuesta mostrar lo que siente', 'Si para * necesita ocultar lo que siente, los demás solo pueden responder a la parte que les deja ver.', 'listen'],
  ['construir un vínculo en el que haya reciprocidad', 'El deseo de * adquiere otra dimensión si alguien quiere dar ese paso con usted. Una señal de reciprocidad sería que también tomara la iniciativa.', 'bond'],
  ['aclarar lo que cada parte entiende por compromiso', 'Puede que ambos hablen de * y estén ofreciendo cosas muy distintas a cambio.', 'bond'],
  ['compartir una buena noticia con su gente', 'La posibilidad de * puede depender de recuperar una complicidad que suele aparecer cuando se reúnen sin una tarea de por medio.', 'enjoy'],
  ['encontrar su lugar cuando cambia un grupo', 'Para * tal vez sea hora de hablar de lo que sigue una vez que se acabe la celebración.', 'move'],
  ['recuperar las ganas de aceptar una propuesta', 'El cansancio de oír las mismas ofertas puede hacerle pasar por alto una manera diferente de *.', 'listen'],
  ['dar otra oportunidad a una idea descartada', 'Algo que antes no le decía gran cosa puede tener ahora justo el ingrediente que faltaba para *.', 'move'],
  ['dar espacio a una decepción sin perder lo que queda', 'Mirar solo lo que salió mal puede ocultarle dos cosas que aún conserva y que podrían servirle para *.', 'care'],
  ['recuperar un apoyo después de una decepción', 'Volver a hablar con alguien que estuvo cerca en un momento difícil puede ayudarle a *, sin tener que recuperar la relación tal como era.', 'bond'],
  ['recuperar algo bueno de otra época', 'Es posible que sus ganas de * tengan mucho que ver con cómo se sentía entonces. Quizá quiera recuperar esa sensación más que repetir la historia.', 'listen'],
  ['darle un futuro distinto a un vínculo antiguo', 'Para * puede hacerle falta conocer de nuevo a alguien a quien creía conocer de memoria.', 'move'],
  ['elegir entre varias posibilidades que ilusionan', 'De todas las formas de * que imagina, hay una prueba reveladora. ¿Cuál seguiría eligiendo si tuviera que hacer también la parte aburrida?', 'verify'],
  ['comprometerse con una opción real', 'Descartar una fantasía deja más tiempo y energía para *. La renuncia puede doler incluso cuando la elección le conviene.', 'act'],
  ['dejar atrás algo que ya no le llena', 'Quizá para * tenga que alejarse de algo que sigue siendo valioso, pero que ya no responde a lo que necesita.', 'free'],
  ['sentir seguridad antes de despedirse de algo conocido', 'Las ganas de * pueden convivir con el temor de perder un lugar conocido. Mire qué le sigue ofreciendo ese lugar hoy.', 'trust'],
  ['disfrutar de algo que lleva tiempo deseando', 'Si al fin pudiera *, ¿qué parte del logro disfrutaría incluso si no se lo contara a nadie?', 'enjoy'],
  ['averiguar qué le falta después de conseguir lo que quería', 'Tal vez el alivio que espera al * dure menos que el esfuerzo de conseguirlo. Importa qué necesidad quedaría sin cubrir.', 'listen'],
  ['sentirse en casa con la gente que quiere', 'En su idea de * también pesa la imagen de con quién querría compartir ese momento al volver a casa.', 'care'],
  ['acercar la convivencia real al hogar que imagina', 'Si para * todos tienen que fingir que están de acuerdo, la apariencia de armonía puede costar más que el desacuerdo.', 'speak'],
  // Copas · Figuras
  ['explorar un sentimiento que le tomó por sorpresa', 'Una frase dicha casi de pasada puede revelarle cuánto desea *. Antes de descartarla como una ocurrencia, escuche qué le movió.', 'listen'],
  ['asimilar una respuesta que no esperaba', 'Una respuesta que duele puede llevarle a renunciar demasiado pronto a *. Distinga el mensaje que recibió de lo que dedujo de él.', 'verify'],
  ['acercarse a alguien con una propuesta sincera', 'La idea de * puede tomar forma de invitación. Observe si deja espacio para que la otra persona proponga algo distinto.', 'bond'],
  ['distinguir una promesa de una intención pasajera', 'La belleza de una propuesta para * puede distraerle de un dato más confiable, lo que ocurre después de hacerla.', 'verify'],
  ['entender lo que siente antes de responder', 'Si escucha por un momento su primera reacción al imaginar que puede *, quizá aparezca una necesidad que le cuesta pedir.', 'listen'],
  ['separar su malestar del que percibe en los demás', 'Antes de intentar * por aliviar el malestar de alguien más, reconozca qué parte de ese malestar ha hecho suya.', 'limit'],
  ['acompañar una emoción intensa sin perder la calma', 'Para * puede servirle aplazar una respuesta hasta poder escuchar algo que le incomoda sin sentir que debe resolverlo en el acto.', 'care'],
  ['tomar una decisión sin dejar que la culpa mande', 'Si solo está considerando * para evitar el enfado o la decepción de alguien, su respuesta podría cambiar al desaparecer esa presión.', 'limit'],

  // Espadas · As a Diez
  ['decidir con un criterio claro', 'Una sola pregunta puede despejar el camino para *. ¿Qué tendría que ser verdad para que cambiara de opinión?', 'verify'],
  ['corregir una conclusión apresurada', 'Al intentar * puede estar tratando una interpretación como si fuera un hecho. Vuelva a las palabras exactas que escuchó.', 'verify'],
  ['ganar tiempo para elegir entre dos salidas', 'Mantener dos opciones abiertas le protege de equivocarse por ahora, pero también aplaza la posibilidad de *.', 'pace'],
  ['destrabar una decisión que ya pesa', 'Si pedir más información ya no cambia lo que haría para *, quizá esté aplazando la pérdida que supone elegir.', 'act'],
  ['aceptar una verdad que duele', 'El dolor que supondría admitir lo ocurrido puede estar condicionando su manera de *. Ponga en palabras lo que dolió sin intentar explicarlo todavía.', 'speak'],
  ['reparar una herida que ya reconoce', 'Para * podría ayudarle un gesto de reparación muy concreto, reconocer el daño sin añadir una justificación al final de la frase.', 'care'],
  ['recuperar claridad después de una pausa', 'La necesidad de * puede sentirse urgente cuando lleva demasiado tiempo sin parar. Mire qué parte sigue siendo urgente después de descansar.', 'pace'],
  ['salir de un cansancio que no cede al parar', 'Si dedica cada pausa a pensar cómo *, hasta el descanso se vuelve otra tarea.', 'pace'],
  ['hacer valer su posición en un desacuerdo', 'Podría tener razón y aun así perder la cooperación que necesita para *. Piense en cómo quedaría el vínculo después de ganar la discusión.', 'limit'],
  ['poner fin a una disputa sin dejar otra herida', 'Un primer acuerdo sobre lo que dejarán de discutir puede abrir más espacio para * que otra explicación de quién tuvo la culpa.', 'bond'],
  ['pasar a una etapa más tranquila', 'Tomar distancia puede ayudarle a *. La pista está en qué preocupación sigue con usted aun después de cambiar de escenario.', 'move'],
  ['dejar de revivir una conversación pasada', 'Seguir preparando la respuesta perfecta para una discusión pasada puede quitarle la ocasión de * en el presente.', 'free'],
  ['guardar una parte de sus planes en privado', 'Si elige un rodeo para *, cuide la diferencia entre reservar algo suyo y omitir un dato que otra persona necesita para decidir.', 'speak'],
  ['saber qué versión merece su confianza', 'Un comentario de terceros podría cambiar su manera de *. Antes de actuar, averigüe quién presenció realmente lo que se cuenta.', 'verify'],
  ['recuperar opciones donde parecía no haberlas', 'Quizá haya descartado una forma de * por una prohibición que supone, aunque nadie se la haya formulado.', 'free'],
  ['cambiar una condición que le deja sin margen', 'Para * primero conviene distinguir un obstáculo que depende de usted de otro que solo se mueve si lo negocia.', 'limit'],
  ['dejar de dar vueltas a una preocupación', 'El miedo a no conseguir * puede estar cobrándole por adelantado el dolor de algo que aún no ha ocurrido.', 'listen'],
  ['dejar de convertir un error en un juicio sobre usted', 'Si una amistad le dijera que le cuesta *, quizá le ofrecería una salida que no se está concediendo a usted.', 'care'],
  ['poner fin a un esfuerzo que ya no le lleva a ninguna parte', 'Que se haya agotado una manera de * no significa que se hayan agotado todas. La que ya llegó al límite no necesita otra prueba.', 'free'],
  ['recuperar estabilidad después de un final difícil', 'El primer alivio después de una etapa dura puede darle ocasión de *. Conserve margen por si necesita ir más despacio.', 'trust'],
  // Espadas · Figuras
  ['comprobar una afirmación antes de tomar partido', 'La Sota de Espadas pone a prueba lo que ha oído sobre cómo *. Una buena pregunta aquí admite una respuesta que le sorprenda.', 'verify'],
  ['evitar que una versión sin confirmar le lleve a actuar', 'Si un rumor le empuja a *, averigüe qué parte se añadió al pasar de una persona a otra.', 'verify'],
  ['defender una idea antes de que pierda su oportunidad', 'Actuar rápido para * puede darle ventaja a su propuesta, siempre que haya escuchado la objeción de quien tendría que ponerla en práctica.', 'act'],
  ['defenderse sin responder con otro ataque', 'La urgencia de * se puede colar en el tono de un mensaje y convertir una petición en una acusación.', 'speak'],
  ['escuchar sin renunciar a su criterio', 'Para * conviene dejar una condición explícita y otra abierta a negociación. Esa diferencia permite escuchar sin ceder en lo esencial.', 'limit'],
  ['revisar un juicio que hizo demasiado pronto', 'La seguridad con la que defiende su manera de * puede estar cerrando la puerta a un dato incómodo.', 'listen'],
  ['explicar en qué se basa su decisión', 'La forma en que decida * tendrá más peso si puede explicar qué criterio usaría incluso cuando el resultado no le favorezca.', 'verify'],
  ['hacerse oír cuando alguien impone su criterio', 'El argumento más brillante a favor de * pierde valor si nadie tiene permiso de cuestionarlo.', 'speak'],

  // Bastos · As a Diez
  ['darle salida al entusiasmo por una idea', 'El entusiasmo por * merece una primera prueba ahora que tiene energía. Manténgala lo bastante pequeña para poder cambiarla.', 'act'],
  ['volver a arrancar cuando falta inspiración', 'Esperar a que vuelvan las ganas para * puede dejarle en el punto de partida. A veces el interés aparece después de empezar.', 'act'],
  ['elegir un rumbo más allá de lo conocido', 'Antes de cruzar el umbral para *, imagine cómo sería un día corriente al otro lado, con sus obligaciones incluidas.', 'move'],
  ['explorar un cambio sin arriesgar todo de golpe', 'El miedo a equivocarse puede disfrazarse de planificación. Quizá ya sepa lo suficiente para probar una manera reversible de *.', 'trust'],
  ['saber si un plan que ya lanzó va por buen camino', 'Si ya dio el primer paso para *, la siguiente pista puede venir de cómo alguien responde a lo que le ofreció.', 'listen'],
  ['adaptar sus planes a una demora', 'Para * necesita saber qué depende de una respuesta externa y qué puede adelantar mientras llega.', 'pace'],
  ['celebrar una base que construyó con otros', 'Un logro compartido puede darle la confianza para *. Antes de pasar al siguiente reto, reconozca quién hizo posible llegar hasta aquí.', 'enjoy'],
  ['recuperar estabilidad en un acuerdo colectivo', 'Si el plan para * depende de un acuerdo anterior, compruebe qué parte de ese acuerdo sigue en pie para todos.', 'bond'],
  ['abrirse paso entre propuestas que compiten', 'Puede haber acuerdo en * y una pelea sobre quién decide cómo hacerlo. Separar esas dos discusiones permite avanzar.', 'speak'],
  ['convertir una rivalidad en colaboración', 'Incluso alguien que discrepa de su método podría ayudarle a * si encuentran una tarea en la que ambos tengan algo que ganar.', 'bond'],
  ['ver reconocido el mérito de un esfuerzo', 'Si nadie fuera a felicitarle por * al final del camino, ¿seguiría eligiendo el mismo recorrido?', 'enjoy'],
  ['reconocer su esfuerzo aunque pase inadvertido', 'La falta de reconocimiento puede hacerle dudar de su capacidad de *. Busque una medida del avance que no dependa de los aplausos.', 'trust'],
  ['sostener su postura bajo presión', 'Para * quizá tenga que defender una sola condición con firmeza y dejar que las demás se discutan.', 'limit'],
  ['dejar de defender tantos frentes a la vez', 'Cada discusión en la que entra consume algo de la energía que necesita para *. Elija la que sí puede cambiar el resultado.', 'limit'],
  ['aprovechar un momento de avance rápido', 'Si se acelera la posibilidad de *, compruebe que todos entendieron lo mismo antes de que una decisión rápida se convierta en varias.', 'act'],
  ['despejar una demora que interrumpe sus planes', 'Cuando la prisa por * entra en los mensajes, una demora puede leerse como rechazo y acabar en una discusión innecesaria.', 'speak'],
  ['conservar fuerzas para el último tramo', 'Para * puede apoyarse en lo aprendido durante un esfuerzo largo. Revise qué precaución le sigue protegiendo y cuál solo le agota.', 'pace'],
  ['bajar la guardia sin quedar a merced de otros', 'Si todavía espera tener que defenderse como antes, podría pasar por alto una ayuda que facilitaría *.', 'trust'],
  ['terminar lo que prometió aunque ya pese', 'Hacerse cargo de todo para * puede acabar dejándole sin tiempo para la única parte que de verdad necesita su mano.', 'limit'],
  ['repartir una carga que ya no puede sostener a solas', 'Para * necesita un relevo concreto. Pedir ayuda sin aclarar quién asume cada tarea puede sumar otra obligación, la de supervisarlo todo.', 'bond'],
  // Bastos · Figuras
  ['explorar una posibilidad que acaba de entusiasmarle', 'La curiosidad por * puede llevarle más lejos si hace una prueba antes de convertir la idea en una obligación.', 'learn'],
  ['recuperar el impulso después del primer tropiezo', 'Si las ganas de * se apagaron al primer obstáculo, separe lo que le atraía de la idea del esfuerzo que exige aprender a hacerla.', 'learn'],
  ['pasar de hacer planes a ponerse en marcha', 'El impulso de * puede sacarle de la indecisión. Mire también qué dejaría a medias si partiera hoy mismo.', 'move'],
  ['medir el esfuerzo antes de lanzarse', 'La urgencia de * puede llevarle a prometer un ritmo que solo aguantará los primeros días.', 'pace'],
  ['atreverse a mostrar una iniciativa propia', 'Mostrar lo que le ilusiona de * puede sumar a alguien que hasta ahora no sabía cómo participar.', 'trust'],
  ['volver a su proyecto sin medirse por el éxito ajeno', 'Si el deseo de * apareció al ver lo que otra persona consiguió, mire si todavía lo querría de no poder compararse con ella.', 'listen'],
  ['dar rumbo a una iniciativa compartida', 'Para * puede proponer el destino y dejar que quienes le acompañen elijan cómo recorrer su parte del camino.', 'act'],
  ['lograr que se escuchen otras propuestas', 'La insistencia en una sola manera de * puede silenciar justo a quien tiene que advertirle de un obstáculo.', 'listen'],
]
