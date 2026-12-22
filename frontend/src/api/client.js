const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const err = await res.json()
      detail = err.detail || err.message || detail
    } catch {
      // keep generic message
    }
    throw new Error(detail)
  }
  return res.json()
}

export const api = {
  health: () => request('/api/v1/health'),
  summary: () => request('/api/v1/summary'),
  subjects: () => request('/api/v1/subjects'),
  subject: (id) => request(`/api/v1/subjects/${encodeURIComponent(id)}`),
  table: (key) => request(`/api/v1/tables/${encodeURIComponent(key)}`),
  figureUrl: (key) => `${API_BASE}/api/v1/figures/${encodeURIComponent(key)}`,
  predict: (features) =>
    request('/api/v1/predict', {
      method: 'POST',
      body: JSON.stringify({ features }),
    }),
}
