import type { ComponentProps } from 'react'
import { artworkImageUrl } from '../../lib/artwork-media'

export function ArtworkImage({ src, ...props }: ComponentProps<'img'> & { src: string }) {
  const url = artworkImageUrl(src, typeof props.width === 'number' ? props.width : undefined)
  return <img {...props} src={url} />
}
