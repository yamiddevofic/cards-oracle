import { planets, signNamed, signs, zodiacSources } from './zodiac.js'

export const planetSources = [
  zodiacSources[0],
  ['Regencias y exaltaciones', 'https://en.wikipedia.org/wiki/Essential_dignity'],
  ['Los planetas en la astrología', 'https://en.wikipedia.org/wiki/Planets_in_astrology'],
  ['Órbitas · NASA', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/'],
  zodiacSources[4],
]

// `exalted` is the sign where the tradition finds the planet at its best, and
// `day` the one that carries its name. Only the seven that can be seen without
// a telescope have them. The orbits are those of NASA, rounded.
const planet = (id, name, element, words, exalted, day, orbit, data) =>
  ({ id, name, element, words, exalted: exalted && signNamed(exalted), day, orbit, ...planets[name], ...data })

export const planetList = [
  planet('sol', 'Sol', 'fuego', ['Identidad', 'Vida', 'Brillo'], 'Aries', 'Domingo', 'Visto desde la Tierra, recorre los doce signos en un año.', {
    essence: 'Es usted cuando se siente usted. Habla de quién es, de lo que le da ganas de vivir y de lo que quiere mostrar.',
    light: 'Seguridad, alegría y ganas de hacer las cosas a su manera.',
    shadow: 'Orgullo y necesidad de que todo gire alrededor de uno.',
    card: 'La carta habla de algo que está a la vista o que toca quién es usted.' }),
  planet('luna', 'Luna', 'agua', ['Emoción', 'Memoria', 'Cuidado'], 'Tauro', 'Lunes', 'Le da la vuelta a la Tierra en unos 27 días. Pasa cerca de dos días y medio en cada signo.', {
    essence: 'Es lo que siente aunque no lo diga. Habla de las emociones, los recuerdos, la casa y lo que le da tranquilidad.',
    light: 'Sensibilidad, cariño y buen ojo para saber cómo está el otro.',
    shadow: 'Cambios de ánimo, apego al pasado y miedos que no se cuentan.',
    card: 'La carta habla más de lo que se siente que de lo que se ve.' }),
  planet('mercurio', 'Mercurio', 'aire', ['Palabra', 'Ideas', 'Movimiento'], 'Virgo', 'Miércoles', 'Le da la vuelta al Sol en 88 días.', {
    essence: 'Es la cabeza y la boca: cómo piensa, cómo aprende y cómo dice las cosas. También habla de mensajes, trámites, negocios y viajes cortos.',
    light: 'Agilidad para entender, explicar y resolver.',
    shadow: 'Darle muchas vueltas a todo, malentendidos y palabras que enredan.',
    card: 'La carta habla de una conversación, una noticia o algo que hay que entender.' }),
  planet('venus', 'Venus', 'tierra', ['Afecto', 'Gusto', 'Acuerdo'], 'Piscis', 'Viernes', 'Le da la vuelta al Sol en 225 días.', {
    essence: 'Es lo que le gusta y a quién quiere. Habla del amor, la amistad, la belleza, el placer y lo que considera valioso, también el dinero.',
    light: 'Cariño, buen gusto y facilidad para llevarse bien.',
    shadow: 'Comodidad, celos o decir que sí solo por agradar.',
    card: 'La carta habla de un vínculo, de un gusto o de lo que usted valora.' }),
  planet('marte', 'Marte', 'fuego', ['Impulso', 'Deseo', 'Defensa'], 'Capricornio', 'Martes', 'Le da la vuelta al Sol en 687 días, casi dos años.', {
    essence: 'Es la fuerza con la que va por lo que quiere. Habla del deseo, la rabia, la competencia y la manera de defenderse.',
    light: 'Valentía, energía y decisión.',
    shadow: 'Afán, peleas y pasar por encima de los demás.',
    card: 'La carta habla de moverse, de discutir o de unas ganas muy fuertes.' }),
  planet('jupiter', 'Júpiter', 'fuego', ['Crecimiento', 'Confianza', 'Sentido'], 'Cáncer', 'Jueves', 'Le da la vuelta al Sol en casi 12 años. Pasa cerca de un año en cada signo.', {
    essence: 'Es lo que crece y se abre. Habla de oportunidades, estudios, viajes largos, creencias y buena fortuna.',
    light: 'Optimismo, generosidad y puertas que se abren.',
    shadow: 'Exagerar, prometer de más y confiarse.',
    card: 'La carta habla de algo que se hace más grande o de una oportunidad.' }),
  planet('saturno', 'Saturno', 'tierra', ['Tiempo', 'Límite', 'Madurez'], 'Libra', 'Sábado', 'Le da la vuelta al Sol en unos 29 años y medio. Pasa cerca de dos años y medio en cada signo.', {
    essence: 'Es lo que toma tiempo y cuesta trabajo. Habla de responsabilidades, límites, edad y de lo que queda firme cuando se hace bien.',
    light: 'Paciencia, seriedad y resultados que duran.',
    shadow: 'Dureza, miedo, soledad y sentir que nada alcanza.',
    card: 'La carta habla de una demora, un deber o algo que va en serio.' }),
  planet('urano', 'Urano', 'aire', ['Cambio', 'Libertad', 'Sorpresa'], '', '', 'Le da la vuelta al Sol en 84 años. Pasa unos siete años en cada signo.', {
    essence: 'Es lo que rompe la rutina. Habla de cambios repentinos, ideas distintas y ganas de ser libre.',
    light: 'Originalidad, inventiva y valor para hacer las cosas de otra forma.',
    shadow: 'Rebeldía porque sí, nervios y cambios sin aviso.',
    card: 'La carta habla de una sorpresa o de salirse de lo acostumbrado.' }),
  planet('neptuno', 'Neptuno', 'agua', ['Sueño', 'Inspiración', 'Ilusión'], '', '', 'Le da la vuelta al Sol en cerca de 165 años. Pasa casi 14 años en cada signo.', {
    essence: 'Es lo que se siente pero no se puede tocar. Habla de sueños, fe, arte, compasión y también de engaños.',
    light: 'Imaginación, ternura y conexión con lo espiritual.',
    shadow: 'Confusión, evasión y ver lo que uno quiere ver.',
    card: 'La carta habla de algo que todavía no está claro o que se está idealizando.' }),
  planet('pluton', 'Plutón', 'agua', ['Poder', 'Fondo', 'Renovación'], '', '', 'Le da la vuelta al Sol en 248 años. Su órbita es tan alargada que pasa entre 15 y 26 años en cada signo.', {
    essence: 'Es lo que cambia de raíz. Habla del poder, los secretos, las pérdidas y de volver a empezar después de algo fuerte.',
    light: 'Fuerza para salir de lo difícil y llegar al fondo de las cosas.',
    shadow: 'Control, obsesión y aferrarse a lo que ya terminó.',
    card: 'La carta habla de un final, de algo oculto o de un cambio profundo.' }),
]

export const planetOf = id => planetList.find(entry => entry.id === id) || null
export const planetNamed = name => planetList.find(entry => entry.name === name) || null
// The signs that it rules, by the old tradition or by the modern one.
export const ruledBy = ({ name }) => signs.filter(sign => sign.ruler === name || sign.modern === name)
  .map(sign => ({ sign, modern: sign.modern === name }))
