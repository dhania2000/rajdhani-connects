'use client'

import { useState } from 'react'
import { ContractorPhotosDialog } from '@/components/admin/contractors/contractor-photos-dialog'
import { PhotoSourceButtons } from '@/components/admin/contractors/photo-source-buttons'

/** On a delivered gift: take or pick the handover photo; it goes to the contractor's Gallery with today's date. */
export function DeliveryPhotoUpload({
  contractor,
  giftName,
}: {
  contractor: { id: number; name: string }
  giftName: string
}) {
  const [files, setFiles] = useState<File[]>([])
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-xs font-medium text-ink-muted">Add delivery photo</p>
      <PhotoSourceButtons
        onFiles={(picked) => {
          setFiles(picked)
          setOpen(true)
        }}
      />
      <ContractorPhotosDialog
        contractor={contractor}
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) setFiles([])
        }}
        initialFiles={files}
        defaultCaption={`Gift delivered: ${giftName}`}
      />
    </div>
  )
}
