import {
  Play,
  Save,
  FolderOpen,
  FileCode,
  Trash2,
  RotateCcw,
} from 'lucide-react'
import { useDataStore } from '../../store/dataStore'
import { useQueryStore } from '../../store/queryStore'
import { generateTypeDefinition } from '../../engine/typeGenerator'
import { useState } from 'react'
import { TemplateModal } from '../template/TemplateModal'

export function Toolbar() {
  const execute = useDataStore((s) => s.execute)
  const executing = useDataStore((s) => s.executing)
  const result = useDataStore((s) => s.result)
  const resetConfig = useQueryStore((s) => s.resetConfig)
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [modalTab, setModalTab] = useState<'save' | 'load'>('load')
  const [showTypeDef, setShowTypeDef] = useState(false)
  const [typeDef, setTypeDef] = useState('')

  const handleExecute = () => {
    execute()
  }

  const handleGenerateType = () => {
    if (result) {
      const def = generateTypeDefinition(result)
      setTypeDef(def)
      setShowTypeDef(true)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 px-4 py-2 bg-[#0d0d1a] border-b border-[#2a2a4a]">
        <h1 className="text-sm font-bold text-cyan-400 mr-4 tracking-wider">
          QUERY BUILDER
        </h1>

        <div className="flex items-center gap-1">
          <button
            onClick={handleExecute}
            disabled={executing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-500/20 text-cyan-400 text-xs font-medium hover:bg-cyan-500/30 transition-colors disabled:opacity-50 border border-cyan-500/30"
          >
            <Play size={14} className={executing ? 'animate-pulse' : ''} />
            {executing ? 'Running...' : 'Execute'}
          </button>

          <button
            onClick={() => { setModalTab('save'); setShowTemplateModal(true) }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-gray-200 transition-colors"
          >
            <Save size={14} />
            Save
          </button>

          <button
            onClick={() => { setModalTab('load'); setShowTemplateModal(true) }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-gray-200 transition-colors"
          >
            <FolderOpen size={14} />
            Load
          </button>

          <button
            onClick={handleGenerateType}
            disabled={!result}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-gray-200 transition-colors disabled:opacity-40"
          >
            <FileCode size={14} />
            TS Type
          </button>

          <button
            onClick={resetConfig}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-gray-400 hover:bg-[#1a1a3e] hover:text-red-400 transition-colors"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>

        {result && (
          <div className="ml-auto flex items-center gap-3 text-xs text-gray-500">
            <span>
              {result.totalRows} row{result.totalRows !== 1 ? 's' : ''}
            </span>
            <span>{result.executionTime}ms</span>
          </div>
        )}
      </div>

      {showTemplateModal && (
        <TemplateModal initialTab={modalTab} onClose={() => setShowTemplateModal(false)} />
      )}

      {showTypeDef && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowTypeDef(false)}>
          <div
            className="bg-[#0f0f23] border border-[#2a2a4a] rounded-lg p-6 max-w-2xl w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-cyan-400">Generated TypeScript Type</h3>
              <button
                onClick={() => setShowTypeDef(false)}
                className="text-gray-500 hover:text-gray-300"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <pre className="bg-[#060612] p-4 rounded text-xs text-gray-300 overflow-x-auto font-mono border border-[#1a1a3e]">
              <code>{typeDef}</code>
            </pre>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(typeDef)
                }}
                className="px-3 py-1.5 rounded bg-cyan-500/20 text-cyan-400 text-xs hover:bg-cyan-500/30 transition-colors"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}