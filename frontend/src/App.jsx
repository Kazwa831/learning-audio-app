import { useEffect, useState } from 'react'
import { fetchMaterials, fetchMaterial, deleteMaterial } from './api/materials'
import MaterialForm from './components/MaterialForm'
import MaterialList from './components/MaterialList'
import MaterialDetail from './components/MaterialDetail'

function App() {
  const [materials, setMaterials] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [selectedMaterial, setSelectedMaterial] = useState(null)
  const [listError, setListError] = useState(null)

  const loadMaterials = () => {
    fetchMaterials()
      .then(setMaterials)
      .catch((err) => setListError(err.message))
  }

  useEffect(() => {
    loadMaterials()
  }, [])

  useEffect(() => {
    if (selectedId == null) {
      setSelectedMaterial(null)
      return
    }
    fetchMaterial(selectedId)
      .then(setSelectedMaterial)
      .catch((err) => setListError(err.message))
  }, [selectedId])

  const handleCreated = (material) => {
    setMaterials((prev) => [material, ...prev])
  }

  const handleDelete = async (id) => {
    try {
      await deleteMaterial(id)
      setMaterials((prev) => prev.filter((m) => m.id !== id))
      if (selectedId === id) {
        setSelectedId(null)
      }
    } catch (err) {
      setListError(err.message)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-8 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">学習用音声読み上げ</h1>

      <MaterialForm onCreated={handleCreated} />

      {listError && <p className="text-red-600">{listError}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-2">教材一覧</h2>
          <MaterialList
            materials={materials}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDelete={handleDelete}
          />
        </div>

        <div>
          <h2 className="font-semibold mb-2">詳細</h2>
          <MaterialDetail key={selectedId ?? 'none'} material={selectedMaterial} />
        </div>
      </div>
    </div>
  )
}

export default App
