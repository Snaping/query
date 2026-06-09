import { create } from 'zustand'
import {
  QueryConfig,
  SelectField,
  WhereCondition,
  JoinClause,
  OrderByField,
} from '../types'

let fieldIdCounter = 0
let conditionIdCounter = 0
let joinIdCounter = 0
let orderIdCounter = 0

function nextFieldId() {
  return `f_${++fieldIdCounter}`
}
function nextConditionId() {
  return `c_${++conditionIdCounter}`
}
function nextJoinId() {
  return `j_${++joinIdCounter}`
}
function nextOrderId() {
  return `o_${++orderIdCounter}`
}

const defaultConfig: QueryConfig = {
  selectFields: [],
  fromTable: '',
  whereClause: [],
  joins: [],
  groupBy: [],
  orderBy: [],
  limit: 100,
  offset: 0,
}

interface QueryStore {
  config: QueryConfig
  setFromTable: (table: string) => void
  addSelectField: (table: string, field: string) => void
  removeSelectField: (id: string) => void
  setFieldAggregate: (id: string, aggregate: SelectField['aggregate']) => void
  setFieldAlias: (id: string, alias: string) => void
  reorderSelectFields: (fromIndex: number, toIndex: number) => void
  addWhereCondition: () => void
  updateWhereCondition: (id: string, updates: Partial<WhereCondition>) => void
  removeWhereCondition: (id: string) => void
  addJoin: () => void
  updateJoin: (id: string, updates: Partial<JoinClause>) => void
  removeJoin: (id: string) => void
  addGroupBy: (field: string) => void
  removeGroupBy: (field: string) => void
  addOrderBy: () => void
  updateOrderBy: (id: string, updates: Partial<OrderByField>) => void
  removeOrderBy: (id: string) => void
  setLimit: (limit: number) => void
  setOffset: (offset: number) => void
  setSubquery: (subquery?: QueryConfig) => void
  loadConfig: (config: QueryConfig) => void
  resetConfig: () => void
  setSqlEditable: (editable: boolean) => void
  sqlEditable: boolean
}

export const useQueryStore = create<QueryStore>((set) => ({
  config: { ...defaultConfig },
  sqlEditable: true,

  setFromTable: (table) =>
    set((state) => ({
      config: { ...state.config, fromTable: table, selectFields: [] },
    })),

  addSelectField: (table, field) =>
    set((state) => {
      const exists = state.config.selectFields.some(
        (sf) => sf.table === table && sf.field === field
      )
      if (exists) return state
      return {
        config: {
          ...state.config,
          selectFields: [
            ...state.config.selectFields,
            { id: nextFieldId(), table, field },
          ],
        },
      }
    }),

  removeSelectField: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        selectFields: state.config.selectFields.filter((sf) => sf.id !== id),
      },
    })),

  setFieldAggregate: (id, aggregate) =>
    set((state) => ({
      config: {
        ...state.config,
        selectFields: state.config.selectFields.map((sf) =>
          sf.id === id ? { ...sf, aggregate } : sf
        ),
      },
    })),

  setFieldAlias: (id, alias) =>
    set((state) => ({
      config: {
        ...state.config,
        selectFields: state.config.selectFields.map((sf) =>
          sf.id === id ? { ...sf, alias: alias || undefined } : sf
        ),
      },
    })),

  reorderSelectFields: (fromIndex, toIndex) =>
    set((state) => {
      const fields = [...state.config.selectFields]
      const [moved] = fields.splice(fromIndex, 1)
      fields.splice(toIndex, 0, moved)
      return { config: { ...state.config, selectFields: fields } }
    }),

  addWhereCondition: () =>
    set((state) => ({
      config: {
        ...state.config,
        whereClause: [
          ...state.config.whereClause,
          {
            id: nextConditionId(),
            field: '',
            operator: '=',
            value: '',
            logic: 'AND',
          },
        ],
      },
    })),

  updateWhereCondition: (id, updates) =>
    set((state) => ({
      config: {
        ...state.config,
        whereClause: state.config.whereClause.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      },
    })),

  removeWhereCondition: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        whereClause: state.config.whereClause.filter((c) => c.id !== id),
      },
    })),

  addJoin: () =>
    set((state) => ({
      config: {
        ...state.config,
        joins: [
          ...state.config.joins,
          {
            id: nextJoinId(),
            type: 'LEFT',
            table: '',
            leftField: '',
            rightField: '',
          },
        ],
      },
    })),

  updateJoin: (id, updates) =>
    set((state) => ({
      config: {
        ...state.config,
        joins: state.config.joins.map((j) =>
          j.id === id ? { ...j, ...updates } : j
        ),
      },
    })),

  removeJoin: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        joins: state.config.joins.filter((j) => j.id !== id),
      },
    })),

  addGroupBy: (field) =>
    set((state) => {
      if (state.config.groupBy.includes(field)) return state
      return {
        config: {
          ...state.config,
          groupBy: [...state.config.groupBy, field],
        },
      }
    }),

  removeGroupBy: (field) =>
    set((state) => ({
      config: {
        ...state.config,
        groupBy: state.config.groupBy.filter((f) => f !== field),
      },
    })),

  addOrderBy: () =>
    set((state) => ({
      config: {
        ...state.config,
        orderBy: [
          ...state.config.orderBy,
          { id: nextOrderId(), field: '', direction: 'ASC' },
        ],
      },
    })),

  updateOrderBy: (id, updates) =>
    set((state) => ({
      config: {
        ...state.config,
        orderBy: state.config.orderBy.map((o) =>
          o.id === id ? { ...o, ...updates } : o
        ),
      },
    })),

  removeOrderBy: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        orderBy: state.config.orderBy.filter((o) => o.id !== id),
      },
    })),

  setLimit: (limit) =>
    set((state) => ({ config: { ...state.config, limit } })),

  setOffset: (offset) =>
    set((state) => ({ config: { ...state.config, offset } })),

  setSubquery: (subquery) =>
    set((state) => ({ config: { ...state.config, fromSubquery: subquery } })),

  loadConfig: (config) => set({ config }),

  resetConfig: () => set({ config: { ...defaultConfig } }),

  setSqlEditable: (editable) => set({ sqlEditable: editable }),
}))