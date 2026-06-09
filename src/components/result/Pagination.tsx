import { useMemo } from 'react'

interface PaginationProps {
  totalRows: number
  currentPage: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function Pagination({
  totalRows,
  currentPage,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize))

  const pages = useMemo(() => {
    const result: (number | '...')[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) result.push(i)
    } else {
      result.push(1)
      if (currentPage > 3) result.push('...')
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        result.push(i)
      }
      if (currentPage < totalPages - 2) result.push('...')
      result.push(totalPages)
    }
    return result
  }, [totalPages, currentPage])

  return (
    <div className="flex items-center justify-between px-3 py-2 bg-[#0d0d1a] border-t border-[#2a2a4a]">
      <span className="text-xs text-gray-500">
        {(currentPage - 1) * pageSize + 1}–
        {Math.min(currentPage * pageSize, totalRows)} of {totalRows}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-2 py-0.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Prev
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-1 text-xs text-gray-600">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`px-2 py-0.5 rounded text-xs transition-colors ${
                p === currentPage
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-400 hover:bg-[#1a1a3e]'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-2 py-0.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  )
}