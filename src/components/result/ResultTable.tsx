import { useDataStore } from '../../store/dataStore'
import { useQueryStore } from '../../store/queryStore'
import { Pagination } from './Pagination'
import { useState, useMemo, useEffect } from 'react'
import { ArrowUpDown } from 'lucide-react'

export function ResultTable() {
  const result = useDataStore((s) => s.result)
  const executing = useDataStore((s) => s.executing)
  const config = useQueryStore((s) => s.config)

  const [page, setPage] = useState(1)
  const pageSize = 20

  const paginatedRows = useMemo(() => {
    if (!result) return []
    const start = (page - 1) * pageSize
    return result.rows.slice(start, start + pageSize)
  }, [result, page, pageSize])

  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('ASC')

  useEffect(() => {
    setPage(1)
    setSortCol(null)
    setSortDir('ASC')
  }, [result])

  const displayedRows = useMemo(() => {
    if (!sortCol) return paginatedRows
    return [...paginatedRows].sort((a, b) => {
      const aVal = a[sortCol]
      const bVal = b[sortCol]
      if (aVal === bVal) return 0
      const cmp = aVal! < bVal! ? -1 : 1
      return sortDir === 'ASC' ? cmp : -cmp
    })
  }, [paginatedRows, sortCol, sortDir])

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir(sortDir === 'ASC' ? 'DESC' : 'ASC')
    } else {
      setSortCol(col)
      setSortDir('ASC')
    }
  }

  if (executing) {
    return (
      <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50">
        <div className="px-3 py-2 border-b border-[#2a2a4a]">
          <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
            Results
          </span>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-3 h-3 border border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Executing query...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50">
        <div className="px-3 py-2 border-b border-[#2a2a4a]">
          <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
            Results
          </span>
        </div>
        <div className="flex items-center justify-center py-12">
          <span className="text-xs text-gray-600">
            {config.fromTable
              ? 'Click Execute to run the query'
              : 'Select a table to begin building a query'}
          </span>
        </div>
      </div>
    )
  }

  if (result.columns.length === 0) {
    return (
      <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50">
        <div className="px-3 py-2 border-b border-[#2a2a4a]">
          <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
            Results
          </span>
        </div>
        <div className="flex items-center justify-center py-12">
          <span className="text-xs text-gray-500">Query returned 0 rows</span>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50 flex flex-col overflow-hidden">
      <div className="px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
          Results
        </span>
      </div>
      <div className="flex-1 overflow-auto max-h-[400px]">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-[#0d0d1a]">
            <tr>
              {result.columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className="px-3 py-2 text-left text-gray-400 font-medium border-b border-[#2a2a4a] cursor-pointer hover:text-cyan-400 transition-colors select-none"
                >
                  <div className="flex items-center gap-1">
                    {col}
                    <ArrowUpDown size={10} className="text-gray-600" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayedRows.map((row, i) => (
              <tr
                key={i}
                className={`${
                  i % 2 === 0 ? 'bg-[#0a0a18]' : 'bg-[#0d0d1d]'
                } hover:bg-[#16213e] transition-colors`}
              >
                {result.columns.map((col) => {
                  const val = row[col]
                  return (
                    <td
                      key={col}
                      className="px-3 py-1.5 text-gray-300 border-b border-[#111133] whitespace-nowrap max-w-[300px] truncate"
                    >
                      {val === null ? (
                        <span className="text-gray-600 italic">NULL</span>
                      ) : typeof val === 'number' ? (
                        <span className="text-orange-300">{String(val)}</span>
                      ) : (
                        String(val)
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        totalRows={result.rows.length}
        currentPage={page}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  )
}