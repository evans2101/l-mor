import { notFound } from 'next/navigation'
import { products, productById } from '../../../data'
import { ProductDetails } from '../../../components/Product'
import { metadataFor } from '../../../seo'
import { JsonLd } from '../../json-ld'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }))
}
export async function generateMetadata({ params }: Props) {
  return metadataFor('/product/' + (await params).id)
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const product = productById(id)
  if (!product) notFound()
  return (
    <>
      <JsonLd path={`/product/${id}`} />
      <ProductDetails key={id} product={product} />
    </>
  )
}
