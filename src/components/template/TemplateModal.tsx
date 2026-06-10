import { useTemplateStore } from '../../store/templateStore'
import { useQueryStore } from '../../store/queryStore'
import { useState } from 'react'
import { X, Save, Trash2, FolderOpen } from 'lucide-react'

interface TemplateModalProps {
  onClose: () => void
  initialTab?: 'save' | 'load'
}

export function TemplateModal({ onClose, initialTab = 'load' }: TemplateModalProps) {
  const templates = useTemplateStore((s) => s.templates)
  const saveTemplate = useTemplateStore((s) => s.saveTemplate)
  const deleteTemplate = useTemplateStore((s) => s.deleteTemplate)
  const loadTemplate = useTemplateStore((s) => s.loadTemplate)
  const config = useQueryStore((s) => s.config)
  const loadConfig = useQueryStore((s) => s.loadConfig)

  const [templateName, setTemplateName] = useState('')
  const [tab, setTab] = useState<'save' | 'load'>(initialTab)
  const [search, setSearch] = useState('')

  const filtered = templates.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = () => {
    if (templateName.trim()) {
      saveTemplate(templateName.trim(), config)
      setTemplateName('')
    }
  }

  const handleLoad = (id: string) => {
    const template = loadTemplate(id)
    if (template) {
      loadConfig(template.config)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-[#0f0f23] border border-[#2a2a4a] rounded-lg w-full max-w-lg mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a4a]">
          <div className="flex gap-2">
            <button
              onClick={() => setTab('save')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                tab === 'save'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Save size={12} className="inline mr-1" />
              Save
            </button>
            <button
              onClick={() => setTab('load')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                tab === 'load'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <FolderOpen size={12} className="inline mr-1" />
              Load
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4">
          {tab === 'save' ? (
            <div className="flex gap-2">
              <input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Template name..."
                className="flex-1 px-3 py-1.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              <button
                onClick={handleSave}
                disabled={!templateName.trim()}
                className="px-3 py-1.5 rounded bg-cyan-500/20 text-cyan-400 text-xs hover:bg-cyan-500/30 disabled:opacity-40 transition-colors border border-cyan-500/30"
              >
                Save
              </button>
            </div>
          ) : (
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="w-full px-3 py-1.5 rounded bg-[#0d0d1a] border border-[#2a2a4a] text-xs text-gray-300 outline-none focus:border-cyan-500/50 mb-3"
              />
              {filtered.length === 0 ? (
                <p className="text-xs text-gray-600 text-center py-4">
                  {templates.length === 0
                    ? 'No saved templates'
                    : 'No matching templates'}
                </p>
              ) : (
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {filtered.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between px-3 py-2 rounded bg-[#0d0d1a] border border-[#1a1a3e] hover:border-cyan-500/30 transition-colors group cursor-pointer"
                      onClick={() => handleLoad(t.id)}
                    >
                      <div>
                        <p className="text-xs text-gray-300">{t.name}</p>
                        <p className="text-[10px] text-gray-600">
                          {new Date(t.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteTemplate(t.id)
                        }}
                        className="p-1 rounded text-gray-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}