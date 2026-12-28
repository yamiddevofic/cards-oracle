import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// A panel moves with its own scroll and never drags the page behind it: not
// from its dark surroundings, not when it is short, not when it has ended.
const roomIn = (node, delta) => node.scrollHeight > node.clientHeight + 1
  && (delta < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1)
  && /auto|scroll/.test(getComputedStyle(node).overflowY)

function outsidePanels({ event, deltaY }) {
  const path = event.composedPath()
  const edge = path.findIndex(node => node.localName === 'dialog')
  if (edge < 0) return true
  if (event.type === 'wheel' && !event.ctrlKey && event.cancelable && deltaY
    && !path.slice(0, edge + 1).some(node => node instanceof Element && roomIn(node, deltaY))) event.preventDefault()
  return false
}

// The mouse wheel comes in steps; Lenis turns them into one continuous glide.
// Fingers already glide by themselves, and people who asked their device for
// less motion keep the plain scroll: Lenis honours both.
export const startSmooth = () => new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true, lerp: .11, virtualScroll: outsidePanels })
