const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  request,
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  listContacts: (query = '') => request(`/contacts${query ? `?${query}` : ''}`),
  listTrash: () => request('/contacts/trash'),
  createContact: (body) => request('/contacts', { method: 'POST', body: JSON.stringify(body) }),
  updateContact: (id, body) => request(`/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteContact: (id) => request(`/contacts/${id}`, { method: 'DELETE' }),
  restoreContact: (id) => request(`/contacts/${id}/restore`, { method: 'PATCH' }),
  toggleFavorite: (id) => request(`/contacts/${id}/favorite`, { method: 'PATCH' }),
  stats: () => request('/dashboard/stats'),
}
