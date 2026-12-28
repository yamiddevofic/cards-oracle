// The public half of a Supabase project. It travels inside the page, so it may
// only be the key that the row level rules keep in check.
export function isSecretKey(key = '') {
  if (/^sb_secret_/.test(key)) return true
  try {
    return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch { return false }
}

export function cloudProject({ VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: key } = {}) {
  if (!url?.trim() || !key?.trim() || isSecretKey(key.trim())) return null
  let address
  try { address = new URL(url.trim()) } catch { return null }
  const own = /^(?:localhost|127\.0\.0\.1)$/.test(address.hostname)
  return address.protocol === 'https:' || own ? { url: address.origin, key: key.trim() } : null
}
