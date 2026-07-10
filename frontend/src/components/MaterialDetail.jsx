import { useState } from 'react'
import { synthesizeSpeech } from '../api/tts'

function MaterialDetail({ material }) {
  const [audioUrl, setAudioUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  if (!material) {
    return <p className="text-gray-500 text-sm">左の一覧から教材を選択してください</p>
  }

  const handleSpeak = async () => {
    setLoading(true)
    setError(null)
    try {
      const url = await synthesizeSpeech(material.content_text)
      setAudioUrl(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 border rounded-lg p-4">
      <h2 className="font-semibold text-lg">{material.title}</h2>

      <p className="whitespace-pre-wrap text-sm">{material.content_text}</p>

      <button
        type="button"
        className="self-start bg-purple-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        onClick={handleSpeak}
        disabled={loading}
      >
        {loading ? '生成中...' : '読み上げる'}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {audioUrl && (
        <audio className="w-full" controls autoPlay src={audioUrl}>
          <track kind="captions" />
        </audio>
      )}
    </div>
  )
}

export default MaterialDetail
