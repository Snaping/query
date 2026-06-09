import { useQueryStore } from '../../store/queryStore'
import { Plus, X } from 'lucide-react'
import { mockTables } from '../../mock/data'

export function OrderByClause() {
  const orderBy = useQueryStore((s) => s.config.orderBy)
  const addOrderBy = useQueryStore((s) => s.addOrderBy)
  const updateOrderBy = useQueryStore((s) => s.updateOrderBy)
  const removeOrderBy = useQueryStore((s) => s.removeOrderBy)
  const fromTable = useQueryStore((s) => s.config.fromTable)

  const allFields = mockTables
    .find((t) => t.name === fromTable)
    ?.columns.map((c) => `${fromTable}.${c.name}`) || []

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const section = e.dataTransfer.getData('section')
    if (section === 'orderby') {
      addOrderBy()
    }
  }

  return (
    <div
      className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-yellow-400">
          ORDER BY
        </span>
        <button
          onClick={addOrderBy}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-gray-400 hover:text-yellow-400 hover:bg-[#1a1a3e] transition-colors"
        >
          <Plus size={12} />
          Add Sort
        </button>
      </div>
      <div className="p-2 space-y-1.5">
        {orderBy.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-1">
            No sorting. Drop &apos;ORDER BY&apos; to add.
          </p>
        ) : (
          orderBy.map((ob) => (
            <div key={ob.id} className="flex items-center gap-1.5 group">
              <select
                value={ob.field}
                onChange={(e) => updateOrderBy(ob.id, { field: e.target.value })}
                className="flex-1 px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50"
              >
                <option value="">-- field --</option>
                {allFields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>

              <button
                onClick={() =>
                  updateOrderBy(ob.id, {
                    direction: ob.direction === 'ASC' ? 'DESC' : 'ASC',
                  })
                }
                className={`px-2 py-1 rounded text-[10px] font-bold min-w-[40px] ${
                  ob.direction === 'ASC'
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {ob.direction}
              </button>

              <button
                onClick={() => removeOrderBy(ob.id)}
                className="p-0.5 rounded text-gray-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
              >
                <X size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}