async function handleJsonResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `リクエストに失敗しました (${res.status})`)
  }
  return res.json()
}

export function fetchMaterials() {
  return fetch('/api/materials').then(handleJsonResponse)
}

export function fetchMaterial(id) {
  return fetch(`/api/materials/${id}`).then(handleJsonResponse)
}

export function createMaterial({ title, contentText }) {
  return fetch('/api/materials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, contentText }),
  }).then(handleJsonResponse)
}

export async function deleteMaterial(id) {
  const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `削除に失敗しました (${res.status})`)
  }
}
