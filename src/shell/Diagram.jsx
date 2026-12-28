// A miniature of the spread, drawn with the same coordinates as the table.
export default function Diagram({ points, labels, active, width = 168, height = 112 }) {
  const across = 2 * Math.max(...points.map(([x]) => Math.abs(x))) + 1
  const down = 2 * Math.max(...points.map(([, y]) => Math.abs(y))) + 1
  const unit = Math.min(width / (across * 0.8), height / (down * 1.18), 46)
  const w = unit * 0.6, h = w * 1.6
  return <svg className="diagram" width={width} height={height} viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} aria-hidden="true">
    {points.map(([x, y], i) => <g key={i} transform={`translate(${x * unit * 0.8} ${y * unit * 1.18})`} data-active={active === i || undefined}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.max(1.4, w * 0.11)}/>
      {labels && w > 11 && <text y={w * 0.2} fontSize={Math.min(11, w * 0.6)} textAnchor="middle">{i + 1}</text>}
    </g>)}
  </svg>
}
