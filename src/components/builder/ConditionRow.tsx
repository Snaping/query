import { useQueryStore } from '../../store/queryStore'
import { WhereCondition } from '../../types'
import { useMemo } from 'react'
import { X } from 'lucide-react'
import { mockTables } from '../../mock/data'

interface ConditionRowProps {
  condition: WhereCondition
  index: number
}

const OPERATORS = ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']

export function ConditionRow({ condition, index }: ConditionRowProps) {
  const updateWhereCondition = useQueryStore((s) => s.updateWhereCondition)
  const removeWhereCondition = useQueryStore((s) => s.removeWhereCondition)
  const fromTable = useQueryStore((s) => s.config.fromTable)
  const joins = useQueryStore((s) => s.config.joins)

  const allFields = useMemo(() => {
    const fields: string[] = []
    const schema = mockTables.find((t) => t.name === fromTable)
    if (schema) {
      schema.columns.forEach((c) => {
        fields.push(`${fromTable}.${c.name}`)
      })
    }
    joins.forEach((j) => {
      const js = mockTables.find((t) => t.name === j.table)
      if (js) {
        js.columns.forEach((c) => {
          fields.push(`${j.table}.${c.name}`)
        })
      }
    })
    return fields
  }, [fromTable, joins])

  return (
    <div className="flex items-center gap-1.5 group">
      {index > 0 && (
        <button
          onClick={() =>
            updateWhereCondition(condition.id, {
              logic: condition.logic === 'AND' ? 'OR' : 'AND',
            })
          }
          className={`px-1.5 py-0.5 rounded text-[10px] font-bold min-w-[36px] ${
            condition.logic === 'AND'
              ? 'bg-purple-500/20 text-purple-400'
              : 'bg-yellow-500/20 text-yellow-400'
          }`}
        >
          {condition.logic}
        </button>
      )}
      {index === 0 && (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold min-w-[36px] text-center text-gray-600">
          WHERE
        </span>
      )}

      <select
        value={condition.field}
        onChange={(e) =>
          updateWhereCondition(condition.id, { field: e.target.value })
        }
        className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50"
      >
        <option value="">-- field --</option>
        {allFields.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>

      <select
        value={condition.operator}
        onChange={(e) =>
          updateWhereCondition(condition.id, {
            operator: e.target.value as WhereCondition['operator'],
          })
        }
        className="px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-orange-400 outline-none focus:border-cyan-500/50"
      >
        {OPERATORS.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={condition.value}
        onChange={(e) =>
          updateWhereCondition(condition.id, { value: e.target.value })
        }
        placeholder={
          condition.operator === 'BETWEEN'
            ? '1 AND 10'
            : condition.operator === 'IN'
            ? "'a', 'b'"
            : 'value'
        }
        className="flex-1 px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50 placeholder-gray-600"
      />

      <button
        onClick={() => removeWhereCondition(condition.id)}
        className="p-0.5 rounded text-gray-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
      >
        <X size={12} />
      </button>
    </div>
  )
}