import { useEffect, useSyncExternalStore } from 'react'
import { useCloud } from '../cloud/account'
import { isVisitor } from '../privacy/shelf'
import { effectiveRole, onRole, pickedRole, pickRole } from './role'

// '' while nobody has said it.
export function useRole() {
  const { user } = useCloud()
  const picked = useSyncExternalStore(onRole, pickedRole)
  // After leaving the account the table is still a reader's.
  useEffect(() => { if (user && picked !== 'tarotista') pickRole('tarotista') }, [user, picked])
  return effectiveRole({ picked, user, visitor: isVisitor() })
}
