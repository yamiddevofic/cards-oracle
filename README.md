# La Mesa Roja

Mesa interactiva en español con React, Vite y Three.js. Las imágenes de los naipes, los textos y las fuentes se sirven desde el proyecto. La lectura básica funciona sin cuentas ni servicios de IA.

## Autoría y desarrollo

La concepción y dirección del proyecto son de **Yamid Horacio Rodríguez**
(`@yamiddevofic`). El desarrollo del código contó con asistencia de
**Opus 5.6**.

## Licencias

El código original del proyecto está bajo MIT. Las redacciones originales de
documentación, guías e interpretaciones están bajo CC BY-NC-SA 4.0. Las
imágenes, la identidad gráfica, los textos de cartas, los datos y otros
materiales de terceros conservan sus propias condiciones y no quedan cubiertos
por esas licencias. Las imágenes originales y la identidad gráfica también
quedan fuera salvo que tengan una licencia expresa. Consulta
[LICENCIAS.md](LICENCIAS.md) y los créditos de cada material antes de
reutilizarlo.

## Uso

1. Jess da la bienvenida (se cierra sola a los siete segundos o con **Ir a la mesa**) y deja el cofre cerrado, con un papelito delante: «Toca el cofre para abrirlo». El papelito se puede agarrar y mover por la mesa: tiene peso, roza el paño, gira según de dónde se tome y choca con el cofre. Si toca la llama de una vela, se quema. Al tocar el cofre se levanta la tapa y salen los siete mazos. Cuando los siete ya están sobre la mesa, al pasar por encima de uno sale un globo con su nombre y **Ver más**. En el móvil, el primer toque muestra el globo y el segundo abre el mazo: los demás se guardan y ese se extiende en la mesa. **Cambiar de mazo**, o el cofre, los vuelve a sacar. La biblioteca permite buscar por nombre, palo o números como `1, 2i, 3`. La letra `i` muestra la orientación invertida cuando existe.
2. Pulsa **Empezar**. Escribe para quién es la lectura y escribe o dicta la pregunta y pulsa **Barajar**. El dictado requiere un navegador compatible, permiso de micrófono y localhost o HTTPS. El reconocimiento del navegador puede procesar el audio en línea.
3. Se realizan siete mezclas. En cada mezcla puede invertirse un grupo de cartas con significado invertido. Cada toque adicional sobre el mazo recogido hace otra mezcla. Todos los dorsos del mazo conservan el mismo sentido. La orientación de cada carta se hace visible al revelarla. Pulsa **Elegir tirada**, selecciona una y confírmala.
4. Elige uno de los tres montones. Se abren todos sus naipes. Si necesitas más cartas de las que contiene, puedes elegir otro al agotarlo. Las elegidas se apilan boca abajo al lado del abanico. Puedes deshacer la última elección. La mesa queda libre de números y contadores superpuestos. La cantidad que hay que elegir se anuncia al abrir el abanico y el lector de pantalla informa del avance. Al completar la selección se reparten las cartas en el orden elegido.
5. Toca una carta en la mesa para revelarla. La ficha abre con lo que esa carta responde a tu pregunta y con su relación con las que ya salieron. **Ver el detalle** guarda aparte el significado, la tradición, los símbolos, las fuentes y tu nota. Toca su imagen para ampliarla. Al terminar, **Mensaje final** reúne la consulta y la lectura. Si la tirada es de una sola carta no hay mensaje: su respuesta es la lectura, y **Seguir preguntando** abre la conversación. Puedes copiar el resultado o volver a la mesa sin volver a consultar al modelo.

Con el teclado, usa Tab para entrar en el abanico, las flechas para cambiar de carta, Inicio o Fin para saltar a los extremos y Espacio o Intro para elegir. Los avisos de bienvenida, mezcla, corte, elección y lectura desaparecen al cabo de unos instantes. Puedes omitirlos tocando o pulsando una tecla. El sonido se inicia tras una acción y se puede silenciar en **Menú → Ajustes → Tirada**.

La configuración de movimiento reducido del dispositivo omite las transiciones y mantiene las siete mezclas. Si el navegador no ofrece WebGL 2, las cartas y las animaciones usan elementos HTML y CSS.

### Aclarar la consulta

Si escribes o dictas «Carta del día», «Mi carta de hoy» o «Dame una carta para hoy», el mazo se parte directamente para sacar una sola carta. Con **Cambiar la tirada** puedes elegir otra antes de cortar. Al hacer otra consulta en la misma sesión se recupera la última tirada ordinaria que confirmaste.

**Pedir aclaraciones si hacen falta** permite reunir contexto antes de mezclar. Una petición abierta como «Carta del día» y las preguntas que ya expresan un tema y una intención concretos pueden pasar directamente al barajado. Para una pregunta como «¿Me conviene?» podrás indicar la decisión y qué te preocupa. Puedes escribir o dictar una o dos respuestas, editar la pregunta o continuar sin aclaraciones.

Si usas IA, esta revisión puede enviar **solo la pregunta** al modelo elegido. Es una petición adicional que puede consumir saldo en la nube. Desmarca la opción para omitirla. Sin IA, la aplicación reconoce frases ambiguas habituales y ofrece preguntas locales. **Agregar contexto** permite hacerlo manualmente en ese modo o con la opción desmarcada. Si el proveedor falla puedes continuar con las preguntas locales.

Las respuestas que confirmas se usan en la interpretación de las cartas, las combinaciones, el mensaje y la conversación. Puedes revisarlas en **Contexto de tu consulta**. La búsqueda temática usa las palabras que escribiste. Las preguntas sugeridas por el modelo se conservan por separado para evitar introducir suposiciones en la lectura.

## Jess y el trato

Jess es la tarotista del sitio. Resuelve dudas, da ideas para preguntar y complementa la lectura: el mensaje final, las interpretaciones y la relación entre las cartas. Las respuestas sobre el sitio salen de `src/jess/knowledge.js`, sin IA. Para complementar una lectura o conversar sobre ella necesita Ollama o un servicio en la nube. El chat de ayuda y el de la tirada comparten `src/jess/Chat.jsx`.

Jess solo se duerme si la mesa del inicio pasa 45 segundos sin actividad. Se despierta al tocar un mazo, **Empezar** o a ella misma, y sigue despierta mientras haya cartas en la mesa o un panel abierto. La respuesta de cada carta aparece de inmediato, compuesta en el dispositivo (`src/reading/answer.js`), con la frase que abre cada posición (`leads` en `src/reading/spreads.js`). Con un modelo de Ollama instalado en el equipo, Jess la ajusta a la pregunta sin que la pidas y la reemplaza al terminar (`src/reading/reply.js`). Con un modelo en la nube espera a que toques **Que responda Jess**, porque cada petición puede tener costo. El mensaje final también empieza por la respuesta y después explica de dónde sale.

**Resumir con Jess**, en el detalle de cada carta, reúne en pocas líneas la imagen, el significado y la tradición según la pregunta y la posición (`src/reading/summary.js`). El proveedor y el modelo de IA solo se nombran en **Ajustes**.

La primera vez que se consulta para una persona hace unas preguntas opcionales (trato, fecha de nacimiento, situación afectiva, hijos, ocupación y con quién vive). No las repite: se cambian en **Menú → Personas**. Las respuestas se guardan cifradas en el navegador solo si la persona lo acepta. A la IA le llega un resumen breve. Las preguntas y ese resumen están en `src/reading/profile.js`.

Todos los textos tratan de usted, en español de Colombia. `tests/copy.test.js` avisa si vuelve el tuteo en Jess, las preguntas, las tiradas o los mazos.

## Astrología, numerología y Khábala

Están en el menú, se pueden usar sin perfil y las fichas de las cartas enlazan con ellas. Los datos viven en `src/lore/` y las pantallas en `src/atlas/`. Cada sección muestra sus fuentes.

- **Astrología**: los doce signos. *Conocer mi signo* calcula la longitud del Sol, avisa si ese día cambió de signo y no guarda la fecha.
- **Casas natales**: el signo en la cúspide indica el estilo con que se expresa el área de vida; su regente tradicional lleva ese tema a la casa donde está situado. La ficha inicial enseña la secuencia **cómo (signo) → qué (regente) → dónde (casa)** y permite indicar el signo confirmado en una fecha de cambio y las casas que la persona ya conoce. Estas posiciones no se deducen de la fecha sola. Las áreas base y las combinaciones se definen en `src/lore/houses.js`: se guarda una sola vez cada casa y se generan las lecturas de signo y regente al consultar, en vez de almacenar cientos de textos repetidos. Las fuentes aparecen en la sección de Astrología: [signos en las cúspides](https://cafeastrology.com/natal/signsonhouses.html), [regentes de casas en casas](https://cafeastrology.com/natal/rulersofhousesinhouses.html), [regente de una casa](https://www.astro.com/astrowiki/en/Ruler) y [datos necesarios para leer una carta natal](https://cafeastrology.com/articles/how-to-read-natal-chart-report.html). Se toma la regencia tradicional como base y se aclaran las alternativas modernas cuando aplican.
- **Numerología tántrica**: alma, karma, don, destino y camino, con la reducción de su tradición (el 10 y el 11 se conservan). No usa las cartas.
- **Historia de los mazos**: origen, autores, tradición, imágenes y fuentes de cada mazo. Se abre desde el menú, desde **Ver más** y desde la biblioteca. Cada mazo se explica en partes: **Lo básico** (para qué sirve, cómo está armado y una carta leída paso a paso), **Su historia** y, si hay retratos, **Las personas**. Las lecciones están en `src/lore/deckLessons.js` y la historia en `src/lore/deckStories.js`, donde también se anota lo que no se pudo confirmar. `/mazos/` y `/mazos/<mazo>/` son sus páginas públicas. Las imágenes de `public/images/historia` conservan sus licencias (dominio público, CC0 o CC BY-SA) y enlazan a su ficha de Wikimedia Commons.
- **Khábala**: las veintidós letras hebreas, con las asignaciones del Séfer Yetzirá y de la Golden Dawn por separado.
- La **carta natal del tarot** sale de la fecha de nacimiento y solo sirve como contexto de las lecturas.

A la IA le llegan los resultados (edad, signo, números, carta natal y, si la persona los indica, sus casas), nunca la fecha exacta. La recuperación semántica usa textos cortos por casa, signo y planeta, más combinaciones generadas solo para la pregunta actual. Los números de casa aportados por la persona se respetan como datos exactos; los embeddings ayudan a priorizar significados relacionados, no a adivinar posiciones natales. La memoria de vectores de la conversación evita recalcular documentos ya vistos.

## Publicación

`npm run build` toma las dos variables públicas de `.env.local` y deja el sitio en `dist/`. `npm run serve` lo entrega en `http://127.0.0.1:4190` (`scripts/serve.mjs`, cambia con `HOST` y `PORT`). En el equipo que lo publica, ese servidor corre como `la-mesa-roja.service` y un túnel de cloudflared lo lleva a `https://tarot.yamid.dev`. Para que se pueda entrar con cuenta, esa dirección debe estar en **Authentication → URL Configuration** de Supabase.

## Compartir una lectura

- En la cabecera, pulsa **Compartir** para enviar la app o **Escribir una frase** para crear tu propio texto.
- En una ficha, un mensaje, la guía o una respuesta de la conversación, selecciona las palabras con el ratón o mantén pulsado el texto en el móvil. Ajusta los extremos de la selección y pulsa **Compartir** para revisar y editar el borrador, o **Preguntar a Jess** para que te la aclare. Si el fragmento es de tu lectura, la duda entra en su conversación, que se abre desde la primera carta y solo conoce las que ya revelaste. En la biblioteca y en la guía la responde en su propio panel, sin tirada (`src/sharing/asking.js`).
- **Compartir carta** abre la ficha del mazo y respeta la orientación. **Compartir tirada** conserva las cartas, sus posiciones y su orientación. Omite la pregunta, las notas, la figura y la conversación.
- **Compartir mensaje** prepara un borrador sin los apartados de notas de la lectura local. Una respuesta del modelo puede mencionar detalles personales. Revisa siempre el texto, especialmente si has seleccionado un fragmento. **Copiar lectura** conserva su función de copia completa para uso personal.

**Copiar texto** copia solo el borrador. **Copiar enlace** crea una dirección en `https://tarot.yamid.dev`. En los mensajes y fragmentos, el texto viaja después de `#`. El navegador lo muestra como texto, sin enviarlo al servidor en la petición de la página. Cualquiera con el enlace completo puede leerlo. La vista previa social muestra el tema público de la página. WhatsApp y el menú de compartir del dispositivo reciben el texto y una dirección pública. La app solo abre estas opciones cuando lo pides.

**Guardar imagen** genera un PNG de 1080 × 1350 en el dispositivo para una tirada o para un texto breve de hasta 600 caracteres. Los enlaces extensos pueden superar el límite de una aplicación de mensajería. En ese caso, comparte el texto o acorta la selección.

## Uso sin conexión

1. Abre la aplicación en HTTPS o localhost. En **Ajustes → Uso sin conexión**, pulsa **Preparar sin conexión** y espera a **Copia lista**. Mantén los ajustes abiertos durante la descarga de unos 60 MB.
2. Abre la misma dirección desde el mismo navegador y perfil. Puedes usar la mesa, la biblioteca, las fichas, las interpretaciones locales, las notas y el historial. Para generar texto o seguir conversando sin internet, instala previamente un modelo de chat local y mantén Ollama en ejecución. Los modelos en la nube y los enlaces a las fuentes requieren internet. El dictado depende del navegador.
3. Usa **Actualizar copia** tras cambiar la versión de la aplicación. Una actualización fallida conserva la última copia completa. **Quitar copia** elimina los recursos descargados y mantiene el historial, las notas y los ajustes.

La copia se prepara bajo demanda. El navegador puede desalojarla si falta espacio o si se borran los datos del sitio. El servicio de la aplicación utiliza recursos estáticos del mismo origen. No almacena consultas, conversaciones ni claves en la caché de archivos. En producción, sirve la carpeta `dist` desde la raíz, incluidos `oraculo-assets.json` y `oraculo-sw.js`. El servidor de desarrollo de Vite también permite preparar una copia.

## Historial persistente

Cada lectura se guarda sola al revelar la última carta, aunque no se abra el mensaje final. El mensaje y las preguntas posteriores completan esa misma entrada. **Menú → Historial** permite buscar por consulta, mazo, tirada o nombre de carta y abrir una lectura con su mensaje y conversación. También se puede borrar una lectura o todo el historial tras confirmarlo. Con **Guardar mis lecturas automáticamente** desmarcado, solo se guarda al pulsar **Guardar** en el mensaje. Una lectura que se borra mientras sigue en la mesa no vuelve a guardarse sola, y si el navegador no permite guardar aparece un aviso.

- Cada lectura se guarda en una entrada de `localStorage` con la fecha, consulta, aclaraciones confirmadas, notas aplicadas, mazo, diseño, figura del oráculo si procede, identificadores en orden y orientación, texto final y turnos terminados. Cuando la búsqueda local ha destacado combinaciones, se guardan hasta tres referencias a sus posiciones para volver a mostrarlas. Las preguntas posteriores actualizan la misma entrada. No se incluyen credenciales, audio, vectores, imágenes, borradores ni respuestas parciales.
- La primera vez, Jess pregunta si quien llega es tarotista o tiene curiosidad, y lo recuerda en `oraculo.rol.v1`. Se cambia en **Menú → Cómo usa la mesa** sin borrar nada; quien está en su cuenta es siempre tarotista. Solo un tarotista ve la cuenta, **Personas** y **Registrar una lectura**. Quien consulta por curiosidad tiene **Mi perfil** y su historial en el navegador. Qué es de cada uno está en `src/shell/role.js`.
- Antes de barajar, se escribe para quién es la lectura. También se puede elegir uno recordado para distinguir a la persona de cada lectura. La primera vez que elige un nombre, la mesa pregunta trato, edad, situación afectiva, hijos, trabajo, profesión y con quién vive. Ese contexto se conserva por consultante y cada lectura guarda el identificador de la persona a quien se hizo. Aparece junto a la consulta y en el historial; también se puede completar el nombre de lecturas anteriores desde **Historial**.
- Los perfiles guardados se cifran en este navegador y siguen disponibles sin conexión. Al entrar a la cuenta, se sincronizan con el historial y se relacionan con cada lectura por `consultante_id`. Si se elige no recordar respuestas, la lectura conserva el nombre y su relación, pero el perfil se vuelve a preguntar la próxima vez.
- Al reabrir una lectura se recuperan las cartas locales y se reconstruye el contexto. Abrirla no hace llamadas al modelo. Puedes seguir preguntando con el proveedor guardado. Si usas un servicio en la nube sin recordar la clave, la aplicación te pedirá que la introduzcas de nuevo al recargar.
- El historial permanece al cerrar y volver a abrir el mismo navegador y perfil en el mismo origen (protocolo, dirección y puerto). Un código en **Menú → Cuenta y privacidad** lo cifra y lo oculta a quien use el mismo navegador. En desarrollo conviene fijarse en el puerto: si el 5173 está ocupado, Vite abre el siguiente, y ahí el historial es otro. **Descargar copia** y **Restaurar copia** pasan las lecturas de uno a otro. El modo privado, el borrado de datos del sitio o los límites de almacenamiento pueden afectar a la persistencia.
- **Descargar copia** guarda el historial en un archivo JSON legible, que puede contener información personal. **Restaurar copia** valida los datos y añade las lecturas que faltan, sin sustituir entradas existentes. Si se agota el espacio durante la importación se retiran solo las entradas añadidas en ese intento.

### Lecturas presenciales

**Menú → Registrar una lectura** guarda una tirada hecha con cartas de verdad: fecha y hora, persona, pregunta, mazo, tirada, cartas con su orientación y, si se quiere, lo que se respondió. Queda en el historial como las demás, marcada como tirada presencial.

### Código y cifrado

La fecha de nacimiento se cifra siempre con una clave que el navegador no deja extraer (`src/privacy/deviceKey.js`). El código opcional cifra además lecturas, perfiles y notas (`src/privacy/vault.js`) y se pide al abrir el sitio (`src/privacy/Door.jsx`). Quien no lo tenga puede consultar sin ver ni guardar nada. El código no se puede recuperar.

### Historial en su cuenta (opcional)

La cuenta es de quien lee las cartas. Con un proyecto propio de [Supabase](https://supabase.com/docs), sus consultantes y su historial también se copian a ella y aparecen en sus demás dispositivos. Sin configurarlo, el sitio funciona igual y esta opción no se muestra. Para activarlo:

1. Crea una cuenta y un proyecto en Supabase.
2. En **SQL Editor**, ejecuta [`supabase/lecturas.sql`](supabase/lecturas.sql) y después [`supabase/consultantes.sql`](supabase/consultantes.sql). El segundo crea `consultantes`, guarda el contexto de cada persona y añade la relación de la lectura con su consultante. Las reglas limitan cada cuenta a sus propias filas.
3. En **Authentication → URL Configuration**, pon la dirección del sitio en **Site URL** y agrega en **Redirect URLs** cada dirección desde la que se entre, por ejemplo `http://localhost:5174/`.
4. Copia `.env.example` como `.env.local` y escribe la URL del proyecto y su clave pública (`sb_publishable_…`, o la antigua `anon`). Reinicia el servidor. En producción, define las mismas variables antes de `npm run build`.
5. El correo incluido en Supabase [solo escribe a los miembros del equipo del proyecto](https://supabase.com/docs/guides/auth/auth-smtp) y con un máximo de [2 correos por hora](https://supabase.com/docs/guides/auth/rate-limits) para todo el sitio, en cualquier plan. Con un SMTP propio el límite pasa a 30 y se puede cambiar; ajusta entonces `linksPerHour` en `src/cloud/cloud.js`, que es lo que se le dice a la gente. Para que entre cualquier persona hay que configurar un SMTP propio, o activar Google como proveedor en Supabase; el botón **Entrar con Google** aparece solo si está activo.

La clave secreta (`sb_secret_…` o `service_role`) nunca va en este proyecto: todo lo que empieza por `VITE_` se publica dentro de la página. Si se pone por error, la aplicación no arranca ni se construye.

- Se entra desde **Menú → Cuenta y privacidad**, con Google o con un enlace al correo y sin contraseña. El enlace sirve una vez y en el mismo navegador que lo pidió.
- Se copian los perfiles de consultantes y las lecturas que los identifican: nombre, contexto inicial, pregunta, aclaraciones, cartas, notas aplicadas, mensaje y conversación. No se copian las claves de IA, los ajustes, los significados guardados ni las explicaciones sueltas de Jess. Las filas no van cifradas de extremo a extremo, así que quien administre el proyecto puede leerlas.
- El navegador sigue siendo la fuente que se lee. Sin internet, o con el servicio caído, las lecturas se guardan igual y se copian después. Entre dos versiones de una lectura se conserva la más reciente, y un borrado llega a los demás dispositivos.
- **Salir** quita de ese navegador las lecturas que ya están en la cuenta. Si no se pudieron copiar, se quedan. **Borrar la copia** elimina las filas de la nube y conserva las de este navegador.
- En un navegador con lecturas de otra cuenta, el sitio pregunta antes de copiarlas o borrarlas.

### Significados guardados

En la ficha, usa **Agregar mi significado** para una carta o **Anotar la combinación** para una pareja o un trío. Puedes complementar la propuesta o dar prioridad a tu interpretación. **Recordar en futuras tiradas** la asocia al mazo, los ejemplares concretos, su orden y su orientación. Las notas creadas desde la biblioteca se recuerdan siempre. Las explicaciones y los resúmenes de Jess se conservan con **Guardar**, debajo de cada texto. Todo se gestiona en **Menú → Significados guardados**, donde se lee, se edita o se borra. Las notas que solo valen para una tirada siguen con esa lectura en el historial.

La aplicación guarda los significados reutilizables en `oraculo.significados.v1` y las explicaciones de Jess en `oraculo.explicaciones.v1`, en este navegador. Las explicaciones son para releer: no se envían a la IA ni cambian otras lecturas. La copia del historial solo incluye las notas que se usaron en las lecturas guardadas. Al usar IA se envían las notas pertinentes como contexto. Si editas una nota después de obtener el mensaje, la conversación se actualiza y **Actualizar mensaje con mis notas** permite pedir una nueva interpretación de la misma tirada.

## Mazos

Rider-Waite, Egipcio de Kier, Ángeles, Fenestra, Symbolon y Oráculo con baraja española tienen 78 cartas. La Baraja Española clásica tiene 40. Fenestra comparte significados con Rider-Waite. La española clásica solo invierte los 18 naipes que tienen interpretación invertida. Ángeles contiene textos duplicados en ambas orientaciones y Symbolon aporta tres perspectivas sobre la misma escena. Estos dos mazos se mantienen al derecho. En Ajustes puedes desactivar los giros para cualquier mazo compatible antes de la mezcla.

El **Oráculo con baraja española** sigue el orden de `public/images/baraja_span/1.jpg` a `78.jpg` y las dos claves por número de `src/cartas.json`. De la primera baraja se apartan la Sota de Oros para la mujer y el Caballo de Copas para el hombre. La segunda conserva sus 40 cartas. Las marcas I y II distinguen los naipes de igual valor y palo. La figura elegida se muestra fuera de la tirada y no se envía al proveedor.

La tirada **Oráculo clásico · dos barajas** usa las 42 cartas como seis líneas de siete. Sigue la disposición final descrita en la transcripción: se empieza por la línea inferior y cada línea se lee de derecha a izquierda; si no forma una frase clara para la pregunta, se revisa la línea siguiente. Si ninguna funciona, se consideran las columnas paralelas desde la derecha. Jess combina el número, la orientación, el ejemplar y las cartas vecinas sin forzar una conclusión. La ficha de cada carta conserva su clave y explicación detallada del tratado en `src/reading/oracleTreatise.json`; `tratado_cartomancia_transcripcion.md` contiene la transcripción fuente. Se presenta como una recreación histórica y lúdica, no como pronóstico. Las reflexiones generales de `src/reading/oracle.js` siguen siendo textos originales del proyecto, independientes de las interpretaciones del mazo egipcio.

### Rider-Waite-Smith y fuentes de interpretación

Las 78 caras de [Roses & Lilies, 1909](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_%28Roses_%26_Lilies%29) son ilustraciones de Pamela Colman Smith digitalizadas por Saskia Jansen a partir de su colección. Wikimedia Commons identifica los archivos como dominio público, como se puede comprobar en [El Emperador](https://commons.wikimedia.org/wiki/File:RWS1909_-_04_Emperor.jpeg). Se conservan los JPEG originales en `public/images/rws-1909` y se usan miniaturas WebP en listados y tiradas densas. El identificador 22 corresponde a El Loco (0 en la ilustración), el 8 a Fuerza y el 11 a Justicia. Los identificadores 23 a 78 recorren Oros, Copas, Espadas y Bastos, del as al rey.

Las fichas separan el significado que traía el mazo y las propuestas de reflexión escritas para la aplicación. Las correspondencias se usan como un lenguaje simbólico y dependen de la tradición.

- [The Pictorial Key to the Tarot, de A. E. Waite](https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html) y las escenas de Smith orientan las referencias visuales y la lectura de los arcanos. [Fenestra](https://www.aeclectic.net/tarot/cards/fenestra/) comparte el sistema de lectura. Las descripciones de detalles de las imágenes de 1909 solo se utilizan con esa edición.
- [Book T, Golden Dawn](https://www.mr-kaplan.com/Library/Mathers/Book-T.html) inspira las asociaciones de Bastos con fuego, Copas con agua, Espadas con aire y Oros con tierra. Los números del as al diez ofrecen una segunda lectura. Las figuras de la corte y los arcanos mayores se tratan por separado.
- La [lección sobre los menores de Joan Bunning](https://www.learntarot.com/less3.htm) ayuda a interpretar los papeles de las figuras. Su [ficha del Emperador](https://www.learntarot.com/maj04.htm) incluye la función paterna. Según la consulta, puede sugerir protección, estructura o límites.
- Para las dos barajas españolas se usan ámbitos amplios por palo, con las claves propias de cada mazo y de cada orientación. Se consultaron el [Curso de cartomancia con baraja española](https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page=70) y la [obra de Antonio Peralta Gil](https://www.editorialsirio.com/wp-content/uploads/2023/01/9788486221577.pdf). En [Egipcio de Kier](https://www.aeclectic.net/tarot/cards/egipcios-kier/) se respeta la serie de arcanos sin palos. [Editorial Kier](https://www.editorialkier.com.ar/catalogo/detalle.php?idCatalogo=113&menu=catalogo&tematica=56) identifica la obra de Iglesias Janeiro como referencia de esa tradición.

### Fichas de Kier y Symbolon

**Egipcio de Kier** tiene una ficha por cada lámina. En **Los tres planos**, toca la imagen o el nombre de una zona para ver el detalle superior, medio o inferior. Con la carta invertida las zonas siguen a la ilustración. **Ampliar** permite enderezar la vista sin modificar la tirada. **Dos sentidos** permite comparar orientaciones y **Tradición** explica los símbolos al pie de la carta, la letra hebrea de los 22 mayores o la reducción numérica de los menores del 23 al 78. En las láminas 21, 28, 55 y 71 se comentan diferencias entre el ejemplar y el texto consultado.

Los principios se apoyan en [J. Iglesias Janeiro, *La cábala de predicción*, lección XII](https://www.academia.edu/39685698/LA_CABALA_DE_PREDICCION_CON_LOS_78_ARCANOS_DE_LOS_TAROTS_EGIPCIOS_AL_FINAL_DEL_TEXTO). Para distinguir los planos y la lectura personal se consultó [Bibiana Rovira, extracto editorial, pp. 11–18](https://img.travessa.com.br/capitulo/PENSAMENTO/TARO_EGIPCIO_KIER_O_CONHECIMENTO_INICIATICO_DO_LIVRO_DE_THOTH-9786587236834.pdf#page=11). Los comentarios de las imágenes y sus dos orientaciones son interpretaciones de la aplicación. El archivo `src/reading/kierPlates.js` guarda las zonas de cada ilustración y sus textos.

**Symbolon** permite buscar por nombre, signo, planeta o personaje. En **La escena**, toca un personaje o sus símbolos para identificar sus correspondencias. En **Tres lecturas** se explora la misma ilustración como problema, camino o posible resultado. Los doce personajes aparecen solos y en 66 encuentros. El número se usa para buscar la lámina. Las escenas, sus comentarios y las tres propuestas de lectura se encuentran en `src/reading/symbolonPlates.js`.

Las referencias de Symbolon incluyen la [editorial Königsfurt-Urania](https://www.koenigsfurt-urania.com/product-author/orban-peter/), [U.S. Games Systems](https://www.usgamesinc.com/tarot-and-inspiration/all-products/symbolon-deck.html), [los doce personajes](https://symbolon.cards/?catid=2&id=26&view=article) y la [descripción del método de lectura](https://www.learntarot.org/sydesc.htm). Los textos de la aplicación aplican ese enfoque a las imágenes de la colección.

### Cómo se combinan las cartas

**Con sus vecinas** aparece al consultar la carta. Solo se interpretan las cartas ya reveladas. Al levantar la 1 y la 3 se sigue esperando a la 2 para formar el trío. Toca una miniatura para ir a otra carta visible o usa el selector para cambiar de pareja, trío o eje. En **Mensaje final** se puede abrir **Cómo se relacionan las cartas** y revisar cada posición en el desglose. Las lecturas guardadas recuperan los vínculos a partir de las cartas originales y mantienen el texto que se guardó.

Los números del selector de la ficha indican las posiciones de la tirada. Además del orden de elección se consideran la base y los lados de la pirámide, las filas, columnas y diagonales del cuadro y los ejes de la Cruz Celta de once posiciones. En la libre se conserva el orden al cambiar de pantalla. Estos recorridos son una adaptación a los diseños de la aplicación.

**Pedir a Jess que profundice** pide una interpretación de la pareja o el trío visible. La petición incluye la pregunta, aclaraciones y notas aplicables, y detalles de esas cartas. En la biblioteca se usa únicamente la pregunta de prueba y sus significados recordados. Se puede cancelar la petición o volver a ver la respuesta sin repetirla durante la sesión. Con OpenRouter cada generación puede tener costo.

En **Biblioteca** puedes escribir nombres o números separados por comas. Una `i` tras el número invierte la carta cuando el mazo lo permite. También puedes abrir una carta y pulsar **Ver invertida** o usar **Intercambiar extremos** para observar cómo cambia la combinación. La prueba usa el catálogo local y deja intacta la tirada.

| Mazo | Ejemplo | Qué se puede observar |
| --- | --- | --- |
| Rider-Waite o Fenestra | `4, 3, 1` y `4, 3i, 1` | La Emperatriz entre el Emperador y el Mago. Al invertirla, importa el desgaste de cuidar sin apoyo. |
| Rider-Waite o Fenestra | `34, 61, 37` | Caballero de Oros, Sota de Espadas y As de Copas. La búsqueda admite «Paje» como sinónimo de «Sota». |
| Rider-Waite o Fenestra | `43i, 39` | Pareja que Waite menciona con el Siete de Copas invertido. |
| Rider-Waite o Fenestra | `22i, 45` | El Loco invertido y el Nueve de Copas. Prueba con una pregunta sobre retomar una relación y otra sobre cambiar de empleo. |
| Rider-Waite o Fenestra | `74, 59` o `75, 47` | Diez de Bastos seguido del Nueve de Espadas y Sota de Bastos seguida de la de Copas. Waite especifica el orden en la [parte III, § 2](https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html). |
| Egipcio de Kier | `1, 23, 70` o `28i, 47, 58` | Del inicio de la obra al trabajo compartido, o de la duda a la revisión de una hipótesis. |
| Symbolon | `1, 4, 13` o `5, 11, 32` | Dos personajes y una escena que los reúne. Invierte el orden para explorar otra interpretación. |
| Baraja Española | `9, 28, 11` y `1, 11, 7` | El trío de las dos figuras y el As se lee según las claves españolas. El segundo ejemplo es un trío descrito por Peralta Gil. |
| Baraja Española y tarot | `2, 12, 22` en la española o `24, 38, 52` en el tarot | Tres doses al derecho. En **Método y fuentes** se distinguen dos enfoques para cada tradición. |
| Oráculo con baraja española | `8, 26, 10` y `47, 66, 49` | Se distinguen las dos series aunque el nombre de los naipes coincida. |

En la conversación puedes preguntar «¿Cómo influye la carta anterior en la Sota de Espadas II?» o «¿Qué cambia con la siguiente?». Si hay dos ejemplares en la mesa, «II» y «de la segunda baraja» identifican el mismo naipe. También puedes usar su posición, por ejemplo «¿Qué aporta la carta número 5?». El nombre, la serie y la posición que indiques ayudan a elegir el pasaje que responde a tu duda, aunque la búsqueda local destaque otra combinación.

**Método y fuentes** indica si el texto consultado menciona la pareja o el trío, o si se aplicó una pauta general. Las interpretaciones son redacciones propias, simbólicas y dependientes del contexto. Los dos tríos propuestos con el Emperador y con el Caballero son ejemplos de aplicación. Ninguna escuela se presenta como autoridad sobre las demás.

- [A. E. Waite, *The Pictorial Key to the Tarot*, parte III, §§ 4–5](https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html) aporta ejemplos de cartas acompañadas y repeticiones de rango. Se usa una selección para dos y tres cartas del mismo rango en palos distintos. Se mantienen separados los grupos al derecho e invertidos.
- [Joan Bunning, lección 15](https://www.learntarot.com/less15.htm) y [lección 16](https://www.learntarot.com/less16.htm) explican cómo se apoyan o se oponen las cartas y cómo comparar posiciones. Se eligieron 98 parejas que en conjunto cubren los 22 arcanos mayores. El curso incluye [Emperador y Emperatriz](https://www.learntarot.com/maj04.htm), [Sota y Caballero](https://www.learntarot.com/chrkpk.htm) y las tablas de [palos I](https://www.learntarot.com/chst1.htm) y [palos II](https://www.learntarot.com/chst2.htm).
- [*Book T*, Golden Dawn, «Of the Dignities»](https://jantetteroo.com/wp-content/uploads/2023/02/Mathers_and_felkin_golden_dawn_book_t_th.pdf#page=50) considera la influencia de ambos lados sobre el centro. Si los extremos se oponen entre sí, su influencia disminuye. La aplicación usa esta pauta solo con tres menores de tarot y conserva sus orientaciones.
- [Antonio Peralta Gil, *La baraja española, su interpretación*, Editorial Sirio](https://www.editorialsirio.com/wp-content/uploads/2023/01/9788486221577.pdf) describe la influencia de los [palos circundantes, pp. 22–24](https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=22). Hay combinaciones expresas en las páginas [51](https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=51), [119](https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=119) y [132](https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=132).
- El [Curso iniciático de cartomancia con baraja española, El Rey de Copas](https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page=78) distingue pares y tríos por rango y contempla una o más inversiones. Las páginas por rango se enlazan en la ficha. En el oráculo doble se aplican solo los ámbitos de los palos y las claves de cada ejemplar. En los mazos sin palos se conectan sus propios significados.
- Para algunos tríos al derecho del mismo rango se muestra una segunda lectura de [Peralta Gil, pp. 41–47](https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=41) o de [*Book T*, páginas 49 y 50 del PDF](https://jantetteroo.com/wp-content/uploads/2023/02/Mathers_and_felkin_golden_dawn_book_t_th.pdf#page=49). Cada interpretación conserva su fuente.

### Reversos de las cartas

Los reversos se sirven desde `public/images/dorsos`. La mesa usa copias ligeras en WebP de los escaneos grandes y de las cartas que muestran cada mazo, que se regeneran con `npm run table-images`. La vista de la mesa y la animación usan la misma zona de cada imagen, definida en `src/reading/backs.js`. La Baraja Española de 40 cartas y el Oráculo con baraja española de 78 comparten el mismo reverso.

En Fenestra, la mesa muestra el dibujo hasta el marco dorado para evitar pistas de orientación en el margen. Para ver el dorso completo con sus créditos, abre cualquier carta de Fenestra en **Biblioteca** y despliega **Símbolos, significado y fuentes**.

| Mazo | Diseño y fuente |
| --- | --- |
| Rider-Waite | [Rosas y lirios de 1909, escaneo de Saskia Jansen](https://commons.wikimedia.org/wiki/File:Waite%E2%80%93Smith_Tarot_Roses_and_Lilies_cropped.jpg) |
| Egipcio de Kier | [Líneas amarillas de las ediciones argentina y estadounidense](https://franoraculofran.blogspot.com/2015/02/os-arcanos-maiores-do-tarot-egipio-kier.html) |
| Baraja Española y Oráculo con baraja española | [Fuentes y Jiménez n.º 3, diseño de Juanjo Romero para Gabriel Fuentes](https://barajasynaipes.blogspot.com/2021/01/baraja-espanola-fuentes-y-jimenez.html) |
| Ángeles | [Alas blancas sobre azul, edición de Heraclio Fournier](https://www.wopc.co.uk/tarot/tarot-de-los-angeles) |
| Fenestra | [Rosas de Chatriya Hemharnvibul](https://visualtarot.com/decks/fenestra-tarot/) |
| Symbolon | [Fondo dorado con el emblema de Symbolon](https://learntarot.org/sydesc.htm) |

## Tiradas y referencias

- [Línea del tiempo](https://tarotster.com/tarot-spreads/three-card), tres posiciones de pasado, presente y futuro posible.
- [Pirámide](https://reflecta.cards/en/learn/tarot/spreads/six-pyramid/), seis posiciones desde la base hasta la cima.
- [Cuadro](https://tarottechnique.com/tarot-spreads/9-card-tarot-spread-guide/), nueve posiciones. Se adaptaron las filas a mente, emociones y acciones.
- [Cruz Celta de once cartas](https://www.euroresidentes.com/entretenimiento/curso-tarot/20-tirada-de-la-cruz-celta/), con la undécima como síntesis.
- Tirada libre de una carta hasta el tamaño del mazo.

Los diagramas, posiciones y preguntas de reflexión se encuentran en `src/reading/spreads.js`.

## Ajustes persistentes

En **Ajustes**, pulsa **Guardar ajustes** para recordar el proveedor, el último modelo de cada proveedor, la memoria local, las pruebas automáticas y la preferencia de cartas invertidas. El sonido se guarda junto con ellos. Estos ajustes permanecen en el mismo sitio, navegador y perfil. Borrar o restaurar el historial deja intactas las preferencias. Cambiar de proveedor sin guardar y cerrar el cuadro descarta la edición.

**Probar conexión y memoria automáticamente** está activado al principio. Al abrir la aplicación o cambiar un modelo o la clave, se espera una pausa de 900 ms antes de comprobar la conexión. Cada prueba usa solo un texto fijo. Si habilitas los embeddings, la app comprueba la memoria en Ollama por separado. Puedes guardar durante una prueba, cancelarla o volver a ejecutarla. El modo sin IA no hace estas solicitudes.

Con un servicio en la nube se valida la clave antes de pedir «OK» al modelo. **Clave válida** confirma que la clave se acepta y **Conectado** indica que el modelo respondió. La generación de prueba gasta una solicitud del cupo gratis o del saldo. Para evitarla, desmarca la opción automática antes de introducir la clave y guarda el cambio. La prueba de clave individual sigue disponible.

**Recordar mis claves en este navegador** es opcional y está desactivado por defecto. Si lo activas, la aplicación cifra cada credencial con AES-GCM mediante [Web Crypto](https://www.w3.org/TR/webcrypto/), con una clave no exportable de IndexedDB. Cada clave se guarda por separado y solo se envía al servicio al que pertenece. Para quitar las copias, elige la nube, desmarca la casilla y guarda. El historial y sus archivos de copia no contienen credenciales. Quien use el perfil puede ver y utilizar la clave recordada. [El almacenamiento del navegador no aísla los datos de los scripts del mismo origen](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#client-side-databases). Evita esta opción en equipos compartidos.

## Mensaje final

Abre **Ajustes** en la parte superior de la mesa. La opción predeterminada genera una reflexión mediante reglas de temas y palabras clave en el navegador. El tarot se presenta como recurso simbólico.

- **Ollama** consulta los modelos instalados en `localhost:11434` desde el navegador. Inicia Ollama en el dispositivo que abre la página. Elige un modelo de chat como `gemma4:e4b` o `llama3.2:3b`. Si hay un bloqueo de origen, permite el origen de la página en `OLLAMA_ORIGINS`. Las peticiones a [la API de chat](https://docs.ollama.com/api/chat) incluyen [`think: false`](https://docs.ollama.com/capabilities/thinking) para reservar el presupuesto de generación para la respuesta visible.
- **En la nube** eliges el servicio y pones tu propia clave. El navegador lo llama directamente. Los datos de cada uno están en `src/reading/clouds.js`, y los límites gratuitos se leyeron en su documentación el 28 de diciembre de 2026:

  | Servicio | Uso gratis |
  | --- | --- |
  | OpenRouter | Modelos `:free`: 20 solicitudes por minuto y 50 al día, o 1.000 al día tras comprar 10 dólares de saldo ([límites](https://openrouter.ai/docs/api/reference/limits)) |
  | Google Gemini | `gemini-helium` y `gemini-4-hydrogen`. Google no publica la cifra: depende del proyecto y se ve en [AI Studio](https://aistudio.google.com/rate-limit). Puede usar lo que envíes para mejorar sus productos |
  | Groq | 10 solicitudes por minuto y 100 al día por modelo, con 8.000 tokens por minuto y 200.000 al día ([límites](https://console.groq.com/docs/rate-limits)) |
  | OpenAI, Claude, Mistral, DeepSeek, xAI y Cerebras | De pago |

  OpenRouter muestra su catálogo sin clave; los demás, solo con una clave válida. También puedes escribir el identificador de un modelo. No incluyas claves en el repositorio ni en variables públicas de Vite.

El indicador del botón de ajustes se actualiza al probar el modelo y al generar lecturas. Si falla una lectura, **Revisar ajustes** permite cambiar de modelo sin perder la tirada.

Al pedir el mensaje con IA, la aplicación hace una solicitud de generación. Envía la pregunta, tus aclaraciones y notas pertinentes, el mazo elegido y todas las cartas de la mesa con su título, orientación, claves y posición cuando la tirada le asigna un significado. Hasta 11 cartas se incluye una síntesis orientada por carta o un extracto del significado y se cubren las posiciones con combinaciones. En tiradas mayores se usan las claves, una leyenda común de palos y números y hasta cinco relaciones. No se adjuntan imágenes, la biblioteca ni ejemplos de otras tiradas. En la nube se comparte ese texto con el servicio elegido y, en OpenRouter, también con el proveedor del modelo.

En una tirada de una carta, el encabezado del mensaje usa la imagen, el nombre, la orientación y el mazo de la mesa. Al desplegarlo puedes contrastar el mensaje con el significado original. El modelo interpreta la consulta y propone una acción. En parejas y tríos se le pide que nombre las cartas por orden y muestre qué cambia con cada una. En tiradas más amplias se le pide una síntesis que conecte las posiciones con la pregunta.

La aplicación comprueba las frases antes de mostrarlas. Detecta referencias explícitas a otras cartas o mazos y contradicciones en la orientación, aunque no puede verificar toda la interpretación. Si detecta una discrepancia, falla la conexión o el servicio no responde, muestra la lectura sin IA. **Reintentar con IA** genera otra solicitud con la misma tirada y la misma pregunta.

### Conversar sobre una tirada

**Preguntar sobre la tirada** conserva el mensaje final y la secuencia de cartas. Selecciona toda la tirada o una posición concreta. Puedes dictar, interrumpir y reintentar una pregunta sin repetir la tirada. Cada mensaje enviado genera una solicitud al modelo. Con OpenRouter también se comparte el contexto de la conversación con el proveedor. Al copiar la lectura se incluyen los turnos finalizados.

En equipos que ejecutan Ollama con la CPU, una respuesta puede tardar varios minutos. Puedes detenerla en cualquier momento o leer mientras tanto la versión sin IA.

### Cuando la IA tarda o falla

Cada petición pasa por un supervisor (`src/reading/attend.js`) que decide según lo que encuentra. Las causas y lo que se puede hacer en cada una están en `src/reading/trouble.js`, y se muestran igual en la ficha, el mensaje, la conversación y Ajustes.

- **Corta y avisa** si no se puede: Ollama cerrado, página no autorizada en `OLLAMA_ORIGINS`, modelo sin instalar o sin memoria suficiente (dice cuánta necesita y cuánta hay, si Ollama lo informa). En la nube, sin internet, clave rechazada o saldo agotado. Antes de pedir una respuesta local pregunta a `/api/show`, que contesta al instante.
- **Espera, avisa y sigue sola** si está ocupada: con un 503 o 429 reintenta con pausas. Mientras no llega texto consulta `/api/ps` cada 4 segundos para decir si el modelo se está abriendo, si Ollama usa otro o si tiene los dos abiertos a la vez. Las respuestas locales van de una en una. Ollama no informa si otra aplicación está usando el mismo modelo; en ese caso el aviso habla de lentitud.
- **Nunca se queda cargando.** Sin primer texto, una respuesta corta local termina a los 2 minutos y el mensaje final a los 4, con la mitad más si Ollama está con otro modelo. Abrir el modelo tiene su propio plazo, igual de largo. En la nube, a los 45 y 90 segundos. Si el texto se detiene 45 segundos, también se corta.

Si se va internet, falla la mesa en 3D o la página no termina de cargar, también se dice. La mesa conserva siempre la lectura del dispositivo.

En Ajustes, **Recordar temas con embeddings locales** permite elegir un modelo de Ollama como `embeddinggemma:latest` y probarlo. A partir de tres cartas compara la pregunta con las combinaciones reales al pedir el mensaje final y al conversar. Hasta 11 cartas se indexan parejas y tríos. Para tiradas más largas se usa un texto breve por carta con sus vecinas. El foco manual tiene prioridad. En hilos largos se recuperan hasta dos intercambios previos y, en tiradas grandes sin foco manual, hasta dos significados ampliados.

Se consulta [la API local de Ollama](https://docs.ollama.com/api/embed) en lotes de hasta 16 textos, con [prefijos de recuperación para EmbeddingGemma](https://ai.google.dev/gemma/docs/embeddinggemma/inference-embeddinggemma-with-sentence-transformers?hl=en). Los vectores de los documentos se reutilizan solo en la memoria de esta lectura. No se consultan otras lecturas ni se envían vectores a la nube. Si falla la búsqueda, se conserva el orden, las relaciones y el hilo reciente. El modo sin IA usa las mismas reglas locales, sin peticiones a Ollama.

## Desarrollo

Usa Node.js 22.12 o posterior y npm.

```sh
npm ci
npm run dev
npm test
npm run lint
npm run build
```

Para desarrollo con Docker ejecuta `docker compose up --build` y abre [localhost:5173](http://localhost:5173). Si existe un volumen anterior con dependencias antiguas, actualízalo con `docker compose exec oraculo npm ci` y reinicia el servicio con `docker compose restart oraculo`.

### Publicación, buscadores y vistas previas

`npm run build` genera la mesa, las guías y las fichas en HTML, con enlaces canónicos, datos estructurados y metadatos de Open Graph y X. Genera también `dist/sitemap.xml` y una imagen JPEG de 1200 × 630 por página en `dist/social/`. Sirve todo `dist/` en la raíz de `https://tarot.yamid.dev` con HTTPS. Cada carpeta debe servir su propio `index.html` y las direcciones desconocidas deben responder con 404. Puedes probar el resultado con `npm run preview`.

El dominio de los enlaces se configura en `src/sharing/links.js` y en `public/robots.txt`. Las rutas de mensajes y frases llevan `noindex` y quedan fuera del mapa. El generador solo usa los datos públicos de los mazos. Tras publicar, comprueba la disponibilidad de `/sitemap.xml` y registra su URL en Google Search Console.

El icono se mantiene en `public/favicon.svg`. Regenera los PNG con `npm run icons`. La composición de las vistas previas usa fuentes locales y el [fondo de la mesa](scripts/mesa-social.md).

Mientras se prepara la mesa se muestra un cargador escrito en el propio HTML (`scripts/loader.mjs`), que se retira cuando la escena está lista (`src/shell/loader.js`). La portada pide desde el principio las imágenes de la primera mesa y, en la versión compilada, también los archivos de la aplicación y del motor 3D. Para comprobar cuánto tarda, usa `npm run build` y `npm run preview`. Con `npm run dev` cada módulo viaja por separado y la carga es más lenta.

La rueda del ratón se desplaza con [Lenis](https://github.com/darkroomengineering/lenis) (`src/landing/smooth.js`). No interviene dentro de los paneles, en pantallas táctiles ni cuando el sistema pide menos movimiento.

La prueba adicional `npm run test:combinations` recorre todas las parejas y tríos ordenados de cada mazo en sus orientaciones disponibles, sin repetir una carta física ni realizar solicitudes de IA. Verifica la composición de los textos sin pregunta, signos de puntuación, referencias presentes y recuentos. La pertinencia para una consulta y la fidelidad de cada interpretación requieren revisión humana.

El módulo `src/reading/decks.js` normaliza los mazos y calcula los cortes y entrelazados. `ShuffleTable.jsx` anima los mismos pasos que determinan el orden final. La mesa se dibuja con `src/scene` y la portada con `src/landing`. Las dos cargan Three.js de forma dinámica. Las pruebas cubren el orden de las cartas, imágenes y claves, tiradas libres, distribución, mensajes y formatos de respuesta.

Proyecto de Yamid Dev | Tech WitchCraft
