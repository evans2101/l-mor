import { createContext, useContext } from 'react'
import type { Garment } from './data'

export type Landing = {
  name: string
  title: string
  heading: string
  description: string
  advice: [string, string][]
  products?: string[]
  intro?: string
  type?: Garment
}
export type StoreContent = {
  collections: Record<string, Landing>
  programs: Record<string, Landing>
  featured: string[]
  hero: {
    title: string
    label: string
    description: string
    image: string
    portraitImage: string
    smallImage: string
    alt: string
  }
  editorial: { title: string; description: string; image: string; alt: string }
  about: {
    title: string
    tagline: string
    paragraphs: string[]
    image: string
    alt: string
  }
  looks: { name: string; description: string; pieces: string[] }[]
  shipping: { flat: number; freeFrom: number }
  help?: [string, string][]
}
export type ContentDocument = { content: StoreContent; revision: number }
export const ContentContext = createContext<StoreContent | null>(null)
export function useContent() {
  return useContext(ContentContext)
}
