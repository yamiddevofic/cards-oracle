// The browser keeps the non-exportable wrapping key in IndexedDB. Only open
// IndexedDB for those who choose to remember a credential or the answers about
// themselves, which are sealed with the same key.
async function deviceKey(create) {
  const candidate = create && await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  let timer
  return new Promise((resolve, reject) => {
    // A blocked database must not prevent the reading table from opening.
    const unavailable = () => reject(new Error('Almacenamiento de claves no disponible'))
    timer = setTimeout(unavailable, 5000)
    const open = indexedDB.open('oraculo', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('claves')
    open.onerror = open.onblocked = unavailable
    open.onsuccess = () => {
      const db = open.result
      try {
        const transaction = db.transaction('claves', create ? 'readwrite' : 'readonly')
        const store = transaction.objectStore('claves')
        const lookup = store.get('openrouter')
        lookup.onsuccess = () => {
          if (!lookup.result && candidate) store.add(candidate, 'openrouter')
        }
        transaction.oncomplete = () => resolve(lookup.result || candidate)
        transaction.onabort = () => reject(transaction.error)
      } catch (error) { reject(error) }
      finally { db.close() }
    }
  }).finally(() => clearTimeout(timer))
}

export async function seal(text) {
  const key = await deviceKey(true)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text))
  return { iv: [...iv], data: [...new Uint8Array(data)] }
}

export async function unseal({ iv, data }) {
  if (!Array.isArray(iv) || iv.length !== 12 || !Array.isArray(data)) throw new Error('Clave incompleta')
  const key = await deviceKey(false)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(iv) }, key, Uint8Array.from(data))
  return new TextDecoder().decode(plain)
}
