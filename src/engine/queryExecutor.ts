import {
  QueryConfig,
  QueryResult,
  SelectField,
  WhereCondition,
  JoinClause,
  OrderByField,
} from '../types'
import { mockTables } from '../mock/data'

function getTableData(
  config: QueryConfig
): { columns: string[]; rows: Record<string, unknown>[]; tableName: string } {
  if (config.fromSubquery) {
    const subResult = executeQuery(config.fromSubquery)
    return {
      columns: subResult.columns,
      rows: subResult.rows,
      tableName: 'sub',
    }
  }
  const schema = mockTables.find((t) => t.name === config.fromTable)
  if (!schema) return { columns: [], rows: [], tableName: config.fromTable }
  const tableColumns = schema.columns.map((c) => {
    if (c.name.includes('.')) return c.name
    return `${config.fromTable}.${c.name}`
  })
  const rows = schema.data.map((row) => {
    const prefixed: Record<string, unknown> = {}
    for (const key of Object.keys(row)) {
      prefixed[`${config.fromTable}.${key}`] = row[key]
    }
    return prefixed
  })
  return { columns: tableColumns, rows, tableName: config.fromTable }
}

function applyJoins(
  baseRows: Record<string, unknown>[],
  joins: JoinClause[],
  baseTable: string
): Record<string, unknown>[] {
  let result = [...baseRows]
  for (const join of joins) {
    const joinSchema = mockTables.find((t) => t.name === join.table)
    if (!joinSchema) continue

    const leftCol = join.leftField
    const rightCol = join.rightField
    const rightBase = join.table

    const joinRows = joinSchema.data.map((row) => {
      const prefixed: Record<string, unknown> = {}
      for (const key of Object.keys(row)) {
        prefixed[`${rightBase}.${key}`] = row[key]
      }
      return prefixed
    })

    const newResult: Record<string, unknown>[] = []

    for (const leftRow of result) {
      const leftVal = leftRow[leftCol] ?? leftRow[leftCol.replace(`${baseTable}.`, `${rightBase}.`)]
      let matched = false
      for (const rightRow of joinRows) {
        if (String(leftVal) === String(rightRow[rightCol])) {
          newResult.push({ ...leftRow, ...rightRow })
          matched = true
        }
      }
      if (!matched && join.type === 'LEFT') {
        const nullRow: Record<string, unknown> = {}
        for (const key of Object.keys(joinRows[0] || {})) {
          nullRow[key] = null
        }
        newResult.push({ ...leftRow, ...nullRow })
      }
    }
    result = newResult
  }
  return result
}

function evaluateCondition(row: Record<string, unknown>, condition: WhereCondition): boolean {
  const rawVal = row[condition.field]
  if (rawVal === undefined || rawVal === null) {
    if (condition.operator === '!=') return true
    return false
  }
  const fieldVal = String(rawVal)
  const condVal = condition.value

  switch (condition.operator) {
    case '=':
      return fieldVal === condVal
    case '!=':
      return fieldVal !== condVal
    case '>':
      return Number(fieldVal) > Number(condVal)
    case '<':
      return Number(fieldVal) < Number(condVal)
    case '>=':
      return Number(fieldVal) >= Number(condVal)
    case '<=':
      return Number(fieldVal) <= Number(condVal)
    case 'LIKE':
      return fieldVal.toLowerCase().includes(condVal.toLowerCase())
    case 'IN': {
      const vals = condVal.split(',').map((v) => v.trim().replace(/'/g, ''))
      return vals.includes(fieldVal)
    }
    case 'BETWEEN': {
      const parts = condVal.split(/\s+AND\s+/i)
      if (parts.length !== 2) return false
      const lo = Number(parts[0].trim())
      const hi = Number(parts[1].trim())
      const num = Number(fieldVal)
      return num >= lo && num <= hi
    }
    default:
      return true
  }
}

function applyWhere(
  rows: Record<string, unknown>[],
  conditions: WhereCondition[]
): Record<string, unknown>[] {
  if (conditions.length === 0) return rows

  // Split conditions into AND-groups separated by OR operators.
  // conditions[i].logic (for i > 0) is the connector BEFORE conditions[i].
  // conditions[0].logic is meaningless (no left operand) — ignored.
  const andGroups: WhereCondition[][] = [[]]
  for (let i = 0; i < conditions.length; i++) {
    if (i > 0 && conditions[i].logic === 'OR') {
      andGroups.push([])
    }
    andGroups[andGroups.length - 1].push(conditions[i])
  }

  return rows.filter((row) => {
    // OR across groups, AND within each group
    return andGroups.some((group) =>
      group.every((cond) => evaluateCondition(row, cond))
    )
  })
}

function applyGroupBy(
  rows: Record<string, unknown>[],
  groupByFields: string[],
  selectFields: SelectField[]
): Record<string, unknown>[] {
  if (groupByFields.length === 0) return rows

  const groups = new Map<string, Record<string, unknown>[]>()
  for (const row of rows) {
    const key = groupByFields.map((f) => String(row[f] ?? '')).join('|')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(row)
  }

  const result: Record<string, unknown>[] = []
  for (const [key, groupRows] of groups) {
    const aggregated: Record<string, unknown> = {}
    for (const gf of groupByFields) {
      aggregated[gf] = groupRows[0][gf]
    }
    for (const sf of selectFields) {
      const fullName = sf.alias || `${sf.table}.${sf.field}`
      if (sf.aggregate) {
        const vals = groupRows.map((r) => Number(r[`${sf.table}.${sf.field}`]) || 0)
        switch (sf.aggregate) {
          case 'COUNT':
            aggregated[fullName] = vals.length
            break
          case 'SUM':
            aggregated[fullName] = vals.reduce((a, b) => a + b, 0)
            break
          case 'AVG':
            aggregated[fullName] = vals.reduce((a, b) => a + b, 0) / vals.length
            break
          case 'MAX':
            aggregated[fullName] = Math.max(...vals)
            break
          case 'MIN':
            aggregated[fullName] = Math.min(...vals)
            break
        }
      }
    }
    result.push(aggregated)
  }
  return result
}

function applyOrderBy(
  rows: Record<string, unknown>[],
  orderByFields: OrderByField[]
): Record<string, unknown>[] {
  if (orderByFields.length === 0) return rows
  return [...rows].sort((a, b) => {
    for (const ob of orderByFields) {
      const aVal = a[ob.field]
      const bVal = b[ob.field]
      if (aVal === bVal) continue
      const cmp = aVal! < bVal! ? -1 : 1
      return ob.direction === 'ASC' ? cmp : -cmp
    }
    return 0
  })
}

function applySelectProjection(
  rows: Record<string, unknown>[],
  selectFields: SelectField[]
): Record<string, unknown>[] {
  if (selectFields.length === 0) return rows
  return rows.map((row) => {
    const projected: Record<string, unknown> = {}
    for (const sf of selectFields) {
      const fullName = `${sf.table}.${sf.field}`
      const alias = sf.alias || sf.field
      projected[alias] = row[fullName] ?? row[sf.field]
    }
    return projected
  })
}

function applyLimitOffset(
  rows: Record<string, unknown>[],
  limit: number,
  offset: number
): Record<string, unknown>[] {
  let result = rows
  if (offset > 0) {
    result = result.slice(offset)
  }
  if (limit > 0) {
    result = result.slice(0, limit)
  }
  return result
}

export function executeQuery(config: QueryConfig): QueryResult {
  const startTime = performance.now()

  const { rows: baseRows } = getTableData(config)

  let rows = applyJoins(baseRows, config.joins, config.fromTable)

  rows = applyWhere(rows, config.whereClause)

  rows = applyGroupBy(rows, config.groupBy, config.selectFields)

  rows = applyOrderBy(rows, config.orderBy)

  const totalRows = rows.length

  rows = applySelectProjection(rows, config.selectFields)

  const columns = rows.length > 0 ? Object.keys(rows[0]) : []

  const executionTime = Math.round((performance.now() - startTime) * 100) / 100

  return { columns, rows, totalRows, executionTime }
}