import { useEffect, useRef } from 'react'
import { CircleAlert, CloudCheck, Wifi, WifiOff } from 'lucide-react'

const icons = { offline: WifiOff, online: Wifi, account: CloudCheck, plain: CircleAlert }

// Something that happened to the table itself, not to an answer. It is above
// any open panel, asks for nothing and leaves by itself.
export default function Toast({ icon = 'plain', title, text, done }) {
  const ref = useRef(null)
  const leave = useRef(done)
  const Icon = icons[icon]
  useEffect(() => { leave.current = done })
  useEffect(() => {
    ref.current.showPopover?.()
    const timer = setTimeout(() => leave.current(), 9000)
    return () => clearTimeout(timer)
  }, [])
  return <div ref={ref} popover="manual" className="toast" role="status"><Icon size={19}/><p><strong>{title}</strong>{text}</p></div>
}
