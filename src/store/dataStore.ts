import { create } from 'zustand'
import { QueryResult } from '../types'
import { executeQuery } from '../engine/queryExecutor'
import { useQueryStore } from './queryStore'

interface DataStore {
  result: QueryResult | null
  executing: boolean
  execute: () => void
}

export const useDataStore = create<DataStore>((set) => ({
  result: null,
  executing: false,

  execute: () => {
    const config = useQueryStore.getState().config
    if (!config.fromTable) {
      set({ result: null, executing: false })
      return
    }
    set({ executing: true })
    setTimeout(() => {
      const result = executeQuery(config)
      set({ result, executing: false })
    }, 0)
  },
}))