import { useCallback, useEffect, useRef } from 'react'
import type { MediaAsset, MediaUsage } from '../../domain/contracts/media'
import { homepageMediaUsage } from '../../lib/media-usage'
import type { HomepageDraft } from '../homepage/registry'
import { mediaService } from './local-media-service'

interface History { present: HomepageDraft; past: HomepageDraft[]; future: HomepageDraft[] }

function references(history: History) {
  const current = homepageMediaUsage(history.present.content, 'draft')
  const seen = new Set(current.map(({ key, assetId }) => key + '|' + assetId))
  const retained: MediaUsage[] = []
  for (const revision of [...history.past, ...history.future]) {
    for (const entry of homepageMediaUsage(revision.content, 'history')) {
      const key = entry.key + '|' + entry.assetId
      if (!seen.has(key) && !entry.assetId.startsWith('legacy:')) {
        seen.add(key)
        retained.push(entry)
      }
    }
  }
  return [...current, ...retained]
}

export function useMediaLease(history: History) {
  const id = useRef<string | null>(null)
  const last = useRef(history)
  const queue = useRef<Promise<void>>(Promise.resolve())
  const signature = useRef('')
  const reserve = useCallback((asset?: MediaAsset, label?: string, force = false) => {
    id.current ??= crypto.randomUUID()
    const leaseId = id.current
    const entries = references(last.current)
    if (asset && label) entries.push({ assetId: asset.id, state: 'draft', label, key: 'pending-selection' })
    const serialized = JSON.stringify(entries)
    if (!force && signature.current === serialized) return queue.current
    signature.current = serialized
    const next = queue.current.catch(() => undefined).then(() => mediaService.lease(leaseId, entries))
      .catch((error: unknown) => {
        if (signature.current === serialized) signature.current = ''
        throw error
      })
    queue.current = next
    return next
  }, [])

  useEffect(() => {
    last.current = history
    void reserve().catch(() => undefined)
  }, [history, reserve])

  useEffect(() => {
    const timer = window.setInterval(() => { void reserve(undefined, undefined, true).catch(() => undefined) }, 30_000)
    const release = () => {
      const current = id.current
      if (!current) return
      signature.current = ''
      queue.current = queue.current.catch(() => undefined).then(() => mediaService.lease(current, [])).catch(() => undefined)
    }
    window.addEventListener('pagehide', release)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pagehide', release)
      release()
    }
  }, [reserve])

  return reserve
}
