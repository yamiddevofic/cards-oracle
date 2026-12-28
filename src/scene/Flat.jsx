import { useImperativeHandle, useRef } from 'react'
import { ratio } from '../reading/layout'
import { preview } from '../reading/artwork'
import { backStyle, shapeOf } from '../reading/backs'

// The same cards as simple images, for browsers without WebGL 2. The parent
// calls draw() from its own step, so no React render happens per frame.
export default function Flat({ count, drawing }) {
  const layers = useRef(null)
  useImperativeHandle(drawing, () => items => {
    const nodes = layers.current?.children
    if (!nodes) return
    for (let i = 0; i < nodes.length; i++) {
      const pose = items[i], { style } = nodes[i]
      if (!pose?.url) { style.display = 'none'; continue }
      const { x, y, a, size, flip = 0, inverted, url, z = i, opacity } = pose
      const [wide, tall] = shapeOf(pose.back)
      style.cssText = `width:${size * wide}px;height:${size * ratio * tall}px;z-index:${z};opacity:${opacity};background:${
        url === pose.back ? backStyle(url) : `url("${size <= 140 ? preview(url) : url}") center / 100% 100% no-repeat`
      };transform:translate(${x}px,${y}px) translate(-50%,-50%) rotate(${a}rad) scaleX(${Math.abs(Math.cos(flip * Math.PI))}) rotate(${inverted ? 180 : 0}deg)`
    }
  }, [])
  return <div ref={layers} className="flat-cards" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => <i key={i}/>)}
  </div>
}
