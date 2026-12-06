import type { ComponentProps } from 'react'

export function ArtworkImage({ src, ...props }: ComponentProps<'img'> & { src: string }) {
  const url = src.startsWith('images/') ? import.meta.env.BASE_URL + src : src
  return <img {...props} src={url} />
}
