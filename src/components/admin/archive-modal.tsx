'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, CardContent } from '@/components/ui'

interface ArchiveModalProps {
  projectName: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ArchiveModal({ projectName, onConfirm, onClose }: ArchiveModalProps) {
  const [archiving, setArchiving] = useState(false)

  const handleArchive = async () => {
    setArchiving(true)
    try {
      await onConfirm()
      onClose()
    } catch (err) {
      alert('Failed to archive project')
    } finally {
      setArchiving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="font-semibold">Archive Project</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            &times;
          </button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Are you sure you want to archive <strong>{projectName}</strong>?
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Archived projects will be hidden from the main project list but can be restored later.
            Client access to the project dashboard will remain unchanged.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={archiving}>
              Cancel
            </Button>
            <Button onClick={handleArchive} disabled={archiving}>
              {archiving ? 'Archiving...' : 'Archive Project'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
