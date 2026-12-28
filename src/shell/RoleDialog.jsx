import { Check, Sparkles, UsersRound } from 'lucide-react'
import { cloud, useCloud } from '../cloud/account'
import { Dialog } from './Dialog'
import { pickRole, roles } from './role'

const icons = { tarotista: UsersRound, curioso: Sparkles }

export function RoleChoice({ value, choose, locked }) {
  return <div className="roles" role="group" aria-label="Cómo usa la mesa">{Object.entries(roles).map(([id, { name, about }]) => {
    const Icon = icons[id]
    return <button key={id} type="button" aria-pressed={value === undefined ? undefined : value === id} disabled={locked === id} onClick={() => choose(id)}>
      <Icon size={22}/><span><strong>{name}</strong>{about}</span>{value === id && <Check size={18}/>}
    </button>
  })}</div>
}

// The answer given at the door can be changed at any time.
export default function RoleDialog({ role, close, enter }) {
  const { user } = useCloud()
  return <Dialog title="Cómo usa la mesa" name="role" close={close} footer={<button type="button" className="primary" onClick={close}>Listo</button>}>
    <RoleChoice value={role} choose={pickRole} locked={user ? 'curioso' : ''}/>
    <p className="meta">{user ? 'Mientras esté en su cuenta, la mesa es de tarotista. Para usarla por curiosidad, salga primero de la cuenta.'
      : role === 'tarotista' ? 'En el menú tiene Personas, para sus clientes, y Registrar una lectura, para las que hace con sus propias cartas.'
        : 'Sus lecturas quedan en el historial de este navegador.'} Al cambiar no se borra nada.</p>
    {cloud && !user && role === 'tarotista' && <button type="button" className="secondary" onClick={enter}>Entrar a mi cuenta</button>}
  </Dialog>
}
