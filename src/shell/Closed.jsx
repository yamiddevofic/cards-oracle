import { Component } from 'react'
import { liftLoader } from './loader'

// The table could not be opened, or stopped halfway. It says which of the two
// it was, and comes back by itself when the reason was the connection.
export function Closed({ title, text, again = 'Volver a cargar' }) {
  return <div className="oracle loading-table">
    <header/>
    <div role="alert">
      <h1>{title}</h1>
      <p>{text}</p>
      <button className="primary" onClick={() => location.reload()}>{again}</button>
      <p><a href="#guia">Explorar la guía de tarot</a></p>
    </div>
  </div>
}

export class Guarded extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(error) {
    console.error('La mesa se detuvo', error)
    liftLoader()
  }
  render() {
    return this.state.broken ? <Closed title="La mesa se detuvo" again="Volver a la mesa"
      text="Algo falló al mostrar esta parte. Lo que ya guardó sigue en el historial."/> : this.props.children
  }
}
