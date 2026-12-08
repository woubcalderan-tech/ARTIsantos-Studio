import { useCallback, useEffect, useRef, useState } from 'react'
import type { MediaAsset } from '../../domain/contracts/media'
import { mediaService } from './local-media-service'

interface UploadJob {
  id: string
  file: File
  folder: string
  progress: number
  state: 'pending' | 'uploading' | 'processing' | 'ready' | 'failed' | 'cancelled'
  message?: string
  asset?: MediaAsset
}

export function useMediaUploads(refresh: () => Promise<void>) {
  const [jobs, setJobs] = useState<UploadJob[]>([])
  const active = useRef(new Map<string, AbortController>())
  const queue = useRef<Promise<void>>(Promise.resolve())
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    const controllers = active.current
    return () => {
      mounted.current = false
      for (const control of controllers.values()) control.abort()
    }
  }, [])

  const run = useCallback((job: UploadJob) => {
    if (active.current.has(job.id)) return
    const controller = new AbortController()
    active.current.set(job.id, controller)
    const patch = (fields: Partial<UploadJob>) => {
      if (mounted.current) setJobs((all) => all.map((entry) => entry.id === job.id ? { ...entry, ...fields } : entry))
    }
    patch({ state: 'pending', progress: 0, message: undefined, asset: undefined })
    queue.current = queue.current.catch(() => undefined).then(async () => {
      try {
        if (controller.signal.aborted) throw new DOMException('Upload cancelled.', 'AbortError')
        patch({ state: 'uploading' })
        const result = await mediaService.upload(job.file, job.folder, controller.signal, (progress) =>
          patch({ progress, state: progress === 1 ? 'processing' : 'uploading' }))
        patch({ state: 'ready', asset: result.asset, message: result.duplicate ? 'Identical image already exists. Reuse it from the library.' : 'Original and web versions are available.' })
        if (mounted.current) await refresh()
      } catch (error) {
        if (controller.signal.aborted) patch({ state: 'cancelled', message: 'Upload cancelled.' })
        else patch({ state: 'failed', message: error instanceof Error ? error.message : 'Upload failed.' })
      } finally { active.current.delete(job.id) }
    })
  }, [refresh])

  function add(files: FileList | File[], folder: string) {
    const batch: UploadJob[] = Array.from(files, (file) => ({ id: crypto.randomUUID(), file, folder, progress: 0, state: 'pending' }))
    setJobs((current) => [...batch, ...current])
    for (const item of batch) run(item)
  }

  return { jobs, add, retry: run, cancel: (id: string) => active.current.get(id)?.abort() }
}
