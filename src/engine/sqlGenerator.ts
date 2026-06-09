import { QueryConfig, SelectField, WhereCondition, JoinClause, OrderByField } from '../types'

function buildSelect(fields: SelectField[]): string {
  if (fields.length === 0) return 'SELECT *'
  const parts = fields.map((f) => {
    let col = `${f.table}.${f.field}`
    if (f.aggregate) {
      col = `${f.aggregate}(${col})`
    }
    if (f.alias) {
      col = `${col} AS ${f.alias}`
    }
    return col
  })
  return `SELECT ${parts.join(', ')}`
}

function buildFrom(config: QueryConfig): string {
  if (config.fromSubquery) {
    return `FROM (\n  ${generateSql(config.fromSubquery)}\n) AS sub`
  }
  return `FROM ${config.fromTable}`
}

function buildWhere(conditions: WhereCondition[]): string {
  if (conditions.length === 0) return ''
  const parts = conditions.map((c, i) => {
    let clause = ''
    if (i > 0) clause += `${c.logic} `
    switch (c.operator) {
      case 'IN':
        clause += `${c.field} IN (${c.value})`
        break
      case 'BETWEEN':
        clause += `${c.field} BETWEEN ${c.value}`
        break
      case 'LIKE':
        clause += `${c.field} LIKE '${c.value}'`
        break
      default:
        if (isNaN(Number(c.value)) && c.value !== 'NULL') {
          clause += `${c.field} ${c.operator} '${c.value}'`
        } else {
          clause += `${c.field} ${c.operator} ${c.value}`
        }
    }
    return clause
  })
  return `WHERE ${parts.join(' ')}`
}

function buildJoins(joins: JoinClause[]): string {
  if (joins.length === 0) return ''
  return joins
    .map((j) => `${j.type} JOIN ${j.table} ON ${j.leftField} = ${j.rightField}`)
    .join('\n')
}

function buildGroupBy(fields: string[]): string {
  if (fields.length === 0) return ''
  return `GROUP BY ${fields.join(', ')}`
}

function buildOrderBy(fields: OrderByField[]): string {
  if (fields.length === 0) return ''
  const parts = fields.map((f) => `${f.field} ${f.direction}`)
  return `ORDER BY ${parts.join(', ')}`
}

export function generateSql(config: QueryConfig): string {
  const parts: string[] = []

  parts.push(buildSelect(config.selectFields))
  parts.push(buildFrom(config))

  if (config.joins.length > 0) {
    parts.push(buildJoins(config.joins))
  }

  if (config.whereClause.length > 0) {
    parts.push(buildWhere(config.whereClause))
  }

  if (config.groupBy.length > 0) {
    parts.push(buildGroupBy(config.groupBy))
  }

  if (config.orderBy.length > 0) {
    parts.push(buildOrderBy(config.orderBy))
  }

  if (config.limit > 0) {
    parts.push(`LIMIT ${config.limit}`)
  }

  if (config.offset > 0) {
    parts.push(`OFFSET ${config.offset}`)
  }

  return parts.join('\n')
}