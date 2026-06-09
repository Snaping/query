import { useQueryStore } from '../../store/queryStore'
import { getTableSchema, mockTables } from '../../mock/data'
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Plus,
  Table2,
  Columns3,
  ArrowRightLeft,
  ListFilter,
  ArrowUpDown,
  Layers,
} from 'lucide-react'
import { useState } from 'react'

interface SidebarProps {
  onCollapse?: (collapsed: boolean) => void
}

export function Sidebar({ onCollapse }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({})
  const addSelectField = useQueryStore((s) => s.addSelectField)
  const setFromTable = useQueryStore((s) => s.setFromTable)
  const currentTable = useQueryStore((s) => s.config.fromTable)
  const [draggedType, setDraggedType] = useState<string | null>(null)

  const handleCollapse = () => {
    const newCollapsed = !collapsed
    setCollapsed(newCollapsed)
    onCollapse?.(newCollapsed)
  }

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => ({ ...prev, [tableName]: !prev[tableName] }))
  }

  const handleTableClick = (tableName: string) => {
    setFromTable(tableName)
    toggleTable(tableName)
  }

  const handleDragStart = (e: React.DragEvent, field: string, table: string) => {
    e.dataTransfer.setData('field', field)
    e.dataTransfer.setData('table', table)
    e.dataTransfer.effectAllowed = 'copy'
    setDraggedType('field')
  }

  const handleDragStartSection = (e: React.DragEvent, section: string) => {
    e.dataTransfer.setData('section', section)
    e.dataTransfer.effectAllowed = 'copy'
    setDraggedType('section')
  }

  return (
    <div
      className={`flex flex-col border-r border-[#2a2a4a] bg-[#0f0f23] transition-all duration-300 ${
        collapsed ? 'w-12' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between p-3 border-b border-[#2a2a4a]">
        {!collapsed && (
          <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
            Data Sources
          </span>
        )}
        <button
          onClick={handleCollapse}
          className="p-1 rounded hover:bg-[#1a1a3e] text-gray-400 hover:text-cyan-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {!collapsed && (
        <div className="flex-1 overflow-y-auto">
          {mockTables.map((table) => {
            const isExpanded = expandedTables[table.name]
            const isSelected = currentTable === table.name

            return (
              <div key={table.name} className="border-b border-[#1a1a3e]">
                <button
                  onClick={() => handleTableClick(table.name)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-[#1a1a3e] transition-colors group ${
                    isSelected ? 'bg-[#16213e] border-l-2 border-cyan-400' : ''
                  }`}
                  draggable
                  onDragStart={(e) => handleDragStartSection(e, table.name)}
                >
                  {isExpanded ? (
                    <ChevronDown size={14} className="text-gray-500" />
                  ) : (
                    <ChevronRight size={14} className="text-gray-500" />
                  )}
                  <Table2 size={14} className="text-cyan-500" />
                  <span className="text-sm text-gray-300 flex-1">{table.name}</span>
                  <span className="text-xs text-gray-600">
                    {table.columns.length}
                  </span>
                </button>

                {isExpanded && (
                  <div className="pl-8 pr-2 py-1 space-y-0.5">
                    {table.columns.map((col) => (
                      <div
                        key={col.name}
                        className="flex items-center gap-2 px-2 py-1 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-cyan-300 cursor-grab active:cursor-grabbing transition-colors group"
                        draggable
                        onDragStart={(e) => handleDragStart(e, col.name, table.name)}
                        onClick={() => addSelectField(table.name, col.name)}
                      >
                        <GripVertical size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-600" />
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            col.type === 'number'
                              ? 'bg-orange-400'
                              : col.type === 'date'
                              ? 'bg-purple-400'
                              : 'bg-cyan-400'
                          }`}
                        />
                        <span>{col.name}</span>
                        <span className="text-gray-600 ml-auto text-[10px]">
                          {col.type}
                        </span>
                        <Plus size={10} className="opacity-0 group-hover:opacity-100 text-cyan-400" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          <div className="p-3 border-t border-[#2a2a4a] mt-auto">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Quick Sections
            </div>
            <div className="space-y-1">
              {[
                { label: 'JOIN', icon: ArrowRightLeft, section: 'join' },
                { label: 'WHERE', icon: ListFilter, section: 'where' },
                { label: 'ORDER BY', icon: ArrowUpDown, section: 'orderby' },
                { label: 'Subquery', icon: Layers, section: 'subquery' },
              ].map((item) => (
                <button
                  key={item.section}
                  draggable
                  onDragStart={(e) => handleDragStartSection(e, item.section)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-cyan-300 transition-colors"
                >
                  <item.icon size={12} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {collapsed && (
        <div className="flex flex-col items-center gap-3 py-4">
          {mockTables.map((table) => (
            <button
              key={table.name}
              onClick={() => handleTableClick(table.name)}
              className={`p-1.5 rounded hover:bg-[#1a1a3e] transition-colors ${
                currentTable === table.name ? 'text-cyan-400' : 'text-gray-500'
              }`}
              title={table.name}
            >
              <Table2 size={18} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}