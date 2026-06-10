import { useMemo } from 'react'
import { generateSql } from '../../engine/sqlGenerator'
import { useQueryStore } from '../../store/queryStore'

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'ON',
  'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'AS',
  'AND', 'OR', 'IN', 'LIKE', 'BETWEEN', 'NOT', 'NULL', 'COUNT',
  'SUM', 'AVG', 'MAX', 'MIN', 'HAVING', 'INSERT', 'UPDATE', 'DELETE',
]

function highlightSql(sql: string): string {
  const escaped = sql
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const kwSet = new Set(SQL_KEYWORDS.map((k) => k.toUpperCase()))
  const tokenRegex = /('[^']*')|(\b\d+\.?\d*\b)|(\b[A-Za-z_]\w*\b)/g

  return escaped.replace(tokenRegex, (match, str, num, word) => {
    if (str) return `<span class="text-green-400">${match}</span>`
    if (num) return `<span class="text-orange-300">${match}</span>`
    if (word && kwSet.has(word.toUpperCase()))
      return `<span class="text-cyan-400 font-bold">${match}</span>`
    return match
  })
}

export function SqlEditor() {
  const config = useQueryStore((s) => s.config)

  const sql = useMemo(() => generateSql(config), [config])

  const lines = sql.split('\n')

  return (
    <div className="border border-[#2a2a4a] rounded-lg bg-[#0f0f23]/50 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a4a]">
        <span className="text-xs font-bold tracking-widest uppercase text-cyan-400">
          SQL Preview
        </span>
        <span className="text-xs text-gray-600">
          {lines.length} line{lines.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="overflow-auto max-h-[300px]">
        <pre className="p-3 text-xs font-mono leading-relaxed bg-[#060612]">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="text-gray-600 w-8 text-right mr-3 select-none flex-shrink-0">
                  {i + 1}
                </span>
                <span
                  className="flex-1"
                  dangerouslySetInnerHTML={{
                    __html: highlightSql(line),
                  }}
                />
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}