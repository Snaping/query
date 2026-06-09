import { useQueryStore } from '../../store/queryStore'
import { X } from 'lucide-react'
import { mockTables } from '../../mock/data'

export function GroupByClause() {
  const groupBy = useQueryStore((s) => s.config.groupBy)
  const addGroupBy = useQueryStore((s) => s.addGroupBy)
  const removeGroupBy = useQueryStore((s) => s.removeGroupBy)
  const fromTable = useQueryStore((s) => s.config.fromTable)

  const allFields = mockTables
    .find((t) => t.name === fromTable)
    ?.columns.map((c) => `${fromTable}.${c.name}`) || []

  return (
    <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-green-400">
          GROUP BY
        </span>
        <span className="text-xs text-gray-600">
          {groupBy.length} field{groupBy.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="p-2">
        {groupBy.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-1">
            Select fields to group by.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {groupBy.map((field) => (
              <span
                key={field}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-500/10 border border-green-500/30 text-xs text-green-400 group"
              >
                {field}
                <button
                  onClick={() => removeGroupBy(field)}
                  className="text-green-600 hover:text-red-400 transition-colors"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}
        <select
          onChange={(e) => {
            if (e.target.value) addGroupBy(e.target.value)
            e.target.value = ''
          }}
          className="w-full px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-400 outline-none focus:border-green-500/50"
        >
          <option value="">+ Add group by field</option>
          {allFields
            .filter((f) => !groupBy.includes(f))
            .map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
        </select>
      </div>
    </div>
  )
}