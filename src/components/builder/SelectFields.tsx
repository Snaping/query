import { useQueryStore } from '../../store/queryStore'
import { GripVertical, X, ChevronDown } from 'lucide-react'
import { useState, useRef } from 'react'

const AGGREGATES = ['COUNT', 'SUM', 'AVG', 'MAX', 'MIN'] as const

export function SelectFields() {
  const selectFields = useQueryStore((s) => s.config.selectFields)
  const removeSelectField = useQueryStore((s) => s.removeSelectField)
  const setFieldAggregate = useQueryStore((s) => s.setFieldAggregate)
  const setFieldAlias = useQueryStore((s) => s.setFieldAlias)
  const reorderSelectFields = useQueryStore((s) => s.reorderSelectFields)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [editingAlias, setEditingAlias] = useState<string | null>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const dropRef = useRef<HTMLDivElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const field = e.dataTransfer.getData('field')
    const table = e.dataTransfer.getData('table')
    if (field && table) {
      useQueryStore.getState().addSelectField(table, field)
    }
  }

  return (
    <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
          SELECT
        </span>
        <span className="text-xs text-gray-600">
          {selectFields.length} field{selectFields.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div
        ref={dropRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`p-2 min-h-[40px] flex flex-wrap gap-1.5 ${
          selectFields.length === 0 ? 'items-center justify-center' : ''
        }`}
      >
        {selectFields.length === 0 ? (
          <span className="text-xs text-gray-600">
            Drag fields here or click fields in the sidebar
          </span>
        ) : (
          selectFields.map((sf, idx) => (
            <div
              key={sf.id}
              className="relative flex items-center gap-1 px-2 py-1 rounded bg-[#16213e] border border-[#2a2a4a] text-xs text-gray-300 group hover:border-cyan-500/50 transition-colors"
              draggable
              onDragStart={(e) => {
                setDragIdx(idx)
                e.dataTransfer.setData('reorder', String(idx))
                e.dataTransfer.effectAllowed = 'move'
              }}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
              }}
              onDrop={(e) => {
                e.preventDefault()
                e.stopPropagation()
                const fromIdx = parseInt(e.dataTransfer.getData('reorder'), 10)
                if (!isNaN(fromIdx) && fromIdx !== idx) {
                  reorderSelectFields(fromIdx, idx)
                }
                setDragIdx(null)
              }}
              onDragEnd={() => setDragIdx(null)}
            >
              <GripVertical size={10} className="text-gray-600 cursor-grab" />
              {sf.aggregate && (
                <span className="text-orange-400 font-bold">{sf.aggregate}</span>
              )}
              <span>{sf.table}.{sf.field}</span>
              {sf.alias && (
                <span className="text-gray-500">→ {sf.alias}</span>
              )}

              <div className="absolute right-0 top-full mt-1 hidden group-hover:flex gap-0.5 z-10">
                <div className="relative">
                  <button
                    onClick={() =>
                      setOpenDropdown(openDropdown === sf.id ? null : sf.id)
                    }
                    className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-gray-400 hover:text-cyan-400 text-[10px]"
                  >
                    {sf.aggregate || 'fn'}
                    <ChevronDown size={8} className="inline ml-0.5" />
                  </button>
                  {openDropdown === sf.id && (
                    <div className="absolute left-0 top-full mt-0.5 bg-[#0d0d1a] border border-[#2a2a4a] rounded shadow-lg z-20">
                      <button
                        onClick={() => {
                          setFieldAggregate(sf.id, undefined)
                          setOpenDropdown(null)
                        }}
                        className="block w-full text-left px-3 py-1 text-[10px] text-gray-400 hover:bg-[#1a1a3e]"
                      >
                        None
                      </button>
                      {AGGREGATES.map((agg) => (
                        <button
                          key={agg}
                          onClick={() => {
                            setFieldAggregate(sf.id, agg)
                            setOpenDropdown(null)
                          }}
                          className="block w-full text-left px-3 py-1 text-[10px] text-gray-300 hover:bg-[#1a1a3e]"
                        >
                          {agg}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() =>
                    setEditingAlias(editingAlias === sf.id ? null : sf.id)
                  }
                  className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-gray-400 hover:text-purple-400 text-[10px]"
                >
                  AS
                </button>

                <button
                  onClick={() => removeSelectField(sf.id)}
                  className="px-1 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-gray-400 hover:text-red-400 text-[10px]"
                >
                  <X size={10} />
                </button>
              </div>

              {editingAlias === sf.id && (
                <div className="absolute left-0 top-full mt-6 z-20">
                  <input
                    autoFocus
                    defaultValue={sf.alias || ''}
                    onBlur={(e) => {
                      setFieldAlias(sf.id, e.target.value)
                      setEditingAlias(null)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setFieldAlias(sf.id, e.currentTarget.value)
                        setEditingAlias(null)
                      }
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-cyan-500/50 text-[10px] text-gray-200 w-24 outline-none"
                    placeholder="alias"
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}