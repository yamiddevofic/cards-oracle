// Where each deck comes from. Only what a source says goes here; when the
// sources disagree or nobody knows, `unknown` tells it.
const commons = file => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'))
const picture = (file, width, height, alt, caption, credit, original, extension = 'webp') =>
  ({ src: '/images/historia/' + file + '.' + extension, width, height, alt, caption, credit: credit + ' · Wikimedia Commons', href: commons(original) })

const pictures = {
  waite: picture('waite', 560, 834, 'Arthur Edward Waite de perfil, con bigote y traje oscuro', 'Arthur Edward Waite en 1911', 'J. Russell and Sons, dominio público', 'Arthur Waite Author.JPG'),
  smith: picture('smith', 406, 640, 'Pamela Colman Smith sonríe con los brazos cruzados y varios collares', 'Pamela Colman Smith en 1912', 'Revista The Craftsman, dominio público', 'Pamela Colman Smith circa 1912.jpg'),
  jodorowsky: picture('jodorowsky-2024', 1920, 1080, 'Alejandro Jodorowsky firma libros en una mesa de Fnac en 2024', 'Alejandro Jodorowsky en una firma de libros, 2024', 'ManoSolo13241324, CC0 1.0', 'Alejandro Jodorowsky 2024.jpg', 'jpg'),
  yoav: picture('yoav-ben-dov-2008', 288, 337, 'Retrato de Yoav Ben-Dov junto a un paisaje, en 2008', 'Yoav Ben-Dov en 2008', 'Yoav Ben-Dov, CC BY-SA 3.0', 'Yoav2008.jpg', 'jpg'),
  solaBusca: picture('sola-busca', 330, 612, 'Una figura carga un haz de espadas junto a un escudo', 'Una carta de espadas del Sola Busca, de 1491. Cuatro siglos antes ya contaba una escena.', 'Autor desconocido, dominio público', 'Sola Busca tarot card 70.jpg'),
  gebelin: picture('court-de-gebelin', 560, 780, 'Grabado de Antoine Court de Gébelin dentro de un óvalo', 'Antoine Court de Gébelin en un grabado de 1784', 'Según André Pujos, dominio público', 'Antoine-court-de-gebelin-pujos-huot-1784.jpg'),
  etteilla: picture('etteilla', 560, 742, 'Grabado de Etteilla escribiendo en su mesa de trabajo', 'Etteilla en su mesa de trabajo, en 1790', 'Autor desconocido, dominio público', 'Etteilla, PA04226.jpg'),
  falconnier: picture('falconnier', 438, 878, 'Una sacerdotisa sentada entre dos columnas egipcias', 'La segunda lámina de Falconnier, de 1896. Compárela con La Sacerdotisa de Kier.', 'Maurice Otto Wegener, CC0', 'Egyptian Tarot (Falconnier) 02.png'),
  mamluk: picture('naipe-mameluco', 420, 798, 'Naipe alargado con una copa entre adornos y letras árabes', 'Naipe de copas hecho hacia 1500, del palacio Topkapi de Estambul', 'Dominio público', 'Second deputy of Cups (Nāʾib thanī Tūmān).jpg'),
  ayet: picture('naipes-1574', 330, 568, 'Lámina con naipes de oros, copas, espadas y bastos del siglo XVI', 'Naipes de Phelippe Ayet, un modelo de 1574 hallado en Madrid', 'Dominio público', 'Lamina del libro, Museo español de antigüedades (1873).jpg'),
  fournier: picture('fournier', 560, 792, 'Heraclio Fournier, mayor, sentado al aire libre con traje oscuro', 'Heraclio Fournier hacia 1915', 'Enrique Guinea, dominio público', 'Heraclio Fournier, retrato - fotografía de Enrique Guinea Maquíbar.jpg'),
  hierarchy: picture('jerarquia', 960, 584, 'Un cielo en forma de cúpula con ángeles sentados en círculos', 'Los coros de ángeles pintados por Francesco Botticini hacia 1475', 'Dominio público', 'Francesco Botticini - The Assumption of the Virgin.jpg'),
  choirs: picture('nueve-coros', 428, 650, 'Icono dorado con nueve grupos de ángeles en tres filas', 'Icono griego de los nueve órdenes, quizá del siglo XVIII', 'Autor desconocido, dominio público', 'Nine orders of angels.jpeg'),
  seraphs: picture('serafines', 382, 450, 'Dos ángeles rojos de seis alas junto al trono', 'Dos serafines de seis alas en un libro de oraciones francés del siglo XIV', 'Dominio público', 'Seraphim - Petites Heures de Jean de Berry.jpg'),
  zodiacMucha: picture('mucha-zodiaco', 560, 784, 'Mujer de perfil con el pelo suelto y los signos del zodiaco alrededor', 'Zodiaco, de Alphonse Mucha. Líneas curvas, flores y un marco que hace parte del dibujo.', 'Alphonse Mucha, dominio público', 'Alphonse Mucha - Zodiac.jpg'),
  dance: picture('mucha-danza', 560, 910, 'Una mujer baila envuelta en telas rojizas', 'La danza, de Alphonse Mucha, 1898', 'Alphonse Mucha, dominio público', 'Alfons Mucha - 1898 - Dance.jpg'),
  zodiac: picture('zodiaco', 960, 764, 'Grabado antiguo con los doce signos del zodiaco', 'Los doce signos en un grabado alemán del siglo XVI', 'Autor desconocido, dominio público', 'Zodiac German Woodcut.jpg'),
}

const wiki = (name, page, lang = 'en') => [name + ', Wikipedia', 'https://' + lang + '.wikipedia.org/wiki/' + page]
const waiteSmith = wiki('Tarot Rider-Waite', 'Rider%E2%80%93Waite_Tarot')
const smithLife = wiki('Pamela Colman Smith', 'Pamela_Colman_Smith')
const spanishDeck = wiki('Baraja española', 'Baraja_espa%C3%B1ola', 'es')
const cartomancy = wiki('Cartomancia', 'Cartomancy')
const fuentes = ['Baraja Fuentes y Jiménez, con una nota de su diseñador', 'https://barajasynaipes.blogspot.com/2021/01/baraja-espanola-fuentes-y-jimenez.html']

export const deckStories = {
  'rider-waite': {
    when: 'Londres, 1909',
    lead: 'Es el tarot más usado del mundo. Se hizo famoso porque cada una de sus 78 cartas cuenta una escena que se entiende con solo mirarla.',
    facts: [['Autores', 'Arthur Edward Waite y Pamela Colman Smith'], ['Editorial', 'William Rider & Son'], ['Cartas', '78: 22 arcanos mayores y 56 menores']],
    chapters: [
      ['Cómo nació', 'En 1909, el escritor Arthur Edward Waite le encargó un tarot nuevo a la artista Pamela Colman Smith. Los dos se conocían de la Golden Dawn, un grupo inglés que estudiaba magia y símbolos. La editorial William Rider & Son lo publicó en Londres en diciembre de ese año.', 'De ahí viene el nombre: Rider por la editorial y Waite por el autor. A ella no la nombraron. Por eso hoy mucha gente le dice Rider-Waite-Smith.'],
      ['Qué tenía de nuevo', 'Casi todos los tarots anteriores ponían en las cartas numeradas solo las copas, las espadas o las monedas. Smith dibujó personas y situaciones en todas. Así, un Tres de Espadas ya no era contar tres espadas: era ver un corazón herido.', 'Había una excepción muy antigua, el Sola Busca, hecho en Italia en 1491. El Museo Británico recibió fotos de esas cartas en 1907, y es probable que Smith y Waite las vieran.'],
      ['Un cambio que todavía se nota', 'Waite cambió de lugar la Fuerza y la Justicia. Quería que coincidieran con Leo y Libra, los signos que la Golden Dawn les daba. Por eso aquí la Fuerza es la 8 y la Justicia la 11, al revés que en muchos tarots antiguos.'],
      ['Las cartas de esta mesa', 'Las ilustraciones son las de 1909. El dorso de rosas y lirios es el de la primera impresión, que tuvo muy pocas copias. Hoy se calcula que hay más de cien millones de ejemplares en el mundo.'],
    ],
    people: [
      { name: 'Pamela Colman Smith', life: '1878 – 1951', role: 'La artista', picture: pictures.smith, text: 'Nació en Londres y pasó parte de su niñez en Jamaica. Trabajó en teatro, ilustró más de veinte libros y publicó cuentos jamaiquinos. Sus amigos le decían Pixie.' },
      { name: 'Arthur Edward Waite', life: '1857 – 1942', role: 'El autor', picture: pictures.waite, text: 'Nació en Brooklyn y creció en Inglaterra. Escribió sobre magia, cábala y masonería, y también el libro que acompaña a estas cartas.' },
    ],
    gallery: [pictures.solaBusca],
    sources: [waiteSmith, smithLife, wiki('A. E. Waite', 'A._E._Waite'), wiki('Tarot Sola Busca', 'Sola_Busca_tarot')],
  },
  egipcio: {
    when: 'Buenos Aires, mediados del siglo XX',
    lead: 'Parece salido de un templo egipcio, pero es argentino. Fue el primer tarot creado en América Latina y sigue siendo uno de los más queridos en español.',
    facts: [['Autor', 'Jesús Iglesias Janeiro'], ['Editorial', 'Kier, de Buenos Aires'], ['Cartas', '78: 22 arcanos mayores y 56 menores sin palos']],
    chapters: [
      ['Cómo nació', 'Lo ideó Jesús Iglesias Janeiro, un escritor español que publicaba en Argentina. Las cartas acompañaban su libro «La cábala de predicción», de la Editorial Kier. En la edición de 1955 venían al final, en hojas de cartón, para recortarlas y armar el mazo.'],
      ['¿Es del antiguo Egipto?', 'No. El tarot nació en Italia en el siglo XV, como un juego de cartas. La idea de que venía de Egipto apareció en 1781, cuando el francés Antoine Court de Gébelin la escribió sin tener pruebas. A la gente le encantó y muchos la repitieron.'],
      ['De dónde salieron los dibujos', 'En 1896, el francés Robert Falconnier publicó veintidós láminas de estilo egipcio dibujadas por Maurice Otto Wegener. Kier siguió ese camino y agregó los arcanos menores.'],
      ['Cómo está hecha cada lámina', 'Cada carta tiene tres partes: arriba el espíritu, en el centro la mente o el sentir, y abajo lo del día a día. Los arcanos menores no usan oros, copas, espadas ni bastos. Cada uno tiene su nombre, como «El Labrador», y van del 23 al 78.'],
      ['Hasta dónde llegó', 'Este mazo inspiró otros tarots latinoamericanos, como el de Samael Aun Weor en Colombia y el de Rodolfo Benavides en México. En 1984 salió en inglés en Estados Unidos.'],
    ],
    people: [
      { name: 'Antoine Court de Gébelin', life: '1725 – 1784', role: 'Quien habló primero de Egipto', picture: pictures.gebelin, text: 'Estudioso francés. En su obra «El mundo primitivo» dijo que el tarot guardaba la sabiduría de los sacerdotes egipcios. Hoy se sabe que no fue así.' },
    ],
    gallery: [pictures.falconnier],
    unknown: 'Las fuentes no se ponen de acuerdo en el año: unas dicen 1947 y otras hablan de los años cincuenta. Tampoco encontramos un retrato de Iglesias Janeiro que se pueda usar libremente.',
    sources: [wiki('Tarot egipcio', 'Tarot_Egipcio', 'es'), ['Reseña de «El esoterismo occidental en Iberoamérica», revista Magallánica', 'http://fh.mdp.edu.ar/revistas/index.php/magallanica/article/view/10138/10340'], ['El Tarot Egipcio de Editorial Kier, De Tarot Estudio', 'https://www.detarotestudio.es/tarot-egipcio-editorial-kier-la-cabala-de-prediccion/'], wiki('Antoine Court de Gébelin', 'Antoine_Court_de_G%C3%A9belin'), ['Egipcios Kier, Aeclectic Tarot', 'https://www.aeclectic.net/tarot/cards/egipcios-kier/']],
  },
  'baraja-espanola': {
    when: 'España, desde el siglo XIV',
    lead: 'La misma baraja con la que se juega en familia lleva siglos usándose para leer. Es la más antigua de esta mesa.',
    facts: [['Origen', 'Naipes árabes que llegaron a España'], ['Diseño de esta edición', 'Juanjo Romero, para Gabriel Fuentes'], ['Cartas', '40: diez de oros, copas, espadas y bastos']],
    chapters: [
      ['De dónde viene', 'Los naipes llegaron a Europa desde el mundo árabe. Una baraja que se guarda en el palacio Topkapi, en Estambul, ya tenía monedas, copas, espadas y palos de polo. En España nadie jugaba polo, así que esos palos se volvieron bastos.', 'También la palabra viajó: en Cataluña se hablaba de «naip» hacia 1370.'],
      ['Un secreto en el marco', 'Mire la línea que rodea cada carta. En oros está completa, en copas tiene un corte, en espadas dos y en bastos tres. Se llama pinta, y permite saber el palo con solo asomar el borde.'],
      ['Del juego a la lectura', 'Leer las cartas también es una costumbre vieja. En 1556, el sacerdote Martín de Azpilcueta ya la condenaba en un manual para confesores. Si la prohibía, es porque la gente lo hacía.'],
      ['El viaje a América', 'La baraja cruzó el mar con soldados, comerciantes y colonos. Por eso hoy se juega con ella desde México hasta la Patagonia.'],
      ['Las cartas de esta mesa', 'Son de la baraja Fuentes y Jiménez. En el as de oros hay una frase en latín. Su diseñador contó qué dice: «Gabriel Fuentes me hizo, Juan José me dibujó».'],
    ],
    people: [
      { name: 'Heraclio Fournier', life: '1849 – 1916', role: 'El impresor que le dio su cara de hoy', picture: pictures.fournier, text: 'Nació en Burgos y abrió su taller en Vitoria en 1870. Encargó a Emilio Soubrier y a Ignacio Díaz de Olano los dibujos que casi todo el mundo reconoce como la baraja española.' },
    ],
    gallery: [pictures.mamluk, pictures.ayet],
    unknown: 'No sabemos en qué año se imprimió la baraja Fuentes y Jiménez. Quien la catalogó tampoco pudo fecharla.',
    sources: [spanishDeck, ['La baraja española, The World of Playing Cards', 'https://www.wopc.co.uk/spain/'], wiki('Naipes Heraclio Fournier', 'Naipes_Heraclio_Fournier', 'es'), cartomancy, fuentes],
  },
  oraculo: {
    when: 'Dos barajas en una',
    lead: 'Se arma juntando dos barajas españolas. Casi todos los naipes aparecen dos veces, y cada copia dice algo distinto.',
    facts: [['Base', 'Dos barajas españolas'], ['Cartas', '78, marcadas como I y II'], ['Cómo se distinguen', 'Por la serie a la que pertenece cada copia']],
    chapters: [
      ['Qué es', 'No es un mazo antiguo con un autor famoso. Es una forma de leer con naipes comunes: se unen dos barajas de cuarenta cartas. Así, el Dos de Oros de la primera serie y el de la segunda no dan el mismo mensaje.', 'Dos cartas no se repiten: la Sota de Oros y el Caballo de Copas. Son las figuras que representan a quien consulta. Por eso quedan 78, las mismas que un tarot.'],
      ['La tirada de seis líneas', 'El tratado propone mezclar las cartas en los dos sentidos, hacer un corte con la mano izquierda y tomar 42. Se forman seis montones de siete; una carta superior de cada montón pasa a un séptimo montón, de modo que quedan siete montones de seis. Luego se arma una línea con una carta de cada montón, dos más con dos cartas de cada montón y tres finales con las 21 restantes.', 'El tablero resultante tiene seis líneas de siete. Se lee de derecha a izquierda y se enlazan las claves de la primera línea para construir el sentido; si no basta, se observan las columnas paralelas empezando por la derecha. En esta mesa, la extensión clásica conserva las 42 cartas y el orden del tablero final. Las claves de cada copia se matizan con la orientación y las cartas vecinas. El propio tratado presenta la cartomancia como recreación, no como certeza sobre el porvenir.'],
      ['Leer con naipes comunes', 'Usar cartas de juego para consultar es una costumbre de siglos. En Italia, Francesco Marcolini publicó en 1540 un libro para responder preguntas con naipes. En España, un manual de 1556 ya condenaba esa práctica.'],
      ['El primer profesional conocido', 'En 1770, el francés Jean-Baptiste Alliette publicó un libro para leer con una baraja común. Firmaba como Etteilla, que es su apellido escrito al revés. Es el primero del que se sabe que vivió de leer las cartas.'],
      ['Las cartas de esta mesa', 'Los palos conservan sus asociaciones con lo material, los afectos, los conflictos y el trabajo. Cada copia tiene una lectura actual de La Mesa Roja, acompañada ahora por las claves y los matices históricos del tratado de cartomancia.'],
    ],
    people: [
      { name: 'Etteilla', life: '1738 – 1791', role: 'El primer cartomante profesional', picture: pictures.etteilla, text: 'Se llamaba Jean-Baptiste Alliette y vendía semillas en París. Primero enseñó a leer con naipes comunes y después publicó su propio tarot.' },
    ],
    gallery: [pictures.ayet],
    unknown: 'No encontramos quién fue la primera persona en unir dos barajas para leer, ni cuándo. Tampoco pudimos identificar al fabricante de estos naipes.',
    sources: [cartomancy, wiki('Etteilla', 'Etteilla'), spanishDeck],
  },
  angel: {
    when: 'España, siglo XXI',
    lead: 'Aunque se llame tarot, funciona como un oráculo. No tiene arcanos ni palos: cada carta es un ángel u otro ser con su propio mensaje.',
    facts: [['Autora', 'Rosa Elena Ortega'], ['Ilustrador', 'Luis Royo'], ['Fabricante', 'Naipes Heraclio Fournier'], ['Cartas', '78 figuras, sin arcanos ni palos']],
    chapters: [
      ['Quiénes lo hicieron', 'Rosa Elena Ortega creó el mazo y Luis Royo lo ilustró. Royo nació en 1954 en Olalla, un pueblo de Teruel, y es conocido por sus dibujos de fantasía. Por eso estos ángeles tienen tanta luz, telas y movimiento.'],
      ['El orden de los ángeles', 'El mazo empieza por los serafines, los querubines y los tronos. Ese orden es muy antiguo. Lo escribió hacia el siglo V o VI un autor que firmaba como Dionisio Areopagita. Él repartió a los ángeles en nueve coros, en tres grupos de tres.', 'Los serafines son los más cercanos a Dios. Los ángeles, al final de la lista, son los más cercanos a las personas.'],
      ['No todos son ángeles', 'Después de los coros y los arcángeles aparecen hadas, gnomos y un cupido. También hay figuras para lo difícil, como los celos, la envidia y los ángeles caídos.'],
    ],
    people: [],
    gallery: [pictures.hierarchy, pictures.choirs, pictures.seraphs],
    unknown: 'La ficha que consultamos fecha esta edición en 2016. No sabemos si hubo una anterior. No pusimos retratos de sus autores porque no encontramos fotos de uso libre.',
    sources: [['Tarot de los Ángeles, The World of Playing Cards', 'https://www.wopc.co.uk/tarot/tarot-de-los-angeles'], wiki('Luis Royo', 'Luis_Royo', 'es'), wiki('Jerarquía de los ángeles', 'Hierarchy_of_angels'), wiki('Los ángeles en el cristianismo', 'Christian_angelology')],
  },
  fenestra: {
    when: 'Estados Unidos, 2006',
    lead: 'Fenestra quiere decir «ventana» en latín. Cada carta tiene un marco, como si usted se asomara a la escena desde adentro de una casa.',
    facts: [['Autora', 'Chatriya Hemharnvibul'], ['Editorial', 'U.S. Games Systems'], ['Cartas', '78, con la estructura de Rider-Waite']],
    chapters: [
      ['Quién lo hizo', 'Lo ilustró la artista tailandesa Chatriya Hemharnvibul y lo publicó U.S. Games Systems en 2006. Ese mismo año salió otro mazo con dibujos suyos, las Wiccan Cards.'],
      ['Las mismas escenas con otros ojos', 'Sigue las escenas del tarot de 1909 que dibujó Pamela Colman Smith. Por eso, si usted conoce Rider-Waite, ya sabe leer Fenestra: los significados son los mismos. Lo que cambia es el ambiente, más suave y soñador.'],
      ['A qué se parece su estilo', 'La editorial habla de art déco, Egipto, mitología y manga japonés. Una reseña también le ve líneas curvas, hojas y flores del art nouveau, el estilo de los carteles de Alphonse Mucha.'],
      ['Las ventanas', 'Los arcanos mayores tienen un marco y los menores otro. Fíjese en él: ayuda a reconocer de un vistazo qué clase de carta salió.'],
    ],
    people: [
      { name: 'Pamela Colman Smith', life: '1878 – 1951', role: 'La artista de las escenas originales', picture: pictures.smith, text: 'Dibujó el tarot de 1909 que Fenestra vuelve a contar. Sin sus escenas, este mazo no existiría.' },
    ],
    gallery: [pictures.zodiacMucha, pictures.dance],
    unknown: 'Hay muy pocos datos publicados sobre la vida de Chatriya, y no encontramos un retrato de uso libre. Los carteles de Mucha están aquí solo para comparar el estilo.',
    sources: [['Fenestra Tarot, Aeclectic Tarot', 'https://www.aeclectic.net/tarot/cards/fenestra/'], waiteSmith, wiki('Alphonse Mucha', 'Alphonse_Mucha')],
  },
  symbolon: {
    when: 'Alemania, 1993',
    lead: 'No es un tarot. Es un juego de 78 escenas que parte de una idea sencilla: dentro de cada persona conviven doce personajes.',
    facts: [['Autores', 'Peter Orban e Ingrid Zinnel'], ['Ilustradora', 'Thea Weller'], ['Primera editorial', 'AGM Müller'], ['Cartas', '78: doce personajes y 66 encuentros']],
    chapters: [
      ['Cómo nació', 'Peter Orban e Ingrid Zinnel trabajaban a la vez con la terapia y la astrología. Querían que alguien pudiera entender su carta astral mirando imágenes, sin aprender fórmulas. Le pidieron los dibujos a la artista Thea Weller.'],
      ['Los doce de adentro', 'Cada signo del zodiaco es un personaje: uno pelea, otro cuida, otro pone orden. Todos viven en usted, aunque a unos los conozca más que a otros. Las otras 66 cartas muestran qué pasa cuando dos de ellos se encuentran.', 'La cuenta es exacta: doce personajes y todas las parejas posibles entre ellos dan 78.'],
      ['El juego de los recuerdos', 'Así lo llama su editorial. La idea no es adivinar el futuro, sino acordarse de cosas de uno mismo que estaban olvidadas. Por eso cada escena se puede mirar como problema, como camino o como resultado.'],
      ['Cómo reconocer una carta', 'Las originales no traen título. Arriba están los signos y abajo sus planetas. Con esas cuatro marcas se sabe quiénes se encuentran.'],
    ],
    people: [],
    gallery: [pictures.zodiac],
    unknown: 'No encontramos retratos de uso libre de sus autores. Algunas páginas hablan de 1983, pero las fichas del mazo dan 1993 como año de publicación.',
    sources: [['Los creadores y la idea, Symbolon.cards', 'https://symbolon.cards/?view=article&id=26%3Aintroduction-2&catid=2%3Auncategorised'], ['Symbolon Karten, Königsfurt-Urania', 'https://www.koenigsfurt-urania.com/product-author/orban-peter/'], ['Symbolon Deck, Aeclectic Tarot', 'https://www.aeclectic.net/tarot/cards/symbolon/']],
  },
}

export const storyPath = key => '/mazos/' + key + '/'

deckStories.marsella = {
  when: 'Italia, siglo XV · Marsella, 1760–2010',
  lead: 'Este mazo sigue el modelo de Nicolas Conver, impreso en Marsella en 1760 y restaurado por Yoav Ben-Dov. «De Marsella» nombra una tradición de imágenes, no un solo mazo.',
  facts: [['Modelo','Nicolas Conver, 1760'],['Restauración','Dr. Yoav Ben-Dov'],['Cartas','78: 22 mayores y 56 menores'],['Imágenes','CBD Tarot de Marseille · CC BY-NC-SA 3.0']],
  chapters: [
    ['Primero fue un juego','El tarot apareció en el norte de Italia hacia mediados del siglo XV como juego de naipes. Sus triunfos se sumaron a los cuatro palos y se jugaba con las 78 cartas. Con el tiempo, impresores de distintas ciudades conservaron y modificaron familias de dibujos. La lectura adivinatoria y las interpretaciones esotéricas llegaron después; no son el origen documentado de estas cartas.'],
    ['Tarocchi Appropriati: jugar con versos','En la Italia de los siglos XVI y XVII también se practicaba el «Tarocchi Appropriati», un pasatiempo de salón que emparejaba un triunfo —como La Papisa, La Estrella o La Templanza— con una persona real de la corte para describirla mediante sonetos o poemas breves.', 'Funcionaba como un ejercicio de ingenio verbal entre el halago cortesano, el humor y la sátira amable. Historiadores como Michael Dummett señalan esta costumbre como una prueba de que, en el Renacimiento, las cartas no tenían un significado ocultista o adivinatorio fijo: eran imágenes abiertas a la inventiva literaria de quien escribía.'],
    ['Una tradición, no una ciudad de origen','«Tarot de Marsella» se usa desde la década de 1830 para agrupar mazos franceses de palos latinos —bastos, copas, oros y espadas— y un repertorio de triunfos parecido. Muchos se imprimieron en Marsella y el sureste de Francia, pero la Biblioteca Nacional de Francia considera probable que Lyon haya sido cuna del modelo. Por eso hay versiones tempranas hechas en otras ciudades que hoy se estudian dentro de la tradición marsellesa.'],
    ['Un rastro temprano: Vachier y Noblet','La BnF cataloga como de 1639 un tarot completo de 78 cartas hecho en Marsella por Philippe Vachier. Sus cartas se grabaron en madera y se colorearon con plantillas. La edición apareció en una subasta en 2023 y entró en las colecciones de la BnF en 2025. Antes de ese hallazgo, el modelo temprano más conocido era el de Jean Noblet, un maestro naipero que trabajó en París hacia 1650: su mazo también se considera del tipo marsellés.'],
    ['Payen y los talleres que transmitían los dibujos','En 1743, el cartier Jean-Pierre Payen imprimió en Aviñón otro tarot de esta familia. La BnF señala que para hacerlo parecen haberse reutilizado matrices de madera del juego de Vachier. Era una práctica de taller: los bloques podían durar décadas y pasar entre impresores, mientras el color se aplicaba a mano con plantillas.'],
    ['Nicolas Conver, el modelo de este mazo','En 1760, Nicolas Conver puso en marcha su taller en la rue d’Aubagne de Marsella y grabó una de las versiones más influyentes del tarot. Sus 78 cartas, impresas en madera y coloreadas al estarcido, son la referencia de estas ilustraciones. Conver y sus herederos siguieron publicando el mazo durante más de un siglo. No sabemos mucho de su vida personal; su nombre sobrevivió por las cartas y el taller.'],
    ['De la imprenta artesanal a la popularidad','Desde 1880, la casa Camoin —continuadora del taller de Conver— adaptó la producción a la imprenta industrial: dejó los bloques de madera y redujo la paleta de colores. En 1930, Paul Marteau, director de la casa Grimaud, publicó el «Ancien Tarot de Marseille», basado en Conver. Esa edición difundió ampliamente esta imagen del mazo y reforzó su lectura simbólica y adivinatoria.'],
    ['Restauraciones y maneras de leer','En los años noventa, Alejandro Jodorowsky y Philippe Camoin prepararon otra restauración del modelo. Yoav Ben-Dov, que había estudiado tarot y psicomagia con Jodorowsky, restauró y publicó el CBD Tarot de Marseille entre 2008 y 2010; es la edición ilustrada aquí. Su «lectura abierta» invita a mirar primero la imagen completa, los detalles visibles y la relación entre cartas, en vez de asignarle a cada carta una definición fija.'],
    ['Qué mirar en la tradición marsellesa','Los 22 triunfos forman una secuencia propia; La Justicia lleva el VIII y La Fuerza el XI, y Le Mat (El Loco) suele ir sin número. Las 56 cartas menores se dividen en cuatro palos de catorce: diez numeradas y cuatro figuras. En muchas versiones antiguas, las numeradas no cuentan una escena con personajes: muestran los emblemas del palo organizados en patrones. Para leerlas, se observan el número, la disposición, el color y la repetición de formas, además de cómo una carta conversa con las vecinas. Los detalles cambian entre ediciones, así que no hay una única lámina que represente toda la tradición.'],
  ],
  people: [
    { name: 'Philippe Vachier', life: 'Activo en Marsella entre 1632 y 1668', role: 'Cartier del mazo fechado en 1639', text: 'La Biblioteca Nacional de Francia conserva un tarot completo firmado por Vachier. Es el mazo marsellés más antiguo conocido que se haya producido en Marsella. El hallazgo permitió documentar mejor a un impresor del que antes no se conocían otros juegos.' },
    { name: 'Jean Noblet', life: 'París, hacia 1650', role: 'Impresor de un modelo temprano', text: 'Fue un maestro naipero parisino. Su tarot es una de las versiones antiguas que hoy se incluyen en el tipo marsellés, aunque se imprimió fuera de Marsella. Sus figuras ayudan a ver cuánto del repertorio ya estaba establecido antes de la célebre edición de Conver.' },
    { name: 'Jean-Pierre Payen', life: '1683 – activo hasta 1757', role: 'Cartier entre Marsella y Aviñón', text: 'Nació en Marsella y trabajó en Aviñón. Imprimió un tarot en 1743; los registros de la BnF indican que para ese mazo parecen haberse reutilizado matrices de madera asociadas a Vachier.' },
    { name: 'Nicolas Conver', life: 'Taller establecido en 1760', role: 'Cartier del modelo de esta edición', text: 'Abrió su fábrica de naipes en el número 8 de la rue d’Aubagne, en Marsella. Su tarot se volvió una de las referencias más influyentes de la tradición. Sus moldes de madera siguieron en uso y el mazo tuvo varias reimpresiones. Hay pocos datos biográficos sobre él; su legado más visible es el propio juego.' },
    { name: 'Paul Marteau', life: 'Edición de 1930', role: 'Editor que popularizó el modelo', text: 'Al frente de la casa Grimaud, publicó el «Ancien Tarot de Marseille», inspirado en el Conver. La tirada hizo que muchas personas conocieran estas figuras y colores, y ayudó a fijar una versión muy difundida durante el siglo XX.' },
    { name: 'Alejandro Jodorowsky', life: 'Nació en 1929', role: 'Lector y restaurador', picture: pictures.jodorowsky, text: 'Artista, escritor y cineasta chileno-francés, llevó el tarot de Marsella a nuevas lecturas simbólicas y terapéuticas. En los años noventa colaboró con Philippe Camoin en una restauración de la tradición. Yoav Ben-Dov estudió con él en París.' },
    { name: 'Philippe Camoin', life: 'Restauración de los años noventa', role: 'Cartier y restaurador', text: 'Su familia continuó el taller de Conver y publicó el tarot de Marsella desde finales del siglo XIX. Junto con Jodorowsky preparó una restauración moderna del mazo, reuniendo su experiencia familiar en la imprenta con el estudio de las imágenes.' },
    { name: 'Yoav Ben-Dov', life: '1957 – 2016', role: 'Restaurador del CBD Tarot', picture: pictures.yoav, text: 'Filósofo de la ciencia y profesor israelí. Estudió tarot y psicomagia con Jodorowsky en París, restauró y publicó el CBD Tarot de Marseille entre 2008 y 2010, y desarrolló una forma de lectura abierta centrada en lo que se ve y en las conexiones de una tirada.' },
  ], gallery: [], unknown: 'De varios cartiers antiguos se conservan pocos datos personales y no se conocen retratos históricos fiables. Las cartas, firmas y registros de talleres son la principal evidencia de su trabajo.', sources: [
    ['Bibliothèque nationale de France · hallazgo del tarot de Philippe Vachier y cronología','https://www.bnf.fr/fr/un-tarot-qui-rebat-les-cartes-collections'],
    ['Michael Dummett · historiador del juego del tarot','https://en.wikipedia.org/wiki/Michael_Dummett'],
    ['Historia del tarot como juego de cartas','https://es.wikipedia.org/wiki/Tarot'],
    ['BnF · ficha del tarot de Vachier de 1639','https://catalogue.bnf.fr/ark:/12148/cb48655227f'],
    ['Ministerio de Cultura de Francia · ficha de colección del tarot de Conver','https://pop.culture.gouv.fr/notice/joconde/M0277000850'],
    ['Yoav Ben-Dov · biografía y método de lectura','https://cbdtarot.com/about/'],
    ['Yoav Ben-Dov · otras ediciones modernas de Marsella','https://cbdtarot.com/the-book/table-of-contents/new-marseille-decks/'],
    ['Yoav Ben-Dov · licencia y créditos del CBD Tarot','https://cbdtarot.com/about/share-and-use/'],
  ],
}

export const storyPictures = [...new Set(Object.values(deckStories).flatMap(({ people, gallery }) => [...people.map(one => one.picture).filter(Boolean), ...gallery]))]
