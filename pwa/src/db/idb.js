import { openDB } from 'idb'

const DB_NAME = 'TaiOfficeDB'
const STORE_NAME = 'documents'

let db = null

export const initDB = async () => {
  if (db) return
  db = await openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('updatedAt', 'updatedAt')
        store.createIndex('createdAt', 'createdAt')
      }
    },
  })
  return db
}

export const getAllDocuments = async () => {
  const dbInstance = db || await initDB()
  return await dbInstance.getAll(STORE_NAME)
}

export const getDocument = async (id) => {
  const dbInstance = db || await initDB()
  return await dbInstance.get(STORE_NAME, id)
}

export const saveDocument = async (document) => {
  const dbInstance = db || await initDB()
  return await dbInstance.put(STORE_NAME, document)
}

export const deleteDocument = async (id) => {
  const dbInstance = db || await initDB()
  return await dbInstance.delete(STORE_NAME, id)
}
