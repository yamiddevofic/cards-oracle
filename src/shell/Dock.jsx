// The way back on the left, the next step in the middle, changes on the right.
export default function Dock({ back, children, aside }) {
  return <footer className="dock">
    <div className="dock-side">{back}</div>
    <div className="dock-main">{children}</div>
    <div className="dock-side dock-end">{aside}</div>
  </footer>
}
