// The way back on the left, the next step in the middle, changes on the right.
// An optional `status` sits on its own row above the actions so it never squeezes them.
export default function Dock({ status, back, children, aside }) {
  return <footer className={'dock' + (status ? ' has-status' : '')}>
    {status && <div className="dock-status">{status}</div>}
    <div className="dock-side">{back}</div>
    <div className="dock-main">{children}</div>
    <div className="dock-side dock-end">{aside}</div>
  </footer>
}
