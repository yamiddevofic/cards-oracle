import Astrology from './Astrology'
import Decks from './Decks'
import Kabbalah from './Kabbalah'
import Numerology from './Numbers'

const sections = { astrologia: Astrology, numerologia: Numerology, khabala: Kabbalah, mazos: Decks }

// What can be consulted without a reading. A card or a profile can open it at
// one sign, one number, one letter or one deck. From one thing to another each
// explanation lies over the one before, which is still there on the way back.
export default function Atlas({ trail, leave, ...props }) {
  return trail.map(({ section, start }, i) => {
    const Section = sections[section]
    return <Section key={i + section + start} start={start || undefined} leave={leave} {...props}/>
  })
}
