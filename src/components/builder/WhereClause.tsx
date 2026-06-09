import { useQueryStore } from '../../store/queryStore'
import { ConditionRow } from './ConditionRow'
import { Plus } from 'lucide-react'

export function WhereClause() {
  const whereClause = useQueryStore((s) => s.config.whereClause)
  const addWhereCondition = useQueryStore((s) => s.addWhereCondition)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const section = e.dataTransfer.getData('section')
    if (section === 'where') {
      addWhereCondition()
    }
  }

  return (
    <div
      className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-orange-400">
          WHERE
        </span>
        <button
          onClick={addWhereCondition}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-gray-400 hover:text-orange-400 hover:bg-[#1a1a3e] transition-colors"
        >
          <Plus size={12} />
          Add Condition
        </button>
      </div>
      <div className="p-2 space-y-1.5">
        {whereClause.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-1">
            No conditions. Add one or drop &apos;WHERE&apos; section here.
          </p>
        ) : (
          whereClause.map((cond, idx) => (
            <ConditionRow key={cond.id} condition={cond} index={idx} />
          ))
        )}
      </div>
    </div>
  )
}