import { useState, useEffect, useCallback } from 'react'
import { useQueryStore } from '../../store/queryStore'
import { mockTables } from '../../mock/data'
import { QueryConfig, WhereCondition } from '../../types'
import { Layers, ChevronDown, ChevronRight, Plus, X } from 'lucide-react'

const OPERATORS: WhereCondition['operator'][] = ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'BETWEEN']

let subConditionId = 0
function nextSubConditionId() {
  return `sc_${++subConditionId}`
}

const emptySubquery: QueryConfig = {
  selectFields: [],
  fromTable: '',
  whereClause: [],
  joins: [],
  groupBy: [],
  orderBy: [],
  limit: 0,
  offset: 0,
}

export function SubqueryBuilder() {
  const setSubquery = useQueryStore((s) => s.setSubquery)
  const currentSubquery = useQueryStore((s) => s.config.fromSubquery)

  const [enabled, setEnabled] = useState(!!currentSubquery)
  const [expanded, setExpanded] = useState(!!currentSubquery)
  const [subConfig, setSubConfig] = useState<QueryConfig>(
    currentSubquery || { ...emptySubquery }
  )

  const syncToStore = useCallback(
    (config: QueryConfig) => {
      if (config.fromTable) {
        setSubquery(config)
      }
    },
    [setSubquery]
  )

  const handleToggle = () => {
    if (enabled) {
      setEnabled(false)
      setExpanded(false)
      setSubquery(undefined)
      setSubConfig({ ...emptySubquery })
    } else {
      setEnabled(true)
      setExpanded(true)
    }
  }

  const handleTableChange = (table: string) => {
    const newConfig: QueryConfig = {
      ...subConfig,
      fromTable: table,
      selectFields: [],
      whereClause: [],
    }
    setSubConfig(newConfig)
    syncToStore(newConfig)
  }

  const handleFieldToggle = (table: string, field: string) => {
    const exists = subConfig.selectFields.some(
      (sf) => sf.table === table && sf.field === field
    )
    let newFields
    if (exists) {
      newFields = subConfig.selectFields.filter(
        (sf) => !(sf.table === table && sf.field === field)
      )
    } else {
      newFields = [
        ...subConfig.selectFields,
        { id: `sf_${table}_${field}`, table, field },
      ]
    }
    const newConfig = { ...subConfig, selectFields: newFields }
    setSubConfig(newConfig)
    syncToStore(newConfig)
  }

  const addCondition = () => {
    const newConfig = {
      ...subConfig,
      whereClause: [
        ...subConfig.whereClause,
        {
          id: nextSubConditionId(),
          field: '',
          operator: '=' as const,
          value: '',
          logic: 'AND' as const,
        },
      ],
    }
    setSubConfig(newConfig)
  }

  const updateCondition = (
    id: string,
    updates: Partial<WhereCondition>
  ) => {
    const newConfig = {
      ...subConfig,
      whereClause: subConfig.whereClause.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    }
    setSubConfig(newConfig)
    syncToStore(newConfig)
  }

  const removeCondition = (id: string) => {
    const newConfig = {
      ...subConfig,
      whereClause: subConfig.whereClause.filter((c) => c.id !== id),
    }
    setSubConfig(newConfig)
    syncToStore(newConfig)
  }

  const selectedTable = mockTables.find((t) => t.name === subConfig.fromTable)
  const availableFields = selectedTable
    ? selectedTable.columns.map((c) => `${selectedTable.name}.${c.name}`)
    : []

  return (
    <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50 overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a] cursor-pointer hover:bg-[#1a1a3e] transition-colors"
        onClick={() => enabled && setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          {enabled && expanded ? (
            <ChevronDown size={14} className="text-gray-500" />
          ) : (
            <ChevronRight size={14} className="text-gray-500" />
          )}
          <Layers size={14} className="text-purple-400" />
          <span className="text-xs font-bold tracking-widest uppercase text-purple-400">
            Subquery (FROM)
          </span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleToggle()
          }}
          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
            enabled
              ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
              : 'bg-gray-700/30 text-gray-500 hover:bg-gray-700/50'
          }`}
        >
          {enabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {enabled && expanded && (
        <div className="p-3 space-y-3">
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-wider mb-1 block">
              Source Table
            </label>
            <select
              value={subConfig.fromTable}
              onChange={(e) => handleTableChange(e.target.value)}
              className="w-full px-2 py-1.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-purple-500/50"
            >
              <option value="">-- select table --</option>
              {mockTables.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {selectedTable && (
            <>
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-wider mb-1 block">
                  Select Fields
                </label>
                <div className="flex flex-wrap gap-1">
                  {selectedTable.columns.map((col) => {
                    const isSelected = subConfig.selectFields.some(
                      (sf) =>
                        sf.table === selectedTable.name &&
                        sf.field === col.name
                    )
                    return (
                      <button
                        key={col.name}
                        onClick={() =>
                          handleFieldToggle(selectedTable.name, col.name)
                        }
                        className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                          isSelected
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                            : 'bg-[#0d0d1a] text-gray-500 border border-[#2a2a4a] hover:text-gray-300'
                        }`}
                      >
                        {col.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider">
                    WHERE Conditions
                  </label>
                  <button
                    onClick={addCondition}
                    className="p-0.5 rounded text-gray-600 hover:text-purple-400 hover:bg-purple-500/10 transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {subConfig.whereClause.map((cond, i) => (
                    <div key={cond.id} className="flex items-center gap-1 group">
                      {i > 0 && (
                        <button
                          onClick={() =>
                            updateCondition(cond.id, {
                              logic: cond.logic === 'AND' ? 'OR' : 'AND',
                            })
                          }
                          className={`px-1 py-0.5 rounded text-[10px] font-bold min-w-[32px] ${
                            cond.logic === 'AND'
                              ? 'bg-purple-500/20 text-purple-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {cond.logic}
                        </button>
                      )}
                      {i === 0 && (
                        <span className="text-[10px] text-gray-600 min-w-[32px] text-center">
                          WHERE
                        </span>
                      )}
                      <select
                        value={cond.field}
                        onChange={(e) =>
                          updateCondition(cond.id, { field: e.target.value })
                        }
                        className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-gray-300 outline-none focus:border-purple-500/50"
                      >
                        <option value="">-- field --</option>
                        {availableFields.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                      <select
                        value={cond.operator}
                        onChange={(e) =>
                          updateCondition(cond.id, {
                            operator: e.target.value as WhereCondition['operator'],
                          })
                        }
                        className="px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-orange-400 outline-none focus:border-purple-500/50"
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
                          updateCondition(cond.id, { value: e.target.value })
                        }
                        placeholder="value"
                        className="flex-1 px-1.5 py-0.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-[10px] text-gray-300 outline-none focus:border-purple-500/50 placeholder-gray-600"
                      />
                      <button
                        onClick={() => removeCondition(cond.id)}
                        className="p-0.5 rounded text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
