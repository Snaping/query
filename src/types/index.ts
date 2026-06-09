export interface ColumnDef {
  name: string
  type: 'string' | 'number' | 'boolean' | 'date'
}

export interface TableSchema {
  name: string
  columns: ColumnDef[]
  data: Record<string, unknown>[]
}

export interface SelectField {
  id: string
  table: string
  field: string
  alias?: string
  aggregate?: 'COUNT' | 'SUM' | 'AVG' | 'MAX' | 'MIN'
}

export interface WhereCondition {
  id: string
  field: string
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'BETWEEN'
  value: string
  logic: 'AND' | 'OR'
}

export interface JoinClause {
  id: string
  type: 'LEFT' | 'INNER'
  table: string
  leftField: string
  rightField: string
}

export interface OrderByField {
  id: string
  field: string
  direction: 'ASC' | 'DESC'
}

export interface QueryConfig {
  selectFields: SelectField[]
  fromTable: string
  fromSubquery?: QueryConfig
  whereClause: WhereCondition[]
  joins: JoinClause[]
  groupBy: string[]
  orderBy: OrderByField[]
  limit: number
  offset: number
}

export interface QueryTemplate {
  id: string
  name: string
  config: QueryConfig
  createdAt: string
}

export interface QueryResult {
  columns: string[]
  rows: Record<string, unknown>[]
  totalRows: number
  executionTime: number
}