import { useQueryStore } from '../../store/queryStore'
import { WhereCondition, SelectField } from '../../types'
import { mockTables } from '../../mock/data'
import { useState } from 'react'
import { Layers, X, ChevronDown, ChevronRight, Plus } from 'lucide-react'

const OPERATORS = ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN'] as const

let sqFieldCounter = 0
let sqCondCounter = 0

function nextSqFieldId() {
  return `sqf_${Date.now()}_${++sqFieldCounter}`
}
function nextSqCondId() {
  return `sqc_${Date.now()}_${++sqCondCounter}`
}

export function SubqueryBuilder() {
  const fromSubquery = useQueryStore((s) => s.config.fromSubquery)
  const setSubquery = useQueryStore((s) => s.setSubquery)
  const fromTable = useQueryStore((s) => s.config.fromTable)
  const [expanded, setExpanded] = useState(true)

  const handleEnable = () => {
    setSubquery({
      selectFields: [],
      fromTable: fromTable || mockTables[0].name,
      whereClause: [],
      joins: [],
      groupBy: [],
      orderBy: [],
      limit: 0,
      offset: 0,
    })
  }

  const handleRemove = () => setSubquery(undefined)

  const handleSubTableChange = (table: string) => {
    if (!fromSubquery) return
    setSubquery({ ...fromSubquery, fromTable: table, selectFields: [] })
  }

  const handleAddField = (table: string, field: string) => {
    if (!fromSubquery) return
    const exists = fromSubquery.selectFields.some(
      (sf: SelectField) => sf.table === table && sf.field === field
    )
    if (!exists) {
      setSubquery({
        ...fromSubquery,
        selectFields: [
          ...fromSubquery.selectFields,
          { id: nextSqFieldId(), table, field },
        ],
      })
    }
  }

  const handleRemoveField = (id: string) => {
    if (!fromSubquery) return
    setSubquery({
      ...fromSubquery,
      selectFields: fromSubquery.selectFields.filter((sf: SelectField) => sf.id !== id),
    })
  }

  const handleAddCondition = () => {
    if (!fromSubquery) return
    setSubquery({
      ...fromSubquery,
      whereClause: [
        ...fromSubquery.whereClause,
        { id: nextSqCondId(), field: '', operator: '=', value: '', logic: 'AND' } as WhereCondition,
      ],
    })
  }

  const handleUpdateCondition = (id: string, updates: Partial<WhereCondition>) => {
    if (!fromSubquery) return
    setSubquery({
      ...fromSubquery,
      whereClause: fromSubquery.whereClause.map((c: WhereCondition) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })
  }

  const handleRemoveCondition = (id: string) => {
    if (!fromSubquery) return
    setSubquery({
      ...fromSubquery,
      whereClause: fromSubquery.whereClause.filter((c: WhereCondition) => c.id !== id),
    })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const section = e.dataTransfer.getData('section')
    if (section === 'subquery') {
      handleEnable()
    }
  }

  const subTableSchema = fromSubquery
    ? mockTables.find((t) => t.name === fromSubquery.fromTable)
    : null

  const subFields = subTableSchema
    ? subTableSchema.columns.map((c) => `${fromSubquery!.fromTable}.${c.name}`)
    : []

  return (
    <div
      className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2"
        >
          {expanded ? (
            <ChevronDown size={14} className="text-gray-500" />
          ) : (
            <ChevronRight size={14} className="text-gray-500" />
          )}
          <Layers size={14} className="text-indigo-400" />
          <span className="text-xs font-bold tracking-widest uppercase text-indigo-400">
            SUBQUERY
          </span>
        </button>
        {fromSubquery && (
          <button
            onClick={handleRemove}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <X size={12} />
            Remove
          </button>
        )}
      </div>

      {expanded && (
        <div className="p-2">
          {!fromSubquery ? (
            <div className="flex items-center justify-center py-3">
              <button
                onClick={handleEnable}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-500/20 text-indigo-400 text-xs hover:bg-indigo-500/30 transition-colors border border-indigo-500/30"
              >
                <Plus size={12} />
                Enable Subquery (FROM will use nested query)
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 rounded bg-[#0d0d1a] border border-[#1a1a3e]">
                <span className="text-[10px] text-gray-500 uppercase">FROM</span>
                <select
                  value={fromSubquery.fromTable}
                  onChange={(e) => handleSubTableChange(e.target.value)}
                  className="flex-1 px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-indigo-500/50"
                >
                  {mockTables.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subquery SELECT fields */}
              <div className="p-2 rounded bg-[#0d0d1a] border border-[#1a1a3e]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-indigo-400 uppercase font-bold">SELECT</span>
                  <span className="text-[10px] text-gray-600">
                    {fromSubquery.selectFields.length === 0
                      ? '* (all fields)'
                      : `${fromSubquery.selectFields.length} fields`}
                  </span>
                </div>
                {fromSubquery.selectFields.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    {fromSubquery.selectFields.map((sf: SelectField) => (
                      <span
                        key={sf.id}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-[10px] text-indigo-300"
                      >
                        {sf.table}.{sf.field}
                        <button
                          onClick={() => handleRemoveField(sf.id)}
                          className="text-indigo-500 hover:text-red-400"
                        >
                          <X size={8} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      const [table, ...fieldParts] = e.target.value.split('.')
                      handleAddField(table, fieldParts.join('.'))
                    }
                    e.target.value = ''
                  }}
                  className="w-full px-2 py-1 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-gray-400 outline-none focus:border-indigo-500/50"
                >
                  <option value="">+ Add field to subquery SELECT</option>
                  {subTableSchema?.columns.map((c) => (
                    <option
                      key={c.name}
                      value={`${fromSubquery.fromTable}.${c.name}`}
                      disabled={fromSubquery.selectFields.some(
                        (sf: SelectField) =>
                          sf.table === fromSubquery.fromTable && sf.field === c.name
                      )}
                    >
                      {fromSubquery.fromTable}.{c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subquery WHERE conditions */}
              <div className="p-2 rounded bg-[#0d0d1a] border border-[#1a1a3e]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-orange-400 uppercase font-bold">WHERE</span>
                  <button
                    onClick={handleAddCondition}
                    className="flex items-center gap-0.5 text-[10px] text-gray-500 hover:text-orange-400 transition-colors"
                  >
                    <Plus size={10} />
                    Add
                  </button>
                </div>
                {fromSubquery.whereClause.length === 0 ? (
                  <p className="text-[10px] text-gray-600 text-center py-1">No conditions</p>
                ) : (
                  <div className="space-y-1">
                    {fromSubquery.whereClause.map((cond: WhereCondition, idx: number) => (
                      <div key={cond.id} className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            onClick={() =>
                              handleUpdateCondition(cond.id, {
                                logic: cond.logic === 'AND' ? 'OR' : 'AND',
                              })
                            }
                            className={`px-1 py-0.5 rounded text-[9px] font-bold min-w-[28px] ${
                              cond.logic === 'AND'
                                ? 'bg-purple-500/20 text-purple-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}
                          >
                            {cond.logic}
                          </button>
                        )}
                        {idx === 0 && (
                          <span className="px-1 py-0.5 rounded text-[9px] font-bold min-w-[28px] text-center text-gray-600">
                            WHERE
                          </span>
                        )}
                        <select
                          value={cond.field}
                          onChange={(e) =>
                            handleUpdateCondition(cond.id, { field: e.target.value })
                          }
                          className="flex-1 px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-gray-300 outline-none"
                        >
                          <option value="">-- field --</option>
                          {subFields.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                        <select
                          value={cond.operator}
                          onChange={(e) =>
                            handleUpdateCondition(cond.id, {
                              operator: e.target.value as WhereCondition['operator'],
                            })
                          }
                          className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-orange-400 outline-none"
                        >
                          {OPERATORS.map((op) => (
                            <option key={op} value={op}>
                              {op}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={cond.value}
                          onChange={(e) =>
                            handleUpdateCondition(cond.id, { value: e.target.value })
                          }
                          placeholder="value"
                          className="flex-1 px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-gray-300 outline-none placeholder-gray-600"
                        />
                        <button
                          onClick={() => handleRemoveCondition(cond.id)}
                          className="p-0.5 text-gray-600 hover:text-red-400"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-[10px] text-gray-600 text-center italic">
                Main query will use FROM (subquery) AS sub
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
