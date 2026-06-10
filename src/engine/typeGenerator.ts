import { QueryResult } from '../types'

function inferTsType(value: unknown): string {
  if (value === null || value === undefined) return 'string | null'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return 'string /* date */'
    return 'string'
  }
  return 'unknown'
}

export function generateTypeDefinition(
  result: QueryResult,
  typeName: string = 'QueryResultRow'
): string {
  if (result.rows.length === 0) {
    return `export interface ${typeName} {\n  [key: string]: unknown\n}`
  }

  const typeMap = new Map<string, Set<string>>()
  for (const row of result.rows) {
    for (const key of Object.keys(row)) {
      if (!typeMap.has(key)) typeMap.set(key, new Set())
      typeMap.get(key)!.add(inferTsType(row[key]))
    }
  }

  const lines: string[] = [`export interface ${typeName} {`]
  for (const [key, types] of typeMap) {
    const tsType = [...types].join(' | ')
    const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `'${key}'`
    lines.push(`  ${safeKey}: ${tsType}`)
  }
  lines.push('}')

  return lines.join('\n')
}