import { useState, useEffect } from 'react'
import { DocumentList } from './components/DocumentList'
import { DocumentEditor } from './components/DocumentEditor'
import { useDocumentStore } from './store/documentStore'
import { Plus, Menu, Download, Share2 } from 'lucide-react'

function App() {
  const [activeDocId, setActiveDocId] = useState(null)
  const [darkMode, setDarkMode] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const { documents, createDocument } = useDocumentStore()

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleNewDocument = () => {
    const newDoc = createDocument()
    setActiveDocId(newDoc.id)
  }

  const activeDocument = documents.find(doc => doc.id === activeDocId)

  const handleInstallApp = async () => {
    // PWA install logic
    if ('serviceWorker' in navigator) {
      console.log('PWA installation available')
    }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
        {/* Header */}
        <header className="bg-blue-600 dark:bg-blue-800 text-white p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Menu size={24} />
              <h1 className="text-2xl font-bold">Tai Office</h1>
            </div>
            <div className="flex gap-4 items-center">
              {!isOnline && (
                <div className="bg-yellow-500 text-white px-3 py-1 rounded text-sm font-semibold">
                  📡 Offline Mode
                </div>
              )}
              <button
                onClick={handleNewDocument}
                className="bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-600 transition"
              >
                <Plus size={20} /> New
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="bg-blue-700 dark:bg-blue-900 px-3 py-2 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-700 transition"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex h-[calc(100vh-80px)]">
          {/* Document List Sidebar */}
          <div className="w-1/4 border-r border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-y-auto">
            <DocumentList
              activeDocId={activeDocId}
              onSelectDoc={setActiveDocId}
            />
          </div>

          {/* Document Editor */}
          <div className="w-3/4 overflow-hidden">
            {activeDocument ? (
              <DocumentEditor document={activeDocument} />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-xl text-gray-500 dark:text-gray-400 mb-4">
                    No document selected
                  </p>
                  <button
                    onClick={handleNewDocument}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                  >
                    Create your first document
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
