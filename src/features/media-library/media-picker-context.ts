import { createContext } from 'react'
import type { MediaAsset } from '../../domain/contracts/media'
import type { MediaSlotSpecification } from '../../domain/contracts/template-content'

export interface MediaSelection {
  spec: MediaSlotSpecification
  location: string
  field: string
  initialSource?: string
  initialFocal?: string
  confirm(asset: MediaAsset, focalPoint: string): void
}

export const MediaPickerContext = createContext<((selection: MediaSelection) => void) | null>(null)
