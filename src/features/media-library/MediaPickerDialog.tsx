import { useEffect, useRef } from 'react'
import type { MediaAsset } from '../../domain/contracts/media'
import { MediaLibrary } from './MediaLibrary'
import type { MediaSelection } from './media-picker-context'

export function MediaPickerDialog({ selection, close, reserve }: {
  selection: MediaSelection
  close(): void
  reserve(asset: MediaAsset, label: string): Promise<void>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element?.showModal()
    return () => {
      element?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={dialog} className="ml-dialog" aria-label="Select storefront image" onCancel={(event) => {
    event.preventDefault()
    close()
  }}>
    <MediaLibrary selection={selection} cancel={close} confirm={async (asset, focalPoint) => {
      await reserve(asset, selection.location + ' / ' + selection.field)
      selection.confirm(asset, focalPoint)
      close()
    }} />
  </dialog>
}
