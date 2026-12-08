export type Category = 'tops' | 'bottoms'
export type Gender = 'male' | 'female'
export type Garment =
  | 'tee'
  | 'shirt'
  | 'hoodie'
  | 'jacket'
  | 'trousers'
  | 'denim'
  | 'cargo'
  | 'shorts'
export type Color = { name: string; hex: string }
export type Product = {
  id: string
  name: string
  category: Category
  type: Garment
  price: number
  salePrice?: number
  unitCost?: number
  discount?: { kind: 'fixed' | 'percent'; value: number }
  image: string
  colors: Color[]
  fit: string
  material: string
  badge?: string
  gender: 'unisex' | Gender
  description: string
}
export const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
export type Size = (typeof sizes)[number]
export const skinTones = [
  '#f1d3b4',
  '#dfb18a',
  '#c48e64',
  '#a5714d',
  '#805238',
  '#543a2d',
]
export const imageUrl = (product: Product) =>
  product.image.startsWith('upload-')
    ? `/api/media/${product.image.slice(7)}/`
    : `/media/${product.image}.webp`
export type Selection = { id: string; color: number; size: Size }
export type Body = {
  gender: Gender
  skin: number
  height: number
  weight: number
}
export const defaultBody: Body = {
  gender: 'male',
  skin: 2,
  height: 175,
  weight: 68,
}
export const defaultTop: Selection = {
  id: 'essential-tee',
  color: 0,
  size: 'M',
}
export const defaultBottom: Selection = {
  id: 'utility-cargo',
  color: 0,
  size: 'M',
}
