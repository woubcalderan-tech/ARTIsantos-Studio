import type { ArtworkMedia } from '../types/studio'

export interface EditableImage extends ArtworkMedia {
  focalPoint?: string
}

export interface TemplateMediaReference extends EditableImage {
  id: string
}

export interface MediaSlotSpecification {
  id: string
  label: string
  variants: readonly {
    viewport: string
    aspectRatio: readonly [width: number, height: number]
    pixels: readonly [width: number, height: number]
    orientation: 'landscape' | 'portrait' | 'square'
    crop: 'center' | 'focal-point'
  }[]
}

export interface ContentField<Content> {
  id: string
  label: string
  multiline?: boolean
  maxLength: number
  read(content: Content): string
  write(content: Content, value: string): Content
}

export interface SectionDefinition<Content, Id extends string = string> {
  id: Id
  type: string
  label: string
  selector: string
  scope: 'global' | 'page'
  fields?: readonly ContentField<Content>[]
  media?: readonly MediaSlotSpecification[]
  layouts: readonly string[]
}

export interface PageDefinition<Content, Id extends string> {
  id: string
  sections: readonly SectionDefinition<Content, Id>[]
  defaults: Content
}

export interface TemplateRevision<Content, Id extends string> {
  pageId: string
  status: 'draft' | 'published'
  version: number
  updatedAt?: string
  content: Content
  sections: readonly { id: Id; visible: boolean; layout: string }[]
}

export interface TemplateContentService<Content, Id extends string> {
  published(): Promise<TemplateRevision<Content, Id>>
  draft(): Promise<TemplateRevision<Content, Id> | undefined>
  saveDraft(revision: TemplateRevision<Content, Id>, expectedVersion: number): Promise<TemplateRevision<Content, Id>>
  publish(expectedVersion: number): Promise<TemplateRevision<Content, Id>>
}

export function validField<Content>(field: ContentField<Content>, value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= field.maxLength
}

export interface StorefrontContentLink {
  id: string
  label: string
  to: string
}

export interface StorefrontGlobalContent {
  announcement: string
  announcementVisible: boolean
  navigation: StorefrontContentLink[]
  footer: {
    description: string
    copyright: string
    location: string
    groups: { id: string; title: string; links: StorefrontContentLink[] }[]
  }
}
