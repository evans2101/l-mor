import { notFound } from 'next/navigation'
import { product as loadProduct, catalog } from '../../../server/api'
import { ProductDetails } from '../../../components/Product'
import { metadataFor } from '../../../seo'
import { JsonLd } from '../../json-ld'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const data = await loadProduct(id)
  const product = data?.product
  return product
    ? metadataFor('/product/' + id, product)
    : { robots: { index: false, follow: true } }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const data = await loadProduct(id)
  if (!data) notFound()
  return (
    <>
      <JsonLd path={`/product/${id}`} product={data.product} />
      <ProductDetails
        key={id}
        product={data.product}
        products={await catalog()}
        stock={data.stock}
      />
    </>
  )
}
