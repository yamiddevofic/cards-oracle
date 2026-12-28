// The sign on a disc of its element. U+FE0E asks for the plain glyph and not
// for the coloured emoji.
export default function Glyph({ sign, size = 44 }) {
  return <span className="glyph-disc" data-element={sign.element} aria-hidden="true" style={{ '--size': size + 'px' }}>{sign.glyph + '\uFE0E'}</span>
}
