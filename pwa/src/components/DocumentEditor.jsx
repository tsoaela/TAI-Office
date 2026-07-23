import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { useDocumentStore } from '../store/documentStore'
import { useEffect, useState } from 'react'
import { EditorToolbar } from './EditorToolbar'
import { Download } from 'lucide-react'

export function DocumentEditor({ document }) {
  const { updateDocument } = useDocumentStore()
  const [title, setTitle] = useState(document.title)
  const [saveStatus, setSaveStatus] = useState('saved')

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: document.content || '<p>Start typing...</p>',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      setSaveStatus('saving')
      updateDocument(document.id, { content: html })
      setTimeout(() => setSaveStatus('saved'), 500)
    },
  })

  useEffect(() => {
    if (title !== document.title) {
      setSaveStatus('saving')
      updateDocument(document.id, { title })
      setTimeout(() => setSaveStatus('saved'), 500)
    }
  }, [title])

  useEffect(() => {
    setTitle(document.title)
  }, [document.id])

  if (!editor) return null

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="border-b border-gray-300 dark:border-gray-700 p-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-3xl font-bold outline-none w-full bg-transparent text-gray-900 dark:text-white"
          placeholder="Document Title"
        />
        <div className="flex justify-between items-center mt-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Last modified: {new Date(document.updatedAt).toLocaleString()}
          </p>
          <div className="flex gap-2 items-center">
            <span className={`text-sm ${
              saveStatus === 'saved' ? 'text-green-600' : 'text-yellow-600'
            }`}>
              {saveStatus === 'saved' ? '✓ Saved' : 'Saving...'}
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <EditorToolbar editor={editor} />

      {/* Editor */}
      <div className="flex-1 overflow-auto p-8">
        <EditorContent
          editor={editor}
          className="prose dark:prose-invert max-w-none"
        />
      </div>
    </div>
  )
}
