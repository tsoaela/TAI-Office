import { create } from 'zustand'
import { initDB, getAllDocuments, saveDocument, deleteDocument } from '../db/idb'

let dbInitialized = false

export const useDocumentStore = create((set, get) => ({
  documents: [],
  isLoading: true,

  initStore: async () => {
    if (dbInitialized) return
    await initDB()
    const docs = await getAllDocuments()
    set({ documents: docs, isLoading: false })
    dbInitialized = true
  },

  createDocument: () => {
    const newDoc = {
      id: Date.now().toString(),
      title: 'Untitled Document',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    saveDocument(newDoc)
    set(state => ({
      documents: [...state.documents, newDoc]
    }))
    return newDoc
  },

  updateDocument: async (id, updates) => {
    const doc = get().documents.find(d => d.id === id)
    if (!doc) return
    const updatedDoc = {
      ...doc,
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    await saveDocument(updatedDoc)
    set(state => ({
      documents: state.documents.map(d => d.id === id ? updatedDoc : d)
    }))
  },

  deleteDocument: async (id) => {
    await deleteDocument(id)
    set(state => ({
      documents: state.documents.filter(d => d.id !== id)
    }))
  },
}))
