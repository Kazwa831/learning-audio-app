import { useState } from 'react'
import { createMaterial } from '../api/materials'

function MaterialForm({ onCreated }) {
  const [title, setTitle] = useState('')
  const [contentText, setContentText] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const material = await createMaterial({ title, contentText })
      setTitle('')
      setContentText('')
      onCreated(material)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border rounded-lg p-4">
      <h2 className="font-semibold">教材を追加</h2>

      <input
        className="border rounded p-2"
        placeholder="タイトル"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="border rounded p-2 h-32 resize-none"
        placeholder="本文テキスト"
        value={contentText}
        onChange={(e) => setContentText(e.target.value)}
      />

      <button
        type="submit"
        className="self-start bg-purple-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        disabled={saving || !title.trim() || !contentText.trim()}
      >
        {saving ? '保存中...' : '保存する'}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  )
}

export default MaterialForm
