export const orderLabels = {
  pending: 'Menunggu pembayaran',
  confirmed: 'Pembayaran terverifikasi',
  shipped: 'Dikirim',
  cancelled: 'Dibatalkan',
} as const
export type OrderStatus = keyof typeof orderLabels

export function orderLabel(order: {
  status: OrderStatus
  buyerConfirmed?: boolean
}) {
  return order.status === 'pending' && order.buyerConfirmed
    ? 'Dikonfirmasi pelanggan · menunggu verifikasi'
    : orderLabels[order.status]
}
