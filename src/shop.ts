export const orderLabels = {
  pending: 'Menunggu konfirmasi',
  confirmed: 'Dikonfirmasi',
  shipped: 'Dikirim',
  cancelled: 'Dibatalkan',
} as const
export type OrderStatus = keyof typeof orderLabels
