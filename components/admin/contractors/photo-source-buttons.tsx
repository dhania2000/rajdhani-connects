'use client'

import { useRef } from 'react'
import { Camera, ImageIcon, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Camera (opens the phone camera) and Gallery (pick from photos) buttons that hand back the chosen images. */
export function PhotoSourceButtons({
  onFiles,
  disabled,
  busy,
  multiple = true,
  className,
}: {
  onFiles: (files: File[]) => void
  disabled?: boolean
  busy?: boolean
  multiple?: boolean
  className?: string
}) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/'))
    e.target.value = ''
    if (files.length > 0) onFiles(files)
  }

  const btn =
    'inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-app-bg disabled:opacity-60'

  return (
    <div className={cn('flex gap-2', className)}>
      <button type="button" className={btn} onClick={() => cameraRef.current?.click()} disabled={disabled || busy}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Camera className="size-4" aria-hidden="true" />}
        Camera
      </button>
      <button type="button" className={btn} onClick={() => galleryRef.current?.click()} disabled={disabled || busy}>
        <ImageIcon className="size-4" aria-hidden="true" />
        Gallery
      </button>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handle}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handle}
      />
    </div>
  )
}
