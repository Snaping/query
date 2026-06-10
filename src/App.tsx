import { useEffect, useRef } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { SelectFields } from './components/builder/SelectFields'
import { SubqueryBuilder } from './components/builder/SubqueryBuilder'
import { WhereClause } from './components/builder/WhereClause'
import { JoinClause } from './components/builder/JoinClause'
import { GroupByClause } from './components/builder/GroupByClause'
import { OrderByClause } from './components/builder/OrderByClause'
import { SqlEditor } from './components/sql/SqlEditor'
import { ResultTable } from './components/result/ResultTable'
import { useDataStore } from './store/dataStore'
import { useQueryStore } from './store/queryStore'

function App() {
  const execute = useDataStore((s) => s.execute)
  const config = useQueryStore((s) => s.config)
  const prevConfig = useRef(config)

  useEffect(() => {
    const configStr = JSON.stringify(config)
    const prevStr = JSON.stringify(prevConfig.current)
    if (configStr !== prevStr) {
      prevConfig.current = config
      const timer = setTimeout(() => execute(), 100)
      return () => clearTimeout(timer)
    }
  }, [config, execute])

  return (
    <AppLayout>
      <div className="p-4 space-y-3 max-w-5xl mx-auto">
        <SelectFields />

        <SubqueryBuilder />

        <div className="grid grid-cols-2 gap-3">
          <WhereClause />
          <JoinClause />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GroupByClause />
          <OrderByClause />
        </div>

        <SqlEditor />

        <ResultTable />
      </div>
    </AppLayout>
  )
}

export default App