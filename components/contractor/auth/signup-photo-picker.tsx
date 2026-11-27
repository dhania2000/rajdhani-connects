'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, ImageIcon, Loader2, UserRound, X } from 'lucide-react'
import { prepareImage } from '@/components/contractor/profile/profile-photo-uploader'

export function SignupPhotoPicker({ onChange }: { onChange: (photo: Blob | null) => void }) {
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    const blob = await prepareImage(file)
    setBusy(false)
    setPreview(URL.createObjectURL(blob))
    onChange(blob)
  }

  function clear() {
    setPreview(null)
    onChange(null)
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <div className="flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
          {busy ? (
            <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
          ) : preview ? (
            <img src={preview} alt="Your selected photo" className="size-full object-cover" />
          ) : (
            <UserRound className="size-8 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        {preview ? (
          <button
            type="button"
            onClick={clear}
            aria-label="Remove photo"
            className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-foreground text-background"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <span className="text-sm font-medium">
          Profile photo <span className="font-normal text-muted-foreground">(optional)</span>
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium hover:bg-muted"
          >
            <Camera className="size-4" aria-hidden="true" />
            Camera
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium hover:bg-muted"
          >
            <ImageIcon className="size-4" aria-hidden="true" />
            Gallery
          </button>
        </div>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="user" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={handleFile} />
      <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={handleFile} />
    </div>
  )
}
