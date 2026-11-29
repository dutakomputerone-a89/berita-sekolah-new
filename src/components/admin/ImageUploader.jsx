import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { uploadImage } from '../../lib/api'

async function compress(file) {
  if (!createImageBitmap) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
    return blob ? new File([blob], 'gambar-berita.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

export default function ImageUploader({ value, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handle = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const prepared = await compress(file)
      const url = await uploadImage(prepared)
      onChange(url)
    } catch (err) {
      setError(err.message || 'Gambar gagal diunggah.')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  return (
    <div className="uploader">
      <span className="field-label">Gambar utama</span>
      {value && <img className="uploader-preview" src={value} alt="Pratinjau gambar utama berita" />}
      <label className="uploader-drop">
        <ImagePlus size={20} aria-hidden="true" />
        <span>{busy ? 'Mengunggah…' : value ? 'Ganti gambar' : 'Pilih gambar dari perangkat'}</span>
        <span className="text-[13px]">JPG atau PNG, akan dikecilkan maks. 1600px sebelum disimpan.</span>
        <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={handle} disabled={busy} />
      </label>
      {value && (
        <button type="button" className="text-action" onClick={() => onChange('')}>Hapus gambar</button>
      )}
      {error && <p className="error-note">{error}</p>}
    </div>
  )
}
