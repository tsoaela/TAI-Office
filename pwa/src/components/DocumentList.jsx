import { useDocumentStore } from '../store/documentStore'
import { Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'

export function DocumentList({ activeDocId, onSelectDoc }) {
  const { documents, deleteDocument, initStore } = useDocumentStore()

  useEffect(() => {
    initStore()
  }, [])

  const handleDelete = (e, docId) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this document?')) {
      deleteDocument(docId)
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Documents</h2>
      <div className="space-y-2">
        {documents.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm">No documents yet</p>
        ) : (
          documents.map(doc => (
            <div
              key={doc.id}
              onClick={() => onSelectDoc(doc.id)}
              className={`p-3 rounded-lg cursor-pointer transition ${
                activeDocId === doc.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-semibold truncate">{doc.title}</p>
                  <p className="text-xs opacity-70">
                    {formatDistanceToNow(new Date(doc.updatedAt), { addSuffix: true })}
                  </p>
                </div>
                <button
                  onClick={(e) => handleDelete(e, doc.id)}
                  className="ml-2 p-1 hover:bg-red-500 hover:text-white rounded transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
