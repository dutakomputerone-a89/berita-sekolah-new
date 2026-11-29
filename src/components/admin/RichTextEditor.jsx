import { useEffect } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import {
  Bold, Italic, Heading2, List, ListOrdered, Quote, Link2, ImagePlus, Undo2, Redo2,
} from 'lucide-react'

function ToolButton({ label, active, onClick, children }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active || false} onClick={onClick}>
      {children}
    </button>
  )
}

export default function RichTextEditor({ value = '', onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ allowBase64: true }),
    ],
    content: value || '<p></p>',
    onUpdate: ({ editor: instance }) => onChange?.(instance.getHTML()),
  })

  useEffect(() => {
    if (!editor || value === editor.getHTML()) return
    editor.commands.setContent(value || '<p></p>', false)
  }, [editor, value])

  if (!editor) return <div className="empty-slot">Menyiapkan editor…</div>

  return (
    <div>
      <div className="editor-toolbar" role="toolbar" aria-label="Format isi berita">
        <ToolButton label="Tebal" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Miring" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Judul bagian" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Daftar poin" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Daftar bernomor" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Kutipan" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Sisipkan tautan" onClick={() => {
          const previous = editor.getAttributes('link').href || ''
          const href = window.prompt('Alamat tautan', previous)
          if (href === null) return
          if (!href) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return }
          editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
        }}>
          <Link2 size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Sisipkan gambar dari URL" onClick={() => {
          const src = window.prompt('URL gambar')
          if (src) editor.chain().focus().setImage({ src }).run()
        }}>
          <ImagePlus size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Urungkan" onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 size={15} aria-hidden="true" />
        </ToolButton>
        <ToolButton label="Ulangi" onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 size={15} aria-hidden="true" />
        </ToolButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
