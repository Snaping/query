import { useQueryStore } from '../store/queryStore'
import { useMemo } from 'react'
import { generateSql } from '../engine/sqlGenerator'

export function useSqlHighlight() {
  const config = useQueryStore((s) => s.config)

  const sql = useMemo(() => generateSql(config), [config])

  return sql
}