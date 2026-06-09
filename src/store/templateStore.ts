import { create } from 'zustand'
import { QueryTemplate } from '../types'

const STORAGE_KEY = 'query-builder-templates'

function loadTemplates(): QueryTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveTemplates(templates: QueryTemplate[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
}

interface TemplateStore {
  templates: QueryTemplate[]
  saveTemplate: (name: string, config: QueryTemplate['config']) => void
  deleteTemplate: (id: string) => void
  loadTemplate: (id: string) => QueryTemplate | undefined
}

export const useTemplateStore = create<TemplateStore>((set, get) => ({
  templates: loadTemplates(),

  saveTemplate: (name, config) => {
    const template: QueryTemplate = {
      id: Date.now().toString(36),
      name,
      config: JSON.parse(JSON.stringify(config)),
      createdAt: new Date().toISOString(),
    }
    const templates = [...get().templates, template]
    saveTemplates(templates)
    set({ templates })
  },

  deleteTemplate: (id) => {
    const templates = get().templates.filter((t) => t.id !== id)
    saveTemplates(templates)
    set({ templates })
  },

  loadTemplate: (id) => {
    return get().templates.find((t) => t.id === id)
  },
}))