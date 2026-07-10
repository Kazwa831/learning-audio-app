function MaterialList({ materials, selectedId, onSelect, onDelete }) {
  if (materials.length === 0) {
    return <p className="text-gray-500 text-sm">教材がまだありません</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {materials.map((material) => (
        <li
          key={material.id}
          className={`flex items-center justify-between gap-2 border rounded-lg p-2 cursor-pointer ${
            material.id === selectedId ? 'border-purple-600 bg-purple-50' : ''
          }`}
          onClick={() => onSelect(material.id)}
        >
          <span className="truncate">{material.title}</span>
          <button
            type="button"
            className="text-red-600 text-sm shrink-0"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(material.id)
            }}
          >
            削除
          </button>
        </li>
      ))}
    </ul>
  )
}

export default MaterialList
