export const number = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})
export const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
export const money = (value: number) => rupiah.format(value)
export const salePrice = (product: { price: number; salePrice?: number }) =>
  product.salePrice ?? product.price
