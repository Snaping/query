import { useQueryStore } from '../../store/queryStore'
import { JoinClause as JoinClauseType } from '../../types'
import { Plus, X } from 'lucide-react'
import { mockTables } from '../../mock/data'

const JOIN_TYPES = ['LEFT', 'INNER'] as const

export function JoinClause() {
  const joins = useQueryStore((s) => s.config.joins)
  const addJoin = useQueryStore((s) => s.addJoin)
  const updateJoin = useQueryStore((s) => s.updateJoin)
  const removeJoin = useQueryStore((s) => s.removeJoin)
  const fromTable = useQueryStore((s) => s.config.fromTable)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const section = e.dataTransfer.getData('section')
    if (section === 'join') {
      addJoin()
    }
  }

  const fromFields = mockTables
    .find((t) => t.name === fromTable)
    ?.columns.map((c) => `${fromTable}.${c.name}`) || []

  return (
    <div
      className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-purple-400">
          JOIN
        </span>
        <button
          onClick={addJoin}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-gray-400 hover:text-purple-400 hover:bg-[#1a1a3e] transition-colors"
        >
          <Plus size={12} />
          Add Join
        </button>
      </div>
      <div className="p-2 space-y-2">
        {joins.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-1">
            No joins. Drop &apos;JOIN&apos; section here to add one.
          </p>
        ) : (
          joins.map((join) => {
            const joinFields =
              mockTables
                .find((t) => t.name === join.table)
                ?.columns.map((c) => `${join.table}.${c.name}`) || []

            return (
              <div
                key={join.id}
                className="flex items-center gap-1.5 p-2 rounded bg-[#0d0d1a] border border-[#1a1a3e] group"
              >
                <select
                  value={join.type}
                  onChange={(e) =>
                    updateJoin(join.id, {
                      type: e.target.value as JoinClauseType['type'],
                    })
                  }
                  className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-purple-400 font-bold outline-none focus:border-purple-500/50"
                >
                  {JOIN_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t} JOIN
                    </option>
                  ))}
                </select>

                <select
                  value={join.table}
                  onChange={(e) =>
                    updateJoin(join.id, { table: e.target.value })
                  }
                  className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50"
                >
                  <option value="">-- table --</option>
                  {mockTables
                    .filter((t) => t.name !== fromTable)
                    .map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                </select>

                <span className="text-xs text-gray-600">ON</span>

                <select
                  value={join.leftField}
                  onChange={(e) =>
                    updateJoin(join.id, { leftField: e.target.value })
                  }
                  className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-cyan-300 outline-none focus:border-cyan-500/50"
                >
                  <option value="">-- left --</option>
                  {fromFields.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                <span className="text-xs text-gray-600">=</span>

                <select
                  value={join.rightField}
                  onChange={(e) =>
                    updateJoin(join.id, { rightField: e.target.value })
                  }
                  className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-cyan-300 outline-none focus:border-cyan-500/50"
                >
                  <option value="">-- right --</option>
                  {joinFields.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => removeJoin(join.id)}
                  className="p-0.5 rounded text-gray-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <X size={12} />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}