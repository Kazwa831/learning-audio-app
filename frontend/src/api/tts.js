export async function synthesizeSpeech(text) {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `読み上げに失敗しました (${res.status})`)
  }
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}
