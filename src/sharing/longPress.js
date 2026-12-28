// Some touch browsers dispatch a long press as a regular click. Only fill in
// a missing selection, leaving platform menus, handles and scrolling intact.
function selectSentence(paragraph, x, y) {
  const selection = window.getSelection()
  if (!selection?.isCollapsed || !paragraph.isConnected) return
  const caret = document.caretPositionFromPoint?.(x, y) || document.caretRangeFromPoint?.(x, y)
  const node = caret?.offsetNode || caret?.startContainer
  if (node?.nodeType !== Node.TEXT_NODE || !paragraph.contains(node)) return
  const sentences = new Intl.Segmenter('es', { granularity: 'sentence' }).segment(node.data)
  const sentence = sentences.containing(caret.offset ?? caret.startOffset)
  if (!sentence?.segment.trim()) return
  selection.setBaseAndExtent(node, sentence.index, node, sentence.index + sentence.segment.length)
}

export function listenForLongPress() {
  if (!Intl.Segmenter || !navigator.maxTouchPoints) return () => {}
  let start, frame
  function cancel() {
    start = null
    cancelAnimationFrame(frame)
  }
  function down(event) {
    cancel()
    if (event.pointerType !== 'touch' || !event.isPrimary || !window.getSelection()?.isCollapsed) return
    const paragraph = event.target.closest('[data-quote] p, [data-quote] blockquote, p[data-quote], blockquote[data-quote]')
    if (!paragraph || event.target.closest('a, button, summary, .personal, [data-no-quote]')) return
    start = { paragraph, x: event.clientX, y: event.clientY, time: event.timeStamp }
  }
  function up(event) {
    if (!start) return
    const { paragraph, x, y, time } = start
    start = null
    if (event.timeStamp - time < 550 || Math.hypot(x - event.clientX, y - event.clientY) > 10) return
    frame = requestAnimationFrame(() => selectSentence(paragraph, x, y))
  }
  const handlers = { pointerdown: down, pointerup: up, pointercancel: cancel, contextmenu: cancel, scroll: cancel }
  for (const [event, handler] of Object.entries(handlers)) document.addEventListener(event, handler, true)
  return () => {
    cancel()
    for (const [event, handler] of Object.entries(handlers)) document.removeEventListener(event, handler, true)
  }
}
